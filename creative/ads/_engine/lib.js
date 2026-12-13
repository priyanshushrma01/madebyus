// Shared helpers for the ad pages. Each page defines window.render(t) as a pure function of time,
// so the renderer can capture any frame deterministically.
window.W = window.W || 1080;
window.H = window.H || 1920;
window.FPS = 30;

const IMG = window.IMG_BASE || "../../../web/public/images/";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = {
  out: (p) => 1 - Math.pow(1 - p, 3),
  in: (p) => p * p * p,
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  back: (p) => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
};
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/** Show an element between a and b with a fade/rise in and fade out. */
function vis(el, t, a, b, { fin = 0.35, fout = 0.3, rise = 28, scale = 0, blur = 0 } = {}) {
  if (typeof el === "string") el = $(el);
  const pin = ease.out(prog(t, a, a + fin));
  const pout = b == null ? 0 : ease.in(prog(t, b - fout, b));
  const o = pin * (1 - pout);
  el.style.opacity = o.toFixed(3);
  el.style.visibility = o <= 0.001 ? "hidden" : "visible";
  const s = 1 + scale * (1 - pin);
  el.style.transform = `translateY(${((1 - pin) * rise).toFixed(1)}px) scale(${s.toFixed(4)})`;
  if (blur) el.style.filter = `blur(${((1 - pin) * blur).toFixed(1)}px)`;
  return o;
}

/** Pop in (social style): scale overshoot, instant out. */
function pop(el, t, a, b) {
  if (typeof el === "string") el = $(el);
  const on = t >= a && (b == null || t < b);
  const p = prog(t, a, a + 0.28);
  el.style.visibility = on ? "visible" : "hidden";
  el.style.opacity = on ? 1 : 0;
  el.style.transform = `scale(${on ? (0.6 + 0.4 * ease.back(p)).toFixed(4) : 0.6})`;
}

/** Ken Burns on an <img class="cover">: zoom from s0 to s1 and drift (dx, dy in px) over [a, b]. */
function kb(el, t, a, b, { s0 = 1.0, s1 = 1.08, dx = 0, dy = 0, e = (p) => p } = {}) {
  if (typeof el === "string") el = $(el);
  const p = e(prog(t, a, b));
  el.style.transform = `translate(${(dx * p).toFixed(2)}px, ${(dy * p).toFixed(2)}px) scale(${lerp(s0, s1, p).toFixed(5)})`;
}

/** Layer opacity for a clip on [a, b] with crossfades. */
// Incoming clips fade in over the outgoing one, which stays opaque until hidden (no dip to black).
function clip(el, t, a, b, xf = 0.4) {
  if (typeof el === "string") el = $(el);
  const fin = a <= 0 ? 1 : ease.inOut(prog(t, a - xf / 2, a + xf / 2));
  const v = t > b + xf / 2 ? 0 : fin;
  el.style.opacity = v.toFixed(3);
  el.style.visibility = v <= 0.001 ? "hidden" : "visible";
  return v;
}

/** Deterministic film grain on a canvas, regenerated per frame. */
function grain(canvas, t, amount = 18) {
  const ctx = canvas.getContext("2d");
  const { width: w, height: h } = canvas;
  const img = ctx.createImageData(w, h);
  let seed = Math.floor(t * 30) * 9301 + 49297;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rnd() - 0.5) * amount * 2;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

/** Video footage as a JPEG frame sequence (dir/0001.jpg…), so every render is frame-accurate.
 *  Shows frame for local time lt (seconds) at the given fps; awaits decode so the capture never shows a stale frame. */
async function seq(el, dir, lt, n, fps = 30) {
  if (typeof el === "string") el = $(el);
  const i = clamp(Math.floor(lt * fps), 0, n - 1);
  const src = `${dir}/${String(i + 1).padStart(4, "0")}.jpg`;
  if (el.dataset.src !== src) {
    el.dataset.src = src;
    el.src = src;
    try { await el.decode(); } catch {}
  }
}

// Show Meta Reels safe-zone guides with ?guides (never in exports).
if (location.search.includes("guides")) {
  addEventListener("DOMContentLoaded", () => {
    const g = document.createElement("div");
    g.className = "guides";
    document.body.append(g);
  });
}
