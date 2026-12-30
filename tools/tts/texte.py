"""Probesätze und Umsetzung von Schachnotation in Sprechtext (nur Standardbibliothek).

Ausgangspunkt ist speak() in explain.js ("Sf3" -> "Springer f 3"). Fürs TTS besser:
Ziffern als Wörter ("drei"), Buchstaben als Lautnamen ("eff", "de", "ge"), Rochade und "schlägt" ausgeschrieben.
"""
import re
from collections import Counter

SAETZE = [
    "Du hast Weiß. Womit nimmst du dir sofort Raum in der Mitte und öffnest zugleich Dame und Läufer?",
    "Achtung, hier wartet eine Falle. Der Bauer e5 lacht dich an. Was spielst du?",
    "Sf3. Entwicklung mit Drohung: Schwarz muss sich um e5 kümmern.",
    "Da ist die Falle. Die Dame greift e5 und g2 gleichzeitig an. Sieh, wohin das führt.",
    "Richtig! Gabel: Eine Figur greift zwei Ziele zugleich an.",
    "Merke dir den Plan, nicht nur die Züge: Sbd2, Sf1, Sg3, dann d4 im richtigen Moment.",
]

FIGUR = {"S": "Springer", "L": "Läufer", "T": "Turm", "D": "Dame", "K": "König"}
ZAHL = {"1": "eins", "2": "zwei", "3": "drei", "4": "vier", "5": "fünf", "6": "sechs", "7": "sieben", "8": "acht"}
LAUT = {"a": "a", "b": "be", "c": "ze", "d": "de", "e": "e", "f": "eff", "g": "ge", "h": "ha"}


def sprechtext(t, buchstaben="laut"):
    """buchstaben: 'laut' = Lautnamen (be, de, eff), 'roh' = Buchstabe unverändert."""
    b = (lambda c: LAUT[c]) if buchstaben == "laut" else (lambda c: c)
    t = re.sub(r"\bBei (?:0-0-0|O-O-O)\b", "Bei der langen Rochade", t)
    t = re.sub(r"\bBei (?:0-0|O-O)\b", "Bei der kurzen Rochade", t)
    t = re.sub(r"\b([a-h][18])([DTLS])(?![a-z0-9])", lambda m: f"{m[1]} {FIGUR[m[2]]}", t)  # Umwandlung ohne "=": "e8D"
    t = re.sub(r"0-0-0|O-O-O", "lange Rochade", t)
    t = re.sub(r"0-0|O-O", "kurze Rochade", t)

    def zug(m):
        fig, von, x, f, r = m.groups()
        s = FIGUR[fig]
        if von:
            s += " " + (b(von) if von in LAUT else ZAHL[von])
        s += " schlägt" if x else ""
        return f"{s} {b(f)} {ZAHL[r]}"

    t = re.sub(r"\b([SLTDK])([a-h1-8])?(x)?([a-h])([1-8])\b", zug, t)
    t = re.sub(r"\b([a-h])x([a-h])([1-8])\b", lambda m: f"{b(m[1])} schlägt {b(m[2])} {ZAHL[m[3]]}", t)
    t = re.sub(r"=D", " wird Dame", t)
    t = t.replace("=S", " wird Springer")
    t = t.replace("+", " Schach").replace("#", " matt")
    t = re.sub(r"\b([a-h])([1-8])\b", lambda m: f"{b(m[1])} {ZAHL[m[2]]}", t)
    return t


# Feldnamen: gesprochener Buchstabenname, sonst verschmelzen Buchstabe und Ziffer ("ze fünf" klang wie "Zippe")
NAME = {"be": "Beh", "ze": "Zeh", "de": "Deh", "ge": "Geh", "a": "Ah", "e": "Eh", "ha": "Hah", "eff": "Eff"}
_ZAHLWORT = "(?:eins|zwei|drei|vier|fünf|sechs|sieben|acht)"
_FELD = r"\b(be|ze|de|ge|a|e|ha|eff) (?=" + _ZAHLWORT + r"\b)"
ZUGANSAGE = r"^((?:Springer|Läufer|Turm|Dame|König|Bauer) (?:nach|schlägt) )(be|ze|de|ge|a|e|ha|eff) (" + _ZAHLWORT + r"\.)$"

# Aussprachehilfen nur für das Modell (Muster, Ersatz). Prüftext, Protokoll und Clip-Schlüssel behalten die richtige Schreibung.
AUSSPRACHE = [
    (ZUGANSAGE, lambda m: f"{m[1]}{NAME[m[2]]}, {m[3]}"),  # Zugansage allein: hörbare Pause zwischen Buchstabe und Ziffer
    # Bauernschlag: Pause nach dem Linienbuchstaben, sonst "beschlägt", "geschlägt" (16/16 getrennt gehört)
    (r"\b(be|ze|de|ge|a|e|eff|ha) schlägt\b", lambda m: NAME[m[1]] + ", schlägt"),
    (r"\b(be|ze|de|ge|a|e|eff|ha)-(?=Linie|Bauer)", lambda m: NAME[m[1]] + "-"),  # „b-Linie“, „h-Bauern“: sonst „Belinie“, „Habauern“
    (_FELD, lambda m: NAME[m[1]] + " "),  # im Satz ohne Komma, damit der Satz nicht zerhackt wird
    # Eigennamen (je an Probeclips gewählt, 29.12.2026); Schlüssel und Anzeige bleiben unverändert
    (r"\bNajdorf", "Neidorf"),
    (r"\bEnglund", "Eng Lunt"),  # sonst "England"
    (r"\b(?:Njeschmetdinow|Nyezhmetdinov)", "Neschmetdinoff"),
    (r"\bChebanenko", "Tschebanenko"),
    (r"\bBenkö", "Ben-kö"),  # sonst "Benke"
    (r"([Mm])att(?!h)", r"\1atth"),  # "Matt" am Satzanfang liest Qwen3-TTS englisch ("Mät"); "Matth" (wie Matthias) bleibt beim a
]


def aussprache(t):
    """Letzter Schritt vor dem Sprachmodell: AUSSPRACHE anwenden."""
    for muster, ersatz in AUSSPRACHE:
        t = re.sub(muster, ersatz, t)
    return t


def fehlende_felder(ref, hyp):
    """Anzahl der Feldnamen aus ref, die in der Abschrift hyp nicht als Buchstabe + Ziffer getrennt und richtig stehen."""
    def felder(t):
        w = kanon(t)
        return Counter((a, b) for a, b in zip(w, w[1:]) if a in "abcdefgh" and len(a) == 1 and b in ZIFFERN.values())
    hyp = re.sub(r"(?i)([a-h]\s?[1-8])(?=[a-h]\s?[1-8])", r"\1 ", hyp)  # Diagonalen: Whisper schreibt "C8H3"
    return sum((felder(ref) - felder(hyp)).values())


# Zur Prüfung: Lautnamen und Buchstaben auf eine Form bringen, Ziffern als Wörter
KANON = {"eff": "f", "ef": "f", "be": "b", "bee": "b", "beh": "b", "ze": "c", "zee": "c", "zeh": "c", "de": "d", "dee": "d", "deh": "d",
         "ge": "g", "geh": "g", "ha": "h", "hah": "h", "haa": "h", "eh": "e", "ah": "a"}
ZIFFERN = {"1": "eins", "2": "zwei", "3": "drei", "4": "vier", "5": "fünf", "6": "sechs", "7": "sieben", "8": "acht"}


def kanon(t):
    t = t.lower().replace("ß", "ss")
    t = re.sub(r"\b([a-h])\s?([1-8])\b", lambda m: f"{m[1]} {ZIFFERN[m[2]]}", t)
    t = re.sub(r"\b([a-h])([a-h])\s?([1-8])\b", lambda m: f"{m[1]} {m[2]} {ZIFFERN[m[3]]}", t)
    t = re.sub(r"(\d),(\d)", r"\1 komma \2", t)
    t = re.sub(r"[^\wäöü ]+", " ", t)
    t = re.sub(r"\d+", lambda m: zahl(int(m[0])), t)
    return [KANON.get(w, w) for w in t.split()]


def silben(t):
    return len(re.findall(r"[aeiouäöüy]+", t.lower()))


if __name__ == "__main__":
    for s in SAETZE:
        print(sprechtext(s))


EINER = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf",
         "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"]
ZEHNER = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"]


def zahl(n):
    """Ganzzahl als deutsches Wort (0 bis 9999; 1100 bis 1999 als Jahreszahl: neunzehnhundertachtundfünfzig)."""
    if n < 20:
        return EINER[n]
    if n < 100:
        e, z = n % 10, n // 10
        return (EINER[e].replace("eins", "ein") + "und" if e else "") + ZEHNER[z]
    if n < 1000:
        h, r = divmod(n, 100)
        return EINER[h].replace("eins", "ein") + "hundert" + (zahl(r) if r else "")
    if 1100 <= n < 2000:
        h, r = divmod(n, 100)
        return zahl(h) + "hundert" + (zahl(r) if r else "")
    t, r = divmod(n, 1000)
    return EINER[t].replace("eins", "ein") + "tausend" + (zahl(r) if r else "")


def sprech_app(roh):
    """Sprechtext für das Modell aus dem Originaltext der App (Schlüssel bleibt hash(norm(roh)))."""
    t = re.sub(r"\b\d+\.(\.\.)?(?=[SLTDKa-h0])", "", roh)  # Zugnummern wie speak()
    t = t.replace("...", "").replace(" %", " Prozent")
    t = re.sub(r"(?<![^\W\d_])(?<!\d)([a-h])(?![^\W\d_]|\d|\.)", lambda m: LAUT[m[1]], t)  # einzelner Buchstabe
    t = sprechtext(t)
    t = re.sub(r"(\d+),(\d+)", lambda m: zahl(int(m[1])) + " Komma " + " ".join(zahl(int(c)) for c in m[2]), t)  # 0,3 Bauern
    t = re.sub(r"(?<![\d,.])\d+(?![\d])", lambda m: zahl(int(m[0])), t)
    return re.sub(r"\s+", " ", t).strip()
