#!/usr/bin/env bash
# =============================================================================
#  Blurry Ajans — tekrarlanabilir video encode scripti
# =============================================================================
#  Her video için çözünürlük basamakları (720/1080/1440/2160, kaynaktan büyük
#  üretilmez), hero için dikey 9:16 sürüm, AV1 + H.264 yedeği ve AVIF/WebP
#  posterler üretir; ardından src/generated/video-manifest.json ve
#  public/video/encode-report.md raporunu yazar (scripts/video-manifest.mjs).
#
#  AŞAMA A (şimdi, orijinal yok):
#    media-source/ boş olduğu için her iş sitedeki mevcut dosyaya düşer ve
#    "preserve" kipinde (yüksek kalite, upscale yok, dikey sürüm yok) çalışır.
#
#  AŞAMA B (orijinaller bulununca):
#    media-source/ klasörüne orijinalleri koyun (hero.mp4, referans1.mp4 …),
#    VERSION'ı artırın ve aynı komutu çalıştırın:
#        VERSION=v2 bash scripts/encode-videos.sh
#    Tüm basamaklar + dikey 9:16 sürümler "master" kipinde üretilir.
#
#  Ortam değişkenleri:
#    FFMPEG / FFPROBE   ffmpeg/ffprobe yolu (varsayılan: PATH'teki)
#    SRC_DIR            orijinallerin klasörü (varsayılan: media-source)
#    OUT_DIR            çıktı klasörü (varsayılan: public/video)
#    VERSION            dosya adlarındaki sürüm (varsayılan: v1) — her yeniden
#                       encode'da artırın; nginx immutable önbellek bunu varsayar
#    HERO_START/HERO_END   hero döngüsünün kesim noktaları (sn)
#    HERO_CROP_X        dikey kırpmada yatay konum 0..1 (0.5 = orta)
#    HERO_MOBILE_BUDGET_MB  720p hero için üst sınır (varsayılan 5.8 MB)
#    ONLY               yalnızca bu işi çalıştır (ör. ONLY=hero)
# =============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FFMPEG="${FFMPEG:-ffmpeg}"
FFPROBE="${FFPROBE:-ffprobe}"
SRC_DIR="${SRC_DIR:-$ROOT/media-source}"
OUT_DIR="${OUT_DIR:-$ROOT/public/video}"
VERSION="${VERSION:-v1}"
HERO_START="${HERO_START:-43.73}"   # sahne geçişi: kitaplık önünde gelin
HERO_END="${HERO_END:-67.90}"       # sahne geçişi: bahçede çift → ~24 sn döngü
HERO_CROP_X="${HERO_CROP_X:-0.5}"
HERO_MOBILE_BUDGET_MB="${HERO_MOBILE_BUDGET_MB:-5.8}"
REPORT="$OUT_DIR/encode-report.tsv"
# Eski (yeniden kodlanmamış) dosyalar public/'ten silindikten sonra "preserve" kipi için kaynak
# git geçmişindeki bu commit'ten alınır (dosyalar orada hâlâ mevcuttur).
LEGACY_REV="${LEGACY_REV:-c42bfe2}"

# ad | orijinal dosya (SRC_DIR içinde) | yedek (eski dosya; public/'te yoksa git geçmişinden) | tür | sitede kullanılan eski yollar
JOBS=(
  "hero|hero.mp4|public/ana-sayfa/gozde-video.mp4|hero|/ana-sayfa/gozde-video.mp4"
  "referans1|referans1.mp4|public/Referans/referans1.mp4|ref|/Referans/referans1.mp4"
  "referans2|referans2.mp4|public/Referans/referans2.mp4|ref|/Referans/referans2.mp4"
  "referans3|referans3.mp4|public/Referans/referans3.mp4|ref|/Referans/referans3.mp4"
)

TIERS=(720 1080 1440 2160)

log() { printf '\033[36m▸\033[0m %s\n' "$*"; }
warn() { printf '\033[33m!\033[0m %s\n' "$*" >&2; }

command -v "$FFMPEG" >/dev/null 2>&1 || { echo "ffmpeg bulunamadı (FFMPEG=$FFMPEG). Ubuntu: sudo apt install ffmpeg"; exit 1; }

# AV1 kodlayıcı seçimi: libsvtav1 (hızlı) → libaom-av1 (yedek)
ENCODERS="$("$FFMPEG" -hide_banner -encoders 2>/dev/null || true)"
if grep -q libsvtav1 <<<"$ENCODERS"; then AV1_ENC=svt
elif grep -q libaom-av1 <<<"$ENCODERS"; then AV1_ENC=aom; warn "libsvtav1 yok, libaom-av1 kullanılacak (daha yavaş)."
else AV1_ENC=none; warn "AV1 kodlayıcı yok; yalnızca H.264 üretilecek."
fi

# --- yardımcılar -------------------------------------------------------------
probe() { # $1=dosya → "genişlik yükseklik ses(0/1) süre"
  local f="$1" w h a d
  if command -v "$FFPROBE" >/dev/null 2>&1; then
    read -r w h < <("$FFPROBE" -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=' ' "$f")
    a=$("$FFPROBE" -v error -select_streams a -show_entries stream=index -of csv=p=0 "$f" | head -1)
    d=$("$FFPROBE" -v error -show_entries format=duration -of csv=p=0 "$f")
    [[ -n "$a" ]] && a=1 || a=0
  else # ffprobe yoksa ffmpeg çıktısından ayrıştır
    local info; info="$("$FFMPEG" -hide_banner -i "$f" 2>&1 || true)"
    read -r w h < <(grep -m1 'Video:' <<<"$info" | grep -oE ' [0-9]{2,5}x[0-9]{2,5}' | head -1 | tr 'x' ' ')
    grep -q 'Audio:' <<<"$info" && a=1 || a=0
    d=$(grep -oE 'Duration: [0-9:.]+' <<<"$info" | awk '{split($2,t,":"); print t[1]*3600+t[2]*60+t[3]}')
  fi
  echo "$w $h $a $d"
}
bytes() { wc -c <"$1" | tr -d ' '; }
h264_level() { case "$1" in 720|540|480) echo "avc1.64001F";; 1080) echo "avc1.640028";; *) echo "avc1.640033";; esac; }
av1_level()  { case "$1" in 720|540|480) echo "av01.0.05M.10";; 1080) echo "av01.0.08M.10";; *) echo "av01.0.12M.10";; esac; }

# $1=girdi $2=çıktı $3=codec(h264|av1) $4=video filtresi $5=ses(0/1) $6=crf_h264 $7=crf_av1 $8=ek seçenekler(maxrate) $9=trim("-ss A -to B" veya boş)
encode() {
  local in="$1" out="$2" codec="$3" vf="$4" audio="$5" crf264="$6" crfav1="$7" extra="$8" trim="$9"
  local aopts=(-an)
  [[ "$audio" == 1 ]] && aopts=(-c:a aac -b:a 128k -ac 2)
  local vopts
  # Bit hızı tavanı (mobil bütçe) yalnızca H.264'e uygulanır; AV1 aynı kalitede zaten daha küçüktür
  # ve libaom'da -b:v 0 (saf CRF) ile -maxrate birlikte kullanılamaz.
  [[ "$codec" == h264 ]] || extra=""
  if [[ "$codec" == h264 ]]; then
    vopts=(-c:v libx264 -crf "$crf264" -preset slow -profile:v high -pix_fmt yuv420p -g 60)
  elif [[ "$AV1_ENC" == svt ]]; then
    vopts=(-c:v libsvtav1 -crf "$crfav1" -preset 5 -g 240 -pix_fmt yuv420p10le)
  else
    vopts=(-c:v libaom-av1 -crf "$crfav1" -b:v 0 -cpu-used 6 -row-mt 1 -tiles 2x2 -g 240 -pix_fmt yuv420p10le)
  fi
  # shellcheck disable=SC2086
  "$FFMPEG" -hide_banner -loglevel error -y $trim -i "$in" -vf "$vf" "${vopts[@]}" $extra "${aopts[@]}" -movflags +faststart "$out"
}

poster() { # $1=girdi $2=çıktı tabanı $3=filtre $4=seek("-ss X" veya boş)
  local in="$1" base="$2" vf="$3" seek="$4"
  # shellcheck disable=SC2086
  "$FFMPEG" -hide_banner -loglevel error -y $seek -i "$in" -vf "$vf" -frames:v 1 -c:v libwebp -quality 82 "$base.webp"
  if [[ "$AV1_ENC" != none ]] && grep -q libaom-av1 <<<"$ENCODERS"; then
    # shellcheck disable=SC2086
    "$FFMPEG" -hide_banner -loglevel error -y $seek -i "$in" -vf "$vf" -frames:v 1 -c:v libaom-av1 -still-picture 1 -crf 32 -cpu-used 6 "$base.avif" || warn "AVIF poster üretilemedi: $base"
  fi
}

row() { # ad yön basamak gen yük codec codecstr dosya süre
  local f="$8"; local b; b=$(bytes "$f")
  local kbps; kbps=$(awk -v b="$b" -v d="$9" 'BEGIN{ if (d>0) printf "%d", b*8/d/1000; else print 0 }')
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4" "$5" "$6" "$7" "${f#"$ROOT"/public}" "$b" "$kbps" "$9" >>"$REPORT"
}

# --- ana döngü ---------------------------------------------------------------
mkdir -p "$OUT_DIR"
[[ -n "${ONLY:-}" && -f "$REPORT" ]] && grep -v -P "^${ONLY}\t" "$REPORT" >"$REPORT.tmp" && mv "$REPORT.tmp" "$REPORT" || true
[[ -z "${ONLY:-}" ]] && : >"$REPORT"
[[ -s "$REPORT" ]] || printf 'ad\tyon\tbasamak\tgenislik\tyukseklik\tcodec\tcodecs\tdosya\tbayt\tkbps\tsure\n' >"$REPORT"

for job in "${JOBS[@]}"; do
  IFS='|' read -r name orig fallback kind aliases <<<"$job"
  [[ -n "${ONLY:-}" && "$ONLY" != "$name" ]] && continue

  src="$SRC_DIR/$orig"; mode=master
  if [[ ! -f "$src" ]]; then
    src="$ROOT/$fallback"; mode=preserve
    if [[ ! -f "$src" ]] && git -C "$ROOT" cat-file -e "$LEGACY_REV:$fallback" 2>/dev/null; then
      src="$(mktemp -t "blurry-$name-XXXXXX.mp4")"
      git -C "$ROOT" show "$LEGACY_REV:$fallback" >"$src"
      warn "$name: eski dosya public/'ten silinmiş → git geçmişinden alındı ($LEGACY_REV:$fallback)."
    fi
    warn "$name: orijinal yok ($SRC_DIR/$orig) → mevcut dosya kullanılıyor, 'preserve' kipi."
  fi
  [[ -f "$src" ]] || { warn "$name: kaynak bulunamadı, atlanıyor."; continue; }

  read -r sw sh has_audio dur < <(probe "$src")
  log "$name: kaynak ${sw}x${sh}, ses=$has_audio, ${dur}s, kip=$mode"

  if [[ "$mode" == preserve ]]; then crf264=17; crfav1=24; else crf264=20; crfav1=30; fi
  # Referans videolarında preserve kipi: kaynak zaten kayıplı ve kırpma/kesim yok →
  # H.264 yeniden kodlanmaz, kayıpsız remux (+faststart) yapılır; AV1 kaynaktan küçük olacak şekilde CRF 32.
  remux_h264=0
  if [[ "$mode" == preserve && "$kind" == ref ]]; then remux_h264=1; crfav1=32; fi
  outdir="$OUT_DIR/$name"; mkdir -p "$outdir"
  rm -f "$outdir/$name-"*".$VERSION."*

  trim=""; vfps=""; audio="$has_audio"; clip_dur="$dur"; poster_seek=""
  if [[ "$kind" == hero ]]; then
    trim="-ss $HERO_START -to $HERO_END"; vfps=",fps=30"; audio=0
    clip_dur=$(awk -v a="$HERO_START" -v b="$HERO_END" 'BEGIN{printf "%.2f", b-a}')
    poster_seek="-ss $(awk -v a="$HERO_START" 'BEGIN{printf "%.2f", a+0.4}')"   # döngünün ilk karesi: poster→video geçişi kesintisiz
  fi

  # Yön ve basamaklar: kısa kenara göre (upscale yok)
  if (( sw >= sh )); then orient=landscape; short=$sh; else orient=portrait; short=$sw; fi
  tiers=(); for t in "${TIERS[@]}"; do (( t <= short )) && tiers+=("$t"); done
  (( ${#tiers[@]} == 0 )) && tiers=("$short")

  for t in "${tiers[@]}"; do
    if [[ "$orient" == landscape ]]; then vf="scale=-2:${t}:flags=lanczos${vfps}"; else vf="scale=${t}:-2:flags=lanczos${vfps}"; fi
    base="$outdir/$name-$t.$VERSION"
    extra=""
    if [[ "$kind" == hero && "$t" == 720 ]]; then
      maxk=$(awk -v mb="$HERO_MOBILE_BUDGET_MB" -v d="$clip_dur" 'BEGIN{printf "%d", mb*8*1000/d}')
      extra="-maxrate ${maxk}k -bufsize $((maxk*2))k"
    fi
    log "  $name $t ($orient) H.264…"
    if (( remux_h264 )) && [[ "$t" == "$short" ]]; then
      log "  $name $t ($orient) H.264 remux (kayıpsız)…"
      "$FFMPEG" -hide_banner -loglevel error -y -i "$src" -c copy -movflags +faststart "$base.h264.mp4"
    else
      encode "$src" "$base.h264.mp4" h264 "$vf" "$audio" "$crf264" "$crfav1" "$extra" "$trim"
    fi
    read -r ow oh _ _ < <(probe "$base.h264.mp4")
    row "$name" "$orient" "$t" "$ow" "$oh" h264 "$(h264_level "$t")" "$base.h264.mp4" "$clip_dur"
    if [[ "$AV1_ENC" != none ]]; then
      log "  $name $t ($orient) AV1 ($AV1_ENC)…"
      encode "$src" "$base.av1.mp4" av1 "$vf" "$audio" "$crf264" "$crfav1" "$extra" "$trim"
      row "$name" "$orient" "$t" "$ow" "$oh" av1 "$(av1_level "$t")" "$base.av1.mp4" "$clip_dur"
    fi
    if [[ "$kind" == hero ]]; then pf="scale=-2:${t}:flags=lanczos"; [[ "$orient" == portrait ]] && pf="scale=${t}:-2:flags=lanczos"
      poster "$src" "$base.poster" "$pf" "$poster_seek"
    else
      poster "$src" "$base.poster" "thumbnail=120,$( [[ "$orient" == landscape ]] && echo "scale=-2:${t}" || echo "scale=${t}:-2")" ""
    fi
  done

  # Hero: telefon dikey için 9:16 kırpılmış sürüm (yalnızca kaynak yeterince büyükse; upscale yok)
  if [[ "$kind" == hero && "$orient" == landscape ]]; then
    for pt in 720 1080; do
      ph=$(( pt * 16 / 9 ))
      if (( sh >= ph )); then
        vf="crop=ih*9/16:ih:(iw-ih*9/16)*${HERO_CROP_X}:0,scale=${pt}:${ph}:flags=lanczos${vfps}"
        base="$outdir/$name-p$pt.$VERSION"
        log "  $name dikey ${pt}x${ph}…"
        encode "$src" "$base.h264.mp4" h264 "$vf" 0 "$crf264" "$crfav1" "" "$trim"
        row "$name" portrait "$pt" "$pt" "$ph" h264 "$(h264_level "$pt")" "$base.h264.mp4" "$clip_dur"
        if [[ "$AV1_ENC" != none ]]; then
          encode "$src" "$base.av1.mp4" av1 "$vf" 0 "$crf264" "$crfav1" "" "$trim"
          row "$name" portrait "$pt" "$pt" "$ph" av1 "$(av1_level "$pt")" "$base.av1.mp4" "$clip_dur"
        fi
        poster "$src" "$base.poster" "crop=ih*9/16:ih:(iw-ih*9/16)*${HERO_CROP_X}:0,scale=${pt}:${ph}" "$poster_seek"
      else
        warn "  $name: dikey ${pt}x${ph} için kaynak yetersiz (${sw}x${sh}), atlandı (Aşama B)."
      fi
    done
  fi

  printf '%s\talias\t\t\t\t\t\t%s\t\t\t\n' "$name" "$aliases" >>"$REPORT"
done

if command -v node >/dev/null 2>&1; then
  node "$ROOT/scripts/video-manifest.mjs" "$REPORT"
else
  warn "node yok: manifest üretilemedi. 'node scripts/video-manifest.mjs' çalıştırın."
fi
