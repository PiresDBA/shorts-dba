#!/usr/bin/env python3
"""Calendário de conteúdo 30 dias — Oracle Database (técnico, não histórias)."""
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill

OUT = "/home/hatch/workspace/your_files/calendario-30-dias-oracle.xlsx"

HEADER_FILL = PatternFill("solid", fgColor="1F3864")
HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
WRAP = Alignment(wrap_text=True, vertical="top")

CAL = [
    # dia, semana, short, howto, post, gancho, cta
    (1, "Semana 1 — Performance", "Lendo um AWR em 1 minuto",
     "AWR em 10 minutos: onde olhar primeiro quando o banco está lento",
     "O relatório que resolve 80% dos casos de lentidão",
     "Banco lento e máquina nova? O problema está no relatório.",
     "Comenta AWR ou chama no DM para um diagnóstico"),
    (2, "Semana 1 — Performance", "Redo no disco errado: o erro mais comum que eu vejo",
     "",
     "Redo log precisa do disco mais rápido — e quase ninguém respeita isso",
     "Seu redo está no disco lento e você nem sabe.",
     "Segue aqui — amanhã tem Top SQL"),
    (3, "Semana 1 — Performance", "Top SQL: achando os maiores consumidores",
     "",
     "3 queries que matam a performance do seu banco",
     "Query lenta nem sempre é culpa da query.",
     "Comenta qual query mais te dá dor de cabeça"),
    (4, "Semana 1 — Performance", "O wait event que mais encontro em clientes",
     "Wait Events: lendo o que o banco está esperando",
     "As métricas que realmente importam (e as que você pode ignorar)",
     "O banco te diz o que está esperando. É só saber ler.",
     "Comenta o wait event que mais aparece aí"),
    (5, "Semana 1 — Performance", "Full Table Scan nem sempre é ruim",
     "",
     "Quando o Full Table Scan é a melhor opção",
     "Todo mundo condena o Full Table Scan. Às vezes ele é a resposta certa.",
     "Segue aqui"),
    (6, "Semana 1 — Performance", "Índice demais também é problema",
     "",
     "3 mitos sobre índices Oracle",
     "Índice demais pesa tanto quanto índice de menos.",
     "Comenta quantos índices tem sua maior tabela"),
    (7, "Semana 1 — Performance", "Estatísticas velhas matam performance",
     "",
     "DBMS_STATS: o que quase ninguém configura certo",
     "O otimizador só é tão bom quanto as estatísticas dele.",
     "Segue aqui — semana que vem é backup"),
    (8, "Semana 2 — Backup e Recovery", "Seu backup não vale nada até você testar o restore",
     "Validação de backup RMAN: o teste que prova que o restore funciona",
     "Backup válido não é backup testado",
     "Backup verde todo dia não significa nada.",
     "Comenta quando foi seu último teste de restore"),
    (9, "Semana 2 — Backup e Recovery", "Backup terminou sem erro. E daí?",
     "",
     "Quanto tempo leva o seu restore? A maioria não sabe",
     "Se você não sabe o tempo de restore, você não tem plano de recuperação.",
     "Segue aqui"),
    (10, "Semana 2 — Backup e Recovery", "O cron que zerava a fita e quase custou um fim de semana de pedidos",
     "",
     "Restore com archive faltando: o que fazer quando o backup não cobre tudo",
     "Um rm no diretório errado, um archive faltando, um sábado de pedidos perdido.",
     "Comenta se seu backup já te deixou na mão"),
    (11, "Semana 2 — Backup e Recovery", "Flashback salva carreiras",
     "Flashback Database na prática",
     "Apagou a tabela errada? O que fazer nos primeiros 5 minutos",
     "Apagou a tabela errada? Respira — tem conserto.",
     "Chama no DM se já passou por isso"),
    (12, "Semana 2 — Backup e Recovery", "FRA cheia derruba produção",
     "",
     "5 coisas que você precisa monitorar na FRA",
     "Archive log lotado é problema anunciado.",
     "Segue aqui"),
    (13, "Semana 2 — Backup e Recovery", "Retenção mal configurada",
     "",
     "Política de retenção RMAN: quanto backup é suficiente?",
     "Backup demais custa dinheiro, backup de menos custa a empresa.",
     "Comenta sua política de retenção"),
    (14, "Semana 2 — Backup e Recovery", "Recovery sem documentação",
     "",
     "Checklist de recuperação: o documento que vale ouro na hora do desastre",
     "Na hora do desastre, ninguém lembra o procedimento de cabeça.",
     "Segue aqui — semana que vem é Data Guard e GoldenGate"),
    (15, "Semana 3 — Data Guard e GoldenGate", "Data Guard não substitui backup",
     "GoldenGate reverso: como voltar uma migração sem perder dados",
     "Migração com volta garantida: como funciona a replicação reversa",
     "Migrou e deu errado? Dá para voltar sem perder nada.",
     "Comenta se você já precisou voltar uma migração"),
    (16, "Semana 3 — Data Guard e GoldenGate", "Switchover não é failover",
     "",
     "Switchover passo a passo: a virada sem susto",
     "Confundir switchover com failover custa caro.",
     "Segue aqui"),
    (17, "Semana 3 — Data Guard e GoldenGate", "Active Data Guard vale a pena?",
     "Data Guard: de perda de dados no 10g a switchover de 1 minuto",
     "O que ninguém te conta sobre Data Guard",
     "Já vi virada de Data Guard perder dado. Hoje faço em 1 minuto.",
     "Comenta sua experiência com Data Guard"),
    (18, "Semana 3 — Data Guard e GoldenGate", "GoldenGate vs Data Guard: qual usar?",
     "",
     "GoldenGate ou Data Guard? A decisão em 3 perguntas",
     "A pergunta errada é 'qual é melhor'. A certa é 'para que você precisa'.",
     "Comenta qual você usa aí"),
    (19, "Semana 3 — Data Guard e GoldenGate", "GoldenGate parou, e agora?",
     "",
     "Lag em replicação: como diagnosticar e resolver",
     "Replicação com lag é bomba-relógio.",
     "Segue aqui"),
    (20, "Semana 3 — Data Guard e GoldenGate", "GoldenGate replicando de um nó que não existe mais",
     "",
     "Como fixar os nós do GoldenGate e validar a replicação",
     "Seus dados somem na replicação e você não sabe por quê? Pode ser um nó fantasma.",
     "Comenta se já viu replicação perder dado"),
    (21, "Semana 3 — Data Guard e GoldenGate", "Migração zero downtime: o que precisa estar pronto antes",
     "",
     "Checklist de migração zero downtime",
     "Zero downtime não é sorte. É checklist.",
     "Chama no DM para um diagnóstico de migração"),
    (22, "Semana 4 — Upgrade, Migração, OCI e Exadata", "Upgrade não é só clicar Next",
     "Upgrade Oracle 19c: o checklist completo",
     "O maior erro em upgrade de banco de dados",
     "Upgrade sem fallback é aposta, não projeto.",
     "Comenta para qual versão você vai migrar"),
    (23, "Semana 4 — Upgrade, Migração, OCI e Exadata", "AutoUpgrade mudou tudo",
     "",
     "AutoUpgrade na prática: o que validar antes",
     "O AutoUpgrade facilita — mas não pensa por você.",
     "Segue aqui"),
    (24, "Semana 4 — Upgrade, Migração, OCI e Exadata", "Upgrade impossível? Cria uma máquina no meio do caminho",
     "",
     "Migração de nuvem com zero downtime: Classic para OCI",
     "Versão incompatível não é fim de migração. É meio do caminho.",
     "Comenta se sua migração travou em versão"),
    (25, "Semana 4 — Upgrade, Migração, OCI e Exadata", "OCI reduz custos?",
     "Arquitetura OCI para banco de dados: o que muda de verdade",
     "Vale a pena migrar para OCI?",
     "Nuvem não é mais barata por mágica. É mais barata com arquitetura certa.",
     "Chama no DM para avaliar sua arquitetura"),
    (26, "Semana 4 — Upgrade, Migração, OCI e Exadata", "Exadata é realmente mais rápida?",
     "",
     "Exadata: quando ela resolve e quando não resolve",
     "Exadata não resolve problema de configuração. Ela amplifica o que já existe.",
     "Comenta se você usa Exadata"),
    (27, "Semana 4 — Upgrade, Migração, OCI e Exadata", "Smart Scan explicado em 1 minuto",
     "",
     "Como extrair valor do Exadata: Full Stack Patching e Cell Offload",
     "O Exadata faz o trabalho pesado nas células. Se você não usa isso, pagou caro à toa.",
     "Segue aqui"),
    (28, "Semana 4 — Upgrade, Migração, OCI e Exadata", "Quanto custa um downtime?",
     "",
     "Alta disponibilidade sem desperdício: o que vale o investimento",
     "Uma hora parado custa mais que um ano de prevenção.",
     "Chama no DM para um diagnóstico"),
    (29, "Dias 29–30 — Autoridade", "10 erros que vejo em praticamente todos os ambientes",
     "Os 10 maiores erros de DBA que já encontrei — e como evitar cada um",
     "30 anos de banco de dados em 10 lições",
     "Depois de 30 anos, os erros se repetem. Os mesmos dez.",
     "Comenta qual desses você já encontrou"),
    (30, "Dias 29–30 — Autoridade", "Se eu começasse hoje, faria isso",
     "",
     "O futuro da carreira de DBA: 23ai, 26ai e o que muda",
     "O DBA não vai acabar. Vai mudar — e quem não acompanhar fica para trás.",
     "Segue aqui — mês 2 começa na semana que vem"),
]

ESTRATEGIA = [
    ("Posicionamento",
     "Especialista Oracle Database | Ex-consultor de uma big tech americana de banco de dados | 30+ anos, 12 certificações Oracle (OCS GoldenGate 10 e 12c, OCP 8i–12c, OCE RAC 10g) | Head de Banco de Dados numa empresa aérea de milhas | Principal Engineer no ACS do fabricante. Oracle 8i até 23ai/26ai."),
    ("Regra de nomes (decidido 2026-12-09)",
     "Oracle SÓ como tecnologia (Oracle Database, GoldenGate, Data Guard, Exadata, OCI, AWR, RMAN). A empresa nunca é citada pelo nome: 'o fabricante' (quando fala do vendedor), 'a empresa onde eu trabalhava' / 'a consultoria' (emprego/contratação), 'uma big tech americana de banco de dados' (só para credencial de autoridade, com parcimônia). Clientes NUNCA citados por nome — só o porte genérico + números."),
    ("Números de prova (sem citar clientes)",
     "~50 bases migradas para 11gR2; 28 TB liberados com Advanced Compression; 730 bases migradas para a nuvem em 7 meses; 1.200 bases SQL Server + 70 Oracle gerenciadas; ganho médio de 40% de performance com tuning; batch reduzido em até 24h; RAC de até 8 nós; primeira migração Siebel para OCI do planeta; Oracle 8i até 23ai/26ai."),
    ("Cadência sustentável",
     "1 post LinkedIn por dia (dias úteis) + 1 short por dia (o mesmo vídeo no LinkedIn e no YouTube Shorts) + how-to 2x por semana (terça e quinta), 8–12 min. Gravação em lote: 1 manhã por semana grava 2 how-tos + 5 shorts. NÃO é 2 shorts + 1 how-to + 1 post por dia — esse volume da outra IA queima qualquer um em 10 dias."),
    ("Formatos",
     "'Faz assim' (how-to passo a passo, 8–12 min — carro-chefe) / 'Diagnóstico em 1 minuto' (short: lê um AWR, plan ou erro e aponta o problema) / 'Parâmetro que ninguém conhece' (short: parâmetro oculto, nota, macete) / 'Por que quebrou' (short: causa raiz técnica + conserto). História de guerra: no máximo 15–20s de abertura fria, nunca o conteúdo."),
    ("Funil: de visualização a cliente",
     "Headline do perfil + post fixado (como trabalha, o que resolve, chama no DM) + isca 'Checklist de saúde Oracle — 15 itens que verifico em todo ambiente novo' + CTA rotativo em todo conteúdo (seguir / comentar / DM para diagnóstico). Sem link externo no post (vai no comentário). Responder todo comentário na primeira hora."),
    ("O que ficou da outra IA",
     "Temas de dor/medo/dinheiro (migração, lentidão, GoldenGate parado, backup que não restaura, Exadata, OCI, upgrade); 4 semanas temáticas (Performance, Backup, Data Guard/GoldenGate, Upgrade/Migração/OCI/Exadata); reaproveitamento 1 gravação → várias peças; '1 Minuto de Oracle' (vira 'Diagnóstico em 1 minuto')."),
    ("O que mudou (e por quê)",
     "Volume: 5 peças/dia → 1 post + 1 short/dia + 2 how-tos/semana (sustentável). Histórias como conteúdo principal → técnica em primeiro lugar; história só abre o vídeo. 'Histórias de Guerra' e 'Erros que Custam Milhões' deixam de ser séries principais. Regra de nomes acima. O CV prova a autoridade com números — usar números, não adjetivos."),
    ("Os 4 primeiros how-tos (casos dele)",
     "Dia 1: AWR em 10 minutos (caso da logística). Dia 15: GoldenGate reverso (caso da telecom). Dia 20: nó fantasma (caso dos monitores — short + post; how-to opcional). Dia 24: Classic para OCI (caso da empresa aérea). Os roteiros completos desses 4 já foram escritos — pedir quando for gravar."),
    ("Observação sobre o CV",
     "O CV lista clientes por nome (bancos, telecoms, varejo, governo). No conteúdo público eles NUNCA aparecem — só o porte genérico ('um grande banco', 'uma grande telecom') e os números. O CV é documento privado; o conteúdo é público."),
]

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Calendário 30 dias"
headers = ["Dia", "Semana / Tema", "Short — título", "How-To — título", "Post LinkedIn — título", "Gancho técnico", "CTA"]
ws.append(headers)
for c in range(1, len(headers) + 1):
    cell = ws.cell(row=1, column=c)
    cell.fill = HEADER_FILL
    cell.font = HEADER_FONT
    cell.alignment = Alignment(wrap_text=True, vertical="center")
for row in CAL:
    ws.append(list(row))
widths = [6, 32, 48, 48, 48, 52, 44]
for i, w in enumerate(widths, start=1):
    ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w
for r in range(2, ws.max_row + 1):
    ws.row_dimensions[r].height = 52
    for c in range(1, len(headers) + 1):
        ws.cell(row=r, column=c).alignment = WRAP
ws.freeze_panes = "A2"
ws.sheet_properties.pageSetUpPr.fitToPage = True

ws2 = wb.create_sheet("Estratégia")
ws2.append(["Tópico", "Detalhe"])
for c in range(1, 3):
    cell = ws2.cell(row=1, column=c)
    cell.fill = HEADER_FILL
    cell.font = HEADER_FONT
    cell.alignment = Alignment(wrap_text=True, vertical="center")
for topic, detail in ESTRATEGIA:
    ws2.append([topic, detail])
ws2.column_dimensions["A"].width = 32
ws2.column_dimensions["B"].width = 150
for r in range(2, ws2.max_row + 1):
    ws2.row_dimensions[r].height = 62
    for c in range(1, 3):
        ws2.cell(row=r, column=c).alignment = WRAP
ws2.freeze_panes = "A2"

wb.save(OUT)
print("OK", OUT)
