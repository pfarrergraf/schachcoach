# Spur kn – KN.6 Rang 37 (Freibauer von hinten angreifen) belegt

Netz zur Lichess-Tablebase offen. Rang 37 `n-turm-bauern-von-hinten`:

- Vorführfolge `Rxa4` und Turmmatt bis `Rf8#` (19 Halbzüge, Ende matt).
  Plan `Rxa4` in `SERIENPLAN` festgelegt; in der Ausgangsstellung gewinnt
  jeder weiße Zug.
- Fehler nur auf Nebenwegen, auf denen der Turm die a-Linie verlassen hat
  und der Bauer auf a2 steht (kein Turmeinsteller Rb2, kein Turmmattfehler):
  `Rb1 a3 Rb3 a2 Kf3?` (nur `Ra3`, `Rh3+`, `Rb7+` gewinnen) und
  `Rc1 a3 Kf3 a2 Rc2?` (der Turm deckte a1 über die Grundreihe; der
  Seitenangriff gibt a1 frei). Beide verlieren
  nach `a1=Q`, Widerlegung je ein Halbzug (`n: 1`).
- Ablage `serie/n-turm-bauern-von-hinten.933fc0aa.json`, 184 Belege. 15 neue
  Abfragen für Erkundung, Serienlauf 0, zwei Offline-Läufe bytegleich; Diff
  in `kurse/plan/endspiele.json` nur Rang 37 (jetzt 245380 Bytes).
- Regressionstest `KN.6 Freibauer von hinten`.
- Hinweis an KAI/ke: Der Turm auf a1 steht vor dem Bauern (Umwandlungsfeld),
  nicht dahinter; das Titelthema zeigen nur die Fehlerfragen.

Turmtausch-Eintrag und seine Ablagen unverändert (Patch nur gemeinsam mit KE).
KN.1-Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Rang 39 `n-zwei-tuerme` (8/8/8/4k3/8/8/8/RR2K3 w, Treppenmatt) abschließen,
Ablauf wie Rang 37: Linien mit `/tmp/kn-linie49.mjs` (unter `flock`),
gemischte Knoten suchen, `/tmp/kn-trocken.mjs`, Einträge in
`tools/kurs-tb.mjs`, `--serie` unter `flock`, zwei Offline-Läufe
bytegleich, Test, Doku. Fehler soll zum Treppenmatt passen (z. B. Turm
in Reichweite des Königs, Patt), nicht beliebiger Figureneinsteller.
Rang 25 erst nach der Größenentscheidung des Integrators. Ist das Netz
gesperrt, unter `waits_on` an KAI melden.
