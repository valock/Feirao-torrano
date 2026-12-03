import React from 'react';
import {Img, staticFile} from 'remotion';

/** Logotipo Colina Living (vetorizado do book oficial). Proporção 997×352 (com slogan: 1118×352). */
export const Logo: React.FC<{largura: number; slogan?: boolean; cor?: 'creme' | 'verde'; style?: React.CSSProperties}> = ({
  largura,
  slogan,
  cor = 'creme',
  style,
}) => {
  const ratio = slogan ? 352 / 1118 : 352 / 997;
  return (
    <Img
      src={staticFile(`img/logo-colina${slogan ? '-slogan' : ''}${cor === 'verde' ? '-verde' : ''}.svg`)}
      style={{
        width: largura,
        height: largura * ratio,
        display: 'block',
        ...style,
      }}
    />
  );
};
