# -*- coding: utf-8 -*-
"""Validacao deterministica de pipeline/dia-NN/short.json.
Uso: python scripts/validar_regras.py DIA
Escreve pipeline/dia-NN/validacao.json e sai com codigo 1 se houver ERROS.
"""
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from status import set_status  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent

PROIBIDOS = [  # clientes e ex-empregador: erro
    "Itaú", "Itau", "Bradesco", "Santander", "Petrobras", "Cielo", "Smiles", "GOL", "Natura",
    "Sicredi", "LATAM", "Eletropaulo", "Edenred", "SulAmérica", "Sulamerica", "Odebrecht",
    "Banco Pan", "SPC", "CNJ", "Sky", "TIM", "ACS", "Oracle ACS",
]
AVISO_NOMES = ["Vivo", "Claro", "EDP"]  # palavras que podem ser cliente ou palavra comum: aviso
EX_EMPREGADOR = re.compile(r"(trabalh\w+|fui|era|ex[- ]?|funcion\w+)\s+(d[ao]\s+|na\s+|no\s+)?Oracle", re.I)
ABSOLUTOS = [r"\b9 em 10\b", r"\bnove em dez\b", r"\bnove em cada dez\b", r"\b100\s?%", r"\bgarant\w+\b", r"\bsempre\b"]
TERMOS = ["AWR", "ASH", "RMAN", "RTO", "RPO", "Data Guard", "GoldenGate", "RAC", "Exadata", "OCI", "SGA",
          "redo", "switchover", "failover", "AutoUpgrade", "Smart Scan", "DGMGRL", "GGSCI", "wait event", "Top SQL"]
CTAS = ["DIAGNÓSTICO", "CHECK-UP", "MIGRAÇÃO"]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    dia = int(sys.argv[1])
    pasta = ROOT / "pipeline" / ("dia-%02d" % dia)
    arq = pasta / "short.json"
    erros, avisos = [], []
    if not arq.exists():
        erros.append("short.json não existe")
        s = {}
    else:
        s = json.loads(arq.read_text(encoding="utf-8"))

    for campo in ["titulo", "oferta", "palavra_chave", "gancho", "roteiro_falado", "cenas"]:
        if not s.get(campo):
            erros.append("campo ausente ou vazio: %s" % campo)

    fala = s.get("roteiro_falado", "")
    n = len(fala.split())
    if not 80 <= n <= 115:
        erros.append("roteiro_falado tem %d palavras (esperado 80 a 115)" % n)

    tudo = json.dumps(s, ensure_ascii=False)
    for nome in PROIBIDOS:
        if re.search(r"\b%s\b" % re.escape(nome), tudo):
            erros.append("nome proibido encontrado: %s" % nome)
    if EX_EMPREGADOR.search(tudo):
        erros.append("parece citar o ex-empregador; use 'o fabricante'")
    for nome in AVISO_NOMES:
        if re.search(r"\b%s\b" % nome, tudo):
            avisos.append("'%s' pode ser nome de cliente; confirme que é palavra comum" % nome)
    for pad in ABSOLUTOS:
        if re.search(pad, fala, re.I):
            avisos.append("afirmação absoluta no roteiro (%s); prefira 'em muitos casos'" % pad)

    usados = sorted({t for t in TERMOS if re.search(r"\b%s\b" % re.escape(t), fala, re.I)})
    if len(usados) > 2:
        avisos.append("muitos termos técnicos (%d): %s" % (len(usados), ", ".join(usados)))

    ctas = [c for c in CTAS if c in fala]
    if len(ctas) != 1:
        erros.append("o roteiro deve ter exatamente 1 palavra-chave de CTA; encontrei: %s" % (ctas or "nenhuma"))
    elif s.get("palavra_chave") and s["palavra_chave"] != ctas[0]:
        erros.append("palavra_chave (%s) diferente da do roteiro (%s)" % (s["palavra_chave"], ctas[0]))

    cenas = s.get("cenas") or []
    if cenas:
        if cenas[0].get("inicio") != 0:
            erros.append("a primeira cena deve começar em 0")
        fim = cenas[-1].get("fim", 0)
        if not 55 <= fim <= 60:
            erros.append("a última cena termina em %ss (esperado 55 a 60)" % fim)
        for i in range(1, len(cenas)):
            if cenas[i].get("inicio") != cenas[i - 1].get("fim"):
                erros.append("buraco ou sobreposição entre as cenas %d e %d" % (i, i + 1))
        for c in cenas:
            if c.get("tipo") == "tela_real" and not re.search(r"fict|laborat", json.dumps(c, ensure_ascii=False), re.I):
                avisos.append("tela_real sem menção a dados fictícios/laboratório")
            if c.get("tipo") == "tela_real" and (c.get("fim", 0) - c.get("inicio", 0)) > 6:
                avisos.append("tela_real com mais de 6 s; deve ser só prova")

    res = {"dia": dia, "palavras": n, "termos_tecnicos": usados, "erros": erros, "avisos": avisos, "ok": not erros}
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / "validacao.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    set_status(dia, "validador", "ok" if not erros else "falhou",
               "%d erros, %d avisos" % (len(erros), len(avisos)))
    print(json.dumps(res, ensure_ascii=False, indent=2))
    sys.exit(0 if not erros else 1)


if __name__ == "__main__":
    main()
