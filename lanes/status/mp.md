# Spur mp – Laut mitdenken: Auswertung auf dem PC

## Stand

- MP.1 erledigt (bereit 28e1921). `tools/mitdenken.py schluessel`: Paar P-256 mit `cryptography` (über `uv run --no-project
  --with cryptography`, liegt im uv-Zwischenspeicher, läuft offline). Privat PKCS#8/PEM, angelegt mit `O_EXCL` und Rechten
  600, nie überschrieben, nie ausgegeben; Ordner über `MITDENKEN_DIR` verlegbar (Standard `~/.kai/schachcoach`). Öffentlich
  Base64 der 65 Byte nach `mitdenken.pub` (Standard Repo-Wurzel, `--pub` änderbar). Fehlt nur die .pub, wird sie neu
  abgeleitet; passt sie nicht, Abbruch ohne Änderung; ist der private Schlüssel für andere lesbar, wird er nicht benutzt.
  `lade_key()` steht für MP.2 bereit.
- Test `tests/mp1.test.mjs` nur mit Testschlüsseln im Zwischenordner: Rechte, Paar passt (JWK x/y), nichts davon im Protokoll,
  WebCrypto liest die .pub und ECDH von App-Seite trifft dasselbe Geheimnis wie der PC, kein Überschreiben, Neuableitung,
  fremde .pub, lockere Rechte.
- Gate grün: `node --test tests/*.test.mjs` 1369/1369, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).
- `docs/mitdenken-pc.md` angelegt (Ablage, Schlüssel); wird mit jeder Stufe ergänzt.

- MP.2 erledigt (bereit dd96bd4; Zeiten dürfen Bruchteile von ms haben). `tools/mitdenken.py holen`: Eingangsordner aus `mitdenken.json` im privaten Ordner
  (oder `--ordner`), jede `*.scm` entschlüsselt (ECDH P-256 → HKDF-SHA-256, Salz leer, Info laut Schnittstelle → AES-256-GCM,
  ohne AAD), als SCM1 geprüft (Kennung, Kopflänge, alle Kopffelder, Ton nicht leer) und je Paket als `kopf.json` + Ton in der
  privaten Ablage abgelegt (Ordnername aus Dateiname und Hash, nie aus dem Kopf). Bekanntes über SHA-256 übersprungen,
  Beschädigtes mit Dateinamen und Grund gemeldet (Rückgabe 1), Quelle nur gelesen, keine Ordnerpfade in der Ausgabe.
- Test `tests/mp2.test.mjs` baut Pakete selbst mit Node-WebCrypto nach der Schnittstelle: Rundreise bytegleich, zweiter Lauf
  überspringt, falscher Schlüssel / Tag / Kopf / zu kurz gemeldet, feindlicher Kopf schreibt nichts außerhalb, Quelle unverändert.
  Gegenprobe mit einem echten App-Paket steht aus, bis die App-Seite (MA) da ist.
- Gate grün: 1376/1376, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).

- MP.3 erledigt (bereit 59a1fc0). `tools/mitdenken.py abschrift`: ASR-Schritt als eigener Prozess im Venv `~/parakeet_uv`
  (interner Unterbefehl `_asr`, faster-whisper large-v3, Deutsch, Wortzeiten), immer über `kai gpu run --klasse stapel`;
  Coach- und Lückenzeiten stummgeschaltet, Silero-VAD-Sprache mitgeliefert. Nachbearbeitung (stdlib + python-chess):
  Coach/Lücken/Stille/Floskeln/Schleifen verwerfen, Sätze bilden, Züge nur richtigstellen, wenn genau ein legaler Zug der
  Seite am Zug passt (deutsch: Sf3, Lxe5, O-O), Wortlaut bleibt daneben. Ergebnis `roh.json` + `abschrift.json` je Paket.
- Modellvergleich an drei mit Qwen3-TTS VoiceDesign gesprochenen erfundenen Partien (Tabelle in `docs/mitdenken-pc.md`):
  large-v3 14/16 Züge, 0 falsch, WER 6 %; Parakeet v3 13/16 (nur CPU, NeMo-CUDA-Fehler); primeline 13/16 erst nach
  CTranslate2-Wandlung; CrisperWhisper unbrauchbar. Ganzer Weg holen → abschrift an den drei Paketen: 12,5 s mit Laden.
- Test `tests/mp3.test.mjs`: Normalisierung (legal/mehrdeutig/unmöglich/Gegnerzug/Beschreibung/Rochade/Kurzschrift),
  Filter und Stellung je Zeit, Befehl mit Ersatz für kai (Fehlermeldung ohne Pfade, Fertiges übersprungen).
- Gate grün: 1387/1387, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).

- MP.4 erledigt (bereit 2081fdf). `tools/mitdenken.py zuordnen`: reiner Kern `zuordne(kopf, abschrift, analyse)` mit
  austauschbarer Engine; jeder Satz zum ersten eigenen Zug mit t > Satzbeginn (eigen = Seite am Zug in `vor`), markiert,
  wenn in der Bedenkzeit des Gegners gesprochen; Sätze nach dem letzten Zug unter `nachher`. Bedenkzeit ohne Lücken.
  Stockfish (SF/~/sf19, python-chess, 1 Thread, feste Tiefe 14): drei beste, Wert des gespielten Zugs, Verlust (cp und
  Gewinnprozent wie meine.py), Drohung per Nullzug (nicht im Schach), jede Suche nach ucinewgame; ein kaputtes Paket wird gemeldet,
  die übrigen laufen weiter (Rückgabe 1). Ergebnis `zuordnung.json` (für MP.5) und
  `arbeitsblatt.md` (Anweisung, sechs Ursachen, strenges JSON-Format, stille Züge „nicht einordnen“).
- Test `tests/mp4.test.mjs`: erfundene Engine (Grenze t == von, Gegnerzeit, nachher, Schwarz, Lücke, Schach ohne Nullzug,
  Blattinhalt), dazu ein CLI-Lauf mit echtem Stockfish (übersprungen, wenn keiner da ist), Ausgabe ohne Text aus dem Ton.
- Gate grün: 1428/1428, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).

- MP.5 erledigt (bereit 9e9518b). `tools/mitdenken.py pruefen`: reiner Kern `pruefe(z, antwort, paket)` gegen
  `zuordnung.json` (ohne neue Engine-Suche): jede Stelle mit Gesagtem genau einmal, stille Stellen und `nachher` nie,
  gespielter Zug als Zug verglichen, höchstens zwei Ursachen, Zitat wörtlich im Wortlaut des Satzes dieser Stelle (Leerraum
  und NFC angeglichen, an Wortgrenzen), `besser` unter den besten Engine-Zügen und besser als der gespielte, Züge im Satz
  möglich (Stellung oder Nullzug, nur eindeutige Zugmarken, kein Englisch); Engine-Regeln: `nicht_getraut` nur mit
  `besser`, `richtig_gedacht` nicht ab Verlust 10, `nicht_gesehen` nur bei ernster Drohung oder Verlust ab 10.
  Ganz angenommen → `angenommen.json`, sonst Gründe in `pruefung.json` (Angenommenes bleibt). Geänderte Antwort wird ohne
  `--neu` neu geprüft, kaputte zurückgewiesen. `zusammenfassen()` → `denken.json` (Muster ab drei Belegen, neueste 60
  Stellen); `meine.py` legt es bei `profil` als Feld `denken` ins Profil und sofort über `denken_ins_profil()`.
  Arbeitsblatt-Anweisung an die Regeln angeglichen.
- Test `tests/mp5.test.mjs`: jede Regel mit Grund, Matt-Stelle ohne Engine-Befund, Zusammenfassung 2 gegen 3 Belege,
  CLI-Läufe (Codezaun, Zurückweisung, Neuprüfung, Profil, Ausgabe ohne Zitate), Profil-Neubau behält `denken`.
- Gate grün: 1452/1452, `node tools/check.mjs` ohne Fehler (3 Hinweise wie auf main).

## Nächster Schritt

MP.6 (siehe Beiblatt `next`).
