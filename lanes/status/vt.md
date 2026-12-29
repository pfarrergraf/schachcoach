# Spur VT – Status

Stand: 29. Dezember 2026 · Konto c3 (claude, opus) · Branch `vt`

## Fortschritt

VT.1 bis VT.9 fertig (9 von 9; in TASKS.md abgehakt), vt-q1 nach Entscheidung (A) umgesetzt. Gate grün im Worktree auf 25f089d:
`node --test tests/*.test.mjs` 1136 von 1136, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`). co-q5 (Verlauf
mindestens 180 px bei 390×760) erfüllt, siehe unten.

## Nächster Schritt

Keine offene Pflicht. Kein Muss: letzte englische Reste in Namen, die bewusst offen sind (Phantasie, Personen, feste Eigennamen):
Short (Nigel Short), Full/Big/Great (Full Symmetry, Big Clamp, Great Snake), Check (Check Variante – „Schachvariante“
wäre doppeldeutig), Folly, Connection, Mad Dog, New York/England, The Walrus/Potato, Spike, Wind, Whip, Hook, Claw, Wall,
Center Holding, Provincial, Special, Sea-Cadet Mate, Prickly Pass, Inner Doll, Fluid, Melbourne Shuffle, Elbow. Gleicher Weg wie unten.
Liste der Reste: `node /tmp/vt11/rest.mjs '<Regex>'` (fehlt es: Kopf aus dem Abschnitt unten nachbauen).

## Namen: Indian/Italian, ultra, Defensive, Storming, Small/Big Center

- `vertiefung.js` `ABSCHNITT_DE`: Döry-Indisch, Dubow-Italienisch (Daniil Dubow, deutsche Schreibung), ultrasymmetrische Variante,
  London-Verteidigungssystem, Variante mit großem Zentrum, Verteidigung mit kleinem Zentrum; `WORT_DE` Storming → Sturm
  („zentrale Sturmvariante“).
- 7 von 3330 vollen Namen geändert; `namenTexte` 191 und `vtTexte` 182 Wort für Wort unverändert (keine Arbeit für die Stimme).
  Test: sechs feste Beispiele, Sperrliste um Indian, Italian, Ultra, Defensive, Storming, Small (Big nicht: Big Clamp bleibt).

## Namen: Städte, Herkunft, Fachwörter (9fcb209)

- `vertiefung.js` `WORT_DE`: Städte ungebeugt (Prager, Warschauer, Zürcher, Kölner, Kopenhagener, Lissabonner, Krakauer, Brüsseler,
  Belgrader, Göteborger, Wiener für Viennese, Florentiner, Schweizer), Herkunft (amerikanisch, litauisch, australisch, ukrainisch,
  argentinisch, isländisch, irisch, finnisch, dänisch, bulgarisch, armenisch, bayerisch, kasachisch, baskisch, westfälisch, baltisch,
  niederländisch, venezianisch; Mittelmeer-), Adjektive (symmetrisch, scharf, verbessert, sofortig, vergessen, erst, langsam, dynamisch,
  wild, primitiv, ursprünglich, umgekehrt für Inverted, forciert), Vorderglieder (Endspiel, Fesselungs, Bajonett, Rand, Flügel,
  Batterie, Blockade, Entwicklungs, Vorstoß, Rückgabe, Raub, Anfänger, Zugumstellungs, Gegenstoß), Kopfwörter (Mischform, Übergang,
  Plan, Entfesselung, Erweiterung). `ABSCHNITT_DE`: Endspielangebot, Fernschach-Widerlegung, Schweizer-Käse-Variante, anglo-litauisch,
  nimzo-amerikanisch, isländisches Palme-Gambit, Moeller-Bajonettangriff, verbesserte Simagin-Variante, zweites Blackmar-Gambit,
  vollständig angenommene Variante, beschleunigte Zugfolge, Nebenvariante mit ..a6.
- Eröffnungsname groß wie Ungarische Eröffnung (`WENDUNG_DE` + `ADJ_DE`): Baskische Eröffnung, Australische Verteidigung, Irisches
  Gambit (auch als Variante groß, Eigenname wie Lettisches Gambit).
- 130 von 3330 vollen Namen geändert; `namenTexte` 191 und `vtTexte` 182 unverändert. Test: Sperrliste um alle diese Wörter (ohne
  Plan, das auch deutsch ist), acht feste Beispiele, kein `a:`/`k:`/`v:` in Namen. Vorher/nachher: `/tmp/vt11/snap.mjs`.

## „Das erlaubt Schwarz“ bei 760: nicht nachgestellt (7afabcd, ohne Codeänderung)

`H=760 node tests/vt-sicht.mjs "Was Schwarz versuchen kann" 1 400`, zwei Läufe nacheinander: beide `FUNDE []`, zurück in die
Auswahl nach 290 bzw. 300 Takten, Verlauf mit Leiste min 184 px. Alle „Das erlaubt Schwarz: …“-Blasen ganz sichtbar (Lauf 1: 4,
Lauf 2: 4; z. B. nach e6, c4, d6). Der frühere Befund (2 von 2, Tabelle unter co-q5) lief schon auf dem Stand nach dem Fix
(dort ebenfalls min 184 px); die Ursache ist offen. Wahrscheinlich hängt er vom Lauf ab: vt-sicht spielt nur den ersten Zug
absichtlich falsch, die übrigen zufällig, und welches Urteil (ein bis drei Sätze) kommt, hängt davon ab. Ohne neuen Befund nicht weiter
verfolgen; keine Zusammenlegung der Blasen ohne nachgestellten Fall.

## Namen: Herkunft, Flügel, verzögert, umgekehrt (25f089d)

- `vertiefung.js`: `WORT_DE` neu Hungarian, Swedish, German, Austrian, Romanian, Norwegian, Mexican, Spanish, Scandinavian, Russian,
  Polish, Portuguese, Slav, Catalan, Scotch, Chinese (Adjektive), Vienna → Wiener, Moscow → Moskauer, Eastern/Western → östlich/westlich,
  Delayed/Deferred → verzögert, Hyperaccelerated → hyperbeschleunigt; Vorderglieder Kingside → Königsflügel, Queenside → Damenflügel,
  Break → Durchbruchs, Wing → Flügel, Castling → Rochade, Storm → Sturm; Kopfwörter Invitation → Einladung, Dragon → Drache.
- Nachgestelltes `Deferred` und `umgekehrt` wie `angenommen`/`abgelehnt` (vor das Kopfwort, gebeugt; ohne Kopfwort „…-Variante“,
  nicht „Gambit“): „verzögertes Smith-Morra-Gambit“, „umgekehrtes Königsgambit“, „verzögerte Sämisch-Variante“. `umgekehrt` vorn
  ist ein kleines Adjektiv (`ADJ_DE`), kein Vorderglied mehr („umgekehrte Brooklyn-Verteidigung“ statt „umgekehrt-Brooklyn-…“).
- Eröffnungsname groß wie in den Daten („Polnische Eröffnung“): Ungarische, Portugiesische, Anglo-Slawische Eröffnung; als Variante klein.
- `ABSCHNITT_DE` für Sonderfälle: umgekehrtes Sizilianisch/Französisch/Skandinavisch/Grünfeld-Indisch, umgekehrte Spanische Partie,
  Halbslawisch, Pseudo-/Neo-Katalanisch, Drachenformation, Übergang zum Drachen, französisch-sizilianische Mischform, Königsflügel-Zugfolge.
- 297 von 3330 vollen Namen geändert (nur Karte und Titel). `namenTexte` 191 und `vtTexte` 182 Wort für Wort unverändert: keine
  neue Arbeit für die Stimme. Test: Sperrliste dieser Wörter über alle 3330 Namen (auch „umgekehrt“ vor einem großen Wort oder am Ende),
  zwölf feste Beispiele. Vorher/nachher: `/tmp/vt11/snap.mjs <datei>` (nicht im Repo).
- Bekannte Uneinheitlichkeit (nicht angesagt): groß nur die drei Eröffnungsnamen über `WENDUNG_DE`; „Mexican/Polish Verteidigung“ als
  erster Teil heißt in der Ansage „die mexikanische Verteidigung“ (auf der Karte durch `gross` „Mexikanische Verteidigung“).

## co-q5: Verlauf bei 390×760 (Brett der Lektion an der Auswahl gesperrt)

Ursache der 142 px aus CO.10 war keine lange Frage der Vertiefung, sondern ein Leck: In „Mehr wissen“ blieb `B.can` der wartenden
Lektion stehen (`'w'` an „Was möchtest du sehen?“, im Browser gemessen). Ein Zug auf dem Brett an der Auswahl oder beim ersten
Zuschauen ging an die Lektion darunter; sie lief weiter und stellte ihre Fragen mit ihren Knöpfen (Tipp, Was droht?) mitten in die
Vertiefung. Die dreizeilige Frage war `lessons/basis.js` Zeile 303 („Achtung, hier wartet die Falle. Du könntest mit dem Läufer …
Was dann?“). Behoben in `vertiefung-lauf.js` `mehrWissen`: `ctx.B.can=null` vor jeder Auswahl (app.js stellt `can` danach wie
bisher zurück). Test in `tests/vertiefung-lauf.test.mjs` (Auswahl der Wege: `can` an der Auswahl null, auch wenn vorher `'w'`).

Fragen der Vertiefung selbst sind kurz: alle Texte an `ask` (22 verschiedene `satzFrage` über alle Einträge, `FEST.wahl`,
`FEST.deinZug`, aus coachLauf „Dein Zug? (Zug N)“ und „Was wäre, wenn …?“) haben höchstens 32 Zeichen („Schwarz spielt: cxd4. Was
jetzt?“), eine Zeile. Gekürzt werden musste nichts; keine neuen festen Sätze.

Messung (co-Skript aus CO.10, Höhe von `#talk` minus Überdeckung durch `#zgl`, 180 s, Knopf Pause ausgenommen, damit Fragen
erreicht werden): bei 760 Minimum **184 px** mit sichtbarer Frage („Schwarz spielt: Sc6. Was jetzt?“, `#task` 43 px, Knöpfe 66,
Zeile 25); vorher 142. `tests/vt-sicht.mjs` hat jetzt `H=<Höhe>` (Standard 844). Alle vier Wege bei 760 bis zurück in die
Auswahl, keine Sackgasse, Brett immer ganz sichtbar:

| Weg | zurück nach Takten | Verlauf mit Leiste min (vt-sicht, ohne Abzug der Leiste) | Befund (nach einmaligem Wiederholen) |
|---|---|---|---|
| Was Schwarz versuchen kann | 313 / 318 | 184 | „Das erlaubt Schwarz: …“ nach falschem Zug unter dem Rand, beide Läufe |
| Vorteil auskosten | 248 / 221 | 186 | erster Lauf „Das erlaubt …“, Wiederholung sauber |
| Fallen und Matts | 48 | 210 | keiner |
| Ausspielen (Coach-Partie) | 174 / 62 | 90 | Sätze der Coach-Partie („Sc6 droht …Sxe5“, „f6 droht …fxe5“) unter dem Rand, beide Läufe; Datei von co |

„Das erlaubt Schwarz“: Der Verlauf folgt dem gesprochenen ersten Urteilssatz (Bild `/tmp/vt6/…-unsicht-282.png`: Urteil 3 Zeilen
plus Knopf, „Abstand zum besten Zug“, darunter die stumme dritte Blase halb sichtbar, während die Folge auf dem Brett läuft).
Bekannt seit VT.6/CO.10; nächster Schritt (1).

## Namen der nächsten Fassung (46ef7fb)

- `vertiefung.js`: `WENDUNG_DE` (Wendungen vor der Zerlegung in Wörter): King's Indian → königsindisch, Queen's Indian →
  damenindisch, King's English (1.c4 e5, kein fester deutscher Name) → Königsbauernvariante, Possessiv-„'s“ weg (Anderssen-Eröffnung,
  From-Gambit), „and“ → „und“, „-English/-Dutch/-Indian“ in Bindestrichwörtern, Double Fianchetto → Doppelfianchetto.
- `WORT_DE`: Vorderglieder King/Queen/Bishop/Pawns/Bauer/Poisoned/Springer/Zwei/Drei/Three/Vier/Six (Vierbauernangriff,
  Giftbauernvariante, Dreispringerpartie, Königsbauernlinie, Läufergambit), Sacrifice als Kopfwort Opfer (Springeropferlinie);
  Sicilian, Indian als Adjektive. `ADJ_DE`: polnisch, lettisch, königsindisch, damenindisch, anglo-indisch, benoni-indisch,
  ultra-symmetrisch, semi-klassisch, dzindzi-indisch (Großschreibung der Daten bleibt: „die Polnische Eröffnung“).
- Fehler behoben: Leck „v:“ bei gemischten Vordergliedern („Queen's-v:Springer-Verteidigung“, „v:Doppel-Duck-Formation“);
  Vorderglieder ab dem zweiten klein („Vierspringervariante“ statt „VierSpringer…“); Kopfwort mit Bindestrich bleibt getrennt.
- Ohne Kopfwort mit Adjektiv oder übersetztem Vorderglied → „…-Variante“ (Doppel-Grob-Variante, Englische Orangutan-Variante).
  Ein großes ungebeugtes Adjektiv allein bleibt Eröffnungsname („Königsindisch“, „Damenindisch mit e3“).
- 377 von 3330 vollen Namen geändert. Die 191 ansagbaren Namenssätze (`namenTexte`) sind unverändert: keine neue Arbeit für die Stimme.
- Test über alle 3330 Namen: kein „v:“, kein King/King's/Queen/Queen's/Bishop/Bishop's/Knight's/Pawns/Double, kein
  „Polnische-/Lettisches-/Königsindischer-/Indische-/Symmetrische-/Klassische-“; neun feste Beispiele.

## Ausspielen nur noch als Coach-Partie (9424c10)

- `app.js`: gemeinsame Hilfsfunktion `coQuellen(start)` (Quellen mit Vorrat), `coLauf` darauf umgestellt, `vtMehr` bekommt
  `coach: coQuellen` (Verdrahtung nach vt-frei selbst gemacht).
- `vertiefung-lauf.js`: einfacher Ablauf und `waehle` entfernt. Fehlt `ctx.coach` oder laden die Quellen nicht: ein Satz
  (`FEST.ausspielenFehlt`, neu), zurück zur Auswahl. `FEST.wegEnde`, `FEST.abweichung`, `satzAbweichung` entfernt: `texte` 210 → 182.
- Browserprüfung 390×844 (`node tests/vt-sicht.mjs "Ausspielen" 1 260`): Englund-Lektion → Name → „Möchtest du mehr wissen?“ →
  Ausspielen: Partie ab dem Eintrag, deutsche Züge, nach Fehlern „Zurücknehmen“, Zusammenfassung mit „Noch eine Runde / Fertig /
  Zur Auswahl“, zurück in die Auswahl; keine Sackgasse, Brett immer ganz sichtbar, keine Fehler in der Konsole. Höhe des Verlaufs
  174–318 px mit Leiste. Befund für co (nicht meine Datei): am Ende der Partie steht „Noch eine Runde mit anderer Variante?“ nach
  1,5 s unter dem Rand (der Verlauf zeigt die Zusammenfassung von oben); die Knöpfe darunter sind sichtbar.
- Gate grün: 1125 / 0, check in Ordnung.

## Ausspielen gegen den Coach (f570d2a, be79e92)

- `ausspielen` (`vertiefung-lauf.js`) spielt mit `ctx.coach(start)` eine Coach-Partie (`coachLauf`) ab dem Eintrag,
  `start = {farbe, pfad}`. Werte: Quellen (Vorrat) vor `wert` der Vertiefung vor Rechnung – das London-Paket kennt Englund nicht.
- `sitzung.fremd()`: „Zur Auswahl“ in jeder Knopfzeile der Partie; danach stumm, Eingabe gilt als „Runde beenden“, kein Abschluss.
- Buchung nur über `uebergabe`: Abweichungen als `fragen` (ok bei „gleich gut“), der Lernstand geht nicht an die Partie.
- Tests in `tests/vertiefung-lauf.test.mjs`: Englund und Caro-Kann ohne Rechnung, deutsche Züge, Abweichung a3 gebucht,
  „Zur Auswahl“ beim Zug und bei „Noch eine Runde“ (danach weder Satz noch Knopfzeile), Rückfall bei fehlgeschlagenem Laden; mit dem
  echten London-Paket über acht Partien gerechnet nur an Stellungen, die weder Vorrat noch Vertiefung kennen (ab Zug 6).
  Gate grün (1119 / 0, check in Ordnung).
- Doku: `docs/vertiefung.md`, Abschnitt „Ausspielen gegen den Coach“.

## VT.7 Doku (`docs/vertiefung.md`)

- Neu: Format (verbindlich für andere Spuren, die `antworten`/`matts` lesen), Abdeckung des Piloten (Tabelle je Eintrag),
  Schätzung für die Reihe, Namen (VT.9), Browserprüfung (VT.6), Liste der festen Sätze (aus `FEST` erzeugt, mit Zahl im
  Piloten und stumm/Knopf), Lücken. Schwelle „Tiefe“ mit gemessener Zeit statt Schätzung.
- Reihe: 1999 Stellungen der Lektionen und Folgen mit dem Gegner am Zug, 205 davon mit mindestens 1000 Partien (Untergrenze aus
  dem kleinsten Piloteintrag, 1067), 101 als tiefste je Lektion oder Folge. Rund 11 Minuten Stockfish je Eintrag (16 Fäden):
  18 bis 37 Stunden, Obergrenze. Größe rund 25 kB je Eintrag, also für die Reihe `vertiefung.json` teilen.
- Lücke Häufigkeiten: 86 von 247 benannten Stellungen (Gegner am Zug) fehlen in `human.json`.
- Zahlen für die Stimme: `texte` 210 (seit 9424c10: 182), `namenTexte` 191.

## VT.6 Browserprüfung 390×844 (Port 8979, `tests/vt-sicht.mjs`, nicht im Gate)

- Weg: Eröffnungen › Damengambit › „Englund-Gambit: nicht in die Mattfalle laufen“ › „Los geht’s“ › d4 › bei „Annehmen?“ die
  Namenszeile „Englund-Gambit“ antippen › Karte › „Möchtest du mehr wissen?“ › Auswahl mit allen vier Wegen. Jeder Weg einzeln
  bis zurück in die Auswahl durchgespielt (erste Frage absichtlich falsch, danach zufällige Züge; bei „Was Schwarz versuchen kann“
  einmal „Hier weiter vertiefen“). Keine Seitenfehler, keine Sackgasse: alle vier Wege enden in der Auswahl (nach 308, 280, 55 und
  3 Takten), „Zur Auswahl“ wirkt in jedem Zustand, „Zurück“ in der Auswahl bringt die Lektion bei „Annehmen?“ zurück, und sie nimmt
  danach dxe5 an.
- Brett in jedem gemessenen Zustand ganz sichtbar (oben 48 px, unten 438 px).
- „Fallen und Matts“: nach dem Zuschauen stehen „Am Ende steht Matt.“, „Ein erzwungenes Matt für dich gibt es auf diesen Wegen
  nicht.“ und „Jetzt du: Wie gehst du der Falle aus dem Weg?“ gleichzeitig sichtbar über der Frage (keinMatt bleibt stehen).
- **Behoben** (`vertiefung-lauf.js`, `S.input`): Nach der Abweichung in „Ausspielen“ stand über „Noch einmal / Zur Auswahl“ noch
  „Dein Zug?“. Jetzt wird die Frage nach jeder Eingabe geräumt; Test in `tests/vertiefung-lauf.test.mjs` (rot ohne die Änderung).
- **Offen, gehört zu CO.10 (Spur co):** Der Verlauf ist bei laufender Vorführung nur **125 px** hoch (ohne Leiste 89–225 px, 89 mit
  dem Kasten der Frage). Folge: Nach einem falschen Zug zeigt das Urteil drei Blasen („e6 ist ein Fehler. Richtig ist Sc3. …“,
  „Abstand zum besten Zug: …“, „Das erlaubt Schwarz: …“); die erste bleibt oben stehen, die dritte liegt während der ganzen Folge
  unter dem Rand (in allen vier Wegen, 11–13 Mal je langem Lauf). Brett und laufender Satz sind dann nicht gleichzeitig sichtbar.
  Platz nehmen die Leiste der Vorführung (zwei Zeilen mit „Das kann ich schon“), die Titelzeile des Wegs, die Zeile
  „Nebenvarianten · Was wäre wenn?“ der Lektion und die Namenszeile.
- **Verdrahtung (app.js, unter `wiring`):** Die Zeile `#neben` („Nebenvarianten · Was wäre wenn?“, `varianten.js`) bleibt während
  „Mehr wissen“ stehen und ist antippbar; sie gehört zur Lektion. `vtMehr` sollte sie verbergen und danach zurückstellen.
- Nicht im Browser geprüft: die drei London-/Caro-Kann-Einträge (Wege dort über die Tests in `tests/vertiefung-lauf.test.mjs`).
- Nebenbei: Auf „Heute“ steht „Angenommenes Damengambit: Old Variante –“ (roher Variantenname außerhalb der Vertiefung; fällt
  unter die nächste Fassung der Namen, nach Freigabe).

## VT.9 Eröffnungsnamen in richtigem Deutsch (`vertiefung.js` Abschnitt „VT.9“: abschnitt, teile, nameText, nameVoll, satzName)

- Eine Stelle: `openings.json` bleibt (Schlüssel, `nameVon`/`nameImEintrag` vergleichen weiter roh); übersetzt wird nur die Ausgabe.
  Jeder Abschnitt wird eine Nominalgruppe (Geschlecht aus dem Kopfwort, Adjektive gebeugt: mit Artikel schwach, ohne stark),
  Personennamen per Bindestrich („Najdorf-Variante“, „Max-Lange-Angriff“), Umschrift (Aljechin, Tschebanenko, Njeschmetdinow,
  Taimanow, Panow, Petrosjan, Awerbach …), Tabellen `WORT_DE` (Wörter) und `ABSCHNITT_DE` (ganze Abschnitte: Noahs Arche,
  früher Damenausfall, Kompromissverteidigung …), nachgestelltes „angenommen/abgelehnt“ wird vorangestellt und gebeugt.
- „Italienische Partie, Zweispringerspiel …“ heißt „Zweispringerspiel im Nachzug …“, „Italienische Partie, Evans-Gambit …“ heißt „Evans-Gambit …“.
- Ansage (`satzName`) und Namenszeile/Titel (`nameText`): Eröffnung und höchstens eine Variante; voller Name nur auf der Karte
  (`karte().titel` = `nameVoll`). Dadurch 333 → 191 verschiedene Namenssätze (`namenTexte`, von `tools/stimme.mjs` unverändert genutzt).
- Test `VT.9 Namen` über alle 372 ansagbaren Namen (Lektionen und Folgen wie in `tools/stimme.mjs`): Sperrliste englischer Wörter,
  kein ungebeugtes Adjektiv vor einem Wort, kein stark gebeugtes Adjektiv nach dem Artikel, Artikel passt zum Kopfwort, Ansage höchstens
  zwei Teile, Karte beginnt mit der Namenszeile; dazu 11 feste Beispiele.
- Ein Zusatz mit Zug hängt ohne Komma an („das London-System mit Le2“); Züge stehen in der Schreibweise der App wie in den
  übrigen Sätzen.
- Geprüft außerhalb des Tests: alle 4 Namen in `vertiefung.json` (Ansage über `texte`) sauber. Über alle 3330 Namen in
  `openings.json` (die App sagt in „Mehr wissen“ live an) bleiben 161 mit einem Wort der Sperrliste, vor allem King's (56),
  Bishop (36), Queen (16), Double (8), English (7) – nur tief erreichbar, nicht in Lektionen oder Folgen; nächste Fassung.
- Weitere Anzeigen roher Namen (Shared Files, unter `wiring`): `app.js` `game()` setzt `#title` aus `openings.json` roh
  (`n.slice(4)`); die Titel in `vorrat/*-folgen.json` nennen nur Eröffnungen, die schon deutsch sind (Caro-Kann, Italienische
  Partie, Englund-Gambit, Damenbauernspiel, Mittelgambit, Moderne Verteidigung, Slawisch).

30 Beispiele vorher → nachher:

1. Das ist das Königsspringerspiel, normal Variante. → Das ist das Königsspringerspiel, Normalvariante.
2. Das ist die Italienische Partie, Zweispringerspiel, Polerio Verteidigung. → Das ist das Zweispringerspiel im Nachzug, Polerio-Verteidigung.
3. Das ist die Italienische Partie, Evans-Gambit. → Das ist das Evans-Gambit.
4. Das ist die Italienische Partie, Evans-Gambit, McDonnell Verteidigung. → Das ist das Evans-Gambit, McDonnell-Verteidigung.
5. Das ist Sizilianisch, Drachenvariante, Yugoslav Angriff, Hauptvariante. → Das ist Sizilianisch, Drachenvariante. (Karte: Sizilianisch, Drachenvariante, Jugoslawischer Angriff, Hauptvariante)
6. Das ist Sizilianisch, Taimanov Variante. → Das ist Sizilianisch, Taimanow-Variante.
7. Das ist Slawisch, Three Springer Variante. → Das ist Slawisch, Dreispringervariante.
8. Das ist das Damenbauernspiel, Zukertort Variante. → Das ist das Damenbauernspiel, Zukertort-Variante.
9. Das ist Caro-Kann, Vorstoßvariante, Short Variante. → Das ist Caro-Kann, Vorstoßvariante. (Karte: Caro-Kann, Vorstoßvariante, Short-Variante)
10. Das ist die Indische Verteidigung, beschleunigt London-System. → Das ist die Indische Verteidigung, beschleunigtes London-System.
11. Das ist Sizilianisch, Grand Prix Angriff. → Das ist Sizilianisch, Grand-Prix-Angriff.
12. Das ist Sizilianisch, Nyezhmetdinov-Rossolimo Angriff. → Das ist Sizilianisch, Njeschmetdinow-Rossolimo-Angriff.
13. Das ist die Italienische Partie, Schottisches Gambit, Double Gambit angenommen. → Das ist die Italienische Partie, Schottisches Gambit. (Karte: Italienische Partie, Schottisches Gambit, angenommenes Doppelgambit)
14. Das ist das Königsbauernspiel, Wayward Queen Angriff. → Das ist das Königsbauernspiel, früher Damenausfall.
15. Das ist die Schottische Partie, Klassische Variante. → Das ist die Schottische Partie, klassische Variante.
16. Das ist das Angenommenes Damengambit, Old Variante. → Das ist das angenommene Damengambit, alte Variante. (Karte: Angenommenes Damengambit, alte Variante)
17. Das ist Skandinavisch, Hauptvariante, Mieses Variante. → Das ist Skandinavisch, Hauptvariante. (Karte: Skandinavisch, Hauptvariante, Mieses-Variante)
18. Das ist die Moderne Verteidigung, Standard Verteidigung. → Das ist die Moderne Verteidigung, Standardverteidigung.
19. Das ist das Abgelehntes Damengambit, Neo-orthodox Variante. → Das ist das abgelehnte Damengambit, neoorthodoxe Variante. (Karte: Abgelehntes Damengambit, neoorthodoxe Variante)
20. Das ist Königsindisch, orthodox Variante. → Das ist Königsindisch, orthodoxe Variante.
21. Das ist Nimzo-Indisch, Klassische Variante. → Das ist Nimzo-Indisch, klassische Variante.
22. Das ist Skandinavisch, modern Variante. → Das ist Skandinavisch, moderne Variante.
23. Das ist die Spanische Partie, Noah's Ark Falle. → Das ist die Spanische Partie, Noahs Arche.
24. Das ist das Abgelehntes Damengambit, Albin Gegengambit. → Das ist das abgelehnte Damengambit, Albin-Gegengambit. (Karte: Abgelehntes Damengambit, Albin-Gegengambit)
25. Das ist Halbslawisch, beschleunigt Meran Variante. → Das ist Halbslawisch, beschleunigte Meran-Variante.
26. Das ist die Spanische Partie, Cozio Verteidigung. → Das ist die Spanische Partie, Cozio-Verteidigung.
27. Das ist die Russische Verteidigung, Stafford Gambit angenommen. → Das ist die Russische Verteidigung, angenommenes Stafford-Gambit.
28. Das ist das Abgelehntes Damengambit, Semi-Tarrasch-Verteidigung, Abtauschvariante. → Das ist das abgelehnte Damengambit, Semi-Tarrasch-Verteidigung. (Karte: Abgelehntes Damengambit, Semi-Tarrasch-Verteidigung, Abtauschvariante)
29. Das ist das Angenommenes Königsgambit, Abbazia Verteidigung. → Das ist das angenommene Königsgambit, Abbazia-Verteidigung. (Karte: Angenommenes Königsgambit, Abbazia-Verteidigung)
30. Das ist die Wiener Partie, Frankenstein-Dracula Variante. → Das ist die Wiener Partie, Frankenstein-Dracula-Variante.

## VT.8 (e) Fallen und Matts aus eigener Sicht (`vertiefung-lauf.js` `fallen`, `vertiefung.js` `daten`/`saetze`, Regel 5 und 7)

- Reihenfolge: eigene Fallen und Matts vor denen des Gegners (`Vt.daten` ordnet so; Zuschauen, Ablauf und `saetze` folgen).
- Geübt wird nur noch aus eigener Sicht: eigene Fallen und Matts selbst setzen; zur Falle des Gegners den Zug finden, der ihr aus
  dem Weg geht (neues Feld `abwehr` = Zug der Lektion an der Stelle, an der ihr falscher Zug die Falle öffnet). Falscher Zug:
  Urteil mit Folge aus `moegl` (Werte an der Abwehr jetzt gerechnet, an den Zügen der Gegenseite nicht mehr), Frage am Ende noch
  einmal. „Du spielst Schwarz“ (`duSpielst`) entfällt; `fragen` (Lernstand) enthält die Abwehr.
- Ohne eigenes erzwungenes Matt sagt ein fester Satz das („Ein erzwungenes Matt für dich gibt es auf diesen Wegen nicht.“), in
  `saetze` (auch Caro-Kann ohne Weg „Fallen und Matts“) und im Ablauf nach dem Zuschauen, vor dem Üben. Der Vorrat hat an den vier Einträgen
  keinen Gegnerzug, nach dem die eigene Seite mattsetzt (geprüft: kein Knoten mit Mattwert, keine Falle `fa`).
- Pflichtfall Englund: eine Frage, 6.Sc3 (Lc3 ist „ein Fehler“, −5,9 gegen +2,5), Brett aus Sicht von Weiß, Satz ohne Matt.
  London gegen ...c5: eigene Falle zuerst, dann zwei Abwehren (dxc5, Dc2). Sc3 und Dc2 sind auch Repertoirezug, an dxc5 kennt der Vorrat keinen.
- Stimme: 211 Sätze der Vertiefung (vorher 212: „Du spielst Schwarz“ und Gesucht-Sätze der Gegenseite fallen weg, Abwehr und
  Satz ohne Matt kommen dazu), über `vtTexte`, keine neue Import-Zeile.

## VT.8 (d) Häufige Fehler des Gegners in „Vorteil auskosten“ (`vertiefung.js` `fehler`, `satzFehler`; `vertiefung-lauf.js` `fehlerZeigen`)

- Quelle Vorrat, Zugriff nur in `vertiefung.js`. Gesucht ab der Startstellung des Eintrags im Baum (Gegnerzüge ab 3 %, eigene Züge
  des Baums), nicht nur entlang der Verwertung: Die beste Verteidigung ist selten (Englund 3...d5: 3 %), die Fehler liegen auf den
  häufigen Wegen. Fehler = Art 'u'/'f' ab 3 % an der Stellung, der in der Folge Material bringt (an einer ruhigen Stelle, der
  Gegner holt nichts sofort zurück). Gewicht = Produkt der Anteile ab der Startstellung, ab 0,5 % (`K.FEHLER_MIN`), höchstens drei.
- Warum der Gewinn zählt: Mit Art und Anteil allein (2 %) kamen sechs Fehler, keiner gewann etwas auf dem Brett (Englund
  5...Dxb2: am Ende gleiches Material). Unter „wie du sie bestrafst“ wäre das ein Widerspruch.
- Ablauf: nach dem selbst gespielten Weg „Weiter“, dann „Häufige Fehler von Schwarz und wie du sie bestrafst.“ und je Fehler Weg,
  Fehler mit Anteil und Art, Antwort mit Grund, Folge, Ergebnis, Lage; ohne Fehler folgt gleich nach dem Ergebnis (ohne „Weiter“)
  der Satz „Einen häufigen Fehler von Weiß, der Material kostet, gibt es hier nicht.“ Keine Fragen, keine Buchung; Sätze mit Zug stumm.
- Folge nach einem Fehler bis 15 Halbzüge (`K.FEHLER_FOLGE_MAX`, Verwertung bleibt bei 12): London ...Db6 gewinnt den Bauern d5
  erst im 13. Halbzug, das steht schon im Vorrat.
- Zweite Quelle `fehler` im Eintrag (Regel 9 in `tools/vertiefung.mjs`): Liefert der Vorrat keinen Gewinn, rechnet Stockfish für
  Fehler der Art 'f' weiter (Folge des Vorrats, dann Repertoire bzw. Hauptvariante, Tiefe 22, Cache); endet die Folge mit einem
  eigenen Schlagzug, den der Gegner zurückschlagen könnte, zeigt sie das Zurückschlagen und die Strafe. `Vt.fehler` liest das
  Feld nur ohne Gewinn im Vorrat und meldet offene Fälle (`opt.offen`); `pruefe` prüft die Einträge. Zugumstellung: dieselbe
  Stellung nach dem Fehler einmal, mit dem häufigeren Weg.
- Stand (vorher drei Fehler über zwei Einträge): fünf über drei. Englund 2...f6 3.Sf3 Sc6 4.e4 Sxe5 (0,95 %; 5.Sxe5 fxe5 6.Dh5+ g6
  7.Dxe5+ De7 8.Dxh8, ein Turm mehr, aus `fehler`), 2...Lc5 3.Sf3 Lxf2+ 4.Kxf2 (0,9 %, Läufer gegen Bauern), 2...f6 3.Sf3 fxe5
  4.Sxe5 Df6 (0,7 %, ein Bauer); London 2...c5 3.e3 Sc6 4.Sf3 Db6 (2,6 %, ein Bauer nach 13 Halbzügen); London-Hauptlinie
  ...Lb4+ c3 La5 (2,1 %, ein Bauer nach 15 Halbzügen). Caro-Kann: keiner. Datentest prüft `fehler` gegen vertiefung-wert.json.
- Stimme: zwei neue feste Sätze je Seite (Einleitung, kein Fehler) über `vtTexte`, keine neue Import-Zeile.

## vt-q1 (A) Repertoirezug als Antwort (`tools/vertiefung.mjs` Regel 8, `vertiefung.js` repertoire/satzStaerker, `vertiefung-lauf.js` selbst)

- Antwort auf einen Gegnerzug = Repertoirezug des Vorrats, wenn Art b/g/s (`Vt.repertoire`); `rep:1`, Folge und cp danach.
- Ist er laut `moegl` (eine MultiPV-Suche, Tiefe 18) um mehr als `K.STAERKER_CP` = 10 cp schlechter: `staerker {zug, d, b?}`,
  Satz „Noch etwas stärker: Sc3, um drei Zehntel Bauern.“ plus Grund vom Brett (gesprochen, Abstand in Worten). Wer den stärkeren
  Zug spielt: „Richtig.“ mit diesem Satz, keine Wiederholung (`selbst` Option `auch`).
- Neu gerechnet (35 + 17 Stellungen, Cache): acht Antworten sind Repertoirezüge; zweite Ebene jetzt 20 von 20 (vorher 12).
- Auch jeder eigene Zug in Folge und Verwertung ist der Repertoirezug, wo der Vorrat einen kennt (vorher 6 Widersprüche, z. B.
  Verwertung London-Hauptlinie Nbd2 statt c3). In der Verwertung ist der Repertoirezug einmal über 10 cp schlechter: London
  2...c5 3.e3, Schritt 5 Db3 statt Sf3 (16 cp); dort sagt das Urteil „bester Zug“, wenn der Lernende Sf3 spielt (nicht falsch).
- `registriere` bringt 50 statt 61 neue Fragen: Die Repertoire-Antworten fallen jetzt mit Lektionskarten zusammen.
- Stärkerer Zug (Liste für den Integrator, Abstand aus `moegl`): Englund 2...Lc5 Sf3 (spielbar) / Sc3 30 cp; 2...f6 Sf3 (spielbar)
  / e4 33 cp; London 2...c5 3.e3 Sf6 c3 (gleich gut) / dxc5 11 cp; London-Hauptlinie ...Sc6 c3 (gleich gut) / c4 19 cp.
  Unter 10 cp (kein Satz): ...c4 Sf3 (1 cp besser als b3), ...Ld6 Lg3 2, ...c5 c3 2, ...Le7 c3 6.
- Sätze für die Stimme: 208 (vorher 216; die Gesucht-Sätze der alten Antworten fallen weg, vier Stärker-Sätze und zwei Gründe kommen dazu).

## VT.8 (c) Zweite Ebene „Hier weiter vertiefen“ (`vertiefung.js` Abschnitt 6c, `vertiefung-lauf.js` versuch)

- Quelle ist der Vorrat der Spur vr (liegt auf `main`). Nur `vertiefung.js` liest ihn: `ebene(P, fen, seite)` (Paket als
  Argument), `greifbar`, `vorratVon` (Tabelle `VORRAT`, Seite und erste Züge wie `SYSTEME` in `tools/vorrat.mjs`).
  `vertiefung-lauf.js` lädt das Paket erst beim Weg „Was … versuchen kann“ (`Vr.lade`; Tests geben `opt.vorrat` mit).
  `vorrat.js` neu in der Dateiliste von `sw.js` (sonst bräche die App offline am Import).
- Je Ebene: die häufigsten Züge des Gegners ab 3 %, höchstens drei, dazu immer die beste Verteidigung; eigene Antwort = Zug des
  Baums; Grund vom Brett (`satzZug`, der Vorrat hat keine Gründe), Lage aus `e`. Schluss nach dem eigenen Zug Nummer 10 oder
  bei greifbarem Vorteil (wie der Schluss der Verwertung, `K.MATERIAL_MIN` jetzt an einer Stelle, `tools/vertiefung.mjs`
  liest ihn von dort). Pflichtfall Englund 2…Sc6 3.Sf3: De7 (64 %) Lf4, d6 (10 %) Lg5, Lc5 (10 %) Lf4, d5 (beste) Lf4.
- Nach einem Abstieg geht es zur nächsten Frage (kein Zurückspulen durch die Geschwister aller Ebenen).
- Keine neuen Fragen, nichts für VT.5; Sätze mit Zug stumm. Feste Sätze neu: `tieferVorteil`, `tieferZug` (in `laufSaetze`
  mit den vier Lage-Sätzen): `texte()` 213 → 216.
- Abdeckung: 12 von 20 Antworten haben eine zweite Ebene (Caro-Kann 5/5, Englund 3/5, London 4 von 10).
  Die übrigen 8 sind Antworten, die vom Repertoirezug im Vorrat abweichen (Frage vt-q1).
- Namen: Tiefere Ebenen zeigen keinen neuen Namen (VT.8 f: im Eintrag bleibt der Name des Zugwegs).
- Tests: `tests/vertiefung.test.mjs` (VT.8 c, vier Tests), `tests/vertiefung-lauf.test.mjs` (Ablauf bis Zug 10).

## VT.8 (f) Name bleibt im Eintrag (`vertiefung.js` nameImEintrag, `tools/vertiefung.mjs`)

- Ursache: `nameVon`/`nameNeu` nehmen die letzte bzw. die aktuelle benannte Stellung. Im Englund-Eintrag führt die Antwort f6
  (Soller Gambit) mit e4 Nc6 und `moegl` e4 Nc6 per Zugumstellung zu „B00 Nimzowitsch-Verteidigung, Kennedy Variante, Hammer
  Gambit“ bzw. „Bielefelder Gambit“, Nc3/e4 zu „Keres Angriff“.
- Zeitlinie: Die Browserprüfung des Integrators (497c84f, 01:41) lag vor dem Guard `if(VTL)return;` in der Namenszeile von `app.js`
  (18b38f6, 01:48). Der Guard friert die Zeile im Lauf nur ein; er bindet den Namen nicht an den Eintrag.
- Jetzt: `Vt.nameImEintrag(O, basis, zuege)` – am Weg des Eintrags wie `nameVon`; dahinter ersetzt eine benannte Stellung den
  Namen nur bei derselben Eröffnung („Englund-Gambit, Soller Gambit“ ja, Nimzowitsch nie). Das Werkzeug setzt `name` damit
  (am eigenen Weg gleiches Ergebnis wie vorher, Daten unverändert); (c) gibt den Weg des Elterneintrags als basis.
- Im Browser verhindert der Guard den Sprung (Test sichert ihn per Textvergleich in `app.js`); `nameImEintrag` ist die Bindung für
  die tieferen Einträge aus (c).
- `app.js` unverändert: Den Namen des Eintrags im Lauf über die Namenszeile zu zeigen kostete 40 Byte über der Startgrenze aus
  TE.7 (`tests/te.test.mjs` GRUND); verworfen, die Zeile bleibt im Lauf wie bisher stehen.
- Tests: Pflichtfall 1.d4 e5 2.dxe5 Sc6 3.Lf4 → Englund-Gambit; d4 e5 dxe5 f6 e4 Nc6 bleibt Englund (nameVon sagt dort
  Nimzowitsch); Lauf über alle Linien aller Einträge in `vertiefung.json` (Antworten mit Folge, Verwertung, Matts, `moegl`, über
  100 Stellungen) behält die Eröffnung des Eintrags, und derselbe Lauf mit `nameVon` hätte Sprünge (sonst prüft er nichts).
- Beobachtung, nicht Teil von (f): In Lektionen mit Nebenlinien wechselt die Namenszeile über Zugumstellung die Familie
  (ital-gabeltrick → Vierspringerspiel, two-knights-d4-main → Schottische Partie); dort ist jede Nebenlinie ein eigener Weg.

## VT.8 (g) Überschrift über den Fragen (`vertiefung-lauf.js`, sitzung und rahmen)

- Ursache: `folgen.js` `zeige` setzt `line(b.k)` je Abschnitt; nach dem Zuschauen blieb die letzte Überschrift („De7“) stehen.
- Jetzt: `rahmen` setzt zu Beginn und `S.zeige` nach dem Zuschauen den Titel des Wegs (`Vt.wege(E)`, z. B. „Was Schwarz versuchen
  kann“); `S.ende` leert die Zeile (zurück in der Auswahl steht keine Überschrift). Gilt für alle vier Wege.
- Test: in jedem Weg steht bei jeder Eingabe der Titel des Wegs, am Ende die leere Zeile; Pflichtfall Frage nach Sc6 nach dem
  Abschnitt De7 (der Test schlägt am alten Stand mit „De7 | De7 | …“ fehl).

## VT.8 (a) Falscher Zug mit Begründung (`vertiefung-lauf.js` urteil und selbst, `vertiefung.js` werte)

- Urteil: `coachpartie.js` `urteilKurz` (CO.1), kein zweites. Ohne Zug der Linie (den gesuchten Zug sagt danach „Gesucht war“,
  sonst stünde „Diese Übung spielt hier Sf3“ doppelt). `urteilMehr` läuft nicht: es rechnet Stellungen, die die Daten nicht kennen.
- Abstand: Co sagt ihn nur, wenn sonst kein Grund da ist und nichts mehr zu rechnen bleibt; mit Werten ist `mehr` immer wahr, darum
  eigener Satz `FEST.abstand` („Abstand zum besten Zug: 0,5 Bauern.“), ab 10 Bauern Co `entschieden`.
- Ablauf: gespielter Zug bleibt stehen, Urteil (stumm, enthält Züge), „Das erlaubt Schwarz: …“ mit dem Satz zum ersten Gegenzug,
  Folge (höchstens fünf Halbzüge) auf dem Brett, dann der gesuchte Zug mit Pfeil, dann Knopf „Weiter“. Gilt für alle Wege mit
  `S.selbst` (Versuch, Auskosten, Fallen). Ohne Werte: nur „Gesucht war“ und „Weiter“.
- Wiederholung (in `rahmen`, also in allen Wegen mit eigener Frage): jede Frage mit Stufe „ungenau“ oder „Fehler“ (oder ohne
  Urteil) am Ende des Wegs einmal noch, mit derselben Frage und demselben Grund; „spielbar“ („Dein Zug geht auch“) nicht.
  „bester“ und „gleich“ zählen als richtig. Entscheidung: „spielbar“ bucht uebergabe gar nicht (kein Fehlurteil, keine
  Lösung; „Gesucht war“ dann ohne Warnfarbe). Sonst bucht uebergabe je Stellung die schlechtere Antwort.
- Daten: `moegl` je Eintrag, 62 Fragestellungen, alle legalen Züge mit Wert und Folge (MultiPV Tiefe 18, Cache
  `vertiefung-wert.json` unter `alle`). vertiefung.json 14 kB → 104 kB (gzip 35 kB); `moegl` je Stellung auf einer Zeile.
  **Lücke für den Integrator:** `app.js` lädt vertiefung.json beim Start (`registriere`), also jetzt 104 kB statt 14 kB. Wenn das
  stört: `moegl` in eine eigene Datei, die erst „Mehr wissen“ lädt (berührt Laden in `app.js` und die Liste in `sw.js`).
  Beim neuen Lauf hat das Werkzeug auch die Bausteine der Verwertung mit dem Zweck aus VT.8 (b) geschrieben (vorher nur zur
  Laufzeit); die Sätze für die Stimme: 213 (212 + `FEST.nochmal`).
- Pflichtfall 3.Lf4: „Lf4 ist ungenau. Besser ist Sf3. Schwarz gewinnt einen Bauern. Abstand zum besten Zug: 0,5 Bauern.“, Folge
  g5 Lg3 Lg7 Sc3 Sxe5. Tests: Urteil, Reihenfolge im Ablauf, Wiederholung, Stichprobe aller Fragen aller Einträge, Daten gegen Cache.

## VT.8 (b) Keine leeren Sätze (`vertiefung.js`, Abschnitt 4)

- Vorher: 16 von 68 Sätzen zu Gründen und Schritten im Piloten sagten nur „… ist ein stiller Zug“ (Englund 5, London 4,
  Caro-Kann 7). Nachher: 0; erklärt 16, entfallen 0.
- `Vt.zweck(fen, san, weiter)` liefert den Zweck eines sonst stillen Zugs als Bausteine, nur als Rückfall (Züge mit Grund
  behalten ihn), höchstens 2, in dieser Reihenfolge: `rettet` (war von Bauer/geringerer Figur oder ungedeckt angegriffen, steht
  jetzt sicher: „Bg3 bringt den Läufer von f4 in Sicherheit“), `zielt` (greift eine gegnerische Einheit neu an, ohne die
  Deckungsbedingung von `greift`: „c4 greift den Bauern auf d5 an“), `vor` (bereitet den nächsten eigenen Zug der Folge vor,
  widerlegung.js; nicht, wenn der nur den eben angegriffenen Stein schlägt), `frei` (Läufer vor Dame, einmal), `oeffnet`
  (Linie), `nimmt` (Bauernzug nimmt einer Figur ein Feld, das sie jetzt betreten könnte: „a6 nimmt dem Springer auf d4 das
  Feld b5“). Jede Art wird in `pruefeBaustein` gegen das Brett geprüft.
- Gibt das Brett nichts her, liefert `satzZug` `null`: Der Satz entfällt, die Folge zeigt den Zug mit leerem Text.
  `Wl.FEST.still` kommt in der Vertiefung nicht mehr vor (Test über alle Einträge, Folgen und `texte()`).
- `satzZug(fen, z, b, weiter)`: `weiter` = nächster eigener Zug (Antwort: zweiter Zug der Folge; Verwertung: Schritt i+2).
  `tools/vertiefung.mjs` speichert die Bausteine künftig mit `weiter` (Verwertung erst nach dem Lauf); die vorhandenen Daten
  sind nicht neu gerechnet, die 16 Züge hatten kein gespeichertes `b`, darum rechnet die App den Zweck zur Laufzeit.
- Für die Spur be (BE.33 c): `Vt.zweck` ist die gemeinsame Funktion (rein, nur Brett), unter `wiring` genannt.

## VT.5 Lernstand (`vertiefung-lauf.js`, Abschnitt 4)

- Jeder Weg liefert zusätzlich `fragen:[{fen, soll, ist, ok}]`, auch die gelösten (Ausspielen eingeschlossen); `ist = null`
  heißt: ohne Antwort verlassen.
- `uebergabe(stand, kat, E, erg)`: jede gefragte Stellung einmal (die schlechteste Antwort zählt), `Ln.antwort` mit
  richtig = gut, falsch = schwer, wie `Bm.uebergabe`. Karte `z|<epd>|<SAN>`: Gibt es sie schon (Lektion, Kette, Baum), bekommt sie
  nur das Ziel „Vertiefung: <Name>“ (`ziel.runde = 'vertiefung'`); sonst neue Zugkarte mit Gruppe der ersten Lektion des
  Eintrags (Fokusliste des Planers greift), Vorschau der zwei Halbzüge davor. Verfehlte sind am nächsten Tag im Plan (Test).
- Annahmen: Verlassene Fragen zählen nicht. Züge der Gegenseite (in „Fallen und Matts“ spielt man manchmal die andere Farbe)
  werden nicht gebucht, sie gehören nicht zum eigenen Repertoire. Zeit je Antwort pauschal 3 s wie im Sparring.
- Spielt der Lernende in einer Frage den Zug einer vorhandenen Karte derselben Stellung (meist den der Lektion), zählt das für
  diese Karte als gelöst, und es entsteht keine Vertiefungskarte; ist der Zug dort „auch gut“ (`ok`), wird nichts gebucht.
- Neustart: `lernen.js` speichert zu Zugkarten keine Stellung, darum bringt `registriere(kat, D, stand)` beim Katalogbau (eine
  Zeile in `lernen()` in app.js) die schon geübten Fragen ohne Lektion zurück. Nur Geübtes: Alle 61 Fragen des Piloten auf
  einmal würden 8 Lektionskarten mehrdeutig machen. Wer eine solche Frage verfehlt, bekommt beide Karten mehrdeutig, wie bei
  Ketten- und Baumkarten („andere Linie“ statt „falsch“).
- Lücke (für VT.6 prüfen, in VT.7 beschreiben): An 8 Stellungen nimmt `tools/vertiefung.mjs` den Zug der Engine statt des
  Zugs der Lektion, und der Weg sagt dann „Gesucht war: …“, obwohl der Lektionszug gespielt wurde. Beispiele: London nach ...c5
  Lektion `c3`, Vertiefung `Nf3` bzw. `Nbd2`; Englund nach ...Lc5 Lektion `Nf3`, Vertiefung `Nc3`, nach ...f6 Lektion `Nf3`,
  Vertiefung `e4`; Caro-Vorstoß Lektion `c5`, Vertiefung `Ne7`. Möglicher Ausweg: der Generator nimmt den Lektionszug, wenn er
  nach der Rechnung höchstens so viel abgibt wie die Schwelle für „ausgeglichen“.
- `app.js`: Aufruf in `vtMehr` (`Vl.uebergabe` und `save()`), Zeile in `lernen()`, und die Hülle um `B.set` sagt während der
  Vertiefung keine Namen mehr an (`if(VTL)return`, keine neue Zeile).

## VT.4 Teil 2: Einbau in `app.js`

- Knopf „Möchtest du mehr wissen?“ (`vtKnopf`) unter der Abschlussseite der Lektion und nach jeder Folge „Zeig mir“, nur wenn
  `vertiefung.json` zur Lektion bzw. Folge einen Eintrag mit mindestens einem Weg hat (`Vt.fuer`, `Vt.wege`).
- In der Namenskarte derselbe Knopf, wenn `Vt.eintragZu` einen Eintrag findet und der Ablauf steht: am Endbildschirm
  (`#stage.fin`) oder während ein Zug erwartet wird (`B.can`). Annahme: Während eine Folge spielt, gibt es keinen Knopf, weil
  die Folge Brett und Sätze parallel weiter setzen würde.
- `vtMehr` sichert vorher Brett (Stellung und Seite), Knöpfe, Text, angeheftete Frage, `B.onmove`, `B.can` und `pend` und stellt
  alles danach wieder her: Eine Lektion, die auf einen Zug wartet, nimmt ihn danach wie vorher an. Doppelte Aufrufe sperrt `VTL`.
- Ungeprüft im Browser (folgt mit VT.6).

## VT.4 Teil 1: die vier Wege (`vertiefung-lauf.js`)

- `mehrWissen(ctx,E)`: Auswahl der Wege (`Vt.wege(E)`, nur was der Eintrag hergibt) bis „Zurück“; liefert je Weg
  `{weg, gefragt, richtig, verfehlt:[{fen,soll,ist}], raus}` (für VT.5 Lernstand).
- Zuschauen läuft über `Fo.zeige` aus `folgen.js` mit Folgen im gleichen Format (`folgeVersuch`, `folgeVerwertung`,
  `folgeMatts`: Züge, Pfeil zur eigenen Antwort, Zeichen „?“ am ersten Zug des Opfers einer Falle). Damit gelten dieselben
  Knöpfe Zurück/Pause/Vor.
- Verlassen: Jeder Weg hat zusätzlich den Knopf „Zur Auswahl“ (nicht „Zurück“, das heißt in `zeige` schon „ein Schritt
  zurück“). Er weckt `zeige` über dessen „Vor“, bricht `input`/`choose` ab und wirft eine eigene Ausnahme, nicht `Stop`: Die
  Lektion läuft weiter.
- Annahmen: „Fallen und Matts – selbst setzen“ heißt, die Züge der Seite zu spielen, die die Falle stellt oder mattsetzt, auch
  wenn das der Gegner ist (Englund: Schwarz, Brett aus Sicht von Schwarz, Ansage „Du spielst Schwarz.“). „Vorteil auskosten“
  heißt unter `K.BEQUEM_CP` „Wie es weitergeht“ (London 9 cp, Caro-Kann −31 cp), ohne das Wort Vorteil. „Ausspielen“ endet bis
  zur Coach-Partie der Spur co an der ersten Abweichung vom Weg (eigene Antwort und Folge) und zeigt sie mit Pfeilen
  (grün der Weg, rot der gespielte Zug).
- Werte an einer Stelle: `Vt.daten(E)` in `vertiefung.js`; alle Wege lesen nur darüber.
- Neue feste Sätze in `FEST` (Titel der Wege, Fragen, „Gesucht war: …“, Abweichung); `texte()` liefert sie mit: jetzt 208 Sätze
  statt 116 (die Zeile für `tools/stimme.mjs` bleibt gleich).

## VT.3: Namen zeigen

- `vertiefung.js`: `nameNeu(O, fen, schon)` – Name der Stellung selbst (Schlüssel drei FEN-Felder wie `openings.json`), `null`,
  wenn er in `schon` (Set des Laufs) steht oder gleich dem zuletzt angesagten ist. `karte(D, O, H, fen, {last, seite})` – Zeilen:
  durch welchen Zug die Stellung entsteht, Anteil dieses Zugs (`human.json` an der Stellung davor), Zahl der Partien an der
  Stellung (stumm), was der Gegner will und wie es objektiv steht (beides nur aus `vertiefung.json`, Lage = `cp` der besten
  Verteidigung). `eintragZu` findet den Eintrag an der Stellung oder einen eigenen Zug weiter, nur für die Seite des Lernenden
  (die Sätze sagen „du“). `lektionFens`, `namenTexte` für die Stimme.
- `app.js`: eine Hülle um `B.set` (jede Stellung läuft dort durch, auch in `folgen.js` und `baum.js`, die VT nicht ändern
  darf). Wirkt bei jeder Stellung (auch Startstellungen eines Sparrings ohne Zug; die Karte lässt dann Zug und Anteil weg), aber nur in Läufen, die `vtAn()` einschalten: Lektion, „Zeig mir“ (auch im Kapitel), Sparring/Ansehen im Repertoire,
  Partie (mit Begleiter). Eigene Zeile `#vtname` über `#talk` (nicht als Blase: `Fo.zeige` leert `#talk` bei jedem Bild), Text =
  Name, gesprochen einmal „Das ist …“ (nach dem Zug, damit `hush()` beim eigenen Zug ihn nicht abschneidet). Antippen öffnet
  die Karte über `sheet()`.
- Browser (Chromium headless, 390×844, Port 8979): „Zeig mir“ `zeig-london-autopilot` zeigt nach 1.d4 „Damenbauernspiel“, nach
  1...e5 „Englund-Gambit“; die Karte zeigt: „Es entsteht durch den Zug von Schwarz: e5.“, „In acht von hundert Partien spielt
  Schwarz: e5.“, „Auf dieser Spielstärke kam die Stellung in 33.016 Partien vor.“, „Schwarz will den Bauern auf e5
  zurückgewinnen.“, „Deine Stellung ist bequemer zu spielen.“ Keine Konsolenfehler. Brett, Namenszeile und laufender Satz
  gleichzeitig sichtbar.

## VT.2: `vertiefung.json` für den Piloten (`tools/vertiefung.mjs`)

- Vier Schlüssel (Gegner am Zug): Englund `d4 e5 dxe5` (Weiß), London `d4 d5 Bf4 c5 e3` (gegen ...c5), London
  `d4 d5 Bf4 Nf6 e3 e6 Nf3` (vor ...Ld6), Caro-Kann `e4 c6 d4 d5 e5 Bf5` (Schwarz, Weiß am Zug).
- Stockfish 16 Fäden, Tiefe 22, 447 Stellungen in rund 25 Minuten; jede Rechnung steht in `vertiefung-wert.json` (86 kB), der
  Test schlägt dort nach und rechnet nichts. Ein zweiter Lauf des Werkzeugs braucht Sekunden.
- `quellen` werden vom Brett bestimmt (jede Lektion und Folge der Seite, deren Weg durch die Stellung führt, auch über
  Zugumstellung, z. B. `plaene-london-e5`).
- Beste Verteidigung je Schlüssel: Sc6 (Englund), cxd4 (London ...c5), c5 (London vor ...Ld6), Sf3 (Caro-Kann); jede war schon
  unter den häufigen Zügen. Verwertung überall zwölf Halbzüge (keine Stellung wurde vorher eindeutig): Englund endet mit
  klarem Vorteil (+155), die drei anderen ausgeglichen.
- Matts: erzwungen nur, wo Stockfish Matt in ≤ 5 meldet (Läuferopfer auf h7 mit Dh8#). Fallen mit dem Titel der Lektion, eigene
  nur aus Lektionen der Art `set`, die des Gegners nur aus `avoid` (sonst sagte ein Satz „Die Falle von Schwarz: … Wer b2 frisst,
  verliert.“); jeder Titel einmal je Eintrag; ein Matt, das wie eine Falle endet, entfällt (Englund: Dc1# steht in der Falle).
  Englund: Falle von Schwarz (Lc3?? Lb4 … Dc1#). London ...c5: Falle von Weiß (...Db6 Sc3 Dxb2 Sxd5 … Sxa8), zwei Fallen von
  Schwarz. London ...Ld6: Matt auf h8, London-Falle (Ld6 hängt), Griechisches Geschenk. Caro-Kann: keine (Lücke).
- Schwellen mit Begründung: `docs/vertiefung.md` (Rest der Datei mit VT.7). 116 gesprochene Sätze (`texte`), siehe `wiring`.
- Für VT.4: Die Verwertung endet bei London und Caro-Kann ausgeglichen (+9, +22, −31). Den Weg „Vorteil auskosten“ dort
  ausblenden oder anders nennen, wenn `verwertung.cp < K.BEQUEM_CP`.
- Tests: `tests/vertiefung-daten.test.mjs` (9), Gegenprobe: eine verfälschte Bewertung und ein falscher Schritt machen drei Tests rot.

## VT.1: Format und reines Modul (`vertiefung.js`)

- Schlüssel: EPD wie `begleiter.js` `epd` (vier Felder wie `human.json`); die Stellung ist immer eine, in der der Gegner am Zug ist.
  `zuege` (SAN ab Grundstellung) steht im Eintrag; daraus kommen Name, Prüfung und Anzeige.
- Eintrag: `name` (nur aus `openings.json`, nächste benannte Stellung auf dem Weg; `falle` aus `traps.json` oder dem Titel einer
  Lektion in `quellen`; `motiv` aus `traps.json` oder `THEME`), `versuch` (Art `zurueck`/`angriff`/`falle`, Satz aus `FEST`),
  `antworten` (Anteil und Partien nur aus `human.json`, `partien = round(n·anteil)`, `beste` höchstens einmal), `verwertung`
  (`schritte` ab der Stellung, erster Zug = beste Verteidigung; Ergebnis am Ende vom Brett gezählt), `matts` (`matt`/`falle`, Seite).
  Format im Kopf von `vertiefung.js`.
- Gründe sind Bausteine und werden am Brett geprüft: alle Arten aus `widerlegung.js` und dazu `deckt` und `entwickelt`.
  Ohne gespeicherten Grund leitet `satzZug` die Bausteine vom Brett ab; „stiller Zug“ nur, wenn das Brett nichts hergibt.
- Wörter: Skala aus `widerlegung.js` übernommen (eine Skala in der App): „gewonnen“ ab 995 cp oder Matt, „klarer Vorteil“ ab
  150, „bequemer“ ab 50, sonst „ausgeglichen“; schlechter als −50 aus Sicht des Lernenden: kein Wort. Begründung folgt in
  `docs/vertiefung.md` (VT.7).
- Anteile als Satz: „In vier von zehn Partien spielt Schwarz: Sc6.“, unter 9,5 % in Hundertsteln; die Zahl der Partien steht als
  stumme Zeile darunter („Grundlage: 20.908 Partien auf dieser Spielstärke.“).
- `texte(D)` liefert alle gesprochenen Sätze (mit `de()`), für `tools/stimme.mjs` (siehe Beiblatt `wiring`).
- Tests: `tests/vertiefung.test.mjs` (12), Englund nach 1.d4 e5 2.dxe5 mit den echten Anteilen (20908 Partien; Sc6 39,8 %, d6 25,9 %,
  Lc5 15,9 %, f6 9,0 %, De7 4,5 %), Gegenproben für jede Prüfung.

## Annahmen (offen, ohne Rückfrage getroffen)

- **Caro-Kann-Schlüssel nach 3...Lf5** (nicht davor wie im letzten Beiblatt): Der Lernende hat im Caro-Kann Schwarz
  (`zeig-caro-vorstoss`, `side:'b'`); der Schlüssel muss eine Stellung mit dem Gegner am Zug sein, also nach 3...Lf5.
- **London gegen ...c5 mit ...Db6:** Der Schlüssel bleibt `d4 d5 Bf4 c5 e3`. ...Db6 steht dort nur in 2,2 % der Partien (Platz 8)
  und ist nicht die beste Verteidigung, also keine Antwort (Regel: ab 3 %, höchstens fünf). Die Linie ...Db6 Sc3 Dxb2 Sxd5 steht
  als Falle von Weiß unter `matts` (Titel der Lektion `london-modern`). Der Versuch heißt deshalb „Angriff auf d4“, nicht b2.
- Die Caro-Falle 4.h4 e6?? (`zeig-caro-vorstoss`) hat keinen Titel aus `traps.json` oder einer Lektion der Seite Schwarz und
  4.h4 ist mit 4,2 % nur Platz 6: Sie fehlt in den Daten (Lücke unten).

- **Person:** „Kein Satz nennt eine Person“ gilt für alle Sätze außer dem Namen der Eröffnung selbst (Englund-Gambit,
  Caro-Kann sind Namen der Eröffnung). Geprüft mit `NAMEN` und `PERSON` aus `warum.js`; deshalb heißt der Gegner in den
  festen Sätzen „Weiß“ oder „Schwarz“, nie „er“ (auch in der Frage: „Schwarz spielt: Sc6. Was jetzt?“ statt „Er spielt …“).
- Die Muster werden `pruefe` übergeben, damit die App `warum.js` (nicht im Service Worker, zieht `lernen.js` nach) nicht mitlädt.

- **Namen ab dem ersten Zug:** Nach 1.e4 bzw. 1.d4 steht „Königsbauernspiel“ bzw. „Damenbauernspiel“ (openings.json hat dort
  einen Namen; die Aufgabe sagt „beim ersten Erreichen einer benannten Stellung“). Kein Filter; je Lauf jeder Name nur einmal.
- **Karte stumm:** Gesprochen wird nur der Name. Die Karte ist zum Lesen (keine neuen Clips nötig).
- **Lage in der Karte nur auf der eigenen Seite:** Spielt der Lernende die andere Farbe (Sparring), entfallen Versuch und Lage.

## Lücken

- Stimme für Namen: `namenTexte` deckt die Stellungen der Lektionen und Folgen ab (191 Sätze seit VT.9). Die Folgen des Kapitels (`kapitel/vorstoss-folgen.json`) bringen derzeit keinen weiteren Namen. Namen, die nur im Sparring oder
  in der Partie erreicht werden, stehen da, bleiben aber stumm, bis sie gerendert sind (`voice.js` spielt nur vorhandene Clips).
- Einige Namen in `openings.json` sind holprig übersetzt (z. B. „Königsspringerspiel, normal Variante“); VT zeigt sie wie
  vorhanden.

- Nach 1.d4 d5 2.Lf4 c5 3.e3 Db6 4.Sc3 kennt `human.json` keine Häufigkeiten; deshalb dort kein eigener Schlüssel.
- Caro-Kann 4.h4 (4,2 %) und die Falle 4...e6?? 5.g4: kein Titel in `traps.json` oder einer Lektion mit Schwarz; fehlt. Die
  Caro-Lektionen durch den Schlüssel sind alle von der Art `main`: Der Caro-Eintrag hat keine Falle und kein Matt.
- Lektionen der Art `main` (z. B. „Hauptaufbau: Pyramide und Springer nach e5“) liefern keine Fallen, auch wenn der Gegner
  dort einen Fehler macht.
- Die Namen der London-Stellungen kommen aus `openings.json` und heißen „Damenbauernspiel, beschleunigt London-System(,
  Steinitz Gegengambit)“; einen Namen „Londoner System“ gibt es dort für diese Stellungen nicht.

- `traps.json` kennt keine Falle im Englund-Gambit. Name der Falle nur über den Lektionstitel („Englund-Gambit: nicht in die
  Mattfalle laufen“) oder er entfällt.
- Nach 1.d4 e5 2.dxe5 hat `openings.json` keinen eigenen Namen; es gilt der Name nach 1...e5 („A40 Englund-Gambit“).
