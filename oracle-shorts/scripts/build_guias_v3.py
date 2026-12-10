#!/usr/bin/env python3
"""Rebuild dos guias visuais Dias 1-4 (v3 — visual de marketing) no padrão dos exemplos de referência:
uma página visual densa, diagrama SVG desenhado, tabela, código, cenário,
erros comuns, dica, takeaways, próxima lição, CTA de presente e RODAPÉ
em todas as páginas com placeholder neutro 'Pires Soluções'.
Gera HTML + PDF com WeasyPrint 70 (/tmp/venv-weasy/bin/weasyprint).
"""
import subprocess, sys, shutil
from pathlib import Path

WEASY = "/tmp/venv-weasy/bin/weasyprint"
GOAL = Path.home() / "workspace/goals/oracle-dba-consulting-promotion-on-linkedin-and-youtube/files"
SAIDA = Path.home() / "workspace/oracle-shorts-dba/saida/guias"

CSS = """
* {margin:0;padding:0;box-sizing:border-box}
@page {size:A4;margin:0}
body {font-family:Arial,Helvetica,sans-serif;color:#1E293B;background:#fff}
.page {width:210mm;height:297mm;padding:3.5mm 8mm 3mm;display:flex;flex-direction:column;page-break-after:always;position:relative;overflow:hidden;background:#FFFBF0;border-top:5px solid #F59E0B}
.page:last-child {page-break-after:avoid}
.content {flex:1}
.header {background:linear-gradient(135deg,#0B2A5B,#1D4ED8);border-radius:12px;border-bottom:4px solid #F59E0B;padding:7px 14px;color:#fff;display:flex;gap:12px;align-items:center}
.badge {background:#FBBF24;color:#0B2A5B;font-weight:800;font-size:9pt;padding:4px 10px;border-radius:20px;letter-spacing:.4px;white-space:nowrap}
h1 {font-size:18pt;line-height:1.05;font-weight:900}
h1 .amber {color:#FDE047}
.sub {font-size:10pt;color:#DBEAFE;margin-top:3px}
.disc {margin-left:auto;text-align:center;flex:0 0 auto}
.disc .c {width:46px;height:46px;border-radius:50%;background:#FBBF24;color:#0B2A5B;font-weight:900;font-size:12pt;line-height:46px;border:3px solid #fff}
.disc .cap {font-size:7.5pt;color:#DBEAFE;margin-top:2px}
.hook {background:linear-gradient(135deg,#FEF3C7,#FDE68A);border:2px solid #F59E0B;border-left:6px solid #D97706;border-radius:10px;padding:5px 11px;font-size:9.5pt;line-height:1.35;color:#451A03;margin:4px 0}
.sec {margin-bottom:3px}
.sec-h {background:linear-gradient(90deg,#0B2A5B,#1E40AF);color:#fff;border-radius:8px 8px 0 0;padding:4px 10px;font-size:11pt;font-weight:800;display:flex;gap:7px;align-items:center}
.sec-h .n {background:#FBBF24;color:#0B2A5B;width:22px;height:22px;border-radius:50%;text-align:center;line-height:22px;font-size:11pt;font-weight:900;flex:0 0 22px;border:2px solid #fff}
.sec-h .tag {margin-left:auto;font-size:7.5pt;color:#FDE047;letter-spacing:.4px}
.sec-b {border:2px solid #60A5FA;border-top:none;border-radius:0 0 8px 8px;padding:4px 9px;background:#EFF6FF}
.sec:nth-of-type(4n+2) .sec-b {background:#FFFBEB;border-color:#FBBF24}
.sec:nth-of-type(4n+3) .sec-b {background:#F0FDF4;border-color:#4ADE80}
.sec:nth-of-type(4n+0) .sec-b {background:#FDF2F8;border-color:#F9A8D4}
.sec-b p {font-size:8.7pt;line-height:1.35;color:#334155}
.sec-b p b {color:#0B2A5B}
.cols {display:flex;gap:9px}.cols>div {flex:1}
.diag {background:linear-gradient(135deg,#DBEAFE,#EFF6FF);border:2px solid #2563EB;border-radius:10px;padding:5px 9px 3px;margin:4px 0}
.diag .cap {font-size:8pt;font-weight:800;letter-spacing:.5px;color:#1E40AF;text-transform:uppercase;margin-bottom:2px}
table {width:100%;border-collapse:collapse;font-size:8.5pt}
th {background:#0B2A5B;color:#fff;text-align:left;padding:5px 7px;font-size:8.5pt}
td {padding:4px 7px;border-bottom:1px solid #BFDBFE;line-height:1.3;vertical-align:top;background:#fff}
tr:nth-child(even) td {background:#EFF6FF}
td code, code {font-family:'DejaVu Sans Mono',Consolas,monospace;font-size:8pt;background:#FEF3C7;color:#0B2A5B;padding:0 3px;border-radius:3px}
pre {background:#0F172A;color:#E2E8F0;border-radius:7px;border-left:5px solid #F59E0B;padding:4px 9px;font-family:'DejaVu Sans Mono',Consolas,monospace;font-size:7.5pt;line-height:1.3;white-space:pre-wrap;word-break:break-word;margin:3px 0}
pre .cm {color:#94A3B8} pre .kw {color:#FBBF24} pre .st {color:#86EFAC}
.cap2 {font-size:8pt;font-weight:800;letter-spacing:.5px;color:#0B2A5B;text-transform:uppercase;margin:5px 0 2px}
ol.num {list-style:none;counter-reset:s}
ol.num li {counter-increment:s;display:flex;gap:7px;margin-bottom:4px;font-size:9pt;line-height:1.4;color:#334155}
ol.num li::before {content:counter(s);flex:0 0 20px;width:20px;height:20px;border-radius:50%;background:#F59E0B;color:#0B2A5B;font-weight:900;font-size:10.5pt;text-align:center;line-height:20px;border:1.5px solid #fff}
ol.num li b {color:#0B2A5B}
ul.ck {list-style:none}
ul.ck li {font-size:9pt;line-height:1.4;color:#334155;margin-bottom:4px;padding-left:17px;position:relative}
ul.ck li::before {content:"✓";position:absolute;left:0;color:#16A34A;font-weight:900}
.err {display:flex;gap:9px}
.err>div {flex:1;border-radius:8px;padding:6px 9px}
.err .bad {background:#FEE2E2;border:2px solid #F87171}
.err .good {background:#DCFCE7;border:2px solid #4ADE80}
.err h4 {font-size:10pt;margin-bottom:4px}.bad h4 {color:#B91C1C}.good h4 {color:#166534}
.err ul {list-style:none;font-size:8.5pt;line-height:1.4;color:#334155}
.err li {margin-bottom:3px;padding-left:14px;position:relative}
.bad li::before {content:"✕";position:absolute;left:0;color:#DC2626;font-weight:900}
.good li::before {content:"✓";position:absolute;left:0;color:#16A34A;font-weight:900}
.tip {background:linear-gradient(135deg,#FEF08A,#FDE047);border:2px solid #EAB308;border-radius:10px;padding:5px 10px;display:flex;gap:9px;margin-bottom:4px}
.tip b {color:#713F12;font-size:10pt}.tip p {font-size:9.5pt;line-height:1.4;color:#451A03}
.take {list-style:none;margin-top:4px}
.take li {font-size:9pt;line-height:1.35;color:#334155;margin-bottom:2px;padding-left:18px;position:relative}
.take li::before {content:"✓";position:absolute;left:0;color:#16A34A;font-weight:900;font-size:10pt}
.take li b {color:#0B2A5B}
.next {background:linear-gradient(90deg,#0B2A5B,#1E40AF);color:#fff;border-radius:10px;padding:5px 11px;display:flex;gap:9px;align-items:center;margin-top:4px;border-bottom:3px solid #F59E0B}
.next .nb {background:#FBBF24;color:#0B2A5B;font-weight:900;font-size:8.5pt;padding:4px 8px;border-radius:6px;white-space:nowrap}
.next b {font-size:10.5pt}.next span {font-size:8.5pt;color:#DBEAFE;display:block}
.cta {background:linear-gradient(135deg,#FBBF24,#F59E0B);border:2px solid #D97706;border-radius:10px;padding:5px 12px;text-align:center;margin-top:4px}
.cta .kw {font-size:12pt;font-weight:900;color:#0B2A5B}
.cta p {font-size:9pt;color:#451A03;line-height:1.35;margin-top:2px}
.footer {margin-top:4px;background:#DBEAFE;border-top:3px solid #F59E0B;border-radius:8px;padding:3px 8px;display:flex;gap:9px;align-items:center}
.footer .brand {font-size:11pt;font-weight:900;color:#0B2A5B;white-space:nowrap}
.footer .brand span {display:block;font-size:7pt;font-weight:700;color:#475569;letter-spacing:.4px}
.footer .who {font-size:8pt;color:#334155;line-height:1.3}
.footer .who b {color:#0B2A5B}
.footer .ct {margin-left:auto;text-align:right;font-size:7.5pt;color:#475569;line-height:1.45;white-space:nowrap}
.fine {font-size:6.5pt;color:#94A3B8;text-align:center;margin-top:1px}
.bars .br {display:flex;align-items:center;gap:7px;margin-bottom:4px}
.bars .bl {flex:0 0 88px;font-size:8pt;font-weight:700;color:#334155;text-align:right}
.bars .bt {flex:1;background:#fff;border:1px solid #CBD5E1;border-radius:6px;height:20px;overflow:hidden}
.bars .bf {height:20px;border-radius:6px;line-height:20px;color:#fff;font-size:8.5pt;font-weight:800;padding-left:7px}
.bars .bv {flex:0 0 64px;font-size:10pt;font-weight:900;color:#0B2A5B}
.pills {display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
.pill {background:#FEF3C7;border:1.5px solid #F59E0B;color:#0B2A5B;font-size:8.5pt;font-weight:700;padding:4px 10px;border-radius:20px}
.scen {background:linear-gradient(135deg,#FFEDD5,#FFF7ED);border:2px solid #FB923C;border-radius:10px;padding:6px 10px;display:flex;gap:10px;align-items:flex-start}
.scen b {color:#9A3412;font-size:9.5pt}
.scen p {font-size:9pt;line-height:1.4;color:#431407}
.alert {background:#FEE2E2;border:2px solid #F87171;border-left:6px solid #DC2626;border-radius:8px;padding:6px 10px}
.alert p {font-size:9.5pt;line-height:1.45;color:#451A1A}
.alert b {color:#B91C1C}
"""

def footer(lesson):
    return f"""<div class="footer"><div class="brand">Pires Soluções<span>CONSULTORIA EM BANCO DE DADOS</span></div>
<div class="who"><b>Alexandre Pires</b><br>Consultor de Alta Disponibilidade, Performance, Migração e Replicação de Dados (GoldenGate e Data Guard)</div>
<div class="ct">linkedin.com/in/alexandre-luis-pires<br>alexandre.pires.dba@gmail.com<br>Diagnóstico em 1 Minuto — Lição {lesson} de 30</div></div>
<p class="fine">Guia de estudo — presente do episódio. Dados de laboratório / fictícios onde indicado — exemplos didáticos, não são dados de um ambiente real.</p>"""

def page(body, lesson):
    return f'<div class="page"><div class="content">{body}</div>{footer(lesson)}</div>'

def doc(title, pages):
    return f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>{title}</title><style>{CSS}</style></head><body>{''.join(pages)}</body></html>"""

def header(badge, title, sub, disc, cap):
    return f"""<div class="header"><div><span class="badge">{badge}</span><h1>{title}</h1><p class="sub">{sub}</p></div>
<div class="disc"><div class="c">{disc}</div><div class="cap">{cap}</div></div></div>"""

def next_bar(nb, title, sub):
    return f"""<div class="next"><span class="nb">{nb}</span><div><b>{title}</b><span>{sub}</span></div></div>"""

def cta():
    return """<div class="cta"><div class="kw">🎁 Deixei este guia de presente para você estudar o assunto</div>
<p>Se o seu banco está lento e você quiser ajuda para diagnosticar o seu ambiente, me chama no DM com a palavra <b>DIAGNÓSTICO</b>.</p></div>"""

# ================= DIA 1 — AWR (2 páginas) =================
DIA1_P1 = page(f"""
{header("DIAGNÓSTICO EM 1 MINUTO &nbsp;•&nbsp; LIÇÃO 1 DE 30", "Sistema lento?<br>Não comece <span class='amber'>comprando máquina.</span>", "O relatório AWR em 1 minuto — o exame de sangue do banco de dados", "AWR", "Vídeo 75 s<br>+ este guia")}
<div class="diag"><div class="cap">O caminho do diagnóstico — do sintoma ao ajuste</div>
<svg width="100%" height="92" viewBox="0 0 700 92">
  <ellipse cx="55" cy="18" rx="42" ry="10" fill="#0B2A5B"/><rect x="13" y="18" width="84" height="42" fill="#0B2A5B"/><ellipse cx="55" cy="60" rx="42" ry="10" fill="#123E7C"/>
  <text x="55" y="45" font-size="10" fill="#fff" text-anchor="middle">LENTO</text>
  <line x1="105" y1="40" x2="135" y2="40" stroke="#F59E0B" stroke-width="3"/><polygon points="135,32 152,40 135,48" fill="#F59E0B"/>
  <rect x="152" y="12" width="105" height="56" rx="8" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/><text x="204" y="36" font-size="11" font-weight="bold" text-anchor="middle" fill="#0B2A5B">Gerar o AWR</text><text x="204" y="54" font-size="10" text-anchor="middle" fill="#475569">awrrpt.sql</text>
  <line x1="265" y1="40" x2="295" y2="40" stroke="#F59E0B" stroke-width="3"/><polygon points="295,32 312,40 295,48" fill="#F59E0B"/>
  <rect x="312" y="12" width="105" height="56" rx="8" fill="#EFF6FF" stroke="#0B2A5B" stroke-width="2"/><text x="364" y="36" font-size="11" font-weight="bold" text-anchor="middle" fill="#0B2A5B">Ler o Top 5</text><text x="364" y="54" font-size="10" text-anchor="middle" fill="#475569">onde perde tempo</text>
  <line x1="425" y1="40" x2="455" y2="40" stroke="#F59E0B" stroke-width="3"/><polygon points="455,32 472,40 455,48" fill="#F59E0B"/>
  <rect x="472" y="12" width="105" height="56" rx="8" fill="#EFF6FF" stroke="#0B2A5B" stroke-width="2"/><text x="524" y="36" font-size="11" font-weight="bold" text-anchor="middle" fill="#0B2A5B">Achar o culpado</text><text x="524" y="54" font-size="10" text-anchor="middle" fill="#475569">Top SQL + plano</text>
  <line x1="585" y1="40" x2="615" y2="40" stroke="#F59E0B" stroke-width="3"/><polygon points="615,32 632,40 615,48" fill="#F59E0B"/>
  <ellipse cx="666" cy="18" rx="32" ry="8" fill="#16A34A"/><rect x="634" y="18" width="64" height="42" fill="#16A34A"/><ellipse cx="666" cy="60" rx="32" ry="8" fill="#15803D"/>
  <text x="666" y="45" font-size="10" fill="#fff" text-anchor="middle">RÁPIDO</text>
</svg></div>
<div class="sec"><div class="alert"><p><b>⚠ O problema:</b> o sistema fica lento, a primeira ideia é <b>comprar uma máquina nova</b>. Em muitos casos, <b>não é a máquina</b> — e o dinheiro vai embora sem resolver nada.</p>
<p style="margin-top:4px;">Uma empresa de logística comprou uma máquina bem melhor. O sistema continuou lento, os caminhões pararam, foram quase dois fins de semana sem faturar. O problema não estava no hardware.</p></div></div>
<div class="sec"><div class="sec-h"><span class="n">1</span> O que é o AWR? <span class="tag">O EXAME DO BANCO</span></div><div class="sec-b"><div class="cols"><div>
<p>O <b>AWR (Automatic Workload Repository)</b> é o relatório do Oracle Database que mostra <b>onde o banco perde tempo</b>: esperando disco, esperando outra tarefa, reexecutando query, sem índice.</p>
<p style="margin-top:5px;">Ele funciona como um <b>exame de sangue</b>: em poucas horas você tem o diagnóstico — sem adivinhar, sem chutar parâmetro.</p></div>
<div><div style="background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:7px;padding:7px 9px;"><p style="text-align:center;"><b>🩺 Médico:</b> paciente com febre — não opera, pede um exame &nbsp;→&nbsp; <b>DBA:</b> banco lento — não compra máquina, pede o AWR</p></div>
<div class="pills"><span class="pill">⏱ Espera em disco</span><span class="pill">🔁 Query reexecutada</span><span class="pill">💻 CPU</span><span class="pill">🔍 Índice faltando</span></div></div></div></div></div>
<div class="sec"><div class="sec-h"><span class="n">2</span> Como gerar o AWR — em 3 passos</div><div class="sec-b"><ol class="num">
<li><span><b>Conecte no banco</b> como usuário com acesso ao relatório (SYSDBA ou usuário DBA).</span></li>
<li><span><b>Rode o script:</b> <code>SQL&gt; @?/rdbms/admin/awrrpt.sql</code> — ele pede o formato (HTML ou texto) e o intervalo.</span></li>
<li><span><b>Escolha os snapshots:</b> o inicial (antes da lentidão) e o final (durante/depois). O relatório compara os dois e mostra onde o tempo foi gasto.</span></li>
</ol></div></div>
<div class="sec"><div class="sec-h"><span class="n">3</span> Como ler em 1 minuto <span class="tag">COMECE POR AQUI</span></div><div class="sec-b" style="padding:0;border:none;"><table>
<tr><th style="width:26%;">Seção do AWR</th><th style="width:38%;">O que ela responde</th><th>Se estiver no topo, olhe para…</th></tr>
<tr><td><code>Top 5 Timed Foreground Events</code></td><td>Onde o banco mais esperou</td><td><b>O evento dominante — é ele que manda no tempo</b></td></tr>
<tr><td><code>Top SQL por tempo decorrido</code></td><td>Quais queries mais consumiram</td><td><b>As 3 primeiras — respondem por mais da metade da carga</b></td></tr>
<tr><td><code>Wait Events</code></td><td>O que cada espera significa</td><td><b>Leitura de disco, redo, lock ou CPU</b></td></tr>
<tr><td><code>Estatísticas da instância</code></td><td>Memória, I/O e carga geral</td><td><b>SGA / PGA e o volume de I/O físico</b></td></tr>
</table></div></div>
<div class="sec"><div class="sec-h"><span class="n">4</span> O que o Top 5 revela — leia o evento</div><div class="sec-b" style="padding:0;border:none;"><table>
<tr><th style="width:30%;">Evento</th><th style="width:34%;">O que significa</th><th>Causa mais comum</th></tr>
<tr><td><code>db file sequential read</code></td><td>Leitura de disco, um bloco por vez</td><td>Query sem índice, ou índice sem manutenção</td></tr>
<tr><td><code>log file sync</code></td><td>Commit esperando o redo ser escrito</td><td>Redo no disco lento — ver Dia 2</td></tr>
<tr><td><code>enq: TX – row lock contention</code></td><td>Sessão esperando outra liberar a linha</td><td>Transação longa segurando lock</td></tr>
<tr><td><code>direct path read</code></td><td>Leitura direta do disco, sem buffer</td><td>Full scan em tabela grande / falta de memória</td></tr>
</table></div></div>
""", 1)

DIA1_P2 = page(f"""
<div class="sec"><div class="sec-h"><span class="n">5</span> Diagnóstico em 5 passos — checklist para usar hoje</div><div class="sec-b"><div class="cols"><ul class="ck">
<li><b>1. Gere o AWR</b> no período da lentidão — <code>awrrpt.sql</code>, snapshots inicial e final.</li>
<li><b>2. Leia o Top 5 Timed Foreground Events</b> — anote o evento dominante e o % do tempo.</li>
<li><b>3. Pegue as 3 primeiras do Top SQL</b> por tempo decorrido — são elas que mais pesam.</li></ul>
<ul class="ck">
<li><b>4. Olhe o plano de execução da primeira</b> — full scan onde devia ter índice? Join sem filtro?</li>
<li><b>5. Ajuste o que o relatório apontou</b> — índice, SGA, PGA, CPU ou disco. Só depois, se ainda precisar, pense em hardware.</li></ul></div></div></div>
<div class="sec"><div class="sec-h"><span class="n">6</span> Comandos para copiar <span class="tag">COPIE E COLE</span></div><div class="sec-b"><div class="cols"><div>
<p class="cap2">Gerar o relatório AWR</p>
<pre><span class="cm">-- No SQL*Plus, conectado como DBA</span>
SQL&gt; <span class="kw">@?/rdbms/admin/awrrpt.sql</span></pre>
<p class="cap2">Top 5 eventos de espera</p>
<pre><span class="kw">SELECT</span> event, total_waits,
  time_waited_micro / 1000000 <span class="kw">AS</span> segundos
<span class="kw">FROM</span> v$system_event
<span class="kw">WHERE</span> wait_class &lt;&gt; <span class="kw">'Idle'</span>
<span class="kw">ORDER BY</span> time_waited <span class="kw">DESC</span>
<span class="kw">FETCH FIRST</span> 5 <span class="kw">ROWS ONLY</span>;</pre></div>
<div>
<p class="cap2">Top 3 SQL por tempo decorrido</p>
<pre><span class="kw">SELECT</span> sql_id,
  elapsed_time / 1000000 <span class="kw">AS</span> segundos,
  executions
<span class="kw">FROM</span> v$sql
<span class="kw">ORDER BY</span> elapsed_time <span class="kw">DESC</span>
<span class="kw">FETCH FIRST</span> 3 <span class="kw">ROWS ONLY</span>;</pre>
<p class="cap2">Parâmetros de memória atuais</p>
<pre><span class="kw">SELECT</span> name, value <span class="kw">FROM</span> v$parameter
<span class="kw">WHERE</span> name <span class="kw">IN</span> (<span class="kw">'sga_target'</span>,
  <span class="kw">'pga_aggregate_target'</span>, <span class="kw">'processes'</span>);</pre></div></div></div></div>
<div class="sec"><div class="sec-h"><span class="n">7</span> Exemplo real — o que o AWR achou</div><div class="sec-b">
<div class="scen"><svg width="64" height="64" viewBox="0 0 64 64"><rect x="4" y="26" width="34" height="22" rx="3" fill="#0B2A5B"/><rect x="38" y="32" width="14" height="16" rx="3" fill="#123E7C"/><circle cx="14" cy="50" r="6" fill="#1E293B"/><circle cx="44" cy="50" r="6" fill="#1E293B"/><rect x="8" y="14" width="20" height="8" rx="2" fill="#F59E0B"/><text x="18" y="21" font-size="7" text-anchor="middle" fill="#0B2A5B">PARADO</text></svg>
<div><b>Cenário: empresa de logística, caminhões parados</b><p>Máquina nova, sistema lento, quase dois fins de semana sem faturar. O AWR mostrou <b>redo no disco mais lento</b>, datafiles e logs espalhados e <b>SGA com parâmetro errado</b>. Ajustes em 2–3 dias e o sistema voou.</p></div></div>
<div class="bars" style="margin-top:8px;">
<div class="br"><div class="bl">Query antes</div><div class="bt"><div class="bf" style="width:100%;background:linear-gradient(90deg,#DC2626,#EF4444);">FULL SCAN</div></div><div class="bv">4,2 s</div></div>
<div class="br"><div class="bl">Query depois</div><div class="bt"><div class="bf" style="width:12%;background:linear-gradient(90deg,#16A34A,#22C55E);min-width:64px;">ÍNDICE</div></div><div class="bv">0,3 s</div></div></div>
<p style="text-align:center;font-size:9pt;"><b>−93% no tempo da query</b> — exemplo de laboratório, com índice criado</p></div></div>
<div class="sec"><div class="err"><div class="bad"><h4>✕ Erros comuns</h4><ul>
<li>Comprar hardware sem diagnosticar</li><li>Tunar parâmetro sem olhar o relatório</li><li>Olhar só CPU e ignorar a espera</li><li>Ignorar o Top SQL e atacar o banco inteiro</li></ul></div>
<div class="good"><h4>✓ O que fazer</h4><ul>
<li>Gerar o AWR no horário da lentidão</li><li>Ler o Top 5 e depois o Top SQL</li><li>Olhar o plano das 3 primeiras queries</li><li>Ajustar índice, memória ou disco — com prova</li></ul></div></div></div>
<div class="tip"><div style="font-size:18pt;line-height:1;">💡</div><div><b>DICA DO DBA</b><p>Em 90% dos casos, o problema <b>nunca é hardware</b>. Geralmente é aplicação, falta de índice ou configuração de CPU, memória ou sistema operacional. Performance não se adivinha — <b>se diagnostica</b>.</p></div></div>
<ul class="take">
<li><b>Sistema lento ≠ máquina fraca.</b> O AWR mostra onde o tempo vai.</li>
<li><b>Top 5 + Top SQL</b> resolvem a maioria dos diagnósticos em minutos.</li>
<li><b>Você não tunna o banco. Você tunna as 3 queries certas.</b></li>
<li><b>Hardware só depois do diagnóstico</b> — e com o relatório na mão.</li></ul>
{next_bar("PRÓXIMA LIÇÃO • DIA 2", "Redo no disco errado: o erro mais comum que eu vejo", "Se o seu wait event é log file sync, olhe onde está o redo antes de comprar hardware.")}
{cta()}
""", 1)

DIA1_HTML = doc("Dia 1 — Sistema lento? Não comece comprando máquina | Guia Visual AWR", [DIA1_P1, DIA1_P2])

# ================= DIA 2 — REDO (1 página densa) =================
DIA2 = page(f"""
{header("GUIA VISUAL &nbsp;•&nbsp; DIA 02 &nbsp;•&nbsp; DIAGNÓSTICO EM 1 MINUTO", "Redo no disco <span class='amber'>errado</span>", "O erro mais comum que eu vejo — tudo que o banco faz passa pelo redo", "2", "Episódio<br>Dia 02")}
<div class="hook"><b>Tudo que o banco faz passa pelo redo.</b> Cada commit espera o redo ser escrito.</div>
<div class="diag"><div class="cap">Como o commit funciona — e onde ele trava</div>
<svg width="100%" height="64" viewBox="0 0 700 64">
  <rect x="8" y="9" width="110" height="46" rx="8" fill="#0B2A5B"/><text x="63" y="28" font-size="12" font-weight="bold" fill="#fff" text-anchor="middle">APLICAÇÃO</text><text x="63" y="45" font-size="10" fill="#DBEAFE" text-anchor="middle">faz o COMMIT</text>
  <line x1="122" y1="32" x2="148" y2="32" stroke="#F59E0B" stroke-width="3"/><polygon points="148,24 164,32 148,40" fill="#F59E0B"/>
  <rect x="164" y="9" width="100" height="46" rx="8" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/><text x="214" y="28" font-size="12" font-weight="bold" fill="#0B2A5B" text-anchor="middle">LGWR</text><text x="214" y="45" font-size="10" fill="#475569" text-anchor="middle">escreve o redo</text>
  <line x1="268" y1="32" x2="294" y2="32" stroke="#F59E0B" stroke-width="3"/><polygon points="294,24 310,32 294,40" fill="#F59E0B"/>
  <ellipse cx="360" cy="17" rx="48" ry="8" fill="#0B2A5B"/><rect x="312" y="17" width="96" height="30" fill="#0B2A5B"/><ellipse cx="360" cy="47" rx="48" ry="8" fill="#123E7C"/>
  <text x="360" y="38" font-size="11" fill="#fff" text-anchor="middle">REDO LOG</text>
  <line x1="412" y1="32" x2="438" y2="32" stroke="#F59E0B" stroke-width="3"/><polygon points="438,24 454,32 438,40" fill="#F59E0B"/>
  <rect x="454" y="9" width="110" height="46" rx="8" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/><text x="509" y="28" font-size="12" font-weight="bold" fill="#166534" text-anchor="middle">COMMIT OK ✓</text><text x="509" y="45" font-size="10" fill="#475569" text-anchor="middle">resposta na hora</text>
</svg></div>
<div class="cols"><div>
<div class="sec"><div class="sec-h"><span class="n">1</span> O que é o redo?</div><div class="sec-b"><p>O <b>redo log</b> é o registro de <b>tudo que muda no banco</b>. Antes de um commit confirmar, o banco precisa escrever no redo. Se o disco do redo é lento, <b>todo commit espera</b> — e a aplicação trava com CPU sobrando.</p></div></div>
<div class="sec"><div class="sec-h"><span class="n">2</span> O sintoma — como reconhecer</div><div class="sec-b"><ol class="num">
<li><span>Wait event <b>log file sync</b> no topo do AWR.</span></li>
<li><span>Aplicação travando em commit, com CPU sobrando.</span></li>
<li><span>Redo no mesmo disco dos datafiles.</span></li></ol></div></div></div>
<div>
<div class="sec"><div class="sec-h"><span class="n">3</span> Como diagnosticar — em 3 passos</div><div class="sec-b"><ol class="num">
<li><span>Abra o AWR e olhe o <b>Top 5 Timed Foreground Events</b>: log file sync no topo é o sinal.</span></li>
<li><span>Veja onde estão os redo logs:</span></li></ol>
<pre><span class="kw">SELECT</span> group#, thread#, bytes, members, status
<span class="kw">FROM</span> v$log;
<span class="kw">SELECT</span> group#, member, type <span class="kw">FROM</span> v$logfile;</pre>
<div style="display:flex;gap:7px;margin-top:4px;font-size:9pt;line-height:1.4;color:#334155;"><span style="flex:0 0 20px;width:20px;height:20px;border-radius:50%;background:#F59E0B;color:#0B2A5B;font-weight:900;font-size:10.5pt;text-align:center;line-height:20px;border:1.5px solid #fff;">3</span><span><b>Confira se o disco é o mais rápido e separado.</b></span></div></div></div></div></div>
<div class="sec"><div class="sec-h"><span class="n">4</span> O que fazer</div><div class="sec-b"><div class="cols">
<div><p>✓ <b>Redo no disco mais rápido do ambiente</b>, separado dos datafiles.</p></div>
<div><p>✓ <b>Tamanho adequado:</b> sem trocar de log a cada minuto.</p></div>
<div><p>✓ <b>Depois, meça de novo:</b> log file sync sai do topo.</p></div></div></div></div>
<div class="sec"><div class="sec-h"><span class="n">5</span> Mover o redo — o comando <span class="tag">EXEMPLO — ADAPTE OS CAMINHOS</span></div><div class="sec-b"><pre><span class="kw">ALTER DATABASE ADD LOGFILE GROUP</span> 4
  (<span class="st">'/disco-rapido/redo04a.log'</span>, <span class="st">'/disco-rapido/redo04b.log'</span>) <span class="kw">SIZE</span> 512M;
<span class="kw">ALTER DATABASE DROP LOGFILE GROUP</span> 1; <span class="cm">-- só o grupo INACTIVE, nunca o CURRENT.</span></pre></div></div>
<div class="cols"><div>
<div class="scen"><svg width="52" height="52" viewBox="0 0 64 64"><circle cx="32" cy="30" r="24" fill="#fff" stroke="#0B2A5B" stroke-width="3"/><line x1="32" y1="30" x2="32" y2="12" stroke="#DC2626" stroke-width="4"/><line x1="32" y1="30" x2="45" y2="38" stroke="#0B2A5B" stroke-width="4"/></svg>
<div><b>Cenário: todo commit esperando</b><p>Muitos commits por segundo, redo no disco mais barato. AWR mostra <b>log file sync em 2º lugar, com 18% do DB Time</b> (lab).</p></div></div></div>
<div>
<div class="sec"><div class="err"><div class="bad"><h4>✕ Erros comuns</h4><ul>
<li>Redo no mesmo disco dos datafiles</li><li>Redo no disco mais barato</li><li>Ignorar o log file sync</li></ul></div>
<div class="good"><h4>✓ O que fazer</h4><ul>
<li>Redo no disco mais rápido, separado</li><li>Grupo com tamanho adequado</li><li>Conferir o Top 5 depois da mudança</li></ul></div></div></div></div></div>
<div class="tip"><div style="font-size:18pt;line-height:1;">💡</div><div><b>DICA DO DBA</b><p>Se o wait event é <b>log file sync</b>, não comece pela CPU — <b>olhe onde está o redo primeiro</b>.</p></div></div>
<ul class="take">
<li><b>Todo commit espera o redo.</b> Disco lento no redo = aplicação lenta.</li>
<li><b>log file sync no topo = olhe o disco do redo</b>, não a CPU.</li>
<li><b>Redo separado, no disco mais rápido</b> — e meça o AWR depois.</li></ul>
{next_bar("PRÓXIMA LIÇÃO • DIA 3", "Top SQL: achando os maiores consumidores", "As 3 primeiras queries respondem por mais da metade da carga — é por elas que se começa.")}
{cta()}
""", 2)

# ================= DIA 3 — TOP SQL (1 página densa) =================
DIA3 = page(f"""
{header("GUIA VISUAL &nbsp;•&nbsp; DIA 03 &nbsp;•&nbsp; DIAGNÓSTICO EM 1 MINUTO", "Top SQL: achando os<br><span class='amber'>maiores consumidores</span>", "Os três primeiros respondem por mais da metade da carga", "3", "Episódio<br>Dia 03")}
<div class="hook"><b>Banco lento? Antes de mexer em parâmetro, ache quem está consumindo.</b> Você não tunna o banco. Você tunna as três queries certas.</div>
<div class="diag"><div class="cap">O método — do relatório ao índice</div>
<svg width="100%" height="92" viewBox="0 0 700 104">
  <rect x="8" y="16" width="105" height="52" rx="8" fill="#0B2A5B"/><text x="60" y="38" font-size="12" font-weight="bold" fill="#fff" text-anchor="middle">AWR</text><text x="60" y="55" font-size="10" fill="#DBEAFE" text-anchor="middle">Top SQL</text>
  <line x1="117" y1="42" x2="143" y2="42" stroke="#F59E0B" stroke-width="3"/><polygon points="143,34 159,42 143,50" fill="#F59E0B"/>
  <rect x="159" y="16" width="125" height="52" rx="8" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/><text x="221" y="38" font-size="11" font-weight="bold" fill="#0B2A5B" text-anchor="middle">Ordenar por tempo</text><text x="221" y="55" font-size="10" fill="#475569" text-anchor="middle">elapsed time</text>
  <line x1="288" y1="42" x2="314" y2="42" stroke="#F59E0B" stroke-width="3"/><polygon points="314,34 330,42 314,50" fill="#F59E0B"/>
  <rect x="330" y="8" width="110" height="68" rx="8" fill="#EFF6FF" stroke="#0B2A5B" stroke-width="2"/><text x="385" y="30" font-size="11" font-weight="bold" fill="#0B2A5B" text-anchor="middle">Top 3</text><rect x="342" y="38" width="86" height="8" rx="4" fill="#DC2626"/><rect x="342" y="50" width="48" height="8" rx="4" fill="#F59E0B"/><rect x="342" y="62" width="30" height="8" rx="4" fill="#16A34A"/><text x="385" y="34" font-size="0" fill="#fff">x</text>
  <line x1="444" y1="42" x2="470" y2="42" stroke="#F59E0B" stroke-width="3"/><polygon points="470,34 486,42 470,50" fill="#F59E0B"/>
  <rect x="486" y="16" width="100" height="52" rx="8" fill="#EFF6FF" stroke="#0B2A5B" stroke-width="2"/><text x="536" y="38" font-size="11" font-weight="bold" fill="#0B2A5B" text-anchor="middle">Plano de</text><text x="536" y="55" font-size="11" font-weight="bold" fill="#0B2A5B" text-anchor="middle">execução</text>
  <line x1="590" y1="42" x2="616" y2="42" stroke="#F59E0B" stroke-width="3"/><polygon points="616,34 632,42 616,50" fill="#F59E0B"/>
  <rect x="632" y="16" width="60" height="52" rx="8" fill="#16A34A"/><text x="662" y="38" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">ÍNDICE</text><text x="662" y="55" font-size="10" fill="#DCFCE7" text-anchor="middle">✓ resolve</text>
</svg></div>
<div class="sec"><div class="sec-h"><span class="n">1</span> Top SQL — exemplo de laboratório <span class="tag">DADOS FICTÍCIOS</span></div><div class="sec-b" style="padding:0;border:none;"><table>
<tr><th style="width:6%;">#</th><th style="width:46%;">SQL</th><th style="width:16%;">Tempo</th><th style="width:14%;">% da carga</th><th>Plano</th></tr>
<tr><td><b>1</b></td><td><code>SELECT ... FROM pedidos</code></td><td><b>42 min</b></td><td><b>52%</b></td><td><span style="color:#B91C1C;font-weight:700;">TABLE ACCESS FULL ✕</span></td></tr>
<tr><td><b>2</b></td><td><code>UPDATE estoque SET qtd = ...</code></td><td><b>11 min</b></td><td><b>14%</b></td><td>INDEX RANGE SCAN</td></tr>
<tr><td><b>3</b></td><td><code>INSERT INTO log_acesso ...</code></td><td><b>6 min</b></td><td><b>8%</b></td><td>INDEX RANGE SCAN</td></tr>
</table><p style="padding:6px 9px 0;">A query nº 1 sozinha responde por <b>mais da metade da carga</b> — e o plano dela entrega o culpado: full scan onde devia ter índice.</p></div></div>
<div class="cols"><div>
<div class="sec"><div class="sec-h"><span class="n">2</span> O que eu encontro quase sempre</div><div class="sec-b"><ol class="num">
<li><span><b>Full scan onde devia ter índice</b> — <code>TABLE ACCESS FULL</code> em vez de <code>INDEX RANGE SCAN</code>.</span></li>
<li><span><b>Join sem filtro</b> — o banco lê tudo para devolver quase nada.</span></li>
<li><span><b>Função em cima da coluna indexada</b>, matando o índice.</span></li></ol></div></div>
<div class="sec"><div class="sec-h"><span class="n">3</span> Comandos para copiar <span class="tag">COPIE E COLE</span></div><div class="sec-b">
<p class="cap2">Top 3 SQL por tempo decorrido</p>
<pre><span class="kw">SELECT</span> sql_id, elapsed_time / 1000000 <span class="kw">AS</span> segundos,
  executions, sql_text
<span class="kw">FROM</span> v$sql
<span class="kw">ORDER BY</span> elapsed_time <span class="kw">DESC</span>
<span class="kw">FETCH FIRST</span> 3 <span class="kw">ROWS ONLY</span>;</pre>
<p class="cap2">Plano de execução da query nº 1</p>
<pre><span class="kw">SELECT</span> * <span class="kw">FROM TABLE</span>(
  DBMS_XPLAN.DISPLAY_CURSOR(<span class="st">'sql_id_da_query'</span>, 0));</pre></div></div></div>
<div>
<div class="sec"><div class="sec-h"><span class="n">4</span> Antes / depois — o que o índice faz</div><div class="sec-b"><div class="bars">
<div class="br"><div class="bl">Full scan, sem índice</div><div class="bt"><div class="bf" style="width:100%;background:linear-gradient(90deg,#DC2626,#EF4444);">SEM ÍNDICE</div></div><div class="bv">4,2 s</div></div>
<div class="br"><div class="bl">Index range scan</div><div class="bt"><div class="bf" style="width:8%;background:linear-gradient(90deg,#16A34A,#22C55E);min-width:96px;">COM ÍNDICE</div></div><div class="bv">0,03 s</div></div></div>
<p style="text-align:center;"><b>De 4,2 s para 0,03 s</b> — exemplo de laboratório, com índice criado na coluna do filtro.</p>
<div class="pills"><span class="pill">TABLE ACCESS FULL</span><span class="pill">INDEX RANGE SCAN</span><span class="pill">elapsed_time</span><span class="pill">DBMS_XPLAN</span></div></div></div>
<div class="sec"><div class="err"><div class="bad"><h4>✕ Erros comuns</h4><ul>
<li>Começar pelo parâmetro, sem olhar o Top SQL</li><li>Tunar o banco inteiro em vez das 3 queries</li><li>Criar índice sem olhar o plano</li></ul></div>
<div class="good"><h4>✓ O que fazer</h4><ul>
<li>Top SQL por elapsed time, sempre</li><li>Plano das 3 primeiras, uma por uma</li><li>Índice na coluna do filtro / join</li></ul></div></div></div>
<div class="tip"><div style="font-size:18pt;line-height:1;">💡</div><div><b>DICA DO DBA</b><p>Nove vezes em dez, o problema está no plano de uma das 3 primeiras queries. <b>Não comece pelo parâmetro. Comece pelo Top SQL.</b></p></div></div></div></div>
<ul class="take">
<li><b>As 3 primeiras do Top SQL</b> respondem por mais da metade da carga.</li>
<li><b>O plano entrega o culpado:</b> full scan, join sem filtro ou função na coluna.</li>
<li><b>90% do problema se resolve tunando 3 queries</b> — não o banco inteiro.</li></ul>
{next_bar("PRÓXIMA LIÇÃO • DIA 4", "O wait event que mais encontro em clientes", "db file sequential read — o banco te diz o que está esperando. É só saber ler.")}
{cta()}
""", 3)

DIA2_HTML = doc("Dia 2 — Redo no disco errado | Guia Visual", [DIA2])
DIA3_HTML = doc("Dia 3 — Top SQL: achando os maiores consumidores | Guia Visual", [DIA3])

# ================= DIA 4 — WAIT EVENT (1 página densa) =================
DIA4 = page(f"""
{header("GUIA VISUAL &nbsp;•&nbsp; DIA 04 &nbsp;•&nbsp; DIAGNÓSTICO EM 1 MINUTO", "O wait event que mais<br>encontro em <span class='amber'>clientes</span>", "db file sequential read — o banco te diz o que está esperando", "4", "Episódio<br>Dia 04")}
<div class="hook"><b>O banco te diz o que está esperando. É só saber ler:</b> o problema quase nunca é hardware. É acesso a dado.</div>
<div class="diag"><div class="cap">Uma leitura de cada vez — ou três leituras com índice</div>
<svg width="100%" height="96" viewBox="0 0 700 96">
  <rect x="8" y="8" width="120" height="40" rx="8" fill="#0B2A5B"/><text x="68" y="25" font-size="12" font-weight="bold" fill="#fff" text-anchor="middle">SESSÃO</text><text x="68" y="40" font-size="10" fill="#DBEAFE" text-anchor="middle">esperando o dado</text>
  <line x1="132" y1="28" x2="158" y2="28" stroke="#F59E0B" stroke-width="3"/><polygon points="158,20 174,28 158,36" fill="#F59E0B"/>
  <ellipse cx="222" cy="15" rx="46" ry="9" fill="#0B2A5B"/><rect x="176" y="15" width="92" height="30" fill="#0B2A5B"/><ellipse cx="222" cy="45" rx="46" ry="9" fill="#123E7C"/>
  <text x="222" y="36" font-size="11" fill="#fff" text-anchor="middle">DISCO</text>
  <line x1="272" y1="28" x2="298" y2="28" stroke="#F59E0B" stroke-width="3"/><polygon points="298,20 314,28 298,36" fill="#F59E0B"/>
  <rect x="314" y="8" width="150" height="40" rx="8" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/><text x="389" y="25" font-size="11" font-weight="bold" fill="#B91C1C" text-anchor="middle">db file sequential read</text><text x="389" y="40" font-size="10" fill="#451A1A" text-anchor="middle">1 bloco por vez, milhares de vezes</text>
  <line x1="468" y1="28" x2="494" y2="28" stroke="#F59E0B" stroke-width="3"/><polygon points="494,20 510,28 494,36" fill="#F59E0B"/>
  <rect x="510" y="8" width="182" height="40" rx="8" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/><text x="601" y="25" font-size="11" font-weight="bold" fill="#166534" text-anchor="middle">COM ÍNDICE: 3 leituras ✓</text><text x="601" y="40" font-size="10" fill="#14532D" text-anchor="middle">o índice aponta o bloco certo</text>
  <text x="8" y="66" font-size="11" font-weight="bold" fill="#B91C1C">SEM ÍNDICE — milhares de leituras:</text>
  <g fill="#FCA5A5" stroke="#DC2626" stroke-width="1.5">
    <rect x="8" y="74" width="13" height="13" rx="2"/><rect x="28" y="74" width="13" height="13" rx="2"/><rect x="48" y="74" width="13" height="13" rx="2"/><rect x="68" y="74" width="13" height="13" rx="2"/><rect x="88" y="74" width="13" height="13" rx="2"/><rect x="108" y="74" width="13" height="13" rx="2"/><rect x="128" y="74" width="13" height="13" rx="2"/><rect x="148" y="74" width="13" height="13" rx="2"/><rect x="168" y="74" width="13" height="13" rx="2"/><rect x="188" y="74" width="13" height="13" rx="2"/><rect x="208" y="74" width="13" height="13" rx="2"/><rect x="228" y="74" width="13" height="13" rx="2"/>
  </g>
  <text x="252" y="86" font-size="11" fill="#B91C1C">… e continua</text>
  <text x="360" y="66" font-size="11" font-weight="bold" fill="#166534">COM ÍNDICE — 3 leituras:</text>
  <g fill="#86EFAC" stroke="#16A34A" stroke-width="1.5">
    <rect x="360" y="74" width="13" height="13" rx="2"/><rect x="380" y="74" width="13" height="13" rx="2"/><rect x="400" y="74" width="13" height="13" rx="2"/>
  </g>
  <text x="424" y="86" font-size="11" fill="#166534">pronto ✓</text>
</svg></div>
<div class="cols"><div>
<div class="sec"><div class="sec-h"><span class="n">1</span> O que é db file sequential read?</div><div class="sec-b"><p>Leitura de disco, <b>um bloco por vez</b>. É o wait event que eu mais encontro em cliente — e quase sempre é a mesma história: <b>query sem índice, ou índice que ninguém mantém</b>.</p>
<p style="margin-top:4px;">O banco lê o disco <b>milhares de vezes</b> para devolver o que um índice devolveria em <b>três leituras</b>.</p></div></div>
<div class="sec"><div class="sec-h"><span class="n">2</span> Como diagnosticar — em 3 passos</div><div class="sec-b"><ol class="num">
<li><span>Abra o AWR e olhe o <b>Top 5 Timed Foreground Events</b>: se db file sequential read está no topo, o problema é leitura de disco.</span></li>
<li><span>Cruze com o <b>Top SQL</b>: o evento aponta o sintoma, o SQL aponta o culpado.</span></li>
<li><span>Olhe o plano: é full scan? Falta índice? O índice existe mas não é mantido?</span></li></ol></div></div>
<div class="sec"><div class="sec-h"><span class="n">3</span> Comandos para copiar <span class="tag">COPIE E COLE</span></div><div class="sec-b">
<p class="cap2">Top 5 eventos de espera</p>
<pre><span class="kw">SELECT</span> event, time_waited_micro / 1000000 <span class="kw">AS</span> segundos
<span class="kw">FROM</span> v$system_event
<span class="kw">WHERE</span> wait_class &lt;&gt; <span class="kw">'Idle'</span>
<span class="kw">ORDER BY</span> time_waited <span class="kw">DESC</span>
<span class="kw">FETCH FIRST</span> 5 <span class="kw">ROWS ONLY</span>;</pre>
<p class="cap2">O índice existe? Está válido?</p>
<pre><span class="kw">SELECT</span> index_name, status <span class="kw">FROM</span> dba_indexes
<span class="kw">WHERE</span> table_name = <span class="st">'PEDIDOS'</span>;</pre></div></div></div>
<div>
<div class="sec"><div class="sec-h"><span class="n">4</span> Os números — por que dói tanto</div><div class="sec-b"><div class="bars">
<div class="br"><div class="bl">Leituras sem índice</div><div class="bt"><div class="bf" style="width:100%;background:linear-gradient(90deg,#DC2626,#EF4444);">MILHARES</div></div><div class="bv">1.000</div></div>
<div class="br"><div class="bl">Leituras com índice</div><div class="bt"><div class="bf" style="width:8%;background:linear-gradient(90deg,#16A34A,#22C55E);min-width:64px;">3</div></div><div class="bv">3</div></div>
<div class="br"><div class="bl">Do DB Time no Top 5</div><div class="bt"><div class="bf" style="width:41%;background:linear-gradient(90deg,#F59E0B,#FBBF24);">41%</div></div><div class="bv">41%</div></div></div>
<p style="text-align:center;"><b>Exemplo de laboratório:</b> o evento sozinho responde por 41% do DB Time.</p>
<p class="cap2">Criar o índice certo — exemplo</p>
<pre><span class="kw">CREATE INDEX</span> idx_pedidos_cliente
  <span class="kw">ON</span> pedidos (cliente_id);
<span class="cm">-- Índice na coluna do filtro / join da query que mais pesa.</span></pre></div></div>
<div class="sec"><div class="err"><div class="bad"><h4>✕ Erros comuns</h4><ul>
<li>Comprar disco mais rápido sem olhar o plano</li><li>Criar índice e não manter as estatísticas</li><li>Ignorar o Top SQL e atacar o evento</li></ul></div>
<div class="good"><h4>✓ O que fazer</h4><ul>
<li>Criar o índice certo para a query que mais pesa</li><li>Manter os índices: estatísticas atualizadas</li><li>Revisar o Top 5 depois — o evento tem que sair do topo</li></ul></div></div></div>
<div class="tip"><div style="font-size:18pt;line-height:1;">💡</div><div><b>DICA DO DBA</b><p>Espera não é mistério. <b>É o banco falando.</b> O evento diz onde ele espera, o Top SQL diz quem faz ele esperar — e o plano diz por quê.</p></div></div></div></div>
<ul class="take">
<li><b>db file sequential read no topo = leitura de disco, um bloco por vez.</b></li>
<li><b>O evento aponta o sintoma, o Top SQL aponta o culpado.</b></li>
<li><b>Índice certo + estatísticas em dia</b> — e o evento sai do topo.</li></ul>
{next_bar("PRÓXIMA LIÇÃO • DIA 5", "Full Table Scan nem sempre é ruim", "Tem hora que ler a tabela inteira é o certo — e o plano sabe dizer quando.")}
{cta()}
""", 4)

DIA4_HTML = doc("Dia 4 — O wait event que mais encontro em clientes | Guia Visual", [DIA4])

# ================= BUILD + VERIFY =================
GUIDES = [
    ("dia-01", DIA1_HTML, GOAL / "dia-01-awr-guia-visual.html", GOAL / "dia-01-awr-guia-visual.pdf", 2),
    ("dia-02", DIA2_HTML, SAIDA / "dia-02.html", SAIDA / "dia-02-redo-disco-errado-guia-visual.pdf", 1),
    ("dia-03", DIA3_HTML, SAIDA / "dia-03.html", SAIDA / "dia-03-redo-disco-errado-guia-visual.pdf".replace("redo-disco-errado", "top-sql"), 1),
    ("dia-04", DIA4_HTML, SAIDA / "dia-04.html", SAIDA / "dia-04-wait-event-guia-visual.pdf", 1),
]
# corrige o caminho do dia 3 (o replace acima é frágil; define explícito)
GUIDES[2] = ("dia-03", DIA3_HTML, SAIDA / "dia-03.html", SAIDA / "dia-03-top-sql-guia-visual.pdf", 1)

FORBIDDEN = ["Elkhatat", "Divya", "Satyanarayan", "aiman", "padaria", "K. Divya", "Elkhatat "]

def main():
    for name, html, html_path, pdf_path, expect_pages in GUIDES:
        # backup do PDF original com sufixo -v1
        if pdf_path.exists():
            bak = pdf_path.with_name(pdf_path.stem + "-v2.pdf")
            if not bak.exists():
                shutil.copy2(pdf_path, bak)
                print(f"[{name}] backup original -> {bak.name}")
        html_path.write_text(html, encoding="utf-8")
        r = subprocess.run([WEASY, str(html_path), str(pdf_path)], capture_output=True, text=True)
        if r.returncode != 0:
            print(f"[{name}] WEASYPRINT FALHOU:\n{r.stderr[:2000]}")
            sys.exit(1)
        info = subprocess.run(["pdfinfo", str(pdf_path)], capture_output=True, text=True).stdout
        pages = int([l for l in info.splitlines() if l.startswith("Pages:")][0].split(":")[1])
        size = pdf_path.stat().st_size
        txt = subprocess.run(["pdftotext", str(pdf_path), "-"], capture_output=True, text=True).stdout
        problems = []
        if pages != expect_pages:
            problems.append(f"páginas={pages} (esperado {expect_pages})")
        if "Replicação" not in txt:
            problems.append("rodapé sem Replicação")
        if "Pires Soluções" not in txt:
            problems.append("rodapé 'Pires Soluções' ausente no texto")
        if "DIAGNÓSTICO" not in txt:
            problems.append("CTA DIAGNÓSTICO ausente")
        for bad in FORBIDDEN:
            if bad.lower() in txt.lower():
                problems.append(f"texto proibido presente: {bad}")
        # rodapé deve aparecer em cada página: conta ocorrências de "Pires Soluções"
        n_footer = txt.count("Pires Soluções")
        if n_footer < expect_pages:
            problems.append(f"rodapé aparece {n_footer}x, esperado {expect_pages}x (1 por página)")
        status = "OK" if not problems else "PROBLEMA: " + "; ".join(problems)
        print(f"[{name}] {pdf_path.name} — {pages} pág, {size} bytes — {status}")
        if problems:
            sys.exit(1)
    print("TODOS OS GUIAS GERADOS E VERIFICADOS")

if __name__ == "__main__":
    main()
