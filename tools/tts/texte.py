"""Probesätze und Umsetzung von Schachnotation in Sprechtext (nur Standardbibliothek).

Ausgangspunkt ist speak() in explain.js ("Sf3" -> "Springer f 3"). Fürs TTS besser:
Ziffern als Wörter ("drei"), Buchstaben als Lautnamen ("eff", "de", "ge"), Rochade und "schlägt" ausgeschrieben.
"""
import re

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


# Zur Prüfung: Lautnamen und Buchstaben auf eine Form bringen, Ziffern als Wörter
KANON = {"eff": "f", "ef": "f", "be": "b", "bee": "b", "beh": "b", "ze": "c", "zee": "c", "zeh": "c", "de": "d", "dee": "d", "deh": "d",
         "ge": "g", "geh": "g", "ha": "h", "eh": "e", "ah": "a"}
ZIFFERN = {"1": "eins", "2": "zwei", "3": "drei", "4": "vier", "5": "fünf", "6": "sechs", "7": "sieben", "8": "acht"}


def kanon(t):
    t = t.lower().replace("ß", "ss")
    t = re.sub(r"\b([a-h])\s?([1-8])\b", lambda m: f"{m[1]} {ZIFFERN[m[2]]}", t)
    t = re.sub(r"\b([a-h])([a-h])\s?([1-8])\b", lambda m: f"{m[1]} {m[2]} {ZIFFERN[m[3]]}", t)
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
    t = re.sub(r"(?<![\d,.])\d+(?![\d])", lambda m: zahl(int(m[0])), t)
    return re.sub(r"\s+", " ", t).strip()
