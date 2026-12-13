import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Coracao} from './components/FotosView';
import {Logo} from './components/Logo';
import {loadFonts} from './fonts';
import {C, FONT} from './theme';

/**
 * Capa do Reels (1080×1920): família e união, desejando um bom 2027.
 * A foto do fotógrafo com a empresa inteira acenando, inteira de ponta a ponta (ninguém cortado nas
 * bordas), com a foto posada atrás, como uma pilha de fotos (scripts/montar_fotos.py → public/fotos/). O que importa fica entre y=240 e y=1680, a parte que a grade do perfil do
 * Instagram mostra (3:4).
 */
const Foto: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  giro: number;
  pos: string;
  borda?: number;
}> = ({src, x, y, w, h, giro, pos, borda = 14}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      padding: borda,
      backgroundColor: C.branco,
      borderRadius: 30,
      transform: `rotate(${giro}deg)`,
      boxShadow: '0 26px 60px rgba(60,0,6,0.45)',
    }}
  >
    <Img
      src={staticFile(src)}
      style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, borderRadius: 18, filter: 'saturate(1.1) contrast(1.05)'}}
    />
  </div>
);

export const Capa: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{backgroundColor: C.vermelho, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background:
            'repeating-linear-gradient(-14deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 120px, rgba(0,0,0,0.06) 120px, rgba(0,0,0,0.06) 240px)',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 45% at 50% 35%, rgba(255,255,255,0.20), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(90,4,10,0.55) 100%)'}} />

      <div style={{position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Logo width={470} cor="branco" style={{filter: 'drop-shadow(0 6px 18px rgba(80,0,6,0.4))'}} />
      </div>

      {/* pilha: a posada atrás, a de braços pra cima na frente, na proporção da foto (1,6:1) para não cortar as laterais */}
      <Foto src="fotos/todos-posada.jpg" x={40} y={446} w={1000} h={638} giro={4.2} pos="50% 50%" borda={16} />
      <Foto src="fotos/todos-acenando.jpg" x={14} y={480} w={1052} h={670} giro={-2} pos="50% 50%" borda={16} />

      <div style={{position: 'absolute', top: 1262, left: 0, right: 0, textAlign: 'center', color: C.branco, fontFamily: FONT}}>
        <div style={{fontWeight: 800, fontSize: 58, letterSpacing: '0.08em', lineHeight: 1, textShadow: '0 4px 18px rgba(60,0,6,0.45)'}}>SOMOS UMA GRANDE</div>
        <div style={{fontWeight: 900, fontSize: 172, letterSpacing: '-0.02em', lineHeight: 0.95, marginTop: 30, textShadow: '0 8px 28px rgba(60,0,6,0.5)'}}>FAMÍLIA</div>
      </div>

      <div style={{position: 'absolute', top: 1540, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            backgroundColor: C.branco,
            borderRadius: 999,
            padding: '14px 40px 16px 30px',
            boxShadow: '0 16px 40px rgba(60,0,6,0.4)',
          }}
        >
          <Coracao size={48} cor={C.vermelho} />
          <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: C.vermelho, letterSpacing: '0.01em', whiteSpace: 'nowrap'}}>
            Feliz 2027!
          </span>
          <span style={{fontFamily: FONT, fontWeight: 600, fontSize: 34, color: C.grafite, whiteSpace: 'nowrap'}}>Que venha ainda melhor</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
