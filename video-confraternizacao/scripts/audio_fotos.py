#!/usr/bin/env python3
"""Áudio do Reels de fotos → public/audio/mix-fotos.wav.

Trilha a partir de som.musica_ini (4 compassos antes do drop de 59,98 s), whoosh + impacto no
drop e quando a música volta depois de cada pausa, clique de câmera em cada pausa e em cada foto
das rajadas, e a narração ("Torrano, a imobiliária campeã…") na cartela final, no trecho calmo da
trilha. Sai em -14 LUFS e -1,5 dBTP.

Uso: python3 scripts/audio_fotos.py --musica trilha.mp3 --narracao narracao.mp3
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

    r = json.load(open(os.path.join(RAIZ, 'src/fotos_rapido.json')))
    dur = r['duracao']
    N = int(round(dur * SR))
    som = r['som']
    musica = ler(args.musica, 2)
    narr = ler(args.narracao)

    # trilha: o drop A inteiro, nivelado pela média do drop
    i0 = int(som['musica_ini'] * SR)
    trilha = musica[i0:i0 + N].copy()
    if len(trilha) < N:
        trilha = np.vstack([trilha, np.zeros((N - len(trilha), 2))])
    trilha[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
    trilha /= np.sqrt((musica[int(59.98 * SR):int(104.29 * SR)] ** 2).mean()) / db(-14)
    n0 = som['narracao']
    pts = [(0, -3), (n0 - 0.3, -3), (n0, -8), (n0 + NARRACAO_DUR, -8), (dur, -10)]
    trilha *= envelope(pts, N)[:, None]

    # narração na cartela
    voz = np.zeros(N)
    seg = narr[: int(NARRACAO_DUR * SR)].copy()
    seg = fade(seg / rms_voz(seg) * db(-15), 30)
    o = int(n0 * SR)
    voz[o:o + len(seg)] += seg[: N - o]

    # efeitos
    fx = np.zeros(N)
    w, imp, ck = whoosh(), impacto(), clique()

    def por(sinal, t, ganho):
        o = int(max(0, t) * SR)
        if o < N:
            fx[o:o + len(sinal)] += sinal[: N - o] * db(ganho)

    primeiro = r['drops'][0]
    por(w, primeiro - 0.42, -8)
    por(imp, primeiro - 0.01, -9)
    for t in r['drops'][1:]:
        por(w, t - 0.42, -11)
        por(imp, t - 0.01, -12)
    segura = {f['de'] for f in r['fotos'] if f.get('segura')}
    for t in r['cliques']:
        por(ck, t - 0.01, -7 if t in segura else -13)
    for vt in r['vinhetas']:
        por(w, vt - 0.42, -8)
        por(imp, vt - 0.02, -11)

    mix = trilha + (voz + fx)[:, None]
    k = int(0.6 * SR)
    mix[-k:] *= np.linspace(1, 0, k)[:, None]
    with tempfile.TemporaryDirectory() as tmp:
        bruto = os.path.join(tmp, 'bruto.f32')
        mix.astype(np.float32).tofile(bruto)
        saida = os.path.join(RAIZ, 'public/audio/mix-fotos.wav')
        cmd = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', bruto]
        res = subprocess.run(cmd + ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
        j = json.loads(res.stderr[res.stderr.rindex('{'):res.stderr.rindex('}') + 1])
        af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
              f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}")
        subprocess.run(cmd + ['-af', af, '-t', f'{dur:.3f}', '-c:a', 'pcm_s16le', saida], check=True, capture_output=True)
    print(f'{saida}: {dur:.1f} s (entrada {j["input_i"]} LUFS)')


if __name__ == '__main__':
    main()
