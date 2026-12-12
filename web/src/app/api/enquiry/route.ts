import { NextResponse, after } from "next/server";
import { z } from "zod";
import { scopeLabel, site } from "@/config/site";
import { normalizeIndianMobile } from "@/lib/phone";
import { addActivity, createLead, findRecentLeadByPhone, updateLead } from "@/lib/leads";
import { sendMetaEvent } from "@/lib/meta/capi";
import { notifyNewLead } from "@/lib/notify";
import { clientIp, rateLimited } from "@/lib/request";

const str = (max: number) => z.string().trim().max(max).optional().nullable();

const Body = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z.string().trim().min(10).max(20),
  society: z.string().trim().min(2, "Please tell us your society or sector").max(120),
  budget: z.enum(site.budgetBands.map((b) => b.value) as [string, ...string[]]).optional().nullable(),
  style: str(60),
  scope: z.enum(site.scopes.map((s) => s.value) as [string, ...string[]]).optional().nullable(),
  placement: str(40),
  adConsent: z.boolean().default(false),
  website: z.string().max(0).optional(), // honeypot
  elapsedMs: z.number().optional(),
  attribution: z
    .object({
      utm_source: str(200), utm_medium: str(200), utm_campaign: str(200), utm_content: str(200), utm_term: str(200),
      fbclid: str(500), fbc: str(600), fbp: str(200), landing_url: str(1000), referrer: str(500),
    })
    .partial()
    .optional(),
});

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (rateLimited(`enquiry:${ip}`, 8, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Please call or WhatsApp us instead." }, { status: 429 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form" }, { status: 400 });
  }
  const b = parsed.data;

  // Bots: honeypot filled or submitted implausibly fast. Pretend success, store nothing.
  if (b.website || (b.elapsedMs !== undefined && b.elapsedMs < 2000)) {
    return NextResponse.json({ ok: true, eventId: null });
  }

  const phone = normalizeIndianMobile(b.phone);
  if (!phone) {
    return NextResponse.json({ ok: false, error: "Please enter a valid 10-digit mobile number" }, { status: 400 });
  }

  const ua = req.headers.get("user-agent")?.slice(0, 400) ?? null;
  const a = b.attribution ?? {};

  const existing = await findRecentLeadByPhone(phone);
  if (existing) {
    await updateLead(existing.id, {
      society: existing.society ?? b.society ?? undefined,
      budget_band: existing.budget_band ?? b.budget ?? undefined,
      scope: existing.scope ?? b.scope ?? undefined,
    });
    const extra = [b.style && `liked: ${b.style}`, b.scope && `level: ${scopeLabel(b.scope)}`].filter(Boolean).join(", ");
    await addActivity(existing.id, "system", `Submitted the website form again${extra ? ` (${extra})` : ""}`);
    return NextResponse.json({ ok: true, eventId: null, repeat: true });
  }

  const lead = await createLead({
    name: b.name,
    phone,
    society: b.society || null,
    budget_band: b.budget || null,
    style_interest: b.style || null,
    scope: b.scope || null,
    source: "website_form",
    status: "new",
    ...a,
    client_ip: ip,
    user_agent: ua,
    ad_consent: b.adConsent,
  });
  await addActivity(
    lead.id,
    "system",
    `Enquiry received from the website form${b.placement ? ` (${b.placement})` : ""}${b.style ? `. Liked design: ${b.style}` : ""}${b.scope ? `. Makeover level: ${scopeLabel(b.scope)}` : ""}`,
  );

  const eventId = `${lead.id}.lead`;
  after(async () => {
    await notifyNewLead(lead);
    if (lead.ad_consent) {
      await sendMetaEvent({
        eventName: site.metaEvents.lead,
        eventId,
        origin: "server",
        actionSource: "website",
        leadId: lead.id,
        eventSourceUrl: a.landing_url ?? req.headers.get("referer"),
        user: { phone, firstName: b.name, externalId: lead.id, ip, userAgent: ua, fbc: a.fbc, fbp: a.fbp },
        custom: { budget_band: b.budget ?? undefined, design: b.style ?? undefined, scope: b.scope ?? undefined, placement: b.placement ?? undefined, lead_source: "website_form" },
      });
    }
  });

  return NextResponse.json({ ok: true, eventId: lead.ad_consent ? eventId : null });
}
