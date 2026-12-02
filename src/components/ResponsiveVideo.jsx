import React, { useEffect, useMemo, useRef, useState } from "react";
import manifest from "@/generated/video-manifest.json";
import { resolveLegacyMedia } from "@/lib/legacyMedia";

/*
 * ResponsiveVideo
 * ---------------
 * scripts/encode-videos.sh'nin ürettiği basamaklar arasından ekrana uygun dosyayı seçer.
 *
 * Seçim kuralları:
 *   - Dikey telefon → 9:16 sürüm (genişlik×DPR ≤ 720 ise 720, değilse 1080); yoksa yatay basamaklara düşer.
 *   - Yatay: genişlik×DPR ≤ 1280 → 720p, ≤ 1920 → 1080p, üstü → 1440p, ≥ 2560 ve 4K varsa → 2160p.
 *   - Telefonlarda (kısa kenar < 600 px, yatay dahil) en fazla 1080p.
 *   - Data Saver açık veya bağlantı 2g/3g → bir basamak düşük.
 *   - İstenen basamak yoksa en yakın mevcut (bir alttaki, o da yoksa en küçük) sürüm kullanılır.
 *   - Format sırası AV1 → H.264 (canPlayType ile).
 *   - prefers-reduced-motion → yalnızca poster.
 *   - Pencere boyutu / yön değişince (debounce) yeniden seçilir.
 *
 * Kipler:
 *   mode="hero": autoplay muted loop playsinline, preload="metadata"; poster hemen görünür (LCP), video
 *                sayfa yüklendikten sonra (requestIdleCallback) başlatılır;
 *                oynamaya başlayınca yumuşak geçiş yapılır; sekme gizlenince/ekrandan çıkınca durur.
 *   mode="lazy": preload="none"; kaynak yalnızca görünür olunca (veya `active` olunca) atanır.
 */

const LANDSCAPE_LADDER = [720, 1080, 1440, 2160];
const POSTER_W = (e, orient) => (orient === "landscape" ? Math.round((e.tier * 16) / 9) : e.tier);

export function findVideo(keyOrUrl) {
  if (!keyOrUrl) return null;
  if (manifest[keyOrUrl]) return manifest[keyOrUrl];
  const url = resolveLegacyMedia(keyOrUrl);
  // /video/<ad>/<ad>-720.v1.h264.mp4 gibi sürümlü yollar: sürüm (VERSION) değişse de aynı kayda eşlenir
  const m = /^\/video\/([^/]+)\//.exec(url);
  if (m && manifest[m[1]]) return manifest[m[1]];
  return Object.values(manifest).find((v) => v.aliases?.includes(url) || v.aliases?.includes(keyOrUrl)) || null;
}

function readEnv() {
  if (typeof window === "undefined") return { width: 1280, height: 720, dpr: 1, slow: false, portraitPhone: false, reduced: false };
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  const c = navigator.connection || {};
  const slow = Boolean(c.saveData) || ["slow-2g", "2g", "3g"].includes(c.effectiveType);
  const portraitPhone = height > width && width < 768;
  const phone = Math.min(width, height) < 600; // yatay tutulan telefon dahil
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
  return { width, height, dpr, slow, portraitPhone, phone, reduced };
}

/** En yakın mevcut basamak: istenene eşit/küçük en büyük; yoksa en küçük. */
function nearest(list, wanted) {
  if (!list?.length) return null;
  const lower = [...list].reverse().find((e) => e.tier <= wanted);
  return lower || list[0];
}

const stepDown = (ladder, tier) => {
  const i = ladder.indexOf(tier);
  return i > 0 ? ladder[i - 1] : tier;
};

/** Ortama göre { entry, orient, wantedTier } döndürür. Test edilebilir olsun diye dışa açık. */
export function selectVariant(video, env) {
  if (!video) return null;
  const px = env.width * env.dpr;
  if (env.portraitPhone && video.portrait?.length) {
    let wanted = px <= 720 ? 720 : 1080;
    if (env.slow) wanted = stepDown([720, 1080], wanted);
    return { entry: nearest(video.portrait, wanted), orient: "portrait", wantedTier: wanted };
  }
  const list = video.landscape?.length ? video.landscape : video.portrait;
  const orient = video.landscape?.length ? "landscape" : "portrait";
  let wanted;
  if (env.portraitPhone) wanted = px <= 720 ? 720 : 1080; // dikey sürüm yoksa telefona hafif basamak
  else if (px <= 1280) wanted = 720;
  else if (px <= 1920) wanted = 1080;
  else if (px >= 2560 && list.some((e) => e.tier === 2160)) wanted = 2160;
  else wanted = 1440;
  if (env.phone) wanted = Math.min(wanted, 1080); // telefonda (yatay dahil) en fazla 1080p: mobil veri bütçesi
  if (env.slow) wanted = stepDown(LANDSCAPE_LADDER, wanted);
  return { entry: nearest(list, wanted), orient, wantedTier: wanted };
}

let av1Support;
function pickSource(entry) {
  if (!entry) return null;
  const { av1, h264 } = entry.sources;
  if (av1 && typeof document !== "undefined") {
    if (av1Support === undefined) {
      const probe = document.createElement("video");
      av1Support = Boolean(probe.canPlayType && probe.canPlayType(av1.type));
    }
    if (av1Support) return { ...av1, codec: "av1" };
  }
  return h264 ? { ...h264, codec: "h264" } : av1 ? { ...av1, codec: "av1" } : null;
}

/** Poster: <picture> ile AVIF → WebP, genişlik basamaklarından tarayıcı seçer (preload ile aynı srcset). */
function PosterPicture({ video, sizes, className, alt = "", eager }) {
  const set = (list, orient, ext) =>
    list.filter((e) => e.poster[ext]).map((e) => `${e.poster[ext]} ${POSTER_W(e, orient)}w`).join(", ");
  const land = video.landscape || [];
  const port = video.portrait || [];
  const main = land.length ? land : port;
  const mainOrient = land.length ? "landscape" : "portrait";
  const fallback = main[0]?.poster.webp;
  if (!fallback) return null;
  return (
    <picture>
      {land.length > 0 && port.length > 0 && (
        <>
          <source media="(orientation: portrait) and (max-width: 767px)" type="image/avif" srcSet={set(port, "portrait", "avif")} sizes="100vw" />
          <source media="(orientation: portrait) and (max-width: 767px)" type="image/webp" srcSet={set(port, "portrait", "webp")} sizes="100vw" />
        </>
      )}
      {set(main, mainOrient, "avif") && <source type="image/avif" srcSet={set(main, mainOrient, "avif")} sizes={sizes} />}
      <img
        src={fallback}
        srcSet={set(main, mainOrient, "webp")}
        sizes={sizes}
        alt={alt}
        className={className}
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        fetchpriority={eager ? "high" : undefined}
        width={main[0].w}
        height={main[0].h}
      />
    </picture>
  );
}

const ResponsiveVideo = ({
  media,                // manifest anahtarı ("hero"), sürümlü yol ("/video/hero/hero-720.v1.h264.mp4") veya eski yol
  mode = "hero",        // "hero" | "lazy"
  active = false,       // lazy kipte true olunca hemen yüklenir/oynar
  playing,              // lazy kipte dışarıdan oynat/durdur (ör. hover)
  className = "",
  videoClassName = "w-full h-full object-cover",
  posterSizes = "100vw",
  controls = false,
  muted = true,
  loop = true,
  autoPlay,
  fallbackSrc,          // manifestte yoksa doğrudan oynatılacak URL
  posterFallback,       // manifestte yoksa kullanılacak poster
  ...rest
}) => {
  const video = useMemo(() => findVideo(media), [media]);
  const [env, setEnv] = useState(readEnv);
  const [inView, setInView] = useState(mode === "hero");
  const [ready, setReady] = useState(false);
  // Hero videosu sayfa yüklendikten sonra (boşta) başlar: poster LCP'dir, video bant genişliği için
  // ilk boyama ile yarışmaz.
  const [pageLoaded, setPageLoaded] = useState(() => mode !== "hero");
  useEffect(() => {
    if (pageLoaded) return;
    let idle, t;
    const go = () => {
      const ric = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
      idle = ric(() => setPageLoaded(true), { timeout: 2500 });
    };
    if (document.readyState === "complete") t = setTimeout(go, 300);
    else window.addEventListener("load", go, { once: true });
    return () => { clearTimeout(t); window.removeEventListener("load", go); window.cancelIdleCallback?.(idle); };
  }, [pageLoaded]);
  const wrapRef = useRef(null);
  const videoRef = useRef(null);

  // Pencere boyutu / yön değişince yeniden seç (debounce)
  useEffect(() => {
    let t;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => setEnv(readEnv()), 300); };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => { clearTimeout(t); window.removeEventListener("resize", onResize); window.removeEventListener("orientationchange", onResize); };
  }, []);

  const choice = useMemo(() => selectVariant(video, env), [video, env]);
  const source = useMemo(() => (choice ? pickSource(choice.entry) : null), [choice]);
  const src = source?.src || (video ? null : fallbackSrc);
  const posterOnly = env.reduced && mode === "hero";

  // Görünürlük: hero ekrandan çıkınca durur; lazy kip görünür olunca yüklenir
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: mode === "lazy" ? "200px" : "0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  const shouldLoad = !posterOnly && src && (mode === "hero" ? pageLoaded : inView || active);
  const wantPlay = mode === "hero" ? inView : (playing ?? active);

  // Oynat / durdur: görünürlük, sekme durumu ve dış kontrol
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !shouldLoad) return;
    const sync = () => {
      if (wantPlay && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [wantPlay, shouldLoad, src]);

  // Kaynak değişince (ör. pencere büyüdü) kaldığı yerden devam et
  const lastTime = useRef(0);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => { lastTime.current = v.currentTime; };
    v.addEventListener("timeupdate", onTime);
    return () => v.removeEventListener("timeupdate", onTime);
  }, []);
  const onLoadedMetadata = (e) => {
    if (lastTime.current && e.currentTarget.duration > lastTime.current) e.currentTarget.currentTime = lastTime.current;
  };

  const posterUrl = video ? (choice?.entry?.poster.webp || null) : posterFallback;

  return (
    // Konumlandırma çağırandan gelmiyorsa relative (absolute+relative birlikte verilirse Tailwind'de relative kazanır)
    <div ref={wrapRef} className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative "}overflow-hidden ${className}`}>
      {/* Poster: anında görünür (LCP), video hazır olunca üstüne yumuşakça biner */}
      {video ? (
        <PosterPicture video={video} sizes={posterSizes} eager={mode === "hero"} className={`absolute inset-0 ${videoClassName}`} />
      ) : posterFallback ? (
        <img src={posterFallback} alt="" className={`absolute inset-0 ${videoClassName}`} loading={mode === "hero" ? "eager" : "lazy"} decoding="async" />
      ) : null}

      {!posterOnly && (
        <video
          ref={videoRef}
          src={shouldLoad ? src : undefined}
          poster={posterUrl || undefined}
          data-video-src={src || ""}
          data-video-tier={choice?.entry ? `${choice.orient}-${choice.entry.tier}` : "yok"}
          data-video-wanted={choice?.wantedTier || ""}
          data-video-codec={source?.codec || ""}
          muted={muted}
          loop={loop}
          playsInline
          autoPlay={autoPlay ?? mode === "hero"}
          controls={controls}
          preload={mode === "hero" ? "metadata" : active ? "auto" : "none"}
          disablePictureInPicture={!controls}
          disableRemotePlayback
          onLoadedMetadata={onLoadedMetadata}
          onPlaying={() => setReady(true)}
          onCanPlay={(e) => { if (controls) setReady(true); if (!wantPlay) e.currentTarget.pause(); }}
          className={`absolute inset-0 ${videoClassName} transition-opacity duration-700 ${ready || controls ? "opacity-100" : "opacity-0"}`}
          {...rest}
        />
      )}
    </div>
  );
};

export default ResponsiveVideo;
