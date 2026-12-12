"use client";

import { useActionState, useRef } from "react";
import { serviceArea, site } from "@/config/site";
import { LEAD_SOURCES } from "@/config/leads";
import {
  addNoteAction, createLeadAction, saveContactAction, saveDetailsAction, type ActionResult,
} from "@/app/admin/actions";

const input = "mt-1 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[16px] focus:border-ink focus:outline-none";
const label = "block text-xs font-medium uppercase tracking-wide text-muted";

function Feedback({ state }: { state: ActionResult | null }) {
  if (!state) return null;
  return (
    <p aria-live="polite" className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>
      {state.message}
      {state.events?.map((e) => ` ${e.name}: ${e.status === "skipped" ? "logged (Meta not connected)" : e.status}.`)}
    </p>
  );
}

export function DetailsForm({
  id, status, values,
}: {
  id: string;
  status: string;
  values: { quoted_amount: number | null; booking_value: number | null; visit_at: string; follow_up_at: string; lost_reason: string | null };
}) {
  const [state, action, pending] = useActionState(saveDetailsAction.bind(null, id), null);
  const emphasise = (k: string) =>
    (k === "visit_at" && status === "visit_scheduled") ||
    (k === "quoted_amount" && status === "quotation_sent") ||
    (k === "booking_value" && status === "won") ||
    (k === "lost_reason" && status === "lost");
  const box = (k: string) => (emphasise(k) ? "rounded-xl bg-amber-50 p-2 -m-2" : "");
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={box("follow_up_at")}>
          <label className={label} htmlFor="follow_up_at">Next follow-up</label>
          <input id="follow_up_at" name="follow_up_at" type="datetime-local" defaultValue={values.follow_up_at} className={input} />
        </div>
        <div className={box("visit_at")}>
          <label className={label} htmlFor="visit_at">Home visit</label>
          <input id="visit_at" name="visit_at" type="datetime-local" defaultValue={values.visit_at} className={input} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className={box("quoted_amount")}>
          <label className={label} htmlFor="quoted_amount">Quoted (₹)</label>
          <input id="quoted_amount" name="quoted_amount" inputMode="numeric" defaultValue={values.quoted_amount ?? ""} className={input} placeholder="e.g. 32000" />
        </div>
        <div className={box("booking_value")}>
          <label className={label} htmlFor="booking_value">Booking value (₹)</label>
          <input id="booking_value" name="booking_value" inputMode="numeric" defaultValue={values.booking_value ?? ""} className={input} placeholder="Final amount" />
        </div>
      </div>
      <div className={box("lost_reason")}>
        <label className={label} htmlFor="lost_reason">Lost / unqualified reason</label>
        <input id="lost_reason" name="lost_reason" defaultValue={values.lost_reason ?? ""} className={input} placeholder="e.g. budget, outside area, tenant" />
      </div>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="h-11 rounded-full bg-ink px-6 text-sm font-medium text-paper disabled:opacity-60">
          {pending ? "Saving…" : "Save details"}
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function NoteForm({ id }: { id: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(async (prev: ActionResult | null, fd: FormData) => {
    const r = await addNoteAction(id, prev, fd);
    if (r.ok) ref.current?.reset();
    return r;
  }, null);
  return (
    <form ref={ref} action={action} className="space-y-2">
      <textarea
        name="body"
        rows={3}
        placeholder="Call notes: balcony size, style, budget, timing…"
        className="w-full rounded-xl border border-line bg-white p-3.5 text-[16px] focus:border-ink focus:outline-none"
      />
      <div className="flex items-center gap-3">
        <button disabled={pending} className="h-11 rounded-full border border-ink px-5 text-sm font-medium disabled:opacity-60">
          {pending ? "Adding…" : "Add note"}
        </button>
        {state && !state.ok && <Feedback state={state} />}
      </div>
    </form>
  );
}

type ContactValues = { name: string; phone: string; society: string | null; budget_band: string | null; source: string; ad_consent: boolean };

function ContactFields({ v }: { v?: Partial<ContactValues> }) {
  return (
    <>
      <div>
        <label className={label} htmlFor="name">Name</label>
        <input id="name" name="name" required defaultValue={v?.name} className={input} />
      </div>
      <div>
        <label className={label} htmlFor="phone">Mobile</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" required defaultValue={v?.phone?.replace(/^\+91/, "")} className={input} placeholder="10-digit number" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="source">Source</label>
          <select id="source" name="source" defaultValue={v?.source ?? "phone"} className={input}>
            {LEAD_SOURCES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="budget_band">Budget</label>
          <select id="budget_band" name="budget_band" defaultValue={v?.budget_band ?? ""} className={input}>
            <option value="">Unknown</option>
            {site.budgetBands.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="society">Society or sector</label>
        <input id="society" name="society" defaultValue={v?.society ?? ""} list="societies" className={input} />
        <datalist id="societies">
          {serviceArea.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>
      <label className="flex items-start gap-3 rounded-xl bg-linen p-3 text-sm">
        <input type="checkbox" name="ad_consent" defaultChecked={v?.ad_consent ?? false} className="mt-0.5 size-5 accent-ink" />
        <span>
          Customer agreed to ad measurement
          <span className="block text-xs text-muted">Only then are status changes sent to Meta (hashed).</span>
        </span>
      </label>
    </>
  );
}

export function NewLeadForm() {
  const [state, action, pending] = useActionState(createLeadAction, null);
  return (
    <form action={action} className="space-y-4">
      <ContactFields />
      <div>
        <label className={label} htmlFor="note">First note</label>
        <textarea id="note" name="note" rows={3} className="mt-1 w-full rounded-xl border border-line bg-white p-3.5 text-[16px] focus:border-ink focus:outline-none" />
      </div>
      <Feedback state={state} />
      <button disabled={pending} className="h-12 w-full rounded-full bg-ink font-medium text-paper disabled:opacity-60">
        {pending ? "Saving…" : "Save lead"}
      </button>
    </form>
  );
}

export function ContactForm({ id, values }: { id: string; values: ContactValues }) {
  const [state, action, pending] = useActionState(saveContactAction.bind(null, id), null);
  return (
    <form action={action} className="space-y-4">
      <ContactFields v={values} />
      <div className="flex items-center gap-3">
        <button disabled={pending} className="h-11 rounded-full bg-ink px-6 text-sm font-medium text-paper disabled:opacity-60">
          {pending ? "Saving…" : "Save contact"}
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}
