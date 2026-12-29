// CO.12: Was der Gegner vorhat – absicht.json (Schlüssel EPD) für die 60 wahrscheinlichsten benannten Stellungen ohne Satz.
// Jeder Satz am Brett geprüft: genannte Figuren auf ihrem Feld, genannte Züge des Gegners der Reihe nach legal (eigene Züge dazwischen
// übersprungen: Zugseite getauscht), jedes genannte Feld in einer Prüfung; kein Satz nennt den erwarteten Zug. Keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {de} from '../explain.js';
import {abdeckung} from '../tools/co-absicht.mjs';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=lies('repertoire.json'),BG=lies('begleiter.json'),A=lies('absicht.json');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))assert.ok(c.move(x),s+': '+x);return c.fen()};

// Ziel, eingefroren vor CO.12 (`node tools/co-absicht.mjs 60`, 14/390, gewichtet 2,2 %): Pfade je System, wahrscheinlichste zuerst
const ZIEL={
 london:['d4 d5','d4 d5 Bf4 Nc6','d4 d5 Bf4 Nf6','d4 Nf6','d4 e6','d4 e5','d4 d5 Bf4 Bf5','d4 g6','d4 c6','d4 Nf6 Bf4 g6','d4 d6','d4 c5'],
 caro:['e4','e4 c6 d4','e4 c6 Nf3','e4 c6 d4 d5 e5','e4 c6 Nf3 d5 exd5 cxd5 Ne5','e4 c6 Bc4','e4 c6 d4 d5 exd5','e4 c6 Nc3','e4 c6 d4 d5 Nc3 dxe4 Nxe4'],
 slav:['d4','d4 d5 c4','d4 d5 Bf4','d4 d5 Nf3','d4 d5 c4 c6 Nc3'],
 ital:['e4 e5','e4 e5 Nf3 Nc6','e4 c5','e4 e5 Nf3 Nc6 Bc4 Nf6','e4 d5','e4 e5 Nf3 Nc6 Bc4 Bc5','e4 e6','e4 c6','e4 d5 exd5 Qxd5','e4 e5 Nf3 d6',
  'e4 e5 Nf3 Nc6 Bc4 h6','e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5','e4 e5 Nf3 Nf6','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6','e4 c5 c3 Nc6','e4 c6 d4 d5 e5 Bf5',
  'e4 e6 d4 d5 e5 c5','e4 d6','e4 e5 Nf3 d6 d4 exd4','e4 d5 exd5 Qxd5 Nc3 Qa5','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6','e4 d5 exd5 Qxd5 Nc3 Qd8','e4 g6'],
 bdrachen:['e4 c5 Nf3','e4 c5 Bc4','e4 c5 Nf3 Nc6 d4','e4 c5 Nf3 Nc6 Bc4','e4 c5 d4','e4 c5 Nc3','e4 c5 Nf3 Nc6 Bb5','e4 c5 c3',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nxc6','e4 c5 Nf3 Nc6 Nc3','e4 c5 Nf3 Nc6 c3']};
const FERTIG=['london','caro','slav','ital','bdrachen'];

// Prüfeintrag je Pfad: wege = Züge des Gegners (englisch), der Reihe nach legal; jeder Zug „...X“ im Satz steht in einem Weg.
// felder = alle Felder des Satzes außerhalb der Züge; pruef(st) prüft sie am Brett (st(weg) = Stellung nach den Zügen des Weges).
// Regel: jede Behauptung gilt in st(weg), also ohne einen eigenen Zug; ein Ziel („gegen b2“, „zielt auf c2“) heißt angegriffen und
// schwach (nicht von einer passenden Figur gedeckt bzw. öfter angegriffen als gedeckt), sonst setzte der Satz den eigenen Zug voraus.
const schwach=(c,f,geg)=>{const ich=geg=='w'?'b':'w';return deck(c,f,geg).length>deck(c,f,ich).length};
const deck=(c,f,w)=>c.attackers(f,w);
const PRUEF={
 'd4 d5':{wege:[['Nf6','e6','c5']],felder:['d5','e4','d4'],pruef:st=>{const c=st([]);assert.ok(deck(c,'e4','b').includes('d5'));
  assert.ok(deck(st(['Nf6','e6','c5']),'d4','b').includes('c5'))}},
 'd4 d5 Bf4 Nc6':{wege:[['Bf5','Nf6','e6','Nb4']],felder:['c6','c2'],pruef:st=>{const c=st([]);assert.equal(c.get('c7')?.type,'p');
  const d=st(['Bf5','Nf6','e6','Nb4']);assert.ok(deck(d,'c2','b').includes('b4'));assert.ok(schwach(d,'c2','b'),'c2 öfter angegriffen als gedeckt')}},
 'd4 d5 Bf4 Nf6':{wege:[['c5','Nc6','Qb6']],felder:['d4','b2','f4'],pruef:st=>{const c=st(['c5','Nc6','Qb6']);
  for(const f of ['c5','c6'])assert.ok(deck(c,'d4','b').includes(f),f);assert.ok(deck(c,'b2','b').includes('b6'));assert.ok(schwach(c,'b2','b'));
  assert.deepEqual(deck(c,'b2','w').filter(f=>c.get(f).type=='b'),[]);assert.equal(c.get('c1'),undefined)}},
 'd4 Nf6':{wege:[['d5'],['g6','Bg7','d6','e5']],felder:['d4'],pruef:st=>assert.ok(deck(st(['g6','Bg7','d6','e5']),'d4','b').includes('e5'))},
 'd4 e6':{wege:[['d5','c5'],['b6','Bb7']],felder:['f8','d4','e4'],pruef:st=>{assert.equal(st([]).get('e7'),undefined);
  assert.ok(deck(st(['d5','c5']),'d4','b').includes('c5'));assert.ok(deck(st(['b6','Bb7']),'e4','b').includes('b7'))}},
 'd4 e5':{wege:[['Nc6','Bc5']],felder:['e5','d4'],pruef:st=>{assert.ok(deck(st([]),'d4','b').includes('e5'));
  const c=st(['Nc6','Bc5']);for(const f of ['c6','c5'])assert.ok(deck(c,'d4','b').includes(f),f)}},
 'd4 d5 Bf4 Bf5':{wege:[['e6','Nf6','c5','Nc6','Qb6']],felder:['b2'],pruef:st=>{const c=st([]);
  for(const [a,b] of [['f4','f5'],['d4','d5']])assert.deepEqual([c.get(a)?.type,c.get(b)?.type],[c.get(b)?.type,c.get(a)?.type]);// spiegelbildlich
  const d=st(['e6','Nf6','c5','Nc6','Qb6']);assert.ok(deck(d,'b2','b').includes('b6'));assert.ok(schwach(d,'b2','b'))}},
 'd4 g6':{wege:[['Bg7','d6','e5'],['c5']],felder:[],pruef:st=>{assert.ok(deck(st(['Bg7']),'d4','b').includes('g7'));// lange Diagonale bis d4
  assert.ok(deck(st(['Bg7','d6','e5']),'d4','b').includes('e5'));assert.ok(deck(st(['c5']),'d4','b').includes('c5'))}},
 'd4 c6':{wege:[['d5','Bf5','e6'],['d5','Bg4','e6']],felder:['c8'],pruef:st=>{assert.equal(st([]).get('c8')?.type,'b');
  // erst ...d5 öffnet dem Läufer den Weg nach f5 und g4; nach ...d5 und ...e6 wäre er eingesperrt, darum vorher
  const lz=c=>tausch(c).moves({square:'c8'});for(const m of ['Bf5','Bg4'])assert.ok(lz(st(['d5'])).includes(m),m);
  assert.ok(!lz(st(['d5','e6'])).some(m=>/f5|g4/.test(m)))}},
 'd4 Nf6 Bf4 g6':{wege:[['Bg7','O-O','d6','e5'],['Nh5']],felder:['d4','f4'],pruef:st=>{
  assert.ok(deck(st(['Bg7','O-O','d6','e5']),'d4','b').includes('e5'));assert.ok(deck(st(['Nh5']),'f4','b').includes('h5'))}},
 'd4 d6':{wege:[['e5'],['Nf6','Nbd7','e5'],['g6','Bg7']],felder:['d4'],pruef:st=>{assert.ok(deck(st(['e5']),'d4','b').includes('e5'));
  assert.ok(deck(st(['Nf6','Nbd7','e5']),'e5','b').includes('d7'))}},
 'd4 c5':{wege:[['cxd4']],felder:['c5','d4'],pruef:st=>{assert.ok(deck(st([]),'d4','b').includes('c5'));
  const c=st(['cxd4']);assert.ok(!'12345678'.split('').some(r=>c.get('c'+r)?.type=='p'&&c.get('c'+r)?.color=='b'),'c-Linie halboffen')}},
 // Caro-Kann: Gegner ist Weiß, Züge ohne Punkte
 'e4':{wege:[['d4']],felder:['e4','f1'],pruef:st=>{const c=tausch(st([]));assert.ok(c.moves({square:'d1'}).includes('Qh5'),'Dame frei');
  assert.ok(c.moves({square:'f1'}).includes('Ba6'),'Läufer frei');const d=st(['d4']);for(const f of ['d4','e4'])assert.equal(d.get(f)?.type,'p',f)}},
 'e4 c6 d4':{wege:[['Nc3','Nf3','Bd3']],felder:['d4','e4'],pruef:st=>{const c=st([]);for(const f of ['d4','e4'])assert.deepEqual(c.get(f),{type:'p',color:'w'},f)}},
 'e4 c6 Nf3':{wege:[['d4'],['d3'],['Nc3']],felder:['f3'],pruef:st=>assert.deepEqual(st([]).get('d2'),{type:'p',color:'w'})},
 'e4 c6 d4 d5 e5':{wege:[['Nf3','c3']],felder:['d4','e5','f6','g8'],pruef:st=>{assert.ok(deck(st([]),'f6','w').includes('e5'));
  const d=st(['Nf3','c3']);for(const f of ['c3','f3'])assert.ok(deck(d,'d4','w').includes(f),'d4 '+f);
  for(const f of ['d4','f3'])assert.ok(deck(d,'e5','w').includes(f),'e5 '+f)}},
 'e4 c6 Nf3 d5 exd5 cxd5 Ne5':{wege:[['Qh5'],['Qf3'],['Bb5']],felder:['e5','f7'],pruef:st=>{assert.ok(deck(st([]),'f7','w').includes('e5'));
  for(const q of ['Qh5','Qf3']){const c=st([q]);assert.ok(schwach(c,'f7','w'),q+': f7 öfter angegriffen als gedeckt')}
  assert.ok(st(['Bb5']).inCheck(),'Lb5+')}},
 'e4 c6 Bc4':{wege:[['Qh5'],['Qf3']],felder:['c4','f7'],pruef:st=>{const c=st([]);assert.deepEqual(deck(c,'f7','w'),['c4']);
  assert.deepEqual(deck(c,'f7','b'),['e8']);for(const q of ['Qh5','Qf3'])assert.deepEqual(deck(st([q]),'f7','w').sort(),['c4',q.slice(1)].sort(),q)}},
 'e4 c6 d4 d5 exd5':{wege:[['Nf3','Nc3','Bd3']],felder:[],pruef:st=>{const c=st([]);assert.ok(!'12345678'.split('').some(r=>c.get('e'+r)?.type=='p'&&c.get('e'+r)?.color=='w'),'kein weißer e-Bauer');
  assert.deepEqual(c.get('e7'),{type:'p',color:'b'},'e-Linie halboffen für Weiß')}},
 'e4 c6 Nc3':{wege:[['Nf3'],['d4']],felder:['c3'],pruef:st=>assert.deepEqual(st([]).get('d2'),{type:'p',color:'w'})},
 'e4 c6 d4 d5 Nc3 dxe4 Nxe4':{wege:[['Nf3','Bd3'],['Nf3','Bc4']],felder:['d4','e4'],pruef:st=>{
  const c=st([]);assert.equal(c.get('e4')?.color,'w');for(const f of ['f1','g1'])assert.ok(c.get(f),f+' noch nicht entwickelt')}},
 // Slawisch: Gegner ist Weiß, Züge ohne Punkte
 'd4':{wege:[['c4'],['Bf4'],['Nf3']],felder:['d4','e5','c5','c1'],pruef:st=>{const c=st([]);for(const f of ['e5','c5'])assert.ok(deck(c,f,'w').includes('d4'),f);
  assert.ok(tausch(c).moves({square:'c1'}).includes('Bf4'),'Läufer c1 frei')}},
 'd4 d5 c4':{wege:[['cxd5'],['Nc3']],felder:['c4','d5'],pruef:st=>{assert.ok(deck(st([]),'d5','w').includes('c4'));
  const c=st(['cxd5']);assert.ok(!'12345678'.split('').some(r=>c.get('c'+r)?.type=='p'&&c.get('c'+r)?.color=='w'),'Flügelbauer weg, d5 weiß');
  assert.deepEqual(c.get('d5'),{type:'p',color:'w'})}},
 'd4 d5 Bf4':{wege:[['e3','Nf3']],felder:['f4'],pruef:st=>{assert.deepEqual(st([]).get('f4'),{type:'b',color:'w'});
  // e3 schließt die Diagonale c1–h6: ein Läufer auf c1 käme nur noch nach d2; der Läufer f4 bleibt beweglich
  const c=st(['e3']),d=new Chess(c.fen());d.remove('f4');d.put({type:'b',color:'w'},'c1');assert.deepEqual(tausch(d).moves({square:'c1'}),['Bd2']);
  assert.ok(tausch(st(['e3','Nf3'])).moves({square:'f4'}).length>3)}},
 'd4 d5 Nf3':{wege:[['e3'],['Bf4'],['c4']],felder:['f3','d4','e5'],pruef:st=>{const c=st([]);for(const f of ['d4','e5'])assert.ok(deck(c,f,'w').includes('f3'),f)}},
 'd4 d5 c4 c6 Nc3':{wege:[['Nf3']],felder:['c3','c4','d5','e4'],pruef:st=>{const c=st([]);assert.deepEqual(deck(c,'d5','w').sort(),['c3','c4']);
  assert.ok(deck(c,'e4','w').includes('c3'))}},
 // Italienisch: Gegner ist Schwarz, Züge mit „...“
 'e4 e5':{wege:[['Nc6','Bc5'],['Nc6','Nf6']],felder:['e5','f8'],pruef:st=>{const c=st([]);assert.deepEqual(c.get('e5'),{type:'p',color:'b'});
  const t=tausch(c);assert.ok(t.moves({square:'d8'}).includes('Qh4'),'Dame frei');assert.ok(t.moves({square:'f8'}).includes('Bc5'),'Läufer frei')}},
 'e4 e5 Nf3 Nc6':{wege:[['Nf6','Bc5','O-O']],felder:['c6','e5','f3'],pruef:st=>{const c=st([]);assert.ok(deck(c,'e5','w').includes('f3'));
  assert.ok(deck(c,'e5','b').includes('c6'));assert.equal(st(['Nf6','Bc5','O-O']).get('g8')?.type,'k')}},
 'e4 c5':{wege:[['Nc6'],['d6'],['e6']],felder:[],pruef:st=>{const c=st([]);// nicht symmetrisch: Flügelbauer c5 statt e5
  assert.deepEqual(c.get('c5'),{type:'p',color:'b'});assert.equal(c.get('e5'),undefined);assert.deepEqual(c.get('e7'),{type:'p',color:'b'})}},
 'e4 e5 Nf3 Nc6 Bc4 Nf6':{wege:[['Bc5','O-O'],['d5']],felder:[],pruef:st=>{const c=st([]);for(const f of ['b8','g8'])assert.equal(c.get(f),undefined,f);
  assert.equal(st(['Bc5','O-O']).get('g8')?.type,'k');assert.ok(deck(st(['d5']),'e4','b').includes('d5'),'...d5 greift die Mitte an')}},
 'e4 d5':{wege:[],felder:['e4','c8','h3'],pruef:st=>{const c=st([]);assert.ok(deck(c,'e4','b').includes('d5'));
  assert.ok(tausch(c).moves({square:'c8'}).includes('Bh3'),'Diagonale c8–h3 frei')}},
 'e4 e5 Nf3 Nc6 Bc4 Bc5':{wege:[['Nf6','O-O'],['d6']],felder:['c5','f2'],pruef:st=>{const c=st([]);assert.ok(deck(c,'f2','b').includes('c5'));
  assert.deepEqual([c.get('c4'),c.get('c5')],[{type:'b',color:'w'},{type:'b',color:'b'}],'spiegelbildlich')}},
 'e4 e6':{wege:[['d5']],felder:['e4','c8','e6','d7'],pruef:st=>{const d=st(['d5']);assert.ok(deck(d,'e4','b').includes('d5'));
  assert.deepEqual(tausch(d).moves({square:'c8'}),['Bd7'])}},
 'e4 c6':{wege:[['d5']],felder:['c6','c8','f5','g4'],pruef:st=>{const d=st(['d5']);assert.ok(deck(d,'d5','b').includes('c6'));
  for(const m of ['Bf5','Bg4'])assert.ok(tausch(d).moves({square:'c8'}).includes(m),m)}},
 'e4 d5 exd5 Qxd5':{wege:[['Nf6','Bf5','c6','e6']],felder:['d5'],pruef:st=>{assert.deepEqual(st([]).get('d5'),{type:'q',color:'b'});
  // fest: der Läufer steht vor der Kette c6–e6, nicht hinter ihr eingesperrt
  const d=st(['Nf6','Bf5','c6','e6']);assert.equal(d.get('f5')?.type,'b');assert.ok(deck(d,'d5','b').includes('c6')&&deck(d,'d5','b').includes('e6'))}},
 'e4 e5 Nf3 d6':{wege:[['Bg4']],felder:['d6','e5','f8','e7','f3'],pruef:st=>{const c=st([]);assert.ok(deck(c,'e5','b').includes('d6'));
  assert.deepEqual(tausch(c).moves({square:'f8'}),['Be7']);const d=st(['Bg4']);assert.ok(deck(d,'f3','b').includes('g4'));
  assert.equal(d.get('e2'),undefined);assert.deepEqual(d.get('d1'),{type:'q',color:'w'},'Fesselung an die Dame')}},
 'e4 e5 Nf3 Nc6 Bc4 h6':{wege:[['Nf6'],['Bc5']],felder:['h6','f3','g5'],pruef:st=>{const c=st([]);assert.ok(deck(c,'g5','b').includes('h6'));
  assert.ok(c.moves({square:'f3'}).includes('Ng5'),'g5 im Weg des Springers')}},
 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5':{wege:[['O-O','d6','a6']],felder:['c5','f6','a7'],pruef:st=>{const c=st([]);
  for(const [a,b] of [['c4','c5'],['f3','f6']])assert.equal(c.get(a)?.type,c.get(b)?.type,a+'/'+b);
  assert.ok(tausch(st(['O-O','d6','a6'])).moves({square:'c5'}).includes('Ba7'),'Rückzug a7')}},
 'e4 e5 Nf3 Nf6':{wege:[],felder:['f6','e4'],pruef:st=>assert.ok(deck(st([]),'e4','b').includes('f6'))},
 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6':{wege:[['O-O'],['d6']],felder:['f6','c5'],pruef:st=>{const c=st([]);
  assert.deepEqual([c.get('f6'),c.get('c5')],[{type:'n',color:'b'},{type:'b',color:'b'}])}},
 'e4 c5 c3 Nc6':{wege:[['e6'],['d6'],['g6']],felder:['c6'],pruef:st=>{const c=st([]);// in der Mitte noch nichts festgelegt
  for(const f of ['d7','e7','g7'])assert.deepEqual(c.get(f),{type:'p',color:'b'},f)}},
 'e4 c6 d4 d5 e5 Bf5':{wege:[['e6','c5']],felder:['f5','d4'],pruef:st=>{const c=st([]);assert.equal(c.get('f5')?.type,'b');
  assert.deepEqual(c.get('e7'),{type:'p',color:'b'},'Läufer schon draußen, bevor ...e6 ihn einsperrt');assert.ok(deck(st(['e6','c5']),'d4','b').includes('c5'))}},
 'e4 e6 d4 d5 e5 c5':{wege:[['Nc6','Qb6']],felder:['c5','d4'],pruef:st=>{const c=st([]);assert.ok(deck(c,'d4','b').includes('c5'));
  assert.deepEqual([c.get('d4'),c.get('e5')],[{type:'p',color:'w'},{type:'p',color:'w'}],'Kette d4–e5');
  const d=st(['Nc6','Qb6']);for(const f of ['c5','c6'])assert.ok(deck(d,'d4','b').includes(f),f)}},
 'e4 d6':{wege:[['Nf6','g6','Bg7']],felder:[],pruef:st=>assert.deepEqual(st(['Nf6','g6','Bg7']).get('g7'),{type:'b',color:'b'})},
 'e4 e5 Nf3 d6 d4 exd4':{wege:[['Nf6','Be7','O-O'],['c5'],['Bd7']],felder:[],pruef:st=>assert.equal(st(['Nf6','Be7','O-O']).get('g8')?.type,'k')},
 'e4 d5 exd5 Qxd5 Nc3 Qa5':{wege:[['c6','Nf6']],felder:['a5','c8'],pruef:st=>{const c=st([]);assert.deepEqual(c.get('a5'),{type:'q',color:'b'});
  // der Läufer c8 hat nach ...c6 und ...Sf6 freie Bahn vor die Bauern (d7 und e6 leer)
  const lz=tausch(st(['c6','Nf6'])).moves({square:'c8'});for(const m of ['Bf5','Bg4'])assert.ok(lz.includes(m),m)}},
 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6':{wege:[['Bg4'],['Nf6']],felder:['d6','e5','c8','f3'],pruef:st=>{const c=st([]);assert.ok(deck(c,'e5','b').includes('d6'));
  assert.ok(tausch(c).moves({square:'c8'}).length>0,'Weg frei');const d=st(['Bg4']);assert.ok(deck(d,'f3','b').includes('g4'));
  assert.equal(d.get('e2'),undefined);assert.deepEqual(d.get('d1'),{type:'q',color:'w'},'Fesselung an die Dame')}},
 'e4 d5 exd5 Qxd5 Nc3 Qd8':{wege:[['Nf6'],['e6']],felder:['d8'],pruef:st=>assert.deepEqual(st([]).get('d8'),{type:'q',color:'b'})},
 'e4 g6':{wege:[['Bg7','d6']],felder:[],pruef:st=>{assert.ok(deck(st(['Bg7']),'e5','b').includes('g7'),'lange Diagonale')}},
 // Sizilianisch (Beschleunigter Drache): Gegner ist Weiß, Züge ohne Punkte
 'e4 c5 Nf3':{wege:[['d4'],['Bc4']],felder:['f3'],pruef:st=>{assert.ok(deck(st([]),'d4','w').includes('f3'));
  assert.ok(deck(st(['d4']),'d4','b').includes('c5'),'d4 trifft auf c5: die Mitte öffnet sich')}},
 'e4 c5 Bc4':{wege:[['Nf3'],['d3']],felder:['c4'],pruef:st=>{const c=st([]);assert.equal(c.get('c4')?.type,'b');
  for(const f of ['b1','g1'])assert.deepEqual(c.get(f),{type:'n',color:'w'},f+': Springer noch zu Hause')}},
 'e4 c5 Nf3 Nc6 d4':{wege:[['Nc3','Be3']],felder:[],pruef:st=>{const c=st(['Nc3','Be3']);for(const f of ['c3','e3'])assert.equal(c.get(f)?.color,'w',f)}},
 'e4 c5 Nf3 Nc6 Bc4':{wege:[['d3'],['d4'],['c3']],felder:['f3','c4'],pruef:st=>{const c=st([]);
  for(const [f,t] of [['f3','n'],['c4','b']])assert.equal(c.get(f)?.type,t,f);assert.ok(tausch(c).moves().includes('O-O'),'Rochade möglich')}},
 'e4 c5 d4':{wege:[['c3']],felder:['c1'],pruef:st=>{const c=st([]);assert.ok(tausch(c).moves({square:'c1'}).includes('Bh6'),'Diagonale c1–h6 frei');
  assert.ok(deck(st(['c3']),'d4','w').includes('c3'))}},
 'e4 c5 Nc3':{wege:[['Nf3'],['Bc4'],['f4']],felder:['c3'],pruef:st=>{const c=st([]);assert.equal(c.get('c3')?.type,'n');
  for(const f of ['d2','f2'])assert.deepEqual(c.get(f),{type:'p',color:'w'},f+': in der Mitte noch nichts festgelegt')}},
 'e4 c5 Nf3 Nc6 Bb5':{wege:[['Bxc6']],felder:['b5','c6','d4','e5'],pruef:st=>{const c=st([]);assert.ok(deck(c,'c6','w').includes('b5'));
  for(const f of ['d4','e5'])assert.ok(deck(c,f,'b').includes('c6'),f);assert.ok(tausch(c).moves().includes('O-O'),'Rochade möglich')}},
 'e4 c5 c3':{wege:[['d4']],felder:['c3'],pruef:st=>{assert.deepEqual(st([]).get('c3'),{type:'p',color:'w'});
  assert.ok(deck(st(['d4']),'d4','w').includes('c3'),'c3 stützt d4')}},
 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nxc6':{wege:[['Nc3'],['Bc4'],['Qd4']],felder:['h8'],pruef:st=>{const c=st(['Qd4']);
  assert.ok(deck(c,'h8','w').includes('d4'),'lange Diagonale d4–h8');assert.ok(schwach(c,'h8','w'),'Turm h8 ungedeckt');assert.equal(c.get('g7'),undefined)}},
 'e4 c5 Nf3 Nc6 Nc3':{wege:[],felder:['c3','d5','e4','f1'],pruef:st=>{const c=st([]);for(const f of ['d5','e4'])assert.ok(deck(c,f,'w').includes('c3'),f);
  const lz=tausch(c).moves({square:'f1'});for(const m of ['Bc4','Bb5','Be2'])assert.ok(lz.includes(m),m)}},
 'e4 c5 Nf3 Nc6 c3':{wege:[['d4'],['d3']],felder:['c3'],pruef:st=>{assert.deepEqual(st([]).get('c3'),{type:'p',color:'w'});
  assert.ok(deck(st(['d4']),'d4','w').includes('c3'),'c3 stützt d4')}}};

const ENG={S:'N',L:'B',T:'R',D:'Q',K:'K'},engl=z=>ENG[z[0]]?ENG[z[0]]+z.slice(1):z;
// Züge im Satz: Schwarz als Gegner mit „...X“; Weiß als Gegner ohne Punkte (wie die Notizen des Baums: „mit e3 und Lxc4“) – Figurenzüge,
// Schlagzüge und Rochaden immer, ein bloßes Feld nur, wenn es als Bauernzug in einem Weg steht (sonst ist es ein Feld)
const ZUG_S=/\.\.\.([SLTDK]?[a-h]?[1-8]?x?[a-h][1-8]|O-O(?:-O)?)/g,ZUG_W=/(?<![\w.])([SLTDK][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|O-O(?:-O)?|[a-h][1-8])(?![\w])/g;
const zugTreffer=(t,geg,alle)=>geg=='b'?[...t.matchAll(ZUG_S)]:[...t.matchAll(ZUG_W)].filter(m=>!/^[a-h][1-8]$/.test(m[1])||alle.includes(m[1]));
const zuegeIm=(t,geg='b',alle=[])=>zugTreffer(t,geg,alle).map(m=>engl(m[1]));
const FIG={Läufer:'b',Springer:'n',Turm:'r',Dame:'q',König:'k',Bauer:'p',Bauern:'p'};
// eigene Züge überspringen: Zugseite tauschen, kein En passant
const tausch=c=>{const f=c.fen().split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';return new Chess(f.join(' '))};
function stellungNach(pfad,weg){let c=new Chess(fen(pfad));const geg=c.turn()=='w'?'b':'w';
 for(const m of weg){if(c.turn()!=geg)c=tausch(c);assert.ok(c.move(m),pfad+': '+weg.join(' ')+' – '+m+' nicht legal')}return c}

test('absicht.json: Schlüssel sind EPDs benannter Lücken, nie von Tafel, Begleiter oder Baum abgedeckt; Form und Länge',()=>{
 const L=new Map(abdeckung(D,BG,{}).filter(x=>!x.text).map(x=>[Co.epd(x.fen),x]));
 for(const [k,v] of Object.entries(A)){assert.equal(Co.epd(k+' 0 1'),k,k);const x=L.get(k);assert.ok(x,'keine benannte Lücke: '+k);
  assert.equal(v.s,x.system,k);assert.ok(v.t.length<=200,v.t.length+': '+v.t);assert.match(v.t,/^[A-ZÄÖÜ].*[.]$/,v.t);
  assert.ok((v.t.match(/[.!](\s|$)/g)||[]).length<=2,'höchstens zwei Sätze: '+v.t);
  assert.doesNotMatch(v.t,/\?|Falle|Achtung|Moment|Autopilot|deine Hand|Halt|\bkann\b|Wege/,v.t);
  assert.doesNotMatch(v.t,/\.\.\.[NBRQ]|\b[NBRQ][a-h]?[1-8]?x?[a-h][1-8]/,'deutsche Notation: '+v.t);
  if(Co.epd(k+' 0 1').split(' ')[1]=='b')assert.doesNotMatch(v.t,/\.\.\./,'Weiß als Gegner: Züge ohne Punkte: '+v.t);assert.ok(!Co.enthaelt(v.t,x.soll,de),v.t+' / '+x.soll)}});

test('Jede fertige Gruppe der Ziel-Liste hat ihre Sätze; jeder Satz hat einen Prüfeintrag',()=>{
 const pfadVon={};for(const [s,l] of Object.entries(ZIEL))for(const p of l)pfadVon[Co.epd(fen(p))]=p;
 assert.equal(Object.values(ZIEL).flat().length,60);
 for(const s of FERTIG)for(const p of ZIEL[s])assert.ok(A[Co.epd(fen(p))],s+' ohne Satz: '+p);
 for(const k of Object.keys(A)){assert.ok(pfadVon[k],'nicht in der Ziel-Liste: '+k);assert.ok(PRUEF[pfadVon[k]],'kein Prüfeintrag: '+pfadVon[k])}});

test('Jeder Satz am Brett: Figuren auf ihrem Feld, Züge des Gegners der Reihe nach legal, jedes Feld geprüft',()=>{
 for(const [p,P] of Object.entries(PRUEF)){const k=Co.epd(fen(p)),t=A[k]?.t;if(!t)continue;const c0=new Chess(fen(p)),ich=c0.turn(),geg=ich=='w'?'b':'w';
  // Züge: jeder genannte steht in einem Weg, jeder Weg ist legal
  const alle=P.wege.flat(),im=zuegeIm(t,geg,alle);for(const m of im)assert.ok(alle.includes(m),p+': '+m+' in keinem Weg');
  for(const m of alle)assert.ok(im.includes(m),p+': Weg-Zug '+m+' steht nicht im Satz');for(const w of P.wege)stellungNach(p,w);
  // Figur vor Feld: steht dort (mit „dein“ in der eigenen Farbe)
  for(const m of t.matchAll(/(\bdein\w*\s+)?\b(Läufer|Springer|Turm|Dame|König|Bauern?)\s+([a-h][1-8])\b/g)){const x=c0.get(m[3]);
   assert.equal(x?.type,FIG[m[2]],p+': '+m[0]);if(m[1])assert.equal(x.color,ich,p+': '+m[0])}
  // Felder außerhalb der Züge = felder des Eintrags
  let ohne=t;for(const m of zugTreffer(t,geg,alle).reverse())ohne=ohne.slice(0,m.index)+' '+ohne.slice(m.index+m[0].length);
  const f=[...new Set([...ohne.matchAll(/\b[a-h][1-8]\b/g)].map(m=>m[0]))].sort();
  assert.deepEqual(f,[...P.felder].sort(),p+': Felder im Satz');P.pruef(w=>stellungNach(p,w))}});

test('Ablauf: gegnerAufbau nimmt absicht.json, wenn keine andere Quelle etwas sagt; ohne Datei bleibt es still',()=>{
 const B=Bm.baum(D,'weiss'),F=fen('d4 d5');
 assert.equal(Co.gegnerAufbau(F,{B,begleiter:BG}),null);
 assert.deepEqual(Co.gegnerAufbau(F,{B,begleiter:BG,absicht:A}),{text:A[Co.epd(F)].t,quelle:'absicht'});
 // ein Satz, der den erwarteten Zug nennt, zählt nicht
 assert.equal(Co.gegnerAufbau(F,{B,absicht:{[Co.epd(F)]:{t:'Schwarz wartet auf Lf4.'}},soll:'Bf4'}),null)});

test('Runde: nach 1.d4 d5 steht der Satz gleich hinter dem Zug des Gegners',async()=>{
 const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')},nie=()=>{throw new Error('keine Rechnung')};
 const s=Co.runde({farbe:'weiss',pfad:['d4']},{baum,rechne:nie,begleiter:BG,absicht:A,vorrat:f=>Co.epd(f)==Co.epd(fen('d4'))?[{san:'d5',a:1}]:null},{rng:()=>0});
 const g=await s.schritt();assert.equal(g.san,'d5');const d=await s.schritt();assert.equal(d.art,'du');
 assert.ok(d.lage.includes(A[Co.epd(fen('d4 d5'))].t),d.lage.join('\n'))});
