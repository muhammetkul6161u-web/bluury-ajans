import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { API_BASE_URL, getMediaUrl } from "@/config/api";
import { useConsent } from "@/components/consent/ConsentProvider";
import { toPrivacyEmbedUrl } from "@/lib/consent";
import { fixBrand } from "@/lib/brand";
import ResponsiveVideo from "@/components/ResponsiveVideo";

// Varsayılanlar yönetim panelindeki güncel içerikle aynı tutulur; böylece API yanıtı
// geldiğinde başlık değişip sayfa zıplamaz (CLS).
const DEFAULT_HERO = {
  title: "Blurry Ajans",
  subtitle: "Anılarınızı Sanata Dönüştürüyoruz",
  mediaUrl: "/video/hero/hero-720.v1.h264.mp4",
  mediaType: "video",
  isEmbed: false,
};

const Hero = () => {
  const { hasConsent } = useConsent();
  const [heroData, setHeroData] = useState(DEFAULT_HERO);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/hero`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || data.error) return;
        const rawUrl = data.mediaUrl || DEFAULT_HERO.mediaUrl;
        const isVid = data.mediaType === "video" || (rawUrl && /\.(mp4|webm|ogg|mov)/i.test(rawUrl));
        setHeroData({
          title: fixBrand(data.title) || DEFAULT_HERO.title,
          subtitle: fixBrand(data.subtitle) || DEFAULT_HERO.subtitle,
          mediaUrl: rawUrl,
          mediaType: isVid ? "video" : data.mediaType || "image",
          isEmbed: data.isEmbed || false,
        });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const isVideoMedia = heroData.mediaType === "video" || (heroData.mediaUrl && /\.(mp4|webm|ogg|mov)/i.test(heroData.mediaUrl));

  return (
    <section id="hero" className="hero-h relative flex items-center justify-center bg-black z-0 overflow-hidden">
      {/* Arka plan medyası */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {heroData.isEmbed ? (
          // 3. taraf arka plan videosu yalnızca işlevsel çerez onayı varsa yüklenir
          hasConsent("islevsel") ? (
            <iframe
              src={toPrivacyEmbedUrl(heroData.mediaUrl)}
              className="w-full h-full object-cover pointer-events-none opacity-80"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              title="Hero Video"
              tabIndex={-1}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-[#1A1A1A] via-black to-[#1A1A1A]" />
          )
        ) : isVideoMedia ? (
          // Varsayılan hero videosu manifestten ekrana uygun basamakla oynatılır;
          // panelden farklı bir video yüklenirse doğrudan o dosya kullanılır.
          <ResponsiveVideo
            media={heroData.mediaUrl}
            fallbackSrc={getMediaUrl(heroData.mediaUrl)}
            mode="hero"
            className="absolute inset-0"
            videoClassName="w-full h-full object-cover pointer-events-none"
            data-nosnippet="true"
          />
        ) : (
          <img
            src={getMediaUrl(heroData.mediaUrl)}
            alt=""
            fetchpriority="high"
            className="w-full h-full object-cover opacity-80"
          />
        )}
        {/* Kontrast: üstte navbar, altta butonlar için koyu gradyan */}
        <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/20 to-black/60" />
        {/* Sinematik film grain: sıkıştırma izlerini yumuşatır */}
        <div className="absolute inset-0 z-10 film-grain" />
      </div>

      {/* Hero içerik — navbar yüksekliği kadar üst boşluk, alttaki kart kadar alt boşluk */}
      {/* Giriş animasyonu yalnızca konum (opaklık değil): H1 ilk boyamada görünür → LCP gecikmez */}
      <motion.div
        initial={{ y: 18 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full text-center site-container max-w-5xl 2xl:max-w-6xl
          pt-[calc(var(--nav-h)+1.5rem)] pb-28 sm:pb-36 md:pb-44 lg:pb-52
          short:pt-[calc(var(--nav-h)+0.75rem)] short:pb-6"
      >
        <h1
          className="font-heading text-fluid-h1 short:text-[clamp(1.75rem,4.5vw,2.75rem)] mb-3 md:mb-5 short:mb-2 bg-gradient-to-r from-white via-white to-[#E2C27F] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)] pb-2 break-words"
          dangerouslySetInnerHTML={{ __html: heroData.title }}
        />

        <p
          className="text-fluid-body short:text-sm text-white mb-7 md:mb-10 short:mb-4 font-light max-w-2xl mx-auto tracking-wide leading-relaxed [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]"
          dangerouslySetInnerHTML={{ __html: heroData.subtitle }}
        />

        <div className="flex flex-col sm:flex-row short:flex-row flex-wrap items-center justify-center gap-4 sm:gap-6 short:gap-3">
          {/* Çekim Planla (Primary) */}
          <Link
            to="/iletisim"
            className="group relative w-full max-w-[18rem] sm:w-auto px-8 short:px-6 py-3 min-h-[48px] short:min-h-[44px] flex items-center justify-center overflow-hidden rounded-full no-underline shadow-[0_4px_20px_rgba(200,164,90,0.25)] hover:shadow-[0_10px_30px_rgba(200,164,90,0.4)] transition-all duration-500 active:scale-95"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#C8A45A] to-[#B8943D] transition-transform duration-500 group-hover:scale-105" aria-hidden="true" />
            <span className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-black transition-opacity duration-500" aria-hidden="true" />
            <span className="relative z-10 text-[#1A1A1A] text-fluid-btn font-bold tracking-[0.15em] uppercase">
              Çekim Planla
            </span>
          </Link>

          {/* Portföyü Gör (Secondary) */}
          <Link
            to="/portfolyo"
            className="group relative w-full max-w-[18rem] sm:w-auto px-8 short:px-6 py-3 min-h-[48px] short:min-h-[44px] flex items-center justify-center overflow-hidden rounded-full border border-[#C8A45A]/50 hover:border-[#C8A45A] no-underline transition-all duration-500 bg-[#1A1A1A]/55 backdrop-blur-md shadow-sm active:scale-95"
          >
            <span className="absolute inset-0 bg-[#C8A45A]/0 group-hover:bg-[#C8A45A]/10 transition-colors duration-500" aria-hidden="true" />
            <span className="relative z-10 text-[#F0F0F0] text-fluid-btn font-semibold tracking-[0.15em] uppercase group-hover:text-[#E8CF96] transition-colors duration-500">
              Portföyü Gör
            </span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
