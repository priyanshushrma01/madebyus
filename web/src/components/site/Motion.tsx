"use client";

import { useEffect } from "react";

/**
 * One IntersectionObserver for the whole page: marks `[data-reveal]` and `.shine`
 * elements with `data-in` the first time they come into view. CSS does the rest
 * (see the motion section of globals.css), so there are no per-component listeners.
 */
export function Motion() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal], .shine");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
