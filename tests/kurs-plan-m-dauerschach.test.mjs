import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Chess} from '../chess.js';
import {pruefeMuster3, remis3, dauerschach, spiele, MUSTER3, STELLEN3, zugfolge3} from '../tools/kurs-muster.mjs';

const plan = JSON.parse(readFileSync(new URL('../kurse/plan/muster.json', import.meta.url), 'utf8'));
const p = plan.muster.find(x => x.id === 'm-dauerschach');
const spec = MUSTER3['m-dauerschach'];
const cp = w => w.matt !== undefined ? Math.sign(w.matt) * (10000 - 10 * Math.abs(w.matt)) : w.cp;
const nach = x => {const c = spiele('', x.fen), zug = c.move(x.m); return {c, zug};};

test('MU.3 Dauerschach: vier Rettungen aus vier Eröffnungen, Remis statt Gewinn', () => {
  assert.equal(p.geht.length, 4);
  assert.equal(new Set(p.geht.map(x => x.aus)).size, 4);
  assert.deepEqual(new Set(p.gehtNicht.map(x => x.fehlt)), new Set(['schutz', 'notlage']));
  assert.ok(p.bedingungen.some(b => b.k === 'zyklus'));
  for (const x of p.geht) {
    const sign = x.fen.split(' ')[1] === 'w' ? 1 : -1, r = x.rechnung;
    assert.ok(Math.abs(cp(r.zugwert)) <= 50, x.id);
    assert.ok(r.verlustCp <= 30, x.id);
    const schach = v => {const c = new Chess(x.fen); c.move(v.folge[0]); return c.inCheck();};
    const ruhig = r.vorher.varianten.find(v => !schach(v));
    assert.ok(ruhig && sign * cp(ruhig.wert) <= -200, x.id + ': ohne Schach verloren');
    assert.ok(spec.folge(x), x.id);
    const {c, zug} = nach(x), d = dauerschach(c);
    assert.ok(spec.motiv(c, zug), x.id);
    assert.deepEqual(d.schutz, [], x.id);
    assert.ok(d.weiter.every(k => k.schachs.length), x.id);
    assert.ok(!spec.fehlt.notlage.brett(c, zug), x.id + ': kein Gewinn liegen gelassen');
  }
  assert.deepEqual(pruefeMuster3(p), []);
});

test('MU.3 Dauerschach: Gegenbeispiele mit Schutz und ohne Notlage, je ein versetzter Stein', () => {
  const schutz = p.gehtNicht.find(x => x.fehlt === 'schutz');
  const {c, zug} = nach(schutz);
  assert.ok(dauerschach(c).schutz.includes(schutz.folge[1]));
  assert.ok(spec.fehlt.schutz.antwort(schutz.folge[1], zug));
  const not = p.gehtNicht.find(x => x.fehlt === 'notlage');
  const b = nach(not);
  // Das Dauerschach hält noch, aber der bessere Zug schlägt die ungedeckte Dame.
  assert.ok(spec.motiv(b.c, b.zug));
  assert.equal(cp(not.rechnung.zugwert), 0);
  assert.ok(spec.fehlt.notlage.brett(b.c, b.zug));
  assert.equal(new Chess(not.fen).move(not.besser).captured, 'q');
  for (const x of p.gehtNicht) {
    const quelle = STELLEN3.find(y => y.id === x.id);
    assert.equal(x.s, zugfolge3(quelle));
    assert.ok(x.rechnung.verlustCp >= 150, x.id);
  }
});

test('MU.3 Dauerschach: Prüfung verwirft Gewinn statt Rettung, gewinnende Alternativen und vertauschte Bedingungen', () => {
  const bad = f => {const q = structuredClone(p); f(q); assert.ok(pruefeMuster3(q).length);};
  bad(q => {q.geht[0].rechnung.vorher.varianten.find((v, i) => i > 0).wert = {cp:-100};});
  bad(q => {for (const x of q.gehtNicht) x.fehlt = x.fehlt === 'schutz' ? 'notlage' : 'schutz';});
  bad(q => {q.geht[1].folge = q.geht[1].folge.slice(0, 3);});
  // Eine Königsflucht ist am Brett belegt, nicht nur durch die Rechnung.
  bad(q => {q.gehtNicht.find(x => x.fehlt === 'notlage').fehlt = 'zyklus';});
  bad(q => {q.gehtNicht.find(x => x.fehlt === 'schutz').fehlt = 'zyklus';});
  // Ein besseres Remisschach macht kein lehrreiches Gegenbeispiel.
  const x = p.geht[0], r = structuredClone(x.rechnung);
  r.vorher.varianten[0] = {wert:{cp:0}, t:26, folge:[x.m]};
  r.vorher.varianten[1] = {wert:{cp:-400}, t:26, folge:[new Chess(x.fen).moves().find(m => !m.includes('+'))]};
  assert.ok(remis3(x.fen, r.vorher.varianten[1].folge[0], r, true).includes('besser ist selbst ein Remisschach'));
  // Klar gewinnender Schlüsselzug ist keine Rettung.
  const w = structuredClone(x.rechnung);
  w.vorher.varianten[0].wert = {cp:x.fen.includes(' w ') ? 400 : -400};
  assert.ok(remis3(x.fen, x.m, w, false).includes('Remisschwelle'));
});
