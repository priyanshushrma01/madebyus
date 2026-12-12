import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/config/site";
import { displayPhone } from "@/lib/phone";

export const metadata: Metadata = { title: `Privacy | ${site.brand.name}`, robots: { index: false } };

export default function Privacy() {
  return (
    <main className="container-x max-w-2xl py-16">
      <Link href="/" className="text-sm text-muted underline">← Back</Link>
      <h1 className="mt-6 font-display text-5xl">Privacy</h1>
      <div className="mt-8 space-y-5 leading-relaxed text-ink-soft">
        <p>
          <strong className="text-ink">What we collect.</strong> When you enquire, we keep your name, mobile number, society or
          sector, optional budget, and how you found us (for example the ad or link you clicked).
        </p>
        <p>
          <strong className="text-ink">Why.</strong> To call or message you about your balcony, arrange a consultation and
          prepare a quote. We don&apos;t sell your data.
        </p>
        <p>
          <strong className="text-ink">Advertising measurement.</strong> Only if you accept cookies, we use the Meta Pixel and
          Meta&apos;s Conversions API to measure which ads bring enquiries. Contact details shared with Meta for this are
          hashed (scrambled) before sending. If you decline, none of this is shared.
        </p>
        <p>
          <strong className="text-ink">Your choices.</strong> Ask us at any time to see, correct or delete your data:
          {" "}{site.contact.email ? `${site.contact.email} or ${displayPhone(site.contact.phone)}` : displayPhone(site.contact.phone)}.
        </p>
        <p className="text-sm text-muted">This notice is a starting point and should be reviewed before launch.</p>
      </div>
    </main>
  );
}
