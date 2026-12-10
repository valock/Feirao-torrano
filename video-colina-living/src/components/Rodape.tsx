import React from 'react';
import {C, FONT, RODAPE, SAFE} from '../theme';

/** Faixa verde inferior com o texto legal (2 linhas), igual em todas as cenas. Termina em y≈1792. */
export const Rodape: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 330,
      background: `linear-gradient(to bottom, rgba(22,37,15,0) 0%, rgba(22,37,15,0.82) 30%, ${C.verdeEsc} 52%)`,
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        bottom: 1920 - SAFE.footerBottom + 8,
        textAlign: 'center',
        fontFamily: FONT.sans,
        fontWeight: 500,
        fontSize: 25,
        lineHeight: 1.36,
        letterSpacing: '0.005em',
        color: 'rgba(245,239,227,0.88)',
      }}
    >
      <div style={{width: 84, height: 3, borderRadius: 2, background: C.cobre, margin: '0 auto 12px'}} />
      {RODAPE.map((l) => (
        <div key={l} style={{whiteSpace: 'nowrap'}}>
          {l}
        </div>
      ))}
    </div>
  </div>
);
