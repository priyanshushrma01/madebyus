"use client";

import { openEnquiry } from "./Cta";
import { ArrowIcon } from "./Icons";

/** Primary (terracotta) button with contextual copy. Every one opens the same enquiry sheet. */
export function OpenEnquiryButton({
  placement,
  style,
  scope,
  className = "",
  children,
}: {
  placement: string;
  style?: string;
  scope?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => openEnquiry({ placement, style, scope })}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-clay font-medium text-white shadow-[0_12px_28px_-12px_rgba(173,82,48,0.95)] transition duration-300 hover:bg-clay-dark hover:shadow-[0_16px_32px_-12px_rgba(173,82,48,1)] active:scale-[0.97] ${className}`}
    >
      {children}
      <ArrowIcon className="cta-arrow size-4" />
    </button>
  );
}
