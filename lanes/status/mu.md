# Spur MU – Abschlussstand nach mu-schluss1

## Ergebnis dieser Runde

Die jüngste Integratorantwort `mu-schluss1` (30.12., 06:36) verlangt nach der laufenden Scheibe einen Stopp. Der letzte Daten-Nachtrag `mu-gabel1` ist bereits mit `2e779e9de4b5d78add6d86e7ac6c44653f0e0fc4` gemergt. Deshalb keine neue Musterscheibe begonnen. Diese Runde übergibt nur den Abschlussstand; Daten, Werkzeuge, Tests und Shared Files bleiben unverändert.

## Vollständige Stellungsreihen in Rangfolge

„Vollständig“ bezeichnet hier die positiven und negativen Stellungen mit gespeicherten Rechnungen; es bedeutet keine vollständige Abnahme MU.4/MU.5. Stockfish-Belege: Tiefe 26, MultiPV 3. Zugzwang zusätzlich mit gespeicherten Tablebase-Originalantworten.

| Rang | Muster | geht | gehtNicht | Beleg |
| ---: | --- | ---: | ---: | --- |
| 1 | m-gabel | 4 | 2 | Stockfish |
| 2 | m-grundreihe | 4 | 2 | Stockfish |
| 3 | m-ueberlastung | 4 | 2 | Stockfish |
| 4 | m-abzug | 3 | 2 | Stockfish |
| 5 | m-ablenkung | 3 | 2 | Stockfish |
| 11 | m-f7-f2 | 3 | 2 | Stockfish |
| 26 | m-griechisches-geschenk | 6 | 8 | Stockfish |
| 31 | m-zugzwang | 3 | 2 | Stockfish und Tablebase |

Acht Stellungsreihen, insgesamt 52 Stellungen (30 geht, 22 gehtNicht). Der Gabel-Nachtrag hängt eine echte König-Turm-Gabel an; bisherige Kennungen und Stellungen bleiben erhalten.

## Offene Stellungsreihen in Rangfolge

Die folgenden 24 Muster haben Katalogeinträge, aber noch keine geht-/gehtNicht-Reihe und keine Stellungsrechnungen:

- Rang 6: `m-bauernhebel`
- Rang 7: `m-zwischenzug`
- Rang 8: `m-koenig-im-zentrum`
- Rang 9: `m-freibauer`
- Rang 10: `m-spiess`
- Rang 12: `m-hinlenkung`
- Rang 13: `m-springervorposten`
- Rang 14: `m-doppelschach`
- Rang 15: `m-dauerschach`
- Rang 16: `m-fesselung-e-linie`
- Rang 17: `m-turm-siebte`
- Rang 18: `m-ungleiche-rochaden`
- Rang 19: `m-offene-linie`
- Rang 20: `m-laeuferpaar`
- Rang 21: `m-schlechter-laeufer`
- Rang 22: `m-offene-h-linie`
- Rang 23: `m-isolierter-damenbauer`
- Rang 24: `m-schwache-felderfarbe`
- Rang 25: `m-opfer-e6-f7`
- Rang 27: `m-rueckstaendiger-bauer`
- Rang 28: `m-blockade`
- Rang 29: `m-ersticktes-matt`
- Rang 30: `m-minoritaetsangriff`
- Rang 32: `m-festung`

## Weitere offene Abnahmen

- MU.3 bleibt offen; nächster Eintrag nach erneuter Arbeitsfreigabe: m-bauernhebel (Rang 6).
- mu-patt1 bleibt offen: Patt als Rettung und Unterverwandlung sind noch nicht im Katalog; außerdem die Häufigkeit des griechischen Geschenks überprüfen. Keine manuelle Rangkorrektur.
- MU.4 bleibt offen: Nur der Pilot enthält einen Partiebezug (Lasker–Bauer 1889), mit einer gespeicherten Quelle. Der seit mu-weiter1 geforderte Zweiquellen-Beleg ist damit auch dort nicht erfüllt; die übrigen Familien haben keinen eigenen Partiebeleg. Verweis auf dieselbe Königsangriff-Familie bei f7/f2 ist kein zusätzlicher Beleg.
- MU.5 bleibt insgesamt offen; die Tests prüfen die gelieferten Teilmengen. TASKS.md bleibt ohne weiteres Häkchen.

## Gate

Prüfung nach der ausdrücklichen Gate-Anpassung in handoff/answers/mu.md (mu-pilot, 00:12): eigene Tests und check, keine erneute volle Suite. Der Runner fährt das volle Gate vor dem Merge.

- `node --test tests/kurs-plan-m*.mjs`: 3/3 Testdateien grün.
- `node tools/check.mjs`: grün, 144 Lektionen, drei vorhandene Hinweise.
- `git diff --check`: grün.
- Übergabe als `ready:true` im Commitauftrag; SHA trägt ausschließlich der Runner ein.

Logs: `/tmp/mu-schluss-tests.log`, `/tmp/mu-schluss-check.log`.

## Nächster Schritt

Anhalten gemäß mu-schluss1. Auf erneute Freigabe des Integrators warten; keine neue Scheibe beginnen. Danach zuerst m-bauernhebel, anschließend mu-patt1; MU.4/MU.5 bleiben offen. Datenstand und Kennungen der gelieferten Reihen beibehalten.
