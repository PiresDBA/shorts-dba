import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './theme';
import {Captions} from './layers/Captions';
import {Cta} from './layers/Cta';
import {Foto} from './layers/Foto';
import {Hyperframe} from './layers/Hyperframe';
import {Overframe} from './layers/Overframe';
import {Painel} from './layers/Painel';
import {Presenter} from './layers/Presenter';
import {TelaReal} from './layers/TelaReal';
import {CENAS_3D} from './scenes';
import type {Cena, ShortProps} from './types';

const isCardMode = (c?: Cena): boolean => !!c && (c.tipo === '3js' || c.tipo === 'hyperframe' || c.tipo === 'tela_real' || c.tipo === 'medico' || c.tipo === 'painel' || c.tipo === 'foto');
const isOverlay = (c: Cena): boolean => c.tipo === 'overframe' || c.tipo === 'apresentador';

/** 0 = apresentador em tela cheia, 1 = card; média numa janela de 13 frames para suavizar a troca. */
const cardnessAt = (frame: number, cenas: Cena[], fps: number): number => {
  let sum = 0;
  for (let o = -6; o <= 6; o++) {
    const t = (frame + o) / fps;
    sum += isCardMode(cenas.find((c) => t >= c.inicio && t < c.fim)) ? 1 : 0;
  }
  return sum / 13;
};

const Fundo: React.FC<{cena: Cena}> = ({cena}) => {
  const dur = cena.fim - cena.inicio;
  if (cena.tipo === '3js') {
    const Cmp = cena.cena_3js ? CENAS_3D[cena.cena_3js] : undefined;
    return Cmp ? <Cmp dur={dur} /> : null;
  }
  if (cena.tipo === 'hyperframe') return <Hyperframe cena={cena} />;
  if (cena.tipo === 'tela_real') return <TelaReal cena={cena} />;
  if (cena.tipo === 'medico') return <Foto cena={{...cena, visual: cena.visual ?? 'medico'}} dur={dur} />;
  if (cena.tipo === 'foto') return <Foto cena={cena} dur={dur} />;
  if (cena.tipo === 'painel') return <Painel cena={cena} />;
  // 'fala': só o apresentador em tela cheia, sem fundo.
  return null;
};

export const ShortComposition: React.FC<ShortProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cardness = cardnessAt(frame, props.cenas, fps);
  const seq = (c: Cena) => ({
    from: Math.round(c.inicio * fps),
    durationInFrames: Math.max(1, Math.round((c.fim - c.inicio) * fps)),
  });
  return (
    <AbsoluteFill style={{background: `linear-gradient(170deg, ${C.bg2}, ${C.bg1})`}}>
      {props.cenas.filter((c) => !isOverlay(c)).map((c, i) => (
        <Sequence key={`f${i}`} {...seq(c)}>
          <Fundo cena={c} />
        </Sequence>
      ))}
      <Presenter cardness={cardness} videoSrc={props.videoSrc} />
      {props.cenas.filter(isOverlay).map((c, i) => (
        <Sequence key={`o${i}`} {...seq(c)}>
          {c.tipo === 'overframe' ? <Overframe texto={c.texto_tela ?? props.titulo} /> : <Cta palavra={props.palavra_chave} texto={c.texto_tela} />}
        </Sequence>
      ))}
      <Captions cenas={props.cenas} cardness={cardness} />
    </AbsoluteFill>
  );
};
