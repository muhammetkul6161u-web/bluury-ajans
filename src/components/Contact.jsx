import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from '@/hooks/useInView';
import { Mail, Phone, MapPin, Clock, X, Send, MessageCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import DecoratedHeading from "@/components/DecoratedHeading";
import { API_BASE_URL } from "@/config/api";
import { Link, useNavigate } from "react-router-dom";
import ConsentGate from "@/components/consent/ConsentGate";
import { trackEvent } from "@/lib/analytics";

const MAP_EXTERNAL_URL = "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Gazipaşa, Yavuz Selim Blv. No:50, 61030 Ortahisar/Trabzon");

// Onay yokken Google'a istek atmadan gösterilen yerel harita görseli
const MapPlaceholder = () => (
  <div
    aria-hidden="true"
    className="absolute inset-0 bg-[#E9E6DF]"
    style={{
      backgroundImage:
        "linear-gradient(rgba(200,164,90,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(200,164,90,0.18) 1px, transparent 1px), linear-gradient(115deg, transparent 46%, rgba(255,255,255,0.9) 46%, rgba(255,255,255,0.9) 52%, transparent 52%)",
      backgroundSize: "28px 28px, 28px 28px, 100% 100%",
    }}
  >
    <MapPin size={34} className="absolute left-1/2 top-[22%] -translate-x-1/2 text-[#C8A45A] fill-[#C8A45A]/30" />
  </div>
);

// Alan doğrulaması (backend'deki kurallarla aynı: backend/routes/api.js → POST /messages)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const validateField = (name, value) => {
  const v = (value || "").trim();
  if (name === "name") {
    if (!v) return "Lütfen adınızı ve soyadınızı yazın.";
    if (v.length < 2) return "Adınız en az 2 karakter olmalı.";
  }
  if (name === "email") {
    if (!v) return "Size dönebilmemiz için e-posta adresinizi yazın.";
    if (!EMAIL_RE.test(v)) return "Geçerli bir e-posta adresi yazın (ör. ad@ornek.com).";
  }
  if (name === "message") {
    if (!v) return "Lütfen çekim talebinizi ya da sorunuzu yazın.";
    if (v.length < 5) return "Mesajınız en az 5 karakter olmalı.";
  }
  return "";
};
const FIELDS = ["name", "email", "message"];

const Contact = () => {
  const navigate = useNavigate();
  const [ref, isInView] = useInView({ threshold: 0.2 });
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '', website: '' });
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  // Ekran okuyucular ve görsel geri bildirim için form durumu (aria-live)
  const [status, setStatus] = useState({ type: null, text: "" });
  // Alan bazlı hata mesajları (alanın altında gösterilir, aria-describedby ile bağlıdır)
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Hata gösterilen alan düzeltilirken mesaj anında güncellenir
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!FIELDS.includes(name)) return;
    // Boş bırakılıp geçilen alanda hemen uyarı verme; yazılmış ama hatalıysa göster
    if (!value.trim() && !errors[name]) return;
    // Mesaj biraz gecikmeyle gösterilir: alan "Gönder"e tıklanırken odağı kaybettiğinde hata metni
    // butonu aşağı itip tıklamayı boşa düşürmesin (gönderimde zaten tüm alanlar doğrulanır).
    const message = validateField(name, value);
    setTimeout(() => setErrors((prev) => (prev[name] === message ? prev : { ...prev, [name]: message })), 250);
  };

  const fieldProps = (name) => ({
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-hata` : undefined,
    onBlur: handleBlur,
  });
  const inputClass = (name, extra = "") =>
    `w-full px-4 py-3.5 rounded-xl bg-white/70 border text-black placeholder-black/35 focus:outline-none focus:ring-1 transition-all text-base md:text-sm font-semibold shadow-sm ${extra} ${
      errors[name] ? "border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]" : "border-black/15 focus:border-[#C8A45A] focus:ring-[#C8A45A]"
    }`;
  const FieldError = ({ name }) =>
    errors[name] ? (
      <p id={`contact-${name}-hata`} className="mt-1.5 text-sm font-semibold text-[#B42318]">
        {errors[name]}
      </p>
    ) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;
    setStatus({ type: null, text: "" });

    // Gönderimden önce tüm alanları doğrula; hatalı ilk alana odaklan
    const nextErrors = Object.fromEntries(FIELDS.map((n) => [n, validateField(n, formData[n])]));
    setErrors(nextErrors);
    const firstInvalid = FIELDS.find((n) => nextErrors[n]);
    if (firstInvalid) {
      setStatus({ type: "error", text: "Lütfen işaretli alanları düzeltin." });
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          content: formData.message,
          website: formData.website // bot tuzağı (honeypot): insanlar bu alanı görmez
        })
      });

      if (res.ok) {
        trackEvent("generate_lead", { form: "iletisim" });
        const ad = formData.name.trim().split(/\s+/)[0];
        setFormData({ name: '', email: '', message: '', website: '' });
        setErrors({});
        navigate("/tesekkurler", { state: { ad, kaynak: "form" } });
        return;
      } else {
        // Sunucunun doğrulama mesajını (400) olduğu gibi göster
        let serverMessage = "";
        try { serverMessage = (await res.json())?.message || ""; } catch {}
        const tooMany = res.status === 429;
        setStatus({
          type: "error",
          text: tooMany
            ? "Kısa sürede çok fazla mesaj gönderildi. Lütfen biraz sonra tekrar deneyin veya WhatsApp'tan yazın."
            : res.status === 400 && serverMessage
              ? serverMessage
              : "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin veya WhatsApp'tan yazın.",
        });
        toast({
          title: "Mesaj Gönderilemedi",
          description: "Lütfen daha sonra tekrar deneyiniz veya WhatsApp'tan yazınız.",
          variant: "destructive",
          duration: 4000,
        });
      }
    } catch (err) {
      setStatus({ type: "error", text: "Bağlantı hatası oluştu. Lütfen tekrar deneyin veya WhatsApp'tan yazın." });
      toast({
        title: "Mesaj Gönderilemedi",
        description: "Bağlantı hatası oluştu. Lütfen tekrar deneyiniz veya WhatsApp'tan yazınız.",
        variant: "destructive",
        duration: 4000,
      });
    } finally {
      setIsSending(false);
    }
  };

  const openWhatsApp = () => {
    trackEvent("whatsapp_click", { konum: "iletisim_kart" });
    window.open("https://wa.me/905364965698", "_blank", "noopener,noreferrer");
  };

  const mapSrc = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.668705334237!2d39.719600!3d41.005300!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40643c34e0000001%3A0x0!2sGazipa%C5%9Fa%2C%20Yavuz%20Selim%20Blv.%20No%3A50%2C%2061030%20Ortahisar%2FTrabzon!5e0!3m2!1str!2str!4v1650000000000!5m2!1str!2str";

  return (
    <section id="contact" ref={ref} className="relative pt-[calc(var(--nav-h)+2rem)] pb-[clamp(3.5rem,2rem+5vw,8rem)] bg-transparent z-10">
      <div className="max-w-6xl 2xl:max-w-7xl mx-auto px-5 sm:px-6 md:px-12 relative z-10">
        
        {/* Başlık */}
        <div className="text-center mb-12">
           <div className="mb-4">
              <DecoratedHeading as="h1" text="Bizimle İletişime Geçin" />
           </div>
           <p className="text-black text-sm md:text-base font-semibold">
             Sorularınız, randevu talepleriniz veya projeleriniz için buradayız.
           </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 md:gap-16 items-stretch">
          {/* Sol: İletişim Bilgileri & Harita */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-8 flex flex-col justify-between"
          >
            {/* İletişim Bilgileri (Açık tema lüks cam panel tasarımı) */}
            <div className="bg-[#FAFAF8]/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-[#C8A45A]/35 shadow-[0_20px_50px_rgba(200,164,90,0.08)] space-y-6 relative">
              {/* Vizör Odak Köşeleri */}
              <div className="absolute top-4 left-4 w-3.5 h-3.5 border-t border-l border-[#C8A45A]/40" />
              <div className="absolute bottom-4 right-4 w-3.5 h-3.5 border-b border-r border-[#C8A45A]/40" />

              {[
                { icon: MapPin, title: "Adres", info: "Gazipaşa, Yavuz Selim Blv. No:50\nKat:3 No:16, Trabzon" },
                { icon: Phone, title: "Telefon", info: "0536 496 56 98", link: "tel:+905364965698" },
                { icon: Mail, title: "E-Posta", info: "info@blurryajans.com" },
                { icon: Clock, title: "Çalışma Saatleri", info: "Pazartesi - Cumartesi: 10:00 - 19:00" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 group">
                  <div className="p-3 bg-white/70 rounded-xl border border-black/5 group-hover:border-[#C8A45A]/30 transition-all duration-300 shadow-sm">
                    <item.icon className="text-[#C8A45A]" size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-black uppercase tracking-wider mb-1">{item.title}</p>
                    {item.link ? (
                      <a href={item.link} onClick={() => trackEvent("phone_click", { konum: "iletisim_kart" })} aria-label={`${item.title}: ${item.info}`} className="text-[#555555] hover:text-[#C8A45A] text-sm font-semibold leading-relaxed whitespace-pre-line no-underline transition-colors min-h-[44px] flex items-center">{item.info}</a>
                    ) : (
                      <p className="text-[#555555] text-sm font-semibold leading-relaxed whitespace-pre-line">{item.info}</p>
                    )}
                  </div>
                </div>
              ))}
              
              {/* WhatsApp Butonu — Ana Sayfayla Uyumlu Altın Buton */}
              <button onClick={openWhatsApp}
                className="w-full mt-4 py-3.5 min-h-[48px] rounded-full text-[#1A1A1A] bg-[#C8A45A] hover:bg-[#D4B76A] hover:scale-[1.02] active:scale-95 transition-all duration-500 flex items-center justify-center gap-2 cursor-pointer border-none font-bold text-sm tracking-widest uppercase shadow-[0_10px_20px_rgba(200,164,90,0.25)]">
                <MessageCircle size={18} aria-hidden="true" /> WhatsApp ile İletişime Geçin
              </button>
            </div>

            {/* Harita */}
            <div className="relative rounded-3xl overflow-hidden h-56 min-h-[14rem] border border-black/5 hover:border-[#C8A45A]/30 shadow-[0_15px_30px_rgba(0,0,0,0.05)] group transition-all duration-500 flex-grow">
              <ConsentGate
                provider="Google Haritalar"
                loadLabel="Haritayı yükle"
                placeholder={<MapPlaceholder />}
                externalUrl={MAP_EXTERNAL_URL}
                externalLabel="Google Haritalar'da aç"
                className="absolute inset-0"
              >
                <iframe src={mapSrc} width="100%" height="100%" style={{ border: 0 }} allowFullScreen="" loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin" className="transition-all duration-500 pointer-events-none group-hover:scale-105"
                  title="Trabzon Ofis Haritası" />
                <button type="button" onClick={() => setIsMapOpen(true)} aria-label="Haritayı tam ekran aç"
                  className="absolute inset-0 w-full h-full bg-black/[0.02] group-hover:bg-transparent transition-all duration-500 border-none cursor-pointer p-0">
                  <span className="absolute bottom-4 left-4 bg-[#FAFAF8]/95 backdrop-blur-md px-4 py-2 rounded-full text-[10px] text-black font-bold border border-[#C8A45A]/25 shadow-md">
                    Haritayı büyütmek için tıklayın
                  </span>
                </button>
              </ConsentGate>
            </div>
          </motion.div>

          {/* Sağ: İletişim Formu (Açık tema lüks cam panel tasarımı) */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="bg-[#FAFAF8]/95 backdrop-blur-xl p-6 sm:p-8 md:p-10 rounded-3xl border border-[#C8A45A]/35 shadow-[0_20px_50px_rgba(200,164,90,0.08)] h-full flex flex-col relative"
          >
            {/* Vizör Odak Köşeleri */}
            <div className="absolute top-4 left-4 w-3.5 h-3.5 border-t border-l border-[#C8A45A]/40" />
            <div className="absolute bottom-4 right-4 w-3.5 h-3.5 border-b border-r border-[#C8A45A]/40" />

            <h2 className="font-heading text-fluid-h3 text-[#8A6D2E] mb-8 font-bold text-center md:text-left">
              Size Ulaşalım
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6 flex-grow flex flex-col" aria-describedby="form-kvkk-notu" noValidate>
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold text-black mb-2 tracking-wider uppercase">Adınız Soyadınız</label>
                <input type="text" id="contact-name" name="name" value={formData.name} onChange={handleChange} required maxLength={100} autoComplete="name"
                  {...fieldProps("name")} className={inputClass("name")}
                  placeholder="Örn: Ahmet Yılmaz" />
                <FieldError name="name" />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-bold text-black mb-2 tracking-wider uppercase">E-Posta Adresiniz</label>
                <input type="email" id="contact-email" name="email" value={formData.email} onChange={handleChange} required maxLength={254} autoComplete="email" inputMode="email"
                  {...fieldProps("email")} className={inputClass("email")}
                  placeholder="Örn: ahmet@example.com" />
                <FieldError name="email" />
              </div>
              <div className="flex-grow">
                <label htmlFor="contact-message" className="block text-xs font-bold text-black mb-2 tracking-wider uppercase">Mesajınız</label>
                <textarea id="contact-message" name="message" value={formData.message} onChange={handleChange} required maxLength={5000}
                  {...fieldProps("message")} className={inputClass("message", "h-[150px] resize-none")}
                  placeholder="Projeniz hakkında bize bilgi verin..." />
                <FieldError name="message" />
              </div>
              
              {/* Bot tuzağı (honeypot): ekran dışında, ekran okuyuculardan ve klavyeden gizli */}
              <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
                <label>Web siteniz
                  <input type="text" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              {/* KVKK aydınlatma bildirimi (aydınlatma için onay kutusu kullanılmaz) */}
              <p id="form-kvkk-notu" className="text-xs text-[#555555] font-medium leading-relaxed select-text">
                Kişisel verileriniz{" "}
                <Link to="/kvkk-aydinlatma-metni" className="text-[#8A6D2E] underline underline-offset-2 hover:text-[#C8A45A]">KVKK Aydınlatma Metni</Link>{" "}
                kapsamında işlenmektedir.
              </p>

              {/* Form durumu: ekranda ve ekran okuyucularda duyurulur */}
              <p role="status" aria-live="polite" className={`text-sm font-semibold min-h-[1.25rem] ${status.type === "error" ? "text-[#B42318]" : "text-[#2E7D32]"}`}>
                {status.text}
              </p>

              {/* Gönder Butonu — Ana Sayfayla Uyumlu Altın Buton */}
              <button type="submit" disabled={isSending}
                className="w-full py-4 min-h-[48px] rounded-full text-[#1A1A1A] bg-[#C8A45A] hover:bg-[#D4B76A] hover:scale-[1.02] active:scale-95 transition-all duration-500 flex items-center justify-center gap-2 mt-auto cursor-pointer disabled:opacity-60 disabled:cursor-wait border-none font-bold text-sm tracking-widest uppercase shadow-[0_10px_20px_rgba(200,164,90,0.25)]">
                <Send size={16} aria-hidden="true" /> {isSending ? 'Gönderiliyor…' : 'Gönder'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Harita Lightbox */}
      <AnimatePresence>
        {isMapOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
            onClick={() => setIsMapOpen(false)}>
            <button onClick={() => setIsMapOpen(false)} aria-label="Haritayı kapat"
              className="absolute top-6 right-6 min-w-[44px] min-h-[44px] flex items-center justify-center text-white/50 hover:text-white p-2 transition-all z-50 bg-transparent border-none cursor-pointer">
              <X size={28} aria-hidden="true" />
            </button>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="w-full h-full max-w-6xl rounded-2xl overflow-hidden bg-white shadow-[0_10px_50px_rgba(0,0,0,0.3)] border border-[#C8A45A]/35" onClick={(e) => e.stopPropagation()}>
              <iframe src={mapSrc} width="100%" height="100%" style={{ border: 0 }} allowFullScreen="" loading="lazy"
                title="Tam Ekran Harita" className="w-full h-full" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Contact;