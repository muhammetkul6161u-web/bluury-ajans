#!/usr/bin/env bash
# =============================================================================
#  İSTEĞE BAĞLI — AI upscale (Real-ESRGAN)  ·  OTOMATİK ÇALIŞTIRILMAZ
# =============================================================================
#  Orijinal videolar hiç bulunamazsa, mevcut 720p hero videosu Real-ESRGAN'ın
#  gerçek görüntü modeli (realesrgan-x4plus) ile büyütülüp 1440p'ye indirilebilir.
#  Sonuç media-source/hero.mp4 olarak kaydedilir; ardından encode-videos.sh
#  "master" kipinde tüm basamakları (1080/1440 + dikey) üretir.
#
#  UYARI: VPS CPU'sunda saatler sürer. GPU'lu bir bilgisayarda çalıştırın:
#    1. https://github.com/xinntao/Real-ESRGAN/releases → realesrgan-ncnn-vulkan
#       (Windows/Linux/macOS zip) indirip açın; içinde models/realesrgan-x4plus.* olmalı.
#    2. ffmpeg kurulu olsun.
#    3. REALESRGAN=/yol/realesrgan-ncnn-vulkan bash scripts/upscale-optional.sh
#    4. Çıkan media-source/hero.mp4'ü sunucuya kopyalayıp:
#         VERSION=v2 bash scripts/encode-videos.sh
#
#  Not: realesr-animevideov3 çizim/anime içindir; gerçek çekimlerde yapay doku
#  üretir. Burada bilinçli olarak realesrgan-x4plus kullanılır.
# =============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FFMPEG="${FFMPEG:-ffmpeg}"
REALESRGAN="${REALESRGAN:-realesrgan-ncnn-vulkan}"
INPUT="${INPUT:-$ROOT/public/ana-sayfa/gozde-video.mp4}"
# Eski 90 sn'lik dosya public/'ten silindiyse git geçmişinden çıkarılır
if [ ! -f "$INPUT" ] && git -C "$ROOT" cat-file -e "${LEGACY_REV:-c42bfe2}:public/ana-sayfa/gozde-video.mp4" 2>/dev/null; then
  INPUT="$(mktemp -t blurry-hero-XXXXXX.mp4)"
  git -C "$ROOT" show "${LEGACY_REV:-c42bfe2}:public/ana-sayfa/gozde-video.mp4" >"$INPUT"
fi
OUTPUT="${OUTPUT:-$ROOT/media-source/hero.mp4}"
TARGET_H="${TARGET_H:-1440}"
WORK="${WORK:-$(mktemp -d)}"
FPS="${FPS:-30}"

command -v "$REALESRGAN" >/dev/null || { echo "realesrgan-ncnn-vulkan bulunamadı (REALESRGAN=...)"; exit 1; }
mkdir -p "$WORK/in" "$WORK/out" "$(dirname "$OUTPUT")"

echo "▸ Kareler çıkarılıyor ($FPS fps)…"
"$FFMPEG" -hide_banner -loglevel error -i "$INPUT" -vf "fps=$FPS" -q:v 1 "$WORK/in/%06d.png"

echo "▸ Real-ESRGAN x4 (realesrgan-x4plus)… bu adım uzun sürer"
"$REALESRGAN" -i "$WORK/in" -o "$WORK/out" -n realesrgan-x4plus -s 4 -f png

echo "▸ ${TARGET_H}p videoya birleştiriliyor (kayıpsıza yakın ara dosya)…"
"$FFMPEG" -hide_banner -loglevel error -y -framerate "$FPS" -i "$WORK/out/%06d.png" \
  -vf "scale=-2:${TARGET_H}:flags=lanczos" -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p "$OUTPUT"

echo "✓ $OUTPUT hazır. Şimdi: VERSION=v2 bash scripts/encode-videos.sh"
echo "  (Geçici kareler: $WORK — kontrol ettikten sonra silebilirsiniz.)"
