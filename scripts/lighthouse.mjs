#!/usr/bin/env node
/**
 * Lighthouse (mobil) ölçümü — Playwright'ın Chromium'u ile.
 * Kullanım:
 *   node scripts/lighthouse.mjs https://blurryajans.com/ once        (canlı site, "önce")
 *   npm run build && node scripts/lighthouse.mjs local sonra         (dist/ vite preview ile, "sonra")
 * Çıktı: lighthouse-report/<etiket>-<sayfa>.json ve özet tablo.
 */
import { chromium } from "playwright";
import lighthouse from "lighthouse";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [, , target = "local", label = "sonra", ...routesArg] = process.argv;
const routes = routesArg.length ? routesArg : ["/", "/hizmetler", "/portfolyo", "/iletisim"];
const OUT = path.join(ROOT, "lighthouse-report");
fs.mkdirSync(OUT, { recursive: true });

let base = target;
let server;
if (target === "local") {
  base = "http://localhost:4175";
  server = spawn(process.execPath, [path.join(ROOT, "node_modules/vite/bin/vite.js"), "preview", "--port", "4175", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
  for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
}
base = base.replace(/\/$/, "");

const port = 9333;
const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
const rows = [];
for (const route of routes) {
  const url = base + route;
  const { lhr } = await lighthouse(url, {
    port,
    output: "json",
    logLevel: "error",
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    formFactor: "mobile",
    screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false },
    throttlingMethod: "simulate",
  });
  const name = route === "/" ? "ana-sayfa" : route.slice(1).replace(/\//g, "-");
  fs.writeFileSync(path.join(OUT, `${label}-${name}.json`), JSON.stringify(lhr));
  const s = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
  const a = (k) => lhr.audits[k]?.displayValue || "-";
  rows.push({ route, perf: s("performance"), a11y: s("accessibility"), bp: s("best-practices"), seo: s("seo"),
    lcp: a("largest-contentful-paint"), tbt: a("total-blocking-time"), cls: a("cumulative-layout-shift"),
    failed: Object.values(lhr.audits).filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode === "binary").map((x) => x.id) });
}
await browser.close();
server?.kill();

console.log(`\nLighthouse mobil — ${label} (${base})`);
console.log("| Sayfa | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |");
console.log("|---|---:|---:|---:|---:|---|---|---|");
for (const r of rows) console.log(`| ${r.route} | ${r.perf} | ${r.a11y} | ${r.bp} | ${r.seo} | ${r.lcp} | ${r.tbt} | ${r.cls} |`);
for (const r of rows) if (r.failed.length) console.log(`  ${r.route} başarısız denetimler: ${r.failed.join(", ")}`);
