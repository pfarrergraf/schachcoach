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

- **MA.3 erledigt** (0172fc2, Nachbesserung 58eddeb): Einbau in Partie (`game` in app.js, art `spiel`), Coach-Partie (`coachLauf`,
  `fallenLauf`, art `coach`) und Sparring (`baumSparring`, art `sparring`). Schalter gemerkt (`Zu.sk('sc-mitdenken-an')`) auf
  der Seite „Partie“, unter dem Üben-Abschnitt der Eröffnungsseite und im Sparring-Menü; Schlüssel einmal beim Start
  (`vorab`). Eine Aufnahme je Partie bzw. Runde (sonst überschriebe der Halbzug der nächsten Runde die vorige). Start im
  Antippen (Partie vor dem ersten `await`, Coach/Sparring per Vorstart in app.js, die Runde übernimmt ihn), erster Zug wartet
  auf die Freigabe; Abbruch während der Freigabe hinterlässt nichts. `ply` aus der FEN vor dem Zug (1. e4 = 1), eigener Zug
  gleich nach der Eingabe. Coach-Zeiten über neues `V.opt.spricht` (voice.js: Beginn/Ende jedes Clips, auch bei `hush`).
  Einladung einmal je Aufnahme. Ende mit PGN-Ergebnis (Partie), jeder `tab()`/`start()` beendet eine laufende Aufnahme.
  `sw.js` Liste F: `mitdenken.js`, `mitdenken-lauf.js`. Test-Attrappen nach `tests/ma-fakes.mjs`, neue Tests
  `tests/ma-einbau.test.mjs` (15). Auch der Ernstfall mit Uhr nimmt auf; „Selbst spielen“ in der Vertiefung zählt nicht;
  ein verweigerter Vorstart fragt nicht zweimal. Gate grün (siehe Beiblatt).
- **Merge von main** (62a389e0cd, auf main 3c05912): Konflikt in `sw.js` gelöst – Liste F hat jetzt `kinder/aufgaben.json` (von main)
  und `mitdenken.js`, `mitdenken-lauf.js` (MA.3). Gate grün (1440 Tests, check in Ordnung). `ready` = 62a389e0cd.
- **Für den Integrator:** `sw.js` hat zwei neue Einträge in F, die Cache-Nummer (`sc-55`, `FASSUNG` in app.js) habe ich
  nicht geändert – sie muss beim Merge hochgezählt werden, sonst laden installierte Apps die neuen Module nicht aus dem Cache.

- **MA.4 erledigt** (0e6c475): Liste der Aufnahmen in `mitdenken-lauf.js` (`eintraege`, `eintragHtml`/`listeHtml`, `bedarf`,
  `anhoeren`, `datei`, `weitergeben`, `laden`, `zeige`, `nachher`). Unter „Ich“ (`#mdich`, auch nach `vorab`) und nach `game`/
  `ernstGame` (nur die eben beendete Aufnahme in `#talk`). Zeile: Art und Beginn, Dauer, Größe (neues Feld `bytes` im Satz,
  ältere Sätze nachgezählt), Übergabestand, „unterbrochen“ (nie fertig gestoppt, teilbar), „ohne Ton“ (nur löschen); laufende
  Aufnahme ohne Knöpfe. Löschen beim zweiten Antippen. Weitergeben immer SCME1 über `canShare`/`share`, sonst Download;
  Abbrechen lässt den Stand offen; danach `uebergeben:true`. Speicherbedarf aus `bytes` und `storage.estimate`. Kinderzugang:
  keine Liste. Tests `tests/ma-liste.test.mjs` (9), zwei Muster in `tests/ma-einbau.test.mjs` an die neuen Haken angepasst.
  Gate grün (1449 Tests, check in Ordnung).
- Offen für MA.6: Chrome auf Android nimmt `.scm` im Teilen-Menü vermutlich nicht an (dann Download); in `#talk` gelten die
  Sprechblasen-Stile auch für die Hinweiszeile unter der Aufnahme – im Browser ansehen.

- **MA.5 erledigt** (43881b5): Rückweg in `mitdenken.js` (`denken`, `stelle`, `haeufigste`, `uebStellen`, `gedacht`,
  `ursacheSatz`, `ursachenHtml`, `sanVon`, `URSACHEN`, `UEBUNGEN`). MP schreibt Züge in deutscher Kurzschrift (`Sf3`); `denken()`
  macht daraus englische SAN (auch aus UCI) und lässt Stellen mit unmöglichem Zug fallen. Haken in `app.js`: Fehlstellung
  (`mistake`, nur bei gleichem Zug) mit Auftrag nach der Ursache, am Ende „Das hast du gedacht: …“, Ursache in einem Satz und
  der bessere Zug als Pfeil (`gedachtZeig`); dasselbe im Partieblick (`urteil`); unter „Ich“ „Beim lauten Denken“ mit den
  häufigsten Ursachen und je Übung einem Knopf (`data-dk` → `tue(['denken', übung])`); `profilKarten` legt die Stellen als
  Fehlerkarten an (`art` drohung/stellung für die Kompetenz). `profil.js` unverändert, lässt `denken` schon durch (Test).
  Tests `tests/ma-rueckweg.test.mjs` (9). Gate grün (1464 Tests, check in Ordnung); Merge mit main 2ffc5b6 konfliktfrei.
  PLAN.md §25 liegt nicht im Worktree, gebaut nach TASKS.md und den Ursachen-Definitionen in `tools/mitdenken.py`.

- **Gate-Rot auf 2f0f600a0c (Merge von 43881b5) war flüchtig:** 3 Fehler in `tests/te.test.mjs` („zugKarte is not defined“).
  Der Helfer `L9` scheitert in 1091/1092 und gelingt in 1093 im selben Prozess, also lieferte `app.js` im Gate-Worktree kurz
  einen anderen Inhalt. Kein Code der Spur betroffen; keine Testdatei schreibt in `app.js`. Lokal auf a16e46a (baumgleich):
  1475 Tests grün, `te.test.mjs` 5× grün, check in Ordnung. `ready` = a16e46a, Integrator um Neulauf gebeten.

## Nächster Schritt

MA.6 Browserprüfung: Chromium mit `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`, Server nur auf Port 8986,
390×800 hell und dunkel. Ablauf: Partie mit Aufnahme (Schalter an, Testschlüssel als `mitdenken.pub` nur im Testserver
einspielen, nie committen), Pause, Hintergrund (visibilitychange), Ende, Liste unter „Ich“, Übergabe (Download), Datei mit dem
Testschlüssel über `M.entschluesseln` + `M.lesen` lesen. Dazu „Beim lauten Denken“ mit Probeprofil (Daten aus
`tests/ma-rueckweg.test.mjs`) ansehen. Browser über die Ressourcenklasse starten; Befund im Statusbericht und `docs/mitdenken.md`.
