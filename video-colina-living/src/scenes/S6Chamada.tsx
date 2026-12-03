import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Arco} from '../components/Arcos';
import {Cena} from '../components/Cena';
import {IcoWhatsApp} from '../components/Icones';
import {Logo} from '../components/Logo';
import {Fio} from '../components/Texto';
import {pop, prog, useT} from '../anim';
import {C, CONTATO, FONT, type CenaProps} from '../theme';

/** Momento do "me chama no WhatsApp" (s). Mesmo valor de ZAP em scripts/gerar_audio.py. */
const ZAP = 4.1;
/** Quando o Marco lê cada parte do número (s): "(34)", "99677", "-8075". */
const LEITURA = [5.1, 5.75, 7.3];

/** Número do WhatsApp: cada parte acende em laranja quando é falada e fica acesa. */
const Numero: React.FC<{t: number}> = ({t}) => (
  <>
    {CONTATO.whatsapp.split(/(?=\s)|(?=-)/).map((parte, i) => {
      const a = prog(t, LEITURA[i] ?? LEITURA[LEITURA.length - 1], 0.2);
      const salto = Math.sin(Math.PI * prog(t, LEITURA[i] ?? 0, 0.35));
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            whiteSpace: 'pre',
            color: `color-mix(in srgb, ${C.laranja} ${(a * 100).toFixed(1)}%, ${C.verde})`,
            transform: `translateY(${(-6 * salto).toFixed(2)}px)`,
          }}
        >
          {parte}
        </span>
      );
    })}
  </>
);

// "Se quer a tabela completa e a condição de pagamento, me chama no WhatsApp: 34 99677-8075."
export const S6Chamada: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  const pulso = t > ZAP + 0.6 ? 0.5 + 0.5 * Math.sin((t - ZAP - 0.6) * 5) : 0;
  return (
    <Cena dur={dur} exit={false}>
      <AbsoluteFill style={{background: C.verde}} />
      {/* arcos do book */}
      <Arco x={1080} y={140} r={210} ang0={90} ang={90} t={t} t0={0.05} d={0.8} esp={34} />
      <Arco x={-20} y={1500} r={180} ang0={-90} ang={180} t={t} t0={0.2} d={0.9} esp={34} opacity={0.95} />
      <Arco x={1080} y={1430} r={95} ang0={180} ang={90} t={t} t0={0.35} d={0.7} esp={30} opacity={0.9} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', ...pop(t, 0.1, {blur: 14, dy: 16})}}>
        <Logo largura={470} slogan={false} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 520,
          textAlign: 'center',
          fontFamily: FONT.serif,
          fontWeight: 600,
          fontSize: 88,
          lineHeight: 1.0,
          color: C.creme,
        }}
      >
        <div style={pop(t, 0.3, {blur: 12, dy: 20})}>Quer a tabela completa</div>
        <div style={pop(t, 2.3, {blur: 12, dy: 20})}>
          e a <span style={{fontStyle: 'italic', color: '#F08A5D'}}>condição de</span>
        </div>
        <div style={pop(t, 3.3, {blur: 12, dy: 20})}>
          <span style={{fontStyle: 'italic', color: '#F08A5D'}}>pagamento</span>?
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 880,
          width: 940,
          height: 250,
          boxSizing: 'border-box',
          borderRadius: 36,
          background: C.papel,
          display: 'flex',
          alignItems: 'center',
          gap: 30,
          padding: '0 44px',
          boxShadow: `0 30px 60px -26px rgba(0,0,0,0.6), 0 0 0 ${(pulso * 12).toFixed(1)}px rgba(245,239,227,0.14)`,
          ...pop(t, ZAP, {dy: 40, s0: 0.92}),
        }}
      >
        <IcoWhatsApp size={124} />
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 32, color: C.cinza, letterSpacing: '0.01em'}}>Me chama no WhatsApp</div>
          <div
            style={{
              fontFamily: FONT.sans,
              fontWeight: 800,
              fontSize: 74,
              lineHeight: 1.08,
              color: C.verde,
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <Numero t={t} />
          </div>
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 1196, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: FONT.serif, fontWeight: 600, fontStyle: 'italic', fontSize: 74, color: C.creme, lineHeight: 1, ...pop(t, ZAP + 0.35, {blur: 10, dy: 16})}}>
          {CONTATO.site}
        </div>
        <Fio style={{marginTop: 26, ...pop(t, ZAP + 0.5, {blur: 4, dy: 6})}} />
        <div style={{marginTop: 22, fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: C.creme, ...pop(t, ZAP + 0.6, {blur: 6, dy: 10})}}>
          {CONTATO.corretor}
        </div>
        <div style={{marginTop: 6, fontFamily: FONT.sans, fontWeight: 500, fontSize: 25, color: C.areia, ...pop(t, ZAP + 0.7, {blur: 6, dy: 10})}}>
          {CONTATO.creci}
        </div>
      </div>
    </Cena>
  );
};
