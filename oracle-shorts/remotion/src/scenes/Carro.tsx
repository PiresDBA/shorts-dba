import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

/** Carro de corrida com o freio de mão puxado; ao soltar, acelera. */
export const Carro: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const solto = ramp(p, 0.45, 0.55);
  const go = ramp(p, 0.55, 1);
  const shake = solto < 1 ? Math.sin(p * 120) * 3 : 0;
  const x = go * go * 360;
  return (
    <SceneSvg>
      <rect x={0} y={900} width={1080} height={16} fill={C.panel} />
      {solto >= 1 &&
        [0, 1, 2].map((i) => <rect key={i} x={120 - go * 40 + x * 0.3} y={760 + i * 36} width={160 + go * 140} height={8} rx={4} fill={C.mut} opacity={0.7} />)}
      <g transform={`translate(${x + shake} 0)`}>
        <path d="M250 800 h560 q60 0 60 -40 v-50 q0 -30 -40 -40 l-130 -30 l-80 -90 h-230 l-110 120 q-70 20 -70 80 z" fill={C.red} />
        <path d="M430 590 h200 l60 90 h-330 z" fill={C.blue} opacity={0.85} />
        <circle cx={380} cy={820} r={62} fill={C.bg1} stroke={C.white} strokeWidth={10} />
        <circle cx={720} cy={820} r={62} fill={C.bg1} stroke={C.white} strokeWidth={10} />
      </g>
      <circle cx={200} cy={560} r={36} fill={solto < 1 ? C.red : C.green} opacity={solto < 1 ? 0.6 + 0.4 * Math.sin(p * 60) : 1} />
      <Label x={200} y={640} text="FREIO DE MÃO" size={34} anchor="middle" />
    </SceneSvg>
  );
};
