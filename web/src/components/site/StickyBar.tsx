"use client";

import { useEffect, useState } from "react";
import { CtaLink, openEnquiry } from "./Cta";

/**
 * Mobile conversion bar. Appears once the hero CTAs have scrolled away and hides
 * while the inline enquiry form at the bottom is on screen (no duplicate CTAs).
 */
export function StickyBar() {
  const [pastHero, setPastHero] = useState(false);
  const [atForm, setAtForm] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);

  // Never cover a form: hide while the enquiry sheet is open or the keyboard is up.
  useEffect(() => {
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && t.matches("input, textarea, select");
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = (e: FocusEvent) => isField(e.target) && setTyping(false);
    const open = () => setSheetOpen(true);
    const close = () => setSheetOpen(false);
    const cOpen = () => setConsentOpen(true);
    const cClose = () => setConsentOpen(false);
    window.addEventListener("nk-consent-open", cOpen);
    window.addEventListener("nk-consent-close", cClose);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    window.addEventListener("nk-open-form", open);
    window.addEventListener("nk-close-form", close);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
      window.removeEventListener("nk-open-form", open);
      window.removeEventListener("nk-close-form", close);
      window.removeEventListener("nk-consent-open", cOpen);
      window.removeEventListener("nk-consent-close", cClose);
    };
  }, []);

  useEffect(() => {
    const hero = document.getElementById("hero-ctas");
    const form = document.getElementById("enquire");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0);
        if (e.target === form) setAtForm(e.isIntersecting);
      }
    });
    if (hero) io.observe(hero);
    if (form) io.observe(form);
    return () => io.disconnect();
  }, []);

  const show = pastHero && !atForm && !sheetOpen && !typing;
  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={`fixed inset-x-0 z-40 ${consentOpen ? "bottom-[3.25rem]" : "bottom-0"} px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[translate,opacity] duration-500 ease-[var(--ease-out-soft)] md:hidden ${
        show ? "translate-y-0 opacity-100" : "translate-y-[120%] opacity-0"
      }`}
    >
      <div className="flex items-center gap-1.5 rounded-full bg-forest-deep/95 p-1.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
        <CtaLink kind="whatsapp" rank={1} tone="dark" size="md" label="short" placement="sticky" className="flex-none gap-1.5! border-0! px-3.5!" />
        <CtaLink kind="call" rank={1} tone="dark" size="md" text="Call" placement="sticky" className="flex-none gap-1.5! border-0! px-3!" />
        <button
          type="button"
          onClick={() => openEnquiry({ placement: "sticky" })}
          className="ml-auto inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-clay px-4 text-[14.5px] font-medium text-white transition active:scale-[0.97]"
        >
          {show && <span className="ping relative size-2 shrink-0 rounded-full bg-amber" aria-hidden="true" />}
          Book free visit
        </button>
      </div>
    </div>
  );
}
