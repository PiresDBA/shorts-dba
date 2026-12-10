import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

const Loja: React.FC<{x: number; apagado: number; nome: string}> = ({x, apagado, nome}) => (
  <g>
    <rect x={x} y={470} width={400} height={420} rx={20} fill={C.panel} />
    <path d={`M${x - 10} 470 h420 l-30 -90 h-360 z`} fill={C.amber} />
    <Label x={x + 200} y={430} text={nome} size={40} fill={C.bg1} />
    {[0, 1, 2].map((i) => (
      <rect
        key={i}
        x={x + 50 + i * 115}
        y={660}
        width={90}
        height={90}
        rx={14}
        fill={C.blue}
        opacity={i === 1 ? 1 - apagado : 1}
      />
    ))}
    <rect x={x + 30} y={760} width={340} height={14} rx={7} fill={C.mut} />
  </g>
);

/** Duas lojas espelhadas: o erro apagado na primeira some na segunda; o backup guarda o histórico. */
export const DuasLojas: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const a = ramp(p, 0.3, 0.4);
  const b = ramp(p, 0.42, 0.52);
  const cofre = ramp(p, 0.65, 0.8);
  return (
    <SceneSvg>
      <Loja x={70} apagado={a} nome="LOJA 1" />
      <Loja x={610} apagado={b} nome="LOJA 2" />
      <path d="M490 690 h100 m-30 -30 l30 30 l-30 30" stroke={C.green} strokeWidth={10} fill="none" strokeLinecap="round" />
      <g opacity={a}>
        <path d="M230 640 l70 70 m0 -70 l-70 70" stroke={C.red} strokeWidth={14} strokeLinecap="round" />
      </g>
      <g opacity={cofre} transform={`translate(0 ${(1 - cofre) * 40})`}>
        <rect x={390} y={990} width={300} height={220} rx={26} fill={C.green} />
        <circle cx={540} cy={1100} r={42} fill={C.bg1} />
        <Label x={540} y={1250} text="BACKUP: GUARDA O HISTÓRICO" size={38} />
      </g>
    </SceneSvg>
  );
};
