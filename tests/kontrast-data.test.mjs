import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inspectPairs} from '../tools/kontrast.mjs';

const read = file => JSON.parse(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'));
test('Produktionspaare und Prüfaufgaben: alle Angaben durch native Tiefe 20 belegt',()=>{
  const evidence=read('kontrast-wert.json');
  for (const [file,exam] of [['kontrast.json',false],['pruef.json',true]]) {
    const data=read(file);
    assert.deepEqual(inspectPairs(data,evidence,{exam}),[],file);
    const missing=structuredClone(evidence);
    const fen=data.paare[0][2].split(' ').slice(0,4).join(' ');
    delete missing.positions[fen];
    assert.ok(inspectPairs(data,missing,{exam}).some(e=>e.startsWith('Beleg fehlt:')),'Fehlende Belege dürfen nicht still fehlen');
  }
});
