"use client";

import { site, telHref, whatsappHref, whatsappMessageFor, type CtaKind } from "@/config/site";
import { track } from "@/lib/client/track";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "./Icons";

/**
 * Opens the enquiry modal / bottom sheet. `style` is the design the visitor picked and
 * `scope` the makeover level (refresh / makeover / signature), if any.
 */
export type EnquiryContext = { style?: string; scope?: string; placement?: string };
export function openEnquiry(opts: EnquiryContext = {}) {
  window.dispatchEvent(new CustomEvent("nk-open-form", { detail: opts }));
}

type Tone = "light" | "dark";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-300 active:scale-[0.97] focus-visible:outline-offset-2 whitespace-nowrap";

function classes(rank: number, tone: Tone, size: "md" | "lg") {
  const s = size === "lg" ? "h-13 px-6 text-[15px]" : "h-11 px-5 text-sm";
  if (rank === 0)
    return `${base} ${s} bg-clay text-white shadow-[0_10px_24px_-12px_rgba(173,82,48,0.9)] hover:bg-clay-dark hover:shadow-[0_14px_28px_-12px_rgba(173,82,48,0.95)]`;
  if (rank === 1)
    return `${base} ${s} border ${tone === "dark" ? "border-linen/30 text-linen hover:border-linen/70 hover:bg-white/5" : "border-forest/20 bg-paper text-ink hover:border-forest/50"}`;
  return `${base} ${s} ${tone === "dark" ? "text-linen/90 hover:text-white" : "text-ink-soft hover:text-ink"} underline-offset-4 hover:underline px-2`;
}

export function CtaLink({
  kind,
  rank,
  tone = "light",
  size = "md",
  label = "long",
  text,
  placement,
  style,
  scope,
  arrow = true,
  iconOnly = false,
  className = "",
}: {
  kind: CtaKind;
  rank: number;
  tone?: Tone;
  size?: "md" | "lg";
  label?: "long" | "short";
  /** Override the configured label. */
  text?: string;
  placement: string;
  /** Design preference to carry into the form or WhatsApp message. */
  style?: string;
  /** Makeover level to carry into the form or WhatsApp message. */
  scope?: string;
  arrow?: boolean;
  /** Show only the icon; the label stays for screen readers. */
  iconOnly?: boolean;
  className?: string;
}) {
  const label_ = text ?? site.ctaLabels[kind][label];
  const t = iconOnly ? <span className="sr-only">{label_}</span> : label_;
  const cls = `${classes(rank, tone, size)} ${className}`;
  if (kind === "form") {
    return (
      <button type="button" className={cls} onClick={() => openEnquiry({ style, scope, placement })}>
        {t}
        {rank === 0 && arrow && <ArrowIcon className="cta-arrow size-4" />}
      </button>
    );
  }
  if (kind === "whatsapp") {
    return (
      <a
        href={whatsappHref(whatsappMessageFor(style, scope))}
        target="_blank"
        rel="noopener"
        className={cls}
        onClick={() => track("whatsapp_click", { placement, design: style, scope })}
      >
        <WhatsAppIcon className={`size-[18px] ${rank === 0 ? "" : tone === "dark" ? "text-[#5fd08f]" : "text-wa"}`} />
        {t}
      </a>
    );
  }
  return (
    <a href={telHref()} className={cls} onClick={() => track("call_click", { placement, design: style, scope })}>
      <PhoneIcon className="size-[17px]" />
      {t}
    </a>
  );
}

/**
 * Primary CTA on its own row, the other two side by side beneath it on mobile;
 * all three in one row from `sm` up. Order follows `site.ctaOrder`.
 */
export function CtaGroup({
  placement,
  tone = "light",
  size = "lg",
  only,
  style,
  className = "",
}: {
  placement: string;
  tone?: Tone;
  size?: "md" | "lg";
  only?: CtaKind[];
  style?: string;
  className?: string;
}) {
  const order = site.ctaOrder.filter((k) => !only || only.includes(k));
  const [primary, ...rest] = order;
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center ${className}`}>
      <CtaLink kind={primary} rank={0} tone={tone} size={size} placement={placement} style={style} className="w-full sm:w-auto" />
      {rest.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
          {rest.map((k) => (
            <CtaLink key={k} kind={k} rank={1} tone={tone} size={size} label="short" placement={placement} style={style} className="px-4!" />
          ))}
        </div>
      )}
    </div>
  );
}
