# -*- coding: utf-8 -*-
"""Registra o andamento do pipeline em pipeline/status.json (o dashboard le esse arquivo).
Uso: python scripts/status.py DIA ETAPA ESTADO "mensagem"
ETAPA: planilha | roteirista | validador | revisor | aprovado | render
ESTADO: rodando | ok | falhou
"""
import datetime
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
ARQ = ROOT / "pipeline" / "status.json"
ETAPAS = ["planilha", "roteirista", "validador", "revisor", "aprovado", "render"]


def set_status(dia, etapa, estado, msg="", titulo=None):
    ARQ.parent.mkdir(parents=True, exist_ok=True)
    data = {"etapas": ETAPAS, "dias": {}}
    if ARQ.exists():
        data = json.loads(ARQ.read_text(encoding="utf-8"))
    agora = datetime.datetime.now().isoformat(timespec="seconds")
    k = "%02d" % int(dia)
    d = data["dias"].setdefault(k, {"titulo": "", "etapa": etapa, "estado": estado, "log": []})
    if titulo:
        d["titulo"] = titulo
    d["etapa"], d["estado"], d["atualizado"] = etapa, estado, agora
    d["log"].append({"quando": agora, "etapa": etapa, "estado": estado, "msg": msg})
    d["log"] = d["log"][-30:]
    ARQ.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    set_status(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else "")
    print("status registrado")
