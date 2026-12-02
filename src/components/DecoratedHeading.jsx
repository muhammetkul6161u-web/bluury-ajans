import React from 'react';
import { motion } from 'framer-motion';

/**
 * Altın gradyanlı bölüm başlığı.
 * `as` ile anlamsal seviye seçilir: sayfanın ana başlığı için "h1", bölümler için "h2" (varsayılan).
 */
const DecoratedHeading = ({ text, as: Tag = "h2", className = "", id }) => (
  <Tag id={id} className={`relative inline-block text-center px-4 mb-2 font-normal ${className}`}>
    <motion.span
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center"
    >
      <span className="relative z-10 font-heading text-fluid-h2 bg-gradient-to-r from-[#1A1A1A] via-[#6E7072] to-[#A8843A] bg-clip-text text-transparent tracking-wide py-2 block">
        {text}
      </span>
    </motion.span>
  </Tag>
);

export default DecoratedHeading;
