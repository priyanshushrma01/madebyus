"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { site } from "@/config/site";
import { STATUS_VALUES, statusMeta, LEAD_SOURCES } from "@/config/leads";
import {
  checkPassword, clearLoginFailures, createSession, destroySession, loginBlocked, recordLoginFailure, requireAdmin,
} from "@/lib/auth";
import { addActivity, createLead, getLead, updateLead, type LeadPatch } from "@/lib/leads";
import { syncCrmEvents } from "@/lib/meta/crm";
import { normalizeIndianMobile } from "@/lib/phone";
import { clientIp } from "@/lib/request";
import { fromLocalInput } from "@/lib/format";

export type ActionResult = { ok: boolean; message?: string; events?: { name: string; status: string }[] };

/* ---------- auth ---------- */

export async function login(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const key = `login:${clientIp(await headers())}`;
  if (loginBlocked(key)) return { ok: false, message: "Too many attempts. Try again in 15 minutes." };
  if (!checkPassword(String(fd.get("password") || ""))) {
    recordLoginFailure(key);
    return { ok: false, message: "Wrong password." };
  }
  clearLoginFailures(key);
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ---------- leads ---------- */

const NewLeadSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  phone: z.string().trim().min(10, "Phone is required"),
  source: z.enum(LEAD_SOURCES.map((s) => s.value) as [string, ...string[]]),
  society: z.string().trim().max(120).optional(),
  budget_band: z.string().max(40).optional(),
  note: z.string().trim().max(2000).optional(),
  ad_consent: z.literal("on").optional(),
});

export async function createLeadAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const p = NewLeadSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: p.error.issues[0]?.message };
  const phone = normalizeIndianMobile(p.data.phone);
  if (!phone) return { ok: false, message: "Enter a valid 10-digit Indian mobile number." };
  const lead = await createLead({
    name: p.data.name,
    phone,
    source: p.data.source,
    society: p.data.society || null,
    budget_band: p.data.budget_band || null,
    status: "contacted",
    ad_consent: p.data.ad_consent === "on",
  });
  await addActivity(lead.id, "system", `Added manually (${p.data.source})`);
  if (p.data.note) await addActivity(lead.id, "note", p.data.note);
  revalidatePath("/admin");
  redirect(`/admin/leads/${lead.id}`);
}

function summarise(results: Awaited<ReturnType<typeof syncCrmEvents>>) {
  return results
    .filter((r) => r.result.status !== "duplicate")
    .map((r) => ({ name: r.name, status: r.result.status }));
}

export async function setStatusAction(id: string, status: string): Promise<ActionResult> {
  await requireAdmin();
  if (!STATUS_VALUES.includes(status as never)) return { ok: false, message: "Unknown status" };
  const before = await getLead(id);
  if (!before) return { ok: false, message: "Lead not found" };
  if (before.status === status) return { ok: true };
  const lead = await updateLead(id, { status });
  if (!lead) return { ok: false, message: "Lead not found" };
  await addActivity(id, "status", `${statusMeta(before.status).label} → ${statusMeta(status).label}`);
  const events = summarise(await syncCrmEvents(lead));
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin");
  return { ok: true, events, message: lead.ad_consent ? undefined : "No ad consent: nothing sent to Meta." };
}

const num = z.preprocess((v) => (v === "" || v == null ? null : Number(String(v).replace(/[^\d]/g, ""))), z.number().int().min(0).max(1e8).nullable());

const DetailsSchema = z.object({
  quoted_amount: num.optional(),
  booking_value: num.optional(),
  visit_at: z.string().optional(),
  follow_up_at: z.string().optional(),
  lost_reason: z.string().trim().max(200).optional(),
});

export async function saveDetailsAction(id: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const p = DetailsSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Check the amounts." };
  const patch: LeadPatch = {};
  if (fd.has("quoted_amount")) patch.quoted_amount = p.data.quoted_amount ?? null;
  if (fd.has("booking_value")) patch.booking_value = p.data.booking_value ?? null;
  if (fd.has("visit_at")) patch.visit_at = fromLocalInput(p.data.visit_at);
  if (fd.has("follow_up_at")) patch.follow_up_at = fromLocalInput(p.data.follow_up_at);
  if (fd.has("lost_reason")) patch.lost_reason = p.data.lost_reason || null;
  const lead = await updateLead(id, patch);
  if (!lead) return { ok: false, message: "Lead not found" };
  const events = summarise(await syncCrmEvents(lead));
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin");
  return { ok: true, message: "Saved", events };
}

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(10),
  society: z.string().trim().max(120).optional(),
  budget_band: z.string().max(40).optional(),
  source: z.string().max(40),
  ad_consent: z.literal("on").optional(),
});

export async function saveContactAction(id: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const p = ContactSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Name and phone are required." };
  const phone = normalizeIndianMobile(p.data.phone);
  if (!phone) return { ok: false, message: "Enter a valid 10-digit Indian mobile number." };
  const validBudget = site.budgetBands.some((b) => b.value === p.data.budget_band);
  await updateLead(id, {
    name: p.data.name,
    phone,
    society: p.data.society || null,
    budget_band: validBudget ? p.data.budget_band : null,
    source: p.data.source,
    ad_consent: p.data.ad_consent === "on",
  });
  revalidatePath(`/admin/leads/${id}`);
  return { ok: true, message: "Saved" };
}

export async function addNoteAction(id: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const body = String(fd.get("body") || "").trim().slice(0, 4000);
  if (!body) return { ok: false, message: "Write a note first." };
  await addActivity(id, "note", body);
  await updateLead(id, {}); // touch
  revalidatePath(`/admin/leads/${id}`);
  return { ok: true };
}
