#!/usr/bin/env python3
"""Gera os 3 PDFs-guia visuais com fpdf2 (tema escuro, como os painéis do vídeo).
Texto com acentos pt-BR; multi_cell com align='L' (o padrão justificado espalhava as palavras)."""
import os
from fpdf import FPDF

OUT = "/home/hatch/workspace/oracle-shorts-dba/saida/guias"
os.makedirs(OUT, exist_ok=True)

BG = (11, 18, 32); PANEL = (30, 42, 74); AMBER = (245, 158, 11); GREEN = (34, 197, 94)
RED = (239, 68, 68); WHITE = (248, 250, 252); MUT = (148, 163, 184); DARK = (5, 9, 15)
LIGHT = (226, 232, 240); CODEGREEN = (134, 239, 172)

class Guia(FPDF):
    def __init__(self):
        super().__init__(format="A4", unit="mm")
        self.set_margins(15, 14, 15)
        self.set_auto_page_break(auto=True, margin=14)
    def header(self):
        self.set_fill_color(*BG)
        self.rect(0, 0, 210, 297, style="F")
    def footer(self):
        self.set_y(-12)
        self.set_font("Helvetica", "", 8)
        self.set_text_color(100, 116, 139)
        self.cell(0, 5, "LAB \u00b7 DADOS FICT\u00cdCIOS  -  exemplos did\u00e1ticos, n\u00e3o s\u00e3o dados de um ambiente real.", align="C")
    def h2(self, txt):
        self.ln(4)
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(*AMBER)
        self.cell(0, 6, txt.upper(), new_x="LMARGIN", new_y="NEXT")
        self.ln(1)
    def body(self, txt):
        self.set_font("Helvetica", "", 11)
        self.set_text_color(*LIGHT)
        self.multi_cell(0, 6.5, txt, align="L", new_x="LMARGIN", new_y="NEXT")
    def bullet(self, txt):
        self.set_font("Helvetica", "", 11)
        self.set_text_color(*LIGHT)
        self.cell(5, 6.5, chr(183))
        self.multi_cell(0, 6.5, txt, align="L", new_x="LMARGIN", new_y="NEXT")
    def step(self, n, txt):
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(*AMBER)
        self.cell(8, 6.5, f"{n}.")
        self.set_font("Helvetica", "", 11)
        self.set_text_color(*LIGHT)
        self.multi_cell(0, 6.5, txt, align="L", new_x="LMARGIN", new_y="NEXT")
    def code(self, txt):
        self.set_fill_color(*DARK)
        self.set_draw_color(71, 85, 105)
        self.set_font("Courier", "", 10)
        self.set_text_color(*CODEGREEN)
        self.set_x(15)
        self.multi_cell(180, 6, txt, border=1, fill=True, align="L", new_x="LMARGIN", new_y="NEXT")
        self.ln(1)
    def hook(self, txt):
        self.set_fill_color(*PANEL)
        self.set_draw_color(*AMBER)
        self.set_font("Helvetica", "B", 12)
        self.set_text_color(*WHITE)
        self.set_x(15)
        self.multi_cell(180, 7, txt, border="L", fill=True, align="L", new_x="LMARGIN", new_y="NEXT")
        self.ln(2)
    def cards(self, items):
        y = self.get_y()
        w, gap = 56, 6
        x0 = 15
        h = 24
        for i, (v, lab, col) in enumerate(items):
            x = x0 + i * (w + gap)
            self.set_fill_color(*PANEL)
            self.set_draw_color(51, 65, 85)
            self.rect(x, y, w, h, style="DF")
            self.set_xy(x, y + 3)
            self.set_font("Helvetica", "B", 20)
            self.set_text_color(*col)
            self.cell(w, 9, v, align="C")
            self.set_font("Helvetica", "B", 7.5)
            self.set_text_color(*MUT)
            for j, line in enumerate(lab.split("\n")):
                self.set_xy(x, y + 13 + j * 4)
                self.cell(w, 4, line, align="C")
        self.set_y(y + h + 3)
    def rule(self, txt):
        self.set_fill_color(10, 30, 20)
        self.set_draw_color(*GREEN)
        self.set_font("Helvetica", "B", 12)
        self.set_text_color(*GREEN)
        self.set_x(15)
        self.multi_cell(180, 9, txt, border=1, fill=True, align="C", new_x="LMARGIN", new_y="NEXT")
        self.ln(2)
    def build(self, dia, titulo, sub, hook, sections, footer_note):
        self.add_page()
        self.set_font("Helvetica", "B", 9)
        self.set_text_color(*AMBER)
        self.set_draw_color(*AMBER)
        self.cell(0, 7, f"GUIA VISUAL  \u00b7  DIA {dia:02d}  \u00b7  DIAGN\u00d3STICO EM 1 MINUTO", new_x="LMARGIN", new_y="NEXT")
        self.ln(2)
        self.set_font("Helvetica", "B", 26)
        self.set_text_color(*WHITE)
        self.multi_cell(0, 11, titulo, align="L", new_x="LMARGIN", new_y="NEXT")
        self.ln(1)
        self.set_font("Helvetica", "", 11)
        self.set_text_color(*MUT)
        self.multi_cell(0, 6, sub, align="L", new_x="LMARGIN", new_y="NEXT")
        self.ln(3)
        self.hook(hook)
        sections(self)
        self.ln(3)
        self.set_draw_color(30, 41, 59)
        self.line(15, self.get_y(), 195, self.get_y())
        self.ln(2)
        self.set_font("Helvetica", "", 10)
        self.set_text_color(*MUT)
        self.multi_cell(0, 5.5, "Este guia \u00e9 o presente do epis\u00f3dio. " + footer_note, align="L", new_x="LMARGIN", new_y="NEXT")
        self.ln(2)
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(*WHITE)
        self.multi_cell(0, 5.5, "Alexandre Pires  \u00b7  Consultor de Alta Disponibilidade, Performance e Migra\u00e7\u00e3o Oracle para ambientes cr\u00edticos  \u00b7  Diagn\u00f3stico de Lentid\u00e3o", align="L", new_x="LMARGIN", new_y="NEXT")

def dia02(g):
    g.h2("O que \u00e9 o redo")
    g.body("O redo log \u00e9 o registro de tudo que muda no banco. Antes de um commit confirmar, o banco precisa escrever no redo. Se o disco do redo \u00e9 lento, todo commit espera.")
    g.h2("O sintoma")
    g.bullet("Wait event log file sync no topo do AWR.")
    g.bullet("Aplica\u00e7\u00e3o travando em commit, e todo mundo olhando para CPU.")
    g.bullet("Redo no mesmo disco dos datafiles, ou no disco mais barato do storage.")
    g.h2("Como diagnosticar")
    g.step(1, "Abra o AWR e olhe o Top 5 Timed Foreground Events: log file sync no topo \u00e9 o sinal.")
    g.step(2, "Veja onde est\u00e3o os redo logs:")
    g.code("SELECT group#, status, bytes FROM v$log;\nSELECT * FROM v$logfile;")
    g.step(3, "Confira o disco: \u00e9 o mais r\u00e1pido do ambiente? Est\u00e1 separado dos datafiles?")
    g.h2("O que fazer")
    g.bullet("Redo no disco mais r\u00e1pido do ambiente, separado dos datafiles.")
    g.bullet("Tamanho adequado: sem trocar de log a cada minuto.")
    g.bullet("Depois da mudan\u00e7a, o banco respira  -  \u00e9 arroz com feij\u00e3o.")
    g.cards([("9/10", "VEZES EST\u00c1 NO\nLUGAR ERRADO", AMBER), ("100%", "DOS COMMITS\nESPERAM O REDO", AMBER), ("0", "HARDWARE NOVO\nNECESS\u00c1RIO", GREEN)])

def dia03(g):
    g.h2("O m\u00e9todo, em 3 passos")
    g.step(1, "Abra o Top SQL do AWR, ordenado por tempo decorrido (elapsed time).")
    g.step(2, "Pegue as tr\u00eas primeiras  -  quase sempre respondem por mais da metade da carga.")
    g.step(3, "Olhe o plano de execu\u00e7\u00e3o de cada uma. Nove vezes em dez, o problema est\u00e1 ali.")
    g.h2("Top SQL  -  exemplo (LAB)")
    g.set_font("Helvetica", "B", 9)
    g.set_text_color(*MUT)
    g.cell(10, 6, "#", border="B")
    g.cell(105, 6, "SQL", border="B")
    g.cell(30, 6, "TEMPO", border="B", align="R")
    g.cell(35, 6, "% CARGA", border="B", align="R", new_x="LMARGIN", new_y="NEXT")
    rows = [("1", "SELECT ... FROM pedidos", "42 min", "52%", True),
            ("2", "UPDATE estoque SET qtd = ...", "11 min", "14%", False),
            ("3", "INSERT INTO log_acesso ...", "6 min", "8%", False)]
    for n, sql, tempo, pct, hot in rows:
        if hot:
            g.set_fill_color(60, 20, 20)
        else:
            g.set_fill_color(*BG)
        g.set_font("Courier", "", 10)
        g.set_text_color(*WHITE)
        g.cell(10, 7, n, fill=hot)
        g.cell(105, 7, sql, fill=hot)
        g.set_font("Helvetica", "B", 10)
        g.set_text_color(*AMBER)
        g.cell(30, 7, tempo, align="R", fill=hot)
        g.cell(35, 7, pct, align="R", fill=hot, new_x="LMARGIN", new_y="NEXT")
    g.h2("O que eu encontro quase sempre")
    g.bullet("Full scan onde devia ter \u00edndice  -  TABLE ACCESS FULL em vez de INDEX RANGE SCAN.")
    g.bullet("Join sem filtro  -  o banco l\u00ea tudo para devolver quase nada.")
    g.bullet("Fun\u00e7\u00e3o em cima da coluna indexada, matando o \u00edndice.")
    g.cards([("4,2s", "FULL SCAN\nSEM \u00cdNDICE", RED), ("0,03s", "INDEX RANGE SCAN\nCOM \u00cdNDICE", GREEN), ("90%", "DO PROBLEMA RESOLVIDO\nTUNANDO 3 QUERIES", AMBER)])
    g.rule("N\u00c3O COMECE PELO PAR\u00c2METRO. COMECE PELO TOP SQL.")

def dia04(g):
    g.h2("O que \u00e9 db file sequential read")
    g.body("Leitura de disco, um bloco por vez. \u00c9 o wait event que eu mais encontro em cliente  -  e quase sempre \u00e9 a mesma hist\u00f3ria: query sem \u00edndice, ou \u00edndice que ningu\u00e9m mant\u00e9m.")
    g.h2("Por que d\u00f3i tanto")
    g.body("O banco l\u00ea o disco milhares de vezes para devolver o que um \u00edndice devolveria em tr\u00eas leituras.")
    g.cards([("1000s", "DE LEITURAS\nSEM \u00cdNDICE", RED), ("3", "LEITURAS\nCOM \u00cdNDICE", GREEN), ("41%", "DO DB TIME\nNO TOP 5 DO AWR", AMBER)])
    g.h2("Como diagnosticar")
    g.step(1, "Abra o AWR e olhe o Top 5 Timed Foreground Events: se db file sequential read est\u00e1 no topo, o problema \u00e9 leitura de disco.")
    g.step(2, "Cruze com o Top SQL: o evento aponta o sintoma, o SQL aponta o culpado.")
    g.step(3, "Olhe o plano: \u00e9 full scan? Falta \u00edndice? O \u00edndice existe mas n\u00e3o \u00e9 mantido?")
    g.h2("O que fazer")
    g.bullet("Criar o \u00edndice certo para a query que mais pesa.")
    g.bullet("Manter os \u00edndices: estat\u00edsticas atualizadas  -  \u00edndice sem manuten\u00e7\u00e3o n\u00e3o ajuda.")
    g.bullet("Revisar o Top 5 depois do ajuste  -  o evento tem que sair do topo.")
    g.rule("ESPERA N\u00c3O \u00c9 MIST\u00c9RIO. \u00c9 O BANCO FALANDO.")

JOBS = [
    (2, "Redo no disco errado", "O erro mais comum que eu vejo  \u00b7  Epis\u00f3dio Dia 02",
     "Tudo que o banco faz passa pelo redo. Cada commit espera o redo ser escrito  -  e mesmo assim eu continuo encontrando redo em disco lento.",
     dia02, "Se o seu banco tem log file sync no topo, olha onde est\u00e1 o redo antes de comprar hardware.",
     "dia-02-redo-disco-errado-guia-visual.pdf"),
    (3, "Top SQL: achando os maiores consumidores", "Os tr\u00eas primeiros respondem por mais da metade da carga  \u00b7  Epis\u00f3dio Dia 03",
     "Banco lento? Antes de mexer em par\u00e2metro, acha quem est\u00e1 consumindo. Voc\u00ea n\u00e3o tunna o banco. Voc\u00ea tunna as tr\u00eas queries certas.",
     dia03, "Comenta qual query mais te d\u00e1 dor de cabe\u00e7a  -  e se o seu banco est\u00e1 lento agora, me chama no DM com a palavra DIAGN\u00d3STICO.",
     "dia-03-top-sql-guia-visual.pdf"),
    (4, "O wait event que mais encontro em clientes", "db file sequential read  \u00b7  Epis\u00f3dio Dia 04",
     "O banco te diz o que est\u00e1 esperando. \u00c9 s\u00f3 saber ler: o problema quase nunca \u00e9 hardware. \u00c9 acesso a dado.",
     dia04, "Comenta o wait event que mais aparece a\u00ed  -  e se o seu banco est\u00e1 lento agora, me chama no DM com a palavra DIAGN\u00d3STICO.",
     "dia-04-wait-event-guia-visual.pdf"),
]

for dia, titulo, sub, hook, fn, foot, name in JOBS:
    pdf = Guia()
    pdf.build(dia, titulo, sub, hook, fn, foot)
    path = os.path.join(OUT, name)
    pdf.output(path)
    print("pdf:", path, os.path.getsize(path), "bytes, paginas:", pdf.pages_count)
print("DONE")
