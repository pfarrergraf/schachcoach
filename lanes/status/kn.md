# Spur kn – KN.6 Rang 31 (Seitenschach von der langen Seite) belegt

Netz zur Lichess-Tablebase war offen (Netztest mit einer Abfrage unter
`flock …/netz.lock`, alle weiteren Abfragen ebenfalls einzeln unter dem
Lock, halbe Sekunde Abstand über das Werkzeug). Rang 31
`n-turm-seitenschach` ist abgeschlossen:

- Vorführfolge `Ra6+ Kd5 Ra5+ Kd6 Ra6+ Kd5 Ra5+ Kd6 Ra6+ Kd5`: König
  bleibt auf f8, jeder schwarze Zug ist ein Seitenschach, dreimalige
  Wiederholung (`ende: tablebase`).
- Drei Fehler: `Ra8` (Spieß `Rh8+ Kg7 Rxa8`); nach `Ra6+ Kf5 Ra1 Kf6`
  `Ra6+` (e6 sperrt, `Rh8#`; nur `Rf1+` hält); nach `Ra6+ Kd5 Ra5+ Kd6`
  `Ke8` (`Rh8+ Kf7 e6+`).
- Ablage `serie/n-turm-seitenschach.c5de561c.json`, 41 Belege, in der
  gemeinsamen Ablage `~/.local/share/schachcoach/kurse/tb/serie/`.
- 123 neue Tablebase-Abfragen für Erkundung und Trockenläufe, Serienlauf
  0; zwei Offline-Läufe bytegleich; Diff in `kurse/plan/endspiele.json`
  betrifft nur Rang 31.
- Regressionstest `KN.6 Seitenschach` in `tests/kurs-plan-n-tb.test.mjs`;
  Doku-Abschnitt samt Nachtrag (Rang 60: 6 Live-Abfragen) in
  `docs/meisterkurse/endspiele.md`.

Turmtausch-Eintrag unverändert (Patch nur gemeinsam mit KE).
KN.1-Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Rang 49 `n-turm-frontal` mit `Rd6+` abschließen (Netz zuerst mit einer
einzelnen Abfrage unter `flock` testen; der fehlende Beleg
`4k3/R7/3r4/8/8/2K1P3/8/8 b - - 0 1` lässt sich dann über das Werkzeug
holen). Ablauf wie Rang 31: Linie mit `/tmp`-Hilfsskripten erkunden,
SERIE/SERIENPLAN/SERIENGEGNER/SERIENFEHLER in `tools/kurs-tb.mjs`,
`--serie` unter `flock`, zwei Offline-Läufe bytegleich, Test, Doku.
Weitere offene Kandidaten: 25/33/34/37/39. Rang 37 nicht mit Rb2 oder
reinem Turmmatt abschließen. Ist das Netz gesperrt, unter `waits_on`
an KAI melden.
