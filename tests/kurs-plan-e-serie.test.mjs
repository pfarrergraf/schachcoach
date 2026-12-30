import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, existsSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {Chess} from '../chess.js';
import {epd, verlust, SERIE, serieBuch, rechneSerienKurs, rechneSerie} from '../tools/kurs-linien.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const texte = {plan: read('kurse/plan/eroeffnungen.json'), human: read('human.json'), linien: read('linien.json')};
const plan = JSON.parse(texte.plan), human = JSON.parse(texte.human);
const kurs = id => plan.kurse.find(k => k.id === id);
const replay = (fen, z) => { const c = new Chess(fen); for (const m of z) assert.equal(c.move(m).san, m); return c; };

// Deterministischer Ersatz für Stockfish: Material plus Rauschen aus dem FEN-Hash.
const wert = {p: 100, n: 300, b: 300, r: 500, q: 900, k: 0};
function statisch(c) {
  const m = c.board().flat().filter(Boolean).reduce((s, p) => s + (p.color === 'w' ? 1 : -1) * wert[p.type], 0);
  return m + createHash('md5').update(c.fen()).digest()[0] - 128;
}
let aufrufe = 0;
async function analyse(fen, {depth, multi}) {
  aufrufe++;
  const c = new Chess(fen), seite = c.turn() === 'w' ? 1 : -1;
  return c.moves({verbose: true}).map(m => {
    const b = new Chess(fen); b.move(m);
    const cp = b.isCheckmate() ? 9990 : seite * statisch(b);
    return {cp, depth, pv: [m.from + m.to + (m.promotion || '')]};
  }).sort((a, b) => b.cp - a.cp || a.pv[0].localeCompare(b.pv[0])).slice(0, multi);
}
function ctxFuer(k) {
  const cache = new Map();
  const suche = async (fen, depth, multi) => {
    const key = `${depth}|${multi}|${fen}`;
    if (!cache.has(key)) {
      const lines = await analyse(fen, {depth, multi}), c = new Chess(fen), s = c.turn() === 'w' ? 1 : -1;
      cache.set(key, {cp: s * lines[0].cp, t: depth, varianten: lines.map(l => {
        const b = new Chess(fen), m = b.move({from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4), promotion: l.pv[0][4]});
        return {cp: s * l.cp, t: depth, z: [m.san]};
      })});
    }
    return cache.get(key);
  };
  return {human, buch: serieBuch(texte.linien, k.seite), suche};
}

function pruefeKurs(k, r) {
  const p = r.hauptfolge, z = p.z.split(' ');
  assert.deepEqual(z.slice(0, p.kern), k.z.split(' '), 'Kernfolge vorn');
  assert.equal(p.h.length, z.length); assert.match(p.h, /^[BSE]+$/);
  assert.equal(p.quellen.length, z.length);
  const ende = replay(new Chess().fen(), z);
  assert.ok(z.length >= SERIE.laenge || ende.isCheckmate(), 'Hauptfolge erreicht Zug 30 oder Matt, kein frühes Remis');
  p.stellungen.forEach((s, i) => assert.equal(s.fen, replay(new Chess().fen(), z.slice(0, i + 1)).fen()));
  // Buchzüge stehen wirklich in linien.json an dieser Stellung.
  const buch = serieBuch(texte.linien, k.seite);
  [...p.h].forEach((h, i) => {
    if (h !== 'B') return;
    const q = p.quellen[i], l = buch.find(l => l.id === q.id);
    assert.equal(l.z[q.at], z[i]);
    assert.equal(l.pos[q.at], epd(replay(new Chess().fen(), z.slice(0, i))));
  });
  // S-Züge: belegter Anteil, n ≥ 100 (Kernzüge ausgenommen, die sind gesetzt).
  [...p.h].forEach((h, i) => { if (h === 'S' && !p.quellen[i].kern) assert.ok(p.quellen[i].n >= SERIE.nMin); });
  const rs = r.rechnung.stellungen;
  assert.equal(rs.length, z.length + 1);
  rs.forEach((s, i) => {
    assert.ok(s.t >= (s.gruende.length && !s.ende ? 26 : 22));
    if (i < z.length) {
      assert.equal(s.gespielt, z[i]);
      assert.ok(Math.abs(s.verlust - verlust(s.cp, rs[i + 1].cp, s.seite)) < 1e-9);
    }
    for (const v of s.varianten) replay(s.fen, v.z);
  });
  assert.ok(r.abweichungen.length <= SERIE.abwAnzahl);
  const haupt = new Set([new Chess().fen(), ...p.stellungen.map(s => s.fen)].map(f => epd(new Chess(f))));
  for (const a of r.abweichungen) {
    const c = replay(new Chess().fen(), a.z);
    assert.equal(c.fen(), a.fen); assert.ok(!haupt.has(a.epd));
    assert.notEqual(new Chess(a.knoten.fen).turn(), k.seite, 'Abweichung zieht der Gegner');
    assert.equal(a.haeufigkeit.status, 'belegt'); assert.ok(a.knoten.n >= SERIE.nMin);
    replay(a.fen, a.folge.z);
    assert.equal(a.folge.stellungen.length, a.folge.z.length + 1);
  }
  for (const f of r.fallen) {
    assert.ok(f.gestellt.at >= (f.quelle.ort.art === 'hauptfilm' ? p.kern : r.abweichungen[f.quelle.ort.rang - 1].z.length), 'Falle erst ab dem Kern');
    const vor = replay(new Chess().fen(), f.z);
    assert.equal(vor.fen(), f.fen);
    vor.move(f.stellen); assert.equal(vor.fen(), f.gestellt.fen);
    assert.equal(vor.turn(), f.fehlerSeite);
    assert.equal(f.fehlerSeite === k.seite, f.art === 'meiden');
    assert.equal(f.haeufigkeit.status, 'belegt'); assert.ok(f.haeufigkeit.anteil >= SERIE.anteilMin);
    vor.move(f.fehler); replay(vor.fen(), f.strafe.z);
    replay(f.gestellt.fen, f.verteidigung.z);
    assert.ok(f.verlust22 >= SERIE.fallenVerlust);
  }
  assert.equal(r.fallenSuche.length, 2);
  for (const q of r.fragen) {
    assert.equal(new Chess(q.fen).turn(), k.seite);
    assert.notEqual(q.m, q.w); assert.ok(q.verlust >= SERIE.frageVerlust);
    const c = new Chess(q.fen); c.move(q.w); replay(c.fen(), q.widerlegung.z);
  }
  assert.ok(r.fragen.length <= SERIE.fragenMax);
  assert.equal(r.stat[0].epd, k.kern);
}

test('KE-Serie: Italienisch (Weiß) mit Ersatz-Engine vollständig und legal', async () => {
  const k = kurs('e-italienisch'), r = await rechneSerienKurs(k, ctxFuer(k));
  pruefeKurs(k, r);
  assert.ok(r.hauptfolge.h.startsWith('BBBBB'), 'Kern und Buch aus ital');
  assert.equal(r.partie, null);
});

test('KE-Serie: Caro-Kann (Schwarz) mit Ersatz-Engine', async () => {
  for (const id of ['e-caro-kann']) {
    const k = kurs(id), r = await rechneSerienKurs(k, ctxFuer(k));
    pruefeKurs(k, r);
  }
});

test('KE-Serie: London nur Fallen, Hauptfilm bleibt unberührt', async () => {
  const k = kurs('e-london'), r = await rechneSerienKurs(k, ctxFuer(k));
  assert.equal(r.nurFallen, true); assert.equal(r.hauptfolge, undefined);
  assert.equal(r.fallenSuche.length, 2);
  for (const f of r.fallen) assert.equal(f.haeufigkeit.status, 'belegt');
});

test('KE-Serie: externer Ordner, fortsetzbar, kein zweites Rechnen', async () => {
  await assert.rejects(rechneSerie(new URL('../_serie', import.meta.url).pathname, {analyse, engine: {}, texte}), /Externer Ordner/);
  const dir = mkdtempSync(join(tmpdir(), 'ke-serie-'));
  try {
    const engine = {name: 'stub', sha256: '0'.repeat(64)}, log = () => {};
    aufrufe = 0;
    const a = await rechneSerie(dir, {analyse, engine, texte, nur: ['e-slawisch'], log});
    assert.deepEqual(a, ['e-slawisch']); assert.ok(aufrufe > 0);
    assert.ok(existsSync(join(dir, 'e-slawisch.json')) && existsSync(join(dir, 'e-slawisch.cache.json')));
    rmSync(join(dir, 'e-slawisch.json'));
    aufrufe = 0;
    await rechneSerie(dir, {analyse, engine, texte, nur: ['e-slawisch'], log});
    assert.equal(aufrufe, 0, 'Cache trägt die zweite Runde');
    const r = JSON.parse(readFileSync(join(dir, 'e-slawisch.json'), 'utf8'));
    assert.equal(r.humanSha256, createHash('sha256').update(texte.human).digest('hex'));
    pruefeKurs(kurs('e-slawisch'), r);
  } finally { rmSync(dir, {recursive: true, force: true}); }
});
