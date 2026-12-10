import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

/** Chamada final: "Me chama no DM" + palavra-chave grande. */
export const Cta: React.FC<{palavra: string; texto?: string}> = ({palavra, texto}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - 6, fps, config: {damping: 12}});
  return (
    <AbsoluteFill style={{fontFamily: FONT, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 130}}>
      <div style={{opacity: s, transform: `translateY(${(1 - s) * 80}px)`, textAlign: 'center'}}>
        {texto && <div style={{color: C.white, fontSize: 52, fontWeight: 800, marginBottom: 18, textShadow: '0 4px 18px rgba(0,0,0,.9)'}}>{texto}</div>}
        <div style={{color: C.white, fontSize: 48, fontWeight: 700, textShadow: '0 4px 18px rgba(0,0,0,.9)'}}>Me chama no DM com a palavra</div>
        <div style={{display: 'inline-block', marginTop: 16, background: C.amber, color: C.bg1, fontSize: 92, fontWeight: 900, padding: '14px 52px', borderRadius: 36}}>
          {palavra}
        </div>
      </div>
    </AbsoluteFill>
  );
};
