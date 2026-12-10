import React from 'react';
import {Scene} from '../components/Scene';
import {Kicker, Line} from '../components/Line';
import {Log, Row, type RowState, WLabel, Window} from '../components/Window';
import {COLORS, FONT, type CenaProps} from '../theme';
import {pop, punch, useT} from '../anim';

const ITENS = ['Renda familiar', 'CPF sem restrição', 'Primeiro imóvel'];
// cada item acende quando a voz fala: "renda" / "CPF sem restrição" / "e primeiro imóvel"
const ATIVA = [2.55, 3.2, 4.85];
const FEITA = [3.15, 4.75, 5.55];

// 2,5–8,8 s · "Primeiro: veja se você se enquadra." + janela com 3 itens
export const S2Enquadra: React.FC<CenaProps> = ({dur, from}) => {
  const t = useT();
  const state = (i: number): RowState => (t >= FEITA[i] ? 'done' : t >= ATIVA[i] ? 'active' : 'pending');
  const tudo = t >= FEITA[2];
  return (
    <Scene dur={dur}>
      <Kicker y={292} style={pop(t, 0.22)}>
        primeiro:
      </Kicker>
      <Line y={368} size={135} style={pop(t, 0.85)}>
        veja se você
      </Line>
      <Line y={512} size={135} color={COLORS.orange} style={{...pop(t, 1.45), scale: String(punch(t, 5.6, 0.05))}}>
        se enquadra.
      </Line>
      <Window
        x={70}
        y={740}
        w={940}
        h={800}
        title="checklist-mcmv"
        tag={tudo ? '✓ conferido' : '● etapa 1'}
        style={pop(t, 1.9, {dy: 70, s0: 0.95, blur: 18})}
      >
        <WLabel y={30}>antes de tudo · 3 pontos</WLabel>
        {ITENS.map((txt, i) => (
          <Row
            key={txt}
            y={82 + i * 136}
            h={120}
            state={state(i)}
            badge={i + 1}
            title={txt}
            pulse={Math.sin(t * 9) * 0.5 + 0.5}
            right={
              state(i) === 'active' ? (
                <span style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 24, color: COLORS.orange}}>
                  ● conferindo
                </span>
              ) : null
            }
            style={pop(t, 2.15 + i * 0.12, {dy: 20, blur: 10, s0: 0.97})}
          />
        ))}
        <Log
          t={t}
          h={214}
          offset={from}
          lines={[
            {t0: 2.0, text: 'checklist aberto'},
            {t0: 3.15, text: 'renda familiar', kind: 'ok'},
            {t0: 4.75, text: 'cpf sem restrição', kind: 'ok'},
            {t0: 5.55, text: 'primeiro imóvel', kind: 'ok'},
          ]}
        />
      </Window>
    </Scene>
  );
};
