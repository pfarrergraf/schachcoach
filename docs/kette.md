# Kofferpacken (`kette.js`, `linien.json`)

Trainingsmodus zum Auswendiglernen von Eröffnungslinien in wachsenden Blöcken („Ich packe meinen Koffer“). Empfehlung und Quellen: `docs/forschung/eroeffnung-auswendig.md`
(kurz: Tiefe nur in forcierten Linien, sonst Pläne; deshalb Warum-Fragen und Hinweis, wo die Theorie endet). `app.js` ist **nicht** geändert; dies ist die Einbau-Checkliste.

## Daten: `linien.json` (Werkzeug `tools/linien.py`)

```bash
node tools/linien-lek.mjs > .cache/linien-lek.json            # nur wenn node im WSL fehlt
# WSL2, nativer Stockfish (STOCKFISH=… oder Standardorte); je System ein Prozess, danach zusammenführen:
uv run --no-project --with chess python tools/linien.py bauen <system> --tiefe 18 --teil --threads 6
uv run --no-project --with chess python tools/linien.py zusammen 18          # -> linien.json
uv run --no-project --with chess python tools/linien.py bauen --tiefe 18      # alle Systeme in einem Lauf (langsamer)
uv run --no-project --with chess python tools/linien.py fragen                # Fragenliste neu eintragen, ohne Stockfish
uv run --no-project --with chess python tools/linien.py bericht | zeige <linie> | bedarf [system] [fragendatei]
```

Kernsysteme (Reihenfolge wie in der App, Hauptlinie + 10 Varianten): `london` (Londoner System, Weiß), `ital` (Italienisch, Weiß), `carovor` (Caro-Kann: Vorstoß 3.e5, Schwarz), `slaw` (Slawisch, Schwarz), `bdrachen` (Beschleunigter Drache, Schwarz).
Kleinere Bäume (Hauptlinie + wenige Varianten): Caro-Kann `caroabt` (Abtausch/Panov), `carokl` (Klassisch 3.Sc3), `carozs` (Zweispringer 2.Sc3), `carofant` (Fantasy 3.f3); Sizilianisch-Nebenvarianten `alapin`, `grandprix`, `morra`, `rossolimo`; `kid` (Königsindisch, nur noch Nebensystem).
Die Gruppe (`system.gruppe`) entspricht der Lektionsgruppe in `lessons.js`; die Sizilianisch-Systeme erscheinen im Kofferpacken gemeinsam (Beschleunigter Drache + Nebenvarianten).

Aufbau je System: fester Vorspann `vor`; **Hauptlinie (Theorie)** = Gegnerzüge nach dem häufigsten Großmeisterzug (`elite.json`, ab 10 Partien), danach häufigster Zug bei 1200–1499 (`human.json`, ab 30), danach Stockfish; Varianten = häufigste Abweichungen des Gegners bei 1200–1499 (gereiht nach der Wahrscheinlichkeit der Stellung), dazu `pflicht`-Varianten, die immer dabei sein sollen (Abfolge fester Züge ab dem Vorspann, z. B. Londoner System gegen frühes …c5/…Db6, Beschleunigter Drache gegen 5.Sxc6 und 5.Sc3).
Eigene Züge: Lektionszug, Systemzug, Großmeisterzug, zuletzt Stockfish; ein Zug gilt nur, wenn er bei Tiefe 18 (MultiPV) höchstens 25 cp schlechter ist als der beste. Zusätzlich darf die Bewertung nicht schleichend kippen: am Linienende mindestens −20 cp für Weiß bzw. −60 cp für Schwarz (aus Sicht der eigenen Seite); sonst wird an der Stelle des größten Verlusts (nur Züge nach dem gemeinsamen Vorlauf) der beste Zug genommen und die Linie neu gebaut (höchstens 5 Ersetzungen; `ers` = Zahl der Ersetzungen). Gegnerzüge dürfen schwächer sein, wenn sie häufig sind.

Felder je Linie `L`: `id`, `n` (Name; Hauptlinie immer „Hauptlinie (Theorie)“), `eco`, `z` (SAN-Folge bis Halbzug 40), `q` (Quelle je Halbzug: V Vorspann, L Lektion, P Systemzug/Pflichtzug, G Großmeister, H Statistik 1200–1499, S Stockfish), `th` (Halbzüge vor dem ersten Motorzug = „Theorietiefe“), `v` (größter Verlust eigener Züge, höchstens 25 cp), `e` (Bewertung am Ende, Weiß-Sicht, cp), `p` (Wahrscheinlichkeit der Gegnerzüge der ersten 16 Halbzüge bei 1200–1499), `von`/`ab`/`lab` (Elternlinie, Halbzug der Abweichung, Abzweigzug deutsch), `az` (Abzweigpunkte `[Halbzug, SAN, Linien-ID]`), `f` (Etappenfragen `{"5":{q,o:[3],r,w},…}` nach Zug 5/10/15/20), `fa` (Abzweigfrage `{z,q,o,r,w}`; `z` = Zug der ersten eigenen Antwort nach der Abweichung), `x` (Ende vor 40: `w` Wiederholung, `m` Matt/Remis), `pf` (Pflichtvariante), `sw`, `ers`.
Warum-Fragen stehen in `tools/linien-fragen.json` (Schlüssel `<linien-id>@<zug>` für Etappen, `<linien-id>@a` für den Abzweigpunkt); Varianten erben Etappenfragen aus dem gemeinsamen Vorlauf der Elternlinie. Jede Linie hat Fragen an allen erreichten Etappen, jede Variante zusätzlich die Abzweigfrage (`tests/linien.test.mjs` prüft das).

Ein „Zug“ in der Oberfläche ist ein Vollzug (Weiß und Schwarz). Zug n hat die Halbzüge 2n−2 und 2n−1; eigener Zug ist bei Weiß der erste, bei Schwarz der zweite. Der Coach spielt alle Gegnerzüge selbst.

## API `kette.js`

Logik (ohne DOM, getestet in `tests/kette.test.mjs`):

| Funktion | Aufgabe |
|---|---|
| `index(daten)` → `idx` | `linien.json` indizieren; `auf(idx,id)` liefert `{zuege, fen, lan, eigen, laenge, seite, S, L}` (Stellungen werden einmal berechnet) |
| `koffer(idx,id,{block})` | Kofferpacken. Phasen `zeigen` → `spielen` → `block` → … → `fertig`. `neuerBlock()` = Züge, die der Coach zeigt; `starten()`; `schritt()` → `{art:'coach'\|'du'\|'ende'}`; `antworte(san)` → `{ok,soll,n,block}`; Fehler setzt die Phase auf `fehler` und nennt `von` (`RUECK`=5 Züge zurück); danach `ab(von)` = nur die letzten Züge wiederholen oder `zeigen()` = Block noch einmal ansehen; `weiter(wieviel)` („wie viele Züge weiter?“, Standard = Stückgröße 2–8); `frage(zug)`; `ergebnis()` → `{gelernt, ok:[Zugnr], falsch:[Zugnr], fehler, laeufe}` |
| `pruefung(idx,id)` | Prüfung ohne Anzeige: `schritt()`, `antworte(san)`, `aufgeben()`, `ergebnis()` → `{tiefe, von, fehler}`; erster Fehler beendet (Rekord = richtige eigene Züge) |
| `pruefungVerbuchen(stand,idx,id,{tiefe,jetzt})` | speichert in `stand.kette.l[id] = {rek, tf (gesicherte Tiefe), st, f (fällig, Kalendertag), l, n, pr, h}`; Leiter `LEITER=[1,3,7,16,35,80]` Tage, Stufe steigt, wenn die Tiefe gehalten wird, sonst zurück auf 1 Tag |
| `kofferVerbuchen`, `warumVerbuchen` | Lernstand (`gl` = zuletzt gelernte Tiefe), Trefferzahl der Warum-Fragen (`wq`) |
| `status(stand,idx,id)`, `systemStand(stand,idx,sid)` | `{tiefe, rekord, faellig, in, voll, neu}` je Linie; je System gesicherte und fällige Linien |
| `faelligeLinien`, `heuteItems(stand,idx,{fokus,max})` | fällige Linien (älteste zuerst, Repertoire-Fokus wie in `lernen.js`) bzw. Plan-Items `{id:'k|<linie>',typ:'kette',art:'faellig',linie,tiefe,sek}` |
| `registriere(kat,idx,{systeme})` | alle eigenen Züge der Linien als Zugkarten in den Katalog von `lernen.js` (gleiche ID `z|<epd>|<SAN>` wie Lektionskarten, zweites `ziel` `kette:<linie>`, `mehrdeutig` bei Konflikt) |
| `uebergabe`, `pruefungUebergeben` | Zugkarten verbuchen (`Ln.antwort`): Züge 1..Tiefe richtig, Zug Tiefe+1 falsch; Kofferpacken: fehlerfreie Züge richtig, Fehlzüge falsch |

Oberfläche (bekommt alles von `app.js`; `ctx = {B, say, ask, acts, input, choose, pause, alive, bar, line, de, talk: $('#talk'), stand: LZ, kat: K, idx, save, hint}`):

- `kettenWahl(ctx,{system,block})` → `{linie, block, modus}` oder `null`: Liste der Linien mit Rekord/„fällig“, Segment für die Stückgröße 2–8 (Standard 5), Systemkopf mit „n von m gesichert“.
- `kettenLauf(ctx,id,{block})`: Brett, Block zeigen, von vorn spielen, Fehler (Zug zeigen, dann höchstens 5 Züge zurück statt von vorn; auf Wunsch Block noch einmal zeigen), Warum-Frage an den Etappen, danach „+5 Züge / +2 / +3 / +8 / Prüfung / Schluss“, am Ende Prüfung; Ergebnis geht über `uebergabe` an `lernen.js`.
- `pruefen(ctx,id)`: Prüfung (ohne Tipp, „Aufgeben“-Knopf), großer Rekord-Wert („17 von 20 Zügen“), Etappenbalken (`balkenHTML`). Rückgabe `{tiefe, von, rekord, neuerRekord, fehler}`.
- `fehlerRunde(ctx,id,{tiefe})`: nach einer Prüfung mit Fehler nur die letzten 5 Züge bis zur Fehlerstelle und weiter bis zur schon gelernten Tiefe. Der Rekord der Prüfung bleibt unverändert.
- CSS kommt als `<style id="kt-css">` aus dem Modul (nutzt `.seg` aus `style.css`).

## Einbau in `app.js` (Checkliste; erledigt bis auf Stimme und Handy-Messung)

- [x] **Laden.** `import * as Kt from './kette.js'`; Daten wie die anderen JSON: `const linien=()=>need('linien','linien.json',{})`. `idx=Kt.index(await linien())` einmal; nach `lernen()` (Katalog `K`, Stand `LZ`) `Kt.registriere(K,idx,{systeme:[…gewähltes System…]})` (rund 800 neue Karten je System, kostet wenige ms; ohne Registrierung kennt der Planer keine Kettenkarten). Der Stand liegt in `LZ.kette` und wird mit `Ln.speichern(LZ)` gesichert (kein neues Speicherfeld; beim Export von `schachcoach-lernen` mit dabei).
- [x] **Einstieg „Eröffnungen“.** Je System (Gruppe aus `linien.json`, `system.gruppe` entspricht `REP`/`FOKUS_BENJAMIN`) ein Knopf „Kofferpacken“ neben „Vertiefen“. Das Sizilianisch-System des Nutzers ist der Beschleunigte Drache (`bdrachen`); die Nebenvarianten `alapin`, `grandprix`, `morra`, `rossolimo` gehören dazu.
  ```js
  const ctxK=()=>({B,say,ask,acts,input,choose,pause:wait,alive,bar,line,de,talk:$('#talk'),stand:LZ,kat:K,idx,save,hint:sq=>B.hint(sq)});
  async function koffer(sys){await lernen();idx??=Kt.index(await linien());Kt.registriere(K,idx,{systeme:[sys]});
   start('Kofferpacken',async()=>{for(;;){const w=await Kt.kettenWahl(ctxK(),{system:sys,block:S.kblock||5});alive();if(!w)return tab('lessons');S.kblock=w.block;flush();
     await Kt.kettenLauf(ctxK(),w.linie,{block:w.block});alive();await choose([['Noch eine Linie',1,1],['Fertig',0]]).then(v=>{if(!v)throw new Stop})}})}
  ```
  `start()` stellt `alive`, Brett und Aufgabenzeile; `B.can` setzt `input()`. Zurück-Knopf der Bühne beendet über `Stop`. `S.kblock` (Stückgröße) im Einstellungsstand ablegen.
- [x] **„Heute“ als Baustein.** In `plan(mins)` nach `Ln.plane(...)`: `p.items.splice(1,0,...Kt.heuteItems(LZ,idx,{fokus:S.fokus,max:mins>=15?2:1}))` (nach dem Musterblitz). Im Einheiten-Schritt `step()` bei `item.typ=='kette'`: `Kt.pruefen(ctxK(),item.linie)` (nur Prüfung, kein Neulernen; Ergebnis `se.zugabe(sek)`); fällt die Prüfung unter die gesicherte Tiefe, bietet die App danach „Block noch einmal lernen“ → `Kt.kettenLauf(ctxK(),item.linie)`. `p.text` um „n Linien“ ergänzen (`item.typ=='kette'` zählen).
- [x] **Zugkarten.** Nichts zusätzlich: Karten aus der Kette sind normale Zugkarten (`typ:'zug'`, `kette:true`, Ziel „System: Linie (Hauptvariante)“) und kommen über den Planer in „Heute“. `Ln.zielText` zeigt „Ziel: Beschleunigter Drache: …“.
- [x] **Fortschritt (`me()`).** `Kt.systemStand(LZ,idx,id)` je System: „n von m Linien gesichert“, „Rekord Hauptlinie x von 20“, fällige Linien. Fortschrittsbalken: `Kt.balkenHTML(laenge,{gelernt,tiefe})`.
- [x] **`sw.js`**: `'kette.js'` und `'linien.json'` in die Liste, Cache-Version `C` erhöhen. `tests/pakete.test.mjs` prüft die Liste nur für Lektionspakete.
- [ ] **Stimme.** Texte sind stumm (`say(…,null)`); wer Sprache will, ergänzt feste Sätze in `saetze.js` (Aufgabenzeilen „Spiele alles von vorn bis Zug n.“, „Prüfung: …“).
- [x] **Anzeige der Theorietiefe.** `linie.th` (Halbzüge vor dem ersten Motorzug): in der Auswahl „Theorie bis Zug ⌈th/2⌉, danach Motorvorschlag“ ausgeben; Prüfung und Block über diesen Zug hinaus sind Lernstoff „Stellung kennen“, nicht Theorie.
- [ ] **Handy messen.** `index()` rechnet Stellungen lazy je Linie (je Linie rund 40 `chess.js`-Züge); `registriere` je System etwa 1 000 Züge.

## Offene Punkte

- Warum-Fragen: an allen Etappen (Zug 5/10/15/20, soweit die Linie reicht) und an jedem Abzweigpunkt, zusammen 482 Einträge in `tools/linien-fragen.json` (Varianten erben Etappen aus dem gemeinsamen Vorlauf). Nach Änderungen an der Fragenliste genügt `tools/linien.py fragen` (ohne Stockfish, Linien bleiben gleich); `zusammen` trägt die Fragen ebenfalls ein. Fehlende Fragen nach einem Neubau: `tools/linien.py bedarf [system]`.
- Die Londoner Hauptlinie (1…Sf6 2.Lf4 d5 3.e3 c5 4.Sf3 Sc6 5.Sbd2) endet nach 34 Halbzügen mit Zugwiederholung (`x:'w'`, Bewertung 0); der Test lässt Hauptlinien mit Wiederholung ab Halbzug 30 zu. Die drei Linien gegen frühes …c5/…Db6 (Angriff auf b2) stehen als Pflichtvarianten vorn: `london-v1` (1…d5 2.Lf4 c5 3.e3 Sc6 4.c3 Db6 5.Db3 c4), `london-v2` (3.e3 Db6 4.Sc3), `london-v3` (1…Sf6 … 4.Sf3 Db6 5.Sbd2).
- `carofant` hat nur die Hauptlinie (keine Abweichung über 3 % in der Statistik).
- Abzweig während der Prüfung: ein Fehler an einem Halbzug, an dem eine Variante abzweigt, wird nur als Hinweis gemeldet (`abzweigAn`); die App kann „Probier die Variante X“ anbieten.
- Stimme: Kofferpacken-Texte sind stumm, bis T1.3 sie nachvertont.
