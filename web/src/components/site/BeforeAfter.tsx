"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Transformation } from "@/config/images";
import { openEnquiry } from "./Cta";
import { ArrowIcon } from "./Icons";

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** Resting position: about 30% before, 70% after, so the finished design leads. */
const REST = 30;

/** Keep receiving moves when the pointer leaves the frame. Ignore pointers the browser no longer tracks. */
function capture(e: React.PointerEvent<HTMLElement>) {
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {}
}

type Drag = { id: number; x: number; y: number; engaged: boolean; moved: boolean };

/**
 * Before/after comparison with switchable designs.
 *
 * - Position lives in a CSS variable (--pos), so dragging never re-renders React.
 * - Touch: `touch-action: pan-y` keeps vertical scrolling native; we only take over once a
 *   gesture is clearly horizontal. A tap jumps the divider there.
 * - Mouse: press anywhere and drag. Keyboard: the handle is a slider (arrows, Home, End).
 * - All pairs stay mounted in one fixed-aspect frame and cross-fade, so switching is instant
 *   and there is no layout shift.
 */
export function BeforeAfter({
  items,
  placement,
  sizes = "(min-width: 1024px) 460px, (min-width: 768px) 45vw, 100vw",
  priority = false,
  tone = "light",
  frameClassName = "aspect-[8/9] md:aspect-[4/5]",
}: {
  items: Transformation[];
  placement: string;
  sizes?: string;
  priority?: boolean;
  tone?: "light" | "dark";
  /** Sizing of the image frame. */
  frameClassName?: string;
}) {
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const pos = useRef(REST);
  const drag = useRef<Drag | null>(null);
  const frame = useRef(0);
  const touched = useRef(false);

  const apply = useCallback((p: number, animate = false) => {
    const el = box.current;
    if (!el) return;
    pos.current = clamp(p);
    el.dataset.animate = animate ? "1" : "0";
    el.style.setProperty("--pos", `${pos.current}%`);
    el.style.setProperty("--p", String(pos.current));
    handle.current?.setAttribute("aria-valuenow", String(Math.round(pos.current)));
  }, []);

  const fromClientX = useCallback(
    (clientX: number, animate = false) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      const p = ((clientX - r.left) / r.width) * 100;
      if (animate) return apply(p, true);
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => apply(p));
    },
    [apply],
  );

  // Hint that the slider moves: two slow sweeps around the resting point the first time it is
  // in view, then it settles. Stops for good on any interaction; pauses while off screen.
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const PERIOD = 4200, CYCLES = 2, AMP = 24, DELAY = 500;
    let elapsed = -DELAY, last = 0, raf = 0, running = false;

    const tick = (now: number) => {
      if (touched.current) return;
      elapsed += last ? now - last : 0;
      last = now;
      if (elapsed >= PERIOD * CYCLES) return apply(REST);
      if (elapsed > 0) apply(REST + AMP * Math.sin((2 * Math.PI * elapsed) / PERIOD));
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      last = 0;
      cancelAnimationFrame(raf);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !running && !touched.current) {
          running = true;
          raf = requestAnimationFrame(tick);
        } else if (!e.isIntersecting) stop();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [apply]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    touched.current = true;
    const mouse = e.pointerType === "mouse";
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, engaged: mouse, moved: false };
    if (mouse) {
      capture(e);
      e.preventDefault();
      fromClientX(e.clientX, true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.engaged) {
      const dx = Math.abs(e.clientX - d.x);
      const dy = Math.abs(e.clientY - d.y);
      if (dy > 10 && dy > dx) return void (drag.current = null); // a scroll, not a drag
      if (dx < 6 || dx < dy) return;
      d.engaged = true;
      capture(e);
    }
    d.moved = true;
    fromClientX(e.clientX);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d && d.id === e.pointerId && !d.moved && e.pointerType !== "mouse") fromClientX(e.clientX, true); // tap to jump
    drag.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 20 : 5;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown" ? pos.current - step
      : e.key === "ArrowRight" || e.key === "ArrowUp" ? pos.current + step
      : e.key === "Home" ? 0
      : e.key === "End" ? 100
      : null;
    if (next === null) return;
    e.preventDefault();
    touched.current = true;
    apply(next, true);
  };

  const item = items[active];

  const dark = tone === "dark";

  return (
    <div>
      <div
        ref={box}
        onPointerDown={onPointerDown}
        onPointerEnter={(e) => e.pointerType === "mouse" && (touched.current = true)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onDragStart={(e) => e.preventDefault()}
        style={{ "--pos": `${REST}%`, "--p": REST } as React.CSSProperties}
        className={`ba group/ba relative w-full ${frameClassName} cursor-ew-resize touch-pan-y select-none overflow-clip rounded-[1.5rem] bg-forest-deep shadow-[0_30px_60px_-28px_rgba(0,0,0,0.55)] [-webkit-touch-callout:none]`}
      >
        {items.map((t, i) => (
          <div
            key={t.id}
            aria-hidden={i !== active}
            className={`absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-out-soft)] ${
              i === active ? "z-[1] scale-100 opacity-100" : "scale-[1.04] opacity-0"
            }`}
          >
            <Pic image={t.after} sizes={sizes} priority={priority && i === 0} />
            <div className="ba-before absolute inset-0">
              <Pic image={t.before} sizes={sizes} priority={priority && i === 0} />
            </div>
          </div>
        ))}

        <span className="ba-label-before pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
          Before
        </span>
        <span className="ba-label-after pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-paper/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-forest">
          After
        </span>

        <div className="ba-handle pointer-events-none absolute inset-y-0 z-10 w-0 -translate-x-1/2">
          <div className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-paper shadow-[0_0_10px_rgba(0,0,0,0.3)]" />
          <div
            ref={handle}
            role="slider"
            tabIndex={0}
            aria-label={`Compare before and after: ${item.label}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={REST}
            aria-valuetext="Drag to compare"
            onKeyDown={onKeyDown}
            className="pointer-events-auto absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 cursor-grab place-items-center rounded-full bg-paper text-forest shadow-[0_6px_20px_rgba(0,0,0,0.3)] ring-4 ring-white/25 transition-transform duration-300 group-hover/ba:scale-105 active:scale-95 active:cursor-grabbing"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </div>
        </div>

        {/* Design switcher, on the image. Stops pointer events reaching the slider. */}
        <div
          role="group"
          aria-label="Choose a design"
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 z-20 flex gap-1.5 overflow-x-auto bg-gradient-to-t from-black/45 to-transparent px-3 pb-3 pt-10 [scrollbar-width:none]"
        >
          {items.map((t, i) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`h-9 shrink-0 cursor-pointer rounded-full px-3.5 text-[13px] font-medium transition duration-300 ${
                i === active ? "bg-paper text-forest shadow-md" : "bg-black/35 text-white ring-1 ring-white/25 hover:bg-black/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-3 sm:justify-between">
        <p className={`hidden text-[12.5px] leading-snug sm:block ${dark ? "text-linen/65" : "text-muted"}`}>{item.caption}</p>
        <button
          type="button"
          onClick={() => openEnquiry({ style: item.label, placement })}
          className={`-my-2 inline-flex shrink-0 items-center gap-1.5 py-2.5 text-[14px] font-semibold underline-offset-4 hover:underline ${dark ? "text-amber" : "text-clay"}`}
        >
          I want a balcony like this <ArrowIcon className="cta-arrow size-3.5" />
        </button>
      </div>
    </div>
  );
}

function Pic({ image, sizes, priority }: { image: Transformation["after"]; sizes: string; priority: boolean }) {
  if (!image.src) return <div role="img" aria-label={image.alt} className={`absolute inset-0 ph-${image.tone ?? "sand"}`} />;
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      quality={75}
      preload={priority}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      draggable={false}
      className="pointer-events-none object-cover"
    />
  );
}
