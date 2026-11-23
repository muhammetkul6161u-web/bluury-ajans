# Blurry Ajans — blurryajans.com

Trabzon'daki fotoğraf/video çekim ajansı **Blurry Ajans**'ın sitesi. React + Vite + Tailwind SPA,
statik SEO ön-derlemesi (prerender) ve Express/Prisma backend. Hostinger VPS'te Ubuntu + Nginx üzerinde yayında.
Kurulum ve canlıya alma için: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

> Marka adının doğru yazımı **Blurry Ajans**'tır. Kodda kalan `bluury` geçen yerler yalnızca altyapı
> tanımlayıcılarıdır (sunucu klasörü `/var/www/bluuryajans.com`, pm2 adı `bluury-backend`, veritabanı
> `bluury_db`, çerez anahtarı `bluury_cerez_tercihi`, eski `bluuryajans.com` yönlendirme domaini);
> bunları değiştirmek deploy'u ve kullanıcıların çerez tercihlerini bozar.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | `vite build` + `scripts/prerender-seo.js` (sayfa başı HTML, 404.html, sitemap.xml) |
| `npm run check:responsive` | 11 sayfa × 12 ekran boyutu: yatay taşma, çakışma, küçük yazı, dokunma alanı + ekran görüntüleri (`responsive-report/`) |
| `node scripts/video-selection-check.mjs` | Hangi ekranda hangi hero video dosyasının seçildiğini tablo olarak yazar |
| `node scripts/optimize-images.mjs` | Görsel varyantları (`-w480/-w800/-w1200/-w1600.webp`), logo/splash küçük sürümleri, OG görselleri ve `src/generated/image-variants.json` |
| `node scripts/gen-legacy-media.mjs` | `src/lib/legacyMedia.js` tablosundan nginx 301 map'i ve DB güncelleme SQL'i |
| `bash scripts/encode-videos.sh` | Video basamakları + poster + `src/generated/video-manifest.json` + `public/video/encode-report.md` |

Playwright gerektiren scriptler için bir kez: `npx playwright install chromium`.

## SEO

- Sayfa başı title/description/canonical/og verisinin **tek kaynağı** `src/seo/pages.js`.
  İstemci tarafında `<Seo path="…" />` (react-helmet-async), build'de `scripts/prerender-seo.js` aynı veriyi kullanır.
  Build, title > 60 veya description > 155 karakterse hata verir.
- Yeni sayfa eklerken: `src/seo/pages.js` + `src/App.jsx` rotası + `deploy/nginx/blurryajans.com.conf` içindeki bilinen rotalar regex'i.
- Bilinmeyen URL'ler nginx'te gerçek **404** döner (`dist/404.html`, noindex).
- `sitemap.xml` build sırasında üretilir (`lastmod` = build tarihi).

## Videolar

Videolar ekrana göre seçilen basamaklarla sunulur (`src/components/ResponsiveVideo.jsx`):

| Ekran | Seçilen basamak |
|---|---|
| Dikey telefon | 9:16 sürüm (genişlik×DPR ≤ 720 → 720, aksi 1080); yoksa 720p yatay |
| genişlik×DPR ≤ 1280 | 720p |
| ≤ 1920 | 1080p |
| > 1920 | 1440p (≥ 2560 ve 4K varsa 2160p); telefonda (yatay dahil) en fazla 1080p |
| Data Saver / 2g / 3g | bir basamak düşük |
| prefers-reduced-motion | yalnızca poster |

İstenen basamak yoksa en yakın mevcut sürüme düşülür. Format sırası AV1 → H.264 (`canPlayType`).
Dosya adları sürüm içerir (`hero-1080.v2.av1.mp4`), nginx `/video/` altını 1 yıl `immutable` önbellekler —
**yeniden encode ederken `VERSION`'ı mutlaka artırın.**

### Aşama A (şu anki durum)

Orijinal kaynaklar olmadığı için sitedeki mevcut 720p dosyalar yüksek kalite ayarıyla (H.264 CRF 17, AV1 CRF 24)
yeniden kodlandı; upscale ve dikey kırpma yapılmadı. Hero 90 sn yerine ~24 sn'lik döngü (43.73 → 67.90 sn,
sahne geçişlerinden kesildi), sessiz, 30 fps. Hero üstünde koyu gradyan + film grain sıkıştırma izlerini yumuşatır.
Ayrıntılı tablo: [`public/video/encode-report.md`](public/video/encode-report.md).

### Aşama B — orijinal videolar bulununca

1. Orijinalleri git dışında tutun. Sunucuda örneğin:
   ```bash
   sudo mkdir -p /var/www/blurry-media-source
   # hero.mp4, referans1.mp4, referans2.mp4, referans3.mp4 dosyalarını buraya kopyalayın
   ```
   (Yerelde `media-source/` klasörü de kullanılabilir; `.gitignore`'dadır.)
2. ffmpeg ve AV1 desteğini doğrulayın:
   ```bash
   sudo apt install ffmpeg
   ffmpeg -hide_banner -encoders | grep -E "svt|aom"
   df -h /var/www
   ```
3. Encode (tüm basamaklar 720/1080/1440/2160 + dikey 9:16, "master" kipi):
   ```bash
   cd /var/www/bluuryajans.com
   SRC_DIR=/var/www/blurry-media-source VERSION=v2 bash scripts/encode-videos.sh
   ```
   Kesim noktaları farklıysa `HERO_START=… HERO_END=…`, dikey kırpma konumu için `HERO_CROP_X=0.4` gibi verin.
4. `src/generated/video-manifest.json` ve `public/video/` değişikliklerini commit edip deploy edin
   (bileşen yeni basamakları kendiliğinden kullanır, kod değişikliği gerekmez).
5. Yeni sürümler canlıda doğrulandıktan sonra eski `v1` dosyalarını silin.

### İsteğe bağlı: AI upscale (orijinal hiç bulunamazsa)

`scripts/upscale-optional.sh` mevcut 720p hero'yu Real-ESRGAN **realesrgan-x4plus** (gerçek görüntü modeli;
`realesr-animevideov3` çizim içindir) ile büyütüp 1440p `media-source/hero.mp4` üretir. **Otomatik çalışmaz.**
VPS CPU'sunda saatler sürer; GPU'lu bir bilgisayarda çalıştırın:

1. [Real-ESRGAN releases](https://github.com/xinntao/Real-ESRGAN/releases) sayfasından `realesrgan-ncnn-vulkan`
   paketini indirip açın (Vulkan destekli NVIDIA/AMD/Intel GPU yeterli).
2. `REALESRGAN=/yol/realesrgan-ncnn-vulkan bash scripts/upscale-optional.sh`
3. Çıkan `media-source/hero.mp4`'ü sunucuya kopyalayıp Aşama B'nin 3. adımını çalıştırın.

Sonucu mutlaka gözle kontrol edin: upscale yeni detay "uydurur"; yüz ve yazılarda yapay görünüm olabilir.

## Görseller ve dosya adları

- Dosya/klasör adlarında Türkçe karakter ve boşluk kullanmayın (`ana-sayfa/gozde-cekim.webp`).
- Eski adlar `src/lib/legacyMedia.js` tablosunda; veritabanından gelen eski yollar `getMediaUrl()` içinde çevrilir,
  dışarıdan gelen eski URL'ler nginx'te 301 ile yönlendirilir.
- Yeni görsel ekleyince `node scripts/optimize-images.mjs` çalıştırın; `responsiveImg(src, sizes)` srcset kurar.

## Sunucu notları

- Nginx yapılandırması: `deploy/nginx/blurryajans.com.conf` (+ `security-headers.conf`, `legacy-media-redirects.conf`).
  GitHub Actions her `main` push'unda bunu `/etc/nginx/sites-available/bluuryajans.com`'a kopyalar ve `nginx -t` geçerse reload eder.
- Veritabanı tek seferlik düzeltmeleri: `deploy/sql/` (çalıştırmadan önce yedek alın).
