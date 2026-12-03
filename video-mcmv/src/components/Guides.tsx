import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SAFE} from '../theme';

/** Linhas da área segura (só para conferência; ative com a prop guias=true). */
export const Guides: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,0,80,0.12)', borderBottom: '3px dashed #ff0050'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: SAFE.bottom, bottom: 0, background: 'rgba(255,0,80,0.08)', borderTop: '3px dashed #ff0050'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: SAFE.footerBottom, height: 0, borderTop: '3px dashed #0066ff'}} />
  </AbsoluteFill>
);
