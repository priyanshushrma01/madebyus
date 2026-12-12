import { locationFit } from "@/config/site";

/** Internal hint against the 3–5 km operating radius. A guide for the call, not a decision. */
export function LocationFit({ society }: { society: string | null }) {
  const fit = locationFit(society);
  const map = {
    in: ["In radius", "bg-emerald-50 text-emerald-800"],
    out: ["Outside radius?", "bg-amber-50 text-amber-800"],
    unknown: ["Check location", "bg-stone-100 text-stone-600"],
  } as const;
  const [label, tone] = map[fit];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${tone}`}>{label}</span>;
}
