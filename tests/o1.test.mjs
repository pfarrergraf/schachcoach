import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
// Spur O1: neue Eröffnungen. Jede Lektion braucht group; Fallen brauchen eine zweite Runde.
const O1={'london-main':'main','london-trap':'set','spanish-main':'main','scotch-main':'main','fishing-pole':'set','kg-trap':'set'};
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const play=(L,line=L.line,at=0)=>{const c=new Chess();L.line.slice(0,at).forEach(x=>c.move(M(x)));line.forEach(x=>c.move(M(x)));return c};
const mat=(c,s)=>c.board().flat().filter(p=>p&&p.color==s).reduce((a,p)=>a+{p:1,n:3,b:3,r:5,q:9,k:0}[p.type],0);
test('O1-Lektionen vorhanden, gruppiert, Fallen mit zweiter Runde',()=>{for(const [id,kind] of Object.entries(O1)){const L=LESSONS.find(l=>l.id==id);assert.ok(L,id);assert.equal(L.kind,kind,id);assert.ok(L.group,id+' group');assert.ok(L.group.includes(L.side=='w'?'Weiß':'Schwarz'),id+' group nennt Seite');if(kind!='main')assert.ok(L.alt,id+' alt');}});
test('O1-Lektionen spielbar bis zum Ende, auch die zweite Runde',()=>{for(const id of Object.keys(O1)){const L=LESSONS.find(l=>l.id==id);play(L);for(const a of [].concat(L.alt||[]))play(L,a.line,a.at)}});
test('London-Falle gewinnt eine Figur',()=>{const c=play(LESSONS.find(l=>l.id=='london-trap'));assert.ok(mat(c,'w')-mat(c,'b')>=3)});
test('Angelrute endet mit Matt',()=>{assert.ok(play(LESSONS.find(l=>l.id=='fishing-pole')).isCheckmate())});
test('Königsgambit-Falle gewinnt mindestens einen Turm',()=>{const c=play(LESSONS.find(l=>l.id=='kg-trap'));assert.ok(mat(c,'b')-mat(c,'w')>=5)});
