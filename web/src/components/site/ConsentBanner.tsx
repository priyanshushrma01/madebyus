"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { site } from "@/config/site";
import { getConsent, setConsent } from "@/lib/client/track";

export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (getConsent() === null) {
      const t = setTimeout(() => {
        setOpen(true);
        window.dispatchEvent(new Event("nk-consent-open"));
      }, 1200);
      return () => clearTimeout(t);
    }
  }, []);
  if (!open) return null;
  const choose = (v: "granted" | "denied") => {
    setConsent(v);
    setOpen(false);
    window.dispatchEvent(new Event("nk-consent-close"));
  };
  // Compact and pinned to the bottom edge so it never covers the hero CTAs.
  // The sticky CTA bar stays hidden while this is open.
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-2 rounded-t-2xl border-t border-line bg-paper pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-4 pr-2 pt-2 shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.35)] md:inset-x-auto md:bottom-6 md:left-6 md:max-w-md md:rounded-2xl md:border md:pb-2">
      <p className="min-w-0 flex-1 text-[12px] leading-snug text-ink-soft">
        Cookies help us measure our ads.{" "}
        <Link href="/privacy" className="-my-2 inline-block py-2 underline">Privacy</Link>
      </p>
      <button onClick={() => choose("granted")} className="h-9 shrink-0 rounded-full bg-ink px-4 text-[13px] font-medium text-paper">
        {site.consentMode === "banner" ? "Accept" : "OK"}
      </button>
      <button onClick={() => choose("denied")} className="h-9 shrink-0 rounded-full px-2 text-[13px] text-muted hover:text-ink">
        No thanks
      </button>
    </div>
  );
}
