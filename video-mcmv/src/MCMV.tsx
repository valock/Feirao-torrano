import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile} from 'remotion';
import {Background} from './components/Background';
import {Footer} from './components/Footer';
import {Guides} from './components/Guides';
import {loadFonts} from './fonts';
import {COLORS, FPS, SCENES, type CenaId, type CenaProps} from './theme';
import {S1Hook} from './scenes/S1Hook';
import {S2Enquadra} from './scenes/S2Enquadra';
import {S3Faixa} from './scenes/S3Faixa';
import {S4FGTS} from './scenes/S4FGTS';
import {S5Subsidio} from './scenes/S5Subsidio';
import {S6Passos} from './scenes/S6Passos';
import {S7Cta} from './scenes/S7Cta';

loadFonts();

export type MCMVProps = {
  /** Áudio final em public/ (narração + trilha + efeitos), tocado como está. null = vídeo mudo. */
  audio: string | null;
  /** Mostra as linhas da área segura (só para conferência). */
  guias: boolean;
};

const CENAS: Record<CenaId, React.FC<CenaProps>> = {
  s1: S1Hook,
  s2: S2Enquadra,
  s3: S3Faixa,
  s4: S4FGTS,
  s5: S5Subsidio,
  s6: S6Passos,
  s7: S7Cta,
};

export const MCMV: React.FC<MCMVProps> = ({audio, guias}) => (
  <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
    <Background />
    {SCENES.map((s) => {
      const Cena = CENAS[s.id];
      const from = Math.round(s.from * FPS);
      const to = Math.round(s.to * FPS);
      return (
        <Sequence key={s.id} name={s.name} from={from} durationInFrames={to - from}>
          <Cena dur={(to - from) / FPS} from={s.from} />
        </Sequence>
      );
    })}
    <Footer />
    {guias ? <Guides /> : null}
    {audio ? <Html5Audio src={/^https?:\/\//.test(audio) ? audio : staticFile(audio)} /> : null}
  </AbsoluteFill>
);
