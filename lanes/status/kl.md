# Spur KL – Status

Stand: 29. Dezember 2026 · Konto c1 (claude, opus) · Branch `kl`

## Fortschritt

KL.1 bis KL.5 fertig (5 von 6; in TASKS.md abgehakt). KL.5: Stufe 0 bis 3 in k5, k11, k14 (Stufe 3 im Commit mit dem Haken).
Gate grün im Worktree: `node --test tests/*.test.mjs` 1341 von 1341, `node tools/check.mjs` in Ordnung (3 Hinweise, schon auf `main`).

## Nächster Schritt

KL.6 `docs/kinder-lernweg.md` (Datei der Spur, neu): Reihenfolge der Stufen 0 bis 5 mit Begründung (aus den Abschnitten KL.1 bis
KL.4 unten), Quellen zur Didaktik ohne Zitate (nur Titel/Autor, keine wörtlichen Sätze), Zahl der festen Sätze für die Vertonung je
Datei und Gruppe (Zahlen im Beiblatt unter `wiring` „Stimme“, für Stufe 3 neu zählen wie bei Stufe 0 bis 2), offene Punkte
(Vertonung, schaefermatt-2-spiel-Gegnerplan, Cache-Nummer in sw.js, k5 bis k14 für Stufe 4 und 5 fehlen noch). Danach KL.6 abhaken
und `done: true` erwägen. `tools/kinder.mjs` nicht ausführen.

## KL.5 Texte für k5, k11, k14

Grenzen (Tests in `tests/kl-stufen.test.mjs`, je Gruppe): `k5` höchstens 8 Wörter je Satz, höchstens 4 Sätze, nie mehr Wörter als
`k8`; `k11` höchstens 14 Wörter je Satz, ein Satz mehr Hintergrund; `k14` höchstens 16 Wörter, sachlich, Fachwörter (Linie, Reihe,
Diagonale) beim ersten Mal erklärt. Für alle: kein „Dann“ am Satzanfang, kein leeres Lob, keine Verniedlichung, keine zwei
gleichen Satzanfänge hintereinander, kein Satzanfang über 25 %. Inhaltlich: jede Tatsache wie in `k8` (Felder, Zahlen, Farben),
nichts Neues über die Stellung; `k5` nennt lieber die Figur („den schwarzen Bauern“) als das Feld. Vollständigkeitstest: In den
Stufen in `FERTIG` hat jeder Text alle drei Gruppen, in den übrigen keinen; `lektionen(n,'k5')` gilt dort weiter als k8.

Stufe 0 (`8082a0b`, Sprachdurchgang `8910091`): 119 Texte und Stufentitel (`k5` „Die Figuren“, wie die Probedaten von kz). Satzanfänge: k5 höchstens 13 %
(„Er“), k11 12 % („Nach“), k14 15 % („Die“). Der Sprachdurchgang fand: k5-Fragen ohne Verb, unklare Bezüge von „er“,
eine falsche Aussage (dame-1-a2) und Figurenwerte in k11 vor Stufe 2 – bei Stufe 1 bis 3 gleich darauf achten.

Stufe 1 (`5458a5c`, Sprachdurchgang `b5cd2b8`): 143 Texte (inkl. `wahl`) und Stufentitel (`k5` „Schach und Matt“). Satzanfänge: k5 höchstens 22 % („Der“),
k11 11 %, k14 18 %. Fallen der Sprachprüfung: „Ausweichen“ und „Zwischen“ gelten als Verniedlichung (-chen), also umschreiben.
Bei `seite:'b'` ist das Brett gedreht (`board.js` `xy`): kein oben/unten/links/rechts in Texten für Schwarz. Deshalb auch k8 in
umwandlung-1-a2 geändert („in Richtung der ersten Reihe“ statt „nach unten“). Stufe 0 bis 5 und die Prüfung enthalten kein
oben/unten/links/rechts bei `seite:'b'` (geprüft). Sprachdurchgang: `b5cd2b8`.

Stufe 2 (`f34ac8b`, Sprachdurchgang `9a9a86e`): 170 Texte und Stufentitel (`k14` „Kein Material verschenken“, sonst wie `k8`).
Satzanfänge: k5 16 % („Der“), k11 20 %, k14 22 %. Fallen: „Allein“ am Satzanfang gilt als Verniedlichung (-lein), ebenso
„Welchen“, „Suchen“ (-chen). k5 nicht mehr Wörter als k8 auch bei kurzen Hilfen („Dame 9, Turm 5.“). Ab Stufe 2 Figurenwerte.
In `felder`-Aufgaben behält k5 „Tippe“ und „alle“, wenn k8 sie hat (sonst tippt das Kind eine Figur und hört auf);
prüfen: Schritte mit `aufgabe:'felder'`, k8 mit /Tipp/ ohne /Tipp/ in der Gruppe oder `ziel.length>1` ohne /alle/.

Stufe 3 (mit Sprachdurchgang im selben Commit): 170 Texte und Stufentitel (alle Gruppen „Matt setzen“). Satzanfänge: k5 17 % („Der“),
k11 16 %, k14 21 % („Die“). Nur `aufgabe:'zug'`, keine felder-Aufgaben; `seite:'b'` nur in schaefermatt-2 (ohne oben/unten/links/rechts).
Sprachdurchgang fand: „Der König“ ohne Farbe in Hilfen (jetzt „der schwarze König“), k5 „Der Springer springt darüber“ (falsch für
die Stellung, jetzt allgemein), Patt-Vorführung ohne Bezug auf den gezeigten Zug. In k14 kein „droht Matt auf c1“ (grundreihe-2-a1:
Rc1+ ist wegen Dd1 kein sofortiges Matt), deshalb wie k8 „will nach c1“.

Skripte (liegen in /tmp/kl5, hier zur Sicherheit; im Worktree ausführen):

```js
// /tmp/kl5/bau.mjs
// node /tmp/kl5/bau.mjs <stufe> <textdatei>: ergänzt k5, k11, k14 aus der Textdatei; prüft Vollständigkeit
import fs from 'fs';import {pathToFileURL} from 'url';
const [n,tf]=process.argv.slice(2),wt=process.cwd()+'/';
const {schreibeStufe}=await import(pathToFileURL(wt+'tools/kinder.mjs').href);
const T=(await import(pathToFileURL(tf).href)).default,p=wt+'kinder/stufen/'+n+'.json',d=JSON.parse(fs.readFileSync(p,'utf8'));
const genutzt=new Set,F=[];
const setze=(o,k)=>{const t=T[k];if(!t){F.push('fehlt '+k);return o}genutzt.add(k);if(t.length!=3||t.some(x=>!x))F.push('unvollständig '+k);
 return {k8:o.k8,k5:t[0],k11:t[1],k14:t[2]}};
for(const L of d.l){for(const f of ['titel','ziel'])L[f]=setze(L[f],L.id+'|'+f);
 for(const s of L.schritte){for(const f of ['text','hilfe','warum'])if(s[f])s[f]=setze(s[f],s.id+'|'+f);
  if(s.wahl)s.wahl=s.wahl.map((w,i)=>setze(w,s.id+'|wahl'+i))}}
for(const k of Object.keys(T))if(!genutzt.has(k))F.push('unbenutzt '+k);
if(F.length){console.log(F.join('\n'));process.exit(1)}
fs.writeFileSync(p,schreibeStufe(d));console.log('ok',genutzt.size,'Texte');
```

```js
// /tmp/kl5/pruef.mjs
// alle Sprachverstöße auf einmal (Grenzen wie tests/kl-stufen.test.mjs)
import fs from 'fs';
const W={k8:12,k5:8,k11:14,k14:16};
const saetze=s=>s.replace(/„[^“]*“/g,'X').split(/(?<=[.!?])\s+/).filter(Boolean);
const woerter=s=>s.split(/\s+/).filter(w=>/[A-Za-zÄÖÜäöüß0-9]/.test(w)).length;
for(const n of process.argv.slice(2)){const d=JSON.parse(fs.readFileSync('kinder/stufen/'+n+'.json','utf8'));const A={k5:[],k11:[],k14:[]};
 for(const L of d.l){const O=[[L.id,L.titel],[L.id,L.ziel]];for(const s of L.schritte){for(const k of ['text','hilfe','warum'])if(s[k])O.push([s.id+'|'+k,s[k]]);(s.wahl||[]).forEach((w,i)=>O.push([s.id+'|wahl'+i,w]))}
  for(const [w,o] of O)for(const g of ['k5','k11','k14']){const t=o[g];if(!t){console.log('FEHLT',w,g);continue}
   for(const x of saetze(t)){if(woerter(x)>W[g])console.log('LANG',g,w,x);if(/^(Dann|Und dann)\b/.test(x))console.log('DANN',g,w,x)}
   if(/\b(?!(Zeichen|Italienischen)\b)[A-ZÄÖÜ][a-zäöüß]+(chen|lein)\b/.test(t))console.log('VERN',g,w,t);if(/\b(Super|Toll|Prima|Klasse|Bravo|Spitze|Wow)\b/i.test(t))console.log('LOB',g,w,t);
   if(g=='k5'&&(saetze(t).length>4||woerter(t)>woerter(o.k8)))console.log('K5LANG',w,t)}
  for(const s of L.schritte){if(s.art!='zeig'&&!s.warum)continue;for(const g of ['k5','k11','k14']){const t=(s.warum||s.text)[g];if(!t)continue;const V=saetze(t).map(x=>x.split(' ')[0]);A[g].push(...V);
   for(let i=1;i<V.length;i++)if(V[i]==V[i-1])console.log('DOPPEL',g,s.id,V[i])}}}
 for(const g of ['k5','k11','k14']){const c={};for(const w of A[g])c[w]=(c[w]||0)+1;console.log(n,g,A[g].length,Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([w,k])=>w+':'+(k/A[g].length*100).toFixed(0)+'%').join(' '))}}
```

## KL.4 Stufe 5 Die Eröffnung (kinder/stufen/5.json)

- 9 Lektionen, 42 Aufgaben, 9 Spiele: mitte, entwicklung (Figuren herausbringen; Rochade), italienisch (Züge 1 bis 3; 4 bis 6),
  schwarz_e4 (1…e5), schwarz_d4 (1…d5), fallen (in den ersten Zügen: Seekadettenmatt, Blackburne-Schilling, Angelrute,
  Narrenmatt; nach 1. d4: Elefantenfalle, Damengambit mit b5, Englund, Lasker). Je Thema eine Lektion (MIN 1), Italienisch zwei.
- Eröffnungsthemen nicht im Stockfish-Fenster (Züge liegen dort 20 bis 60 cp auseinander), sondern feste Regeln in `soll()`:
  `mitte` (Bauer nach d4, e4, d5, e5), `entwicklung` (Springer oder Läufer verlässt sein Startfeld, Springer nicht an den Rand,
  oder Rochade), `unentwickelt` (Felder; eigene Springer und Läufer auf dem Startfeld). `mitte` und `entwicklung` nur mit
  `sicher()`: danach keine eigene Figur ungedeckt oder von einer billigeren angegriffen (außer beim gleichwertigen Schlagen),
  kein Matt in einem Zug. Die Aufgaben nennen deshalb „Springer oder Läufer“ bzw. „Bauer in die Mitte“, nicht nur „Figur“, damit
  kein vernünftiger Damenzug als falsch gilt. Italienisch nach `BUCH` in tools/kinder.mjs (Stellung -> Zug der Partie).
- Einmalig mit Stockfish (Tiefe 16) geprüft, nicht im Gate: jede zugelassene Lösung höchstens 100 cp unter dem besten Zug.
  Stellungen, in denen eine Regel einen schwachen Zug zuließ (zum Beispiel Springer e7 nach 1. e4 e5 2. Sf3 Sc6 3. Sc3), sind
  nicht aufgenommen.
- `fallen` steht in `ENGINE` (Tiefe 20, OK 130, Lücke 200). Aufgaben bestrafen den Fehler; wie man ausweicht, sagt das Warum
  („Weiß hätte … sollen“) oder die Vorführung. Ausweichaufgaben scheiterten an der Lücke (viele Züge gut). Ausnahme fallen-1-a1: dxe5 und Le6 meiden das Matt.
- Spiele: `halten` (6 Züge, −11 bis 18 cp) für die Eröffnung, `mehr` (4 Züge, 536 und 810 cp) für die Fallen.
- Vorführungen nachgespielt: Seekadettenmatt endet matt, Elefantenfalle mit Figur gegen Bauer.
- Sprachtest: „Italienischen" zählt nicht als Verniedlichung. Häufigster Satzanfang in allen Stufen: „Der" mit 14,1 %.

## KL.4 Stufe 4 Erste Taktik (kinder/stufen/4.json)

- 8 Lektionen, je Thema zwei: gabel (Springer; Bauer und Dame), fesselung (Läufer; Turm), spiess (Turm und Dame; Läufer),
  abzug (Springer; Läufer, Turm und Bauer). Jede Lektion: zeig, zusammen, dreimal allein, Spiel (`mehr`, 4 Züge).
- 32 Aufgaben im Stockfish-Fenster (Tiefe 20, OK 130, Lücke 200). Jede Lösung besteht `muster()`: Gabel trifft zwei Figuren ab
  Wert 3, Spieß und Abzug geben Schach, Fesselung bindet an den König. Ein Drittel der Aufgaben mit Schwarz.
- Material vorher meist ausgeglichen, damit nur der Taktikzug gewinnt. Steht eine Seite schon klar besser, liegen andere Züge
  im Fenster. Keine Stellung mit Mattmöglichkeit.
- 8 Spiele erreichen ihr Ziel (Tiefe 30, 268 bis 1258 cp).
- Vorführungen (zeig) prüft das Gate nicht. Alle acht wurden mit Stockfish nachgespielt: Keine Antwort des Gegners widerlegt die Vorführung.
- Sprache: `/tmp/kl04/sprache.mjs` ohne Befund. Häufigster Satzanfang in allen Stufen: „Der“ mit 14,9 %.

## KL.2 Lektionen Stufe 0 und 1 (kinder/stufen/0.json, 1.json)

- 14 Lektionen (je Figur und Regel eine), jede mit `zeig`, `zusammen`, drei `allein`, `spiel`: 56 Aufgaben, 14 Spiele.
  Stufe 0: Turm, Läufer, Dame, König, Springer, Bauer (Felder antippen), Schlagen (Zug). Stufe 1: Schach (Angreifer antippen),
  Abwehr (Fluchtfelder; einmal den Angreifer schlagen), Matt und Patt (`wahl`, der eigene König, Weiß am Zug, damit `seite` gleich
  der Seite am Zug bleibt), Rochade, Umwandlung, en passant (Zug; je einmal als Schwarz).
- Fachwörter beim ersten Mal erklärt: Linie, Reihe, Schräge, schlagen, angreifen, Schach, Matt, Patt, Rochade, en passant.
- Jedes Spiel mit Stockfish (Tiefe 30) erreichbar; „mehr“-Spiele mit echter Beute (lose Bauern, Figur), Läufer und Springer mit
  eigenen Bauern, damit der Gewinn auch ein Vorteil ist.
- Neue Prüfungen im Test: Die Seite, die nicht am Zug ist, steht nie im Schach; die Seite am Zug nur in Lektionen und Aufgaben zu
  Schach, Abwehr, Matt, Patt. Gefunden: fünf ungültige Stellungen in Stufe 2 und 3 (wert-1-zeig, drohung-1-zus, drohung-1-a2,
  mattdame-2-a1, mattdame-2-a2), zwei in der Prüfung (drohung-3, mattdame-3) und `koenig-1-spiel` (Doppelschach durch Bauern);
  alle neu gestellt, Lösungen mit `soll()` neu bestimmt. Stockfish lehnt solche Stellungen ab, chess.js nicht. Das Doppelschach in
  `schach-1-a3` ist ein erreichbares Abzugsschach (Turm e7, Springer f3).
- Feste Texte Stufe 0 und 1: 262 (221 verschiedene, 343 Sätze), noch nicht vertont.

## KL.3 Lektionen Stufe 2 und 3 (kinder/stufen.js, kinder/stufen/2.json, 3.json)

- 20 Lektionen (je Thema zwei), jede mit `zeig`, `zusammen`, drei `allein`, `spiel`: 80 Aufgaben, 20 Spiele, alle Stellungen
  eigen und von Hand gebaut; keine gleicht einer anderen oder einer Prüfungsstellung (die Übung verrät die Prüfung nicht).
  Stufe 2: Werte (nimm die wertvollere, rette die wertvollere), gedeckt (antippen; schlag nicht, was gedeckt ist), ungedeckt
  (beim Gegner; bei dir selbst), Tausch (Angreifer und Verteidiger zählen; mit der kleinsten Figur schlagen), „Was will er?“
  (antippen, was in Gefahr ist; die Figur retten). Stufe 3: Matt in einem Zug (Dame und Turm; Springer und Läufer helfen),
  Dame und König (Matt am Rand; Vorsicht, Patt), zwei Türme (die Treppe; wenn der König einen Turm angreift), Grundreihe
  (setzen; Luftloch gegen die eigene), Schäfermatt (setzen; als Schwarz abwehren).
- Prüfung (`tools/kinder.mjs`, gleiche Regeln wie KL.1): jeder Schritt mit `ziel` prüft nach `regel` oder dem Thema.
  Neu: `deckt` (gedeckte Figuren des Gegners), `eigen` (eigene ungedeckte), `tausch` (Stockfish, muss schlagen), `retten`
  (Stockfish), `luft` (Stockfish, danach kein Matt in einem Zug). Matt-Aufgaben: alle Mattzüge zugelassen (chess.js).
  Stockfish-Fenster wie KL.1 (richtig bis 130 cp unter dem besten, alles andere mindestens 200 darunter, Tiefe 20).
  Spiele: Tiefe 30, `matt` = Stockfish sieht Matt innerhalb der Grenze, `mehr` = mindestens +150, `halten` = höchstens −60.
- Gelernt beim Bauen: ohne Bauern sind Figurengewinne für Stockfish oft remis (Turm gegen Läufer), deshalb haben alle
  Stockfish-Stellungen Bauern; offene Grundreihen erzeugen ungewollte Matts; beim Schäfermatt-Abwehren liegen Gegenopfer
  (…d5, …f6) oft zwischen 130 und 200 cp, solche Stellungen sind ersetzt.
- Schnittstelle, Ergänzungen: Schritt hat `id` (für Wiederholung über `lernen.js`), Aufgaben haben `aufgabe:'zug'|'felder'|'wahl'`
  (weil `art` schon zeig/zusammen/allein/spiel ist) und `warum`; Spiel hat `ziel:'matt'|'mehr'|'halten'` und `grenze`
  (eigene Züge). `laden(stufe, daten)` je Datei aus `DATEIEN`; `lektionen(stufe, gruppe)` liefert die Texte als Zeichenketten
  der Gruppe (sonst `k8`) und ohne `regel`; ohne Daten `[]`. `richtig(schritt, eingabe)` liegt jetzt in `stufen.js` und gilt
  für Schritte und Prüfungsaufgaben (`pruefung.js` reicht es weiter).
- Sprache: dieselben Tests wie KL.1 über Titel, Ziel, Texte, Hilfen und Erklärungen; danach ein Durchgang nur über die Sprache
  von Hand (Fachwörter wie gedeckt, Grundreihe, Luftloch, Patt, Treppe beim ersten Mal erklärt; Hilfen passend zu allen
  zugelassenen Zügen). Stimme: 340 feste Texte, 507 verschiedene Sätze, noch nicht vertont.

## KL.1 Prüfung (kinder/pruefung.js, kinder/pruefung.json)

- 69 Aufgaben, 23 Themen aus Stufe 0 bis 4, je Thema drei eigene Stellungen (alle von Hand gebaut, keine fremden Vorlagen).
  Arten: `felder` (Züge einer Figur, Schach gebende Figur, Fluchtfelder, ungedeckte Figur, „Was will er?“), `zug` (schlagen,
  Rochade, Umwandlung, en passant, Wert, gedeckt, Matt in einem Zug, Dame, Grundreihe, Schäfermatt setzen und abwehren,
  Gabel, Fesselung, Spieß, Abzug), `wahl` (Matt/Schach/kein Schach; Matt/Patt/weiter).
- Prüfung der Lösungen (`tools/kinder.mjs`): Regeln, Felder und Matt leitet chess.js ab (`soll`), der Test vergleicht jede
  Aufgabe damit. Wert, gedeckt, Taktik und Schäfermatt-Abwehr: Stockfish Tiefe 20, MultiPV über alle Züge; richtig ist jeder
  Zug höchstens 130 cp unter dem besten, jeder andere liegt mindestens 200 cp darunter (gespeichert unter `sf`, das Gate
  rechnet nichts). Dazu die Gestalt: Gabel greift zwei Figuren an, Spieß und Abzug geben Schach (Abzug durch eine andere
  Figur), Fesselung bindet eine Figur an den König, Wert und gedeckt schlagen.
- Ablauf (`kinder/pruefung.js`): Beginn in Stufe 2, Block je Stufe bis vier Aufgaben zu verschiedenen Themen; bestanden mit
  drei richtigen, nicht bestanden mit zwei falschen, nach vier reichen 2,5 (Tipp zählt halb). Bestanden eine Stufe höher,
  sonst tiefer, bis die Grenze steht; Ergebnis = erste Stufe, die noch nicht sitzt (5, wenn bis 4 alles sitzt). Aufgaben aus
  Ergebnis-Stufe und Nachbarn füllen bis 8 auf, höchstens 14, ab 270 s keine neue (offener Block zählt dann als nicht bestanden).
  Zustand ist reines JSON, Zufall aus `seed` und Zahl der Antworten; `vorher` (Kennungen des letzten Laufs) sorgt für andere
  Stellungen bei der Wiederholung.
- Simulation (Test, 200 Läufe je Kind): kennt nichts → 0, kennt die Züge → 1, kennt die Regeln → 2, verschenkt Figuren
  (kann aber Matt) → 2, kann einfache Taktik (Gabel, Fesselung, nicht Spieß, Abzug) → 4; immer genau, 8 bis 14 Aufgaben,
  bei 30 s je Aufgabe unter fünf Minuten. Einmal Pech: Stufe bleibt in allen Läufen gleich.
  Mit Zufall (sicher 90 %, sonst Raten nach Art der Aufgabe), 2000 Läufe: richtige Stufe 96,7 / 92,2 / 94,0 / 94,0 / 79,0 %,
  im Mittel 8,1 bis 9,6 Aufgaben. Das Taktik-Kind landet in 10,6 % eine Stufe höher (Spieß oder Abzug erraten) und in 5,8 %
  zwei tiefer (zweimal Pech in Stufe 2).
- Sprache: Test prüft höchstens 12 Wörter je Satz (`k8`), kein „Dann“ am Satzanfang, kein Lob ohne Grund, keine
  Verniedlichung, keine zwei gleichen Satzanfänge hintereinander, kein Satzanfang in mehr als einem Viertel der Erklärungen;
  Ergebnis ohne Zahl. Zweiter Durchgang nur über die Sprache von Hand: Bruchstücke zu Sätzen gemacht, Satzanfänge gestreut.
- Schnittstelle, Ergänzungen (nur zusätzliche Felder): Aufgabe hat `stufe`, `seite` (Farbe des Kindes, unten; bei Matt und
  Patt erkennen ist Schwarz am Zug, `seite` bleibt `w`), `warum` (Erklärung nach der Antwort) und bei
  `art:'wahl'` die Liste `wahl:[{k8}]`. Daten kommen über `laden(daten)` (JSON einmal holen, dann `start` usw.). `richtig(a,
  eingabe)` prüft eine Eingabe. `start({gruppe, seed?, vorher?})`. `kinder/stufen.js` hat schon `STUFEN`, `NAMEN`,
  `stufeVon`, `text`; `lektionen()` siehe KL.3.
- Stimme: 122 feste Texte (188 verschiedene Sätze) in `pruefung.json`, noch nicht vertont. Der Ergebnissatz setzt sich aus
  „Das klappt schon: X und Y.“ und „Wir starten mit: <Stufe>.“ zusammen; ein `texte()` wie `vtTexte` folgt bei Bedarf.
