import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {easeInOut, lerp, prog, useT} from '../anim';

/** Imagem com movimento lento de câmera (Ken Burns): zoom e deslocamento. */
export const Foto: React.FC<{
  src: string;
  dur: number;
  zoom?: [number, number];
  /** posição do recorte (object-position) no início e no fim, em % */
  pos?: [[number, number], [number, number]];
  style?: React.CSSProperties;
}> = ({src, dur, zoom = [1.04, 1.14], pos = [[50, 50], [50, 50]], style}) => {
  const t = useT();
  const p = easeInOut(prog(t, 0, dur));
  const z = lerp(zoom[0], zoom[1], prog(t, 0, dur));
  const px = lerp(pos[0][0], pos[1][0], p);
  const py = lerp(pos[0][1], pos[1][1], p);
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: `${px}% ${py}%`,
          transform: `scale(${z.toFixed(4)})`,
          transformOrigin: `${px}% ${py}%`,
        }}
      />
    </AbsoluteFill>
  );
};
