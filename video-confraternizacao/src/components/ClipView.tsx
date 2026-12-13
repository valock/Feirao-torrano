import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS, type Clip} from '../theme';

const MASTER = staticFile('video/confra.mp4');

/** Escala e foco do zoom no instante t (s, contado do começo do corte). */
const zoomEm = (z: Clip['zoom'], t: number) => {
  if (z.length === 1) return z[0];
  const ts = z.map((k) => k[0]);
  const ease = Easing.bezier(0.45, 0, 0.2, 1);
  const opt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease} as const;
  return [t, interpolate(t, ts, z.map((k) => k[1]), opt), interpolate(t, ts, z.map((k) => k[2]), opt), interpolate(t, ts, z.map((k) => k[3]), opt)];
};

const Quadro: React.FC<{clip: Clip}> = ({clip}) => {
  const frame = useCurrentFrame();
  const [, s, fx, fy] = zoomEm(clip.zoom, frame / FPS);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
        <OffthreadVideo src={MASTER} trimBefore={Math.round(clip.src * FPS)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* leve vinheta escura nas bordas: segura o olhar no centro e dá contraste às legendas */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 85% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%), linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const ClipView: React.FC<{clip: Clip}> = ({clip}) => {
  const from = Math.round(clip.de * FPS);
  const dur = Math.round(clip.ate * FPS) - from;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <Quadro clip={clip} />
    </Sequence>
  );
};
