# Lehr-Systematik (`lernen.js`)

Reine Logik ohne DOM, Grundlage: `docs/forschung/paedagogik.md` (F1, F2, F4 bis F7, F11, F23, Messgrößen) und `lehrplan.md`.
Tests: `tests/lernen.test.mjs`, `tests/lernen-sim.test.mjs` (echte Daten, 30-Tage-Simulation), Testdaten in `tests/lernen-daten.mjs`.
`app.js` ist unverändert. Alle Zeiten sind Parameter (`jetzt` in ms), Zufall ist `rng`, damit alles in Node prüfbar bleibt.

## Karten

| Typ | `typ` | Quelle | Karten-ID | Zustand nötig? |
|---|---|---|---|---|
| Zugkarte | `zug` | je Schülerzug jeder Lektion und Nebenrunde (`alt`) | `z|<epd>|<SAN>` | ja (Zeitplan) |
| Taktik | `taktik` | `puzzles.json` | `t|<aufgabe>` | nur Verpatztes (Specht-Stapel) |
| Sicher oder Falle? | `sicher` | Falle: erster Zug jeder Aufgabe. Sicher: Lösungszug der Aufgabe, `book.json`, `human.json` (Verlust höchstens 30 cp, Stellung höchstens ±250 cp) | `s|f|…`, `s|l|…`, `s|b|…`, `s|h|…` | nur Verpatztes |
| Fehler | `fehler` | eigene Partien (`ernstfallAbschluss`), Migration von `S.mist` | `f|<epd>` | ja |
| Endspiel | `endspiel` | `endspiele.js` | `e|<id>` | ja |

- **Mehrdeutige Stellungen.** Dieselbe Stellung mit anderem Sollzug in einer anderen Lektion ist eine eigene Karte mit `mehrdeutig:true` und `andere:[{soll,ziel}]`.
  `zielText(k)` liefert den Satz für die Frage („Ziel: Italienisch: der ruhige Aufbau (Hauptvariante). In anderen Lektionen ist hier Nc3 das Ziel.“).
  `bewerte(k, san, {book})` unterscheidet `richtig`, `ok` (eigene Alternative `ok` der Lektion oder Buchzug mit höchstens 45 cp Verlust), `andereLinie` (Sollzug einer anderen Lektion: kein Fehler, aber nicht das Ziel; Vorschlag: Note „schwer“) und `falsch` (mit Widerlegung `text`, `folge` aus `w`).
- **Kartenvorspiel.** `k.vor = {fen, zuege:[san,san]}`: Brett auf `vor.fen` stellen, die zwei Halbzüge vorspielen, dann fragen.
- **Sicher-Karten** lösen Stellung und SAN erst bei Bedarf auf: `stellung(k)` setzt `k.fen`, `k.san` (bei Fallen `k.widerSan`, die Widerlegung).
  Die Lösungszüge der Aufgaben sind absichtlich dabei: Sie stammen wie die Fallen aus Mittelspielstellungen. Nur mit Buch- und Partienzügen (Eröffnungsstellungen) könnte man „Sicher“ an der Stellung erkennen statt am Zug.
- Übungskarten (`taktik`, `sicher`) bekommen nur dann einen Zustand, wenn sie verpatzt, mit Tipp oder langsam gelöst wurden. So wächst der Wiederholungsberg nicht mit jeder neuen Aufgabe.

## Zeitplan (Begründung)

FSRS-artig, aber klein und fest: je Karte Stabilität `s` (Tage, nach denen das Behalten auf 90 % fällt) und Schwierigkeit `d` (1 bis 10).
Behalten nach `t` Tagen: `R = 1/(1 + t/(9 s))`. Nach richtiger Antwort wächst `s` mit der Formel von FSRS 4 (Faktor `5·(11−d)·s^−0,2·(e^(1,1(1−R))−1)`, schwer ×0,6, leicht ×1,3, Deckel 180 Tage).
Nach falscher Antwort fällt `s` stark, die Karte kommt morgen wieder. Typische Abstände einer „guten“ Karte: 1, 4, 16, 48, 125 Tage. Fälligkeit zählt in Kalendertagen (kein Warten bis zur Uhrzeit von gestern).
Die Parameter sind **nicht** trainiert, sondern Rundwerte. Das ist Absicht: Der Bericht (F11) sagt, der größere Gewinn komme aus F4 und F5, nicht aus dem Algorithmus. Gewinn bringen
1. die Wiederholung auf Zugebene statt je Lektion (kein Überlernen der ersten Züge),
2. **Wiederholung zuerst**: Fälliges vor Neuem, Neues nur wenn das Fällige in die halbe Einheit passt,
3. Mischung über Eröffnungen und Farben (`mische`) und Fehlzug sofort, am Ende der Einheit und morgen wieder.

Eine echte FSRS-Bibliothek lässt sich später gegen `lerne()` tauschen; die Schnittstelle (`antwort`, `plane`) bleibt gleich.

Taktik und Sicher-Karten laufen auf der Specht-Leiter 1, 3, 7, 21, 60 Tage (Fehler setzt auf Stufe 0 zurück, nach Stufe 60 gilt die Karte als erledigt).

Noten: 1 falsch, 2 schwer (Tipp oder langsam: Zugkarte über 8 s, Taktik über doppelter Medianzeit), 3 gut, 4 leicht (Zugkarte unter 2 s). `antwort(…, {note})` überschreibt.

## Planer

`plane(stand, kat, {minuten, jetzt, fokus, rng, blitz, taktikzahl})` liefert `{items, budget, minuten, faellig, neuErlaubt, neuStopp, text}`.

Reihenfolge der `items`: Musterblitz (ab 10 Minuten), Fälliges (gemischt), neue Lektion, Übungen (Sicher oder Falle? und Taktik, gemischt). Fehlzüge hängt `sitzung` am Ende einmal an.

- Zeitbedarf je Kartentyp: Startwerte (Zug 10 s, Fehler 35 s, Taktik 40 s, Sicher 8 s, Endspiel 120 s, Musterblitz 90 s, neue Lektion 30 s + 15 s je Zug), ab dann gleitend aus gemessenen Sekunden (`dauer`). Fällige Zugkarten werden mit der erwarteten Wiederholung nach Fehlern bewertet (`1 + 1,6·(1−R)`).
- Fälliges: zuerst die Karten mit dem geringsten Behalten (also die ältesten). Der Specht-Stapel belegt höchstens 25 % der Einheit, bleibt Zeit übrig, holt er Rückstand auf, bevor neue Übungen kommen.
- Neue Lektion nur, wenn Fälliges höchstens die halbe Einheit füllt, keine Sperre `neuStopp` (Behaltensquote der Zugkarten unter 80 %, wieder frei über 85 %) und die Lektion in den Rest passt (bis 29 Minuten eine, ab 30 zwei). Nur Lektionen aus dem Repertoire-Fokus.
- Übungen füllen den Rest, 45 % Sicher oder Falle? (65 % bei mehr als 1,5 Einsteller pro Partie in den letzten 10 Partien) und der Rest Taktik rund um die Taktikzahl, schwache Motive öfter.
- Repertoire-Fokus: `fokus` ist eine Liste von Gruppen-Anfängen, `FOKUS_BENJAMIN` = Italienisch und London (Weiß), alle „Sizilianisch…“-Gruppen und Königsindisch (Schwarz). Karten anderer Gruppen ruhen (kein Zustand geht verloren), sie erzeugen keine Wiederholungen und keine neuen Lektionen. `null` = alles.
- `sitzung(stand, kat, plan)`: `weiter()`, `antwort(item, {ok, tipp, sek})`, `zugabe(sek)`. Fehlzug: `sofort` (gleich nochmal fragen, macht die App ohnehin) und einmal am Ende. Ist die Zeit der Einheit herum, entfallen die restlichen Übungen, Fälliges bleibt.

### Simulation (30 Tage, 15 Minuten, `tests/lernen-sim.test.mjs`)

Schüler vergisst nach dem Modell (wahre Stabilität je Karte zufällig), braucht streuende Zeiten, löst Aufgaben zu 75 bis 88 % richtig, macht jede 8. Lektionskarte falsch.

| Lauf | Ergebnis |
|---|---|
| 30 Tage à 15 Min. | Plan nie über 15 Min. (etwa 13,8), tatsächlich im Schnitt 13,9, Maximum 16,9 Min. an einem Tag mit vielen Fehlzügen; 12 neue Lektionen (343 Karten), Rückstand am Ende 0 |
| dazu 5 Tage Pause | 92 Karten liegen danach fällig, Neues pausiert, in drei Tagen abgebaut, Maximum 15,1 Min. |
| 20 Tage à 5 Min. mit Fokus | Maximum 5,3 Min. |

## Musterblitz

`blitzRunde(stand, kat, {rng, r})` gibt 10 Aufgaben (Wertung `Tempozahl ± 100`, am Anfang Taktikzahl − 500, keine aus den letzten 300) und das Zeitlimit für den ersten Zug (10 s).
`blitzErgebnis(stand, runde, [{id, ok, sek}])`: zu spät zählt falsch. Ab 90 % richtig sinkt das Limit auf 7, dann 5 s, unter 70 % steigt es wieder. Die **Tempozahl** ist eine Elo-Zahl über die Blitzaufgaben (`tempoZahl(stand)`), dazu die Medianzeit der richtigen Antworten. Verpatzte oder zu späte Aufgaben wandern in den Specht-Stapel.

## Ernstfall-Partie

- `neueUhr('3+2'|'5+3'|'10+5'|'15+10')`, `uhrStart(u, jetzt)`, `uhrZug(u, jetzt)` nach jedem gespielten Zug (beide Seiten, auch der Computerzug), `uhrStand(u, jetzt)` für die Anzeige. Vor dem ersten Zug jeder Seite läuft keine Zeit.
- Keine Warnungen, keine Rücknahme: das ist Sache der Oberfläche; die Logik kennt keinen Coach.
- Nach der Partie: Liste `zuege:[{san, farbe, fen (vor dem Zug), sek, rest, verlust (cp, optional), cpVor}]` an `ernstfallAbschluss(stand, {seite, uhr, ergebnis, zuege}, {jetzt})`. Gibt Einsteller (Verlust ab 200 cp, nicht in schon verlorener Stellung), Schnellschüsse (unter 3 s), Zeitnotfehler (unter 20 s Rest), Zeitverbrauch, Zeit bis Zug 20 und die höchstens drei schwersten Fehler als fällige Fehlerkarten zurück. `verlust` rechnet die App wie in `review()` mit `analyse` (besser 150 ms je Zug).

## Messgrößen (über dem Protokoll)

`log(stand, {k:'a'|'b'|'p'|'l', …})` schreibt ein kleines Ereignis (Rohereignisse: die letzten 1200; Tageswerte je Typ 120 Tage; Größe des gesamten Spielstands bei 5000 Antworten unter 250 KB).
`trefferquote(stand,{typ,tage})`, `einstellerProPartie(stand,{letzte})`, `tempoZahl`, `zeitBisZug20`, `behaltensquote`, `bericht(stand)` (alles zusammen inklusive Specht-Quote der Wiedersehen). `antwort`, `blitzErgebnis`, `lektionFertig` und `ernstfallAbschluss` protokollieren selbst.

## Migration

`ladeOderMigriere(S, kat)` lädt `localStorage['schachcoach-lernen']` oder baut ihn einmalig aus dem alten `S`:
`S.les` (Stufe und `next` werden zu Stabilität und Fälligkeit aller Zugkarten der gelernten Lektion; Endspiele `e-…` zu Endspielkarten), `S.mist` (Fehlerkarten mit Abstand der alten Stufe, Stufe 5 = erledigt), `S.seen` (gesehene Aufgaben), `S.th`, `S.r`, `S.ju`, `S.gb` (alte Partiezahlen als Partien für die Einsteller-Quote). `S` wird nicht verändert; nichts wird gelöscht.

## Einbau in `app.js` (Checkliste für KAI)

- [ ] **Laden.** `import * as Ln from './lernen.js'`. Katalog einmal bauen (Aufgaben, Buch, Partien laden die vorhandenen `puz()`, `book()`, `human()`; Bauzeit etwa 1 s am Rechner, am Handy messen, sonst `human` weglassen):
  ```js
  let K,LZ;const lernen=async()=>K?{K,LZ}:({K=Ln.katalog({lessons:LESSONS,pfad:PATH,puzzles:await puz(),book:await book(),human:await human(),endspiele:ENDSPIELE}),LZ=Ln.ladeOderMigriere(S,K),{K,LZ});
  ```
  `save()` ergänzt `LZ&&Ln.speichern(LZ)`. Ist der Spielstand exportierbar, gehört `schachcoach-lernen` dazu.
- [ ] **`plan(mins)`** ersetzen durch `Ln.plane(LZ,K,{minuten:mins,fokus:S.fokus,taktikzahl:S.r})`. `S.unit.p` speichert die `items`. Startseite zeigt `p.text` (statt `kurz(plan)`), „Neues pausiert“ bei `!p.neuErlaubt`.
- [ ] **`train()`/`step()`** läuft über `const se=Ln.sitzung(LZ,K,p)`; je Item nach `typ`:
  - `blitz` → neuer Bildschirm **Musterblitz** (unten), `se.zugabe(sek)`.
  - `zug` → neuer Bildschirm **Zugkarte** (unten).
  - `taktik` → `puzzle()` mit fester Aufgabe (`pickPuzzle` durch Kartenwahl ersetzen); am Ende `se.antwort(item,{ok:clean,tipp:hinweis,sek})`. `S.seen` entfällt (macht `LZ.g`). Anzeige Wiedersehen: `LZ.karten[id].t1`, `.tl` („Letztes Mal 48 s, jetzt 12 s“).
  - `sicher` → neuer Bildschirm **Sicher oder Falle?** (unten) statt `judge()`.
  - `fehler` → vorhandenes `mistake()`; Ergebnis `se.antwort(item,{ok,sek})`.
  - `endspiel` → `ending()`, `se.antwort(item,{ok})`.
  - `lektion` → `lesson(L)` (unverändert bis auf das Ende).
- [ ] **`lesson(L)`** am Ende statt `s.n++ … s.next` nur `Ln.lektionFertig(LZ,K,L.id,{fehler:ids,sek,jetzt:Date.now()})`. `ids` sammelt `userMove` für jeden Fehlversuch: `Ln.zugId(fen,new Chess(fen).move(x.m).san)`. Die alte Fälligkeit `due(L)` entfällt; die Wiederholung läuft über Zugkarten. In der Übersicht „Stufe x von 6“ ersetzen durch „n Karten, m fällig“ (`K.lek.get(L.id)`).
- [ ] **`mistake()`/`addMistake()`/`review()`**: statt `S.mist.push` die Karte über `Ln.fehlerKarte(fen,san)` und `LZ.karten[id]={typ:'fehler',fen,san,f:Ln.tag(),…}` anlegen (oder `ernstfallAbschluss` benutzen). `dueM()` entfällt (Planer). `S.mist` nach der Migration nicht mehr schreiben.
- [ ] **`game()`**: Wahlschalter „Mit Coach / Ernstfall“ (Zeitkarten `Ln.uhrNamen`). Ernstfall: `u=Ln.neueUhr(name)`, `Ln.uhrStart(u,Date.now())`; nach jedem Zug `Ln.uhrZug(u,Date.now())` (Spieler und Computer) und Anzeige aus `Ln.uhrStand`; kein `threat`, kein „Halt!“, keine Rücknahme, kein `chance`. Je Zug `{san,farbe,fen,sek,rest}` sammeln, am Ende kurz analysieren (`verlust`, `cpVor`) und `Ln.ernstfallAbschluss(LZ,{…})`; Anzeige: `einsteller`, `zeitverbrauch`, `z20`, `fehler`, Knopf „Fehler jetzt üben“ mit `r.karten`. Zeitablauf: `uhrStand(u,t).verloren`.
- [ ] **Neue Bildschirme** (Skizzen, nur Brett, `ask`, `choose`, `acts` aus `app.js`):
  ```js
  // Zugkarte
  async function zugKarte(k){const v=k.vor;if(v){B.set(v.fen,{side:k.seite});const c=new Chess(v.fen);for(const z of v.zuege){await pause(500);const m=c.move(z);B.set(c.fen(),{last:m})}}else B.set(k.fen,{side:k.seite});
   ask(Ln.zielText(k));const t0=performance.now();let tipp=false,ok;
   for(;;){acts([['Tipp',()=>{tipp=true;B.hint(new Chess(k.fen).move(k.soll).from)}]]);const{m}=await input(k.seite);alive();const r=Ln.bewerte(k,m.san,{book:D.book});
    if(r.urteil=='richtig'||r.urteil=='ok'){ok=true;break}ok=false;say(r.urteil=='andereLinie'?`Das ist in einer anderen Lektion richtig. Hier: ${Ln.zielText(k)}`:r.text||`Das ist es nicht. Gesucht: ${de(k.soll)}.`,'trap');await choose([['Noch einmal',1,1]]);alive();B.set(k.fen,{side:k.seite})}
   return{ok,tipp,sek:(performance.now()-t0)/1e3}}
  // Sicher oder Falle?
  async function sicherKarte(k){Ln.stellung(k);B.set(k.fen,{side:k.seite});B.arrows([[from,to,'#2b6']]) /*geplanter Zug aus k.san*/;ask('Sicher oder verliert etwas?');const t0=performance.now();
   const v=await choose([['Sicher','sicher'],['Verliert etwas','falle']]);const sek=(performance.now()-t0)/1e3,ok=v==k.urteil;
   if(!ok||k.urteil=='falle'){/* bei Falle: Widerlegung k.widerSan ziehen lassen, dann zeigen */}return{ok,sek}}
  // Musterblitz
  async function musterblitz(){const r=Ln.blitzRunde(LZ,K,{r:S.r}),ant=[];for(const k of r.aufgaben){/* Brett, Gegnerzug u[0], Uhr r.limit s für den ersten Zug, Tipps aus */ant.push({id:k.id,ok,sek})}
   say(Ln.blitzErgebnis(LZ,r,ant).text,'good')}
  ```
  Fehlalarme und Treffer zählt `trefferquote(LZ,{typ:'sicher'})`; „Fehlalarmquote“ getrennt braucht ein Feld im Ereignis (siehe offene Punkte).
- [ ] **Fortschritt (`me()`)**: Tabelle aus `Ln.bericht(LZ)`: Einsteller pro Partie, Tempozahl und Limit, Zeit bis Zug 20, Behaltensquote, Trefferquote je Typ, Specht-Quote. `stage()` (F20) liest `einstellerProPartie` und `tempoZahl`.
- [ ] **`sw.js`**: `'lernen.js'` in die Liste, Cache-Version `C` erhöhen. `tests/pakete.test.mjs` prüft das bisher nur für Lektionspakete und die vier Dateien dort.
- [ ] **Einstellung Repertoire (F23)**: `S.fokus` (Liste von Gruppen-Anfängen, Vorgabe `Ln.FOKUS_BENJAMIN`); Schalter in „Eröffnungen“ ersetzt „Vertiefen“ (`S.fav`).

## Offene Punkte

- Parameter des Zeitplans sind Rundwerte; mit echten Antworten (Protokoll) nachführen oder gegen trainiertes FSRS tauschen.
- Fehlalarmquote von „Sicher oder Falle?“ (Sicher beantwortet als Falle) wird nicht gesondert gezählt; Ereignis bräuchte `u` (Urteil). Auf Wunsch in `antwort` ergänzen.
- Aufgabenzüge als „Falle“: Lichess garantiert nicht, dass jeder erste Zug einer Aufgabe objektiv ein grober Fehler ist (selten Opfer oder Zwangszüge). Prüfung mit Stockfish je Karte wäre ein Werkzeug (`safe.json` im Bericht).
- Zeitbedarf je Kartentyp sind Schätzwerte, bis die App echte Sekunden meldet; Musterblitz und Lektion messen ihre Dauer erst ab dem ersten Durchlauf.
- Endspiel-Urteilskarten („Gewinn oder Remis?“ in 5 s) und „Rechnen“ (F9) sind nicht enthalten.
- `FOKUS_BENJAMIN` enthält nicht „Gegen Sizilianisch (Weiß)“ (Alapin), weil der Auftrag nur Italienisch und London für Weiß nennt.
- Katalogbau (~1 s am Rechner, 37 600 Sicher-Karten) auf dem Handy messen; bei Bedarf Partienkarten weglassen.
