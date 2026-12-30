# Spur mu – 30.12.2026

## Stand

mu-hash1 erledigt (20f851e): hauptfilmSha256 und die Hash-Behauptung im Test gestrichen; die Prüfung, dass London-Stellungen außerhalb der Hauptfolge liegen, rechnet aus den aktuellen Daten.
mu-vielfalt erledigt (aa069fc): m-griechisches-geschenk hat jetzt 6 geht und 8 gehtNicht; Gegenbeispiele streuen über g5 (5, bestehend), f6, flucht, dame.
- colle-f6-nein (Partner colle-ja): Springer e8 statt c6; nach Kg8 Dh5 gehen zwei Springer nach f6. Verlust 5,53; bester Zug im Zweig Sef6.
- london-flucht-nein (Partner london-ja): Springer h5 statt d7, deckt f4; nach Sg5+ ist Kh6 bester Zug. Verlust 2,59.
- alapin-dame-ja/-nein (neues Paar): Dame e2 gegen b3; ja bester Zug +5,23, nein Verlust 5,01, Dh5 nach Kg8 illegal.
Alle Tiefe 26, MultiPV 3, vier Fäden, nice 15; die zehn bestehenden Stellungen bytegleich (aus dem Cache), Kennungen stabil.
pruefePilot prüft je fehlender Bedingung einen eigenen Widerlegungszweig und dass der Mechanismus der beste Zug ist; mindestens vier verschiedene Bedingungen.
Gabel-Entwurf für MU.3 zurückgestellt unter /tmp/schachcoach-kurse/muster/gabel-wip.patch (alle drei Paare fehlt:'sicherheit' – muss gestreut werden).

## Prüfung

- node --test tests/kurs-plan-m.test.mjs: 8/8 grün.
- npm run check: Exit 0 (144 Lektionen, drei bestehende Hinweise).
- node tools/kurs-muster.mjs --check: JSON und Dokumentation reproduzierbar.
- git diff --check: grün. Volle Suite laut Integrator (mu-pilot) nicht in der Spur.

## Übergabe

Commit-Auftrag handoff/lanes/mu.commit.json mit ready:true. Kein eigener Commit, kein Push.
Beiblatt ready bleibt null; die Commit-SHA trägt ausschließlich der Runner ein. MU.3–MU.5 bleiben offen.
Keine neuen Pakete. Native Stockfish-Datei nur zum erneuten Rechnen erforderlich. Keine GPU, kein Testserver, keine Live-Aufrufe.

## Nächster Schritt

MU.3: erste Fünfergruppe nach Rang (m-gabel, m-grundreihe, m-ueberlastung, m-abzug, m-ablenkung) als ein fortsetzbarer Skriptlauf über alle fünf Muster. Je Muster mindestens zwei geht und zwei gehtNicht aus mindestens drei Eröffnungen, Gegenbeispiele über die Bedingungen gestreut (je Bedingung höchstens zwei), Mechanismus je Bedingung prüfbar wie im Pilot (zweigeFuer/MECHANISMUS). Gabel-Entwurf /tmp/schachcoach-kurse/muster/kurs-muster.wip.mjs (ganze Datei, von Hand portieren; der Patch passt nicht mehr) als Ausgangspunkt; Kandidatensuche wie /tmp/schachcoach-kurse/muster/vielfalt/suche.mjs (Einzelstein-Mutationen, flach vorsortieren, dann Tiefe 26).
