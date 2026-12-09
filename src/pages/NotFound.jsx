import React from "react";
import { Link } from "react-router-dom";
import { Home, Image as Images, Camera, Phone, MessageCircle } from "lucide-react";
import Seo from "@/components/Seo";
import KadrajKart, { btnPrimary, btnSecondary } from "@/components/KadrajKart";
import { trackEvent } from "@/lib/analytics";

const ONERILER = [
  { to: "/portfolyo", label: "Portfolyo", desc: "Düğün, dış çekim ve reklam işlerimiz", icon: Images },
  { to: "/hizmetler", label: "Hizmetler", desc: "Çekim paketleri ve sık sorulanlar", icon: Camera },
  { to: "/iletisim", label: "İletişim", desc: "Randevu ve fiyat teklifi alın", icon: Phone },
];

// Sunucu bu sayfayı gerçek 404 durum koduyla döndürür (deploy/nginx/blurryajans.com.conf → error_page 404).
const NotFound = () => {
  const whatsapp = () => {
    trackEvent("whatsapp_click", { konum: "404" });
    window.open("https://wa.me/905364965698", "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <Seo notFound />
      <KadrajKart hud={["REC · Kadraj dışı", "AF: Odak bulunamadı", "404"]}>
        {/* Odaklanamayan vizör: bulanık 404 */}
        <div aria-hidden="true" className="relative mx-auto mb-4 w-fit">
          <span className="block font-script text-[6rem] sm:text-[9rem] leading-none text-[#C8A45A] blur-[2px] opacity-80 select-none">
            404
          </span>
          <span className="absolute -inset-x-6 -inset-y-2 border border-dashed border-[#C8A45A]/50 rounded-xl" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#8A6D2E] text-2xl font-light">+</span>
        </div>

        <h1 className="font-heading text-fluid-h3 text-[#1A1A1A] mb-4">Bu kare kadrajın dışında kaldı</h1>
        <p className="text-[#444] text-fluid-body leading-relaxed max-w-lg mx-auto mb-10">
          Aradığınız sayfa taşınmış, adı değişmiş ya da hiç çekilmemiş olabilir. Odağı yeniden ayarlamak için aşağıdaki
          sayfalardan birine geçebilirsiniz.
        </p>

        <ul className="grid gap-3 sm:grid-cols-3 text-left list-none p-0 m-0 mb-10">
          {ONERILER.map(({ to, label, desc, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                className="group flex sm:flex-col gap-3 sm:gap-2 items-start h-full min-h-[48px] rounded-2xl border border-black/5 bg-white/70 p-4 no-underline hover:border-[#C8A45A]/60 hover:shadow-[0_10px_25px_rgba(200,164,90,0.12)] transition-all"
              >
                <Icon size={22} className="text-[#C8A45A] flex-shrink-0" aria-hidden="true" />
                <span>
                  <span className="block font-bold text-[#1A1A1A] group-hover:text-[#8A6D2E]">{label}</span>
                  <span className="block text-sm text-[#555] leading-snug">{desc}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className={btnPrimary}>
            <Home size={18} aria-hidden="true" /> Ana Sayfaya Dön
          </Link>
          <button type="button" onClick={whatsapp} className={btnSecondary}>
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp'tan Sorun
          </button>
        </div>
      </KadrajKart>
    </>
  );
};

export default NotFound;
