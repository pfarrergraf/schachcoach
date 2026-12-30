# Spur kn – KN.6 Rang 33 (verbundene Freibauern ohne Königshilfe) belegt

Netz zur Lichess-Tablebase offen (Netztest mit einem fehlenden Beleg aus
`/tmp/kn-fehlt-2.txt` unter `flock …/netz.lock`; 131 der 144 dort
gelisteten FENs lagen schon im Rohcache). Rang 33 `n-verbundene-freibauern`:

- Vorführfolge `e7 Kg6 d7 Kf5 d8=Q`, `bisMatt` 8 Halbzüge bis `Qdg2#`.
  In der Ausgangsstellung gewinnt jeder Zug; `e7` gewählt, weil d6 ihn deckt.
- Zwei Fehler auf dem belegten Nebenweg `Kb2 Kg6 Kc3 Kf6`: `Kd4` (König
  holen, während e6 angegriffen ist; nur `e7`/`d7` gewinnen) und nach `e7
  Kf7` die Umwandlung mit Schach `e8=Q+` (gibt die Deckung durch d6 auf);
  beide remis, Widerlegung je ein Halbzug (`Kxe6` bzw. `Kxe8`), weil danach
  jeder weiße Zug hält und das Werkzeug sonst ohne Not `d7` spielte.
- Allgemeine Prüfung in `tests/kurs-plan-n-tb.test.mjs` verbot jedes `=`
  im Fehlzug; jetzt nur Unterverwandlungen (`=R/B/N`), wie die Meldung sagt.
- Ablage `serie/n-verbundene-freibauern.684d3231.json`, 196 Belege (die
  erste Fassung `cf519520` mit langer Widerlegung bleibt liegen). 37 neue
  Abfragen für Erkundung, Serienlauf 0, zwei Offline-Läufe bytegleich;
  Diff in `kurse/plan/endspiele.json` nur Rang 33 (jetzt 242196 Bytes).
- Regressionstest `KN.6 Verbundene Freibauern` (Motiv aus den Belegen:
  vor dem Vorstoß gewinnen nur Bauernzüge, danach nur Königszüge).

Turmtausch-Eintrag unverändert (Patch nur gemeinsam mit KE).
KN.1-Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Rang 34, 37, 39 mit den inzwischen gefüllten Belegen abschließen
(`/tmp/kn-fehltcheck.mjs` zeigt, was im Rohcache noch fehlt), Ablauf wie
Rang 33: Netztest mit einer Abfrage unter `flock`, Linie mit
`/tmp/kn-linie49.mjs`/`/tmp/kn-trocken.mjs` erkunden, Einträge in
`tools/kurs-tb.mjs`, `--serie` unter `flock`, zwei Offline-Läufe
bytegleich, Test, Doku. Rang 34: wie bei 33 einen Nebenweg mit
herankommendem König suchen (nach `Ka2 Kc5`). Rang 37 nicht mit Rb2 oder
reinem Turmmatt abschließen. Rang 25 erst nach der Größenentscheidung des
Integrators. Ist das Netz gesperrt, unter `waits_on` an KAI melden.
