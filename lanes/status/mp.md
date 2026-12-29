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

## Nächster Schritt

MP.3 `abschrift` (siehe Beiblatt `next`).
