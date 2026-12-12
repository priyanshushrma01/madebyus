import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { NewLeadForm } from "@/components/admin/Forms";

export default async function NewLead() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin" className="text-sm text-muted">← Leads</Link>
      <h1 className="mt-2 font-display text-4xl">Add a lead</h1>
      <p className="mt-1 text-sm text-muted">For enquiries that came by phone, WhatsApp or referral.</p>
      <div className="mt-6">
        <NewLeadForm />
      </div>
    </>
  );
}
