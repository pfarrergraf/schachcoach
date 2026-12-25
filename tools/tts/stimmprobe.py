"""Stimmprobe Schachtrainer mit Qwen3-TTS (VoiceDesign -> Referenz -> Klon per Base). Läuft mit ~/qwen3_tts/.venv/bin/python.

  stimmprobe.py ref [stimmen]            Referenzkandidaten per VoiceDesign (GPU)
  stimmprobe.py waehle                   beste Referenz je Stimme (nach pruefen.py ref) -> stimmen.json
  stimmprobe.py klon [--k 3] [--nur a:3,b:6] [--buchstaben laut|roh]   Sätze per Klon (GPU), K Kandidaten je Satz
  stimmprobe.py messen                   F0 und Dauer aller Kandidaten (CPU)
  stimmprobe.py export                   beste Kandidaten (nach pruefen.py klon) -> MP3 und M4A, Größen
Ausgaben: <repo>/.cache/tts-probe/
"""
import json, subprocess, sys, time, wave
from pathlib import Path
import numpy as np

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
from texte import SAETZE, sprechtext, silben

OUT = HIER.parent.parent / ".cache" / "tts-probe"
REF, KAND, FINAL = OUT / "ref", OUT / "kand", OUT / "final"
for d in (REF, KAND, FINAL):
    d.mkdir(parents=True, exist_ok=True)

REFTEXT = "Willkommen am Brett. Ich zeige dir heute, wie du deine Figuren sinnvoll entwickelst und dem Gegner keine Chance lässt."
STIMMEN = {
    "a": "An elderly German man around 65, a warm, slightly husky and low voice, calm and unhurried, friendly but firm, "
         "clear standard High German, like an experienced chess coach explaining at the board.",
    "b": "A German man around 50 with a sonorous baritone voice, clear and articulate, motivating and encouraging like a good teacher, "
         "medium pace, clear standard High German.",
    "c": "An elderly German gentleman around 70, a soft, gentle, patient and fatherly voice, slow pace, warm tone, "
         "clear standard High German.",
    "d": "A German man around 60 with a deep, warm, calm voice, kind and reassuring, relaxed steady pace, clear standard High German, "
         "no accent, like a patient grandfather teaching chess.",
}
ZIEL_F0 = (75, 170)


def wav_schreiben(pfad, daten, sr):
    x = np.clip(np.asarray(daten, dtype="float32"), -1, 1)
    tmp = pfad.with_suffix(".roh.wav")
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype("<i2").tobytes())
    flt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
           "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,loudnorm=I=-18:TP=-2:LRA=11")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-af", flt, "-ar", "24000", "-ac", "1", str(pfad)], check=True)
    tmp.unlink()


def lies(pfad):
    import soundfile as sf
    x, sr = sf.read(str(pfad), dtype="float32")
    return x, sr


def f0(x, sr, lo=60, hi=300):
    import librosa
    y = librosa.resample(np.asarray(x, dtype="float32"), orig_sr=sr, target_sr=16000) if sr != 16000 else x
    f, vo, _ = librosa.pyin(y, fmin=lo, fmax=hi, sr=16000)
    return float(np.nanmedian(f[vo])) if vo.any() else 0.0


def json_lesen(p, std):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else std


def ref():
    import torch
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cuda:0", dtype=torch.bfloat16)
    erg = json_lesen(REF / "ref.json", {})
    nur = sys.argv[2:] or list(STIMMEN)
    for v in nur:
        for seed in (11, 22, 33):
            torch.manual_seed(seed)
            t0 = time.time()
            w, sr = m.generate_voice_design(text=[REFTEXT], language="German", instruct=STIMMEN[v], temperature=0.7)
            dt = time.time() - t0
            p = REF / f"{v}_s{seed}.wav"
            wav_schreiben(p, w[0], sr)
            x, sr2 = lies(p)
            erg[p.name] = {"stimme": v, "seed": seed, "f0": round(f0(x, sr2)), "sek": round(len(x) / sr2, 2), "gen_sek": round(dt, 1)}
            print(p.name, erg[p.name], flush=True)
    (REF / "ref.json").write_text(json.dumps(erg, indent=1))


def waehle():
    erg = json_lesen(REF / "ref.json", {})
    pr = json_lesen(REF / "pruefen.json", {})
    stimmen = {}
    for v in [x for x in STIMMEN if x != "d"]:
        best = None
        for n, e in erg.items():
            if e["stimme"] != v:
                continue
            wer = pr.get(n, {}).get("wer", 1.0)
            fehl = 0 if ZIEL_F0[0] <= e["f0"] <= ZIEL_F0[1] else 1
            sc = (fehl, round(wer, 2), abs(e["sek"] - 8.5))
            if best is None or sc < best[0]:
                best = (sc, n, e)
        if best:
            stimmen[v] = {"referenz": f"ref/{best[1]}", "referenztext": REFTEXT, "beschr": STIMMEN[v], "f0": best[2]["f0"], "sek": best[2]["sek"], "wer": best[0][1]}
            print(v, best[1], best[0])
    (OUT / "stimmen.json").write_text(json.dumps(stimmen, indent=1, ensure_ascii=False), encoding="utf-8")


def klon():
    import torch
    from qwen_tts import Qwen3TTSModel
    args = sys.argv[2:]
    K = int(args[args.index("--k") + 1]) if "--k" in args else 3
    nur = args[args.index("--nur") + 1].split(",") if "--nur" in args else None
    bst = args[args.index("--buchstaben") + 1] if "--buchstaben" in args else "laut"
    praef = args[args.index("--praefix") + 1] if "--praefix" in args else ""
    info = json_lesen(OUT / "stimmen.json", {})
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.bfloat16)
    prompts = {v: m.create_voice_clone_prompt(ref_audio=str(OUT / s["referenz"]), ref_text=s["referenztext"], x_vector_only_mode=False) for v, s in info.items()}
    zeiten = json_lesen(OUT / "zeiten.json", [])
    for v in info:
        for n, satz in enumerate(SAETZE, 1):
            if nur and f"{v}:{n}" not in nur:
                continue
            text = sprechtext(satz, bst)
            start = len(list(KAND.glob(f"{praef}{v}_{n}_*.wav")))
            torch.manual_seed(1000 + 37 * start + 7 * n + ord(v))
            t0 = time.time()
            wavs, sr = m.generate_voice_clone(text=[text] * K, language="German", voice_clone_prompt=prompts[v], temperature=0.7)
            torch.cuda.synchronize()
            dt = time.time() - t0
            for i, w in enumerate(wavs):
                wav_schreiben(KAND / f"{praef}{v}_{n}_{start + i}.wav", w, sr)
            zeiten.append({"stimme": v, "satz": n, "k": K, "sek": round(dt, 2), "audio_sek": round(float(np.mean([len(w) / sr for w in wavs])), 2), "buchstaben": bst})
            print(v, n, K, round(dt, 1), "s", flush=True)
    (OUT / "zeiten.json").write_text(json.dumps(zeiten, indent=1))


def messen():
    erg = json_lesen(OUT / "messung.json", {})
    for p in sorted(KAND.glob("*.wav")):
        if p.name in erg:
            continue
        x, sr = lies(p)
        erg[p.name] = {"f0": round(f0(x, sr)), "sek": round(len(x) / sr, 2)}
        print(p.name, erg[p.name], flush=True)
    (OUT / "messung.json").write_text(json.dumps(erg, indent=1))


def export():
    best = json_lesen(OUT / "best.json", {})
    mess = json_lesen(OUT / "messung.json", {})
    rep = []
    for key, n in sorted(best.items()):
        v, s = key.split(":")
        quelle = KAND / n
        ziel = FINAL / v
        ziel.mkdir(exist_ok=True)
        mp3, m4a = ziel / f"satz{s}.mp3", ziel / f"satz{s}.m4a"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(quelle), "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k", str(mp3)], check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(quelle), "-ac", "1", "-ar", "24000", "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", str(m4a)], check=True)
        x, sr = lies(quelle)
        sek = len(x) / sr
        spoken = sprechtext(SAETZE[int(s) - 1])
        rep.append({"stimme": v, "satz": int(s), "datei": n, "sek": round(sek, 2), "mp3_bytes": mp3.stat().st_size, "m4a_bytes": m4a.stat().st_size,
                    "mp3_bps": round(mp3.stat().st_size / sek), "m4a_bps": round(m4a.stat().st_size / sek),
                    "f0": mess.get(n, {}).get("f0"), "silben_pro_sek": round(silben(spoken) / sek, 2)})
    (OUT / "export.json").write_text(json.dumps(rep, indent=1))
    for v in sorted({r["stimme"] for r in rep}):
        rs = [r for r in rep if r["stimme"] == v]
        tot = sum(r["sek"] for r in rs)
        print(v, "Sekunden", round(tot, 1), "mp3 B/s", round(sum(r["mp3_bytes"] for r in rs) / tot), "m4a B/s", round(sum(r["m4a_bytes"] for r in rs) / tot))


if __name__ == "__main__":
    {"ref": ref, "waehle": waehle, "klon": klon, "messen": messen, "export": export}[sys.argv[1]]()
