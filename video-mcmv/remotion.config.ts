// Configuração de render do Remotion: MP4 H.264, yuv420p (compatível com Instagram e WhatsApp).
// Docs: https://www.remotion.dev/docs/config
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCrf(18); // qualidade alta; arquivo continua leve porque o fundo é chapado
Config.setVideoImageFormat('png'); // textos mais nítidos que JPEG
Config.setOverwriteOutput(true);

// Opcional: usar um Chrome/Chromium já instalado (ex.: servidores sem acesso
// para baixar o Chrome Headless Shell). Ex.: REMOTION_CHROME=/caminho/chrome npm run render
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
}
