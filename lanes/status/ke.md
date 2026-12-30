# Spur KE – London KE.4 bereit (Abweichungen, Fragen, Muster verlinkt)

## Ergebnis (30.12.)

Commit 0ed7448. Nur London; Hauptfilm (z, buch, start) unverändert, damit
rechenQuelle und mu-londonAbgleich gleich bleiben. Keine Lehrtexte.

- abweichungen: die drei häufigsten schwarzen Abweichungen ab 2.Lf4 auf
  Hauptfolge und Kernfolge 1.d4 d5 2.Lf4. Gezählt in human.json als Besuche des
  Knotens × Zuganteil; was per EPD in die Hauptfolge zurückführt (1…d5 2.Lf4 Sf6),
  gilt als Zugumstellung. Ergebnis: 2…Sc6 (15.903), 2…e6 (8.642), 2…Lf5 (8.306),
  alle an der Kernstellung. Antwort aus linien.json (v7, v5, v6; B), je 14
  Buchhalbzüge. Jede Stellung hat Tiefe 22; Knoten, Abweichung und Antwort
  Tiefe 26 mit drei Varianten. Keine Abweichung verliert 5 Punkte, also gibt es
  keine Strafe, nur Antworten. Bei 2…Lf5 spielt das Buch e3, die Engine c4
  (Abstand 0,00 Punkte, notiert).
- fragen: vier Fragen für Weiß, alle aus vorhandener Tiefe-26-Rechnung:
  Halbzug 63 De1 statt des Partiezugs Tc5? (12 Punkte), Halbzug 57 Sd6 statt
  Txe8+? (11,7), Fallenstellung h4 statt Lxh7+?? (40,5), Dc1 statt Dxf5??
  (32,7). Jede Widerlegung ist eine Engine-PV (E).
- muster: alle Stellen tragen m-griechisches-geschenk (muster.json liegt auf
  main). muStelle markiert die FEN, die mit mu byte-identisch ist (geht). Neu
  gerechnet ist das mu-Gegenstück gehtNicht (h3 statt h4): Lxh7+ −511 cp. Die
  mu-FEN stehen fest im Generator; nur der Test liest muster.json.
- Cache: ~/.local/share/schachcoach/kurse/ke-london-abw.json (48 Suchen,
  8 Fäden, nice 15). Fortsetzen mit `--abweichungen <cache>`.

## Prüfung

- node --test tests/kurs-plan-e*.mjs: 24/24 grün; tests/kurs-plan-m.test.mjs 8/8.
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Hinweise.
- node tools/kurs-linien.mjs --check: Exit 0.
- Die ganze Suite läuft gemäß ke-liefern nicht in der Spur; der Runner fährt sie vor dem Merge.

## Offen

- KE.2–KE.5 für die übrigen 19 Eröffnungen. TASKS.md bleibt deshalb unabgehakt.
- Beobachtung: stat[0] (art kern) trägt die EPD nach 1.d4 Sf6 2.Lf4 (Hauptfolge),
  nicht k.kern (1.d4 d5 2.Lf4). Wenn sf die Kernstellung zählen soll, gehört hier
  k.kern hin; die Daten sind unverändert, weil sf darauf baut.

## Nächster Schritt

Übrige 19 Eröffnungen in einem fortsetzbaren Sammelskript, das alle Hauptfolgen
in einem Lauf rechnet: zuerst Kandidaten aus linien.json und, falls sinnvoll,
dem Meister-Explorer (gecacht), Herkunft je Halbzug; dann Rechnung nach KE.3
und Abweichungen nach KE.4 mit denselben Regeln wie London. Zwischenstand unter
~/.local/share/schachcoach/kurse/. Native Engine mit höchstens 8 Fäden, nice 15.
