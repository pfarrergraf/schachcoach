import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
// Spur O1: neue Eröffnungen. Jede Lektion braucht group; Fallen brauchen eine zweite Runde.
const O1={'london-main':'main','london-trap':'set','spanish-main':'main','scotch-main':'main','fishing-pole':'set','kg-trap':'set','accel-dragon-main':'main','accel-dragon-trap':'avoid','najdorf-overview':'main','dragon-overview':'main','sveshnikov-overview':'main','taimanov-overview':'main'};
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const play=(L,line=L.line,at=0)=>{const c=new Chess();L.line.slice(0,at).forEach(x=>c.move(M(x)));line.forEach(x=>c.move(M(x)));return c};
const mat=(c,s)=>c.board().flat().filter(p=>p&&p.color==s).reduce((a,p)=>a+{p:1,n:3,b:3,r:5,q:9,k:0}[p.type],0);
test('O1-Lektionen vorhanden, gruppiert, Fallen mit zweiter Runde',()=>{for(const [id,kind] of Object.entries(O1)){const L=LESSONS.find(l=>l.id==id);assert.ok(L,id);assert.equal(L.kind,kind,id);assert.ok(L.group,id+' group');assert.ok(L.group.includes(L.side=='w'?'Weiß':'Schwarz'),id+' group nennt Seite');if(kind!='main')assert.ok(L.alt,id+' alt');}});
test('O1-Lektionen spielbar bis zum Ende, auch die zweite Runde',()=>{for(const id of Object.keys(O1)){const L=LESSONS.find(l=>l.id==id);play(L);for(const a of [].concat(L.alt||[]))play(L,a.line,a.at)}});
test('London-Falle gewinnt eine Figur',()=>{const c=play(LESSONS.find(l=>l.id=='london-trap'));assert.ok(mat(c,'w')-mat(c,'b')>=3)});
test('Angelrute endet mit Matt',()=>{assert.ok(play(LESSONS.find(l=>l.id=='fishing-pole')).isCheckmate())});
test('Königsgambit-Falle gewinnt mindestens einen Turm',()=>{const c=play(LESSONS.find(l=>l.id=='kg-trap'));assert.ok(mat(c,'b')-mat(c,'w')>=5)});
test('Drachen-Falle: nach ...e6 oder ...e5 landet sein Springer auf d6',()=>{const L=LESSONS.find(l=>l.id=='accel-dragon-trap');const i=L.line.findIndex(x=>x.w&&x.w.e6);assert.ok(i>0);
 for(const [bad,[,pv]] of Object.entries(L.line[i].w)){const c=play(L,[],i);c.move(bad);pv.split(' ').forEach(m=>c.move(m));const p=c.get('d6');assert.ok(p&&p.type=='n'&&p.color=='w',bad)}});
test('Beschleunigter Drache: ...d5 in einem Zug, ohne ...d6',()=>{const h=play(LESSONS.find(l=>l.id=='accel-dragon-trap')).history({verbose:true}).filter(m=>m.color=='b');assert.ok(h.some(m=>m.from=='d7'&&m.to=='d5'));assert.ok(!h.some(m=>m.to=='d6'))});
test('Sizilianisch-Überblick: level 3, Schwarz, 8 bis 10 Züge, typischer Zug der Variante',()=>{const key={'najdorf-overview':[5,'a6'],'dragon-overview':[5,'g6'],'sveshnikov-overview':[5,'e5'],'taimanov-overview':[2,'e6']};
 for(const [id,[n,m]] of Object.entries(key)){const L=LESSONS.find(l=>l.id==id);assert.equal(L.level,3,id);assert.equal(L.side,'b',id);assert.equal(L.group,'Sizilianisch (Schwarz)',id);
  const h=play(L).history();assert.equal(h[1],'c5',id);const k=h.length/2;assert.ok(k>=8&&k<=10,id+' '+k+' Züge');assert.equal(h[2*n-1],m,id)}});
