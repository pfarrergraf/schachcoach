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
- **BE.2 erledigt**: Blickschule-Seite zeigt „Deine Fehler“, sobald der Fehlervorrat (`X.F`) Fehler der Art `drohung` hat.
  Die Fehlereinträge aus `partien.js` kennen den letzten Gegnerzug nicht; `Ln.fehlerAufgabe` spielt dafür die Partie
  (`Pa.alle`, einmal je Start) nach, bis die Stellung vor einem eigenen Zug gleich der Fehlerstellung ist. Den Wert rechnet
  Stockfish im Browser wie `tools/blickschule.mjs` (MultiPV über alle Züge mit 300 000 Knoten, Freizug MultiPV 3 und stille
  Drohung mit je 100 000; `Ln.fehlerWert`). `Ln.fehlerFuehrung` lässt nur Stellungen zu, in denen Schritt 2 eine Drohung
  erwartet, jeder Zug einen Wert hat und der Zug aus der Partie auch nach dieser Rechnung ein Fehler ist; sonst nächster Fehler (höchstens fünf Versuche). Dann `bsGefuehrt` mit Stufe
  min(2, aktuelle) und danach „In der Partie hast du … gespielt.“ mit Widerlegung (`bsKontrolle`). Zählt **nicht** für die
  Stufen (`S.bs` bleibt unberührt), geht aber mit ids `bs:bf:<partie>:<zug>:<kompetenz>` ins Protokoll. Neuer Schlüssel
  `S.bf` (gesehene Fehlerstellungen, höchstens 400), lazy, alter Stand und Export laden unverändert.
  Fehler aus dem PC-Profil sind nicht dabei (anderes Format, ohne `art`). Im Browser nicht geprüft.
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
`blickschule.js` (Fragen f1 bis f4 und die Sätze der Folgen); aus BE.2: „Ich rechne die Stellung durch …“, „Gerade passt keiner deiner Fehler „Drohung übersehen“ zu den vier Fragen.“, „Aus deiner Partie vom …“ (mit Datum), „In der Partie hast du … gespielt.“ (mit Zug).

## Nächster Schritt

BE.3: Begleiter im Sparring und in der Partie gegen den Coach mit den Stufen Begleiten, Anstoßen, Still. Vorher
`docs/begleiter.md` (Liste der Aufrufe für den Einbau) lesen; ohne Eintrag schweigt er. Test: nach jedem Gegnerzug mit
Eintrag der richtige Eintrag, Einträge außerhalb des Baums tragen `x:1`.
