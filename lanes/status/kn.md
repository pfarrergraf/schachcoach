# Spur KN – Bauerndurchbruch mit Engine geprüft

## Ergebnis

Eine Scheibe: KN.5a für n-durchbruch (aktuell Rang 24), die einzige
achtsteinige Startstellung der 90 Einträge. Stockfish Tiefe 30, acht Fäden,
256 MB Hash, nice -n 15; keine GPU, kein Netz, kein Server.

1. b6 wird als bester Zug bestätigt (+1097 cp aus Sicht Weiß).
Beide Schlagantworten sind bis zur gewinnenden Umwandlung durchgerechnet:

- b6 axb6 c6 bxc6 a6 Kf8 a7 Ke8 Kf2 c5 a8=Q+ (11 Halbzüge).
- b6 cxb6 a6 bxa6 c6 Kf7 c7 Ke6 c8=Q+ (9 Halbzüge).

Fünf Tiefe-30-Belege einschließlich beider Umwandlungsstellungen,
dort jeweils berechnetes Matt in zwölf. Quelle engine mit Binary-SHA-256,
Zeitpunkt und Suchparametern. Kein exakter Tablebase-Wert behauptet:
urteil.ergebnis=win, kein urteil.tb. Rohwerte und legale Hauptvarianten unter
engine.stellungen, beide Folgen unter engine.varianten.

Werkzeug: STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kurs-tb.mjs --durchbruch
Es schreibt erst nach vollständiger Prüfung atomar; fehlende Tiefe, illegale
PV oder unbestätigtes Gewinnziel brechen ohne Übernahme ab.

89 andere Einträge einschließlich der drei vollständig belegten Piloten
unverändert gegen HEAD verglichen. Alle 25 vorhanden-Zuordnungen und IDs
bleiben erhalten. Die Liste bleibt bei 90; keine Gesamtabnahme in TASKS.md
abgehakt. stufe=1400, muster=[] am Durchbruch; Musterkatalog noch nicht vorhanden.
KN.3 für den Durchbruch (auch, Fehlerfragen, Übungsbaum) bleibt offen.

## Spur-Gate

- Beide KN-Testdateien grün, direkt ausgeführt 23 interne Tests grün.
- node tools/check.mjs: grün, 144 Lektionen, drei vorhandene Hinweise
  (damiano, fishing-pole, kg-trap).
- node --test tests/*.test.mjs: 155/160 Testdateien grün, beide KN-Dateien grün.
  Fünf fremde, gegen main unveränderte Testdateien scheitern; einzeln wiederholt.
- git diff --check: grün.

Die vier vorher gemeldeten Fremdfehler einzeln wiederholt:
be-messung: uv-Cache schreibgeschützt; syntax: spawnSync node EPERM.
profil und varianten: erwartete Kindprozess-Fehlerausgabe leer, Ursache dort
weiterhin nicht abschließend belegt. Zusätzlich kurs-film-bild: listen EPERM auf 127.0.0.1:8992; der fremde Test
hat diesen Port fest eingetragen. Kein Server konnte starten. Alle fünf
Testdateien sind gegen main unverändert. Keine fremden Dateien geändert.

Logs außerhalb des Repositories: /tmp/kn-durchbruch.log,
/tmp/kn-gate-tests.log, /tmp/kn-gate-check.log,
/tmp/kn-own-{tb,plan}-direct.log und /tmp/kn-foreign-*.log.

## Übergabe

Kein eigener Commit. commit.json enthält ready:true gemäß Spurregel für
Sandbox- und bestehende fremde Fehler; der Runner trägt die ready-SHA ein und
fährt das volle Gate. KN.1 bis KN.5 bleiben als Gesamtabnahmen offen.
Keine neuen Abhängigkeiten erforderlich.

## Nächster Schritt

KN.5b/c als nächste Scheibe: allen bisher ungekennzeichneten Einträgen stufe
und muster zuordnen (nur vorhandene Kennungen aus kurse/plan/muster.json,
sofern inzwischen integriert), Reihenfolge mit geschätztem Lerngewinn
Häufigkeit × Punktverlust bei 1200–1800 × Übertragbarkeit berechnen und in
endspiele.md dokumentieren. Alle IDs, 25 vorhanden-Zuordnungen, drei
Pilotbelege und den neuen Engine-Beleg erhalten. Erst danach KN.1 in
Paketen von 30–40 auf 200 erweitern. KN.2/3 für die übrigen Stellungen offen.
