import "server-only";
import { site } from "@/config/site";
import type { Lead } from "@/lib/leads";
import { sendMetaEvent, type SendResult } from "./capi";

const QUALIFIED_OR_LATER = new Set(["qualified", "visit_scheduled", "visit_completed", "quotation_sent", "won"]);
const VISIT_OR_LATER = new Set(["visit_scheduled", "visit_completed"]);

/**
 * Send downstream CRM events implied by a lead's current state.
 * Each event has a deterministic event_id per lead, so moving a lead back and forth
 * never sends the same conversion twice. Skipped entirely without ad consent.
 */
export async function syncCrmEvents(lead: Lead): Promise<{ name: string; result: SendResult }[]> {
  if (!lead.ad_consent) return [];
  const due: { key: string; name: string; custom: Record<string, unknown> }[] = [];
  const base = { lead_event_source: `${site.brand.name} CRM`, event_source: "crm" };

  if (QUALIFIED_OR_LATER.has(lead.status)) {
    due.push({ key: "qualified", name: site.metaEvents.qualified, custom: { ...base, budget_band: lead.budget_band ?? undefined } });
  }
  if (VISIT_OR_LATER.has(lead.status)) {
    due.push({ key: "visit", name: site.metaEvents.visitScheduled, custom: base });
  }
  if (lead.status === "won" && lead.booking_value && lead.booking_value > 0) {
    due.push({ key: "won", name: site.metaEvents.won, custom: { ...base, value: lead.booking_value, currency: "INR" } });
  }

  const out: { name: string; result: SendResult }[] = [];
  for (const d of due) {
    const result = await sendMetaEvent(
      {
        eventName: d.name,
        eventId: `${lead.id}.${d.key}`,
        origin: "crm",
        actionSource: "system_generated",
        leadId: lead.id,
        user: { phone: lead.phone, firstName: lead.name, externalId: lead.id, fbc: lead.fbc, fbp: lead.fbp },
        custom: d.custom,
      },
      { skipIfSent: true },
    );
    out.push({ name: d.name, result });
  }
  return out;
}
