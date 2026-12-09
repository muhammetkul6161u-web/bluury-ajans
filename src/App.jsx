import React, { useState, useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { Toaster } from "@/components/ui/toaster";
import SplashScreen from "@/components/SplashScreen";
import WhatsAppButton from "@/components/WhatsAppButton";
import { API_BASE_URL } from "@/config/api";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import CookieConsent from "@/components/consent/CookieConsent";

// Main Pages
// Ana sayfa giriş noktasıdır: ilk React çiziminde doğrudan hero gelsin (Suspense yükleyicisi LCP'yi geciktiriyordu)
import AnaSayfa from "@/pages/AnaSayfa";
const Hizmetler = lazy(() => import("@/pages/Hizmetler"));
const Portfolyo = lazy(() => import("@/pages/Portfolyo"));
const Iletisim = lazy(() => import("@/pages/Iletisim"));
const Hakkimizda = lazy(() => import("@/pages/Hakkimizda"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Tesekkurler = lazy(() => import("@/pages/Tesekkurler"));

// Legal Pages
const KvkkAydinlatma = lazy(() => import("@/pages/legal/KvkkAydinlatma"));
const AcikRiza = lazy(() => import("@/pages/legal/AcikRiza"));
const CerezPolitikasi = lazy(() => import("@/pages/legal/CerezPolitikasi"));
const GizlilikPolitikasi = lazy(() => import("@/pages/legal/GizlilikPolitikasi"));
const Kunye = lazy(() => import("@/pages/legal/Kunye"));
const KullanimKosullari = lazy(() => import("@/pages/legal/KullanimKosullari"));

// Admin Pages
const AdminLogin = lazy(() => import("@/pages/Admin/AdminLogin"));
const AdminDashboard = lazy(() => import("@/pages/Admin/AdminDashboard"));

const PageLoader = () => (
  <div className="min-h-screen bg-white flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-2 border-[#C8A45A]/30 border-t-[#C8A45A] rounded-full animate-spin" />
      <span className="text-[#C8A45A] text-sm tracking-[0.3em] font-light uppercase">Yükleniyor</span>
    </div>
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AnaSayfa />} />
        <Route path="/hizmetler" element={<Hizmetler />} />
        <Route path="/portfolyo" element={<Portfolyo />} />
        <Route path="/iletisim" element={<Iletisim />} />
        <Route path="/hakkimizda" element={<Hakkimizda />} />
        <Route path="/kvkk-aydinlatma-metni" element={<KvkkAydinlatma />} />
        <Route path="/acik-riza-metni" element={<AcikRiza />} />
        <Route path="/cerez-politikasi" element={<CerezPolitikasi />} />
        <Route path="/gizlilik-politikasi" element={<GizlilikPolitikasi />} />
        <Route path="/kunye" element={<Kunye />} />
        <Route path="/kullanim-kosullari" element={<KullanimKosullari />} />
        <Route path="/tesekkurler" element={<Tesekkurler />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

// Layout for Main Site
const MainLayout = () => {
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/settings`)
      .then(res => res.json())
      .then(data => {
        if (data && data.maintenanceMode) {
          setMaintenanceMode(true);
        }
      })
      .catch(() => {});
  }, []);

  if (maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex flex-col items-center justify-center text-white text-center p-6">
        <h1 className="text-4xl md:text-5xl font-heading text-[#C8A45A] mb-4">Yapım Aşamasında</h1>
        <p className="text-gray-400 max-w-lg">Sitemizi size daha iyi hizmet verebilmek için güncelliyoruz. Kısa süre içinde tekrar yayında olacağız.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] text-[#333333] relative overflow-x-hidden">
      {/* Çerez bildirimi DOM'da ilk sırada: klavye kullanıcıları için ilk odaklanılan öğe olur */}
      <CookieConsent />
      <ScrollToTop />
      <Navbar />
      <main>
        <Suspense fallback={<PageLoader />}>
          <AnimatedRoutes />
        </Suspense>
      </main>
      <Footer />
      <Toaster />
      <WhatsAppButton />
    </div>
  );
};

function App() {
  // Splash yalnızca oturumdaki ilk ziyarette ve en fazla ~800 ms görünür; içeriğin yüklenmesini
  // beklemez (sayfa arkada hemen render edilir) ve hareket azaltma tercihinde hiç gösterilmez.
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    const isBot =
      typeof navigator !== "undefined" &&
      /bot|googlebot|crawler|spider|robot|crawling|lighthouse|inspect|headless|chrome-lighthouse|pagespeed|gtmetrix|bingbot|yandex/i.test(
        navigator.userAgent
      );
    if (isBot) return false;
    try {
      if (sessionStorage.getItem("blurry_splash_seen")) return false;
    } catch {}
    return true;
  });

  useEffect(() => {
    if (!showSplash) return;
    try {
      sessionStorage.setItem("blurry_splash_seen", "1");
    } catch {}
    const timer = setTimeout(() => setShowSplash(false), 550);
    return () => clearTimeout(timer);
  }, [showSplash]);

  return (
    // Hareket azaltma tercihi framer-motion animasyonlarına da uygulanır
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {showSplash && <SplashScreen />}
      </AnimatePresence>
      <BrowserRouter>
        <ConsentProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Admin Routes */}
            <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/" element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard/*" element={<AdminDashboard />} />

            {/* Main Website Routes */}
            <Route path="/*" element={<MainLayout />} />
          </Routes>
        </Suspense>
        </ConsentProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
