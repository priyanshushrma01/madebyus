/**
 * Everything the founders may want to change without touching components.
 * Brand name, contact numbers and domain can also be overridden with
 * NEXT_PUBLIC_* environment variables (see .env.example).
 */

const env = (key: string, fallback: string) => process.env[key] || fallback;

export type CtaKind = "form" | "whatsapp" | "call";

export const PLACEHOLDER_PHONE = "+910000000000";
/** The business number (calls and WhatsApp). Env vars can override it. */
export const BUSINESS_PHONE = "+919818713771";

export const site = {
  brand: {
    // Change here or with NEXT_PUBLIC_BRAND_NAME.
    name: env("NEXT_PUBLIC_BRAND_NAME", "Made by Us"),
    descriptor: "Balcony makeovers",
    city: "Gurugram",
    domain: env("NEXT_PUBLIC_SITE_URL", process.env.NODE_ENV === "production" ? "https://madebyuswithlove.com" : "http://localhost:3000"),
  },

  contact: {
    // E.164 without spaces, e.g. +919876543210. A production build refuses to run with the placeholder (next.config.ts).
    phone: env("NEXT_PUBLIC_PHONE", BUSINESS_PHONE),
    whatsapp: env("NEXT_PUBLIC_WHATSAPP", BUSINESS_PHONE),
    // Empty until a mailbox exists; the privacy page then lists only the phone number.
    email: env("NEXT_PUBLIC_EMAIL", ""),
    hours: "Mon–Sat, 10am–7pm",
    whatsappMessage: "Hi! I'd like to know more about a makeover for my balcony.",
    whatsappPhotoMessage: "Hi! Here are some photos of my balcony for the design consultation.",
  },

  /**
   * CTA hierarchy. The first entry is styled as primary everywhere
   * (hero, sticky bar, section CTAs). Reorder to test different journeys.
   */
  ctaOrder: ["form", "whatsapp", "call"] as CtaKind[],

  ctaLabels: {
    form: { long: "Book a free home visit", short: "Free home visit" },
    whatsapp: { long: "WhatsApp us", short: "WhatsApp" },
    call: { long: "Call our team", short: "Call" },
  } satisfies Record<CtaKind, { long: string; short: string }>,

  /**
   * Public copy says "Gurugram" only. The real operating radius (3–5 km around Sector 44)
   * is an internal qualification and ad-targeting constraint: see `serviceArea` below.
   */
  area: {
    public: "Gurugram",
    tagline: "Balcony makeovers in Gurugram",
  },

  /** Optional budget bands in the enquiry form. These describe the customer's budget, not our prices. */
  /** Makeover levels shown in the budget section. Descriptive only: no prices until vendor costs are validated. */
  scopes: [
    { value: "refresh", label: "Refresh", line: "Plants, planters, lighting and soft touches" },
    { value: "makeover", label: "Makeover", line: "Flooring, seating, greenery and lighting" },
    { value: "signature", label: "Signature", line: "Custom pieces, fully designed and styled" },
  ],

  budgetBands: [
    { value: "under_15k", label: "Under ₹15k" },
    { value: "15_25k", label: "₹15k–25k" },
    { value: "25_50k", label: "₹25k–50k" },
    { value: "50k_plus", label: "₹50k+" },
    { value: "not_sure", label: "Not sure yet" },
  ],

  /**
   * Pricing section. Disabled until vendor costs are validated.
   * `from` is optional: leave it null to show "Personalised quote".
   */
  pricing: {
    enabled: false,
    note: "Every balcony is different. You get a transparent, itemised quotation after your consultation.",
    tiers: [
      {
        name: "Refresh",
        from: null as number | null,
        description: "A styled update: greenery, planters, lighting and soft furnishings, arranged by our designers.",
      },
      {
        name: "Complete makeover",
        from: null as number | null,
        description: "Flooring, seating, greenery, lighting and soft furnishings, designed as one space.",
        highlight: true,
      },
      {
        name: "Signature",
        from: null as number | null,
        description: "Custom furniture, layered lighting and premium materials for larger balconies.",
      },
    ],
  },

  /**
   * Meta event names. CTA clicks and form opens are custom intent events, never Lead or Contact:
   * a click on Call or WhatsApp is not a confirmed conversation.
   */
  metaEvents: {
    pageView: "PageView",
    formOpen: "EnquiryOpen",
    formSubmit: "EnquirySubmit",
    lead: "Lead",
    whatsappClick: "WhatsAppClick",
    callClick: "CallClick",
    qualified: "QualifiedLead",
    visitScheduled: "Schedule",
    won: "Purchase",
  },

  /**
   * "banner": Pixel and click events only after the visitor accepts.
   * "notice": tracking runs by default with a dismissible notice ("No thanks" opts out).
   * Switched to "notice" on 14 Dec 2026 (founder): banner mode sent Meta nothing from ad traffic.
   */
  consentMode: "notice" as "banner" | "notice",
};

/** Legacy budget values from earlier form versions, for display in the admin only. */
const legacyBudgetLabels: Record<string, string> = {
  under_20k: "Under ₹20k",
  "20_40k": "₹20k–40k",
  "40_75k": "₹40k–75k",
  "75k_plus": "₹75k+",
};

export type ScopeValue = (typeof site.scopes)[number]["value"];

export function scopeLabel(value: string | null | undefined) {
  if (!value) return null;
  return site.scopes.find((s) => s.value === value)?.label ?? value;
}

export function budgetLabel(value: string | null | undefined) {
  if (!value) return null;
  return site.budgetBands.find((b) => b.value === value)?.label ?? legacyBudgetLabels[value] ?? value;
}

export function whatsappHref(message = site.contact.whatsappMessage) {
  const number = site.contact.whatsapp.replace(/[^\d]/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** WhatsApp message that carries the design and/or makeover level the visitor picked. */
export function whatsappMessageFor(design?: string | null, scope?: string | null) {
  const level = scopeLabel(scope);
  if (design && level) return `Hi! I liked the "${design}" balcony design and I'm thinking of a ${level.toLowerCase()}. Could you help with my balcony?`;
  if (design) return `Hi! I liked the "${design}" balcony design. I'd like something similar for my balcony.`;
  if (level) return `Hi! I'm interested in a balcony ${level.toLowerCase()}. Could you share an estimate for my balcony?`;
  return site.contact.whatsappMessage;
}

export function telHref() {
  return `tel:${site.contact.phone}`;
}

export function formatInr(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

/* ---------------------------------------------------------------------------------------------
 * INTERNAL: operating radius for qualification. Never rendered on the public site.
 * 3–5 km around Sector 44 (see research/sector44-service-area.md).
 * ------------------------------------------------------------------------------------------- */

export const serviceArea = {
  sectors: new Set([26, 27, 28, 29, 30, 31, 32, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 57]),
  keywords: [
    "dlf phase", "dlf ph", "golf course road", "gcr", "sushant lok", "south city", "ardee", "park place", "crest", "belaire",
    "magnolias", "aralias", "wellington", "princeton", "carlton", "westend", "richmond", "ridgewood", "hamilton",
    "windsor", "regency park", "world spa", "belmonte", "exotica", "atlantis", "palm springs", "central park", "suncity",
    "essel", "ansal",
  ],
  /** Society suggestions for the admin's manual-lead form. */
  suggestions: [
    "DLF Park Place", "DLF The Crest", "DLF The Belaire", "DLF The Magnolias", "DLF The Aralias", "DLF Wellington Estate",
    "DLF Princeton Estate", "DLF Carlton Estate", "DLF Westend Heights", "DLF Richmond Park", "DLF Ridgewood Estate",
    "DLF Hamilton Court", "DLF Windsor Court", "DLF Regency Park", "Unitech World Spa", "Vipul Belmonte",
    "Parsvnath Exotica", "Raheja Atlantis", "Emaar Palm Springs", "Central Park", "Suncity Essel Towers", "Ardee City",
    "Ansal Sushant Estate", "Sushant Lok 1", "South City 1",
  ],
};

/** Rough location check for the admin: "in" (inside radius), "out" (a sector outside it) or "unknown". */
export function locationFit(society: string | null | undefined): "in" | "out" | "unknown" {
  if (!society) return "unknown";
  const s = society.toLowerCase();
  const m = s.match(/\b(?:sector|sec\.?|s)\s*-?\s*(\d{1,3})\b/);
  if (m) return serviceArea.sectors.has(Number(m[1])) ? "in" : "out";
  return serviceArea.keywords.some((k) => s.includes(k)) ? "in" : "unknown";
}
