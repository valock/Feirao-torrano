#!/usr/bin/env bash
# Tira do vídeo-base (public/video/confra.mp4) as 3 fotos da capa, pelo número exato do quadro.
# Escolhidas entre os quadros mais nítidos (o material é de celular, com tremido):
#   familia 18804 (626,8 s): o avô e a mãe beijando a menina no colo, no encerramento
#   equipe  19008 (633,6 s): a equipe comemorando junta
#   socios   1467 (48,9 s):  os dois sócios sorrindo, com a menina no palco
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/capa
foto() { ffmpeg -v error -y -ss "$(python3 -c "print(max(0,$2/30-2))")" -i public/video/confra.mp4 \
  -vf "select='eq(n\,$(python3 -c "print(int(round(min($2/30,2)*30)))"))',unsharp=5:5:0.6:3:3:0,eq=saturation=1.12:contrast=1.04" -frames:v 1 -q:v 2 "public/capa/$1.jpg"; }
foto familia 18804
foto equipe 19008
foto socios 1467
ls -la public/capa
