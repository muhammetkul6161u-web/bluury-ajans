import React from "react";
import { Helmet } from "react-helmet-async";
import Portfolio from "@/components/Portfolio";
import Testimonials from "@/components/Testimonials";
import PageTransition from "@/components/PageTransition";
import { motion } from "framer-motion";
import DecoratedHeading from "@/components/DecoratedHeading";
import LightCameraBackground from "@/components/LightCameraBackground";

const Portfolyo = () => {
  return (
    <PageTransition>
      <Helmet>
        <title>Trabzon Fotoğraf Çekimi Portfolyosu — Düğün, Dış Çekim & Reklam Galerisi | Blurry Ajans</title>
        <meta name="description" content="Blurry Ajans Trabzon fotoğraf çekimi portfolyosu. Trabzon düğün hikayesi, Boztepe ve Uzungöl dış çekim, nişan, ürün ve kurumsal reklam çekimlerimizden seçme kareler ve müşteri referansları." />
        <meta property="og:title" content="Trabzon Fotoğraf Çekimi Portfolyosu — Blurry Ajans" />
        <meta property="og:description" content="Trabzon düğün, dış çekim, moda, ürün ve reklam çekimlerimizden seçme kareler içeren portfolyomuzu inceleyin." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://blurryajans.com/portfolyo" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://blurryajans.com/portfolyo" />
      </Helmet>

      <div className="relative z-10 bg-[#D6D6D6] overflow-hidden">
        {/* Lüks Arka Plan Tasarımı */}
        <LightCameraBackground />

        {/* Page Header */}
        <section className="relative pt-[calc(var(--nav-h)+3rem)] pb-4">
          <div className="max-w-4xl 2xl:max-w-5xl mx-auto px-6 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
              <DecoratedHeading as="h1" text="Portfolyo" />
            </motion.div>
            <motion.p 
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-black text-fluid-body font-semibold max-w-2xl mx-auto">
              Her kategoride özenle çekilmiş, profesyonel işlerimizi keşfedin.
            </motion.p>
          </div>
        </section>

        <Portfolio />
        <Testimonials />

      </div>
    </PageTransition>
  );
};

export default Portfolyo;
