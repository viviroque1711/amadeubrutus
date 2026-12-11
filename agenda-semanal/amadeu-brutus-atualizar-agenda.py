"""Atualiza a agenda da semana no site do Amadeu Brutus a partir de amadeu-brutus-agenda.json.

Uso: python3 amadeu-brutus-atualizar-agenda.py <pasta do repositório> <agenda.json>
Muda só: lista e título da agenda em index.html, MusicEvent do JSON-LD da home,
lista, título e descrições de shows.html. Nada mais é tocado.
"""
import json, re, sys, html
from datetime import datetime, timedelta
from pathlib import Path

repo = Path(sys.argv[1])
ag = json.load(open(sys.argv[2], encoding="utf-8"))
SITE = "https://www.amadeubrutus.com.br"
shows = ag["shows"]
publicos = [s for s in shows if not s.get("privado")]


def curto(s):
    return s["dia"].split("-")[0]


def ddmm(s):
    return datetime.strptime(s["data"], "%Y-%m-%d").strftime("%d/%m")


def lugar(s):
    loc = ", ".join(x for x in [s.get("bairro"), s.get("cidade")] if x)
    return " · ".join(x for x in [s.get("endereco"), loc] if x)


def esc(t):
    return html.escape(t, quote=False)


def sub_html(s, texto):
    """Texto de apoio do item; se houver "link" e "link_texto", vira link clicável."""
    h = esc(texto)
    if s.get("link") and s.get("link_texto") and s["link_texto"] in texto:
        a = f'<a href="{html.escape(s["link"])}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:2px">{esc(s["link_texto"])}</a>'
        h = h.replace(esc(s["link_texto"]), a, 1)
    return h


def cidades():
    c = []
    for s in publicos:
        if s.get("cidade") and s["cidade"] not in c:
            c.append(s["cidade"])
    return ", ".join(c[:-1]) + " e " + c[-1] if len(c) > 1 else c[0]


ano = shows[-1]["data"][:4]
periodo = ag["semana_extenso"]
desc = (f"Agenda de shows de Amadeu Brutus de {periodo} de {ano} em {cidades()}. Peça um orçamento para shows e eventos."
        if any(s.get("cidade") for s in publicos) else
        f"Agenda de shows de Amadeu Brutus de {periodo} de {ano}. Peça um orçamento para shows e eventos.")

# ---------- index.html ----------
p = repo / "index.html"
t = p.read_text(encoding="utf-8")
itens = []
for s in shows:
    cls = "ab-show ab-show-privado" if s.get("privado") else "ab-show"
    hora = s.get("hora_texto") or s.get("hora") or ""
    dt = f'{s["data"]}T{s["hora"]}-03:00' if s.get("hora") else s["data"]
    itens.append(
        f'      <li class="{cls}" data-dia="{s["data"]}"><div class="ab-data"><strong>{ddmm(s)}</strong><span>{curto(s)}</span></div>'
        f'<div class="ab-local"><h3>{esc(s["local"])}</h3><p>{sub_html(s, lugar(s) if not s.get("privado") else s.get("detalhe", ""))}</p></div>'
        f'<time class="ab-hora" datetime="{dt}">{hora}</time></li>'
    )
novo = '<ol class="ab-shows">\n' + "\n".join(itens) + "\n    </ol>"
t, n1 = re.subn(r'<ol class="ab-shows">.*?</ol>', lambda m: novo, t, count=1, flags=re.S)
t, n2 = re.subn(r'(<p class="ab-kicker">Agenda da semana · )[^<]*(</p>)', lambda m: m.group(1) + periodo + m.group(2), t, count=1)

m = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)', t, flags=re.S)
dados = json.loads(m.group(2))
grafo = [g for g in dados["@graph"] if g.get("@type") != "MusicEvent"]
for s in publicos:
    ini = datetime.strptime(s["data"] + s["hora"], "%Y-%m-%d%H:%M")
    fim = ini + timedelta(hours=3)
    grafo.append({
        "@type": "MusicEvent",
        "@id": f'{SITE}/#show-{s["data"]}-{s["hora"].replace(":", "")}',
        "name": f'Amadeu Brutus ao vivo · {s["local"]}',
        "description": f'Show ao vivo de Amadeu Brutus, cantor, músico e compositor de pop e rock, no {s["local"]}' + (f', em {s["cidade"]}.' if s.get("cidade") else '.'),
        "startDate": ini.strftime("%Y-%m-%dT%H:%M:00-03:00"),
        "endDate": fim.strftime("%Y-%m-%dT%H:%M:00-03:00"),
        "eventStatus": "https://schema.org/EventScheduled",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "performer": {"@id": f"{SITE}/#artista"},
        "organizer": {"@id": f"{SITE}/#artista"},
        "location": {"@type": "Place", "name": s["local"], **({"address": {k: v for k, v in {
            "@type": "PostalAddress", "streetAddress": s.get("endereco"), "addressLocality": s.get("cidade"),
            "addressRegion": "SP", "addressCountry": "BR"}.items() if v}} if s.get("endereco") or s.get("cidade") else {})},
        "image": f"{SITE}/public/images/amadeu-brutus-foto-agenda-de-shows.jpeg",
        "url": f"{SITE}/#proximos-shows",
    })
dados["@graph"] = grafo
t = t[:m.start(2)] + "\n" + json.dumps(dados, ensure_ascii=False, indent=1) + "\n" + t[m.end(2):]
p.write_text(t, encoding="utf-8")

# ---------- shows.html ----------
p = repo / "shows.html"
t = p.read_text(encoding="utf-8")
li = []
for s in shows:
    hora = s.get("hora_texto") or s.get("hora") or ""
    sub = s.get("detalhe", "") if s.get("privado") else lugar(s)
    li.append(f'<li class="show" data-dia="{s["data"]}"><b>{ddmm(s)}</b><span>{curto(s) + (" · " + hora if hora else "")}</span><h2>{esc(s["local"])}</h2><p>{sub_html(s, sub)}</p></li>')
t, n3 = re.subn(r'<ol class="agenda">.*?</ol>', lambda m: '<ol class="agenda">' + "".join(li) + "</ol>", t, count=1, flags=re.S)
t, n4 = re.subn(r'Agenda de shows de Amadeu Brutus de [^"]*?\. Peça um orçamento para shows e eventos\.', lambda m: desc, t)
t, n5 = re.subn(r'(<p class="lead">Agenda da semana de )[^<]*?( de \d{4}\. Agenda sujeita a alterações\.</p>)',
                lambda m: f'{m.group(1)}{periodo} de {ano}. Agenda sujeita a alterações.</p>', t, count=1)
p.write_text(t, encoding="utf-8")
print(f"index: lista {n1}, título {n2}, eventos {len(publicos)} | shows: lista {n3}, descrições {n4}, texto {n5}")
