#!/usr/bin/env bash
# Conferência pós-render:
#  1) extrai 6 quadros do MP4, desenha as linhas da área segura e monta uma prancha;
#  2) varre TODOS os quadros procurando texto/ícone fora da área segura ou colado nas laterais.
# Uso: bash scripts/checar-frames.sh [out/mcmv.mp4]
set -euo pipefail
cd "$(dirname "$0")/.."
VIDEO="${1:-out/mcmv.mp4}"
OUT="out/conferencia"
FONTE="public/fonts/JetBrainsMono-Bold.ttf"
mkdir -p "$OUT"

# um quadro por cena "de risco" (texto mais largo, mais alto ou mais baixo)
TEMPOS=(2.2 8.4 19.5 24.6 30.0 34.95)
GUIAS="drawbox=x=0:y=0:w=iw:h=250:color=red@0.16:t=fill,\
drawbox=x=0:y=1580:w=iw:h=340:color=red@0.10:t=fill,\
drawbox=x=0:y=248:w=iw:h=4:color=red@0.9:t=fill,\
drawbox=x=0:y=1578:w=iw:h=4:color=red@0.9:t=fill,\
drawbox=x=0:y=1798:w=iw:h=4:color=blue@0.9:t=fill"

i=0
for t in "${TEMPOS[@]}"; do
  i=$((i + 1))
  ffmpeg -v error -y -ss "$t" -i "$VIDEO" -frames:v 1 "$OUT/quadro-$i.png"
  ffmpeg -v error -y -i "$OUT/quadro-$i.png" \
    -vf "$GUIAS,drawtext=fontfile=$FONTE:text='${t}s':x=24:y=24:fontsize=56:fontcolor=red" \
    "$OUT/guia-$i.png"
done

ffmpeg -v error -y \
  -i "$OUT/guia-1.png" -i "$OUT/guia-2.png" -i "$OUT/guia-3.png" \
  -i "$OUT/guia-4.png" -i "$OUT/guia-5.png" -i "$OUT/guia-6.png" \
  -filter_complex "[0]scale=540:960[a];[1]scale=540:960[b];[2]scale=540:960[c];[3]scale=540:960[d];[4]scale=540:960[e];[5]scale=540:960[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|540_0|1080_0|0_960|540_960|1080_960" \
  "$OUT/prancha-6-quadros.png"
echo "Prancha: $OUT/prancha-6-quadros.png"

python3 scripts/checar_area_segura.py "$VIDEO"
