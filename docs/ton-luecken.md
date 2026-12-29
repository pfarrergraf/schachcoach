# Ton-Lücken (RU.7)

Der Coach soll alles, was er in der Blase oder Aufgabenzeile sagt, auch sprechen. Diese Liste zeigt je Bildschirm und Übungsform,
wo Text erscheint, aber kein Ton kommt. Sie entsteht mit `node tools/ton-luecken.mjs --schreiben` (etwa eine Minute; ohne
`--schreiben` nur die Zusammenfassung und neue Stellen).

## Drei Arten von Lücken

1. **Stumm geschaltet:** `say(text, klasse, null)` bzw. `ask(…, null)`; „bedingt“, wenn das dritte Argument nur in einem Zweig stumm ist
   (`e?.t ? undefined : null`).
2. **Nur `innerHTML`:** ganze Sätze (mindestens vier Wörter und ein Satzzeichen) direkt ins DOM, ohne `say`. Überschriften (`<h1>` bis
   `<h6>`, auch mit Tags darin, `ohneKopf()`) und Knöpfe zählen nicht.
3. **Ohne Sprechform:** der Text geht an die Stimme, aber `voice.js segments()` findet ihn nicht in festen Sätzen und Zugansagen;
   dann bleibt der Coach still (`V.miss`). „Zusammengesetzt“: Daten oder eine Zahl stehen mitten im Satz (`Spiele alles bis Zug ${n}.`).
   Ausnahme „Satz je Wert fest“: Ist der Satz für jede Zahl von 1 bis 20 vertont (`saetze.js alle()`, etwa `Noch einmal ab Zug 7.`;
   die längste Linie in `linien.json` hat 20 Züge), gilt er als gesprochen (`ZAHLEN` im Werkzeug).
   Geprüft werden feste Zeichenketten und Vorlagen im Quelltext (Zug-Platzhalter mit einem Beispielzug gefüllt) und die Texte aus den
   Daten, wie `tools/zeigen-abdeckung.mjs` sie je Übungsform sammelt.

Die Satzliste ist die von `tools/stimme.mjs` (`TEXTE`), dazu die RU-Sätze aus `unterschied.js` `RU6_SAETZE`, die `stimme.mjs` erst nach
dem wiring RU.6 liest. Gelesen werden `app.js`, `baum.js`, `kette.js`, `coachpartie-lauf.js`, `vertiefung-lauf.js`, `kapitel.js`,
`varianten.js` und `folgen.js`. `board.js` fehlt mit Absicht: dessen `say()` ist die Ansage für Bildschirmleser.

## Gründe für Stille

Bewusst stumm bleibt (Spalte „Grund“, `grund()` im Werkzeug):

- **Sparring (BE.3):** Im Sparring spricht nur der Begleiter; `tests/be.test.mjs` verlangt `v===null` für jedes andere `say()`. Das
  Buchende geht über die Aufgabenzeile (`ask`).
- **Zahl im Satz:** Uhr, Zählung, Wertung, Datum. Zahlen gibt es nicht als Bausteine; Sätze mit Zahl bleiben stumm wie in
  `tests/be.test.mjs` (Gesamtlage, Rangliste). Vorschlag für später: Zahlwörter als eigene Bausteine.
- **Klasse `stat`:** Bericht, Herkunft und Wertung neben der Erklärung.
- **Fehlermeldungen** der App.
- **Einzelne Stellen** (`STELLEN` im Werkzeug): Bericht mit Zahlen im Kopf von „Mein Repertoire“, Beschreibung des Modus im Auswahlmenü
  des Kofferpackens (wie ein Knopftext), Köpfe von Fehlerrunde und Prüfung, deren Inhalt die Aufgabenzeile spricht.

## Geschlossen in den Dateien der Spur ru (RU.7 Teil 2)

Feste Sätze der Liste `TON` in `kette.js` (über `RU9_SAETZE` schon in `tools/stimme.mjs`, ohne wiring): „Baum ansehen“ spricht die
Aufgabenzeile („Dein Zug im Repertoire: Sf3.“, „Was spielt dein Gegner?“, „Hier endet der Baum.“) und den Satz nach „Falle zeigen“;
die Zugkarte spricht die Zielzeile (Lektionstitel, sonst „Dein Zug.“), „Das Ziel hier: Zug.“ als eigene Zeile, „Spielbar.“ bzw.
„Spielbar, Stockfish wertet ihn sogar höher.“ mit „Das Repertoire nimmt hier: Zug.“ und den Satz aus `warum.json` zum gespielten Zug;
Fehlerrunde und Prüfung sprechen den Satz aus dem Kopf mit. `tests/ru7.test.mjs` prüft, dass keine Stelle der Spur ru offen ist und
jede Zugkarte des Katalogs ihre Zielzeile und ihre ok-Texte sprechen kann. Mit Grund bleiben die Notizen aus `repertoire.json`
(Abschnitt „Texte aus den Daten“): sie nennen Züge oder Zahlen mitten im Satz und müssen beim Erzeugen umgeformt werden.

Bildschirm und Übungsform kommen aus der umgebenden Funktion (Tabelle `BILDSCHIRM` im Werkzeug). „zuständig“: `ru` schließt in
`baum.js`, `kette.js` und an den Repertoire-Stellen in `app.js` (`baumStart`, `koffer`, `zugKarte`); „andere Spur“ für die übrigen
Stellen in `app.js` und den Lauf-Dateien, „Integrator“ für Shared Files.

## Hinweis in `npm run check`

`neu(luecken(), bekannt())` meldet stumme, bedingt stumme und Nur-HTML-Stellen ohne Grund, die nicht im Abschnitt „bekannt“ unten stehen
(Schlüssel aus Datei, Funktion, Art und Textanfang, ohne Zeilennummer). Das braucht keine Satzliste und dauert unter einer Sekunde;
die Sprechform (Art 3) prüft nur das Werkzeug selbst. Nach dem Schließen oder bewussten Lassen einer Stelle:
`node tools/ton-luecken.mjs --schreiben`.

## Stand

<!-- stand:anfang -->
Stand 2026-12-29, `node tools/ton-luecken.mjs`: 97 Stellen im Quelltext, davon 38 offen und 59 mit Grund.
Sprechform geprüft gegen die Satzliste aus `tools/stimme.mjs` (dazu 3532 RU-Sätze, die erst nach dem wiring RU.6 vertont werden) und die Zugansagen.

Spalten: **stumm** = drittes Argument von `say`/`ask` stumm; **bedingt** = stumm in einem Zweig; **nur HTML** = Fließtext nur über `innerHTML`;
**ohne Sprechform** = gesprochen, aber feste Teile fehlen in der Satzliste; **zusammengesetzt** = Daten oder Zahl mitten im Satz. Zahl in Klammern: davon mit Grund.

| Bildschirm / Übungsform | stumm | bedingt | nur HTML | ohne Sprechform | zusammengesetzt | Beispiel (offen) |
|---|--:|--:|--:|--:|--:|---|
| App allgemein | 1 (1) | – | – | – | – | – |
| Auswertung eigener Partien | 3 | – | – | – | 1 | „`${h.White\|\|'?'} gegen ${h.Black\|\|'?'}: ${hits?`${hits} ${hits==1?'Wendepunkt':'Wendepunkt“ |
| Blickschule | 1 (1) | – | – | – | 2 | „${x?.titel\|\|`Stufe ${s}.`} ${Bs.satz('er_spielt',{zug:A.schritte[1].zug.uci},A.vor).t}“ |
| Chance verwerten | 2 (2) | – | – | – | 1 (1) | – |
| Coach-Partie | 2 (1) | 1 | – | – | – | „'Was wäre, wenn …?'“ |
| Deine Fehler | 1 | – | – | – | – | „`In der Partie hast du ${de(x.a.san)} gespielt.`“ |
| Erklärung nach dem Zug | 8 (6) | 1 | – | – | 5 (1) | „${wer(s.fen,ich)} ${de(Wl.zeigSatz(s))}“ |
| Ernstfall | 2 | – | – | – | – | „`Ernstfall ${name}. Die Uhr läuft ab deinem ersten Zug. Keine Hinweise, keine Rücknahme.`“ |
| Folgen | 1 | – | – | – | – | „`${de(b.zug.san)}${b.m}`“ |
| Heute / Training | 1 (1) | – | – | – | – | – |
| Kapitel | 10 (8) | 3 (1) | – | – | – | „`${o.opfer=='w'?'Weiß':'Schwarz'} will ${de(o.zug)} spielen.`“ |
| Kofferpacken | – | 1 (1) | 3 (3) | – | – | – |
| Lektion | 2 (2) | – | – | – | 1 | „${de(m.san)}. Das ist ${loss>=150?'ein Fehler':'ungenau'}.${g?` ${g}`:''}“ |
| Matt in Zügen | 1 (1) | – | – | – | 1 (1) | – |
| Mein Repertoire | – | – | 1 (1) | – | – | – |
| Musterblitz | 6 (3) | 1 | – | – | – | „'Bereit?'“ |
| Nachbesprechung | 1 (1) | 1 | – | – | – | „x.t“ |
| Nebenvarianten (Lektion) | 4 | 1 | – | – | – | „'Zurück zur Lektion.'“ |
| Partie gegen den Coach | 5 (5) | – | – | – | – | – |
| Prüfung | 4 (4) | – | – | – | – | – |
| Sicher oder Falle? | 1 | – | – | – | – | „`${opp=='w'?'Weiß':'Schwarz'} ist am Zug. Wie nutzt du den Fehler aus?`“ |
| Sparring | 5 (5) | 3 (3) | – | – | – | – |
| Taktik | 3 (3) | – | – | – | 2 | „${side=='w'?'Weiß':'Schwarz'} am Zug. ${themes.includes('hangingPiece')?'Welche gegnerisch“ |
| Vertiefung | – | 1 | – | – | – | „de(t)“ |
| Zugkarten | 3 (3) | – | – | – | – | – |

### Texte aus den Daten

Je Übungsform: Texte aus den Daten (wie `tools/zeigen-abdeckung.mjs` sie sammelt), die sich nicht aus festen Sätzen und Zugansagen zusammensetzen lassen.

| Übungsform | Texte | ohne Sprechform | Beispiele | Grund und Vorschlag |
|---|--:|--:|---|---|
| Lektion | 9002 | 0 | – | – |
| Warum | 196 | 0 | – | – |
| Kofferpacken | 818 | 0 | – | – |
| Repertoire | 319 | 316 | „Dein Weiß-Repertoire: Mit d4 strebst du das Londoner System an und reagierst auf frühe Zentralangriffe. Mit e4 und ...e5 strebst du Italieni“ „Londoner System: Gegen viele Antworten entwickelst du Lf4 vor e3. Danach e3, Sf3, c3, Sbd2, Ld3. Prüfe vorher gegnerische Zentralangriffe: N“ „Nach 1...e5 2.Sf3 Sc6 3.Lc4 spielst du Italienisch: Läufer c4 zielt auf f7, dann c3 und d3, danach wandert der Springer über d2 und f1 nach “ | Notizen aus repertoire.json (Fehler an der Kante, Falle, Übergang, Plan): im Sparring bewusst stumm (BE.3), in „Baum ansehen“ Kästen zum Lesen. Gut zwei Drittel nennen Züge mitten im Satz („Lf4 vor e3. Danach e3, Sf3, c3“), die übrigen Zahlen („1,5 Bauerneinheiten“) oder Namen; eine Satzliste allein hilft nicht. Vorschlag: beim Erzeugen von repertoire.json Sätze ohne Zug und Zahl in der Mitte („fester Satz: Zug.“) bilden, dann als Datenliste in tools/stimme.mjs wie RU6_SAETZE |
| Musterkarten | 16 | 0 | – | – |
| Begleiter | 341 | 0 | – | – |
| Blickschule | 1690 | 0 | – | – |
| Widerlegung | 352 | 243 | „In der Partie kam Lxd5.“ „Dxb7 schlägt den Bauern auf b7, greift den Turm auf a8 an, greift den Springer auf c6 an und ist erzwungen: Jeder andere Zug kostet mindeste“ „Dxa8+ gibt Schach, schlägt den Turm auf a8 und ist erzwungen: Jeder andere Zug kostet mindestens 3,2 Bauern mehr.“ | Sätze rechnet widerlegung.js aus der Engine (Material, Bauernwert mit Zahl, Zug mitten im Satz); vertont sind nur die festen Teile aus FEST. Vorschlag: Vorlagen als „fester Satz: Zug.“ (widerlegung.js, Integrator) |

### Offene Stellen

| Bildschirm | Stelle | Art | Text | Vorschlag | zuständig |
|---|---|---|---|---|---|
| Lektion | `app.js:215` userMove | zusammengesetzt | ${de(m.san)}. Das ist ${loss>=150?'ein Fehler':'ungenau'}.${g?` ${g}`:''} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Erklärung nach dem Zug | `app.js:249` folgeZeig | zusammengesetzt | ${wer(s.fen,ich)} ${de(Wl.zeigSatz(s))} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Erklärung nach dem Zug | `app.js:272` entscheidZeig | stumm | de(E.frage) | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Erklärung nach dem Zug | `app.js:273` entscheidZeig | stumm | de(r.satz) | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Erklärung nach dem Zug | `app.js:332` faustSag | bedingt | de(t) | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Erklärung nach dem Zug | `app.js:470` urteilErklaer | zusammengesetzt | ${KARTE.deinZug} ${zugSatz(fen,m.san,b?.pv[1])} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Erklärung nach dem Zug | `app.js:472` urteilErklaer | zusammengesetzt | ${KARTE.gegner} ${de(KARTE[v.t].replace('{zug}',vm.san))} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Erklärung nach dem Zug | `app.js:473` urteilErklaer | zusammengesetzt | ${KARTE.gegner} ${de(Wl.verlockendSatz(w,v))} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Taktik | `app.js:489` puzzle | zusammengesetzt | ${side=='w'?'Weiß':'Schwarz'} am Zug. ${themes.includes('hangingPiece')?'Welche gegnerische Figur ist ungedeckt?':/mate\| | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Taktik | `app.js:498` puzzle | zusammengesetzt | ${clean?rnd(['Richtig!','Sauber gelöst!','Genau so!']):'Gelöst, aber mit Hilfe.'} ${T?`${THEME[T][0]}. ${THEME[T][1]}`:' | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Ernstfall | `app.js:591` ernstGame | stumm | `Ernstfall ${name}. Die Uhr läuft ab deinem ersten Zug. Keine Hinweise, keine Rücknahme.` | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Ernstfall | `app.js:606` ernstGame | stumm | 'Ich sehe die Partie durch …' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Auswertung eigener Partien | `app.js:678` review | stumm | `${h.White\|\|'?'} gegen ${h.Black\|\|'?'}: ${hits?`${hits} ${hits==1?'Wendepunkt':'Wendepunkte'}`:'kein grober Fehler'}` | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Auswertung eigener Partien | `app.js:679` review | stumm | `${unread} ${unread==1?'Partie konnte':'Partien konnten'} nicht gelesen werden. Prüf den eingefügten Text.` | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Auswertung eigener Partien | `app.js:700` schnell | zusammengesetzt | Lass das Handy am Ladekabel und diese Seite offen. ${sperre?'Der Bildschirm bleibt an.':'Stell den Bildschirm so ein, da | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Auswertung eigener Partien | `app.js:702` schnell | stumm | 'Auswertung läuft.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Blickschule | `app.js:818` bsGefuehrt | zusammengesetzt | ${x?.titel\|\|`Stufe ${s}.`} ${Bs.satz('er_spielt',{zug:A.schritte[1].zug.uci},A.vor).t} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Blickschule | `app.js:841` bsFrei | zusammengesetzt | Das ist ein Fehler. Frage ${r.schritt} hätte ihn gefunden: ${Bs.SCHRITTE[r.schritt-1].frage} | Daten oder Zahl mitten im Satz: in „fester Satz: Zug.“ umformen oder Satz je Wert fest machen | andere Spur |
| Deine Fehler | `app.js:866` bfStart | stumm | `In der Partie hast du ${de(x.a.san)} gespielt.` | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Nachbesprechung | `app.js:876` nbStart | bedingt | x.t | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Sicher oder Falle? | `app.js:1069` sicherKarte | stumm | `${opp=='w'?'Weiß':'Schwarz'} ist am Zug. Wie nutzt du den Fehler aus?` | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Musterblitz | `app.js:1088` musterblitz | stumm | 'Bereit?' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Musterblitz | `app.js:1090` musterblitz | stumm | 'Finde den Zug.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Musterblitz | `app.js:1094` musterblitz | stumm | a?'Das ist es nicht.':'Zu spät.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Musterblitz | `app.js:1097` musterblitz | bedingt | e.text | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Coach-Partie | `coachpartie-lauf.js:58` vertiefen | stumm | 'Was wäre, wenn …?' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Coach-Partie | `coachpartie-lauf.js:124` aufbau | bedingt | deText(t,de) | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Vertiefung | `vertiefung-lauf.js:71` sitzung | bedingt | de(t) | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | andere Spur |
| Kapitel | `kapitel.js:86` blick | stumm | `${o.opfer=='w'?'Weiß':'Schwarz'} will ${de(o.zug)} spielen.` | in „fester Satz: Zug.“ bzw. „Zug, dann fester Rest“ umformen | Integrator |
| Kapitel | `kapitel.js:144` theorieSpiel | stumm | 'Du bist am Zug.' | feste Sätze: drittes Argument weglassen, Satz in saetze.js FEST | Integrator |
| Kapitel | `kapitel.js:168` mitraten | bedingt | SATZ.raten | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Kapitel | `kapitel.js:169` mitraten | bedingt | SATZ.meister | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Nebenvarianten (Lektion) | `varianten.js:101` spiele | stumm | 'Zurück zur Lektion.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Nebenvarianten (Lektion) | `varianten.js:105` frei | stumm | 'Zieh einen Zug, für dich oder für deinen Gegner.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Nebenvarianten (Lektion) | `varianten.js:106` frei | stumm | g.isCheckmate()?'Matt.':'Die Partie ist zu Ende.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Nebenvarianten (Lektion) | `varianten.js:115` frei | bedingt | s | stummer Zweig: Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Nebenvarianten (Lektion) | `varianten.js:118` frei | stumm | 'Zurück zur Lektion.' | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |
| Folgen | `folgen.js:208` zeige | stumm | `${de(b.zug.san)}${b.m}` | Satz fehlt in der Satzliste: in saetze.js FEST aufnehmen | Integrator |

### Bewusst stumm (mit Grund)

| Bildschirm | Stelle | Art | Text | Grund |
|---|---|---|---|---|
| App allgemein | `app.js:54` start | stumm | e.message\|\|'Da ist etwas schiefgelaufen.' | Fehlermeldung der App |
| Lektion | `app.js:210` userMove | stumm | await gm(fen,m.san) | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Lektion | `app.js:210` userMove | stumm | await people(c.fen()) | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Erklärung nach dem Zug | `app.js:343` rangZeig | stumm | de(G.satz) | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Erklärung nach dem Zug | `app.js:343` rangZeig | stumm | de(L.satz) | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Erklärung nach dem Zug | `app.js:344` rangZeig | stumm | de(L.ich.satz) | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Erklärung nach dem Zug | `app.js:354` beurteilt | stumm | de(L.ich.satz) | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Erklärung nach dem Zug | `app.js:465` urteilErklaer | stumm | stat | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Erklärung nach dem Zug | `app.js:476` urteilErklaer | zusammengesetzt | ${KARTE.naechster} ${zugSatz(zb.after,n.san,b.pv[3])} | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Erklärung nach dem Zug | `app.js:477` urteilErklaer | stumm | stat | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Taktik | `app.js:498` puzzle | stumm | `Aufgabe ${rt}, deine Taktikzahl ${S.r} (${d>=0?'+':''}${d})` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Taktik | `app.js:498` puzzle | stumm | `Wiedersehen: Letztes Mal ${Math.round(prev.tl??prev.t1)} s, jetzt ${Math.round(sek)} s.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Taktik | `app.js:505` erklaere | stumm | k | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Partie gegen den Coach | `app.js:545` game | stumm | t | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Partie gegen den Coach | `app.js:550` game | stumm | st | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Partie gegen den Coach | `app.js:556` game | stumm | x.h\|\|satz('eroeffnung_stufe1') | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Partie gegen den Coach | `app.js:578` game | stumm | gx | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Partie gegen den Coach | `app.js:578` game | stumm | st | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Chance verwerten | `app.js:642` verwerten | stumm | `Hier standest du auf Gewinn, ${monat(x)}. ${!x.win?'Es wurde nur remis.':x.win==side?'Dein nächster | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Chance verwerten | `app.js:646` verwerten | stumm | `Gewonnene Stellung. Bring sie sicher nach Hause. Zug ${n+1} von höchstens 15.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Matt in Zügen | `app.js:662` matt | zusammengesetzt | ${M.titel}. Setz in höchstens ${M.zuege} Zügen matt, mit höchstens ${M.sek} Sekunden eigener Bedenkz | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Matt in Zügen | `app.js:665` matt | stumm | `Zug 1 von ${M.zuege}. 0 von ${M.sek} Sekunden.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Blickschule | `app.js:842` bsFrei | stumm | r.richtig?`Gut, kein Fehler, ${zeit}.`:`Kein Fehler, aber ${zeit}. Ziel: höchstens ${Bs.K.UHR_S}.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Nachbesprechung | `app.js:875` nbStart | stumm | `Deine Partie vom ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Prüfung | `app.js:885` pruefung | stumm | `Wieder ab ${new Date(r.ab).toLocaleDateString('de',{weekday:'long',day:'numeric',month:'long'})}.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Prüfung | `app.js:886` pruefung | stumm | `${A.length} von ${r.paare.length} beantwortet.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Prüfung | `app.js:888` pruefung | stumm | `${i+1} von ${r.paare.length}` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Prüfung | `app.js:890` pruefung | stumm | `${w.richtig} von ${w.n} richtig: sichere Züge ${w.klassen.sicher[0]} von ${w.klassen.sicher[1]}, Fe | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Heute / Training | `app.js:926` stepItem | stumm | `${NOTE[a.note]}. ${wann(a)}` | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Zugkarten | `app.js:1047` zugKarte | stumm | `Die Idee: ${E.idee}` | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Zugkarten | `app.js:1047` zugKarte | stumm | `Als Nächstes: ${E.plan.map(p=>p.replace(/^(\d+[.…])(.+)$/,(_,n,z)=>n+de(z))).join(', dann ')}.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Zugkarten | `app.js:1060` zugKarte | stumm | `Die Idee der Lektion: ${E.idee}` | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Musterblitz | `app.js:1088` musterblitz | stumm | `Musterblitz: ${r.n} Aufgaben. Du hast ${r.limit} Sekunden für den ersten Zug. Nur dieser Zug zählt. | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Musterblitz | `app.js:1094` musterblitz | stumm | `Richtig, ${sek.toFixed(1).replace('.',',')} s.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Musterblitz | `app.js:1097` musterblitz | stumm | `${e.treffer} von ${e.n} richtig${e.medianSek!=null?`, mittlere Zeit ${e.medianSek.toFixed(1).replac | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Chance verwerten | `app.js:1181` chance | zusammengesetzt | ${vw?'Hier kannst du einen Vorteil verwerten.':'Hier wartet die Falle.'} ${Math.round(x.p*100)} Proz | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Mein Repertoire | `baum.js:245` baumWahl | text | X Stellungen, bis Zug X , X Fallen, X Übergänge. | Bericht mit Zahlen (Stellungen, Tiefe, Fallen, Übergänge, letztes Sparring): bleibt Anzeige im Kopf |
| Sparring | `baum.js:314` baumSparring | stumm | h.text | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Sparring | `baum.js:319` baumSparring | stumm | x.text | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Sparring | `baum.js:321` baumSparring | bedingt | b.t | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Sparring | `baum.js:324` baumSparring | stumm | be.text | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Sparring | `baum.js:325` baumSparring | bedingt | x.zweig?`Dein Zug (${x.zweig})?`:`Dein Zug im Repertoire? (Zug ${x.n})` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Sparring | `baum.js:331` baumSparring | stumm | r.gut\|\|V?.art=='auch'?`Gut, aber in deinem Repertoire spielst du ${de(r.soll)}.`:`Gesucht war ${de(r | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Sparring | `baum.js:332` baumSparring | bedingt | e?.t?`${de(m.san)}. ${e.t}`:'Richtig.' | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Sparring | `baum.js:340` baumSparring | stumm | b.text | BE.3: im Sparring spricht nur der Begleiter (tests/be.test.mjs); Buchende über die Aufgabenzeile |
| Kofferpacken | `kette.js:271` kettenWahl | text | Ohne Anzeige und ohne Tipp, so weit du kommst. | Auswahlmenü: Beschreibung des Modus wie ein Knopftext; gesprochen wird die Übung selbst |
| Kofferpacken | `kette.js:318` fehlerRunde | text | X Zug X bis X . | Kopf mit Zugnummern; die Aufgabenzeile spricht „Noch einmal ab Zug …“ und den Satz dazu (ask, drittes Argument) |
| Kofferpacken | `kette.js:330` pruefen | text | X Ohne Anzeige so weit wie möglich. | Kopf der Prüfung; die Aufgabenzeile spricht denselben Inhalt (ask, drittes Argument) |
| Kofferpacken | `kette.js:342` pruefen | bedingt | e.fehler?`${e.tiefe} von ${a.laenge} Zügen. ${neu?'Neuer Rekord.':''}`.trim():`Alle ${a.laenge} Züge | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Coach-Partie | `coachpartie-lauf.js:90` spiele | stumm | `Dein Zug? (Zug ${x.nr})` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:90` blick | stumm | `${Math.round(sek)} Sekunden. Das geht noch schneller.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:92` blick | stumm | `${ok} von ${R.length} richtig erkannt.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:118` spiel | stumm | `Deine Zeit: ${Math.max(0,ZEIT-Math.floor((Date.now()-t0)/1e3))} Sekunden.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:118` spiel | bedingt | strafK?.erst&&S==1?SATZ.strafe:'Du bist am Zug.' | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:140` runde | stumm | `${treffer} von ${von} Fallen sauber gelöst.` | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
| Kapitel | `kapitel.js:152` voraus | stumm | F.zug.map((s,j)=>{const p=(erst=='b')+j;return(p%2?j?'':`${nr}… `:`${nr+(p>>1)}. `)+de(s)}).join(' ' | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:156` voraus | stumm | `${ok} von ${n} richtig vorausgesehen.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:160` pruefen | stumm | `${SATZ.halten} Zug ${n+1} von ${p.zuege}.` | Zahl im Satz (Zeit, Zählung, Wertung): bleibt Anzeige, Sätze mit Zahl stumm wie in tests/be.test.mjs |
| Kapitel | `kapitel.js:171` mitraten | stumm | `${ok} von ${von} Zügen gut.` | Klasse stat: Bericht, Wertung oder Herkunft (spricht nur ab Stimmstufe 2 und nie mit Zahl) |
<!-- stand:ende -->

## Bekannte offene Stellen (für `npm run check`)

<!-- bekannt:anfang -->
```json
["app.js|bfStart|stumm|in der partie hast du gespielt",
"app.js|entscheidZeig|stumm|de e frage",
"app.js|entscheidZeig|stumm|de r satz",
"app.js|ernstGame|stumm|ernstfall die uhr läuft ab deinem ersten zug keine hinweise ",
"app.js|ernstGame|stumm|ich sehe die partie durch",
"app.js|faustSag|bedingt|de t",
"app.js|musterblitz|bedingt|e text",
"app.js|musterblitz|stumm|ah das ist es nicht zu spät",
"app.js|musterblitz|stumm|bereit",
"app.js|musterblitz|stumm|finde den zug",
"app.js|nbStart|bedingt|x t",
"app.js|review|stumm|gegen kein grober fehler",
"app.js|review|stumm|nicht gelesen werden prüf den eingefügten text",
"app.js|schnell|stumm|auswertung läuft",
"app.js|sicherKarte|stumm|ist am zug wie nutzt du den fehler aus",
"coachpartie-lauf.js|aufbau|bedingt|detext t de",
"coachpartie-lauf.js|vertiefen|stumm|was wäre wenn",
"folgen.js|zeige|stumm|",
"kapitel.js|blick|stumm|will spielen",
"kapitel.js|mitraten|bedingt|satz meister",
"kapitel.js|mitraten|bedingt|satz raten",
"kapitel.js|theorieSpiel|stumm|du bist am zug",
"varianten.js|frei|bedingt|s",
"varianten.js|frei|stumm|g ischeckmate matt die partie ist zu ende",
"varianten.js|frei|stumm|zieh einen zug für dich oder für deinen gegner",
"varianten.js|frei|stumm|zurück zur lektion",
"varianten.js|spiele|stumm|zurück zur lektion",
"vertiefung-lauf.js|sitzung|bedingt|de t"]
```
<!-- bekannt:ende -->
