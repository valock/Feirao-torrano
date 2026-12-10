import React from 'react';
import {C, FONT} from '../theme';

/** Painel verde inferior que "apaga" o painel do carro nos vídeos da obra (degradê → verde sólido). */
export const Painel: React.FC<{y: number; fade?: number; cor?: string}> = ({y, fade = 250, cor = C.verde}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: y - fade,
      bottom: 0,
      background: `linear-gradient(to bottom, rgba(34,57,29,0) 0px, rgba(34,57,29,0.55) ${Math.round(fade * 0.45)}px, ${cor} ${fade}px, ${cor} 100%)`,
    }}
  />
);

/** Sombra suave no topo, para textos claros sobre céu/foto. */
export const SombraTopo: React.FC<{altura?: number; forca?: number}> = ({altura = 520, forca = 0.5}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      height: altura,
      background: `linear-gradient(to bottom, rgba(16,26,10,${forca}) 0%, rgba(16,26,10,${forca * 0.55}) 45%, rgba(16,26,10,0) 100%)`,
    }}
  />
);

/** Rótulo pequeno em caixa alta, espaçado (como os subtítulos do book). */
export const Kicker: React.FC<{children: React.ReactNode; cor?: string; tamanho?: number; style?: React.CSSProperties}> = ({
  children,
  cor = C.areia,
  tamanho = 26,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT.sans,
      fontWeight: 700,
      fontSize: tamanho,
      letterSpacing: '0.3em',
      textTransform: 'uppercase',
      color: cor,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Fio cobre curto (separador do book). */
export const Fio: React.FC<{largura?: number; cor?: string; style?: React.CSSProperties}> = ({largura = 84, cor = C.cobre, style}) => (
  <div style={{width: largura, height: 3, borderRadius: 2, background: cor, ...style}} />
);

/** Pílula clara com ícone opcional. */
export const Pilula: React.FC<{
  children: React.ReactNode;
  icone?: React.ReactNode;
  fundo?: string;
  cor?: string;
  tamanho?: number;
  style?: React.CSSProperties;
}> = ({children, icone, fundo = 'rgba(250,247,243,0.95)', cor = C.verde, tamanho = 28, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: icone ? '12px 28px 12px 18px' : '12px 28px',
      borderRadius: 40,
      background: fundo,
      color: cor,
      fontFamily: FONT.sans,
      fontWeight: 600,
      fontSize: tamanho,
      whiteSpace: 'nowrap',
      boxShadow: '0 12px 30px -14px rgba(10,20,5,0.55)',
      ...style,
    }}
  >
    {icone}
    {children}
  </div>
);
