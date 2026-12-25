"""Qwen3-TTS-Worker (Stimmklon per Base-Modell). Läuft mit ~/qwen3_tts/.venv/bin/python, wird von serie.py gestartet.

Protokoll: je Zeile JSON auf stdin {"voice","texts","out","seed","max_tokens"} -> Antwort auf stdout {"ok":true,"sek":[...]} oder {"ok":false,"err":...}.
Schreibt unbearbeitete 24-kHz-WAVs; Zuschnitt, Lautheit und AAC-Kodierung macht serie.py.
"""
import json, sys, wave
proto = sys.stdout
sys.stdout = sys.stderr  # Bibliotheksausgaben nicht ins Protokoll
from pathlib import Path
import numpy as np
import torch
from qwen_tts import Qwen3TTSModel

PROBE = Path(sys.argv[1])  # .cache/tts-probe (stimmen.json, ref/)

info = json.loads((PROBE / "stimmen.json").read_text(encoding="utf-8"))
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.bfloat16)
prompts = {}


def prompt(v):
    if v not in prompts:
        s = info[v]
        prompts[v] = model.create_voice_clone_prompt(ref_audio=str(PROBE / s["referenz"]), ref_text=s["referenztext"], x_vector_only_mode=False)
    return prompts[v]


def schreibe(p, x, sr):
    x = np.clip(np.asarray(x, dtype="float32"), -1, 1)
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype("<i2").tobytes())


def antwort(o):
    proto.write(json.dumps(o) + "\n"); proto.flush()


antwort({"ok": True, "bereit": True})
for zeile in sys.stdin:
    if not zeile.strip():
        continue
    a = json.loads(zeile)
    try:
        torch.manual_seed(a["seed"])
        wavs, sr = model.generate_voice_clone(text=a["texts"], language="German", voice_clone_prompt=prompt(a["voice"]),
                                              temperature=0.7, max_new_tokens=a["max_tokens"])
        torch.cuda.synchronize()
        for p, w in zip(a["out"], wavs):
            schreibe(p, w, sr)
        antwort({"ok": True, "sek": [round(len(w) / sr, 3) for w in wavs]})
    except Exception as e:  # z. B. Speicher: serie.py halbiert den Stapel
        torch.cuda.empty_cache()
        antwort({"ok": False, "err": f"{type(e).__name__}: {e}"[:300]})
