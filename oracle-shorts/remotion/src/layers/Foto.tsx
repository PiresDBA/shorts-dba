import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from '../theme';
import {useP} from '../lib';
import type {Cena} from '../types';

/**
 * Foto realista em tela cheia atrás do card do apresentador.
 * A imagem vem de cena.visual (ex.: 'lento', 'maquina', 'medico' -> lento.jpg...)
 * e o selo opcional vem de cena.texto_tela, com linhas separadas por '|'.
 * Zoom lento (Ken Burns) + gradientes para o texto permanecer legível.
 */
export const Foto: React.FC<{cena: Cena; dur: number}> = ({cena, dur}) => {
  const frame = useCurrentFrame();
  const p = useP(dur);
  const scale = interpolate(p, [0, 1], [1.0, 1.06]);
  const fade = interpolate(frame, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const img = `${cena.visual ?? 'medico'}.jpg`;
  const linhas = cena.texto_tela ? cena.texto_tela.split('|').map((s) => s.trim()).filter(Boolean) : [];
  return (
    <AbsoluteFill style={{opacity: fade, overflow: 'hidden'}}>
      <Img
        src={staticFile(img)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 28%',
          transform: `scale(${scale})`,
          transformOrigin: '50% 35%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(11,18,32,.85) 0%, rgba(11,18,32,.12) 24%, rgba(11,18,32,0) 45%, rgba(11,18,32,.35) 78%, rgba(11,18,32,.92) 100%)',
        }}
      />
      {linhas.length > 0 && (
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
          {linhas.map((l, i) => (
            <div key={i} style={{fontSize: 44, fontWeight: 900, color: i === 0 ? C.white : C.amber, letterSpacing: 1}}>
              {l}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
