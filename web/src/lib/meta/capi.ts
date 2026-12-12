import "server-only";
import { createHash } from "node:crypto";
import { query } from "@/lib/db";

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v23.0";

const sha256 = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

export type MetaUser = {
  phone?: string | null; // E.164
  firstName?: string | null;
  externalId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  fbc?: string | null;
  fbp?: string | null;
};

export type MetaEvent = {
  eventName: string;
  eventId: string;
  origin: "browser" | "server" | "crm";
  actionSource: "website" | "system_generated";
  leadId?: string | null;
  eventSourceUrl?: string | null;
  user: MetaUser;
  custom?: Record<string, unknown>;
};

export type SendResult = { status: "sent" | "failed" | "skipped" | "duplicate"; detail?: string };

function userData(u: MetaUser) {
  const d: Record<string, unknown> = {};
  if (u.phone) d.ph = [sha256(u.phone.replace(/\D/g, ""))];
  if (u.firstName) d.fn = [sha256(u.firstName.split(/\s+/)[0] ?? "")];
  if (u.externalId) d.external_id = [sha256(u.externalId)];
  if (u.phone) {
    d.ct = [sha256("gurugram")];
    d.st = [sha256("hr")];
    d.country = [sha256("in")];
  }
  if (u.ip) d.client_ip_address = u.ip;
  if (u.userAgent) d.client_user_agent = u.userAgent;
  if (u.fbc) d.fbc = u.fbc;
  if (u.fbp) d.fbp = u.fbp;
  return d;
}

async function log(e: MetaEvent, status: string, httpStatus: number | null, detail: string | null, payload: unknown) {
  try {
    await query(
      `INSERT INTO event_log (event_name, event_id, origin, lead_id, status, http_status, detail, payload)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [e.eventName, e.eventId, e.origin, e.leadId ?? null, status, httpStatus, detail, JSON.stringify(payload)],
    );
  } catch (err) {
    console.error("event_log insert failed", err);
  }
}

export async function wasSent(eventId: string) {
  const r = await query(`SELECT 1 FROM event_log WHERE event_id = $1 AND status IN ('sent', 'skipped') LIMIT 1`, [eventId]);
  return r.length > 0;
}

/**
 * Send one event to the Meta Conversions API and record the attempt.
 * Hashed identifiers are never written to the log: only which fields were present.
 */
export async function sendMetaEvent(e: MetaEvent, opts: { skipIfSent?: boolean } = {}): Promise<SendResult> {
  if (opts.skipIfSent && (await wasSent(e.eventId))) return { status: "duplicate" };

  const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  const user = userData(e.user);
  const event = {
    event_name: e.eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: e.eventId,
    action_source: e.actionSource,
    ...(e.eventSourceUrl ? { event_source_url: e.eventSourceUrl } : {}),
    user_data: user,
    custom_data: e.custom ?? {},
  };
  const logged = { ...event, user_data: Object.keys(user) };

  if (!pixelId || !token) {
    await log(e, "skipped", null, "Meta Pixel ID or CAPI token not configured", logged);
    return { status: "skipped", detail: "not configured" };
  }

  const body: Record<string, unknown> = { data: [event] };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE;

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      },
    );
    const text = (await res.text()).slice(0, 500);
    const status = res.ok ? "sent" : "failed";
    await log(e, status, res.status, text, logged);
    return { status, detail: text };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    await log(e, "failed", null, detail, logged);
    return { status: "failed", detail };
  }
}
