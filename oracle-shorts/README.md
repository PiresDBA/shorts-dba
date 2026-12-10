# Oracle Shorts — fábrica de conteúdo técnico

Conteúdo diário para divulgar a consultoria Pires Soluções no LinkedIn
(primeiro) e no Instagram `@pires.ia` (depois). Série "Diagnóstico em 1
Minuto": 30 Shorts, 30 posts e 9 How-Tos em 30 dias.

## Pastas

- `calendario/` — `semana-1.json` a `semana-4.json`: roteiros palavra por
  palavra dos Shorts, texto dos posts e roteiro dos How-Tos, com gancho,
  postura e visual de cada peça. Scripts `build_calendario*.py` geram o
  calendário a partir desses JSONs.
- `calendario-30-dias.json` — calendário consolidado em JSON.
- `scripts/` — builds:
  - `build_dias234.py`, `build_dia05.py`, `build_dia05_video.py` — montagem
    dos vídeos dos Dias 2–5 (FFmpeg: transpose, corte de silêncio, grade,
    correção de luz, pills, cartão final).
  - `build_guias.py`, `build_guias_fpdf.py`, `build_guias_v2.py`,
    `build_guias_v3.py` — guias visuais em PDF (WeasyPrint).
- `pipeline/` — `short.json` / `props.json` por dia (roteiro aprovado,
  cenas, legendas, CTA). Dia 1 tem as versões v2, v3 e v4.
- `roteiros/` — textos prontos para o teleprompter (Dias 1–4) e os resumos
  para o Maiá (`resumo-completo-para-maia.md`), a outra IA que gera roteiros.
- `guias/` — HTML-fonte do guia visual do Dia 1 (o PDF é gerado dele).
- `remotion/` — projeto Remotion: `render.mjs`, `src/` (overframes,
  hyperframes, cenas 3JS, presenter). Rodar `npm install` e usar o
  `render.mjs` com o `pipeline/dia-NN/short.json` e a gravação correspondente.
- `docs/` — `CLAUDE.md` (regras do projeto), `conversa-com-claude.txt`
  (histórico de origem) e `dashboard-index.html` (painel do pipeline).
- `Oracle/` — pipeline original do Dia 1 (`briefing.json`, `short.json`,
  `teleprompter.txt`, `validacao.json`, `review.json`) e scripts de status.

## Grade de diagramação aprovada (2026-12-10)

A → F → D → E → B → G → final de apresentação, nunca o mesmo layout por
mais de ~10s: A tela cheia, F zoom com fundo desfocado e pill gigante,
D painel lateral deslizante, E número gigante, B split 55/45, G antes/depois
(4,2s → 0,3s no Dia 1), e final com o logotipo da Pires Soluções em
crossfade suave. Chips grandes e legíveis (altura mínima 96px), com
sonoplastia na entrada; zoom punch in/out no mesmo take.

## Regras inegociáveis

- Shorts de 60 a 180 segundos (os Dias 2–5 ficaram em ~35–40s porque os
  takes tinham ~40s — desvio conhecido, não regra nova).
- Um visual por frase; hook mostrando o problema; visuais realistas.
- Nunca citar clientes nem o ex-empregador ("o fabricante"); "Oracle" só
  como tecnologia.
- Cada episódio sai completo: vídeo + guia visual em PDF, com CTA suave de
  presente ("deixei de presente um manual/guia") + DM DIAGNÓSTICO.
- Nada é postado sem aprovação prévia.

## O que não está aqui

Vídeos (takes e renders) e PDFs dos guias estão no Google Drive
(MUSE/videos e MUSE/guias). As planilhas `.xlsx` originais também ficam no
Drive; o conteúdo está replicado nos JSONs de `calendario/`.

> Nota: os scripts de build em `scripts/` e `calendario/` foram escritos
> com caminhos absolutos da máquina original (`/home/hatch/workspace/...`).
> Para rodar em outra máquina, ajuste as constantes `BASE`/`OUT`/`SRC` no
> topo de cada script para os caminhos locais, ou rode a partir da mesma
> estrutura de pastas.
