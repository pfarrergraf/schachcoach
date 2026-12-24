import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
const j=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
test('Lektionen haben Pflichtfelder',()=>{for(const L of LESSONS){for(const k of ['id','kind','side','opening','title','idea','line','end'])assert.ok(L[k],L.id+' '+k);assert.match(L.kind,/^(main|set|avoid)$/);assert.match(L.side,/^[wb]$/)}});
test('Aufgaben sind lösbar formatiert',()=>{const P=j('puzzles.json');assert.ok(P.length>1000);for(const p of P.slice(0,300)){const c=new Chess(p[1]);for(const u of p[2].split(' '))c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}});
test('Statistik (falls vorhanden) hat das erwartete Format',{skip:!fs.existsSync(new URL('../human.json',import.meta.url))},()=>{const H=j('human.json');for(const [k,v] of Object.entries(H).slice(0,200)){assert.equal(k.split(' ').length,4);assert.ok(v[0]>=1);for(const m of v[1]){assert.equal(typeof m[0],'string');assert.ok(m[1]>0&&m[1]<=1)}}});
