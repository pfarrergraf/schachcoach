import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Chess} from '../chess.js';
import {pruefeMuster3, eFesselung, tausch, reingewinn, spiele, MUSTER3, STELLEN3, zugfolge3} from '../tools/kurs-muster.mjs';

const plan = JSON.parse(readFileSync(new URL('../kurse/plan/muster.json', import.meta.url), 'utf8'));
const p = plan.muster.find(x => x.id === 'm-fesselung-e-linie');
const spec = MUSTER3['m-fesselung-e-linie'];
const nach = x => {const c = spiele('', x.fen), zug = c.move(x.m); return {c, zug};};

test('Schlagabtausch: billigster Schläger zuerst, Aufhören erlaubt, Fesselungen zählen', () => {
  // Turm schlägt ungedeckten Springer.
  assert.equal(tausch('4k3/8/8/4n3/8/8/8/4RK2 w - - 0 1', 'e5'), 3);
  // Springer vom Bauern gedeckt: Turm schlägt nicht.
  assert.equal(tausch('4k3/8/3p4/4n3/8/8/8/4RK2 w - - 0 1', 'e5'), 0);
  // Bauer greift den gedeckten Springer an: Springer gegen Bauer.
  assert.equal(tausch('4k3/8/3p4/4n3/3P4/8/8/5K2 w - - 0 1', 'e5'), 2);
  // Der Läufer d6 deckt e5, ist aber auf der d-Linie gefesselt und darf nicht zurückschlagen.
  assert.equal(tausch('3k4/8/3b4/4n3/8/8/8/3RRK2 w - - 0 1', 'e5'), 3);
  assert.equal(tausch('3k4/8/3b4/4n3/8/8/8/4RK2 w - - 0 1', 'e5'), 0);
});

test('MU.3 Fesselung auf der e-Linie: vier geht aus drei Eröffnungen, der gefesselte Stein fällt', () => {
  assert.equal(p.geht.length, 4);
  assert.deepEqual(new Set(p.geht.map(x => x.aus)), new Set(['e-russisch', 'e-vierspringer', 'e-philidor']));
  assert.deepEqual(new Set(p.gehtNicht.map(x => x.fehlt)), new Set(['bindung', 'druck']));
  assert.deepEqual(p.bedingungen.map(b => b.k), ['bindung', 'druck']);
  assert.deepEqual(p.in, ['e-russisch', 'e-philidor', 'e-vierspringer']);
  // Schwarz zieht in zwei Stellungen den Schlüsselzug.
  assert.deepEqual(p.geht.map(x => x.fen.split(' ')[1]).sort(), ['b', 'b', 'w', 'w']);
  for (const x of p.geht) {
    const {c, zug} = nach(x), f = eFesselung(c, zug).find(y => y.gefesselt && y.neu);
    assert.ok(f, x.id);
    assert.ok(f.gewinn >= 2 && !f.vorher, x.id);
    assert.ok(['n', 'b'].includes(c.get(f.stein).type), x.id);
    const hinter = c.get(f.hinter).type;
    assert.ok(hinter === 'k' || hinter === 'q', x.id);
    assert.ok(spec.motiv(c, zug), x.id);
    assert.ok(spec.folge(x), x.id);
    assert.equal(x.folge.at(-1).replace(/[+#]$/, '').slice(-2), f.stein, x.id + ': Folge endet beim Schlag');
    assert.ok(reingewinn(x.fen, x.folge) >= 2, x.id);
    assert.equal(x.rechnung.verlustCp, 0, x.id);
  }
  assert.deepEqual(pruefeMuster3(p), []);
});

test('MU.3 Fesselung auf der e-Linie: Gegenbeispiele ohne Bindung und ohne Druck, je ein versetzter Stein', () => {
  const ohne = p.gehtNicht.find(x => x.fehlt === 'bindung');
  const a = nach(ohne), f = eFesselung(a.c, a.zug);
  // Der Läufer e6 steht zwischen Springer e5 und König e8.
  assert.ok(f.some(y => y.stein === 'e5' && !y.gefesselt && y.hinter === 'e6'));
  assert.equal(ohne.folge[1], 'Nxf3+');
  assert.ok(spec.fehlt.bindung.antwort(ohne.folge[1], a.zug));
  assert.ok(!spec.motiv(a.c, a.zug));
  const druck = p.gehtNicht.find(x => x.fehlt === 'druck');
  const b = nach(druck), g = eFesselung(b.c, b.zug).find(y => y.stein === 'e4');
  // Der Läufer bleibt gefesselt, aber der Bauer f3 deckt ihn: Der Tausch gewinnt keine Figur.
  assert.ok(g.gefesselt && g.neu && g.gewinn < 2);
  assert.ok(new Chess(druck.fen).get('f3')?.type === 'p');
  assert.ok(spec.fehlt.druck.brett(b.c, b.zug));
  for (const x of p.gehtNicht) {
    assert.equal(x.s, zugfolge3(STELLEN3.find(y => y.id === x.id)));
    assert.ok(x.rechnung.verlustCp >= 150, x.id);
  }
});

test('MU.3 Fesselung auf der e-Linie: Rückgewinn, vertauschte Bedingungen und vorher hängende Steine werden verworfen', () => {
  const bad = f => {const q = structuredClone(p); f(q); assert.ok(pruefeMuster3(q).length);};
  bad(q => {for (const x of q.gehtNicht) x.fehlt = x.fehlt === 'bindung' ? 'druck' : 'bindung';});
  bad(q => {q.geht[0].folge = q.geht[0].folge.slice(0, 2);});
  // Italienisch: Der Bauer gewinnt den gefesselten Läufer e3, doch Weiß holt den Läufer d5 sofort zurück.
  const s = 'e4 e5 Nf3 Nc6 Bc4 Nf6 Qe2 Be7 c3 d5 exd5 Nxd5 Nxe5 Be6 Nxc6 bxc6 d3 a5 d4 O-O Nd2 c5 Nf3 c6 dxc5 Bxc5 Bd2 Re8 Bxd5 Bxd5 Be3 f5 O-O-O';
  const fen = spiele(s).fen(), it = {fen, m:'f4', folge:['f4', 'c4', 'fxe3']};
  assert.ok(spec.motiv(...(() => {const c = spiele('', fen); return [c, c.move('f4')];})()));
  assert.equal(reingewinn(fen, it.folge), 1);
  assert.ok(!spec.folge(it));
  // Ein Stein, der schon vorher mit Gewinn zu schlagen war, zählt nicht als Fesselungsgewinn.
  const c = new Chess('4k3/8/8/4n3/3P4/8/8/R5K1 w - - 0 1'), zug = c.move('Re1');
  assert.ok(eFesselung(c, zug).every(y => y.vorher));
  assert.ok(!spec.motiv(c, zug));
});
