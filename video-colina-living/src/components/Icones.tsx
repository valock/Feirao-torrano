import React from 'react';
import {C} from '../theme';

const Svg: React.FC<{size: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, children, style}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{display: 'block', flex: 'none', ...style}}>
    {children}
  </svg>
);
type P = {size?: number; cor?: string; style?: React.CSSProperties};
const traco = (cor: string) => ({stroke: cor, strokeWidth: 4.5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const});

/** Garfo e faca (bares e restaurantes). */
export const IcoGarfo: React.FC<P> = ({size = 48, cor = C.creme, style}) => (
  <Svg size={size} style={style}>
    <path d="M20 8v16a6 6 0 0 0 12 0V8M26 8v48M44 56V8c-6 4-9 12-9 22h9" {...traco(cor)} />
  </Svg>
);
/** Ondas (clube / piscina). */
export const IcoOnda: React.FC<P> = ({size = 48, cor = C.creme, style}) => (
  <Svg size={size} style={style}>
    <path d="M6 26c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4 5-4 10-4M6 40c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4 5-4 10-4" {...traco(cor)} />
    <circle cx="46" cy="11" r="5" {...traco(cor)} />
  </Svg>
);
/** Carrinho (supermercado). */
export const IcoCarrinho: React.FC<P> = ({size = 48, cor = C.creme, style}) => (
  <Svg size={size} style={style}>
    <path d="M6 10h8l6 30h30l5-20H18" {...traco(cor)} />
    <circle cx="24" cy="51" r="4" fill={cor} />
    <circle cx="46" cy="51" r="4" fill={cor} />
  </Svg>
);
/** Prédio. */
export const IcoPredio: React.FC<P> = ({size = 48, cor = C.creme, style}) => (
  <Svg size={size} style={style}>
    <path d="M16 58V8h32v50M8 58h48M24 18h4M36 18h4M24 28h4M36 28h4M24 38h4M36 38h4M28 58V48h8v10" {...traco(cor)} />
  </Svg>
);
/** Marcador de mapa. */
export const IcoPin: React.FC<P> = ({size = 48, cor = C.creme, style}) => (
  <Svg size={size} style={style}>
    <path d="M32 58S12 38 12 24a20 20 0 0 1 40 0c0 14-20 34-20 34z" {...traco(cor)} />
    <circle cx="32" cy="24" r="7" {...traco(cor)} />
  </Svg>
);
/** Calendário (entrega). */
export const IcoCalendario: React.FC<P> = ({size = 48, cor = C.creme, style}) => (
  <Svg size={size} style={style}>
    <rect x="8" y="12" width="48" height="44" rx="6" {...traco(cor)} />
    <path d="M8 26h48M20 6v12M44 6v12" {...traco(cor)} />
  </Svg>
);
/** WhatsApp (balão verde com telefone). */
export const IcoWhatsApp: React.FC<{size?: number}> = ({size = 64}) => (
  <Svg size={size}>
    <path
      d="M32 5C17.1 5 5 16.9 5 31.6c0 5 1.4 9.7 3.9 13.7L5.4 58.5l13.7-3.6c3.8 2.1 8.2 3.3 12.9 3.3 14.9 0 27-11.9 27-26.6S46.9 5 32 5z"
      fill={C.whatsapp}
    />
    <path
      d="M32 11.2c-11.5 0-20.8 9.1-20.8 20.4 0 4.3 1.4 8.3 3.7 11.6l-2.3 8.5 8.8-2.3c3.1 1.9 6.8 2.9 10.6 2.9 11.5 0 20.8-9.1 20.8-20.4S43.5 11.2 32 11.2z"
      fill="none"
      stroke="#fff"
      strokeWidth={3.2}
    />
    <g transform="translate(19.6 19.4) scale(1.03)">
      <path
        d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
        fill="#fff"
      />
    </g>
  </Svg>
);
