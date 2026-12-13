import React from 'react';
import {AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame} from 'remotion';
import {C, CRECI_PJ, FONT, FPS, type Versao} from '../theme';
import {Logo} from './Logo';
import {Linhas} from './MarcaView';

/** Cartela final institucional: logo no drop da trilha, frase da narração e o CRECI da imobiliária. */
const Conteudo: React.FC<{final: Versao['final']}> = ({final}) => {
  const frame = useCurrentFrame();
  const dur = (final.ate - final.de) * FPS;
  const logo = spring({frame: frame - 3, fps: FPS, config: {damping: 12, stiffness: 120, mass: 0.9}});
  const zoom = interpolate(frame, [0, dur], [1, 1.06]);
  const listras = interpolate(frame, [0, dur], [0, 160]);
  const rodape = spring({frame: frame - 20, fps: FPS, config: {damping: 18, stiffness: 120}});
  const fade = interpolate(frame, [dur - 12, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: C.vermelho, overflow: 'hidden', opacity: fade}}>
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(-14deg, rgba(255,255,255,0.0) ${listras}px, rgba(255,255,255,0.0) ${listras + 120}px, rgba(0,0,0,0.06) ${listras + 120}px, rgba(0,0,0,0.06) ${listras + 240}px)`,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 42%, rgba(255,255,255,0.18), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(90,4,10,0.45) 100%)'}} />
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        <div style={{position: 'absolute', top: 600, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${0.5 + 0.5 * logo})`, opacity: Math.min(1, logo * 1.5)}}>
            <Logo width={920} cor="branco" style={{filter: 'drop-shadow(0 10px 30px rgba(80,0,6,0.45))'}} />
          </div>
        </div>
        <Linhas linhas={final.linhas} frame={frame} y={920} />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1500,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: '0.12em',
          color: 'rgba(255,255,255,0.85)',
          opacity: rodape,
        }}
      >
        {CRECI_PJ}
      </div>
    </AbsoluteFill>
  );
};

export const Final: React.FC<{final: Versao['final']}> = ({final}) => {
  const from = Math.round(final.de * FPS);
  return (
    <Sequence from={from} durationInFrames={Math.round(final.ate * FPS) - from} layout="none">
      <Conteudo final={final} />
    </Sequence>
  );
};
