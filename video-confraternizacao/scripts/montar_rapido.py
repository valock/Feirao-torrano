#!/usr/bin/env python3
"""Monta src/rapido.json: o Reels rápido (~45 s), só imagens cortadas no ritmo da trilha.

Sem falas: trilha + narração ("Torrano, a imobiliária campeã…") no começo + palavras na tela.
A música entra 32 tempos antes do drop de 148,60 s e vai até o fim dela (178,1 s), então o
vídeo termina junto com a música. Cortes a cada 2 tempos na subida, a cada tempo no drop.

  compasso 0      foto do grupo emoldurada: "CONFRATERNIZAÇÃO 2026" (gancho)
  1–6            narração + "a imobiliária campeã…", "2026, um ano de recordes", "meta +30% superada"
  7              subida: um corte por tempo
  8–15  (drop)   festa, aplausos, braços pra cima: "equipe campeã", "união", "fé e parceria", "gratidão"
  16–17          as duas fotos oficiais com flash: "somos uma grande família"
  18–20          família: o avô, a menina, os abraços: "obrigado, 2026!", "vambora, 2027!"
  21–23          cartela final com a logo, no último compasso da música
"""
import json
import os

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
TEMPO = 60 / 130            # 130 BPM
COMP = 4 * TEMPO            # compasso
DROP = 148.60               # drop da trilha
M0 = DROP - 32 * TEMPO      # a música começa 8 compassos antes do drop
FIM_MUSICA = 178.13         # onde a trilha acaba
NARRACAO_DUR = 5.84
N_PALAVRAS = {'imobiliária': 0.86, 'construtoras': 2.72}

# momentos do vídeo-base (s no confra.mp4) e foco do zoom (x, y de 0 a 1)
V = {
    'flavio': (33.6, .45, .35), 'festa_verm': (37.7, .4, .45), 'rosa_braco': (38.6, .5, .38), 'braco_homem': (39.5, .5, .35),
    'festa_40': (40.4, .5, .5), 'aplauso_verm': (42.6, .4, .35), 'aplauso_44': (43.6, .4, .35), 'festa_52': (51.6, .5, .4),
    'festa_53': (52.5, .5, .4), 'festa_grito': (53.5, .5, .5), 'danca': (55.6, .5, .4), 'aplauso_57': (56.7, .5, .4),
    'menina_118': (117.6, .65, .6), 'menina_156': (155.6, .6, .55), 'flavio_menina': (253.6, .6, .35), 'flavio_menina2': (269.6, .6, .3),
    'rabelo_braco': (281.7, .45, .33), 'rabelo_braco2': (289.6, .5, .3), 'verde_menina': (295.6, .5, .5), 'verde_braco': (369.6, .4, .3),
    'aplauso_mao': (381.5, .5, .35), 'verm_braco': (401.6, .6, .3), 'aplauso_branco': (437.6, .5, .35), 'preta_gesto': (443.6, .4, .3),
    'preta_452': (451.6, .4, .3), 'preta_526': (525.6, .4, .3), 'braco_540': (540.4, .5, .3), 'braco_541': (541.5, .5, .3),
    'verde_aplauso': (543.6, .4, .3), 'aplausos': (600.3, .5, .35), 'aplausos_609': (609.3, .4, .35), 'danca_menina': (614.8, .5, .5),
    'danca_menina2': (616.1, .5, .5), 'senhora': (618.0, .5, .4), 'vovo': (626.1, .4, .35), 'vovo_braco': (628.0, .35, .3),
    'menina_colo': (629.8, .4, .4), 'festa_rosa': (632.7, .5, .45), 'festa_634': (633.7, .5, .5), 'abraco_vovo': (635.9, .4, .3),
}
# recortes 9:16 das fotos oficiais (1600×1200): x, y, largura (altura = largura·16/9)
F = {
    'g2_esq': ('fotos/grupo-2.jpg', 0, 0, 675), 'g2_meio': ('fotos/grupo-2.jpg', 460, 0, 675), 'g2_dir': ('fotos/grupo-2.jpg', 925, 0, 675),
    'g2_menina': ('fotos/grupo-2.jpg', 855, 360, 450), 'g2_painel': ('fotos/grupo-2.jpg', 695, 40, 450), 'g2_mulheres': ('fotos/grupo-2.jpg', 75, 200, 450),
    'g2_deitados': ('fotos/grupo-2.jpg', 595, 400, 450), 'g2_bracos': ('fotos/grupo-2.jpg', 1150, 0, 450),
    'g1_meio': ('fotos/grupo-1.jpg', 460, 0, 675), 'g1_menina': ('fotos/grupo-1.jpg', 855, 360, 450),
}

# roteiro: (tempos, tomada) em sequência; 'moldura' = foto inteira emoldurada
ROTEIRO = (
    [(4, 'moldura:gancho')]
    + [(2, k) for k in ['flavio', 'festa_verm', 'aplausos', 'g2_meio', 'flavio_menina', 'aplauso_verm',
                        'rabelo_braco', 'g2_painel', 'preta_gesto', 'verm_braco', 'braco_540', 'rabelo_braco2']]
    + [(1, k) for k in ['braco_homem', 'verde_aplauso', 'g2_bracos', 'festa_grito']]
    # drop
    + [(1, k) for k in ['rosa_braco', 'festa_52', 'g2_dir', 'danca', 'braco_541', 'festa_rosa', 'aplauso_mao', 'festa_53']]
    + [(2, k) for k in ['aplauso_44', 'g2_esq', 'aplausos_609', 'verde_menina', 'preta_452', 'verde_braco', 'g2_deitados', 'aplauso_branco']]
    + [(1, k) for k in ['aplauso_57', 'festa_634', 'preta_526', 'g2_mulheres', 'festa_40', 'menina_118', 'flavio_menina2', 'g1_meio']]
    + [(8, 'fotos')]
    + [(1, k) for k in ['danca_menina', 'vovo', 'danca_menina2', 'g2_menina', 'vovo_braco', 'menina_colo', 'senhora', 'menina_156',
                        'rosa_braco', 'g1_menina', 'festa_rosa', 'abraco_vovo']]
)

# palavras na tela: (compasso inicial, compasso final, linhas). Linha com '*' sai em destaque (pílula vermelha).
TEXTOS = [
    (4.35, 6, ['2026', '*um ano de recordes']),
    (6, 8, ['meta +30%', '*superada ✓']),
    (8, 10, ['equipe', '*campeã']),
    (10, 12, ['*união']),
    (12, 14, ['fé e', '*parceria']),
    (14, 16, ['*gratidão']),
    (18, 20, ['obrigado,', '*2026!']),
    (20, 21, ['vambora,', '*2027!']),
]


def main():
    t = 0.0
    tomadas, moldura, fotos = [], None, None
    for i, (n, k) in enumerate(ROTEIRO):
        dur = n * TEMPO
        de, ate = round(t, 3), round(t + dur, 3)
        if k == 'moldura:gancho':
            moldura = {'de': de, 'ate': ate, 'src': 'fotos/todos-acenando.jpg', 'linhas': ['Confraternização', '2026']}
        elif k == 'fotos':
            fotos = {'de': de, 'ate': ate, 'troca': round(t + dur / 2, 3), 'srcs': ['fotos/todos-posada.jpg', 'fotos/todos-acenando.jpg']}
        elif k in V:
            src, fx, fy = V[k]
            # alterna zoom entrando e saindo; nos cortes de 1 tempo, um "soco" que assenta
            if n == 1:
                z = [[0, 1.26, fx, fy], [dur, 1.12, fx, fy]] if i % 2 else [[0, 1.08, fx, fy], [dur, 1.2, fx, fy]]
            else:
                z = [[0, 1.06, fx, fy], [dur, 1.2, fx, fy]] if i % 2 else [[0, 1.22, fx, fy], [dur, 1.08, fx, fy]]
            tomadas.append({'tipo': 'video', 'de': de, 'ate': ate, 'src': src, 'zoom': [[round(a, 3), b, c, d] for a, b, c, d in z]})
        else:
            img, x, y, w = F[k]
            h = w * 16 / 9
            # Ken Burns: aproxima 8% ou afasta, alternando
            a = [x, y, w]
            b = [x + w * 0.04, y + h * 0.04, w * 0.92]
            ini, fim = (a, b) if i % 2 else (b, a)
            tomadas.append({'tipo': 'foto', 'de': de, 'ate': ate, 'src': img, 'de_crop': [round(v, 1) for v in ini], 'ate_crop': [round(v, 1) for v in fim]})
        t += dur
    final_de = round(t, 3)
    fim = round(FIM_MUSICA - M0 + 0.3, 3)
    n0 = COMP  # a narração entra no 2º compasso
    textos = [
        {'de': round(n0 - 0.05, 3), 'ate': round(n0 + N_PALAVRAS['imobiliária'] - 0.05, 3), 'logo': True, 'linhas': []},
        {'de': round(n0 + N_PALAVRAS['imobiliária'] - 0.05, 3), 'ate': round(n0 + N_PALAVRAS['construtoras'] - 0.1, 3), 'linhas': ['a imobiliária', '*campeã']},
        {'de': round(n0 + N_PALAVRAS['construtoras'] - 0.1, 3), 'ate': round(4.35 * COMP, 3), 'linhas': ['de todas as', '*construtoras', 'de Uberlândia']},
    ] + [{'de': round(a * COMP, 3), 'ate': round(b * COMP, 3), 'linhas': ls} for a, b, ls in TEXTOS]
    ed = {
        'fps': FPS,
        'duracao': fim,
        'tempo': round(TEMPO, 6),
        'drop': round(DROP - M0, 3),
        'moldura': moldura,
        'tomadas': tomadas,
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
        'audio': 'audio/mix-rapido.wav',
        'som': {'musica_ini': round(M0, 3), 'narracao': round(n0, 3), 'drop': round(DROP - M0, 3)},
    }
    with open(os.path.join(RAIZ, 'src/rapido.json'), 'w') as f:
        json.dump(ed, f, ensure_ascii=False, indent=1)
    print(f'rapido: {fim:.1f} s · {len(tomadas)} tomadas · cartela em {final_de:.2f} s · drop em {DROP - M0:.2f} s')


if __name__ == '__main__':
    main()
