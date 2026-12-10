import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

/** Torneira pingando sobre a conta mensal; ao fechar, a conta diminui. */
export const Torneira: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const closed = ramp(p, 0.55, 0.65);
  const grow = ramp(p, 0, 0.55) * (1 - ramp(p, 0.65, 1) * 0.6);
  const bar = 60 + grow * 380;
  return (
    <SceneSvg>
      <path d="M200 340 H560 V460" stroke={C.mut} strokeWidth={50} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${closed * 90} 380 290)`}>
        <rect x={340} y={250} width={80} height={30} rx={12} fill={C.red} />
        <rect x={372} y={270} width={16} height={70} fill={C.mut} />
      </g>
      {closed < 1 &&
        [0, 1, 2].map((k) => {
          const f = (p * 9 + k / 3) % 1;
          return <circle key={k} cx={560} cy={500 + f * 380} r={20} fill={C.blue} opacity={1 - f} />;
        })}
      <rect x={380} y={900} width={640} height={360} rx={24} fill={C.white} />
      <Label x={700} y={965} text="CONTA DO MÊS" size={40} fill={C.bg1} />
      <rect x={430} y={1220 - bar * 0.7} width={540} height={bar * 0.7} rx={12} fill={closed > 0.5 ? C.green : C.red} />
    </SceneSvg>
  );
};
