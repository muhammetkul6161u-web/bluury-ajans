#!/usr/bin/env node
/**
 * Görsel optimizasyonu (tekrar çalıştırılabilir)
 * ---------------------------------------------
 * 1. Aşırı büyük orijinalleri makul boyuta indirir (ör. ins6.webp 4672 px → 1080 px).
 * 2. Her görsel için genişlik basamakları üretir: <ad>-w480.webp, -w800.webp, -w1200.webp, -w1600.webp
 *    (orijinalden büyük basamak üretilmez).
 * 3. Logo ve splash için küçük, 2x uyumlu sürümler üretir.
 * 4. src/generated/image-variants.json manifestini yazar; <ResponsiveImage> bu manifestten srcset kurar.
 *
 * Kullanım: node scripts/optimize-images.mjs
 */
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "src", "generated", "image-variants.json");

const FOLDERS = ["ana-sayfa", "Portfoy/Dugun", "Portfoy/Dis", "hizmet-gorselleri", "katolog"];
const WIDTHS = [480, 800, 1200, 1600];
const VARIANT_RE = /-w\d+\.webp$/;
const QUALITY = 80;

// Orijinal için üst sınır (gereğinden büyük kaynakları küçült)
const MAX_ORIGINAL = { "ana-sayfa/ins": 1080, default: 2048 };

// Küçük sabit boyutlu görseller (logo, splash): [kaynak, hedef, genişlik]
const FIXED = [
  ["Navbar/Navbar.webp", "Navbar/logo-80.webp", 80],
  ["Navbar/Navbar.webp", "Navbar/logo-160.webp", 160],
  ["Navbar/Navbar.webp", "Navbar/logo-240.webp", 240],
  ["splash/splash.webp", "splash/splash-260.webp", 260],
  ["ana-sayfa/logo.webp", "ana-sayfa/logo-320.webp", 320],
];

// Windows'ta dosya kilidini önlemek için önbelleği kapat
sharp.cache(false);

const manifest = {};

for (const folder of FOLDERS) {
  const dir = path.join(PUBLIC, folder);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".webp") || VARIANT_RE.test(file) || /^logo/.test(file)) continue;
    const abs = path.join(dir, file);
    const rel = `${folder}/${file}`;
    let meta = await sharp(abs).metadata();

    const limit = Object.entries(MAX_ORIGINAL).find(([k]) => k !== "default" && rel.startsWith(k))?.[1] ?? MAX_ORIGINAL.default;
    if (meta.width > limit) {
      const buf = await sharp(fs.readFileSync(abs)).resize({ width: limit }).webp({ quality: 82 }).toBuffer();
      fs.writeFileSync(abs, buf);
      console.log(`↓ ${rel}: ${meta.width}px → ${limit}px`);
      meta = await sharp(abs).metadata();
    }

    const widths = [];
    for (const w of WIDTHS) {
      if (w >= meta.width) continue;
      const out = abs.replace(/\.webp$/, `-w${w}.webp`);
      if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(abs).mtimeMs) {
        await sharp(abs).resize({ width: w }).webp({ quality: QUALITY }).toFile(out);
      }
      widths.push(w);
    }
    manifest[`/${rel}`] = { w: meta.width, h: meta.height, widths };
  }
}

for (const [src, dst, w] of FIXED) {
  const abs = path.join(PUBLIC, src);
  if (!fs.existsSync(abs)) continue;
  await sharp(abs).resize({ width: w }).webp({ quality: 90 }).toFile(path.join(PUBLIC, dst));
  console.log(`✓ ${dst} (${w}px)`);
}

// Paylaşım (Open Graph) görselleri: 1200×630 JPEG, alt kısma koyu gradyan + logo
const OG = [
  ["video/hero/hero-720.v1.poster.webp", "og/og-ana-sayfa.jpg", "attention"],
  ["hizmet-gorselleri/dugun-hz.webp", "og/og-hizmetler.jpg", "attention"],
  ["Portfoy/Dis/dis1.webp", "og/og-portfolyo.jpg", "attention"],
];
const logoBuf = await sharp(path.join(PUBLIC, "Navbar/Navbar.webp")).resize({ height: 150 }).png().toBuffer();
const shade = Buffer.from(
  `<svg width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`
);
for (const [src, dst, position] of OG) {
  const abs = path.join(PUBLIC, src);
  if (!fs.existsSync(abs)) { console.warn(`! OG kaynağı yok: ${src}`); continue; }
  fs.mkdirSync(path.join(PUBLIC, "og"), { recursive: true });
  await sharp(fs.readFileSync(abs))
    .resize(1200, 630, { fit: "cover", position })
    .composite([{ input: shade }, { input: logoBuf, gravity: "south", top: 450, left: 500 }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(PUBLIC, dst));
  console.log(`✓ ${dst} (1200×630)`);
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n");
console.log(`Manifest: ${Object.keys(manifest).length} görsel → ${path.relative(ROOT, MANIFEST)}`);
