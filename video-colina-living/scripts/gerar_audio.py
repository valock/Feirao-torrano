#!/usr/bin/env python3
"""
Gera o áudio do vídeo Colina Living: public/audio/colina-mix.wav (48 kHz, estéreo, -14 LUFS).

  trilha original sintetizada aqui (ou --musica arquivo.mp3 para usar outra música)
  + narração do Marco, se src/timeline.json tiver "narracao" (cortada por frase e
    encaixada no começo de cada cena, com a trilha abaixando sob a voz)
  + efeitos discretos: whoosh nas trocas de cena, sino na chamada final e um "pop" no
    cartão do WhatsApp (o sino é afinado com a trilha sintetizada; com outra música, fica de fora).

Sem narração (null no timeline), sai só a trilha: é a versão de prévia.

Uso:  python3 scripts/gerar_audio.py [--sem-efeitos]
      python3 scripts/gerar_audio.py --musica musica.mp3 --inicio 4.9 --fade 0.6 \
          --abaixa 10 --saida public/audio/colina-mix-musica.wav
      (--inicio: segundo da música em que o vídeo começa; escolha um trecho que termine
       numa pausa da música no fim do vídeo, assim ela "acaba" junto com o vídeo)
Depende só de ffmpeg e numpy.
"""
import argparse
import json
import os
import re
import subprocess
import tempfile
import wave

import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(11)

BPM = 96
# momento (s, dentro da cena 6) em que o cartão do WhatsApp entra: igual a ZAP em src/scenes/S6Chamada.tsx
ZAP = 4.1
BEAT = 60 / BPM
# Ré maior, I – vi – IV – V (2 compassos cada); na chamada final resolve em Ré.
ACORDES = [
    (38, [62, 66, 69, 73]),  # Dmaj7
    (35, [59, 62, 66, 69]),  # Bm7
    (43, [59, 62, 66, 67]),  # Gmaj7
    (45, [61, 64, 66, 69]),  # A6
]
FINAL = (38, [62, 66, 69, 76])  # Ré com 9ª em cima

# ---------------------------------------------------------------- utilidades
def ler_audio(caminho: str, canais: int) -> np.ndarray:
    p = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", caminho, "-f", "f32le", "-ac", str(canais), "-ar", str(SR), "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(p.stdout, np.float32).reshape(-1, canais).astype(np.float64)


def salvar_wav(caminho: str, x: np.ndarray) -> None:
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(caminho, "wb") as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def lufs(x: np.ndarray) -> float:
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        salvar_wav(f.name, x / max(1.0, np.abs(x).max()))
        ganho = max(1.0, np.abs(x).max())
        p = subprocess.run(
            ["ffmpeg", "-v", "info", "-i", f.name, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
            capture_output=True,
            text=True,
        )
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr)[-1]) + 20 * np.log10(ganho)


def ajustar(x: np.ndarray, alvo_lufs: float) -> np.ndarray:
    return x * 10 ** ((alvo_lufs - lufs(x)) / 20)


def conv(x: np.ndarray, h: np.ndarray) -> np.ndarray:
    """Convolução 'same' via FFT (1 ou 2 canais)."""
    n = x.shape[0] + len(h) - 1
    nfft = 1 << (n - 1).bit_length()
    H = np.fft.rfft(h, nfft)
    off = (len(h) - 1) // 2
    if x.ndim == 1:
        return np.fft.irfft(np.fft.rfft(x, nfft) * H, nfft)[off : off + len(x)]
    return np.stack([conv(x[:, c], h) for c in range(x.shape[1])], 1)


def passa_baixa(x: np.ndarray, fc: float, taps: int = 511) -> np.ndarray:
    n = np.arange(taps) - (taps - 1) / 2
    h = np.sinc(2 * fc / SR * n) * np.blackman(taps)
    return conv(x, h / h.sum())


def passa_alta(x: np.ndarray, fc: float, taps: int = 511) -> np.ndarray:
    return x - passa_baixa(x, fc, taps)


def somar(dest: np.ndarray, sinal: np.ndarray, t: float, ganho: float = 1.0) -> None:
    a = int(round(t * SR))
    if a >= len(dest):
        return
    if a < 0:
        sinal, a = sinal[-a:], 0
    seg = dest[a : a + len(sinal)]
    seg += ganho * sinal[: len(seg)]


def midi(n: int) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)



# ---------------------------------------------------------------- trilha original (calma, "premium")
def onda_suave(f: float, tt: np.ndarray, fase: float) -> np.ndarray:
    """Dente de serra com poucos harmônicos (pad aveludado)."""
    y = np.zeros_like(tt)
    for k in range(1, 6):
        if f * k > 6000:
            break
        y += np.sin(2 * np.pi * f * k * tt + k * fase) / (k * k ** 0.4)
    return y


def trilha(dur: float, cenas: list[dict]) -> np.ndarray:
    N = int(dur * SR)
    ini = {c["id"]: c["de"] for c in cenas}
    troca = ini["s6"]  # chamada final
    groove = ini["s2"]  # bateria entra no mapa

    seq, t, k = [], 0.0, 0
    while t < troca - 0.01:
        seq.append([t, *ACORDES[k % 4]])
        t += 8 * BEAT
        k += 1
    seq = [c for c in seq if c[0] < troca]
    seq.append([troca, *FINAL])
    for i, c in enumerate(seq):
        c.append(seq[i + 1][0] if i + 1 < len(seq) else dur)

    def acorde_em(x: float):
        return next((c for c in seq if c[0] <= x < c[3]), seq[-1])

    # pad
    pad = np.zeros((N, 2))
    for c0, _, notas, c1 in seq:
        a, b = int(c0 * SR), min(N, int((c1 + 0.9) * SR))
        tt = np.arange(b - a) / SR
        env = np.minimum(1, tt / 0.6) * np.where(tt > c1 - c0, np.exp(-(tt - (c1 - c0)) / 0.35), 1.0)
        for n in notas:
            for ch, cents in ((0, 7), (1, -7)):
                pad[a:b, ch] += 0.055 * env * onda_suave(midi(n) * 2 ** (cents / 1200), tt, rng.uniform(0, 6.28))
    pad = passa_alta(passa_baixa(pad, 1900), 200)

    # piano elétrico em colcheias (arpejo), alternando L/R
    keys = np.zeros((N, 2))
    pt = np.arange(int(0.9 * SR)) / SR
    ordem = [0, 2, 1, 3, 2, 1, 3, 2]
    for i, x in enumerate(np.arange(0.0, dur - 0.8, BEAT / 2)):
        n = acorde_em(x)[2][ordem[i % 8]] + 12
        fp = midi(n)
        mod = 0.6 * np.exp(-pt / 0.25) * np.sin(2 * np.pi * fp * pt)  # leve FM ("tine")
        s = np.sin(2 * np.pi * fp * pt + mod) + 0.18 * np.sin(4 * np.pi * fp * pt)
        s *= np.exp(-pt / 0.38) * np.minimum(1, pt / 0.004)
        acento = 1.0 if i % 2 == 0 else 0.7
        pan = 0.38 if i % 2 else 0.62
        somar(keys, np.stack([s * (1 - pan), s * pan], 1), x, (0.07 if x >= ini["s2"] else 0.055) * acento)

    # baixo (tempos 1 e 3), redondo
    baixo = np.zeros(N)
    bt = np.arange(int(0.8 * SR)) / SR
    for x in np.arange(0.0, dur - 0.8, 2 * BEAT):
        fb = midi(acorde_em(x)[1])
        s = np.tanh(1.4 * (np.sin(2 * np.pi * fb * bt) + 0.25 * np.sin(4 * np.pi * fb * bt))) * np.exp(-bt / 0.45)
        somar(baixo, s * np.minimum(1, bt / 0.01), x, 0.2 if x >= groove - 0.01 else 0.12)

    # bateria leve a partir do mapa: bumbo 1 e 3, palma suave 2 e 4, chimbal em semicolcheias
    bateria = np.zeros((N, 2))
    kt = np.arange(int(0.4 * SR)) / SR
    kick = np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-kt / 0.03)) / SR) * np.exp(-kt / 0.2) * np.minimum(1, kt / 0.002)
    pt2 = np.arange(int(0.25 * SR)) / SR
    palma = passa_alta(passa_baixa(rng.standard_normal(len(pt2)), 3500, 255), 900, 255) * np.exp(-pt2 / 0.06)
    palma /= np.abs(palma).max()
    hh = passa_alta(rng.standard_normal(int(0.06 * SR)), 8000, 255)
    hh *= np.exp(-np.arange(len(hh)) / SR / 0.018)
    hh /= np.abs(hh).max()
    inicio = groove - (groove % (2 * BEAT))  # alinha no compasso
    fim_bat = dur - 1.0
    batidas_kick = [x for x in np.arange(inicio, fim_bat, 2 * BEAT) if x >= groove - 0.01]
    for x in batidas_kick:
        somar(bateria, np.stack([kick, kick], 1), x, 0.5)
    for x in np.arange(inicio + BEAT, fim_bat, 2 * BEAT):
        if x >= groove:
            somar(bateria, np.stack([palma * 0.8, palma], 1), x, 0.09)
    for j, x in enumerate(np.arange(inicio, fim_bat, BEAT / 4)):
        if x >= groove:
            g = 0.05 if j % 2 else 0.026
            somar(bateria, np.stack([hh * 0.7, hh], 1), x, g)

    # "respiração" do pad e do piano com o bumbo
    pump = np.ones(N)
    rt = np.arange(int(0.6 * SR)) / SR
    curva = 1 - 0.22 * np.exp(-rt / 0.15)
    for x in batidas_kick:
        a = int(x * SR)
        seg = pump[a : a + len(curva)]
        np.minimum(seg, curva[: len(seg)], out=seg)

    mus = (pad + keys) * pump[:, None] + bateria + baixo[:, None]
    tt = np.arange(N) / SR
    mus *= np.minimum(1, tt / 0.05)[:, None]
    fade = np.clip((dur - tt) / 1.4, 0, 1)
    mus *= (0.5 - 0.5 * np.cos(np.pi * fade))[:, None]
    return mus


# ---------------------------------------------------------------- efeitos
def whoosh() -> tuple[np.ndarray, float]:
    sobe, desce = 0.32, 0.22
    L = int((sobe + desce) * SR)
    tt = np.arange(L) / SR
    ruido = rng.standard_normal((L, 2))
    grave, agudo = passa_baixa(ruido, 600, 255), passa_alta(ruido, 3000, 255)
    w = np.clip(tt / sobe, 0, 1)[:, None]
    s = (1 - w) * grave * 1.4 + w * agudo * 0.7
    env = np.where(tt < sobe, (tt / sobe) ** 1.5, np.exp(-(tt - sobe) / 0.07))
    pan = np.clip(tt / (sobe + desce), 0, 1)
    s[:, 0] *= 1 - 0.4 * pan
    s[:, 1] *= 0.6 + 0.4 * pan
    return s * env[:, None], sobe


def pop() -> np.ndarray:
    tt = np.arange(int(0.07 * SR)) / SR
    f = 600 + 700 * np.exp(-tt / 0.012)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.018)
    return np.stack([s, s], 1)


def sino() -> np.ndarray:
    tt = np.arange(int(2.2 * SR)) / SR
    s = np.zeros_like(tt)
    for f, a, d in ((1174.7, 1.0, 1.1), (2349.3, 0.35, 0.6), (3524.0, 0.12, 0.35), (1761.0, 0.2, 0.8)):
        s += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d)
    s *= np.minimum(1, tt / 0.003)
    return np.stack([s * 0.9, s], 1)


def efeitos(tl: dict, N: int, com_sino: bool = True) -> np.ndarray:
    fx = np.zeros((N, 2))
    w, pico = whoosh()
    for c in tl["cenas"][1:]:
        somar(fx, w, c["de"] - pico, 0.35)
    s6 = next(c["de"] for c in tl["cenas"] if c["id"] == "s6")
    if com_sino:
        somar(fx, sino(), s6 + 0.05, 0.5)
    somar(fx, pop(), s6 + ZAP, 0.18)  # cartão do WhatsApp
    return fx



# ---------------------------------------------------------------- voz e mix
def narracao(tl: dict, N: int) -> np.ndarray:
    src = ler_audio(os.path.join(RAIZ, tl["narracao"]["arquivo"]), 1)[:, 0]
    v = np.zeros(N)
    k = int(0.015 * SR)
    for tr in tl["narracao"]["trechos"]:
        clip = src[int(tr["de"] * SR) : int(tr["ate"] * SR)].copy()
        clip[:k] *= np.linspace(0, 1, k)
        clip[-k:] *= np.linspace(1, 0, k)
        somar(v, clip, tr["em"])
    return v


def ducking(v: np.ndarray, db: float = 8.0) -> np.ndarray:
    hop = int(0.01 * SR)
    nb = -(-len(v) // hop)
    rms = np.array([np.sqrt(np.mean(v[i * hop : (i + 1) * hop] ** 2) + 1e-12) for i in range(nb)])
    alvo = (20 * np.log10(rms + 1e-9) > -42).astype(float)
    env, e = np.zeros(nb), 0.0
    for i in range(nb):
        e += (alvo[i] - e) * (0.22 if alvo[i] > e else 0.025)  # entra rápido, solta devagar
        env[i] = e
    env = np.concatenate([env[6:], np.zeros(6)])  # abaixa 60 ms antes da voz
    return np.repeat(10 ** (-db * env / 20), hop)[: len(v)]


def loudnorm(entrada: str, saida: str, I: float = -14.0, TP: float = -1.5, LRA: float = 11.0) -> None:
    filtro = f"loudnorm=I={I}:TP={TP}:LRA={LRA}"
    p = subprocess.run(
        ["ffmpeg", "-v", "info", "-i", entrada, "-af", filtro + ":print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    m = json.loads(p.stderr[p.stderr.rindex("{") : p.stderr.rindex("}") + 1])
    filtro += (
        f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
        f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    )
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", entrada, "-af", filtro, "-ar", str(SR), "-c:a", "pcm_s16le", saida],
        check=True,
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--musica", help="usar esta música no lugar da trilha sintetizada")
    ap.add_argument("--inicio", type=float, default=0.0, help="segundo da música em que o vídeo começa (padrão 0)")
    ap.add_argument("--fade", type=float, default=1.4, help="fade-out da música no fim, em s (padrão 1,4)")
    ap.add_argument("--nivel", type=float, default=-26.0, help="volume da música com narração, em LUFS antes de abaixar (padrão -26)")
    ap.add_argument("--abaixa", type=float, default=8.0, help="quanto a música abaixa sob a voz, em dB (padrão 8)")
    ap.add_argument("--saida", default="public/audio/colina-mix.wav", help="arquivo final (padrão public/audio/colina-mix.wav)")
    ap.add_argument("--sem-efeitos", action="store_true", help="não colocar whoosh, sino e pop")
    args = ap.parse_args()

    tl = json.load(open(os.path.join(RAIZ, "src", "timeline.json"), encoding="utf-8"))
    dur = float(tl["duracao"])
    N = int(dur * SR)

    os.makedirs(os.path.join(RAIZ, "out", "audio"), exist_ok=True)
    os.makedirs(os.path.join(RAIZ, "public", "audio"), exist_ok=True)

    tem_voz = bool(tl.get("narracao"))
    voz = ajustar(narracao(tl, N), -16.0) if tem_voz else np.zeros(N)
    if args.musica:
        m = ler_audio(args.musica, 2)[int(args.inicio * SR) :]
        m = np.tile(m, (int(np.ceil(N / len(m))), 1))[:N]
        # música pronta (com voz cantada): abre um pouco de espaço nos médios para a fala
        m = m - 0.3 * passa_alta(passa_baixa(m, 4000), 1200)  # -3 dB entre 1,2 e 4 kHz
        tt = np.arange(N) / SR
        m *= np.minimum(1, tt / 0.12)[:, None]  # entra sem estalo
        m *= (0.5 - 0.5 * np.cos(np.pi * np.clip((dur - tt) / args.fade, 0, 1)))[:, None]
    else:
        m = trilha(dur, tl["cenas"])
    # sem voz (prévia), a trilha fica mais presente; com voz, fica de fundo e abaixa sob a fala
    musica = ajustar(m, args.nivel) * ducking(voz, args.abaixa)[:, None] if tem_voz else ajustar(m, -17.0)
    fx = np.zeros((N, 2)) if args.sem_efeitos else efeitos(tl, N, com_sino=not args.musica)
    if fx.any():
        fx *= 0.16 / np.abs(fx).max()

    for nome, sinal in (("voz", voz), ("musica", musica), ("efeitos", fx)):
        salvar_wav(os.path.join(RAIZ, "out", "audio", f"{nome}.wav"), sinal)

    mix = voz[:, None] + musica + fx
    pre = os.path.join(RAIZ, "out", "audio", "mix-pre.wav")
    salvar_wav(pre, mix / max(1.0, np.abs(mix).max()))
    final = os.path.join(RAIZ, args.saida)
    loudnorm(pre, final)
    print("ok:", os.path.relpath(final, RAIZ), "(com narração)" if tem_voz else "(só trilha, prévia)")


if __name__ == "__main__":
    main()
