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

- KM.3 erledigt: `diagnose.js` mit `tests/diagnose.test.mjs` (17 Tests, Gate 293 grün, `check` ohne neue Hinweise).
  - `diagnose(e, g)` → `{ur, grund, hypothesen}` nach der Tabelle in PLAN.md, Abschnitt 4, in ihrer Reihenfolge; `hypothesen`
    listet jede Regel, deren eigene Bedingung zutrifft. Schwellen neu in `K` (kompetenz.js): `ZEITNOT_ANTEIL` 0,1,
    `VORSCHNELL_S` 2, `VORSCHNELL_ANTEIL` 0,4, `LETZTE_PARTIEN` 30.
  - Strenge Lesart (für KM.6 festhalten): Ist die Zeit nicht zu entscheiden (keine Partie, keine Uhr, keine Grundzeit bei
    Rest ≥ 30 s, keine Zugzeit, keine Zugzeiten der Partie), ist `ur` = `unbekannt`, auch wenn eine spätere Regel passt;
    sonst würde weniger Wissen eine andere bestimmte Ursache liefern. Die Partie ist nötig, auch wenn der Rest < 30 s ist.
  - Fehlen `rest`/`dauer` am Fehler, kommen sie aus `ck` der Partie (Uhren werden beim Abgleich nachgetragen).
  - `gier`: `x` in der SAN des Fehlzugs (auch en passant). `plan_fehlt` in jeder Phase (anders als die Kompetenz `plan`).
  - `selbst(e, id)`: Selbstauskunft als Kopie; „weiß nicht“ speichert kein `us` (kompetenz.js liest `us||ur`).
    `ursache(e, g)`: `us`, sonst `ur`, sonst neu abgeleitet (auch bei gespeichertem `unbekannt`).
  - `zaehle(fehler, partien)`: je Ursache Zahl, mittlerer Verlust, Anteil unter den Fehlern der 30 jüngsten Partien,
    Priorität = Zahl × Verlust × Anteil; je Kompetenz Zahl je Ursache; `rang` ohne `unbekannt`. Partien wie der Partiekanal
    (`zaehlt` aus kompetenz.js, jetzt exportiert).
  - Deckel der Partiezählung geprüft (nur gelesen): `partien.js` nimmt höchstens 5 Fehler je Partie (`o.length<5`) und
    speichert je Stellung (`fen`) nur einen Eintrag über alle Partien; der Eintrag `gut` kommt dazu und zählt nicht.
    Offen: ob `tools/meine.py` (Profil vom PC) ebenso deckelt.

- KM.4 erledigt: `transfer.js` mit `tests/transfer.test.mjs` (10 Tests, Gate 304 grün, `check` ohne neue Hinweise).
  - Vorweg `deckel()` in kompetenz.js: `partie()` zählt je Partie höchstens `K.MAX_FEHLER_PARTIE` = 5 Fehler (die ersten
    nach `zug`), je `fen` einmal, `gut` zählt nicht. Damit ist das Profil vom PC (`tools/meine.py` deckelt nicht) mit dem
    Browser vergleichbar. Test: 8 Fehler einer Partie zählen 5, doppelte Stellung einmal.
  - `kur(modell, komp)`: Formen A–E mit Anteilen (Summe 100); C und D nur für `sicherheit`/`drohung` (`MIT_PAAREN`).
    Bei `uebung_sitzt`/`hinweis` gilt `wechsel` (B 35, E 35 statt 15/10) und es gibt `regel` `{id, text}` als Planschritt.
  - `starteKur()`: Ausgangswert aus 90 Tagen vor Kurbeginn, eine Bedenkzeitklasse, ab 1.500 Zügen, danach fest.
    Verweigert mit `laeuft`, `voll` (2 Kuren), `basis`, `unbekannt`.
  - `ziehe()`: 24 Paare, 12 je Klasse. Kein gezogenes Paar und keine schon gesehene Stellung, je Stellung ein Paar
    je Prüfung. `gezogen` füllt sich schon beim Ziehen. Sperre 7 Tage ab Ziehen (`modell.ziehung[komp]`) oder ab der
    letzten Prüfung. Ist der Vorrat erschöpft, kommt `grund:'vorrat'` mit der Zahl freier Paare.
  - `werte()`: ab 20 richtig und mindestens 9 je Klasse. „fehler“ zählt nur mit dem bestrafenden Zug (SAN, `+#!?`
    egal), eine fehlende Antwort ist falsch. Das Format liest `pruefung()`. `mitPruefung()` speichert ohne Einzelheiten.
  - `status()` als Übergang: `training` → `uebung_sitzt` (2 bestandene Prüfungen seit Kurbeginn, ≥ 7 Tage) ↔ `hinweis`
    (Quote unter dem Ausgangswert, nicht belegt oder unter 20 Partien, dazu `fehlen`) → `behoben` (belegt, ≥ 20 Partien).
    `behoben` bleibt, bis die letzten 40 Partien seit Kurbeginn ≥ Ausgangswert liegen, dann `rueckfall`. Daraus führt nur
    `starteKur()`. `aktualisiere()` stuft alle Kuren neu ein und meldet die Wechsel.
  - Festgelegt, solange PW kein Format hat: `urteil` ist `'sicher'`/`'fehler'`, `strafe` ist SAN. PW.3 sollte das übernehmen.

## Nächster Schritt
KM.5 `empfehlung(modell, minuten)`: Planschritte für 5, 15, 30, 45, 60 und 90 Minuten im Format von `schritte` (lernen.js nur
lesen); Kompetenzen aus `rang().fokus`, Formen nach `kur().formen[].anteil`, bei `wechsel` die Regel als eigener Schritt.
Test ruft `plane` aus `lernen.js` auf.
