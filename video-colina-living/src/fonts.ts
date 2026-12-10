// Fontes locais (SIL OFL) em public/fonts — o render não depende de internet.
import {continueRender, delayRender, staticFile} from 'remotion';

const FONTS: {family: string; file: string; weight: string; style?: string}[] = [
  {family: 'Colina Sans', file: 'fonts/Montserrat-VF.woff2', weight: '100 900'},
  {family: 'Colina Serif', file: 'fonts/CormorantGaramond-VF.woff2', weight: '300 700'},
  {family: 'Colina Serif', file: 'fonts/CormorantGaramond-Italic-VF.woff2', weight: '300 700', style: 'italic'},
];

let started = false;

export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Carregando fontes');
  Promise.all(
    FONTS.map((f) => {
      const face = new FontFace(f.family, `url('${staticFile(f.file)}')`, {weight: f.weight, style: f.style ?? 'normal'});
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
