# Spur KE – London KE.5: Fallen und Musterstellen

## Ergebnis

Eine Scheibe: KE.5 für London, ohne weitere Eröffnungen oder Lehrtexte.

- Zwei Fallen aus lessons/london.js: london-greek (Weiß stellt mit h4),
  london-queen-trap (Weiß meidet Qxf5 nach schwarzem Bf5).
- Acht Vergleichsstellungen mit Stockfish Tiefe 26; drei Varianten vor dem
  Fallenaufbau, nach dem Aufbau und nach dem Fehler. Nach Lxh7+ jeweils die
  beste Verteidigung separat gerechnet. Acht Fäden, Hash 512 MiB, nice 15.
- Gesund-Vergleich gegen den besten anderen Zug: Schwelle fünf Prozentpunkte
  Gewinnaussicht. Beide Fallen bleiben bei bester Gegenwehr gesund.
- Beste Verteidigung und Strafe sind getrennte Engine-PV. Beim griechischen
  Geschenk wird insbesondere die stärkste Verteidigung mit ...Kg6 gezeigt;
  nach Qxf5 beginnt die beste Strafe mit ...Qxb2, auf das stärkere Be2 folgt e6.
- Beide konkreten Fallenstellungen fehlen in human.json. n=0 bedeutet nicht
  erfasst; kein Anteil wird erfunden. Auch unter n=100 oder ohne erfassten
  Fehlzug gibt es keinen Anteil. Tests decken die Grenze 99/100 ab.
- Lxh7+ vor h4: -453 cp aus Weißsicht, funktioniert nicht. Nach h4 Bb7:
  +401 cp gegen beste Verteidigung, funktioniert. FEN und lokaler Halbzug
  stehen in muster und im Beiblatt für mu bereit.
- kurse/plan/muster.json fehlt im aktuellen Checkout. Muster-ID bleibt daher
  ausdrücklich null; Vorschlag m-griechisches-geschenk, Zuordnung ausstehend.
  Diese Zuordnung unter wiring, keine Warteposition vor KE.4.
- partie enthält die belegte Originalpartie Ding–Nepomnjaschtschi, Astana 2023,
  Partie 6 (unabhängig vom Buchintro). stat benennt Kern, erste Weggabelung
  und Fallenstellungen. abschnitte deckt Halbzüge 0–87 mit Stufen 1400/1800/2200 ab;
  die höheren Stufen sind als Vertiefung markiert.
- Reproduzierbar mit --zusatz und externem Cache; danach offline über den
  vorhandenen Generator. Keine neuen Abhängigkeiten, kein Netz, kein Server.

KE.2/KE.3 London aus der vorherigen Runde bleiben erhalten: 14 Buchhalbzüge,
73 Partiehalbzüge, 88 gerechnete Stellungen; Schluss nach Aufgabe bei 44.Df7
als getrenntes Engine-Material, niemals als früher erzwungene Gewinnführung.
Alle globalen Punkte KE.2–KE.5 umfassen 20 Eröffnungen und bleiben in TASKS.md offen.
Keine Shared Files geändert.

## Prüfung

- Vier eigene Testdateien grün; fünf neue direkte Prüfungen grün.
- node tools/kurs-linien.mjs --check: grün; git diff --check: grün.
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Gambit-Hinweise
  (damiano, fishing-pole, kg-trap).
- node --test tests/*.test.mjs: Exit 1, 157/162 Testdateien grün, etwa 196 Sekunden.
  Alle vier KE-Dateien grün. Fünf bestätigte Sandbox-Probleme: be-messung
  (uv-Cache schreibgeschützt), syntax (spawnSync EPERM), profil und varianten
  (leere Ausgabe synchroner Unterprozesse), kurs-film-bild (listen EPERM auf
  fest verdrahtetem Port 8992). Letzteres scheitert auch bei der einmaligen
  Wiederholung; es wurde kein Server gestartet. Außerhalb der KE-Grenzen.
  Das volle Gate muss der Runner außerhalb dieser Sandbox erneut fahren.

Logs: /tmp/ke-e-tests.log, /tmp/ke-zusatz-direct.log,
/tmp/ke-gate-tests.log, /tmp/ke-gate-check.log, /tmp/ke-generieren-check.log.
Direkte Diagnosen: /tmp/ke-diagnose-{be-messung,kurs-film-bild,profil,syntax,varianten}.log.
Stockfish wird ausdrücklich über STOCKFISH auf die native Engine gesetzt.

Fortsetzung KE.5: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --zusatz /tmp/ke-london-zusatz-cache.json
Der externe Cache enthält zusätzlich einen nicht übernommenen Vergleich nach Qc1;
nur die acht benötigten und geprüften Stellungen gehen in den Plan ein.
Fortsetzung KE.3: /tmp/schachcoach-kurse/ke-london-buch.json (139 Suchen).

## Übergabe

Commit-Auftrag für den Runner; kein eigener Commit. Noch kein ready, weil KE.4
London und die Musterzuordnung aus KE.5 fehlen. Sandbox-Ausnahmen ersetzen die
fehlenden Inhalte nicht. Keine Rückfragen, keine Warteposition.

## Nächster Schritt

London KE.4: zwei bis drei häufigste Gegnerabweichungen anhand human.json
bestimmen, Antworten/Strafen mit fester Tiefe rechnen, dazu zwei bis vier klare
Fragestellungen mit verlockendem Fehlzug und gerechneter Widerlegung. Nur Dateien
der Spur, keine Lehrtexte. Falls kurse/plan/muster.json inzwischen vorliegt, die
beiden exakt übergebenen London-FEN auf die tatsächliche Musterkennung verlinken;
sonst wiring erhalten und KE.4 weiterarbeiten. Erst vollständiger London-Pilot ready,
erst danach Italienisch. Native Engine maximal acht Fäden, nice 15, Cache extern.
