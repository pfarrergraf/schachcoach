# Spur DL – Bedienung im Daumenbereich

## Nächster Schritt

DL.6 (Auftrag in `handoff/answers/dl.md`, 30.12. 10:40, steht noch nicht in TASKS.md): in `app.js` alle Abläufe suchen, die nach einem
`await` das globale `alive()` rufen (`await analyse/need/lernen/import/baumHol …;alive()`), den eigenen Lauf am Anfang festhalten
(`const a=alive`) und `a()` rufen wie `pause()` und `kursStart`. Dazu Browserprobe je Ablauf (Zeig mir, Lektion, Coach-Partie,
Meisterkurs, Taktik, Kapitel, Blickschule): mitten im Reden verlassen, einen anderen öffnen, mit Ton; 15 s lang nichts vom alten.
Danach DL.3 („Coach fragen“ als Knopf in der neuen Leiste neben Ton und Tempo, Blatt von unten).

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
