import React from 'react';
import {Sequence} from 'remotion';
import {Arco} from '../components/Arcos';
import {Cena} from '../components/Cena';
import {Clip} from '../components/Clip';
import {IcoPin} from '../components/Icones';
import {Logo} from '../components/Logo';
import {Kicker, Painel, Pilula, SombraTopo} from '../components/Texto';
import {pop, useT} from '../anim';
import {C, DADOS, FONT, FPS, type CenaProps} from '../theme';

/** Troca do 1º para o 2º trecho do canteiro (s): entra o tapume quando o Marco diz "Colina Living". */
const CORTE = 2.25;
/** Onde o painel verde fica sólido (esconde o painel do carro). */
const PAINEL = 1300;

// "Vim conferir de perto o Colina Living, lançamento da BTM aqui no Morada da Colina."
export const S1Abertura: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  const corte = Math.round(CORTE * FPS);
  return (
    <Cena dur={dur} enter={false}>
      {/* chegando na esquina do tapume */}
      <Sequence durationInFrames={corte}>
        <Clip src="video/canteiro.mp4" de={0.5} dur={CORTE} zoom={[1.2, 1.26]} origem={[50, 0]} />
      </Sequence>
      {/* tapume com o nome do empreendimento */}
      <Sequence from={corte}>
        <Clip src="video/canteiro.mp4" de={11.0} dur={dur - CORTE} zoom={[1.22, 1.28]} origem={[50, 0]} />
      </Sequence>

      <SombraTopo altura={460} forca={0.34} />
      <Painel y={PAINEL} fade={220} />
      <Arco x={-40} y={PAINEL + 170} r={130} ang0={-90} ang={180} t={t} t0={0.35} d={0.8} esp={28} opacity={0.9} />
      <Arco x={1120} y={PAINEL + 170} r={130} ang0={90} ang={180} t={t} t0={0.45} d={0.8} esp={28} opacity={0.9} />

      {/* "aqui no Morada da Colina" */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', ...pop(t, 5.1, {blur: 8, dy: 14})}}>
        <Pilula icone={<IcoPin size={34} cor={C.laranja} />}>
          {DADOS.endereco} · Morada da Colina
        </Pilula>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: PAINEL - 44, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Kicker cor={C.creme} style={pop(t, 0.1, {blur: 8, dy: 12})}>
          vim conferir de perto
        </Kicker>
        <div style={{marginTop: 26, ...pop(t, 0.22, {blur: 16, dy: 20, s0: 0.92})}}>
          <Logo largura={580} />
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: 31,
            color: C.areia,
            letterSpacing: '0.01em',
            ...pop(t, 3.1, {blur: 8, dy: 12}), // "lançamento da BTM"
          }}
        >
          Lançamento BTM Construtora
        </div>
      </div>
    </Cena>
  );
};
