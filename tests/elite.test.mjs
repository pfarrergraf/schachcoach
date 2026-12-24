import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
const U=new URL('../elite.json',import.meta.url),skip=!fs.existsSync(U),E=skip?{}:JSON.parse(fs.readFileSync(U));
const k4=c=>c.fen().split(' ').slice(0,4).join(' '),M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
test('Großmeister: Format von elite.json',{skip},()=>{const K=Object.keys(E);assert.ok(K.length>5000,'zu wenige Stellungen: '+K.length);assert.ok(fs.statSync(U).size<3e6,'elite.json über 3 MB');
 for(const k of K){const v=E[k];assert.equal(k.split(' ').length,4,k);assert.ok(v.length==2||v.length==3,k);assert.ok(Number.isInteger(v[0])&&v[0]>=1,k);
  assert.ok(v[1].length>=1&&v[1].length<=12,k);let sum=0;
  v[1].forEach((m,i)=>{assert.equal(m.length,3);assert.equal(typeof m[0],'string');assert.ok(m[1]>=0.001&&m[1]<=1,k+' Anteil');assert.ok(m[2]>=0&&m[2]<=1,k+' Punkte');if(i)assert.ok(v[1][i-1][1]>=m[1],k+' Reihenfolge');sum+=m[1]});
  assert.ok(sum<=1.006,k+' Summe '+sum);
  if(v[2]){assert.ok(v[2].length>=1&&v[2].length<=4,k);v[2].forEach((m,i)=>{assert.equal(typeof m[0],'string');assert.ok(Number.isInteger(m[1])&&m[1]>=1,k);if(i)assert.ok(v[2][i-1][1]>=m[1],k)})}}});
test('Großmeister: Schlüssel stimmen mit chess.js überein (Stichprobe, inkl. En passant)',{skip},()=>{const K=Object.keys(E);let ep=0,zuege=0;
 K.forEach((k,i)=>{const e=k.split(' ')[3]!='-';if(e)ep++;if(i%9&&!e&&i>300)return;const c=new Chess(k+' 0 1');assert.equal(k4(c),k,'chess.js schreibt die Stellung anders');
  for(const m of [...E[k][1],...(E[k][2]||[])]){const x=new Chess(k+' 0 1');assert.equal(x.move(m[0]).san,m[0],'Zug '+m[0]+' in '+k);zuege++}});
 assert.ok(ep>0,'keine Stellung mit En-passant-Feld');assert.ok(zuege>3000);
 const c=new Chess();for(const s of ['e4','c5','e5','d5'])c.move(s);assert.equal(k4(c).split(' ')[3],'d6');const d=new Chess();for(const s of ['e4','e5'])d.move(s);assert.equal(k4(d).split(' ')[3],'-')});
test('Großmeister: vom Start aus erreichbar, häufige Folgestellungen vorhanden',{skip},()=>{let seen=0;const done=new Set();
 const walk=(c,d)=>{const k=k4(c),e=E[k];if(!e||d>19||done.has(k))return;done.add(k);seen++;for(const m of e[1]){const x=new Chess(c.fen());x.move(m[0]);if(d<10&&e[0]*m[1]>=2000)assert.ok(E[k4(x)],'Folgestellung fehlt nach '+m[0]+' in '+k);if(m[1]>=0.1)walk(x,d+1)}};
 walk(new Chess(),0);assert.ok(seen>1000,'zu wenige Stellungen erreicht: '+seen);const s=E[k4(new Chess())];assert.ok(s[0]>10000,'Grundstellung n='+s[0]);assert.ok(s[2]&&s[2].length,'Carlsen fehlt in der Grundstellung')});
const SELTEN=new Set(['englund-nebenwege','caro-nebenwege']); // Zweitrunden, die nie ein Großmeister spielte (1.d4 e5 2.dxe5 Lc5 oder f6, 1.e4 c6 2.Lc4 d5): die App zeigt dort keine Großmeister-Zeile
test('Großmeister: Lektionsstellungen sind abgedeckt',{skip},()=>{let alle=0,da=0,tief=0;
 for(const L of LESSONS)for(const P of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess();L.line.slice(0,P.at).forEach(x=>c.move(M(x)));let ply=P.at;
  for(const x of P.line){if(ply<20){alle++;if(E[k4(c)])da++;else if(ply<5&&!SELTEN.has(L.id))tief++}c.move(M(x));ply++}}
 assert.equal(tief,0,'Lektionsstellung in den ersten 5 Halbzügen fehlt');assert.ok(da/alle>0.6,'nur '+da+' von '+alle+' Lektionsstellungen')});
