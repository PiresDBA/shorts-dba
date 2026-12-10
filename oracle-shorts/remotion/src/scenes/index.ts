import type React from 'react';
import type {Cena3D, SceneProps} from '../types';
import {Aviao} from './Aviao';
import {Carro} from './Carro';
import {DuasLojas} from './DuasLojas';
import {Gaveta} from './Gaveta';
import {LinhaDoTempo} from './LinhaDoTempo';
import {Padaria} from './Padaria';
import {Paraquedas} from './Paraquedas';
import {Relogio} from './Relogio';
import {Torneira} from './Torneira';

export const CENAS_3D: Record<Cena3D, React.FC<SceneProps>> = {
  padaria: Padaria,
  paraquedas: Paraquedas,
  'duas-lojas': DuasLojas,
  relogio: Relogio,
  aviao: Aviao,
  torneira: Torneira,
  carro: Carro,
  gaveta: Gaveta,
  'linha-do-tempo': LinhaDoTempo,
};
