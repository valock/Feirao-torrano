import React from 'react';
import {COLORS, FONT, RODAPE_LEGAL, SAFE} from '../theme';

/** Rodapé legal fixo em todas as cenas (termina 130 px acima da base). */
export const Footer: React.FC = () => {
  const [a, b] = RODAPE_LEGAL.split('. ');
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: 1920 - SAFE.footerBottom + 10,
        textAlign: 'center',
        fontFamily: FONT.sans,
        fontWeight: 600,
        fontSize: 30,
        lineHeight: 1.3,
        color: '#4A463F',
      }}
    >
      <div style={{width: 120, height: 3, borderRadius: 2, background: COLORS.orange, margin: '0 auto 14px', opacity: 0.85}} />
      <div style={{whiteSpace: 'nowrap'}}>{a}.</div>
      <div style={{whiteSpace: 'nowrap'}}>{b}</div>
    </div>
  );
};
