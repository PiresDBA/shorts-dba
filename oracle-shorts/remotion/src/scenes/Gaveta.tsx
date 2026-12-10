import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

/** Gaveta enchendo de pastas; ao chegar em 100% o alarme acende e tudo para. */
export const Gaveta: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const fill = ramp(p, 0.05, 0.7);
  const full = p > 0.72;
  const n = Math.floor(fill * 8);
  return (
    <>
      {full && <AbsoluteFill style={{background: C.red, opacity: 0.12 + 0.1 * Math.sin(p * 120)}} />}
      <SceneSvg>
        <rect x={120} y={430} width={520} height={700} rx={28} fill={C.panel} />
        <rect x={150} y={470} width={460} height={200} rx={16} fill={C.bg1} />
        {Array.from({length: n}).map((_, i) => (
          <rect key={i} x={170 + i * 54} y={500} width={40} height={150} rx={6} fill={i > 5 ? C.red : C.amber} />
        ))}
        <rect x={150} y={700} width={460} height={190} rx={16} fill={C.bg2} />
        <rect x={150} y={920} width={460} height={190} rx={16} fill={C.bg2} />
        <rect x={800} y={430} width={90} height={700} rx={24} fill={C.bg2} stroke={C.mut} strokeWidth={4} />
        <rect x={810} y={1120 - fill * 680} width={70} height={fill * 680} rx={18} fill={fill > 0.85 ? C.red : C.amber} />
        <Label x={845} y={1200} text={`${Math.round(fill * 100)}%`} size={56} />
        <Label x={380} y={1240} text={full ? 'CHEIO: SISTEMA PARADO' : 'ESPAÇO DE CÓPIAS'} size={46} fill={full ? C.red : C.white} />
      </SceneSvg>
    </>
  );
};
