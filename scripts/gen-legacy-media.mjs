#!/usr/bin/env node
/**
 * src/lib/legacyMedia.js tablosundan:
 *   - deploy/nginx/legacy-media-redirects.conf  (eski URL → yeni URL, 301)
 *   - deploy/sql/002-medya-yollari.sql          (veritabanındaki eski yolları günceller)
 * dosyalarını üretir. Tablo değişince yeniden çalıştırın: node scripts/gen-legacy-media.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { LEGACY_MEDIA } = await import(pathToFileURL(path.join(ROOT, "src/lib/legacyMedia.js")).href);
const changed = Object.entries(LEGACY_MEDIA).filter(([a, b]) => a !== b);

const nginx = [
  "# OTOMATİK ÜRETİLDİ — scripts/gen-legacy-media.mjs (elle düzenlemeyin)",
  "# Eski Türkçe karakterli medya URL'lerini yeni ASCII yollara 301 ile yönlendirir.",
  "# http {} bağlamında (sites-available dosyasının en üstünde) include edilir.",
  "map $uri $legacy_media_redirect {",
  "    default \"\";",
  ...changed.map(([a, b]) => `    "${a}" ${b};`),
  "}",
  "",
].join("\n");

const sqlEsc = (s) => s.replace(/'/g, "''");
const cols = [
  ["Hero", "mediaUrl"],
  ["Portfolio", "mediaUrl"],
  ["Service", "mediaUrl"],
  ["Testimonial", "mediaUrl"],
  ["About", "imageUrl1"],
  ["About", "imageUrl2"],
];
const sql = [
  "-- OTOMATİK ÜRETİLDİ — scripts/gen-legacy-media.mjs",
  "-- Veritabanındaki eski (Türkçe karakterli) medya yollarını yeni ASCII yollara çevirir.",
  "-- Çalıştırmadan önce yedek alın: mysqldump -u <kullanici> -p bluury_db > ~/bluury_db-yedek.sql",
  "-- Çalıştırma: mysql -u <kullanici> -p bluury_db < deploy/sql/002-medya-yollari.sql",
  "-- Not: Frontend eski yolları zaten çevirdiği için bu adım acil değildir; temizlik içindir.",
  "SET NAMES utf8mb4;",
  ...cols.flatMap(([t, c]) =>
    changed.map(([a, b]) => `UPDATE \`${t}\` SET \`${c}\` = '${sqlEsc(b)}' WHERE \`${c}\` = '${sqlEsc(a)}';`)
  ),
  "",
].join("\n");

fs.mkdirSync(path.join(ROOT, "deploy/nginx"), { recursive: true });
fs.mkdirSync(path.join(ROOT, "deploy/sql"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "deploy/nginx/legacy-media-redirects.conf"), nginx);
fs.writeFileSync(path.join(ROOT, "deploy/sql/002-medya-yollari.sql"), sql);
console.log(`${changed.length} yönlendirme ve SQL güncellemesi üretildi.`);
