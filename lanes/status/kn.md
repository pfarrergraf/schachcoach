# Spur kn – KN.6, erstes Serienpaket

## Ergebnis

Fertig: `n-opposition`, `n-quadrat`, `n-damenmatt`, `n-sechste`, `n-halten`.
Gewinnfolgen führen gegen zäheste Verteidigung bis Matt; das Remisbeispiel
endet nach e8=D+ Kxe8 mit blanken Königen. Geprüfte Lehrzüge: Kd4, a5,
Dd3, Kd6, Ke7. Jeder Aufbauzug hält das Tablebase-Urteil.

Im Repo: Plan, Folge, gegebenenfalls bisMatt, Ende, Starturteil und 1–3
Fehlzugfragen. Die Fragen betreffen das Kursmotiv vor der Umwandlung;
keine wiederholten Fragen und keine beiläufigen Unterverwandlungen.
Die Pattfalle des Damenmatts steht in einem ausdrücklich belegten Nebenweg
(`fehler[].vor`), der keine zäheste Verteidigung behauptet.

Externe Ablage: `/home/benjamin_graf/.local/share/schachcoach/kurse/tb/serie/<id>.json`
mit `eintrag`, `stellungen`, `auch`, `baum`. Kein Ausweichen nach /tmp nötig.
1003 unterschiedliche Tablebase-Stellungen. Die gesamte Kursliste mit
120 Einträgen belegt 165726 Bytes. Kein Shared File geändert; KN.6 ist erst
für die ersten fünf fertig und bleibt deshalb in TASKS.md offen.

## Prüfung

- `node --test tests/kurs-plan-n*.mjs`: 45 bestanden, 0 Fehler, 0 übersprungen;
  außerhalb der Sandbox mit Zugriff auf sämtliche externen Belege geprüft.
- `node tools/check.mjs`: Exit 0, 144 Lektionen, drei vorhandene Hinweise.
- `--serie --offline`: null neue Tablebase-Abfragen; Kursdatei bytegleich.
- `node --test tests/*.test.mjs`: in der Sandbox ausgeführt, 169 von 179
  Testdateien bestanden, zehn fremde Fehler. Gemäß Integratorantwort vom
  30.12. 00:07 nicht erneut untersucht; für die Übergabe gelten eigene Tests
  und check. Der Runner fährt das volle Gate vor dem Merge.
- `git diff --check`: sauber.

Protokolle: `/tmp/kn-own-tests.log`, `/tmp/kn-check.log`,
`/tmp/kn-gate-tests.log`, `/tmp/kn-offline.log`.
Kein Commit selbst ausgeführt. Bereit-Anforderung steht in
`handoff/lanes/kn.commit.json`; die SHA setzt ausschließlich der Runner.

## Nächster Schritt

KN.6, Paket 2: `n-turm-grundreihenmatt`, `n-fern`, `n-reserve-tempo`,
`n-springergabel-turm`, `n-turm-hinter-freibauer`. Starturteile zuerst prüfen.
`SERIE`/`SERIENPLAN` ergänzen, die ersten fünf samt Tests behalten. Dasselbe
Werkzeug fortsetzbar unter der Netzsperre ausführen; nach je fünf ready.
Kein neuer Listenblock 121–200 vor KN.6. Hinweise der vorherigen Runde zum
Schach in der Startstellung von n-turm-siebte-reihe bleiben für später gültig.
