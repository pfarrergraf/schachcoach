# Spur KE – KE.3 London gerechnet, Gesamtpilot noch offen

## Ergebnis

Eine Scheibe: KE.3 für den London-Piloten, einschließlich der Korrekturen aus
handoff/answers/ke.md (ke-schluss). Keine weiteren Eröffnungen, keine Lehrtexte.

- Alle 88 Stellungen (Start und 87 Halbzüge) mit mindestens Tiefe 22.
- 40 Schlüsselstellungen mit Tiefe 26 und MultiPV 3. Kriterien: Buchabweichung,
  Verlust ab fünf Prozentpunkten Gewinnaussicht, Opferkandidaten, Materialübergang,
  Mattabschluss. Neu sichtbare Fehler werden bis zum Fixpunkt ebenfalls vertieft.
- Stockfish dev-20261224-eddeb1ef, acht Fäden, Hash 512 MiB, nice 15;
  Programm-SHA im Plan. Ausschließlich native CPU-Rechnung, keine GPU.
- Je Zug: Seite, Wert davor und danach, bester Zug, Verlust und daraus berechnetes
  Zeichen. Sieben Fehler beider Farben; beste Alternative vor und Antwortfolge nach
  jedem Fehler. Sechs Buchzug-Vergleiche mit gesondert gerechneter Folgestellung.
- Hauptfilm beginnt jetzt mit den ersten 14 Halbzügen von london-h (B), danach
  dieselbe Meisterpartie (73 Halbzüge M). Die originale Reihenfolge bleibt bei den
  Kandidaten und unter zugumstellung erhalten. Gemeinsame Stellung nach 7…e6 geprüft.
- Die Partie endet weiterhin nach 44.Df7 durch Aufgabe. Getrennter Engine-Schluss (E):
  Drohung Dxg8+, Kxg8, Ta8+, Kf7, Tf8 matt; auf den ebenfalls legalen Königszug Kh7
  folgt Th8 matt. Für diese reine Drohungsdarstellung ist Weiß hypothetisch am Zug;
  das ist ausdrücklich kein zusätzlicher Partiehalbzug.
- Ab der echten Schlussstellung: 44…Df4+ bis zum legalen Brettmatt, Matt in acht.
  MultiPV bewertet auch …a1=D und …a1=T gleich. Gezeigt wird das gewünschte
  Damenschach aus Rang 3 bei identischem Mattwert; ursprünglicher Engine-Rang und
  gleichwertige Anfänge bleiben sichtbar. Kein früheres erzwungenes Matt behauptet.

Rechnung separat unter kurse[0].rechnung. hauptfilm bleibt meisterfolge-ungeprueft,
solange London KE.4 und KE.5 fehlen. TASKS.md unverändert: die globalen Punkte
KE.2/KE.3 umfassen alle 20 Eröffnungen und sind noch nicht insgesamt erledigt.
Keine Shared Files geändert. Keine neuen Abhängigkeiten, kein Netz, kein Server.

## Prüfung

- 14 eigene Prüfungen grün: Auswahl (5), Pilot (4), Rechnung/Fortsetzung (5).
- node tools/kurs-linien.mjs --check: grün; git diff --check: grün.
- node --test tests/*.test.mjs: abschließend Exit 1, 152/156 Testdateien grün,
  rund 161 Sekunden. Ausschließlich dieselben vier Sandbox-Probleme wie zuvor:
  be-messung (uv-Cache schreibgeschützt), syntax (spawnSync EPERM), profil und
  varianten (leere Unterprozess-Ausgabe). Direkte Diagnosen bestätigen das;
  ein minimaler synchroner Node-Unterprozess liefert ebenfalls EPERM.
- node tools/check.mjs: Exit 0, 144 Lektionen, drei bekannte Gambit-Hinweise
  damiano, fishing-pole, kg-trap. STOCKFISH ausdrücklich auf die native Engine gesetzt.
- Der erste Gesamtlauf erfasste noch den inzwischen korrigierten Test der
  gleichwertigen Mattverteidigungen. Der oben genannte vollständige Wiederholungslauf
  lief auf dem abschließenden Stand; sämtliche KE-Dateien sind darin grün.

Logs: /tmp/ke-gate-tests-final.log, /tmp/ke-gate-check.log,
/tmp/ke-{auswahl,pilot,rechnung}-final.log, /tmp/ke-reproduktion.log,
/tmp/ke-{be,syntax,profil,varianten}-diagnose.log.
Fortsetzbare Suchdaten: /tmp/schachcoach-kurse/ke-london-buch.json (139 Suchergebnisse).
Übernommen wurden nur vollständige Suchen exakt gleicher FEN/Tiefe/MultiPV/Engine
vom ursprünglichen Partie-Cache; neue Buchstellungen wurden neu gerechnet. Herkunft
und Übernahmeregel stehen im externen Cache. Keine Zwischenstände im Repository.
Fortsetzen: STOCKFISH=/home/benjamin_graf/.local/bin/stockfish nice -n 15 node tools/kurs-linien.mjs --rechnen /tmp/schachcoach-kurse/ke-london-buch.json

## Übergabe

Commit-Auftrag geschrieben, kein eigener Commit. Noch kein ready: Die Antwort
ke-nachtrag verlangt zuerst den vollständigen London-Piloten einschließlich KE.5
und KE.4. Die Sandbox-Ausnahme erlaubt später die Übergabe an das volle Runner-Gate;
sie ersetzt nicht die noch fehlenden London-Inhalte. Keine Fragen, keine Warteposition.

## Nächster Schritt

London KE.5 bearbeiten: Fallen für beide Seiten mit human.json-Häufigkeiten (unter
n=100 kein Anteil), gerechneter Strafe, richtiger Verteidigung und gesund-Vergleich;
Muster aus kurse/plan/muster.json mit mu auf gleiche London-Stellungen abstimmen
(Lxh7+ einmal möglich, einmal nicht; nötige Abstimmung unter wiring, nicht warten).
Belegten Partiebezug, stat-EPD und Stufen je Abschnitt ergänzen. Danach KE.4 London:
2–3 häufige Abweichungen und 2–4 gerechnete Fragestellungen. Erst nach vollständigem
London-Piloten ready; erst danach Italienisch. Keine Lehrtexte. Stockfish höchstens
acht Fäden, nice 15, Cache weiterhin ausschließlich extern, niemals .cache/.
