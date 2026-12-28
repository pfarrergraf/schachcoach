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
