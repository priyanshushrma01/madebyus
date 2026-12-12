import "server-only";
import { budgetLabel, scopeLabel, site } from "@/config/site";
import { displayPhone } from "@/lib/phone";
import type { Lead } from "@/lib/leads";

/**
 * Optional instant alert for new website enquiries (speed to lead matters most).
 * Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to enable. Free, no WhatsApp API needed.
 */
export async function notifyNewLead(lead: Lead) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const lines = [
    `New enquiry: ${lead.name}`,
    `Phone: ${displayPhone(lead.phone)}`,
    lead.society ? `Area: ${lead.society}` : null,
    lead.budget_band ? `Budget: ${budgetLabel(lead.budget_band)}` : null,
    lead.style_interest ? `Liked: ${lead.style_interest}` : null,
    lead.scope ? `Level: ${scopeLabel(lead.scope)}` : null,
    lead.utm_campaign ? `Campaign: ${lead.utm_campaign}` : null,
    `${site.brand.domain}/admin/leads/${lead.id}`,
  ].filter(Boolean);
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text: lines.join("\n") }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.error("lead notification failed", e);
  }
}
