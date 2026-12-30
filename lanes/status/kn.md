# Runde 2026-12-30T15:00Z · c1 (claude): KN.6 Rang 44 vollständig

Genau eine Scheibe abgeschlossen: n-damentausch-freibauer (Rang 44, Gewinn).
Weiß steht zu Beginn im Schach (Qd8 gegen Kf6); nur Qxd8+ gewinnt.
Folge Qxd8+ Kxd8 Kf7 Kc7 e7 Kb6 e8=Q, dann 14 Halbzüge bis Qa8#.
Fehlzüge: e7 (Sperre, loss nach Qxd1) und nach dem Tausch e7+ (draw,
Ke8 Ke5 Kxe7). 202 Belege unter
~/.local/share/schachcoach/kurse/tb/serie/n-damentausch-freibauer.a54a6181.json.
Zwei Offline-Läufe bytegleich, 0 Netzabfragen; nur der Rang-44-Abschnitt
in kurse/plan/endspiele.json geändert. Plan-Datei 209514 Bytes.

## Prüfung

- node --test tests/*.test.mjs: 2036/2036 bestanden, 0 Skips, 0 Fehler.
- node tools/check.mjs: grün, 144 Lektionen, 3 vorhandene Hinweise.
- Logs: /tmp/kn-44-own.log, /tmp/kn-44-gate-tests.log, /tmp/kn-44-gate-check.log.

## Nächster Schritt

KN.6 Rang 45 (n-springer-bauer-gabel, Remis) als nächste einzelne Scheibe offline erzeugen (SERIE, SERIENPLAN, ggf. SERIENFEHLER bzw. Remis-Konfiguration in tools/kurs-tb.mjs; Lauf `node tools/kurs-tb.mjs --serie --offline --cache /home/benjamin_graf/.local/share/schachcoach/kurse/tb/roh` zweimal, bytegleich; nur der neue Abschnitt in endspiele.json darf sich ändern; Test in tests/kurs-plan-n-tb.test.mjs). Danach 46, 47, 48. Fehlende FENs an /tmp/kn-fehlt-2.txt anhängen und sofort den nächsten belegten Rang nehmen. Zurückgestellt: Rang 30/31, 33/34, 37, 39 (FENs in /tmp/kn-fehlt-2.txt), Rang 25 (Größenentscheidung), Paket 5.
