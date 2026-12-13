import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Final} from './components/Final';
import {Logo} from './components/Logo';
import {Vinheta} from './components/Vinheta';
import {loadFonts} from './fonts';
import dados from './fotos_rapido.json';
import {C, FONT, FPS, type Linha} from './theme';

/**
 * Reels de fotos: as fotos profissionais da festa, uma a uma, no tempo da trilha.
 * Cada foto cai sobre a anterior como uma pilha de fotos impressas. Roteiro em
 * src/fotos_rapido.json (scripts/montar_fotos.py).
 */
type Foto = {de: number; ate: number; src: string; w: number; h: number; giro: number; dx: number; segura?: boolean};
type Texto = {de: number; ate: number; linhas: string[]};
type Dados = {
  duracao: number;
  tempo: number;
  drops: number[];
  cliques: number[];
  fotos: Foto[];
  textos: Texto[];
  vinhetas: number[];
  final: {de: number; ate: number; linhas: Linha[]};
  audio: string;
};
export const FOTOS = dados as unknown as Dados;

const LARG = 1000; // largura máxima da foto (sem a borda)
const ALT = 1180; // altura máxima

const tamanho = (f: Foto) => {
  const k = Math.min(LARG / f.w, ALT / f.h);
  return {w: f.w * k, h: f.h * k};
};

/** Uma foto impressa: borda branca, sombra, e um leve zoom enquanto está no topo. */
const Impressa: React.FC<{f: Foto; idade: number; frame: number}> = ({f, idade, frame}) => {
  const {w, h} = tamanho(f);
  const dur = (f.ate - f.de) * FPS;
  // idade 0 = foto do topo (entrando); 1, 2 = já pousadas embaixo
  const entra = idade === 0 ? spring({frame, fps: FPS, config: {damping: 16, stiffness: 420, mass: 0.5}}) : 1;
  const kb = idade === 0 ? interpolate(frame, [0, Math.max(dur, 8)], [1, f.segura ? 1.05 : 1.03]) : 1; // a foto inteira cresce, sem cortar as bordas
  const escala = interpolate(entra, [0, 1], [1.12, 1]);
  const giro = interpolate(entra, [0, 1], [f.giro * 3, f.giro]);
  const y = interpolate(entra, [0, 1], [-60, 0]);
  const borda = 14;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - w / 2 - borda + f.dx,
        top: 1010 - h / 2 - borda,
        width: w + 2 * borda,
        height: h + 2 * borda,
        padding: borda,
        backgroundColor: C.branco,
        borderRadius: 10,
        boxShadow: `0 ${18 + 10 * entra}px ${50 + 20 * entra}px rgba(40,0,4,${0.35 + 0.15 * entra})`,
        transform: `translateY(${y}px) rotate(${giro}deg) scale(${escala * kb})`,
        opacity: Math.min(1, entra * 3),
        filter: idade > 0 ? `brightness(${1 - 0.08 * idade})` : 'none',
      }}
    >
      <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 4}}>
        <Img src={staticFile(f.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
    </div>
  );
};

/** A pilha: a foto da vez e as duas anteriores por baixo. */
const Pilha: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fs = FOTOS.fotos;
  let i = fs.findIndex((f) => t >= f.de && t < f.ate);
  if (i < 0) i = t >= fs[fs.length - 1].ate ? fs.length - 1 : -1;
  if (i < 0) return null;
  const vis = [i - 2, i - 1, i].filter((k) => k >= 0);
  return (
    <>
      {vis.map((k) => (
        <Impressa key={k} f={fs[k]} idade={i - k} frame={frame - Math.round(fs[k].de * FPS)} />
      ))}
    </>
  );
};

const Fundo: React.FC = () => {
  const frame = useCurrentFrame();
  const listras = (frame * 1.2) % 240;
  return (
    <AbsoluteFill style={{backgroundColor: C.vermelho}}>
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(-14deg, rgba(0,0,0,0) ${listras}px, rgba(0,0,0,0) ${listras + 120}px, rgba(0,0,0,0.06) ${listras + 120}px, rgba(0,0,0,0.06) ${listras + 240}px)`,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 45% at 50% 50%, rgba(255,255,255,0.16), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(90,4,10,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Pulso no tempo da música depois de cada drop (para a logo e os textos). */
const pulso = (t: number) => {
  const d = [...FOTOS.drops].reverse().find((x) => t >= x);
  if (d === undefined) return 1;
  const fase = (((t - d) / FOTOS.tempo) % 1 + 1) % 1;
  return 1 + 0.035 * Math.exp(-fase * 7);
};

const Topo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const entra = spring({frame: frame - 2, fps: FPS, config: {damping: 14, stiffness: 160}});
  const some = interpolate(t, [FOTOS.final.de - 0.4, FOTOS.final.de], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 222, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: entra * some, transform: `scale(${pulso(t)})`}}>
      <Logo width={400} cor="branco" style={{filter: 'drop-shadow(0 6px 18px rgba(60,0,6,0.4))'}} />
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: '0.16em', color: C.branco, textShadow: '0 3px 12px rgba(60,0,6,0.45)'}}>CONFRATERNIZAÇÃO 2026</div>
    </div>
  );
};

const TextoView: React.FC<{x: Texto}> = ({x}) => {
  const frame = useCurrentFrame();
  const pop = spring({frame, fps: FPS, config: {damping: 11, stiffness: 220, mass: 0.6}});
  const n = (x.ate - x.de) * FPS;
  const sai = interpolate(frame, [n - 3, n], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: 1400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: sai, transform: `scale(${0.6 + 0.4 * pop})`}}>
      {x.linhas.map((l, i) => {
        const destaque = l.startsWith('*');
        const s = destaque ? l.slice(1) : l;
        const tam = Math.min(destaque ? 96 : 60, Math.floor((destaque ? 880 : 980) / (0.73 * s.length)));
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: tam,
              lineHeight: 1.04,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: destaque ? C.vermelho : C.branco,
              backgroundColor: destaque ? C.branco : C.vermelho,
              padding: destaque ? '4px 30px 10px' : '2px 22px 6px',
              borderRadius: 16,
              transform: destaque ? 'rotate(-2deg)' : 'rotate(1deg)',
              boxShadow: '0 12px 34px rgba(60,0,6,0.4)',
            }}
          >
            {s}
          </div>
        );
      })}
    </div>
  );
};

/** Flash de câmera: forte nos drops, curto e leve nos cliques (pausas e rajadas). */
const Flash: React.FC<{forte: boolean}> = ({forte}) => {
  const frame = useCurrentFrame();
  const op = forte ? interpolate(frame, [0, 7], [0.85, 0], {extrapolateRight: 'clamp'}) : interpolate(frame, [0, 3], [0.45, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{backgroundColor: '#fff', opacity: op}} />;
};

export const FotosRapido: React.FC<{comAudio: boolean}> = ({comAudio}) => {
  loadFonts();
  const d = FOTOS;
  const seq = (de: number, ate: number) => ({from: Math.round(de * FPS), durationInFrames: Math.max(1, Math.round(ate * FPS) - Math.round(de * FPS))});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fundo />
      <Sequence {...seq(0, d.final.de)} layout="none">
        <Pilha />
      </Sequence>
      <Topo />
      {d.textos.map((x, i) => (
        <Sequence key={i} {...seq(x.de, x.ate)} layout="none">
          <TextoView x={x} />
        </Sequence>
      ))}
      <Final final={d.final} />
      {[...d.drops, ...d.cliques].map((t, i) => (
        <Sequence key={`f${i}`} {...seq(t, t + 0.25)} layout="none">
          <Flash forte={d.drops.includes(t)} />
        </Sequence>
      ))}
      {d.vinhetas.map((t, i) => (
        <Vinheta key={`v${i}`} t={t} />
      ))}
      {comAudio && <Audio src={staticFile(d.audio)} />}
    </AbsoluteFill>
  );
};
