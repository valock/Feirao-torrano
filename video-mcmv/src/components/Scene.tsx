import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOut, easeOut, prog, useT} from '../anim';

/**
 * Envolve cada cena: entra e sai com um "corte" rápido desfocado (0,2 s),
 * como na referência.
 */
export const Scene: React.FC<{
  dur: number;
  enter?: boolean;
  exit?: boolean;
  children: React.ReactNode;
}> = ({dur, enter = true, exit = true, children}) => {
  const t = useT();
  const ein = enter ? easeOut(prog(t, 0, 0.18)) : 1;
  const eout = exit ? easeInOut(prog(t, dur - 0.22, 0.22)) : 0;
  const b = (1 - ein) * 16 + eout * 22;
  const scale = (1 + (1 - ein) * 0.03) * (1 + eout * 0.05);
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(ein, 1 - eout),
        filter: b > 0.05 ? `blur(${b.toFixed(2)}px)` : undefined,
        transform: `scale(${scale.toFixed(4)})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
