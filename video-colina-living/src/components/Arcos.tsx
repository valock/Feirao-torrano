import React from 'react';
import {easeInOut, prog} from '../anim';

/**
 * Arco grosso (¼ ou ½ de círculo), o grafismo do book do Colina Living.
 * Desenha-se a partir de t0 (traço crescendo).
 */
export const Arco: React.FC<{
  x: number;
  y: number;
  r: number;
  ang0: number; // graus (0 = direita, 90 = baixo)
  ang: number; // abertura em graus
  t: number;
  t0: number;
  d?: number;
  cor?: string;
  esp?: number;
  opacity?: number;
}> = ({x, y, r, ang0, ang, t, t0, d = 0.7, cor = '#F5EFE3', esp = 34, opacity = 1}) => {
  const p = easeInOut(prog(t, t0, d));
  if (p <= 0) return null;
  const a0 = (ang0 * Math.PI) / 180;
  const a1 = ((ang0 + ang * p) * Math.PI) / 180;
  const x0 = x + r * Math.cos(a0);
  const y0 = y + r * Math.sin(a0);
  const x1 = x + r * Math.cos(a1);
  const y1 = y + r * Math.sin(a1);
  const large = ang * p > 180 ? 1 : 0;
  const pad = r + esp;
  return (
    <svg
      width={pad * 2}
      height={pad * 2}
      viewBox={`${x - pad} ${y - pad} ${pad * 2} ${pad * 2}`}
      style={{position: 'absolute', left: x - pad, top: y - pad, overflow: 'visible', opacity}}
    >
      <path d={`M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`} stroke={cor} strokeWidth={esp} fill="none" strokeLinecap="butt" />
    </svg>
  );
};
