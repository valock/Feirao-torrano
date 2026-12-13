#!/usr/bin/env python3
"""
Mixa o áudio de uma versão (reels | completo) a partir de src/edicao.json:

  fala   public/audio/fala.wav (do preparar_videos.sh), cortada como o vídeo, cada bloco
         nivelado por volume de voz, com fades curtos em todo corte e "bip" nos palavrões;
  trilha a música enviada (licenciada), posicionada para a cartela final cair no drop
         (148,6 s); antes disso ela roda em laço entre os dois drops (59,98 → 148,6 s,
         192 tempos exatos a 130 BPM), então o laço não aparece. Fica baixa sob as falas e
         sobe nas vinhetas, na abertura de marca e na cartela final;
  voz    narração da ElevenLabs nas vinhetas de marca e no final (trilha abaixa sob ela);
  efeitos whoosh nas vinhetas e um impacto grave na logo (sintetizados aqui).

Saída: public/audio/mix-<versão>.wav, 48 kHz estéreo, -14 LUFS (Instagram/TikTok).

Uso: python3 scripts/gerar_audio.py reels --musica trilha.mp3 --narracao narracao.mp3
"""
import argparse
import json
import os
import subprocess
import tempfile

import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
DROP_A, DROP_B = 59.98, 148.60
rng = np.random.default_rng(7)


def ler(path, canais=1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', str(canais), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).astype(np.float64)
    return a.reshape(-1, canais) if canais > 1 else a


def db(x):
    return 10 ** (x / 20)


def rms_voz(x):
    """RMS só dos trechos com voz (os 40% de janelas mais altas)."""
    n = len(x) // 2400
    if n == 0:
        return 1e-4
    w = np.sqrt((x[: n * 2400].reshape(n, 2400) ** 2).mean(1))
    w = np.sort(w)[int(n * 0.6):]
    return float(np.sqrt((w ** 2).mean())) + 1e-9


def fade(x, ms=25):
    n = min(len(x) // 2, int(SR * ms / 1000))
    if n > 0:
        r = np.linspace(0, 1, n)
        x[:n] *= r
        x[-n:] *= r[::-1]
    return x


def whoosh(dur=0.55):
    n = int(SR * dur)
    ruido = rng.standard_normal(n)
    # passa-faixa varrendo de 300 Hz a 5 kHz: filtro de 1ª ordem com coeficiente variável
    f = np.geomspace(300, 5000, n)
    y = np.zeros(n)
    lp = 0.0
    for i in range(n):
        a = 1 - np.exp(-2 * np.pi * f[i] / SR)
        lp += a * (ruido[i] - lp)
        y[i] = lp
    y = y - np.convolve(y, np.ones(40) / 40, mode='same')  # tira o grave
    env = np.sin(np.linspace(0, np.pi, n)) ** 2.2
    y *= env
    return y / (np.abs(y).max() + 1e-9) * 0.5


def impacto(dur=1.1):
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 70 * np.exp(-t * 2.2) + 38
    fase = 2 * np.pi * np.cumsum(f) / SR
    grave = np.sin(fase) * np.exp(-t * 3.2)
    click = rng.standard_normal(n) * np.exp(-t * 60) * 0.35
    y = grave + click
    return y / np.abs(y).max() * 0.8


def clique(dur=0.16):
    """Obturador de câmera: dois estalos curtos de ruído filtrado (abre e fecha) e um baque leve."""
    n = int(SR * dur)
    x = np.zeros(n)
    rng = np.random.default_rng(7)
    for t0, ms, amp in ((0.0, 9, 1.0), (0.075, 14, 0.7)):
        k = int(SR * ms / 1000)
        ruido = np.diff(rng.standard_normal(k + 1))  # mais agudo
        o = int(t0 * SR)
        x[o:o + k] += ruido * np.exp(-np.linspace(0, 6, k)) * amp
    tt = np.arange(n) / SR
    x += 0.5 * np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 40)
    return x / np.abs(x).max()


def bip(dur):
    n = max(1, int(round(SR * dur)))
    t = np.arange(n) / SR
    return fade(np.sin(2 * np.pi * 1000 * t) * 0.22, 8)


def envelope(pontos, n):
    """pontos: lista (t, ganho_db) ordenada → curva em amostras (linear em dB)."""
    ts = np.array([p[0] for p in pontos]) * SR
    gs = np.array([p[1] for p in pontos])
    return db(np.interp(np.arange(n), ts, gs))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('versao', choices=['reels', 'completo'])
    ap.add_argument('--musica', required=True)
    ap.add_argument('--narracao', required=True)
    args = ap.parse_args()

    ed = json.load(open(os.path.join(RAIZ, 'src/edicao.json')))
    v = ed['versoes'][args.versao]
    som = v['som']
    dur = v['duracao']
    N = int(round(dur * SR)) + SR // 10

    fala_master = ler(os.path.join(RAIZ, 'public/audio/fala.wav'))
    musica = ler(args.musica, 2)
    narr = ler(args.narracao)

    # ---------------- fala
    fala = np.zeros(N)
    # nível por bloco: mede a voz do bloco inteiro e leva a -20 dBFS RMS
    blocos = {}
    for f in som['falas']:
        i0, i1 = int(f['src'] * SR), int((f['src'] + f['ate'] - f['de']) * SR)
        blocos.setdefault(f['bloco'], []).append(fala_master[i0:i1])
    ganho_bloco = {b: min(db(14), db(-20) / rms_voz(np.concatenate(p))) for b, p in blocos.items()}
    for f in som['falas']:
        i0 = int(f['src'] * SR)
        n = int(round((f['ate'] - f['de']) * SR))
        seg = fade(fala_master[i0:i0 + n].copy() * ganho_bloco[f['bloco']], 20)
        o = int(round(f['de'] * SR))
        fala[o:o + len(seg)] += seg
    for b in som['bips']:
        i0, i1 = int(b['de'] * SR), int(b['ate'] * SR)
        fala[i0:i1] = 0
        fala[i0:i1] += bip((i1 - i0) / SR)[: i1 - i0]
    # compressor simples (suaviza picos de gritos/risadas)
    env = np.sqrt(np.convolve(fala ** 2, np.ones(960) / 960, mode='same')) + 1e-9
    lim = db(-14)
    g = np.where(env > lim, (lim / env) ** 0.6, 1.0)
    g = np.convolve(g, np.ones(480) / 480, mode='same')
    fala *= g

    # ---------------- trilha (cartela final no drop)
    t_final = v['final']['de']
    t = np.arange(N) / SR
    laco = DROP_B - DROP_A
    m = np.where(t < t_final, DROP_A + np.mod(t - t_final, laco), DROP_B + (t - t_final))
    idx = np.clip((m * SR).astype(np.int64), 0, len(musica) - 1)
    trilha = musica[idx]
    # suaviza os pulos do laço (30 ms)
    pulos = np.where(np.abs(np.diff(idx)) > 2)[0]
    for p in pulos:
        k = int(0.03 * SR)
        a, b = max(0, p - k), min(N, p + k)
        trilha[a:b] *= np.abs(np.linspace(-1, 1, b - a))[:, None] ** 0.5
    trilha /= np.sqrt((musica[int(DROP_A * SR):int(DROP_B * SR)] ** 2).mean()) / db(-16)  # trilha "cheia" em -16 dBFS RMS

    # ganho da trilha: baixo sob as falas, alto nas vinhetas/marcas/final
    pts = [(0, -24)]
    for c in v['clips']:
        pts += [(c['de'] + 0.25, -23), (c['ate'] - 0.25, -23)]
    for mca in v['marcas']:
        pts += [(mca['de'] - 0.35, -10), (mca['de'] + 0.1, -2), (mca['ate'] - 0.4, -6), (mca['ate'] + 0.3, -23)]
    for vt in v['vinhetas']:
        pts += [(vt - 0.45, -18), (vt - 0.1, -6), (vt + 0.25, -8), (vt + 0.7, -23)]
    fd, fa = v['final']['de'], v['final']['ate']
    pts += [(fd - 0.5, -14), (fd, 0), (fa - 1.6, -3), (fa, -40)]
    fotos = v.get('fotos')
    if fotos:
        # na foto oficial a trilha (a subida antes do drop) fica em primeiro plano até a cartela
        fo = fotos['de']
        pts = [p for p in pts if not (fo - 0.3 < p[0] < fd)]
        pts += [(fo - 0.3, -23), (fo + 0.12, -6), (fd - 0.15, -4)]
    pts.sort()
    # narração abaixa a trilha
    for nr in som['narracoes']:
        a, b = nr['de'], nr['de'] + nr['fim'] - nr['ini']
        pts = [p for p in pts if not (a - 0.2 < p[0] < b + 0.2)]
        pts += [(a - 0.2, -9), (b, -9), (b + 0.4, -4)]
    pts.sort()
    trilha *= envelope(pts, N)[:, None]

    # ---------------- narração
    voz = np.zeros(N)
    for nr in som['narracoes']:
        seg = narr[int(nr['ini'] * SR):int(nr['fim'] * SR)].copy()
        seg = fade(seg / rms_voz(seg) * db(-17), 30)
        o = int(nr['de'] * SR)
        voz[o:o + len(seg)] += seg[: N - o]

    # ---------------- efeitos
    fx = np.zeros(N)
    w = whoosh()
    imp = impacto()
    for vt in v['vinhetas']:
        o = int((vt - 0.42) * SR)
        fx[o:o + len(w)] += w[: N - o] * db(-6)
        o = int((vt - 0.02) * SR)
        fx[o:o + len(imp)] += imp[: N - o] * db(-10)
    for mca in v['marcas']:
        o = int(mca['de'] * SR)
        fx[o:o + len(imp)] += imp[: N - o] * db(-7)
    if fotos:
        ck = clique()
        for tc in (fotos['de'], fotos['troca']):
            o = int((tc - 0.01) * SR)
            fx[o:o + len(ck)] += ck[: N - o] * db(-9)

    mono = fala + voz + fx
    mix = trilha + mono[:, None]
    with tempfile.TemporaryDirectory() as tmp:
        bruto = os.path.join(tmp, 'bruto.f32')
        mix.astype(np.float32).tofile(bruto)
        saida = os.path.join(RAIZ, 'public/audio', f'mix-{args.versao}.wav')
        # 2 passadas de loudnorm (EBU R128): -14 LUFS integrado, pico -1,5 dBTP
        cmd = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', bruto]
        r = subprocess.run(cmd + ['-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
        j = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
        af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
              f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}")
        subprocess.run(cmd + ['-af', af, '-t', f'{dur:.3f}', '-c:a', 'pcm_s16le', saida], check=True, capture_output=True)
    print(f'{saida}: {dur:.1f} s (entrada {j["input_i"]} LUFS)')


if __name__ == '__main__':
    main()
