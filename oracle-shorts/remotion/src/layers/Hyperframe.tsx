import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import type {Cena} from '../types';

/** Chips e números em destaque, entrando um por vez. */
export const Hyperframe: React.FC<{cena: Cena}> = ({cena}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chips = cena.chips && cena.chips.length ? cena.chips : cena.texto_tela ? cena.texto_tela.split('|').map((x) => x.trim()) : [];
  const destaques = cena.destaques ?? [];
  const dur = Math.max(1, (cena.fim - cena.inicio) * fps);
  const step = Math.min(fps * 1.6, (dur * 0.7) / Math.max(1, chips.length + destaques.length));
  return (
    <AbsoluteFill style={{fontFamily: FONT, padding: '170px 60px 0'}}>
      {destaques.map((d, i) => {
        const s = spring({frame: frame - i * step, fps, config: {damping: 13}});
        return (
          <div key={d.valor} style={{opacity: s, transform: `scale(${0.8 + 0.2 * s})`, marginBottom: 36, textAlign: 'center'}}>
            <div style={{fontSize: 190, fontWeight: 900, color: C.amber, lineHeight: 1}}>{d.valor}</div>
            {d.rotulo && <div style={{fontSize: 56, color: C.white, fontWeight: 700}}>{d.rotulo}</div>}
          </div>
        );
      })}
      {chips.map((c, i) => {
        const s = spring({frame: frame - (destaques.length + i) * step, fps, config: {damping: 14}});
        return (
          <div
            key={c}
            style={{
              opacity: s,
              transform: `translateX(${(1 - s) * 140}px)`,
              background: C.panel,
              borderLeft: `14px solid ${C.amber}`,
              borderRadius: 24,
              color: C.white,
              fontSize: 58,
              fontWeight: 800,
              padding: '26px 38px',
              marginBottom: 28,
            }}
          >
            {c}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
