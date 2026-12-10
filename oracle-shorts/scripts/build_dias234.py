#!/usr/bin/env python3
"""Build Days 2-4: silence cuts (word-gap method, Day1-v4 rule) + re-timed short.json.
Rule: pauses >0.4s between words -> keep 0.30s (0.15 each side). Tail -> last word + 0.15s.
Scenes are contiguous: inicio = mapped first-word start, fim = mapped next-phrase start (last = new duration).
"""
import json, os, subprocess

BASE = "/home/hatch/workspace/oracle-shorts-dba"
WORDS = {2: "/tmp/words-take6.json", 3: "/tmp/words-take7.json", 4: "/tmp/words-take8.json"}
SRC = {
    2: "/home/hatch/workspace/user/media_library/video/9f/9fab0f960fcff1fdd1d9639b221245c5b7e89d165f3c8a1d972b854c05e86f39.mp4",
    3: "/home/hatch/workspace/user/media_library/video/41/41c0bd3b07e26e470dc2efffbb23af7ed719b219670874b8e2d3a7f5f8312703.mp4",
    4: "/home/hatch/workspace/user/media_library/video/3b/3b3b3aeaba0dcda4f39864f8fcd98f7a08eff4554eef6a653e8830f74738e7fb.mp4",
}
DUR = {2: 40.782267, 3: 41.420813, 4: 40.816}
# extra manual silence cuts (old-time intervals to shorten to 0.30s):
# take8: bogus 2.2s "para" word hides a real pause 32.89-34.73 (silencedetect)
EXTRA_CUTS = {4: [(32.89, 34.73)]}

# phrases: (w0, w1, narracao, tipo, visual, texto_tela, linhas)
PHRASES = {
    2: [
        (0, 9, "Tudo o que o banco faz, passa pelo redo. Tudo.", "foto", "maquina", "REDO NO DISCO|ERRADO", None),
        (10, 17, "Eu continuo encontrando o redo em disco lento.", "foto", "lento", None, None),
        (18, 30, "Redo precisa de disco mais rápido, cara, o disco mais rápido do ambiente.", "painel", "hardware", None, None),
        (31, 36, "Porque cada commit espera por ele.", "tela_real", None, None, ["SQL> SELECT * FROM v$log;", "log file sync ... 18%"]),
        (37, 53, "Se o seu wait event é log file sync, abre o relatório, olha onde está o redo.", "painel", "awr", None, None),
        (54, 62, "9 em 10 vezes ele está no lugar errado.", "painel", "awr-eventos", None, None),
        (63, 73, "Mudo o redo para o disco mais rápido que você tiver.", "painel", "hardware", None, None),
        (74, 80, "Aí o banco vai começar a respirar.", "painel", "antes-depois", None, None),
        (81, 87, "Isso é básico, um arroz com feijão.", "fala", None, None, None),
        (88, 98, "Mas é o que eu mais vejo de errado por aí.", "fala", None, None, None),
        (99, 106, "Segue aqui. Amanhã eu vou colocar Top SQL.", "fala", None, None, None),
    ],
    3: [
        (0, 11, "Banco lento? Antes de mexer em parâmetro, acha quem está consumindo.", "foto", "lento", "TOP SQL", None),
        (12, 21, "Abre o Top SQL do AWR, ordenado por tempo decorrido.", "painel", "awr", None, None),
        (22, 33, "Os três primeiros, quase sempre, respondem por mais da metade da carga.", "painel", "insights", None, None),
        (34, 41, "Pega o primeiro, olha o plano de execução.", "painel", "indice", None, None),
        (42, 49, "9 vezes em 10, o problema está ali.", "fala", None, None, None),
        (50, 55, "Full scan, onde devia ter índice.", "tela_real", None, None, ["TABLE ACCESS FULL - PEDIDOS", "4,2s sem índice"]),
        (56, 58, "Join sem filtro.", "fala", None, None, None),
        (59, 69, "Você não tuna o banco, você tuna as três queries certas.", "painel", "antes-depois", None, None),
        (70, 79, "E a partir daí já resolve 90% do problema.", "fala", None, None, None),
        (80, 91, "Comenta qual é a query que te dá mais dor de cabeça.", "fala", None, None, None),
    ],
    4: [
        (0, 12, "Me pergunta qual é o wait event que mais eu encontro em clientes,", "foto", "maquina", "DB FILE|SEQUENTIAL READ", None),
        (13, 20, "é o db file sequential read, leitura em disco.", "painel", "awr-eventos", None, None),
        (21, 24, "Um bloco por vez,", "tela_real", None, None, ["db file sequential read", "41% do DB time"]),
        (25, 29, "quase sempre nas mesmas histórias.", "fala", None, None, None),
        (30, 37, "Query sem índice, índice sem que ninguém mantenha,", "painel", "indice", None, None),
        (38, 56, "o banco lê o disco milhares de vezes para devolver o que o índice devolveria em duas ou três leituras.", "painel", "antes-depois", None, None),
        (57, 73, "Olha o Top 5 do AWR, se esse evento está no topo, o problema não é hardware,", "painel", "awr", None, None),
        (74, 78, "é o acesso aos dados.", "fala", None, None, None),
        (79, 88, "Comenta o wait event para a gente poder te ajudar.", "fala", None, None, None),
    ],
}

META = {
    2: {"titulo": "Redo no disco errado: o erro mais comum que eu vejo",
        "gancho": "Seu redo está no disco lento e você nem sabe.",
        "palavra_chave": "DIAGNÓSTICO",
        "legenda_linkedin": "Tudo que o banco faz passa pelo redo. Cada commit espera ele ser escrito — e mesmo assim eu continuo encontrando redo em disco lento. Se o seu wait event é log file sync, olha onde está o redo antes de comprar hardware. #Oracle #Performance",
        "observacoes": "Take 6, camisa, gravado deitado, handheld (sem tripé). Arquivo portrait 480x640, Alexandre em pé no quadro — sem transpor. Cortes de pausa (regra v4) + estabilização vidstab + grade C."},
    3: {"titulo": "Top SQL: achando os maiores consumidores",
        "gancho": "Query lenta nem sempre é culpa da query.",
        "palavra_chave": "DIAGNÓSTICO",
        "legenda_linkedin": "Em quase todo ambiente, três queries respondem por mais da metade da carga. Abre o Top SQL do AWR, ordena por tempo decorrido, pega as três primeiras e olha o plano. Você não tunna o banco. Você tunna as três queries certas. #Oracle #Performance",
        "observacoes": "Take 7, camisa, gravado deitado, handheld (sem tripé). Arquivo portrait 480x640, Alexandre em pé no quadro — sem transpor. Fala 'Os três primeiros' corretamente. Cortes de pausa (regra v4) + estabilização vidstab + grade C."},
    4: {"titulo": "O wait event que mais encontro em clientes",
        "gancho": "O banco te diz o que está esperando. É só saber ler.",
        "palavra_chave": "DIAGNÓSTICO",
        "legenda_linkedin": "Me pergunta qual é o wait event que eu mais encontro em cliente: db file sequential read. Leitura de disco, um bloco por vez — quase sempre query sem índice. Se esse evento está no topo do AWR, o problema não é hardware. É acesso a dado. #Oracle #Performance",
        "observacoes": "Take 8, camisa, gravado deitado, handheld (sem tripé). Arquivo portrait 480x640, Alexandre em pé no quadro — sem transpor. Cortes de pausa (regra v4) + estabilização vidstab + grade C."},
}

def build(dia):
    words = json.load(open(WORDS[dia]))["words"]
    # cut intervals: (cut_start, cut_end) in old time
    cuts = []
    for a, b in zip(words, words[1:]):
        gap = b["start"] - a["end"]
        if gap > 0.4:
            cuts.append((round(a["end"] + 0.15, 2), round(b["start"] - 0.15, 2)))
    for s, e in EXTRA_CUTS.get(dia, []):
        cuts.append((round(s + 0.15, 2), round(e - 0.15, 2)))
    cuts.sort()
    # merge overlaps (take8 extra cut vs word gaps shouldn't overlap, but be safe)
    merged = []
    for s, e in cuts:
        if e <= s:
            continue
        if merged and s <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e))
        else:
            merged.append((s, e))
    cuts = merged
    last_end = words[-1]["end"]
    tail_end = last_end + 0.15
    # keep intervals
    keeps = []
    cur = 0.0
    for s, e in cuts:
        if s > cur:
            keeps.append((round(cur, 2), round(s, 2)))
        cur = max(cur, e)
    if tail_end > cur:
        keeps.append((round(cur, 2), round(tail_end, 2)))
    # drop zero-length keeps
    keeps = [(s, e) for s, e in keeps if e - s > 0.05]

    def mapper(t):
        """old time -> new time"""
        shift = 0.0
        for s, e in cuts:
            if t >= e:
                shift += e - s
            elif t > s:
                shift += t - s
                break
        return round(t - shift, 2)

    new_dur = round(tail_end - sum(e - s for s, e in cuts), 2)
    # scenes
    phrases = PHRASES[dia]
    cenas = []
    for i, (w0, w1, texto, tipo, visual, texto_tela, linhas) in enumerate(phrases):
        inicio = mapper(words[w0]["start"])
        if i + 1 < len(phrases):
            fim = mapper(words[phrases[i + 1][0]]["start"])
        else:
            fim = new_dur
        cena = {"inicio": inicio, "fim": fim, "narracao": texto, "tipo": tipo}
        if visual:
            cena["visual"] = visual
        if texto_tela:
            cena["texto_tela"] = texto_tela
        if linhas:
            cena["linhas"] = linhas
        cenas.append(cena)
    # sanity: contiguous, no overlaps
    for a, b in zip(cenas, cenas[1:]):
        assert abs(a["fim"] - b["inicio"]) < 0.01, (a, b)
    assert abs(cenas[-1]["fim"] - new_dur) < 0.02
    meta = META[dia]
    short = {
        "dia": dia, "titulo": meta["titulo"], "gancho": meta["gancho"],
        "oferta": "Diagnóstico de Lentidão (Performance Assessment)",
        "palavra_chave": meta["palavra_chave"],
        "legenda_linkedin": meta["legenda_linkedin"],
        "observacoes_de_entrega": meta["observacoes"],
        "roteiro_falado": " ".join(p[2] for p in phrases),
        "cenas": cenas,
    }
    d = os.path.join(BASE, "pipeline", f"dia-{dia:02d}")
    os.makedirs(d, exist_ok=True)
    json.dump(short, open(os.path.join(d, "short.json"), "w"), ensure_ascii=False, indent=2)
    # ffmpeg cut command: one -ss/-to input per keep interval, concat with 20ms audio fades
    inputs = []
    filt = []
    for i, (s, e) in enumerate(keeps):
        inputs += ["-ss", str(s), "-to", str(e), "-i", SRC[dia]]
        dur = round(e - s, 2)
        filt.append(f"[{i}:v]setpts=PTS-STARTPTS,fps=30[v{i}];[{i}:a]asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.02,afade=t=out:st={round(dur-0.02,2)}:d=0.02[a{i}]")
    filt.append("".join(f"[v{i}][a{i}]" for i in range(len(keeps))) + f"concat=n={len(keeps)}:v=1:a=1[v][a]")
    cmd = ["ffmpeg", "-y", "-v", "error"] + inputs + [
        "-filter_complex", ";".join(filt), "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        f"/tmp/dia-{dia:02d}-cut.mp4"]
    print(f"=== DIA {dia}: orig {DUR[dia]}s -> novo {new_dur}s | cortado {round(DUR[dia]-new_dur,2)}s | {len(cuts)} cortes de pausa | {len(keeps)} trechos")
    print("cuts:", cuts)
    print("keeps:", keeps)
    for c in cenas:
        print(f"  {c['inicio']:6.2f}-{c['fim']:6.2f} [{c['tipo']}/{c.get('visual','-')}] {c['narracao'][:70]}")
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print("FFMPEG ERRO:", r.stderr[-2000:])
        raise SystemExit(1)
    print("cut ok:", f"/tmp/dia-{dia:02d}-cut.mp4")
    return new_dur

for dia in (2, 3, 4):
    build(dia)
print("ALL DONE")
