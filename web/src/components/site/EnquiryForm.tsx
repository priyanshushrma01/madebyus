"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { site, whatsappHref } from "@/config/site";
import { canTrack, getAttribution, track, trackLeadPixel } from "@/lib/client/track";
import { ArrowIcon, WhatsAppIcon } from "./Icons";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "error"; message: string } | { kind: "done"; name: string };

/**
 * Three required fields (name, mobile, society/sector) and an optional budget.
 * `trackStart`: inline forms fire form_open on first focus (the modal fires it on open instead).
 */
export function EnquiryForm({
  style,
  scope,
  placement = "form",
  trackStart = false,
  submitLabel = "Request my free visit",
}: {
  style?: string;
  scope?: string;
  placement?: string;
  trackStart?: boolean;
  submitLabel?: string;
}) {
  const id = useId();
  const started = useRef<number>(0);
  const opened = useRef(false);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [budget, setBudget] = useState<string | null>(null);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  function onFocus() {
    if (!trackStart || opened.current) return;
    opened.current = true;
    track("form_open", { placement, design: style, scope });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    setState({ kind: "sending" });
    track("form_submit", { placement, design: style, scope });
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          phone: fd.get("phone"),
          society: fd.get("society"),
          budget,
          style: style ?? null,
          scope: scope ?? null,
          placement,
          website: fd.get("website") || undefined,
          elapsedMs: Date.now() - started.current,
          adConsent: canTrack(),
          attribution: getAttribution(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setState({ kind: "error", message: data.error || "Something went wrong. Please call or WhatsApp us." });
        return;
      }
      if (data.eventId) trackLeadPixel(data.eventId, { ...(style ? { design: style } : {}), ...(scope ? { scope } : {}) });
      setState({ kind: "done", name: name.split(" ")[0] || name });
    } catch {
      setState({ kind: "error", message: "No connection. Please try again, or call or WhatsApp us." });
    }
  }

  if (state.kind === "done") {
    return (
      <div className="py-2" role="status">
        <div className="tick-ring mb-4 grid size-14 place-items-center rounded-full bg-forest text-amber">
          <svg viewBox="0 0 24 24" className="tick size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h3 className="animate-[rise_.6s_.2s_var(--ease-out-soft)_both] font-display text-3xl leading-tight">Thank you, {state.name}.</h3>
        <p className="mt-3 animate-[rise_.6s_.3s_var(--ease-out-soft)_both] text-ink-soft">
          Our team will contact you to discuss your balcony and arrange a visit, subject to availability ({site.contact.hours}).
        </p>
        <div className="mt-6 animate-[rise_.6s_.4s_var(--ease-out-soft)_both] rounded-2xl bg-sage p-4">
          <p className="text-sm text-ink-soft">Want a head start? Send a few photos of your balcony and we&apos;ll come prepared with ideas.</p>
          <a
            href={whatsappHref(site.contact.whatsappPhotoMessage)}
            target="_blank"
            rel="noopener"
            onClick={() => track("whatsapp_click", { placement: `${placement}_thanks`, design: style })}
            className="mt-3 inline-flex h-11 items-center gap-2 rounded-full bg-wa px-5 text-sm font-medium text-white"
          >
            <WhatsAppIcon className="size-[18px]" /> Send photos on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  const field =
    "mt-1.5 block w-full rounded-xl border border-line bg-paper px-4 h-12 text-[16px] text-ink placeholder:text-muted/70 transition focus:border-forest focus:shadow-[0_0_0_4px_rgba(31,58,46,0.1)] focus:outline-none";

  return (
    <form onSubmit={onSubmit} onFocus={onFocus} className="space-y-3.5">
      <div>
        <label htmlFor={`${id}-name`} className="text-sm font-medium">Your name</label>
        <input id={`${id}-name`} name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} placeholder="Full name" />
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className="text-sm font-medium">Mobile number</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 mt-[3px] -translate-y-1/2 text-[16px] text-muted">+91</span>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="numeric"
            required
            pattern="[0-9 ]{10,12}"
            maxLength={12}
            autoComplete="tel-national"
            className={`${field} pl-13`}
            placeholder="98765 43210"
          />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-society`} className="text-sm font-medium">Society or sector</label>
        <input
          id={`${id}-society`}
          name="society"
          required
          minLength={2}
          maxLength={120}
          autoComplete="address-line1"
          className={field}
          placeholder="e.g. your society name or sector"
        />
      </div>
      <fieldset>
        <legend className="text-sm font-medium">
          Approximate budget <span className="font-normal text-muted">(optional)</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {site.budgetBands.map((b) => (
            <button
              key={b.value}
              type="button"
              aria-pressed={budget === b.value}
              onClick={() => setBudget(budget === b.value ? null : b.value)}
              className={`h-9 rounded-full border px-3.5 text-[13px] transition ${
                budget === b.value ? "border-forest bg-forest text-linen" : "border-line bg-paper text-ink-soft hover:border-forest/40"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </fieldset>
      {/* honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.kind === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={state.kind === "sending"}
        className="!mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-clay text-[15px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(173,82,48,0.9)] transition hover:bg-clay-dark active:scale-[0.98] disabled:opacity-70"
      >
        {state.kind === "sending" ? (
          <>
            <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> Sending…
          </>
        ) : (
          <>
            {submitLabel} <ArrowIcon className="cta-arrow size-4" />
          </>
        )}
      </button>
      <p className="text-center text-xs leading-relaxed text-muted">
        Free and no obligation. By submitting, you agree we may contact you about your enquiry.{" "}
        <Link href="/privacy" className="-my-2 inline-block py-2 underline">Privacy</Link>
      </p>
    </form>
  );
}
