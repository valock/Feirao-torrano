import type React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const prog = (t: number, t0: number, d: number) => clamp01((t - t0) / d);
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeInOut = (x: number) => {
  const v = clamp01(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
export const backOut = (x: number, s = 1.70158) => {
  const v = clamp01(x);
  const c3 = s + 1;
  return 1 + c3 * Math.pow(v - 1, 3) + s * Math.pow(v - 1, 2);
};

/** Tempo local da cena em segundos. */
export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

const blur = (px: number) => (px > 0.05 ? `blur(${px.toFixed(2)}px)` : undefined);

export type PopOpts = {d?: number; blur?: number; dy?: number; dx?: number; s0?: number};

/** Entrada "pop" com desfoque (estilo da referência): some → nítido, com leve overshoot. */
export const pop = (t: number, t0: number, o: PopOpts = {}): React.CSSProperties => {
  const {d = 0.3, blur: b = 14, dy = 26, dx = 0, s0 = 0.9} = o;
  if (t < t0) return {opacity: 0};
  const p = prog(t, t0, d);
  const e = easeOut(p);
  const s = s0 + (1 - s0) * backOut(p, 1.4);
  return {
    opacity: clamp01(p * 1.8),
    filter: blur((1 - e) * b),
    transform: `translate(${((1 - e) * dx).toFixed(2)}px, ${((1 - e) * dy).toFixed(2)}px) scale(${s.toFixed(4)})`,
  };
};

/** Saída com desfoque (para trocar um bloco dentro da mesma cena). */
export const fadeOutBlur = (t: number, t0: number, d = 0.18): React.CSSProperties => {
  if (t < t0) return {};
  const p = easeInOut(prog(t, t0, d));
  return {opacity: 1 - p, filter: blur(p * 20), transform: `scale(${1 + p * 0.04})`};
};

/** Pulso curto de escala (ênfase). */
export const punch = (t: number, t0: number, amt = 0.06, d = 0.35) => {
  if (t < t0 || t > t0 + d) return 1;
  const p = (t - t0) / d;
  return 1 + amt * Math.sin(Math.PI * p);
};

/** Texto digitado. */
export const typed = (text: string, t: number, t0: number, cps = 32) => {
  const n = Math.floor(Math.max(0, t - t0) * cps);
  return text.slice(0, Math.min(text.length, n));
};

export const mmss = (sec: number) => {
  const s = Math.floor(sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/** Interpolação linear simples. */
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Entrada deslizando de um lado (sem desfoque), para cartões e faixas. */
export const slide = (t: number, t0: number, o: {d?: number; dx?: number; dy?: number} = {}): React.CSSProperties => {
  const {d = 0.45, dx = 0, dy = 40} = o;
  if (t < t0) return {opacity: 0};
  const e = easeOut(prog(t, t0, d));
  return {opacity: clamp01(prog(t, t0, d * 0.6)), transform: `translate(${((1 - e) * dx).toFixed(2)}px, ${((1 - e) * dy).toFixed(2)}px)`};
};
