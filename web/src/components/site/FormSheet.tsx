"use client";

import { useEffect, useRef, useState } from "react";
import { scopeLabel } from "@/config/site";
import { track } from "@/lib/client/track";
import { EnquiryForm } from "./EnquiryForm";
import { CtaLink } from "./Cta";

/** The heading follows the CTA that opened the sheet; the form and tracking are the same. */
function copyFor(placement?: string, style?: string) {
  if (placement === "budget")
    return { title: "Get your estimate", sub: "Share three details. Our team will call to understand what you'd like and talk you through the costs." };
  if (placement === "process")
    return { title: "Get your balcony design", sub: "Share three details. Our team will call to understand your balcony, your style and your budget." };
  if (style)
    return { title: "Let's design one like this", sub: "Share three details. We'll adapt the design to your balcony's size, light and budget." };
  return { title: "Book your free home visit", sub: "Share three details. Our team will call to understand your balcony and arrange your visit." };
}

/** Bottom sheet on mobile, centred modal on desktop. Opened by every enquiry CTA. */
export function FormSheet() {
  const ref = useRef<HTMLDialogElement>(null);
  const [ctx, setCtx] = useState<{ style?: string; scope?: string; placement?: string; key: number }>({ key: 0 });

  useEffect(() => {
    const open = (e: Event) => {
      const d = (e as CustomEvent).detail ?? {};
      setCtx((c) => ({ style: d.style, scope: d.scope, placement: d.placement, key: c.key + 1 }));
      ref.current?.showModal();
      document.documentElement.dataset.sheet = "open";
      track("form_open", { placement: d.placement ?? "unknown", design: d.style, scope: d.scope });
    };
    window.addEventListener("nk-open-form", open);
    return () => window.removeEventListener("nk-open-form", open);
  }, []);

  const placement = ctx.placement ?? "sheet";
  const copy = copyFor(ctx.placement, ctx.style);

  return (
    <dialog
      ref={ref}
      aria-labelledby="sheet-title"
      onClose={() => {
        delete document.documentElement.dataset.sheet;
        window.dispatchEvent(new Event("nk-close-form"));
      }}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="sheet m-0 mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-paper p-0 text-ink shadow-2xl md:m-auto md:max-w-[30rem] md:rounded-[1.75rem]"
    >
      <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 md:p-8">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" />
        <div className="flex items-start justify-between gap-4">
          <h2 id="sheet-title" tabIndex={-1} autoFocus className="outline-none font-display text-[1.9rem] leading-[1.05] md:text-[2.1rem]">
            {copy.title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-mr-2 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-2xl leading-none text-muted hover:bg-linen"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{copy.sub}</p>
        <ol aria-label="What happens next" className="mt-4 grid grid-cols-3 gap-1.5 text-center text-[12px] font-medium leading-tight text-forest">
          {["We call you", "Free home visit", "Your design & quote"].map((t, i) => (
            <li key={t} className="flex flex-col items-center gap-1.5 rounded-xl bg-sage/70 px-1.5 py-2.5">
              <span className="grid size-5 place-items-center rounded-full bg-forest text-[10px] text-linen">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
        {(ctx.style || ctx.scope) && (
          <p className="mt-4 rounded-xl bg-sage px-4 py-2.5 text-sm text-ink-soft">
            {ctx.style && (
              <>
                Design you liked: <span className="font-medium text-ink">{ctx.style}</span>
              </>
            )}
            {ctx.style && ctx.scope && <span aria-hidden="true"> · </span>}
            {ctx.scope && (
              <>
                Makeover level: <span className="font-medium text-ink">{scopeLabel(ctx.scope)}</span>
              </>
            )}
          </p>
        )}
        <div className="mt-5">
          <EnquiryForm key={ctx.key} style={ctx.style} scope={ctx.scope} placement={placement} />
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-center text-xs text-muted">Prefer to talk now?</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <CtaLink kind="whatsapp" rank={1} label="short" placement={`${placement}_sheet`} style={ctx.style} scope={ctx.scope} />
            <CtaLink kind="call" rank={1} label="short" placement={`${placement}_sheet`} style={ctx.style} />
          </div>
        </div>
      </div>
    </dialog>
  );
}
