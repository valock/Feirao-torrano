import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import {Arco} from '../components/Arcos';
import {Cena} from '../components/Cena';
import {Foto} from '../components/Foto';
import {Kicker, Painel} from '../components/Texto';
import {lerp, pop, prog, slide, useT} from '../anim';
import {C, FONT, FPS, type CenaProps} from '../theme';

/** Trocas internas (s): fachada → plantas ("Tem um quarto…") → lazer ("rooftop…"). */
const TB = 5.0;
const TC = 8.25;
const PAINEL = 1330;

/** Foto de render num cartão arredondado, com rótulo claro no canto. */
const Cartao: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  t0: number;
  rotulo: string;
  sub?: string;
  pos?: string;
  tamanho?: number;
}> = ({src, x, y, w, h, t, t0, rotulo, sub, pos = '50% 50%', tamanho = 32}) => {
  const z = lerp(1.0, 1.07, prog(t, t0, 3));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 26,
        overflow: 'hidden',
        boxShadow: '0 26px 50px -26px rgba(20,30,10,0.5)',
        ...slide(t, t0, {dy: 60, d: 0.5}),
      }}
    >
      <Img
        src={staticFile(src)}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z.toFixed(4)})`}}
      />
      <div
        style={{
          position: 'absolute',
          left: 18,
          bottom: 18,
          padding: sub ? '12px 22px 14px' : '10px 22px',
          borderRadius: 16,
          background: 'rgba(250,247,243,0.95)',
          boxShadow: '0 10px 24px -12px rgba(10,20,5,0.5)',
          ...pop(t, t0 + 0.25, {blur: 6, dy: 10}),
        }}
      >
        <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: tamanho, color: C.verde, whiteSpace: 'nowrap'}}>{rotulo}</div>
        {sub ? (
          <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 26, color: C.cinza, whiteSpace: 'nowrap', marginTop: 2}}>{sub}</div>
        ) : null}
      </div>
    </div>
  );
};

const Titulo: React.FC<{t: number; kicker: string; linhas: React.ReactNode[]; tamanho?: number}> = ({t, kicker, linhas, tamanho = 96}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: 262, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <Kicker cor={C.cobre} style={pop(t, 0.08, {blur: 8, dy: 12})}>
      {kicker}
    </Kicker>
    <div
      style={{
        marginTop: 14,
        fontFamily: FONT.serif,
        fontWeight: 600,
        fontSize: tamanho,
        lineHeight: 0.98,
        color: C.verde,
        textAlign: 'center',
      }}
    >
      {linhas.map((l, i) => (
        <div key={i} style={pop(t, 0.18 + i * 0.12, {blur: 12, dy: 20})}>
          {l}
        </div>
      ))}
    </div>
  </div>
);

/** Fundo claro do book, com arcos areia nos cantos. */
const Papel: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: C.papel}}>
    <Arco x={1080} y={250} r={170} ang0={90} ang={90} t={t} t0={0.05} d={0.6} cor={C.areia} esp={30} />
    <Arco x={0} y={1560} r={150} ang0={-90} ang={90} t={t} t0={0.1} d={0.6} cor={C.areia} esp={30} />
  </AbsoluteFill>
);

// "Aqui a Torre Única, só quatro apartamentos por andar. Tem um quarto e dois quartos com suíte, rooftop, academia e co-work."
export const S4Predio: React.FC<CenaProps> = ({dur}) => {
  const fb = Math.round(TB * FPS);
  const fc = Math.round(TC * FPS);
  const total = Math.round(dur * FPS);
  return (
    <AbsoluteFill>
      {/* A · fachada */}
      <Sequence durationInFrames={fb}>
        <Fachada dur={TB} />
      </Sequence>
      {/* B · plantas */}
      <Sequence from={fb} durationInFrames={fc - fb}>
        <Plantas dur={TC - TB} />
      </Sequence>
      {/* C · lazer */}
      <Sequence from={fc} durationInFrames={total - fc}>
        <Lazer dur={(total - fc) / FPS} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Fachada: React.FC<{dur: number}> = ({dur}) => {
  const t = useT();
  return (
    <Cena dur={dur}>
      <Foto src="img/fachada-frontal.jpg" dur={dur} zoom={[1.0, 1.1]} pos={[[50, 22], [50, 22]]} />
      <Painel y={PAINEL} fade={330} />
      <Arco x={-40} y={PAINEL + 150} r={120} ang0={-90} ang={180} t={t} t0={0.3} d={0.8} esp={28} opacity={0.9} />
      <div style={{position: 'absolute', left: 0, right: 0, top: PAINEL - 70, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Kicker cor={C.creme} style={pop(t, 0.1, {blur: 8, dy: 12})}>
          o prédio
        </Kicker>
        <div style={{marginTop: 10, fontFamily: FONT.serif, fontWeight: 600, fontSize: 116, lineHeight: 1, color: C.creme, ...pop(t, 0.8, {blur: 14, dy: 20})}}>
          Torre <span style={{fontStyle: 'italic'}}>única</span>
        </div>
        {/* "só quatro apartamentos por andar" */}
        <div style={{marginTop: 14, fontFamily: FONT.sans, fontWeight: 600, fontSize: 31, color: C.areia, ...pop(t, 2.3, {blur: 8, dy: 12})}}>
          13 pavimentos · 4 apartamentos por andar
        </div>
      </div>
    </Cena>
  );
};

const Plantas: React.FC<{dur: number}> = ({dur}) => {
  const t = useT();
  return (
    <Cena dur={dur}>
      <Papel t={t} />
      <Titulo t={t} kicker="plantas" linhas={['1 e 2 quartos']} />
      <Cartao src="img/ap03-geral2.jpg" x={70} y={470} w={940} h={420} t={t} t0={0.25} rotulo="1 quarto" sub="41,96 e 42,59 m²" />
      <Cartao
        src="img/ap01-geral2.jpg"
        x={70}
        y={920}
        w={940}
        h={420}
        t={t}
        t0={1.8} // "dois quartos com suíte"
        rotulo="2 quartos com suíte"
        sub="71,36 e 71,94 m²"
      />
    </Cena>
  );
};

const Lazer: React.FC<{dur: number}> = ({dur}) => {
  const t = useT();
  return (
    <Cena dur={dur} exit>
      <Papel t={t} />
      <Titulo t={t} kicker="lazer" linhas={['Rooftop, academia', 'e coworking']} tamanho={88} />
      <Cartao src="img/gourmet3.jpg" x={70} y={500} w={940} h={470} t={t} t0={0.15} rotulo="Rooftop" />
      {/* cada cartão entra quando o Marco fala o nome */}
      <Cartao src="img/fitness1.jpg" x={70} y={994} w={458} h={370} t={t} t0={0.95} rotulo="Academia" pos="40% 50%" tamanho={28} />
      <Cartao src="img/office1.jpg" x={552} y={994} w={458} h={370} t={t} t0={1.75} rotulo="Coworking" pos="55% 50%" tamanho={28} />
    </Cena>
  );
};
