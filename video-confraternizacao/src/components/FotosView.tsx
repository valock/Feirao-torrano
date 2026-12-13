import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FPS, type Fotos} from '../theme';

export const Coracao: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path fill={cor} d="M12 21.4l-1.4-1.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.6L12 21.4z" />
  </svg>
);

/**
 * "Foto oficial" logo depois de "a Torrano é uma grande família": flash de câmera, a foto posada da
 * empresa inteira, um segundo clique e a foto acenando. A moldura tem a proporção da foto (1,6:1) e
 * a foto aparece inteira, sem cortar ninguém nas pontas. Fundo com a própria foto desfocada.
 */
const Conteudo: React.FC<{f: Fotos}> = ({f}) => {
  const frame = useCurrentFrame();
  const dur = (f.ate - f.de) * FPS;
  const troca = (f.troca - f.de) * FPS;
  const segunda = frame >= troca;
  const src = staticFile(f.srcs[segunda ? 1 : 0]);
  const local = segunda ? frame - troca : frame;
  const durLocal = segunda ? dur - troca : troca;

  // flash branco em cada clique
  const flash = Math.max(
    interpolate(frame, [0, 2, 10], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    interpolate(frame, [troca - 1, troca + 1, troca + 9], [0, 0.95, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  );
  // moldura: cai girando na 1ª foto; na 2ª, um "soco" leve
  const entra = spring({frame: frame - 2, fps: FPS, config: {damping: 14, stiffness: 110}});
  const soco = segunda ? interpolate(local, [0, 8], [1.05, 1], {extrapolateRight: 'clamp'}) : 1;
  const giro = segunda ? interpolate(local, [0, durLocal], [1.8, 1.2]) : interpolate(entra, [0, 1], [-9, -2]);
  const escala = (0.82 + 0.18 * entra) * soco;
  const kb = interpolate(local, [0, durLocal], [1.0, 1.1]); // Ken Burns do fundo desfocado
  const cresce = interpolate(local, [0, durLocal], [1.0, 1.04]); // a moldura inteira cresce: a foto nunca é cortada
  const titulo = spring({frame: frame - 6, fps: FPS, config: {damping: 15, stiffness: 140}});
  const rodape = spring({frame: frame - 14, fps: FPS, config: {damping: 18, stiffness: 120}});
  const sai = interpolate(frame, [dur - 6, dur], [1, 0.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: C.grafite, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.35 * kb})`, filter: 'blur(38px) saturate(1.2) brightness(0.55)'}}>
        <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(237,28,36,0.55) 0%, rgba(237,28,36,0.12) 32%, rgba(0,0,0,0) 55%, rgba(120,6,12,0.75) 100%)`}} />

      <div style={{position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', color: C.branco, fontFamily: FONT, opacity: titulo * sai, transform: `translateY(${(1 - titulo) * -30}px)`}}>
        <div style={{fontWeight: 800, fontSize: 54, letterSpacing: '0.08em', lineHeight: 1, textShadow: '0 4px 18px rgba(0,0,0,0.45)'}}>SOMOS UMA GRANDE</div>
        <div style={{fontWeight: 900, fontSize: 150, letterSpacing: '-0.02em', lineHeight: 0.95, marginTop: 22, textShadow: '0 8px 28px rgba(0,0,0,0.5)'}}>FAMÍLIA</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 40,
          top: 703,
          width: 1000,
          height: 657,
          padding: 16,
          backgroundColor: C.branco,
          borderRadius: 26,
          boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
          transform: `rotate(${giro}deg) scale(${escala * cresce})`,
          opacity: Math.min(1, entra * 2) * sai,
        }}
      >
        <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 14}}>
          <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      </div>

      {segunda ? (
        <div style={{position: 'absolute', top: 1474, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: sai}}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              backgroundColor: C.branco,
              borderRadius: 999,
              padding: '12px 38px 14px 30px',
              boxShadow: '0 16px 40px rgba(0,0,0,0.4)',
              transform: `scale(${spring({frame: local - 4, fps: FPS, config: {damping: 12, stiffness: 160}})})`,
            }}
          >
            <Coracao size={44} cor={C.vermelho} />
            <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: C.vermelho, whiteSpace: 'nowrap'}}>Feliz 2027!</span>
          </div>
        </div>
      ) : (
      <div
        style={{
          position: 'absolute',
          top: 1500,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 40,
          letterSpacing: '0.1em',
          color: C.branco,
          opacity: rodape * sai,
          textShadow: '0 3px 14px rgba(0,0,0,0.5)',
        }}
      >
        CONFRATERNIZAÇÃO 2026
      </div>
      )}

      <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};

export const FotosView: React.FC<{f: Fotos}> = ({f}) => {
  const from = Math.round(f.de * FPS);
  return (
    <Sequence from={from} durationInFrames={Math.round(f.ate * FPS) - from} layout="none">
      <Conteudo f={f} />
    </Sequence>
  );
};
