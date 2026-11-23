import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { API_BASE_URL, getMediaUrl } from "@/config/api";
import { useConsent } from "@/components/consent/ConsentProvider";
import { toPrivacyEmbedUrl } from "@/lib/consent";
import { fixBrand } from "@/lib/brand";

const Hero = () => {
  const { hasConsent } = useConsent();
  const [heroData, setHeroData] = useState({
    title: "Trabzon'da Anıların Işığında <br /> Profesyonel Fotoğraf & Video Çekimi",
    subtitle: "Trabzon merkezli fotoğrafçılık ajansımızda her karede duyguyu, hikâyeyi ve zamanı yakalıyoruz. Düğün, dış çekim, moda, ürün, reklam ve kurumsal çekimlerde sinematik bakış açısıyla markanıza ve anılarınıza değer katarız.",
    mediaUrl: "/ana sayfa/gözdevideo.mp4",
    mediaType: "video",
    isEmbed: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/hero`)
      .then(res => res.json())
      .then(data => {
        if(data && !data.error) {
          const rawUrl = data.mediaUrl || heroData.mediaUrl;
          const isVid = data.mediaType === 'video' || (rawUrl && /\.(mp4|webm|ogg|mov)/i.test(rawUrl));
          setHeroData({
            title: fixBrand(data.title) || heroData.title,
            subtitle: fixBrand(data.subtitle) || heroData.subtitle,
            mediaUrl: rawUrl,
            mediaType: isVid ? 'video' : (data.mediaType || 'image'),
            isEmbed: data.isEmbed || false
          });
        }
      })
      .catch(err => console.error("Hero API Error:", err))
      .finally(() => setLoading(false));
  }, []);

  const isVideoMedia = heroData.mediaType === 'video' || (heroData.mediaUrl && /\.(mp4|webm|ogg|mov)/i.test(heroData.mediaUrl));

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center bg-black z-0">
      {/* Background Media */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {heroData.isEmbed ? (
          // 3. taraf arka plan videosu yalnızca işlevsel çerez onayı varsa yüklenir
          hasConsent("islevsel") ? (
          <iframe
            src={toPrivacyEmbedUrl(heroData.mediaUrl)}
            className="w-full h-full object-cover pointer-events-none opacity-80"
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture"
            title="Hero Video"
          />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-[#1A1A1A] via-black to-[#1A1A1A]" />
          )
        ) : isVideoMedia ? (
          <video
            src={getMediaUrl(heroData.mediaUrl)}
            poster="/ana sayfa/gözdeçk.webp"
            aria-hidden="true"
            data-nosnippet="true"
            autoPlay
            loop
            muted
            playsInline
            webkit-playsinline="true"
            disablePictureInPicture
            disableRemotePlayback
            controlsList="nodownload nofullscreen noremoteplayback"
            preload="metadata"
            className="w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <img 
            src={getMediaUrl(heroData.mediaUrl)} 
            alt="Hero" 
            className="w-full h-full object-cover opacity-80" 
          />
        )}
        {/* Dark overlay for dimming/contrast */}
        <div className="absolute inset-0 bg-black/10 z-10 pointer-events-none" />
      </div>

      {/* Hero İçerik */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 text-center px-6 max-w-5xl mx-auto mb-20 md:mb-16 pb-16 md:pb-0 pt-16 md:pt-0"
      >
        <h1
          className="font-heading text-2xl sm:text-4xl md:text-5xl lg:text-6xl mb-3 md:mb-5 leading-[1.15] bg-gradient-to-r from-white to-[#C8A45A] bg-clip-text text-transparent drop-shadow-sm pb-2 px-2 md:px-0"
          dangerouslySetInnerHTML={{ __html: heroData.title }}
        />

        <p 
          className="text-xs sm:text-sm md:text-base text-white mb-6 md:mb-10 font-light max-w-xl mx-auto tracking-wide leading-relaxed"
          dangerouslySetInnerHTML={{ __html: heroData.subtitle }}
        />

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          {/* Çekim Planla (Primary) */}
          <Link
            to="/iletisim"
            aria-label="Bizimle iletişime geçerek hemen çekim planlayın"
            className="group relative px-8 py-3 min-h-[44px] flex items-center justify-center overflow-hidden rounded-full no-underline shadow-[0_4px_20px_rgba(200,164,90,0.2)] hover:shadow-[0_10px_30px_rgba(200,164,90,0.4)] transition-all duration-500 active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#C8A45A] to-[#B8943D] transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-black transition-opacity duration-500" />
            <span className="relative z-10 text-white text-[13px] font-semibold tracking-[0.15em] uppercase">
              Çekim Planla
            </span>
          </Link>

          {/* Portföyü Gör (Secondary) */}
          <Link
            to="/portfolyo"
            aria-label="Daha önce gerçekleştirdiğimiz çekim projelerini içeren portfolyomuzu inceleyin"
            className="group relative px-8 py-3 min-h-[44px] flex items-center justify-center overflow-hidden rounded-full border border-[#C8A45A]/20 hover:border-[#C8A45A]/60 no-underline transition-all duration-500 bg-[#1A1A1A]/40 backdrop-blur-md shadow-sm active:scale-95"
          >
            <div className="absolute inset-0 bg-[#C8A45A]/0 group-hover:bg-[#C8A45A]/10 transition-colors duration-500" />
            <span className="relative z-10 text-[#E5E5E5] text-[13px] font-semibold tracking-[0.15em] uppercase group-hover:text-[#C8A45A] transition-colors duration-500">
              Portföyü Gör
            </span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;