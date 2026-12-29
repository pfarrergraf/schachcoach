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
- **MA.2 erledigt** (9ecc55c, Nachbesserung 5a68aa7): `mitdenken-lauf.js` – `darf`/`angeboten`/`knopf` (nur mit Schlüssel, nie im Kinderzugang,
  Mikrofon erst nach Antippen), `aufnahme()` (mono, Echounterdrückung, 24 kbit/s, Typ aus `MIMES`, Ton über AudioContext
  in eigenen Zielstrom → Mikrofon neu anschließbar, eine Datei; Stücke alle 3 s sofort mit Kopf in DB `sc-mitdenken`;
  `fertig` erst nach letztem Stück; Lücken für Hintergrund/mute/ended mit ehrlicher Meldung; Wake Lock, neu nach
  Rückkehr), `anzeige()` (fest über dem Kopf, Dauer, Pause/Weiter, Stopp, Meldungen), `speicher()` (liste, eine, stuecke,
  ton, loeschen). Nachbesserung: nur „läuft/pausiert“ ist Live-Region, AudioContext schon im Antippen (läuft er nicht: direkt vom Mikrofon),
  keine Hintergrund-Meldung in der Pause, Speicherfehler einmal gemeldet. Tests `tests/ma-aufnahme.test.mjs` (11) mit Fakes.
  CSS `.md-*` in `style.css`. Gate grün (1393 Tests).
- Offen für MA.6 (Browser): ob Hintergrund auf iOS den AudioContext anhält und die Tonachse dann zur Wanduhr passt
  (Doku markiert es als ungeprüft); bei 390 px liegt das Zeichen über dem Titel zwischen Zurück und Ton – breitester Fall
  „Aufnahme pausiert 12:34“ prüfen.

## Nächster Schritt

MA.3 Einbau: Schalter „Laut mitdenken“ vor dem Start von Partie (`play` in app.js), Coach-Partie (`coachpartie-lauf.js`)
und Sparring (`baum.js`), gemerkt (localStorage über `Zu.sk`). Je Zug `a.zug({ply,san,vor})`, beim Sprechen des Coachs
`a.coach(true/false)` (voice.js nur, falls `onseg` nicht reicht), zu Beginn einmal die Einladung zum Denken, am Ende
`a.setze({ergebnis})` und `a.stopp()`. `sw.js` Liste F: `mitdenken.js`, `mitdenken-lauf.js` (nicht `mitdenken.pub`).
