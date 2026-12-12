import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Logo} from './components/Logo';
import {loadFonts} from './fonts';
import {C, FONT} from './theme';

/**
 * Capa do Reels (1080×1920): família e união, desejando um bom 2027.
 * Fotos tiradas do próprio vídeo por scripts/fotos_capa.sh. O que importa fica entre
 * y=240 e y=1680, a parte que o grade do perfil do Instagram mostra (3:4).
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

const Coracao: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path fill={cor} d="M12 21.4l-1.4-1.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.6L12 21.4z" />
  </svg>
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
        <Logo width={520} cor="branco" style={{filter: 'drop-shadow(0 6px 18px rgba(80,0,6,0.4))'}} />
      </div>

      {/* principal: três gerações (avô, mãe e a menina); nas pontas, a equipe comemorando e os sócios com a menina */}
      <Foto src="capa/familia.jpg" x={150} y={420} w={780} h={680} giro={-2.5} pos="32% 42%" />
      <Foto src="capa/equipe.jpg" x={30} y={895} w={420} h={400} giro={-8} pos="40% 40%" borda={12} />
      <Foto src="capa/socios.jpg" x={640} y={905} w={410} h={400} giro={7} pos="30% 30%" borda={12} />

      <div style={{position: 'absolute', top: 1350, left: 0, right: 0, textAlign: 'center', color: C.branco, fontFamily: FONT}}>
        <div style={{fontWeight: 800, fontSize: 60, letterSpacing: '0.08em', lineHeight: 1, textShadow: '0 4px 18px rgba(60,0,6,0.45)'}}>SOMOS UMA GRANDE</div>
        <div style={{fontWeight: 900, fontSize: 178, letterSpacing: '-0.02em', lineHeight: 0.95, marginTop: 34, textShadow: '0 8px 28px rgba(60,0,6,0.5)'}}>FAMÍLIA</div>
      </div>

      <div style={{position: 'absolute', top: 1604, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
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
