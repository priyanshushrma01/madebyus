"use client";

import { site } from "@/config/site";

/* ---------- consent ---------- */

const CONSENT_KEY = "nk_consent";
export type Consent = "granted" | "denied" | null;

export function getConsent(): Consent {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem(CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : null;
}

export function setConsent(v: "granted" | "denied") {
  localStorage.setItem(CONSENT_KEY, v);
  if (v === "granted") ensureFbc();
  window.dispatchEvent(new CustomEvent("nk-consent", { detail: v }));
}

export function canTrack() {
  const c = getConsent();
  return site.consentMode === "notice" ? c !== "denied" : c === "granted";
}

/* ---------- attribution ---------- */

const ATTR_KEY = "nk_attr";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type Attribution = Partial<Record<(typeof UTM)[number] | "fbclid" | "fbc" | "fbp" | "landing_url" | "referrer", string>> & {
  fbclid_at?: number;
};

function readCookie(name: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1];
}

/** Record the latest paid or campaign touch. A plain visit never overwrites an existing campaign touch. */
export function captureAttribution() {
  const p = new URLSearchParams(location.search);
  const hasCampaign = UTM.some((k) => p.get(k)) || p.get("fbclid");
  const existing = getStoredAttribution();
  if (existing && !hasCampaign) return;
  const a: Attribution = {};
  for (const k of UTM) if (p.get(k)) a[k] = p.get(k)!.slice(0, 200);
  if (p.get("fbclid")) {
    a.fbclid = p.get("fbclid")!.slice(0, 500);
    a.fbclid_at = Date.now();
  }
  a.landing_url = location.href.slice(0, 1000);
  if (document.referrer) a.referrer = document.referrer.slice(0, 500);
  localStorage.setItem(ATTR_KEY, JSON.stringify(a));
  if (canTrack()) ensureFbc();
}

function getStoredAttribution(): Attribution | null {
  try {
    return JSON.parse(localStorage.getItem(ATTR_KEY) || "null");
  } catch {
    return null;
  }
}

/** The _fbc cookie Meta expects, built from a stored fbclid. Only set with consent. */
function ensureFbc() {
  const a = getStoredAttribution();
  if (!a?.fbclid || readCookie("_fbc")) return;
  const value = `fb.1.${a.fbclid_at ?? Date.now()}.${a.fbclid}`;
  document.cookie = `_fbc=${value}; path=/; max-age=${90 * 86400}; samesite=lax`;
}

export function getAttribution(): Attribution {
  const a = getStoredAttribution() ?? {};
  if (canTrack()) {
    const fbc = readCookie("_fbc");
    const fbp = readCookie("_fbp");
    if (fbc) a.fbc = fbc;
    if (fbp) a.fbp = fbp;
  }
  return a;
}

/* ---------- events ---------- */

type Fbq = (...args: unknown[]) => void;
declare global {
  interface Window {
    fbq?: Fbq;
  }
}

/** Intent events. None of these is a lead: clicks are not confirmed conversations. */
export type TrackEvent = "page_view" | "whatsapp_click" | "call_click" | "form_open" | "form_submit";

const PIXEL_NAME: Record<TrackEvent, string> = {
  page_view: site.metaEvents.pageView,
  whatsapp_click: site.metaEvents.whatsappClick,
  call_click: site.metaEvents.callClick,
  form_open: site.metaEvents.formOpen,
  form_submit: site.metaEvents.formSubmit,
};

const STANDARD = new Set(["PageView", "Lead", "Contact", "Schedule", "Purchase", "SubmitApplication", "ViewContent"]);

function pixel(name: string, eventId: string, params: Record<string, unknown> = {}) {
  window.fbq?.(STANDARD.has(name) ? "track" : "trackCustom", name, params, { eventID: eventId });
}

/**
 * Browser + server (deduplicated by event_id). Params carry `placement` (where on the page)
 * and `design` (the design the visitor picked, if any). Undefined values are dropped.
 */
export function track(event: TrackEvent, raw: Record<string, string | number | null | undefined> = {}) {
  if (!canTrack()) return;
  const params = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined && v !== null && v !== ""));
  const eventId = crypto.randomUUID();
  pixel(PIXEL_NAME[event], eventId, params);
  const body = JSON.stringify({ event, eventId, url: location.href, attribution: getAttribution(), params });
  if (!navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) {
    fetch("/api/events", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
  }
}

/** The server already sent Lead via CAPI with this id; the browser copy is deduplicated by Meta. */
export function trackLeadPixel(eventId: string, params: Record<string, string> = {}) {
  if (canTrack()) pixel(site.metaEvents.lead, eventId, params);
}
