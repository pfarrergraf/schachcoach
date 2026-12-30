# Runde 2026-12-30T13:09+01:00 · x3 (codex): KN.6 Rang 29 vollständig

Genau eine Scheibe abgeschlossen: n-ferne-opposition (Rang 29).
Nur Kd4 hält den Gewinn am Anfang; Lehrweg Kd4 Kd7 Ke5 Ke7 Kxf5.
29 Halbzüge bis f8=Q, acht weitere bis Qa8# gegen zäheste Gegenwehr.
Drei belegte Fehlzüge mit Remisurteil: f7+, f7 sowie Kd2 am Anfang.
258 Stellungsbelege samt Alternativen und Übungsbaum liegen unter
/tmp/schachcoach-kurse/tb/serie/n-ferne-opposition.6a595f59.json.
Zwei vollständige Offline-Läufe bytegleich, 0 Netzabfragen. Rohcache:
/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh.
Plan-Datei jetzt 201041 Bytes; die überschrittene 200-KB-Zielmarke ist
unter wiring gemeldet. Volltabellen bleiben extern. KN.6 bleibt als
Gesamtpunkt offen; TASKS.md und Shared Files unverändert.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün.
- Direkter Tablebase-Test: 86 bestanden, 0 Fehler, 3 bestehende Skips;
  neue Formprüfung, motivbezogene Regression und Abgleich mit externer
  Ablage bestanden.
- Direkter Plan-Test: 13 bestanden, 0 Fehler.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- node --test tests/*.test.mjs: 191 Testdateien, 175 grün, 16 rot.
  Dieselben fremden Testdateien wie im vorigen Lauf: be-messung;
  kurs-film-bild/kern/meta/reihe sowie kurs-film; kurs-seite-browser;
  kurse-london/nachtrag/pilot-muster/serie-e-italienisch/serie-m/ton-adresse;
  profil; syntax; varianten. Keine KN-Fehler. Gemäß Übergabe keine
  weitere Untersuchung fremder Fehler; bisher dokumentierte Sandbox-
  Sperren bzw. fremde Browserprobe. Runner fährt volles Gate außerhalb
  der Sandbox vor Merge. Bereitmeldung nach Regel für fremde Befunde.
- git diff --check: grün.
- Logs: /tmp/kn-29-own.log, /tmp/kn-29-own-direct.log,
  /tmp/kn-29-plan-direct.log, /tmp/kn-29-gate-tests.log,
  /tmp/kn-29-gate-check.log.

## Nächster Schritt

KN.6 Rang 30 n-philidor-von-hinten offline vollständig erzeugen, danach
Rang 31 n-turm-seitenschach. Rohcache ausdrücklich wie oben angeben.
KAI bestätigt Belege in kn-tb10. Bei fehlendem Lehrplan-Beleg FEN an
/tmp/kn-fehlt-2.txt anhängen und sofort nächsten belegten Rang nehmen.
Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.

---

# Runde 2026-12-30 · x3 (codex): Merge-Gate ee710a1ef0 eingeordnet

Die gemeldete Merge-Blockade betrifft ausschließlich die fremde Browserprobe
`tests/kurse-ton-adresse.test.mjs:85`: erwartet `[Kurs., Fest.]`, tatsächlich
`[Kurs.]`. Test, `voice.js` und `sw.js` sind gegenüber `main` unverändert
(`git diff main --` für diese drei Dateien leer). Die Probe gehört zu KU;
KN darf diese Dateien nicht ändern. Befund unter `wiring` an Integrator/KU
übergeben. Keine Fachdateien geändert, keine Planpunkte abgehakt.

## Prüfung

- `node --test tests/kurs-plan-n*.mjs`: beide Testdateien grün.
- Direkter Tablebase-Test: 83 bestanden, 0 Fehler, 3 bestehende Skips.
- Direkter Plan-Test: 13 bestanden, 0 Fehler.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 vorhandene Hinweise.
- `node --test tests/*.test.mjs`: 191 Testdateien, 175 grün, 16 rot.
  Dieselben fremden Testdateien wie im zuvor dokumentierten Sandbox-Lauf;
  keine KN-Fehler. Keine weitere Untersuchung fremder Tests.
- Logs: `/tmp/kn-merge-gate-tests.log`, `/tmp/kn-merge-gate-check.log`,
  `/tmp/kn-merge-own-tests.log`, `/tmp/kn-merge-own-tb-direct.log`,
  `/tmp/kn-merge-own-plan-direct.log`.

Erneute Bereitmeldung gemäß Spurregel für Befunde außerhalb der eigenen
Grenzen, die bereits auf main bestehen. Das volle Gate muss der Runner
außerhalb der Sandbox ausführen; der KU-Browserfehler ist weiterhin offen.

## Nächster Schritt

KN.6 Rang 29 n-ferne-opposition offline vollständig erzeugen; danach 30 und 31.
KAI bestätigt Belege in kn-tb10. Bei fehlendem Lehrplan-Beleg FEN an
/tmp/kn-fehlt-2.txt anhängen und sofort nächsten belegten Rang nehmen.
Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.

---

# Runde 2026-12-30T12:40+01:00 · x3 (codex): KN.6 Rang 28 vollständig

Genau eine Scheibe abgeschlossen: n-vierte-reihe-opposition (Rang 28).
Vorführung: Kc6 d5+ Kb6 d6 Kc6 d7 Kc7 d8=Q+ Kxd8, danach Materialremis.
Drei verlockende Fehlzüge mit belegter bester Gegenwehr: Ke6, Kb7, Kd6;
jeder verliert. 30 Stellungsbelege einschließlich Alternativen und Übungsbaum.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen. Ablage:
/tmp/schachcoach-kurse/tb/serie/n-vierte-reihe-opposition.d9a62643.json.
Plan-Datei: 198737 Bytes. KN.6 bleibt als Gesamtpunkt offen; kein Häkchen gesetzt.

## Prüfung

- node --test tests/kurs-plan-n*.mjs: beide Testdateien grün.
- Direkter Tablebase-Test: 83 bestanden, 0 Fehler, 3 bestehende Skips;
  neuer kompakter Kurs, Regression und externer Belegabgleich alle bestanden.
- Direkter Plan-Test: 13 bestanden, 0 Fehler.
- node tools/check.mjs: grün, 144 Lektionen, drei vorhandene Hinweise.
- node --test tests/*.test.mjs: 190 Testdateien, 174 grün, 16 rot.
  Einzelproben: Sandbox sperrt uv-Cache (read-only), spawnSync node/git/ffmpeg
  (EPERM) und listen (EPERM). profil, varianten und kurse-nachtrag erwarten
  stderr gesperrter Unterprozesse und erhalten leeren Text. Keine KN-Fehler.
  Betroffen: be-messung, kurs-film-bild, kurs-film-kern, kurs-film-meta,
  kurs-film-reihe, kurs-film, kurs-seite-browser, kurse-london,
  kurse-nachtrag, kurse-pilot-muster, kurse-serie-e-italienisch,
  kurse-serie-m, kurse-ton-adresse, profil, syntax, varianten.
- Logs: /tmp/kn-28-gate-tests.log, /tmp/kn-28-gate-check.log,
  /tmp/kn-28-direct.log, /tmp/kn-28-plan-direct.log,
  /tmp/kn-28-be-diagnose.log und /tmp/kn-28-diagnose-*.log.
- git diff --check: grün. Bereitmeldung gemäß Sandbox-Ausnahme;
  der Runner muss das volle Gate außerhalb der Sandbox ausführen.

## Nächster Schritt

KN.6 Rang 29 n-ferne-opposition offline vollständig erzeugen; danach 30 und 31.
KAI bestätigt Belege in kn-tb10. Bei fehlendem Lehrplan-Beleg FEN an
/tmp/kn-fehlt-2.txt anhängen und sofort nächsten belegten Rang nehmen.
Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.

---

# Runde 2026-12-30T12:14+01:00 · x2 (codex): KN.6 Rang 27 vollständig

Antwort kn-tb10 gelesen; KAI hat den Rohcache für Rang 27–31 ergänzt.
Genau eine Scheibe abgeschlossen: n-turm-abtausch-freibauer (Rang 27).
Lehrfolge: Rxd8+ Kxd8 Kf7 Kc7 e7 Kb6 e8=Q, danach 14 Halbzüge bis Matt.
Korrektur gegenüber der alten Übergabe: Nach dem Tausch gewinnt nur Kf7;
sofortiges e7+ hält nur remis. Das verfrühte e7 in der Startstellung verliert
nach Rxd1, Kg7, Kxe7, Kh8. Alle Urteile und Züge sind Tablebase-belegt.

Zwei bytegleiche Offline-Läufe, jeweils 0 Netzabfragen, 206 Stellungen.
Ablage: ~/.local/share/schachcoach/kurse/tb/serie/n-turm-abtausch-freibauer.8242c98b.json
(auch unter /tmp/schachcoach-kurse/tb/serie/ für Sandbox-Prüfungen).
Werkzeug, Daten, Regressionstest und Dokumentation angepasst. KN.6 als Ganzes
bleibt offen; daher kein Häkchen in TASKS.md geändert.

Prüfungen:
- node --test tests/kurs-plan-n-tb.test.mjs: grün; direkter Lauf desselben
  Moduls: 80 bestanden, 3 übersprungen (externe Pilotablagen fehlen).
  Rang 27 einschließlich externer Belege vollständig geprüft.
- node --test tests/kurs-plan-n.test.mjs: grün.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- node --test tests/*.test.mjs: 171/187 Testdateien bestanden, 16 rot.
  Alle KN-Dateien grün. Fehlerdateien: be-messung, kg-gegner, kg-warnung,
  kurs-film-bild, kurs-film-kern, kurs-film-meta, kurs-film,
  kurs-seite-browser, kurse-london, kurse-nachtrag, kurse-pilot-muster,
  kurse-serie-e-italienisch, kurse-serie-m, profil, syntax, varianten.
  Einzelproben bestätigen uv-Cache schreibgeschützt (be-messung),
  spawnSync node/git/ffmpeg EPERM (Film, Kurse, Syntax), listen EPERM
  (Filmserver); profil/varianten erhalten leere Kindprozess-Ausgabe.
  kg-warnung und kg-gegner bestehen die Einzelproben (kg-gegner: 12/12).
  Der Browserfehler wurde nicht separat wiederholt; der Runner muss das
  volle Gate außerhalb der Sandbox ausführen. Keine fremden Dateien geändert.
  Logs: /tmp/kn-gate-tests.log, /tmp/kn-gate-check.log,
  /tmp/kn-rang27-direkt.log, /tmp/kn-diagnose-*.log.

Bereitmeldung nach Sandbox-Ausnahme über commit.json; ready im Beiblatt
bleibt null, bis der Runner die Commit-SHA einträgt. Kein eigener Commit.

## Nächster Schritt

KN.6 Rang 28 n-vierte-reihe-opposition offline vollständig erzeugen.
KAI bestätigt Belege bis Rang 31. Fehlt dennoch ein Lehrplan-Beleg, FEN an
/tmp/kn-fehlt-2.txt anhängen und sofort nächsten belegten Rang nehmen.
Paket 5 und Größenentscheidung zu Rang 25 bleiben zurückgestellt.

---

# Runde 2026-12-30T11:58+01:00 · x2 (codex): KN.6 weiterhin blockiert

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Letzte Antwort weiterhin `kn-tb9` vom 30.12. 10:47; keine Bestätigung
der Cache-Ergänzung. `/tmp/kn-fehlt.txt` und `/tmp/kn-fehlt-details.json`
sind vorhanden. Laut Übergabe benötigen auch die übrigen freigegebenen
Serien-Einträge neue Belege. Paket 5 und die Größenfrage zu Rang 25 bleiben
zurückgestellt. Keine weiteren Netzversuche oder unveränderten Offline-Proben.

Nur Status und Beiblatt aktualisiert. Keine Implementierungsänderung, deshalb
keine Gates wiederholt, kein Commit-Auftrag und keine Bereitmeldung.

## Nächster Schritt

Bestätigung der Cache-Ergänzung in der Antwortdatei prüfen. Danach Rang 27
wie im Beiblatt abschließen; bis dahin keine identischen Proben wiederholen.

---

# Runde 2026-12-30T11:51+01:00 · x2 (codex): KN.6 wartet auf Tablebase-Belege

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Letzte Antwort weiterhin `kn-tb9` vom 30.12. 10:47; keine Bestätigung
des ergänzten Rohcaches. `/tmp/kn-fehlt.txt` und
`/tmp/kn-fehlt-details.json` sind vorhanden. Gemäß Übergabe keine weiteren
Netzversuche und keine unveränderte Offline-Probe. Die übrigen freigegebenen
Serien-Einträge benötigen laut Übergabe ebenfalls neue Belege; Paket 5 und
die Größenentscheidung zu Rang 25 bleiben zurückgestellt.

Nur Status und Beiblatt aktualisiert. Keine Implementierungsänderung, deshalb
keine Gates wiederholt, kein Commit-Auftrag und keine Bereitmeldung.

## Nächster Schritt

Bestätigung der Cache-Ergänzung in der Antwortdatei prüfen. Danach Rang 27
wie im Beiblatt abschließen; bis dahin keine identischen Proben wiederholen.

---

# Runde 2026-12-30T11:45+01:00 · x2 (codex): KN.6 weiterhin blockiert

Antwortdatei erneut gelesen: letzte Antwort weiterhin `kn-tb9` vom 10:47,
keine Bestätigung ergänzter Rohbelege. Beide FEN-Übergabedateien in `/tmp/`
sind vorhanden. Keine unveränderte Offline-Probe und keine Netzversuche
wiederholt. Kein anderer freigegebener Punkt ist laut Übergabe unabhängig
von den fehlenden Belegen ausführbar; Paket 5 und Rang 25 bleiben zurückgestellt.
Nur Status und Beiblatt aktualisiert; keine Gates, kein Commit-Auftrag,
keine Bereitmeldung.

## Nächster Schritt

Bestätigung der Cache-Ergänzung in der Antwortdatei prüfen. Danach Rang 27
wie im Beiblatt abschließen; bis dahin keine identischen Proben wiederholen.

---

# Runde 2026-12-30T11:38+01:00 · x2 (codex): KN.6 wartet auf Tablebase-Belege

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Letzte Antwort weiterhin `kn-tb9` vom 30.12. 10:47; keine Bestätigung
des ergänzten Rohcaches. Die Übergabedateien `/tmp/kn-fehlt.txt` und
`/tmp/kn-fehlt-details.json` sind vorhanden, unverändert datiert auf 10:52.
Gemäß Übergabe keine weiteren Netzversuche und keine unveränderte Offline-Probe.
Andere freigegebene Serien-Einträge brauchen laut Übergabe ebenfalls neue Belege;
Paket 5 und Rang 25 bleiben zurückgestellt.

Nur Status und Beiblatt aktualisiert. Keine Implementierungsänderung, deshalb
keine Gates wiederholt, kein Commit-Auftrag und keine Bereitmeldung.

## Nächster Schritt

Antwortdatei auf Bestätigung des ergänzten Rohcaches prüfen. Erst dann Rang 27
wie im Beiblatt vollständig offline erzeugen und prüfen. KAI benötigt weiterhin
`/tmp/kn-fehlt.txt` und `/tmp/kn-fehlt-details.json`. Keine weiteren Netzversuche
ohne geänderte Umgebung; keine unveränderte Offline-Probe wiederholen.

---

# Runde 2026-12-30T11:33+01:00 · x1 (codex): KN.6 wartet auf Tablebase-Belege

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Letzte Antwort bleibt `kn-tb9` vom 30.12. 10:47. Keine Bestätigung
des ergänzten Rohcaches. `/tmp/kn-fehlt.txt` und
`/tmp/kn-fehlt-details.json` sind weiterhin vorhanden (Stand 10:52).
Keine weiteren Netzversuche und keine unveränderte Offline-Probe ausgeführt.

Rang 27 bleibt offen. Laut Übergabe benötigen auch die übrigen freigegebenen
Serien-Einträge neue Belege; Paket 5 und die Größenfrage für Rang 25 bleiben
zurückgestellt. Keine Kursdaten, Werkzeuge, Tests oder Shared Files geändert.
Nur Status und Beiblatt aktualisiert; keine Scheibe abgeschlossen, kein
Commit-Auftrag und keine Bereitmeldung. Gates mangels Implementierungsänderung
nicht wiederholt.

## Nächster Schritt

Antwortdatei auf Bestätigung des ergänzten Rohcaches prüfen. Erst dann Rang 27
mit Lehrplan `Rxd8+`, `e7`, `e8=Q+`, verfrühtem `e7` als Fehlzug, zwei
bytegleichen Offline-Läufen und dem vorgeschriebenen Spur-Gate abschließen.
Keine weiteren Netzversuche ohne geänderte Umgebung; keine unveränderte
Offline-Probe wiederholen.

---

# Runde 2026-12-30T11:26+01:00 · x1 (codex): KN.6 wartet weiter auf KAI

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Letzte Antwort bleibt `kn-tb9` vom 30.12. 10:47. Keine Bestätigung
über ergänzte Rohbelege und keine geänderte Netzumgebung. Die unveränderte
Offline-Probe und Netzversuche wurden gemäß Übergabe nicht wiederholt.

Rang 27 bleibt offen; die fehlenden Stellungen wurden in der vorigen Runde
unter `/tmp/kn-fehlt.txt` und `/tmp/kn-fehlt-details.json` bereitgestellt.
Beide Dateien sind weiterhin vorhanden (erneut geprüft um 11:26).
Die übrigen freigegebenen Serien-Einträge benötigen laut Übergabe ebenfalls
fehlende Belege. Paket 5 und die Größenfrage für Rang 25 bleiben zurückgestellt.

Nur Status und Beiblatt aktualisiert. Keine Kursdaten, Werkzeuge, Tests oder
Shared Files geändert. Keine Scheibe abgeschlossen, kein Commit-Auftrag,
keine Bereitmeldung. Gates mangels Implementierungsänderung nicht wiederholt.

## Nächster Schritt

Antwortdatei auf Bestätigung des ergänzten Rohcaches prüfen. Erst dann Rang 27
mit Lehrplan `Rxd8+`, `e7`, `e8=Q+`, verfrühtem `e7` als Fehlzug, zwei
bytegleichen Offline-Läufen und dem vorgeschriebenen Spur-Gate abschließen.
Keine weiteren Netzversuche ohne geänderte Umgebung; keine unveränderte
Offline-Probe wiederholen.

---

# Runde 30.12.2026 · x1 (codex): KN.6 weiterhin ohne neue Rohbelege

Beiblatt, „Nächster Schritt“, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Die letzte Antwort ist weiterhin `kn-tb9` vom 30.12. 10:47.
Keine Bestätigung des ergänzten Rohcaches; daher gemäß Übergabe weder die
unveränderte Offline-Probe noch einen Netzversuch wiederholt.

KN.6 Rang 27 bleibt bis zu vollständigen Belegen offen. Die fehlenden
Stellungen sind laut voriger Übergabe in `/tmp/kn-fehlt.txt` und
`/tmp/kn-fehlt-details.json` für KAI aufgelistet. Paket 5 und die Größenfrage
zu Rang 25 bleiben zurückgestellt. Kein weiterer freigegebener Punkt ist
laut aktuellem Beiblatt ohne diese Voraussetzungen ausführbar.

Nur Status und Beiblatt gepflegt. Keine Kursdaten, Werkzeuge, Tests oder
Shared Files geändert. Keine Scheibe abgeschlossen, keine Gates erneut
ausgeführt, kein Commit-Auftrag und keine Bereitmeldung.

## Nächster Schritt

Antwortdatei auf Bestätigung des ergänzten Rohcaches prüfen. Erst dann Rang 27
mit Lehrplan `Rxd8+`, `e7`, `e8=Q+`, verfrühtem `e7` als Fehlzug, zwei
bytegleichen Offline-Läufen und dem vorgeschriebenen Spur-Gate abschließen.
Keine weiteren Netzversuche ohne geänderte Umgebung; keine unveränderte
Offline-Probe wiederholen.

---

# Runde 30.12.2026 · x1 (codex): KN.6 – keine neue Antwort zum Rohcache

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei im Haupt-Checkout
geprüft. Letzte Antwort bleibt `kn-tb9` vom 30.12. 10:47; keine Bestätigung
über ergänzte Rohbelege und keine geänderte Netzumgebung. Deshalb weder die
unveränderte Offline-Probe noch einen Netzversuch wiederholt.

Rang 27 bleibt offen. Der vorgesehene Lehrplan `Rxd8+`, `e7`, `e8=Q+`
und der Fehlzug `e7` dürfen erst mit vollständigen Belegen in die Serie.
Der achtsteinige Rang 38 hat bereits Tiefe-30-Belege für beide Schlagantworten;
das ersetzt keine fehlenden Serienbelege. Paket 5 und die Größenfrage für
Rang 25 bleiben gemäß Beiblatt zurückgestellt.

Keine Kursdaten, Werkzeuge, Tests oder Shared Files geändert. Keine Scheibe
abgeschlossen, kein Commit-Auftrag, keine Bereitmeldung. Gates nicht erneut
ausgeführt, da ausschließlich Übergabe und Status gepflegt wurden.

## Nächster Schritt

Antwortdatei auf Bestätigung des ergänzten Rohcaches prüfen. Erst dann Rang 27
wie im Beiblatt vollständig offline erzeugen und prüfen. KAI benötigt weiterhin
`/tmp/kn-fehlt.txt` und `/tmp/kn-fehlt-details.json` aus der vorigen Runde.
Keine weiteren Netzversuche ohne geänderte Umgebung; keine unveränderte
Offline-Probe wiederholen.

---

# Runde 30.12.2026 · x1 (codex): KN.6 – Wartet auf KAI: Tablebase-Liste

Neue Antwort vom 30.12. 10:47 gelesen: lesende Tablebase-Abfragen für
Rang 27 bis 60 sind erlaubt; bei Netzsperre keine Umgehung, FEN-Liste an KAI.
Rang 27 mit Lehrplan `Rxd8+`, `e7`, `e8=Q+` probiert. Genau eine
Netzabfrage unter `flock netz.lock`: `fetch failed`, Ursache
`getaddrinfo EAI_AGAIN tablebase.lichess.ovh`. Keine weiteren Netzversuche.

Anschließend 32 noch nicht in SERIE enthaltene Einträge von Rang 27 bis 60
rein offline gegen den vorhandenen Rohcache geprüft (0 Netzabfragen).
31 Einträge haben jeweils mindestens einen fehlenden Beleg; keiner vollständig.
Rang 38 (`n-durchbruch`) hat mehr als sieben Steine und braucht Stockfish.

Für KAI: `/tmp/kn-fehlt.txt` enthält 31 eindeutige, normalisierte FEN,
je Eintrag die erste fehlende Stellung. Rang und Kennung stehen zusätzlich
in `/tmp/kn-fehlt-details.json`. Nach dem Ergänzen können weitere Belege
fehlen. Erster Eintrag für Rang 27:
`3rk3/8/4PK2/8/8/8/8/7R b - - 0 1`.

Keine Kursdaten, Werkzeuge oder Shared Files geändert. Keine Scheibe
abgeschlossen, kein Commit-Auftrag, keine Bereitmeldung. Das Spur-Gate
nicht ausgeführt: nur Status und Beiblatt geändert, Daten weiterhin blockiert.

## Nächster Schritt

Antwort auf ergänzten Rohcache abwarten. Dann Rang 27 offline mit Lehrplan,
verfrühtem e7 als Fehlzug, Reproduzierbarkeitsprüfung und Spur-Gate abschließen.
Nicht erneut das Netz probieren oder dieselbe unveränderte Offline-Probe
wiederholen. Paket 5 und Größenfrage zu Rang 25 bleiben zurückgestellt.

---

# Runde 30.12.2026 · x1 (codex): KN.6 Offline-Blockade bestätigt

Beiblatt, bisherigen nächsten Schritt, Abschnitt KN und die Antwortdatei gelesen.
Keine neue Ausnahme vom aktuellen Verbot der Live-Aufrufe vorhanden.
Rang 27 (`n-turm-abtausch-freibauer`) erneut mit `serie()` und Lehrplan
`Rxd8+`, `e7`, `e8=Q+` ausschließlich lesend aus dem expliziten Rohcache
`/home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh` geprüft.
Weiterhin fehlt `3rk3/8/4PK2/8/8/8/8/7R b - - 0 1` (nach Th1).
Netzabfragen: 0. Keine Kursdaten oder Werkzeuge geändert.

Keine Scheibe abgeschlossen, kein Commit-Auftrag, keine Bereitmeldung.
Gate nicht ausgeführt: ausschließlich Status und Beiblatt aktualisiert.
Die übrigen offenen Tablebase-Einträge bis Rang 60 waren laut bisherigem
Spurstand ebenfalls offline unvollständig; Paket 5 bleibt zurückgestellt.

## Nächster Schritt

Antwortdatei auf ergänzte Offline-Belege oder ausdrückliche Ausnahme vom
Live-Aufruf-Verbot prüfen. Dann Rang 27 vollständig mit Fehlzug,
Reproduzierbarkeit und vorgeschriebenem Spur-Gate abschließen.

---

# Runde 30.12.2026 · x1 (codex): KN.6 Lehrplan offline geprüft

Beiblatt, nächsten Schritt, Abschnitt KN und die Antwortdatei gelesen.
Keine neue Freigabe oder ergänzten Belege festgestellt. Rang 27
`n-turm-abtausch-freibauer` mit `serie()` und Lehrplan `Rxd8+`, `e7`,
`e8=Q+` erneut geprüft; Rohcache ausdrücklich unter
`~/.local/share/schachcoach/kurse/tb/roh`, `offline:true`.
Erster fehlender Beleg (Alternative Th1):
`3rk3/8/4PK2/8/8/8/8/7R b - - 0 1`.
Null Netzabfragen, keine externen Dateien geschrieben.

Die aktuelle Runner-Vorgabe „keine Live-Aufrufe“ verhindert das Ergänzen.
Andere offene Tablebase-Einträge bis Rang 60 wurden laut vorherigem
Spurstand bereits vollständig auf Offline-Verfügbarkeit probiert; sie
bleiben ohne ergänzte Belege blockiert. Paket 5 bleibt zurückgestellt.
Keine Kursdaten oder Werkzeuge geändert; keine Scheibe fertig,
kein Commit-Auftrag und keine Bereitmeldung. Gate nicht erneut ausgeführt,
weil ausschließlich Status und Beiblatt aktualisiert wurden.

## Nächster Schritt

Offline-Belege ergänzen lassen oder ausdrückliche Ausnahme vom Verbot der
Live-Aufrufe abwarten. Dann Rang 27 mit dem Lehrplan fertigstellen,
verfrühtes e7 als Fehlzug prüfen, Reproduzierbarkeit und Spur-Gate prüfen.

---

# Runde 30.12.2026 · x1 (codex): KN.6 offline weiterhin blockiert

Beiblatt, bisherigen nächsten Schritt, Abschnitt KN und die Antwortdatei im
Haupt-Checkout gelesen. Keine neue Netzfreigabe vorhanden. Anschließend alle
noch nicht in SERIE enthaltenen Einträge von Rang 27 bis 60 mit `serie()` und
`Tablebase({offline:true})` probiert. Alle Tablebase-Einträge scheitern an
mindestens einem fehlenden Rohbeleg; Rang 38 (`n-durchbruch`) hat mehr als
sieben Steine und ist gesondert mit Stockfish zu behandeln.

Die abschließende Probe las ausdrücklich den vorhandenen Rohcache unter
`~/.local/share/schachcoach/kurse/tb/roh`. Wichtig für die nächste Runde:
`TB_ABLAGE` fällt hier mangels Schreibrecht auf `/tmp/schachcoach-kurse/tb`
zurück; eine Probe allein mit `offline:true` findet daher die vorhandenen
Belege nicht. Keine externen Dateien geschrieben, keine Netzabfragen.

Erste fehlende Stellungen der abschließenden Probe ohne neuen Lehrplan:
- Rang 27: `3rk3/8/4PK2/8/8/8/8/6R1 b - - 0 1`.
- Rang 28: `8/8/2k5/8/2KP4/8/8/8 w - - 0 1`.

Keine Kursdaten, Werkzeuge oder Shared Files geändert. Keine Scheibe fertig,
kein Commit-Auftrag, keine Bereitmeldung. Gate nicht erneut ausgeführt, weil
nur Status und Beiblatt aktualisiert wurden und kein bereit-Stand entsteht.

## Nächster Schritt

Fehlende Offline-Belege ergänzen lassen oder ausdrückliche Ausnahme für die
lesende Tablebase-Abfrage abwarten. Dann Rang 27 mit Lehrplan `Rxd8+`, `e7`,
`e8=Q+` vollständig erzeugen und das verfrühte `e7` als Fehlzug prüfen.
Rohcache bei Offline-Proben ausdrücklich angeben (siehe oben).
Rang 25 wegen Größenfrage und Paket 5 weiter liegen lassen.

---

# Runde 30.12.2026 · x2 (codex): KN.6 offline blockiert

Rang 27 (`n-turm-abtausch-freibauer`) im vorhandenen Rohcache geprüft.
Die Startstellung ist belegt; `serie()` benötigt zusätzlich die gewinnende
Alternative `Th1`. Deren Stellung fehlt offline:
`3rk3/8/4PK2/8/8/8/8/7R b - - 0 1`.
Auch der nächste Rang 28 (`n-vierte-reihe-opposition`) ist offline nicht
vollständig: `8/8/2k5/8/2KP4/8/8/8 w - - 0 1` fehlt.
Die Proben liefen ausschließlich lesend mit `offline:true` und dem
vorhandenen Rohcache außerhalb des Repos. Keine Netzabfragen.

Die aktuelle Runner-Vorgabe „keine Live-Aufrufe“ verhindert das Ergänzen.
Keine Kursdaten, Werkzeuge oder Shared Files geändert. Keine Scheibe fertig,
kein neuer Bereit-Stand; Blocker im Beiblatt. Größenfrage weiter offen.

Prüfung: Eigene Testdateien `kurs-plan-n.test.mjs` und
`kurs-plan-n-tb.test.mjs` bestanden (Exit 0). `node tools/check.mjs`
bestanden: 144 Lektionen, drei vorhandene Hinweise. Vollsuite
`node --test tests/*.test.mjs`: Exit 1, 187 Testdateien, 173 bestanden,
14 fehlgeschlagen (u. a. be-messung, kurs-film, profil, syntax, varianten;
alles außerhalb KN, nicht untersucht). Log: `/tmp/kn-tests.log`. Keine neue
Bereitmeldung, weil die eigentliche Datenscheibe unvollständig bleibt.

## Nächster Schritt

Offline-Belege ergänzen lassen bzw. die lesende Tablebase-Abfrage ausdrücklich
freigeben lassen. Dann Rang 27 vollständig erzeugen: Lehrfolge mit Turmtausch
(`Rxd8+`, danach `e7`, `e8=Q+`) und verfrühtes `e7` als Fehlzug prüfen.
Rang 25 wegen der offenen Größenfrage und Paket 5 weiter liegen lassen.

---

# Spur kn – KN.6: Remis-Serie ungleichfarbige Läufer und Randbauer (Rang 24, 26)

## Ergebnis

Zwei weitere Serien-Endspiele, beide Remis-Kurse (der Lernende verteidigt);
jetzt 25. Stellungen unverändert (beide `vorhanden` in endspiele.js), Folge
gegen die Lehrbuchversuche des Angreifers, jeder Halbzug gegen die Tablebase
belegt.

| Kennung | Rang | Folge | Ende | Fehler (Tablebase) | Belege |
| --- | ---: | --- | --- | --- | ---: |
| n-ungleiche-laeufer | 24 | Lf3 d3 Lg4 d2 Ld1 Kd4 Lc2 Ke3 Ld1 … | Wiederholung | Ka4 (Kc4), nach Lf3 d3: Ld5 (Kxd5), beide verloren | 45 |
| n-randbauer | 26 | Kc2 Ka1 Kc1 a2 Kc2 | Patt | Kd2 (Kb2), verloren | 12 |

- n-ungleiche-laeufer: Der König bleibt vor dem b-Bauern (b3 in jeder
  Stellung), der Läufer bewacht d1 von weitem, blockiert dann auf d1 und
  weicht dem König nach c2 aus. Passt zu den Tipps in endspiele.js (Ka4
  verliert, Läufer nicht nach d5/c6).
- n-randbauer: König auf der c-Linie, bis Schwarz nur das Patt bleibt.
- Widerlegungen der Läufer-Fehler bewusst nur ein Halbzug (`n:1`): Für die
  verlierende Seite wählt das Werkzeug den schnellsten Verlust (z. B. Ld5+
  als Opfer); das ändere ich nicht allgemein, weil sonst bestehende
  Widerlegungen in fertigen Kursen kippen.

## Prüfung

- 151 neue Tablebase-Abfragen (Proben), alle unter flock netz.lock.
- Zwei Offline-Läufe `--serie --offline`: 0 Abfragen, endspiele.json
  bytegleich (195837 Bytes). Gegenüber main nur die zwei neuen Einträge geändert.
- Ablage: serie/n-ungleiche-laeufer.5afd4f90.json, serie/n-randbauer.f9a39319.json.
- Eigene Tests (kurs-plan-n-tb, kurs-plan-n): 93 von 93 bestanden.
- Gate: node --test tests/*.test.mjs 1916 Tests, 1911 bestanden, 4 übersprungen
  (ke, wie bisher), 1 Fehler fremd: kg-warnung Zeitgrenze (445 ms unter Last),
  einzeln wiederholt 5/5 grün, Datei unverändert gegen main. node tools/check.mjs grün.

## Größe

endspiele.json hat jetzt 195837 Bytes (Test prüft nur je Eintrag ≤ 20 KB,
keine Gesamtgrenze). Entscheidung offen (wiring): bisMatt/vergleich in die
Ablage verlagern?

## Nächster Schritt

Zuerst Antwortdatei lesen (Größe!). Dann n-turm-abtausch-freibauer (27,
dtm 3, winzig, auch ohne Antwort sicher). n-bauernhebel (25, dtm 29) bringt
die Datei vermutlich über 200 KB: nur mit Antwort zur Größe oder nach
Verlagerung von bisMatt/vergleich. Danach weiter nach Rang bis 60.
Abfragen nur unter flock; Läufe mit langem Zeitlimit im Hintergrund.
Paket 5 (121 bis 160) bleibt liegen.

Stand: 30.12.2026; Konto c3 (claude).
