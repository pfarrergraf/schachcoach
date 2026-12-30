// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-slawisch nach der Form von e-beschleunigter-drache, aus Sicht von Schwarz. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke). Der Kurs entsteht in Runden (Plan im Statusbericht lanes/status/kb.md, „KB.5 Schritt 5“):
// solange er nicht ganz ist, sind nur die Meldungen in UNFERTIG erlaubt; mit dem letzten Teil wird die Liste leer.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-slawisch.json'),W=lies('kurse/e-slawisch.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-slawisch');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});
const nach=(fen,z)=>{const c=new Chess(fen);for(const m of z.split(' '))c.move(m);return c};

// R2: Teile 1 bis 4 (Einstieg, Antwort auf das Damengambit, erst der Springer, Schlagen auf c4); der Hauptfilm endet nach dem Schlagen auf c4
const UNFERTIG={fehler:['Hauptfilm endet vor Zug 30 ohne Matt (Zug 5)'],
 hinweise:['Merkspruch e-slawisch fehlt in kurse/merksprueche.json','keine Falle, die die Seite des Kurses stellt','keine Falle, in die die Seite des Kurses tappen kann',
  'kein Verweis auf ein Muster','kein Statistik-Schritt {stat}','keine belegte Partie in quellen']};

test('e-slawisch: Prüfung mit Werten und Buch, nur die Meldungen des unfertigen Kurses',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),UNFERTIG.fehler);
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}),UNFERTIG.hinweise);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'b');assert.equal(K.gruppe,'Slawisch (Schwarz)');assert.equal(K.merksatz,'e-slawisch');assert.equal(K.rang,plan.rang)});

test('e-slawisch: Hauptfilm folgt der Hauptfolge von ke, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h,film=haupt.filter(b=>b.zug);
 assert.ok(film.length>=8);assert.deepEqual(film.map(b=>b.zug.san),z.slice(0,film.length));
 assert.equal(film.map(b=>b.hk).join(''),h.slice(0,film.length));
 // der Kern (nach dem Bauern nach c6) liegt im Hauptfilm
 assert.ok(haupt.some(b=>b.zug&&Ku.epd(b.fen)==plan.kern))});

test('e-slawisch: jede Frage aus Sicht von Schwarz, nennt die Lage, Fehlzüge mit Widerlegung',()=>{
 assert.ok(fragen.length>=3);assert.ok(fragen.filter(b=>b.frage.karte).length>=3);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'b');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}
 // Kernideen der ersten Teile: c6 deckt d5, erst der Springer, dann auf c4 schlagen
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(0,3).map(b=>b.frage.m),['c6','Nf6','dxc4']);
 // ok-Züge sind laut Stockfish gleich gut (höchstens 0,3 Bauern schlechter als der Kurszug)
 for(const b of fragen){const gut=W.k[Ku.epd(nach(b.fen,b.frage.m).fen())].cp;
  for(const s of Object.keys(b.frage.ok||{}))assert.ok(W.k[Ku.epd(nach(b.fen,s).fen())].cp-gut<=30,`${b.frage.m}: ok ${s}`)}
 // der Läufer zu früh heraus: nach f5 fehlt die Deckung von b7, nach dem Tausch auf d5 greift die Dame b7 und d5 an
 const nf6=fragen.find(b=>b.frage.m=='Nf6');assert.deepEqual(Object.keys(nf6.frage.w),['Bf5']);
 const c=nach(nf6.fen,'Bf5 '+nf6.frage.w.Bf5[1]);
 for(const f of['b7','d5'])assert.ok(c.attackers(f,'w').some(x=>c.get(x).type=='q'),'Dame greift '+f+' an');
 assert.ok(!c.isAttacked('b7','b'),'b7 ungedeckt');
 assert.ok(W.k[Ku.epd(nach(nf6.fen,'Bf5').fen())].cp>=60,'Läufer nach f5: Weiß besser');
 // nach dem Springer nach c3: beide Läuferzüge kosten Zeit oder b7, verlieren aber kein Material (darum kein ?? in den Texten)
 const dx=fragen.find(b=>b.frage.m=='dxc4');assert.deepEqual(Object.keys(dx.frage.w).sort(),['Bf5','Bg4']);
 assert.ok(nach(dx.fen,'Bg4 Ne5').attackers('g4','w').includes('e5'),'Springer greift den Läufer an');
 for(const s of['Bg4','Bf5']){const v=W.k[Ku.epd(nach(dx.fen,s).fen())].cp;assert.ok(v>=30&&v<200,s)}});

test('e-slawisch: Sprechtext ohne Notation und ohne Wörter über Film, App oder Buch',()=>{
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}
 assert.doesNotMatch(T.join(' '),/Film|\bApp\b|\bBuch\b|Hier endet|Video|\d+ (Prozent|Mal)\b/)});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-slawisch: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// Einstieg: die Stellung aus der Falle, die Schwarz im Hauptweg stellt (Bauer nach b5 als Köder, der Läufer schlägt auf c4, der Bauer schlägt zurück, die Dame kommt nach a4).
// Nicht plan.fallen: dort ist die schwarze Falle laut Plan nicht gesund (Abweichung, wiring). Ab R3 muss die Falle stellen in genau dieser Stellung enden.
// Die Dame auf a4 gibt kein Schach (der Bauer c6 sperrt die Diagonale), sie greift c4 und c6 an.
test('e-slawisch: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],c=new Chess();for(const m of T0.s.split(' '))c.move(m);
 assert.deepEqual(c.history().slice(-3),['Bxc4','bxc4','Qa4']);assert.equal(c.turn(),'b');assert.equal(c.inCheck(),false);
 assert.ok(T0.s.startsWith(plan.hauptfolge.z.split(' ').slice(0,10).join(' ')+' Bxc4'),'Hauptweg bis zum Bauern nach b5');
 assert.ok(W.k[Ku.epd(c.fen())].cp<=-300,'Schwarz steht klar besser');
 for(const f of['c4','c6'])assert.ok(c.attackers(f,'w').includes('a4'),'Dame greift '+f+' an');
 // Material: Schwarz hat einen Läufer mehr, die Bauern sind gleich viele
 const zahl=(t,f)=>c.board().flat().filter(x=>x&&x.type==t&&x.color==f).length;
 assert.equal(zahl('b','b')-zahl('b','w'),1);assert.equal(zahl('p','b'),zahl('p','w'));
 assert.doesNotMatch(T0.z.map(z=>z[1]).join(' '),/Schach/);
 assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz, also du\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

test('e-slawisch: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});
