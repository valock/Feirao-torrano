// Render: MP4 H.264, yuv420p, BT.709 (Instagram, TikTok, WhatsApp).
import {Config} from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCrf(18);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setDelayRenderTimeoutInMilliseconds(120000);
// Opcional: usar um Chrome/Chromium já instalado. Ex.: REMOTION_CHROME=/caminho/chrome npm run render:reels
if (process.env.REMOTION_CHROME) {
  Config.setBrowserExecutable(process.env.REMOTION_CHROME);
}
