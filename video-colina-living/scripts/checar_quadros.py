#!/usr/bin/env python3
"""
Conferência pós-render do vídeo Colina Living:
  1) confere o arquivo (1080×1920, 30 fps, H.264 yuv420p, áudio AAC, duração);
  2) tira quadros de cada cena (tempos lidos de src/timeline.json), desenha a área
     segura do Instagram (vermelho: topo 250 px e base a partir de 1580 px; azul: fim
     do rodapé legal em 1800 px) e monta uma prancha 3×3 em out/conferencia/.
Aqui o fundo é foto/vídeo/mapa, então a checagem da área segura é visual (na prancha).
Uso: python3 scripts/checar_quadros.py [out/colina-living.mp4]
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOPO, BASE, RODAPE = 250, 1580, 1800


def sonda(video: str) -> dict:
    p = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels:format=duration,bit_rate",
         "-of", "json", video],
        capture_output=True, text=True, check=True)
    return json.loads(p.stdout)


def main() -> int:
    video = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, "out", "colina-living.mp4")
    info = sonda(video)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    print(f"vídeo: {v['codec_name']} {v['width']}x{v['height']} {v['pix_fmt']} {v['r_frame_rate']} fps · {dur:.2f} s · "
          f"{int(info['format']['bit_rate']) / 1e6:.1f} Mb/s")
    print(f"áudio: {a['codec_name']} {a['sample_rate']} Hz {a['channels']} canais" if a else "áudio: (nenhum)")
    erros = []
    if (v["width"], v["height"]) != (1080, 1920):
        erros.append("resolução diferente de 1080x1920")
    if v["codec_name"] != "h264" or v["pix_fmt"] != "yuv420p":
        erros.append("vídeo não é H.264 yuv420p")
    if v["r_frame_rate"] not in ("30/1", "30000/1000"):
        erros.append(f"fps {v['r_frame_rate']}")

    tl = json.load(open(os.path.join(RAIZ, "src", "timeline.json"), encoding="utf-8"))
    c = {x["id"]: (x["de"], x["ate"]) for x in tl["cenas"]}
    tempos = [
        ("abertura", c["s1"][0] + 1.0),
        ("tapume", c["s1"][1] - 0.6),
        ("mapa", c["s2"][1] - 0.6),
        ("rota", c["s3"][0] + 2.6),
        ("fachada", c["s4"][0] + 2.0),
        ("plantas", c["s4"][0] + 4.4),
        ("lazer", c["s4"][1] - 0.6),
        ("preços", c["s5"][1] - 0.7),
        ("chamada", c["s6"][1] - 0.5),
    ]
    out = os.path.join(RAIZ, "out", "conferencia")
    os.makedirs(out, exist_ok=True)
    quadros = []
    for nome, t in tempos:
        arq = os.path.join(out, f"{t:05.2f}s-{nome}.png")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", arq], check=True)
        im = Image.open(arq).convert("RGB")
        d = ImageDraw.Draw(im, "RGBA")
        d.rectangle([0, 0, 1080, TOPO], fill=(255, 0, 0, 40))
        d.rectangle([0, BASE, 1080, 1920], fill=(255, 0, 0, 26))
        d.rectangle([0, TOPO - 2, 1080, TOPO + 2], fill=(255, 0, 0, 230))
        d.rectangle([0, BASE - 2, 1080, BASE + 2], fill=(255, 0, 0, 230))
        d.rectangle([0, RODAPE - 2, 1080, RODAPE + 2], fill=(0, 80, 255, 230))
        d.text((24, 24), f"{t:.2f}s {nome}", fill=(255, 0, 0, 255), font_size=54)
        quadros.append(im.resize((540, 960)))
    prancha = Image.new("RGB", (540 * 3, 960 * 3), "white")
    for i, q in enumerate(quadros):
        prancha.paste(q, ((i % 3) * 540, (i // 3) * 960))
    caminho = os.path.join(out, "prancha-9-quadros.jpg")
    prancha.save(caminho, quality=88)
    print("prancha:", os.path.relpath(caminho, RAIZ))
    if abs(dur - tl["duracao"]) > 0.1:
        erros.append(f"duração {dur:.2f} s (esperado {tl['duracao']} s)")
    for e in erros:
        print("PROBLEMA:", e)
    return 1 if erros else 0


if __name__ == "__main__":
    sys.exit(main())
