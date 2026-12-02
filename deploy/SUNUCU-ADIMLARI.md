# duzeltmeler branch'i — sunucuda elle yapılacaklar

Merge'den sonra GitHub Actions `git pull`, `npm run build`, nginx config kopyalama ve `nginx -t && reload` adımlarını
kendisi yapar. Aşağıdakiler otomatik değildir.

## Merge'den ÖNCE (VPS'te)

```bash
df -h /var/www                          # boş alan (repo ~40 MB video + ~10 MB görsel büyüdü)
ffmpeg -hide_banner -encoders | grep -E "svt|aom"   # Aşama B için; yoksa: sudo apt install ffmpeg
nginx -v                                # 1.25.1+ (http2 on; sözdizimi için)
```

## Merge'den SONRA

1. Deploy loguna bakın: `nginx -t` başarılı olmalı. Başarısızsa site eski config ile çalışmaya devam eder;
   hata çoğunlukla include yolundadır (`/var/www/bluuryajans.com/deploy/nginx/*.conf`).
2. Veritabanı yedeği ve düzeltmeler:
   ```bash
   cd /var/www/bluuryajans.com
   mysqldump -u <kullanici> -p bluury_db > ~/bluury_db-yedek-$(date +%F).sql
   mysql -u <kullanici> -p bluury_db < deploy/sql/001-marka-adi.sql      # BLUURY → BLURRY
   mysql -u <kullanici> -p bluury_db < deploy/sql/002-medya-yollari.sql  # eski Türkçe karakterli yollar
   ```
   (Frontend her iki durumu da zaten ekranda düzeltir; bu adım kalıcı temizlik içindir.)
3. Doğrulama:
   ```bash
   curl -sI https://blurryajans.com/olmayan-sayfa-test | head -1           # 404
   curl -sI http://www.blurryajans.com/ | grep -i -E "^HTTP|location"     # 301 → https://blurryajans.com/
   curl -sI https://www.blurryajans.com/hizmetler | grep -i -E "^HTTP|location"
   curl -sI -H "Range: bytes=0-100" https://blurryajans.com/video/hero/hero-720.v1.h264.mp4 | grep -i -E "^HTTP|content-range|cache-control|content-type"   # 206, immutable, video/mp4
   curl -sI "https://blurryajans.com/ana%20sayfa/g%C3%B6zde%C3%A7k.webp" | grep -i -E "^HTTP|location"   # 301 → /ana-sayfa/gozde-cekim.webp
   curl -s https://blurryajans.com/iletisim | grep -o "<title>[^<]*</title>\|rel=\"canonical\"[^>]*"
   curl -sI https://blurryajans.com/admin/login | grep -i x-robots-tag      # noindex
   ```
4. Google Search Console: sitemap'i yeniden gönderin (`https://blurryajans.com/sitemap.xml`).

## Eski videolar

Kod, admin paneli varsayılanları ve backend seed'i artık sürümlü dosyaları kullanır
(`/video/hero/hero-720.v1.h264.mp4`, `/video/referansN/referansN-540.v1.h264.mp4`). Veritabanında eski yol kalsa bile
frontend onu yeni dosyaya çevirir; dışarıdan gelen eski URL'ler nginx'te 301 ile yönlenir.

1. Veritabanını güncelleyin (002 daha önce çalıştıysa yalnızca 003 yeterli):
   ```bash
   cd /var/www/bluuryajans.com
   mysqldump bluury_db > ~/bluury_db-yedek-$(date +%F).sql
   mysql bluury_db < deploy/sql/003-video-yollari.sql
   ```
   Son satırdaki SELECT çıktısında yalnızca `/video/...` yolları görünmelidir.
2. Eski dosyalar repo üzerinden silindi (2026-12-02). Sunucuda elle `rm` yapmayın: deploy'daki `git stash` silinen dosyaları geri getirir.

| Dosya | Boyut | Yerine |
|---|---:|---|
| `public/ana-sayfa/gozde-video.mp4` | 15,1 MB | `public/video/hero/*` |
| `public/Referans/referans1.mp4` | 11,6 MB | `public/video/referans1/*` |
| `public/Referans/referans2.mp4` | 2,8 MB | `public/video/referans2/*` |
| `public/Referans/referans3.mp4` | 6,8 MB | `public/video/referans3/*` |

Dosyalar git geçmişinde (`c42bfe2`) kalır; `encode-videos.sh` ve `upscale-optional.sh` gerektiğinde onları oradan alır.
Elle çıkarmak için: `git show c42bfe2:public/ana-sayfa/gozde-video.mp4 > ~/gozde-video-90sn.mp4`

## Silinmiş asset'ler (önbellekteki eski HTML → beyaz sayfa)

`vite build` her deploy'da `dist/` klasörünü boşaltır. Önbellekte eski `index.html` tutan ziyaretçiler silinmiş
hash'li dosyaları (ör. `/assets/index-048464b2.js`) ister. Deploy artık `scripts/asset-arsivi.sh` ile:

- build'den önce yayındaki `dist/assets` dosyalarını `$HOME/blurry-asset-arsivi/` klasörüne alır,
- build'den sonra arşivi `dist/assets`'e **mevcut dosyaların üzerine yazmadan** (`cp -n`) geri koyar,
- 30 günden uzun süredir yayında olmayan dosyaları arşivden siler (`ASSET_SAKLAMA_GUN` ile değiştirilebilir).

48ea7cc'nin asset'leri deploy içinde tek seferlik geri eklenir (`commit-ekle 48ea7cc`, işaret dosyası
`$HOME/blurry-asset-arsivi/.eklendi-48ea7cc`). Deploy'da başarısız olursa elle:

```bash
cd /var/www/bluuryajans.com
bash scripts/asset-arsivi.sh commit-ekle 48ea7cc
curl -sI https://blurryajans.com/assets/index-048464b2.js | head -1   # 200
```

Daha eski bir sürümün asset'leri de gerekirse aynı komut o commit'in SHA'sıyla çalıştırılabilir.
