#!/usr/bin/env python3
"""Monta src/fotos_rapido.json: o Reels de fotos (~58 s), as fotos profissionais da festa uma a uma.

As fotos (_DSC6241 … _DSC6693, pasta do fotógrafo no Drive) caem uma sobre a outra como fotos
impressas, cortando no tempo da trilha (130 BPM). A música entra 4 compassos antes do drop de
59,98 s e vai até o fim desse drop (104,29 s); a cartela final com a narração fica no trecho calmo
que vem depois.

  compassos 0–3   foto da empresa inteira (gancho) e as primeiras poses, uma a cada 2 tempos
  drop            a empresa de braços pra cima; depois 2+2+1+1 tempos por foto
  fim do 1º bloco rajada do coração com as mãos (meio tempo por foto) → pausa na foto do grupo:
                  "somos uma grande família"
  2º bloco        2+2+1+1 tempos → pausa na foto com o letreiro TORRANO: "obrigado, 2026!"
  3º bloco        2+2+1+1 tempos → rajada na piscina → cartela final com a narração

Escolha: uma lista de trechos de numeração (uma pose por trecho) e quantas fotos tirar de cada um;
de cada pedaço do trecho fica a foto mais nítida. As fotos selecionadas são reduzidas para 1600 px
em public/fotos-festa/ (fora do git: são fotos de pessoas).

Uso: python3 scripts/montar_fotos.py --origem /pasta/com/as/fotos/_DSCxxxx.jpg
"""
import argparse
import json
import os

import numpy as np
from PIL import Image, ImageOps

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESTINO = 'fotos-festa'
TEMPO = 60 / 130
COMP = 4 * TEMPO
DROP = 59.98                   # drop A da trilha
M0 = DROP - 16 * TEMPO         # a música começa 4 compassos antes
FIM_DROP = 104.29              # depois dele, trecho calmo (onde entra a narração)
NARRACAO_DUR = 5.84
NARRACAO_ATRASO = 0.35         # a narração entra junto com a 1ª linha da cartela

# fotos especiais
GANCHO = 6248                  # a empresa inteira posada, de ponta a ponta (ninguém cortado nas bordas)
# a empresa inteira, sem ninguém cortado nas bordas: capa, "foto oficial" do Reels/Completo e gancho do Reels rápido
TODOS = {'todos-posada': 6248, 'todos-acenando': 6254}
DROP_FOTO = 6254               # a empresa inteira de braços pra cima
PAUSA_1 = (6434, ['somos uma grande', '*família'])
PAUSA_2 = ((6529, 6542), ['obrigado,', '*2026!'])
RAJADA_1 = [6660, 6661, 6662, 6663, 6664, 6665, 6667, 6668]   # coração com as mãos
RAJADA_2 = [6672, 6673, 6674, 6675, 6678, 6685, 6687, 6688]   # pai e filha na piscina

# poses na ordem em que foram fotografadas: (primeira, última, quantas fotos)
POSES = [
    (6277, 6281, 1), (6282, 6284, 1), (6285, 6292, 1), (6293, 6299, 1), (6303, 6310, 1), (6311, 6315, 1),
    (6316, 6319, 1), (6320, 6322, 1), (6323, 6327, 1), (6328, 6331, 2), (6332, 6337, 2), (6338, 6346, 2),
    (6347, 6353, 1), (6354, 6361, 2), (6362, 6376, 3), (6377, 6390, 3), (6391, 6396, 2), (6397, 6406, 2),
    (6407, 6420, 3), (6451, 6481, 2), (6482, 6487, 1), (6488, 6498, 2), (6499, 6501, 1),
    (6502, 6528, 5), (6546, 6551, 2), (6552, 6566, 2), (6567, 6587, 3), (6588, 6598, 2), (6599, 6606, 2),
    (6607, 6617, 2), (6618, 6626, 2), (6627, 6645, 4), (6646, 6659, 3),
]

# palavras na tela: (início, fim) em tempos desde o começo do vídeo; '*' = pílula branca em destaque
TEXTOS = [
    (0.6, 4, ['o melhor de 2026', '*em fotos']),
    (5, 13, ['um dia', '*inesquecível']),
    (16, 24, ['*time torrano']),
    (24, 32, ['equipe', '*campeã']),
    (32, 40, ['*união']),
    (40, 44, ['*gratidão']),
    (56, 64, ['quem trabalha junto', '*comemora junto']),
    (68, 76, ['cada um', '*faz a diferença']),
    (88, 96, ['que venha', '*2027!']),
    (100, 108, ['juntos somos', '*mais fortes']),
]

GIROS = [-3.2, 2.6, -1.8, 3.4, -2.6, 1.6, -3.6, 2.2]
DESLOCA = [-26, 30, -12, 22, -34, 14, 34, -18]


def medir(caminho):
    """(nitidez, brilho): variância do laplaciano no miolo da foto e luminância média."""
    im = Image.open(caminho)
    im.thumbnail((800, 800))
    g = np.asarray(im.convert('L'), dtype=np.float32)
    h, w = g.shape
    m = g[h // 6: h * 5 // 6, w // 6: w * 5 // 6]
    lap = m[1:-1, 1:-1] * 4 - m[:-2, 1:-1] - m[2:, 1:-1] - m[1:-1, :-2] - m[1:-1, 2:]
    return float(lap.var()), float(g.mean())


def clarear(im):
    """Fotos escuras (sob a tenda, no balanço à sombra) ganham uma correção de gama suave."""
    media = np.asarray(im.convert('L').resize((400, 400)), dtype=np.float32).mean()
    if media >= 100:
        return im
    gama = float(np.clip(np.log(112 / 255) / np.log(media / 255), 0.62, 1))
    lut = [round(255 * (i / 255) ** gama) for i in range(256)]
    return im.point(lut * 3)


def escolher(origem):
    existe = lambda n: os.path.exists(os.path.join(origem, f'_DSC{n}.jpg'))  # noqa: E731
    cache = {}

    def nit(n):
        # a mais nítida, desde que não esteja escura demais
        if n not in cache:
            nitid, brilho = medir(os.path.join(origem, f'_DSC{n}.jpg'))
            cache[n] = nitid if brilho >= 62 else nitid * 0.01
        return cache[n]

    def melhor(a, b):
        ns = [n for n in range(a, b + 1) if existe(n)]
        return max(ns, key=nit)

    normais = []
    for a, b, k in POSES:
        ns = [n for n in range(a, b + 1) if existe(n)]
        for pedaco in np.array_split(ns, k):
            normais.append(max(pedaco.tolist(), key=nit))
    p2 = melhor(*PAUSA_2[0])
    return normais, p2


def fotos_todos(origem):
    """As fotos da empresa inteira, sem cortar as laterais, em public/fotos/ (capa e "foto oficial" dos vídeos)."""
    os.makedirs(os.path.join(RAIZ, 'public/fotos'), exist_ok=True)
    for nome, num in TODOS.items():
        im = clarear(ImageOps.exif_transpose(Image.open(os.path.join(origem, f'_DSC{num}.jpg'))).convert('RGB'))
        im.thumbnail((2400, 2400), Image.LANCZOS)
        im.save(os.path.join(RAIZ, f'public/fotos/{nome}.jpg'), quality=92, optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--origem', required=True, help='pasta com as fotos _DSCxxxx.jpg baixadas do Drive')
    args = ap.parse_args()

    fotos_todos(args.origem)
    normais, pausa2 = escolher(args.origem)
    fila = iter(normais)

    # roteiro: (tempos, foto, tipo)
    R = []
    R.append((4, GANCHO, 'gancho'))
    R += [(n, next(fila), '') for n in [2, 2, 2, 2, 1, 1, 0.5, 0.5, 0.5, 0.5]]
    R.append((2, DROP_FOTO, 'drop'))
    R += [(n, next(fila), '') for n in [2, 2, 1, 1] * 4 + [1, 1]]
    R += [(0.5, n, 'rajada') for n in RAJADA_1]
    R.append((4, PAUSA_1[0], 'pausa'))
    R += [(n, next(fila), '') for n in [2, 2, 1, 1] * 4 + [1, 1, 1, 1]]
    R.append((4, pausa2, 'pausa'))
    R += [(n, next(fila), '') for n in [2, 2, 1, 1] * 4]
    R += [(0.5, n, 'rajada') for n in RAJADA_2]
    sobra = list(fila)
    assert not sobra, f'fotos sem lugar no roteiro: {sobra}'

    os.makedirs(os.path.join(RAIZ, 'public', DESTINO), exist_ok=True)
    fotos, t, drops, cliques = [], 0.0, [], []
    tamanhos = {}
    for i, (n, num, tipo) in enumerate(R):
        dur = n * TEMPO
        src = f'{DESTINO}/DSC{num}.jpg'
        saida = os.path.join(RAIZ, 'public', src)
        if num not in tamanhos:
            im = clarear(ImageOps.exif_transpose(Image.open(os.path.join(args.origem, f'_DSC{num}.jpg'))).convert('RGB'))
            im.thumbnail((1600, 1600), Image.LANCZOS)
            if not os.path.exists(saida):
                im.save(saida, quality=88, optimize=True)
            tamanhos[num] = im.size
        w, h = tamanhos[num]
        especial = tipo in ('gancho', 'pausa', 'drop')
        f = {
            'de': round(t, 3), 'ate': round(t + dur, 3), 'src': src, 'w': w, 'h': h,
            'giro': -1.4 if especial else GIROS[i % len(GIROS)],
            'dx': 0 if especial else DESLOCA[i % len(DESLOCA)],
        }
        if tipo in ('gancho', 'pausa'):
            f['segura'] = True
        fotos.append(f)
        if tipo == 'drop':
            drops.append(round(t, 3))
        if tipo in ('pausa', 'rajada', 'gancho'):
            cliques.append(round(t, 3))
        if tipo == 'pausa':
            drops.append(round(t + dur, 3))  # a música volta com tudo depois da pausa
        t += dur

    final_de = round(t, 3)
    assert abs(final_de - (FIM_DROP - M0)) < 0.02, (final_de, FIM_DROP - M0)
    fim = round(final_de + NARRACAO_ATRASO + NARRACAO_DUR + 0.9, 3)
    pausas = [f for f in fotos if f.get('segura') and f['de'] > 0]
    textos = [{'de': round(a * TEMPO, 3), 'ate': round(b * TEMPO, 3), 'linhas': ls} for a, b, ls in TEXTOS]
    textos += [
        {'de': pausas[0]['de'], 'ate': pausas[0]['ate'], 'linhas': PAUSA_1[1]},
        {'de': pausas[1]['de'], 'ate': pausas[1]['ate'], 'linhas': PAUSA_2[1]},
    ]
    textos.sort(key=lambda x: x['de'])
    dados = {
        'duracao': fim,
        'tempo': round(TEMPO, 6),
        'drops': drops,
        'cliques': cliques,
        'fotos': fotos,
        'textos': textos,
        'vinhetas': [final_de],
        'final': {
            'de': final_de,
            'ate': fim,
            'linhas': [
                {'t': 0.35, 's': 'A imobiliária campeã', 'grande': True},
                {'t': 0.8, 's': 'de todas as construtoras de Uberlândia'},
                {'t': 1.5, 's': '♥ Feliz 2027!', 'destaque': True},
            ],
        },
        'audio': 'audio/mix-fotos.wav',
        'som': {'musica_ini': round(M0, 3), 'narracao': round(final_de + NARRACAO_ATRASO, 3), 'drop': drops[0]},
    }
    with open(os.path.join(RAIZ, 'src/fotos_rapido.json'), 'w') as fh:
        json.dump(dados, fh, ensure_ascii=False, indent=1)
    print(f'fotos: {fim:.1f} s · {len(fotos)} fotos na tela ({len(tamanhos)} diferentes) · cartela em {final_de:.2f} s · drops {drops}')


if __name__ == '__main__':
    main()
