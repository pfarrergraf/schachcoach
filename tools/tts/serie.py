"""Serienerzeugung der Trainerstimme mit Qwen3-TTS (Stimmklon) + Whisper-Prüfung je Clip.

  serie.py <stimme b|c> [--batch 16] [--limit N] [--versuche 3]
  serie.py <stimme> --nachbessern     auffällige Clips (verschliffene Feldnamen) mit anderer Schreibung neu sprechen
  --nur DATEI                         nur die Clips mit den Hashes aus DATEI (durch Leerraum getrennt); gilt für beide Läufe

Läuft mit ~/parakeet_uv/.venv/bin/python (faster-whisper), startet qwen_worker.py im Qwen-Venv als Unterprozess.
Fortsetzbar: fertige Clips (<cache>/<stimme>/m4a/<hash>.m4a) werden übersprungen. Protokoll: <cache>/log.jsonl.
Eingabe <cache>/texte.json (Paket -> Hash -> gesprochener Text der App) und roh.json (Hash -> Originaltext) aus
`node tools/stimme.mjs texte.json roh.json`. Ausgabe je Clip: eigenständige M4A (AAC-LC, mono, 24 kHz, 36 kbit/s, -18 LUFS).
"""
import json, math, os, re, shutil, subprocess, sys, time, wave
from pathlib import Path
import numpy as np

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
from texte import sprech_app, kanon, aussprache, fehlende_felder, ZUGANSAGE

WURZEL = HIER.parent.parent
CACHE = Path(os.environ.get("TTS_CACHE", next((p / ".cache" for p in (WURZEL, WURZEL.parent.parent) if (p / ".cache" / "tts-serie").exists()), WURZEL / ".cache")))  # <Repo>/.cache (Worktree: gemeinsamer Cache im Hauptrepo)
SERIE = CACHE / "tts-serie"
PROBE = CACHE / "tts-probe"
QWEN_PY = os.path.expanduser("~/qwen3_tts/.venv/bin/python")
SCHWELLE = 0.15
ROH = Path(os.path.expanduser("~/.cache/schach-tts"))  # Zwischendateien auf ext4: auf /mnt/c blieb ffmpeg wiederholt hängen
BITRATE = "36k"
SPITZE = -1.0  # höchste Spitze eines Clips in dB


def lev(r, h):
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)]


def wer(ref, hyp):
    """Wortfehlerrate (Lautnamen und Ziffern vereinheitlicht). Bei kurzen Clips (bis 4 Wörter) gilt die Zeichenfehlerrate
    ohne Leerzeichen, wenn sie besser ist: "Damengambit" gegen "Damen Gambit" ist kein Fehler."""
    r, h = kanon(ref), kanon(hyp)
    w = lev(r, h) / max(len(r), 1)
    if len(r) <= 4:
        rs, hs = "".join(r), "".join(h)
        w = min(w, lev(rs, hs) / max(len(rs), 1))
    return w


def dauer_ok(sek, zeichen):
    return 0.3 + 0.03 * zeichen <= sek <= 1.5 + 0.13 * zeichen


PAUSE_MS = 120  # Zugansage "…, Zeh, fünf.": so lang muss die längste Sprechpause sein (zusammengezogen: meist unter 100 ms)


def pause_ms(wav):
    """Längste leise Strecke (25 dB unter Spitze) innerhalb des Gesprochenen."""
    with wave.open(str(wav)) as f:
        x, n = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").astype("float32"), f.getframerate() // 100
    r = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n + 1, n)])
    laut = r > r.max() * 10 ** (-25 / 20)
    i = np.where(laut)[0]
    best = lauf = 0
    for q in laut[i[0]:i[-1] + 1] if len(i) else []:
        lauf = 0 if q else lauf + 1
        best = max(best, lauf)
    return best * 10


def feldfehler(ref, hyp, wav):
    """Fehlende/zusammengezogene Feldnamen laut Abschrift; bei Zugansagen zusätzlich die Pause vor der Ziffer."""
    n = fehlende_felder(ref, hyp)
    if re.match(ZUGANSAGE, ref) and pause_ms(wav) < PAUSE_MS:
        n += 1
    return n


def zuschnitt(roh):
    """Schneidet die Stille relativ zur Spitze: vorn knapp (-45 dB, 20 ms Vorlauf), hinten erst unter -60 dB mit 80 ms Nachlauf und 18 ms
    Ausblenden, dahinter 40 ms echte Stille. So bleiben leise Auslaute (f, s, t) erhalten; eine feste Schwelle schnitt sie ab."""
    with wave.open(str(roh)) as f:
        sr = f.getframerate()
        x = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").astype("float32")
    n = sr // 100
    r = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n + 1, n)])
    if len(r) and r.max() > 0:
        vorn, hinten = np.where(r > r.max() * 10 ** (-45 / 20))[0][0], np.where(r > r.max() * 10 ** (-60 / 20))[0][-1]
        x = x[max(0, vorn * n - 2 * n):min(len(x), (hinten + 1) * n + 8 * n)].copy()
        aus, ein = min(len(x), sr * 18 // 1000), min(len(x), sr * 5 // 1000)
        x[len(x) - aus:] *= np.linspace(1, 0, aus, dtype="float32")
        x[:ein] *= np.linspace(0, 1, ein, dtype="float32")
        x = np.concatenate([x, np.zeros(sr * 4 // 100, dtype="float32")])
    ziel = roh.with_suffix(".zu.wav")
    with wave.open(str(ziel), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(x.astype("<i2").tobytes())
    return ziel


def ffmpeg(args, **kw):
    """ffmpeg mit Zeitgrenze: ein Lauf hing einmal reglos (0 % CPU) und hielt die ganze Serie an."""
    for versuch in range(4):
        try:
            return subprocess.run(["ffmpeg", "-nostdin", *args], timeout=60, **kw)
        except subprocess.TimeoutExpired:
            print("ffmpeg hing, neuer Versuch", flush=True)
    raise RuntimeError("ffmpeg hängt dauerhaft")


def kodieren(roh, ziel):
    """Zuschnitt (zuschnitt()), zweistufiges loudnorm (-18 LUFS, TP -2), AAC-LC in MP4 (faststart, ohne Metadaten)."""
    zu = zuschnitt(roh)
    m = ffmpeg(["-hide_banner", "-y", "-i", str(zu), "-af", "loudnorm=I=-18:TP=-2:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    try:
        j = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", m.stderr, re.S).group(0))
        vals = [float(j[k]) for k in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")]
        if not all(math.isfinite(v) for v in vals):
            raise ValueError
        ln = (f"loudnorm=I=-18:TP=-2:LRA=11:measured_I={vals[0]}:measured_TP={vals[1]}:measured_LRA={vals[2]}:"
              f"measured_thresh={vals[3]}:offset={vals[4]}:linear=true")
    except Exception:  # zu kurz zum Messen: einstufig
        ln = "loudnorm=I=-18:TP=-2:LRA=11"
    tmp = roh.with_suffix(".m4a")
    leiser = 0.0
    for _ in range(5):  # AAC schwingt über den Begrenzer hinaus: bis die Spitze höchstens SPITZE ist, leiser kodieren
        ffmpeg(["-loglevel", "error", "-y", "-i", str(zu), "-af", ln + ",alimiter=limit=0.79:level=disabled,volume=" + f"{-leiser:.2f}dB", "-ar", "24000", "-ac", "1",
                        "-c:a", "aac", "-b:a", BITRATE, "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-movflags", "+faststart", str(tmp)], check=True)
        m = ffmpeg(["-hide_banner", "-i", str(tmp), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
        spitze = float(re.search(r"max_volume: (-?[\d.]+) dB", m).group(1))
        if spitze <= SPITZE:
            break
        leiser += spitze - SPITZE + 0.3
    teil = ziel.with_suffix(".teil")
    shutil.copyfile(tmp, teil); os.replace(teil, ziel); tmp.unlink(); zu.unlink()


class Worker:
    def __init__(self):
        self.log = open(SERIE / "worker.log", "a")
        self.p = subprocess.Popen([QWEN_PY, str(HIER / "qwen_worker.py"), str(PROBE)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=self.log, text=True, bufsize=1)
        r = json.loads(self.p.stdout.readline())
        assert r.get("bereit"), r

    def run(self, voice, texts, out, seed):
        texts = [aussprache(t) for t in texts]
        mx = int(12.5 * min(40, max(4, max(len(t) for t in texts) / 8 + 2)))
        self.p.stdin.write(json.dumps({"voice": voice, "texts": texts, "out": [str(o) for o in out], "seed": seed, "max_tokens": mx}) + "\n")
        self.p.stdin.flush()
        line = self.p.stdout.readline()
        if not line:
            raise RuntimeError("Qwen-Worker beendet")
        return json.loads(line)

    def close(self):
        try:
            self.p.stdin.close(); self.p.wait(30)
        except Exception:
            self.p.kill()


def stapelgroesse(zeichen, basis):
    return max(2, basis if zeichen < 80 else basis // 2 if zeichen < 160 else basis // 4)


def genau(ref, hyp):
    """Zeichenfehlerrate ohne Leerzeichen: findet verschliffene Feldnamen, übersieht reine Worttrennung."""
    r, h = "".join(kanon(ref)), "".join(kanon(hyp))
    return lev(r, h) / max(len(r), 1)


SPRICH = {"Beh": ("Beh", "B", "Bee"), "Zeh": ("Zeh", "C", "Zee"), "Deh": ("Deh", "D", "Dee"), "Geh": ("Geh", "G", "Gee"),
          "Ah": ("Ah", "A", "Aah"), "Eh": ("Eh", "E", "Ehh"), "Hah": ("Hah", "H", "Haa"), "Eff": ("Eff", "F", "Ef")}


def schreibweise(t, i):
    """Modelltext (nach aussprache()) mit anderer Schreibung der Feldbuchstaben (i = 0 bis 2): „Beh drei“, „B drei“, „Bee drei“."""
    return re.sub(r"\b(Beh|Zeh|Deh|Geh|Ah|Eh|Hah|Eff)(?=,? (?:eins|zwei|drei|vier|fünf|sechs|sieben|acht)\b)", lambda m: SPRICH[m[1]][i], t)


def nachbessern(voice, grenze=0.1, runden=6, nur=None):
    """Auffällige Clips neu sprechen (Zugansagen schon ab 0,03, sonst ab `grenze`), bester Versuch ersetzt den alten nur, wenn er besser ist."""
    texte = json.loads((SERIE / "texte.json").read_text(encoding="utf-8"))
    alt = {}
    for z in (SERIE / "log.jsonl").read_text(encoding="utf-8").splitlines():
        x = json.loads(z)
        if x["stimme"] == voice:
            alt[x["hash"]] = x
    todo = {}
    for p, l in texte.items():
        for h in l:
            if h in alt and (nur is None or h in nur):
                fehlt = fehlende_felder(alt[h]["text"], alt[h]["gehoert"])
                e = genau(alt[h]["text"], alt[h]["gehoert"]) + fehlt
                if fehlt or e > (0.03 if p == "zuege" else grenze):
                    todo[h] = e
    print(f"Nachbessern {voice}: {len(todo)} Clips", flush=True)
    if not todo:
        return
    import faster_whisper
    wm = faster_whisper.WhisperModel("Systran/faster-whisper-large-v3", device="cuda", compute_type="float16")
    raw = ROH / (voice + "-nach")
    raw.mkdir(parents=True, exist_ok=True)
    w = Worker()
    besser = 0
    offen, best = sorted(todo, key=lambda h: len(alt[h]["text"])), {}
    try:
        for runde in range(runden):
            for i in range(0, len(offen), 12):
                teil = offen[i:i + 12]
                outs = [raw / f"{h}_{runde}.wav" for h in teil]
                r = w.run(voice, [schreibweise(aussprache(alt[h]["text"]), runde % 3) for h in teil], outs, 4000 + 97 * runde + i)
                if not r["ok"]:
                    raise RuntimeError(r["err"])
                for h, o, sek in zip(teil, outs, r["sek"]):
                    segs, _ = wm.transcribe(str(o), language="de", beam_size=5, vad_filter=False)
                    t = " ".join(q.text.strip() for q in segs)
                    e = genau(alt[h]["text"], t) + feldfehler(alt[h]["text"], t, o) + (0 if dauer_ok(sek, len(alt[h]["text"])) else 1)
                    if e < best.get(h, (todo[h],))[0]:
                        best[h] = (e, o, t, sek, runde)
            offen = [h for h in offen if best.get(h, (1,))[0] > 0]
            print(f"Runde {runde + 1}: noch {len(offen)} nicht fehlerfrei", flush=True)
        with open(SERIE / "log.jsonl", "a", encoding="utf-8") as logf:
            for h, (e, o, t, sek, runde) in best.items():
                ziel = SERIE / voice / "m4a" / f"{h}.m4a"
                kodieren(o, ziel)
                besser += 1
                logf.write(json.dumps({"stimme": voice, "hash": h, "text": alt[h]["text"], "gehoert": t, "wer": round(wer(alt[h]["text"], t), 3), "versuche": runde + 1, "sek": sek,
                                       "bytes": ziel.stat().st_size, "ausreisser": False, "nach": True}, ensure_ascii=False) + "\n")
    finally:
        w.close()
    print(f"FERTIG Nachbessern {voice}: {besser} von {len(todo)} verbessert", flush=True)


def main():
    a = sys.argv[1:]
    voice = a[0]
    nur = set(Path(a[a.index("--nur") + 1]).read_text(encoding="utf-8").split()) if "--nur" in a else None
    if "--nachbessern" in a:
        return nachbessern(voice, nur=nur)
    basis = int(a[a.index("--batch") + 1]) if "--batch" in a else 16
    limit = int(a[a.index("--limit") + 1]) if "--limit" in a else None
    versuche = int(a[a.index("--versuche") + 1]) if "--versuche" in a else 3
    texte = json.loads((SERIE / "texte.json").read_text(encoding="utf-8"))
    roh = json.loads((SERIE / "roh.json").read_text(encoding="utf-8"))
    vd = SERIE / voice
    raw = ROH / voice
    raw.mkdir(parents=True, exist_ok=True); (vd / "m4a").mkdir(parents=True, exist_ok=True)
    for f in raw.glob("*"):  # Reste eines abgebrochenen Laufs
        f.unlink()
    clips = {h: sprech_app(roh[h]) for p in texte.values() for h in p if nur is None or h in nur}
    todo = sorted((h for h in clips if not (vd / "m4a" / f"{h}.m4a").exists()), key=lambda h: (len(clips[h]), h))
    if limit:
        todo = todo[:limit]
    print(f"{voice}: {len(clips)} Clips, {len(todo)} offen", flush=True)
    if not todo:
        return
    import faster_whisper
    wm = faster_whisper.WhisperModel("Systran/faster-whisper-large-v3", device="cuda", compute_type="float16")

    def abschrift(p):
        segs, _ = wm.transcribe(str(p), language="de", beam_size=5, vad_filter=False)
        return " ".join(s.text.strip() for s in segs)

    w = Worker()
    logf = open(SERIE / "log.jsonl", "a", encoding="utf-8")
    t0, fertig, audio_sek, schlecht = time.time(), 0, 0.0, 0
    try:
        i = 0
        while i < len(todo):
            n = stapelgroesse(len(clips[todo[i]]), basis)
            # Stapel aus ähnlich langen Clips
            batch = todo[i:i + n]
            i += n
            best = {h: None for h in batch}  # (rang, wav, text, sek, wer); rang zählt Feldfehler voll
            nv = {}
            offen = list(batch)
            for versuch in range(versuche):
                if not offen:
                    break
                outs = [raw / f"{h}_{versuch}.wav" for h in offen]
                seed = int(time.time()) % 100000 + 7919 * versuch
                r = w.run(voice, [clips[h] for h in offen], outs, seed)
                if not r["ok"]:
                    print("Worker-Fehler:", r["err"], flush=True)
                    if len(offen) > 1:  # halbieren
                        h2 = len(offen) // 2
                        sek = []
                        for part in (offen[:h2], offen[h2:]):
                            rr = w.run(voice, [clips[h] for h in part], [raw / f"{h}_{versuch}.wav" for h in part], seed + 1)
                            if not rr["ok"]:
                                raise RuntimeError(rr["err"])
                            sek += rr["sek"]
                        r = {"ok": True, "sek": sek}
                    else:
                        raise RuntimeError(r["err"])
                neu = []
                for h, o, sek in zip(offen, outs, r["sek"]):
                    t = abschrift(o)
                    e = wer(clips[h], t)
                    fehlt = feldfehler(clips[h], t, o)
                    gut = not fehlt and e <= SCHWELLE and dauer_ok(sek, len(clips[h]))
                    if not gut and e <= SCHWELLE:
                        e = max(e, SCHWELLE + 0.01)  # Dauer unplausibel oder Feldname verschliffen
                    if best[h] is None or fehlt + e < best[h][0]:
                        best[h] = (fehlt + e, o, t, sek, e)
                    if not gut:
                        neu.append(h)
                    nv[h] = versuch + 1
                offen = neu
            for h in batch:
                _, o, t, sek, e = best[h]
                ziel = vd / "m4a" / f"{h}.m4a"
                try:
                    kodieren(o, ziel)
                except (RuntimeError, subprocess.CalledProcessError) as x:  # Clip bleibt offen, nächster Lauf holt ihn nach
                    print("nicht kodiert:", h, x, flush=True)
                    continue
                for f in raw.glob(f"{h}_*.wav"):
                    f.unlink()
                fertig += 1; audio_sek += sek; schlecht += e > SCHWELLE
                logf.write(json.dumps({"stimme": voice, "hash": h, "text": clips[h], "gehoert": t, "wer": round(e, 3), "versuche": nv[h], "sek": sek,
                                       "bytes": ziel.stat().st_size, "ausreisser": e > SCHWELLE}, ensure_ascii=False) + "\n")
            logf.flush()
            dt = time.time() - t0
            print(f"{voice} {fertig}/{len(todo)} Clips, {audio_sek/60:.1f} min Audio, {dt/60:.1f} min, Ausreißer {schlecht}, Rest ~{dt/fertig*(len(todo)-fertig)/60:.0f} min", flush=True)
    finally:
        w.close()


if __name__ == "__main__":
    main()
