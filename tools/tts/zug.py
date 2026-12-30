"""Zugansagen in einem Atemzug („Springer nach Geh fünf“, ohne Komma) mit Annahmeprüfung je Aufnahme.

Gesprochen wird mit Nachsatz („… fünf. Gut so.“) und in der Pause dahinter abgeschnitten, damit das Modell den Auslaut zu Ende spricht.
Die Spracherkennung allein genügt nicht (sie rät fehlende Konsonanten): tor() prüft zusätzlich Stille nach dem Wort, Auslaut der Zahl,
Lücke zwischen Buchstabe und Zahl und die Länge des Buchstabens. Zeiten aus erzwungener Ausrichtung (torchaudio MMS_FA).
"""
import re
import numpy as np

SR = 24000
N = 240  # 10 ms
FIGUREN = ("Springer", "Läufer", "Turm", "Dame", "König", "Bauer")
LAUT = {"a": "Ah", "b": "Beh", "c": "Zeh", "d": "Deh", "e": "Eh", "f": "Eff", "g": "Geh", "h": "Hah"}
ALIGN = {"a": "a", "b": "be", "c": "ze", "d": "de", "e": "e", "f": "ef", "g": "ge", "h": "ha"}
ZAHL = ("eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht")
NACHSATZ = " Gut so."
MUSTER = re.compile(r"^(" + "|".join(FIGUREN) + r") (nach|schlägt) ([a-h])([1-8])\.$")
# Grenzwerte, an Benjamins gewählten Aufnahmen der Hörprobe geeicht (30.12.)
GRENZE = {"stille": -60, "reib": {1: 30, 5: 30, 6: 30, 8: 20}, "abfall": 60, "luecke": 40, "buchstabe": 280}


def teile(ansage):
    """„Dame schlägt f5.“ -> (Figur, Verb, Linie, Reihe als Zahl) oder None."""
    m = MUSTER.match(ansage)
    return (m[1], m[2], m[3], int(m[4])) if m else None


def modelltext(ansage, nachsatz=NACHSATZ):
    fig, verb, l, r = teile(ansage)
    return f"{fig} {verb} {LAUT[l]} {ZAHL[r - 1]}.{nachsatz}"


def pegel(x):
    """Pegel je 10 ms in dB, relativ zum lautesten Fenster."""
    f = x[:len(x) // N * N].reshape(-1, N)
    r = 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-7)
    return r - r.max(), f


def woerter(x, text, modell):
    """[(Anfang, Ende) in ms] je Wort; modell = (MMS_FA-Modell, Tokenizer, Aligner)."""
    import torch, torchaudio
    m, tok, aligner = modell
    rom = re.sub(r"[^a-z ]", "", text.lower().replace("ä", "a").replace("ö", "o").replace("ü", "u").replace("ß", "ss"))
    w = torchaudio.functional.resample(torch.from_numpy(x.copy())[None], SR, 16000).to("cuda")
    w = torch.nn.functional.pad(w, (1600, 1600))
    with torch.inference_mode():
        em, _ = m(w)
    je = w.shape[1] / em.shape[1] / 16
    return [(s[0].start * je - 100, s[-1].end * je - 100) for s in aligner(em[0], tok(rom.split()))]


def schneiden(x, ansage, modell, nachsatz=NACHSATZ):
    """Roh-Aufnahme mit Nachsatz -> (Ansage bis in die Pause, leisester Pegel in der Pause, Wortzeiten)."""
    fig, verb, l, r = teile(ansage)
    w = woerter(x, f"{fig} {verb} {ALIGN[l]} {ZAHL[r - 1]}{nachsatz}", modell)
    if not nachsatz:
        p, _ = pegel(x)
        laut = np.where(p > -45)[0][-1]
        return x, float(p[laut:].min()), w
    p, _ = pegel(x)
    zahl_an, danach = w[3][0], w[4][0]
    # längste leise Strecke (-40 dB) zwischen Zahlbeginn und Nachsatz: das ist die Satzpause
    a, b = int(zahl_an / 10) + 5, min(len(p), int(danach / 10) + 3)
    best, lauf, ende = 0, 0, b
    for i in range(a, b):
        lauf = lauf + 1 if p[i] < -40 else 0
        if lauf > best:
            best, ende = lauf, i + 1
    if not best:
        return x[:int(danach * SR / 1000)], 0.0, w
    stueck = p[ende - best:ende]
    return x[:(ende - 1) * N], float(stueck.min()), w


def masse(x, pause_min, w):
    """Messwerte der geschnittenen Aufnahme; w = Wortzeiten [Figur, Verb, Buchstabe, Zahl, …]."""
    p, f = pegel(x)
    spek = np.abs(np.fft.rfft(np.pad(f, ((0, 0), (0, 272))), axis=1)) ** 2
    hoch = spek[:, int(3500 / SR * 512):].sum(1) / (spek.sum(1) + 1e-12)
    bs, zs = w[2][0], w[3][0]
    a = max(0, int(zs / 10))
    if a >= len(p):
        a = len(p) - 1
    ende = np.where(p > -50)[0][-1]
    vokal = a + np.where(p[a:] > -12)[0]
    v = int(vokal[-1]) if len(vokal) else a
    luecke = lauf = 0
    for i in range(max(0, int(bs / 10)), min(len(p), a + 3)):
        lauf = lauf + 1 if p[i] < -32 else 0
        luecke = max(luecke, lauf)
    return {"stille": round(pause_min), "reib": int(sum(1 for i in range(v, ende + 1) if hoch[i] > .5 and p[i] > -50)) * 10,
            "abfall": int(ende - v) * 10, "luecke": luecke * 10, "buchstabe": int(max(0, zs - bs - luecke * 10))}


def verstanden(gehoert, ansage):
    """Figur, nach/schlägt und genau dieses Feld in der Abschrift."""
    fig, verb, l, r = teile(ansage)
    t = gehoert.lower()
    for i, z in enumerate(ZAHL):
        t = re.sub(r"\b" + z + r"\b", str(i + 1), t)
    name = {"eff": "f", "zeh": "c", "ze": "c", "deh": "d", "de": "d", "geh": "g", "ge": "g", "ah": "a", "eh": "e", "hah": "h", "ha": "h", "beh": "b", "be": "b"}
    felder = re.findall(r"(?<![a-zäöü])(eff|zeh|ze|deh|de|geh|ge|ah|eh|hah|ha|beh|be|[a-h])[\s\-,.]{0,3}([1-8])(?!\d)", t)
    return fig.lower() in t and verb in t and [(name.get(a, a), int(b)) for a, b in felder] == [(l, r)]


def tor(m, gehoert, ansage):
    """Gründe für die Ablehnung (leer = angenommen)."""
    r = teile(ansage)[3]
    nein = []
    if m["stille"] >= GRENZE["stille"]:
        nein.append("keine Stille danach")
    if r in GRENZE["reib"]:
        if m["reib"] < GRENZE["reib"][r]:
            nein.append("Auslaut fehlt")
    elif m["abfall"] < GRENZE["abfall"]:
        nein.append("bricht ab")
    if m["luecke"] >= GRENZE["luecke"]:
        nein.append("Loch")
    if m["buchstabe"] > GRENZE["buchstabe"]:
        nein.append("Buchstabe lang")
    if not verstanden(gehoert, ansage):
        nein.append("nicht verstanden")
    return nein


def sprich(worker, texte, outs, seed):
    """Wie Worker.run, aber ohne aussprache(): die setzt bei Zugansagen das Komma."""
    import json
    worker.p.stdin.write(json.dumps({"voice": "b", "texts": texte, "out": [str(o) for o in outs], "seed": seed,
                                     "max_tokens": int(12.5 * max(4, max(map(len, texte)) / 8 + 2))}) + "\n")
    worker.p.stdin.flush()
    r = json.loads(worker.p.stdout.readline())
    if not r["ok"]:
        raise RuntimeError(r["err"])


def aufnehmen(ansagen, seed, worker, wm, modell, ordner, nachsatz=NACHSATZ, stapel=16):
    """Je Ansage eine Aufnahme: sprechen, abschneiden, kodieren wie alle Clips, messen, abschreiben, prüfen."""
    import wave, serie
    erg = []
    for s in range(0, len(ansagen), stapel):
        teil = ansagen[s:s + stapel]
        outs = [ordner / f"{seed}_{s + i}.wav" for i in range(len(teil))]
        sprich(worker, [modelltext(a, nachsatz) for a in teil], outs, seed + s)
        for a, o in zip(teil, outs):
            with wave.open(str(o)) as f:
                x = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").astype("float32") / 32768
            y, pause_min, w = schneiden(x, a, modell, "" if not nachsatz.strip(" .…") else nachsatz)
            with wave.open(str(o), "wb") as f:
                f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
            m4a = o.with_name(o.stem + "_k.m4a")
            serie.kodieren(o, m4a)
            gehoert = " ".join(q.text.strip() for q in wm.transcribe(str(m4a), language="de", beam_size=5, vad_filter=False)[0])
            m = masse(y, pause_min, w)
            erg.append({"ansage": a, "seed": seed, "gehoert": gehoert, "datei": str(m4a), **m, "nein": tor(m, gehoert, a)})
    return erg


def rang(e):
    """Kleiner ist besser: angenommen vor abgelehnt, dann kurzer Buchstabe ohne Loch."""
    return (len(e["nein"]), e["buchstabe"] + e["luecke"])


def modelle():
    import torchaudio, faster_whisper, serie
    b = torchaudio.pipelines.MMS_FA
    return (serie.Worker(), faster_whisper.WhisperModel("Systran/faster-whisper-large-v3", device="cuda", compute_type="float16"),
            (b.get_model().to("cuda"), b.get_tokenizer(), b.get_aligner()))
