import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

/** Avião em voo: a peça nova do motor encaixa sem pousar (upgrade sem parar). */
export const Aviao: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const bob = Math.sin(p * 18) * 14;
  const slide = ramp(p, 0.35, 0.6);
  const glow = ramp(p, 0.6, 0.75);
  return (
    <SceneSvg>
      {[0, 1, 2].map((i) => {
        const x = ((1100 - ((p * 900 + i * 380) % 1300)) + 1300) % 1300 - 100;
        return <ellipse key={i} cx={x} cy={220 + i * 330} rx={110} ry={34} fill={C.panel} />;
      })}
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx={540} cy={600} rx={330} ry={72} fill={C.white} />
        <path d="M250 600 L130 470 L210 470 L330 590 Z" fill={C.mut} />
        <path d="M430 620 L650 620 L780 880 L640 880 Z" fill={C.mut} />
        <circle cx={760} cy={600} r={14} fill={C.blue} />
        <circle cx={680} cy={596} r={14} fill={C.blue} />
        <circle cx={600} cy={592} r={14} fill={C.blue} />
        <circle cx={600} cy={800} r={44} fill={C.bg2} stroke={C.white} strokeWidth={8} />
        <g transform={`rotate(${p * 4000} 600 800)`}>
          <line x1={600} y1={766} x2={600} y2={834} stroke={C.white} strokeWidth={8} />
          <line x1={566} y1={800} x2={634} y2={800} stroke={C.white} strokeWidth={8} />
        </g>
        <circle cx={600} cy={800} r={58} fill="none" stroke={C.green} strokeWidth={10} opacity={glow} />
        <rect x={400 + (1 - slide) * 0} y={880 - slide * 80 + (1 - slide) * -330} width={90} height={60} rx={10} fill={C.amber} opacity={1 - glow * 0.7} />
      </g>
      <Label x={540} y={1180} text="MOTOR NOVO, AVIÃO EM VOO" size={50} opacity={glow} fill={C.green} />
    </SceneSvg>
  );
};
