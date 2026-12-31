// GG.2: Pläne und Fallen in kurse/plan/goering.json (ohne Engine, nur Prüfung der gespeicherten Rechnung).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';
import {FALLEN, PLAENE, KOEDER, TRAEGT} from '../tools/goering-fallen.mjs';
import {GESUND, aussicht} from '../tools/goering-baum.mjs';

const P = JSON.parse(fs.readFileSync(new URL('../kurse/plan/goering.json', import.meta.url), 'utf8'));
const spiel = weg => { const c = new Chess(); for (const m of (P.z + ' ' + weg).trim().split(' ')) assert.ok(c.move(m), weg + ' ' + m); return c; };
const folge = (c, s) => { for (const m of s.split(' ').filter(Boolean)) c.move(m); return c; }; // wirft bei illegalem Zug
const SAN = /\b(?:[QRBN][a-h]?[1-8]?x?[a-h][1-8]|O-O)\b/;

test('Fallen: vier für Weiß, zwei für Schwarz, alle Themen', () => {
  assert.equal(P.fallen.length, FALLEN.length);
  assert.ok(P.fallen.filter(f => f.wer === 'w').length >= 4);
  assert.ok(P.fallen.filter(f => f.wer === 'b').length >= 2);
  const themen = new Set(P.fallen.filter(f => f.wer === 'w').map(f => f.thema));
  for (const t of ['db3-f7', 'lxf7', 'e5', 'offene-linien']) assert.ok(themen.has(t), t);
  assert.equal(new Set(P.fallen.map(f => f.id)).size, P.fallen.length);
  assert.ok(P.regeln.fallen && P.regeln.plaene);
});

test('Fallen: Köder kostet, Steller spielt gesund, Abwehr ist gesund, Strafe und Abwehr sind legal', () => {
  for (const f of P.fallen) {
    assert.ok(f.orte.length >= 1 && f.frei.length >= 1, f.id);
    for (const t of [f.titel, f.muster, f.strafe]) assert.ok(t && !SAN.test(t), f.id + ': ' + t);
    for (const o of f.orte) {
      const w = `${f.id}: ${o.weg} | ${o.zug}`, c = spiel(o.weg), opfer = f.wer === 'w' ? 'b' : 'w';
      assert.equal(c.turn(), opfer, w);
      assert.ok(o.verlust >= KOEDER, w + ' kostet ' + o.verlust);
      // Wert vor und nach dem Köder passt zum Verlust (Sicht des Opfers)
      const v = x => x.matt != null ? Math.sign(x.matt) * 10000 : x.cp, s = opfer === 'w' ? 1 : -1;
      assert.ok(aussicht(s * v(o.vor)) - aussicht(s * v(o.nach)) >= KOEDER - 3, w + ' Werte');
      assert.ok(o.gesund.length >= 1 && o.gesund.every(x => x.verlust < GESUND), w);
      assert.ok(!o.gesund.some(x => x.san === o.zug), w + ' Köder ist gesund');
      assert.ok(o.gesund.some(x => x.san === o.abwehr.san), w + ' Abwehr nicht gesund');
      assert.ok(o.setzer.every(x => x.verlust < GESUND), w + ' Steller');
      assert.equal(o.setzer.length, o.weg.split(' ').filter((_, i) => (i % 2 === 0) === (f.wer === 'b')).length, w + ' alle Züge des Stellers');
      const c1 = new Chess(c.fen()); c1.move(o.zug); folge(c1, o.strafe.folge);
      folge(new Chess(c.fen()), o.abwehr.folge);
      assert.ok(o.strafe.folge.length > 0 && o.abwehr.folge.startsWith(o.abwehr.san), w);
      assert.ok(o.t >= 24, w + ' Tiefe');
      // der Text nennt einen richtigen Zug auf Deutsch
      const de = s => s.replace(/^O-O$/, '0-0').replace(/[NBRQK]/g, x => ({N: 'S', B: 'L', R: 'T', Q: 'D', K: 'K'})[x]).replace(/[+#]/g, '');
      assert.ok(o.gesund.some(x => o.text.includes(de(x.san))), w + ': Text nennt keinen gesunden Zug');
      if (o.frueher) { assert.ok(o.weg.startsWith(o.frueher.weg), w); folge(spiel(o.frueher.weg), o.frueher.abwehr.folge); assert.ok(o.frueher.gesund.some(x => x.san === o.frueher.abwehr.san) && o.frueher.gesund.every(x => x.verlust < GESUND), w); }
    }
    for (const o of f.frei) {
      const c = spiel(o.weg); assert.equal(c.turn(), f.wer === 'w' ? 'b' : 'w', f.id + ' frei');
      assert.ok(o.verlust < GESUND, `${f.id} frei ${o.weg} | ${o.zug}`); c.move(o.zug);
      assert.ok(f.orte.some(x => x.zug === o.zug), `${f.id}: Zwilling ${o.zug} hat keinen Köder mit demselben Zug`);
    }
  }
});

test('Fallen: die von KAI genannten Verteidigungen stehen drin', () => {
  const ort = (weg, zug) => P.fallen.flatMap(f => f.orte).find(o => o.weg === weg && o.zug === zug);
  assert.equal(ort('dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5', 'Ne4').abwehr.san, 'd5');        // 8…d5!
  assert.equal(ort('dxc3 Nxc3 d6 Bc4 Bg4 Qb3', 'Bxf3').abwehr.san, 'Qd7');                 // 7…Dd7
  assert.ok(ort('dxc3 Nxc3 d6 Bc4 Bg4 Qb3', 'Bxf3').strafe.folge.endsWith('#'));          // 8.Lxf7+ Ke7 9.De6#
  assert.equal(ort('dxc3 Nxc3 d6 Bc4 Be6 Bxe6 fxe6 Qb3 Qc8 Ng5 Nd4 Qa4+ Nc6 Nb5', 'a6').frueher.abwehr.san, 'Nd8'); // 9…Sd8
});

test('Pläne: ruhige Verteidigung und 4…d5, jeder Zug gesund, Weiß trägt', () => {
  assert.deepEqual(P.plaene.map(p => p.gegen), PLAENE.map(p => p.gegen));
  for (const g of ['dxc3 Nxc3 Bc5 Bc4 d6 O-O Nf6', 'dxc3 Nxc3 d6 Bc4 Nf6 O-O', 'd5 exd5 Qxd5 cxd4']) assert.ok(P.plaene.some(p => p.gegen === g), g);
  for (const p of P.plaene) {
    const c = spiel(p.gegen);
    assert.ok(p.zuege.length >= 10, p.id);
    assert.equal(p.zuege.map(z => z.san).join(' '), p.folge, p.id);
    for (const z of p.zuege) {
      assert.equal(c.turn(), z.am, p.id + ' ' + z.san);
      assert.ok(z.verlust < GESUND, `${p.id}: ${z.san} kostet ${z.verlust}`);
      assert.ok(z.matt != null ? z.matt > 0 : aussicht(z.cp) >= TRAEGT, `${p.id}: ${z.san} Wert ${z.cp}`);
      // wo der Baum gesunde Züge kennt, steht der weiße Planzug darunter
      const k = P.knoten[c.fen().split(' ').slice(0, 4).join(' ')];
      if (z.am === 'w' && k?.gesund) assert.ok(k.gesund.some(x => x.san === z.san), `${p.id}: ${z.san} nicht gesund laut Baum`);
      c.move(z.san);
    }
    assert.ok(p.minAussicht >= TRAEGT && p.idee.length > 100 && !SAN.test(p.idee.replace(/\b\d,\d+\b/g, '')), p.id);
    assert.ok(/kein(en)? Vorteil/.test(p.idee), p.id + ': ehrlicher Satz zum Preis');
  }
});
