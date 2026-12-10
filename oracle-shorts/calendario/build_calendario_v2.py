#!/usr/bin/env python3
"""Monta a planilha v2: roteiros detalhados (69 peças) + calendário + estratégia."""
import json
import shutil
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill

SRC = "/home/hatch/workspace/your_files/calendario-30-dias-oracle.xlsx"
OUT = SRC
BACKUP = "/home/hatch/workspace/oracle-calendario/calendario-v1-backup.xlsx"
JSONS = [
    "/home/hatch/workspace/oracle-calendario/semana-1.json",
    "/home/hatch/workspace/oracle-calendario/semana-2.json",
    "/home/hatch/workspace/oracle-calendario/semana-3.json",
    "/home/hatch/workspace/oracle-calendario/semana-4.json",
]

HEADER_FILL = PatternFill("solid", fgColor="1F3864")
HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
WRAP = Alignment(wrap_text=True, vertical="top")

# --- carrega roteiros ---
rows = []
for path in JSONS:
    rows.extend(json.load(open(path)))
assert len(rows) == 69, f"esperava 69 peças, achei {len(rows)}"
assert sorted(set(r["dia"] for r in rows)) == list(range(1, 31)), "dias incompletos"
ordem_peca = {"Short": 0, "How-To": 1, "Post LinkedIn": 2}
rows.sort(key=lambda r: (r["dia"], ordem_peca[r["peca"]]))
tipos = {}
for r in rows:
    tipos[r["peca"]] = tipos.get(r["peca"], 0) + 1
assert tipos == {"Short": 30, "How-To": 9, "Post LinkedIn": 30}, tipos

# --- lê planilha v1 (calendário + estratégia) ---
shutil.copy(SRC, BACKUP)
wb_old = openpyxl.load_workbook(SRC)
cal_rows = list(wb_old["Calendário 30 dias"].values)
est_rows = list(wb_old["Estratégia"].values)

# --- atualiza estratégia ---
est = [list(r) for r in est_rows]
for r in est:
    if r[0] == "Posicionamento":
        r[1] = ("Consultor Oracle para ambientes que não podem parar | Especialista em projetos "
                "Oracle de missão crítica | Ex-consultor de uma big tech americana de banco de dados | "
                "30+ anos, 12 certificações Oracle (OCS GoldenGate 10 e 12c, OCP 8i–12c, OCE RAC 10g) | "
                "Head de Banco de Dados numa empresa aérea de milhas | Principal Engineer no ACS do fabricante. "
                "Oracle 8i até 23ai/26ai.")
    if r[0] == "Formatos":
        r[1] = ("'Faz assim' (how-to passo a passo, 8–12 min — carro-chefe) / 'Diagnóstico em 1 minuto' "
                "(short: lê um AWR, plan ou erro e aponta o problema) / 'Parâmetro que ninguém conhece' "
                "(short: parâmetro oculto, nota, macete) / 'Por que quebrou' (short: causa raiz técnica + conserto) / "
                "'O que eu faria se fosse contratado amanhã' (variação de how-to: herdei um ambiente, o que faço?) / "
                "'Oracle em 60 segundos' (short explicador: o que é ASH, Smart Scan, Active Data Guard) / "
                "'Consultoria Real' (mostra o método em 60s: 'quando o cliente fala que o banco está lento, eu não olho CPU primeiro'). "
                "História de guerra: no máximo 15–20s de abertura fria, nunca o conteúdo.")
est.append(["Para o Maiá (como usar esta planilha)",
            "Esta planilha é o briefing de produção. Aba 'Roteiros detalhados': cada peça tem título, roteiro "
            "completo (o que é falado), visual na tela beat a beat e postura/como se portar. Shorts e posts são "
            "palavra por palavra. How-tos são roteiro batida a batida com timestamps, frases exatas de abertura e "
            "fechamento, e todos os comandos que aparecem na tela. Sistema visual: overframe (título grande + "
            "Alexandre em card vertical), hyperframe (painéis/chips animados), animação 3JS (fluxos e arquitetura), "
            "tela real de terminal/SQL com os comandos rodando."])
est.append(["O que veio da segunda análise da outra IA",
            "Adotado: posicionamento 'Consultor Oracle para ambientes que não podem parar'; 'conteúdo que gera "
            "contratos, não likes' como filtro; 'método vende' (formato Consultoria Real); 'O que eu faria se fosse "
            "contratado amanhã'; 'Oracle em 60 segundos'; canal de 'Arquitetura Oracle para ambientes críticos'. "
            "Rejeitado: citar clientes por nome (regra dele — a prova vai nos números, não nos nomes) e 'Histórias "
            "de Guerra' como série principal (história só como abertura de 15–20s)."])

# --- monta workbook v2 ---
wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Roteiros detalhados"
headers = ["Dia", "Semana", "Peça", "Título", "Roteiro — o que é falado",
           "Visual na tela", "Postura — como agir", "Gancho", "CTA"]
ws.append(headers)
for c in range(1, len(headers) + 1):
    cell = ws.cell(row=1, column=c)
    cell.fill = HEADER_FILL
    cell.font = HEADER_FONT
    cell.alignment = Alignment(wrap_text=True, vertical="center")
for r in rows:
    ws.append([r["dia"], r["semana"], r["peca"], r["titulo"], r["roteiro"],
               r["visual"], r["postura"], r["gancho"], r["cta"]])
widths = [6, 32, 14, 42, 95, 95, 65, 48, 42]
for i, w in enumerate(widths, start=1):
    ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w
for rn in range(2, ws.max_row + 1):
    maxlen = max(len(str(ws.cell(row=rn, column=c).value or "")) for c in (5, 6, 7))
    ws.row_dimensions[rn].height = max(90, min(320, maxlen / 5.5))
    for c in range(1, len(headers) + 1):
        ws.cell(row=rn, column=c).alignment = WRAP
ws.freeze_panes = "A2"
ws.sheet_properties.pageSetUpPr.fitToPage = True

ws2 = wb.create_sheet("Calendário 30 dias")
for row in cal_rows:
    ws2.append(list(row))
for c in range(1, len(cal_rows[0]) + 1):
    cell = ws2.cell(row=1, column=c)
    cell.fill = HEADER_FILL
    cell.font = HEADER_FONT
    cell.alignment = Alignment(wrap_text=True, vertical="center")
for i, w in enumerate([6, 32, 48, 48, 48, 52, 44], start=1):
    ws2.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w
for rn in range(2, ws2.max_row + 1):
    ws2.row_dimensions[rn].height = 52
    for c in range(1, len(cal_rows[0]) + 1):
        ws2.cell(row=rn, column=c).alignment = WRAP
ws2.freeze_panes = "A2"

ws3 = wb.create_sheet("Estratégia")
for row in est:
    ws3.append(list(row))
for c in range(1, 3):
    cell = ws3.cell(row=1, column=c)
    cell.fill = HEADER_FILL
    cell.font = HEADER_FONT
    cell.alignment = Alignment(wrap_text=True, vertical="center")
ws3.column_dimensions["A"].width = 32
ws3.column_dimensions["B"].width = 150
for rn in range(2, ws3.max_row + 1):
    ws3.row_dimensions[rn].height = 78
    for c in range(1, 3):
        ws3.cell(row=rn, column=c).alignment = WRAP
ws3.freeze_panes = "A2"

wb.save(OUT)
print("OK", OUT, "| pecas:", len(rows), "| tipos:", tipos)
