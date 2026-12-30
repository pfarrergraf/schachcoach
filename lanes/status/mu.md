# Spur mu – 30.12.2026

## Stand

Diese Runde: eine Scheibe, die WERKZEUG-Punkte aus `mu-gegen1` (Variantenprüfung und Brettbehauptungen). MU.3–MU.5 bleiben offen; TASKS.md unverändert.

- Variantenprüfung: `rechneMuster3` rechnet jede spätere Gegnerentscheidung einer Folge (Index 3, 5, …) eigens bei Tiefe 26, MultiPV 3 und legt sie unter `rechnung.gegner` ab. Liegt der gespielte Zug außerhalb der drei Varianten, wird zusätzlich die Stellung danach gerechnet (`nach`). `pruefeMuster3` verlangt die Einträge, prüft FEN und Rechnung und meldet jeden Gegnerzug, der mehr als 0,50 hinter dem besten liegt. Index 1 ist die beste Antwort aus der Rechnung nach dem Schlüsselzug.
- Folgen von `m-abzug` und `m-ablenkung` enden jetzt beim belegten Motivgewinn (`bis` 2–4 statt 21–52 Halbzüge). Danach bleiben fünf spätere Gegnerentscheidungen. Alle fünf sind der beste oder fast beste Zug (Abstand höchstens 0,05).
- Brettbehauptungen: `brett3` prüft in `warum` „ungedeckt … auf Feld“, „Figur greift/trifft/deckt nur …“, „Reihe/Linie … frei“, „hat nur eine Deckungsaufgabe“ und die Feldbeziehungen aus `aussagen` (kurse.js, nur importiert). Zustände („ungedeckt“, „nur“, „frei“) müssen beim Schlüsselzug stimmen (davor oder direkt danach), „nur eine Deckungsaufgabe“ vor ihm, weil die Taktik solche Sätze später von selbst wahr macht; nur Feldbeziehungen dürfen in irgendeiner Stellung der Folge stimmen. Verneinte und bedingte Sätze zählen nicht. Probe: „Der Bauer auf d5 hat nur eine Deckungsaufgabe“ wird in `ueberlastung-london` gemeldet, in `ueberlastung-london-nf4` nicht. Die alten Fehler der Gegenlesung („trifft nur den König“, „die zweite Reihe ist frei“ bei Bauer c2) werden gemeldet, die 27 gelieferten Texte nicht.
- Rechnung unter `/tmp/mu-gegner/` (Cache aus den gespeicherten Rechnungen geimpft, nur fünf neue Stellungen). Cache dauerhaft unter `$HOME/.local/share/schachcoach/kurse/muster/mu3/t26`, Laufvorlage `.../mu3/lauf3.mjs <ordner>`.

## Prüfung

- `node --test tests/kurs-plan-m*.test.mjs tests/kurse-pilot-muster.test.mjs`: 31 bestanden, 0 fehlgeschlagen.
- `node tools/check.mjs`: Exit 0; 144 Lektionen, drei bekannte Hinweise.
- `node --test tests/*.test.mjs`: Exit 0; 1782 von 1782 bestanden.

## Übergabe

Commit `feat(mu): Gegnerzüge der Folgen gerechnet, Brettbehauptungen geprüft` mit `ready` im Beiblatt. ka: Die Abzug- und Ablenkungsfolgen sind kürzer (siehe Wiring).

## Nächster Schritt

`m-gabel` vollständig machen gemäß `mu-weiter1`/`mu-gabel1`: ein viertes geht mit echter Gabel (beide Ziele könnten ziehen, eines fällt), Paare mit gleichem Inventar, `bis` beim Motivgewinn. Dann MU.3 nach Rang (m-bauernhebel), danach `mu-patt1`.
