// GG.1: kurse/plan/goering.json – tiefer Baum des Göring-Gambits (ohne Engine, nur Prüfung der Datei).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';

const read = n => fs.readFileSync(new URL('../' + n, import.meta.url), 'utf8');
const P = JSON.parse(read('kurse/plan/goering.json')), H = JSON.parse(read('human.json')), EL = JSON.parse(read('elite.json'));
const epd = c => c.fen().split(' ').slice(0, 4).join(' ');
const stellung = s => { const c = new Chess(); if (s) for (const m of s.split(' ')) c.move(m); return c; };
const knoten = s => P.knoten[epd(stellung(s))];
const K = Object.entries(P.knoten);
const G = 'e4 e5 Nf3 Nc6 d4 exd4 c3';

test('Kopf: Göring-Gambit für Weiß, Quellen und Regeln genannt', () => {
  assert.equal(P.id, 'e-goering'); assert.equal(P.seite, 'w'); assert.equal(P.z, G);
  assert.equal(P.kern, epd(stellung(G)));
  for (const q of ['human', 'elite', 'roh', 'engine']) assert.ok(P.quellen[q], q);
  assert.ok(P.quellen.roh.partien >= 100);
  assert.ok(P.quellen.engine.tiefe >= 24 && P.quellen.engine.schluesseltiefe >= 30);
  for (const r of ['schwarz', 'weiss', 'anteil', 'tiefe', 'schluessel', 'laenge']) assert.ok(P.regeln[r], r);
  assert.ok(K.length >= 500, `nur ${K.length} Stellungen`);
});

test('jede Stellung: Zugfolge legal, Schlüssel passt, Wert und Tiefe', () => {
  for (const [k, n] of K) {
    const c = stellung(n.s);
    assert.equal(epd(c), k, n.s); assert.equal(n.ply, n.s ? n.s.split(' ').length : 0, n.s); assert.equal(n.am, c.turn());
    if (n.ende) { assert.ok(c.isGameOver(), n.s); continue; }
    assert.ok(Number.isInteger(n.cp) || Number.isInteger(n.matt), `kein Wert: ${n.s}`);
    assert.ok(n.t >= 24, `Tiefe ${n.t}: ${n.s}`);
    assert.ok(n.linien.length >= Math.min(2, c.moves().length), n.s);
    for (const l of n.linien) { const d = new Chess(c.fen()); for (const m of l.pv.split(' ')) d.move(m); }
    for (const z of n.z || []) {
      const d = new Chess(c.fen()); const m = d.move(z.san); assert.equal(m.san, z.san);
      assert.ok(P.knoten[epd(d)], `Kind fehlt: ${n.s} ${z.san}`);
      assert.ok(['kern', 'pflicht', 'daten', 'engine'].includes(z.grund), z.grund);
    }
    if (n.ply >= 7 && n.z) assert.equal(n.z.filter(z => z.empf).length <= 1, true);
  }
});

test('Schlüsselstellungen: Tiefe 30 und drei Varianten', () => {
  const S = K.filter(([, n]) => n.schluessel && !n.ende);
  assert.ok(S.length >= 20, `nur ${S.length}`);
  for (const [, n] of S) {
    assert.ok(n.t >= 30, `Tiefe ${n.t}: ${n.s}`);
    assert.equal(n.linien.length, Math.min(3, stellung(n.s).moves().length), n.s);
    for (const w of n.schluessel) assert.ok(['weggabelung', 'opfer', 'einzig', 'gefaehrlich'].includes(w), w);
  }
  for (const art of ['weggabelung', 'opfer', 'einzig', 'gefaehrlich']) assert.ok(S.some(([, n]) => n.schluessel.includes(art)), art);
  for (const s of [G, G + ' dxc3', G + ' dxc3 Nxc3']) assert.ok(knoten(s).schluessel?.includes('weggabelung'), s);
  for (const s of [G + ' dxc3 Nxc3 Bc5 Bc4 d6 O-O Nf6', G + ' d5 exd5 Qxd5 cxd4']) assert.ok(knoten(s).schluessel?.includes('gefaehrlich'), s);
});

test('Häufigkeiten nur mit n, kein Anteil unter n = 100, human.json und elite.json richtig übernommen', () => {
  let mitDaten = 0;
  for (const [k, n] of K) {
    if (!n.daten) continue; mitDaten++;
    for (const [q, d] of Object.entries(n.daten)) {
      assert.ok(Number.isInteger(d.n) && d.n > 0, q);
      for (const e of d.z) { const a = q === 'roh' ? e[2] : e[1]; if (d.n < 100) assert.equal(a, null, `${q} ${n.s} ${e[0]}`); }
    }
    if (n.daten.human) assert.equal(n.daten.human.n, H[k][0]);
    if (n.daten.elite) assert.equal(n.daten.elite.n, EL[k][0]);
    if (n.daten.roh) assert.equal(n.daten.roh.z.reduce((s, e) => s + e[1], 0), n.daten.roh.n);
  }
  assert.ok(mitDaten >= 30);
});

test('Äste: Pflichtantworten und jede Antwort ab 5 % (n >= 100) sind da', () => {
  const kinder = s => (knoten(s).z || []).map(z => z.san);
  for (const m of ['dxc3', 'd5', 'Nf6', 'd3', 'Bc5', 'd6', 'Nge7', 'Qe7']) assert.ok(kinder(G).includes(m), '4…' + m);
  for (const m of ['Bb4', 'Bc5', 'd6', 'Nf6']) assert.ok(kinder(G + ' dxc3 Nxc3').includes(m), '5…' + m);
  assert.ok(kinder(G + ' dxc3 Nxc3').length >= 6, 'seltene Züge nach 5.Sxc3');
  const nach4 = knoten(G + ' dxc3').z; assert.deepEqual(nach4.map(z => z.san), ['Nxc3', 'Bc4']); assert.ok(nach4[0].empf);
  assert.equal(kinder(G + ' dxc3 Bc4')[0], 'cxb2');
  assert.deepEqual(kinder(G + ' dxc3 Bc4 cxb2'), ['Bxb2']);
  assert.deepEqual(kinder(G + ' d5 exd5'), ['Qxd5']); assert.deepEqual(kinder(G + ' d5 exd5 Qxd5'), ['cxd4']);
  for (const [, n] of K) if (n.am === 'b' && n.ply >= 7 && n.ply < 30 && n.daten && !n.ende)
    for (const [q, d] of Object.entries(n.daten)) if (d.n >= 100) for (const e of d.z) {
      const a = q === 'roh' ? e[2] : e[1];
      if (a >= .05) assert.ok(n.z.some(z => z.san === e[0]), `${n.s}: ${e[0]} (${q} ${a}) fehlt`);
    }
  // Weiß hat nach dem Kern genau einen Zug, außer bei der Abwägung 5.Sxc3/5.Lc4
  for (const [, n] of K) if (n.am === 'w' && n.ply >= 7 && n.z && n.s !== G + ' dxc3') assert.equal(n.z.length, 1, n.s);
});

test('Hauptwege bis Zug 15, Hauptfolge bis Zug 30 oder Matt', () => {
  for (const [, n] of K) if (!n.z && !n.ende) assert.ok(n.ply >= 30, `Weg endet zu früh: ${n.s}`);
  const hf = P.hauptfolge.split(' ');
  // bis zum 30. Zug von Weiß (Halbzug 59) oder Matt; endet sie früher in Zugwiederholung, zählt das nicht
  assert.ok(hf.length >= 59 || stellung(P.hauptfolge).isCheckmate(), `Hauptfolge ${hf.length} Halbzüge`);
  assert.ok(P.hauptfolgeEnde);
  assert.ok(P.hauptfolge.startsWith(G + ' dxc3 Nxc3'));
  const c = new Chess();
  for (const m of hf) { const n = P.knoten[epd(c)]; assert.equal(n.z[0].san, m); assert.ok(n.haupt); c.move(m); }
});

test('Abwägung 5.Sxc3 gegen 5.Lc4 mit Zahlen', () => {
  const A = P.abwaegung;
  for (const k of ['nxc3', 'bc4', 'bxb2']) { assert.ok(Number.isInteger(A[k].cp) || Number.isInteger(A[k].matt), k); assert.ok(A[k].t >= 30, k); assert.equal(A[k].cp, knoten(A[k].s).cp); }
  assert.ok(['Nxc3', 'Bc4'].includes(A.empfehlung));
  assert.equal(A.empfehlung === 'Nxc3', A.nxc3.cp >= A.bc4.cp - 15);
  assert.match(A.grund, /5\.Sxc3/);
});

// GG.6: jeder gesunde Zug zählt beim Üben als richtig, also muss der Baum sie je Weißknoten kennen
const aussicht = cp => 100 / (1 + Math.exp(-.00368208 * cp));
const zahl = g => g.matt != null ? Math.sign(g.matt) * (10000 - 10 * Math.abs(g.matt)) : g.cp;
test('gesund: an jedem Weißknoten ab dem 5. Zug alle Züge unter 5 Punkten Verlust, legal und gerechnet', () => {
  assert.ok(P.regeln.gesund);
  let n8 = 0, fremd = 0;
  for (const [, n] of K) {
    if (n.am !== 'w' || n.ply < 8 || !n.z) { assert.equal(n.gesund, undefined, n.s); continue; }
    n8++;
    const c = stellung(n.s), g = n.gesund;
    assert.ok(Array.isArray(g) && g.length >= 1, `gesund fehlt: ${n.s}`);
    assert.equal(g[0].verlust, 0, n.s);
    assert.equal(new Set(g.map(x => x.san)).size, g.length, n.s);
    for (let i = 0; i < g.length; i++) {
      const x = g[i]; assert.equal(new Chess(c.fen()).move(x.san).san, x.san, `${n.s}: ${x.san}`);
      const v = aussicht(zahl(g[0])) - aussicht(zahl(x)); // genau, `verlust` ist auf 0,1 gerundet
      assert.ok(v >= 0 && v < 5, `${n.s}: ${x.san} ${v}`);
      assert.ok(Math.abs(x.verlust - v) < .06, `${n.s}: ${x.san}`);
      if (i) assert.ok(g[i - 1].verlust <= x.verlust, n.s);
    }
    // weniger Züge als legal: der nächste wäre nicht mehr gesund (MultiPV war groß genug); sonst sind alle legalen Züge gesund
    assert.ok(g.length <= c.moves().length, n.s);
    // der Baumzug ist gesund; Ausnahme nur, wenn ihn allein Stockfish gewählt hat und die breitere Suche einen anderen vorzieht
    if (!g.some(x => x.san === n.z[0].san)) { fremd++; assert.equal(n.z[0].grund, 'engine', n.s); }
  }
  assert.ok(n8 >= 500, `nur ${n8} Weißknoten`);
  assert.ok(fremd <= 3, `${fremd} Baumzüge nicht gesund`);
  const kennt = (s, m) => assert.ok(knoten(s).gesund.some(x => x.san === m), `${s}: ${m}`);
  kennt(G + ' dxc3', 'Nxc3'); kennt(G + ' dxc3', 'Bc4');
  kennt(G + ' dxc3 Nxc3 d6 Bc4 Bg4', 'Qb3');
  kennt(G + ' dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6', 'Ba3'); kennt(G + ' dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6', 'e5');
});
