#!/usr/bin/env node
/**
 * Favicon seti — logonun ortasındaki "BA" amblemi (kanatlar küçük boyutta okunmadığı için kırpılır).
 *   public/favicon.ico            16 + 32 + 48 px (PNG içerikli ICO)
 *   public/favicon-32.png         tarayıcı sekmesi
 *   public/apple-touch-icon.png   180 px, koyu zemin (iOS ana ekran; iOS webp/şeffaflık kabul etmez)
 *   public/icon-192.png, icon-512.png, icon-maskable-512.png   (site.webmanifest)
 * Kullanım: node scripts/gen-favicons.mjs
 */
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");
const SRC = path.join(PUB, "Navbar/Navbar.webp");
const BG = "#1A1A1A"; // sitenin koyu tonu
sharp.cache(false);

// Amblem dairesi (kaynak 1448×1086): merkez (724, 530), yarıçap 446
const CX = 724, CY = 530, R = 446;
const crop = await sharp(SRC).extract({ left: CX - R, top: CY - R, width: 2 * R, height: 2 * R }).png().toBuffer();
const mask = Buffer.from(`<svg width="${2 * R}" height="${2 * R}"><circle cx="${R}" cy="${R}" r="${R}" fill="#fff"/></svg>`);
const emblem = await sharp(crop).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();

const transparent = (size) => sharp(emblem).resize(size, size).png().toBuffer();
// Koyu zeminli kare: amblem kenarlardan `pad` oranında içeride (maskable için güvenli alan)
const onDark = async (size, pad) => {
  const inner = Math.round(size * (1 - 2 * pad));
  const icon = await sharp(emblem).resize(inner, inner).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: icon, gravity: "center" }])
    .png()
    .toBuffer();
};

// ICO: başlık + dizin + PNG verileri (Vista+ PNG içerikli ICO'yu destekler)
function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const dir = [];
  for (const { size, buf } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(buf.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += buf.length;
    dir.push(e);
  }
  return Buffer.concat([header, ...dir, ...pngs.map((p) => p.buf)]);
}

const out = (name, buf) => { fs.writeFileSync(path.join(PUB, name), buf); console.log(`✓ public/${name} (${buf.length} B)`); };

out("favicon.ico", buildIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await transparent(size) })))));
out("favicon-32.png", await transparent(32));
out("apple-touch-icon.png", await onDark(180, 0.1));
out("icon-192.png", await onDark(192, 0.08));
out("icon-512.png", await onDark(512, 0.08));
out("icon-maskable-512.png", await onDark(512, 0.18));

const manifest = {
  name: "Blurry Ajans — Trabzon Fotoğraf ve Video Çekimi",
  short_name: "Blurry Ajans",
  description: "Trabzon'da düğün, dış çekim, ürün ve reklam fotoğrafçılığı ile video prodüksiyonu.",
  lang: "tr",
  start_url: "/",
  scope: "/",
  display: "browser",
  background_color: BG,
  theme_color: BG,
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};
out("site.webmanifest", Buffer.from(JSON.stringify(manifest, null, 2) + "\n"));
