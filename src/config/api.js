// API ve Medya Base URL Yapılandırması
// Local geliştirme ortamında http://localhost:5000,
// VPS / Canlı sunucuda ise Nginx reverse-proxy üzerinden boş string ('') veya ilgili domain kullanılır.
import { resolveLegacyMedia } from "@/lib/legacyMedia";

export const API_BASE_URL = import.meta.env.VITE_API_URL !== undefined
  ? import.meta.env.VITE_API_URL
  : (import.meta.env.PROD ? '' : 'http://localhost:5000');

export const getMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;

  // Veritabanında kalmış eski (Türkçe karakterli) yollar yeni ASCII yollara çevrilir
  const cleanUrl = resolveLegacyMedia(url.startsWith('/') ? url : `/${url}`);

  if (import.meta.env.PROD) {
    return cleanUrl; // Nginx /uploads ve statik dosyaları doğrudan karşılar
  }

  // Geliştirmede yalnızca yüklenen medya (/uploads) backend'den gelir;
  // public/ klasöründeki dosyaları (ör. /video/hero/hero-720.v1.h264.mp4) Vite sunar.
  return cleanUrl.startsWith('/uploads/') ? `http://localhost:5000${cleanUrl}` : cleanUrl;
};
