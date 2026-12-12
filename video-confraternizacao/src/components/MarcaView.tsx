import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FPS, type Linha, type Marca} from '../theme';
import {Logo} from './Logo';

const MASTER = staticFile('video/confra.mp4');

/** Linhas de texto que entram sincronizadas com a narração (t relativo ao começo do bloco). */
export const Linhas: React.FC<{linhas: Linha[]; frame: number; cor?: string; y: number}> = ({linhas, frame, cor = C.branco, y}) => (
  <div style={{position: 'absolute', left: 80, right: 80, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
    {linhas.map((l, i) => {
      const k = spring({frame: frame - l.t * FPS, fps: FPS, config: {damping: 16, stiffness: 160}});
      return (
        <div
          key={i}
          style={{
            fontFamily: FONT,
            fontWeight: l.grande ? 900 : l.destaque ? 800 : 600,
            fontSize: l.grande ? 84 : l.destaque ? 42 : 46,
            whiteSpace: l.destaque ? 'nowrap' : 'normal',
            marginTop: l.destaque ? 26 : 0,
            padding: l.destaque ? '10px 28px 14px' : 0,
            border: l.destaque ? `4px solid ${C.branco}` : 'none',
            borderRadius: 999,
            lineHeight: 1.08,
            letterSpacing: l.grande ? '-0.01em' : '0.02em',
            textTransform: l.grande ? 'uppercase' : 'none',
            color: cor,
            textAlign: 'center',
            opacity: k,
            transform: `translateY(${(1 - k) * 40}px)`,
            textShadow: '0 4px 24px rgba(0,0,0,0.45)',
          }}
        >
          {l.s}
        </div>
      );
    })}
  </div>
);

const Conteudo: React.FC<{marca: Marca}> = ({marca}) => {
  const frame = useCurrentFrame();
  const dur = (marca.ate - marca.de) * FPS;
  const zoom = interpolate(frame, [0, dur], [1.12, 1.0]);
  const logo = spring({frame: frame - 4, fps: FPS, config: {damping: 11, stiffness: 140, mass: 0.8}});
  const brilho = interpolate(frame, [10, 34], [-0.4, 1.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: C.preto, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <OffthreadVideo src={MASTER} trimBefore={Math.round(marca.src * FPS)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(1.15) contrast(1.05)'}} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(14,12,13,0.55) 0%, rgba(14,12,13,0.35) 35%, rgba(181,18,26,0.55) 70%, rgba(237,28,36,0.85) 100%)`,
        }}
      />
      <AbsoluteFill style={{alignItems: 'center', top: 560, height: 260}}>
        <div style={{position: 'relative', transform: `scale(${0.6 + 0.4 * logo})`, opacity: Math.min(1, logo * 1.4)}}>
          <Logo width={900} cor="branco" style={{filter: 'drop-shadow(0 8px 30px rgba(0,0,0,0.45))'}} />
          {/* reflexo passando pela logo */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(105deg, rgba(255,255,255,0) ${brilho * 100 - 12}%, rgba(255,255,255,0.75) ${brilho * 100}%, rgba(255,255,255,0) ${brilho * 100 + 12}%)`,
              mixBlendMode: 'overlay',
              WebkitMaskImage: `url(${staticFile('img/torrano-branco.svg')})`,
              WebkitMaskSize: '100% 100%',
            }}
          />
        </div>
      </AbsoluteFill>
      <Linhas linhas={marca.linhas} frame={frame} y={900} />
    </AbsoluteFill>
  );
};

export const MarcaView: React.FC<{marca: Marca}> = ({marca}) => {
  const from = Math.round(marca.de * FPS);
  return (
    <Sequence from={from} durationInFrames={Math.round(marca.ate * FPS) - from} layout="none">
      <Conteudo marca={marca} />
    </Sequence>
  );
};
