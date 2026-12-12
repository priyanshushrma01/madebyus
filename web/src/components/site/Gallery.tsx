"use client";

import { useEffect, useRef, useState } from "react";
import type { StyleConcept } from "@/config/images";
import { openEnquiry } from "./Cta";
import { ArrowIcon } from "./Icons";
import { Img } from "./Img";

/**
 * Lifestyle carousel: native scroll-snap (smooth on any phone, no gesture hijacking),
 * a progress bar and counter that follow the scroll, and arrows for mouse users.
 */
export function Gallery({ items }: { items: StyleConcept[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const bar = useRef<HTMLDivElement>(null);
  const share = 1 / Math.max(1, items.length - 1);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = el.scrollWidth - el.clientWidth;
        const p = max > 0 ? el.scrollLeft / max : 0;
        if (bar.current) bar.current.style.transform = `scaleX(${Math.max(share, p)})`;
        const card = el.firstElementChild as HTMLElement | null;
        const step = card ? card.offsetWidth + 12 : el.clientWidth;
        const i = Math.min(items.length - 1, Math.round(el.scrollLeft / step));
        setIndex((prev) => (prev === i ? prev : i));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length, share]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.offsetWidth + 12), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div>
      <div
        ref={track}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 pb-1 [scrollbar-width:none] md:-mx-8 md:scroll-px-8 md:gap-5 md:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((s, i) => (
          <article
            key={s.id}
            data-reveal
            style={{ "--d": `${Math.min(i, 3) * 90}ms` } as React.CSSProperties}
            className="group w-[78%] shrink-0 snap-start sm:w-[46%] md:w-[calc((100%-2.5rem)/3)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-sage">
              <Img
                image={s.image}
                sizes="(min-width: 768px) 32vw, 78vw"
                className="transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.05] group-active:scale-[1.02]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-5 pt-20 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber">{s.name}</p>
                <h3 className="mt-1.5 font-display text-[1.75rem] leading-[1.02] md:text-[1.9rem]">{s.moment}</h3>
                <p className="mt-1.5 text-[13.5px] leading-snug text-white/80">{s.line}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openEnquiry({ style: s.name, placement: "gallery" })}
              className="mt-1 inline-flex items-center gap-1.5 py-2 text-[14px] font-semibold text-clay underline-offset-4 hover:underline"
            >
              Design mine like this <ArrowIcon className="cta-arrow size-3.5" />
            </button>
          </article>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4">
        <span className="font-display text-lg tabular-nums text-forest">
          {String(index + 1).padStart(2, "0")}
          <span className="text-muted"> / {String(items.length).padStart(2, "0")}</span>
        </span>
        <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-forest/10" aria-hidden="true">
          <div
            ref={bar}
            className="absolute inset-0 origin-left rounded-full bg-forest transition-transform duration-200"
            style={{ transform: `scaleX(${share})` }}
          />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => go(d)}
              aria-label={d < 0 ? "Previous designs" : "Next designs"}
              className="grid size-11 place-items-center rounded-full border border-forest/20 bg-paper text-forest transition hover:border-forest hover:bg-forest hover:text-linen active:scale-95"
            >
              <ArrowIcon className={`size-4 ${d < 0 ? "rotate-180" : ""}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
