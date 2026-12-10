import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import type {Cena} from '../types';

/** Legenda queimada: divide a narração da cena em frases e distribui no tempo. */
export const Captions: React.FC<{cenas: Cena[]; cardness: number}> = ({cenas, cardness}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cena = cenas.find((c) => t >= c.inicio && t < c.fim);
  if (!cena || !cena.narracao) return null;
  const frases = cena.narracao.match(/[^.!?]+[.!?]?/g)?.map((f) => f.trim()).filter(Boolean) ?? [];
  if (!frases.length) return null;
  const idx = Math.min(frases.length - 1, Math.floor(((t - cena.inicio) / (cena.fim - cena.inicio)) * frases.length));
  const card = cardness > 0.5;
  // Na cena final (apresentador) o selo do CTA ocupa o rodapé: a legenda sobe para não cobrir a palavra-chave.
  const top = card ? 1330 : cena.tipo === 'apresentador' ? 1150 : 1560;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: card ? 40 : 60,
          width: card ? 630 : 960,
          top: top,
          fontFamily: FONT,
          fontSize: card ? 44 : 54,
          fontWeight: 800,
          lineHeight: 1.2,
          color: C.white,
          textShadow: '0 4px 18px rgba(0,0,0,.9)',
          background: card ? 'transparent' : 'rgba(11,18,32,.55)',
          padding: card ? 0 : '18px 24px',
          borderRadius: 20,
        }}
      >
        {frases[idx]}
      </div>
    </AbsoluteFill>
  );
};
