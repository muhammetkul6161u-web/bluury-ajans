import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, MessageCircle } from "lucide-react";
import Seo from "@/components/Seo";
import LightCameraBackground from "@/components/LightCameraBackground";

// Sunucu bu sayfayı gerçek 404 durum koduyla döndürür (bkz. deploy/nginx/blurryajans.com.conf → error_page 404).
const NotFound = () => {
  return (
    <div className="relative min-h-[100svh] bg-[#D6D6D6] flex flex-col items-center justify-center px-5 pt-[calc(var(--nav-h)+2rem)] pb-16 text-center overflow-hidden">
      <Seo notFound />
      <LightCameraBackground />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-xl bg-[#FAFAF8] px-6 py-10 sm:p-14 rounded-3xl border border-[#C8A45A]/30 shadow-[0_20px_50px_rgba(0,0,0,0.06)]"
      >
        <p aria-hidden="true" className="text-[5.5rem] sm:text-[8rem] text-[#C8A45A] leading-none mb-2 font-script">404</p>
        <h1 className="font-heading text-fluid-h3 text-[#1A1A1A] mb-3">Sayfa bulunamadı</h1>
        <p className="text-[#555555] text-fluid-body font-light mb-10 tracking-wide">
          Kadrajın dışına çıktınız. Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-full bg-[#C8A45A] hover:bg-[#D4B76A] text-[#1A1A1A] text-sm font-bold tracking-widest uppercase no-underline transition-colors"
          >
            <Home size={18} aria-hidden="true" /> Ana Sayfa
          </Link>
          <Link
            to="/iletisim"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 rounded-full border border-[#C8A45A]/60 text-[#8A6D2E] hover:bg-[#C8A45A]/10 text-sm font-bold tracking-widest uppercase no-underline transition-colors"
          >
            <MessageCircle size={18} aria-hidden="true" /> İletişim
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
