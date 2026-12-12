import React from 'react';
import {Composition} from 'remotion';
import {Capa} from './Capa';
import {Video, type VideoProps} from './Video';
import {FPS, H, VERSOES, W} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Reels"
      component={Video}
      durationInFrames={Math.round(VERSOES.reels.duracao * FPS)}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{versao: 'reels', comAudio: true} satisfies VideoProps}
    />
    <Composition
      id="Completo"
      component={Video}
      durationInFrames={Math.round(VERSOES.completo.duracao * FPS)}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{versao: 'completo', comAudio: true} satisfies VideoProps}
    />
    <Composition id="Capa" component={Capa} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
