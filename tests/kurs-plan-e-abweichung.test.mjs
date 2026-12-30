import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Chess} from '../chess.js';
import {epd, verlust, zugzeichen, londonAbweichungStellungen, londonAbweichungen, londonFragen,
  rechneLondonAbweichungen, MU_LONDON} from '../tools/kurs-linien.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const k = JSON.parse(read('kurse/plan/eroeffnungen.json')).kurse[0];
const humanText = read('human.json'), human = JSON.parse(humanText);
const replay = (fen, z) => {const c = new Chess(fen); for (const m of z) assert.equal(c.move(m).san, m); return c;};
const hauptEpd = new Set([epd(new Chess()), ...k.hauptfilm.z.split(' ').map((m, i, z) => epd(replay(new Chess().fen(), z.slice(0, i + 1))))]);

test('KE.4: die drei häufigsten schwarzen Abweichungen, belegt aus human.json, ohne Rückführung', () => {
  assert.equal(k.abweichungen.length, 3);
  const neu = londonAbweichungStellungen(human, k.hauptfilm);
  assert.deepEqual(k.abweichungen.map(a => [a.weg, a.zug, a.besuche]), neu.map(a => [a.weg, a.zug, a.besuche]));
  k.abweichungen.forEach((a, i) => {
    if (i) assert.ok(a.besuche <= k.abweichungen[i - 1].besuche);
    const d = human[a.knoten.epd], m = d[1].find(m => m[0] === a.zug);
    assert.equal(a.knoten.n, d[0]); assert.ok(d[0] >= 100);
    assert.equal(a.haeufigkeit.status, 'belegt'); assert.equal(a.haeufigkeit.anteil, m[1]);
    assert.equal(a.besuche, Math.round(d[0] * m[1]));
    const c = replay(new Chess().fen(), a.z);
    assert.equal(c.fen(), a.fen); assert.equal(epd(c), a.epd);
    assert.equal(c.turn(), 'w');
    assert.ok(!hauptEpd.has(a.epd), 'Abweichung führt per EPD in die Hauptfolge zurück');
    if (a.weg === 'kern') assert.equal(a.knoten.epd, k.kern);
  });
  assert.equal(k.stat.find(s => s.art === 'abweichung').epd, k.kern);
});

test('KE.4: Repertoireantwort aus linien.json, jede Stellung mit Wert und Tiefe, Verlust und Zeichen gerechnet', () => {
  const linien = JSON.parse(read('linien.json')).systeme.find(s => s.id === 'london').linien;
  for (const a of k.abweichungen) {
    assert.equal(a.verlust, verlust(a.knoten.cp, a.cp, 'b')); assert.equal(a.zeichen, zugzeichen(a.verlust));
    assert.equal(a.art, a.verlust >= 5 ? 'strafe' : 'antwort');
    assert.equal('strafe' in a, a.art === 'strafe');
    assert.ok(a.knoten.t >= 26 && a.t >= 26);
    const l = linien.find(l => l.id === a.antwort.quelle.id).z.split(' ');
    assert.equal(epd(replay(new Chess().fen(), l.slice(0, a.antwort.quelle.at))), a.epd);
    assert.deepEqual(a.folge.z, l.slice(a.antwort.quelle.at, a.antwort.quelle.at + a.folge.z.length));
    assert.equal(a.antwort.zug, a.folge.z[0]); assert.equal(a.folge.h, 'B'.repeat(a.folge.z.length));
    assert.ok(a.folge.z.length >= 12);
    const c = new Chess(a.fen), st = a.folge.stellungen;
    assert.equal(st.length, a.folge.z.length + 1);
    st.forEach((s, i) => {
      assert.equal(s.fen, c.fen()); assert.ok(Number.isFinite(s.cp)); assert.ok(s.t >= (i < 2 ? 26 : 22));
      if (i < a.folge.z.length) {
        assert.equal(s.gespielt, a.folge.z[i]); assert.equal(s.nach, st[i + 1].cp);
        assert.equal(s.verlust, verlust(s.cp, s.nach, c.turn())); assert.equal(s.zeichen, zugzeichen(s.verlust));
        c.move(s.gespielt);
      } else { assert.equal(s.ende, true); replay(s.fen, s.weiter); }
    });
    assert.equal(a.antwort.abstand, st[0].verlust);
    assert.equal(a.antwort.buchGleichEngine, a.antwort.zug === a.antwort.engineBester);
    for (const v of [...a.knoten.varianten, ...a.antwort.varianten]) assert.ok(v.t >= 26);
  }
});

test('KE.4: zwei bis vier Fragen für Weiß, klar bester Zug und gerechnete Widerlegung des verlockenden', () => {
  assert.ok(k.fragen.length >= 2 && k.fragen.length <= 4);
  assert.deepEqual(londonFragen(k), k.fragen);
  for (const q of k.fragen) {
    const c = new Chess(q.fen);
    assert.equal(c.turn(), 'w'); assert.ok(q.t >= 26); assert.notEqual(q.m, q.w);
    assert.equal(q.verlust, verlust(q.mCp, q.wCp, 'w')); assert.ok(q.verlust >= 5);
    replay(q.fen, q.mFolge); assert.equal(q.mFolge[0], q.m);
    replay(replay(q.fen, [q.w]).fen(), q.widerlegung.z);
    assert.equal(q.widerlegung.h, 'E'.repeat(q.widerlegung.z.length));
    for (const o of q.ok) assert.ok(o.verlust < 5 && o.zug !== q.w);
  }
  const partie = k.fragen.find(q => q.verlockend === 'partiezug');
  assert.equal(partie.w, k.hauptfilm.z.split(' ')[partie.ort.at]);
  assert.equal(partie.fen, k.rechnung.stellungen[partie.ort.at].fen);
});

test('KE.5b: London-Musterstellen auf die mu-Kennung verlinkt, identische FEN markiert', () => {
  const mu = JSON.parse(read('kurse/plan/muster.json')).muster.find(m => m.id === 'm-griechisches-geschenk');
  assert.ok(mu);
  assert.equal(mu.geht.find(s => s.aus === 'e-london').fen, MU_LONDON.geht);
  assert.equal(mu.gehtNicht.find(s => s.aus === 'e-london').fen, MU_LONDON.gehtNicht);
  assert.deepEqual(k.muster.map(m => m.muStelle), [null, 'geht', 'gehtNicht']);
  for (const m of k.muster) if (m.muStelle) assert.equal(m.fen, MU_LONDON[m.muStelle]);
  const g = k.muster[2];
  assert.equal(replay(new Chess().fen(), g.ort.z).fen(), g.fen);
  assert.ok(g.verlust >= 5 && g.nach < 0);
});

test('KE.4: falsche Herkunft, veränderte Werte und unvollständige Rechnung werden abgewiesen', async () => {
  const r = structuredClone(k.rechnungAbweichungen);
  const basis = {...k, muster: k.muster.slice(0, 2).map(m => ({...m, id: null, kennungVorschlag: 'm-griechisches-geschenk'}))};
  assert.deepEqual(londonAbweichungen(r, human, basis, humanText).abweichungen, k.abweichungen);
  assert.deepEqual(londonAbweichungen(r, human, basis, humanText).muster, k.muster);
  for (const mutate of [r => r.threads = 9, r => r.humanSha256 = 'f'.repeat(64), r => r.linienSha256 = 'f'.repeat(64),
    r => r.stellungen[0].cp++, r => r.stellungen[1].varianten[0].z[0] = 'a4', r => r.stellungen.pop(),
    r => r.mu.geht = MU_LONDON.gehtNicht]) {
    const bad = structuredClone(r); mutate(bad);
    assert.throws(() => londonAbweichungen(bad, human, basis, humanText));
  }
  await assert.rejects(rechneLondonAbweichungen('repo-cache.json', {}), /Externer Cache/);
});
