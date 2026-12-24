import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';import crypto from 'crypto';
import {open,pool,info} from '../tools/engine.mjs';import {createRequire} from 'module';
// Ohne nativen Build (.cache/engines) und ohne npm-Paket (npm install) gibt es keine Engine: dann überspringen.
const da=(()=>{try{if(info().kind=='native')return true;createRequire(import.meta.url).resolve('stockfish');return true}catch{return false}})(),opt={skip:!da&&'keine Engine (npm install oder tools/engine-bauen.sh)'};

test('Engine-Helfer: Matt in 1, MultiPV über alle Züge, Pool',opt, async()=>{
 const P=await pool(2,{threads:1,hash:16});
 try{
  const mate='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',l=await P.analyse(mate,{depth:8,multi:99});
  assert.equal(l.best,'a1a8');assert.equal(l[0].cp,9990);assert.equal(l.length,new Set(l.map(x=>x.pv[0])).size,'jeder Zug nur einmal');
  assert.ok(l.length>=10,'alle legalen Züge: '+l.length);assert.ok(l.every((x,i)=>!i||x.cp<=l[i-1].cp));
  const r=await Promise.all([mate,'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','6k1/5ppp/8/8/8/8/8/R5K1 b - - 0 1'].map(f=>P.analyse(f,{depth:8})));
  assert.equal(r[0].best,'a1a8');assert.ok(r[1].best&&Math.abs(r[1][0].cp)<150)
 }finally{P.close()}
 assert.ok(['native','npm'].includes(info().kind));
});

test('Zeitgesteuert: movetime liefert einen Zug',opt, async()=>{const e=await open({});try{const l=await e.analyse('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',{time:200});assert.ok(l.best&&l[0].pv.length)}finally{e.close()}});

test('Browser-Engine in Teilen: parts.json passt zu den Dateien, jede unter der 100-MB-Grenze von GitHub',()=>{
 const m=JSON.parse(fs.readFileSync('engine/voll/parts.json'));
 assert.equal(m.parts.reduce((a,p)=>a+p.n,0),m.total);assert.equal(fs.statSync('engine/voll/'+m.js).size,m.jsBytes);
 for(const p of m.parts){const b=fs.readFileSync('engine/voll/'+p.f);assert.equal(b.length,p.n,p.f);assert.ok(b.length<=m.part&&b.length<50*1024*1024);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),p.h,p.f)}
 assert.ok(m.total>90e6,'die volle WASM mit großem Netz');
});
