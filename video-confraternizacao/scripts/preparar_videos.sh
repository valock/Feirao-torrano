#!/usr/bin/env bash
# Junta os 6 pedaços do celular (464×832, 60 fps) num único vídeo-base 1080×1920 a 30 fps
# e num único áudio de fala, com os mesmos tempos. É sobre esse "master" que os cortes
# de src/edicao.json são feitos.
#
#  - estabilização leve (vidstab, 2 passadas), redução de ruído e nitidez na ampliação;
#  - os trechos filmados com o celular deitado (fim da parte 2 e começo da parte 3) são
#    girados de volta e mostrados na largura toda, sobre um fundo desfocado do próprio vídeo;
#  - cada parte é cortada num número exato de quadros, para os tempos do master baterem
#    com a soma das partes (o áudio é cortado/completado na mesma medida).
#
# Uso (na ordem em que foram filmados):
#   bash scripts/preparar_videos.sh 3a18ca86.mov c79734d6.mov 7e370d5a.mov 4dcdac5b.mov 4963bac0.mov 54e6ecc2.mov
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -eq 6 ] || { echo "passe os 6 vídeos, na ordem"; exit 1; }
mkdir -p public/video public/audio out/tmp
T=out/tmp

COR="hqdn3d=1.5:1.5:4:4"
AMPLIA="scale=1080:1936:flags=lanczos,crop=1080:1920,unsharp=5:5:0.7:3:3:0.0,eq=contrast=1.05:saturation=1.12:gamma=0.98"
# celular deitado: gira 90° no sentido anti-horário; frente com 1080 de largura (um pouco
# ampliada) sobre o mesmo quadro desfocado preenchendo a tela
DEITADO="transpose=2,$COR,split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=30:3,eq=brightness=-0.12:saturation=1.1[fundo];[b]scale=1300:-2:flags=lanczos,crop=1080:ih,unsharp=5:5:0.7:3:3:0.0,eq=contrast=1.05:saturation=1.12[frente];[fundo][frente]overlay=(W-w)/2:(H-h)/2-60"
SAI=(-c:v libx264 -preset medium -crf 16 -g 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an)

# $1 entrada  $2 nome  $3 início(s)  $4 fim(s) ou "" (até o fim)  $5 em pé|deitado
parte() {
  local dur
  if [ -n "$4" ]; then dur=$(python3 -c "print($4-$3)"); else dur=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$1" | python3 -c "import sys;print(float(sys.stdin.read())-$3)"); fi
  local n; n=$(python3 -c "print(int(round($dur*30)))")
  if [ "$5" = "em pé" ]; then
    ffmpeg -v error -y -ss "$3" -t "$dur" -i "$1" -vf "fps=30,vidstabdetect=shakiness=5:accuracy=15:result=$T/$2.trf" -f null -
    ffmpeg -v error -y -ss "$3" -t "$dur" -i "$1" -vf "fps=30,vidstabtransform=input=$T/$2.trf:smoothing=12:optzoom=1:interpol=bicubic,$COR,$AMPLIA" -frames:v "$n" "${SAI[@]}" "$T/$2.mp4"
  else
    ffmpeg -v error -y -ss "$3" -t "$dur" -i "$1" -filter_complex "fps=30,$DEITADO" -frames:v "$n" "${SAI[@]}" "$T/$2.mp4"
  fi
  # fala: mono 48 kHz, exatamente n/30 s
  ffmpeg -v error -y -ss "$3" -t "$dur" -i "$1" -vn -ac 1 -ar 48000 -af "apad=whole_dur=$(python3 -c "print($n/30)"),atrim=0:$(python3 -c "print($n/30)")" "$T/$2.wav"
  echo "$2 $n"
}

# limites do celular deitado medidos no brilho do teto da tenda (ver README)
parte "$1" p1  0 ""    "em pé"    > $T/p1.n &
parte "$2" p2a 0 69.0  "em pé"    > $T/p2a.n &
parte "$2" p2b 69.0 "" "deitado"  > $T/p2b.n &
parte "$3" p3a 0 7.0   "deitado"  > $T/p3a.n &
wait
parte "$3" p3b 7.0 ""  "em pé"    > $T/p3b.n &
parte "$4" p4  0 ""    "em pé"    > $T/p4.n &
parte "$5" p5  0 ""    "em pé"    > $T/p5.n &
parte "$6" p6  0 ""    "em pé"    > $T/p6.n &
wait

: > $T/lista.txt; : > $T/lista_a.txt
for p in p1 p2a p2b p3a p3b p4 p5 p6; do echo "file '$p.mp4'" >> $T/lista.txt; echo "file '$p.wav'" >> $T/lista_a.txt; done
ffmpeg -v error -y -f concat -safe 0 -i $T/lista.txt -c copy -movflags +faststart public/video/confra.mp4
# fala limpa: corta graves de vento/caixa, tira chiado leve
ffmpeg -v error -y -f concat -safe 0 -i $T/lista_a.txt -af "highpass=f=90,lowpass=f=12000,afftdn=nr=8:nf=-35" -ar 48000 -ac 1 public/audio/fala.wav
cat $T/p*.n
python3 - <<'EOF'
import subprocess
v=subprocess.run(['ffprobe','-v','error','-select_streams','v','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0','public/video/confra.mp4'],capture_output=True,text=True).stdout.strip()
a=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','public/audio/fala.wav'],capture_output=True,text=True).stdout.strip()
print(f'master: {v} quadros = {int(v)/30:.3f} s · fala: {float(a):.3f} s')
EOF
