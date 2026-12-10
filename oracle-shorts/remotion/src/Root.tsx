import React from 'react';
import {Composition} from 'remotion';
import exemploJson from './exemplo-short.json';
import {ShortComposition} from './ShortComposition';
import type {ShortProps} from './types';

const exemplo = exemploJson as unknown as ShortProps;
const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Short"
    component={ShortComposition}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={60 * FPS}
    defaultProps={exemplo}
    calculateMetadata={({props}) => {
      const fim = props.cenas.length ? props.cenas[props.cenas.length - 1].fim : 60;
      return {durationInFrames: Math.round(fim * FPS)};
    }}
  />
);
