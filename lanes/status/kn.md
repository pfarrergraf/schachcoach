# Spur KN – Pilot-Endspiele bis zum Matt in der Ablage (30.12.)

## Ergebnis

Eine Scheibe: Punkt (1) aus der Antwort „kn-weiter1“ (30.12. 01:54).

- `tools/kurs-tb.mjs --pilot`: Gewinnendspiele, deren Lehrfolge mit der
  Umwandlung endet, laufen weiter bis zum Matt (kürzestes Matt laut DTM gegen
  die längste Abwehr). Neues Feld `bisMatt` in `kurse/plan/endspiele.json`,
  `folge`/`ende`/`auch`/`baum`/`fehler` unverändert (ka-Test bleibt grün).
- Schlüsselfelder: 15.e8=D Kd3 16.Ke2 … 23.Db1# (16 Halbzüge); Lucena:
  9.b8=D Kf5 10.Ke4 … 17.De2# (16 Halbzüge). Alle Stellungen samt Kindern in
  der Ablage `~/.local/share/schachcoach/kurse/tb/<id>.json` (99 bzw. 207).
- Für ka: Die Ablage deckt nur die `bisMatt`-Stellungen und ihre direkten
  Kinder ab. Die bisherigen Züge von ka weichen früh ab (Lucena 2. Halbzug
  nach b8=D: Dg3 statt Kc3; Schlüsselfelder 3. Halbzug: Ke4 statt Ke2) und
  sind danach nicht belegt. Tablebase-Werte bis zum Matt gibt es nur, wenn ka
  die Züge aus `bisMatt` übernimmt.
- Tests: ständig (legal, endet matt, ≤ 40 Halbzüge), tief gegen die Ablage
  (Lernzug = kürzestes Matt, Gegenzug in der zähesten Abwehr).
- Neue Tablebase-Abfragen: 32 (Cache jetzt 626).

## Spur-Gate (gemäß kn-gate nur eigene Tests)

- node --test tests/kurs-plan-n*.test.mjs: 29/29; tests/kurse-pilot*.test.mjs 6/6.
- node tools/check.mjs: alles in Ordnung, 144 Lektionen, 3 bekannte Hinweise.

## Nächster Schritt

KN.5b/c: allen 90 Einträgen `stufe` und, wo es passt, `muster` zuordnen (nur
Kennungen aus `kurse/plan/muster.json`). Lerngewinn = Häufigkeit × Punktverlust
1200–1800 × Übertragbarkeit (Schätzwerte, Form wie `lerngewinn` in
muster.json), Ränge danach ordnen, Rechnung in endspiele.md; Test in
tests/kurs-plan-n.test.mjs anpassen. IDs, 25 vorhanden-Zuordnungen,
Pilotdaten (folge/zaeh/fehler/bisMatt) und Durchbruch-Beleg erhalten; Piloten
danach mit `node tools/kurs-tb.mjs --pilot --offline` neu erzeugen. Danach KN.1
in Paketen zu 30–40 auf 200, je Gewinnendspiel Folge in der Ablage bis zum Matt,
in einem fortsetzbaren Skriptlauf. Dabei beachten: Grenze `bisMatt.length<=40`
im Test greift bei längeren Matts; bei 6–7 Steinen liefert Lichess oft
`dtm: null`, dann prüft der DTM-Minimum-Test nichts (Math.abs(null)=0) und
`besterLernzug` fällt auf DTZ zurück – vor der Serie anpassen.
