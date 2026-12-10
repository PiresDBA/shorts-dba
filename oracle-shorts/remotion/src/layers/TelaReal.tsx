import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../theme';
import type {Cena} from '../types';

const MONO = 'Consolas, "Courier New", monospace';

/** Terminal de LABORATÓRIO (dados fictícios), usado só como prova por 3 a 5 segundos. */
export const TelaReal: React.FC<{cena: Cena}> = ({cena}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const linhas = cena.linhas && cena.linhas.length ? cena.linhas : (cena.texto_tela ?? 'SQL> select * from dual;').split('|');
  // useCurrentFrame dentro de Sequence já é relativo ao início da cena:
  // a digitação começa do zero quando a cena entra e completa em ~3,5 s.
  const chars = Math.floor((frame / fps) * 38);
  let left = chars;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 50, top: 170, width: 980, height: 1000, background: '#05090F', borderRadius: 26, border: `3px solid ${C.mut}`, overflow: 'hidden'}}>
        <div style={{background: C.panel, color: C.mut, fontFamily: MONO, fontSize: 30, padding: '16px 26px'}}>
          LABORATÓRIO · dados fictícios
        </div>
        <div style={{padding: 30, fontFamily: MONO, fontSize: 38, lineHeight: 1.45, color: '#86EFAC', whiteSpace: 'pre-wrap'}}>
          {linhas.map((l, i) => {
            const show = l.slice(0, Math.max(0, left));
            left -= l.length;
            return <div key={i}>{show}</div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
