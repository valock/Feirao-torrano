import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme';

/** Fundo off-white com vinheta suave, grade fina e brilhos laranja bem leves. */
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const drift = (f / 30) * 6; // a grade "respira" devagar
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(17,17,17,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(17,17,17,0.05) 2px, transparent 2px)',
          backgroundSize: '135px 135px',
          backgroundPosition: `${-drift}px ${-drift * 0.6}px`,
          WebkitMaskImage: 'radial-gradient(ellipse 60% 45% at 50% 46%, #000 0%, rgba(0,0,0,0.35) 55%, transparent 85%)',
          maskImage: 'radial-gradient(ellipse 60% 45% at 50% 46%, #000 0%, rgba(0,0,0,0.35) 55%, transparent 85%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 70% 55% at 50% 44%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          left: -520 + Math.sin(f / 70) * 30,
          top: -380 + Math.cos(f / 90) * 30,
          borderRadius: 450,
          background: 'radial-gradient(circle, rgba(255,106,0,0.16) 0%, rgba(255,106,0,0) 65%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1000,
          height: 1000,
          right: -600 + Math.cos(f / 80) * 30,
          bottom: -420 + Math.sin(f / 100) * 30,
          borderRadius: 500,
          background: 'radial-gradient(circle, rgba(255,106,0,0.13) 0%, rgba(255,106,0,0) 65%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 95% 80% at 50% 48%, rgba(0,0,0,0) 62%, rgba(80,60,30,0.10) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
