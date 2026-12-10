// Gera quadros avulsos (revisão rápida sem renderizar o vídeo inteiro).
// Uso: node scripts/stills.mjs <composição> <quadro> [quadro...]   ex.: node scripts/stills.mjs Colina 0 150 400
// GUIAS=1 mostra a área segura. REMOTION_CHROME=/caminho/chrome para usar outro navegador.
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const [id, ...rest] = process.argv.slice(2);
const frames = rest.map(Number);
const browserExecutable = process.env.REMOTION_CHROME || null;
const inputProps = {audio: null, guias: process.env.GUIAS === '1'};
const outDir = path.resolve('out/stills');
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'swangle'};
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions});
for (const frame of frames) {
  const output = path.join(outDir, `${id}-${String(frame).padStart(4, '0')}.png`);
  const t0 = Date.now();
  await renderStill({composition, serveUrl, output, frame, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions, imageFormat: 'png', timeoutInMilliseconds: 120000,
    onBrowserLog: process.env.LOG === '1' ? (l) => console.log('[browser]', l.type, l.text) : undefined});
  console.log('ok', output, `${Date.now() - t0} ms`);
}
await browser.close({silent: true});
