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
