import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
import {key,validPosition} from '../tools/wider.mjs';

const report=JSON.parse(fs.readFileSync(new URL('../lanes/status/pw-hinweise.json',import.meta.url)));
const book=JSON.parse(fs.readFileSync(new URL('../book.json',import.meta.url)));
const removed=new Set([
  'london-main~2:24:ok:Qxh7+',
  'skandi-dame~2:12:ok:f4',
  'offen-schaefermatt~1:9:ok:d5',
  'offen-koenigsgambit~2:9:ok:Nc6',
  'damiano~0:22:ok:Bxg5+',
]);

test('PW.2: alle 16 bisherigen Hinweise haben vollständige Tiefe-20-Belege',()=>{
  assert.equal(report.length,16);
  assert.equal(new Set(report.map(r=>r.id)).size,16);
  const latest=new Map();
  for(const r of report){
    assert.equal(r.engine.kind,'native',r.id);
    assert.equal(r.engine.depth,20,r.id);
    assert.ok(validPosition(r.fen,r.evidence),r.id);
    assert.equal(r.cp,r.evidence.moves[r.san],r.id);
    assert.equal(r.best,Math.max(...Object.values(r.evidence.moves)),r.id);
    assert.equal(r.loss,r.best-r.cp,r.id);
    latest.set(key(r.fen),r);
  }
  for(const [epd,r] of latest)for(const [san,cp] of Object.entries(r.evidence.moves)){
    assert.deepEqual(book[epd][san],[cp,r.evidence.pv[san]],`${r.id} ${san}`);
    const c=new Chess(r.fen);
    for(const move of [san,...r.evidence.pv[san].split(' ').filter(Boolean)])assert.equal(c.move(move).san,move);
  }
});

test('PW.2: fünf belegte schwächere Alternativen werden nicht mehr als gleichwertig akzeptiert',()=>{
  for(const id of removed){
    const r=report.find(r=>r.id===id);
    assert.ok(r.loss>70,id);
    const L=LESSONS.find(l=>l.id===r.lesson);
    const P=[{at:0,line:L.line},...[].concat(L.alt||[])][r.variant];
    const node=P.line[r.at-P.at];
    assert.ok(!Object.hasOwn(node.ok||{},r.san),id);
    const c=new Chess();
    const move=x=>typeof x==='string'?x:Array.isArray(x)?x[0]:x.m;
    L.line.slice(0,P.at).forEach(x=>c.move(move(x)));
    P.line.slice(0,r.at-P.at).forEach(x=>c.move(move(x)));
    assert.equal(c.fen(),r.fen,id);
  }
});
