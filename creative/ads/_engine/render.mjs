// Frame-accurate renderer: loads an ad page, calls window.render(t) per frame in headless Chrome,
// and pipes the frames into ffmpeg (H.264 + AAC, Meta-ready). Statics: --still renders one frame.
//
//   node render.mjs <page.html> <out.mp4>            (video; audio from window.AUDIO cues)
//   node render.mjs <page.html> <out.jpg> --still 0  (one frame at t=0)
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [, , pageArg, outArg, ...rest] = process.argv;
const opt = (k, d) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : d);
const still = rest.includes("--still") ? Number(opt("--still", 0)) : null;
const PY = process.env.PY || "python3";
const port = 9400 + Math.floor(Math.random() * 400);

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${port}`, "--allow-file-access-from-files",
  "--hide-scrollbars", "--force-color-profile=srgb", "--disable-gpu-vsync",
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "adr-"))}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40 && !ws; i++) {
  await sleep(250);
  try {
    const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const page = tabs.find((t) => t.type === "page");
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
  } catch {}
}
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
};

await send("Page.enable");
const [pagePath, ...qs] = pageArg.split("?");  // keep the query string out of path normalisation
await send("Page.navigate", { url: "file://" + resolve(pagePath) + (qs.length ? "?" + qs.join("?") : "") });
await sleep(800);
const meta = await evaluate(`(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  return { w: window.W || 1080, h: window.H || 1920, fps: window.FPS || 30, duration: window.DURATION || 0, audio: window.AUDIO || null };
})()`);
await send("Emulation.setDeviceMetricsOverride", { width: meta.w, height: meta.h, deviceScaleFactor: 1, mobile: false });
await sleep(200);

const shot = async (t, format = "jpeg") => {
  await evaluate(`(async () => { await window.render(${t}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`);
  const r = await send("Page.captureScreenshot", { format, quality: format === "jpeg" ? 93 : undefined, fromSurface: true });
  return Buffer.from(r.result.data, "base64");
};

if (rest.includes("--sheet")) {
  // Contact sheet of key moments: --sheet 0.5,2,4 writes <out>_<t>.jpg for each time
  for (const t of opt("--sheet", "0").split(",").map(Number)) {
    writeFileSync(outArg.replace(/\.jpg$/, "") + `_${t.toFixed(2).padStart(6, "0")}.jpg`, await shot(t));
  }
  console.log("sheet done");
} else if (still !== null) {
  writeFileSync(outArg, await shot(still, outArg.endsWith(".png") ? "png" : "jpeg"));
  console.log("still", outArg, `${meta.w}x${meta.h}`);
} else {
  const tmp = mkdtempSync(join(tmpdir(), "adr-a-"));
  let audioArgs = [];
  if (meta.audio) {
    const cues = join(tmp, "cues.json"), wav = join(tmp, "a.wav");
    const pageDir = dirname(resolve(pageArg.split("?")[0]));
    for (const ly of meta.audio.layers || []) ly.path = resolve(pageDir, ly.path);  // audio layers are relative to the page
    writeFileSync(cues, JSON.stringify({ duration: meta.duration, ...meta.audio }));
    await new Promise((res, rej) => spawn(PY, ["-I", join(here, "audio.py"), cues, wav], { stdio: "inherit" }).on("exit", (c) => (c ? rej(new Error("audio")) : res())));
    audioArgs = ["-i", wav];
  }
  const frames = Math.round(meta.duration * meta.fps);
  const ff = spawn("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "image2pipe", "-framerate", String(meta.fps), "-c:v", "mjpeg", "-i", "-",
    ...audioArgs,
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-r", String(meta.fps), "-movflags", "+faststart",
    ...(audioArgs.length ? ["-c:a", "aac", "-b:a", "192k", "-shortest"] : []),
    outArg,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < frames; f++) {
    const buf = await shot(f / meta.fps);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 90 === 0) process.stdout.write(`frame ${f}/${frames}\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("exit", r));
  console.log("video", outArg, `${meta.w}x${meta.h} ${meta.duration}s`);
}
ws.close();
chrome.kill();
