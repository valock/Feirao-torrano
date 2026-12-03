import React from 'react';
import {Scene} from '../components/Scene';
import {Line, O} from '../components/Line';
import {Log, WLabel, Window} from '../components/Window';
import {CoinIcon, InfoIcon} from '../components/Icons';
import {COLORS, FONT, type CenaProps} from '../theme';
import {easeInOut, pop, prog, punch, useT} from '../anim';

const BAR_W = 940 - 68;

// 14,6–20 s · "FGTS pode ajudar na entrada." + "Se você tiver saldo e atender às regras."
export const S4FGTS: React.FC<CenaProps> = ({dur, from}) => {
  const t = useT();
  const fill = easeInOut(prog(t, 2.35, 0.85)) * 0.46;
  const lbl = prog(t, 2.8, 0.25);
  return (
    <Scene dur={dur}>
      <Line y={262} size={290} ls={-0.02} color={COLORS.orange} style={pop(t, 0.2, {s0: 0.7, blur: 22})}>
        FGTS
      </Line>
      <Line y={570} size={135} style={pop(t, 1.3)}>
        pode ajudar
      </Line>
      <Line y={713} size={135} style={pop(t, 1.9)}>
        na <O>entrada.</O>
      </Line>

      <Window
        x={70}
        y={905}
        w={940}
        h={590}
        title="simulação · entrada"
        tag="● FGTS"
        style={pop(t, 2.15, {dy: 70, s0: 0.95, blur: 18})}
      >
        <WLabel y={30}>composição da entrada</WLabel>
        {/* barra: parte do FGTS (ilustrativa) + restante hachurado */}
        <div
          style={{
            position: 'absolute',
            left: 34,
            top: 84,
            width: BAR_W,
            height: 84,
            borderRadius: 24,
            border: '2px solid #E3DED4',
            background: 'repeating-linear-gradient(135deg, #EEEAE2 0 14px, #F8F6F2 14px 28px)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: BAR_W * fill,
              borderRadius: 22,
              background: 'linear-gradient(90deg, #FF6A00, #FF8A2A)',
              boxShadow: '4px 0 18px rgba(255,106,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              paddingLeft: 26,
              overflow: 'hidden',
            }}
          >
            <div style={{opacity: lbl, display: 'flex', alignItems: 'center', gap: 12}}>
              <CoinIcon size={44} />
              <span style={{fontFamily: FONT.sans, fontWeight: 900, fontSize: 40, color: COLORS.white, letterSpacing: '-0.01em'}}>
                FGTS
              </span>
            </div>
          </div>
        </div>
        {/* subtexto em destaque */}
        <div
          style={{
            position: 'absolute',
            left: 34,
            right: 34,
            top: 196,
            height: 148,
            borderRadius: 20,
            background: COLORS.orangeSoft,
            borderLeft: `8px solid ${COLORS.orange}`,
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            padding: '0 30px',
            ...pop(t, 2.6, {dy: 20, s0: 0.97}),
            scale: String(punch(t, 4.35, 0.04)),
          }}
        >
          <InfoIcon size={60} />
          <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: COLORS.black, letterSpacing: '-0.01em'}}>
            <div>
              Se você tiver <O w={800}>saldo</O> e
            </div>
            <div>
              atender às <O w={800}>regras</O>.
            </div>
          </div>
        </div>
        <Log
          t={t}
          h={120}
          offset={from}
          lines={[
            {t0: 3.3, text: 'saldo do FGTS: consultar'},
            {t0: 3.8, text: 'regras de uso: conferir'},
          ]}
        />
      </Window>
    </Scene>
  );
};
