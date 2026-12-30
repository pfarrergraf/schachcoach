import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pruefeMuster3, pruefeZugzwang3, pruefeTablebase3, nullzug3, spiele} from '../tools/kurs-muster.mjs';

const plan = JSON.parse(readFileSync(new URL('../kurse/plan/muster.json', import.meta.url), 'utf8'));
const muster = plan.muster.find(x => x.id === 'm-zugzwang');
const epd = fen => fen.split(' ').slice(0, 4).join(' ');
const reserve = muster.gehtNicht.find(x => x.fehlt === 'tempo');
const wartezug = muster.gehtNicht.find(x => x.fehlt === 'vollstaendig');

test('MU Zugzwang: drei Eröffnungen, zwei verschiedene Widerlegungen, vollständig offline', () => {
  assert.equal(muster.geht.length, 3);
  assert.equal(muster.gehtNicht.length, 2);
  assert.deepEqual(new Set(muster.geht.map(x => x.aus)), new Set(['e-slawisch', 'e-caro-kann', 'e-spanisch']));
  assert.deepEqual(pruefeMuster3(muster), []);
  const anfang = {'e-slawisch':'d4 d5 c4 c6 ', 'e-caro-kann':'e4 c6 ', 'e-spanisch':'e4 e5 Nf3 Nc6 Bb5 '};
  for (const x of [...muster.geht, ...muster.gehtNicht]) {
    assert.ok(x.s.startsWith(anfang[x.aus]), x.id);
    assert.equal(spiele(x.s).fen(), x.fen);
    assert.equal(x.folge.length, 2);
    assert.equal(x.rechnung.motor.t, 26);
  }
});

test('MU Zugzwang: alle legalen Verteidigungen verlieren, Aussetzen rettet', () => {
  for (const x of muster.geht) {
    const tb = x.rechnung.tablebase, c = spiele(x.m, x.fen);
    assert.equal(tb.vorher.tb, 'win');
    assert.equal(tb.zug.tb, 'loss');
    assert.deepEqual(tb.zug.zuege.map(z => z.san).sort(), c.moves().sort());
    assert.ok(tb.zug.zuege.every(z => z.tb === 'win'));
    assert.equal(tb.nullzug.tb, 'draw');
    assert.equal(tb.nullzug.fen, nullzug3(c.fen()));
    const f = epd(c.fen()).split(' '), n = epd(tb.nullzug.fen).split(' ');
    assert.notEqual(f[1], n[1]);
    f[1] = n[1];
    assert.deepEqual(f, n);
  }
});

test('MU Zugzwang: Bauernreserve und Königswarten erhalten die Ergebnisklasse', () => {
  for (const [x, piece] of [[reserve, 'p'], [wartezug, 'k']]) {
    const tb = x.rechnung.tablebase, c = spiele(x.m, x.fen);
    assert.equal(tb.vorher.tb, 'win');
    assert.equal(tb.zug.tb, 'draw');
    assert.equal(tb.vorher.zuege.find(z => z.san === x.besser).tb, 'loss');
    assert.equal(c.move(x.folge[1]).piece, piece);
  }
  assert.equal(spiele(reserve.s).get('a6').type, 'p');
  assert.equal(reserve.folge[1], 'a5');
  assert.equal(wartezug.folge[1], 'Kf7');
  const ja = muster.geht.find(x => x.id === reserve.paar).s.split(' '), nein = reserve.s.split(' ');
  assert.deepEqual(nein.flatMap((m, i) => m === ja[i] ? [] : [i]), [nein.length - 1]);
});

for (const [name, aendere] of [
  ['fehlender Nullzugbeleg', x => {delete x.rechnung.tablebase.nullzug;}],
  ['gewöhnlicher Gewinn als Nullzugbeleg', x => {x.rechnung.tablebase.nullzug = x.rechnung.tablebase.vorher;}],
  ['widersprüchliche Projektion', x => {x.rechnung.tablebase.zug.zuege[0].tb = 'draw';}],
  ['vertauschte Zugrechte', x => {x.rechnung.tablebase.zug.fen = nullzug3(x.rechnung.tablebase.zug.fen);}],
  ['veränderte Originalantwort', x => {x.rechnung.tablebase.vorher.antwort.dtz++;}],
  ['falsche Quelle', x => {x.rechnung.tablebase.vorher.quelle.url = 'https://example.invalid/';}],
  ['fehlender Zusatzrechnungsbeleg', x => {delete x.rechnung.motor;}],
]) test('MU Zugzwang weist ab: ' + name, () => {
  const x = structuredClone(muster.geht[0]);
  aendere(x);
  assert.ok(pruefeZugzwang3(x).length);
});

test('MU Zugzwang: selbst mit neuem Hash darf kein legaler Verteidigerzug fehlen', () => {
  const b = structuredClone(muster.geht[0].rechnung.tablebase.zug);
  b.antwort.moves.pop(); b.zuege.pop();
  b.quelle.sha256 = createHash('sha256').update(JSON.stringify(b.antwort)).digest('hex');
  assert.ok(pruefeTablebase3(b, b.fen).some(e => e.includes('nicht vollständig')));
});

test('MU Zugzwang: Quellurteil muss mit den Zugklassen übereinstimmen', () => {
  const b = structuredClone(muster.geht[0].rechnung.tablebase.vorher);
  b.tb = b.antwort.category = 'draw';
  b.quelle.sha256 = createHash('sha256').update(JSON.stringify(b.antwort)).digest('hex');
  assert.ok(pruefeTablebase3(b, b.fen).some(e => e.includes('widerspricht')));
});

test('MU Zugzwang: fehlende Bedingung muss in der besten Verteidigung sichtbar sein', () => {
  for (const x of [reserve, wartezug]) {
    const falsch = structuredClone(x);
    falsch.fehlt = x.fehlt === 'tempo' ? 'vollstaendig' : 'tempo';
    assert.ok(pruefeZugzwang3(falsch, true).length);
    falsch.fehlt = x.fehlt; falsch.besser = x.m;
    assert.ok(pruefeZugzwang3(falsch, true).some(e => e.includes('Ergebnisklasse')));
  }
});

test('MU Zugzwang: das Bauernpaar bleibt eine reine Versetzung mit gleichem Inventar', () => {
  const p = structuredClone(muster), x = p.gehtNicht.find(x => x.fehlt === 'tempo');
  const partner = p.geht.find(y => y.id === x.paar);
  const a = spiele(x.s), b = spiele(partner.s);
  assert.equal(a.get('a6').type, 'p'); assert.equal(b.get('a5').type, 'p');
  p.gehtNicht[0].paar = 'unbekannt';
  assert.ok(pruefeMuster3(p).some(e => e.includes('Paar fehlt')));
});
