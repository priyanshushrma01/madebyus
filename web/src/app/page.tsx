import Link from "next/link";
import { site, formatInr, telHref, whatsappHref } from "@/config/site";
import { displayPhone } from "@/lib/phone";
import { conceptImage, finishedImage, includedImage, styles, todayImage, transformations } from "@/config/images";
import { BeforeAfter } from "@/components/site/BeforeAfter";
import { CtaGroup, CtaLink } from "@/components/site/Cta";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Faq, faqJsonLd } from "@/components/site/Faq";
import { FormSheet } from "@/components/site/FormSheet";
import { Gallery } from "@/components/site/Gallery";
import {
  CheckIcon,
  FloorIcon,
  LampIcon,
  LayoutIcon,
  LeafIcon,
  PhoneIcon,
  SofaIcon,
  ToolIcon,
  WhatsAppIcon,
} from "@/components/site/Icons";
import { Img } from "@/components/site/Img";
import { Motion } from "@/components/site/Motion";
import { OpenEnquiryButton } from "@/components/site/OpenEnquiryButton";
import { ScopePicker } from "@/components/site/ScopePicker";
import { StickyBar } from "@/components/site/StickyBar";
import { ConsentBanner } from "@/components/site/ConsentBanner";
import { MetaPixel } from "@/components/site/MetaPixel";

function Logo() {
  return (
    <Link href="/" className="inline-flex items-baseline gap-2 text-linen">
      <span className="font-display text-[2rem] leading-none tracking-tight">{site.brand.name}</span>
      <span className="hidden text-[10.5px] uppercase tracking-[0.2em] text-linen/55 sm:inline">{site.brand.descriptor}</span>
    </Link>
  );
}

/** Splits a line into words that rise in sequence (hero only). */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <span key={i} className="word" style={{ "--i": from + i } as React.CSSProperties}>
      {w}
      {i < words.length - 1 ? " " : ""}
    </span>
  ));
}

function SectionHead({
  eyebrow,
  title,
  intro,
  className = "",
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  className?: string;
}) {
  return (
    <div data-reveal className={`mb-8 max-w-2xl md:mb-12 ${className}`}>
      <p className="eyebrow text-clay-dark!">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[2.35rem] leading-[1.02] tracking-tight text-forest md:text-[3.6rem]">{title}</h2>
      {intro && <p className="mt-3 text-[16px] leading-relaxed text-ink-soft md:mt-4 md:text-[17px]">{intro}</p>}
    </div>
  );
}

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

const RIBBON = [
  "Personalised design",
  "Free home visit",
  "Furniture, plants, lighting, flooring",
  "End-to-end execution",
  "One itemised quotation",
  "Made for Gurugram homes",
];

const STEPS = [
  ["Tell us about your balcony", "A quick call or WhatsApp, then a free home visit to measure."],
  ["Get your design concept", "Layout, materials, greenery and lighting, planned for your space."],
  ["Approve the design and quote", "Fine-tune the details, then approve one itemised quotation."],
  ["We install, you enjoy", "Our team sources, installs and styles everything."],
];

const STORY = [
  { image: todayImage, label: "Today" },
  { image: conceptImage, label: "Your design" },
  { image: finishedImage, label: "Your balcony" },
];

const INCLUDED = [
  { icon: LayoutIcon, title: "Design & layout" },
  { icon: FloorIcon, title: "Flooring & rugs" },
  { icon: SofaIcon, title: "Seating & furniture" },
  { icon: LeafIcon, title: "Plants & planters" },
  { icon: LampIcon, title: "Lighting" },
  { icon: ToolIcon, title: "Installation & styling" },
];

const CONSIDERED = ["Nothing hung outside the railing", "Drainage considered", "Plants matched to your light", "Society rules respected"];


export default function Home() {
  return (
    <>
      <MetaPixel />
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* ---------- NAV ---------- */}
      <nav className="relative z-30 bg-forest md:sticky md:top-0 md:border-b md:border-white/10">
        <div className="container-x flex h-16 items-center justify-between md:h-[4.5rem]">
          <Logo />
          <div className="flex items-center gap-2 md:gap-6">
            <a href="#inspiration" className="hidden text-sm text-linen/75 transition hover:text-linen lg:inline">Designs</a>
            <a href="#process" className="hidden text-sm text-linen/75 transition hover:text-linen lg:inline">How it works</a>
            <a href="#faq" className="hidden text-sm text-linen/75 transition hover:text-linen lg:inline">FAQ</a>
            <CtaLink kind="whatsapp" rank={1} tone="dark" size="md" placement="nav" iconOnly className="size-11! px-0! md:hidden!" />
            <CtaLink kind="call" rank={1} tone="dark" size="md" placement="nav" iconOnly className="size-11! px-0! md:hidden!" />
            <CtaLink kind="call" rank={2} tone="dark" size="md" label="short" placement="nav" className="max-md:hidden!" />
            <CtaLink kind="form" rank={0} size="md" label="short" placement="nav" arrow={false} className="max-md:hidden!" />
          </div>
        </div>
      </nav>

      {/* ---------- HERO ---------- */}
      <header className="relative overflow-clip bg-forest text-linen">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-10 size-[26rem] rounded-full bg-amber/15 blur-3xl md:right-[8%] md:size-[34rem]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-0 size-80 rounded-full bg-clay/20 blur-3xl" />
        <div className="container-x relative flex flex-col gap-5 pb-8 pt-2 md:grid md:grid-cols-[1.05fr_0.95fr] md:items-center md:gap-12 md:pb-20 md:pt-12 lg:gap-20">
          <div className="contents md:block">
            <div>
              <p className="hero-in inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-amber">
                <span className="h-px w-6 bg-amber/70" /> {site.area.tagline}
              </p>
              <h1 className="mt-3 font-display text-[2.75rem] leading-[0.98] tracking-tight sm:text-6xl md:mt-5 lg:text-[5.4rem]">
                <Words text="Your balcony," />
                <br />
                <em className="text-amber">
                  <Words text="your favourite room." from={2} />
                </em>
              </h1>
              <p className="hero-in mt-3 max-w-lg text-[15.5px] leading-relaxed text-linen/75 max-md:[@media(max-height:700px)]:hidden md:mt-6 md:text-lg" style={d(300)}>
                Complete balcony makeovers, designed for your space and installed by our team.
              </p>
            </div>

            <div id="hero-ctas" className="hero-in order-last md:mt-9" style={d(420)}>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <OpenEnquiryButton placement="hero" className="shine h-14 w-full px-7 text-[16px] sm:w-auto">
                  {site.ctaLabels.form.long}
                </OpenEnquiryButton>
                <div className="grid grid-cols-2 gap-2.5 sm:flex">
                  <CtaLink kind="whatsapp" rank={1} tone="dark" size="lg" label="short" placement="hero" className="px-5!" />
                  <CtaLink kind="call" rank={1} tone="dark" size="lg" label="short" placement="hero" className="px-5!" />
                </div>
              </div>
              <p className="mt-3 flex items-center justify-center gap-2 text-[12.5px] text-linen/60 sm:justify-start">
                <CheckIcon className="size-3.5 text-amber" /> Free home visit <span aria-hidden="true">·</span> No obligation
              </p>
            </div>
          </div>

          <div id="designs" className="hero-media w-full scroll-mt-24 md:max-w-[480px] md:justify-self-end">
            <BeforeAfter
              items={transformations}
              placement="hero_slider"
              tone="dark"
              priority
              frameClassName="h-[min(calc((100vw-2.5rem)*1.125),max(calc((100vw-2.5rem)*0.75),calc(100svh-26rem)))] md:h-auto md:aspect-[4/5]"
            />
          </div>
        </div>
      </header>

      <main>
        {/* ---------- RIBBON ---------- */}
        <section aria-label="Why homeowners choose us" className="overflow-clip border-b border-forest/10 bg-sage py-3.5 text-forest">
          <ul className="marquee">
            {[...RIBBON, ...RIBBON].map((t, i) => (
              <li key={i} aria-hidden={i >= RIBBON.length || undefined} className="flex shrink-0 items-center gap-6 pr-6 text-[13.5px] font-medium md:text-[14.5px]">
                {t}
                <LeafIcon className="size-3.5 text-clay" />
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- LIFESTYLE GALLERY ---------- */}
        <section id="inspiration" className="scroll-mt-20 overflow-clip py-14 md:py-24">
          <div className="container-x">
            <SectionHead
              eyebrow="Design inspiration"
              title={<>Made for the moments <em className="text-clay">you&apos;ll love.</em></>}
              intro="Pick a mood. We adapt it to your balcony's size, light and budget."
            />
            <Gallery items={styles} />
          </div>
        </section>

        {/* ---------- PERSONALISED DESIGN + PROCESS ---------- */}
        <section id="process" className="relative scroll-mt-20 overflow-clip bg-sage py-14 md:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 size-[30rem] rounded-full border-[60px] border-white/25" />
          <div className="container-x relative grid gap-9 md:grid-cols-[1fr_1.05fr] md:items-center md:gap-16">
            <div className="md:order-last">
              <div className="grid grid-cols-3 gap-2.5 md:gap-4">
                {STORY.map(({ image, label }, i) => (
                  <figure key={label} data-reveal style={d(i * 160)} className={i === 1 ? "md:translate-y-8" : ""}>
                    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl shadow-[0_18px_36px_-20px_rgba(21,42,32,0.5)] md:rounded-[1.4rem]">
                      <Img image={image} sizes="(min-width: 768px) 16vw, 31vw" />
                    </div>
                    <figcaption className="mt-2.5 flex items-center gap-1.5 text-[12px] font-semibold text-forest md:text-[13.5px]">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-forest text-[10px] text-linen">{i + 1}</span>
                      {label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div>
              <SectionHead
                className="mb-7! md:mb-10!"
                eyebrow="Personalised design"
                title={<>See your design <em className="text-clay">before</em> anything is installed.</>}
                intro="No catalogue balconies. We design for your space, so you can see it, change it and love it first."
              />
              <ol data-reveal className="relative space-y-5">
                <span aria-hidden="true" className="draw-line absolute bottom-5 left-[17px] top-5 w-px bg-forest/25" />
                {STEPS.map(([t, line], i) => (
                  <li key={t} data-reveal style={d(150 + i * 140)} className="relative flex gap-4">
                    <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-forest font-display text-lg text-linen shadow-[0_0_0_5px_var(--color-sage)]">
                      {i + 1}
                    </span>
                    <div className="pt-1">
                      <p className="font-semibold text-forest">{t}</p>
                      <p className="mt-0.5 text-[14.5px] leading-relaxed text-ink-soft">{line}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <OpenEnquiryButton placement="process" className="h-13 w-full px-6 text-[15px] sm:w-auto">
                  Get my balcony design
                </OpenEnquiryButton>
                <CtaLink kind="whatsapp" rank={2} size="md" text="or send photos on WhatsApp" placement="process" className="mx-auto px-0! text-forest! sm:mx-0" />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- EVERYTHING HANDLED + BUDGET ---------- */}
        <section id="included" className="py-14 md:py-24">
          <div className="container-x grid items-center gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
            <div data-reveal className="group relative hidden aspect-[4/5] overflow-hidden rounded-[1.5rem] md:block">
              <Img image={includedImage} sizes="40vw" className="transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]" />
            </div>
            <div>
              <SectionHead
                eyebrow="Everything handled"
                title={<>One team. <em className="text-clay">Every detail.</em></>}
                intro="No chasing carpenters, nurseries and electricians. One design, one quotation, one team."
              />
              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {INCLUDED.map(({ icon: Icon, title }, i) => (
                  <li
                    key={title}
                    data-reveal
                    style={d(i * 60)}
                    className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper px-3 py-3 text-[13.5px] font-medium transition hover:border-forest/25 md:text-[14px]"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sage text-forest">
                      <Icon className="size-[18px]" />
                    </span>
                    {title}
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-ink-soft">
                {CONSIDERED.map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <CheckIcon className="size-3.5 text-clay" /> {t}
                  </li>
                ))}
              </ul>

              <div data-reveal className="mt-8 rounded-[1.5rem] bg-sand p-5 md:p-7">
                <p className="font-display text-[1.75rem] leading-tight text-forest md:text-[2rem]">Designed around your budget.</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">
                  Start small or go all in. Pick a level and we&apos;ll plan around what you want to spend.
                </p>
                <div className="mt-4">
                  <ScopePicker />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- PRICING (config toggle) ---------- */}
        {site.pricing.enabled && (
          <section id="pricing" className="container-x py-14 md:py-24">
            <SectionHead eyebrow="Pricing" title={<>Options for <em>every balcony.</em></>} intro={site.pricing.note} />
            <div className="grid gap-4 md:grid-cols-3 md:gap-6">
              {site.pricing.tiers.map((t) => (
                <div
                  key={t.name}
                  className={`rounded-[var(--radius-card)] border p-6 ${"highlight" in t && t.highlight ? "border-forest bg-paper" : "border-line"}`}
                >
                  <h3 className="font-display text-3xl">{t.name}</h3>
                  <p className="mt-2 text-sm text-muted">{t.from ? `From ${formatInr(t.from)}` : "Personalised quote"}</p>
                  <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{t.description}</p>
                </div>
              ))}
            </div>
            <CtaGroup placement="pricing" className="mt-8" />
          </section>
        )}

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 bg-paper py-14 md:py-24">
          <div className="container-x grid gap-2 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <div>
              <SectionHead eyebrow="Questions" title={<>Good to <em className="text-clay">know.</em></>} intro="Anything else? Our team is a message away." />
              <div className="hidden gap-3 md:flex">
                <CtaLink kind="whatsapp" rank={1} size="md" label="short" placement="faq" />
                <CtaLink kind="call" rank={1} size="md" label="short" placement="faq" />
              </div>
            </div>
            <Faq />
          </div>
        </section>

        {/* ---------- FINAL CTA + INLINE FORM ---------- */}
        <section id="enquire" className="relative scroll-mt-20 overflow-clip bg-forest py-14 text-linen md:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-0 size-96 rounded-full bg-amber/10 blur-3xl" />
          <div className="container-x relative grid gap-8 md:grid-cols-2 md:gap-14">
            <div data-reveal className="md:py-4">
              <p className="eyebrow text-amber!">Free home visit</p>
              <h2 className="mt-3 font-display text-[2.4rem] leading-[1.02] tracking-tight md:text-[3.8rem]">
                Let&apos;s make it your <em className="text-amber">favourite room.</em>
              </h2>
              <p className="mt-3 text-[16px] leading-relaxed text-linen/75 md:text-[17px]">
                Share three quick details. Our team will call to understand your balcony and arrange your free home visit.
              </p>
              <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 text-[14px] text-linen/90 md:grid-cols-1 md:text-[15px]">
                {["Free home visit", "Personalised design", "Itemised quotation", "No obligation"].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckIcon className="mt-1 size-3.5 shrink-0 text-amber" /> {t}
                  </li>
                ))}
              </ul>
              <div className="mt-8 hidden gap-3 md:flex">
                <CtaLink kind="whatsapp" rank={1} tone="dark" size="lg" label="short" placement="final" />
                <CtaLink kind="call" rank={1} tone="dark" size="lg" label="short" placement="final" />
              </div>
            </div>
            <div data-reveal style={d(120)} className="rounded-[1.5rem] bg-paper p-5 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)] md:p-8">
              <EnquiryForm placement="final" trackStart />
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 md:hidden">
                <CtaLink kind="whatsapp" rank={1} label="short" placement="final" />
                <CtaLink kind="call" rank={1} label="short" placement="final" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- FOOTER ---------- */}
      <footer className="bg-forest-deep pb-28 pt-12 text-linen md:pb-12">
        <div className="container-x grid gap-8 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-linen/60">
              Balcony makeovers in Gurugram. Designed for your space, installed by our team.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <a href={telHref()} className="flex items-center gap-2 text-linen/80 hover:text-linen">
              <PhoneIcon className="size-4" /> {displayPhone(site.contact.phone)}
            </a>
            <a href={whatsappHref()} target="_blank" rel="noopener" className="flex items-center gap-2 text-linen/80 hover:text-linen">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
            <p className="text-linen/50">{site.contact.hours}</p>
          </div>
          <div className="text-xs leading-relaxed text-linen/50">
            <p>Balcony images on this site are digitally created design concepts, not photographs of completed projects.</p>
            <p className="mt-3 flex gap-4">
              <Link href="/privacy" className="underline">Privacy</Link>
              <span>© {new Date().getFullYear()} {site.brand.name}</span>
            </p>
          </div>
        </div>
      </footer>

      <StickyBar />
      <FormSheet />
      <ConsentBanner />
    </>
  );
}
