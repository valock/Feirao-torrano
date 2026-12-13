#!/usr/bin/env python3
"""
Monta src/edicao.json: os cortes, zooms, legendas, gráficos, vinhetas e narração das duas
versões (Reels de destaques e Completo), a partir das transcrições do Whisper
(dados/transcricao/<parte>.json) e dos tempos do vídeo-base (out/tmp/p*.n, gerados por
scripts/preparar_videos.sh).

Os cortes são escritos em tempo de cada gravação ("parte" 0–5, na ordem filmada) e
encaixados nas palavras: o corte começa um pouco antes da primeira palavra e termina um
pouco depois da última. As legendas saem das mesmas palavras, com as correções de
grafia abaixo e os palavrões mascarados (e com "bip" no áudio).

Uso: python3 scripts/montar_edicao.py
"""
import json
import os
import re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
PARTES = ['3a18ca86', 'c79734d6', '7e370d5a', '4dcdac5b', '4963bac0', '54e6ecc2']
# pedaços do vídeo-base por gravação (preparar_videos.sh divide as partes 2 e 3 no celular deitado)
PEDACOS = [['p1'], ['p2a', 'p2b'], ['p3a', 'p3b'], ['p4'], ['p5'], ['p6']]
# trecho em que o celular está deitado (tempo da gravação), para o enquadramento do zoom
DEITADO = {1: (69.0, 999), 2: (0, 7.0)}

# Narração (ElevenLabs, voz David): "Torrano, a imobiliária campeã de todas as construtoras de Uberlândia."
NARRACAO_DUR = 5.84
N_INTEIRA = (0.0, 5.84)
N_CAMPEA = (0.0, 2.50)  # "Torrano, a imobiliária campeã" (pausa natural em 2,46–2,72 s)
N_PALAVRAS = {'imobiliária': 0.86, 'construtoras': 2.72}

# Trilha: 130 BPM, "drops" em 59,98 s e 148,60 s. A cartela final cai no drop de 148,60 s.
MUSICA_DROP_FINAL = 148.60

# ---------------------------------------------------------------- legendas: grafia e palavrões
CORRECOES = [
    # (parte, palavra original, nova) — parte None vale para todas
    (None, 'Torrana', 'Torrano'), (None, 'Torrana,', 'Torrano,'), (None, 'torrando', 'a Torrano'),
    (None, 'Sinduscol.', 'Sinduscon.'), (None, 'Palavinha', 'Palavrinha'), (None, 'salvatoria.', 'sabedoria.'),
    (None, 'mobiliária,', 'imobiliária,'), (None, 'Cês', 'Vocês'), (None, 'continua,', 'continue,'),
    (0, 'dê', 'dá'), (None, '%', '%'), (5, 'Lequim,', 'Lequinho,'),
]
JUNTAR = {'%'}  # vira sufixo da palavra anterior (30 % → 30%)
PALAVRAO = re.compile(r'(caralh|fod[ae]|porra|pariu|merda|put[ao])', re.I)


def mascara(w):
    m = re.match(r'^(\W*)(\w)(\w*)(\W*)$', w)
    if not m:
        return w
    return m.group(1) + m.group(2) + '*' * len(m.group(3)) + m.group(4)


def carregar_palavras():
    partes = []
    for i, pid in enumerate(PARTES):
        d = json.load(open(os.path.join(RAIZ, 'dados/transcricao', f'{pid}.json')))
        ws = []
        ws_raw = []
        todas = [w for s in d for w in s['words']]
        for s in d:
            for w in s['words']:
                txt = w['w'].strip()
                for p, a, b in CORRECOES:
                    if (p is None or p == i) and txt == a:
                        txt = b
                t0, t1 = w['s'], w['e']
                ws_raw.append((t0, t1))
                if (txt in JUNTAR or txt.startswith('-')) and ws:
                    ws[-1]['w'] += txt
                    ws[-1]['t1'] = t1
                    continue
                ws.append({'t0': round(t0, 3), 't1': round(t1, 3), 'w': txt, 'p': w['p']})
        # o Whisper às vezes estica uma palavra por cima de um silêncio (aplausos, risadas).
        # Se ela encosta na palavra seguinte, o começo é que está errado (puxa o começo);
        # senão, o fim é que foi esticado (corta o fim).
        for k, w in enumerate(ws):
            if w['t1'] - w['t0'] > 0.8:
                prox = ws[k + 1]['t0'] if k + 1 < len(ws) else None
                if prox is not None and prox - w['t1'] < 0.1:
                    w['t0'] = round(w['t1'] - 0.55, 3)
                else:
                    w['t1'] = round(w['t0'] + 0.6, 3)
        partes.append(ws)
    return partes


def offsets():
    """Começo de cada gravação no vídeo-base (s), somando os quadros dos pedaços."""
    n = {}
    for f in os.listdir(os.path.join(RAIZ, 'out/tmp')):
        if f.endswith('.n'):
            nome, q = open(os.path.join(RAIZ, 'out/tmp', f)).read().split()
            n[nome] = int(q)
    off, acc = [], 0
    for ped in PEDACOS:
        off.append(acc / FPS)
        acc += sum(n[p] for p in ped)
    return off, acc / FPS


PALAVRAS = carregar_palavras()
OFF, MASTER_DUR = offsets()


def encaixar(parte, a, b, antes=0.14, depois=0.16):
    """Encaixa o trecho [a, b] (tempo da gravação) nas palavras: devolve (t0, t1, palavras)."""
    ws = [w for w in PALAVRAS[parte] if w['t0'] >= a - 0.06 and w['t0'] < b + 0.12]
    if not ws:
        raise SystemExit(f'sem palavras em parte {parte} [{a}, {b}]')
    fim = min(ws[-1]['t1'], ws[-1]['t0'] + 0.75)
    return max(0.0, ws[0]['t0'] - antes), fim + depois, ws


# ---------------------------------------------------------------- zoom
SOCO = re.compile(r'^(superou|dono|explodir|alicerces?|vambora|família|pessoas|amo|bala|diferença|união|2027|honrar|abençoados|gratidão|fantástico|cola|forte)\W*$', re.I)


def zoom_corte(dur, k, foco, punch_ts, longo=False):
    """Keyframes [t, escala, fx, fy]: alterna plano aberto / fechado a cada corte (disfarça o
    jump cut), com um leve movimento contínuo e um "soco" de zoom nas palavras fortes."""
    fx, fy = foco
    if k % 2 == 0:
        s0, s1 = 1.05, 1.13
    else:
        s0, s1 = 1.24, 1.16
    kf = [[0.0, s0], [dur, s1]]
    if longo:
        # corte longo (versão completa): troca de enquadramento a cada ~7 s, em transição suave
        niveis = [1.06, 1.2, 1.1, 1.27]
        kf = [[0.0, niveis[k % 4]]]
        t, j = 0.0, k
        while t + 7.5 < dur:
            t += 7.0
            j += 1
            kf.append([t, kf[-1][1]])
            kf.append([t + 0.7, niveis[j % 4]])
        kf.append([dur, kf[-1][1] + 0.03])
    def escala_em(t):
        for (ta, sa), (tb, sb) in zip(kf, kf[1:]):
            if ta <= t <= tb:
                return sa + (sb - sa) * ((t - ta) / (tb - ta) if tb > ta else 0)
        return kf[-1][1]
    ultimo = -9
    for t in punch_ts:
        if t - ultimo < 2.5 or t < 0.3 or t > dur - 0.4:
            continue
        ultimo = t
        s = escala_em(t)
        kf = [x for x in kf if not (t - 0.02 < x[0] < t + 1.2)]
        kf += [[t - 0.01, s], [t + 0.18, s + 0.11], [t + 1.1, s + 0.09]]
        kf.sort(key=lambda x: x[0])
    # keyframes estritamente crescentes e dentro do corte (o interpolate do Remotion exige)
    limpo = []
    for t, s in sorted(kf, key=lambda x: x[0]):
        t = min(max(t, 0.0), dur)
        if limpo and t <= limpo[-1][0] + 0.01:
            continue
        limpo.append([t, s])
    return [[round(t, 3), round(s, 4), fx, fy] for t, s in limpo]


# ---------------------------------------------------------------- legendas em páginas
def paginar(palavras):
    """Agrupa as palavras (já em tempo do vídeo) em páginas de 1–3 palavras (até ~16 letras)."""
    pags, atual = [], []
    for i, w in enumerate(palavras):
        if atual:
            ant = atual[-1]
            txt = ' '.join(x['w'] for x in atual + [w])
            quebra = (
                w['t0'] - ant['t1'] > 0.35
                or re.search(r'[.?!,]$', ant['w'])
                or len(atual) >= 3
                or len(txt) > 17
                or w.get('corte') != ant.get('corte')
            )
            if quebra:
                pags.append(atual)
                atual = []
        atual.append(w)
    if atual:
        pags.append(atual)
    out = []
    for i, p in enumerate(pags):
        de = p[0]['t0'] - 0.04
        ate = p[-1]['t1'] + 0.35
        if i + 1 < len(pags):
            ate = min(ate, pags[i + 1][0]['t0'] - 0.04)
        if p[-1].get('fim_corte') is not None:
            ate = min(ate, p[-1]['fim_corte'])
        out.append({'de': round(de, 3), 'ate': round(max(ate, de + 0.25), 3), 'palavras': [{'t0': round(x['t0'], 3), 't1': round(x['t1'], 3), 'w': x['w']} for x in p]})
    return out


# ---------------------------------------------------------------- montagem de uma versão
def montar(seq, nome, longo=False):
    t = 0.0
    clips, marcas, vinhetas, graficos, legendas_w, falas, bips, narracoes = [], [], [], [], [], [], [], []
    final = None
    fotos = None
    nc = 0  # contador de cortes para alternar zoom
    ultimo_era_bloco = False
    for item in seq:
        tipo = item['tipo']
        if tipo == 'marca':
            dur = item['dur']
            n0, n1 = item['narracao']
            ini = t + item.get('atraso', 0.35)
            narracoes.append({'de': round(ini, 3), 'ini': n0, 'fim': n1})
            linhas = [{'t': round(ini - t + N_PALAVRAS['imobiliária'] - 0.05, 3), 's': 'A imobiliária campeã', 'grande': True}]
            if n1 > 3:
                linhas.append({'t': round(ini - t + N_PALAVRAS['construtoras'] - 0.1, 3), 's': 'de todas as construtoras de Uberlândia'})
            src = OFF[item['broll'][0]] + item['broll'][1]
            marcas.append({'de': round(t, 3), 'ate': round(t + dur, 3), 'src': round(src, 3), 'linhas': linhas})
            if ultimo_era_bloco:
                vinhetas.append(round(t, 3))
            t += dur
            ultimo_era_bloco = True  # a marca também sai com vinheta
            continue
        if tipo == 'fotos':
            # "foto oficial": flash de câmera logo após a última fala, a foto posada e, no 2º
            # clique, a foto comemorando; a trilha sobe na virada para o drop da cartela
            dur = item['dur']
            fotos = {'de': round(t, 3), 'ate': round(t + dur, 3), 'troca': round(t + dur * 0.48, 3),
                     'srcs': ['fotos/todos-posada.jpg', 'fotos/todos-acenando.jpg']}
            t += dur
            ultimo_era_bloco = False
            continue
        if tipo == 'final':
            dur = item['dur']
            ini = t + 0.45
            narracoes.append({'de': round(ini, 3), 'ini': N_INTEIRA[0], 'fim': N_INTEIRA[1]})
            linhas = [
                {'t': round(0.45 + N_PALAVRAS['imobiliária'] - 0.05, 3), 's': 'A imobiliária campeã', 'grande': True},
                {'t': round(0.45 + N_PALAVRAS['construtoras'] - 0.1, 3), 's': 'de todas as construtoras de Uberlândia'},
                {'t': round(0.45 + NARRACAO_DUR + 0.2, 3), 's': 'Obrigado, 2026. Vambora, 2027!', 'destaque': True},
            ]
            final = {'de': round(t, 3), 'ate': round(t + dur, 3), 'linhas': linhas}
            vinhetas.append(round(t, 3))
            t += dur
            continue
        # bloco de falas
        if ultimo_era_bloco:
            vinhetas.append(round(t, 3))
        inicio_bloco = t
        cortes = item['cortes']
        for ci, corte in enumerate(cortes):
            parte, a, b = corte[:3]
            # 4º valor opcional: a imagem vem um pouco depois do som (J-cut), para fugir de
            # um quadro ruim (ex.: o celular ainda girando) sem mexer na fala
            desloc_video = corte[3] if len(corte) > 3 else 0.0
            t0, t1, ws = encaixar(parte, a, b)
            if ci == 0:
                t0 = max(0.0, t0 - item.get('folga_ini', 0.35))
            if ci == len(cortes) - 1:
                t1 = t1 + item.get('folga_fim', 0.35)
            dur = t1 - t0
            src = OFF[parte] + t0
            de_corte = t
            # palavras em tempo do vídeo
            punch = []
            for w in ws:
                pw = {'t0': de_corte + (w['t0'] - t0), 't1': de_corte + (min(w['t1'], w['t0'] + 0.9) - t0), 'w': w['w'], 'corte': nc, 'fim_corte': de_corte + dur, 'parte': parte, 'src_t': w['t0']}
                if PALAVRAO.search(w['w']):
                    bips.append({'de': round(pw['t0'] - 0.02, 3), 'ate': round(pw['t1'] + 0.02, 3)})
                    pw['w'] = mascara(w['w'])
                legendas_w.append(pw)
                if SOCO.match(w['w']):
                    punch.append(w['t0'] - t0)
            dz = DEITADO.get(parte)
            deitado = dz is not None and dz[0] <= t0 < dz[1]
            foco = item.get('foco_deitado', (0.5, 0.42)) if deitado else item['foco']
            zk = zoom_corte(dur, nc, foco, punch, longo=longo and dur > 9)
            clips.append({'de': round(de_corte, 3), 'ate': round(de_corte + dur, 3), 'src': round(src + desloc_video, 3), 'zoom': zk, **({'deitado': True} if deitado else {})})
            falas.append({'de': round(de_corte, 3), 'ate': round(de_corte + dur, 3), 'src': round(src, 3), 'bloco': len([1 for x in seq[: seq.index(item)] if x['tipo'] == 'bloco'])})
            t += dur
            nc += 1
        if item.get('capitulo'):
            graficos.append({'tipo': 'capitulo', 'de': round(inicio_bloco + 0.55, 3), 'ate': round(inicio_bloco + 3.4, 3), 'texto': item['capitulo']})
        for g in item.get('graficos', []):
            g = dict(g)
            # tempos dos gráficos: palavra-âncora (parte, palavra, perto de) → tempo do vídeo
            def ancora(spec):
                """[parte, começo da palavra, tempo aproximado na gravação] → tempo no vídeo."""
                parte, palavra, perto = spec
                cands = [w for w in legendas_w if w['parte'] == parte and w['w'].lower().lstrip('¿').startswith(palavra.lower())]
                if not cands:
                    raise SystemExit(f'âncora não achada: {spec}')
                return min(cands, key=lambda w: abs(w['src_t'] - perto))['t0']
            for k in ('de', 'ate', 'supera'):
                if isinstance(g.get(k), list):
                    g[k] = round(ancora(g[k]), 3)
            if g.get('de') == 'bloco':
                g['de'] = round(inicio_bloco + (0.0 if inicio_bloco == 0 else 0.2), 3)  # no 1º quadro: vira a capa
            if g.get('ate') == 'bloco':
                g['ate'] = round(t - 0.5, 3)
            graficos.append(g)
        ultimo_era_bloco = True
    dur_total = round(t, 3)
    # legendas não aparecem por baixo das vinhetas
    paginas = paginar(legendas_w)
    for vt in vinhetas:
        for p in paginas:
            if p['de'] < vt + 0.4 and p['ate'] > vt - 0.4:
                if p['de'] < vt - 0.4:
                    p['ate'] = min(p['ate'], round(vt - 0.4, 3))
                else:
                    p['de'] = max(p['de'], round(vt + 0.4, 3))
    paginas = [p for p in paginas if p['ate'] - p['de'] >= 0.12]
    # trilha: posição da música para cada instante (a cartela final cai no drop)
    return {
        'duracao': dur_total,
        'audio': f'audio/mix-{nome}.wav',
        'clips': clips,
        'marcas': marcas,
        'vinhetas': vinhetas,
        'legendas': paginas,
        'graficos': graficos,
        'final': final,
        **({'fotos': fotos} if fotos else {}),
        # usado só pelo gerar_audio.py
        'som': {'falas': falas, 'bips': bips, 'narracoes': narracoes, 'drop_final': MUSICA_DROP_FINAL},
    }


# ---------------------------------------------------------------- roteiro: REELS (~90 s)
# parte: 0=3a18 (Flávio; festa) 1=c797 (Rabelo) 2=7e37 (Rabelo; gestor de camisa verde)
#        3=4dcd (gestor verde; gestora de vermelho) 4=4963 (gestor de camisa preta) 5=54e6 (comercial; encerramento)
FOCO = {
    'flavio': (0.6, 0.27),
    'rabelo': (0.36, 0.3),
    'verde': (0.4, 0.3),
    'vermelho': (0.45, 0.32),
    'preta': (0.42, 0.24),
    'encerra': (0.55, 0.3),
    'comercial': (0.5, 0.3),
}

REELS = [
    {'tipo': 'bloco', 'foco': FOCO['rabelo'], 'folga_ini': 0.1, 'folga_fim': 0.8, 'cortes': [(2, 7.40, 8.4, 0.75), (2, 11.66, 17.9)],
     'graficos': [{'tipo': 'meta', 'de': 'bloco', 'ate': 'bloco', 'supera': [2, 'superou', 17.72]}]},
    {'tipo': 'marca', 'dur': 3.4, 'narracao': N_CAMPEA, 'broll': (0, 38.2)},
    {'tipo': 'bloco', 'capitulo': 'Mercado econômico 2027', 'foco': FOCO['flavio'],
     'cortes': [(0, 5.17, 8.3), (0, 15.61, 17.3), (0, 17.85, 21.5), (0, 30.21, 37.0)]},
    {'tipo': 'bloco', 'capitulo': 'A base de tudo', 'foco': FOCO['preta'],
     'cortes': [(4, 56.97, 61.5), (4, 66.25, 67.5), (4, 69.15, 70.6), (4, 95.29, 98.2), (4, 100.93, 101.3)]},
    {'tipo': 'bloco', 'capitulo': 'União', 'foco': FOCO['vermelho'], 'cortes': [(3, 74.02, 78.3), (3, 99.88, 105.3)]},
    {'tipo': 'bloco', 'foco': FOCO['comercial'], 'cortes': [(5, 5.64, 9.3)], 'folga_fim': 0.7,
     'graficos': [{'tipo': 'numero', 'de': [5, 'hoje', 7.0], 'ate': 'bloco', 'grande': '20', 'linha1': 'vendas', 'linha2': 'até o dia 12'}]},
    {'tipo': 'bloco', 'capitulo': 'Família Torrano', 'foco': FOCO['encerra'],
     'cortes': [(5, 38.27, 40.9), (5, 45.01, 55.4), (5, 89.68, 94.3)], 'folga_fim': 0.6},
    {'tipo': 'fotos', 'dur': 5.4},
    {'tipo': 'final', 'dur': 9.0},
]

# ---------------------------------------------------------------- roteiro: COMPLETO (todas as falas)
# Trechos tirados: palavrões soltos e brincadeiras paralelas, silêncios longos (aplausos),
# frases que o áudio não deixa entender com segurança e as falas sobre a concorrência
# ("tá cheio de gente querendo vender econômico, eles não sabem vender" e "o econômico tem dono").
COMPLETO = [
    {'tipo': 'marca', 'dur': 6.6, 'narracao': N_INTEIRA, 'broll': (0, 38.2)},
    {'tipo': 'bloco', 'capitulo': 'Mercado econômico 2027', 'foco': FOCO['flavio'],
     'cortes': [(0, 0.21, 8.3), (0, 15.61, 21.6), (0, 23.19, 25.7), (0, 27.77, 29.6), (0, 30.21, 38.4)]},
    {'tipo': 'bloco', 'capitulo': 'Gratidão', 'foco': FOCO['rabelo'], 'foco_deitado': (0.5, 0.42),
     'cortes': [(0, 62.9, 67.7), (0, 69.03, 80.5), (0, 88.47, 101.0), (0, 101.2, 102.6), (0, 105.33, 105.9), (1, 0.0, 7.7), (1, 9.36, 23.4),
                (1, 24.06, 39.9), (1, 41.18, 41.4), (1, 42.84, 47.4), (1, 52.39, 59.3), (1, 60.19, 66.9), (1, 67.73, 84.7), (1, 85.87, 88.5)]},
    {'tipo': 'bloco', 'capitulo': '2026 em números', 'foco': FOCO['rabelo'], 'foco_deitado': (0.5, 0.42),
     'cortes': [(2, 3.30, 8.4), (2, 11.66, 17.9), (2, 19.36, 25.6), (2, 34.82, 37.7), (2, 39.00, 51.7), (2, 52.14, 67.1), (2, 67.68, 78.3)],
     'graficos': [{'tipo': 'meta', 'de': [2, 'cresceria', 12.02], 'ate': [2, 'Só', 19.36], 'supera': [2, 'superou', 17.72]}]},
    {'tipo': 'marca', 'dur': 3.4, 'narracao': N_CAMPEA, 'broll': (0, 52.6)},
    {'tipo': 'bloco', 'capitulo': 'Fé e parceria', 'foco': FOCO['verde'],
     'cortes': [(2, 91.96, 97.3), (2, 98.84, 102.5), (2, 103.22, 105.5), (3, 1.04, 16.8), (3, 20.14, 31.3), (3, 34.34, 38.1), (3, 44.18, 50.7)]},
    {'tipo': 'bloco', 'capitulo': 'Superação', 'foco': FOCO['vermelho'],
     'cortes': [(3, 68.66, 73.0), (3, 74.02, 79.7), (3, 80.70, 82.3), (3, 91.84, 97.5), (3, 98.06, 99.5), (3, 99.88, 105.3), (4, 0.0, 3.8)]},
    {'tipo': 'bloco', 'capitulo': 'A base de tudo', 'foco': FOCO['preta'],
     'cortes': [(4, 31.37, 32.3), (4, 33.35, 35.7), (4, 37.47, 48.4), (4, 48.45, 56.5), (4, 56.97, 61.5), (4, 63.21, 65.5), (4, 66.25, 67.5),
                (4, 69.15, 70.6), (4, 80.71, 94.9), (4, 95.29, 101.3), (5, 0.34, 4.2)]},
    {'tipo': 'bloco', 'foco': FOCO['comercial'], 'cortes': [(5, 5.64, 9.3), (5, 12.81, 15.2)],
     'graficos': [{'tipo': 'numero', 'de': [5, '20', 8.14], 'ate': [5, 'vambora', 15.03], 'grande': '20', 'linha1': 'vendas', 'linha2': 'até o dia 12'}]},
    {'tipo': 'bloco', 'capitulo': 'Família Torrano', 'foco': FOCO['encerra'],
     'cortes': [(5, 17.35, 18.6), (5, 21.85, 26.4), (5, 26.51, 34.2), (5, 35.95, 38.0), (5, 38.27, 40.9), (5, 41.31, 42.8), (5, 45.01, 55.4),
                (5, 56.81, 63.9), (5, 64.11, 65.5), (5, 73.96, 76.4), (5, 77.98, 89.1), (5, 89.68, 94.3)], 'folga_fim': 0.8},
    {'tipo': 'fotos', 'dur': 6.4},
    {'tipo': 'final', 'dur': 9.0},
]


def main():
    ed = {'fps': FPS, 'master': {'duracao': round(MASTER_DUR, 3), 'offsets': [round(o, 3) for o in OFF]},
          'versoes': {'reels': montar(REELS, 'reels'), 'completo': montar(COMPLETO, 'completo', longo=True)}}
    with open(os.path.join(RAIZ, 'src/edicao.json'), 'w') as f:
        json.dump(ed, f, ensure_ascii=False, indent=1)
    for k, v in ed['versoes'].items():
        print(f"{k}: {v['duracao']:.1f} s · {len(v['clips'])} cortes · {len(v['legendas'])} legendas · {len(v['vinhetas'])} vinhetas · {len(v['som']['bips'])} bips")


if __name__ == '__main__':
    main()
