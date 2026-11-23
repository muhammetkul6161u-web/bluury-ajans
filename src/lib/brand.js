// Marka adının doğru yazımı "Blurry Ajans"tır.
// Veritabanında (yönetim panelinden girilmiş eski içerik) hatalı "Bluury" yazımı kalmış olabilir;
// API'den gelen metinler ekrana basılmadan önce bu fonksiyondan geçirilir.
// Kalıcı düzeltme için: deploy/sql/001-marka-adi.sql
export const fixBrand = (value) =>
  typeof value === "string"
    ? value.replace(/bluury/gi, (m) => (m === m.toUpperCase() ? "BLURRY" : "Blurry"))
    : value;
