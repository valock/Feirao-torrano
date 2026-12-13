// Quadros de conferência: node scripts/stills.mjs <Composicao> <seg1> <seg2> ... → out/stills/<comp>-<seg>.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [comp, ...segs] = process.argv.slice(2);
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const serveUrl = await bundle({entryPoint: path.join(raiz, 'src/index.ts')});
const browserExecutable = process.env.REMOTION_CHROME || undefined;
const composition = await selectComposition({serveUrl, id: comp, inputProps: {comAudio: false}, browserExecutable});
fs.mkdirSync(path.join(raiz, 'out/stills'), {recursive: true});
for (const s of segs) {
  const frame = Math.round(parseFloat(s) * composition.fps);
  const output = path.join(raiz, 'out/stills', `${comp}-${s}.jpg`);
  await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable, inputProps: {...composition.props, comAudio: false}});
  console.log(output);
}
