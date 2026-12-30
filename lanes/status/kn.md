# Spur KN – Stufe, Muster und Rang nach Lerngewinn (KN.5b/c, 30.12.)

## Ergebnis

Eine Scheibe: KN.5b/c, Commit 3110af2e. KN.5 damit vollständig (a war schon da).

- `kurse/plan/endspiele.json`: alle 90 Einträge haben `stufe` (1400–2200),
  `muster` (nur Kennungen aus `kurse/plan/muster.json`, sonst leer) und
  `lerngewinn {haeufig, verlust, uebertragbar, geschaetzt:true}` mit
  `gewicht` = Produkt, gleiche Form wie muster.json. Die ordinalen Werte
  `nutzen` (H × L) sind entfernt. Die Ränge sind nach Gewicht neu geordnet,
  bei Gleichstand nach Kennung.
- Neue Spitze: 1 Opposition, 2 Schlüsselfelder, 3 Quadrat, 4 Damenmatt,
  5 Turmmatt, … 12 Lucena, 35 Durchbruch (Stufe jetzt 1600).
- Für Patt als Rettung und für Unterverwandlungen gibt es in muster.json
  keine Kennung; diese Einträge haben bewusst kein Muster.
- `docs/meisterkurse/endspiele.md`: Abschnitt Gewichtung beschreibt die
  Formel, die Schätzwerte sind gekennzeichnet; die Tabelle zeigt die Rechnung
  H × V × Ü = Gewicht, Stufe und Muster je Rang.
- `tools/kurs-tb.mjs`: `durchbruch()` behält jetzt vorhandene `stufe`/`muster`.
  `--pilot --offline` erzeugt die Datei bytegleich neu (0 neue Abfragen),
  Baum, Folgen und Urteile der Piloten sind unverändert.
- **Blocker:** `tests/kurse-pilot.test.mjs` (ka) vergleicht `rang` mit
  `kurse/n-*.json`. Turmmatt steht jetzt auf 5 statt 2, Schlüsselfelder auf 2
  statt 4, Lucena auf 12 statt 8 (ebenso in `kurse/index.json`). Die Stufen sind unverändert. Nur dieser
  eine Vergleich schlägt fehl (2 ≠ 5), deshalb ist `ready` nicht gesetzt.

## Spur-Gate (gemäß kn-gate nur eigene Tests)

- tests/kurs-plan-n*.test.mjs grün; tests/kurse-pilot.test.mjs: 1 Fehler (Rang, s. o.).
- node tools/check.mjs: alles in Ordnung, 144 Lektionen, 3 bekannte Hinweise.

## Nächster Schritt

Wartet der Rang-Abgleich noch: KN.1 vorbereiten, ohne die Ränge der Piloten
anzufassen. Das ist ein fortsetzbarer Skriptlauf für die Einträge 91–200
in Paketen zu 30–40. Je Eintrag gehören dazu: stufe, muster, lerngewinn
(Werte stehen bisher nur in /tmp/kn/werte.mjs, nicht im Repo; die Werte im
JSON sind maßgeblich) und für Gewinnendspiele die Folge in der Ablage bis zum
Matt. Vor der Serie anpassen: die Testgrenze `bisMatt.length<=40` lockern;
bei `dtm:null` (6–7 Steine) den DTM-Minimum-Test und `besterLernzug`
(fällt auf DTZ zurück).
