import React from 'react';
import {COLORS} from '../theme';

type IconProps = {size?: number; color?: string; stroke?: number};

const Svg: React.FC<{size: number; children: React.ReactNode}> = ({size, children}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{display: 'block'}}>
    {children}
  </svg>
);

const st = (color: string, w: number) => ({
  fill: 'none',
  stroke: color,
  strokeWidth: w,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

export const HouseIcon: React.FC<IconProps> = ({size = 64, color = COLORS.orange, stroke = 5}) => (
  <Svg size={size}>
    <path d="M6 30 L32 8 L58 30" {...st(color, stroke)} />
    <path d="M13 25 V53 a5 5 0 0 0 5 5 H46 a5 5 0 0 0 5-5 V25" {...st(color, stroke)} />
    <path d="M26 58 V44 a6 6 0 0 1 12 0 V58" {...st(color, stroke)} />
  </Svg>
);

export const WalletIcon: React.FC<IconProps> = ({size = 64, color = COLORS.orange, stroke = 5}) => (
  <Svg size={size}>
    <path d="M8 20 h42 a6 6 0 0 1 6 6 v24 a6 6 0 0 1-6 6 H14 a6 6 0 0 1-6-6 Z" {...st(color, stroke)} />
    <path d="M10 20 L40 9 l4 11" {...st(color, stroke)} />
    <path d="M56 32 h-10 a6 6 0 0 0 0 12 h10" {...st(color, stroke)} />
  </Svg>
);

export const PercentIcon: React.FC<IconProps> = ({size = 64, color = COLORS.orange, stroke = 5}) => (
  <Svg size={size}>
    <circle cx="19" cy="19" r="8" {...st(color, stroke)} />
    <circle cx="45" cy="45" r="8" {...st(color, stroke)} />
    <path d="M48 12 L16 52" {...st(color, stroke)} />
  </Svg>
);

export const GiftIcon: React.FC<IconProps> = ({size = 64, color = COLORS.orange, stroke = 5}) => (
  <Svg size={size}>
    <path d="M11 30 h42 v22 a5 5 0 0 1-5 5 H16 a5 5 0 0 1-5-5 Z" {...st(color, stroke)} />
    <path d="M7 21 h50 v9 H7 Z" {...st(color, stroke)} />
    <path d="M32 21 v36" {...st(color, stroke)} />
    <path d="M32 21 c-4-10-17-11-15-3 c1 3 8 3 15 3 c7 0 14 0 15-3 c2-8-11-7-15 3" {...st(color, stroke)} />
  </Svg>
);

export const LayersIcon: React.FC<IconProps> = ({size = 64, color = COLORS.white, stroke = 5}) => (
  <Svg size={size}>
    <path d="M32 8 L57 21 L32 34 L7 21 Z" {...st(color, stroke)} />
    <path d="M7 32 L32 45 L57 32" {...st(color, stroke)} />
    <path d="M7 43 L32 56 L57 43" {...st(color, stroke)} />
  </Svg>
);

export const DocSearchIcon: React.FC<IconProps> = ({size = 64, color = COLORS.orange, stroke = 5}) => (
  <Svg size={size}>
    <path d="M40 58 H16 a5 5 0 0 1-5-5 V11 a5 5 0 0 1 5-5 H37 l13 13 v12" {...st(color, stroke)} />
    <path d="M37 6 v13 h13" {...st(color, stroke)} />
    <path d="M19 27 h16 M19 36 h10" {...st(color, stroke)} />
    <circle cx="44" cy="44" r="8" {...st(color, stroke)} />
    <path d="M50 50 l7 7" {...st(color, stroke)} />
  </Svg>
);

export const InfoIcon: React.FC<IconProps> = ({size = 64, color = COLORS.orange, stroke = 5}) => (
  <Svg size={size}>
    <circle cx="32" cy="32" r="25" {...st(color, stroke)} />
    <path d="M32 29 v16" {...st(color, stroke + 1)} />
    <circle cx="32" cy="19.5" r="3.6" fill={color} />
  </Svg>
);

export const CheckIcon: React.FC<IconProps> = ({size = 64, color = COLORS.white, stroke = 7}) => (
  <Svg size={size}>
    <path d="M15 33 L27 45 L50 20" {...st(color, stroke)} />
  </Svg>
);

export const CoinIcon: React.FC<IconProps> = ({size = 64, color = COLORS.white, stroke = 5}) => (
  <Svg size={size}>
    <circle cx="32" cy="32" r="24" {...st(color, stroke)} />
    <path d="M32 18 v28" {...st(color, stroke)} />
    <path d="M40 24 c-2-3-5-4-8-4 c-5 0-8 3-8 6 c0 8 16 4 16 12 c0 3-3 6-8 6 c-4 0-7-2-9-5" {...st(color, stroke - 1)} />
  </Svg>
);

/** Ícone de app de mensagens no estilo WhatsApp (balão verde + telefone). */
export const WhatsAppIcon: React.FC<{size?: number}> = ({size = 64}) => (
  <Svg size={size}>
    <path
      d="M32 5C17.1 5 5 16.9 5 31.6c0 5 1.4 9.7 3.9 13.7L5.4 58.5l13.7-3.6c3.8 2.1 8.2 3.3 12.9 3.3 14.9 0 27-11.9 27-26.6S46.9 5 32 5z"
      fill={COLORS.whatsapp}
    />
    <path
      d="M32 11.2c-11.5 0-20.8 9.1-20.8 20.4 0 4.3 1.4 8.3 3.7 11.6l-2.3 8.5 8.8-2.3c3.1 1.9 6.8 2.9 10.6 2.9 11.5 0 20.8-9.1 20.8-20.4S43.5 11.2 32 11.2z"
      fill="none"
      stroke={COLORS.white}
      strokeWidth={3.2}
    />
    <g transform="translate(19.6 19.4) scale(1.03)">
      <path
        d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
        fill={COLORS.white}
      />
    </g>
  </Svg>
);

/** Quadradinho branco com borda laranja (como os "ícones de app" da referência). */
export const IconTile: React.FC<{
  size: number;
  radius?: number;
  filled?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({size, radius = 34, filled = false, style, children}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius,
      background: filled ? COLORS.orange : COLORS.white,
      border: `4px solid ${COLORS.orange}`,
      boxShadow: '0 22px 40px -18px rgba(120,60,10,0.45), 0 4px 12px rgba(0,0,0,0.05)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);
