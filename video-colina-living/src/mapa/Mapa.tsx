import maplibregl, {type GeoJSONSource, type Map as MLMap} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import React, {useEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {estilo, type GeoDados} from './estilo';
import geoJson from './geo.json';
import {H, W} from '../theme';

export const GEO = geoJson as unknown as GeoDados;

export type Camera = {center: [number, number]; zoom: number; pitch: number; bearing: number};
export type Reta = {de: [number, number]; ate: [number, number]; p: number};
export type EstadoMapa = {
  camera: Camera;
  /** opacidades/valores de pintura por camada, ex.: {galassi: {'line-opacity': 1}} */
  paint: Record<string, Record<string, number>>;
  retas: Reta[];
};
export type Ponto = {x: number; y: number};

const parcial = ({de, ate, p}: Reta): GeoJSON.Feature => ({
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'LineString',
    coordinates: [de, [de[0] + (ate[0] - de[0]) * p, de[1] + (ate[1] - de[1]) * p]],
  },
});

/**
 * Mapa vetorial (MapLibre GL) controlado quadro a quadro: a cada frame aplica a câmera,
 * as opacidades e as retas, espera o mapa ficar ocioso (tiles prontos) e só então libera
 * o quadro. Devolve, via render prop, os pontos projetados na tela para os rótulos.
 */
export const Mapa: React.FC<{
  estado: EstadoMapa;
  pontos: [number, number][];
  children?: (proj: Ponto[]) => React.ReactNode;
}> = ({estado, pontos, children}) => {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [pronto, setPronto] = useState(false);
  const [proj, setProj] = useState<Ponto[]>([]);
  const [hLoad] = useState(() => delayRender('Mapa: carregando estilo e tiles'));
  const frame = useCurrentFrame();
  const carregou = useRef(false);

  useEffect(() => {
    const tiles = new URL(staticFile('map/tiles'), window.location.href).href + '/{z}/{x}/{y}.pbf';
    const map = new maplibregl.Map({
      container: ref.current as HTMLDivElement,
      style: estilo(tiles, GEO),
      ...estado.camera,
      interactive: false,
      attributionControl: false,
      fadeDuration: 0,
      pixelRatio: 1,
      maxPitch: 80,
      canvasContextAttributes: {antialias: true, preserveDrawingBuffer: true},
    });
    mapRef.current = map;
    map.on('error', (e) => console.warn('[mapa]', e.error?.message ?? e));
    map.once('load', () => {
      setPronto(true);
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
    // o mapa é criado uma única vez por aba do render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pronto) return;
    const h = delayRender(`Mapa: quadro ${frame}`);
    let liberado = false;
    const libera = () => {
      if (!liberado) {
        liberado = true;
        continueRender(h);
      }
    };
    // o container pode ter tamanho zero quando o mapa nasce; garante o canvas em 1080x1920
    const cv = map.getCanvas();
    if (cv.width !== W || cv.height !== H) map.resize();
    map.jumpTo(estado.camera);
    for (const [camada, props] of Object.entries(estado.paint)) {
      for (const [k, v] of Object.entries(props)) {
        if (map.getPaintProperty(camada, k) !== v) map.setPaintProperty(camada, k, v);
      }
    }
    (map.getSource('retas') as GeoJSONSource).setData({
      type: 'FeatureCollection',
      features: estado.retas.filter((r) => r.p > 0.001).map(parcial),
    });
    setProj(pontos.map((p) => {
      const q = map.project(p);
      return {x: q.x, y: q.y};
    }));
    map.once('idle', () => requestAnimationFrame(() => {
      libera();
      if (!carregou.current) {
        carregou.current = true;
        continueRender(hLoad);
      }
    }));
    map.triggerRepaint();
    return libera;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, pronto]);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div ref={ref} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />
      {pronto && proj.length === pontos.length && children ? children(proj) : null}
    </div>
  );
};
