// Montserrat local (SIL OFL) em public/fonts — o render não depende de internet.
import {continueRender, delayRender, staticFile} from 'remotion';

let started = false;

export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Carregando fontes');
  new FontFace('Torrano Sans', `url('${staticFile('fonts/Montserrat-VF.woff2')}')`, {weight: '100 900'})
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((err) => {
      console.error('Falha ao carregar fonte', err);
      continueRender(handle);
    });
};
