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

## Nächster Schritt

MP.2 `holen` (siehe Beiblatt `next`).
