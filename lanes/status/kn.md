# Spur KN – Stufe, Muster, Rang nach Lerngewinn; Pilotränge nachgezogen (30.12.)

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
- **Rang-Abgleich erledigt** (Freigabe Integrator 30.12. 02:14), Commit
  feea7ac: in `kurse/n-turmmatt.json` (5), `n-schluesselfelder.json` (2) und
  `n-lucena.json` (12) nur die Zeile `rang`. `kurse/index.json` gleicht der
  Integrator nach dem Merge an. `ready` = feea7ac (enthält KN.5b/c).

## Spur-Gate (gemäß kn-gate nur eigene Tests)

- tests/kurs-plan-n.test.mjs, kurs-plan-n-tb.test.mjs, kurse-pilot.test.mjs: 40 von 40 grün.
- node tools/check.mjs: alles in Ordnung, 144 Lektionen, 3 bekannte Hinweise.

## Nächster Schritt

KN.1: Einträge 91–200 in einem fortsetzbaren Skriptlauf (Pakete zu 30–40).
Je Eintrag gehören dazu: stufe, muster (nur aus muster.json), lerngewinn
{haeufig, verlust, uebertragbar, geschaetzt:true} + gewicht. Die Ränge folgen
dem Gewicht absteigend, bei Gleichstand der Kennung. Für Gewinnendspiele
gehört die Folge in der Ablage bis zum Matt dazu. Vorher anpassen: die
Testgrenze `bisMatt.length<=40` lockern; bei `dtm:null` (6–7 Steine) den
DTM-Minimum-Test und `besterLernzug` (fällt auf DTZ zurück). Die Ränge der
Piloten ändern sich dabei weiter; die Gleichheitsprüfung in
tests/kurse-pilot.test.mjs:49 gehört ka/ku (unter wiring gemeldet).
