"use client";

import { useEffect } from "react";
import { canTrack, captureAttribution, track } from "@/lib/client/track";

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

function loadPixel() {
  if (!PIXEL_ID || window.fbq) return;
  /* Standard Meta base code, loaded only after consent */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const f: any = function (...args: unknown[]) {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    f.callMethod ? f.callMethod(...args) : f.queue.push(args);
  };
  f.push = f;
  f.loaded = true;
  f.version = "2.0";
  f.queue = [];
  window.fbq = f;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  f("init", PIXEL_ID);
}

/** Captures attribution on every visit; loads the Pixel and sends PageView once tracking is allowed. */
export function MetaPixel() {
  useEffect(() => {
    captureAttribution();
    let sent = false;
    const start = () => {
      if (sent || !canTrack()) return;
      sent = true;
      loadPixel();
      track("page_view");
    };
    start();
    window.addEventListener("nk-consent", start);
    return () => window.removeEventListener("nk-consent", start);
  }, []);
  return null;
}
