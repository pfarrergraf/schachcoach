# Spur KE – London-Stand zur Integration bereit

## Merge-Rot behoben (30.12.)

Volles Gate auf ba28ba55a6 war rot in MU.2 (tests/kurs-plan-m.test.mjs): mu hatte
den SHA-256 der alten London-Zugfolge (Partie-Reihenfolge 2.Sf3) festgehalten,
der Hauptfilm beginnt aber auf Integratorwunsch in Buch-Reihenfolge (2.Lf4).
Nur der abgeleitete Wert londonAbgleich.hauptfilmSha256 in kurse/plan/muster.json
und docs/meisterkurse/muster.md wurde nachgezogen (Commit 0c659d44ee).
Spur-Gate: node --test tests/*.test.mjs 1607/1607 grün, node tools/check.mjs
Exit 0 (144 Lektionen, drei bekannte Hinweise). ready = 0c659d44ee.

## Ergebnis

Gemäß Antwort ke-liefern vom 30.12. 00:07 wird der vorhandene London-Stand
jetzt bereitgestellt. Diese Runde liefert die geprüfte Übergabe; KE.4 folgt
in einer eigenen Runde. Keine neuen Eröffnungen, keine Lehrtexte.

- Hauptfolge Ding–Nepomnjaschtschi, Astana 2023, Partie 6: 14 Buchhalbzüge
  aus london-h, danach 73 Meisterhalbzüge. Die Zugumstellung ist dokumentiert.
- 88 Stellungen gerechnet: Tiefe 22, 40 Schlüsselstellungen Tiefe 26,
  dort drei Varianten. Bewertungen vor/nach den Zügen, Verluste und Zeichen.
- Nach Aufgabe bei 44.Df7 getrenntes Engine-Material: hypothetische Drohung
  und beste Verteidigung 44…Df4+ bis zum Brettmatt, Matt in acht, Tiefe 26.
  Herkunft E gemäß gemeinsamer Schnittstelle (S bezeichnet Statistik).
- London-Zusatz: Fallen stellen/meiden, gesund-Vergleich, beste Verteidigungen,
  Partiebezug, Statistik-Stellungen und Abschnittsstufen. Fehlende human-Daten
  bleiben ausdrücklich ohne Anteil. Zwei London-FEN für mu sind übergeben;
  endgültige Musterkennung steht noch aus, siehe Beiblatt.
- TASKS.md bleibt unverändert: KE.2–KE.5 betreffen insgesamt 20 Eröffnungen.

## Prüfung

Aktuell in dieser Runde, gemäß reduziertem Spur-Gate aus ke-liefern:

- node --test tests/kurs-plan-e*.test.mjs: Exit 0, vier Testdateien bestanden.
- node tools/check.mjs mit nativer STOCKFISH-Engine: Exit 0, 144 Lektionen,
  drei bekannte Gambit-Hinweise (damiano, fishing-pole, kg-trap).
- node tools/kurs-linien.mjs --check: Exit 0.

Logs: /tmp/ke-ready-tests.log, /tmp/ke-ready-check.log, /tmp/ke-ready-plan.log.
Das volle Gate fährt der Runner vor dem Merge. Kein Server und kein GPU-Lauf.
Keine neuen Abhängigkeiten.

## Übergabe

ready im Beiblatt: 0c659d44ee46c4632a688c6ac768217a11736af1. done bleibt false.

## Nächster Schritt

London KE.4 als eigene Scheibe: zwei bis drei häufigste Gegnerabweichungen
anhand human.json, gerechnete Antworten/Strafen, zwei bis vier Fragen mit
verlockendem Fehlzug und Widerlegung. Falls muster.json inzwischen vorliegt,
identische London-FEN auf die tatsächliche mu-Kennung verlinken; sonst wiring
erhalten. Danach die übrigen 19 Eröffnungen über ein fortsetzbares Sammelskript
rechnen, Zwischenstand unter ~/.local/share/schachcoach/kurse/; Schreibrechte
beachten. Eigene Tests und Schach-Check; kein Gesamttest in der Spur.
Native Engine maximal acht Fäden, nice 15, Cache extern.
