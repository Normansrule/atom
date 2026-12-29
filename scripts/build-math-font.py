#!/usr/bin/env python3
"""build-math-font.py STIXTwoMath-Regular.otf: cut the math font down to what the derivations use.

    pip install fonttools brotli
    curl -LO https://raw.githubusercontent.com/stipub/stixfonts/v2.13b171/fonts/static_otf/STIXTwoMath-Regular.otf
    python3 scripts/build-math-font.py STIXTwoMath-Regular.otf

Writes docs/assets/fonts/stix-math.woff2 and puts the same bytes into app/atom.html. The set is wider than
the pilot needs, so the seven derivations to come do not each change the font: letters, digits, Greek, the
operators of calculus, and the tall brackets and roots the MATH table builds from them.
With --check: every character in the app's derivations is in the shipped font, and the app holds those bytes.
"""
import base64, io, os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "docs", "assets", "fonts", "stix-math.woff2"); APP = os.path.join(HERE, "app", "atom.html")
FACE = re.compile(r'(@font-face\{font-family:"Atom Math";src:url\(data:font/woff2;base64,)([A-Za-z0-9+/=]*)(\))')
LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"; GREEK = "αβγδεζηθικλμνξοπρςστυφχψωΓΔΘΛΞΠΣΦΨΩϑϕϵ"
OTHER = "\u02c9\u22230123456789 +−-±∓×·⋅/=≠≈≡<>≤≥≪≫∝∼()[]{}|‖⟨⟩,.;:!′″∂∇∫∮∑∏√∞ℏℓ†°…⋯→←↔⇌⇒∈∉∘∗*⁡⁢⁣\u2061\u2062\u2063\u2009"
def italic(c):
    """the character a browser draws for a single letter in <mi>: the italic one from the math alphabets"""
    i = LATIN.find(c)
    if c == "h": return "ℎ"
    if i >= 0: return chr(0x1D434 + i)
    if "α" <= c <= "ω": return chr(0x1D6FC + ord(c) - ord("α"))
    return {"ϵ": "\U0001D716", "ϑ": "\U0001D717", "ϕ": "\U0001D719", "∂": "\U0001D715"}.get(c, chr(0x1D6E2 + ord(c) - ord("Α")) if "Α" <= c <= "Ω" else c)

def build(src):
    o = subset.Options(); o.flavor = "woff2"; o.layout_features = []; o.hinting = False; o.desubroutinize = False; o.glyph_names = False
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.notdef_outline = True
    f = TTFont(src); text = LATIN + GREEK + OTHER; f.recalcTimestamp = False
    s = subset.Subsetter(o); s.populate(text=text + "".join(italic(c) for c in LATIN + GREEK + "∂")); s.subset(f)
    b = io.BytesIO(); f.flavor = "woff2"; f.save(b); return b.getvalue()

def main():
    app = open(APP, encoding="utf-8").read()
    if "--check" in sys.argv:
        data = open(OUT, "rb").read(); m = FACE.search(app)
        if not m or base64.b64decode(m.group(2)) != data: sys.exit("app/atom.html does not hold docs/assets/fonts/stix-math.woff2")
        cmap = TTFont(io.BytesIO(data)).getBestCmap()
        block = app[app.index("/* ATOM-DERIVATIONS BEGIN */"):app.index("/* ATOM-DERIVATIONS END */")]
        need = set()
        for tag, attrs, s in re.findall(r"<(mi|mn|mo)([^>]*)>([^<]*)<", block):
            s = s.replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")
            need |= {italic(s)} if tag == "mi" and len(s) == 1 and "normal" not in attrs else set(s)
        gone = sorted(c for c in need if ord(c) not in cmap)
        if gone: sys.exit("the math font has no %s: add it in scripts/build-math-font.py" % " ".join("%s (U+%04X)" % (c, ord(c)) for c in gone))
        print("math font: %.1f KB, all %d characters the derivations use" % (len(data) / 1024, len(need))); return
    data = build([a for a in sys.argv[1:] if not a.startswith("-")][0])
    open(OUT, "wb").write(data)
    if not FACE.search(app): sys.exit("no Atom Math @font-face in app/atom.html")
    open(APP, "w", encoding="utf-8").write(FACE.sub(lambda m: m.group(1) + base64.b64encode(data).decode() + m.group(3), app, count=1))
    print("math font: %.1f KB, %d glyphs" % (len(data) / 1024, len(TTFont(io.BytesIO(data)).getGlyphOrder())))
main()
