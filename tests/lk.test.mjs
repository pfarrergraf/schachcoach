// LK: Lektionssätze, die auf dem Brett nicht stimmten (Befund GL). Je Befund wird die behauptete Beziehung geprüft.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
const san=x=>typeof x==='string'?x:Array.isArray(x)?x[0]:x.m;
// Stellung nach dem Zug m der Runde (r: 'main' oder Index in alt) und der zugehörige Lektionseintrag.
const nach=(id,r,m)=>{
 const L=LESSONS.find(l=>l.id===id),z=r==='main'?L.line:L.line.slice(0,L.alt[r].at).concat(L.alt[r].line);
 const c=new Chess();
 for(const x of z){c.move(san(x));if(san(x)===m&&typeof x==='object'&&!Array.isArray(x))return{c,x};}
 throw new Error(id+': '+m+' nicht gefunden');
};
const angreifer=(c,feld,farbe)=>c.attackers(feld,farbe).sort();

test('LK.1 london-main, zweite Runde nach O-O: Se5 greift c6 an, nicht c5',()=>{
 const {c,x}=nach('london-main',0,'O-O');
 assert.equal(c.get('c6')?.type,'p');assert.equal(c.get('c5')?.type,'p');
 const s=new Chess(c.fen());s.setTurn('w');s.move('Ne5');
 assert.ok(s.attackers('c6','w').includes('e5'));
 assert.ok(!s.attackers('c5','w').includes('e5'));
 assert.match(x.t,/Se5/);assert.match(x.t,/c6/);assert.doesNotMatch(x.t,/c5/);
});

test('LK.1 london-main, dritte Runde nach Dh5: f7 ist angegriffen, aber gedeckt, also hängt es nicht',()=>{
 const {c,x}=nach('london-main',1,'Qh5');
 assert.deepEqual(angreifer(c,'f7','w'),['e5','h5']);
 assert.deepEqual(angreifer(c,'f7','b'),['f8','g8']);
 assert.doesNotMatch(x.t,/hängt/);assert.match(x.t,/Dame und Springer f7 an/);
});

test('LK.2 caro-vorstoss-schwarz, Text zu ...c6: d7 versperrt die Diagonale c8–h3 noch, erst nach ...d5 ist sie offen',()=>{
 const {c,x}=nach('caro-vorstoss-schwarz','main','c6');
 assert.equal(c.get('d7')?.type,'p');
 const s=new Chess(c.fen());s.setTurn('b');
 assert.equal(s.moves({square:'c8'}).length,0);
 assert.doesNotMatch(x.t,/bleibt die Diagonale/);assert.match(x.t,/Sobald der Bauer d7 nach d5 zieht/);
 const {c:d}=nach('caro-vorstoss-schwarz','main','d5');
 for(const f of ['d7','e6','f5','g4','h3'])assert.ok(!d.get(f),f);
});

test('LK.2 caro-vorstoss-schwarz, Runde mit ...Sge7: Lf8 kommt erst nach dem Wegzug von Se7 heraus, d6 deckt e5',()=>{
 const L=LESSONS.find(l=>l.id==='caro-vorstoss-schwarz');
 const {c,x}=nach('caro-vorstoss-schwarz',2,'Nge7');
 const s=new Chess(c.fen());s.setTurn('b');
 assert.equal(s.moves({square:'f8'}).length,0);
 assert.ok(c.attackers('d6','w').includes('e5'));
 assert.equal(c.get('f5')?.type,'b');
 for(const t of [x.q,x.t,L.alt[2].end])assert.doesNotMatch(t,/nach b4 oder d6|Ld6|Sf5/);
 // Nach dem Wegzug des Springers (…Sg6) kann der Läufer nach e7 und b4.
 s.move('Ng6');s.setTurn('b');
 const z=s.moves({square:'f8'});assert.ok(z.includes('Be7')&&z.includes('Bb4'));
 assert.match(x.t,/Erst wenn er weiterzieht/);assert.match(L.alt[2].end,/Bauer e5/);
});

test('LK.2 caro-vorstoss-schwarz, Tipp zu ...Da6: a6 liegt nicht auf der Diagonale a5–e1, sondern gegenüber der Dame d3',()=>{
 const {c,x}=nach('caro-vorstoss-schwarz',0,'Qa6');
 assert.equal(c.get('d3')?.type,'q');
 assert.ok(c.attackers('d3','b').includes('a6'));
 assert.doesNotMatch(x.h,/bleibt auf der Diagonale/);
});

test('LK.3 evans-main, Db3: Batterie hinter dem Läufer c4, kein doppelter Angriff auf f7',()=>{
 const L=LESSONS.find(l=>l.id==='evans-main');
 const {c,x}=nach('evans-main','main','Qb3');
 assert.deepEqual(angreifer(c,'f7','w'),['c4']);
 const s=new Chess(c.fen());s.remove('c4');
 assert.ok(s.attackers('f7','w').includes('b3'));
 // Schlägt der Läufer auf f7, deckt ihn die Dame.
 const b=new Chess(c.fen());b.setTurn('w');b.move('Bxf7+');
 assert.ok(b.attackers('f7','w').includes('b3'));
 for(const t of [x.q,x.h,x.t])assert.doesNotMatch(t,/Doppelte|gemeinsam/);
 assert.match(x.t,/Batterie/);
 // Auch der früher erlaubte Zug Db3 (statt O-O) steht hinter dem Läufer, nicht direkt gegen f7.
 const o=L.line.find(y=>y.m==='O-O'&&y.ok?.Qb3);
 assert.doesNotMatch(o.ok.Qb3,/direkt/);
 const {c:v}=nach('evans-main','main','O-O');v.undo();v.move('Qb3');
 assert.deepEqual(angreifer(v,'f7','w'),['c4']);
});

test('LK.3 evans-main, zweite Runde mit Db3: d5 versperrt die Diagonale, f7 ist nicht angegriffen, der Läufer b4 hängt',()=>{
 const L=LESSONS.find(l=>l.id==='evans-main');
 const {c,x}=nach('evans-main',0,'Qb3');
 assert.deepEqual(angreifer(c,'f7','w'),[]);
 assert.equal(c.get('d5')?.color,'w');assert.equal(c.get('d5')?.type,'p');
 assert.ok(c.attackers('b4','w').includes('b3'));
 assert.deepEqual(c.attackers('b4','b'),[]);
 for(const t of [x.q,x.h,x.t,L.alt[0].end])assert.doesNotMatch(t,/f7 an|Druck auf f7|Doppelte/);
 // Nach einem Rückzug öffnet d6 die Diagonale c4–f7.
 const s=new Chess(c.fen());s.move('Ba5');s.move('d6');
 assert.ok(s.attackers('f7','w').includes('c4'));
 assert.match(x.t,/d6/);
 // Die Frage hat genau eine Antwort: Nur nach Db3 greift dieselbe Figur b4 an und deckt c4.
 c.undo();const fen=c.fen();
 const treffer=c.moves({verbose:true}).filter(m=>{const t=new Chess(fen);t.move(m.san);
  return t.attackers('b4','w').includes(m.to)&&t.attackers('c4','w').includes(m.to);}).map(m=>m.san);
 assert.deepEqual(treffer,['Qb3']);
 assert.match(x.q,/deckt zugleich deinen Läufer c4/);
});
