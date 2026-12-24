import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,root=new URL('../',import.meta.url);
const pk=fs.readdirSync(new URL('lessons/',root)).filter(f=>f.endsWith('.js')&&f!='index.js').map(f=>f.slice(0,-3));
test('Pakete: alle Dateien sind im Service Worker und liefern Lektionen',async()=>{const sw=fs.readFileSync(new URL('sw.js',root),'utf8');
 for(const p of pk){assert.ok(sw.includes(`'${p}'`),p+' fehlt in sw.js');const m=await import('../lessons/'+p+'.js');assert.ok(m.LESSONS.length>0,p)}
 for(const f of ['lernen.js','lichess.js','lessons.js','book.json','human.json','traps.json'])assert.ok(sw.includes(`'${f}'`),f+' fehlt in sw.js');assert.ok(pk.length>=7)});
test('Lektionen: eindeutige Kennungen, jede hat group, Reihenfolge enthält alle',()=>{const ids=LESSONS.map(l=>l.id);assert.equal(new Set(ids).size,ids.length);for(const L of LESSONS){assert.ok(L.group,L.id+' group');assert.match(L.id,/^[a-z0-9-]+$/)}assert.equal(PATH.length,LESSONS.length)});
test('Lektionen: alt als Objekt oder Array, weicht ab und beginnt am Halbzug at',()=>{let arr=0;for(const L of LESSONS)for(const a of [].concat(L.alt||[])){if(Array.isArray(L.alt))arr++;assert.ok(Number.isInteger(a.at)&&a.at>0&&a.at<L.line.length,L.id+' at');assert.ok(a.line.length&&a.intro&&a.end,L.id+' alt-Felder');assert.notEqual(M(L.line[a.at]),M(a.line[0]),L.id+' weicht nicht ab');const c=new Chess();L.line.slice(0,a.at).forEach(x=>c.move(M(x)))}assert.ok(arr>0,'kein Paket nutzt alt als Array')});
test('Lektionen: jeder Schülerzug hat Erklärung t',()=>{for(const L of LESSONS)for(const P of [{line:L.line},...[].concat(L.alt||[])])for(const x of P.line)if(typeof x=='object'&&!Array.isArray(x))assert.ok(x.t,L.id+' '+x.m)});
test('Zusammengeführt: Dubletten der o1-Spur sind weg, Grundlektionen aus basis',()=>{for(const id of ['spanish-main','scotch-main','accel-dragon-main','kid-overview'])assert.ok(!LESSONS.some(l=>l.id==id),id);assert.equal(LESSONS.filter(l=>!l.group).length,0);
 const b=LESSONS.find(l=>l.id=='ital-main');assert.ok(b.line.some(x=>x.m=='c3'&&/Rückzugsfeld|b3 nach c2/.test(x.t||'')))});
