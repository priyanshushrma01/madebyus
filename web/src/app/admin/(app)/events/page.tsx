import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { listEvents } from "@/lib/leads";
import { formatDateTime } from "@/lib/format";

export default async function Events({ searchParams }: PageProps<"/admin/events">) {
  await requireAdmin();
  const sp = await searchParams;
  const hidePageViews = sp.all !== "1";
  const events = (await listEvents({ limit: 300 })).filter((e) => !hidePageViews || e.event_name !== "PageView");
  const configured = Boolean((process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID) && process.env.META_CAPI_TOKEN);
  return (
    <>
      <h1 className="font-display text-4xl">Meta events</h1>
      <p className="mt-1 text-sm text-muted">
        {configured ? "Conversions API connected." : "Meta isn't connected yet: events are logged here but not sent."}
        {process.env.META_TEST_EVENT_CODE ? " Test mode is on." : ""}
      </p>
      <Link href={hidePageViews ? "/admin/events?all=1" : "/admin/events"} className="mt-3 inline-block text-sm underline">
        {hidePageViews ? "Show page views too" : "Hide page views"}
      </Link>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
        {events.length === 0 && <li className="p-6 text-center text-muted">No events yet.</li>}
        {events.map((e) => (
          <li key={e.id} className="p-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="font-medium">
                {e.event_name} <span className="font-normal text-muted">· {e.origin}</span>
              </span>
              <span className={e.status === "sent" ? "text-emerald-700" : e.status === "failed" ? "text-red-700" : "text-muted"}>
                {e.status}{e.http_status ? ` ${e.http_status}` : ""}
              </span>
            </div>
            <div className="mt-0.5 flex justify-between gap-3 text-xs text-muted">
              <span>{formatDateTime(e.created_at)}</span>
              {e.lead_id && <Link href={`/admin/leads/${e.lead_id}`} className="underline">lead</Link>}
            </div>
            {e.status === "failed" && e.detail && <p className="mt-1 break-all text-xs text-red-700">{e.detail}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
