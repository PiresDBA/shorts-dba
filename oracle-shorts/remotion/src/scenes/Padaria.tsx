import React from 'react';
import {C} from '../theme';
import {Label, SceneSvg, ramp, useP} from '../lib';
import type {SceneProps} from '../types';

/** Fila de padaria: três pedidos gigantes travam todo mundo; depois a fila anda. */
export const Padaria: React.FC<SceneProps> = ({dur}) => {
  const p = useP(dur);
  const shrink = ramp(p, 0.55, 0.78);
  const advance = ramp(p, 0.62, 0.92) * 130;
  const big = [1, 2, 4];
  return (
    <SceneSvg>
      <rect x={60} y={770} width={320} height={120} rx={22} fill={C.panel} />
      <rect x={100} y={700} width={110} height={74} rx={10} fill={C.blue} />
      <Label x={220} y={850} text="CAIXA" size={44} />
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 520 + i * 130 - advance;
        const o = ramp(p, i * 0.07, i * 0.07 + 0.06);
        const isBig = big.includes(i);
        return (
          <g key={i} opacity={o}>
            <circle cx={x} cy={700} r={40} fill={C.skin} />
            <rect x={x - 42} y={748} width={84} height={150} rx={32} fill={isBig ? C.amber : C.mut} />
            {isBig && (
              <g transform={`translate(${x - 55} 520) scale(${1 - shrink * 0.75})`} style={{transformOrigin: 'center'}}>
                <rect width={130} height={120} rx={16} fill={C.white} />
                {[24, 52, 80].map((y) => (
                  <rect key={y} x={16} y={y} width={98} height={12} rx={6} fill={C.amber} />
                ))}
              </g>
            )}
          </g>
        );
      })}
      <Label x={700} y={1010} text={p < 0.6 ? 'FILA PARADA' : 'FILA ANDANDO'} size={52} fill={p < 0.6 ? C.red : C.green} />
    </SceneSvg>
  );
};
