import React from 'react';
import {Scene} from '../components/Scene';
import {Kicker, Line} from '../components/Line';
import {Pill} from '../components/Pill';
import {HouseIcon, IconTile} from '../components/Icons';
import {COLORS, type CenaProps} from '../theme';
import {easeInOut, easeOut, pop, prog, punch, useT} from '../anim';

// 0–2,5 s · "Quer comprar pelo Minha Casa Minha Vida?"
export const S1Hook: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  // O 1º frame já mostra a pergunta inteira (vira a miniatura no WhatsApp);
  // os textos só "assentam" com um leve zoom.
  const settle = (t0: number, amt = 0.05) => 1 + amt * (1 - easeOut(prog(t, t0, 0.45)));
  const ul = easeInOut(prog(t, 1.25, 0.35));
  return (
    <Scene dur={dur} enter={false}>
      <div style={{position: 'absolute', left: 465, top: 392, transform: `scale(${settle(0, 0.15)})`}}>
        <IconTile size={150} style={{transform: `rotate(${((1 - easeOut(prog(t, 0, 0.6))) * -10).toFixed(2)}deg)`}}>
          <HouseIcon size={86} />
        </IconTile>
      </div>
      <Kicker y={598} style={{transform: `scale(${settle(0.02)})`}}>
        quer comprar pelo
      </Kicker>
      <Line y={676} size={140} style={{transform: `scale(${settle(0.04)})`}}>
        Minha Casa
      </Line>
      <Line y={824} size={140} color={COLORS.orange} style={{transform: `scale(${settle(0.08) * punch(t, 1.75, 0.05)})`}}>
        Minha Vida?
      </Line>
      <div
        style={{
          position: 'absolute',
          left: 125,
          top: 970,
          width: 830 * ul,
          height: 12,
          borderRadius: 6,
          background: COLORS.black,
          opacity: ul > 0 ? 1 : 0,
        }}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1040, display: 'flex', justifyContent: 'center', gap: 22}}>
        <div style={pop(t, 0.8)}>
          <Pill size={54}>passo a passo</Pill>
        </div>
        <div style={pop(t, 1.0)}>
          <Pill size={54} filled>
            Uberlândia
          </Pill>
        </div>
      </div>
    </Scene>
  );
};
