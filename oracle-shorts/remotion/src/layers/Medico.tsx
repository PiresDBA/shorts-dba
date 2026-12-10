import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {useP} from '../lib';

/**
 * Visual médico realista: foto de médica com tubo de exame de sangue,
 * em tela cheia atrás do card do apresentador. Sem desenho, sem boneco.
 * Zoom lento (Ken Burns) + gradientes para o texto permanecer legível.
 */
export const Medico: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = useP(dur);
  const scale = interpolate(p, [0, 1], [1.0, 1.07]);
  const fade = interpolate(frame, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  void fps;
  return (
    <AbsoluteFill style={{opacity: fade, overflow: 'hidden'}}>
      <Img
        src={staticFile('medico.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 28%',
          transform: `scale(${scale})`,
          transformOrigin: '50% 35%',
        }}
      />
      {/* gradiente superior para o selo, inferior para a legenda */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(11,18,32,.88) 0%, rgba(11,18,32,.15) 22%, rgba(11,18,32,0) 45%, rgba(11,18,32,.35) 78%, rgba(11,18,32,.92) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 130,
          fontFamily: FONT,
          background: 'rgba(11,18,32,.72)',
          border: `2px solid ${C.amber}`,
          borderRadius: 18,
          padding: '18px 28px',
        }}
      >
        <div style={{fontSize: 44, fontWeight: 900, color: C.white, letterSpacing: 1}}>
          O MÉDICO NÃO OPERA
        </div>
        <div style={{fontSize: 44, fontWeight: 900, color: C.amber, letterSpacing: 1}}>
          ELE PEDE UM EXAME
        </div>
      </div>
    </AbsoluteFill>
  );
};
