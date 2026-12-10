#!/usr/bin/env python3
"""Build Dia 5 VIDEO: silence cuts (word-gap method, Day1-v4 rule) + short.json.
Rule: pauses >0.4s between words -> keep 0.30s (0.15 each side). Tail -> last word + 0.15s.
Same logic as build_dias234.py, adapted for take9 / dia 5.
"""
import json, os, subprocess

BASE = "/home/hatch/workspace/oracle-shorts-dba"
WORDS = json.load(open("/tmp/words-take9.json"))["words"]
SRC = "/home/hatch/workspace/user/media_library/video/95/958805d1de834732adc05ae733ca00ce954bfab14107d895809398faab12fd98.mp4"
DUR = 34.420167

# phrases: (w0, w1, narracao, tipo, visual, texto_tela, linhas)
PHRASES = [
    (0, 15, "Todo mundo condena Full Table Scan. Mas nem sempre ele é o vilão.", "fala", "tela-cheia-A", "FULL TABLE SCAN", None),
    (16, 30, "Se a tabela é pequena, ou se a query precisa de uma parte grande dela,", "painel", "zoom-pill-F", "FULL TABLE SCAN", None),
    (31, 40, "o Full Table Scan é mais rápido que o índice.", "painel", "painel-lateral-D", None, None),
    (41, 50, "O banco lê tudo de uma vez, sem ficar pulando.", "painel", "painel-lateral-D", None, None),
    (51, 63, "O problema é Full Table Scan em tabela gigante, toda hora, para devolver dez linhas.", "painel", "numero-gigante-E", "10 LINHAS", None),
    (64, 69, "Aí sim, é índice que falta.", "tela_real", "split-B", None, ["TABLE ACCESS FULL", "índice que falta"]),
    (70, 75, "Não caça o Full Table Scan. Caça o Full Table Scan errado.", "painel", "antes-depois-G", None, None),
    (76, 77, "Segue aqui.", "fala", "tela-cheia-A", None, None),
]

cuts = []
for a, b in zip(WORDS, WORDS[1:]):
    gap = b["start"] - a["end"]
    if gap > 0.4:
        cuts.append((round(a["end"] + 0.15, 2), round(b["start"] - 0.15, 2)))
cuts.sort()
merged = []
for s, e in cuts:
    if e <= s:
        continue
    if merged and s <= merged[-1][1]:
        merged[-1] = (merged[-1][0], max(merged[-1][1], e))
    else:
        merged.append((s, e))
cuts = merged
last_end = WORDS[-1]["end"]
tail_end = last_end + 0.15
keeps = []
cur = 0.0
for s, e in cuts:
    if s > cur:
        keeps.append((round(cur, 2), round(s, 2)))
    cur = max(cur, e)
if tail_end > cur:
    keeps.append((round(cur, 2), round(tail_end, 2)))
keeps = [(s, e) for s, e in keeps if e - s > 0.05]

def mapper(t):
    shift = 0.0
    for s, e in cuts:
        if t >= e:
            shift += e - s
        elif t > s:
            shift += t - s
            break
    return round(t - shift, 2)

new_dur = round(tail_end - sum(e - s for s, e in cuts), 2)
cenas = []
for i, (w0, w1, texto, tipo, visual, texto_tela, linhas) in enumerate(PHRASES):
    inicio = mapper(WORDS[w0]["start"])
    fim = mapper(WORDS[PHRASES[i + 1][0]]["start"]) if i + 1 < len(PHRASES) else new_dur
    cena = {"inicio": inicio, "fim": fim, "narracao": texto, "tipo": tipo}
    if visual:
        cena["visual"] = visual
    if texto_tela:
        cena["texto_tela"] = texto_tela
    if linhas:
        cena["linhas"] = linhas
    cenas.append(cena)
for a, b in zip(cenas, cenas[1:]):
    assert abs(a["fim"] - b["inicio"]) < 0.01, (a, b)
assert abs(cenas[-1]["fim"] - new_dur) < 0.02

# final scenes (nominal times, pre-crossfade): 5s presentation + 3.5s card
cenas.append({"inicio": new_dur, "fim": round(new_dur + 5.0, 2),
              "narracao": "Apresentação final: Pires Soluções.", "tipo": "apresentacao",
              "visual": "apresentacao-final"})
cenas.append({"inicio": round(new_dur + 5.0, 2), "fim": round(new_dur + 8.5, 2),
              "narracao": "Cartão final silencioso: guia visual na postagem do LinkedIn.",
              "tipo": "foto", "visual": "cartao-final",
              "texto_tela": "DEIXEI DE PRESENTE|O GUIA VISUAL DESTE ASSUNTO|ESTÁ NA POSTAGEM DO LINKEDIN"})

short = {
    "dia": 5,
    "titulo": "Full Table Scan nem sempre é ruim",
    "gancho": "Todo mundo condena o Full Table Scan. Às vezes ele é a resposta certa.",
    "oferta": "Diagnóstico de Lentidão (Performance Assessment)",
    "palavra_chave": "DIAGNÓSTICO",
    "legenda_linkedin": "Todo mundo condena o Full Table Scan. Mas nem sempre ele é o vilão: se a tabela é pequena, ou se a query precisa de uma parte grande dela, ler tudo de uma vez é mais rápido que o índice. O problema é Full Table Scan em tabela gigante, toda hora, para devolver dez linhas. Aí sim, é índice que falta. #Oracle #Performance",
    "observacoes_de_entrega": "Take 9 (take8 na pasta transcricao-takes), camisa, gravado deitado, handheld (sem tripé). Arquivo 480x640 gravado de lado sem rotação — aplicar transpose=2. Cortes de pausa (regra v4) + deshake + grade eq/colorbalance/hqdn3d + luz do rosto com máscara elíptica + crop peito para cima. Grade A→F→D→E→B→G com crossfades de 0,3s entre cenas (o arquivo final fica mais curto que a soma das cenas por causa dos crossfades). Final de apresentação 5s (silencioso, sem música disponível) + cartão final 3,5s silencioso sobre último frame congelado escurecido. Áudio original mantido, incluindo 'Segue aqui.' no final.",
    "roteiro_falado": " ".join(p[2] for p in PHRASES),
    "cenas": cenas,
}
d = os.path.join(BASE, "pipeline", "dia-05")
os.makedirs(d, exist_ok=True)
json.dump(short, open(os.path.join(d, "short.json"), "w"), ensure_ascii=False, indent=2)

inputs, filt = [], []
for i, (s, e) in enumerate(keeps):
    inputs += ["-ss", str(s), "-to", str(e), "-i", SRC]
    dur = round(e - s, 2)
    filt.append(f"[{i}:v]setpts=PTS-STARTPTS,fps=30[v{i}];[{i}:a]asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.02,afade=t=out:st={round(dur-0.02,2)}:d=0.02[a{i}]")
filt.append("".join(f"[v{i}][a{i}]" for i in range(len(keeps))) + f"concat=n={len(keeps)}:v=1:a=1[v][a]")
cmd = ["ffmpeg", "-y", "-v", "error"] + inputs + [
    "-filter_complex", ";".join(filt), "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
    "/tmp/dia-05-cut.mp4"]
print(f"DIA 5: orig {DUR}s -> novo {new_dur}s | cortado {round(DUR-new_dur,2)}s | {len(cuts)} cortes | {len(keeps)} trechos")
print("cuts:", cuts)
print("keeps:", keeps)
for c in cenas:
    print(f"  {c['inicio']:6.2f}-{c['fim']:6.2f} [{c['tipo']}/{c.get('visual','-')}] {c['narracao'][:70]}")
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode != 0:
    print("FFMPEG ERRO:", r.stderr[-2000:])
    raise SystemExit(1)
print("cut ok: /tmp/dia-05-cut.mp4")
