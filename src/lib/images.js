import variants from "@/generated/image-variants.json";

/**
 * Bir görsel için srcset/sizes/width/height özelliklerini üretir.
 * Varyantlar scripts/optimize-images.mjs ile üretilir (<ad>-w480/-w800/-w1200/-w1600.webp).
 * Manifestte olmayan görseller (ör. panelden yüklenenler) olduğu gibi kullanılır.
 *
 * Kullanım: <img {...responsiveImg("/ana-sayfa/ins1.webp", "(min-width: 768px) 420px, 260px")} alt="…" />
 */
export function responsiveImg(src, sizes) {
  const v = src && variants[src];
  if (!v) return { src };
  const base = src.replace(/\.webp$/, "");
  const srcSet = [...v.widths.map((w) => `${base}-w${w}.webp ${w}w`), `${src} ${v.w}w`].join(", ");
  const fallback = v.widths.includes(800) ? `${base}-w800.webp` : src;
  return { src: fallback, srcSet, sizes, width: v.w, height: v.h };
}
