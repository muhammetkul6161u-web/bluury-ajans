import { readConsent } from "@/lib/consent";

/**
 * Google Analytics 4 olayı gönderir — yalnızca ziyaretçi "Analitik" kategorisine onay verdiyse.
 * Onay yoksa hiçbir şey kuyruğa bile alınmaz (sonradan onay verilince geriye dönük gönderim olmaz).
 *
 * Olaylar:
 *   generate_lead   — iletişim formu başarıyla gönderildi
 *   whatsapp_click  — WhatsApp bağlantısı/butonu (params.konum: nereden tıklandığı)
 *   phone_click     — telefon bağlantısı (params.konum)
 */
export function trackEvent(name, params = {}) {
  try {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    if (!readConsent()?.choices?.analitik) return;
    window.gtag("event", name, params);
  } catch {
    /* ölçüm hiçbir zaman sitenin çalışmasını bozmamalı */
  }
}
