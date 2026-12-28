# Spur BE – Einbau von Blickschule und Begleiter

## Stand

- **BE.1 erledigt** (325486a, Nachtrag ceed226): Taktik › „Blickschule“ als Unterseite (`og='#blick'`) mit Stufe, Stand je Klasse und den
  drei Formen Zuschauen, Geführt (Stufe 1 und 2) und Frei mit Uhr (Stufe 3). Schritt in „Heute“: `kurSchritte()` hängt
  über `Ln.blickSchritt` einen Schritt `k|blick` hinter den letzten Kurschritt, wenn die Empfehlung (`kurPlan` →
  `empfehlung`) an `drohung` oder `sicherheit` arbeitet und nicht alle Stufen bestanden sind. Auslöser so gewählt, weil
  PLAN.md 13.1 die Wirkung der Blickschule an diesen beiden Kompetenzen misst; `transfer.js` bleibt unverändert.
- Nachtrag ceed226: Rückmeldung zum eigenen Zug (Schritt 4, Form F) über `Ln.blickRueck` mit demselben Bezug wie
  `kandidat()`. Vorher hätte die App in 88 Fällen fälschlich „Danach setzt er dich bald matt.“ gesagt und in 1273 Fällen
  eine verpasste Chance als Verlust nach seiner Antwort erklärt. Der Schritt in „Heute“ nimmt seine Zeit aus den Formen
  von drohung und sicherheit (jede behält 60 s), damit die Kur höchstens die Hälfte der Einheit bleibt.
- Speicher: `S.bs` (nur erste Versuche je Aufgabe und Stufe, höchstens 270 Einträge), `S.bz` (gesehene Folgen). Alter
  Stand und alter Export laden unverändert (Import prüft nur Typen vorhandener Schlüssel; Test in `tests/be.test.mjs`).
- Protokoll: Antworten aus `kompetenzAntworten()` gehen schon mit `kp` und `y:'blick'` ins Protokoll (Grundlage für BE.6;
  der dort verlangte Test zum Übungskanal steht noch aus).
- `sw.js`: `sc-44`, dazu `blickschule.js`, `blickschule.json`, `blickschule-wert.json` (alle auf `main`).
- `tests/te.test.mjs`: Prüfung der Cache-Version von „genau sc-43“ auf „mindestens sc-43“ gelockert.
- Gate: `node --test tests/*.test.mjs` 479/479 grün, `node tools/check.mjs` grün (3 bekannte Hinweise an Gambits).

## Für den Integrator (Browser)

- Ablauf aller drei Formen ohne Konsolenfehler ist **nicht** im Browser geprüft (kein Browserplatz in dieser Runde).
  Bitte prüfen: Taktik › Blickschule › Zuschauen, Geführt (Schritt 1 Felder antippen, Schritt 2 Zug des Gegners ziehen),
  Frei mit Uhr; „Heute“ mit laufender Kur für drohung oder sicherheit.
- Bekannte Lücke: Schritt 1 (Felder antippen) geht nur mit Zeiger, nicht mit der Tastatur (das Brett aus `board.js`
  meldet ohne Zugrecht „nicht am Zug“).

## Befund im Modul (für den Integrator, kein Blocker)

- `blickschule.js`, Schritt 4: Die Frage f4 lautet „Mein Zug: Was antwortet er darauf mit Schach oder Schlagen?“, aber
  `werte(A, 4, …)` erwartet bei einem Fehler die gespeicherte Widerlegung, und die ist in 623 von 1652 Fehlerzügen der
  90 Aufgaben ein ruhiger Zug. Die App fragt darum nach „seiner stärksten Antwort“ und lässt jeden Zug des Gegners zu.
  Vorschlag: f4 auf „Was ist seine stärkste Antwort?“ ändern oder `werte` auf Schachs und Schlagzüge beschränken.

## Nachvertonen (Sammlung für BE.5)

Neue feste Texte in `app.js`, bisher stumm (`null`) oder ohne Clip: „Dafür fehlen die Daten. Öffne die App einmal mit
Internet.“, „Tippe deine Figuren an, die er jetzt angreift, und seine, die ungedeckt sind.“, „Zieh seinen Zug oder tippe
auf „Nichts droht“.“, „Zieh deinen stärksten Schach- oder Schlagzug oder deine Drohung. Sonst tippe auf „Nichts
davon“.“, „Zieh deinen Zug.“, „Jetzt seine stärkste Antwort. Schadet dir keine, tippe auf „Keine“.“, „Diesen Zug kann ich nicht prüfen. Nimm
einen anderen.“, „Richtig.“, „Teilweise richtig.“, „Nicht ganz.“, „Dein Zug.“; dazu alle `BAUSTEINE` aus
`blickschule.js` (Fragen f1 bis f4 und die Sätze der Folgen).

## Nächster Schritt

BE.2: Eigene Fehler der Art „Drohung übersehen“ (`art=='drohung'` im Fehlervorrat `X.F`) laufen durch die geführte
Routine. Die Drohung rechnet Stockfish im Browser wie in `critical()`; dafür aus Fehlerstellung und Gegnerzug eine
Aufgabe mit `wert` bauen (Freizug, Züge) und `bsGefuehrt` darauf anwenden. Test mit erfundenen Beispielfehlern.
