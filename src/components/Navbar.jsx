import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";

const NAV_LINKS = [
  { to: "/portfolyo", label: "Portfolyo" },
  { to: "/hizmetler", label: "Hizmetler" },
];

const NAV_LINKS_RIGHT = [
  { to: "/hakkimizda", label: "Hakkımızda" },
  { to: "/iletisim", label: "İletişim" },
];

// Navbar'ın altında tam ekran video olan sayfalar (şeffafken açık renk metin kullanılır)
const VIDEO_HERO_ROUTES = ["/", "/hakkimizda"];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { setIsMobileOpen(false); }, [location.pathname]);

  // Mobil menü açıkken sayfa kaydırması kilitlenir
  useEffect(() => {
    const root = document.documentElement;
    if (isMobileOpen) {
      root.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    }
    return () => {
      root.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  // Odak menü içinde kalır, ESC ile kapanır
  useFocusTrap(menuRef, isMobileOpen, () => setIsMobileOpen(false));

  // lg (1024px) ve üstüne geçilince mobil menüyü kapat
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => e.matches && setIsMobileOpen(false);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const allLinks = [{ to: "/", label: "Ana Sayfa" }, ...NAV_LINKS, ...NAV_LINKS_RIGHT];
  const isActive = (path) => location.pathname === path;
  const overVideo = !isScrolled && VIDEO_HERO_ROUTES.includes(location.pathname);
  const lightText = isScrolled || overVideo;

  const linkClass = (to) =>
    `nav-link-styled inline-flex items-center min-h-[44px] text-fluid-nav ${
      isActive(to) ? "nav-link-active nav-shimmer" : lightText ? "text-[#E5E5E5]" : "text-[#1A1A1A]"
    }`;
  const shimmerClass = (to) => (isActive(to) ? "" : overVideo ? "nav-shimmer-light" : "nav-shimmer");

  return (
    <>
      <motion.nav
        aria-label="Ana menü"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        style={{ paddingTop: "env(safe-area-inset-top)" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,padding,box-shadow] duration-700 ${
          isScrolled
            ? "bg-[#1A1A1A]/95 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.1)] border-b border-[#C8A45A]/10"
            : overVideo
              ? "bg-gradient-to-b from-black/55 via-black/25 to-transparent"
              : "bg-transparent"
        }`}
      >
        <div
          className={`site-container flex items-center justify-between transition-[padding] duration-700 ${
            isScrolled ? "py-2.5 lg:py-3 short:py-1.5" : "py-4 lg:py-6 short:py-1.5"
          }`}
        >
          {/* SOL MENÜ (lg ve üstü) */}
          <div className="hidden lg:flex lg:gap-8 xl:gap-12 w-1/3 justify-start items-center">
            {NAV_LINKS.map((link) => (
              <Link key={link.to} to={link.to} className={linkClass(link.to)} style={{ fontWeight: 600 }}
                aria-current={isActive(link.to) ? "page" : undefined}>
                <span className={shimmerClass(link.to)}>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* LOGO: Blurry (logo) Ajans */}
          <div className="lg:w-1/3 flex justify-start lg:justify-center items-center min-w-0">
            <Link to="/"
              className={`flex items-center justify-center gap-1.5 lg:gap-2.5 no-underline group font-heading min-h-[44px] ${
                overVideo ? "drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]" : ""
              }`}>
              <span className="text-fluid-logo text-[#C8A45A] group-hover:text-[#D4B76A] tracking-[0.08em] transition-colors duration-500">
                Blurry
              </span>{" "}
              <img
                src="/Navbar/logo-160.webp"
                srcSet="/Navbar/logo-80.webp 80w, /Navbar/logo-160.webp 160w, /Navbar/logo-240.webp 240w"
                sizes="(min-width: 1024px) 75px, 54px"
                alt=""
                aria-hidden="true"
                width="80"
                height="80"
                fetchpriority="high"
                className={`w-auto object-contain transition-all duration-500 ${
                  isScrolled ? "h-8 lg:h-10" : "h-10 lg:h-14"
                } short:h-8`}
              />
              <span
                className={`text-fluid-logo ${lightText ? "text-[#D0D0D0]" : "text-[#555555]"} group-hover:text-[#D4B76A] tracking-[0.08em] transition-colors duration-500`}
              >
                Ajans
              </span>
              <span className="sr-only"> — Ana Sayfa</span>
            </Link>
          </div>

          {/* SAĞ MENÜ (lg ve üstü) */}
          <div className="hidden lg:flex lg:gap-8 xl:gap-12 w-1/3 justify-end items-center">
            {NAV_LINKS_RIGHT.map((link) => (
              <Link key={link.to} to={link.to} className={linkClass(link.to)} style={{ fontWeight: 600 }}
                aria-current={isActive(link.to) ? "page" : undefined}>
                <span className={shimmerClass(link.to)}>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* HAMBURGER (lg altı) */}
          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            className={`lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors rounded-full ${
              lightText ? "text-[#E8CF96] hover:text-white" : "text-[#8A6D2E] hover:text-[#C8A45A]"
            }`}
            aria-label="Menüyü aç"
            aria-expanded={isMobileOpen}
            aria-controls="mobil-menu"
          >
            <Menu size={28} aria-hidden="true" />
          </button>
        </div>
      </motion.nav>

      {/* MOBİL MENÜ — tam ekran */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            id="mobil-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menüsü"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[9999] bg-[#1A1A1A]/[0.98] backdrop-blur-2xl flex flex-col items-center justify-center overflow-y-auto lg:hidden"
            style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
          >
            {/* Vizör Teknik HUD Detayları (dekoratif) */}
            <div aria-hidden="true" className="absolute top-[4%] left-[5%] right-[5%] hidden sm:flex justify-between font-mono text-[10px] tracking-widest text-white/35 select-none pointer-events-none uppercase">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                <span>MENU SELECT</span>
              </div>
              <div><span>SYS OK</span></div>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              className="absolute right-4 min-w-[48px] min-h-[48px] flex items-center justify-center text-[#C8A45A] hover:text-[#D4B76A] rounded-full"
              style={{ top: "calc(env(safe-area-inset-top) + 0.75rem)" }}
              aria-label="Menüyü kapat"
            >
              <X size={30} aria-hidden="true" />
            </button>

            <nav aria-label="Mobil menü" className="flex flex-col items-center gap-6 short:gap-2 py-16 short:py-4">
              {allLinks.map((link, i) => (
                <motion.div key={link.to} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }} transition={{ delay: i * 0.06, duration: 0.4 }}>
                  <Link to={link.to}
                    onClick={() => setIsMobileOpen(false)}
                    aria-current={isActive(link.to) ? "page" : undefined}
                    className={`inline-flex items-center min-h-[48px] px-4 text-2xl short:text-xl tracking-widest transition-all duration-300 no-underline font-heading font-semibold ${
                      isActive(link.to) ? "text-[#C8A45A]" : "text-[#E5E5E5] hover:text-[#C8A45A]"
                    }`}>
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
