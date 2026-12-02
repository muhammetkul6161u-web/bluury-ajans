// Eski (Türkçe karakter/boşluk içeren) medya yolları → yeni ASCII yollar.
// Tek kaynak: bu tablo
//   - getMediaUrl() içinde veritabanından gelen eski yolları çevirir (src/config/api.js),
//   - scripts/gen-legacy-media.mjs ile nginx 301 yönlendirmelerine
//     (deploy/nginx/legacy-media-redirects.conf) ve veritabanı güncelleme SQL'ine
//     (deploy/sql/002-medya-yollari.sql) dönüştürülür.
const pairs = [];
for (let n = 1; n <= 4; n++) {
  pairs.push([`/ana sayfa/düğünçk${n}.webp`, `/ana-sayfa/dugun-cekim-${n}.webp`]);
  pairs.push([`/ana sayfa/dışçk${n}.webp`, `/ana-sayfa/dis-cekim-${n}.webp`]);
  pairs.push([`/ana sayfa/reklamçk${n}.webp`, `/ana-sayfa/reklam-cekim-${n}.webp`]);
}
for (let n = 1; n <= 7; n++) pairs.push([`/ana sayfa/ins${n}.webp`, `/ana-sayfa/ins${n}.webp`]);
for (let n = 1; n <= 5; n++) pairs.push([`/Portfoy/Dış/dış${n}.webp`, `/Portfoy/Dis/dis${n}.webp`]);
pairs.push(
  ["/ana sayfa/düğünresim.webp", "/ana-sayfa/dugun-resim.webp"],
  ["/ana sayfa/dışresim.webp", "/ana-sayfa/dis-resim.webp"],
  ["/ana sayfa/reklamresim.webp", "/ana-sayfa/reklam-resim.webp"],
  ["/ana sayfa/gözdeçk.webp", "/ana-sayfa/gozde-cekim.webp"],
  // Eski videolar → scripts/encode-videos.sh ile üretilen sürümlü dosyalar (H.264, her tarayıcıda oynar).
  // ResponsiveVideo bu yolları manifestle eşleyip ekrana uygun basamağı/codec'i yine kendisi seçer.
  ["/ana sayfa/gözdevideo.mp4", "/video/hero/hero-720.v1.h264.mp4"],
  ["/ana-sayfa/gozde-video.mp4", "/video/hero/hero-720.v1.h264.mp4"],
  ["/Referans/referans1.mp4", "/video/referans1/referans1-540.v1.h264.mp4"],
  ["/Referans/referans2.mp4", "/video/referans2/referans2-540.v1.h264.mp4"],
  ["/Referans/referans3.mp4", "/video/referans3/referans3-540.v1.h264.mp4"],
  ["/ana sayfa/logo.webp", "/ana-sayfa/logo.webp"],
  ["/hizmet-gorselleri/düğünhz.webp", "/hizmet-gorselleri/dugun-hz.webp"],
  ["/hizmet-gorselleri/dışhz.webp", "/hizmet-gorselleri/dis-hz.webp"],
  ["/hizmet-gorselleri/ürünhz.webp", "/hizmet-gorselleri/urun-hz.webp"],
  ["/about/doğa.mp4", "/about/doga.mp4"],
  ["/about/eğlence.mp4", "/about/eglence.mp4"],
);

export const LEGACY_MEDIA = Object.fromEntries(pairs);

/** Eski bir medya yolunu (kodlanmış ya da kodlanmamış) yeni yoluna çevirir; bilinmiyorsa aynen döner. */
export function resolveLegacyMedia(url) {
  if (!url || typeof url !== "string") return url;
  let decoded = url;
  try { decoded = decodeURI(url); } catch {}
  const normalized = decoded.normalize("NFC");
  return LEGACY_MEDIA[normalized] || url;
}
