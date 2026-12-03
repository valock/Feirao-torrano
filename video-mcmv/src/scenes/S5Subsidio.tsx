import React from 'react';
import {Scene} from '../components/Scene';
import {Line, O} from '../components/Line';
import {Pill} from '../components/Pill';
import {Log, WLabel, Window} from '../components/Window';
import {DocSearchIcon, IconTile} from '../components/Icons';
import {COLORS, FONT, type CenaProps} from '../theme';
import {easeInOut, pop, prog, useT} from '../anim';

const Skel: React.FC<{x: number; y: number; w: number; t: number}> = ({x, y, w, t}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: 26,
      borderRadius: 13,
      background: `linear-gradient(90deg, #ECE8E0 0%, #F8F6F1 ${((t * 0.9) % 1) * 100}%, #ECE8E0 100%)`,
    }}
  />
);

// 20–25 s · "Subsídio? Possibilidade. Depende do seu perfil."
export const S5Subsidio: React.FC<CenaProps> = ({dur, from}) => {
  const t = useT();
  const scan = prog(t, 3.5, 1.0);
  const bar = easeInOut(prog(t, 3.5, 1.0)) * 0.72;
  const scanY = 20 + ((scan * 2) % 1) * 150;
  return (
    <Scene dur={dur}>
      <Line y={284} size={180} style={pop(t, 0.2, {s0: 0.8, blur: 18})}>
        Subsídio<O>?</O>
      </Line>
      <Line y={482} size={125} color={COLORS.orange} style={pop(t, 1.45, {s0: 0.7, blur: 20})}>
        Possibilidade.
      </Line>
      <div style={{position: 'absolute', left: 0, right: 0, top: 652, display: 'flex', justifyContent: 'center', gap: 22}}>
        <div style={pop(t, 2.55)}>
          <Pill size={58}>depende do</Pill>
        </div>
        <div style={pop(t, 3.15)}>
          <Pill size={58} filled>
            seu perfil
          </Pill>
        </div>
      </div>

      <Window
        x={70}
        y={820}
        w={940}
        h={620}
        title="análise de perfil"
        tag="● em análise"
        style={pop(t, 3.35, {dy: 70, s0: 0.95, blur: 18})}
      >
        <div style={{position: 'absolute', left: 34, top: 30}}>
          <IconTile size={132} radius={30} style={{background: COLORS.orangeSoft}}>
            <DocSearchIcon size={78} />
          </IconTile>
        </div>
        <Skel x={200} y={48} w={560} t={t} />
        <Skel x={200} y={92} w={450} t={t + 0.2} />
        <Skel x={200} y={136} w={320} t={t + 0.4} />
        {scan > 0 && scan < 1 ? (
          <div
            style={{
              position: 'absolute',
              left: 20,
              right: 20,
              top: scanY,
              height: 6,
              borderRadius: 3,
              background: 'linear-gradient(90deg, rgba(255,106,0,0), rgba(255,106,0,0.9), rgba(255,106,0,0))',
              boxShadow: '0 0 24px rgba(255,106,0,0.6)',
            }}
          />
        ) : null}

        <WLabel y={198}>análise</WLabel>
        <div
          style={{
            position: 'absolute',
            right: 34,
            top: 196,
            fontFamily: FONT.mono,
            fontWeight: 700,
            fontSize: 24,
            color: COLORS.orange,
          }}
        >
          em andamento
        </div>
        <div style={{position: 'absolute', left: 34, right: 34, top: 242, height: 16, borderRadius: 8, background: '#ECE8E0', overflow: 'hidden'}}>
          <div style={{width: `${bar * 100}%`, height: '100%', borderRadius: 8, background: COLORS.orange}} />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 34,
            right: 34,
            top: 290,
            height: 108,
            borderRadius: 22,
            background: '#F5F2EC',
            display: 'flex',
            alignItems: 'center',
            padding: '0 28px',
            fontFamily: FONT.sans,
            fontWeight: 800,
            fontSize: 42,
            color: COLORS.black,
            ...pop(t, 3.6, {dy: 16, s0: 0.98}),
          }}
        >
          Subsídio
          <div style={{flex: 1}} />
          <div style={pop(t, 4.3, {s0: 0.6, dy: 0})}>
            <Pill size={34} filled>
              possibilidade
            </Pill>
          </div>
        </div>
        <Log
          t={t}
          h={120}
          offset={from}
          lines={[
            {t0: 3.7, text: 'perfil em análise'},
            {t0: 4.45, text: 'sujeito à análise de crédito'},
          ]}
        />
      </Window>
    </Scene>
  );
};
