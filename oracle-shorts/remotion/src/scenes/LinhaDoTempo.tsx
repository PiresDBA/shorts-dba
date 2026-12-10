import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

const Marco: React.FC<{x: number; texto: string; o: number; cor: string}> = ({x, texto, o, cor}) => (
  <g opacity={o}>
    <circle cx={x} cy={650} r={30} fill={cor} />
    <Label x={x} y={730} text={texto} size={34} />
  </g>
);

/** Última cópia, queda e volta, com os colchetes de dados perdidos e tempo parado. */
export const LinhaDoTempo: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const line = ramp(p, 0, 0.2);
  const b1 = ramp(p, 0.3, 0.5);
  const b2 = ramp(p, 0.5, 0.72);
  return (
    <SceneSvg>
      <line x1={100} y1={650} x2={100 + 880 * line} y2={650} stroke={C.mut} strokeWidth={10} strokeLinecap="round" />
      <Marco x={220} texto="ÚLTIMA CÓPIA" o={ramp(p, 0.1, 0.2)} cor={C.green} />
      <Marco x={560} texto="QUEDA" o={ramp(p, 0.2, 0.3)} cor={C.red} />
      <Marco x={900} texto="SISTEMA DE VOLTA" o={ramp(p, 0.28, 0.4)} cor={C.blue} />
      <g opacity={b1}>
        <path d={`M220 580 V540 H${220 + 340 * b1} V580`} stroke={C.amber} strokeWidth={10} fill="none" strokeLinejoin="round" />
        <Label x={390} y={490} text="DADOS PERDIDOS" size={40} fill={C.amber} />
      </g>
      <g opacity={b2}>
        <path d={`M560 780 V830 H${560 + 340 * b2} V780`} stroke={C.red} strokeWidth={10} fill="none" strokeLinejoin="round" />
        <Label x={730} y={900} text="TEMPO PARADO" size={40} fill={C.red} />
      </g>
    </SceneSvg>
  );
};
