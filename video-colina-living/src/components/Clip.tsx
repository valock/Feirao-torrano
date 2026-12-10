import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {lerp, prog, useT} from '../anim';
import {FPS} from '../theme';

/**
 * Trecho de um vídeo da obra (1080×1920 SDR, já estabilizado), com zoom lento.
 * `de` = segundo do vídeo original onde o trecho começa.
 * `origem` = ponto fixo do zoom (em % do quadro), para esconder o painel do carro.
 */
export const Clip: React.FC<{
  src: string;
  de: number;
  dur: number;
  zoom?: [number, number];
  origem?: [number, number];
  style?: React.CSSProperties;
}> = ({src, de, dur, zoom = [1.3, 1.38], origem = [50, 8], style}) => {
  const t = useT();
  const z = lerp(zoom[0], zoom[1], prog(t, 0, dur));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000', ...style}}>
      <OffthreadVideo
        src={staticFile(src)}
        trimBefore={Math.round(de * FPS)}
        muted
        style={{
          width: 1080,
          height: 1920,
          transform: `scale(${z.toFixed(4)})`,
          transformOrigin: `${origem[0]}% ${origem[1]}%`,
        }}
      />
    </AbsoluteFill>
  );
};
