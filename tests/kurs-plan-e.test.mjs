import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Chess} from '../chess.js';
import {erstelle, dokument} from '../tools/kurs-linien.mjs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const plan = JSON.parse(read('kurse/plan/eroeffnungen.json'));
const human = JSON.parse(read('human.json'));
const namen = JSON.parse(read('openings.json'));
const key = c => c.fen().split(' ').slice(0, 4).join(' ');

test('KE.1: genau 20 eindeutige Kurse, feste Repertoire-Reihenfolge und lückenloser Rang', () => {
  assert.equal(plan.v, 1);
  assert.equal(plan.stand, 'auswahl');
  assert.equal(plan.kurse.length, 20);
  assert.deepEqual(plan.kurse.slice(0, 5).map(k => k.id), [
    'e-london', 'e-italienisch', 'e-caro-kann', 'e-beschleunigter-drache', 'e-slawisch',
  ]);
  assert.equal(new Set(plan.kurse.map(k => k.id)).size, 20);
  assert.equal(new Set(plan.kurse.map(k => k.kern)).size, 20);
  assert.deepEqual(plan.kurse.map(k => k.rang), Array.from({length: 20}, (_, i) => i + 1));
  for (const k of plan.kurse) {
    assert.match(k.id, /^e-[a-z0-9-]+$/);
    assert.ok(['w', 'b'].includes(k.seite));
    assert.ok(k.name && k.grund);
  }
});

test('KE.1: jede Kernfolge legal, SAN kanonisch und ECO an einer erreichten Stellung belegt', () => {
  for (const k of [...plan.kurse, ...plan.auswahl.kandidaten]) {
    const c = new Chess(), erreicht = [];
    for (const san of k.z.split(' ')) {
      assert.equal(c.move(san).san, san, `${k.id}: ${san}`);
      erreicht.push(key(c));
    }
    assert.equal(key(c), k.kern, k.id);
    assert.ok(erreicht.includes(k.ecoKern), `${k.id}: ECO muss auf der Folge belegt sein`);
    assert.equal(namen[k.ecoKern.split(' ').slice(0, 3).join(' ')], k.ecoQuelle, k.id);
    assert.equal(k.eco, k.ecoQuelle.slice(0, 3), k.id);
    const letzteBenannte = erreicht.filter(f => namen[f.split(' ').slice(0, 3).join(' ')]).at(-1);
    assert.equal(k.ecoKern, letzteBenannte, k.id);
  }
});

test('KE.1: Häufigkeit für jeden Kern direkt belegt, ein gemeinsamer Nenner und überprüfbare Quellen', () => {
  assert.equal(plan.quelle.start, key(new Chess()));
  assert.equal(plan.quelle.gesamt, human[key(new Chess())][0]);
  assert.equal(plan.quelle.gesamt, 1644008);
  assert.deepEqual(plan.quelle.wertung, [1200, 1499]);
  for (const [file, hash] of [['human.json', plan.quelle.sha256], ['openings.json', plan.quelle.ecoSha256]]) {
    assert.equal(createHash('sha256').update(read(file)).digest('hex'), hash);
  }
  for (const k of [...plan.kurse, ...plan.auswahl.kandidaten]) {
    assert.equal(k.n, human[k.kern][0], k.id);
    assert.equal(k.anteil, k.n / plan.quelle.gesamt, k.id);
    assert.ok(k.anteil > 0 && k.anteil <= 1, k.id);
  }
  assert.equal(plan.kurse[0].n, 51717);
  assert.equal(plan.kurse[3].n, 1732);
  assert.match(plan.quelle.genauigkeit, /nicht deduplizierbar/);
});

test('KE.1: nach den fünf Vorgaben stehen die 15 häufigsten zusätzlichen Kandidaten', () => {
  const kandidaten = [...plan.auswahl.kandidaten];
  assert.equal(new Set(kandidaten.map(k => k.id)).size, kandidaten.length);
  assert.equal(new Set(kandidaten.map(k => k.kern)).size, kandidaten.length);
  const vorgegeben = new Set(plan.kurse.slice(0, 5).map(k => k.id));
  assert.ok(kandidaten.every(k => !vorgegeben.has(k.id)));
  kandidaten.sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
  assert.deepEqual(plan.kurse.slice(5).map(k => k.id), kandidaten.slice(0, 15).map(k => k.id));
});

test('KE.1: Plan und lesbare Tabelle lassen sich verlustfrei neu erzeugen', () => {
  assert.equal(read('kurse/plan/eroeffnungen.json'), JSON.stringify(erstelle(), null, 2) + '\n');
  const text = read('docs/meisterkurse/eroeffnungen.md');
  assert.equal(text, dokument(plan));
  for (const k of plan.kurse) assert.ok(text.includes(k.id), k.id);
  assert.match(text, /kein exakt deduplizierter Partienanteil/);
});
