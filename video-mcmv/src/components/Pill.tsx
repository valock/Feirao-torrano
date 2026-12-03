import React from 'react';
import {COLORS, FONT} from '../theme';

/** Pílula: contorno preto (padrão) ou laranja preenchida. */
export const Pill: React.FC<{
  filled?: boolean;
  size?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({filled = false, size = 58, style, children}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: size * 0.25,
      padding: `${Math.round(size * 0.2)}px ${Math.round(size * 0.55)}px`,
      borderRadius: 999,
      fontFamily: FONT.sans,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: '-0.01em',
      lineHeight: 1.1,
      whiteSpace: 'nowrap',
      color: filled ? COLORS.white : COLORS.black,
      background: filled ? COLORS.orange : COLORS.white,
      border: `4px solid ${filled ? COLORS.orange : COLORS.black}`,
      boxShadow: filled
        ? '0 16px 30px -10px rgba(255,106,0,0.55)'
        : '0 12px 26px -14px rgba(0,0,0,0.35)',
      ...style,
    }}
  >
    {children}
  </div>
);
