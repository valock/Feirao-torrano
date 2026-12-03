#!/usr/bin/env python3
"""Varre todos os quadros do vídeo e acusa "tinta" (texto, ícone, borda laranja)
fora da área segura do Instagram:
  - nos 250 px do topo;
  - entre 1580 px e a base, exceto o rodapé legal (que deve terminar acima de 1800 px);
  - a menos de 24 px das laterais (texto cortado/encostado).
"Tinta" = pixel escuro (luma < 170) ou laranja saturado. Fundo, vinheta, grade
e sombras são claros e não contam.
Uso: python3 scripts/checar_area_segura.py out/mcmv.mp4
"""
import subprocess
import sys

import numpy as np

W, H = 1080, 1920
TOPO, BASE, RODAPE_MAX, LADO = 250, 1580, 1800, 24


def tinta(rgb: np.ndarray) -> np.ndarray:
    r, g, b = (rgb[..., k].astype(np.int32) for k in range(3))
    luma = (299 * r + 587 * g + 114 * b) // 1000
    laranja = (r > 200) & (r - b > 120) & (g < 190)
    return (luma < 170) | laranja


def main() -> int:
    video = sys.argv[1] if len(sys.argv) > 1 else "out/mcmv.mp4"
    proc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", video, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE,
    )
    n = 0
    rodape = None  # caixa do rodapé legal, medida no 1º quadro
    falhas: list[str] = []
    menor_y, maior_y_conteudo = H, 0
    while True:
        buf = proc.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        m = tinta(np.frombuffer(buf, np.uint8).reshape(H, W, 3))
        t = n / 30
        if rodape is None:
            ys, xs = np.nonzero(m[BASE:])
            rodape = (BASE + ys.min(), BASE + ys.max(), xs.min(), xs.max())
            print(f"Rodapé legal: y {rodape[0]}–{rodape[1]} px, x {rodape[2]}–{rodape[3]} px")
            if rodape[1] >= RODAPE_MAX:
                falhas.append(f"rodapé termina em y={rodape[1]} (limite {RODAPE_MAX})")
        topo = int(m[:TOPO].sum())
        baixo = m[BASE:].copy()
        y0, y1, x0, x1 = rodape
        baixo[y0 - BASE - 2 : y1 - BASE + 3, max(0, x0 - 2) : x1 + 3] = False
        fora_baixo = int(baixo.sum())
        lados = int(m[:, :LADO].sum() + m[:, W - LADO :].sum())
        conteudo = m[TOPO:BASE]
        if conteudo.any():
            ys = np.nonzero(conteudo.any(axis=1))[0]
            menor_y = min(menor_y, TOPO + ys.min())
            maior_y_conteudo = max(maior_y_conteudo, TOPO + ys.max())
        if topo or fora_baixo or lados:
            falhas.append(f"quadro {n} ({t:.2f}s): topo={topo} base={fora_baixo} laterais={lados} px")
        n += 1
    proc.wait()
    print(f"Quadros verificados: {n}")
    print(f"Conteúdo principal ocupa de y={menor_y} a y={maior_y_conteudo} px (área segura: {TOPO}–{BASE})")
    if falhas:
        print(f"PROBLEMAS ({len(falhas)}):")
        for f in falhas[:40]:
            print("  -", f)
        return 1
    print("OK: nenhum texto/ícone fora da área segura nem encostado nas laterais.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
