import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile} from 'remotion';
import {Rodape} from './components/Rodape';
import {Guias} from './components/Guias';
import {loadFonts} from './fonts';
import {S1Abertura} from './scenes/S1Abertura';
import {S2Mapa} from './scenes/S2Mapa';
import {S3Rota} from './scenes/S3Rota';
import {S4Predio} from './scenes/S4Predio';
import {S5Preco} from './scenes/S5Preco';
import {S6Chamada} from './scenes/S6Chamada';
import {C, CENAS, FPS, type CenaId, type CenaProps} from './theme';

export type ColinaProps = {audio: string | null; guias: boolean};

const CENA: Record<CenaId, React.FC<CenaProps>> = {
  s1: S1Abertura,
  s2: S2Mapa,
  s3: S3Rota,
  s4: S4Predio,
  s5: S5Preco,
  s6: S6Chamada,
};

export const Colina: React.FC<ColinaProps> = ({audio, guias}) => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: C.verde}}>
      {CENAS.map((s) => {
        const from = Math.round(s.from * FPS);
        const to = Math.round(s.to * FPS);
        const Comp = CENA[s.id];
        return (
          <Sequence key={s.id} name={s.name} from={from} durationInFrames={to - from}>
            <Comp dur={(to - from) / FPS} from={s.from} />
          </Sequence>
        );
      })}
      <Rodape />
      {guias ? <Guias /> : null}
      {audio ? <Html5Audio src={/^https?:\/\//.test(audio) ? audio : staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
