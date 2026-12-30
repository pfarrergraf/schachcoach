# Runde 2026-12-30 · x1 (codex): KN.6 Rang 30

Eine Scheibe: `n-philidor-von-hinten` vollständig offline belegt.

Rang 59 war als Nächstes vorgesehen. Nach `Kf1 Ra1+ Ke2` fehlen aber
Belege; der freigegebene Abruf scheitert an `fetch failed EAI_AGAIN`.
Keine Umgehung. Weitere FENs für Rang 59, alternative Lehrwege von Rang 60
und eine Rückenschach-Pendellinie von Rang 30 stehen in `/tmp/kn-fehlt-2.txt`.
Rang 49 fehlt weiterhin der bekannte Beleg. Deshalb den nicht blockierten,
zurückgestellten Rang 30 abgeschlossen.

Lehrweg `Rf1+ Ke5 Kd8 e7+ Kd7 e8=Q+ Kxe8`: Rückenschach treibt den
König zurück, danach deckt der schwarze König das Umwandlungsfeld. Es
bleibt Turm gegen Turm. Die vollständige Folge endet nach 22 Halbzügen in
einer dreifachen Stellungswiederholung.

Zwei kuratierte Fehler verlieren: `Kd8` sofort gegen `Rh8+`, sowie `Kc7`
nach `Rf1+ Ke5 Kd8 e7+` gegen `e8=Q+`.

98 Belege mit allen haltenden Alternativen und Gegenwehr:
`/tmp/schachcoach-kurse/tb/serie/n-philidor-von-hinten.36aca282.json`.
Integrator bitte in die gemeinsame externe Ablage übernehmen. Zwei
Offline-Läufe bytegleich (SHA-256 über Plan und Ablage), 0 Netzabfragen;
Wiederholung unter `netz.lock`. Keine Shared Files geändert. KN.6 bleibt offen.

## Prüfung

- `node --test tests/kurs-plan-n*.test.mjs`: beide Dateien grün.
- `node tests/kurs-plan-n-tb.test.mjs`: 135 bestanden, 11 bestehende externe Altbeleg-Skips; neuer Eintrag samt Belegen geprüft.
- `node tools/check.mjs`: grün, 144 Lektionen, 3 bestehende Hinweise.
- `git diff --check`: grün.
- `node --test tests/*.test.mjs`: gestartet, fremde `be-messung.test.mjs` rot; nach längerem Stillstand beendet (Exit 130, kein vollständiges Ergebnis). Datei gegenüber `main` unverändert. Keine Untersuchung fremder Tests gemäß Antwort `kn-gate`. Runner muss das volle Gate bestätigen.
- Logs: `/tmp/kn-30-{own,direct,gate,check,offline}.log`.

Commit-Auftrag mit `ready:true` für den Runner; `ready` im Beiblatt bleibt
`null`, bis der Runner die Commit-SHA einträgt. Fremder Gate-Befund unter
`wiring`, entsprechend der Integrator-Anweisung kein Hindernis für die Übergabe.

## Nächster Schritt

KN.6 Rang 59 `n-turm-randbauer-g7`: Cache auf nachgelieferte Belege prüfen,
mit echten Angreiferversuchen und passenden Fehlzügen fertigstellen.
Fehlt weiterhin etwas, Rang 60 mit motivbezogener Fehlzugfrage oder Rang 31
mit echter Seitenschach-Lehrfolge offline angehen. Keine Netzsperre umgehen;
FENs an KAI. Rang 30 ist fertig. Turmtausch-Patch nur gemeinsam mit KE-Umbau.
