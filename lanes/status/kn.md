# Spur kn – KN.6 Rang 34 (getrennte Freibauern) belegt

Netz zur Lichess-Tablebase offen. Rang 34 `n-getrennte-freibauern`:

- Vorführfolge `b6 Kc6 f6 Kd6 b7 Ke6 b8=Q`, `bisMatt` 18 Halbzüge bis
  `Qh4#`. Plan `b6` in `SERIENPLAN` festgelegt (sonst nur alphabetischer
  Gleichstand mit `f6`, `Ka2`, `Kb2`).
- Die geplante Frage „König greift einen Bauern an“ gibt es nicht: nach
  `Ka2 Kc5` gewinnt jeder weiße Zug. Die Fehler kommen erst, wenn ein
  Bauer gefallen ist: Nebenweg `Ka2 Kc5 Kb3 Kxb5`, nur `f6` gewinnt, Fehler
  `Kc3`; Nebenweg `f6 Ke6 f7 Kxf7` (f7 als Köder), nur `b6` gewinnt, Fehler
  `Kb2`. Beide remis, Widerlegung je ein Halbzug (`n: 1`).
- Ablage `serie/n-getrennte-freibauern.d97ccb2c.json`, 280 Belege. Rund 150
  neue Abfragen für Erkundung, Serienlauf 0, zwei Offline-Läufe bytegleich;
  Diff in `kurse/plan/endspiele.json` nur Rang 34 (jetzt 243840 Bytes).
- Regressionstest `KN.6 Getrennte Freibauern` (aus den Belegen: mit beiden
  Bauern gewinnt nach `Ka2 Kc5` alles, nach dem Schlagen nur der Lauf).

Turmtausch-Eintrag und seine Ablagen unverändert (Patch nur gemeinsam mit KE).
KN.1-Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Rang 37 und 39 mit den inzwischen gefüllten Belegen abschließen
(`/tmp/kn-fehltcheck.mjs` zeigt, was im Rohcache noch fehlt), Ablauf wie
Rang 34: Linie mit `/tmp/kn-linie49.mjs`, Suche nach gemischten Knoten
wie `/tmp/kn34/suche.mjs`, `/tmp/kn-trocken.mjs`, Einträge in
`tools/kurs-tb.mjs`, `--serie` unter `flock`, zwei Offline-Läufe
bytegleich, Test, Doku. Rang 37 nicht mit dem Turmeinsteller Rb2 oder
reinem Turmmatt abschließen. Rang 25 erst nach der Größenentscheidung des
Integrators. Ist das Netz gesperrt, unter `waits_on` an KAI melden.
