import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {C, FONT} from '../theme';

/** v3 (2026-12-10, aprovado): apresentador em CÍRCULO com borda âmbar, como o avatar da Frida.
 * Fonte é o vídeo quadrado pré-processado (crop 420x420 x=30 y=0 da original 480x640,
 * luz suavizada), então borderRadius 50% + overflow hidden dá um círculo perfeito,
 * rosto centralizado, sem mãos / parte de baixo da camisa / braços da cadeira.
 * Grande centralizado quando fala sozinho (cardness 0), menor no canto quando há painel (cardness 1).
 */
const LARGE = {size: 820, left: 130, top: 200};
const SMALL = {size: 340, left: 700, top: 1290};

export const Presenter: React.FC<{cardness: number; videoSrc?: string}> = ({cardness, videoSrc}) => {
  const k = cardness;
  const size = LARGE.size + (SMALL.size - LARGE.size) * k;
  const left = LARGE.left + (SMALL.left - LARGE.left) * k;
  const top = LARGE.top + (SMALL.top - LARGE.top) * k;
  const style: React.CSSProperties = {
    position: 'absolute',
    left,
    top,
    width: size,
    height: size,
    borderRadius: '50%',
    overflow: 'hidden',
    boxShadow: '0 12px 50px rgba(0,0,0,.5)',
    border: `5px solid ${C.amber}`,
    background: `linear-gradient(160deg, ${C.bg2}, ${C.bg1})`,
  };
  return (
    <div style={style}>
      {videoSrc ? (
        <OffthreadVideo src={staticFile(videoSrc)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: C.mut}}>
          <div style={{fontSize: 120 - 50 * k, fontWeight: 900, color: C.white}}>AP</div>
          <div style={{fontSize: 40 - 14 * k, textAlign: 'center', padding: 20}}>Seu vídeo gravado entra aqui</div>
        </AbsoluteFill>
      )}
    </div>
  );
};
