#!/usr/bin/env python3
"""
Gera o áudio final do vídeo: public/audio/mcmv-mix.wav (48 kHz, estéreo, -14 LUFS).

  narração (public/audio/narracao.mp3) cortada por frase e encaixada em cada cena
  + trilha original sintetizada aqui (ou --musica arquivo para usar outra música)
  + efeitos: whoosh nas trocas de cena, "pop" nos checks, subida na barra de lotação
    e impacto no "Chame agora".

A trilha abaixa sozinha quando a voz entra (ducking). Tempos das cenas e dos
trechos da narração: src/timeline.json.

Uso:  python3 scripts/gerar_audio.py [--musica caminho.mp3] [--sem-efeitos]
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
rng = np.random.default_rng(7)

# Momentos dentro de cada cena (segundos locais) — os mesmos usados em src/scenes.
BATIDAS = {
    "s1": {"pop": [0.8, 1.0]},  # pílulas
    "s2": {"pop": [3.15, 4.75, 5.55]},  # checks do checklist
    "s5": {"pop": [4.3]},  # "possibilidade"
    "s6": {"pop": [1.55, 2.68, 3.85, 4.6]},  # etapas concluídas
    "s7": {"riser": (0.45, 1.55), "impacto": 1.75},  # barra de lotação → "Chame agora"
}

BPM = 100
BEAT = 60 / BPM
ORIGEM = 0.1  # 1º compasso; com 100 BPM o 3º compasso cai em 2,5 s (1ª troca de cena)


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


# ---------------------------------------------------------------- trilha original
ACORDES = [  # (baixo, notas do pad) — Dó · Sol · Lá menor · Fá
    (36, [60, 64, 67, 71]),
    (43, [59, 62, 67, 71]),
    (45, [60, 64, 69, 72]),
    (41, [57, 60, 65, 69]),
]


def serra(f: float, tt: np.ndarray, fase: float) -> np.ndarray:
    y = np.zeros_like(tt)
    for k in range(1, 9):
        if f * k > 8000:
            break
        y += np.sin(2 * np.pi * f * k * tt + k * fase) / k
    return y


def trilha(dur: float, troca: float, silencio: tuple[float, float]) -> np.ndarray:
    N = int(dur * SR)
    # acordes a cada 2 compassos; no "Chame agora" resolve em Dó
    seq, t, k = [], ORIGEM, 0
    while t < troca:
        seq.append([t, *ACORDES[k % 4]])
        t += 8 * BEAT
        k += 1
    seq.append([troca, 36, [60, 64, 67, 72]])
    seq[0][0] = 0.0
    for i, c in enumerate(seq):
        c.append(seq[i + 1][0] if i + 1 < len(seq) else dur)

    def acorde_em(x: float):
        return next(c for c in seq if c[0] <= x < c[3])

    def mudo(x: float) -> bool:
        return silencio[0] <= x < silencio[1]

    # pad (serra suave, levemente desafinada em L/R, filtrada)
    pad = np.zeros((N, 2))
    for ini, _, notas, fim in seq:
        a, b = int(ini * SR), min(N, int((fim + 0.6) * SR))
        tt = np.arange(b - a) / SR
        env = np.minimum(1, tt / 0.35) * np.where(tt > fim - ini, np.exp(-(tt - (fim - ini)) / 0.25), 1.0)
        for n in notas:
            for c, cents in ((0, 6), (1, -6)):
                pad[a:b, c] += 0.1 * env * serra(midi(n) * 2 ** (cents / 1200), tt, rng.uniform(0, 6.28))
    pad = passa_baixa(pad, 1600)

    # bumbo (tempos 1 e 3) e chimbal (contratempos), a partir da 1ª troca de cena
    kick_t = np.arange(int(0.35 * SR)) / SR
    f = 45 + 95 * np.exp(-kick_t / 0.035)
    kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kick_t / 0.16) * np.minimum(1, kick_t / 0.002)
    chimbal_base = passa_alta(rng.standard_normal(N), 7000)
    bateria = np.zeros((N, 2))
    batidas_kick = [x for x in np.arange(ORIGEM + 4 * BEAT, dur - 0.6, 2 * BEAT) if not mudo(x)]
    for x in batidas_kick:
        somar(bateria, np.stack([kick, kick], 1), x, 0.55)
    for x in np.arange(ORIGEM + 4 * BEAT + BEAT / 2, dur - 0.6, BEAT):
        if mudo(x):
            continue
        a = int(x * SR)
        L = int(0.08 * SR)
        s = chimbal_base[a : a + L] * np.exp(-np.arange(L) / SR / 0.025)
        somar(bateria, np.stack([s * 0.4, s * 0.6], 1), x, 0.05 / max(1e-9, np.abs(s).max()) * 0.5)

    # baixo nos tempos 1 e 3
    baixo = np.zeros(N)
    bt = np.arange(int(0.55 * SR)) / SR
    for x in np.arange(ORIGEM, dur - 0.6, 2 * BEAT):
        if mudo(x):
            continue
        fb = midi(acorde_em(x)[1])
        s = (np.sin(2 * np.pi * fb * bt) + 0.3 * np.sin(4 * np.pi * fb * bt)) * np.exp(-bt / 0.28)
        somar(baixo, s * np.minimum(1, bt / 0.006), x, 0.3)

    # arpejo "pluck" em colcheias, alternando L/R
    arpejo = np.zeros((N, 2))
    pt = np.arange(int(0.45 * SR)) / SR
    ordem = [0, 1, 2, 3, 2, 1, 2, 3]
    for i, x in enumerate(np.arange(0.0, dur - 0.5, BEAT / 2)):
        n = acorde_em(x)[2][ordem[i % 8]] + 12
        fp = midi(n)
        s = (np.sin(2 * np.pi * fp * pt) + 0.28 * np.sin(4 * np.pi * fp * pt) + 0.08 * np.sin(6 * np.pi * fp * pt))
        s *= np.exp(-pt / 0.13) * np.minimum(1, pt / 0.003)
        pan = 0.35 if i % 2 else 0.65
        somar(arpejo, np.stack([s * (1 - pan), s * pan], 1), x, 0.07)

    # "pump" (pad e arpejo respiram com o bumbo)
    pump = np.ones(N)
    rt = np.arange(int(0.7 * SR)) / SR
    curva = 1 - 0.32 * np.exp(-rt / 0.14)
    for x in batidas_kick:
        a = int(x * SR)
        seg = pump[a : a + len(curva)]
        np.minimum(seg, curva[: len(seg)], out=seg)

    mus = (pad + arpejo) * pump[:, None] + bateria + baixo[:, None]
    tt = np.arange(N) / SR
    mus *= np.minimum(1, tt / 0.08)[:, None]
    fade = np.clip((dur - tt) / 1.0, 0, 1)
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


def riser(d: float) -> np.ndarray:
    tt = np.arange(int(d * SR)) / SR
    u = tt / d
    s = 0.6 * np.sin(2 * np.pi * np.cumsum(220 * 8**u) / SR)
    s += 0.5 * passa_alta(rng.standard_normal(len(tt)), 2500, 255) * u
    s *= u**2
    k = int(0.01 * SR)
    s[-k:] *= np.linspace(1, 0, k)
    return np.stack([s, s], 1)


def impacto() -> np.ndarray:
    tt = np.arange(int(1.2 * SR)) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-tt / 0.08)) / SR) * np.exp(-tt / 0.38)
    ruido = passa_baixa(rng.standard_normal(len(tt)), 1800, 255) * np.exp(-tt / 0.05) * 0.6
    ding = (np.sin(2 * np.pi * 1318.5 * tt) + 0.4 * np.sin(2 * np.pi * 2637 * tt)) * np.exp(-tt / 0.45) * 0.22
    s = boom + ruido + ding
    return np.stack([s, s], 1)


def efeitos(tl: dict, N: int) -> np.ndarray:
    fx = np.zeros((N, 2))
    ini = {c["id"]: c["de"] for c in tl["cenas"]}
    w, pico = whoosh()
    for c in tl["cenas"][1:]:
        somar(fx, w, c["de"] - pico, 0.5)
    p = pop()
    for cena, b in BATIDAS.items():
        for x in b.get("pop", []):
            somar(fx, p, ini[cena] + x, 0.22)
    r0, r1 = BATIDAS["s7"]["riser"]
    somar(fx, riser(r1 - r0), ini["s7"] + r0, 0.3)
    somar(fx, impacto(), ini["s7"] + BATIDAS["s7"]["impacto"], 0.55)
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
    ap.add_argument("--sem-efeitos", action="store_true", help="não colocar whoosh/pop/riser/impacto")
    args = ap.parse_args()

    tl = json.load(open(os.path.join(RAIZ, "src", "timeline.json"), encoding="utf-8"))
    dur = float(tl["duracao"])
    N = int(dur * SR)
    s7 = next(c["de"] for c in tl["cenas"] if c["id"] == "s7")
    troca = s7 + BATIDAS["s7"]["impacto"]
    silencio = (s7 + BATIDAS["s7"]["riser"][0], troca)

    os.makedirs(os.path.join(RAIZ, "out", "audio"), exist_ok=True)
    os.makedirs(os.path.join(RAIZ, "public", "audio"), exist_ok=True)

    voz = ajustar(narracao(tl, N), -16.0)
    if args.musica:
        m = ler_audio(args.musica, 2)
        reps = int(np.ceil(N / len(m)))
        m = np.tile(m, (reps, 1))[:N]
        tt = np.arange(N) / SR
        m *= np.clip((dur - tt) / 1.0, 0, 1)[:, None]
    else:
        m = trilha(dur, troca, silencio)
    musica = ajustar(m, -26.0) * ducking(voz)[:, None]
    fx = np.zeros((N, 2)) if args.sem_efeitos else efeitos(tl, N)
    if fx.any():
        fx *= 0.2 / np.abs(fx).max()  # picos dos efeitos em -14 dBFS

    for nome, sinal in (("voz", voz), ("musica", musica), ("efeitos", fx)):
        salvar_wav(os.path.join(RAIZ, "out", "audio", f"{nome}.wav"), sinal)

    mix = voz[:, None] + musica + fx
    pre = os.path.join(RAIZ, "out", "audio", "mix-pre.wav")
    salvar_wav(pre, mix / max(1.0, np.abs(mix).max()))
    final = os.path.join(RAIZ, "public", "audio", "mcmv-mix.wav")
    loudnorm(pre, final)
    print("ok:", os.path.relpath(final, RAIZ))


if __name__ == "__main__":
    main()
