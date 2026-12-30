# Spur KN – viertes Paket (120 Endspiele), Tablebase-Urteil je Startstellung (30.12.)

## Ergebnis

Eine Scheibe von KN.1/KN.2, Commit 4d97f84c (`ready`).

- `kurse/plan/endspiele.json`: 30 neue Einträge, jetzt 120 von 200. Darunter
  Turmspieß hinter dem Randbauern und als Gegenstück der König auf g7,
  Philidor mit Schachs von hinten, Dame gegen Turm, Turm gegen Springer und
  Turm gegen Läufer in der falschen Ecke, Turm und Leichtfigur gegen Turm,
  die Festung gegen die Dame, Dauerschach, Matt statt Patt, Treppenmatt,
  Randbauer, zwei gegen einen, Springerbauer und Gegenopposition auf der
  vierten Reihe, gleichfarbige und ungleiche Läufer, Saavedra und der
  rasende Turm. Je Eintrag: `stufe`, `muster` (nur aus muster.json) und
  `lerngewinn` mit `gewicht`.
- Jede neue Stellung wurde **vor** der Aufnahme gegen die Tablebase geprüft.
  Zwei Entwürfe sind gestrichen. Zwei weitere sind mit neuem Titel und neuem
  Ziel aufgenommen (ungleiche Läufer: die Bauern gewinnen; zwei Bauern auf
  der zweiten Reihe gegen den Turm: die Bauern gewinnen).
- `tools/kurs-tb.mjs --liste [--offline]`: fortsetzbar über den Cache.
  - Ordnet nach Gewicht, bei Gleichstand nach Kennung. Bricht ab, falls sich
    ein Pilotrang aus `kurse/n-*.json` verschieben würde (2/5/12 halten).
  - Schreibt `pruefung:"tablebase"` und `urteil` {tb aus Sicht der Lernseite,
    dtz, dtm, sicht, quelle} je Startstellung atomar.
  - Erzeugt die Tabelle in docs/meisterkurse/endspiele.md neu.
  - `--offline` reproduziert den Stand ohne neue Abfragen.
- **101 von 120** haben ein belegtes Urteil. Der Durchbruch (8 Steine) bleibt
  `engine`, jetzt auf Rang 38.
- **15 ältere Einträge widersprechen der Tablebase** und bleiben `offen`.
  Keiner davon stammt aus endspiele.js: n-koenigsdurchbruch,
  n-turm-aktiver-koenig, n-turm-abschneiden, n-turm-siebte-reihe,
  n-laeuferspiess-turm, n-bauernhebel, n-ferne-opposition,
  n-turm-seitenschach, n-doppelbauer, n-dame-randbauer-remis,
  n-randbauer-abgedraengt, n-turm-randbauer-remis,
  n-laeufer-randbauer-richtig, n-springerunterverwandlung-gabel,
  n-springerunterverwandlung-schach. Die Doku nennt die Art der Abweichung.
- `--liste --offline` nach dem Commit: Arbeitsbaum unverändert (geprüft).
- Tablebase-Abfragen gesamt: 754 eindeutige Stellungen (128 neu in dieser Runde).
- Tests: Urteil gleich Ziel, Quelle samt URL, DTZ-Vorzeichen,
  höchstens sieben Steine, viertes Paket vollständig und unter dem Gewicht
  von Lucena, Motive am Brett (Patt nach Qd6, Saavedra c8=D patt / c8=T,
  rasender Turm, Spieß, Dauerschach), Einheitstests für ordne/urteil mit
  synthetischer Tablebase (cursed-win zählt nicht als Gewinn).

## Spur-Gate (gemäß kn-gate nur eigene Tests)

- kurs-plan-n, kurs-plan-n-tb, kurse-pilot, kurse-pilot-muster,
  kurse-nachtrag und kurse: 70 von 70 grün.
- node tools/check.mjs: alles in Ordnung, 144 Lektionen, 3 bekannte Hinweise.

## Nächster Schritt

1. Die 15 abweichenden Einträge berichtigen oder streichen. Die FEN wird so
   geändert, dass Titel und Lehre stimmen; danach `node tools/kurs-tb.mjs --liste`
   erneut laufen lassen, bis 0 abweichen. Nie das Ziel schönreden. Ein
   gestrichener Eintrag wird durch einen geprüften neuen ersetzt, und das
   Gewicht bleibt unter 0,036. **Ausnahme n-koenigsdurchbruch** (Rang 11,
   Gewicht 0,036 wie Lucena, liegt nur wegen der Kennung davor): Nur die FEN
   wird berichtigt, Kennung und lerngewinn bleiben, der Eintrag wird nicht
   gestrichen. Sonst rutscht Lucena auf 11 und `--liste` bricht ab.
   In der Doku nachtragen: vierte-reihe-opposition und zwei-gegen-einen
   entstanden ebenfalls aus gescheiterten Entwürfen.
2. Paket 5 (121–160), wie Paket 4: Entwürfe zuerst gegen die Tablebase prüfen,
   dann aufnehmen und `--liste` laufen lassen.
3. KN.3 für die Serie: Folge bis Matt, `auch`, `baum`, `fehler`. Zuerst die Größe
   klären: Die Piloten belegen damit etwa 85 KB, bei 200 Einträgen wären es
   mehrere MB, verlangt ist deutlich unter 200 KB. Vorschlag: `baum` und `auch`
   in die Ablage, im Repo bleiben `folge`, `bisMatt` und `fehler`; notfalls als
   Frage an den Integrator. Außerdem vorher anpassen:
   - die Testgrenze `bisMatt.length<=40` lockern (Saavedra, Dame gegen Turm und
     zwei Bauern gegen den Turm brauchen DTM 51 bis 58);
   - bei `dtm:null` (6–7 Steine) den DTM-Minimum-Test anpassen und
     `besterLernzug` auf DTZ zurückfallen lassen.
