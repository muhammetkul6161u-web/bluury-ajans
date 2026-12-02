#!/usr/bin/env bash
# =============================================================================
#  Asset arşivi — eski HTML'i önbellekte tutan ziyaretçiler beyaz sayfa görmesin
# =============================================================================
#  `vite build` her seferinde dist/ klasörünü boşaltır; eski index.html'in istediği
#  hash'li dosyalar (ör. /assets/index-048464b2.js) silinir ve 404 döner.
#  Bu script, yayından kalkan asset'leri bir arşivde tutup her build'den sonra
#  dist/assets'e (mevcut dosyaların üzerine yazmadan) geri koyar.
#
#  Kullanım (deploy.yml içinden):
#    bash scripts/asset-arsivi.sh once               # build'den ÖNCE: yayındaki asset'leri arşivle
#    bash scripts/asset-arsivi.sh sonra              # build'den SONRA: süresi dolanları sil, arşivi geri koy
#    bash scripts/asset-arsivi.sh commit-ekle <sha>  # bir commit'i ayrı worktree'de derleyip asset'lerini ekle (tek seferlik, idempotent)
#
#  Ortam değişkenleri:
#    APP_DIR            uygulama klasörü (varsayılan /var/www/bluuryajans.com)
#    ASSET_ARSIV        arşiv klasörü (varsayılan $HOME/blurry-asset-arsivi; git dışı)
#    ASSET_SAKLAMA_GUN  yayından kalktıktan sonra kaç gün saklansın (varsayılan 30)
# =============================================================================
set -uo pipefail

APP_DIR="${APP_DIR:-/var/www/bluuryajans.com}"
ARSIV="${ASSET_ARSIV:-$HOME/blurry-asset-arsivi}"
GUN="${ASSET_SAKLAMA_GUN:-30}"
ASSETS="$APP_DIR/dist/assets"

mkdir -p "$ARSIV"

case "${1:-}" in
  once)
    # Arşivdeki dosyanın değişiklik zamanı = en son yayında görüldüğü an (cp -f mtime'ı yeniler).
    if [ -d "$ASSETS" ] && [ -n "$(ls -A "$ASSETS" 2>/dev/null)" ]; then
      cp -f "$ASSETS"/* "$ARSIV"/
      echo "▸ asset arşivi: $(ls "$ASSETS" | wc -l) yayındaki dosya arşivlendi ($ARSIV)"
    fi
    ;;

  sonra)
    # 1) GUN günden uzun süredir yayında olmayan dosyaları arşivden sil
    silinen=$(find "$ARSIV" -maxdepth 1 -type f ! -name '.eklendi-*' -mtime +"$GUN" -print -delete | wc -l)
    # 2) Arşivi yeni build'e ekle; yeni build'in dosyalarının üzerine YAZMA (-n)
    mkdir -p "$ASSETS"
    once=$(ls "$ASSETS" | wc -l)
    cp -n "$ARSIV"/* "$ASSETS"/ 2>/dev/null || true
    echo "▸ asset arşivi: $(( $(ls "$ASSETS" | wc -l) - once )) eski dosya geri eklendi, $silinen dosya süresi dolduğu için silindi"
    ;;

  commit-ekle)
    sha="${2:?commit SHA gerekli}"
    isaret="$ARSIV/.eklendi-$sha"
    if [ -f "$isaret" ]; then
      echo "▸ $sha asset'leri daha önce eklenmiş, atlanıyor"
      exit 0
    fi
    wt="$(mktemp -d /tmp/blurry-asset-XXXXXX)"
    rmdir "$wt"
    echo "▸ $sha ayrı worktree'de derleniyor: $wt"
    if git -C "$APP_DIR" worktree add --detach "$wt" "$sha" >/dev/null 2>&1 \
       && ln -s "$APP_DIR/node_modules" "$wt/node_modules" \
       && (cd "$wt" && npx vite build --logLevel error); then
      n_once=$(ls "$ASSETS" | wc -l)
      cp -n "$wt/dist/assets"/* "$ARSIV"/
      cp -n "$wt/dist/assets"/* "$ASSETS"/
      echo "▸ $sha: $(( $(ls "$ASSETS" | wc -l) - n_once )) dosya dist/assets'e eklendi (mevcutların üzerine yazılmadı)"
      touch "$isaret"
    else
      echo "! $sha derlenemedi; asset'ler eklenmedi (yayındaki site etkilenmez)" >&2
    fi
    # Temizlik: önce symlink'i kaldır (hedefteki node_modules'a dokunulmaz), sonra worktree'yi
    rm -f "$wt/node_modules"
    git -C "$APP_DIR" worktree remove --force "$wt" >/dev/null 2>&1 || rm -rf "$wt"
    git -C "$APP_DIR" worktree prune
    ;;

  *)
    echo "Kullanım: $0 once | sonra | commit-ekle <sha>" >&2
    exit 1
    ;;
esac
