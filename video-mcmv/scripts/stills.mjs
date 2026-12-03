// Gera quadros PNG avulsos (para revisão rápida sem renderizar o vídeo inteiro).
// Uso: node scripts/stills.mjs 0 60 200 ...   (opcional: GUIAS=1 para mostrar a área segura)
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const frames = process.argv.slice(2).map(Number);
const browserExecutable = process.env.REMOTION_CHROME || null;
const inputProps = {trilha: null, guias: process.env.GUIAS === '1'};
const outDir = path.resolve('out/stills');
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id: 'MCMV', inputProps, puppeteerInstance: browser, browserExecutable});
for (const frame of frames) {
  const output = path.join(outDir, `f${String(frame).padStart(4, '0')}.png`);
  await renderStill({composition, serveUrl, output, frame, inputProps, puppeteerInstance: browser, browserExecutable, imageFormat: 'png'});
  console.log('ok', output);
}
await browser.close({silent: true});
