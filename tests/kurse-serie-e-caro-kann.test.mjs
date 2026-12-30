// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-caro-kann nach der Form von e-italienisch, aus Sicht von Schwarz. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke). Der Kurs entsteht in Runden (Plan im Statusbericht lanes/status/kb.md, „KB.5 Schritt 3“):
// solange er nicht ganz ist, sind nur die Meldungen in UNFERTIG erlaubt; mit dem letzten Teil wird die Liste leer.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-caro-kann.json'),W=lies('kurse/e-caro-kann.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-caro-kann');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});

// R3: Hauptfilm bis 30...b6 (Etappen ab Zug 21) und Schluss; offen sind Vertiefungen, Fallen, Partie, Tafeln, Übungen (R4, R5)
const UNFERTIG={fehler:[],
 hinweise:['Merkspruch e-caro-kann fehlt in kurse/merksprueche.json','keine Falle, die die Seite des Kurses stellt','keine Falle, in die die Seite des Kurses tappen kann',
  'kein Verweis auf ein Muster','kein Statistik-Schritt {stat}','keine belegte Partie in quellen']};

test('e-caro-kann: Prüfung mit Werten und Buch, nur die Meldungen des unfertigen Kurses',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),UNFERTIG.fehler);
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}),UNFERTIG.hinweise);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'b');assert.equal(K.gruppe,'Caro-Kann (Schwarz)');assert.equal(K.merksatz,'e-caro-kann');
 // Musterkurse m-f7-f2 und m-opfer-e6-f7 gibt es noch nicht: kein Verweis
 assert.ok(!/m-f7-f2|m-opfer/.test(JSON.stringify(K)))});

test('e-caro-kann: Hauptfilm folgt der Hauptfolge von ke, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h,film=haupt.filter(b=>b.zug);
 assert.ok(film.length>=11);assert.deepEqual(film.map(b=>b.zug.san),z.slice(0,film.length));
 assert.equal(film.map(b=>b.hk).join(''),h.slice(0,film.length))});

test('e-caro-kann: jede Frage aus Sicht von Schwarz, nennt die Lage, Fehlzüge mit Widerlegung',()=>{
 assert.ok(fragen.length>=4);assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'b');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}
 // Kernideen: c6, d5, der Läufer nach f5 vor e6, der Tausch auf d3, der Hebel c5, Bauer zurück mit dem Springer, h5 gegen h4, der Springer schlägt auf c3
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(0,8).map(b=>b.frage.m),['c6','d5','Bf5','Bxd3','c5','Nxc5','h5','Nxc3']);
 // Plan-Frage 2 (Rückschlag auf e4, Fehlzug Dame nach b6) bewusst nur als Schritt: Pflicht-Rückschlag, keine verlockende Fehlantwort
 const p2=plan.fragen.find(f=>f.nr==2);assert.ok(!fragen.some(b=>Ku.epd(b.fen)==p2.epd));assert.ok(haupt.some(b=>b.zug?.san==p2.m&&Ku.epd(b.zug.before)==p2.epd));
 // Bauer zurück: der Läufer schlägt falsch, der Bauer nach b4 gabelt Dame und Läufer
 // Etappe ab Zug 21: der Turm dringt nach c3 ein; nach c5 gabelt der Springer auf b7, das Schach auf c1 kostet den Turm
 const fr=fragen.find(b=>b.frage.m=='Rc3');assert.equal(fr.frage.hk,'E');assert.deepEqual(Object.keys(fr.frage.w).sort(),['Rc1+','Rc5']);
 for(const s of['Rc5','Rc1+']){const c=new Chess(fr.fen);c.move(s);assert.ok(W.k[Ku.epd(c.fen())].cp>=300,s+' verliert Material')}
 const film=haupt.filter(b=>b.zug);assert.equal(film.at(-1).zug.san,'b6');assert.equal(film.length,60);
 const fc5=fragen.find(b=>b.frage.m=='Nxc5');assert.deepEqual(Object.keys(fc5.frage.w),['Bxc5']);const nb=new Chess(fc5.fen);nb.move('Bxc5');assert.ok(W.k[Ku.epd(nb.fen())].cp>=300,'Weiß gewinnt eine Figur')});

test('e-caro-kann: Sprechtext ohne Notation und ohne Wörter über Film, App oder Buch',()=>{
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}
 assert.doesNotMatch(T.join(' '),/Film|\bApp\b|\bBuch\b|Hier endet|Video|\d+ (Prozent|Mal)\b/)});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-caro-kann: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// Einstieg wie bei e-italienisch: die Stellung aus der Falle (Springer schlägt auf f7, König schlägt zurück), Frage 'Wer steht besser?', dann die Grundstellung
test('e-caro-kann: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],c=new Chess();for(const m of T0.s.split(' '))c.move(m);
 assert.equal(c.history().at(-1),'Kxf7');assert.equal(c.history().at(-2),'Nxf7');assert.equal(c.turn(),'w');
 // Falle aus dem Plan: Weiß schlägt nach dem Bauern h6 auf f7
 const pf=plan.fallen.find(f=>f.seite=='b');assert.equal(pf.fehler,'Nxf7');assert.ok(T0.s.startsWith(pf.z.join(' ')+' h6 Nxf7'));
 assert.ok(W.k[Ku.epd(c.fen())].cp<=-150,'Schwarz steht klar besser');
 assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz, also du\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

test('e-caro-kann: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});
