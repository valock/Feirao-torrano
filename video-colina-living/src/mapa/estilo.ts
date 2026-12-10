import type {StyleSpecification} from 'maplibre-gl';
import {C} from '../theme';

// Estilo próprio do mapa (cores do book), sobre tiles vetoriais do OpenStreetMap
// (esquema OpenMapTiles, baixados do OpenFreeMap para public/map/tiles).

const z = (pares: [number, number][]) => ['interpolate', ['exponential', 1.6], ['zoom'], ...pares.flat()] as unknown as number;

/** Largura das vias por classe (avenidas, ruas coletoras, ruas locais) em z12 e z16. */
const larg = (a12: number, b12: number, c12: number, a16: number, b16: number, c16: number) =>
  [
    'interpolate',
    ['exponential', 1.6],
    ['zoom'],
    12,
    ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], a12, ['secondary', 'tertiary'], b12, c12],
    16,
    ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], a16, ['secondary', 'tertiary'], b16, c16],
  ] as unknown as number;

const COMIDA = ['restaurant', 'bar', 'cafe', 'fast_food', 'beer', 'ice_cream', 'bakery'];

export const estilo = (tiles: string, geo: GeoDados): StyleSpecification => ({
  version: 8,
  sources: {
    omt: {type: 'vector', tiles: [tiles], minzoom: 0, maxzoom: 14},
    praia: {type: 'geojson', data: geo.praia as GeoJSON.FeatureCollection},
    galassi: {type: 'geojson', data: geo.galassi as GeoJSON.FeatureCollection},
    retas: {type: 'geojson', data: {type: 'FeatureCollection', features: []}},
  },
  layers: [
    {id: 'fundo', type: 'background', paint: {'background-color': '#EEE7D8'}},
    {
      id: 'uso-urbano',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landuse',
      filter: ['in', ['get', 'class'], ['literal', ['residential', 'suburb', 'neighbourhood', 'commercial', 'retail', 'construction']]],
      paint: {'fill-color': '#EAE2D1'},
    },
    {
      id: 'uso-instituicoes',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landuse',
      filter: ['in', ['get', 'class'], ['literal', ['school', 'university', 'college', 'hospital', 'education', 'library']]],
      paint: {'fill-color': '#E6DCC8'},
    },
    {
      id: 'verde',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landcover',
      filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood', 'farmland', 'wetland', 'scrub']]],
      paint: {'fill-color': '#CFDCBD', 'fill-opacity': 0.95},
    },
    {id: 'parques', type: 'fill', source: 'omt', 'source-layer': 'park', paint: {'fill-color': '#C7D7B2', 'fill-opacity': 0.8}},
    {
      id: 'esporte',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landuse',
      filter: ['in', ['get', 'class'], ['literal', ['pitch', 'recreation_ground', 'stadium', 'playground', 'track']]],
      paint: {'fill-color': '#D3E0C1'},
    },
    {id: 'agua', type: 'fill', source: 'omt', 'source-layer': 'water', paint: {'fill-color': '#A8CDC6'}},
    {
      id: 'rios',
      type: 'line',
      source: 'omt',
      'source-layer': 'waterway',
      paint: {'line-color': '#A8CDC6', 'line-width': z([[12, 1], [16, 6]])},
    },
    // Praia Clube (contorno do OSM), aparece animado
    {id: 'praia-area', type: 'fill', source: 'praia', paint: {'fill-color': '#4F7A3E', 'fill-opacity': 0}},
    {
      id: 'praia-borda',
      type: 'line',
      source: 'praia',
      paint: {'line-color': C.verde, 'line-width': 4, 'line-opacity': 0, 'line-dasharray': [2, 1.4]},
    },
    {
      id: 'vias-borda',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service']]],
      layout: {'line-cap': 'round', 'line-join': 'round'},
      paint: {
        'line-color': '#D9CDB6',
        'line-width': larg(3, 2.4, 1, 26, 20, 12),
      },
    },
    {
      id: 'vias',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service']]],
      layout: {'line-cap': 'round', 'line-join': 'round'},
      paint: {
        'line-color': ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], '#FFFDF8', '#FFFFFF'] as unknown as string,
        'line-width': larg(2, 1.6, 0.6, 21, 16, 9),
      },
    },
    // Av. Francisco Galassi — a Rota Gourmet
    {
      id: 'galassi-brilho',
      type: 'line',
      source: 'galassi',
      layout: {'line-cap': 'round', 'line-join': 'round'},
      paint: {'line-color': C.laranja, 'line-width': 34, 'line-blur': 16, 'line-opacity': 0},
    },
    {
      id: 'galassi',
      type: 'line',
      source: 'galassi',
      layout: {'line-cap': 'round', 'line-join': 'round'},
      paint: {'line-color': C.laranja, 'line-width': 11, 'line-opacity': 0},
    },
    {
      id: 'predios',
      type: 'fill-extrusion',
      source: 'omt',
      'source-layer': 'building',
      minzoom: 13,
      paint: {
        'fill-extrusion-color': '#E2D7C3',
        'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6] as unknown as number,
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0] as unknown as number,
        'fill-extrusion-opacity': 0.9,
      },
    },
    // bares, restaurantes e cafés do OpenStreetMap
    {
      id: 'comida',
      type: 'circle',
      source: 'omt',
      'source-layer': 'poi',
      filter: ['in', ['get', 'class'], ['literal', COMIDA]],
      paint: {
        'circle-radius': 7,
        'circle-color': C.laranja,
        'circle-stroke-color': '#FFFFFF',
        'circle-stroke-width': 2.5,
        'circle-opacity': 0,
        'circle-stroke-opacity': 0,
        'circle-pitch-alignment': 'map',
      },
    },
    // retas do endereço até cada ponto (desenhadas aos poucos)
    {
      id: 'retas',
      type: 'line',
      source: 'retas',
      layout: {'line-cap': 'round'},
      paint: {'line-color': C.verde, 'line-width': 6, 'line-dasharray': [0.1, 2]},
    },
  ],
});

export type GeoDados = {
  site: [number, number];
  abc: [number, number];
  galassiPerto: [number, number];
  praiaPerto: [number, number];
  dist: {abc: number; galassi: number; praia: number};
  praia: unknown;
  galassi: unknown;
};
