import React from 'react';
import {Sequence} from 'remotion';
import {Arco} from '../components/Arcos';
import {Cena} from '../components/Cena';
import {Clip} from '../components/Clip';
import {IcoGarfo} from '../components/Icones';
import {Kicker, Painel, SombraTopo} from '../components/Texto';
import {easeOut, pop, prog, useT} from '../anim';
import {C, DADOS, FONT, FPS, type CenaProps} from '../theme';

const PAINEL = 1300;
/** Trechos do vídeo da Rota Gourmet: [segundo no vídeo, duração]. */
const TRECHOS: [number, number][] = [
  [6.6, 2.3], // comércio e restaurantes
  [12.0, 1.9], // palmeiras e prédio amarelo
  [22.6, 1.6], // canteiro central com palmeiras (vai até o fim da cena)
];
/** "a Rota Gourmet, cheia de bares e restaurantes" (s): o painel entra junto com o 2º trecho. */
const BARES = 2.35;

// "Essa é a Francisco Galassi, a Rota Gourmet, cheia de bares e restaurantes."
export const S3Rota: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  let ini = 0;
  const n = Math.round(easeOut(prog(t, BARES + 0.2, 0.9)) * DADOS.dist.galassi);
  return (
    <Cena dur={dur}>
      {TRECHOS.map(([de, d], i) => {
        const from = Math.round(ini * FPS);
        ini += d;
        const ultimo = i === TRECHOS.length - 1;
        const frames = ultimo ? Math.round(dur * FPS) - from : Math.round(d * FPS);
        return (
          <Sequence key={de} from={from} durationInFrames={frames}>
            <Clip src="video/rota-gourmet.mp4" de={de} dur={frames / FPS} zoom={[1.2, 1.25]} origem={[50, 0]} />
          </Sequence>
        );
      })}

      <SombraTopo altura={720} forca={0.72} />
      <Painel y={PAINEL} fade={200} />
      <Arco x={1120} y={PAINEL + 150} r={120} ang0={90} ang={180} t={t} t0={0.3} d={0.8} esp={28} opacity={0.9} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, ...pop(t, 0.1, {blur: 8, dy: 12})}}>
          <div style={{width: 62, height: 62, borderRadius: 31, background: C.laranja, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <IcoGarfo size={38} />
          </div>
          <Kicker cor={C.creme}>rota gourmet</Kicker>
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: FONT.serif,
            fontWeight: 600,
            fontSize: 104,
            lineHeight: 0.98,
            color: C.creme,
            textAlign: 'center',
            textShadow: '0 4px 26px rgba(10,20,5,0.5)',
          }}
        >
          <div style={pop(t, 0.75, {blur: 14, dy: 22})}>Av. Francisco</div>
          <div style={{fontStyle: 'italic', ...pop(t, 0.95, {blur: 14, dy: 22})}}>Galassi</div>
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: PAINEL - 30, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 38, color: C.creme, ...pop(t, BARES, {blur: 8, dy: 12})}}>
          bares e restaurantes a
        </div>
        <div
          style={{
            marginTop: 2,
            fontFamily: FONT.serif,
            fontWeight: 600,
            fontSize: 150,
            lineHeight: 1,
            color: '#F08A5D',
            fontVariantNumeric: 'tabular-nums',
            ...pop(t, BARES + 0.2, {blur: 12, dy: 16, s0: 0.85}),
          }}
        >
          {n} m
        </div>
        <div style={{marginTop: 6, fontFamily: FONT.sans, fontWeight: 500, fontSize: 26, color: C.areia, ...pop(t, BARES + 0.75, {blur: 6, dy: 10})}}>
          do Colina Living, em linha reta
        </div>
      </div>
    </Cena>
  );
};
