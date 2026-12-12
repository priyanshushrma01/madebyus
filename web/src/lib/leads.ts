import "server-only";
import { randomUUID } from "node:crypto";
import { query } from "@/lib/db";

export type Lead = {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  phone: string;
  society: string | null;
  budget_band: string | null;
  style_interest: string | null;
  scope: string | null;
  source: string;
  status: string;
  quoted_amount: number | null;
  booking_value: number | null;
  visit_at: string | null;
  follow_up_at: string | null;
  lost_reason: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  fbclid: string | null;
  fbc: string | null;
  fbp: string | null;
  landing_url: string | null;
  referrer: string | null;
  client_ip: string | null;
  user_agent: string | null;
  ad_consent: boolean;
};

export type Activity = { id: number; lead_id: string; kind: string; body: string; created_at: string };

export type EventLogRow = {
  id: number;
  created_at: string;
  event_name: string;
  event_id: string;
  origin: string;
  lead_id: string | null;
  status: string;
  http_status: number | null;
  detail: string | null;
};

export type NewLead = Partial<Omit<Lead, "id" | "created_at" | "updated_at">> & { name: string; phone: string };

const INSERTABLE = [
  "name", "phone", "society", "budget_band", "style_interest", "scope", "source", "status",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "fbclid", "fbc", "fbp", "landing_url", "referrer", "client_ip", "user_agent", "ad_consent",
] as const;

export async function createLead(data: NewLead): Promise<Lead> {
  const id = randomUUID();
  const cols = ["id", ...INSERTABLE.filter((k) => data[k] !== undefined)];
  const vals = [id, ...INSERTABLE.filter((k) => data[k] !== undefined).map((k) => data[k])];
  const ph = cols.map((_, i) => `$${i + 1}`).join(",");
  const [lead] = await query<Lead>(`INSERT INTO leads (${cols.join(",")}) VALUES (${ph}) RETURNING *`, vals);
  return lead;
}

export async function findRecentLeadByPhone(phone: string, hours = 72) {
  const [lead] = await query<Lead>(
    `SELECT * FROM leads WHERE phone = $1 AND created_at > now() - ($2 || ' hours')::interval ORDER BY created_at DESC LIMIT 1`,
    [phone, String(hours)],
  );
  return lead ?? null;
}

export async function getLead(id: string) {
  const [lead] = await query<Lead>(`SELECT * FROM leads WHERE id = $1`, [id]);
  return lead ?? null;
}

export async function listLeads(opts: { statuses?: string[]; q?: string; limit?: number }) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.statuses?.length) {
    params.push(opts.statuses);
    where.push(`status = ANY($${params.length})`);
  }
  if (opts.q) {
    params.push(`%${opts.q}%`);
    where.push(`(name ILIKE $${params.length} OR phone ILIKE $${params.length} OR society ILIKE $${params.length})`);
  }
  params.push(opts.limit ?? 200);
  return query<Lead>(
    `SELECT * FROM leads ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY (status = 'new') DESC, COALESCE(follow_up_at, created_at) ASC NULLS LAST, created_at DESC
     LIMIT $${params.length}`,
    params,
  );
}

export async function countByStatus() {
  const rows = await query<{ status: string; n: number }>(`SELECT status, count(*)::int AS n FROM leads GROUP BY status`);
  return Object.fromEntries(rows.map((r) => [r.status, Number(r.n)])) as Record<string, number>;
}

const UPDATABLE = [
  "name", "phone", "society", "budget_band", "scope", "status", "quoted_amount", "booking_value",
  "visit_at", "follow_up_at", "lost_reason", "ad_consent", "source",
] as const;
export type LeadPatch = Partial<Pick<Lead, (typeof UPDATABLE)[number]>>;

export async function updateLead(id: string, patch: LeadPatch) {
  const keys = UPDATABLE.filter((k) => patch[k] !== undefined);
  if (!keys.length) return getLead(id);
  const sets = keys.map((k, i) => `${k} = $${i + 2}`);
  const [lead] = await query<Lead>(
    `UPDATE leads SET ${sets.join(", ")}, updated_at = now() WHERE id = $1 RETURNING *`,
    [id, ...keys.map((k) => patch[k])],
  );
  return lead ?? null;
}

export async function addActivity(leadId: string, kind: "note" | "status" | "system", body: string) {
  await query(`INSERT INTO lead_activity (lead_id, kind, body) VALUES ($1,$2,$3)`, [leadId, kind, body]);
}

export async function listActivity(leadId: string) {
  return query<Activity>(`SELECT * FROM lead_activity WHERE lead_id = $1 ORDER BY created_at DESC LIMIT 100`, [leadId]);
}

export async function listEvents(opts: { leadId?: string; limit?: number } = {}) {
  if (opts.leadId) {
    return query<EventLogRow>(
      `SELECT id, created_at, event_name, event_id, origin, lead_id, status, http_status, detail
       FROM event_log WHERE lead_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [opts.leadId],
    );
  }
  return query<EventLogRow>(
    `SELECT id, created_at, event_name, event_id, origin, lead_id, status, http_status, detail
     FROM event_log ORDER BY created_at DESC LIMIT $1`,
    [opts.limit ?? 200],
  );
}
