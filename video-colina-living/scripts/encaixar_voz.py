#!/usr/bin/env python3
"""
Encaixa a narração gravada pelo Marco nas 6 cenas.

  1. converte a gravação para public/audio/narracao.wav (48 kHz, mono);
  2. acha as falas pelas pausas (silencedetect) e junta os pedaços até sobrarem 6 falas;
  3. recalcula os tempos das cenas (cada fala entra 0,25 s depois do início da sua cena,
     respeitando um tempo mínimo por cena) e grava tudo em src/timeline.json.

Depois: conferir os momentos internos das cenas (T em S2Mapa/S5Preco, ZAP em S6Chamada),
rodar `npm run audio && npm run render && npm run checar`.

Uso: python3 scripts/encaixar_voz.py gravacao.m4a [--ruido -35] [--pausa 0.45]
     python3 scripts/encaixar_voz.py gravacao.m4a --falas "0.4-4.9,6.1-12.0,..."   (cortes à mão)
"""
import argparse
import json
import os
import re
import subprocess

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRA = 0.25  # fala começa este tanto depois do início da cena
RESPIRO = 0.35  # folga depois de cada fala, antes de trocar de cena
MINIMO = {"s1": 4.2, "s2": 7.2, "s3": 5.6, "s4": 7.6, "s5": 6.6, "s6": 5.6}  # tempo de tela mínimo (s)
FIM = 2.0  # a chamada final fica na tela este tanto depois da última fala


# tratamento leve de voz gravada no celular: folga para os picos acima de 0 dBFS do AAC,
# corta grave de manuseio, compressão suave e um pouco de presença. Sai em WAV float (sem clipar).
VOZ = (
    "volume=-5dB,highpass=f=80,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3600:t=q:w=1.0:g=2,"
    "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=160:makeup=1.5"
)


def converter(origem: str, destino: str) -> float:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", origem, "-ac", "1", "-ar", "48000", "-af", VOZ, "-c:a", "pcm_f32le", destino],
        check=True,
    )
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", destino], capture_output=True, text=True, check=True)
    return float(p.stdout)


def falas_por_pausa(wav: str, dur: float, ruido: float, pausa: float) -> list[tuple[float, float]]:
    p = subprocess.run(
        ["ffmpeg", "-v", "info", "-i", wav, "-af", f"silencedetect=noise={ruido}dB:d={pausa}", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    ini = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", p.stderr)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", p.stderr)]
    # trechos com voz = complemento dos silêncios
    voz, t = [], 0.0
    for a, b in zip(ini, fim + [dur] * (len(ini) - len(fim))):
        if a - t > 0.15:
            voz.append((max(0.0, t), a))
        t = b
    if dur - t > 0.15:
        voz.append((t, dur))
    return voz


def agrupar(trechos: list[tuple[float, float]], n: int) -> list[tuple[float, float]]:
    """Junta os trechos separados pelas menores pausas até sobrarem n falas."""
    g = [list(x) for x in trechos]
    while len(g) > n:
        i = min(range(len(g) - 1), key=lambda k: g[k + 1][0] - g[k][1])
        g[i][1] = g[i + 1][1]
        del g[i + 1]
    return [(a, b) for a, b in g]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("gravacao")
    ap.add_argument("--ruido", type=float, default=-35.0, help="limiar de silêncio em dB (padrão -35)")
    ap.add_argument("--pausa", type=float, default=0.45, help="pausa mínima entre falas em s (padrão 0,45)")
    ap.add_argument("--falas", help='cortes à mão: "de-ate,de-ate,..." (6 falas, em segundos da gravação)')
    a = ap.parse_args()

    wav_rel = "public/audio/narracao.wav"
    dur = converter(a.gravacao, os.path.join(RAIZ, wav_rel))
    if a.falas:
        falas = [tuple(float(x) for x in par.split("-")) for par in a.falas.split(",")]
    else:
        brutos = falas_por_pausa(os.path.join(RAIZ, wav_rel), dur, a.ruido, a.pausa)
        print(f"{len(brutos)} trechos com voz: " + ", ".join(f"{x:.2f}–{y:.2f}" for x, y in brutos))
        if len(brutos) < 6:
            raise SystemExit("Achei menos de 6 falas. Tente --ruido -40 ou --pausa 0.3, ou passe --falas à mão.")
        falas = agrupar(brutos, 6)
    # pequena folga para não cortar o começo/fim das palavras
    falas = [(max(0.0, x - 0.08), min(dur, y + 0.12)) for x, y in falas]

    caminho = os.path.join(RAIZ, "src", "timeline.json")
    tl = json.load(open(caminho, encoding="utf-8"))
    t, trechos = 0.0, []
    for cena, (de, ate) in zip(tl["cenas"], falas):
        cena["de"] = round(t, 2)
        em = t + ENTRA
        fim_fala = em + (ate - de)
        extra = FIM if cena["id"] == "s6" else RESPIRO
        t = max(t + MINIMO[cena["id"]], fim_fala + extra)
        t = round(t * 30) / 30  # quadro inteiro
        cena["ate"] = round(t, 2)
        trechos.append({"de": round(de, 3), "ate": round(ate, 3), "em": round(em, 3)})
    tl["duracao"] = round(t, 2)
    tl["narracao"] = {"arquivo": wav_rel, "trechos": trechos}
    texto = json.dumps(tl, ensure_ascii=False, indent=2)
    texto = re.sub(
        r'\{\n\s+"id": "(s\d)",\n\s+"nome": "([^"]+)",\n\s+"de": ([\d.]+),\n\s+"ate": ([\d.]+)\n\s+\}',
        r'{"id": "\1", "nome": "\2", "de": \3, "ate": \4}',
        texto,
    )
    texto = re.sub(r'\{\n\s+"de": ([\d.]+),\n\s+"ate": ([\d.]+),\n\s+"em": ([\d.]+)\n\s+\}', r'{"de": \1, "ate": \2, "em": \3}', texto)
    open(caminho, "w", encoding="utf-8").write(texto + "\n")

    print(f"\nduração do vídeo: {tl['duracao']:.2f} s")
    for cena, tr in zip(tl["cenas"], trechos):
        print(f"  {cena['nome']:<42} {cena['de']:6.2f}–{cena['ate']:6.2f} s   fala {tr['de']:.2f}–{tr['ate']:.2f} → entra em {tr['em']:.2f} s")
    print("\nok: src/timeline.json atualizado. Agora confira os tempos internos das cenas e rode npm run audio.")


if __name__ == "__main__":
    main()
