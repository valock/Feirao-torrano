#!/usr/bin/env python3
"""
Transcreve as 6 gravações (e a narração) com o Whisper large-v3-turbo (faster-whisper),
com tempo por palavra, para dados/transcricao/<id>.json. É daí que saem as legendas.

Uso: pip install faster-whisper
     python3 scripts/transcrever.py <video1.mov> ... <video6.mov> --narracao narracao.mp3
(o nome de cada saída é o começo do nome do arquivo, até o primeiro "-")
"""
import argparse
import json
import os
import subprocess

import numpy as np
from faster_whisper import WhisperModel

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTEXTO = ('Confraternização da Torrano Negócios Imobiliários, Uberlândia. Feirão, cheque moradia, MRV, '
            'mercado econômico, 2026, 2027. Vambora!')


def audio16k(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('videos', nargs='+')
    ap.add_argument('--narracao')
    args = ap.parse_args()
    out = os.path.join(RAIZ, 'dados/transcricao')
    os.makedirs(out, exist_ok=True)
    m = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
    itens = [(v, os.path.basename(v).split('-')[0]) for v in args.videos]
    if args.narracao:
        itens.append((args.narracao, 'narracao'))
    for path, nome in itens:
        segs, _ = m.transcribe(audio16k(path), language='pt', word_timestamps=True, vad_filter=True, initial_prompt=CONTEXTO, beam_size=5)
        res = [{'start': s.start, 'end': s.end, 'text': s.text,
                'words': [{'s': w.start, 'e': w.end, 'w': w.word, 'p': w.probability} for w in (s.words or [])]} for s in segs]
        json.dump(res, open(os.path.join(out, f'{nome}.json'), 'w'), ensure_ascii=False, indent=1)
        print(nome, len(res), 'frases')


if __name__ == '__main__':
    main()
