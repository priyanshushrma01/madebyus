import { NextResponse } from "next/server";
import { z } from "zod";
import { site } from "@/config/site";
import { sendMetaEvent } from "@/lib/meta/capi";
import { clientIp, rateLimited } from "@/lib/request";

const NAMES = {
  page_view: site.metaEvents.pageView,
  whatsapp_click: site.metaEvents.whatsappClick,
  call_click: site.metaEvents.callClick,
  form_open: site.metaEvents.formOpen,
  form_submit: site.metaEvents.formSubmit,
} as const;

const Body = z.object({
  event: z.enum(["page_view", "whatsapp_click", "call_click", "form_open", "form_submit"]),
  eventId: z.string().min(8).max(80),
  url: z.string().max(1000).optional(),
  attribution: z.object({ fbc: z.string().max(600).optional(), fbp: z.string().max(200).optional() }).partial().optional(),
  params: z.record(z.string().max(40), z.union([z.string().max(120), z.number()])).optional(),
});

/** Server copy of browser events (sent only after consent on the client). */
export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (rateLimited(`events:${ip}`, 60, 10 * 60 * 1000)) return new NextResponse(null, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new NextResponse(null, { status: 400 });
  const b = parsed.data;
  await sendMetaEvent({
    eventName: NAMES[b.event],
    eventId: b.eventId,
    origin: "browser",
    actionSource: "website",
    eventSourceUrl: b.url,
    user: {
      ip,
      userAgent: req.headers.get("user-agent"),
      fbc: b.attribution?.fbc,
      fbp: b.attribution?.fbp,
    },
    custom: b.params,
  });
  return new NextResponse(null, { status: 204 });
}
