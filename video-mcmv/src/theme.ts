// Identidade visual e medidas do vídeo (1080x1920, 30 fps, 35 s).
import timeline from './timeline.json';

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = Math.round(timeline.duracao * FPS); // 1050 frames

export const COLORS = {
  orange: '#FF6A00',
  orangeDeep: '#E85D00',
  orangeSoft: '#FFF1E6',
  black: '#111111',
  bg: '#F7F5F0',
  ink2: '#34312C', // textos de apoio (linha pequena acima do título)
  gray: '#8A857C', // rótulos em caixa alta
  grayLight: '#CFC9BD',
  line: '#E6E1D7',
  panel: '#F4F1EA',
  white: '#FFFFFF',
  green: '#1E9E4A',
  whatsapp: '#25D366',
};

export const FONT = {
  sans: '"MCMV Sans", Montserrat, Inter, sans-serif',
  mono: '"MCMV Mono", "JetBrains Mono", monospace',
};

// Área segura do Instagram (Reels): nada de texto principal nos 250 px do topo
// nem nos 340 px da base. O rodapé legal termina acima de 120 px da base.
export const SAFE = {
  top: 250,
  bottom: H - 340, // 1580
  footerBottom: H - 120, // 1800
};

// Cenas (em segundos): sincronizadas com a narração — ver src/timeline.json.
export const SCENES = timeline.cenas.map((c) => ({id: c.id as CenaId, name: c.nome, from: c.de, to: c.ate}));
export type CenaId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7';
/** Cada cena recebe sua duração e o segundo em que começa no vídeo. */
export type CenaProps = {dur: number; from: number};

export const CONTATO = {
  site: 'marcotulio.pro',
  whatsapp: '(34) 99677-8075',
};

export const RODAPE_LEGAL =
  'Sujeito à análise de crédito e às regras do programa. Financiamento pela Caixa.';
