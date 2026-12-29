# Spur MA – Laut mitdenken: Aufnahme in der App

## Stand

- **MA.1 erledigt** (891b593): `mitdenken.js` rein – `packen`/`lesen` (SCM1), `pruefeKopf`, `verschluesseln`/`entschluesseln`
  (SCME1: ECDH P-256, HKDF-SHA-256 Salz leer, Info `schachcoach-mitdenken-1`, AES-256-GCM), `schluessel()` (lädt
  `mitdenken.pub`, sonst `null` = ausgeblendet), `uhr(t0)` (Tonzeit ohne Pausen, Coach-Spannen, Lücken auf der Tonachse,
  Rücknahme ersetzt spätere Züge), `dateiname()`. Tests `tests/ma-mitdenken.test.mjs` (8): Rundreise bytegleich, falscher
  Schlüssel/verändertes Byte sauber abgelehnt, Schnittstelle unabhängig mit `node:crypto` nachgebaut (beide Richtungen).
  Doku `docs/mitdenken.md`. Gate grün (1375 Tests, check in Ordnung).
- `mitdenken.pub` gibt es noch nicht (legt MP an); die App blendet die Funktion bis dahin aus. Kein Eintrag in `sw.js`
  nötig, solange niemand das Modul lädt.

## Nächster Schritt

MA.2 Aufnahme in `mitdenken-lauf.js`: Knopf „Laut mitdenken“ nur, wenn `M.schluessel()` einen Schlüssel liefert, nie im
Kinderzugang (Test). Mikrofon erst nach Antippen (getUserMedia mono, echoCancellation, MediaRecorder Opus in WebM etwa
24 kbit/s, `timeslice` ≤ 5 s), Stücke laufend in eigene IndexedDB, Wake Lock, `visibilitychange`/Track-Ende →
`uhr.luecke()` und ehrliche Meldung, Pause/Stopp, Zeichen „Aufnahme läuft“ mit Dauer ohne Brettverkleinerung, Freigabe
verweigert → ein Satz. Browser-Teile in Node-Tests über Fakes (MediaRecorder, indexedDB, navigator.wakeLock, document).
