#!/usr/bin/env python3
"""Áudio do Reels rápido → public/audio/mix-rapido.wav.

Trilha a partir de som.musica_ini (8 compassos antes do drop de 148,6 s) até o fim da música,
narração no 2º compasso com a trilha um pouco abaixo, impacto e whoosh no drop, clique de câmera
nos flashes das fotos e whoosh + impacto na vinheta da cartela. Sai em -14 LUFS e -1,5 dBTP.

Uso: python3 scripts/audio_rapido.py --musica trilha.mp3 --narracao narracao.mp3
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gerar_audio import SR, clique, db, envelope, fade, impacto, ler, rms_voz, whoosh  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NARRACAO_DUR = 5.84


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--musica', required=True)
    ap.add_argument('--narracao', required=True)
    args = ap.parse_args()

    r = json.load(open(os.path.join(RAIZ, 'src/rapido.json')))
    dur = r['duracao']
    N = int(round(dur * SR))
    som = r['som']
    musica = ler(args.musica, 2)
    narr = ler(args.narracao)

    # trilha
    i0 = int(som['musica_ini'] * SR)
    trilha = musica[i0:i0 + N].copy()
    if len(trilha) < N:
        trilha = np.vstack([trilha, np.zeros((N - len(trilha), 2))])
    trilha[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
    trilha /= np.sqrt((musica[int(148.6 * SR):int(176.0 * SR)] ** 2).mean()) / db(-14)
    n0 = som['narracao']
    pts = [(0, -3), (n0 - 0.25, -3), (n0, -9), (n0 + NARRACAO_DUR, -9), (n0 + NARRACAO_DUR + 0.5, -3), (dur, -3)]
    trilha *= envelope(pts, N)[:, None]

    # narração
    voz = np.zeros(N)
    seg = narr[: int(NARRACAO_DUR * SR)].copy()
    seg = fade(seg / rms_voz(seg) * db(-15), 30)
    o = int(n0 * SR)
    voz[o:o + len(seg)] += seg[: N - o]

    # efeitos
    fx = np.zeros(N)
    w, imp, ck = whoosh(), impacto(), clique()

    def por(sinal, t, ganho):
        o = int(t * SR)
        if 0 <= o < N:
            fx[o:o + len(sinal)] += sinal[: N - o] * db(ganho)

    drop = som['drop']
    por(w, drop - 0.42, -8)
    por(imp, drop - 0.01, -9)
    for t in (r['moldura']['de'], r['fotos']['de'], r['fotos']['troca']):
        por(ck, max(0, t - 0.01), -8)
    for vt in r['vinhetas']:
        por(w, vt - 0.42, -8)
        por(imp, vt - 0.02, -11)

    mix = trilha + (voz + fx)[:, None]
    mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))[:, None]
    with tempfile.TemporaryDirectory() as tmp:
        bruto = os.path.join(tmp, 'bruto.f32')
        mix.astype(np.float32).tofile(bruto)
        saida = os.path.join(RAIZ, 'public/audio/mix-rapido.wav')
        cmd = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', bruto]
        res = subprocess.run(cmd + ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
        j = json.loads(res.stderr[res.stderr.rindex('{'):res.stderr.rindex('}') + 1])
        af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
              f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}")
        subprocess.run(cmd + ['-af', af, '-t', f'{dur:.3f}', '-c:a', 'pcm_s16le', saida], check=True, capture_output=True)
    print(f'{saida}: {dur:.1f} s (entrada {j["input_i"]} LUFS)')


if __name__ == '__main__':
    main()
