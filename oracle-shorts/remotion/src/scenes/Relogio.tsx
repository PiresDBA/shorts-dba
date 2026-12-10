import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, useP} from '../lib';
import type {SceneProps} from '../types';

/** Relógio girando e moedas saindo do caixa a cada tique: custo de cada hora parado. */
export const Relogio: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  return (
    <SceneSvg>
      <circle cx={540} cy={470} r={250} fill={C.panel} stroke={C.white} strokeWidth={14} />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1={540} y1={240} x2={540} y2={275} stroke={C.mut} strokeWidth={10} transform={`rotate(${i * 30} 540 470)`} />
      ))}
      <line x1={540} y1={470} x2={540} y2={290} stroke={C.amber} strokeWidth={14} strokeLinecap="round" transform={`rotate(${p * 1080} 540 470)`} />
      <line x1={540} y1={470} x2={540} y2={360} stroke={C.white} strokeWidth={18} strokeLinecap="round" transform={`rotate(${p * 90} 540 470)`} />
      <circle cx={540} cy={470} r={16} fill={C.white} />
      <rect x={300} y={860} width={480} height={190} rx={26} fill={C.panel} />
      <Label x={540} y={975} text="CAIXA" size={64} />
      {[0, 1, 2, 3, 4].map((k) => {
        const f = (p * 7 + k * 0.2) % 1;
        const x = 360 + k * 90;
        return (
          <g key={k} opacity={1 - f}>
            <circle cx={x} cy={1050 + f * 230} r={30} fill={C.amber} />
            <text x={x} y={1062 + f * 230} fontSize={34} fontWeight={800} fill={C.bg1} textAnchor="middle">$</text>
          </g>
        );
      })}
    </SceneSvg>
  );
};
