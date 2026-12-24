import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {de} from '../explain.js';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
const j=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
test('Lektionen haben Pflichtfelder',()=>{for(const L of LESSONS){for(const k of ['id','kind','side','opening','title','idea','line','end'])assert.ok(L[k],L.id+' '+k);assert.match(L.kind,/^(main|set|avoid)$/);assert.match(L.side,/^[wb]$/)}});
test('Aufgaben sind lösbar formatiert',()=>{const P=j('puzzles.json');assert.ok(P.length>1000);for(const p of P.slice(0,300)){const c=new Chess(p[1]);for(const u of p[2].split(' '))c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}});
test('Statistik (falls vorhanden) hat das erwartete Format',{skip:!fs.existsSync(new URL('../human.json',import.meta.url))},()=>{const H=j('human.json');for(const [k,v] of Object.entries(H).slice(0,200)){assert.equal(k.split(' ').length,4);assert.ok(v[0]>=1);for(const m of v[1]){assert.equal(typeof m[0],'string');assert.ok(m[1]>0&&m[1]<=1)}}});
const k4=c=>c.fen().split(' ').slice(0,4).join(' ');
test('Statistik: Schlüssel stimmen mit chess.js überein (inkl. En passant)',{skip:!fs.existsSync(new URL('../human.json',import.meta.url))},()=>{const H=j('human.json');let seen=0,ep=0;
 const walk=(c,d)=>{const e=H[k4(c)];if(!e||d>8)return;seen++;if(k4(c).split(' ')[3]!='-')ep++;for(const m of e[1]){assert.ok(m[1]>=0.02&&m[1]<=1);assert.ok(Number.isInteger(m[2]));const x=new Chess(c.fen());assert.ok(x.move(m[0]),'Zug '+m[0]+' nicht legal in '+k4(c));if(m[1]>=0.3&&e[0]>=1000){assert.ok(H[k4(x)]||d>=14,'Folgestellung fehlt: '+k4(x))}walk(x,d+1)}};
 walk(new Chess(),0);assert.ok(seen>200,'zu wenige Stellungen erreicht: '+seen);assert.ok(ep>0,'keine Stellung mit En-passant-Feld getroffen');
 const c=new Chess();for(const s of ['e4','c5','e5','d5'])c.move(s);assert.equal(k4(c).split(' ')[3],'d6');
 const d=new Chess();for(const s of ['e4','e5'])d.move(s);assert.equal(k4(d).split(' ')[3],'-')});
test('Statistik: human.json Größe und Format',{skip:!fs.existsSync(new URL('../human.json',import.meta.url))},()=>{const H=j('human.json');assert.ok(Object.keys(H).length>5000);assert.ok(fs.statSync(new URL('../human.json',import.meta.url)).size<3e6);for(const v of Object.values(H)){assert.ok(v[0]>=100);assert.ok(v[1].length>=1&&v[1].length<=8);for(let i=1;i<v[1].length;i++)assert.ok(v[1][i-1][1]>=v[1][i][1])}});
test('Fallen (falls vorhanden): Format und Spielbarkeit',{skip:!fs.existsSync(new URL('../traps.json',import.meta.url))},()=>{const T=j('traps.json'),H=j('human.json'),O=j('openings.json');assert.ok(T.length>=10&&T.length<=60);
 for(const t of T){for(const f of ['name','type','side','line','n','p','bad','badp','best','cost','cum','safe','punish','gain'])assert.ok(t[f]!==undefined,t.name+' '+f);
  assert.match(t.side,/^[wb]$/);assert.ok(t.n>=200);assert.ok(t.p>=0.25&&t.p<=1);assert.ok(t.badp>0&&t.badp<=t.p+1e-9);assert.ok(t.cost>=0&&t.cost<=80);assert.ok(t.safe>=-60);assert.match(t.name,/ – Falle nach \S+$/);
  const c=new Chess(),mv=t.line.split(' ');for(let i=0;i<mv.length;i++){if(i==mv.length-1){assert.ok(H[k4(c)],'Ausgangsstellung nicht in human.json: '+t.line);assert.equal(c.turn(),t.side)}assert.ok(c.move(mv[i]),'unspielbar: '+t.line+' bei '+mv[i])}
  assert.ok(t.name.endsWith('Falle nach '+de(mv.at(-1))));
  assert.ok(new Chess(c.fen()).move(t.bad),'bad nicht legal: '+t.line+' '+t.bad);assert.ok(new Chess(c.fen()).move(t.best),'best nicht legal: '+t.line+' '+t.best);assert.notEqual(t.bad,t.best);
  assert.match(t.type,/^(falle|verwerten)$/);assert.ok(Number.isInteger(t.cum)&&t.cum>=t.cost&&t.cum<=120,t.name+' cum');assert.ok(Number.isInteger(t.gain)&&t.gain>=200,t.name+' gain');
  if(t.motiv!==undefined)assert.ok(typeof t.motiv=='string'&&t.motiv.length>=4&&t.motiv.length<=60,t.name+' motiv');
  const q=new Chess(c.fen());assert.ok(q.move(t.bad),'bad');assert.equal(q.turn(),t.side,t.name+' Seite nach bad');assert.ok(q.move(t.punish),'punish nicht legal nach bad: '+t.line+' '+t.bad+' '+t.punish)}
 for(let i=1;i<T.length;i++)assert.ok(T[i-1].n*T[i-1].p>=T[i].n*T[i].p-1e-9)});
