import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Scene} from '../components/Scene';
import {Kicker, Line, O} from '../components/Line';
import {WhatsAppIcon} from '../components/Icons';
import {COLORS, CONTATO, FONT, type CenaProps} from '../theme';
import {easeInOut, easeOut, fadeOutBlur, pop, prog, punch, useT} from '../anim';

const TROCA = 1.75; // quando entra o "Chame agora." (junto com a voz)

const Label: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = COLORS.gray}) => (
  <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', textTransform: 'uppercase', color}}>
    {children}
  </div>
);

// 30,3–35 s · "Vagas e condições mudam." + barra de lotação → "Chame agora." + contatos
export const S7Cta: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  // lotação: 0 → 100 % com aceleração (como um contador que "dispara")
  const fill = easeInOut(prog(t, 0.45, 1.1));
  const pct = Math.round(fill * 100);
  const cheio = t >= 1.55;
  const glow = cheio ? 0.5 + 0.5 * Math.sin((t - 1.55) * 14) : 0;
  const enter = easeOut(prog(t, TROCA, 0.16));
  const pulse = t > 2.8 ? 0.5 + 0.5 * Math.sin((t - 2.8) * 6) : 0;

  return (
    <Scene dur={dur} exit={false}>
      {t < TROCA + 0.02 ? (
        <AbsoluteFill style={fadeOutBlur(t, TROCA - 0.18, 0.18)}>
          <Kicker y={322} style={pop(t, 0.15, {d: 0.22})}>
            vagas e condições
          </Kicker>
          <Line y={392} size={210} color={COLORS.orange} style={pop(t, 1.05, {s0: 0.75, blur: 20})}>
            mudam.
          </Line>
          <div style={{position: 'absolute', left: 70, right: 70, top: 700, height: 270, ...pop(t, 0.35, {dy: 30})}}>
            <Label color={cheio ? COLORS.orange : COLORS.gray}>agenda de atendimento · lotação</Label>
            <div style={{position: 'absolute', left: 0, right: 0, top: 46, height: 60, borderRadius: 30, background: '#E6E1D6', overflow: 'hidden'}}>
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: '100%',
                  borderRadius: 30,
                  background: 'repeating-linear-gradient(120deg, #FF6A00 0 26px, #FF7D1F 26px 52px)',
                  backgroundPosition: `${t * 120}px 0`,
                  boxShadow: `0 0 ${20 + glow * 30}px rgba(255,106,0,${0.35 + glow * 0.4})`,
                }}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 128,
                fontFamily: FONT.sans,
                fontWeight: 900,
                fontSize: 130,
                lineHeight: 1,
                letterSpacing: '-0.03em',
                color: COLORS.black,
                fontVariantNumeric: 'tabular-nums',
                transform: `scale(${punch(t, 1.55, 0.12, 0.3)})`,
                transformOrigin: 'right center',
              }}
            >
              {pct}%
            </div>
          </div>
        </AbsoluteFill>
      ) : null}

      {t >= TROCA - 0.02 ? (
        <AbsoluteFill style={{opacity: enter, filter: enter < 1 ? `blur(${((1 - enter) * 16).toFixed(2)}px)` : undefined}}>
          <Line y={330} size={200} style={pop(t, TROCA, {s0: 0.8, blur: 18})}>
            Chame
          </Line>
          <Line y={528} size={200} color={COLORS.orange} style={pop(t, TROCA + 0.14, {s0: 0.8, blur: 18})}>
            agora.
          </Line>

          <div
            style={{
              position: 'absolute',
              left: 70,
              top: 822,
              width: 940,
              height: 276,
              borderRadius: 38,
              background: COLORS.white,
              border: `4px solid ${COLORS.orange}`,
              boxShadow: `0 30px 60px -24px rgba(255,106,0,${0.45 + pulse * 0.25}), 0 0 0 ${pulse * 10}px rgba(255,106,0,0.10)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              ...pop(t, TROCA + 0.35, {dy: 50, s0: 0.92}),
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <WhatsAppIcon size={86} />
              <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 54, color: COLORS.black, letterSpacing: '-0.01em'}}>
                WhatsApp
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT.sans,
                fontWeight: 900,
                fontSize: 96,
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
                color: COLORS.black,
                whiteSpace: 'nowrap',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {CONTATO.whatsapp}
            </div>
          </div>

          <Line y={1142} size={110} style={pop(t, TROCA + 0.6)}>
            marcotulio<O>.pro</O>
          </Line>

          <div style={{position: 'absolute', left: 70, right: 70, top: 1322, height: 80, ...pop(t, TROCA + 0.8, {dy: 20})}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <Label color={COLORS.orange}>lotação da agenda</Label>
              <span style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, color: COLORS.orange}}>100%</span>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 44, height: 28, borderRadius: 14, background: COLORS.orange, boxShadow: `0 0 ${14 + pulse * 18}px rgba(255,106,0,0.55)`}} />
          </div>
        </AbsoluteFill>
      ) : null}
    </Scene>
  );
};
