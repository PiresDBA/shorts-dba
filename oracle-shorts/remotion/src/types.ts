export type TipoCena = 'overframe' | '3js' | 'hyperframe' | 'tela_real' | 'apresentador' | 'medico' | 'painel' | 'foto' | 'fala';

export type Cena3D =
  | 'padaria'
  | 'paraquedas'
  | 'duas-lojas'
  | 'relogio'
  | 'aviao'
  | 'torneira'
  | 'carro'
  | 'gaveta'
  | 'linha-do-tempo';

export type Destaque = { valor: string; rotulo?: string };

export type Cena = {
  inicio: number;
  fim: number;
  tipo: TipoCena;
  texto_tela?: string;
  visual?: string;
  narracao?: string;
  cena_3js?: Cena3D;
  chips?: string[];
  destaques?: Destaque[];
  linhas?: string[];
};

export type ShortProps = {
  dia?: number;
  titulo: string;
  palavra_chave: string;
  gancho?: string;
  roteiro_falado?: string;
  cenas: Cena[];
  videoSrc?: string;
};

export type SceneProps = { dur: number };
