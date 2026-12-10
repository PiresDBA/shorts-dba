import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

/** Título grande nos primeiros segundos, sobre o apresentador em tela cheia. */
export const Overframe: React.FC<{texto: string}> = ({texto}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,18,32,.92) 0%, rgba(11,18,32,0) 45%)'}} />
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: 150,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.02,
          color: C.white,
          textTransform: 'uppercase',
          transform: `translateY(${(1 - s) * -60}px)`,
          opacity: s,
        }}
      >
        {texto}
        <div style={{height: 12, width: 220 * s, background: C.amber, marginTop: 24, borderRadius: 6}} />
      </div>
    </AbsoluteFill>
  );
};
