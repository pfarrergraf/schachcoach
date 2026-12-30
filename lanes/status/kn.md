# Runde 2026-12-30T14:30Z · c1 (claude): KN.6 Rang 43 vollständig

Genau eine Scheibe abgeschlossen: n-dame-dauerschach (Rang 43, Remis).
Nur Qe6+ und Qe8+ halten; jeder ruhige Zug verliert gegen a1=D.
Folge ab Qe6+: Der König flieht über f8/e8/d8/c7 bis a3, jede weiße Zeit
ist Schach; nach 27 Halbzügen dreimalige Wiederholung (Test prüft das).
Belegter Fehlzug Kf1 (loss, Widerlegung a1=Q). 35 Belege unter
~/.local/share/schachcoach/kurse/tb/serie/n-dame-dauerschach.577794fe.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen; nur der Rang-43-Abschnitt
in kurse/plan/endspiele.json geändert. Plan-Datei 207968 Bytes.
Neu: Diese Sitzung konnte in die echte Ablage schreiben; die Serien-Dateien
für Rang 27 bis 42 liegen jetzt auch unter ~/.local/share/... (vorher nur
/tmp). Die Ablage-Tests auf main laufen damit statt zu überspringen.
Fehlende Nebenweg-FENs (Kh7-Linie; Qd1/Qf1/Qa5 als verlockendere Fehler)
an /tmp/kn-fehlt-2.txt angehängt.

## Prüfung

- node --test tests/*.test.mjs: 2033/2033 bestanden, 0 Skips, 0 Fehler.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: /tmp/kn-43-own.log, /tmp/kn-43-gate-tests.log, /tmp/kn-43-gate-check.log.

## Nächster Schritt

KN.6 Rang 44 (n-damentausch-freibauer) als nächste einzelne Scheibe offline erzeugen (SERIE, SERIENPLAN, ggf. SERIENFEHLER in tools/kurs-tb.mjs; Lauf `node tools/kurs-tb.mjs --serie --offline --cache /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh` zweimal, bytegleich; nur der neue Abschnitt in endspiele.json darf sich ändern; Test in tests/kurs-plan-n-tb.test.mjs). Fehlende FENs an /tmp/kn-fehlt-2.txt anhängen und sofort den nächsten belegten Rang nehmen. Zurückgestellt: Rang 30/31, 33/34, 37, 39 (FENs in /tmp/kn-fehlt-2.txt), Rang 25 (Größenentscheidung), Paket 5. Rang 43 lässt sich später mit Kh7-Linie und Fehler Qd1/Qa5 anreichern, sobald der Rohcache diese FENs hat.
