#!/usr/bin/env bash
# Converte os vídeos do iPhone (HEVC 10-bit HDR/HLG) para SDR BT.709, 30 fps,
# com tone mapping, leve correção de cor e estabilização (vidstab, 2 passadas).
# Uso: bash scripts/preparar_videos.sh <IMG_7819.mov> <IMG_7820.mov>
set -euo pipefail
cd "$(dirname "$0")/.."
A="${1:?vídeo do canteiro (IMG_7819.mov)}"; B="${2:?vídeo da Rota Gourmet (IMG_7820.mov)}"
mkdir -p public/video out/tmp
TM="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
COR="eq=contrast=1.06:saturation=1.14:gamma=0.97,colorbalance=rs=0.015:gs=0.005:bs=-0.03:rm=0.01:bm=-0.02"
SAI=(-c:v libx264 -preset slow -crf 15 -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -movflags +faststart)
prep() { # $1 entrada  $2 nome
  ffmpeg -v error -y -i "$1" -vf "$TM,fps=30,vidstabdetect=shakiness=6:accuracy=15:result=out/tmp/$2.trf" -f null -
  ffmpeg -v error -y -i "$1" -vf "$TM,fps=30,vidstabtransform=input=out/tmp/$2.trf:smoothing=14:optzoom=1:interpol=bicubic,unsharp=5:5:0.5:5:5:0.0,$COR" "${SAI[@]}" "public/video/$2.mp4"
  echo "$2: $(ffprobe -v error -select_streams v -count_frames -show_entries stream=width,height,nb_read_frames -of csv=p=0 "public/video/$2.mp4")"
}
prep "$A" canteiro &
prep "$B" rota-gourmet &
wait
