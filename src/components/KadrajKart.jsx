import React from "react";
import { motion } from "framer-motion";
import LightCameraBackground from "@/components/LightCameraBackground";

/**
 * Teşekkürler ve 404 gibi durum sayfaları için ortak düzen:
 * açık gri zemin + vizör (kamera kadrajı) çerçeveli kart + üstte dekoratif HUD şeridi.
 */
const KadrajKart = ({ hud = [], children, className = "" }) => (
  <div className="relative min-h-[100svh] bg-[#D6D6D6] flex flex-col items-center justify-center px-4 sm:px-6 pt-[calc(var(--nav-h)+2rem)] pb-28 overflow-hidden">
    <LightCameraBackground />

    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`relative z-10 w-full max-w-2xl 2xl:max-w-3xl bg-[#FAFAF8] rounded-[2rem] border border-[#C8A45A]/35 shadow-[0_25px_60px_rgba(0,0,0,0.08)] px-6 py-10 sm:px-12 sm:py-14 text-center ${className}`}
    >
      {/* Vizör köşeleri */}
      <span aria-hidden="true" className="absolute top-5 left-5 w-6 h-6 border-t-2 border-l-2 border-[#C8A45A]/60" />
      <span aria-hidden="true" className="absolute top-5 right-5 w-6 h-6 border-t-2 border-r-2 border-[#C8A45A]/60" />
      <span aria-hidden="true" className="absolute bottom-5 left-5 w-6 h-6 border-b-2 border-l-2 border-[#C8A45A]/60" />
      <span aria-hidden="true" className="absolute bottom-5 right-5 w-6 h-6 border-b-2 border-r-2 border-[#C8A45A]/60" />

      {/* Dekoratif HUD şeridi */}
      {hud.length > 0 && (
        <div aria-hidden="true" className="hidden sm:flex justify-between font-mono text-[11px] tracking-[0.2em] uppercase text-black/40 mb-8 px-4">
          {hud.map((t, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i === 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-500/70 animate-pulse" />}
              {t}
            </span>
          ))}
        </div>
      )}

      {children}
    </motion.div>
  </div>
);

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-full bg-[#C8A45A] hover:bg-[#D4B76A] text-[#1A1A1A] text-sm font-bold tracking-widest uppercase no-underline transition-colors border-none cursor-pointer";
export const btnSecondary =
  "inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-full border border-[#C8A45A]/60 text-[#8A6D2E] hover:bg-[#C8A45A]/10 text-sm font-bold tracking-widest uppercase no-underline transition-colors bg-transparent cursor-pointer";

export default KadrajKart;
