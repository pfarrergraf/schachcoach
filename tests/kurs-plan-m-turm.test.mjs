import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Chess} from '../chess.js';
import {pruefeMuster3, siebteReihe, reingewinn, spiele, MUSTER3, STELLEN3, zugfolge3} from '../tools/kurs-muster.mjs';

const plan = JSON.parse(readFileSync(new URL('../kurse/plan/muster.json', import.meta.url), 'utf8'));
const p = plan.muster.find(x => x.id === 'm-turm-siebte');
const spec = MUSTER3['m-turm-siebte'];
const nach = x => {const c = spiele('', x.fen), zug = c.move(x.m); return {c, zug};};
const probe = (fen, san) => {const c = new Chess(fen), zug = c.move(san); return {c, zug, t:siebteReihe(c, zug)};};

test('Turm auf der siebten Reihe: Einbruch, Ziele und Sicherheit am Brett', () => {
  // Turm dringt ein, Bauern auf der siebten Reihe und König auf der Grundreihe.
  const a = probe('6k1/pp3ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Rd7');
  assert.deepEqual(a.t, {bauern:['a7', 'b7', 'f7', 'g7', 'h7'], koenig:'g8', sicher:true});
  assert.ok(spec.motiv(a.c, a.zug));
  // Der schwarze Turm d8 schlägt den eingedrungenen Turm: nicht sicher.
  const b = probe('3r2k1/pp3ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Rd7');
  assert.equal(b.t.sicher, false);
  const c = probe('2r3k1/pp3ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Rd7');
  assert.equal(c.t.sicher, true);
  const d = probe('6k1/pp1r1ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1', 'Rc7');
  assert.equal(d.t.sicher, false);
  assert.ok(!spec.motiv(d.c, d.zug));
  assert.ok(spec.fehlt.einbruch.brett(d.c, d.zug));
  assert.ok(spec.fehlt.einbruch.antwort('Rxc7', d.zug));
  // Schwarz dringt auf die zweite Reihe ein.
  const e = probe('3r2k1/6pp/8/8/8/8/PP3PPP/6K1 b - - 0 1', 'Rd2');
  assert.deepEqual(e.t, {bauern:['a2', 'b2', 'f2', 'g2', 'h2'], koenig:'g1', sicher:true});
  // Schlägt der Turm beim Eindringen eine Figur, ist das gewöhnlicher Materialgewinn.
  assert.equal(probe('6k1/pp1n1ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Rxd7').t, null);
  // Ein Bauer darf beim Eindringen fallen.
  assert.ok(probe('6k1/pp3ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1', 'Rxb7').t);
  // Ein Turm, der schon auf der siebten Reihe steht, dringt nicht mehr ein.
  assert.equal(probe('6k1/pp1R1ppp/8/8/8/8/5PPP/6K1 w - - 0 1', 'Rc7').t, null);
});

test('MU.3 Turm auf der siebten Reihe: geht aus drei Eröffnungen, der Turm holt auf der Reihe Material', () => {
  assert.ok(p.geht.length >= 3);
  assert.deepEqual(new Set(p.geht.map(x => x.aus)), new Set(['e-caro-kann', 'e-spanisch', 'e-italienisch']));
  assert.deepEqual(p.bedingungen.map(b => b.k), ['einbruch', 'aktivitaet']);
  assert.deepEqual(p.in, ['e-caro-kann', 'e-spanisch', 'e-italienisch']);
  // Auch Schwarz dringt einmal ein.
  assert.ok(p.geht.some(x => x.fen.split(' ')[1] === 'b'));
  for (const x of p.geht) {
    const {c, zug} = nach(x), t = siebteReihe(c, zug);
    assert.ok(t?.sicher, x.id);
    assert.ok(spec.motiv(c, zug), x.id);
    assert.ok(spec.folge(x), x.id);
    // Der eingedrungene Turm schlägt später auf derselben Reihe.
    const h = spiele(x.folge, x.fen).history({verbose:true});
    assert.ok(h.some((a, i) => i > 0 && i % 2 === 0 && a.piece === 'r' && a.captured && a.to[1] === zug.to[1]), x.id);
    assert.ok(reingewinn(x.fen, x.folge) >= 1, x.id);
    assert.ok(x.rechnung.verlustCp <= 30, x.id);
  }
  assert.deepEqual(pruefeMuster3(p), []);
});

test('MU.3 Turm auf der siebten Reihe: Gegenbeispiele ohne sicheres Feld und mit Gegenspiel, je ein versetzter Stein', () => {
  const ein = p.gehtNicht.find(x => x.fehlt === 'einbruch');
  const a = nach(ein);
  // Der Turm e1 statt d4 deckt d7 nicht: Der König schlägt den Turm.
  assert.equal(siebteReihe(a.c, a.zug).sicher, false);
  assert.equal(ein.folge[1], 'Kxd7');
  assert.ok(spec.fehlt.einbruch.antwort(ein.folge[1], a.zug));
  assert.ok(!spec.motiv(a.c, a.zug));
  const akt = p.gehtNicht.find(x => x.fehlt === 'aktivitaet');
  const b = nach(akt);
  // Der Turm e7 steht sicher, doch ohne den Läufer f3 zieht der Läufer d7 mit Schach weg und gibt die Dame frei.
  assert.ok(siebteReihe(b.c, b.zug).sicher);
  assert.ok(spec.motiv(b.c, b.zug));
  assert.equal(akt.folge[1], 'Bc6+');
  assert.ok(new Chess(akt.fen).get('d3')?.type === 'b');
  assert.ok(spec.fehlt.aktivitaet.antwort(akt.folge[1], b.zug));
  for (const x of p.gehtNicht) {
    assert.equal(x.s, zugfolge3(STELLEN3.find(y => y.id === x.id)));
    assert.ok(x.rechnung.verlustCp >= 150, x.id);
  }
});

test('MU.3 Turm auf der siebten Reihe: vertauschte Bedingungen und Folgen ohne Schlag werden verworfen', () => {
  const bad = f => {const q = structuredClone(p); f(q); assert.ok(pruefeMuster3(q).length);};
  bad(q => {for (const x of q.gehtNicht) x.fehlt = x.fehlt === 'einbruch' ? 'aktivitaet' : 'einbruch';});
  bad(q => {q.geht[0].folge = q.geht[0].folge.slice(0, 2);});
  // Der Turm zieht ein, der Gegner schlägt ihn: keine Folge des Musters.
  const fen = '6k1/pp1r1ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1';
  assert.ok(!spec.folge({fen, m:'Rc7', folge:['Rc7', 'Rxc7']}));
  // Der Turm zieht ein und schlägt danach einen Bauern auf der Reihe.
  assert.ok(spec.folge({fen:'6k1/pp3ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', m:'Rd7', folge:['Rd7', 'Kf8', 'Rxb7']}));
});

test('MU.3 Turm auf der siebten Reihe: Der Plan trägt mit gerechnetem Abstand zum besten Zug ohne Einbruch', () => {
  assert.equal(spec.abstand, 100);
  const centi = w => w.cp ?? Math.sign(w.matt) * (10000 - Math.abs(w.matt) * 10);
  for (const x of p.geht) {
    const sign = x.fen.split(' ')[1] === 'w' ? 1 : -1;
    const ohne = x.rechnung.vorher.varianten.find(v => {const d = spiele('', x.fen); return !spec.motiv(d, d.move(v.folge[0]));});
    assert.ok(ohne, x.id);
    assert.ok(sign * (centi(x.rechnung.zugwert) - centi(ohne.wert)) >= 100, x.id);
  }
  // Ohne Abstand (der beste andere Zug gewinnt genauso) wird die Stellung verworfen.
  const q = structuredClone(p), x = q.geht.find(y => y.id === 'turm-italienisch');
  const ohne = x.rechnung.vorher.varianten.find(v => v.folge[0] !== x.m);
  ohne.wert = {cp:x.rechnung.zugwert.cp - 50};
  assert.ok(pruefeMuster3(q).some(e => e.includes('Abstand zum besten Zug ohne Muster')));
});
