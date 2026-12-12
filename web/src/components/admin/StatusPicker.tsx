"use client";

import { useState, useTransition } from "react";
import { LEAD_STATUSES } from "@/config/leads";
import { setStatusAction, type ActionResult } from "@/app/admin/actions";

export function StatusPicker({ id, current }: { id: string; current: string }) {
  const [pending, start] = useTransition();
  const [optimistic, setOptimistic] = useState(current);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [synced, setSynced] = useState(current);
  if (synced !== current) {
    setSynced(current);
    setOptimistic(current);
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {LEAD_STATUSES.map((s) => {
          const active = optimistic === s.value;
          return (
            <button
              key={s.value}
              type="button"
              disabled={pending}
              onClick={() => {
                setOptimistic(s.value);
                setResult(null);
                start(async () => {
                  const r = await setStatusAction(id, s.value);
                  if (!r.ok) setOptimistic(current);
                  setResult(r);
                });
              }}
              className={`min-h-12 rounded-xl border px-2 text-[13px] font-medium leading-tight transition active:scale-[0.97] ${
                active ? `${s.tone} border-transparent ring-2 ring-ink ring-offset-1` : "border-line bg-white text-ink-soft"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-2 min-h-5 text-xs text-muted">
        {pending && "Saving…"}
        {!pending && result && !result.ok && <span className="text-red-700">{result.message}</span>}
        {!pending && result?.ok && (
          <>
            Saved.
            {result.events?.map((e) => (
              <span key={e.name} className={e.status === "sent" ? "text-emerald-700" : e.status === "failed" ? "text-red-700" : ""}>
                {" "}{e.name}: {e.status === "skipped" ? "logged (Meta not connected)" : e.status}.
              </span>
            ))}
            {result.message && ` ${result.message}`}
          </>
        )}
      </div>
    </div>
  );
}
