"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { scopeImages } from "@/config/images";
import { CtaLink } from "./Cta";
import { OpenEnquiryButton } from "./OpenEnquiryButton";
import { Img } from "./Img";

/**
 * Three makeover levels as small visual previews. Picking one is optional; the choice
 * travels into the enquiry form, the WhatsApp message and the CRM (`leads.scope`).
 */
export function ScopePicker() {
  const [scope, setScope] = useState<string | undefined>();

  return (
    <div>
      <div role="radiogroup" aria-label="Choose a makeover level" className="grid grid-cols-3 gap-2 md:gap-3">
        {site.scopes.map((s) => {
          const on = scope === s.value;
          return (
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setScope(on ? undefined : s.value)}
              className={`group rounded-2xl p-1.5 text-left transition duration-300 ${
                on
                  ? "-translate-y-0.5 bg-forest ring-2 ring-forest shadow-[0_16px_32px_-14px_rgba(21,42,32,0.65)]"
                  : `bg-paper ring-1 ring-black/5 hover:ring-forest/30 ${scope ? "opacity-75 saturate-[0.8]" : ""}`
              }`}
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-xl">
                <Img
                  image={scopeImages[s.value]}
                  sizes="(min-width: 768px) 12vw, 30vw"
                  className="transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
                />
                <span
                  aria-hidden="true"
                  className={`absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full border-2 transition ${
                    on ? "border-amber bg-amber text-forest-deep" : "border-white/90 bg-black/15"
                  }`}
                >
                  {on && (
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                </span>
              </span>
              <span className="block px-1 pb-1 pt-2">
                <span className={`block text-[13.5px] font-semibold md:text-[14.5px] ${on ? "text-amber" : "text-forest"}`}>{s.label}</span>
                <span className={`mt-0.5 block text-[11.5px] leading-snug md:text-[12.5px] ${on ? "text-linen/85" : "text-muted"}`}>{s.line}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <OpenEnquiryButton placement="budget" scope={scope} className="h-12 w-full px-6 text-[15px] sm:w-auto">
          {scope ? `Get my ${site.scopes.find((x) => x.value === scope)?.label} estimate` : "Get my estimate"}
        </OpenEnquiryButton>
        <CtaLink kind="whatsapp" rank={2} size="md" text="or ask on WhatsApp" placement="budget" scope={scope} className="mx-auto px-0! text-forest! sm:mx-0" />
      </div>
    </div>
  );
}
