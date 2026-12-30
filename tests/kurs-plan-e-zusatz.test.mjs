import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons/london.js';
import {epd, verlust, londonZusatz, fehlzugStatistik, rechneLondonZusatz} from '../tools/kurs-linien.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const k = JSON.parse(read('kurse/plan/eroeffnungen.json')).kurse[0];
const human = JSON.parse(read('human.json'));
const replay = (fen, z) => {const c = new Chess(fen); for (const m of z) assert.equal(c.move(m).san, m); return c;};

test('KE.5: beide Fallen aus Lektionen, beste Verteidigung, Strafe und ehrlicher Gesund-Vergleich', () => {
  assert.deepEqual(k.fallen.map(f => f.art), ['stellen', 'meiden']);
  assert.equal(k.rechnungZusatz.lektionenSha256, createHash('sha256').update(read('lessons/london.js')).digest('hex'));
  assert.equal(k.rechnungZusatz.stellungen.length, 8);
  for (const f of k.fallen) {
    const l = LESSONS.find(l => l.id === f.quelle.id);
    const original = l.line.map(m => typeof m === 'string' ? m : Array.isArray(m) ? m[0] : m.m);
    assert.deepEqual(f.z, original.slice(0, f.quelle.at));
    const c = replay(new Chess().fen(), f.z);
    assert.equal(c.fen(), f.fen); assert.equal(epd(c), f.epd);
    c.move(f.stellen); assert.equal(c.fen(), f.gestellt.fen);
    assert.equal(c.turn(), f.art === 'stellen' ? 'b' : 'w');
    assert.equal(f.verteidigung.fen, c.fen());
    const verteidigung = k.rechnungZusatz.stellungen.find(s => s.fen === c.fen());
    assert.deepEqual(f.verteidigung.z, verteidigung.varianten[0].z);
    replay(c.fen(), f.verteidigung.z);
    const seite = c.turn(); c.move(f.fehler);
    assert.equal(f.strafe.fen, c.fen());
    assert.deepEqual(f.strafe.z, k.rechnungZusatz.stellungen.find(s => s.fen === c.fen()).varianten[0].z);
    replay(c.fen(), f.strafe.z);
    assert.equal(f.verlust, verlust(verteidigung.cp, f.strafe.cp, seite));
    assert.ok(f.verlust >= 15);
    assert.equal(f.gesund.schwelle, 5);
    assert.equal(f.gesund.abstand, verlust(f.gesund.andererCp, f.gesund.cp, f.seite));
    assert.equal(f.gesund.erfuellt, f.gesund.abstand <= f.gesund.schwelle);
    assert.equal(f.gesund.erfuellt, true);
    assert.notEqual(f.gesund.besterAnderer, f.stellen);
    assert.equal(f.gesund.andererFolge[0], f.gesund.besterAnderer);
    replay(f.fen, f.gesund.andererFolge);
    for (const line of [f.strafe, f.verteidigung]) {
      assert.equal(line.t, 26); assert.equal(line.h, 'E'.repeat(line.z.length));
    }
  }
});

test('KE.5: Fehlzug-Anteile nur bei belegtem Zug und n ab 100, fehlende Daten niemals null Prozent', () => {
  for (const f of k.fallen) {
    assert.deepEqual(f.haeufigkeit, fehlzugStatistik(f.gestellt.fen, f.fehler, human));
    assert.equal(f.haeufigkeit.status, 'stellung-nicht-erfasst');
    assert.equal(f.haeufigkeit.n, 0); assert.ok(!('anteil' in f.haeufigkeit));
  }
  const fen = new Chess().fen(), e = epd(new Chess());
  for (const n of [0, 99, 100, 1000]) {
    const s = fehlzugStatistik(fen, 'e4', {[e]: [n, [['e4', .75, 0]]]});
    assert.equal('anteil' in s, n >= 100);
    if (n >= 100) assert.equal(s.anteil, .75);
  }
  const fehlt = fehlzugStatistik(fen, 'd4', {[e]: [1000, [['e4', .75, 0]]]});
  assert.equal(fehlt.status, 'zug-nicht-erfasst'); assert.ok(!('anteil' in fehlt));
});

test('KE.5: ähnliches Lxh7+-Paar mit lokalem Halbzug und stärkster Gegenwehr für mu', () => {
  assert.deepEqual(k.muster.map(m => m.geht), [false, true, false]);
  assert.deepEqual(k.muster.map(m => m.ort.at), [20, 22, 22]);
  for (const m of k.muster) {
    assert.equal(m.id, 'm-griechisches-geschenk'); assert.equal(m.zuordnung, 'mu');
    assert.ok(!('kennungVorschlag' in m));
    assert.equal(m.epd, epd(new Chess(m.fen)));
    const c = replay(m.fen, [m.zug]);
    assert.equal(c.fen(), m.antwort.fen); replay(c.fen(), m.antwort.z);
    assert.equal(m.verlust, verlust(m.cp, m.nach, 'w'));
    assert.equal(m.geht, m.nach > 0 && m.verlust < 5);
  }
  assert.equal(k.muster[0].fen, k.fallen[0].fen);
  assert.equal(k.muster[1].fen, k.fallen[0].strafe.fen);
  assert.deepEqual(k.muster[1].antwort.z.slice(0, 3), ['Kxh7', 'Ng5+', 'Kg6']);
});

test('KE.5: Originalpartie, Stufen und erreichbare Statistik-Stellungen ohne zusätzliche Quelle', () => {
  const p = k.hauptfilm.kandidaten.find(p => p.id === k.partie.id);
  assert.equal(k.partie.z, p.z); assert.equal(k.partie.adresse, p.url);
  assert.equal(k.partie.ergebnis, '1-0'); assert.equal(k.partie.jahr, 2023);
  assert.equal(replay(new Chess().fen(), k.partie.z.split(' ')).history().length, k.partie.halbzuege);
  assert.equal(k.abschnitte[0].von, 0); assert.equal(k.abschnitte.at(-1).bis, 87);
  k.abschnitte.forEach((a, i) => {
    if (i) assert.equal(a.von, k.abschnitte[i - 1].bis);
    assert.ok(a.bis > a.von); assert.ok([1400, 1800, 2200].includes(a.stufe));
    assert.equal(a.vertiefung, a.stufe > 1400);
  });
  assert.deepEqual(k.stat.map(s => s.art), ['kern', 'weggabelung', 'falle', 'falle', 'abweichung']);
  for (const s of k.stat) {
    const e = s.ort.art === 'hauptfilm' ? k.hauptfilm.stellungen[s.ort.at - 1].epd :
      s.ort.art === 'kern' ? k.kern : k.fallen.find(f => f.id === s.ort.id).gestellt.epd;
    assert.equal(s.epd, e);
  }
});

test('KE.5: vertauschte Werte, illegale PV und falsche Rechenherkunft werden abgewiesen', async () => {
  const r = structuredClone(k.rechnungZusatz);
  assert.deepEqual(londonZusatz(r, human, k.hauptfilm).fallen, k.fallen);
  for (const mutate of [r => r.threads = 9, r => r.tiefe = 22,
    r => r.lektionenSha256 = 'f'.repeat(64), r => r.stellungen[0].cp++,
    r => r.stellungen[0].varianten[0].z[0] = 'e4', r => r.stellungen.pop()]) {
    const bad = structuredClone(r); mutate(bad);
    assert.throws(() => londonZusatz(bad, human, k.hauptfilm));
  }
  await assert.rejects(rechneLondonZusatz('repo-cache.json', {}), /Externer Cache/);
});
