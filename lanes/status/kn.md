# Spur kn – Status

Stand: 29.12.2026 · Konto x2 (codex) · Branch kn

## Diese Runde

KN.1, drittes Paket: 30 neue, eigenständige Stellungen; damit 90 von 200.
Acht Turmendspiele, zehn Leichtfigurenendspiele, fünf Damenendspiele und
sieben Bauern- bzw. Rettungsstellungen. Alle neuen Stellungen haben höchstens
sieben Steine. Ziele bleiben Auswahlvorgaben mit `pruefung:offen`; die
reproduzierbare Urteilsprüfung folgt in KN.2. Keine Tablebase-Abfragen.

Alle 60 bisherigen Einträge wurden bis auf den Rang unverändert erhalten
(gegen HEAD geprüft), einschließlich der 25 vorhanden-Zuordnungen und der
Pilotkennungen n-turmmatt, n-schluesselfelder und n-lucena. Die Nutzenreihenfolge
wurde stabil neu sortiert und die Dokumentation auf 90 Zeilen erweitert.
KN.1 bleibt in TASKS.md offen; Shared Files wurden nicht geändert.

Die Tests prüfen zusätzlich das neue Paket, Matt, Umwandlungen mit Schach,
Gabeln, Spieße, Patt, Opfer gegen den letzten Bauern, Deckung des Umwandlungsfelds
und Abtausch ins Bauernendspiel. Diese Motivtests belegen konkrete legale
Fortsetzungen, noch keine beste Gegenwehr oder Tablebase-Urteile.

## Prüfung

- `node tests/kurs-plan-n.test.mjs`: 11/11 Tests grün.
- `node --test tests/kurs-plan-n.test.mjs`: Datei grün.
- `node --test tests/*.test.mjs`: 150/154 Testdateien grün, vier fremde Fehler;
  nach den letzten Änderungen wiederholt, Ergebnis unverändert.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, drei vorhandene Hinweise
  (damiano, fishing-pole, kg-trap). STOCKFISH auf
  `/home/benjamin_graf/.local/bin/stockfish` gesetzt.
- `git diff --check`: grün.

Die vier fremden Testdateien sind gegen main unverändert und scheitern auch
bei direktem Einzelaufruf: be-messung benötigt Schreibzugriff auf den uv-Cache
(Read-only file system), syntax scheitert mit `spawnSync /usr/bin/node EPERM`.
profil und varianten erwarten Kindprozess-Ausgabe, erhalten aber einen leeren
String; deren Ursache ist nicht abschließend belegt. Dieselben vier Befunde
standen bereits vor dieser Runde im Beiblatt. Keine Änderung außerhalb KN.
Bereitmeldung gemäß Fremdbefund-/Sandbox-Ausnahme; der Runner muss das volle
Gate vor dem Merge außerhalb dieser Einschränkungen ausführen.

Protokolle (nicht im Commit): `/tmp/kn-gate-final-tests.log`,
`/tmp/kn-gate-check.log`, `/tmp/kn-fokus-direkt.log`, `/tmp/kn-fokus.log` sowie
`/tmp/kn-{be-messung,profil,syntax,varianten}-aktuell.log`.

Die Antwortdatei `/mnt/c/ai/Schachcoach/handoff/answers/kn.md` fehlt.
Auch `templates/lane.json` fehlt; das vorhandene Beiblattformat wurde beibehalten.
Kein Commit durch Codex, kein Push, keine GPU, keine neuen Abhängigkeiten.
Der Runner erhält fünf gezielt benannte Dateien über kn.commit.json.

## Nächster Schritt

KN.1 um weitere 30–40 eigenständige Stellungen erweitern (Ziel 120–130).
Alle 90 Kennungen und die 25 vorhanden-Zuordnungen erhalten; keine bloßen
Spiegelvarianten. Nutzenränge und Tabelle aktualisieren, passende Motivtests
hinzufügen. KN.1 erst mit 200 abhaken. Danach KN.2 mit reproduzierbaren
Tablebase-Urteilen und KN.3 mit drei vollständig geprüften Pilotfolgen.
