/**
 * Build sonrası statik SEO ön-derlemesi (JS çalışmadan dönen HTML için)
 * ---------------------------------------------------------------------
 * - Her rota için dist/<rota>/index.html: kendi title, description, canonical, og:*, twitter:*,
 *   BreadcrumbList ve (varsa) FAQPage JSON-LD'si ve noscript içeriği.
 * - dist/404.html: nginx'in gerçek 404 durum koduyla döndürdüğü sayfa (noindex, canonical yok).
 * - dist/sitemap.xml: lastmod = build tarihi; 404 ve admin rotaları hariç.
 * - Ana sayfada hero posteri için preload (video manifestinden).
 * Meta verisinin tek kaynağı: src/seo/pages.js (istemci tarafı <Seo> bileşeni de aynısını kullanır).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const distDir = path.join(ROOT, "dist");
const { PAGES, NOT_FOUND_PAGE, SITE_URL, DEFAULT_OG_IMAGE, canonicalFor, faqSchema } = await import(
  pathToFileURL(path.join(ROOT, "src/seo/pages.js")).href
);
const BASE_URL = SITE_URL;

const NAV_NOSCRIPT = `
        <nav aria-label="Ana Menü">
          <ul>
            <li><a href="/">Trabzon Fotoğrafçı — Ana Sayfa</a></li>
            <li><a href="/hizmetler">Trabzon Fotoğraf ve Video Çekimi Hizmetlerimiz</a></li>
            <li><a href="/portfolyo">Trabzon Düğün, Dış Çekim ve Reklam Portfolyosu</a></li>
            <li><a href="/hakkimizda">Hakkımızda — Blurry Ajans Trabzon</a></li>
            <li><a href="/iletisim">İletişim &amp; Çekim Randevusu (Ortahisar / Trabzon)</a></li>
          </ul>
        </nav>
        <nav aria-label="Yasal metinler">
          <ul>
            <li><a href="/kvkk-aydinlatma-metni">KVKK Aydınlatma Metni</a></li>
            <li><a href="/acik-riza-metni">Açık Rıza Metni</a></li>
            <li><a href="/cerez-politikasi">Çerez Politikası</a></li>
            <li><a href="/gizlilik-politikasi">Gizlilik Politikası</a></li>
            <li><a href="/kunye">Künye</a></li>
          </ul>
        </nav>`;

const NOSCRIPT = {
  "/": `
      <main>
        <h1>Blurry Ajans — Trabzon Profesyonel Fotoğrafçı ve Fotoğraf &amp; Video Çekim Ajansı</h1>
        <p>Trabzon Ortahisar Gazipaşa merkezli Blurry Ajans; düğün fotoğrafçılığı, gelin-damat dış çekim, nişan, söz, mezuniyet, moda, e-ticaret ürün fotoğrafçılığı, katalog ve kurumsal reklam prodüksiyonu alanlarında sinematik ve lüks çekim hizmetleri sunar.</p>
        <h2>Trabzon Fotoğraf ve Video Çekimi Hizmetlerimiz</h2>
        <ul>
          <li><strong>Trabzon Düğün &amp; Nişan Fotoğrafçısı:</strong> Tam gün düğün hikayesi, save the date, nişan, kına ve sinematik düğün klibi çekimleri.</li>
          <li><strong>Trabzon Dış Mekan &amp; Doğa Çekimi:</strong> Boztepe, Uzungöl, Sümela Manastırı, Akçaabat Orta Mahalle, Ganita, KTÜ Kampüsü, Hıdırnebi ve Kayabaşı yaylalarında altın saat dış çekimleri.</li>
          <li><strong>Trabzon Ürün, Katalog &amp; Reklam Çekimi:</strong> Markalar, restoranlar, oteller ve e-ticaret firmaları için satış odaklı ürün fotoğrafçılığı ve sosyal medya Reels prodüksiyonu.</li>
          <li><strong>After Party &amp; Etkinlik Çekimi:</strong> Düğün sonrası eğlence, konser ve kurumsal davet çekimleri.</li>
        </ul>
        <h2>İletişim ve Randevu</h2>
        <p>Adres: Gazipaşa, Yavuz Selim Blv. No:50 Kat:3 No:16, 61030 Ortahisar / Trabzon | Telefon &amp; WhatsApp: +90 536 496 56 98 | E-posta: info@blurryajans.com</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/hizmetler": `
      <main>
        <h1>Trabzon Fotoğraf Çekimi ve Video Prodüksiyon Hizmetlerimiz — Blurry Ajans</h1>
        <p>Trabzon'da bireysel ve kurumsal tüm fotoğrafçılık ihtiyaçlarınız için en güncel Sony Alpha ekipmanlar, profesyonel ışık sistemleri ve yaratıcı post-prodüksiyon ekibimizle hizmet veriyoruz.</p>
        <h2>1. Trabzon Düğün ve Nişan Çekimi</h2>
        <p>En özel gününüzün heyecanını, zarafetini ve tüm duygusal anlarını lüks ve sinematik karelerle ölümsüzleştiriyoruz. Düğün hikayesi, gelin alma, kuaför hazırlık, save the date ve panoramik albüm çekimleri.</p>
        <h2>2. Trabzon Dış Mekan ve Konsept Çekim</h2>
        <p>Doğal ışık altında, büyüleyici Trabzon doğasında (Boztepe, Uzungöl, Akçaabat, Maçka, yaylalar) sanatsal dış çekim, mezuniyet ve portre fotoğrafçılığı.</p>
        <h2>3. Trabzon Ürün ve Katalog Çekimi</h2>
        <p>E-ticaret siteleri, pazaryerleri, restoran menüleri ve kataloglar için yüksek çözünürlüklü, renk doğruluğu yüksek, satış odaklı ürün fotoğrafçılığı.</p>
        <h2>4. Trabzon Kurumsal Reklam ve Sosyal Medya Çekimi</h2>
        <p>Markanızın vizyonunu ve kimliğini öne çıkaran kurumsal tanıtım filmleri, Instagram Reels videoları, mekan ve mimari fotoğraf çekimleri.</p>
        <h2>5. After Party ve Etkinlik Çekimi</h2>
        <p>Düğün ve organizasyonlarınızın ardından devam eden eğlenceyi en enerjik ve doğal anlarıyla yakalayan fotoğraf ve video klip çekimi.</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/portfolyo": `
      <main>
        <h1>Blurry Ajans Portfolyo — Trabzon Düğün, Dış Çekim ve Reklam Fotoğraf Galerisi</h1>
        <p>Trabzon ve Karadeniz genelinde gerçekleştirdiğimiz düğün fotoğrafçılığı, doğa ve dış mekan çekimleri, moda, ürün ve kurumsal reklam projelerimizden seçme eserlerimizi inceleyin.</p>
        <h2>Portfolyo Kategorilerimiz</h2>
        <ul>
          <li><strong>Düğün Çekimi Galerisi:</strong> Trabzon'da gerçekleştirdiğimiz sinematik gelin-damat ve düğün hikayesi fotoğrafları.</li>
          <li><strong>Dış Çekim Galerisi:</strong> Boztepe, Uzungöl, yaylalar ve sahil lokasyonlarında altın saat dış mekan portre ve çift çekimleri.</li>
          <li><strong>Reklam &amp; Katalog Galerisi:</strong> Markalar için ürettiğimiz moda, katalog ve kurumsal ürün fotoğrafları.</li>
        </ul>
        <h2>Müşteri Referanslarımız</h2>
        <p>Bizimle çalışan çiftlerimizin ve markalarımızın gerçek çekim deneyimleri ve memnuniyet yorumları.</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/hakkimizda": `
      <main>
        <h1>Hakkımızda — Blurry Ajans Trabzon Fotoğrafçılık Stüdyosu</h1>
        <p>Blurry Ajans, Trabzon'un kalbinde (Ortahisar / Gazipaşa) doğan bir fotoğrafçılık ve görsel sanat tutkusunun hikâyesidir. Profesyonel ekibimiz ve modern stüdyomuzla Trabzon başta olmak üzere tüm Karadeniz bölgesinde hizmet veriyoruz.</p>
        <h2>Vizyonumuz ve Değerlerimiz</h2>
        <ul>
          <li><strong>Yaratıcı Vizyon:</strong> Her projede benzersiz bir bakış açısı sunarak hikâyenizi en etkileyici görsel dille anlatıyoruz.</li>
          <li><strong>Tutku &amp; Özen:</strong> Işık, kompozisyon ve renk düzenlemesinde (color grading) en ince detaylara özen gösteriyoruz.</li>
          <li><strong>Güvenilirlik:</strong> Zamanında teslimat, şeffaf iletişim ve koşulsuz müşteri memnuniyeti önceliğimizdir.</li>
          <li><strong>Modern Teknoloji:</strong> En güncel tam kare (full-frame) sinema kameraları, prime lensler ve ışık ekipmanlarıyla endüstri standardının ötesinde sonuçlar üretiyoruz.</li>
        </ul>
        ${NAV_NOSCRIPT}
      </main>`,
  "/iletisim": `
      <main>
        <h1>İletişim ve Çekim Randevusu — Blurry Ajans Trabzon</h1>
        <p>Trabzon'da düğün, nişan, dış çekim, mezuniyet, ürün, katalog ve reklam çekimi randevusu veya fiyat teklifi almak için bizimle hemen iletişime geçin.</p>
        <h2>İletişim Bilgilerimiz</h2>
        <ul>
          <li><strong>Adres:</strong> Gazipaşa, Yavuz Selim Blv. No:50 Kat:3 No:16, 61030 Ortahisar / Trabzon</li>
          <li><strong>Telefon &amp; WhatsApp:</strong> <a href="tel:+905364965698">0536 496 56 98</a></li>
          <li><strong>E-Posta:</strong> <a href="mailto:info@blurryajans.com">info@blurryajans.com</a></li>
          <li><strong>Çalışma Saatleri:</strong> Pazartesi - Cumartesi: 10:00 - 19:00</li>
          <li><strong>Instagram:</strong> <a href="https://www.instagram.com/blurry_ajans">@blurry_ajans</a></li>
        </ul>
        ${NAV_NOSCRIPT}
      </main>`,
  "/kvkk-aydinlatma-metni": `
      <main>
        <h1>KVKK Aydınlatma Metni — Blurry Ajans</h1>
        <p>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) m.10 kapsamında veri sorumlusu Blurry Ajans (Gazipaşa, Yavuz Selim Blv. No:50 Kat:3 No:16, 61030 Ortahisar / Trabzon) tarafından web sitesi ziyaretçileri ve iletişim formu kullanıcıları için hazırlanan aydınlatma metnidir.</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/acik-riza-metni": `
      <main>
        <h1>Açık Rıza Metni — Blurry Ajans</h1>
        <p>Blurry Ajans web sitesinde açık rızanıza dayanan 3. taraf işlevsel içerikler (Google Haritalar ve gömülü videolar) ile rıza yönetimi ve geri alma haklarınız hakkında bilgilendirme metnidir.</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/cerez-politikasi": `
      <main>
        <h1>Çerez Politikası — Blurry Ajans</h1>
        <p>blurryajans.com web sitesinde kullanılan zorunlu ve isteğe bağlı işlevsel çerezlerin envanteri, kullanım amaçları, saklama süreleri ve çerez tercihlerinizi yönetme yöntemleri.</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/gizlilik-politikasi": `
      <main>
        <h1>Gizlilik Politikası — Blurry Ajans</h1>
        <p>Blurry Ajans olarak ziyaretçilerimizin kişisel verilerinin gizliliğini ve güvenliğini korumak amacıyla uyguladığımız temel ilkeler, HTTPS şifreleme, veri minimizasyonu ve güvenlik tedbirleri.</p>
        ${NAV_NOSCRIPT}
      </main>`,
  "/kunye": `
      <main>
        <h1>Künye — Blurry Ajans Hizmet Sağlayıcı Bilgileri</h1>
        <p>Hizmet Sağlayıcı: Blurry Ajans | Adres: Gazipaşa, Yavuz Selim Blv. No:50 Kat:3 No:16, 61030 Ortahisar / Trabzon | Telefon: 0536 496 56 98 | E-posta: info@blurryajans.com | Yer Sağlayıcı: Hostinger.</p>
        ${NAV_NOSCRIPT}
      </main>`,
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// --- Doğrulama: başlık ≤ 60, açıklama ≤ 155 karakter ---
const problems = [];
for (const [route, p] of Object.entries({ ...PAGES, "404": NOT_FOUND_PAGE })) {
  if (p.title.length > 60) problems.push(`${route}: title ${p.title.length} karakter (> 60)`);
  if (p.description.length > 155) problems.push(`${route}: description ${p.description.length} karakter (> 155)`);
}
if (problems.length) {
  console.error("SEO doğrulama hatası:\n  " + problems.join("\n  "));
  process.exit(1);
}

function buildBreadcrumbSchema(route, page) {
  const items = [{ "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${BASE_URL}/` }];
  if (route !== "/") items.push({ "@type": "ListItem", position: 2, name: page.breadcrumb || page.title, item: canonicalFor(route) });
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items };
}

function heroPosterPreload() {
  const file = path.join(ROOT, "src/generated/video-manifest.json");
  if (!fs.existsSync(file)) return "";
  const hero = JSON.parse(fs.readFileSync(file, "utf8")).hero;
  const withAvif = (hero?.landscape || []).filter((e) => e.poster?.avif);
  if (!withAvif.length) return "";
  const srcset = withAvif.map((e) => `${e.poster.avif} ${Math.round((e.tier * 16) / 9)}w`).join(", ");
  // ResponsiveVideo içindeki <picture> AVIF kaynağıyla aynı srcset: tarayıcı aynı dosyayı seçer
  return `\n    <link rel="preload" as="image" type="image/avif" imagesrcset="${srcset}" imagesizes="100vw" fetchpriority="high" />`;
}

// Sayfa bileşeni React.lazy ile ayrı chunk'ta: HTML'de modulepreload ile erken indirilir
// (ana JS'in yüklenmesini beklemeden) → ilk boyama ve LCP hızlanır.
const ROUTE_CHUNKS = {
  "/hizmetler": "Hizmetler", "/portfolyo": "Portfolyo", "/hakkimizda": "Hakkimizda", "/iletisim": "Iletisim",
  "/kvkk-aydinlatma-metni": "KvkkAydinlatma", "/acik-riza-metni": "AcikRiza", "/cerez-politikasi": "CerezPolitikasi",
  "/gizlilik-politikasi": "GizlilikPolitikasi", "/kunye": "Kunye", "/404": "NotFound",
  "/kullanim-kosullari": "KullanimKosullari", "/tesekkurler": "Tesekkurler",
};
const assetFiles = fs.existsSync(path.join(distDir, "assets")) ? fs.readdirSync(path.join(distDir, "assets")) : [];
// Hero başlığının yazı tipi erken yüklenir: statik kabuk ile React hero aynı fontla boyanır (LCP sıçramaz)
function fontPreloads() {
  const fonts = assetFiles.filter((f) => /^cinzel-decorative-latin-400-normal-[0-9a-f]+.woff2$/.test(f));
  return fonts.map((f) => `
    <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`).join("");
}

function chunkPreload(route) {
  const name = ROUTE_CHUNKS[route];
  const file = name && assetFiles.find((f) => f.startsWith(name + "-") && /^[A-Za-z]+-[0-9a-f]+.js$/.test(f));
  return file ? `
    <link rel="modulepreload" crossorigin href="/assets/${file}" />` : "";
}

// Ana sayfa için statik hero kabuğu: JS yüklenmeden poster + başlık + butonlar boyanır (FCP/LCP).
// React (createRoot) #root içeriğini kendi hero'suyla değiştirir; sınıflar src/components/Hero.jsx ile
// aynı tutulmalıdır (görsel sıçrama olmaması için). Ekran okuyuculardan gizlidir, H1 içermez.
function heroShell() {
  const file = path.join(ROOT, "src/generated/video-manifest.json");
  const hero = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).hero : null;
  const land = (hero?.landscape || []).filter((e) => e.poster?.webp);
  if (!land.length) return "";
  const w = (e) => Math.round((e.tier * 16) / 9);
  const avif = land.filter((e) => e.poster.avif).map((e) => `${e.poster.avif} ${w(e)}w`).join(", ");
  const webp = land.map((e) => `${e.poster.webp} ${w(e)}w`).join(", ");
  return `
      <div aria-hidden="true" class="bg-black">
        <section class="hero-h relative flex items-center justify-center bg-black z-0 overflow-hidden">
          <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <picture>${avif ? `<source type="image/avif" srcset="${avif}" sizes="100vw" />` : ""}<img src="${land[0].poster.webp}" srcset="${webp}" sizes="100vw" alt="" fetchpriority="high" width="${land[0].w}" height="${land[0].h}" class="absolute inset-0 w-full h-full object-cover" /></picture>
            <div class="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/20 to-black/60"></div>
          </div>
          <div class="relative z-20 w-full text-center site-container max-w-5xl 2xl:max-w-6xl pt-[calc(var(--nav-h)+1.5rem)] pb-28 sm:pb-36 md:pb-44 lg:pb-52 short:pt-[calc(var(--nav-h)+0.75rem)] short:pb-6">
            <div class="font-heading text-fluid-h1 short:text-[clamp(1.75rem,4.5vw,2.75rem)] mb-3 md:mb-5 short:mb-2 bg-gradient-to-r from-white via-white to-[#E2C27F] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)] pb-2 break-words">Blurry Ajans</div>
            <p class="text-fluid-body short:text-sm text-white mb-7 md:mb-10 short:mb-4 font-light max-w-2xl mx-auto tracking-wide leading-relaxed [text-shadow:0_1px_10px_rgba(0,0,0,0.6)]">Anılarınızı Sanata Dönüştürüyoruz</p>
          </div>
        </section>
      </div>`;
}

function setMeta(html, attr, key, value) {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*\\/?>`, "i");
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace("</head>", `    ${tag}\n  </head>`);
}

function generateRouteHtml(templateHtml, route, page, { notFound = false } = {}) {
  let html = templateHtml;
  const canonicalUrl = notFound ? null : canonicalFor(route);
  const image = page.ogImage || DEFAULT_OG_IMAGE;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(page.title)}</title>`);
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "name", "robots", page.noindex ? "noindex" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
  html = canonicalUrl
    ? html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${canonicalUrl}" />`)
    : html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, "");
  html = canonicalUrl
    ? setMeta(html, "property", "og:url", canonicalUrl)
    : html.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, "");
  html = setMeta(html, "property", "og:type", page.ogType || "website");
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "name", "twitter:title", page.title);
  html = setMeta(html, "name", "twitter:description", page.description);
  html = setMeta(html, "name", "twitter:image", image);

  let extra = "";
  if (!notFound) {
    extra += `\n    <script type="application/ld+json">\n${JSON.stringify(buildBreadcrumbSchema(route, page), null, 2)}\n    </script>`;
    if (page.faq) extra += `\n    <script type="application/ld+json">\n${JSON.stringify(faqSchema(page.faq), null, 2)}\n    </script>`;
  }
  if (route === "/") extra += heroPosterPreload() + fontPreloads();
  extra += chunkPreload(route);
  html = html.replace("</head>", `${extra}\n  </head>`);

  const noscript = notFound
    ? `\n      <main>\n        <h1>Sayfa bulunamadı (404)</h1>\n        <p>Aradığınız sayfa bulunamadı. <a href="/">Ana sayfaya</a> dönebilir veya <a href="/iletisim">bizimle iletişime</a> geçebilirsiniz.</p>\n        ${NAV_NOSCRIPT}\n      </main>`
    : NOSCRIPT[route];
  if (noscript) html = html.replace(/<noscript>[\s\S]*?<\/noscript>/i, `<noscript>${noscript}\n    </noscript>`);
  if (route === "/") html = html.replace('<div id="root"></div>', `<div id="root">${heroShell()}
    </div>`);
  return html;
}

function buildSitemap(today) {
  const urls = Object.entries(PAGES).filter(([, p]) => p.sitemap !== false).map(([route, p]) => {
    const images = (p.images || [])
      .map(([src, title]) => `\n    <image:image>\n      <image:loc>${BASE_URL}${encodeURI(src)}</image:loc>\n      <image:title>${esc(title)}</image:title>\n    </image:image>`)
      .join("");
    return `  <url>\n    <loc>${canonicalFor(route)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq || "monthly"}</changefreq>\n    <priority>${p.priority || "0.5"}</priority>${images}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`;
}

function run() {
  const indexHtmlPath = path.join(distDir, "index.html");
  if (!fs.existsSync(indexHtmlPath)) {
    console.error("Hata: dist/index.html bulunamadı. Önce 'vite build' çalıştırılmalıdır.");
    process.exit(1);
  }
  const templateHtml = fs.readFileSync(indexHtmlPath, "utf-8");

  for (const [route, page] of Object.entries(PAGES)) {
    const target = route === "/" ? indexHtmlPath : path.join(distDir, route.slice(1), "index.html");
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, generateRouteHtml(templateHtml, route, page), "utf-8");
    console.log(`✓ ${route.padEnd(24)} ${page.title}`);
  }

  fs.writeFileSync(path.join(distDir, "404.html"), generateRouteHtml(templateHtml, "/404", NOT_FOUND_PAGE, { notFound: true }), "utf-8");
  console.log("✓ /404.html                (noindex; nginx error_page ile gerçek 404 durum koduyla sunulur)");

  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), buildSitemap(today), "utf-8");
  console.log(`✓ sitemap.xml (${Object.values(PAGES).filter((p) => p.sitemap !== false).length} URL, lastmod ${today})`);
}

run();
