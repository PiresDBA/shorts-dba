import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {C, FONT} from '../theme';

export const CARD = {left: 700, top: 1290, width: 340, height: 540};

/** Camada única do apresentador: tela cheia ou card vertical (cardness 0..1 suaviza a troca). */
export const Presenter: React.FC<{cardness: number; videoSrc?: string}> = ({cardness, videoSrc}) => {
  const k = cardness;
  const style: React.CSSProperties = {
    position: 'absolute',
    left: CARD.left * k,
    top: CARD.top * k,
    width: 1080 + (CARD.width - 1080) * k,
    height: 1920 + (CARD.height - 1920) * k,
    borderRadius: 40 * k,
    overflow: 'hidden',
    boxShadow: k > 0.5 ? '0 12px 50px rgba(0,0,0,.5)' : 'none',
    border: k > 0.5 ? `4px solid ${C.amber}` : 'none',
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
