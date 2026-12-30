# Spur kn – KN.6 Rang 49 (Frontalschachs gegen den Freibauern) belegt

Netz zur Lichess-Tablebase war offen (Netztest mit dem fehlenden Beleg
`4k3/R7/3r4/8/8/2K1P3/8/8 b - - 0 1` unter `flock …/netz.lock`, alle
weiteren Abfragen einzeln unter dem Lock). Rang 49 `n-turm-frontal`:

- Vorführfolge `Rd6+ Kc5 Rd8 e4 Rc8+ Kb6 Rb8+ Kc6 Rc8+ Kb6 Rb8+ Kc6 Rc8+
  Kb6`: jedes Schach von vorn (Linie des Königs, aus Laufrichtung des
  Bauern), der Turm weicht auf die achte Reihe aus; König bleibt auf e8;
  dreimalige Wiederholung. Eine erste Fassung mit `Rd1`/`Rc1+` schachte
  von hinten und wurde vor der Bereitmeldung ersetzt.
- Zwei Fehler: `Re7` (Turmtausch, Widerlegung `Rxe7+`) und nach `Rd6+ Kc5
  Rd8 e4 Rc8+ Kd6` das zu nahe Frontalschach `Rd8+` (`Ke6` droht `Ra8#`);
  beide Widerlegungen auf einen Halbzug gekürzt.
- Ablage `serie/n-turm-frontal.ef5f743a.json`, 48 Belege. 347 neue
  Abfragen für Erkundung, Serienlauf 0, zwei Offline-Läufe bytegleich;
  Diff in `kurse/plan/endspiele.json` nur Rang 49 (jetzt 240667 Bytes).
- Regressionstest `KN.6 Frontalschach` (prüft Linie und Richtung jedes
  Schachs), Doku-Abschnitt in `docs/meisterkurse/endspiele.md`.
- Beobachtung: In Remis-Kursen spielt die Widerlegung für die eigene,
  verlierende Seite den schnellsten Verlust (`besterLernzug`), nicht die
  zäheste Verteidigung. Nicht geändert, weil es bestehende Fehlerfragen
  anderer Ränge (und deren Ablagenamen) verschieben würde.

Turmtausch-Eintrag unverändert (Patch nur gemeinsam mit KE).
KN.1-Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Rang 33, 34, 37, 39 mit den früher fehlenden Belegen (Liste in
`/tmp/kn-fehlt-2.txt`, Netz war am 30.12. abends offen) abschließen,
Ablauf wie Rang 49: Netztest mit einer Abfrage unter `flock`, Linie mit
`/tmp/kn-linie49.mjs`/`/tmp/kn-trocken.mjs` erkunden, Einträge in
`tools/kurs-tb.mjs`, `--serie` unter `flock`, zwei Offline-Läufe
bytegleich, Test, Doku. Rang 37 nicht mit Rb2 oder reinem Turmmatt
abschließen. Rang 25 erst nach der Größenentscheidung des Integrators.
Ist das Netz gesperrt, unter `waits_on` an KAI melden.
