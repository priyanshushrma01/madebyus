export const LEAD_STATUSES = [
  { value: "new", label: "New", tone: "bg-clay text-paper" },
  { value: "contacted", label: "Contacted", tone: "bg-amber-100 text-amber-900" },
  { value: "qualified", label: "Qualified", tone: "bg-emerald-100 text-emerald-900" },
  { value: "unqualified", label: "Unqualified", tone: "bg-stone-200 text-stone-700" },
  { value: "visit_scheduled", label: "Visit scheduled", tone: "bg-sky-100 text-sky-900" },
  { value: "visit_completed", label: "Visit done", tone: "bg-indigo-100 text-indigo-900" },
  { value: "quotation_sent", label: "Quote sent", tone: "bg-violet-100 text-violet-900" },
  { value: "won", label: "Won", tone: "bg-emerald-700 text-white" },
  { value: "lost", label: "Lost", tone: "bg-stone-300 text-stone-800" },
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"];

export const STATUS_VALUES = LEAD_STATUSES.map((s) => s.value) as [LeadStatus, ...LeadStatus[]];

export function statusMeta(value: string) {
  return LEAD_STATUSES.find((s) => s.value === value) ?? LEAD_STATUSES[0];
}

/** Open pipeline statuses, shown by default in the dashboard. */
export const OPEN_STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "qualified",
  "visit_scheduled",
  "visit_completed",
  "quotation_sent",
];

export const LEAD_SOURCES = [
  { value: "website_form", label: "Website form" },
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "referral", label: "Referral" },
  { value: "other", label: "Other" },
] as const;

export function sourceLabel(value: string) {
  return LEAD_SOURCES.find((s) => s.value === value)?.label ?? value;
}
