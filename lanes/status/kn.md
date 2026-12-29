# Spur KN – Merge-Gate erneut geprüft

## Ergebnis

Eine Scheibe: Fehler aus dem Merge-Gate auf 1a684dc08a eingegrenzt und
Spur-Gate erneut vollständig ausgeführt. Keine Änderungen an Kursdaten,
Werkzeugen, Tests oder Shared Files; keine weiteren TASKS-Punkte abgehakt.

Das Runner-Log enthält 1575 bestandene von 1577 internen Tests. Nur
kurs-film-bild und kurs-seite-browser scheitern mit EADDRINUSE auf
127.0.0.1:8992, jeweils nach etwa 20 Sekunden. Beide Tests und ihr gemeinsames
Werkzeug tools/kurs-film.mjs sind gegen main unverändert. Sie binden den
festen Port 8992; auch die Browseradressen sind fest eingetragen. Das liegt
außerhalb der KN-Grenzen. Konkrete Übergabe an KF/Integrator unter wiring:
konfigurierbare getrennte Ports samt URLs oder alle Portnutzer exklusiv
serialisieren. KN darf ausschließlich Port 8996 verwenden.

Der vorherige KN.5a-Beleg bleibt unverändert: n-durchbruch mit Stockfish
Tiefe 30 und acht Fäden, beide Schlagantworten nach 1. b6 bis zur gewonnenen
Umwandlung, fünf Engine-Belege. Liste weiterhin 90 Einträge, 25 Zuordnungen
zu vorhandenen Endspielen und drei vollständig belegte Piloten.

## Spur-Gate

- node --test tests/*.test.mjs: abgeschlossen, Exit 1; 156/162 Testdateien
  bestanden, darunter beide KN-Dateien; Dauer rund 127 Sekunden.
- node tools/check.mjs: Exit 0; 144 Lektionen, drei bekannte Hinweise
  (damiano, fishing-pole, kg-trap).
- KN-Einzeltests direkt: 11/11 und 12/12 bestanden.
- Alle sechs fremden Fehler einzeln erneut ausgeführt und bestätigt:
  be-messung: uv-Cache schreibgeschützt; syntax: spawnSync node EPERM;
  kurs-film-bild und kurs-seite-browser: listen EPERM auf 127.0.0.1:8992.
  profil und varianten: erwartete Kindprozess-Fehlerausgabe leer; Ursache
  nicht abschließend belegt. Alle sechs Testdateien gegen main unverändert.

Logs: /tmp/kn-regate-unit.log, /tmp/kn-regate-check.log,
/tmp/kn-regate-own.log, /tmp/kn-regate-{plan,tb}-direct.log und
/tmp/kn-regate-{be-messung,kurs-film-bild,kurs-seite-browser,profil,syntax,varianten}.log.
Merge-Log nur gelesen: /mnt/c/ai/Schachcoach/.lanes/run/gate/1a684dc08a-unit.log.

## Übergabe

Kein eigener Commit. commit.json setzt ready:true gemäß Spurregel für
Sandboxfehler und bereits auf main bestehende fremde Befunde. ready im
Beiblatt ist bis zur SHA-Vergabe durch den Runner null. Der Integrator muss
die KF-Portkollision beheben, bevor das volle Runner-Gate grün werden kann.
Keine neuen Abhängigkeiten erforderlich.

## Nächster Schritt

KN.5b/c als nächste Scheibe: allen bisher ungekennzeichneten Einträgen stufe
und muster zuordnen (nur vorhandene Kennungen aus kurse/plan/muster.json,
sofern inzwischen integriert), Reihenfolge mit geschätztem Lerngewinn
Häufigkeit × Punktverlust bei 1200–1800 × Übertragbarkeit berechnen und in
endspiele.md dokumentieren. Alle IDs, 25 vorhanden-Zuordnungen, drei
Pilotbelege und den neuen Engine-Beleg erhalten. Erst danach KN.1 in
Paketen von 30–40 auf 200 erweitern. KN.2/3 für die übrigen Stellungen offen.
