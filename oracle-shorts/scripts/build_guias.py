#!/usr/bin/env python3
"""Gera os 3 PDFs-guia visuais (HTML -> PDF via chrome-headless-shell)."""
import os

BASE = "/home/hatch/workspace/oracle-shorts-dba/saida/guias"
os.makedirs(BASE, exist_ok=True)

CSS = """
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Inter, Arial, Helvetica, sans-serif; background: #0B1220; color: #F8FAFC; width: 210mm; min-height: 297mm; padding: 18mm 16mm 12mm; }
.tag { display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: 2px; color: #F59E0B; border: 1.5px solid #F59E0B; border-radius: 8px; padding: 5px 10px; }
h1 { font-size: 34px; font-weight: 900; line-height: 1.1; margin: 14px 0 6px; }
.sub { font-size: 14px; color: #94A3B8; font-weight: 600; margin-bottom: 16px; }
.hook { background: #1E2A4A; border-left: 6px solid #F59E0B; border-radius: 10px; padding: 14px 16px; font-size: 17px; font-weight: 800; line-height: 1.35; margin-bottom: 16px; }
h2 { font-size: 13px; letter-spacing: 2px; color: #F59E0B; font-weight: 900; margin: 18px 0 8px; }
p, li { font-size: 14.5px; line-height: 1.5; color: #E2E8F0; }
ul, ol { margin-left: 20px; }
li { margin-bottom: 6px; }
li b, p b { color: #fff; }
code, .mono { font-family: Consolas, 'Courier New', monospace; }
pre { background: #05090F; border: 1.5px solid #475569; border-radius: 10px; padding: 12px 14px; font-size: 13px; line-height: 1.5; color: #86EFAC; margin: 8px 0 4px; white-space: pre-wrap; }
table { width: 100%; border-collapse: collapse; margin: 8px 0 4px; font-size: 13.5px; }
th { text-align: left; color: #94A3B8; font-size: 11px; letter-spacing: 1.5px; padding: 8px 10px; border-bottom: 2px solid #334155; }
td { padding: 9px 10px; border-bottom: 1px solid #1E293B; }
td.num { font-weight: 900; color: #F59E0B; text-align: right; font-family: Consolas, monospace; }
tr.hot td { background: rgba(239,68,68,.10); }
.grid { display: flex; gap: 12px; margin-top: 10px; }
.card { flex: 1; background: #1E2A4A; border: 1.5px solid #334155; border-radius: 12px; padding: 14px; text-align: center; }
.card .v { font-size: 30px; font-weight: 900; color: #F59E0B; line-height: 1; }
.card .v.green { color: #22C55E; }
.card .v.red { color: #EF4444; }
.card .l { font-size: 10.5px; letter-spacing: 1.5px; color: #94A3B8; font-weight: 800; margin-top: 6px; }
.rule { background: rgba(34,197,94,.12); border: 2px solid #22C55E; border-radius: 12px; padding: 14px 16px; font-size: 16px; font-weight: 900; text-align: center; color: #22C55E; margin-top: 16px; }
.fine { font-size: 10.5px; color: #64748B; margin-top: 14px; }
.foot { margin-top: 18px; border-top: 2px solid #1E293B; padding-top: 12px; font-size: 13px; color: #94A3B8; line-height: 1.5; }
.foot b { color: #F8FAFC; }
"""

def page(dia, titulo, sub, hook, sections, footer_note):
    body = f'<span class="tag">GUIA VISUAL &middot; DIA {dia:02d} &middot; DIAGN&Oacute;STICO EM 1 MINUTO</span>'
    body += f"<h1>{titulo}</h1><div class='sub'>{sub}</div>"
    body += f"<div class='hook'>{hook}</div>"
    body += sections
    body += f"<div class='foot'><b>Este guia &eacute; o presente do epis&oacute;dio.</b> {footer_note}<br><br>Alexandre Pires &middot; Consultor de Alta Disponibilidade, Performance e Migra&ccedil;&atilde;o Oracle para ambientes cr&iacute;ticos &middot; Diagn&oacute;stico de Lentid&atilde;o</div>"
    body += "<div class='fine'>LAB &middot; DADOS FICT&Iacute;CIOS &mdash; exemplos did&aacute;ticos, n&atilde;o s&atilde;o dados de um ambiente real.</div>"
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body>{body}</body></html>"

PAGES = {}

PAGES[2] = page(2, "Redo no disco errado", "O erro mais comum que eu vejo &middot; Epis&oacute;dio Dia 02",
    "Tudo que o banco faz passa pelo redo. Cada commit espera o redo ser escrito &mdash; e mesmo assim eu continuo encontrando redo em disco lento.",
    """
<h2>O QUE &Eacute; O REDO</h2>
<p>O redo log &eacute; o registro de <b>tudo que muda no banco</b>. Antes de um commit confirmar, o banco precisa escrever no redo. Se o disco do redo &eacute; lento, <b>todo commit espera</b>.</p>
<h2>O SINTOMA</h2>
<ul><li>Wait event <b>log file sync</b> no topo do AWR.</li><li>Aplica&ccedil;&atilde;o travando em commit, e todo mundo olhando para CPU.</li><li>Redo no mesmo disco dos datafiles, ou no disco mais barato do storage.</li></ul>
<h2>COMO DIAGNOSTICAR</h2>
<ol><li>Abra o AWR e olhe o <b>Top 5 Timed Foreground Events</b>: log file sync no topo &eacute; o sinal.</li><li>Veja onde est&atilde;o os redo logs:</li></ol>
<pre>SELECT group#, status, bytes FROM v$log;
SELECT * FROM v$logfile;</pre>
<ol start="3"><li>Confira o disco: &eacute; o mais r&aacute;pido do ambiente? Est&aacute; separado dos datafiles?</li></ol>
<h2>O QUE FAZER</h2>
<ul><li><b>Redo no disco mais r&aacute;pido do ambiente</b>, separado dos datafiles.</li><li>Tamanho adequado: sem trocar de log a cada minuto.</li><li>Depois da mudan&ccedil;a, o banco respira &mdash; &eacute; arroz com feij&atilde;o.</li></ul>
<div class="grid"><div class="card"><div class="v">9/10</div><div class="l">VEZES EST&Aacute; NO<br>LUGAR ERRADO</div></div>
<div class="card"><div class="v">100%</div><div class="l">DOS COMMITS<br>ESPERAM O REDO</div></div>
<div class="card"><div class="v green">0</div><div class="l">HARDWARE NOVO<br>NECESS&Aacute;RIO</div></div></div>
""",
    "Se o seu banco tem log file sync no topo, olha onde est&aacute; o redo antes de comprar hardware.")

PAGES[3] = page(3, "Top SQL: achando os maiores consumidores", "Os tr&ecirc;s primeiros respondem por mais da metade da carga &middot; Epis&oacute;dio Dia 03",
    "Banco lento? Antes de mexer em par&acirc;metro, acha quem est&aacute; consumindo. Voc&ecirc; n&atilde;o tunna o banco. Voc&ecirc; tunna as tr&ecirc;s queries certas.",
    """
<h2>O M&Eacute;TODO, EM 3 PASSOS</h2>
<ol><li>Abra o <b>Top SQL do AWR</b>, ordenado por <b>tempo decorrido</b> (elapsed time).</li><li>Pegue as <b>tr&ecirc;s primeiras</b> &mdash; quase sempre respondem por mais da metade da carga.</li><li>Olhe o <b>plano de execu&ccedil;&atilde;o</b> de cada uma. Nove vezes em dez, o problema est&aacute; ali.</li></ol>
<h2>TOP SQL &mdash; EXEMPLO (LAB)</h2>
<table><tr><th>#</th><th>SQL</th><th>TEMPO</th><th>% CARGA</th></tr>
<tr class="hot"><td>1</td><td class="mono">SELECT ... FROM pedidos</td><td class="num">42 min</td><td class="num">52%</td></tr>
<tr><td>2</td><td class="mono">UPDATE estoque SET qtd = ...</td><td class="num">11 min</td><td class="num">14%</td></tr>
<tr><td>3</td><td class="mono">INSERT INTO log_acesso ...</td><td class="num">6 min</td><td class="num">8%</td></tr></table>
<h2>O QUE EU ENCONTRO QUASE SEMPRE</h2>
<ul><li><b>Full scan onde devia ter &iacute;ndice</b> &mdash; TABLE ACCESS FULL em vez de INDEX RANGE SCAN.</li><li><b>Join sem filtro</b> &mdash; o banco l&ecirc; tudo para devolver quase nada.</li><li>Fun&ccedil;&atilde;o em cima da coluna indexada, matando o &iacute;ndice.</li></ul>
<div class="grid"><div class="card"><div class="v red">4,2s</div><div class="l">FULL SCAN<br>SEM &Iacute;NDICE</div></div>
<div class="card"><div class="v green">0,03s</div><div class="l">INDEX RANGE SCAN<br>COM &Iacute;NDICE</div></div>
<div class="card"><div class="v">90%</div><div class="l">DO PROBLEMA RESOLVIDO<br>TUNANDO 3 QUERIES</div></div></div>
<div class="rule">N&Atilde;O COMECE PELO PAR&Acirc;METRO. COMECE PELO TOP SQL.</div>
""",
    "Comenta qual query mais te d&aacute; dor de cabe&ccedil;a &mdash; e se o seu banco est&aacute; lento agora, me chama no DM com a palavra DIAGN&Oacute;STICO.")

PAGES[4] = page(4, "O wait event que mais encontro em clientes", "db file sequential read &middot; Epis&oacute;dio Dia 04",
    "O banco te diz o que est&aacute; esperando. &Eacute; s&oacute; saber ler: o problema quase nunca &eacute; hardware. &Eacute; acesso a dado.",
    """
<h2>O QUE &Eacute; DB FILE SEQUENTIAL READ</h2>
<p>Leitura de disco, <b>um bloco por vez</b>. &Eacute; o wait event que eu mais encontro em cliente &mdash; e quase sempre &eacute; a mesma hist&oacute;ria: <b>query sem &iacute;ndice, ou &iacute;ndice que ningu&eacute;m mant&eacute;m</b>.</p>
<h2>POR QUE DOI TANTO</h2>
<p>O banco l&ecirc; o disco <b>milhares de vezes</b> para devolver o que um &iacute;ndice devolveria em <b>tr&ecirc;s leituras</b>.</p>
<div class="grid"><div class="card"><div class="v red">1.000s</div><div class="l">DE LEITURAS<br>SEM &Iacute;NDICE</div></div>
<div class="card"><div class="v green">3</div><div class="l">LEITURAS<br>COM &Iacute;NDICE</div></div>
<div class="card"><div class="v">41%</div><div class="l">DO DB TIME<br>NO TOP 5 DO AWR</div></div></div>
<h2>COMO DIAGNOSTICAR</h2>
<ol><li>Abra o AWR e olhe o <b>Top 5 Timed Foreground Events</b>: se db file sequential read est&aacute; no topo, o problema &eacute; leitura de disco.</li><li>Cruze com o <b>Top SQL</b>: o evento aponta o sintoma, o SQL aponta o culpado.</li><li>Olhe o plano: &eacute; full scan? Falta &iacute;ndice? O &iacute;ndice existe mas n&atilde;o &eacute; mantido?</li></ol>
<h2>O QUE FAZER</h2>
<ul><li>Criar o &iacute;ndice certo para a query que mais pesa.</li><li>Manter os &iacute;ndices: estat&iacute;sticas atualizadas, &iacute;ndice sem manuten&ccedil;&atilde;o n&atilde;o ajuda.</li><li>Revisar o Top 5 depois do ajuste &mdash; o evento tem que sair do topo.</li></ul>
<div class="rule">ESPERA N&Atilde;O &Eacute; MIST&Eacute;RIO. &Eacute; O BANCO FALANDO.</div>
""",
    "Comenta o wait event que mais aparece a&iacute; &mdash; e se o seu banco est&aacute; lento agora, me chama no DM com a palavra DIAGN&Oacute;STICO.")

NAMES = {2: "dia-02-redo-disco-errado-guia-visual.pdf",
         3: "dia-03-top-sql-guia-visual.pdf",
         4: "dia-04-wait-event-guia-visual.pdf"}
for dia, html in PAGES.items():
    path = os.path.join(BASE, f"dia-{dia:02d}.html")
    open(path, "w").write(html)
    print("html:", path, "->", NAMES[dia])
print("DONE")
