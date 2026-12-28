"""Aussprache-Prüfung mit faster-whisper (large-v3, Deutsch). Läuft mit ~/parakeet_uv/.venv/bin/python.

  pruefen.py ref     Referenzkandidaten prüfen -> ref/pruefen.json
  pruefen.py klon    alle Satzkandidaten prüfen -> kand/pruefen.json, best.json, neu.txt (Ausreißer, WER > 0.15)
"""
import json, re, statistics, sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
from texte import SAETZE, sprechtext, kanon, fehlende_felder

OUT = HIER.parent.parent / ".cache" / "tts-probe"
REFTEXT = "Willkommen am Brett. Ich zeige dir heute, wie du deine Figuren sinnvoll entwickelst und dem Gegner keine Chance lässt."
SCHWELLE = 0.15


def wer(ref, hyp):
    r, h = kanon(ref), kanon(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)] / max(len(r), 1)


def main():
    from faster_whisper import WhisperModel
    modus = sys.argv[1]
    model = WhisperModel("Systran/faster-whisper-large-v3", device="cuda", compute_type="float16")

    def abschrift(p):
        segs, _ = model.transcribe(str(p), language="de", beam_size=5, vad_filter=False)
        return " ".join(s.text.strip() for s in segs)

    if modus == "ref":
        ziel = OUT / "ref" / "pruefen.json"
        erg = {}
        for p in sorted((OUT / "ref").glob("*.wav")):
            t = abschrift(p)
            erg[p.name] = {"text": t, "wer": round(wer(REFTEXT, t), 3)}
            print(p.name, erg[p.name], flush=True)
        ziel.write_text(json.dumps(erg, indent=1, ensure_ascii=False), encoding="utf-8")
        return

    kand = OUT / "kand"
    mess = json.loads((OUT / "messung.json").read_text()) if (OUT / "messung.json").exists() else {}
    ziel = kand / "pruefen.json"
    erg = json.loads(ziel.read_text(encoding="utf-8")) if ziel.exists() else {}
    for p in sorted(kand.glob("*.wav")):
        if p.name in erg:
            continue
        v, n, _ = p.stem.split("_")
        spoken = sprechtext(SAETZE[int(n) - 1])
        t = abschrift(p)
        erg[p.name] = {"text": t, "wer": round(wer(spoken, t), 3)}
        print(p.name, erg[p.name], flush=True)
    for name, e in erg.items():
        soll = sprechtext(SAETZE[int(name.split("_")[1]) - 1])
        e["wer"] = round(wer(soll, e["text"]), 3)
        if fehlende_felder(soll, e["text"]):  # zusammengezogener Feldname fällt durch
            e["wer"] = max(e["wer"], SCHWELLE + 0.01)
    ziel.write_text(json.dumps(erg, indent=1, ensure_ascii=False), encoding="utf-8")

    best, neu = {}, []
    gruppen = {}
    for name, e in erg.items():
        v, n, _ = Path(name).stem.split("_")
        gruppen.setdefault(f"{v}:{n}", []).append((name, e["wer"], mess.get(name, {}).get("sek", 0)))
    for key, cs in gruppen.items():
        med = statistics.median(c[2] for c in cs)
        cs.sort(key=lambda c: (round(c[1], 2), abs(c[2] - med)))
        best[key] = cs[0][0]
        if cs[0][1] > SCHWELLE:
            neu.append(key)
    (OUT / "best.json").write_text(json.dumps(best, indent=1))
    (OUT / "neu.txt").write_text(",".join(sorted(neu)))
    print("Ausreißer (beste WER > %.2f):" % SCHWELLE, sorted(neu))


if __name__ == "__main__":
    main()
