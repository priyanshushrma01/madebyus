import { requireAdmin } from "@/lib/auth";
import { LocationFit } from "@/components/admin/LocationFit";
import Link from "next/link";
import { LEAD_STATUSES, OPEN_STATUSES, statusMeta } from "@/config/leads";
import { budgetLabel } from "@/config/site";
import { countByStatus, listLeads } from "@/lib/leads";
import { displayPhone } from "@/lib/phone";
import { formatDateTime, timeAgo } from "@/lib/format";
import { PhoneIcon, WhatsAppIcon } from "@/components/site/Icons";

export default async function Leads({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = typeof sp.s === "string" ? sp.s : "open";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const statuses = filter === "all" ? undefined : filter === "open" ? OPEN_STATUSES : [filter];
  const [leads, counts] = await Promise.all([listLeads({ statuses, q: q || undefined }), countByStatus()]);
  const openCount = OPEN_STATUSES.reduce((n, s) => n + (counts[s] ?? 0), 0);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const chips = [
    { value: "open", label: "Open", n: openCount },
    ...LEAD_STATUSES.map((s) => ({ value: s.value, label: s.label, n: counts[s.value] ?? 0 })),
    { value: "all", label: "All", n: total },
  ];

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-4xl">Leads</h1>
        <Link href="/admin/leads/new" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-paper">
          + Add lead
        </Link>
      </div>

      <form className="mt-4">
        <input type="hidden" name="s" value={filter} />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, phone or society"
          className="h-11 w-full rounded-xl border border-line bg-white px-4 text-[16px] focus:border-ink focus:outline-none"
        />
      </form>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2">
        {chips.map((c) => (
          <Link
            key={c.value}
            href={`/admin?s=${c.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm ${
              filter === c.value ? "border-ink bg-ink text-paper" : "border-line bg-white text-ink-soft"
            }`}
          >
            {c.label}
            <span className={filter === c.value ? "text-paper/70" : "text-muted"}>{c.n}</span>
          </Link>
        ))}
      </div>

      <ul className="mt-3 space-y-2.5">
        {leads.length === 0 && (
          <li className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">No leads here yet.</li>
        )}
        {leads.map((l) => {
          const st = statusMeta(l.status);
          const overdue = l.follow_up_at && new Date(l.follow_up_at) < new Date();
          const budget = budgetLabel(l.budget_band);
          const digits = l.phone.replace(/\D/g, "");
          return (
            <li key={l.id} className="relative rounded-2xl border border-line bg-white p-4">
              <Link href={`/admin/leads/${l.id}`} className="absolute inset-0 rounded-2xl" aria-label={`Open ${l.name}`} />
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-medium">{l.name}</p>
                  <p className="mt-0.5 truncate text-sm text-muted">
                    {[l.society, budget].filter(Boolean).join(" · ") || displayPhone(l.phone)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${st.tone}`}>{st.label}</span>
                  <LocationFit society={l.society} />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  {timeAgo(l.created_at)}
                  {l.utm_campaign ? ` · ${l.utm_campaign}` : l.source !== "website_form" ? ` · ${l.source}` : ""}
                  {l.visit_at && l.status === "visit_scheduled" ? ` · Visit ${formatDateTime(l.visit_at)}` : ""}
                  {l.follow_up_at && (
                    <span className={overdue ? "font-medium text-red-700" : ""}> · Follow up {formatDateTime(l.follow_up_at)}</span>
                  )}
                </p>
                <div className="relative z-10 flex gap-2">
                  <a href={`tel:${l.phone}`} aria-label={`Call ${l.name}`} className="grid size-10 place-items-center rounded-full border border-line">
                    <PhoneIcon className="size-[18px]" />
                  </a>
                  <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener" aria-label={`WhatsApp ${l.name}`} className="grid size-10 place-items-center rounded-full border border-line text-wa">
                    <WhatsAppIcon className="size-[18px]" />
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
