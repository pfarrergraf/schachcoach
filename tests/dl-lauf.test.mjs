// DL.6: Kein Ablauf in app.js prüft nach einem await das globale alive() (das gehört dann schon der neuen Seite)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stellen} from '../tools/laeufe.mjs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('app.js: jeder Ablauf prüft nach einem await seinen eigenen Lauf', () => {
  const s = stellen(app);
  assert.deepEqual(s.map(x => `${x.zeile} ${x.fn} ${x.art}`), []);
});

test('app.js: die großen Abläufe halten ihren Lauf am Anfang fest', () => {
  for (const f of ['lesson', 'tactics', 'puzzle', 'mistake', 'game', 'review', 'matt', 'kapSchritt', 'beurteilt', 'folgeZeig'])
    assert.match(app, new RegExp(`async function ${f}\\(.*?\\)\\{const (lebt|a)=alive[;,]`), f);
});

const n = code => stellen(code).map(x => `${x.fn}:${x.art}`);

test('Scanner findet alive() nach await, in Schleifen und in inneren Funktionen', () => {
  assert.deepEqual(n('async function a(){await x();alive();say(1)}'), ['a:ruf']);
  assert.deepEqual(n('async function b(){for(;;){alive();await x()}}'), ['b:ruf']);
  assert.deepEqual(n('const c=async()=>{const t=setInterval(()=>{alive()},50);await x()}'), ['c:ruf']);
  assert.deepEqual(n('async function d(){const t=()=>{try{alive()}catch{}};}'), ['d:ruf']);
  assert.deepEqual(n('async function e(){await x();hilfe({say,alive,de})}'), ['e:wert']);
  assert.deepEqual(n('async function f(){await x();if(1){const a=alive;a()}}'), ['f:halt']);
  assert.deepEqual(n('start("T",async()=>{await need();alive()})'), ['(anonym):ruf']);
  assert.deepEqual(n('async function g(){const lebt=alive;await x();const k=async()=>{const lebt=alive;await y();lebt()};await k()}'), ['k:neu']);
});

test('Scanner lässt den festgehaltenen Lauf, Vergleiche und Schlüssel gelten', () => {
  assert.deepEqual(n('async function a(){const lebt=alive;await x();lebt();say("alive()")}'), []);
  assert.deepEqual(n('async function b(){const a=alive,v=1;await x();a();zeige({alive:a})}'), []);
  assert.deepEqual(n('async function c(a){while(zgP&&a===alive)await w()}'), []);
  assert.deepEqual(n('async function d(){alive();say(1)}'), []);  // ohne await: alles im selben Augenblick
  assert.deepEqual(n('function e(){alive();say(`${x} alive()`)}'), []);
  assert.deepEqual(n('async function f(){const r=/alive\\(\\)/;await x();lebt()}'), []);
  assert.deepEqual(n('async function g(){const lebt=alive;await x();const k=async()=>{await y();lebt()};await k()}'), []);
  assert.deepEqual(n('function h(){start("T",async()=>{const a=alive;await y();a()})}'), []);
});
