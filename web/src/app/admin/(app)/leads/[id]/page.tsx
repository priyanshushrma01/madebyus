import { requireAdmin } from "@/lib/auth";
import { LocationFit } from "@/components/admin/LocationFit";
import Link from "next/link";
import { notFound } from "next/navigation";
import { budgetLabel, scopeLabel, site } from "@/config/site";
import { sourceLabel } from "@/config/leads";
import { getLead, listActivity, listEvents } from "@/lib/leads";
import { displayPhone } from "@/lib/phone";
import { formatDateTime, timeAgo, toLocalInput } from "@/lib/format";
import { StatusPicker } from "@/components/admin/StatusPicker";
import { ContactForm, DetailsForm, NoteForm } from "@/components/admin/Forms";
import { PhoneIcon, WhatsAppIcon } from "@/components/site/Icons";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{title}</h2>
      {children}
    </section>
  );
}

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) notFound();
  const [activity, events] = await Promise.all([listActivity(id), listEvents({ leadId: id })]);
  const budget = budgetLabel(lead.budget_band);
  const digits = lead.phone.replace(/\D/g, "");
  const first = lead.name.split(" ")[0];
  const waText = encodeURIComponent(`Hi ${first}, this is the ${site.brand.name} team. Thanks for your enquiry about your balcony!`);

  const attribution = [
    ["Source", sourceLabel(lead.source)],
    ["Campaign", lead.utm_campaign],
    ["UTM source / medium", [lead.utm_source, lead.utm_medium].filter(Boolean).join(" / ") || null],
    ["Ad / content", lead.utm_content],
    ["Term", lead.utm_term],
    ["Facebook click", lead.fbclid ? "Yes (fbclid)" : null],
    ["Meta cookies", [lead.fbc && "fbc", lead.fbp && "fbp"].filter(Boolean).join(", ") || null],
    ["Landing page", lead.landing_url],
    ["Referrer", lead.referrer],
    ["Ad consent", lead.ad_consent ? "Yes" : "No"],
  ].filter(([, v]) => v);

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin" className="text-sm text-muted">← Leads</Link>
        <h1 className="mt-2 font-display text-[2.4rem] leading-none">{lead.name}</h1>
        <p className="mt-2 text-sm text-muted">
          {[displayPhone(lead.phone), lead.society, budget].filter(Boolean).join(" · ")}{" "}
          <LocationFit society={lead.society} />
        </p>
        <p className="mt-1 text-xs text-muted">
          {sourceLabel(lead.source)} · {timeAgo(lead.created_at)}
          {lead.style_interest ? ` · Liked “${lead.style_interest}”` : ""}
          {lead.scope ? ` · Level: ${scopeLabel(lead.scope)}` : ""}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <a href={`tel:${lead.phone}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink font-medium text-paper">
          <PhoneIcon className="size-[18px]" /> Call
        </a>
        <a href={`https://wa.me/${digits}?text=${waText}`} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-wa font-medium text-white">
          <WhatsAppIcon className="size-[18px]" /> WhatsApp
        </a>
      </div>

      <Card title="Status">
        <StatusPicker id={lead.id} current={lead.status} />
      </Card>

      <Card title="Visit, quote & follow-up">
        <DetailsForm
          key={lead.updated_at}
          id={lead.id}
          status={lead.status}
          values={{
            quoted_amount: lead.quoted_amount,
            booking_value: lead.booking_value,
            visit_at: toLocalInput(lead.visit_at),
            follow_up_at: toLocalInput(lead.follow_up_at),
            lost_reason: lead.lost_reason,
          }}
        />
      </Card>

      <Card title="Notes">
        <NoteForm id={lead.id} />
        <ul className="mt-4 space-y-3">
          {activity.map((a) => (
            <li key={a.id} className={`text-sm ${a.kind === "note" ? "rounded-xl bg-linen p-3" : "text-muted"}`}>
              <p className="whitespace-pre-wrap">{a.body}</p>
              <p className="mt-1 text-xs text-muted">{formatDateTime(a.created_at)}</p>
            </li>
          ))}
        </ul>
      </Card>

      <details className="rounded-2xl border border-line bg-white p-4">
        <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-muted">Attribution</summary>
        <dl className="mt-3 space-y-2 text-sm">
          {attribution.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[8rem_1fr] gap-2">
              <dt className="text-muted">{k}</dt>
              <dd className="break-all">{v}</dd>
            </div>
          ))}
        </dl>
      </details>

      <details className="rounded-2xl border border-line bg-white p-4">
        <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-muted">
          Meta events ({events.length})
        </summary>
        <ul className="mt-3 space-y-2 text-sm">
          {events.length === 0 && <li className="text-muted">None yet.</li>}
          {events.map((e) => (
            <li key={e.id} className="flex justify-between gap-3">
              <span>{e.event_name} <span className="text-muted">({e.origin})</span></span>
              <span className={e.status === "sent" ? "text-emerald-700" : e.status === "failed" ? "text-red-700" : "text-muted"}>
                {e.status} · {timeAgo(e.created_at)}
              </span>
            </li>
          ))}
        </ul>
      </details>

      <details className="rounded-2xl border border-line bg-white p-4">
        <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-muted">Edit contact</summary>
        <div className="mt-4">
          <ContactForm
            id={lead.id}
            values={{
              name: lead.name, phone: lead.phone, society: lead.society, budget_band: lead.budget_band,
              source: lead.source, ad_consent: lead.ad_consent,
            }}
          />
        </div>
      </details>
    </div>
  );
}
