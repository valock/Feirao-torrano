import timeline from './timeline.json';

export const W = 1080;
export const H = 1920;
export const FPS = timeline.fps;
export const DURATION = Math.round(timeline.duracao * FPS);

// Paleta tirada do book oficial do Colina Living (BTM Construtora).
export const C = {
  verde: '#22391D', // fundo verde do book
  verdeEsc: '#16250F',
  verdePin: '#2F4326',
  verdeClaro: '#5E7A4F',
  creme: '#F5EFE3', // cor do logotipo
  papel: '#FAF7F3', // fundo das páginas
  areia: '#E7DECD',
  cobre: '#B46D23', // fio cobre dos títulos
  laranja: '#E45927', // pins do mapa do book
  tinta: '#1C2418',
  cinza: '#6E695D',
  branco: '#FFFFFF',
  whatsapp: '#25D366',
};

export const FONT = {
  serif: '"Colina Serif", "Cormorant Garamond", Georgia, serif',
  sans: '"Colina Sans", Montserrat, Arial, sans-serif',
};

/** Área segura do Reels: textos principais entre y=250 e y=1580; rodapé legal termina em y=1800. */
export const SAFE = {top: 250, bottom: 1580, footerBottom: 1800};

export type CenaId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
export type CenaProps = {dur: number; from: number};
export const CENAS = timeline.cenas.map((c) => ({id: c.id as CenaId, name: c.nome, from: c.de, to: c.ate}));

export const CONTATO = {
  whatsapp: '(34) 99677-8075',
  site: 'marcotulio.pro',
  corretor: 'Marco Túlio',
  creci: 'Corretor parceiro Torrano · CRECI PJ/MG 7469',
};

// Dados conferidos: book oficial (20 págs.), tabela BTM de 30/11/2026 e medições no OpenStreetMap.
export const DADOS = {
  endereco: 'Rua Ipanema, 1217',
  bairro: 'Morada da Colina · Uberlândia',
  tabela: '30/11/2026',
  entrega: '08/2028',
  umQuarto: {preco: 'R$ 408.864', area: '42,59 m²', areas: '41,96 e 42,59 m²'},
  doisQuartos: {preco: 'R$ 656.512', area: '71,36 m²', areas: '71,36 e 71,94 m²'},
  dist: {galassi: 432, praia: 659, abc: 341},
};

/** Rodapé legal (2 linhas), presente em todas as cenas. */
export const RODAPE = [
  'Imagens ilustrativas. Distâncias em linha reta (OpenStreetMap).',
  `Valores da tabela BTM de ${DADOS.tabela}, sujeitos a alteração. CRECI PJ/MG 7469.`,
];
