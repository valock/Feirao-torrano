import React from 'react';
import {Img, staticFile} from 'remotion';

/** Logo oficial (vetor tirado do PDF). Proporção 4,95 : 1. */
export const RATIO = 7395.9 / 1494.2;

export const Logo: React.FC<{
  width: number;
  cor?: 'original' | 'branco' | 'vermelho-branco';
  style?: React.CSSProperties;
}> = ({width, cor = 'branco', style}) => {
  const file = cor === 'original' ? 'img/torrano.svg' : cor === 'branco' ? 'img/torrano-branco.svg' : 'img/torrano-vermelho-branco.svg';
  return <Img src={staticFile(file)} style={{width, height: width / RATIO, display: 'block', ...style}} />;
};
