import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Chess} from '../chess.js';
import {aussicht, verlust, zugzeichen, sanFolge, schluessel, londonPilot,
  rechnePilot, pruefeRechnung, rechenQuelle} from '../tools/kurs-linien.mjs';

const p = londonPilot(), engine = {name: 'Testengine, keine Abnahme', sha256: 'a'.repeat(64)};
const uci = m => m.from + m.to + (m.promotion || '');

test('KE.3: Verlust folgt der ziehenden Farbe; Zeichen an den vereinbarten Schwellen', () => {
  assert.equal(aussicht(0), 50);
  assert.ok(Math.abs(aussicht(200) + aussicht(-200) - 100) < 1e-10);
  assert.equal(verlust(100, 0, 'w'), verlust(-100, 0, 'b'));
  assert.equal(verlust(0, 100, 'w'), 0);
  assert.equal(verlust(0, -100, 'b'), 0);
  assert.deepEqual([0, 4.999, 5, 9.999, 10, 14.999, 15, 100].map(zugzeichen), ['', '', '?!', '?!', '?', '?', '??', '??']);
  assert.deepEqual(sanFolge(p.start.fen, ['e2e4', 'e7e5', 'g1f3']), ['e4', 'e5', 'Nf3']);
  assert.throws(() => sanFolge(p.start.fen, ['e2e5']));
});

test('KE.3: Schlüssel markieren beide Seiten einer Abweichung und beide Fehlerfarben', () => {
  const werte = Array.from({length: 88}, () => ({cp: 0}));
  werte[1].cp = -200; // Weiß verliert mit dem ersten Halbzug.
  werte[2].cp = 200; // Schwarz verliert mit dem zweiten Halbzug.
  const g = schluessel(p, werte);
  assert.ok(g[0].includes('verlust-ab-5'));
  assert.ok(g[1].includes('verlust-ab-5'));
  assert.ok(g[2].includes('nach-verlust-ab-5'));
  assert.ok(g[14].includes('buchabweichung'));
  assert.ok(g[15].includes('nach-buchabweichung'));
  assert.ok(g.some(s => s.includes('opfer-kandidat')));
  werte.at(-1).cp = 9920;
  assert.ok(schluessel(p, werte).at(-1).includes('mattabschluss'));
  assert.ok(!g.some(s => s.includes('materialuebergang')), 'London bleibt ein Damen-/Turmmittelspiel');
  const c = new Chess('3qk3/8/8/3r4/8/8/8/R2QK3 w Q - 0 1'), start = {fen: c.fen()};
  c.move('Qxd5');
  const ende = schluessel({start, z: 'Qxd5', stellungen: [{fen: c.fen()}], quelle: 'test',
    kandidaten: [{id: 'test', buchAbweichung: {at: 1}}]});
  assert.ok(ende[0].includes('materialuebergang'));
  assert.ok(ende[1].includes('nach-materialuebergang'));
});

test('KE.3: fortsetzbar, Tiefe 22/26, drei legale Varianten, Cache an Quelle und Engine gebunden', async () => {
  const ordner = mkdtempSync(join(tmpdir(), 'ke-rechnung-test-')), cacheDatei = join(ordner, 'cache.json');
  let aufrufe = 0;
  const analyse = async (fen, {depth, multi}) => {
    aufrufe++;
    const c = new Chess(fen);
    const cp = fen === p.stellungen[0].fen ? 200 : 0;
    return c.moves({verbose: true}).slice(0, multi).map(m => ({cp, depth, pv: [uci(m)]}));
  };
  try {
    const r = await rechnePilot(p, cacheDatei, {analyse, engine, fortschritt() {}});
    assert.equal(r.stellungen.length, 88);
    assert.ok(aufrufe >= 88);
    assert.equal(r.quelle, rechenQuelle(p));
    assert.ok(r.stellungen[0].zeichen, 'Weißer Fehler markiert');
    assert.ok(r.stellungen[1].zeichen, 'Schwarzer Fehler markiert');
    for (const s of r.stellungen) {
      assert.equal(s.t, s.gruende.length ? 26 : 22);
      assert.equal(s.varianten.length, s.gruende.length ? 3 : 1);
    }
    const n = aufrufe;
    assert.deepEqual(await rechnePilot(p, cacheDatei, {analyse, engine, fortschritt() {}}), r);
    assert.equal(aufrufe, n, 'Keine einzige Suche beim Wiederaufnehmen');
    await assert.rejects(rechnePilot(p, cacheDatei, {analyse, engine: {...engine, name: 'Anders'}}), /Cache passt nicht/);
    await assert.rejects(rechnePilot({...p, z: p.z + ' Kh8'}, cacheDatei, {analyse, engine}), /Cache passt nicht/);
    await assert.rejects(rechnePilot(p, cacheDatei, {analyse, engine, threads: 9}), /acht Threads/);
    await assert.rejects(rechnePilot(p, cacheDatei, {analyse, engine, threads: 1.5}), /acht Threads/);
    await assert.rejects(rechnePilot(p, 'relativ.json', {analyse, engine}), /Externe Cachedatei/);
    for (const aendere of [
      t => { t.stellungen.pop(); },
      t => { t.stellungen[14].t = 22; },
      t => { t.stellungen[0].cp = 1; },
      t => { t.stellungen[0].zeichen = ''; },
      t => { t.stellungen[0].nach = 999; },
      t => { t.stellungen[0].seite = 'b'; },
      t => { t.stellungen[0].widerlegung = []; },
      t => { t.stellungen[0].varianten[0].z = ['e5']; },
      t => { t.stellungen[14].varianten.pop(); },
      t => { t.buchvergleich[0].abstand = 99; },
      t => { t.buchvergleich.pop(); },
    ]) {
      const defekt = structuredClone(r); aendere(defekt);
      assert.throws(() => pruefeRechnung(p, defekt));
    }
    assert.ok(Object.keys(JSON.parse(readFileSync(cacheDatei, 'utf8')).k).length >= 88);
  } finally { rmSync(ordner, {recursive: true, force: true}); }
});

test('KE.3: eine abgebrochene Runde verliert keine bereits vollständige Stellung', async () => {
  const ordner = mkdtempSync(join(tmpdir(), 'ke-abbruch-test-')), datei = join(ordner, 'cache.json');
  let n = 0;
  const analyse = async (fen, {depth, multi}) => {
    if (++n === 3) throw Error('Unterbrochen');
    return new Chess(fen).moves({verbose: true}).slice(0, multi).map(m => ({cp: 0, depth, pv: [uci(m)]}));
  };
  try {
    await assert.rejects(rechnePilot(p, datei, {analyse, engine, fortschritt() {}}), /Unterbrochen/);
    assert.equal(Object.keys(JSON.parse(readFileSync(datei, 'utf8')).k).length, 2);
    await assert.rejects(rechnePilot(p, join(ordner, 'kurz.json'), {
      engine, fortschritt() {}, analyse: async () => [{cp: 0, depth: 21, pv: ['d2d4']}],
    }), /Unvollständige Engine-Antwort/);
  } finally { rmSync(ordner, {recursive: true, force: true}); }
});

test('KE.3: veröffentlichte Rechnung passt zum Buchstart und zur Partie samt Mattabschluss', () => {
  const plan = JSON.parse(readFileSync(new URL('../kurse/plan/eroeffnungen.json', import.meta.url), 'utf8'));
  assert.ok(plan.kurse[0].rechnung, 'London-Rechnung muss veröffentlicht sein');
  const r = pruefeRechnung(p, plan.kurse[0].rechnung);
  assert.equal(r.stellungen.at(-1).at, 87);
  assert.match(r.engine.name, /^Stockfish/);
  assert.ok(r.stellungen.some(s => s.zeichen));
  assert.equal(r.schluss.art, 'engine-nach-aufgabe');
  assert.equal(r.schluss.ab, 87);
  assert.equal(r.schluss.fen, p.stellungen.at(-1).fen);
  assert.equal(new Chess(r.schluss.fen).turn(), 'b');
  assert.equal(new Chess(r.schluss.drohung.fen).turn(), 'w');
  assert.match(r.schluss.drohung.annahme, /keine Partieabfolge/);
  assert.deepEqual(r.schluss.drohung.z, ['Qxg8+', 'Kxg8', 'Ra8+', 'Kf7', 'Rf8#']);
  const neben = new Chess(r.schluss.drohung.fen);
  const ast = r.schluss.drohung.abzweige[0];
  r.schluss.drohung.z.slice(0, ast.at).forEach(m => neben.move(m));
  assert.deepEqual(neben.moves().sort(), ['Kf7', 'Kh7']);
  ast.z.forEach(m => neben.move(m));
  assert.ok(neben.isCheckmate());
  for (const [fen, zweig] of [[r.schluss.drohung.fen, r.schluss.drohung],
    [r.schluss.fen, r.schluss.besteVerteidigung]]) {
    const c = new Chess(fen);
    zweig.z.forEach(m => assert.equal(c.move(m).san, m));
    assert.ok(c.isCheckmate());
    assert.equal(zweig.h, 'E'.repeat(zweig.z.length));
  }
  assert.equal(r.schluss.besteVerteidigung.z[0], 'Qf4+');
  const auswahl = r.stellungen.at(-1).varianten[r.schluss.besteVerteidigung.rang - 1];
  assert.equal(auswahl.cp, r.stellungen.at(-1).cp, 'Auswahl nur unter gleichwertigen Mattverteidigungen');
  assert.deepEqual(auswahl.z, r.schluss.besteVerteidigung.z);
  assert.ok(r.schluss.besteVerteidigung.gleichwertigeAnfaenge.includes('Qf4+'));
  assert.equal(r.schluss.besteVerteidigung.mattIn, 8);
  const kaputt = structuredClone(r);
  kaputt.schluss.besteVerteidigung.z.pop();
  assert.throws(() => pruefeRechnung(p, kaputt));
  for (const s of r.stellungen.filter(s => s.zeichen)) {
    assert.ok(s.t >= 26);
    assert.deepEqual(s.besteVerteidigung, s.varianten[0].z);
    const c = new Chess(r.stellungen[s.at + 1].fen);
    s.widerlegung.forEach(m => c.move(m));
  }
});
