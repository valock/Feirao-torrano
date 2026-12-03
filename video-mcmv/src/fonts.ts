// Fontes locais (OFL/Apache) em public/fonts — o render não depende de internet.
import {continueRender, delayRender, staticFile} from 'remotion';

const FONTS: {family: string; file: string; weight: string}[] = [
  {family: 'MCMV Sans', file: 'fonts/Montserrat-VF.woff2', weight: '100 900'},
  {family: 'MCMV Mono', file: 'fonts/JetBrainsMono-Medium.ttf', weight: '500'},
  {family: 'MCMV Mono', file: 'fonts/JetBrainsMono-Bold.ttf', weight: '700'},
];

let started = false;

export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Carregando fontes');
  Promise.all(
    FONTS.map((f) => {
      const face = new FontFace(f.family, `url('${staticFile(f.file)}')`, {weight: f.weight});
      return face.load().then((loaded) => {
        document.fonts.add(loaded);
      });
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Falha ao carregar fontes', err);
      continueRender(handle);
    });
};
