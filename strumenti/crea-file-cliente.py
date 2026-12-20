"""Crea per-il-cliente/index.html: tutto il sito in UN solo file.

CSS, script e immagini finiscono dentro la pagina (le immagini come testo "base64"),
così il cliente lo apre col doppio clic, da WhatsApp o da email, senza cartelle.
Restano esterni solo i caratteri di Google e Lenis (scroll morbido): senza internet
la pagina funziona lo stesso, con caratteri di sistema e scroll normale.

Uso, dalla cartella pizzeria-scroll:   python3 strumenti/crea-file-cliente.py
Rilancialo ogni volta che cambi il sito: il file del cliente si rifà da zero.
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "per-il-cliente" / "index.html"


def leggi(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def sostituisci(testo, vecchio, nuovo):
    if vecchio not in testo:
        raise SystemExit(f"Non trovo questo pezzo, il sito è cambiato: {vecchio[:60]}")
    return testo.replace(vecchio, nuovo)


# 1. Le immagini, come dizionario nome -> data URI (solo la versione da 1200 px delle pizze)
img = {}
for cartella in ("pizze", "ingredienti"):
    for f in sorted((ROOT / "img" / cartella).glob("*.webp")):
        if f.stem.endswith("-720"):
            continue
        img[f"{cartella}/{f.stem}"] = "data:image/webp;base64," + base64.b64encode(f.read_bytes()).decode()
righe = ",\n".join(f'  "{k}": "{v}"' for k, v in img.items())
script_img = f"window.IMG = {{\n{righe}\n}};"

# 2. palco.js: i percorsi delle immagini diventano voci del dizionario
palco = leggi("js/palco.js")
palco = re.sub(r"const set = `[^`]*`;", "const set = '';", palco)
palco = sostituisci(palco, "`img/pizze/${z.id}.webp`", "IMG['pizze/' + z.id]")
palco = palco.replace("`img/pizze/${z.id}.webp`", "IMG['pizze/' + z.id]")
palco = sostituisci(palco, "`img/ingredienti/${name}.webp`", "IMG['ingredienti/' + name]")

# 3. La pagina: CSS e script dentro, niente preload di file che non esistono più
html = leggi("index.html")
html = re.sub(r'<link rel="preload" as="image"[^>]*>\n', "", html)
html = sostituisci(html, '<link rel="stylesheet" href="css/stile.css">', "<style>\n" + leggi("css/stile.css") + "\n</style>")
html = sostituisci(
    html,
    'Numero WhatsApp di prova: cambialo in <code>js/config.js</code>.',
    "Numero WhatsApp di prova: nel sito vero l'ordine arriva sul numero della pizzeria.",
)
for nome, testo in (
    ("js/config.js", leggi("js/config.js")),
    ("js/scroll.js", leggi("js/scroll.js")),
    ("js/palco.js", script_img + "\n" + palco),
    ("js/sito.js", leggi("js/sito.js")),
):
    html = sostituisci(html, f'<script src="{nome}"></script>', "<script>\n" + testo + "\n</script>")

# 4. Ritocchi per la pagina pubblicata come link (artifact di Claude), utili anche al file:
#    - lì i popup sono bloccati: oltre ad aprire WhatsApp, mostra un link "Apri WhatsApp" da toccare;
#    - i campi del modulo hanno un id, così se la pagina si aggiorna quello che il visitatore ha scritto torna al suo posto;
#    - una descrizione breve per la ricerca dentro Claude.
html = sostituisci(
    html,
    "    msg.textContent = 'Si apre WhatsApp con il messaggio pronto: controllalo e premi invia.';\n"
    "    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(testo)}`, '_blank', 'noopener');",
    "    const url = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(testo)}`;\n"
    "    const a = document.createElement('a');\n"
    "    a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Apri WhatsApp';\n"
    "    a.style.cssText = 'color: var(--lava); text-decoration: underline; font-weight: 600';\n"
    "    msg.replaceChildren('Messaggio pronto: ', a, ' e premi invia.');\n"
    "    try { window.open(url, '_blank', 'noopener'); } catch (err) { /* popup bloccato: resta il link */ }",
)
for vecchio, nuovo in (
    ('<input name="nome"', '<input id="fNome" name="nome"'),
    ('<input type="radio" name="modo" value="Ritiro in pizzeria"', '<input id="fRitiro" type="radio" name="modo" value="Ritiro in pizzeria"'),
    ('<input type="radio" name="modo" value="Consegna a domicilio"', '<input id="fConsegna" type="radio" name="modo" value="Consegna a domicilio"'),
    ('<input name="indirizzo"', '<input id="fIndirizzo" name="indirizzo"'),
    ('<input name="note"', '<input id="fNote" name="note"'),
):
    html = sostituisci(html, vecchio, nuovo)

DESCRIZIONE = (
    "Sito dimostrativo di una pizzeria a legna inventata sotto l'Etna. Scorrendo passa la serata: "
    "quattro pizze sorgono dal vulcano come soli, con gli ingredienti che volano intorno, sopra un "
    "paesaggio notturno illustrato. Sotto ci sono menu, carrello e ordine pronto da mandare su "
    "WhatsApp, orari e indirizzo. Landing page animata allo scroll, stile poster."
)
titolo = re.search(r"<title>[^<]*</title>", html).group(0)
html = sostituisci(html, titolo, titolo + f'\n<meta name="claude:search" content="{DESCRIZIONE}">')

# Rimette nei campi quello che il visitatore aveva scritto se la pagina pubblicata si aggiorna
# (codice dato dalle regole delle pagine di Claude; nel file aperto col doppio clic non fa nulla).
HOT = """<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>"""
html = sostituisci(html, "</body>", HOT + "\n</body>")

if re.search(r'(src|href)="(img|css|js)/', html) or "img/pizze/" in html:
    raise SystemExit("È rimasto un collegamento a un file esterno: controlla.")

OUT.parent.mkdir(exist_ok=True)
OUT.write_text(html, encoding="utf-8")
print(f"Creato {OUT.relative_to(ROOT)}: {OUT.stat().st_size / 1e6:.1f} MB, {len(img)} immagini dentro")
