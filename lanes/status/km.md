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

- KM.2 erledigt: `binomOben(k,n,p)` (obere Binomialsumme in Logarithmen, kein Unterlauf bis k = 1000) und
  `vergleich(vorher,nachher)` mit `{fehler,zuege}` → `{p, belegt, vorher, nachher, richtung}`; Schwelle `K.BELEGT_P = 0,10`.
  Tests (4 neue, zusammen 21): fünf von Hand gerechnete Fälle (1/8, 1/16, 79/4096, 3·¾⁸, 7/64 knapp über der Schwelle),
  Anstieg/Gleichstand/fehlende Daten nie belegt, 40 Ausgangspartien plus eine Partie mit 5 (oder 0) Fehlern nicht belegt.
  Simulation (mulberry32, Startwert 20261227, je 1.000 Läufe, 40 Partien × 40 Züge, Quote 2 je 100): gleich 8,5 %,
  schwankend (je Partie 1–3 je 100) 8,3 %, schlechter 0 %, besser (halbe Quote) 85 % „belegt“.
  Der Statusteil der Abnahme („Status bleibt `training`“) wird in KM.4 mit `transfer.js` noch einmal über den Status belegt.

## Nächster Schritt
KM.3 `diagnose.js`: Ursachen nach Tabelle (PLAN.md, Abschnitt 4) mit der Partie als Kontext, `unbekannt` ohne Daten,
Selbstauskunft hat Vorrang, Zählung der Ursachen; Tests in `tests/diagnose.test.mjs`.
