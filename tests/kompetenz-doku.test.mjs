import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {K} from '../kompetenz.js';
import {R,EMPF,AKTION,MISCHUNG} from '../transfer.js';
const doku=readFileSync(new URL('../docs/kompetenz.md',import.meta.url),'utf8');
const zeile=name=>doku.split('\n').find(l=>l.startsWith('| `'+name+'` |'));

test('KM.6: jede Konstante aus K, R und EMPF steht mit Wert und Begründung in docs/kompetenz.md',()=>{
 for(const [tafel,obj] of [['K',K],['R',R],['EMPF',EMPF]])for(const [name,wert] of Object.entries(obj)){
  const l=zeile(name);assert.ok(l,`${tafel}.${name} fehlt in der Doku`);
  const [,w,grund]=l.split('|').slice(1).map(s=>s.trim());
  assert.equal(Number(w.replace(',','.')),wert,`${tafel}.${name}: Doku ${w}, Code ${wert}`);
  assert.ok(grund&&grund.length>2,`${tafel}.${name} ohne Begründung`)}});

test('KM.6: Mischung, Aktionen und Liste der Änderungen an gemeinsamen Dateien',()=>{
 for(const [art,m] of Object.entries(MISCHUNG))assert.ok(doku.includes(`${art} `+Object.entries(m).map(([f,p])=>`${f} ${p}`).join(', ')),'MISCHUNG.'+art);
 for(const [f,a] of Object.entries(AKTION))assert.ok(doku.includes(`${f} \`${a}\``),'AKTION.'+f);
 assert.match(doku,/## Einhängepunkte für TE/);assert.match(doku,/### Nötige Änderungen an gemeinsamen Dateien/);
 for(const d of ['app.js','lernen.js','partien.js','saetze.js','sw.js'])assert.match(doku,new RegExp('\\| `'+d.replace('.','\\.')+'` \\|'),d)});
