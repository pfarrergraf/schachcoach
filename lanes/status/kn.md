# Runde 2026-12-30T15:30 · c1 (claude): n-turm-abtausch-freibauer umgestellt (KAI-Vorrang 14:59)

Eine Scheibe: n-turm-abtausch-freibauer (Rang 27) startet jetzt bei
3r4/4k3/8/2K5/1P6/8/8/3R4 w (Gewinn, Matt in 31). Befund der Gegenlesung an
der Tablebase nachgeprüft und bestätigt: Am Start gewinnen nur Rxd8 (−30,
schnellster), Re1+ (−50) und Rb1 (−64); nach Rxd8 Kxd8 nur Kb6, Kc6, Kb5,
Kd6, der Bauernzug b5 hält nur remis. Damit trägt die erste Möglichkeit den
Gedanken; die Ausweichstellung 3rk3/8/1PK5 wurde nicht gebraucht.
Lehrweg Rxd8 Kxd8 Kb6 Kd7 b5 … b8=Q (13 Halbzüge), 18 weitere bis Qc1#.
Fehlzüge: b5 nach dem Tausch (Kc7, remis) und Rh1 statt des Tauschs (Rc8+,
remis). Re1+/Rb1 und Kc6/Kb5/Kd6 stehen als gleichwertige Gewinnzüge in auch.
291 Belege unter serie/n-turm-abtausch-freibauer.5fb49e1b.json; erster Lauf
online unter flock (271 Abfragen), zweiter offline bytegleich (0). Commit 825e631f.

## Prüfung

- Eigene Tests (kurs-plan-n-tb, kurs-plan-n): 126/126.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- node --test tests/*.test.mjs: 2041/2046; rot nur die fünf ke-Tests in
  tests/kurse-serie-b.test.mjs (Kurs noch auf alter Stellung). Muss mit dem
  Umbau durch ke zusammen landen, Details im Beiblatt unter wiring.
- Gegenprobe Stand main gegen die neu geschriebene Ablage: 167/167 grün, main bleibt heil.
- Jeder spätere kn-Commit trägt die Umstellung mit und braucht dieselbe gemeinsame Landung mit ke.
- Logs: /tmp/kn-s/main-sim.log, /tmp/kn-s/gate-tests.log, /tmp/kn-s/gate-check.log.

## Nächster Schritt

Sofort, unabhängig vom Merge: KN.6 Rang 47 n-dame-bauer (Gewinn); Standardfolge und Fehler Kc4/Kd4/Ke4 sind im Rohcache belegt. Danach 48 n-laeufer-diagonale (Remis, belegt). Zurückgestellt bis Belege: Rang 45 (108 FENs), 30/31, 33/34, 37, 39 (/tmp/kn-fehlt-2.txt); Rang 25 (Größe), Paket 5.
