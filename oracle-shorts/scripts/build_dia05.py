#!/usr/bin/env python3
"""Guia visual Dia 5 — Full Table Scan nem sempre é ruim (v3, 1 página A4).
Reutiliza CSS e funções header(), footer(), page(), doc(), next_bar(), cta()
de build_guias_v3.py. Conteúdo só do roteiro oficial (calendário semana-1, Dia 5).
Gera HTML + PDF com WeasyPrint 70 (/tmp/venv-weasy/bin/weasyprint).
"""
import subprocess, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_guias_v3 import header, page, doc, next_bar, cta  # noqa: E402

WEASY = "/tmp/venv-weasy/bin/weasyprint"
SAIDA = Path.home() / "workspace/oracle-shorts-dba/saida/guias"

DIA5 = page(f"""
{header("GUIA VISUAL &nbsp;•&nbsp; DIA 05 &nbsp;•&nbsp; DIAGNÓSTICO EM 1 MINUTO", "Full Table Scan<br>nem sempre é <span class='amber'>ruim</span>", "Tem hora que ler a tabela inteira é o certo — e o plano sabe dizer quando", "5", "Episódio<br>Dia 05")}
<div class="hook"><b>Todo mundo condena o Full Table Scan. Mas nem sempre ele é o vilão.</b></div>
<div class="diag"><div class="cap">O mesmo plano, dois contextos — tabela pequena lida de uma vez vs tabela gigante varrida</div>
<svg width="100%" height="74" viewBox="0 0 700 74">
  <rect x="8" y="8" width="330" height="58" rx="8" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/>
  <text x="173" y="22" font-size="11" font-weight="bold" fill="#166534" text-anchor="middle">TABELA PEQUENA — LÊ TUDO DE UMA VEZ ✓</text>
  <g fill="#86EFAC" stroke="#16A34A" stroke-width="1">
    <rect x="28" y="30" width="26" height="11" rx="2"/><rect x="58" y="30" width="26" height="11" rx="2"/><rect x="88" y="30" width="26" height="11" rx="2"/><rect x="118" y="30" width="26" height="11" rx="2"/><rect x="148" y="30" width="26" height="11" rx="2"/>
    <rect x="28" y="45" width="26" height="11" rx="2"/><rect x="58" y="45" width="26" height="11" rx="2"/><rect x="88" y="45" width="26" height="11" rx="2"/><rect x="118" y="45" width="26" height="11" rx="2"/><rect x="148" y="45" width="26" height="11" rx="2"/>
  </g>
  <line x1="20" y1="62" x2="150" y2="62" stroke="#16A34A" stroke-width="3"/><polygon points="150,55 166,62 150,69" fill="#16A34A"/>
  <text x="262" y="36" font-size="10" fill="#14532D" text-anchor="middle">sem ficar</text>
  <text x="262" y="50" font-size="10" fill="#14532D" text-anchor="middle">pulando de</text>
  <text x="262" y="64" font-size="10" fill="#14532D" text-anchor="middle">bloco em bloco</text>
  <rect x="362" y="8" width="330" height="58" rx="8" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
  <text x="527" y="22" font-size="11" font-weight="bold" fill="#B91C1C" text-anchor="middle">TABELA GIGANTE — VARRE TUDO ✕</text>
  <g fill="#FCA5A5" stroke="#DC2626" stroke-width="1">
    <rect x="382" y="30" width="18" height="11" rx="2"/><rect x="404" y="30" width="18" height="11" rx="2"/><rect x="426" y="30" width="18" height="11" rx="2"/><rect x="448" y="30" width="18" height="11" rx="2"/><rect x="470" y="30" width="18" height="11" rx="2"/><rect x="492" y="30" width="18" height="11" rx="2"/><rect x="514" y="30" width="18" height="11" rx="2"/><rect x="536" y="30" width="18" height="11" rx="2"/><rect x="558" y="30" width="18" height="11" rx="2"/><rect x="580" y="30" width="18" height="11" rx="2"/><rect x="602" y="30" width="18" height="11" rx="2"/><rect x="624" y="30" width="18" height="11" rx="2"/>
    <rect x="382" y="45" width="18" height="11" rx="2"/><rect x="404" y="45" width="18" height="11" rx="2"/><rect x="426" y="45" width="18" height="11" rx="2"/><rect x="448" y="45" width="18" height="11" rx="2"/><rect x="470" y="45" width="18" height="11" rx="2"/><rect x="492" y="45" width="18" height="11" rx="2"/><rect x="514" y="45" width="18" height="11" rx="2"/><rect x="536" y="45" width="18" height="11" rx="2"/><rect x="558" y="45" width="18" height="11" rx="2"/><rect x="580" y="45" width="18" height="11" rx="2"/><rect x="602" y="45" width="18" height="11" rx="2"/><rect x="624" y="45" width="18" height="11" rx="2"/>
  </g>
  <line x1="374" y1="62" x2="636" y2="62" stroke="#DC2626" stroke-width="3"/><polygon points="636,55 652,62 636,69" fill="#DC2626"/>
</svg></div>
<div class="sec"><div class="sec-h"><span class="n">1</span> CERTO ou ERRADO? — a tabela e a query decidem <span class="tag">O PLANO É O MESMO NOS DOIS CASOS</span></div><div class="sec-b" style="padding:0;border:none;"><table>
<tr><th style="width:52%;">Situação</th><th style="width:16%;">Veredito</th><th>Por quê</th></tr>
<tr><td><b>Tabela pequena</b></td><td><span style="color:#166534;font-weight:800;">✓ CERTO</span></td><td>Lê tudo de uma vez, sem pular de bloco</td></tr>
<tr><td><b>A query precisa de uma parte grande da tabela</b></td><td><span style="color:#166534;font-weight:800;">✓ CERTO</span></td><td>Mais barato que ir e voltar pelo índice</td></tr>
<tr><td><b>Tabela gigante, toda hora</b></td><td><span style="color:#B91C1C;font-weight:800;">✕ ERRADO</span></td><td>Varredura pesada, repetida à toa</td></tr>
<tr><td><b>Para devolver só dez linhas</b></td><td><span style="color:#B91C1C;font-weight:800;">✕ ERRADO</span></td><td>Aí sim, é índice que falta</td></tr>
</table></div></div>
<div class="cols"><div>
<div class="sec"><div class="sec-h"><span class="n">2</span> O plano nos dois casos — a mesma operação <span class="tag">EXEMPLO DIDÁTICO</span></div><div class="sec-b">
<p class="cap2">Caso CERTO — tabela pequena</p>
<pre>| Id | Operation          | Name
|  1 |  TABLE ACCESS FULL | TABELA_PEQ</pre>
<p class="cap2">Caso ERRADO — tabela gigante, 10 linhas</p>
<pre>| Id | Operation          | Name
|  1 |  TABLE ACCESS FULL | TABELA_GIGANTE</pre>
<p style="margin-top:4px;">A operação é <b>a mesma</b> — <code>TABLE ACCESS FULL</code>. O que muda é o <b>contexto</b>.</p></div></div>
<div class="sec"><div class="sec-h"><span class="n">3</span> Onde estão os Full Scans? <span class="tag">COPIE E COLE</span></div><div class="sec-b">
<p class="cap2">Achar as queries com Full Table Scan</p>
<pre><span class="kw">SELECT</span> sql_id, operation, options, object_name
<span class="kw">FROM</span> v$sql_plan
<span class="kw">WHERE</span> operation = <span class="st">'TABLE ACCESS'</span> <span class="kw">AND</span> options = <span class="st">'FULL'</span>;</pre>
<p class="cap2">Ver o plano de uma query pelo sql_id</p>
<pre><span class="kw">SELECT</span> * <span class="kw">FROM TABLE</span>(
  DBMS_XPLAN.DISPLAY_CURSOR(<span class="st">'sql_id_da_query'</span>, 0));</pre></div></div></div>
<div>
<div class="sec"><div class="sec-h"><span class="n">4</span> Cenário genérico — quando o Full Scan é a resposta</div><div class="sec-b">
<div class="scen"><svg width="52" height="52" viewBox="0 0 64 64"><rect x="6" y="8" width="52" height="10" rx="2" fill="#16A34A"/><rect x="6" y="22" width="52" height="10" rx="2" fill="#16A34A"/><rect x="6" y="36" width="52" height="10" rx="2" fill="#16A34A"/><rect x="6" y="50" width="52" height="6" rx="2" fill="#F59E0B"/></svg>
<div><b>Cenário: a query precisa de quase toda a tabela</b><p>Uma consulta que soma ou lista <b>uma parte grande da tabela</b>, como um relatório do período inteiro. O otimizador escolhe o <b>Full Table Scan</b>: ler tudo de uma vez é mais rápido que pular de bloco em bloco pelo índice.</p></div></div></div></div>
<div class="sec"><div class="err"><div class="bad"><h4>✕ Erros comuns</h4><ul>
<li>Condenar todo Full Scan sem olhar o plano</li><li>Criar índice para uma query que lê quase tudo</li><li>Atacar o sintoma e ignorar o contexto</li></ul></div>
<div class="good"><h4>✓ O que fazer</h4><ul>
<li>Olhar o plano: tabela, linhas, frequência</li><li>Caçar o Full Scan errado: gigante, sempre, 10 linhas</li><li>Deixar o Full Scan certo em paz</li></ul></div></div></div>
<div class="tip"><div style="font-size:18pt;line-height:1;">💡</div><div><b>DICA DO DBA</b><p><b>Não caça o Full Table Scan. Caça o Full Table Scan errado.</b></p></div></div></div></div>
<ul class="take">
<li><b>Full Table Scan nem sempre é o vilão:</b> tabela pequena ou grande parte da tabela — é o certo.</li>
<li><b>O problema é o scan errado:</b> tabela gigante, toda hora, para dez linhas — aí, índice que falta.</li>
<li><b>O plano é o mesmo nos dois casos</b> — o contexto é que decide.</li></ul>
{next_bar("PRÓXIMA LIÇÃO • DIA 6", "Índice demais também é problema", "Índice resolve — até o dia em que ele vira o problema.")}
{cta()}
""", 5)

DIA5_HTML = doc("Dia 5 — Full Table Scan nem sempre é ruim | Guia Visual", [DIA5])

def main():
    html_path = SAIDA / "dia-05.html"
    pdf_path = SAIDA / "dia-05-full-table-scan-guia-visual.pdf"
    html_path.write_text(DIA5_HTML, encoding="utf-8")
    r = subprocess.run([WEASY, str(html_path), str(pdf_path)], capture_output=True, text=True)
    if r.returncode != 0:
        print("WEASYPRINT FALHOU:\n", r.stderr[:2000]); sys.exit(1)
    info = subprocess.run(["pdfinfo", str(pdf_path)], capture_output=True, text=True).stdout
    pages = int([l for l in info.splitlines() if l.startswith("Pages:")][0].split(":")[1])
    size = pdf_path.stat().st_size
    txt = subprocess.run(["pdftotext", str(pdf_path), "-"], capture_output=True, text=True).stdout
    problems = []
    if pages != 1:
        problems.append(f"páginas={pages} (esperado 1)")
    for need in ["Replicação", "Pires Soluções", "DIAGNÓSTICO", "TABLE ACCESS FULL",
                 "Diagnóstico em 1 Minuto — Lição 5 de 30", "Índice demais também é problema",
                 "FULL TABLE SCAN", "alexandre.pires.dba@gmail.com"]:
        if need not in txt:
            problems.append(f"ausente no texto: {need}")
    for bad in ["Elkhatat", "Divya", "Satyanarayan", "aiman", "padaria"]:
        if bad.lower() in txt.lower():
            problems.append(f"texto proibido presente: {bad}")
    if txt.count("Pires Soluções") < 1:
        problems.append("rodapé ausente")
    print(f"[dia-05] {pdf_path.name} — {pages} pág, {size} bytes — {'OK' if not problems else 'PROBLEMA: ' + '; '.join(problems)}")
    if problems:
        sys.exit(1)

if __name__ == "__main__":
    main()
