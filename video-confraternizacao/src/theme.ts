import edicao from './edicao.json';

export const W = 1080;
export const H = 1920;
export const FPS = edicao.fps;

// Cores da logo oficial (Logo_Torrano.pdf): vermelho e grafite.
export const C = {
  vermelho: '#ED1C24',
  vermelhoEsc: '#B5121A',
  grafite: '#231F20',
  preto: '#0E0C0D',
  branco: '#FFFFFF',
  creme: '#FFF6F0',
};

export const FONT = '"Torrano Sans", Montserrat, Arial, sans-serif';

/** Área segura do Reels/TikTok: nada importante acima de y=230 nem abaixo de y=1560. */
export const SAFE = {top: 230, bottom: 1560};

/** Vídeo institucional da imobiliária: na cartela final só o CRECI da Torrano (sem corretor). */
export const CRECI_PJ = 'CRECI PJ/MG 7469';

export type Palavra = {t0: number; t1: number; w: string};
export type Pagina = {de: number; ate: number; palavras: Palavra[]};
export type Zoom = [number, number, number, number]; // [t (s, no corte), escala, foco x 0–1, foco y 0–1]
export type Clip = {de: number; ate: number; src: number; zoom: Zoom[]; deitado?: boolean};
export type Linha = {t: number; s: string; grande?: boolean; destaque?: boolean};
export type Marca = {de: number; ate: number; src: number; linhas: Linha[]};
export type Grafico =
  | {tipo: 'meta'; de: number; ate: number; supera: number}
  | {tipo: 'numero'; de: number; ate: number; grande: string; linha1: string; linha2: string}
  | {tipo: 'capitulo'; de: number; ate: number; texto: string};
export type Versao = {
  duracao: number;
  audio: string;
  clips: Clip[];
  marcas: Marca[];
  vinhetas: number[];
  legendas: Pagina[];
  graficos: Grafico[];
  final: {de: number; ate: number; linhas: Linha[]};
  /** "Foto oficial" antes da cartela: a foto posada e, no clique (troca), a comemorando. */
  fotos?: Fotos;
};
export type Fotos = {de: number; ate: number; troca: number; srcs: [string, string]};

export const VERSOES = edicao.versoes as unknown as Record<'reels' | 'completo', Versao>;
