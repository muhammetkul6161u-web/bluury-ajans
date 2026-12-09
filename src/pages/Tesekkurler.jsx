import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Check, MessageCircle, Image as Images, Instagram } from "lucide-react";
import Seo from "@/components/Seo";
import KadrajKart, { btnPrimary, btnSecondary } from "@/components/KadrajKart";
import { trackEvent } from "@/lib/analytics";

const ADIMLAR = [
  { no: "01", baslik: "Talebinizi inceliyoruz", metin: "Mesajınızı ekibimiz okuyor; tarih, mekân ve çekim türüne göre ön planlama yapıyor." },
  { no: "02", baslik: "Size dönüyoruz", metin: "En geç 24 saat içinde e-posta ya da telefonla sizinle iletişime geçiyoruz." },
  { no: "03", baslik: "Çekimi planlıyoruz", metin: "Konsepti, lokasyonu ve teslim takvimini birlikte netleştirip çekim gününü belirliyoruz." },
];

const Tesekkurler = () => {
  const { state } = useLocation();
  const ad = typeof state?.ad === "string" && state.ad.length <= 40 ? state.ad : "";

  const whatsapp = () => {
    trackEvent("whatsapp_click", { konum: "tesekkurler" });
    window.open("https://wa.me/905364965698", "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <Seo path="/tesekkurler" />
      <KadrajKart hud={["REC · Mesaj alındı", "Odak: Sizde", "F/1.8 · ISO 100"]}>
        <div className="mx-auto mb-6 w-20 h-20 rounded-full border-2 border-[#C8A45A] flex items-center justify-center bg-[#C8A45A]/10">
          <Check size={40} strokeWidth={2.2} className="text-[#8A6D2E]" aria-hidden="true" />
        </div>

        <p className="font-script text-[#C8A45A] text-4xl sm:text-5xl leading-none mb-2" aria-hidden="true">
          Teşekkürler
        </p>
        <h1 className="font-heading text-fluid-h3 text-[#1A1A1A] mb-4">
          {ad ? `${ad}, mesajınız bize ulaştı` : "Mesajınız bize ulaştı"}
        </h1>
        <p className="text-[#444] text-fluid-body leading-relaxed max-w-lg mx-auto mb-10">
          Anılarınızı ve markanızı kadraja almak için sabırsızlanıyoruz. Ekibimiz talebinizi inceleyip en kısa sürede
          size dönüş yapacak.
        </p>

        <h2 className="font-heading text-lg sm:text-xl text-[#1A1A1A] mb-5">Sırada ne var?</h2>
        <ol className="grid gap-3 sm:grid-cols-3 text-left list-none p-0 m-0 mb-10">
          {ADIMLAR.map((a) => (
            <li key={a.no} className="rounded-2xl border border-black/5 bg-white/70 p-4">
              <span className="block font-heading text-[#C8A45A] text-xl mb-1" aria-hidden="true">{a.no}</span>
              <span className="block font-bold text-[#1A1A1A] text-sm mb-1">{a.baslik}</span>
              <span className="block text-[#555] text-sm leading-relaxed">{a.metin}</span>
            </li>
          ))}
        </ol>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
          <button type="button" onClick={whatsapp} className={btnPrimary}>
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp'tan Yazın
          </button>
          <Link to="/portfolyo" className={btnSecondary}>
            <Images size={18} aria-hidden="true" /> Portfolyo
          </Link>
        </div>

        <p className="mt-8 text-sm text-[#555]">
          Bu arada son çekimlerimizi{" "}
          <a
            href="https://www.instagram.com/blurry_ajans"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#8A6D2E] underline underline-offset-2 hover:text-[#C8A45A]"
          >
            <Instagram size={15} aria-hidden="true" /> @blurry_ajans
          </a>{" "}
          hesabımızda görebilirsiniz.{" "}
          <Link to="/" className="font-bold text-[#8A6D2E] underline underline-offset-2 hover:text-[#C8A45A]">Ana sayfaya dön</Link>
        </p>
      </KadrajKart>
    </>
  );
};

export default Tesekkurler;
