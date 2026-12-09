// Sayfa başına SEO verisi — TEK KAYNAK.
// Hem istemci (src/components/Seo.jsx, react-helmet-async) hem de build sonrası
// statik ön-derleme (scripts/prerender-seo.js) bu dosyayı kullanır; böylece JS çalışmadan
// dönen HTML ile tarayıcıdaki başlıklar her zaman aynıdır.
// Sınırlar: title ≤ 60, description ≤ 155 karakter (prerender build sırasında doğrular).

export const SITE_URL = "https://blurryajans.com";
export const SITE_NAME = "Blurry Ajans";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/og-ana-sayfa.jpg`;

export const SERVICES_FAQ = [
  { q: "Trabzon'da fotoğraf çekimi için nasıl randevu alabilirim?", a: "WhatsApp hattımız (+90 536 496 56 98) üzerinden bize yazarak, iletişim formunu doldurarak veya Ortahisar Gazipaşa'daki ofisimizi ziyaret ederek hemen çekim randevusu oluşturabilirsiniz." },
  { q: "Trabzon düğün ve dış çekim lokasyonları nerelerdir?", a: "Çekim konseptinize göre Boztepe, Uzungöl, Sümela Manastırı, Akçaabat Orta Mahalle, Ganita, KTÜ Kampüsü, Hıdırnebi ve Kayabaşı yaylaları başta olmak üzere tüm Trabzon ve Karadeniz genelinde çekim yapıyoruz." },
  { q: "Düğün, dış çekim veya kurumsal çekim süreleri ne kadar?", a: "Dış mekan fotoğraf çekimleri ortalama 2-4 saat, düğün hikayesi ve klip çekimleri tam gün, kurumsal ürün ve reklam çekimleri ise projenizin kapsamına göre özel olarak planlanmaktadır." },
  { q: "Fotoğraflar ve videolar ne zaman teslim edilir?", a: "Profesyonel renk düzenlemesi (color grading) ve retouch süreci dahil genellikle 7-14 iş günü içinde tüm fotoğraflarınız ve videolarınız yüksek çözünürlüklü dijital olarak teslim edilir." },
  { q: "Trabzon'da işletmeler için ürün, menü ve sosyal medya çekimi yapıyor musunuz?", a: "Evet! E-ticaret markaları, restoranlar, kafeler, oteller ve kurumsal firmalar için yüksek çözünürlüklü ürün fotoğrafçılığı, katalog çekimi ve Instagram Reels / tanıtım filmi prodüksiyonu sunuyoruz." },
];

export const faqSchema = (faqs) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

/** Sitemap'e girer (404, admin ve sitemap: false olanlar hariç). */
export const PAGES = {
  "/": {
    title: "Blurry Ajans | Trabzon Düğün, Dış Çekim, Reklam Fotoğrafçısı",
    description: "Trabzon'da düğün, nişan, dış çekim, ürün ve reklam fotoğrafçılığı ile sinematik video prodüksiyonu. Blurry Ajans ile çekiminizi hemen planlayın.",
    breadcrumb: null,
    ogImage: `${SITE_URL}/og/og-ana-sayfa.jpg`,
    changefreq: "weekly",
    priority: "1.0",
    images: [
      ["/ana-sayfa/dugun-resim.webp", "Trabzon düğün ve nişan fotoğraf çekimi - Blurry Ajans"],
      ["/ana-sayfa/dis-resim.webp", "Trabzon dış mekan fotoğraf çekimi - Blurry Ajans"],
      ["/ana-sayfa/reklam-resim.webp", "Trabzon ürün ve reklam fotoğraf çekimi - Blurry Ajans"],
    ],
  },
  "/hizmetler": {
    title: "Trabzon Fotoğraf ve Video Çekim Hizmetleri | Blurry Ajans",
    description: "Trabzon düğün fotoğrafçılığı, dış çekim, nişan, ürün, katalog, kurumsal reklam ve after party çekimi. Hizmetlerimizi ve sık sorulan soruları inceleyin.",
    breadcrumb: "Hizmetler",
    ogImage: `${SITE_URL}/og/og-hizmetler.jpg`,
    changefreq: "monthly",
    priority: "0.9",
    faq: SERVICES_FAQ,
    images: [
      ["/hizmet-gorselleri/dugun-hz.webp", "Trabzon düğün fotoğrafçısı hizmeti - Blurry Ajans"],
      ["/hizmet-gorselleri/dis-hz.webp", "Trabzon dış çekim fotoğrafçılığı - Blurry Ajans"],
      ["/hizmet-gorselleri/urun-hz.webp", "Trabzon ürün ve katalog çekimi - Blurry Ajans"],
      ["/hizmet-gorselleri/reklamhz.webp", "Trabzon kurumsal reklam çekimi - Blurry Ajans"],
    ],
  },
  "/portfolyo": {
    title: "Portfolyo: Trabzon Düğün ve Dış Çekim | Blurry Ajans",
    description: "Trabzon düğün hikayesi, Boztepe ve Uzungöl dış çekim, ürün ve reklam çekimlerimizden seçme kareler ile müşteri referans videoları.",
    breadcrumb: "Portfolyo",
    ogImage: `${SITE_URL}/og/og-portfolyo.jpg`,
    changefreq: "weekly",
    priority: "0.9",
    images: [
      ["/Portfoy/Dugun/dugun1.webp", "Trabzon düğün hikayesi fotoğrafı - Blurry Ajans"],
      ["/Portfoy/Dis/dis1.webp", "Trabzon dış çekim fotoğrafı - Blurry Ajans"],
      ["/katolog/katolog1.webp", "Trabzon moda ve katalog çekimi - Blurry Ajans"],
    ],
  },
  "/hakkimizda": {
    title: "Hakkımızda — Trabzon Fotoğraf ve Video Ajansı | Blurry Ajans",
    description: "Blurry Ajans, Trabzon Ortahisar merkezli fotoğraf ve video prodüksiyon ajansı. Düğün, dış çekim, ürün ve reklam çekimlerindeki hikâyemizi keşfedin.",
    breadcrumb: "Hakkımızda",
    ogImage: DEFAULT_OG_IMAGE,
    changefreq: "monthly",
    priority: "0.8",
  },
  "/iletisim": {
    title: "İletişim ve Randevu — Trabzon Fotoğrafçı | Blurry Ajans",
    description: "Trabzon Ortahisar Gazipaşa'daki stüdyomuzla iletişime geçin; düğün, dış çekim, ürün ve reklam çekimi için randevu ve fiyat teklifi alın.",
    breadcrumb: "İletişim",
    ogImage: DEFAULT_OG_IMAGE,
    changefreq: "monthly",
    priority: "0.8",
  },
  "/kvkk-aydinlatma-metni": {
    title: "KVKK Aydınlatma Metni | Blurry Ajans",
    description: "Blurry Ajans web sitesi üzerinden işlenen kişisel veriler hakkında 6698 sayılı KVKK m.10 kapsamında aydınlatma metni.",
    breadcrumb: "KVKK Aydınlatma Metni",
    ogType: "article",
    changefreq: "yearly",
    priority: "0.3",
  },
  "/acik-riza-metni": {
    title: "Açık Rıza Metni | Blurry Ajans",
    description: "Blurry Ajans web sitesinde yalnızca açık rızanıza dayanan veri işleme faaliyetleri ve rızanızı nasıl verip geri alabileceğiniz.",
    breadcrumb: "Açık Rıza Metni",
    ogType: "article",
    changefreq: "yearly",
    priority: "0.3",
  },
  "/cerez-politikasi": {
    title: "Çerez Politikası | Blurry Ajans",
    description: "Blurry Ajans web sitesinde kullanılan çerezler, türleri, sağlayıcıları, süreleri ve çerez tercihlerinizi nasıl yönetebileceğiniz.",
    breadcrumb: "Çerez Politikası",
    ogType: "article",
    changefreq: "yearly",
    priority: "0.3",
  },
  "/gizlilik-politikasi": {
    title: "Gizlilik Politikası | Blurry Ajans",
    description: "Blurry Ajans web sitesinin kişisel verilerin gizliliği ve güvenliğine ilişkin genel yaklaşımı ve güvenlik önlemleri.",
    breadcrumb: "Gizlilik Politikası",
    ogType: "article",
    changefreq: "yearly",
    priority: "0.3",
  },
  "/kullanim-kosullari": {
    title: "Kullanım Koşulları | Blurry Ajans",
    description: "blurryajans.com web sitesinin kullanım koşulları: içeriklerin ve görsellerin kullanımı, sorumluluk ve uygulanacak hukuk.",
    breadcrumb: "Kullanım Koşulları",
    ogType: "article",
    changefreq: "yearly",
    priority: "0.3",
  },
  "/tesekkurler": {
    title: "Teşekkürler — Mesajınız Alındı | Blurry Ajans",
    description: "Mesajınız Blurry Ajans'a ulaştı. Ekibimiz en geç 24 saat içinde sizinle iletişime geçecek.",
    breadcrumb: "Teşekkürler",
    noindex: true, // form sonrası sayfa: arama sonuçlarında görünmez
    sitemap: false,
  },
  "/kunye": {
    title: "Künye — Hizmet Sağlayıcı Bilgileri | Blurry Ajans",
    description: "6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun kapsamında Blurry Ajans hizmet sağlayıcı ve iletişim bilgileri.",
    breadcrumb: "Künye",
    ogType: "article",
    changefreq: "yearly",
    priority: "0.3",
  },
};

export const NOT_FOUND_PAGE = {
  title: "Sayfa Bulunamadı — Blurry Ajans",
  description: "Aradığınız sayfa bulunamadı. Blurry Ajans ana sayfasına veya iletişim sayfasına dönebilirsiniz.",
  noindex: true,
};

export const canonicalFor = (path) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);
