import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ClipView} from './components/ClipView';
import {Final} from './components/Final';
import {FotosView} from './components/FotosView';
import {GraficoView} from './components/Graficos';
import {Legendas} from './components/Legendas';
import {Logo} from './components/Logo';
import {MarcaView} from './components/MarcaView';
import {Vinheta} from './components/Vinheta';
import {loadFonts} from './fonts';
import {FPS, VERSOES} from './theme';

export type VideoProps = {versao: 'reels' | 'completo'; comAudio: boolean};

/** Logo pequena no canto enquanto as falas passam (some nas vinhetas e no final). */
const MarcaDagua: React.FC<{versao: VideoProps['versao']}> = ({versao}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const v = VERSOES[versao];
  // só durante as falas, e sai da frente quando há etiqueta ou gráfico no alto da tela
  const emClip = v.clips.some((c) => t >= c.de + 0.3 && t < c.ate - 0.2);
  const temGrafico = v.graficos.some((g) => t >= g.de - 0.3 && t < g.ate + 0.2);
  const longe = Math.min(
    1,
    ...v.vinhetas.map((x) => Math.abs(t - x) / 0.6),
    ...v.graficos.map((g) => (t < g.de - 0.3 ? (g.de - 0.3 - t) / 0.3 : t > g.ate + 0.2 ? (t - g.ate - 0.2) / 0.3 : 0)),
  );
  const op = emClip && !temGrafico ? 0.9 * longe : 0;
  return (
    <div style={{position: 'absolute', top: 236, right: 56, opacity: op}}>
      <Logo width={230} cor="branco" style={{filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.6))'}} />
    </div>
  );
};

export const Video: React.FC<VideoProps> = ({versao, comAudio}) => {
  loadFonts();
  const v = VERSOES[versao];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {v.clips.map((c, i) => (
        <ClipView key={`c${i}`} clip={c} />
      ))}
      {v.marcas.map((m, i) => (
        <MarcaView key={`m${i}`} marca={m} />
      ))}
      {v.fotos && <FotosView f={v.fotos} />}
      <Final final={v.final} />
      <MarcaDagua versao={versao} />
      {v.graficos.map((g, i) => (
        <GraficoView key={`g${i}`} g={g} />
      ))}
      <Legendas paginas={v.legendas} />
      {v.vinhetas.map((t, i) => (
        <Vinheta key={`v${i}`} t={t} />
      ))}
      {comAudio && <Audio src={staticFile(v.audio)} />}
    </AbsoluteFill>
  );
};
