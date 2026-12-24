import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {ENDSPIELE} from '../endspiele.js';
// Spur E2. Urteile mit der Lichess-Tablebase geprüft (Belege in lanes/status/e2.md); hier nur, was ohne Netz geht.
test('Endspiele: eindeutige Kennungen, Pflichtfelder, Ziel',()=>{const ids=ENDSPIELE.map(e=>e.id);assert.equal(new Set(ids).size,ids.length);
 for(const e of ENDSPIELE){assert.match(e.id,/^[a-z0-9-]+$/);assert.match(e.ziel,/^(gewinn|remis)$/,e.id);assert.ok(e.titel&&e.text,e.id);assert.ok(e.tipps.length>=1&&e.tipps.every(t=>t),e.id)}});
test('Endspiele: jede Stellung gültig und nicht beendet',()=>{for(const e of ENDSPIELE){const c=new Chess(e.fen);assert.ok(!c.isGameOver(),e.id);
 const f=e.fen.split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';assert.ok(!new Chess(f.join(' ')).isCheck(),e.id+': Seite nicht am Zug steht im Schach')}});
// Schlüsselzüge laut Tablebase: gut = gewinnt bzw. hält, schlecht = verdirbt das Ergebnis.
const E2={schluesselfelder:{ziel:'gewinn',gut:['Kf2','Kg2'],schlecht:['e4','Ke1']},randbauer:{ziel:'remis',gut:['Kc2'],schlecht:['Kd2','Kd1']},
 trebuchet:{ziel:'gewinn',gut:['Ke6'],schlecht:['Ke5','Kf4']},dreieck:{ziel:'gewinn',gut:['Ke5','Kd4'],schlecht:['c6+']}};
test('E2.1 Bauernendspiele II vorhanden, Schlüsselzüge legal',()=>{for(const [id,x] of Object.entries(E2)){const e=ENDSPIELE.find(e=>e.id==id);assert.ok(e,id);assert.equal(e.ziel,x.ziel,id);
 for(const m of [...x.gut,...x.schlecht])assert.equal(new Chess(e.fen).move(m).san,m,id+' '+m)}
 const i=ENDSPIELE.findIndex(e=>e.id=='schluesselfelder');assert.equal(i,12,'neue Stellungen hinten anhängen, alte Reihenfolge bleibt')});
test('Trébuchet: gegenseitiger Zugzwang nach Ke6 Kc4 Ke5',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='trebuchet').fen);for(const m of ['Ke6','Kc4','Ke5'])c.move(m);
 assert.equal(c.turn(),'b');assert.ok(c.moves().every(m=>m.startsWith('K')),'Schwarz hat nur Königszüge');assert.ok(!c.moves().includes('Kxd4'))});
test('Randbauer: nach Kc2 Ka1 Kc1 a2 Kc2 ist Patt',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='randbauer').fen);for(const m of ['Kc2','Ka1','Kc1','a2','Kc2'])c.move(m);assert.ok(c.isStalemate())});
// E2.2 Turmendspiele I, Schlüsselzüge laut Tablebase.
const E22={'kurze-seite':{ziel:'remis',gut:['Kf8','Rb6+'],schlecht:['Kd8','Rb7']},'passiv-springerbauer':{ziel:'remis',gut:['Rc8','Kh8','Ra6+'],schlecht:['Kf8','Ra1']},
 'passiv-laeuferbauer':{ziel:'gewinn',gut:['f6','Rc7'],schlecht:['Kg5','Rf7']},vancura:{ziel:'remis',gut:['Kh7','Rb6'],schlecht:['Kf7','Rxa6']},'turm-bauer':{ziel:'gewinn',gut:['Rf5'],schlecht:['Rb1','Kg7']}};
test('E2.2 Turmendspiele I vorhanden, Schlüsselzüge legal, hinten angehängt',()=>{for(const [id,x] of Object.entries(E22)){const e=ENDSPIELE.find(e=>e.id==id);assert.ok(e,id);assert.equal(e.ziel,x.ziel,id);
 for(const m of [...x.gut,...x.schlecht])assert.equal(new Chess(e.fen).move(m).san,m,id+' '+m)}
 assert.equal(ENDSPIELE.findIndex(e=>e.id=='kurze-seite'),16)});
test('Turm gegen Bauer: nach Rf5 kommt der König nicht über die fünfte Reihe',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='turm-bauer').fen);c.move('Rf5');
 const k=c.moves({verbose:true}).filter(m=>m.piece=='k');assert.ok(k.length>0);assert.ok(k.every(m=>+m.to[1]>=6),k.map(m=>m.san).join(' '))});
// E2.3 Falscher Läufer, ungleichfarbige Läufer, Festungen, Schlüsselzüge laut Tablebase.
const E23={'falscher-laeufer':{ziel:'remis',gut:['Ke6','Ke7','Ke8'],schlecht:['Kd6','Kc7']},'ungleiche-laeufer':{ziel:'remis',gut:['Bf3','Kc2'],schlecht:['Bc6','Ka4']},
 'dame-laeuferbauer':{ziel:'remis',gut:['Ka1'],schlecht:['Kc1']},'turm-laeufer':{ziel:'remis',gut:['Bd5','Bg8'],schlecht:['Bb5','Bf7+']}};
test('E2.3 Läufer und Festungen vorhanden, Schlüsselzüge legal, hinten angehängt',()=>{for(const [id,x] of Object.entries(E23)){const e=ENDSPIELE.find(e=>e.id==id);assert.ok(e,id);assert.equal(e.ziel,x.ziel,id);
 for(const m of [...x.gut,...x.schlecht])assert.equal(new Chess(e.fen).move(m).san,m,id+' '+m)}
 assert.equal(ENDSPIELE.findIndex(e=>e.id=='falscher-laeufer'),21)});
test('Dame gegen Läuferbauer: nach Ka1 ist Qxc2 Patt',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='dame-laeuferbauer').fen);c.move('Ka1');c.move('Qxc2');assert.ok(c.isStalemate())});
test('Turm gegen Läufer: nach Bb5 setzt Ra8+ Be8+ Rxe8 matt',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='turm-laeufer').fen);for(const m of ['Bb5','Ra8+'])c.move(m);
 assert.deepEqual(c.moves(),['Be8+']);c.move('Be8+');c.move('Rxe8#');assert.ok(c.isCheckmate())});
