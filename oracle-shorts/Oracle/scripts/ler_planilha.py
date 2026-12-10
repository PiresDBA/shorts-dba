# -*- coding: utf-8 -*-
"""Le uma linha da planilha e cria pipeline/dia-NN/briefing.json.
Uso: python scripts/ler_planilha.py DIA [--fonte plano|banco]
  plano: planilha/plano-conteudo-oracle-4-semanas.xlsx, aba 'Shorts' (coluna 'Dia útil')
  banco: planilha/calendario-30-dias-oracle.xlsx, aba 'Roteiros detalhados' (Peça = Short, coluna 'Dia')
"""
import argparse
import json
import pathlib
import sys

from openpyxl import load_workbook

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from status import set_status  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent


def pega(d, prefixo):
    for k, v in d.items():
        if k and str(k).strip().lower().startswith(prefixo.lower()):
            return "" if v is None else str(v)
    return ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dia", type=int)
    ap.add_argument("--fonte", choices=["plano", "banco"], default="plano")
    a = ap.parse_args()

    if a.fonte == "plano":
        arq, aba = ROOT / "planilha" / "plano-conteudo-oracle-4-semanas.xlsx", "Shorts"
    else:
        arq, aba = ROOT / "planilha" / "calendario-30-dias-oracle.xlsx", "Roteiros detalhados"
    if not arq.exists():
        sys.exit("Planilha não encontrada: %s" % arq)

    ws = load_workbook(arq, data_only=True)[aba]
    linhas = list(ws.iter_rows(values_only=True))
    cab = [str(h).strip() if h else "" for h in linhas[0]]
    achado = None
    for r in linhas[1:]:
        d = dict(zip(cab, r))
        if a.fonte == "plano" and str(pega(d, "Dia útil")) == str(a.dia):
            achado = d
        if a.fonte == "banco" and str(pega(d, "Dia")) == str(a.dia) and pega(d, "Peça") == "Short":
            achado = d
    if not achado:
        sys.exit("Dia %s não encontrado na fonte '%s'." % (a.dia, a.fonte))

    b = {
        "fonte": a.fonte,
        "dia": a.dia,
        "semana": pega(achado, "Semana"),
        "titulo": pega(achado, "Título"),
        "oferta": pega(achado, "Oferta") or "(escolher uma das 3 ofertas)",
        "gancho": pega(achado, "Gancho"),
        "roteiro_base": pega(achado, "Roteiro"),
        "texto_tela": pega(achado, "Texto na tela"),
        "visual_base": pega(achado, "Visual"),
        "entrega": pega(achado, "Como entregar") or pega(achado, "Postura"),
        "cta": pega(achado, "CTA"),
    }
    if a.fonte == "banco":
        b["instrucao"] = ("Texto original é técnico (para DBAs). Converter para linguagem de gestor, "
                          "com analogia simples e consequência em dinheiro, mantendo o assunto.")
    pasta = ROOT / "pipeline" / ("dia-%02d" % a.dia)
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / "briefing.json").write_text(json.dumps(b, ensure_ascii=False, indent=2), encoding="utf-8")
    set_status(a.dia, "planilha", "ok", "briefing criado (%s)" % a.fonte, titulo=b["titulo"])
    print("OK:", pasta / "briefing.json")


if __name__ == "__main__":
    main()
