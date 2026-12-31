// GG.3: Meisterkurs kurse/e-goering.json (erzeugt von tools/goering-kurs.mjs) gegen die Forderungen aus KB.1/KB.2 und GG.3
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';

const lies = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const K = lies('kurse/e-goering.json'), W = lies('kurse/e-goering.wert.json'), buch = lies('book.json'), G = lies('kurse/plan/goering.json');
const P = Ku.bilder(K), F = P.filter(b => b.frage), neben = T => T.art == 'abweichung' || T.art == 'falle' || T.tiefer;

test('GG.3 Kurs: Prüfung ohne Fehler, Form wie die Serie', () => {
  assert.deepEqual(Ku.pruefe(K, {wert: W, buch}), []);
  assert.equal(K.seite, 'w'); assert.equal(K.stand, 'entwurf'); assert.equal(K.stufe, 1400);
  assert.ok(K.muster.includes('m-f7-f2') && K.muster.includes('m-koenig-im-zentrum'));
  assert.equal(K.ueben.length, 2); assert.ok(K.kurzfassung.length >= 1);
  const gezeigt = new Set([...K.teile.flatMap(t => t.muster || []), ...P.flatMap(b => [...(b.muster || []), ...(b.frage?.muster || [])])]);
  for (const m of K.muster) assert.ok(gezeigt.has(m), `${m} wird nie gezeigt`);
});

test('GG.3 Kurs: Kern mit 8 bis 12 Haltepunkten, mindestens sechs Fragen, vier davon mit Karte', () => {
  const kern = F.filter(b => b.haupt);
  assert.ok(kern.length >= 8 && kern.length <= 12, `Kern ${kern.length}`);
  assert.ok(F.length >= 6); assert.ok(F.filter(b => b.frage.karte).length >= 4);
  for (const b of F) assert.ok(b.frage.q.length > 40 && !/^Was spielst du\?$/.test(b.frage.q), b.frage.q);
});

test('GG.3 Kurs: angenommen und abgelehnt, Fallen beider Seiten, Vertiefungen ab 1600, eine Tafel', () => {
  const T = K.teile, fallen = T.filter(t => t.art == 'falle');
  assert.ok(fallen.some(t => t.fuer == 'w') && fallen.some(t => t.fuer == 'b'));
  for (const t of fallen) assert.ok(typeof t.gesund == 'boolean' && t.verteidigung?.s, t.k);
  assert.ok(T.some(t => !neben(t) && (t.s || '').startsWith('e4 e5 Nf3 Nc6 d4 exd4 c3 d5') || t.z.some(x => Array.isArray(x) && x[0] == 'd5') && t.s == 'e4 e5 Nf3 Nc6 d4 exd4 c3'), 'Ablehnung mit d5 im Kern');
  assert.ok(T.filter(t => t.tiefer).every(t => t.stufe > K.stufe));
  assert.equal(P.filter(b => b.stat && b.haupt).length, 1);
});

test('GG.3 Kurs: Hauptfilm bis Zug 30, letzter Teil endet mit einem Satz', () => {
  const H = P.filter(b => b.haupt && b.fen), last = H[H.length - 1];
  assert.ok(+last.fen.split(' ')[5] >= 30, last.fen);
  const z = K.teile[K.teile.length - 1].z; assert.equal(typeof z[z.length - 1], 'string');
});

test('GG.3 Kurs: jeder ok-Zug einer Frage ist im Baum gesund oder Baumzug (GG.6: gesunde Züge zählen als richtig)', () => {
  for (const b of F) {const n = G.knoten[Ku.epd(b.fen)]; if (!n?.gesund) continue; // vor dem Gambit (Buch) ohne gesund
    const gut = new Set([...(n.gesund || []).map(g => g.san), ...(n.z || []).map(z => z.san)]);
    for (const s of [b.frage.m, ...Object.keys(b.frage.ok || {})]) assert.ok(gut.has(s.replace(/[!?]+$/, '')), `${b.frage.q.slice(0, 40)}: ${s}`);
    for (const s of Object.keys(b.frage.w || {})) assert.ok(!(n.gesund || []).some(g => g.san == s), `w-Zug ${s} ist gesund`)}
});

test('GG.3 Kurs: keine deutsche Kurznotation und keine Person in gesprochenen Sätzen', () => {
  for (const t of Ku.texte(K, {})) {if (!t) continue;
    assert.deepEqual(Ku.deutsch?.(t) || [], [], t); assert.doesNotMatch(t, /in deinen Partien|nicht erfasst|zu wenig Partien/i, t)}
});
