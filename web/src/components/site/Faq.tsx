/**
 * Purchase objections only. Every answer must be something the team can deliver today:
 * no visit-speed, install-duration or guarantee promises until operations validate them.
 */
const faqs: { q: string; a: string }[] = [
  {
    q: "How much does a balcony makeover cost?",
    a: "It depends on your balcony's size and what you'd like. A refresh with plants, planters and lighting costs far less than a complete makeover with flooring and custom seating. After your consultation we share a transparent, itemised quotation, so you see exactly what you're paying for before anything is ordered.",
  },
  {
    q: "Is the consultation and home visit free?",
    a: "Yes. The design consultation and home visit are both free, with no obligation to go ahead. We'll arrange a time that suits you, subject to availability.",
  },
  {
    q: "Can I customise the design to my budget?",
    a: "Yes. Share a rough budget and we'll design to it, prioritising what makes the biggest difference. You can also start with the essentials and add to the space later.",
  },
  {
    q: "What's included in a makeover?",
    a: "Depending on your design: layout planning, flooring such as deck tiles or rugs, seating and furniture, plants and planters, lighting, and installation and styling by our team. Everything is listed in your itemised quotation.",
  },
  {
    q: "How long does a makeover take?",
    a: "It depends on the design and the availability of the furniture, plants and materials you choose. We'll share a realistic timeline with your quotation, before you decide to go ahead.",
  },
  {
    q: "Can you transform a small balcony?",
    a: "Yes. Small balconies often benefit the most. The right scale of furniture, foldable pieces and greenery kept inside the railing can turn a narrow space into a proper place to sit.",
  },
  {
    q: "What happens during the home visit?",
    a: "We look at your balcony's size, light and condition, talk through how you'd like to use the space and what you'd like to spend, and take measurements for your design. There's no obligation to go ahead.",
  },
  {
    q: "What about maintenance?",
    a: "We choose plants for your balcony's light, heat and dust, and for how much time you have for care. When we hand over, we'll explain how to look after everything.",
  },
  {
    q: "Which areas do you serve?",
    a: "We work with homes in Gurugram, subject to location availability. Tell us your society or sector and we'll confirm when we speak.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[16px] font-medium md:text-[17px] [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-forest/20 text-base text-forest transition duration-300 group-open:rotate-45 group-open:border-forest group-open:bg-forest group-open:text-linen">
              +
            </span>
          </summary>
          <p className="pb-5 pr-8 text-[15px] leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};
