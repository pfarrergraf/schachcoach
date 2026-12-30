// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-beschleunigter-drache nach der Form von e-caro-kann, aus Sicht von Schwarz. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke). Der Kurs entsteht in Runden (Plan im Statusbericht lanes/status/kb.md, „KB.5 Schritt 4“):
// solange er nicht ganz ist, sind nur die Meldungen in UNFERTIG erlaubt; mit dem letzten Teil wird die Liste leer.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-beschleunigter-drache.json'),W=lies('kurse/e-beschleunigter-drache.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-beschleunigter-drache');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});

// R2: Teile 1 bis 4 (Einstieg, Antwort auf e4, Tausch auf c6, Bauer nach e5); der Hauptfilm endet nach dem Springer zurück nach g8
const UNFERTIG={fehler:['Hauptfilm endet vor Zug 30 ohne Matt (Zug 9)'],
 hinweise:['Merkspruch e-beschleunigter-drache fehlt in kurse/merksprueche.json','keine Falle, die die Seite des Kurses stellt','keine Falle, in die die Seite des Kurses tappen kann',
  'kein Verweis auf ein Muster','kein Statistik-Schritt {stat}','keine belegte Partie in quellen']};

test('e-beschleunigter-drache: Prüfung mit Werten und Buch, nur die Meldungen des unfertigen Kurses',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),UNFERTIG.fehler);
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}),UNFERTIG.hinweise);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'b');assert.equal(K.gruppe,'Sizilianisch (Schwarz)');assert.equal(K.merksatz,'e-beschleunigter-drache')});

test('e-beschleunigter-drache: Hauptfilm folgt der Hauptfolge von ke, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h,film=haupt.filter(b=>b.zug);
 assert.ok(film.length>=16);assert.deepEqual(film.map(b=>b.zug.san),z.slice(0,film.length));
 assert.equal(film.map(b=>b.hk).join(''),h.slice(0,film.length));
 // der Kern (nach dem Bauern nach g6) liegt im Hauptfilm
 assert.ok(haupt.some(b=>b.zug&&Ku.epd(b.fen)==plan.kern))});

test('e-beschleunigter-drache: jede Frage aus Sicht von Schwarz, nennt die Lage, Fehlzüge mit Widerlegung',()=>{
 assert.ok(fragen.length>=4);assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'b');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}
 // Kernideen der ersten Teile: c5, g6 vor dem Bauern nach c4, zur Mitte zurückschlagen, der Springer zurück nach g8
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(0,4).map(b=>b.frage.m),['c5','g6','bxc6','Ng8']);
 // Springer angegriffen: nach g4 oder e4 hängt er, nach h5 wird er eingesperrt (Stockfish Tiefe 24 je über +3,8)
 const ng8=fragen.find(b=>b.frage.m=='Ng8');assert.deepEqual(Object.keys(ng8.frage.w).sort(),['Ne4','Ng4','Nh5']);assert.deepEqual(Object.keys(ng8.frage.ok),['Nd5']);
 for(const s of['Ng4','Ne4','Nh5']){const c=new Chess(ng8.fen);c.move(s);assert.ok(W.k[Ku.epd(c.fen())].cp>=300,s+' verliert den Springer')}
 // Rückschlag mit dem d-Bauern: fast ausgeglichen (Stockfish Tiefe 24 +0,26 gegen +0,07), darum ok und kein Fehler
 const bx=fragen.find(b=>b.frage.m=='bxc6'),c=new Chess(bx.fen);c.move('dxc6');assert.ok(Math.abs(W.k[Ku.epd(c.fen())].cp)<60)});

test('e-beschleunigter-drache: Sprechtext ohne Notation und ohne Wörter über Film, App oder Buch',()=>{
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}
 assert.doesNotMatch(T.join(' '),/Film|\bApp\b|\bBuch\b|Hier endet|Video|\d+ (Prozent|Mal)\b/)});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-beschleunigter-drache: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// Einstieg: die Stellung aus der Falle, die Schwarz im Hauptweg stellt (Bauer nach g5 als Köder, der Läufer zieht nach g3, der Bauer nach h4 sperrt ihn ein).
// Nicht plan.fallen: dort ist die schwarze Falle laut Plan nicht gesund (Abweichung, wiring). Ab R3 muss die Falle stellen in genau dieser Stellung enden.
test('e-beschleunigter-drache: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],c=new Chess();for(const m of T0.s.split(' '))c.move(m);
 assert.deepEqual(c.history().slice(-3),['g5','Bg3','h4']);assert.equal(c.turn(),'w');
 assert.ok(T0.s.startsWith(plan.hauptfolge.z.split(' ').slice(0,22).join(' ')+' Bg3'),'Hauptweg bis zum Bauern nach g5');
 assert.ok(W.k[Ku.epd(c.fen())].cp<=-300,'Schwarz steht klar besser');
 // kein Feld für den Läufer: f4 deckt der Bauer g5, f2 und h2 sind eigene Bauern
 for(const m of c.moves({verbose:true}).filter(m=>m.from=='g3'))assert.ok(m.to=='h4'||m.to=='f4',m.san);
 assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz, also du\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

test('e-beschleunigter-drache: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});
