import React from 'react';
import {Composition} from 'remotion';
import {MCMV, type MCMVProps} from './MCMV';
import {DURATION, FPS, H, W} from './theme';

const defaultProps: MCMVProps = {
  // Mix final gerado por scripts/gerar_audio.py (narração + trilha + efeitos).
  // Para o vídeo mudo: --props='{"audio":null}'
  audio: 'audio/mcmv-mix.wav',
  // true mostra as linhas da área segura (só para conferência no Studio).
  guias: false,
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MCMV"
    component={MCMV}
    durationInFrames={DURATION}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={defaultProps}
  />
);
