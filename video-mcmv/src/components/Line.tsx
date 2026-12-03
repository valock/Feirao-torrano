import React from 'react';
import {COLORS, FONT} from '../theme';

/** Linha de texto centralizada, posicionada pelo topo (y). */
export const Line: React.FC<{
  y: number;
  size: number;
  weight?: number;
  color?: string;
  ls?: number;
  lh?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({y, size, weight = 900, color = COLORS.black, ls = -0.03, lh = 1.05, style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: y,
      textAlign: 'center',
      fontFamily: FONT.sans,
      fontSize: size,
      fontWeight: weight,
      color,
      letterSpacing: `${ls}em`,
      lineHeight: lh,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Linha pequena de apoio (acima do título gigante). */
export const Kicker: React.FC<{y: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  y,
  style,
  children,
}) => (
  <Line y={y} size={54} weight={500} color={COLORS.ink2} ls={0} lh={1.2} style={style}>
    {children}
  </Line>
);

export const O: React.FC<{children: React.ReactNode; w?: number}> = ({children, w}) => (
  <span style={{color: COLORS.orange, fontWeight: w}}>{children}</span>
);
