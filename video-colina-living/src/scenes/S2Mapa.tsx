import React from 'react';
import {Cena} from '../components/Cena';
import {IcoGarfo, IcoOnda} from '../components/Icones';
import {backOut, clamp01, easeInOut, easeOut, lerp, pop, prog, useT} from '../anim';
import {GEO, Mapa, type Camera, type EstadoMapa, type Ponto} from '../mapa/Mapa';
import {C, DADOS, FONT, type CenaProps} from '../theme';

const SITE = GEO.site;
const PRAIA_ROTULO: [number, number] = [-48.2905, -18.9356]; // dentro do clube
const PONTOS: [number, number][] = [SITE, GEO.galassiPerto, GEO.praiaPerto, PRAIA_ROTULO];

const K0: Camera = {center: SITE, zoom: 16.4, pitch: 18, bearing: -32};
const K1: Camera = {center: [-48.28779, -18.93558], zoom: 15.55, pitch: 48, bearing: -45};

const camera = (t: number, dur: number): Camera => {
  const a = easeInOut(prog(t, 0.45, 2.3));
  const d = prog(t, 2.75, dur - 2.75); // deriva lenta no fim
  return {
    center: [lerp(K0.center[0], K1.center[0], a), lerp(K0.center[1], K1.center[1], a)],
    zoom: lerp(K0.zoom, K1.zoom, a) + 0.1 * d,
    pitch: lerp(K0.pitch, K1.pitch, a),
    bearing: lerp(K0.bearing, K1.bearing, a) + 5 * d,
  };
};

// tempos (s) de cada destaque, sincronizados com a fala: o número de cada cartão termina de
// subir (t + 1 s) quando o Marco fala "432" (3,2 s) e "659" (5,9 s)
const T = {galassi: 2.3, praia: 4.85, comida: 3.6, nota: 6.3};

/** Cartão de distância preso a um ponto do mapa. */
const Cartao: React.FC<{
  p: Ponto;
  t: number;
  t0: number;
  icone: React.ReactNode;
  corIcone: string;
  nome: string;
  sub?: string;
  dist: number;
  lado?: 'esq' | 'dir' | 'centro';
  alt?: number;
  /** deslocamento horizontal extra do cartão, em px */
  desloc?: number;
}> = ({p, t, t0, icone, corIcone, nome, sub, dist, lado = 'centro', alt = 150, desloc = 0}) => {
  if (t < t0) return null;
  const e = easeOut(prog(t, t0, 0.4));
  const s = 0.86 + 0.14 * backOut(prog(t, t0, 0.42), 1.5);
  const dx = lado === 'esq' ? -0.86 : lado === 'dir' ? -0.14 : -0.5;
  // número sobe de 0 até a distância
  const n = Math.round(dist * easeOut(prog(t, t0 + 0.1, 0.55)));
  return (
    <>
      {/* haste */}
      <div
        style={{
          position: 'absolute',
          left: p.x - 2,
          top: p.y - alt * e,
          width: 4,
          height: alt * e,
          background: C.verde,
          opacity: 0.85,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: p.x - 9,
          top: p.y - 9,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: C.verde,
          border: `4px solid ${C.creme}`,
          boxSizing: 'border-box',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: p.x,
          top: p.y - alt * e,
          transform: `translate(calc(${dx * 100}% + ${desloc}px), -100%) scale(${s.toFixed(4)})`,
          transformOrigin: `${-dx * 100}% 100%`,
          opacity: clamp01(e * 1.6),
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '16px 26px 16px 16px',
          borderRadius: 26,
          background: C.papel,
          boxShadow: '0 18px 40px -14px rgba(20,30,10,0.55)',
          border: `2px solid rgba(34,57,29,0.12)`,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            width: 74,
            height: 74,
            borderRadius: 37,
            background: corIcone,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icone}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 2}}>
          <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 33, color: C.tinta, letterSpacing: '-0.01em'}}>{nome}</div>
          {sub ? (
            <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 23, color: C.cinza, marginTop: -2}}>{sub}</div>
          ) : null}
          <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 44, color: C.verde, lineHeight: 1.05, letterSpacing: '-0.02em'}}>
            {n} m
          </div>
        </div>
      </div>
    </>
  );
};

/** Pino do Colina Living. */
const Pino: React.FC<{p: Ponto; t: number}> = ({p, t}) => {
  if (t < 0.3) return null;
  const e = backOut(prog(t, 0.3, 0.45), 1.8);
  const pulso = (t - 0.3) % 1.6 / 1.6;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: p.x - 70,
          top: p.y - 70,
          width: 140,
          height: 140,
          borderRadius: 70,
          border: `5px solid ${C.verde}`,
          transform: `scale(${(0.3 + pulso * 0.9).toFixed(3)})`,
          opacity: (1 - pulso) * 0.6,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: p.x,
          top: p.y,
          transform: `translate(-50%, -100%) scale(${e.toFixed(4)})`,
          transformOrigin: '50% 100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: '14px 26px',
            borderRadius: 22,
            background: C.verde,
            color: C.creme,
            fontFamily: FONT.sans,
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: '0.06em',
            whiteSpace: 'nowrap',
            boxShadow: '0 16px 36px -12px rgba(10,20,5,0.6)',
          }}
        >
          COLINA LIVING
        </div>
        <div style={{width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: `22px solid ${C.verde}`}} />
        <div style={{width: 22, height: 22, borderRadius: 11, background: C.laranja, border: `5px solid ${C.creme}`, marginTop: 4}} />
      </div>
    </>
  );
};

// "A localização é o forte, Rota Gourmet a 432 metros e o Praia Clube a 659 metros."
export const S2Mapa: React.FC<CenaProps> = ({dur}) => {
  const t = useT();
  const g = prog(t, T.galassi, 0.5);
  const estado: EstadoMapa = {
    camera: camera(t, dur),
    paint: {
      galassi: {'line-opacity': g},
      'galassi-brilho': {'line-opacity': g * (0.45 + 0.15 * Math.sin(t * 5))},
      'praia-area': {'fill-opacity': 0.34 * prog(t, T.praia, 0.6)},
      'praia-borda': {'line-opacity': prog(t, T.praia, 0.6)},
      comida: {'circle-opacity': 0.9 * prog(t, T.comida, 0.6), 'circle-stroke-opacity': prog(t, T.comida, 0.6)},
    },
    retas: [
      {de: SITE, ate: GEO.galassiPerto, p: easeInOut(prog(t, T.galassi, 0.6))},
      {de: SITE, ate: GEO.praiaPerto, p: easeInOut(prog(t, T.praia, 0.6))},
    ],
  };
  return (
    <Cena dur={dur}>
      <Mapa estado={estado} pontos={PONTOS}>
        {(pr) => (
          <>
            <Pino p={pr[0]} t={t} />
            <Cartao
              p={pr[1]}
              t={t}
              t0={T.galassi + 0.35}
              icone={<IcoGarfo size={44} />}
              corIcone={C.laranja}
              nome="Rota Gourmet"
              sub="Av. Francisco Galassi"
              dist={DADOS.dist.galassi}
              lado="esq"
              alt={150}
              desloc={-62}
            />
            <Cartao
              p={pr[3]}
              t={t}
              t0={T.praia + 0.35}
              icone={<IcoOnda size={46} />}
              corIcone={C.verdeClaro}
              nome="Praia Clube"
              dist={DADOS.dist.praia}
              lado="centro"
              alt={110}
            />
          </>
        )}
      </Mapa>

      {/* título sobre faixa clara */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 640,
          background: `linear-gradient(to bottom, ${C.papel} 0%, ${C.papel} 66%, rgba(250,247,243,0) 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 262,
          textAlign: 'center',
          fontFamily: FONT.sans,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: '0.28em',
          color: C.cobre,
          ...pop(t, 0.15, {blur: 8, dy: 14}),
        }}
      >
        LOCALIZAÇÃO
      </div>
      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: 304,
          textAlign: 'center',
          fontFamily: FONT.serif,
          fontWeight: 600,
          fontSize: 100,
          lineHeight: 0.98,
          letterSpacing: '-0.01em',
          color: C.verde,
        }}
      >
        <div style={pop(t, 0.3, {blur: 12, dy: 22})}>
          Perto da <span style={{fontStyle: 'italic', color: C.laranja}}>Rota Gourmet</span>
        </div>
        <div style={pop(t, 0.55, {blur: 12, dy: 22})}>e do Praia Clube</div>
      </div>

      {/* nota da medição */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1488,
          display: 'flex',
          justifyContent: 'center',
          ...pop(t, T.nota, {blur: 6, dy: 12}),
        }}
      >
        <div
          style={{
            padding: '12px 28px',
            borderRadius: 40,
            background: 'rgba(250,247,243,0.94)',
            fontFamily: FONT.sans,
            fontWeight: 600,
            fontSize: 27,
            color: C.verde,
            boxShadow: '0 10px 26px -12px rgba(20,30,10,0.5)',
          }}
        >
          distâncias em linha reta, medidas no mapa
        </div>
      </div>

      {/* atribuição exigida pelos dados do mapa */}
      <div
        style={{
          position: 'absolute',
          right: 24,
          top: 1556,
          padding: '3px 10px',
          borderRadius: 8,
          background: 'rgba(250,247,243,0.8)',
          fontFamily: FONT.sans,
          fontWeight: 500,
          fontSize: 18,
          color: 'rgba(28,36,24,0.78)',
        }}
      >
        © OpenStreetMap · OpenMapTiles · OpenFreeMap
      </div>
    </Cena>
  );
};
