# Projeto Oracle: fábrica de shorts

Alexandre Luis Pires, consultor Oracle (alta disponibilidade, performance, migração).
Objetivo: atrair gerentes e diretores (não só DBAs) para projetos de consultoria de alto valor.
O conteúdo precisa ser entendido por qualquer gestor: o dono da padaria, o gerente do açougue.

## As 3 ofertas (cada short aponta para UMA)
- Check-up do Banco de Dados (Oracle Health Check) -> palavra-chave de DM: CHECK-UP
- Diagnóstico de Lentidão (Performance Assessment) -> palavra-chave de DM: DIAGNÓSTICO
- Migração e Upgrade sem Parada -> palavra-chave de DM: MIGRAÇÃO

## Regras inegociáveis
- Nunca citar clientes pelo nome. Só porte genérico ("uma grande telecom", "uma empresa aérea").
- Nunca citar o ex-empregador. Use "o fabricante".
- "Oracle" só como nome de tecnologia.
- Linguagem simples, calma, sem gritar, sem gíria vulgar. No máximo 1 ou 2 termos técnicos, sempre explicados.
- Sem números absolutos inventados ("9 em 10"). Só use os números de prova listados em .claude/skills/oracle-short/regras.md.
- Telas reais: sempre ambiente de laboratório com dados fictícios.

## Como produzir um short
Use a skill `oracle-short` (digite /oracle-short ou peça "produza o short do dia N").
Ordem: planilha -> roteirista -> validador (script) -> revisor -> aprovado.
Sempre registre o andamento com `python scripts/status.py` (o dashboard lê esse arquivo).

## Pastas
- planilha/   planilhas de entrada (plano de 4 semanas e banco de assuntos)
- pipeline/   um subdiretório por dia, com briefing.json, short.json, teleprompter.txt, validacao.json, review.json
- gravacoes/  seus vídeos gravados em câmera (dia-03.mp4 etc.)
- saida/      vídeos finais renderizados
- remotion/   projeto Remotion (animações overframe, hyperframe e cenas 3JS)
- dashboard/  painel visual do pipeline
