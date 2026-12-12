import React from 'react';
import {interpolate, Sequence, spring, useCurrentFrame} from 'remotion';
import {C, FONT, FPS, type Grafico} from '../theme';

const useEntradaSaida = (dur: number) => {
  const frame = useCurrentFrame();
  const ent = spring({frame, fps: FPS, config: {damping: 15, stiffness: 170}});
  const sai = interpolate(frame, [dur * FPS - 8, dur * FPS], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return {frame, k: Math.min(ent, sai)};
};

/** Etiqueta de capítulo no alto da tela (entra pela esquerda). */
const Capitulo: React.FC<{texto: string; dur: number}> = ({texto, dur}) => {
  const {k} = useEntradaSaida(dur);
  return (
    <div style={{position: 'absolute', top: 268, left: 0, transform: `translateX(${(k - 1) * 700}px)`, display: 'flex', alignItems: 'stretch'}}>
      <div style={{width: 18, backgroundColor: C.branco}} />
      <div
        style={{
          backgroundColor: C.vermelho,
          color: C.branco,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 44,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          padding: '16px 34px 18px 26px',
          boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
        }}
      >
        {texto}
      </div>
    </div>
  );
};

/** Cartão "META 2026 +30%" que recebe o carimbo SUPERADA na hora em que ele fala. */
const Meta: React.FC<{dur: number; supera: number}> = ({dur, supera}) => {
  const {frame, k} = useEntradaSaida(dur);
  const carimbo = spring({frame: frame - supera * FPS, fps: FPS, config: {damping: 9, stiffness: 200, mass: 0.7}});
  const visto = frame >= supera * FPS;
  return (
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * -60}px)`}}>
      <div style={{position: 'relative', backgroundColor: 'rgba(14,12,13,0.82)', borderRadius: 28, padding: '26px 54px 30px', textAlign: 'center', border: `4px solid ${C.vermelho}`}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: '0.18em', color: C.branco, opacity: 0.85}}>META DE 2026</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 170, lineHeight: 1, color: C.branco, opacity: visto ? 0.55 : 1}}>+30%</div>
        {visto && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '58%',
              transform: `translate(-50%, -50%) rotate(-9deg) scale(${2.2 - 1.2 * carimbo})`,
              opacity: Math.min(1, carimbo * 1.5),
              border: `8px solid ${C.vermelho}`,
              borderRadius: 16,
              padding: '6px 26px 10px',
              backgroundColor: 'rgba(255,255,255,0.96)',
              color: C.vermelho,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 92,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
              boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
            }}
          >
            SUPERADA ✓
          </div>
        )}
      </div>
    </div>
  );
};

/** Número grande com duas linhas (ex.: 20 VENDAS EM 12 DIAS), com contagem rápida. */
const Numero: React.FC<{dur: number; grande: string; linha1: string; linha2: string}> = ({dur, grande, linha1, linha2}) => {
  const {frame, k} = useEntradaSaida(dur);
  const alvo = parseInt(grande, 10);
  const n = Number.isNaN(alvo) ? grande : String(Math.round(interpolate(frame, [4, 22], [0, alvo], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  return (
    <div style={{position: 'absolute', top: 290, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${0.85 + 0.15 * k})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, backgroundColor: C.vermelho, borderRadius: 28, padding: '18px 44px 22px 36px', boxShadow: '0 18px 44px rgba(0,0,0,0.4)'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 190, lineHeight: 0.95, color: C.branco, minWidth: 210, textAlign: 'right'}}>{n}</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.02, color: C.branco, textTransform: 'uppercase'}}>
          {linha1}
          <br />
          <span style={{fontWeight: 700, fontSize: 48, opacity: 0.92}}>{linha2}</span>
        </div>
      </div>
    </div>
  );
};

export const GraficoView: React.FC<{g: Grafico}> = ({g}) => {
  const dur = g.ate - g.de;
  return (
    <Sequence from={Math.round(g.de * FPS)} durationInFrames={Math.round(dur * FPS)} layout="none">
      {g.tipo === 'capitulo' && <Capitulo texto={g.texto} dur={dur} />}
      {g.tipo === 'meta' && <Meta dur={dur} supera={g.supera} />}
      {g.tipo === 'numero' && <Numero dur={dur} grande={g.grande} linha1={g.linha1} linha2={g.linha2} />}
    </Sequence>
  );
};
