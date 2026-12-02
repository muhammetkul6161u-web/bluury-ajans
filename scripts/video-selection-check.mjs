#!/usr/bin/env node
/**
 * Hangi ekranda hangi hero video dosyasının seçildiğini gösterir (ResponsiveVideo).
 * Kullanım: npm run build && node scripts/video-selection-check.mjs
 *           BASE_URL=https://blurryajans.com node scripts/video-selection-check.mjs
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4174;
let BASE_URL = process.env.BASE_URL;
let server;
if (!BASE_URL) {
  BASE_URL = `http://localhost:${PORT}`;
  server = spawn(process.execPath, [path.join(ROOT, "node_modules/vite/bin/vite.js"), "preview", "--port", String(PORT), "--strictPort"], { cwd: ROOT, stdio: "ignore" });
  for (let i = 0; i < 100; i++) { try { await fetch(BASE_URL); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
}

const CASES = [
  { label: "iPhone SE dikey", w: 320, h: 568, dpr: 2, mobile: true },
  { label: "iPhone 13 dikey", w: 375, h: 812, dpr: 3, mobile: true },
  { label: "Android dikey, Data Saver", w: 360, h: 740, dpr: 3, mobile: true, saveData: true },
  { label: "iPhone yatay", w: 812, h: 375, dpr: 3, mobile: true },
  { label: "Eski iPhone (AV1 yok)", w: 375, h: 812, dpr: 2, mobile: true, noAv1: true },
  { label: "Tablet dikey", w: 768, h: 1024, dpr: 2 },
  { label: "Laptop", w: 1280, h: 800, dpr: 1 },
  { label: "Laptop retina", w: 1440, h: 900, dpr: 2 },
  { label: "Full HD", w: 1920, h: 1080, dpr: 1 },
  { label: "QHD 2560", w: 2560, h: 1440, dpr: 1 },
  { label: "3G bağlantı, Full HD", w: 1920, h: 1080, dpr: 1, effectiveType: "3g" },
  { label: "Hareket azaltma açık", w: 1920, h: 1080, dpr: 1, reduced: true },
];

const browser = await chromium.launch();
// Isınma: sunucu ilk isteklerde hazır olmayabilir
{ const p = await browser.newPage(); await p.goto(BASE_URL + "/", { waitUntil: "load" }).catch(() => {}); await p.close(); }
const rows = [];
for (const c of CASES) {
  const ctx = await browser.newContext({
    viewport: { width: c.w, height: c.h }, deviceScaleFactor: c.dpr, isMobile: !!c.mobile, hasTouch: !!c.mobile,
    reducedMotion: c.reduced ? "reduce" : "no-preference",
  });
  await ctx.addInitScript(({ saveData, effectiveType, noAv1 }) => {
    if (saveData || effectiveType) {
      Object.defineProperty(navigator, "connection", { value: { saveData: !!saveData, effectiveType: effectiveType || "4g" }, configurable: true });
    }
    if (noAv1) {
      const orig = HTMLMediaElement.prototype.canPlayType;
      HTMLMediaElement.prototype.canPlayType = function (t) { return /av01/.test(t) ? "" : orig.call(this, t) || (/avc1/.test(t) ? "probably" : ""); };
    }
  }, c);
  const page = await ctx.newPage();
  await page.goto(BASE_URL + "/", { waitUntil: "load" });
  await page.waitForSelector("#hero picture img, #hero video", { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(500);
  const info = await page.evaluate(() => {
    const v = document.querySelector("#hero video");
    const img = document.querySelector("#hero picture img");
    return {
      src: v?.dataset.videoSrc || "(video yok — yalnızca poster)",
      tier: v?.dataset.videoTier || "-",
      wanted: v?.dataset.videoWanted || "-",
      codec: v?.dataset.videoCodec || "-",
      poster: img?.currentSrc?.replace(location.origin, "") || "-",
    };
  });
  rows.push({ durum: c.label, ekran: `${c.w}×${c.h} @${c.dpr}x`, istenen: info.wanted, secilen: info.tier, codec: info.codec, dosya: info.src, poster: info.poster });
  await ctx.close();
}
await browser.close();
server?.kill();

console.log("| Durum | Ekran | İstenen | Seçilen | Codec | Video dosyası | Poster |");
console.log("|---|---|---|---|---|---|---|");
for (const r of rows) console.log(`| ${r.durum} | ${r.ekran} | ${r.istenen} | ${r.secilen} | ${r.codec} | \`${r.dosya}\` | \`${r.poster}\` |`);
