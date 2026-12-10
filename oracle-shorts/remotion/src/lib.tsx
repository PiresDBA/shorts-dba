import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';

export const clampOpts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Progresso 0..1 dentro da cena (dur em segundos). */
export const useP = (dur: number): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return Math.min(1, Math.max(0, frame / (Math.max(0.5, dur) * fps)));
};

/** Rampa 0..1 entre a e b (valores de p). */
export const ramp = (p: number, a: number, b: number): number => interpolate(p, [a, b], [0, 1], clampOpts);

/** Área das cenas: 1080 x 1300, acima do card do apresentador. */
export const SceneSvg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1300" style={{position: 'absolute', left: 0, top: 100, width: 1080, height: 1300}}>
    {children}
  </svg>
);

export const Label: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  opacity?: number;
  weight?: number;
}> = ({x, y, text, size = 44, fill = C.white, anchor = 'middle', opacity = 1, weight = 800}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontWeight={weight}
    fill={fill}
    textAnchor={anchor}
    opacity={opacity}
    style={{fontFamily: FONT}}
  >
    {text}
  </text>
);
