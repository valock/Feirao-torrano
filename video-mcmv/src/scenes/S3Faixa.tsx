import React from 'react';
import {Scene} from '../components/Scene';
import {Kicker, Line, O} from '../components/Line';
import {GiftIcon, LayersIcon, PercentIcon, WalletIcon} from '../components/Icons';
import {COLORS, FONT, type CenaProps} from '../theme';
import {easeInOut, pop, prog, punch, useT} from '../anim';

const Node: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  filled?: boolean;
  column?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({x, y, w, h, filled, column, style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 32,
      background: filled ? COLORS.orange : COLORS.white,
      border: `4px solid ${COLORS.orange}`,
      boxShadow: filled
        ? '0 24px 44px -16px rgba(255,106,0,0.65)'
        : '0 24px 44px -20px rgba(120,60,10,0.42)',
      display: 'flex',
      flexDirection: column ? 'column' : 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: column ? 12 : 20,
      fontFamily: FONT.sans,
      fontWeight: 800,
      fontSize: 44,
      letterSpacing: '-0.015em',
      lineHeight: 1.1,
      textAlign: 'center',
      color: filled ? COLORS.white : COLORS.black,
      ...style,
    }}
  >
    {children}
  </div>
);

// ponto numa curva de Bézier cúbica
const bez = (p: number, a: number[], b: number[], c: number[], d: number[]) => {
  const u = 1 - p;
  return [0, 1].map(
    (k) => u * u * u * a[k] + 3 * u * u * p * b[k] + 3 * u * p * p * c[k] + p * p * p * d[k],
  );
};

// ponto a uma fração do comprimento da curva (acompanha o traço desenhado)
const bezAt = (frac: number, c: {a: number[]; b: number[]; c: number[]; d: number[]}) => {
  const pts = Array.from({length: 65}, (_, i) => bez(i / 64, c.a, c.b, c.c, c.d));
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const alvo = frac * acc[acc.length - 1];
  let i = 1;
  while (i < acc.length - 1 && acc[i] < alvo) i++;
  const k = (alvo - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]);
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
};

const AB = {a: [540, 786], d: [540, 862]};
const BC1 = {a: [540, 986], b: [540, 1046], c: [280, 1030], d: [280, 1084]};
const BC2 = {a: [540, 986], b: [540, 1046], c: [800, 1030], d: [800, 1084]};

// 8,8–14,6 s · "Sua renda define a faixa." + "A faixa define a taxa e a possibilidade de subsídio."
export const S3Faixa: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  const lAB = easeInOut(prog(t, 1.35, 0.3));
  const lB = easeInOut(prog(t, 2.5, 0.45));
  const line = {stroke: COLORS.orange, strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none'};

  // bolinha na ponta de cada fio enquanto ele é desenhado
  const dots: number[][] = [];
  if (lAB > 0 && lAB < 1) dots.push([540, AB.a[1] + (AB.d[1] - AB.a[1]) * lAB]);
  if (lB > 0 && lB < 1) dots.push(bezAt(lB, BC1), bezAt(lB, BC2));

  return (
    <Scene dur={dur}>
      <Kicker y={292} style={pop(t, 0.2)}>
        sua renda define
      </Kicker>
      <Line y={362} size={210} style={pop(t, 1.2, {s0: 0.8, blur: 18})}>
        a <O>faixa</O>
      </Line>

      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M${AB.a} L${AB.d}`} {...line} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lAB} opacity={lAB > 0 ? 1 : 0} />
        {[BC1, BC2].map((c, i) => (
          <path
            key={i}
            d={`M${c.a} C${c.b} ${c.c} ${c.d}`}
            {...line}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - lB}
            opacity={lB > 0 ? 1 : 0}
          />
        ))}
        {dots.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={22} fill={COLORS.orange} opacity={0.25} />
            <circle cx={x} cy={y} r={12} fill={COLORS.orange} />
          </g>
        ))}
      </svg>

      <Node x={270} y={662} w={540} h={124} style={pop(t, 0.5, {dy: 30})}>
        <WalletIcon size={60} />
        Renda familiar
      </Node>
      <Node
        x={340}
        y={862}
        w={400}
        h={124}
        filled
        style={{...pop(t, 1.55, {dy: 30, s0: 0.8}), scale: String(punch(t, 2.2, 0.07))}}
      >
        <LayersIcon size={58} />
        sua faixa
      </Node>
      <Node
        x={70}
        y={1084}
        w={420}
        h={196}
        column
        style={{...pop(t, 3.25, {dy: 30}), scale: String(punch(t, 4.95, 0.05))}}
      >
        <PercentIcon size={72} />
        Taxa
      </Node>
      <Node
        x={590}
        y={1084}
        w={420}
        h={196}
        column
        style={{...pop(t, 3.95, {dy: 30}), fontSize: 36, scale: String(punch(t, 4.95, 0.05))}}
      >
        <GiftIcon size={72} />
        <span>
          Possibilidade
          <br />
          de subsídio
        </span>
      </Node>

      <Line y={1338} size={50} weight={600} ls={-0.01} lh={1.25} style={pop(t, 4.35, {dy: 16})}>
        A faixa define a <O w={800}>taxa</O> e a
      </Line>
      <Line y={1403} size={50} weight={600} ls={-0.01} lh={1.25} style={pop(t, 4.6, {dy: 16})}>
        <O w={800}>possibilidade de subsídio</O>.
      </Line>
      {/* batida extra: sublinhado que "risca" a frase-chave */}
      <div
        style={{
          position: 'absolute',
          left: 198,
          top: 1470,
          width: 670 * easeInOut(prog(t, 4.95, 0.3)),
          height: 8,
          borderRadius: 4,
          background: COLORS.black,
          opacity: t >= 4.95 ? 1 : 0,
        }}
      />
    </Scene>
  );
};
