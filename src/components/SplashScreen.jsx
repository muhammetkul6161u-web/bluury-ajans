import React from "react";
import { motion } from "framer-motion";

// İlk ziyarette kısa (≈800 ms) marka karşılaması. Tıklamaları engellemez, içerik arkada yüklenir.
const SplashScreen = () => {
  return (
    <motion.div
      key="splash"
      aria-hidden="true"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      className="fixed inset-0 z-[999] bg-[#D6D6D6] flex flex-col items-center justify-center overflow-hidden pointer-events-none"
    >
      {/* Yumuşak altın glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vh] h-[60vh] bg-[#C8A45A]/[0.06] blur-[100px] rounded-full" />

      {/* Kadraj köşeleri */}
      <div className="absolute top-[5%] left-[5%] w-8 h-8 border-t border-l border-black/10" />
      <div className="absolute top-[5%] right-[5%] w-8 h-8 border-t border-r border-black/10" />
      <div className="absolute bottom-[5%] left-[5%] w-8 h-8 border-b border-l border-black/10" />
      <div className="absolute bottom-[5%] right-[5%] w-8 h-8 border-b border-r border-black/10" />

      <div className="relative z-10 flex flex-col items-center">
        <img
          src="/splash/splash-260.webp"
          alt=""
          width="130"
          height="98"
          className="w-[8.125rem] h-auto object-contain mb-5 drop-shadow-md"
        />
        <div className="flex items-center justify-center gap-2.5 mb-6 font-heading text-3xl md:text-5xl select-none">
          <span className="text-[#C8A45A] tracking-[0.08em]">Blurry</span>
          <span className="text-[#555555] tracking-[0.08em]">Ajans</span>
        </div>
        <div className="w-52 h-[2px] bg-black/10 rounded-full overflow-hidden relative">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-[#C8A45A] rounded-full"
          />
        </div>
        <p className="mt-5 text-black/55 text-xs tracking-[0.3em] uppercase font-bold font-mono">
          Blurry Ajans'a Hoş Geldiniz
        </p>
      </div>
    </motion.div>
  );
};

export default SplashScreen;
