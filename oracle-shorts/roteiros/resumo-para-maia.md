# RESUMO — Estratégia de conteúdo Oracle (para o Maiá)

## QUEM SOU EU

Alexandre Luis Pires, DBA Oracle com 30+ anos de TI. Principal Engineer no ACS do fabricante (2012–2017, clientes Tier 1). Head de Banco de Dados na Smiles/GOL (2019–2025). 12 certificações Oracle: OCS GoldenGate 10 e 12c, OCP 8i–12c, OCE RAC 10g. Oracle 8i até 23ai/26ai. Bacharel em Processamento de Dados (Universidade Santana, 1996). LinkedIn: linkedin.com/in/alexandre-luis-pires.

## OBJETIVO

Usar LinkedIn e YouTube para captar clientes de consultoria de alto valor (projetos de R$ 30 mil, R$ 50 mil, R$ 100 mil+). O público-alvo é diretor, gerente de infraestrutura, gerente de banco de dados, arquiteto e CIO — gente que decide contratação. NÃO quero virar influencer Oracle. O conteúdo precisa fazer o tomador de decisão pensar: "Se der problema aqui, eu quero falar com esse cara."

## POSICIONAMENTO (headline aprovada)

"Consultor de Alta Disponibilidade, Performance e Migração Oracle para ambientes críticos."

Falar de problema, não de tecnologia. Ninguém compra RAC, GoldenGate ou OCI — compram ambiente que não para, migração que não falha, performance que funciona, recuperação garantida.

## REGRAS DE NOMES (obrigatórias)

- "Oracle" SÓ como nome de tecnologia (Oracle Database, GoldenGate, Data Guard, Exadata, OCI, AWR, RMAN).
- A ex-empregadora NUNCA é citada pelo nome. Usar: "o fabricante" (quando fala do vendedor — produtos, consultoria, suporte), "a empresa onde eu trabalhava" / "a consultoria" (emprego/contratação), "uma big tech americana de banco de dados" (só para credencial de autoridade, com parcimônia, ex.: bio).
- Clientes NUNCA citados por nome. Só o porte genérico ("uma grande telecom", "uma fabricante de monitores", "uma empresa aérea") + números.
- Números de prova (usar sem citar clientes): ~50 bases migradas para 11gR2; 28 TB liberados com Advanced Compression; 730 bases migradas para a nuvem em 7 meses; 1.200 bases SQL Server + 70 Oracle gerenciadas; ganho médio de 40% de performance com tuning; batch reduzido em até 24h; RAC de até 8 nós; primeira migração Siebel para OCI do planeta.

## ESTRATÉGIA DE CONTEÚDO (decisões)

- Técnica em primeiro lugar, não historinha. Histórias de guerra NÃO são o conteúdo principal — servem no máximo como abertura curta (cold open de 15–20s num how-to, ou gancho de 5s num short). O canal do meu amigo Gilson (GoldenTalks / Golden Gate BR) já faz historinha — não vou copiar.
- "Método vende": mostrar como eu penso e diagnostico, não só o comando. Quando o cliente diz que o banco está lento, eu não olho CPU primeiro — mostro o método (AWR, ASH, Wait Events, Top SQL).
- Não virar canal de tutorial: tutorial atrai estudante e DBA júnior. Quero atrair quem contrata.
- Mix: 70% Diagnóstico e Resolução de Problemas, 20% How-To técnico, 10% Tendências (OCI, Exadata, IA no Oracle, 23ai/26ai).

## AS 3 OFERTAS (todo conteúdo aponta para uma delas)

1. Oracle Health Check — responde: o backup funciona? Data Guard funciona? GoldenGate está saudável? Existem gargalos? Existe risco?
2. Performance Assessment — responde: por que seu Oracle está lento?
3. Migração e Upgrade sem Parada — o serviço mais valioso; pouca gente tem experiência real nisso.

## 3 PILARES

1. Performance (banco lento, gargalo, AWR)
2. Continuidade (Data Guard, backup, recovery, DR)
3. Migração e Upgrade (downtime, GoldenGate, upgrade, OCI)

## FORMATOS

- "Faz assim" — how-to passo a passo, 8–12 min (carro-chefe)
- "Diagnóstico em 1 Minuto" — série fixa; episódios em forma de sintoma ("Banco Oracle lento — o que olho primeiro?", "GoldenGate atrasado — o que verifico?", "Data Guard fora de sincronia — qual meu checklist?", "Backup falhou — como descubro a causa?")
- "Parâmetro que ninguém conhece" — short: parâmetro oculto, nota, macete
- "Por que quebrou" — short: causa raiz técnica + conserto
- "O que eu faria se fosse contratado amanhã" — variação de how-to ("Herdei um Oracle 19c lento, o que faço?")
- "Oracle em 60 segundos" — short explicador (o que é ASH, Smart Scan, Active Data Guard)
- "Consultoria Real" — mostra o método em 60s

## ESTRUTURA DO SHORT (5/40/10)

Gancho 5s (história real, uma frase) → Método 40s (o que olhei, como diagnostiquei, como corrigi) → Conclusão 10s (a lição + CTA). História abre, técnica entrega, método vende.

## CADÊNCIA

1 post LinkedIn por dia (dias úteis) + 1 short por dia (mesmo vídeo no LinkedIn e no YouTube Shorts) + how-to 2x por semana (terça e quinta), 8–12 min. Gravação em lote: 1 manhã por semana grava 2 how-tos + 5 shorts. NÃO é 2 shorts + 1 how-to + 1 post por dia — esse volume é insustentável.

## FUNIL

Headline do perfil + post fixado + isca "Checklist de saúde Oracle — 15 itens que verifico em todo ambiente novo" + CTA rotativo (seguir / comentar / DM para diagnóstico). Sem link externo no post (vai no comentário). Responder todo comentário na primeira hora.

## CALENDÁRIO 30 DIAS (já montado — 69 peças)

Semana 1: Performance. Semana 2: Backup e Recovery. Semana 3: Data Guard e GoldenGate. Semana 4: Upgrade, Migração, OCI e Exadata. Dias 29–30: Autoridade.

Arquivo: calendario-30-dias-oracle.xlsx — aba "Roteiros detalhados" tem as 69 peças (30 shorts com roteiro palavra por palavra, 30 posts com texto completo, 9 how-tos batida a batida com frases exatas de abertura/fechamento e comandos). Aba "Calendário 30 dias" tem título, gancho e CTA de cada dia. Aba "Estratégia" tem todas as regras acima.

## MEUS 4 CASOS (matéria-prima técnica dos how-tos — a história só abre o vídeo)

1. Telecom: migração com GoldenGate, 3–4h depois a máquina de destino era incompatível; criei um GoldenGate reverso e devolvi tudo à origem sem perder dados nem parar a empresa (200+ sistemas).
2. Monitores: migração Siebel A→B→C; GoldenGate replicando de um nó RAC fantasma (um nó desativado sem me avisarem); fixei os dois nós ativos e refiz.
3. Empresa aérea: primeira migração Siebel para OCI do planeta — Classic → máquina intermediária → upgrade Oracle 9 para 11 → Exadata X8 na OCI, zero downtime, snapshots para teste.
4. Logística: banco lento com máquina nova; AWR mostrou redo no disco lento, datafiles espalhados ao contrário, SGA errada; em 2–3 dias o sistema voou e o gargalo foi para a aplicação legada.

## SISTEMA VISUAL (os vídeos são muito visuais)

Overframe (título grande + eu em card vertical), hyperframe (painéis/chips animados com a informação), animação 3JS (fluxos, arquitetura, comparações), tela real de terminal/SQL com os comandos Oracle rodando. Eu apresento em câmera, tom calmo de quem já fez isso mil vezes, olhar na lente, teleprompter junto da câmera, gestos contidos.

## O QUE FOI REJEITADO das suas sugestões anteriores

- Citar clientes por nome (Itaú, Bradesco, Santander etc.) — regra minha, não cito.
- "Histórias de Guerra" como série principal — história não é o conteúdo.
- Volume de 5 peças por dia — insustentável.
