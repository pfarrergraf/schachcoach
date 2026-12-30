# Spur DL – Bedienung im Daumenbereich

## Nächster Schritt

Alle Punkte DL.1–DL.6 erledigt. Offen ist nur die Wahl der Bedienung (Fernbedienung, Ein Knopf, Spielmodus), die der Integrator über
`handoff/answers/dl.md` sagt; kommt sie, daraus neue Punkte machen. Bis dahin nichts zu tun.

## Stand 30.12. (DL.5 fertig)

**Probe** `tests/dl-runde-sicht.mjs` (nicht im Gate): eine Runde der Coach-Partie bis zwölf Züge (London, sonst ein Zug, der nichts einstellt;
was der Coach zurücknehmen ließ, nicht noch einmal), in 412×790 und 390×700, hell und dunkel, mit Ton (Clips geladen, Knopf Ton an) und ohne.
Getippt wird nur, wo der Ablauf wartet (Zug, „Zurücknehmen“, Hauptknopf einer Wahl, „Weiter“); mit `EILE=1` zusätzlich „Weiterspielen“/
„Überspringen“ einmal je neuem Text. Geprüft je Schritt (300 ms): Ton, Tempo, Fragen, Mehr an einer Stelle, Hauptknopf rechts unten 60 px,
kein Knopf angeschnitten oder außerhalb, Leiste nicht über dem Brett, Verlauf ≥ drei Zeilen. Der alte Stand kommt per `ctx.route` aus
`git archive 28fccd3d` (ohne Tonordner und Tabu-Dateien), kein zweiter Server. Zufall per Saat fest, die Partien weichen trotzdem leicht ab
(Gegnerzüge hängen am Takt); eine Runde endet teils vor zwölf Zügen („Noch eine Runde“), gezählt wird dann bis dorthin.

**Drei Befunde, behoben:**
1. Ist der Lernende dran und läuft noch der Rest einer Erklärung, verdeckte „Weiterspielen“ den Knopf „Tipp“ zur Hälfte (412 und 390 px;
   vor DL.4 genauso). Jetzt: `zgMeld` zeigt „Weiterspielen“ nicht, solange `B.can` (außer angehalten: „Weiter“); `B.onwarte` meldet die Leiste
   neu. Ein Tipp auf die eigene Figur beendet die Erklärung (DL.2). Test in `tests/dl-leiste.test.mjs`; `tests/zeigen-kurz.test.mjs` (fremd)
   prüfte `B.onwarte` wörtlich, angepasst.
2. Am Ende der Runde („Fertig“ als volle Reihe oben, „Noch eine Runde“ unten rechts) rutschten Ton, Tempo, Fragen, Mehr 6 px tiefer und der
   Hauptknopf berührte die Reihe darüber: die untere Zeile war nur 48 px hoch. Jetzt `#zgl>button:not([data-zg=s]){margin-block:6px}`
   (Zeile immer 60 px, in der einzeiligen Leiste ändert sich nichts).
3. Ebenfalls am Rundenende lag „Noch eine Runde“ bei 390 px über „Mehr“ (rechter und linker Daumen; die Probe prüft jetzt jedes Knopfpaar auf
   Überlappung): `max-width` des Hauptknopfs unter der vollen Reihe stammte aus der Zeit mit drei kleinen Knöpfen (`100% - 180px`), jetzt
   `100% - 232px`; bei 390 px bricht er zweizeilig um. Nachher am Rundenende 390/412, rechts/links: nichts übereinander.

Dazu Tastatur: da „Weiterspielen“ fehlt, solange der Lernende dran ist, beendet jetzt auch Enter/Leertaste auf der eigenen Figur die
Erklärung wie ein Tipp (`keydown` neben dem `pointerdown` in `app.js`, Test in `tests/dl-leiste.test.mjs`).

**Tipper für eine Runde** (stumm; „Bedienung“ = alles außer Zügen und „Zurücknehmen“; Züge je 2 Tipper, mit Wiederholungen nach Zurücknehmen):

| Stand | Maß | Züge | Tipper | Züge | Zurücknehmen | Bedienung |
|---|---|---|---|---|---|---|
| vorher (28fccd3d), nötig | 412×790 | 12 | 26 | 24 | 0 | 2 („Weiter“) |
| vorher, nötig | 390×700 | 12 | 34 | 28 | 2 | 4 („Weiter“) |
| nachher, nötig | 412×790 hell/dunkel | 11*/12 | 31/27 | 28/26 | 3/1 | 0/0 |
| nachher, nötig | 390×700 hell/dunkel | 12/12 | 30/27 | 28/26 | 2/1 | 0/0 |
| nachher mit Ton | 412 hell/dunkel, 390 hell/dunkel | 12/12/10*/11* | 34/31/33/38 | – | 3/2/4/5 | je 1 (Ton an) |
| vorher, eilig | 412×790 / 390×700 | 12/12 | 47/43 | 28/26 | 2/1 | 17/16 |
| nachher, eilig | 412×790 / 390×700 | 12/8* | 35/33 | 24/20 | 0/2 | 11/11 |
| nachher, eilig (zweiter Lauf) | 390 hell / 390 dunkel / 390 links | 12/12/12 | 47/53/48 | 30/32/30 | 3/4/3 | 14/17/15 |

(* Runde vorher zu Ende.) Ergebnis: Wer die Partie laufen lässt, tippt nachher außer seinen Zügen nichts mehr (vorher 2–4 × „Weiter“ je
zwölf Züge). Wer eilt, tippt je Zugversuch etwa ein Fünftel weniger auf die Leiste (vorher 1,2 je Zug, nachher 0,9–1,1), die Summe hängt
an der Zahl der Rücknahmen (jede bringt einen Zug und ein Überspringen mehr). Die Rücknahmen hängen an der Partie, nicht an der Bedienung.

**Bilder** (`/tmp/dl5`, angesehen: 412 hell bei Zug 3 vorher mit halbem Tipp, 390 dunkel Zug 7 am Zug, 412 dunkel mit Ton beim Reden,
Rundenende 412 vor und nach der Korrektur): nichts verdeckt, Verlauf drei bis vier Zeilen, Häkchen und Fragenblatt aus DL.4 unverändert.
Gegenprobe: `tests/dl-rede-sicht.mjs` (Daumen links, „Nur bei Fehlern“) und `tests/dl-leiste-sicht.mjs` grün. Am Rand: der Knopf „Zeig es mir“
im Verlauf ist 28×20 px (ZG, nicht DL; `dl-leiste-sicht` nennt ihn), wie vorher.

## Stand 30.12. (DL.4 fertig)

**Blatt „Coach fragen“** (`fragenSheet`, `app.js`) öffnet jetzt immer (Knopf nie gesperrt, `aria-disabled` und die blasse Regel sind weg):
oben die Fragen (ohne Fragen ein Satz „Fragen kannst du nach deinem nächsten Zug stellen.“), dann „Wie viel der Coach redet“ (Ausführlich,
Kurz, Nur bei Fehlern; `S.rede`, Vorgabe `voll`) und „Daumen“ (Rechts, Links; `S.hand`). Eine Wahl bleibt im offenen Blatt markiert.
**Lauf** (`spiele`, `coachpartie-lauf.js`): `ctx.rede()` (aus `ctxB`) bei jedem Zug, der einfach steht (aktion `weiter`, nicht ungenau/fehler).
Kurz: erster Satz des Urteils (`ersterSatz`, eigene Regel, weil `zeigen.js saetze` vor „dxe5 schlägt …“ nicht trennt). Nur bei Fehlern:
bester/gleich ohne Satz, `B.badge(feld,'✓','good')` nach `Br.set`, Fragen der Stelle trotzdem gemeldet, kein Warten; mit Fallen-Notiz wird
geredet; spielbar wie kurz mit Vorschlag. Gründe zählen nur als bekannt, wenn sie ganz gesagt sind. Ohne `ctx.rede` byte-gleicher Ablauf (Test).
**Daumen links:** `body[data-hand-l]` (`zgHand`, beim Laden und bei der Wahl), CSS spiegelt `#zgl` (row-reverse), Hauptknopf `order:-9` links,
`#zgm` rechts, `data-voll`-Hauptknopf links, beide Media-Queries; `zgActs` misst links von Mehr. Kinderzugang ausgenommen.
**Tests:** `tests/dl-rede.test.mjs` (6, im Gate), DL.3-Prüfungen in `tests/dl-fragen.test.mjs` auf „nie gesperrt“ angepasst. Browser:
`tests/dl-rede-sicht.mjs` 4 Züge in 412×790 und 390×700, hell und dunkel, alles OK (Blatt vor dem ersten Zug, Spiegelung, Häkchen 4 von 4,
kein Urteil guter Züge im Verlauf, nichts springt, nach Neuladen weiter links); `tests/dl-fragen-sicht.mjs` 390×700 OK (öffnet das Blatt nun
erst, wenn Fragen darin stehen). Keine neuen Sätze für die Stimme (gekürzte Urteile sind die ersten Bausteine, das Häkchen ist stumm).

## Stand 30.12. (DL.3 fertig)

**Leiste:** neuer Knopf `data-zg="f"` („Coach fragen“, Sprechblase als data-URL in `style.css`, keine neue Icon-Datei, also nichts für `sw.js`)
zwischen Tempo und Mehr. Er steht, sobald ein Lauf `ctx.fragen` meldet, bis `start()` (springt nie); ohne Fragen `aria-disabled`. Er öffnet
`sheet('Coach fragen')` mit ganzen Sätzen; ein Satz schließt das Blatt und fragt. `ctxB` bindet `fragen`/`vorschlag` an den eigenen Lauf
(ein verlassener Lauf meldet nichts auf die neue Seite). `fragen` setzt wie `acts` das Überspringen (`zgSpr`) zurück.

**Coach-Partie (`coachpartie-lauf.js` `spiele`):** die Angebote stehen nicht mehr in `#acts`, sondern im Blatt (`KNOPF.warum/andere/wenn/selbst`
sind jetzt die ganzen Sätze). Nach **jedem** Zug, der steht, geht es nach der Lesezeit von selbst weiter (auch nach `zeigen`, `spielbar`, Wahl,
Abwägung); vorher hielt dort `vertiefe()` mit „Weiter“ an. Eine Frage beantwortet `vertiefen(…,{zuerst})` genau einmal (keine Zeile, kein
„Weiter“ danach), „Zurück zur Stelle“ nach einer Folge bleibt. „Was hätte der Gegner noch spielen können?“ zählt je Stelle weiter (`stelle.ia`).
**Vorschlag im Verlauf** (`ctx.vorschlag`, Knopf in `#talk`, ohne Stimme, bis zum nächsten eigenen Zug): nach `zeigen` „Warum ist der Zug gut?“,
nach `spielbar` ohne Hauptvariante „Einen anderen Zug ausprobieren“; nach Wahl und Abwägung keiner (bewusste Entscheidung). In „Selbst spielen“
keine Fragen. Die Wahl („In meiner Variante weiter“ …) und die Abwägung bleiben Knöpfe.

**Leiste schmal:** mit dem vierten Knopf passte „Zurück zur Stelle“ bei 390 px nicht mehr neben den Hauptplatz, die Leiste kippte in die volle
Reihe (alle Knöpfe 5 px tiefer). `zgActs` setzt `data-voll` jetzt nur, wenn außer dem Hauptknopf noch Knöpfe da sind; der Hauptknopf allein
bricht um.

**Tests:** `tests/dl-fragen.test.mjs` (kein „Weiter“ bei bester/Fehler/spielbar, Vorschlag nur nach Fehler bzw. verpasster Chance, angetippt
erklärt er den gezeigten Zug, wird zurückgenommen; Leiste, Bindung an den Lauf). Browserprobe `tests/dl-fragen-sicht.mjs` (nicht im Gate):
412×790 und 390×700, hell und dunkel – Knopf von Anfang an gesperrt da, nach dem ersten Zug frei, an einer Stelle, Blatt mit den Sätzen, Frage
schließt es, Coach antwortet, kein „Weiter“ und keine Fragen in der Zeile: alles OK. `tests/dl-leiste-sicht.mjs` danach ebenfalls ohne Fehler
(Tipper je vier Züge 11–12).

**Angepasste fremde Tests** (Scheine bekommen `fragen`, kein „Weiter“ nach dem Zeigen/nach Angeboten): `coachpartie-co5`, `coachpartie-q4`,
`coachpartie-co10`, `coachpartie-lauf`, `coachpartie-fallenlauf`, `ma-einbau`, `st2` (zweimal „Selbst spielen“: zwei Aufrufe mit dem Sprecher der Runde).

**Nachtrag:** „Ausspielen“ der Vertiefung (`vtMehr` → `vertiefung-lauf.js` `coachLauf(S.fremd())`) hatte keinen `fragen` im ctx; jetzt
gebunden an `id===run`, nach der Vertiefung räumt `vtMehr` den Knopf. `coLauf` meldet `fragen([])` schon vor dem Laden (sonst rückten Mehr und
`#acts` beim Erscheinen um 48 px). `tests/st4-lauf.mjs` (ST.4, im Gate über `st4.test.mjs`) tippt die Fragen nicht mehr an, weil sein Schein
kein `fragen` hat; mit `fragen` verschiebt sich die gemeinsame Zufallsfolge und das Sparring meldet einen stummen Satz („Buch endet nach Zug 5 ·
es steht +0,8 …“, `baum.js`, nicht DL) – unter `wiring`.

**Veraltet (nicht meine Datei):** `docs/coachpartie.md` Z. 175–186 und 313 beschreiben noch die Zeile der Angebote mit „Weiter“ (siehe `wiring`).

## Stand 30.12. (DL.6 fertig)

**Fehler:** Nach dem Verlassen gehört das globale `alive` dem neuen Lauf (`start`) oder ist `()=>true` (`tab`). Wer nach einem `await`
`alive()` ruft, prüft also den falschen Lauf; der alte Ablauf redet und zieht weiter. Betroffen waren 268 Aufrufe in rund 80 async-Funktionen
(alle großen Abläufe: Lektion, Taktik, Fehlerkarte, Partie, ernste Partie, Auswertung, Mattkurs, Kapitel, Zugkarten, Blickschule, Paare …).

**Änderung (`app.js`):** Jede async-Funktion, die nach einem `await` prüft, hält am Anfang ihren Lauf fest (`const lebt=alive;`) und ruft `lebt()`
(wo schon `const a=alive` stand: `a()`). Innere async-Funktionen (`kurz` in `widerlegt`, `folgeAb`, `look` und `hint` in `game`, `ev` in
`ernstGame`, `merk` in `kursKarte`) nehmen den Lauf der äußeren statt neu festzuhalten. Dazu drei Stellen in inneren gewöhnlichen
Funktionen: das Sekunden-Intervall in `matt` (lief nach dem Verlassen weiter), `.then` in `urteilErklaer`, `an` in `schnell`;
`ruKarte` reicht `alive:lebt` an `ruHilfe`, der Kapitel-Schritt „zeig“ hält `a=lebt` statt `alive` nach einem `await`.
Kein globaler `alive()`-Aufruf ist mehr übrig.

**Wache:** `tools/laeufe.mjs` (maskiert Zeichenketten, Kommentare, Regex, Template-Text; findet Funktionen und ihre Körper) meldet
`alive()` in einer async-Funktion mit eigenem `await` (auch vor dem ersten `await`, wegen Schleifen), `alive` als Wert, spätes Festhalten
und Neu-Festhalten in einer inneren async-Funktion. `tests/dl-lauf.test.mjs`: `app.js` hat 0 Stellen, Kopf der großen Abläufe, je ein
Beispiel jeder Regel und Gegenbeispiele (`a===alive`, Schlüssel `alive:`, Text in Zeichenketten und Regex).

**Browserprobe** `tests/dl-lauf-sicht.mjs` (nicht im Gate, mit Ton: Clips werden geladen und gespielt; Service Worker gesperrt):
je Ablauf öffnen, auf den ersten Satz oder Clip warten, 1,2 s weiterreden lassen, verlassen (Coach-Partie: zweimal Zurück, das erste
beendet nur die Runde), Taktik öffnen (bei Taktik: Lektion), diese anhalten, 15 s lang Sätze, Aufgabe, Clips, Brett aufzeichnen.
Ergebnis: alle sieben (Zeig mir, Lektion, Coach-Partie, Meisterkurs, Taktik, Kapitel mit Schwarz, Blickschule) **0 Ereignisse**.
**Gegenprobe** mit `ALT=main` (app.js aus main): ebenfalls 0 Ereignisse. Die Probe trifft also das Leck nicht – an diesen Stellen
(früh im Ablauf) fangen schon `pause`, `need`, `analyse` (halten selbst fest) und das Warten auf `choose`/`input` den alten Lauf ab.
Echter Schutz ist der Quelltext-Test; die Probe zeigt, dass nichts kaputt ist und kein Satz des alten nachkommt.

**Bekannte Grenze:** `ctxB()`, `ctxK()`, `ctxKap()` lesen beim Aufruf das globale `alive`; alle Aufrufe stehen synchron direkt nach einem `lebt()`.

**Angepasste fremde Tests** (Quelltextmuster `…;alive()` → `…;lebt()` bzw. Kopf mit `const lebt=alive;`): `be.test.mjs`, `be-vorrat-folgen.test.mjs`
(`a()`), `ma-einbau.test.mjs`, `ru4.test.mjs`, `ru5.test.mjs`, `te.test.mjs`, `zeigen-einbau.test.mjs`.

## Stand 30.12. (DL.2 fertig)

- **Leiste unten** (`index.html`, `#zgl` am Ende von `#side`): eine Zeile, links Ton (an/aus mit einem Tipp), Tempo, „Mehr“ (je 48 px),
  dann `#acts` (rollbar, Knöpfe 48 px), rechts der Hauptknopf (60 px hoch, rechter Rand 14 px). Trägt der Ablauf einen Hauptknopf
  (`.p` in `#acts`), bekommt er die Klasse `hk` und steht dort (bleibt in `#acts`: `vtMehr`, Kinderzugang, Browserproben unberührt);
  sonst „Weiterspielen“ (wie früher „Überspringen“, `zgSkip`), solange gewartet oder vorgeführt wird, angehalten „Weiter“ (`zgPause`).
  Ist der Lernende schon dran, verstummt nur, was läuft (`zgWeiter`), damit die Erklärung nach seinem Zug nicht stumm bleibt.
- **Mehr** öffnet darüber eine zweite Reihe: Satz zurück, Pause, Satz vor, „Das kann ich schon“, „Ton …“ (Ton-Einstellungen). Schließt
  mit Escape, Tipp daneben, neuem Ablauf. `aria-expanded`, alle Knöpfe mit Namen.
- **Kopfzeile** auf der Bühne: nur Zurück und Titel (Ton oben ausgeblendet, Platzhalter rechts hält den Titel mittig), Fortschritt darunter.
- **Tipp auf eine eigene Figur** während einer Erklärung beendet sie (Fang-Durchlauf auf `B.el`, Farbe `B._can||B.side`); ist er dran,
  wählt derselbe Tipp schon die Figur (board.js unverändert).
- **Pause** nur über `zgPause`/`zgAnhalten` (eine gemeinsame Pause, Antwort 11:15); keine eigene Halte-Logik.
- **Maße** (`tests/dl-leiste-sicht.mjs`, Ton aus, gleiche Bilder vorher/nachher): Brett 412 bzw. 390 px wie vorher. Verlauf Coach-Partie
  412×790: 267/215 px (vorher 267/215), 390×700: 199/147 (vorher 199/147); Lektion 390×700 mit Aufgabe und Tipp/Was droht?: 82 px (vorher 82).
  Hell und dunkel, Breitbild 1280×800 und quer 844×390 angesehen. Hauptknopf und „Weiterspielen“ an derselben Stelle (kein Sprung).
- **Zu viele Knöpfe für die Zeile** (Partie: Tipp, Was droht?, Zurück, Aufgeben; Ende von „Zeig mir“; Paare mit drei Knöpfen):
  `zgActs` misst die natürliche Breite (kurz `data-mess`) und stellt sie dann als volle Reihe darüber (`data-voll`); der Hauptknopf
  bleibt absolut unten rechts an der Stelle von „Weiterspielen“. Entschieden nur nach dem Inhalt, nie nach „Weiterspielen“ (kein Sprung).
  Gemessen (eingesetzte Knöpfe, 390×700/412×790): alle Knöpfe ganz sichtbar, mindestens 48 px; Verlauf Partie 106 px (vorher 150, mehr
  als drei Zeilen), Ende „Zeig mir“ 106. Das Lektionsende blendet das Brett aus (`fin`), dort reicht der Platz.
- **Zeig mir, Kursfilm:** Ein Tipp auf eine eigene Figur macht dort nichts Neues (nur das Bild hält an wie bisher). Sonst hätte
  Weiterspielen den Rest des Films stumm gemacht.
- **Kinderzugang wie vor DL.2:** Ton oben, Knopfzeile unten mit alter Höhe, keine Werkzeugzeile. „Weiter“ erscheint nur, wenn die
  Erklärung beim Verlassen der App angehalten wurde; der Figuren-Tipp beendet Erklärungen. Gemessen mit `tests/kz3-sicht.mjs`
  (390×800): Verlauf 211/211/291 px, genau wie vorher. Die frühere Leiste der Kopfzeile (Überspringen, Pause) gibt es dort nicht mehr.
- **Übergang bis DL.3:** In der Coach-Partie teilen sich die Angebote (Warum?, Was wäre, wenn …, Selbst spielen) die Zeile mit
  „Weiterspielen“; während der Lesezeit ist nur das erste ganz sichtbar, der Rest rollt. DL.3 legt sie in „Coach fragen“.
- **Fremder Test angepasst:** `tests/zeigen-kurz.test.mjs` (ZG.9) prüfte den alten Knopf „Überspringen“ in der Kopfzeile; jetzt
  `data-zg="k"` in `index.html` und `k:zgKann`. Die übrigen Textprüfungen (`let zgZu;`, `zgWeck();Md.aus();`, Stimmzeile in `say()`)
  bleiben wörtlich erhalten.
- **Kinderzugang, Probe:** `tests/kz3-sicht.mjs` (auf 9002) meldet „Start bietet die angefangene Prüfung an“, **auch mit dem alten Code** im
  Worktree: mit echter Aufnahme dauert „Später weiter“ etwa 2,9 s, die Probe wartet 2,5 s. Nicht von DL.2; alle anderen Punkte grün.
- **Kurse:** `tests/kurse-sicht.mjs` scheitert auf dem alten Stand schon bei 390×800 (zwei Knöpfe „Weiter“: ▶︎ der alten Kopfleiste und
  der des Kursfilms). Mit DL.2 laufen 390 und 412 durch (51 Prüfungen); bei 1280×800 steht der Film nach 3,2 s schon bei der Übung
  (kein Knopf „Pause“); in der Wiederholung lief 1280×800 durch (Zeitfrage). Wiederholt rot: `probe-e-412x790-*-tafel` – der
  Kursfilm trägt vier eigene Knöpfe (Zurück, Pause, Vor, Selbst spielen, ohne Hauptknopf), die nicht neben Ton/Tempo/Mehr passen; sie
  stehen als Reihe darüber, der Verlauf verliert dort etwa 54 px und die Tafel ist nicht mehr ganz im Bild (390×800 grün). Zurück, Pause
  und Vor doppeln die Leiste (Mehr, Hauptknopf; der Film meldet seine Pause schon über `zgPlayer`) – Vorschlag unter `wiring`.
- Gate: `node --test tests/*.test.mjs` 1954/1954, `node tools/check.mjs` in Ordnung.

## Stand 30.12. (DL.1 fertig)

- **Regel** (`widerlegung.js`, `fesselbar`): Fesselung nur, wenn dahinter der König steht oder das Schlagen der hinteren Figur
  wirklich Material gewinnt: hintere Figur mehr wert als die vordere und (mehr wert als die fesselnde Figur oder ungedeckt, sobald
  die vordere die Linie verlässt). Bauer vorn nur vor König oder Dame.
- **Lf4 nach 1.d4 Sf6**: kein `fesselt` mehr. Der Satz der Coach-Partie heißt jetzt „Bf4 greift den Bauern auf c7 an.“ (wahr: Lf4
  greift c7 an, Dd8 deckt einmal; Regel aus `begleiter.js`, nicht geändert). Damit gibt es einen Baustein, der Rückfall „entwickelt,
  bevor e3 ihn einsperrt“ wird nicht gebraucht.
- **Geänderte erzeugte Daten** (ohne Engine neu erzeugt):
  - `vorrat/*-folgen.json` (`node tools/vorrat.mjs folgen alle`): ander 2 Sätze, caro 3 Sätze, london 1 Satz; ital: Folge „Mit dem
    Schlag auf d5 einen Bauern gewinnen“ fällt weg (ihr Strafzug Dd3 hatte als einzigen Baustein die falsche Fesselung d7 an d8,
    jetzt greift der Filter „Strafe beginnt mit stillem Zug“), neu „Mit dem Schlag auf d4 einen Springer und zwei Bauern gewinnen“.
    Die IDs vr-ital-4 … 8 rücken dadurch auf; `S.zm[id]` (Datum „gesehen“) zeigt für die Ital-Folgen 4–7 auf die Nachbarfolge –
    nur das Datum, kein Lernstand.
  - `unterschied.json` (`node tools/unterschied.mjs --texte`): 88 Einträge, Fesselungen 163 → 75 (27 verschiedene fallen weg).
  - `vertiefung.json` (Tool mit gespeicherten Werten, 0 neue Rechnungen): 2 Fesselungen weg (Lxd3: c2 vor Sb1; Da4: a7 vor Ta8).
  - `docs/widerlegung.md`: Datenlage der 40 Stellungen (`haengt` 5, `fesselung` 1), Regel in der Bausteintabelle.
  - Handgeschriebene Texte mit „fesselt“ (Lektionen, `folgen.js`, Kurse, Kinder, `linien.json`, `warum.json`, Notizen `fa` in
    `vorrat/ital.json`) ändert der Code nicht; nicht gezählt.
- **Zehn selbst nachgeprüft** (alle zu Recht weg bzw. zu Recht geblieben):
  1. Lc5 (Budapest-Stellung): f2 vor Sg1 – Bauer vor Springer, Lxg1 wäre nur Tausch.
  2. Lf5 (London): c2 vor Sb1 – Bauer vor Springer.
  3. Db6: b2 vor Sb1 – Bauer vor Springer, Sb1 gedeckt.
  4. Dd8 gegen d2/Dd1: Bauer vor Dame, aber Dd1 vom Ke1 gedeckt, fesselnde Dame gleich viel wert – nur Damentausch.
  5. Lb7: e4 vor Sf3 – Bauer vor Springer.
  6. Dg6: g2 vor Sg1 – Bauer vor Springer.
  7. Lg6 / Le4: c2 vor Sb1 – Bauer vor Springer.
  8. Lc4 (Caro): f7 vor Sg8 – Bauer vor Springer.
  9. Impuls-Fall 5mwxu: „Dxd4 fesselt d6 an d8“ falsch (Dd8 von Ta8 und Tf8 gedeckt), Merksatz jetzt „hängt“ (Sd4 ungedeckt) – richtig.
  10. Vorrat London „Dxd1 fesselt den Läufer auf f1 an den Turm“ bleibt: Th1 ungedeckt (König auf f2).
- **Grenzfall** (vom Eigentümer so gewollt): Dd4 gegen b2/Ta1 mit ungedecktem Ta1 – b3 kostete den Turm, fällt aber unter
  „Bauer vorn nur vor König oder Dame“.
- `blickschule.js` hat eine eigene `fesselungen` (nicht in meinen Grenzen, nicht geändert).
- **Neue „greift“-Sätze am Brett geprüft** (früher von der falschen Fesselung verdeckt, alle wahr): vr-ander-6 Dd4 → Se5
  ungedeckt; vr-caro-1 Tc8 → c2 (1 gegen 1, La4 deckt); vr-caro-2 Dxd5 → Se5 ungedeckt; vr-caro-6 Lc4 → f7 (Sg5 und Lc4 gegen
  nur Ke8); vr-ital-8 d4 → e5 (2 gegen 1); vr-london-1 Dxd1 → Lc1 ungedeckt.
- **Dateien außerhalb der DL-Grenzen** (nötig, weil das Gate „neu erzeugt gleich“ und die Datenlage prüft): `vorrat/ander-,
  caro-, ital-, london-folgen.json`, `unterschied.json`, `vertiefung.json`, `docs/widerlegung.md`. Kollidiert ein Merge, ohne
  Engine neu erzeugen: `node tools/vorrat.mjs folgen alle` · `node tools/unterschied.mjs --texte` ·
  `STOCKFISH=/nonexistent node tools/vertiefung.mjs` (rechnet nichts, bricht ab, falls ein Wert fehlt).
- **IDs vr-ital-4 … 8**: `S.zm[id]` steuert nur die Marke „gesehen/neu“ in der Liste (app.js:979), kein Lernstand.
  `V.preload(F.id)` lädt das Tonpaket nach Folgen-ID; bis zur Neuvertonung lädt es für Ital 4–7 das Paket der Nachbarfolge
  (Clips laufen über den Text-Hash, fehlende fallen auf den Rückfall). Erledigt sich mit der Neuvertonung.
- `fessel` sonst: `blickschule.js` (eigene `fesselungen`, Spur BS), `zeigen.js` (Pfeil zu Text, prüft nur die Geometrie eines
  vorhandenen Satzes), `coachpartie.js:272` (fester Satz „Lg4 fesselt Sf3 an die Dame“, wahr). Nicht geändert.
- Tests: `tests/dl-fesselung.test.mjs` (Lf4, echte Fesselung an Dame und König, Spieß, Turm vor gedecktem/ungedecktem Turm,
  Bauer vor Dame/Turm, Damentausch). Gate grün: 1935 pass, 0 fail; `tools/check.mjs` in Ordnung.

## Neue Sätze für die Stimme (48, `node tools/stimme.mjs` alt gegen neu; 110 alte fallen weg)

- `vertiefung`: Lxd3 schlägt den Läufer auf d3.
- `vertiefung`: Da4 fesselt den Springer auf c6 an den König und deckt den Bauern auf c4.
- `ur-ital`: greift den Turm auf h1 an.
- `ur-ital`: greift den Bauern auf h3 an.
- `ur-ital`: greift den Bauern auf h2 an.
- `ur-ander`: greift den Bauern auf g7 an.
- `ur-bdrachen`: greift den Turm auf h8 an.
- `ur`: gibt Schach und greift den Läufer auf f4 an.
- `ur`: schlägt den Springer auf e5 und fesselt den Bauern auf e4 an den König.
- `ur`: greift den Bauern auf g2 an.
- `ur`: schlägt den Springer auf f3 und fesselt den Bauern auf e2 an die Dame.
- `ur`: gibt Schach, schlägt den Bauern auf e4 und greift den Springer auf c6 an.
- `ur`: schlägt den Bauern auf d4 und greift den Springer auf e5 an.
- `ur`: greift den Bauern auf e4 an und greift den Bauern auf g2 an.
- `ur`: schlägt den Bauern auf d4 und greift die Dame auf d1 an.
- `ur`: schlägt den Springer auf f3 und greift die Dame auf d1 an.
- `ur`: schlägt den Springer auf h4 und fesselt den Bauern auf f2 an den König.
- `ur`: schlägt den Bauern auf d4 und fesselt den Bauern auf f2 an den König.
- `ur`: schlägt den Bauern auf d4, greift die Dame auf d1 an und greift den Läufer auf c4 an.
- `ur`: schlägt den Springer auf f3 und fesselt den Läufer auf e2 an die Dame.
- `ur`: gibt Schach, schlägt die Dame auf e4 und greift den Springer auf c6 an.
- `ur`: greift den Bauern auf d4 an und greift den Bauern auf h2 an.
- `ur`: greift den Bauern auf c2 an und greift den Bauern auf g2 an.
- `ur`: schlägt den Springer auf a3.
- `ur`: greift den Bauern auf d6 an und greift den Bauern auf f2 an.
- `ur`: greift den Bauern auf b2 an, greift den Bauern auf d6 an und greift den Bauern auf f2 an.
- `ur`: schlägt den Läufer auf g7.
- `ur`: gibt Schach und schlägt die Dame auf e4.
- `ur`: schlägt den Springer auf e4 und fesselt den Bauern auf e7 an den König.
- `ur`: schlägt den Bauern auf e5 und greift den Springer auf b8 an.
- `ur`: gibt Schach und schlägt den Bauern auf e5.
- `ur`: greift den Bauern auf b7 an und greift den Bauern auf d5 an.
- `ur`: schlägt den Bauern auf d5 und greift die Dame auf d8 an.
- `ur`: schlägt den Springer auf f6 und fesselt den Bauern auf e7 an die Dame.
- `ur`: schlägt den Bauern auf c4 und greift den Läufer auf g4 an.
- `ur`: schlägt den Springer auf c6 und fesselt den Läufer auf d7 an den König.
- `ur`: gibt Schach, schlägt die Dame auf d8 und fesselt den Springer auf b8 an den Turm.
- `ur`: droht Matt mit Dxf7# und fesselt den Bauern auf f7 an den König.
- `ur`: schlägt die Dame auf d6.
- `vr-ander-6`: Dein Zug: Dd4 greift den Springer auf e5 an.
- `vr-caro-1`: Dein Zug: Tc8 greift den Bauern auf c2 an. Du gewinnst einen Turm für einen Bauern. Danach stehst du deutlich besser.
- `vr-caro-2`: Dein Gegner: Dxd5 schlägt den Bauern auf d5 und greift den Springer auf e5 an.
- `vr-caro-6`: Dein Gegner: Lc4 greift den Bauern auf f7 an.
- `vr-ital-8`: Dein Zug: d4 greift den Bauern auf e5 an.
- `vr-ital-8`: Das ist ein grober Fehler. Auf d4 ist der Springer nicht sicher. Etwa jeder fünfzigste Spieler auf deiner Stufe zieht hier so.
- `vr-ital-8`: Dein Zug: Sxe5 schlägt den Bauern auf e5.
- `vr-ital-8`: Dein Zug: exd5 schlägt den Bauern auf d5. Du gewinnst einen Springer und zwei Bauern. Danach stehst du deutlich besser.
- `vr-london-1`: Dein Gegner: Dxd1 schlägt die Dame auf d1, fesselt den Läufer auf f1 an den Turm und greift den Läufer auf c1 an. Dein Gegner gewinnt die Dame und einen Bauern für einen Läufer. Danach stehst du deutlich schlechter.
