#!/usr/bin/env node
/**
 * encode-videos.sh'nin yazdığı public/video/encode-report.tsv dosyasından
 *   - src/generated/video-manifest.json   (ResponsiveVideo bu manifestten dosya seçer)
 *   - public/video/encode-report.md       (basamak / codec / bitrate / boyut tablosu)
 * üretir.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const report = process.argv[2] || path.join(ROOT, "public/video/encode-report.tsv");
const lines = fs.readFileSync(report, "utf8").trim().split(/\r?\n/).slice(1);

const manifest = {};
const table = [];
for (const line of lines) {
  const [name, orient, tier, w, h, codec, codecs, file, bytes, kbps, dur] = line.split("\t");
  const v = (manifest[name] ||= { aliases: [], duration: 0, landscape: [], portrait: [] });
  if (orient === "alias") {
    v.aliases = file.split(",").filter(Boolean);
    continue;
  }
  v.duration = Number(dur);
  const list = v[orient];
  let entry = list.find((e) => e.tier === Number(tier));
  if (!entry) {
    const posterBase = file.replace(/\.(h264|av1)\.mp4$/, ".poster");
    entry = { tier: Number(tier), w: Number(w), h: Number(h), sources: {}, poster: {} };
    for (const ext of ["avif", "webp"]) {
      if (fs.existsSync(path.join(ROOT, "public", `${posterBase}.${ext}`))) entry.poster[ext] = `${posterBase}.${ext}`;
    }
    list.push(entry);
  }
  entry.sources[codec] = { src: file, type: `video/mp4; codecs="${codecs}"`, bytes: Number(bytes) };
  table.push({ name, orient, tier, res: `${w}×${h}`, codec, kbps: Number(kbps), mb: (Number(bytes) / 1048576).toFixed(2), file });
}
// AV1 yalnızca aynı basamaktaki H.264'ten küçükse sunulur (aksi halde fazladan indirme olur)
for (const v of Object.values(manifest)) {
  for (const e of [...v.landscape, ...v.portrait]) {
    const { av1, h264 } = e.sources;
    if (av1 && h264 && av1.bytes >= h264.bytes) {
      delete e.sources.av1;
      const row = table.find((r) => r.file === av1.src);
      if (row) row.codec += " (kullanılmıyor: H.264'ten büyük)";
    }
  }
}
for (const v of Object.values(manifest)) {
  v.landscape.sort((a, b) => a.tier - b.tier);
  v.portrait.sort((a, b) => a.tier - b.tier);
}

const out = path.join(ROOT, "src/generated/video-manifest.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(manifest, null, 1) + "\n");

const md = [
  "# Video encode raporu",
  "",
  "Otomatik üretildi: `bash scripts/encode-videos.sh`",
  "",
  "| Video | Yön | Basamak | Çözünürlük | Codec | Bitrate (kbps) | Boyut (MB) | Dosya |",
  "|---|---|---|---|---|---:|---:|---|",
  ...table.map((r) => `| ${r.name} | ${r.orient} | ${r.tier} | ${r.res} | ${r.codec} | ${r.kbps} | ${r.mb} | \`${r.file}\` |`),
  "",
].join("\n");
fs.writeFileSync(path.join(path.dirname(report), "encode-report.md"), md);
console.log(md);
