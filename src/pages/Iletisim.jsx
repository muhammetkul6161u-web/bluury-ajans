import React from "react";
import { Helmet } from "react-helmet-async";
import Contact from "@/components/Contact";
import PageTransition from "@/components/PageTransition";
import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import LightCameraBackground from "@/components/LightCameraBackground";
import KvkkAccordion from "@/components/KvkkAccordion";

const Iletisim = () => {
  const openWhatsApp = () => {
    window.open("https://wa.me/905364965698", "_blank", "noopener,noreferrer");
  };

  return (
    <PageTransition>
      <Helmet>
        <title>İletişim & Randevu — Blurry Ajans | Trabzon Fotoğrafçı (Ortahisar / Gazipaşa)</title>
        <meta name="description" content="Blurry Ajans ile iletişime geçin. Trabzon Ortahisar Gazipaşa'daki fotoğraf stüdyomuzda düğün, dış çekim, nişan, ürün ve reklam çekimi için randevu ve fiyat teklifi alın." />
        <meta property="og:title" content="İletişim & Randevu — Blurry Ajans | Trabzon Fotoğrafçı" />
        <meta property="og:description" content="Trabzon'da profesyonel fotoğraf ve video çekimi randevusu alın. Adres: Gazipaşa, Yavuz Selim Blv. No:50 Ortahisar/Trabzon." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://blurryajans.com/iletisim" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://blurryajans.com/iletisim" />
      </Helmet>

      <div className="relative z-10 bg-[#D6D6D6] overflow-hidden">
        {/* Lüks Arka Plan Tasarımı */}
        <LightCameraBackground />

        <Contact />

        {/* Ek Bilgi Bölümü */}
        <section className="section-y relative z-10">
          <div className="max-w-4xl mx-auto px-6 md:px-12 text-center border-t border-black/10 pt-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="font-heading text-fluid-h3 bg-gradient-to-r from-black via-black/85 to-[#C8A45A] bg-clip-text text-transparent mb-5 font-bold">
                Hızlı Dönüş Garantisi
              </h2>
              <p className="text-black text-sm md:text-base font-semibold leading-relaxed max-w-2xl mx-auto mb-8">
                Mesajınız bize ulaştıktan sonra en geç 24 saat içinde sizinle iletişime geçiyoruz. 
                Acil talepleriniz için bizi doğrudan WhatsApp üzerinden arayabilir veya mesaj atabilirsiniz.
              </p>
              <button onClick={openWhatsApp}
                aria-label="WhatsApp ile bizimle hemen iletişime geçin"
                className="inline-flex items-center gap-3 px-8 py-3.5 min-h-[48px] rounded-full text-[#1A1A1A] font-bold bg-[#C8A45A] hover:bg-[#D4B76A] hover:scale-105 transition-all duration-500 shadow-[0_10px_20px_rgba(200,164,90,0.3)] uppercase tracking-widest font-semibold border-none cursor-pointer">
                <MessageCircle size={18} /> WhatsApp ile İletişime Geçin
              </button>
            </motion.div>
          </div>
        </section>

        {/* KVKK Aydınlatma Metni — varsayılan kapalı, tıklayınca açılır */}
        <section className="pb-16 md:pb-24 relative z-10">
          <KvkkAccordion />
        </section>
      </div>
    </PageTransition>
  );
};

export default Iletisim;
