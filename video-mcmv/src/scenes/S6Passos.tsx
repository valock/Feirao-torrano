import React from 'react';
import {Scene} from '../components/Scene';
import {Kicker, Line, O} from '../components/Line';
import {Log, Row, type RowState, WLabel, Window} from '../components/Window';
import {WhatsAppIcon} from '../components/Icons';
import {COLORS, FONT, type CenaProps} from '../theme';
import {easeInOut, pop, prog, typed, useT} from '../anim';

const ETAPAS = ['Simulação pela Caixa', 'Escolha do imóvel', 'Análise de crédito', 'Assinatura'];
// cada etapa acende quando a voz fala o nome dela
const ATIVA = [0.3, 1.62, 2.74, 3.9];
const FEITA = [1.55, 2.68, 3.85, 4.6];
const MSG = 'Quero fazer minha simulação!';

// 25–30,3 s · passo a passo em janela + ícone do WhatsApp
export const S6Passos: React.FC<CenaProps> = ({dur, from}) => {
  const t = useT();
  const state = (i: number): RowState => (t >= FEITA[i] ? 'done' : t >= ATIVA[i] ? 'active' : 'pending');
  const atual = Math.min(4, Math.max(1, ATIVA.filter((a) => t >= a).length));
  const fio = easeInOut(prog(t, 3.85, 0.2));
  const msg = typed(MSG, t, 4.2, 60);
  return (
    <Scene dur={dur}>
      <Kicker y={284} style={pop(t, 0.04)}>
        como funciona
      </Kicker>
      <Line y={352} size={125} style={pop(t, 0.1)}>
        passo a <O>passo</O>
      </Line>

      <Window
        x={70}
        y={545}
        w={940}
        h={790}
        title="mcmv · etapas"
        tag={`● etapa ${atual} de 4`}
        style={pop(t, 0.05, {dy: 70, s0: 0.95, blur: 18})}
      >
        <WLabel y={30}>da simulação à assinatura</WLabel>
        {ETAPAS.map((e, i) => (
          <Row
            key={e}
            y={82 + i * 120}
            h={108}
            state={state(i)}
            badge={i + 1}
            title={e}
            pulse={Math.sin(t * 9) * 0.5 + 0.5}
            right={
              state(i) === 'active' ? (
                <span style={{fontFamily: FONT.mono, fontWeight: 700, fontSize: 24, color: COLORS.orange}}>● agora</span>
              ) : null
            }
            style={pop(t, 0.12 + i * 0.08, {dy: 20, blur: 10, s0: 0.97})}
          />
        ))}
        <Log
          t={t}
          h={120}
          offset={from}
          lines={[
            {t0: 0.4, text: 'simulação iniciada'},
            {t0: 4.6, text: 'acompanhamento em todas as etapas', kind: 'ok'},
          ]}
        />
      </Window>

      {/* fio ligando a janela ao app */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path
          d="M177 1336 L177 1380"
          stroke={COLORS.orange}
          strokeWidth={6}
          strokeLinecap="round"
          fill="none"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - fio}
          opacity={fio > 0 ? 1 : 0}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: 84,
          top: 1380,
          width: 186,
          height: 170,
          borderRadius: 38,
          background: COLORS.white,
          border: `4px solid ${COLORS.orange}`,
          boxShadow: '0 24px 44px -18px rgba(120,60,10,0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          ...pop(t, 3.95, {dy: 40, s0: 0.6, blur: 16}),
        }}
      >
        <WhatsAppIcon size={88} />
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 25, color: COLORS.black}}>WhatsApp</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 296,
          top: 1398,
          width: 714,
          height: 130,
          borderRadius: 30,
          borderBottomLeftRadius: 8,
          background: COLORS.white,
          boxShadow: '0 24px 44px -20px rgba(70,45,10,0.4)',
          border: '2px solid rgba(17,17,17,0.06)',
          padding: '20px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          ...pop(t, 4.15, {dx: -30, dy: 0, s0: 0.9}),
        }}
      >
        <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 36, color: COLORS.black, whiteSpace: 'nowrap', height: 46}}>
          {msg}
          {msg.length < MSG.length ? <span style={{color: COLORS.orange}}>|</span> : null}
        </div>
        <div
          style={{
            alignSelf: 'flex-end',
            fontFamily: FONT.mono,
            fontWeight: 500,
            fontSize: 22,
            color: '#8A857C',
            opacity: prog(t, 4.72, 0.12),
          }}
        >
          agora <span style={{color: '#34B7F1'}}>✓✓</span>
        </div>
      </div>
    </Scene>
  );
};
