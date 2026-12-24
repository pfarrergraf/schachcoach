# Kofferpacken (`kette.js`, `linien.json`)

Trainingsmodus zum Auswendiglernen von Eröffnungslinien in wachsenden Blöcken („Ich packe meinen Koffer“). Empfehlung und Quellen: `docs/forschung/eroeffnung-auswendig.md`
(kurz: Tiefe nur in forcierten Linien, sonst Pläne; deshalb Warum-Fragen und Hinweis, wo die Theorie endet). `app.js` ist **nicht** geändert; dies ist die Einbau-Checkliste.

## Daten: `linien.json` (Werkzeug `tools/linien.py`)

```bash
node tools/linien-lek.mjs > .cache/linien-lek.json            # nur wenn node im WSL fehlt
uv run --no-project --with chess python tools/linien.py bauen [system …] [--tiefe 12] [--varianten 10]   # WSL2, nativer Stockfish
uv run --no-project --with chess python tools/linien.py bericht
```

Systeme: `ital` (Italienisch), `london`, `bdrachen` (Beschleunigter Drache, Pflichtvariante Maróczy 5.c4), `kid` (Königsindisch), je Hauptlinie + 10 Varianten;
dazu kleine Bäume (Hauptlinie + 5) für die Nebenvarianten gegen Sizilianisch: `alapin`, `grandprix`, `morra`, `rossolimo`. Jede Linie hat bis Halbzug 40 (Zug 20) Zugfolge `z`,
Quelle je Halbzug `q` (V Vorspann, L Lektion, P Systemzug, G Großmeister, H Statistik 1200–1499, S Stockfish), `th` (Halbzüge vor dem ersten Motorzug = „Theorietiefe“),
`v` (größter Verlust eigener Züge, höchstens 40 cp, Stockfish MultiPV Tiefe 12), `e` (Bewertung am Ende, Weiß-Sicht, cp), `p` (Wahrscheinlichkeit der Gegnerzüge in den ersten 16 Halbzügen bei 1200–1499),
`von`/`ab`/`lab` (Elternlinie, Halbzug der Abweichung, Abzweigzug deutsch), `az` (Abzweigpunkte: `[Halbzug, SAN, Linien-ID]`), `f` (Warum-Fragen je Etappe `{"5":{q,o:[3],r,w}}`), `x` (Ende vor 40: `w` Zugwiederholung, `m` Matt/Remis), `pf` (Pflichtvariante), `sw` (Fehlerzug des Gegners laut Statistik, Verlust in cp).
Eine Linie endet bei Zugwiederholung (Stockfish läuft sonst im Kreis). Warum-Fragen stehen in `tools/linien-fragen.json` (Schlüssel `<linien-id>@<zug>`; Varianten erben Fragen aus dem gemeinsamen Vorlauf der Elternlinie).

Ein „Zug“ in der Oberfläche ist ein Vollzug (Weiß und Schwarz). Zug n hat die Halbzüge 2n−2 und 2n−1; eigener Zug ist bei Weiß der erste, bei Schwarz der zweite. Der Coach spielt alle Gegnerzüge selbst.

## API `kette.js`

Logik (ohne DOM, getestet in `tests/kette.test.mjs`):

| Funktion | Aufgabe |
|---|---|
| `index(daten)` → `idx` | `linien.json` indizieren; `auf(idx,id)` liefert `{zuege, fen, lan, eigen, laenge, seite, S, L}` (Stellungen werden einmal berechnet) |
| `koffer(idx,id,{block})` | Kofferpacken. Phasen `zeigen` → `spielen` → `block` → … → `fertig`. `neuerBlock()` = Züge, die der Coach zeigt; `starten()`; `schritt()` → `{art:'coach'\|'du'\|'ende'}`; `antworte(san)` → `{ok,soll,n,block}`; Fehler setzt die Phase auf `zeigen` (Block wird gezeigt, Lauf beginnt von vorn); `weiter(wieviel)` („wie viele Züge weiter?“, Standard = Stückgröße 2–8); `frage(zug)`; `ergebnis()` → `{gelernt, ok:[Zugnr], falsch:[Zugnr], fehler, laeufe}` |
| `pruefung(idx,id)` | Prüfung ohne Anzeige: `schritt()`, `antworte(san)`, `aufgeben()`, `ergebnis()` → `{tiefe, von, fehler}`; erster Fehler beendet (Rekord = richtige eigene Züge) |
| `pruefungVerbuchen(stand,idx,id,{tiefe,jetzt})` | speichert in `stand.kette.l[id] = {rek, tf (gesicherte Tiefe), st, f (fällig, Kalendertag), l, n, pr, h}`; Leiter `LEITER=[1,3,7,16,35,80]` Tage, Stufe steigt, wenn die Tiefe gehalten wird, sonst zurück auf 1 Tag |
| `kofferVerbuchen`, `warumVerbuchen` | Lernstand (`gl` = zuletzt gelernte Tiefe), Trefferzahl der Warum-Fragen (`wq`) |
| `status(stand,idx,id)`, `systemStand(stand,idx,sid)` | `{tiefe, rekord, faellig, in, voll, neu}` je Linie; je System gesicherte und fällige Linien |
| `faelligeLinien`, `heuteItems(stand,idx,{fokus,max})` | fällige Linien (älteste zuerst, Repertoire-Fokus wie in `lernen.js`) bzw. Plan-Items `{id:'k|<linie>',typ:'kette',art:'faellig',linie,tiefe,sek}` |
| `registriere(kat,idx,{systeme})` | alle eigenen Züge der Linien als Zugkarten in den Katalog von `lernen.js` (gleiche ID `z|<epd>|<SAN>` wie Lektionskarten, zweites `ziel` `kette:<linie>`, `mehrdeutig` bei Konflikt) |
| `uebergabe`, `pruefungUebergeben` | Zugkarten verbuchen (`Ln.antwort`): Züge 1..Tiefe richtig, Zug Tiefe+1 falsch; Kofferpacken: fehlerfreie Züge richtig, Fehlzüge falsch |

Oberfläche (bekommt alles von `app.js`; `ctx = {B, say, ask, acts, input, choose, pause, alive, bar, line, de, talk: $('#talk'), stand: LZ, kat: K, idx, save, hint}`):

- `kettenWahl(ctx,{system,block})` → `{linie, block, modus}` oder `null`: Liste der Linien mit Rekord/„fällig“, Segment für die Stückgröße 2–8 (Standard 5), Systemkopf mit „n von m gesichert“.
- `kettenLauf(ctx,id,{block})`: Brett, Block zeigen, von vorn spielen, Fehler (Zug zeigen, Block wiederholen, Hinweis auf Abzweigvariante), Warum-Frage an den Etappen, danach „+5 Züge / +2 / +3 / +8 / Prüfung / Schluss“, am Ende Prüfung; Ergebnis geht über `uebergabe` an `lernen.js`.
- `pruefen(ctx,id)`: Prüfung (ohne Tipp, „Aufgeben“-Knopf), großer Rekord-Wert („17 von 20 Zügen“), Etappenbalken (`balkenHTML`). Rückgabe `{tiefe, von, rekord, neuerRekord, fehler}`.
- CSS kommt als `<style id="kt-css">` aus dem Modul (nutzt `.seg` aus `style.css`).

## Einbau in `app.js` (Checkliste für KAI)

- [ ] **Laden.** `import * as Kt from './kette.js'`; Daten wie die anderen JSON: `const linien=()=>need('linien','linien.json',{})`. `idx=Kt.index(await linien())` einmal; nach `lernen()` (Katalog `K`, Stand `LZ`) `Kt.registriere(K,idx,{systeme:[…gewähltes System…]})` (rund 800 neue Karten je System, kostet wenige ms; ohne Registrierung kennt der Planer keine Kettenkarten). Der Stand liegt in `LZ.kette` und wird mit `Ln.speichern(LZ)` gesichert (kein neues Speicherfeld; beim Export von `schachcoach-lernen` mit dabei).
- [ ] **Einstieg „Eröffnungen“.** Je System (Gruppe aus `linien.json`, `system.gruppe` entspricht `REP`/`FOKUS_BENJAMIN`) ein Knopf „Kofferpacken“ neben „Vertiefen“. Das Sizilianisch-System des Nutzers ist der Beschleunigte Drache (`bdrachen`); die Nebenvarianten `alapin`, `grandprix`, `morra`, `rossolimo` gehören dazu.
  ```js
  const ctxK=()=>({B,say,ask,acts,input,choose,pause:wait,alive,bar,line,de,talk:$('#talk'),stand:LZ,kat:K,idx,save,hint:sq=>B.hint(sq)});
  async function koffer(sys){await lernen();idx??=Kt.index(await linien());Kt.registriere(K,idx,{systeme:[sys]});
   start('Kofferpacken',async()=>{for(;;){const w=await Kt.kettenWahl(ctxK(),{system:sys,block:S.kblock||5});alive();if(!w)return tab('lessons');S.kblock=w.block;flush();
     await Kt.kettenLauf(ctxK(),w.linie,{block:w.block});alive();await choose([['Noch eine Linie',1,1],['Fertig',0]]).then(v=>{if(!v)throw new Stop})}})}
  ```
  `start()` stellt `alive`, Brett und Aufgabenzeile; `B.can` setzt `input()`. Zurück-Knopf der Bühne beendet über `Stop`. `S.kblock` (Stückgröße) im Einstellungsstand ablegen.
- [ ] **„Heute“ als Baustein.** In `plan(mins)` nach `Ln.plane(...)`: `p.items.splice(1,0,...Kt.heuteItems(LZ,idx,{fokus:S.fokus,max:mins>=15?2:1}))` (nach dem Musterblitz). Im Einheiten-Schritt `step()` bei `item.typ=='kette'`: `Kt.pruefen(ctxK(),item.linie)` (nur Prüfung, kein Neulernen; Ergebnis `se.zugabe(sek)`); fällt die Prüfung unter die gesicherte Tiefe, bietet die App danach „Block noch einmal lernen“ → `Kt.kettenLauf(ctxK(),item.linie)`. `p.text` um „n Linien“ ergänzen (`item.typ=='kette'` zählen).
- [ ] **Zugkarten.** Nichts zusätzlich: Karten aus der Kette sind normale Zugkarten (`typ:'zug'`, `kette:true`, Ziel „System: Linie (Hauptvariante)“) und kommen über den Planer in „Heute“. `Ln.zielText` zeigt „Ziel: Beschleunigter Drache: …“.
- [ ] **Fortschritt (`me()`).** `Kt.systemStand(LZ,idx,id)` je System: „n von m Linien gesichert“, „Rekord Hauptlinie x von 20“, fällige Linien. Fortschrittsbalken: `Kt.balkenHTML(laenge,{gelernt,tiefe})`.
- [ ] **`sw.js`**: `'kette.js'` und `'linien.json'` in die Liste, Cache-Version `C` erhöhen. `tests/pakete.test.mjs` prüft die Liste nur für Lektionspakete.
- [ ] **Stimme.** Texte sind stumm (`say(…,null)`); wer Sprache will, ergänzt feste Sätze in `saetze.js` (Aufgabenzeilen „Spiele alles von vorn bis Zug n.“, „Prüfung: …“).
- [ ] **Anzeige der Theorietiefe.** `linie.th` (Halbzüge vor dem ersten Motorzug): in der Auswahl „Theorie bis Zug ⌈th/2⌉, danach Motorvorschlag“ ausgeben; Prüfung und Block über diesen Zug hinaus sind Lernstoff „Stellung kennen“, nicht Theorie.
- [ ] **Handy messen.** `index()` rechnet Stellungen lazy je Linie (je Linie rund 40 `chess.js`-Züge); `registriere` je System etwa 1 000 Züge.

## Offene Punkte

- Stockfish-Prüfung eigener Züge mit Tiefe 12 (Last auf der Maschine); mit `--tiefe 18` neu bauen, sobald die GPU-/CPU-Last frei ist (`.cache/linien-sf12.json` ist ein Zwischenspeicher je Tiefe, neue Tiefe = neue Suchen, rund 15 Minuten).
- Gegnerzüge der Hauptlinie folgen der Häufigkeit bei 1200–1499, nicht der Theorie (z. B. Beschleunigter Drache: Abtauschvariante 5.Sxc6 als Hauptlinie, Maróczy 5.c4 und Sc3-Hauptlinie als Varianten). Die Londoner Hauptlinie gegen 1…d5 2.Lf4 Sc6 steht nach 40 Halbzügen bei −0,4 für Weiß (eigene Züge einzeln höchstens 40 cp Verlust, Summe wächst); `linie.e` zeigt es an.
- Warum-Fragen: 29 Stück an Etappe 5 (alle Systeme) und 10 (Kernsysteme) sowie Zug 15/20 der Italienisch-Hauptlinie, dazu je eine Frage an 15 Varianten. Die übrigen Etappen und Varianten haben keine Frage (die Oberfläche überspringt sie). Weitere Fragen: `tools/linien-fragen.json` ergänzen, `tools/linien.py bauen` (läuft aus dem Zwischenspeicher in Sekunden).
- Abzweig während der Prüfung: ein Fehler an einem Halbzug, an dem eine Variante abzweigt, wird nur als Hinweis gemeldet (`abzweigAn`); die App kann „Probier die Variante X“ anbieten.
- Kein Test der Oberfläche (DOM); `kettenWahl`/`kettenLauf`/`pruefen` sind nach dem Muster von `lesson()` geschrieben, aber ungeprüft im Browser, bis `app.js` sie aufruft.
