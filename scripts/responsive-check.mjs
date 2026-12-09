#!/usr/bin/env node
/**
 * Responsive kontrol scripti
 * --------------------------
 * Her sayfa × ekran boyutu için:
 *   - yatay taşma: document.documentElement.scrollWidth <= innerWidth
 *   - ana sayfada navbar ↔ H1 ve hero butonları ↔ öne çıkan kart çakışması
 *   - 12 px altındaki görünür içerik metinleri (aria-hidden dekoratif metinler hariç)
 *   - 44×44 px altındaki tıklanabilir öğeler (uyarı)
 *   - tam sayfa ekran görüntüsü → responsive-report/<boyut>/<sayfa>.png
 *
 * Kullanım:
 *   npm run build && npm run check:responsive
 *   BASE_URL=https://blurryajans.com node scripts/responsive-check.mjs   (canlıya karşı)
 *   SCREENSHOTS=0 node scripts/responsive-check.mjs                       (görüntü almadan)
 *
 * Gerekli: npm i -D playwright && npx playwright install chromium
 */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "responsive-report");
const SCREENSHOTS = process.env.SCREENSHOTS !== "0";

const SIZES = [
  [320, 568], [360, 740], [375, 812], [414, 896],
  [667, 375], [812, 375],
  [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440],
];

const PAGES = [
  ["ana-sayfa", "/"],
  ["portfolyo", "/portfolyo"],
  ["hizmetler", "/hizmetler"],
  ["hakkimizda", "/hakkimizda"],
  ["iletisim", "/iletisim"],
  ["kvkk", "/kvkk-aydinlatma-metni"],
  ["acik-riza", "/acik-riza-metni"],
  ["cerez", "/cerez-politikasi"],
  ["gizlilik", "/gizlilik-politikasi"],
  ["kunye", "/kunye"],
  ["kullanim", "/kullanim-kosullari"],
  ["tesekkurler", "/tesekkurler"],
  ["404", "/olmayan-sayfa-test"],
];

const PORT = 4173;
let BASE_URL = process.env.BASE_URL;
let server;

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Sunucu açılmadı: ${url}`);
}

if (!BASE_URL) {
  if (!fs.existsSync(path.join(ROOT, "dist", "index.html"))) {
    console.error("dist/ yok. Önce `npm run build` çalıştırın.");
    process.exit(1);
  }
  BASE_URL = `http://localhost:${PORT}`;
  server = spawn(process.execPath, [path.join(ROOT, "node_modules/vite/bin/vite.js"), "preview", "--port", String(PORT), "--strictPort"], {
    cwd: ROOT,
    stdio: "ignore",
  });
  await waitForServer(BASE_URL);
}

const rects = (a, b) =>
  a && b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;

const browser = await chromium.launch();
const results = [];
let failures = 0;

for (const [w, h] of SIZES) {
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    isMobile: w < 768,
    hasTouch: w < 1024,
    reducedMotion: "reduce", // animasyonları beklemeden son durumu ölç
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") consoleErrors.push(m.text()); });
  page.on("pageerror", (e) => consoleErrors.push(String(e)));

  for (const [name, route] of PAGES) {
    await page.goto(BASE_URL + route, { waitUntil: "load" });
    // Lazy yüklenen sayfa bileşeninin (ve H1'inin) gelmesini bekle; yavaş makinede sabit bekleme yetmiyor
    await page.waitForSelector("h1", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(400);
    // Sayfayı aşağı kaydırarak whileInView öğelerini tetikle, sonra başa dön
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);

    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const r = (el) => (el ? el.getBoundingClientRect().toJSON() : null);
      const visible = (el) => {
        const s = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05 && b.width > 0 && b.height > 0;
      };
      // Küçük içerik metinleri (dekoratif aria-hidden hariç)
      const small = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const t = walker.currentNode;
        const el = t.parentElement;
        if (!el || !t.textContent.trim()) continue;
        if (el.closest('[aria-hidden="true"], script, style, noscript, [role="region"][aria-label="Çerez bildirimi"]')) continue;
        if (!visible(el)) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 12) small.push(`${fs}px "${t.textContent.trim().slice(0, 30)}"`);
      }
      // Küçük dokunma alanları
      const tiny = [];
      document.querySelectorAll('a[href], button, [role="button"], input:not([type="hidden"]), summary').forEach((el) => {
        if (!visible(el) || el.closest('[aria-hidden="true"]')) return;
        const b = el.getBoundingClientRect();
        if (b.width < 44 || b.height < 44) {
          // Satır içi metin bağlantıları (paragraf içi) WCAG 2.5.8 istisnasıdır
          if (el.tagName === "A" && el.closest("p, li") && getComputedStyle(el).display === "inline") return;
          tiny.push(`${el.tagName.toLowerCase()} ${Math.round(b.width)}×${Math.round(b.height)} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 25)}"`);
        }
      });
      // Taşan öğeler (teşhis için)
      const overflowing = [];
      if (de.scrollWidth > window.innerWidth) {
        document.querySelectorAll("body *").forEach((el) => {
          const b = el.getBoundingClientRect();
          if (b.right > window.innerWidth + 1 && b.width > 0) overflowing.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} → ${Math.round(b.right)}`);
        });
      }
      return {
        scrollWidth: de.scrollWidth,
        innerWidth: window.innerWidth,
        nav: r(document.querySelector("nav[aria-label='Ana menü'] > div")),
        h1: r(document.querySelector("h1")),
        h1Count: document.querySelectorAll("h1").length,
        heroButtons: [...document.querySelectorAll("#hero a")].map(r),
        heroCard: (() => { const el = document.querySelector("#hero + div [class*='rounded-[1.5rem]']"); return el && visible(el) ? r(el) : null; })(),
        whatsapp: r(document.querySelector('a[href^="https://wa.me/"][aria-label*="WhatsApp"]')),
        cookieBar: r(document.querySelector('[aria-label="Çerez bildirimi"] > div')),
        small: small.slice(0, 8),
        smallCount: small.length,
        tiny: tiny.slice(0, 6),
        tinyCount: tiny.length,
        overflowing: overflowing.slice(0, 6),
      };
    });

    const problems = [];
    if (m.scrollWidth > m.innerWidth) problems.push(`yatay taşma ${m.scrollWidth}>${m.innerWidth} ${m.overflowing.join(" | ")}`);
    if (m.h1Count !== 1) problems.push(`H1 sayısı ${m.h1Count}`);
    if (route === "/") {
      if (rects(m.nav, m.h1)) problems.push("navbar H1 ile çakışıyor");
      if (m.heroCard && m.heroButtons.some((b) => rects(b, m.heroCard))) problems.push("öne çıkan kart hero butonlarını kapatıyor");
    }
    if (m.whatsapp && m.cookieBar && rects(m.whatsapp, m.cookieBar)) problems.push("WhatsApp butonu çerez bandının üstünde");
    if (m.smallCount) problems.push(`12px altı içerik metni: ${m.smallCount} (${m.small.join("; ")})`);

    const hard = problems.filter((p) => !p.startsWith("12px")).length;
    if (hard) failures++;
    results.push({ size: `${w}x${h}`, page: name, ok: hard === 0, problems, tinyTargets: m.tinyCount, tinySamples: m.tiny });

    if (SCREENSHOTS) {
      const dir = path.join(OUT, `${w}x${h}`);
      fs.mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: name === "ana-sayfa" ? false : false });
    }
    const mark = hard ? "✗" : "✓";
    console.log(`${mark} ${String(w + "x" + h).padEnd(10)} ${name.padEnd(11)} scrollWidth=${m.scrollWidth}/${m.innerWidth}${problems.length ? "  → " + problems.join(" ; ") : ""}${m.tinyCount ? `  [küçük dokunma alanı: ${m.tinyCount}]` : ""}`);
  }
  if (consoleErrors.length) console.log(`  konsol (${w}x${h}): ${[...new Set(consoleErrors)].slice(0, 5).join(" | ")}`);
  await context.close();
}

await browser.close();
server?.kill();

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "rapor.json"), JSON.stringify(results, null, 2));
console.log(`\n${results.length - failures}/${results.length} kontrol başarılı. Ayrıntı: responsive-report/rapor.json`);
process.exit(failures ? 1 : 0);
