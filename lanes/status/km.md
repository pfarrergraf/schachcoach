# Spur km – Kompetenzmodell, Diagnose, Transfer (Abschnitt KM)

## Stand
- KM.1 erledigt: `kompetenz.js` (Modell v1) mit `tests/kompetenz.test.mjs` (17 Tests).
  - Zehn Kompetenzen mit Voraussetzungen; Zuordnung aller Fehlerarten aus `muster.js`, aller Kartenarten aus `lernen.js`
    und `kette.js`/`baum.js`/`app.js` (`lektion`, `plan` zählen ausdrücklich nicht, `blitz` = Taktik, `kette`/`baum`/`kapitel` =
    Eröffnung, `fehler` folgt der Art) und aller 51 Aufgabenthemen
    (`opening`, `middlegame`, `endgame` ausdrücklich ausgenommen; unbekanntes Thema wirft).
  - Ein Fehler kann mehrere Kompetenzen speisen: Art und Phase zählen beide (`auf` → eroeffnung, `end` → endspiel),
    `stellung` nur im Mittelspiel als `plan`; `verwerten` = Fehler ab +300 nach unter +100; `zeit` = Ursache `zeitnot`/
    `vorschnell` (Selbstauskunft `us` vor Hypothese `ur`, `unbekannt` zählt nicht), sonst Uhr wie `meine.js` (Rest < 30 s oder Zugzeit ≤ 5 s bei Rest ≥ 60 s).
  - Kanäle getrennt: `uebung()` (erste Begegnung ohne Tipp, 60 Tage, Wilson 80 %), `partie()` (je 100 eigene Züge aus
    `mv`/`me`, ohne Bullet und Nicht-Standard, je Bedenkzeitklasse, gedeckelt, `ungenau`; Zusätze `verspielt` bei verwerten und
    Niederlagen auf Zeit `aufZeit` bei zeit), `pruefung()`.
    `rechnen` ohne Quelle („erst in Stufe 2 messbar“).
  - `stand()`: „zu wenig Daten“ unter 20 ersten Begegnungen bzw. 1.500 eigenen Zügen; Status `offen`/`beobachtet` oder aus der Kur.
  - `rang()`: Quote × mittlerer Verlust (gedeckelt 1000 cp) × übbarer Anteil (Fehler ohne Ursache oder `unbekannt` mit 0,5);
    Kompetenz hinter laufender Kur ihrer Voraussetzung und ohne eigene Kur; Fokus höchstens zwei Kuren.
  - Für KM.6/TE: `alle()` in `partien.js` liefert kein `mx`, `n` und `v`; ohne `mx` bleibt `verspielt` bei 0. TE.2 liefert
    `zn` (eigene Züge) und `ungenau` je Partie.
  - Eingabeformat der Antworten (`{t,id,y,o,h?,kp?,th?,art?}`) ist ein Vorschlag für TE.1; landet in KM.6 in `docs/kompetenz.md`.

## Nächster Schritt
KM.2: bedingter Binomialtest (einseitig, ≤ 10 %) für zwei Zählungen (Fehler/Züge vorher und nachher) in `kompetenz.js`,
Test gegen fünf von Hand gerechnete Fälle; Simulation von vier Lernertypen mit festem Startwert (gleiche wahre Quote:
höchstens 12 % „belegt“). Die Statusregel (KM.4) folgt danach.
