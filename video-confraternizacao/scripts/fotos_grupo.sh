#!/usr/bin/env bash
# Fotos oficiais do grupo (tiradas na festa, em frente ao painel "A campeã de todas as construtoras").
# Uso: bash scripts/fotos_grupo.sh <foto-posada.jpg> <foto-comemorando.jpg>
# Grava public/fotos/grupo-1.jpg e grupo-2.jpg com um leve ajuste de nitidez, contraste e cor.
# Entram no fim dos dois vídeos ("foto oficial", antes da cartela) e na capa.
# Ficam fora do repositório (.gitignore), como as gravações.
set -euo pipefail
[ $# -eq 2 ] || { echo "uso: $0 <foto-posada.jpg> <foto-comemorando.jpg>"; exit 1; }
cd "$(dirname "$0")/.."
mkdir -p public/fotos
n=1
for f in "$1" "$2"; do
  ffmpeg -v error -y -i "$f" -vf "unsharp=5:5:0.45:3:3:0,eq=saturation=1.1:contrast=1.05:gamma=0.97" -q:v 2 "public/fotos/grupo-$n.jpg"
  n=$((n + 1))
done
ls -la public/fotos
