import React from 'react';
import {Arco} from '../components/Arcos';
import {Cena} from '../components/Cena';
import {Foto} from '../components/Foto';
import {IcoCalendario} from '../components/Icones';
import {Kicker} from '../components/Texto';
import {pop, slide, useT} from '../anim';
import {C, DADOS, FONT, type CenaProps} from '../theme';

/** Momentos da fala (s): "um quarto sai a partir de 408 mil" · "a conclusão está prevista para agosto de 2028". */
const T = {um: 1.95, dois: 4.5, conclusao: 5.1, nota: 6.5};

const Preco: React.FC<{y: number; t: number; t0: number; tipo: string; area: string; valor: string}> = ({y, t, t0, tipo, area, valor}) => (
  <div
    style={{
      position: 'absolute',
      left: 70,
      top: y,
      width: 940,
      height: 196,
      boxSizing: 'border-box',
      padding: '0 40px',
      borderRadius: 30,
      background: C.papel,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 26px 50px -26px rgba(0,0,0,0.6)',
      ...slide(t, t0, {dy: 50, d: 0.45}),
    }}
  >
    <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, color: C.verde, whiteSpace: 'nowrap'}}>{tipo}</div>
      <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 26, color: C.cinza}}>{area}</div>
    </div>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: C.cinza, letterSpacing: '0.04em'}}>a partir de</div>
      <div style={{fontFamily: FONT.serif, fontWeight: 600, fontSize: 86, lineHeight: 1, color: C.verde, whiteSpace: 'nowrap', fontVariantNumeric: 'lining-nums'}}>
        {valor}
      </div>
    </div>
  </div>
);

// "Na tabela de lançamento, um quarto sai a partir de 408 mil e a conclusão está prevista para agosto de 2028."
export const S5Preco: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  return (
    <Cena dur={dur}>
      <Foto src="img/torre-noite.jpg" dur={dur} zoom={[1.04, 1.1]} pos={[[50, 30], [50, 30]]} />
      {/* escurece o topo (título) e funde a parte de baixo no verde */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(to bottom, rgba(16,26,10,0.62) 0px, rgba(16,26,10,0.25) 600px, rgba(34,57,29,0.6) 760px, ${C.verde} 940px, ${C.verde} 100%)`,
        }}
      />
      <Arco x={1120} y={1440} r={130} ang0={90} ang={180} t={t} t0={0.4} d={0.8} esp={28} opacity={0.9} />

      <div style={{position: 'absolute', left: 40, right: 40, top: 262, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Kicker cor={C.creme} style={pop(t, 0.1, {blur: 8, dy: 12})}>
          tabela BTM · {DADOS.tabela}
        </Kicker>
        <div style={{marginTop: 14, fontFamily: FONT.serif, fontWeight: 600, fontSize: 104, lineHeight: 0.98, color: C.creme, textAlign: 'center', textShadow: '0 4px 26px rgba(10,20,5,0.5)'}}>
          <div style={pop(t, 0.22, {blur: 12, dy: 20})}>Valores de</div>
          <div style={{fontStyle: 'italic', ...pop(t, 0.36, {blur: 12, dy: 20})}}>lançamento</div>
        </div>
      </div>

      <Preco y={850} t={t} t0={T.um} tipo="1 quarto" area={DADOS.umQuarto.area} valor={DADOS.umQuarto.preco} />
      <Preco y={1070} t={t} t0={T.dois} tipo="2 quartos c/ suíte" area={DADOS.doisQuartos.area} valor={DADOS.doisQuartos.preco} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 1322, display: 'flex', justifyContent: 'center', ...pop(t, T.conclusao, {blur: 8, dy: 14})}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '16px 34px 16px 24px',
            borderRadius: 40,
            border: `3px solid ${C.creme}`,
            color: C.creme,
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: 32,
            whiteSpace: 'nowrap',
          }}
        >
          <IcoCalendario size={42} cor={C.creme} />
          Conclusão prevista: <b style={{fontWeight: 800}}>agosto/2028</b>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1432,
          textAlign: 'center',
          fontFamily: FONT.sans,
          fontWeight: 500,
          fontSize: 25,
          color: C.areia,
          ...pop(t, T.nota, {blur: 6, dy: 10}),
        }}
      >
        Tabela sujeita a alteração sem aviso prévio.
      </div>
    </Cena>
  );
};
