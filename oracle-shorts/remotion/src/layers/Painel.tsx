import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import type {Cena} from '../types';

const MONO = 'Consolas, "Courier New", monospace';
const TAG = 'LAB · DADOS FICTÍCIOS';

/* ---------------- helpers de gráfico ---------------- */

const areaPath = (xs: number[], tops: number[], bottoms: number[]): string => {
  const f = (n: number) => n.toFixed(1);
  let d = `M ${f(xs[0])} ${f(tops[0])}`;
  for (let i = 1; i < xs.length; i++) d += ` L ${f(xs[i])} ${f(tops[i])}`;
  for (let i = xs.length - 1; i >= 0; i--) d += ` L ${f(xs[i])} ${f(bottoms[i])}`;
  return d + ' Z';
};

const linePath = (xs: number[], ys: number[]): string => {
  const f = (n: number) => n.toFixed(1);
  let d = `M ${f(xs[0])} ${f(ys[0])}`;
  for (let i = 1; i < xs.length; i++) d += ` L ${f(xs[i])} ${f(ys[i])}`;
  return d;
};

/* ---------------- casca do painel ---------------- */

const Shell: React.FC<{titulo: string; subtitulo: string; children: React.ReactNode}> = ({titulo, subtitulo, children}) => (
  <AbsoluteFill style={{fontFamily: FONT, padding: '110px 50px 0'}}>
    <div
      style={{
        background: '#0D1526',
        border: '2px solid rgba(148,163,184,.35)',
        borderRadius: 28,
        overflow: 'hidden',
        padding: '0 0 34px',
        boxShadow: '0 24px 70px rgba(0,0,0,.55)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: C.panel,
          padding: '22px 34px',
          borderBottom: '2px solid rgba(148,163,184,.25)',
        }}
      >
        <div>
          <div style={{fontSize: 46, fontWeight: 900, color: C.white, letterSpacing: 1}}>{titulo}</div>
          <div style={{fontSize: 29, color: C.mut, fontWeight: 600, marginTop: 4}}>{subtitulo}</div>
        </div>
        <div
          style={{
            fontSize: 25,
            fontWeight: 800,
            color: C.amber,
            border: `2px solid ${C.amber}`,
            borderRadius: 12,
            padding: '10px 16px',
            whiteSpace: 'nowrap',
          }}
        >
          {TAG}
        </div>
      </div>
      <div style={{padding: '28px 34px 0'}}>{children}</div>
    </div>
  </AbsoluteFill>
);

const SecTitle: React.FC<{children: React.ReactNode; marginTop?: number}> = ({children, marginTop = 26}) => (
  <div style={{fontSize: 33, fontWeight: 800, color: C.mut, letterSpacing: 2, marginTop, marginBottom: 16}}>{children}</div>
);

/* ---------------- variante AWR ---------------- */

const AWR_STATS = [
  {valor: '42 min', rotulo: 'DB TIME'},
  {valor: '15 min', rotulo: 'ELAPSED'},
  {valor: '31%', rotulo: 'DB CPU'},
];

const AWR_EVENTOS = [
  {evento: 'db file sequential read', pct: 41, cor: C.amber},
  {evento: 'log file sync', pct: 18, cor: C.blue},
  {evento: 'db file scattered read', pct: 12, cor: C.blue},
  {evento: 'direct path read', pct: 9, cor: C.blue},
  {evento: 'enq: TX - row lock contention', pct: 6, cor: C.red},
];

const AwReport: React.FC<{p: number}> = ({p}) => {
  const W = 912;
  const H = 300;
  const N = 16;
  const xs = Array.from({length: N}, (_, i) => 46 + (i * (W - 80)) / (N - 1));
  const y = (v: number) => 272 - (v * 250) / 8;
  const cpu = [1.2, 1.4, 1.6, 2.0, 2.4, 2.8, 3.0, 3.2, 3.0, 2.6, 2.2, 1.8, 1.6, 1.4, 1.2, 1.0];
  const io = [0.4, 0.5, 0.8, 1.2, 1.8, 2.4, 2.8, 3.0, 2.8, 2.4, 1.8, 1.2, 0.8, 0.6, 0.4, 0.3];
  const lock = [0.1, 0.1, 0.2, 0.3, 0.5, 0.8, 1.0, 1.2, 1.0, 0.8, 0.5, 0.3, 0.2, 0.1, 0.1, 0.1];
  const cum0 = cpu.map(() => 0);
  const cum1 = cpu;
  const cum2 = cpu.map((v, i) => v + io[i]);
  const cum3 = cpu.map((v, i) => v + io[i] + lock[i]);
  const reveal = interpolate(p, [0.15, 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Shell titulo="AWR REPORT" subtitulo="Automatic Workload Repository · SNAP 4120–4121 · INSTÂNCIA PROD">
      <div style={{display: 'flex', gap: 22}}>
        {AWR_STATS.map((s, i) => {
          const op = interpolate(p, [0.0 + i * 0.04, 0.07 + i * 0.04], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={s.rotulo}
              style={{
                flex: 1,
                opacity: op,
                background: C.panel,
                borderRadius: 20,
                padding: '20px 26px',
                border: '2px solid rgba(148,163,184,.22)',
              }}
            >
              <div style={{fontSize: 84, fontWeight: 900, color: i === 0 ? C.amber : C.white, lineHeight: 1}}>{s.valor}</div>
              <div style={{fontSize: 28, fontWeight: 700, color: C.mut, marginTop: 8, letterSpacing: 2}}>{s.rotulo}</div>
            </div>
          );
        })}
      </div>
      <SecTitle>TOP 5 TIMED FOREGROUND EVENTS</SecTitle>
      {AWR_EVENTOS.map((e, i) => {
        const op = interpolate(p, [0.06 + i * 0.03, 0.13 + i * 0.03], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={e.evento} style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 13, opacity: op}}>
            <div style={{width: 470, fontFamily: MONO, fontSize: 30, color: C.white, whiteSpace: 'nowrap', overflow: 'hidden'}}>{e.evento}</div>
            <div style={{flex: 1, height: 26, background: 'rgba(148,163,184,.18)', borderRadius: 13, overflow: 'hidden'}}>
              <div style={{width: `${(e.pct / 41) * 100}%`, height: '100%', background: e.cor, borderRadius: 13}} />
            </div>
            <div style={{width: 92, textAlign: 'right', fontSize: 34, fontWeight: 900, color: e.cor}}>{e.pct}%</div>
          </div>
        );
      })}
      <SecTitle>ACTIVE SESSIONS — POR CLASSE DE ESPERA</SecTitle>
      <svg width={W} height={H} style={{display: 'block'}}>
        <defs>
          <clipPath id="awr-clip">
            <rect x={0} y={0} width={reveal * W} height={H} />
          </clipPath>
        </defs>
        {[2, 4, 6, 8].map((v) => (
          <g key={v}>
            <line x1={46} x2={W - 34} y1={y(v)} y2={y(v)} stroke="rgba(148,163,184,.18)" strokeWidth={2} />
            <text x={34} y={y(v) + 9} fontSize={24} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
              {v}
            </text>
          </g>
        ))}
        <g clipPath="url(#awr-clip)">
          <path d={areaPath(xs, cum1.map(y), cum0.map(y))} fill={C.green} opacity={0.85} />
          <path d={areaPath(xs, cum2.map(y), cum1.map(y))} fill={C.amber} opacity={0.85} />
          <path d={areaPath(xs, cum3.map(y), cum2.map(y))} fill={C.red} opacity={0.85} />
        </g>
        <text x={46} y={H - 4} fontSize={24} fill={C.mut} style={{fontFamily: MONO}}>
          10:00
        </text>
        <text x={W - 34} y={H - 4} fontSize={24} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
          10:15
        </text>
      </svg>
      <div style={{display: 'flex', gap: 34, marginTop: 12, fontSize: 28, fontWeight: 700, color: C.white}}>
        <span>
          <span style={{color: C.green}}>■</span> CPU
        </span>
        <span>
          <span style={{color: C.amber}}>■</span> I/O
        </span>
        <span>
          <span style={{color: C.red}}>■</span> LOCK
        </span>
      </div>
    </Shell>
  );
};

/* ---------------- variante Performance Insights ---------------- */

const TOP_SQL = [
  {sql: 'SELECT ... FROM pedidos', aas: 2.4},
  {sql: 'UPDATE estoque SET qtd = ...', aas: 1.1},
  {sql: 'INSERT INTO log_acesso ...', aas: 0.6},
];

const PASSOS = [
  {n: '1', nome: 'EXAME', estado: 'feito'},
  {n: '2', nome: 'DIAGNÓSTICO', estado: 'agora'},
  {n: '3', nome: 'AJUSTE', estado: 'depois'},
];

const Insights: React.FC<{p: number}> = ({p}) => {
  const W = 912;
  const H = 330;
  const N = 16;
  const xs = Array.from({length: N}, (_, i) => 46 + (i * (W - 80)) / (N - 1));
  const y = (v: number) => 296 - (v * 270) / 6;
  const cpu = [0.8, 1.0, 1.2, 1.5, 1.8, 2.0, 2.2, 2.4, 2.2, 2.0, 1.8, 1.6, 1.4, 1.2, 1.0, 0.9];
  const wait = [0.2, 0.3, 0.5, 0.8, 1.2, 1.6, 1.9, 2.1, 1.9, 1.5, 1.0, 0.6, 0.4, 0.3, 0.2, 0.2];
  const io = [0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.1, 1.2, 1.0, 0.8, 0.6, 0.5, 0.4, 0.3, 0.3, 0.2];
  const cum0 = cpu.map(() => 0);
  const cum1 = cpu;
  const cum2 = cpu.map((v, i) => v + wait[i]);
  const cum3 = cpu.map((v, i) => v + wait[i] + io[i]);
  const reveal = interpolate(p, [0.1, 0.45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Shell titulo="PERFORMANCE INSIGHTS" subtitulo="DB LOAD · média de sessões ativas · INSTÂNCIA PROD">
      <div style={{display: 'flex', gap: 14, marginBottom: 6}}>
        {PASSOS.map((s, i) => {
          const feito = s.estado === 'feito';
          const agora = s.estado === 'agora';
          return (
            <div
              key={s.nome}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: agora ? 'rgba(245,158,11,.14)' : C.panel,
                border: `2px solid ${agora ? C.amber : feito ? C.green : 'rgba(148,163,184,.25)'}`,
                borderRadius: 16,
                padding: '14px 18px',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: feito ? C.green : agora ? C.amber : 'rgba(148,163,184,.3)',
                  color: C.bg1,
                  fontSize: 30,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {feito ? '✓' : s.n}
              </div>
              <div style={{fontSize: 32, fontWeight: 900, color: agora ? C.amber : feito ? C.green : C.mut, letterSpacing: 1}}>{s.nome}</div>
              {i < 2 && <div style={{marginLeft: 'auto', fontSize: 34, color: C.mut}}>›</div>}
            </div>
          );
        })}
      </div>
      <SecTitle>DB LOAD — 09:45 ÀS 10:15</SecTitle>
      <svg width={W} height={H} style={{display: 'block'}}>
        <defs>
          <clipPath id="pi-clip">
            <rect x={0} y={0} width={reveal * W} height={H} />
          </clipPath>
        </defs>
        {[1, 2, 3, 4, 5, 6].map((v) => (
          <g key={v}>
            <line x1={46} x2={W - 34} y1={y(v)} y2={y(v)} stroke="rgba(148,163,184,.18)" strokeWidth={2} />
            <text x={34} y={y(v) + 9} fontSize={24} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
              {v}
            </text>
          </g>
        ))}
        <g clipPath="url(#pi-clip)">
          <path d={areaPath(xs, cum1.map(y), cum0.map(y))} fill={C.green} opacity={0.85} />
          <path d={areaPath(xs, cum2.map(y), cum1.map(y))} fill={C.amber} opacity={0.85} />
          <path d={areaPath(xs, cum3.map(y), cum2.map(y))} fill={C.blue} opacity={0.85} />
        </g>
        <text x={46} y={H - 4} fontSize={24} fill={C.mut} style={{fontFamily: MONO}}>
          09:45
        </text>
        <text x={W - 34} y={H - 4} fontSize={24} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
          10:15
        </text>
      </svg>
      <div style={{display: 'flex', gap: 34, marginTop: 12, fontSize: 28, fontWeight: 700, color: C.white}}>
        <span>
          <span style={{color: C.green}}>■</span> CPU
        </span>
        <span>
          <span style={{color: C.amber}}>■</span> WAIT
        </span>
        <span>
          <span style={{color: C.blue}}>■</span> I/O
        </span>
      </div>
      <SecTitle>TOP SQL POR DB LOAD</SecTitle>
      {TOP_SQL.map((s, i) => {
        const op = interpolate(p, [0.35 + i * 0.05, 0.45 + i * 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={s.sql} style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 14, opacity: op}}>
            <div style={{width: 520, fontFamily: MONO, fontSize: 29, color: C.white, whiteSpace: 'nowrap', overflow: 'hidden'}}>{s.sql}</div>
            <div style={{flex: 1, height: 26, background: 'rgba(148,163,184,.18)', borderRadius: 13, overflow: 'hidden'}}>
              <div style={{width: `${(s.aas / 2.4) * 100}%`, height: '100%', background: C.amber, borderRadius: 13}} />
            </div>
            <div style={{width: 150, textAlign: 'right', fontSize: 30, fontWeight: 900, color: C.amber, whiteSpace: 'nowrap'}}>{s.aas.toFixed(1)} AAS</div>
          </div>
        );
      })}
    </Shell>
  );
};

/* ---------------- variante antes / depois ---------------- */

const AntesDepois: React.FC<{p: number}> = ({p}) => {
  const W = 912;
  const H = 360;
  const N = 32;
  const xs = Array.from({length: N}, (_, i) => 46 + (i * (W - 80)) / (N - 1));
  const y = (v: number) => 330 - (v * 280) / 4.6;
  // antes: ~4,0–4,4 s com ruído; depois: queda e ~0,3 s
  const vals = Array.from({length: N}, (_, i) => {
    if (i < 15) return 4.15 + 0.22 * Math.sin(i * 1.7) + (i % 3 === 0 ? 0.12 : -0.08);
    if (i === 15) return 3.1;
    if (i === 16) return 1.2;
    return 0.32 + 0.07 * Math.sin(i * 2.3);
  });
  const ys = vals.map(y);
  const midX = xs[15];
  const reveal = interpolate(p, [0.15, 0.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const chips = ['SGA AJUSTADA', 'PGA AJUSTADA', 'CPU AJUSTADA'];
  return (
    <Shell titulo="ANTES × DEPOIS DO AJUSTE" subtitulo="Tempo de resposta das consultas · 10:00 às 10:30">
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, padding: '6px 0 2px'}}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 120, fontWeight: 900, color: C.red, lineHeight: 1}}>4,2s</div>
          <div style={{fontSize: 28, fontWeight: 700, color: C.mut, marginTop: 6}}>ANTES</div>
        </div>
        <div style={{fontSize: 90, fontWeight: 900, color: C.amber}}>→</div>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 120, fontWeight: 900, color: C.green, lineHeight: 1}}>0,3s</div>
          <div style={{fontSize: 28, fontWeight: 700, color: C.mut, marginTop: 6}}>DEPOIS</div>
        </div>
        <div
          style={{
            background: C.green,
            color: C.bg1,
            fontSize: 44,
            fontWeight: 900,
            borderRadius: 18,
            padding: '12px 22px',
            marginLeft: 10,
          }}
        >
          −93%
        </div>
      </div>
      <svg width={W} height={H} style={{display: 'block', marginTop: 14}}>
        <defs>
          <clipPath id="ad-clip">
            <rect x={0} y={0} width={reveal * W} height={H} />
          </clipPath>
        </defs>
        {[1, 2, 3, 4].map((v) => (
          <g key={v}>
            <line x1={46} x2={W - 34} y1={y(v)} y2={y(v)} stroke="rgba(148,163,184,.18)" strokeWidth={2} />
            <text x={34} y={y(v) + 9} fontSize={24} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
              {v}s
            </text>
          </g>
        ))}
        <line x1={midX} x2={midX} y1={10} y2={330} stroke={C.amber} strokeWidth={4} strokeDasharray="12 10" />
        <text x={midX} y={34} fontSize={26} fontWeight={800} fill={C.amber} textAnchor="middle" style={{fontFamily: FONT}}>
          AJUSTE APLICADO
        </text>
        <g clipPath="url(#ad-clip)">
          <path d={linePath(xs.slice(0, 16), ys.slice(0, 16))} fill="none" stroke={C.red} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <path d={linePath(xs.slice(15), ys.slice(15))} fill="none" stroke={C.green} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <text x={46} y={H - 4} fontSize={24} fill={C.mut} style={{fontFamily: MONO}}>
          10:00
        </text>
        <text x={W - 34} y={H - 4} fontSize={24} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
          10:30
        </text>
      </svg>
      <div style={{display: 'flex', gap: 16, marginTop: 22}}>
        {chips.map((c, i) => {
          const op = interpolate(p, [0.4 + i * 0.05, 0.5 + i * 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={c}
              style={{
                flex: 1,
                opacity: op,
                textAlign: 'center',
                background: 'rgba(34,197,94,.14)',
                border: `2px solid ${C.green}`,
                borderRadius: 16,
                padding: '14px 10px',
                fontSize: 26,
                fontWeight: 800,
                color: C.green,
              }}
            >
              ✓ {c}
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

/* ---------------- variante AWR — gráfico grande ---------------- */

const AwrGrafico: React.FC<{p: number}> = ({p}) => {
  const W = 912;
  const H = 560;
  const N = 16;
  const xs = Array.from({length: N}, (_, i) => 46 + (i * (W - 80)) / (N - 1));
  const y = (v: number) => 520 - (v * 480) / 8;
  const cpu = [1.2, 1.4, 1.6, 2.0, 2.4, 2.8, 3.0, 3.2, 3.0, 2.6, 2.2, 1.8, 1.6, 1.4, 1.2, 1.0];
  const io = [0.4, 0.5, 0.8, 1.2, 1.8, 2.4, 2.8, 3.0, 2.8, 2.4, 1.8, 1.2, 0.8, 0.6, 0.4, 0.3];
  const lock = [0.1, 0.1, 0.2, 0.3, 0.5, 0.8, 1.0, 1.2, 1.0, 0.8, 0.5, 0.3, 0.2, 0.1, 0.1, 0.1];
  const cum0 = cpu.map(() => 0);
  const cum1 = cpu;
  const cum2 = cpu.map((v, i) => v + io[i]);
  const cum3 = cpu.map((v, i) => v + io[i] + lock[i]);
  const reveal = interpolate(p, [0.1, 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Shell titulo="AWR REPORT" subtitulo="ACTIVE SESSIONS · POR CLASSE DE ESPERA · SNAP 4120–4121">
      <svg width={W} height={H} style={{display: 'block'}}>
        <defs>
          <clipPath id="awg-clip">
            <rect x={0} y={0} width={reveal * W} height={H} />
          </clipPath>
        </defs>
        {[2, 4, 6, 8].map((v) => (
          <g key={v}>
            <line x1={46} x2={W - 34} y1={y(v)} y2={y(v)} stroke="rgba(148,163,184,.18)" strokeWidth={2} />
            <text x={34} y={y(v) + 10} fontSize={28} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
              {v}
            </text>
          </g>
        ))}
        <g clipPath="url(#awg-clip)">
          <path d={areaPath(xs, cum1.map(y), cum0.map(y))} fill={C.green} opacity={0.85} />
          <path d={areaPath(xs, cum2.map(y), cum1.map(y))} fill={C.amber} opacity={0.85} />
          <path d={areaPath(xs, cum3.map(y), cum2.map(y))} fill={C.red} opacity={0.85} />
        </g>
        <text x={46} y={H - 6} fontSize={26} fill={C.mut} style={{fontFamily: MONO}}>
          10:00
        </text>
        <text x={W - 34} y={H - 6} fontSize={26} fill={C.mut} textAnchor="end" style={{fontFamily: MONO}}>
          10:15
        </text>
      </svg>
      <div style={{display: 'flex', gap: 34, marginTop: 16, fontSize: 30, fontWeight: 700, color: C.white}}>
        <span>
          <span style={{color: C.green}}>■</span> CPU
        </span>
        <span>
          <span style={{color: C.amber}}>■</span> I/O
        </span>
        <span>
          <span style={{color: C.red}}>■</span> LOCK
        </span>
      </div>
      <div style={{display: 'flex', gap: 22, marginTop: 26}}>
        {[
          {v: '42 min', r: 'DB TIME'},
          {v: '41%', r: 'db file sequential read'},
          {v: '7,4', r: 'SESSÕES ATIVAS (PICO)'},
        ].map((s, i) => {
          const op = interpolate(p, [0.3 + i * 0.06, 0.4 + i * 0.06], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={s.r} style={{flex: 1, opacity: op, background: C.panel, borderRadius: 18, padding: '18px 22px', border: '2px solid rgba(148,163,184,.22)'}}>
              <div style={{fontSize: 58, fontWeight: 900, color: i === 0 ? C.amber : C.white, lineHeight: 1}}>{s.v}</div>
              <div style={{fontSize: 24, fontWeight: 700, color: C.mut, marginTop: 6, letterSpacing: 1}}>{s.r}</div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

/* ---------------- variante AWR — eventos parados ---------------- */

const AwrEventos: React.FC<{p: number}> = ({p}) => (
  <Shell titulo="AWR REPORT" subtitulo="TOP 5 EVENTOS · O QUE PAROU O BANCO">
    {AWR_EVENTOS.map((e, i) => {
      const op = interpolate(p, [0.05 + i * 0.05, 0.14 + i * 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      const parado = i < 2;
      return (
        <div
          key={e.evento}
          style={{
            marginBottom: 18,
            opacity: op,
            background: parado ? 'rgba(239,68,68,.1)' : 'transparent',
            border: parado ? `2px solid ${C.red}` : '2px solid transparent',
            borderRadius: 16,
            padding: '14px 18px',
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16}}>
            <div style={{fontFamily: MONO, fontSize: 32, color: C.white, whiteSpace: 'nowrap'}}>{e.evento}</div>
            <div style={{fontSize: 38, fontWeight: 900, color: e.cor}}>{e.pct}%</div>
          </div>
          <div style={{display: 'flex', gap: 14, marginTop: 12, alignItems: 'center'}}>
            <div style={{flex: 1, height: 26, background: 'rgba(148,163,184,.18)', borderRadius: 13, overflow: 'hidden'}}>
              <div style={{width: `${(e.pct / 41) * 100}%`, height: '100%', background: e.cor, borderRadius: 13}} />
            </div>
            {parado && (
              <div style={{background: C.red, color: C.white, fontSize: 26, fontWeight: 900, borderRadius: 10, padding: '8px 14px'}}>PARADO</div>
            )}
          </div>
        </div>
      );
    })}
    <div style={{display: 'flex', gap: 22, marginTop: 30}}>
      {[
        {v: '14', r: 'SESSÕES PRESAS'},
        {v: '38s', r: 'ESPERA MÉDIA'},
      ].map((s, i) => {
        const op = interpolate(p, [0.4 + i * 0.07, 0.5 + i * 0.07], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={s.r} style={{flex: 1, opacity: op, background: C.panel, borderRadius: 18, padding: '20px 26px', border: `2px solid ${C.red}`}}>
            <div style={{fontSize: 76, fontWeight: 900, color: C.red, lineHeight: 1}}>{s.v}</div>
            <div style={{fontSize: 28, fontWeight: 700, color: C.mut, marginTop: 8, letterSpacing: 2}}>{s.r}</div>
          </div>
        );
      })}
    </div>
  </Shell>
);

/* ---------------- variante índice ausente ---------------- */

const Indice: React.FC<{p: number}> = ({p}) => {
  const linhas = [
    ['1', '482', 'ABERTO', '10:02'],
    ['2', '517', 'ABERTO', '10:03'],
    ['3', '482', 'FECHADO', '10:05'],
  ];
  return (
    <Shell titulo="DIAGNÓSTICO" subtitulo="TABELA PEDIDOS · 2,4 MILHÕES DE LINHAS">
      <div style={{background: C.panel, borderRadius: 20, overflow: 'hidden', border: '2px solid rgba(148,163,184,.25)'}}>
        <div style={{display: 'flex', background: 'rgba(148,163,184,.14)', padding: '18px 24px', gap: 20}}>
          <div style={{width: 90, fontFamily: MONO, fontSize: 32, fontWeight: 800, color: C.mut}}>ID</div>
          <div style={{flex: 1}}>
            <div style={{fontFamily: MONO, fontSize: 32, fontWeight: 800, color: C.white}}>CLIENTE_ID</div>
            <div style={{marginTop: 6}}>
              <span style={{background: C.red, color: C.white, fontSize: 22, fontWeight: 900, borderRadius: 8, padding: '5px 10px', whiteSpace: 'nowrap'}}>✕ SEM ÍNDICE</span>
            </div>
          </div>
          <div style={{width: 170, fontFamily: MONO, fontSize: 32, fontWeight: 800, color: C.mut}}>STATUS</div>
          <div style={{width: 130, fontFamily: MONO, fontSize: 32, fontWeight: 800, color: C.mut}}>DATA</div>
        </div>
        {linhas.map((r, i) => {
          const op = interpolate(p, [0.08 + i * 0.05, 0.16 + i * 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{display: 'flex', padding: '16px 24px', gap: 20, opacity: op, borderTop: '2px solid rgba(148,163,184,.12)'}}>
              <div style={{width: 90, fontFamily: MONO, fontSize: 32, color: C.mut}}>{r[0]}</div>
              <div style={{flex: 1, fontFamily: MONO, fontSize: 32, color: C.white}}>{r[1]}</div>
              <div style={{width: 170, fontFamily: MONO, fontSize: 32, color: C.white}}>{r[2]}</div>
              <div style={{width: 130, fontFamily: MONO, fontSize: 32, color: C.mut}}>{r[3]}</div>
            </div>
          );
        })}
      </div>
      <SecTitle>PLANO DE EXECUÇÃO</SecTitle>
      {[
        {txt: 'TABLE ACCESS FULL — PEDIDOS', tempo: '4,2s', cor: C.red, ok: false},
        {txt: 'INDEX RANGE SCAN — IDX_PEDIDOS_CLIENTE', tempo: '0,03s', cor: C.green, ok: true},
      ].map((r, i) => {
        const op = interpolate(p, [0.3 + i * 0.12, 0.42 + i * 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div
            key={r.txt}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              marginBottom: 18,
              opacity: op,
              background: r.ok ? 'rgba(34,197,94,.12)' : 'rgba(239,68,68,.12)',
              border: `2px solid ${r.cor}`,
              borderRadius: 16,
              padding: '20px 24px',
            }}
          >
            <div style={{flex: 1, fontFamily: MONO, fontSize: 31, color: C.white}}>{r.txt}</div>
            <div style={{fontSize: 40, fontWeight: 900, color: r.cor}}>{r.tempo}</div>
            {r.ok && <div style={{fontSize: 30, fontWeight: 900, color: C.green}}>✓ CRIAR ÍNDICE</div>}
          </div>
        );
      })}
    </Shell>
  );
};

/* ---------------- variante hardware com problema ---------------- */

const Hardware: React.FC<{p: number}> = ({p}) => {
  const unidades = [1, 2, 3, 4, 5];
  return (
    <Shell titulo="HARDWARE" subtitulo="RACK PROD-02 · UNIDADE COM PROBLEMA">
      <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
        {unidades.map((u, i) => {
          const ruim = u === 3;
          const op = interpolate(p, [0.05 + i * 0.05, 0.14 + i * 0.05], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div
              key={u}
              style={{
                opacity: op,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                background: ruim ? 'rgba(239,68,68,.14)' : C.panel,
                border: `2px solid ${ruim ? C.red : 'rgba(148,163,184,.25)'}`,
                borderRadius: 16,
                padding: '18px 24px',
              }}
            >
              <div style={{fontFamily: MONO, fontSize: 30, fontWeight: 800, color: C.mut}}>DISCO {u}</div>
              <div style={{flex: 1, height: 24, background: 'rgba(148,163,184,.18)', borderRadius: 12, overflow: 'hidden'}}>
                <div style={{width: ruim ? '98%' : `${30 + u * 8}%`, height: '100%', background: ruim ? C.red : C.green, borderRadius: 12}} />
              </div>
              <div style={{fontSize: 32, fontWeight: 900, color: ruim ? C.red : C.white}}>{ruim ? '98%' : `${30 + u * 8}%`}</div>
              {ruim && (
                <div style={{background: C.red, color: C.white, fontSize: 26, fontWeight: 900, borderRadius: 10, padding: '8px 14px'}}>⚠ DISCO LENTO</div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', gap: 22, marginTop: 28}}>
        {[
          {v: '41%', r: 'I/O WAIT', cor: C.amber},
          {v: '850ms', r: 'LATÊNCIA', cor: C.red},
          {v: '4,2s', r: 'RESPOSTA', cor: C.red},
        ].map((s, i) => {
          const op = interpolate(p, [0.35 + i * 0.06, 0.45 + i * 0.06], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={s.r} style={{flex: 1, opacity: op, background: C.panel, borderRadius: 18, padding: '18px 22px', border: '2px solid rgba(148,163,184,.22)'}}>
              <div style={{fontSize: 56, fontWeight: 900, color: s.cor, lineHeight: 1}}>{s.v}</div>
              <div style={{fontSize: 24, fontWeight: 700, color: C.mut, marginTop: 6, letterSpacing: 1}}>{s.r}</div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

/* ---------------- variante ajuste de parâmetros ---------------- */

const Parametros: React.FC<{p: number}> = ({p}) => {
  const params = [
    {nome: 'SGA_TARGET', antes: '4G', depois: '12G'},
    {nome: 'PGA_AGGREGATE_TARGET', antes: '2G', depois: '6G'},
    {nome: 'CPU_COUNT', antes: '8', depois: '16'},
  ];
  return (
    <Shell titulo="AJUSTE DE PARÂMETROS" subtitulo="SEM COMPRAR HARDWARE · SEM TROCAR MÁQUINA">
      {params.map((r, i) => {
        const op = interpolate(p, [0.05 + i * 0.09, 0.15 + i * 0.09], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div
            key={r.nome}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              marginBottom: 22,
              opacity: op,
              background: C.panel,
              border: '2px solid rgba(148,163,184,.25)',
              borderRadius: 18,
              padding: '24px 28px',
            }}
          >
            <div style={{flex: 1, fontFamily: MONO, fontSize: 34, fontWeight: 800, color: C.white}}>{r.nome}</div>
            <div style={{fontFamily: MONO, fontSize: 40, fontWeight: 800, color: C.red, textDecoration: 'line-through'}}>{r.antes}</div>
            <div style={{fontSize: 44, fontWeight: 900, color: C.amber}}>→</div>
            <div style={{fontFamily: MONO, fontSize: 44, fontWeight: 900, color: C.green}}>{r.depois}</div>
            <div style={{fontSize: 36, fontWeight: 900, color: C.green}}>✓</div>
          </div>
        );
      })}
      <div
        style={{
          marginTop: 10,
          textAlign: 'center',
          background: 'rgba(34,197,94,.14)',
          border: `2px solid ${C.green}`,
          borderRadius: 18,
          padding: '22px',
          fontSize: 36,
          fontWeight: 900,
          color: C.green,
        }}
      >
        AJUSTE APLICADO · PROBLEMA RESOLVIDO
      </div>
    </Shell>
  );
};

/* ---------------- entrada ---------------- */

export const Painel: React.FC<{cena: Cena}> = ({cena}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const dur = Math.max(1, cena.fim - cena.inicio);
  const p = Math.min(1, Math.max(0, frame / (dur * fps)));
  if (cena.visual === 'insights') return <Insights p={p} />;
  if (cena.visual === 'antes-depois') return <AntesDepois p={p} />;
  if (cena.visual === 'awr-grafico') return <AwrGrafico p={p} />;
  if (cena.visual === 'awr-eventos') return <AwrEventos p={p} />;
  if (cena.visual === 'indice') return <Indice p={p} />;
  if (cena.visual === 'hardware') return <Hardware p={p} />;
  if (cena.visual === 'parametros') return <Parametros p={p} />;
  return <AwReport p={p} />;
};
