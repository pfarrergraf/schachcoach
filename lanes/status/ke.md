# Spur KE – London-Gerüst KE.2 übergeben

## Ergebnis

Genau eine Scheibe: London-Pilot aus KE.2, keine weiteren Eröffnungen und keine Lehrtexte.
`kurse/plan/eroeffnungen.json`: `kurse[0].hauptfilm` mit drei Meisterpartie-Kandidaten,
Quellen (Spieler, Turnier, Ort, Datum, Runde, Explorer-Kennung/PGN-Adresse, Hash),
Auswahlgrund, Buchvergleich und vollständiger Hauptfolge samt Herkunft je Halbzug.
Gewählt: Ding Liren–Nepomniachtchi, WM Astana 16.04.2023, Partie 6, Explorer yh8eWsbQ.
87 legale Halbzüge bis 44.Df7, Ergebnis 1–0, kein Matt auf dem Brett.
Start plus 87 FEN/EPD mit Quellenkennung für KE.3. Status ausdrücklich ungeprüft;
noch keine Engine-Werte, Zugzeichen oder Abweichungsrechnungen.

Die genaue Buchstellung nach 8…Ld6 hat im Explorer 0 Weißsiege/4 Remis/3 Schwarzsiege.
Deshalb frühere gemeinsame Stellung verwendet: Die gewählte Partie erreicht per
Zugumstellung die Buchstellung bis 7…e6; 8.Lb5 statt 8.Lg3 ist ausdrücklich vermerkt.
Alternativen: Kramnik–Sjugirov (Doha 2015, 111 Halbzüge), Erigaisi–Le (Biel 2023,
75 Halbzüge). Alle drei Weißsiege legal geprüft. Originale Partie unverändert,
alle Halbzüge M; Buchvergleich getrennt, kein unbelegtes B.

Sechs erlaubte, rein lesende Explorer-Aufrufe, nacheinander mit mindestens einer
Sekunde Abstand; kein 429, kein Schlüssel, keine Anmeldung. Rohe Antworten unter
`/tmp/ke-masters-*.json`, `/tmp/ke-<Explorer-ID>.pgn`, nichts in .cache/.
Die erste orientierende Aufbauabfrage zählt nicht als Buchbeleg. Zwei gezielte
Stellungsantworten sind mit URL, Hash, Ergebniszahlen und Kandidatenkennungen belegt.
Generator und Dokumentation vollständig offline reproduzierbar.

## Prüfung

- `node --test tests/kurs-plan-e*.mjs`: beide Testdateien grün.
- Direkt ausgeführte KE-Tests: 4 neue Pilotprüfungen und 5 Auswahlprüfungen grün.
- `node tools/kurs-linien.mjs --check`: grün.
- `node --test tests/*.test.mjs`: Exit 1, 151/155 Testdateien bestanden, etwa 89 Sekunden.
  Dieselben vier Sandbox-Probleme wie vor dieser Scheibe: be-messung (uv-Cache
  schreibgeschützt), syntax (spawnSync /usr/bin/node EPERM), profil und varianten
  (leeres stderr des synchron gestarteten Unterprozesses). Direktdiagnosen bestätigen
  dieselben Fehler. Keine dieser Dateien wurde geändert.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, drei bekannte Gambit-Hinweise
  damiano, fishing-pole, kg-trap. STOCKFISH auf /home/benjamin_graf/.local/bin/stockfish gesetzt.
- `git diff --check`: grün.

Logs nur /tmp: ke-gate-tests.log, ke-gate-check.log, ke-pilot-tests.log,
ke-pilot-direct.log, ke-selection-direct.log, ke-{be,syntax,profil,varianten}-diagnose.log.
Sandbox-Ausnahme genutzt: bereit für volles Runner-Gate vor dem Merge.

## Übergabe

Keine Shared Files geändert. TASKS.md bleibt unverändert: KE.2 ist erst nach allen
20 Eröffnungen vollständig. Keine zusätzlichen Abhängigkeiten, kein Server, keine GPU.
Antwortdatei /mnt/c/ai/Schachcoach/handoff/answers/ke.md fehlt weiterhin.
Commit-Auftrag mit ready:true; kein eigener Commit und kein selbst gesetzter ready-SHA.

## Nächster Schritt

London-Pilot für KA vervollständigen: KE.3 mit tools/kurs-linien.mjs vorbereiten,
Start plus 87 Stellungen aus hauptfilm rechnen (Tiefe 22; Schlüsselstellungen Tiefe 26,
MultiPV 3; höchstens 10 Threads, nice -n 15, STOCKFISH=/home/benjamin_graf/.local/bin/stockfish).
Fortsetzbare Zwischenstände ausschließlich /tmp/schachcoach-kurse/ oder erlaubter
externer Datenordner, nie .cache/. Danach KE.4 für London, anschließend KE.2 in Listenfolge
mit Italienisch fortsetzen. Keine Lehrtexte; Status noch meisterfolge-ungeprueft.
