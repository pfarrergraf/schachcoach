# KN – erstes Auswahlpaket (29.12.2026)

## Ergebnis

KN.1, ausdrücklich verlangte erste Übergabe: 30 von 200 Einträgen in
`kurse/plan/endspiele.json`. Alle 25 vorhandenen Stellungen genau einmal mit
`vorhanden`, fünf Ergänzungen, sechs Gruppen, Rang 1–30. Die drei Pilotkennungen
sind `n-turmmatt`, `n-schluesselfelder`, `n-lucena`.
Gewichtung und Tabelle stehen in `docs/meisterkurse/endspiele.md`.
Ziele sind noch keine neu belegten Urteile: alle Einträge `pruefung: "offen"`.
Keine Tablebase-Abfrage, keine GPU, keine nachinstallierten Abhängigkeiten.
TASKS.md bleibt unverändert: KN.1 ist mit 30/200 noch nicht abgeschlossen.
Beiblatt, Status und Antwortdatei waren beim Start nicht vorhanden;
`handoff/lanes/BEISPIEL.json` diente als Muster (templates/lane.json fehlt).

## Tests

- `node tests/kurs-plan-n.test.mjs`: 5/5 grün. Pflichtfelder, Gewichtung,
  Legalität, Spiegelungen/Drehungen mit zulässigem Farbtausch, vollständige
  Übernahme, Patt bei Damen- statt Turmunterverwandlung und Dokumentation.
- Vorgeschrieben: `node --test tests/*.test.mjs`: Exit 1; 148 von 152
  Testdateien grün, darunter KN. Laufzeit etwa 86 Sekunden.
- Vorgeschrieben: `node tools/check.mjs`: Exit 0, 144 Lektionen,
  drei vorhandene Hinweise (damiano, fishing-pole, kg-trap).

Die vier fremden Fehler wurden einzeln nachgestellt. Die betroffenen Testdateien
unterscheiden sich nicht von main:

- be-messung.test.mjs: uv kann unter `/home/benjamin_graf/.cache/uv` keine
  temporäre Datei anlegen (Read-only file system).
- syntax.test.mjs: `spawnSync /usr/bin/node EPERM`.
- profil.test.mjs: Test BE.28 Werkzeug erwartet „Schlüsseldatei fehlt“,
  erhält aber leeres stderr vom Kindprozess. Ursache hier nicht abschließend
  belegt, bitte beim vollen Runner-Gate prüfen.
- varianten.test.mjs: Test der check.mjs-Negativfälle erwartet „v falle kostet nur“,
  erhält aber leeres stdout vom Kindprozess. Ursache hier nicht abschließend
  belegt, bitte beim vollen Runner-Gate prüfen.

Keine fremden Dateien repariert. Gemäß Spurenregel verhindern vorhandene
Befunde außerhalb der Grenzen die Übergabe nicht; Details ebenfalls unter wiring.
Logs nur unter `/tmp/kn-*.log`, nicht Bestandteil der Übergabe.

## Nächster Schritt

KN.1 um das nächste Paket von 30–40 eigenständigen Stellungen erweitern
(Zielumfang dann 60–70). Weitere Bauern-, Turm-, Leichtfiguren- und
Damenmotive sowie Rettungen priorisieren, keine bloßen Spiegelvarianten.
Ränge anhand dokumentierter Nutzenwerte neu sortieren; Kennungen und die
25 vorhanden-Zuordnungen erhalten. Dokumentation und KN-Tests mitziehen.
KN.1 erst bei 200 Einträgen abhaken. KN.2 prüft danach die bislang offenen
Zielvorgaben reproduzierbar; KN.3 liefert zuerst die drei vollständigen Piloten.
