import React from 'react';
import {Composition} from 'remotion';
import {Capa} from './Capa';
import {Colina, type ColinaProps} from './Colina';
import {S2Mapa} from './scenes/S2Mapa';
import {Rodape} from './components/Rodape';
import {DURATION, FPS, H, W} from './theme';
import {loadFonts} from './fonts';

const TesteMapa: React.FC = () => {
  loadFonts();
  return (
    <>
      <S2Mapa dur={7.8} from={0} />
      <Rodape />
    </>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Colina"
      component={Colina}
      durationInFrames={DURATION}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{audio: 'audio/colina-mix.wav', guias: false} satisfies ColinaProps}
    />
    <Composition id="Capa" component={Capa} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="TesteMapa" component={TesteMapa} durationInFrames={234} fps={FPS} width={W} height={H} />
  </>
);
