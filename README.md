# Pires Soluções — shorts-dba

Repositório: [PiresDBA/shorts-dba](https://github.com/PiresDBA/shorts-dba)
(público) — "shorts de dba parinstagram e linkedin".

Consultoria em banco de dados — alta disponibilidade, performance, migração e
replicação de dados (GoldenGate e Data Guard).

Este repositório guarda, num só lugar, os dois projetos que sustentam a
divulgação da consultoria:

- [`oracle-shorts/`](oracle-shorts/) — fábrica de conteúdo técnico Oracle:
  calendário de 30 dias (30 Shorts, 30 posts, 9 How-Tos), roteiros,
  scripts de renderização e de guias visuais, e o projeto Remotion.
- [`teleprompter/`](teleprompter/) — teleprompter com controle remoto: o
  celular mostra o texto e grava, o computador controla tudo à distância.

## Como usar

### Oracle Shorts

Ver [`oracle-shorts/README.md`](oracle-shorts/README.md). Resumo: o calendário
está em `oracle-shorts/calendario/semana-1.json` a `semana-4.json`; os roteiros
em `oracle-shorts/roteiros/`; os scripts de build em
`oracle-shorts/scripts/`; as animações em `oracle-shorts/remotion/`.

### Teleprompter

Ver [`teleprompter/README.md`](teleprompter/README.md). A forma mais simples
de usar é a versão Node portátil, sem dependências:

```bash
cd teleprompter/node
node server.js
```

Computador abre `http://localhost:3000` como "Sou o computador"; o celular,
na mesma Wi-Fi, abre `http://<IP-do-computador>:3000` como "Sou o celular".
A câmera do celular exige HTTPS na rede local — ver o README do teleprompter.

## O que NÃO está neste repositório

Por limite de tamanho e por privacidade, ficam de fora:

- **Vídeos** (takes gravados, renders finais, `.mp4`) — estão no Google Drive,
  pasta **MUSE/videos**, e no servidor do teleprompter (takes salvos).
- **Guias visuais em PDF** — estão no Google Drive, pasta **MUSE/guias**.
- **Planilhas `.xlsx`** (calendário e plano de conteúdo) — estão no Google
  Drive; o conteúdo delas está replicado em JSON em
  `oracle-shorts/calendario/` e `oracle-shorts/calendario-30-dias.json`.
- **Imagens geradas** (mockups de logo, layouts, frames de análise) — não
  incluídas; os logos e a paleta da Pires Soluções ainda não foram escolhidos.
- `node_modules/`, `.browser/`, bancos de dados, blobs e arquivos de build.

## Regras de conteúdo (valem para tudo que for publicado a partir daqui)

- Nunca citar clientes pelo nome — só porte genérico ("uma grande telecom",
  "uma empresa aérea").
- Nunca citar o nome do ex-empregador — usar "o fabricante".
- "Oracle" só como nome de tecnologia (Oracle Database, GoldenGate,
  Data Guard, Exadata, OCI, AWR, RMAN).
- Posicionamento: "Consultor de Alta Disponibilidade, Performance, Migração
  e Replicação de Dados para ambientes críticos".
- Nada é postado sem aprovação prévia.

## Estrutura

```
shorts-dba/
├── README.md
├── .gitignore
├── oracle-shorts/
│   ├── README.md
│   ├── calendario/        # semana-1..4.json + scripts de build do calendário
│   ├── calendario-30-dias.json
│   ├── scripts/           # build de vídeos e guias (Dias 1–5)
│   ├── pipeline/          # short.json / props.json por dia
│   ├── roteiros/          # textos do teleprompter + resumos para o Maiá
│   ├── guias/             # HTML-fonte do guia visual do Dia 1
│   ├── remotion/          # projeto Remotion (overframes, hyperframes, cenas)
│   ├── docs/              # CLAUDE.md, conversa de origem, dashboard
│   └── Oracle/            # pipeline original do Dia 1 + scripts de status
└── teleprompter/
    ├── README.md
    ├── node/              # versão portátil Node, zero dependências
    └── muse-artifact/     # código-fonte da versão com controle remoto
```
