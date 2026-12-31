// GG.7: Der schlanke Export kapitel/goering-plan.json (tools/goering-export.mjs) gibt nach auspacken() denselben Übungsbaum wie kurse/plan/goering.json.
// Die Ast-Kennungen (EPD|Zug) sind Schlüssel im Lernstand stand.kap.goering.a: jede Abweichung würde gespeicherten Stand verwaisen lassen.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';import {epd} from '../kurse.js';
import * as S from '../kapitel/goering-stand.js';

const lies=n=>JSON.parse(fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'));
const P=lies('kurse/plan/goering.json'),K=lies('kurse/e-goering.json'),X=lies('kapitel/goering-plan.json'),Q=S.auspacken(X);
const G1=S.baue(P,K),G2=S.baue(Q,K);
const zufall=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;

test('Export: höchstens 150 KB', () => {
  const n = fs.statSync(new URL('../kapitel/goering-plan.json', import.meta.url)).size;
  assert.ok(n <= 150e3, n + ' Bytes');
});

test('Export: dieselben Knoten mit denselben Feldern, die baue() und die Übung lesen', () => {
  assert.deepEqual(Object.keys(Q.knoten).sort(), Object.keys(P.knoten).sort(), 'Plan neu gebaut? node tools/goering-export.mjs');
  for (const [e, k] of Object.entries(P.knoten)) {
    const q = Q.knoten[e], san = L => (L || []).map(x => x.san);
    assert.deepEqual([q.s, q.ply, q.am, q.pv], [k.s, k.ply, k.am, k.pv || ''], e);
    assert.deepEqual(san(q.z), san(k.z), e);
    assert.deepEqual(san(q.gesund), san(k.gesund), e);
  }
  assert.deepEqual(Q.fallen, P.fallen);
  assert.deepEqual([Q.z, Q.abwaegung.vor.s, Q.abwaegung.empfehlung, Q.plaene.map(p => p.gegen)], [P.z, P.abwaegung.vor.s, P.abwaegung.empfehlung, P.plaene.map(p => p.gegen)]);
});

test('Export: derselbe Übungsbaum (Äste samt Anteil, Fallenorte, Übungspunkte)', () => {
  const ast = a => ({id: a.id, s: a.s, san: a.san, pflicht: a.pflicht, quelle: a.quelle, n: a.n, anteil: a.anteil});
  assert.deepEqual(G2.aeste.map(ast), G1.aeste.map(ast));
  assert.deepEqual(G2.fallen.map(f => [f.id, f.a, f.e]), G1.fallen.map(f => [f.id, f.a, f.e]));
  assert.deepEqual(G2.punkte, G1.punkte);
  assert.deepEqual(G2.pflichtFehlt, G1.pflichtFehlt);
  assert.deepEqual(S.texte(Q), S.texte(P));
});

test('Export: dieselben Übungen Zug für Zug, auch mit Fehler und Widerlegung', () => {
  for (const p of G1.punkte) for (const fehler of [false, true]) {
    const lauf = G => {
      const U = S.uebung(G, {}, p, {tag: 0, rng: zufall(p.teil + 3)}), o = [];
      for (let i = 0; i < 40 && !U.ende; i++) {
        if (new Chess(U.fen).turn() == 'b') { o.push(S.schwarz(G, U, {})); continue; }
        const e = epd(U.fen), k = G.N[e], gut = new Set([...(k?.gesund || []).map(g => g.san), k?.z?.[0]?.san, U.leit.get(e)]);
        const san = fehler && !U.eigene && !U.versuch ? new Chess(U.fen).moves().find(m => !gut.has(m)) : U.leit.get(e) || k.z[0].san;
        let r = S.zug(G, U, san, {sek: 3}); if (r?.art == 'engine') r = S.zug(G, U, san, {sek: 3, verlust: 20});
        o.push([san, r.ok, r.art, r.widerlegung, r.muster]);
      }
      return [o, U.ende, S.bewerte(G, {}, U, 0)];
    };
    assert.deepEqual(lauf(G2), lauf(G1), 'Teil ' + p.teil + (fehler ? ' mit Fehler' : ''));
  }
});

test('mitZiel: G ohne Funktion (wie nach postMessage aus dem Worker) findet seine Ziele wieder', () => {
  const H = S.mitZiel(structuredClone({...G2, ziel: undefined}));
  for (const a of G1.aeste) assert.equal(H.ziel(a.id).id, a.id);
  const n = S.naechstes(H, {}, 0, zufall());
  assert.ok(n && H.ziel(n.z.id));
});
