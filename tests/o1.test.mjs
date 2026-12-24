import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
// Spur O1: Lektionen, die kein GitHub-Paket abdeckt (die übrigen o1-Lektionen stecken tiefer in den Paketen).
const O1={'london-trap':'set','fishing-pole':'set','kg-trap':'set','taimanov-overview':'main','two-knights-d4-main':'main','max-lange-trap':'set'};
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const play=(L,line=L.line,at=0)=>{const c=new Chess();L.line.slice(0,at).forEach(x=>c.move(M(x)));line.forEach(x=>c.move(M(x)));return c};
const mat=(c,s)=>c.board().flat().filter(p=>p&&p.color==s).reduce((a,p)=>a+{p:1,n:3,b:3,r:5,q:9,k:0}[p.type],0);
test('O1-Lektionen vorhanden, gruppiert, Fallen mit zweiter Runde',()=>{for(const [id,kind] of Object.entries(O1)){const L=LESSONS.find(l=>l.id==id);assert.ok(L,id);assert.equal(L.kind,kind,id);assert.ok(L.group,id+' group');assert.ok(L.group.includes(L.side=='w'?'Weiß':'Schwarz'),id+' group nennt Seite');if(kind!='main')assert.ok(L.alt,id+' alt')}});
test('O1-Lektionen spielbar bis zum Ende, auch die zweite Runde',()=>{for(const id of Object.keys(O1)){const L=LESSONS.find(l=>l.id==id);play(L);for(const a of [].concat(L.alt||[]))play(L,a.line,a.at)}});
test('London-Falle gewinnt eine Figur',()=>{const c=play(LESSONS.find(l=>l.id=='london-trap'));assert.ok(mat(c,'w')-mat(c,'b')>=3)});
test('Angelrute endet mit Matt',()=>{assert.ok(play(LESSONS.find(l=>l.id=='fishing-pole')).isCheckmate())});
test('Königsgambit-Falle gewinnt mindestens einen Turm',()=>{const c=play(LESSONS.find(l=>l.id=='kg-trap'));assert.ok(mat(c,'b')-mat(c,'w')>=5)});
test('Taimanow-Überblick: level 3, Schwarz, 8 bis 10 Züge, ...e6 und ...Sc6',()=>{const L=LESSONS.find(l=>l.id=='taimanov-overview');assert.equal(L.level,3);assert.equal(L.side,'b');assert.equal(L.group,'Sizilianisch: Taimanow (Schwarz)');
 const h=play(L).history();assert.equal(h[1],'c5');assert.equal(h[3],'e6');assert.equal(h[7],'Nc6');const k=h.length/2;assert.ok(k>=8&&k<=10,k+' Züge')});
test('Zweispringer 4.d4: Rochade statt e4 decken, Material am Ende ausgeglichen',()=>{const L=LESSONS.find(l=>l.id=='two-knights-d4-main');const c=play(L),h=c.history();assert.equal(h[6],'d4');assert.equal(h[8],'O-O');assert.equal(mat(c,'w'),mat(c,'b'))});
test('Max-Lange-Falle: Schwarz verliert beide Läufer und liegt im Material zurück',()=>{const c=play(LESSONS.find(l=>l.id=='max-lange-trap'));assert.ok(!c.board().flat().some(p=>p&&p.color=='b'&&p.type=='b'));assert.ok(mat(c,'w')-mat(c,'b')>=1)});
