import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {ClipView} from './components/ClipView';
import {Final} from './components/Final';
import {FotosView} from './components/FotosView';
import {Logo} from './components/Logo';
import {Vinheta} from './components/Vinheta';
import {loadFonts} from './fonts';
import rapido from './rapido.json';
import {C, FONT, FPS, type Clip, type Fotos, type Linha} from './theme';

/**
 * Reels rápido (~45 s): só imagens, cortadas no tempo da trilha, com palavras na tela.
 * Roteiro e tempos em src/rapido.json (scripts/montar_rapido.py).
 */
type Tomada =
  | {tipo: 'video'; de: number; ate: number; src: number; zoom: Clip['zoom']}
  | {tipo: 'foto'; de: number; ate: number; src: string; de_crop: number[]; ate_crop: number[]};
type Texto = {de: number; ate: number; linhas: string[]; logo?: boolean};
type Rapido = {
  duracao: number;
  tempo: number;
  drop: number;
  moldura: {de: number; ate: number; src: string; linhas: string[]};
  tomadas: Tomada[];
  fotos: Fotos;
  textos: Texto[];
  vinhetas: number[];
  final: {de: number; ate: number; linhas: Linha[]};
  audio: string;
};
export const RAPIDO = rapido as unknown as Rapido;

const FOTO_W = 1600; // as fotos oficiais têm 1600×1200

/** Recorte 9:16 de uma foto, deslizando de um recorte a outro (Ken Burns). */
const FotoQuadro: React.FC<{t: Extract<Tomada, {tipo: 'foto'}>}> = ({t}) => {
  const frame = useCurrentFrame();
  const dur = (t.ate - t.de) * FPS;
  const p = interpolate(frame, [0, dur], [0, 1], {easing: Easing.bezier(0.33, 0, 0.2, 1), extrapolateRight: 'clamp'});
  const [x, y, w] = t.de_crop.map((v, i) => v + (t.ate_crop[i] - v) * p);
  const k = 1080 / w;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <Img
        src={staticFile(t.src)}
        style={{position: 'absolute', left: 0, top: 0, width: FOTO_W * k, height: 'auto', transform: `translate(${-x * k}px, ${-y * k}px)`, transformOrigin: '0 0'}}
      />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
    </AbsoluteFill>
  );
};

const TomadaView: React.FC<{t: Tomada}> = ({t}) => {
  if (t.tipo === 'video') return <ClipView clip={{de: t.de, ate: t.ate, src: t.src, zoom: t.zoom}} />;
  const from = Math.round(t.de * FPS);
  return (
    <Sequence from={from} durationInFrames={Math.round(t.ate * FPS) - from} layout="none">
      <FotoQuadro t={t} />
    </Sequence>
  );
};

/** Gancho: flash de câmera e a foto do grupo emoldurada, com "CONFRATERNIZAÇÃO 2026". */
const Gancho: React.FC<{m: Rapido['moldura']}> = ({m}) => {
  const frame = useCurrentFrame();
  const dur = (m.ate - m.de) * FPS;
  const flash = interpolate(frame, [0, 1, 8], [1, 1, 0], {extrapolateRight: 'clamp'});
  const entra = spring({frame, fps: FPS, config: {damping: 14, stiffness: 120}});
  const kb = interpolate(frame, [0, dur], [1, 1.08]);
  const titulo = spring({frame: frame - 3, fps: FPS, config: {damping: 12, stiffness: 150}});
  return (
    <AbsoluteFill style={{backgroundColor: C.vermelho, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.35 * kb})`, filter: 'blur(36px) saturate(1.2) brightness(0.6)'}}>
        <Img src={staticFile(m.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(237,28,36,0.65) 0%, rgba(237,28,36,0.15) 35%, rgba(0,0,0,0) 55%, rgba(120,6,12,0.8) 100%)'}} />
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: titulo}}>
        <Logo width={420} cor="branco" style={{filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.4))'}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: 470,
          width: 1032,
          height: 782,
          padding: 16,
          backgroundColor: C.branco,
          borderRadius: 26,
          boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
          transform: `rotate(${interpolate(entra, [0, 1], [-8, -2])}deg) scale(${0.85 + 0.15 * entra})`,
        }}
      >
        <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 14}}>
          <Img src={staticFile(m.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`, transformOrigin: '50% 55%'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1300, left: 0, right: 0, textAlign: 'center', color: C.branco, fontFamily: FONT, transform: `scale(${0.6 + 0.4 * titulo})`, opacity: titulo}}>
        <div style={{fontWeight: 800, fontSize: 58, letterSpacing: '0.1em', textTransform: 'uppercase', textShadow: '0 4px 18px rgba(0,0,0,0.45)'}}>{m.linhas[0]}</div>
        <div style={{fontWeight: 900, fontSize: 190, lineHeight: 0.95, letterSpacing: '-0.02em', textShadow: '0 8px 28px rgba(0,0,0,0.5)'}}>{m.linhas[1]}</div>
      </div>
      <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

/** Palavras na tela: entram com um "pop" e pulsam no tempo da música depois do drop. */
const TextoView: React.FC<{x: Texto}> = ({x}) => {
  const frame = useCurrentFrame();
  const t = x.de + frame / FPS;
  const pop = spring({frame, fps: FPS, config: {damping: 11, stiffness: 220, mass: 0.6}});
  const sai = interpolate(frame, [(x.ate - x.de) * FPS - 3, (x.ate - x.de) * FPS], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fase = t >= RAPIDO.drop ? (((t - RAPIDO.drop) / RAPIDO.tempo) % 1 + 1) % 1 : 1;
  const pulso = 1 + 0.045 * Math.exp(-fase * 7);
  if (x.logo) {
    return (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: sai}}>
        <div style={{transform: `scale(${0.6 + 0.4 * pop})`}}>
          <Logo width={860} cor="branco" style={{filter: 'drop-shadow(0 8px 30px rgba(0,0,0,0.6))'}} />
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: 1010,
        height: 520,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        opacity: sai,
        transform: `scale(${(0.55 + 0.45 * pop) * pulso})`,
      }}
    >
      {x.linhas.map((l, i) => {
        const destaque = l.startsWith('*');
        const s = destaque ? l.slice(1) : l;
        // cabe na largura: Montserrat Black em caixa alta tem ~0,73 em por letra
        const base = destaque ? 128 : 92;
        const tam = Math.min(base, Math.floor((destaque ? 880 : 960) / (0.73 * s.length)));
        return (
          <div
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: tam,
              lineHeight: 1.02,
              letterSpacing: '-0.01em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: C.branco,
              padding: destaque ? '6px 34px 12px' : 0,
              backgroundColor: destaque ? C.vermelho : 'transparent',
              borderRadius: 18,
              transform: destaque ? 'rotate(-2deg)' : 'none',
              boxShadow: destaque ? '0 14px 40px rgba(0,0,0,0.45)' : 'none',
              textShadow: destaque ? 'none' : '0 5px 26px rgba(0,0,0,0.75)',
            }}
          >
            {s}
          </div>
        );
      })}
    </div>
  );
};

/** Logo pequena no alto enquanto as tomadas passam (some no gancho, nas fotos e no final). */
const MarcaDagua: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const r = RAPIDO;
  const logoGrande = r.textos.some((x) => x.logo && t >= x.de - 0.1 && t < x.ate + 0.1);
  const visivel = t >= r.moldura.ate && !(t >= r.fotos.de && t < r.fotos.ate) && t < r.final.de - 0.3 && !logoGrande;
  return (
    <div style={{position: 'absolute', top: 236, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: visivel ? 0.95 : 0}}>
      <Logo width={300} cor="branco" style={{filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.6))'}} />
    </div>
  );
};

export const ReelsRapido: React.FC<{comAudio: boolean}> = ({comAudio}) => {
  loadFonts();
  const r = RAPIDO;
  const seq = (de: number, ate: number) => ({from: Math.round(de * FPS), durationInFrames: Math.round(ate * FPS) - Math.round(de * FPS)});
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {r.tomadas.map((t, i) => (
        <TomadaView key={i} t={t} />
      ))}
      <Sequence {...seq(r.moldura.de, r.moldura.ate)} layout="none">
        <Gancho m={r.moldura} />
      </Sequence>
      <FotosView f={r.fotos} />
      <Final final={r.final} />
      <MarcaDagua />
      {r.textos.map((x, i) => (
        <Sequence key={i} {...seq(x.de, x.ate)} layout="none">
          <TextoView x={x} />
        </Sequence>
      ))}
      {/* flash branco no drop */}
      <Sequence {...seq(r.drop, r.drop + 0.3)} layout="none">
        <Flash />
      </Sequence>
      {r.vinhetas.map((t, i) => (
        <Vinheta key={i} t={t} />
      ))}
      {comAudio && <Audio src={staticFile(r.audio)} />}
    </AbsoluteFill>
  );
};

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#fff', opacity: interpolate(frame, [0, 8], [0.9, 0], {extrapolateRight: 'clamp'})}} />;
};
