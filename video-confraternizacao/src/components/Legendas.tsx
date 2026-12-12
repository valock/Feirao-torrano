import React from 'react';
import {spring, useCurrentFrame} from 'remotion';
import {C, FONT, FPS, type Pagina} from '../theme';

/**
 * Legenda palavra a palavra (estilo Reels): 1 a 4 palavras por vez, a palavra falada
 * ganha a "pílula" vermelha da Torrano. Fica no terço de baixo, dentro da área segura.
 */
export const Legendas: React.FC<{paginas: Pagina[]; y?: number}> = ({paginas, y = 1290}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const pag = paginas.find((p) => t >= p.de && t < p.ate);
  if (!pag) return null;
  const entrada = spring({frame: frame - pag.de * FPS, fps: FPS, config: {damping: 14, stiffness: 260, mass: 0.5}});
  const longa = pag.palavras.map((p) => p.w).join(' ').length > 20;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: y,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        columnGap: 18,
        rowGap: 6,
        transform: `scale(${0.88 + 0.12 * entrada})`,
        opacity: Math.min(1, entrada * 2),
      }}
    >
      {pag.palavras.map((p, i) => {
        const ativa = t >= p.t0 && t < Math.max(p.t1, p.t0 + 0.12);
        const dita = t >= p.t0;
        const pop = ativa ? spring({frame: frame - p.t0 * FPS, fps: FPS, config: {damping: 12, stiffness: 300, mass: 0.4}}) : 1;
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: longa ? 70 : 80,
              lineHeight: 1.15,
              textTransform: 'uppercase',
              letterSpacing: '-0.01em',
              color: C.branco,
              padding: '2px 16px 6px',
              borderRadius: 14,
              backgroundColor: ativa ? C.vermelho : 'transparent',
              transform: `scale(${ativa ? 1 + 0.08 * pop : 1})`,
              opacity: dita ? 1 : 0.92,
              WebkitTextStroke: ativa ? '0px' : '3px rgba(0,0,0,0.85)',
              paintOrder: 'stroke fill',
              textShadow: ativa ? '0 4px 0 rgba(120,8,14,0.9)' : '0 5px 14px rgba(0,0,0,0.65)',
              boxShadow: ativa ? '0 10px 26px rgba(0,0,0,0.35)' : 'none',
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};
