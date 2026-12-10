import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Arco} from './components/Arcos';
import {IcoPin} from './components/Icones';
import {Logo} from './components/Logo';
import {Kicker} from './components/Texto';
import {loadFonts} from './fonts';
import {C, FONT} from './theme';

/**
 * Capa do Reels (1080×1920). O conteúdo fica entre y≈300 e y≈1600, que é o que aparece
 * no recorte da grade do perfil.
 */
export const Capa: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: C.verde}}>
      <Img src={staticFile('img/torre-noite.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%'}} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, rgba(16,26,10,0.55) 0px, rgba(16,26,10,0.1) 520px, rgba(34,57,29,0.15) 900px, rgba(34,57,29,0.92) 1180px, ${C.verde} 1320px)`,
        }}
      />
      <Arco x={-30} y={1500} r={150} ang0={-90} ang={180} t={9} t0={0} esp={30} opacity={0.9} />
      <Arco x={1110} y={1500} r={150} ang0={90} ang={180} t={9} t0={0} esp={30} opacity={0.9} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Kicker cor={C.creme} tamanho={30}>
          lançamento BTM
        </Kicker>
        <div style={{marginTop: 30, filter: 'drop-shadow(0 8px 30px rgba(10,20,5,0.55))'}}>
          <Logo largura={700} />
        </div>
      </div>

      <div style={{position: 'absolute', left: 50, right: 50, top: 1190, textAlign: 'center', fontFamily: FONT.serif, fontWeight: 600, fontSize: 96, lineHeight: 1, color: C.creme}}>
        <div>
          Perto da <span style={{fontStyle: 'italic', color: '#F08A5D'}}>Rota Gourmet</span>
        </div>
        <div>e do Praia Clube</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1430, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12}}>
        <IcoPin size={40} cor={C.laranja} />
        <span style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 32, color: C.creme}}>Morada da Colina · Uberlândia</span>
      </div>
    </AbsoluteFill>
  );
};
