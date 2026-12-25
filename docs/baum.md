# Repertoire-Baum (`baum.js`, `repertoire.json`)

„Ich habe meine Linien im Kopf.“ Der Baum bildet das ab: je Farbe alle Gegnerzüge, die bei 1200 bis 1499 vorkommen, dazu **ein** eigener Zug je Stellung, mit Plänen, Fallen und Übergängen von einem System ins andere. Daraus entstehen drei Bausteine: Baum ansehen, Sparring, Muster-Karten. `app.js` ist **nicht** geändert; dies ist die Einbau-Checkliste.

## Daten: `repertoire.json` (Werkzeug `tools/repertoire.py`)

```bash
uv run --no-project --with chess python tools/repertoire.py bauen [schwarz|weiss] [--tiefe 16] [--prozesse 8] [--trocken]   # WSL2, nativer Stockfish (Stand: Tiefe 16, rund 5 Minuten)
uv run --no-project --with chess python tools/repertoire.py bericht                                                         # Zahlen
uv run --no-project --with chess python tools/repertoire.py pruefen --tiefe 16 --n 200                                      # eigene Züge tiefer nachprüfen
```

Der Zwischenspeicher `.cache/repertoire-sf<tiefe>.json` macht einen zweiten Lauf (nach Änderung der Notizen) zur Sache von Sekunden. Notizen stehen von Hand in `tools/repertoire-notizen.json`.

**Aufbau.** Je Farbe ein Graph, Wurzel = Grundstellung. Zugumstellungen sind über den FEN-Schlüssel (erste vier Felder) zu **einem** Knoten verschmolzen; weitere Kanten auf denselben Knoten tragen `t:1`, der Knoten listet in `tr` bis zu vier andere Wege. Kanten gehen immer genau einen Halbzug nach vorn (Umwege auf einen früheren Knoten werden verworfen), also gibt es keine Zyklen.

- **Gegnerknoten** (`g`): alle Züge mit mindestens 2 % bei 1200 bis 1499 (`human.json`), dazu der häufigste Großmeisterzug (`elite.json`, Kennzeichen `gm`); wo die Menschenstatistik endet (sie reicht bis Halbzug 16, nur Stellungen mit mindestens 100 Partien), tragen die Großmeisterzüge die Anzeige (`q:'G'`). Seltene Züge im Plan (1.b3, 1.f4, 1.g3 …) stehen in der Konfiguration und in den Notizen. Je Zug: Anteil `a`, Bewertung `b` (Zentibauern aus Sicht des Nutzers nach dem Zug), Kosten `c` gegen den besten Zug, Art `k`: `t` typisch (im Repertoire-Plan, Großmeisterzug oder mindestens 30 %), `a` Abweichung, `f` Fehler (kostet mindestens 150 cp, vom Motor nachgeprüft, mit Hinweis `h` „Hier kannst du ihn bestrafen: …“).
- **Eigene Knoten** (`e`): genau ein Repertoire-Zug `m`, `q` Quelle (`N` Festlegung aus den Notizen, `L` Lektion, `P` Systemzug, `G` Großmeister, `S` Motor), `v` Verlust in cp gegen den besten Zug (Stockfish MultiPV; höchstens 25, nach einem Gegnerfehler höchstens 10; Festlegungen aus den Notizen höchstens 40, z. B. 1.c4 c6), `ok` bis zu drei gleichwertige Alternativen, `bs` bei Gegnerfehlern die Fortsetzung des Motors. Andere Zweige (`a`): in der Wurzel Weiß `e4` (Italienisch), bei Schwarz nach 1.e4 `c5` (Beschleunigter Drache, „später“).
- **Tiefe.** Bis Halbzug 20 in den Kernsystemen (Caro-Kann, Slawisch, Londoner, Italienisch), 14 bis 16 in den übrigen; Gegnerzüge ab Halbzug 6 nur bis zu einer kleinsten Wahrscheinlichkeit (`pmin`), damit der Baum klein bleibt. Statistik oder Tiefe zu Ende: Knoten ohne Kanten, Kennzeichen `x` (`t` Tiefe, `s` Statistik, `m` Matt).
- **Lücken** (`lu`): Weiß kennt nur Londoner-Linien ohne frühes ...Db6. Jeder Gegnerzug `Qb6` in den ersten zwölf Halbzügen des Londoner Baums führt in einen Knoten mit `lu:1`; das Sparring meidet ihn, solange `luecken` nicht gesetzt ist.
- **Verweise:** `l` Lektion (`id`), `kf` Linie für Kofferpacken (`linien.json`), jeweils die erste, die durch die Stellung läuft.

Knotenformat (kompakt):

| Feld | Bedeutung |
|---|---|
| `s` | Index in `systeme` (`id`, `name`, `kern`, `maxply`) |
| `nm` | Eröffnungsname (nur wenn er sich vom Elternknoten unterscheidet, sonst erbt er) |
| `g` | Gegnerzüge `[{m, a, q?, b, c, k, gm?, h?, n?, t?}]` (`n` fehlt: Baum endet dort) |
| `e` | `{m, q, v, ok?, bs?, n?, t?}` eigener Zug |
| `a` | `[{m, n, t}]` andere eigene Zweige (`t` = Name) |
| `no` | Notizen: `p` Plan, `f` Falle, `fz` Fallenzüge ab dieser Stellung, `fa:'g'` Falle gegen dich, `fe` Motorbewertung am Ende (Zentibauern, Sicht des Nutzers, ±2000 = Matt), `m` Muster |
| `u` | Übergang (Namenswechsel oder Zugumstellung, Text) |
| `tr` | andere Wege zur selben Stellung („1.c4 c6 2.e4 d5 …“) |
| `lu`, `l`, `kf`, `x` | Lücke, Lektion, Linie, Ende |

Oberste Ebene je Farbe: `{seite, wurzel, systeme, k (Knoten), muster, stat}`. Größe rund 0,5 MB (Ziel unter 1,5 MB). Stand: Schwarz 2 447 Knoten, Weiß 2 204, Tiefe je 20 Halbzüge.

## Notizen: `tools/repertoire-notizen.json`

`{schwarz|weiss: {eintraege, muster}}`. Ein Eintrag gilt für die Stellung **nach** `pfad` (englische SAN, von der Grundstellung) und damit für alle Wege dorthin. Felder: `p` Plan, `f` Falle mit `fz` (Zugfolge ab dieser Stellung; das Werkzeug prüft sie auf Legalität und bewertet das Ende mit Stockfish, `fart:'g'` = Falle gegen dich), `u` Übergang, `mu` Muster, `m` eigener Zug festlegen, `extra` zusätzliche Gegnerzüge, `edge` je Gegnerzug `{k,h}` (Art, Hinweis überschreiben), `luecke`. **Jeder Pfad zwingt den Baum**: Gegnerzüge auf dem Weg werden aufgenommen (auch unter 2 %), eigene Züge auf dem Weg gelten als Festlegung (ist ein solcher Zug mehr als 40 cp schwächer als der beste, meldet das Werkzeug „Notizzug verworfen“). `muster`: `{id, titel, pfad, fz?, text, falle?}`.

Dazu automatisch: Fallen aus `traps.json` (Seite = Nutzer, mindestens 10 % tappen hinein), Übergänge aus Namenswechseln (`openings.json`, z. B. „Das ist jetzt Caro-Kann (vorher: Englische Eröffnung)“), Zugumstellungen, Hinweise an Fehlerkanten.

## API `baum.js`

Logik (ohne DOM, getestet in `tests/baum.test.mjs`):

| Funktion | Aufgabe |
|---|---|
| `baum(daten,'schwarz'\|'weiss')` → `B` | Baum einer Farbe; `positionen(B)` liefert je Knoten `{fen, pfad, ply, eltern, name}` (einmal berechnet); `statistik(B)`; `finde(B,sans)` folgt einer Zugfolge (auch über Zugumstellungen) |
| `ansicht(B,{start})` | Baum ansehen: `zuege()` (Optionen), `vor(san)`, `zurueck()`, `anfang()`, `kanonisch()` / `sprung(id)` („Übergang zu …“ springt zum Hauptweg), `notizen()`, `fen`, `last`, `pfad()` |
| `optionen(B,id)`, `anteilText(o)`, `notizen(B,id)` | Liste der Gegnerzüge (nach Anteil, „37 % der Spieler deiner Stärke“), eigener Zug, andere Zweige; Notizen eines Knotens |
| `sparring(B,{rng,mehr,zweig,luecken,plan})` | Drill: `schritt()` → `{art:'coach'\|'du'\|'ende'}`; `antworte(san)` → `{ok, gut, soll, hinweise}`; `bilanz(de)` → „12 von 14 Zügen richtig, neu gelernt: …“; `ergebnis()`. `mehr` gewichtet Abweichungen und Fehler vierfach, `zweig` `'haupt'\|'alt'\|'zufall'` wählt andere Zweige, `luecken` erlaubt Lücken-Linien |
| `hinweise(B,id,{kante,plan})` | Erklärungen an Fallen-, Fehler-, Übergangs- und Umstellungsknoten (im Sparring je Sitzung einmal) |
| `registriere(kat,B)`, `karte(kat,B,z)` | alle eigenen Züge als Zugkarten (`z|<epd>|<SAN>`, gleiche IDs wie Lektionen und Kofferpacken, zweites `ziel` `baum:<farbe>`, `mehrdeutig` bei Konflikt) |
| `uebergabe(stand,kat,B,erg,{sek,jetzt})` | gefragte Züge über `Ln.antwort` verbuchen (richtig = gut, falsch = schwer, `ok`-Alternative zählt als nicht gewusst) und `stand.baum.f.<farbe>` fortschreiben |
| `baumStatus(stand,farbe)`, `heuteItems(stand,[B…],{abstand,max})` | Baustein für „Heute“: `{id:'b|<farbe>', typ:'baum', art:'sparring', farbe, sek}` bei neuen, über drei Tage alten oder schwachen (unter 85 %) Sparrings |
| `musterAlle(B)`, `musterZufall(B,{n})`, `musterKarte`, `musterPruefe` | Muster-Karten (Stellung, Text, Fallenhinweis, Demonstrationszüge; `eigenerZug` = kleine Frage) |

Oberfläche (Stil von `kette.js`; bekommt alles von `app.js`; `ctx = {B (Brett), say, ask, acts, input, choose, pause, alive, bar, de, talk: $('#talk'), stand: LZ, kat: K, save, hint}`):

- `baumWahl(ctx,B)` → `{modus:'ansehen'|'sparring'|'muster', mehr, zweig, luecken}` oder `null`: Menü mit Kennzahlen und Schaltern.
- `baumAnsehen(ctx,B,{start})`: Brett, Gegnerzüge als Liste mit Anteilsbalken und Art, eigener Zug hervorgehoben, Notizen (Plan, Falle mit „Falle zeigen“, Übergang, Umstellung mit „Zum Hauptweg springen“), Zurück, Zum Anfang, Fertig.
- `baumSparring(ctx,B,opt)` → Bilanz: Coach spielt, du antwortest per `input`, Fehler: richtiger Zug wird gezeigt („Merken“), an Fallen- und Übergangsknoten erklärt der Coach (mit „Falle zeigen“), am Ende Bilanz und `uebergabe` an `lernen.js`, `ctx.save()`.
- `musterLauf(ctx,B,{id,n})`: kurze Karten, bei eigenem Zug die Frage „Welcher Zug passt zum Muster?“, „Zeig es“ spielt die Folge vor.
- CSS kommt als `<style id="bm-css">` aus dem Modul; Symbole sind SVG (`currentColor`, 20 px).

## Einbau in `app.js` (erledigt bis auf Stimme und Handy-Messung)

Umsetzung: Knopf „Mein Repertoire“ je Farbe oben in „Mein Repertoire“ auf Eröffnungen (`data-bm`, `baumStart`), Daten erst beim Öffnen (`repDaten`, `baumHol`), Sparring als Baustein in „Heute“ (`Bm.heuteItems` mit leichten Farbobjekten, Plan ab 10 Minuten Restzeit), Abschnitt „Mein Repertoire (Sparring)“ im Fortschritt. **Lücken sind standardmäßig an** (`bOpt`: `luecken:true`): Benjamin will genau die Londoner Linien gegen frühes …Db6 lernen; der Schalter „Auch Linien, die ich noch nicht kenne“ bleibt.

- [x] **Laden.** `import * as Bm from './baum.js'`; Daten wie die anderen JSON: `const repertoire=()=>need('repertoire','repertoire.json',null)`. Bäume je Farbe einmal bauen: `BM??={w:Bm.baum(D,'weiss'),b:Bm.baum(D,'schwarz')}`; nach `lernen()` (Katalog `K`) einmal `Bm.registriere(K,BM.b)` und `Bm.registriere(K,BM.w)` (rund 2 100 Karten, einige hundert Millisekunden; ohne Registrierung kennt der Planer die Baumkarten nicht, ihr Stand liegt aber schon in `LZ.karten`, `Ln.karteAus` fände sie nicht). Der Stand liegt in `LZ.baum` und wird mit `Ln.speichern(LZ)` gesichert (kein neues Speicherfeld).
- [x] **Einstieg „Eröffnungen“.** In der Liste „Mein Repertoire“ (`tab('lessons')`, Seite `side`) je Farbe ein Knopf „Mein Repertoire (Baum)“ über den Eröffnungsgruppen, z. B. `<button class="les" data-bm="${side}">…</button>` mit Untertitel aus `Bm.statistik` und `Bm.baumStatus`; Handler in der `on('[data-g]',…)`-Reihe: `on('[data-bm]',d=>baumStart(d.bm))`. Weiß = `'weiss'`, Schwarz = `'schwarz'`.
  ```js
  const ctxB=()=>({B,say,ask,acts,input,choose,pause:wait,alive,bar,line,de,talk:$('#talk'),stand:LZ,kat:K,save,hint:sq=>B.hint(sq)});
  async function baumStart(farbe){await lernen();const daten=await repertoire();BM??={};BM[farbe]??=Bm.baum(daten,farbe);const T=BM[farbe];Bm.registriere(K,T);
   start('Mein Repertoire',async()=>{for(;;){const w=await Bm.baumWahl(ctxB(),T,{vorgabe:S.baum||{}});alive();if(!w)return tab('lessons');S.baum={mehr:w.mehr,zweig:w.zweig,luecken:w.luecken};flush();save();
     if(w.modus=='ansehen')await Bm.baumAnsehen(ctxB(),T);
     else if(w.modus=='sparring')await Bm.baumSparring(ctxB(),T,{mehr:w.mehr,zweig:w.zweig,luecken:w.luecken});
     else await Bm.musterLauf(ctxB(),T,{n:6});
     alive();await choose([['Noch etwas',1,1],['Fertig',0]]).then(v=>{if(!v)throw new Stop})}})}
  ```
  `start()` stellt `alive`, Brett und Aufgabenzeile; der Zurück-Knopf der Bühne beendet über `Stop`. `S.baum` (Schalter) im Einstellungsstand ablegen. Brettseite: `B.set(fen,{side})` setzen die Funktionen selbst (Seite des Baums), kein Drehen nötig.
- [x] **„Heute“ als Baustein.** In `planNeu()` nach `Ln.plane(...)`: `p.items.splice(1,0,...Bm.heuteItems(LZ,[BM.b,BM.w].filter(Boolean),{max:S.mins>=15?1:0}))`; `LBL.baum='Sparring'`; in `stepItem(it,se)` vor der Kartensuche: `if(it.typ=='baum'){const r=await Bm.baumSparring(ctxB(),BM[it.farbe],S.baum||{});se.zugabe(150);return{}}` (die Funktion verbucht selbst über `uebergabe`). `planRows` zeigt `it.typ=='baum'` als „Sparring Schwarz“.
- [x] **Datenfluss zu `lernen.js`.** Nichts zusätzlich: `uebergabe` verbucht jeden gefragten Zug als Zugkarte (`Ln.antwort`), Fehlzüge sind sofort fällig und kommen als normale Zugkarten über den Planer zurück (Ziel „Repertoire Schwarz: Caro-Kann: …“). Der Fortschritt je Farbe steht in `LZ.baum.f.<farbe> = {n, r, g, l, h}` (Läufe, richtig, gefragt, letzter Tag, Verlauf).
- [x] **Fortschritt (`me()`).** `Bm.baumStatus(LZ,farbe)` → „Letztes Sparring vor n Tagen, x % richtig“.
- [x] **`sw.js`**: `'baum.js'` und `'repertoire.json'` in die Liste, Cache-Version `C` erhöhen (`tests/pakete.test.mjs` prüft die Liste nur für Lektionspakete).
- [ ] **Stimme.** Texte sind stumm (`say(…,null)`); wer Sprache will, ergänzt feste Sätze in `saetze.js`.
- [ ] **Handy messen.** `positionen()` rechnet einmal rund 2 100 Züge je Farbe (einige Millisekunden bis rund 100 ms), `registriere` ebenso; `repertoire.json` hat rund 0,5 MB (zusammen mit `linien.json` im Service Worker nachladen, nicht im ersten Start).

## Prüfung

`npm test` (`tests/repertoire.test.mjs`: alle Züge legal, Umstellungen richtig verknüpft, keine Zyklen, eigene Züge höchstens 25 cp (Notizfestlegungen 40) schwächer, Fehler ≥ 150 cp, Fallenzüge legal und bewertet, Notizen ohne Gedankenstriche, Verweise auf vorhandene Lektionen und Linien; `tests/baum.test.mjs`: Navigation, Sparring (richtig/falsch, Gewichtung, Zweige, Lücken), Übergabe an `lernen.js`, Heute-Baustein, Muster-Karten und die Oberflächenabläufe mit Attrappen-DOM), `node tools/check.mjs`. Zusätzlich `tools/repertoire.py pruefen` (eigene Züge mit größerer Tiefe).

## Offene Punkte

- Die Oberfläche ist nach dem Muster von `kette.js` geschrieben und mit einem Attrappen-DOM durchgespielt, aber noch nicht im Browser gesehen (Handy, Dunkelmodus, VoiceOver: `aria-pressed` und Knopfgrößen sind gesetzt, die Anzeige nicht geprüft).
- Die Menschenstatistik endet bei Halbzug 16, tiefere Gegnerzüge kommen aus der Großmeisterstatistik (Anzeige „bei Großmeistern“) und nur an den häufigsten Wegen. Weiter unten gilt „nach Plan“.
- Rund die Hälfte der eigenen Züge (`P`) sind Systemzüge (Aufbau nach Plan, vom Motor geprüft), nicht Lektionszüge. Wo der Nutzer anders spielen will, `m` in den Notizen setzen (Pfad durch die Stellung) und neu bauen. Sobald die Spur o3 (Caro-Kann, Slawisch, London gegen ...Db6) ihre Linien in `linien.json` und Lektionen hat, kommen sie beim nächsten `bauen` automatisch vor den Systemzügen zum Zug.
- Das Spiel gegen frühes ...Db6 im Londoner ist als Lücke markiert, die Züge dort stammen vom Motor und aus `london-b2`/`london-modern`.
- Notizen sind kurz und von Hand geschrieben (rund 110 Stellungen, 16 Musterkarten, von x1 (Codex) gegengelesen, 69 Befunde eingearbeitet); der Baum hat über 4 600 Stellungen, die übrigen tragen automatische Texte (Namenswechsel, Fallen aus `traps.json`, Fehlerhinweise). Ausbau: weitere Pfade in `repertoire-notizen.json`.
- Der Stand `LZ.baum` braucht eine Migration nicht (neues Feld, `Ln.laden` behält Unbekanntes), eine Aufnahme in den Export `schachcoach-lernen` ist mit `LZ` schon gegeben.
