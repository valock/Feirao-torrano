import React from 'react';
import {COLORS, FONT} from '../theme';
import {CheckIcon, HouseIcon} from './Icons';
import {mmss, pop} from '../anim';

export const TITLE_H = 84;

/** "Janela" de interface estilizada (barra com 3 bolinhas, título e etiqueta). */
export const Window: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  tag?: React.ReactNode;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({x, y, w, h, title, tag, style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      background: '#FFFEFC',
      borderRadius: 28,
      border: '2px solid rgba(17,17,17,0.07)',
      boxShadow: '0 50px 90px -40px rgba(70,45,10,0.42), 0 10px 30px rgba(70,45,10,0.08)',
      overflow: 'hidden',
      ...style,
    }}
  >
    <div
      style={{
        height: TITLE_H,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '0 30px',
        background: COLORS.panel,
        borderBottom: `2px solid ${COLORS.line}`,
      }}
    >
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />
      ))}
      <div style={{width: 12}} />
      <HouseIcon size={30} stroke={6} />
      <div
        style={{
          fontFamily: FONT.sans,
          fontWeight: 700,
          fontSize: 30,
          color: COLORS.black,
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </div>
      <div style={{flex: 1}} />
      {tag ? (
        <div
          style={{
            fontFamily: FONT.mono,
            fontWeight: 700,
            fontSize: 24,
            color: COLORS.orange,
            whiteSpace: 'nowrap',
          }}
        >
          {tag}
        </div>
      ) : null}
    </div>
    <div style={{position: 'relative', height: h - TITLE_H}}>{children}</div>
  </div>
);

/** Rótulo em caixa alta (ex.: "PASSO A PASSO"). */
export const WLabel: React.FC<{x?: number; y: number; style?: React.CSSProperties; children: React.ReactNode}> = ({
  x = 34,
  y,
  style,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      fontFamily: FONT.sans,
      fontWeight: 700,
      fontSize: 24,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: COLORS.gray,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export type RowState = 'pending' | 'active' | 'done';

/** Linha de checklist/etapa com estados pendente → ativa → concluída. */
export const Row: React.FC<{
  y: number;
  h: number;
  state: RowState;
  badge?: React.ReactNode;
  title: string;
  right?: React.ReactNode;
  pulse?: number;
  style?: React.CSSProperties;
}> = ({y, h, state, badge, title, right, pulse = 0, style}) => {
  const active = state === 'active';
  const done = state === 'done';
  return (
    <div
      style={{
        position: 'absolute',
        left: 34,
        right: 34,
        top: y,
        height: h,
        borderRadius: 22,
        background: active ? COLORS.white : '#F5F2EC',
        border: `3px solid ${active ? COLORS.orange : 'transparent'}`,
        boxShadow: active ? `0 16px 34px -14px rgba(255,106,0,${0.45 + pulse * 0.2})` : 'none',
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '0 28px',
        ...style,
      }}
    >
      <div
        style={{
          width: 58,
          height: 58,
          borderRadius: 29,
          flex: '0 0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: 28,
          color: active ? COLORS.white : done ? COLORS.white : COLORS.gray,
          background: active || done ? COLORS.orange : 'transparent',
          border: `3px solid ${active || done ? COLORS.orange : COLORS.grayLight}`,
        }}
      >
        {done ? <CheckIcon size={36} /> : badge}
      </div>
      <div
        style={{
          fontFamily: FONT.sans,
          fontWeight: 800,
          fontSize: 42,
          letterSpacing: '-0.015em',
          color: COLORS.black,
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </div>
      <div style={{flex: 1}} />
      {right}
    </div>
  );
};

export type LogLine = {t0: number; text: string; kind?: 'run' | 'ok'; at?: number};

/** Rodapé de "terminal" da janela, com horário e status. */
export const Log: React.FC<{lines: LogLine[]; t: number; h: number; offset: number}> = ({lines, t, h, offset}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: h,
      background: '#F7F5F0',
      borderTop: `2px solid ${COLORS.line}`,
      padding: '22px 34px',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      fontFamily: FONT.mono,
      fontSize: 25,
      fontWeight: 500,
      lineHeight: 1.25,
    }}
  >
    {lines.map((l, i) => (
      <div key={i} style={{display: 'flex', gap: 18, whiteSpace: 'nowrap', ...pop(t, l.t0, {dy: 10, blur: 8, s0: 1})}}>
        <span style={{color: '#A39E94'}}>{mmss(offset + (l.at ?? l.t0))}</span>
        <span style={{color: l.kind === 'ok' ? COLORS.green : COLORS.orangeDeep}}>
          {l.kind === 'ok' ? '✓' : '●'} {l.text}
        </span>
      </div>
    ))}
  </div>
);
