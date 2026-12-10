#!/usr/bin/env python3
"""Atualiza a aba Estratégia da planilha com a terceira análise do Maiá."""
import openpyxl
from openpyxl.styles import Alignment

PATH = "/home/hatch/workspace/your_files/calendario-30-dias-oracle.xlsx"
WRAP = Alignment(wrap_text=True, vertical="top")

wb = openpyxl.load_workbook(PATH)
ws = wb["Estratégia"]

# encontra a linha de cada tópico
topics = {}
for i in range(2, ws.max_row + 1):
    topics[ws.cell(row=i, column=1).value] = i

ws.cell(row=topics["Posicionamento"], column=2).value = (
    "Consultor de Alta Disponibilidade, Performance e Migração Oracle para ambientes críticos "
    "(proposta — fala de problema, não de tecnologia) | Ex-consultor de uma big tech americana de "
    "banco de dados | 30+ anos, 12 certificações Oracle (OCS GoldenGate 10 e 12c, OCP 8i–12c, OCE RAC 10g) | "
    "Head de Banco de Dados numa empresa aérea de milhas | Principal Engineer no ACS do fabricante. "
    "Oracle 8i até 23ai/26ai.")

ws.cell(row=topics["Formatos"], column=2).value = (
    "'Faz assim' (how-to passo a passo, 8–12 min — carro-chefe) / 'Diagnóstico em 1 minuto' "
    "(short: lê um AWR, plan ou erro e aponta o problema) / 'Parâmetro que ninguém conhece' "
    "(short: parâmetro oculto, nota, macete) / 'Por que quebrou' (short: causa raiz técnica + conserto) / "
    "'O que eu faria se fosse contratado amanhã' (variação de how-to: herdei um ambiente, o que faço?) / "
    "'Oracle em 60 segundos' (short explicador: o que é ASH, Smart Scan, Active Data Guard) / "
    "'Consultoria Real' (mostra o método em 60s: 'quando o cliente fala que o banco está lento, eu não olho CPU primeiro'). "
    "Série fixa: 'Diagnóstico em 1 Minuto' — episódios em forma de sintoma ('Banco Oracle lento — o que olho primeiro?', "
    "'GoldenGate atrasado — o que verifico?', 'Data Guard fora de sincronia — qual meu checklist?', "
    "'Backup falhou — como descubro a causa?'). "
    "História de guerra: no máximo 15–20s de abertura fria, nunca o conteúdo.")

novas = [
    ("Estrutura do short (5/40/10)",
     "Gancho 5s (história real, uma frase) → Método 40s (o que olhei, como diagnostiquei, como corrigi) → "
     "Conclusão 10s (a lição + CTA). História abre, técnica entrega, método vende. Os shorts da planilha já "
     "seguem essa estrutura — a terceira análise só deu nome a ela."),
    ("Ofertas — os 3 serviços",
     "1) Oracle Health Check — responde: o backup funciona? Data Guard funciona? GoldenGate está saudável? "
     "Existem gargalos? Existe risco? 2) Performance Assessment — responde: por que seu Oracle está lento? "
     "3) Migração e Upgrade sem Parada — o serviço mais valioso; pouca gente tem experiência real. "
     "Todo conteúdo aponta para uma das 3 ofertas."),
    ("Pilares do conteúdo",
     "Pilar 1: Performance (banco lento, gargalo, AWR). Pilar 2: Continuidade (Data Guard, backup, recovery, DR). "
     "Pilar 3: Migração e Upgrade (downtime, GoldenGate, upgrade, OCI)."),
    ("Mix 70/20/10",
     "70% Diagnóstico e Resolução de Problemas, 20% How-To técnico, 10% Tendências (OCI, Exadata, IA no Oracle, "
     "novas versões). O calendário já segue esse mix: os shorts são diagnóstico, os how-tos são os 20%, o dia 30 "
     "(23ai/26ai) é tendência. Não virar canal de tutorial: tutorial atrai estudante e DBA júnior; o alvo é "
     "coordenador, gerente, arquiteto e CIO."),
    ("O que veio da terceira análise do Maiá",
     "Adotado: estrutura 5/40/10, série 'Diagnóstico em 1 Minuto', 3 ofertas, 3 pilares, mix 70/20/10, "
     "posicionamento por problema. O calendário já seguia essa lógica — a terceira análise só deu nome e "
     "estrutura ao que já estava decidido. Nada aqui muda os roteiros já escritos."),
]
for topic, detail in novas:
    ws.append([topic, detail])
    r = ws.max_row
    ws.row_dimensions[r].height = 78
    for c in (1, 2):
        ws.cell(row=r, column=c).alignment = WRAP

wb.save(PATH)
print("OK", PATH, "| linhas estrategia:", ws.max_row - 1)
