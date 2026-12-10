// Configuração de render: MP4 H.264, yuv420p, BT.709 (Instagram e WhatsApp).
// Docs: https://www.remotion.dev/docs/config
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCrf(18);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
// O mapa usa WebGL (MapLibre). Sem GPU, o Chrome usa o SwiftShader via ANGLE.
Config.setChromiumOpenGlRenderer('swangle');
// Tempo maior por quadro: o mapa espera os tiles e o vídeo é decodificado fora do navegador.
Config.setDelayRenderTimeoutInMilliseconds(120000);

// Opcional: usar um Chrome/Chromium já instalado. Ex.: REMOTION_CHROME=/caminho/chrome npm run render
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
}
