import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame} from 'remotion';
import {C, FPS, H, W} from '../theme';
import {Logo} from './Logo';

/** Duração da vinheta rápida (s). O corte acontece no meio, escondido pela faixa vermelha. */
export const VINHETA = 0.9;

const Faixa: React.FC<{p: number; cor: string; atraso: number}> = ({p, cor, atraso}) => {
  // p: 0 → entra pela esquerda/baixo, 1 → cobre, 2 → sai pela direita/cima
  const q = Math.max(0, Math.min(2, p - atraso));
  const x = interpolate(q, [0, 1, 2], [-1.25, 0, 1.25]);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: cor,
        transform: `translate(${x * W * 1.35}px, ${-x * H * 0.18}px) skewX(-14deg) scale(1.5)`,
        boxShadow: '0 0 60px rgba(0,0,0,0.35)',
      }}
    />
  );
};

const Conteudo: React.FC = () => {
  const frame = useCurrentFrame();
  const total = VINHETA * FPS;
  const meio = total / 2;
  const ease = Easing.bezier(0.7, 0, 0.3, 1);
  const p =
    frame < meio
      ? interpolate(frame, [0, meio], [0, 1], {easing: ease, extrapolateRight: 'clamp'})
      : interpolate(frame, [meio, total], [1, 2], {easing: ease, extrapolateRight: 'clamp'});
  const logoIn = spring({frame: frame - meio * 0.55, fps: FPS, config: {damping: 13, stiffness: 220, mass: 0.6}});
  const logoOut = interpolate(frame, [meio + 3, total - 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Faixa p={p} cor={C.grafite} atraso={0} />
      <Faixa p={p} cor={C.vermelho} atraso={0.12} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: Math.min(logoIn, logoOut)}}>
        <div style={{transform: `scale(${0.75 + 0.25 * logoIn}) rotate(${(1 - logoIn) * -4}deg)`}}>
          <Logo width={760} cor="branco" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Vinheta: React.FC<{t: number}> = ({t}) => (
  <Sequence from={Math.round((t - VINHETA / 2) * FPS)} durationInFrames={Math.round(VINHETA * FPS)} layout="none">
    <Conteudo />
  </Sequence>
);
