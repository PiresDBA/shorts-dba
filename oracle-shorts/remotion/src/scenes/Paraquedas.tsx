import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

/** Mochila com selo "concluído"; puxa a cordinha e nada abre. */
export const Paraquedas: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const pop = ramp(p, 0.05, 0.18);
  const pull = ramp(p, 0.3, 0.6);
  const q = ramp(p, 0.6, 0.8);
  const hx = 540 + pull * 360;
  const hy = 900 + pull * 90;
  return (
    <SceneSvg>
      <rect x={340} y={380} width={400} height={520} rx={60} fill={C.panel} stroke={C.mut} strokeWidth={6} />
      <rect x={400} y={320} width={50} height={120} rx={20} fill={C.mut} />
      <rect x={630} y={320} width={50} height={120} rx={20} fill={C.mut} />
      <g transform={`translate(540 540) scale(${pop})`}>
        <circle r={86} fill={C.green} />
        <path d="M-40 4 L-10 36 L44 -30" stroke={C.white} strokeWidth={18} fill="none" strokeLinecap="round" />
      </g>
      <Label x={540} y={700} text="CONCLUÍDO" size={46} opacity={pop} />
      <line x1={540} y1={900} x2={hx} y2={hy} stroke={C.amber} strokeWidth={9} strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={34} fill={C.skin} />
      <Label x={540} y={1130} text="?" size={190} fill={C.amber} opacity={q * (0.7 + 0.3 * Math.sin(p * 40))} />
      <Label x={540} y={1240} text="NÃO ABRE" size={60} fill={C.red} opacity={q} />
    </SceneSvg>
  );
};
