import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Chess} from '../chess.js';
import {epd, londonPilot} from '../tools/kurs-linien.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const plan = JSON.parse(read('kurse/plan/eroeffnungen.json'));
const p = plan.kurse[0].hauptfilm;

test('KE.2 Pilot: drei belegte Weißsiege, Auswahl im dokumentierten Explorer-Ausschnitt', () => {
  assert.equal(p.stand, 'meisterfolge-ungeprueft');
  assert.equal(p.kandidaten.length, 3);
  assert.equal(new Set(p.kandidaten.map(k => k.id)).size, 3);
  const ausschnitt = p.explorer[1];
  assert.deepEqual([p.explorer[0].weiss, p.explorer[0].remis, p.explorer[0].schwarz], [0, 4, 3]);
  for (const abfrage of p.explorer) {
    assert.ok(abfrage.url.startsWith('https://explorer.lichess.ovh/masters?play='));
    assert.match(abfrage.sha256, /^[a-f0-9]{64}$/);
  }
  for (const k of p.kandidaten) {
    assert.ok(ausschnitt.topGames.includes(k.id));
    assert.equal(k.ergebnis, '1-0');
    assert.equal(k.url, `https://explorer.lichess.ovh/masters/pgn/${k.id}`);
    assert.match(k.pgnSha256, /^[a-f0-9]{64}$/);
    assert.match(k.datum, /^\d{4}\.\d{2}\.\d{2}$/);
    for (const feld of ['weiss', 'schwarz', 'turnier', 'ort', 'runde', 'wahl']) assert.ok(k[feld]);
    const c = new Chess();
    for (const m of k.z.split(' ')) assert.equal(c.move(m).san, m);
    assert.equal(k.halbzuege, k.z.split(' ').length);
    assert.ok(k.halbzuege >= 60 || c.isCheckmate());
  }
});

test('KE.2 Pilot: Buchvergleich anhand gleichzeitiger Stellungen erkennt Zugumstellungen ehrlich', () => {
  assert.equal(p.buch.datei, 'linien.json');
  assert.equal(p.buch.sha256, createHash('sha256').update(read('linien.json')).digest('hex'));
  const buch = JSON.parse(read('linien.json')).systeme.find(s => s.id === 'london').linien.find(l => l.id === p.buch.id);
  assert.equal(p.buch.z, buch.z);
  const b = new Chess(), buchEpd = buch.z.split(' ').map(m => { b.move(m); return epd(b); });
  for (const k of p.kandidaten) {
    const c = new Chess(), gleich = [];
    k.z.split(' ').forEach((m, i) => { c.move(m); if (epd(c) === buchEpd[i]) gleich.push(i + 1); });
    assert.equal(k.buchGemeinsamBis, gleich.at(-1));
    const ab = k.buchAbweichung;
    assert.equal(ab.at, k.buchGemeinsamBis + 1);
    assert.equal(ab.buch, buch.z.split(' ')[ab.at - 1]);
    assert.equal(ab.partie, k.z.split(' ')[ab.at - 1]);
    assert.notEqual(ab.buch, ab.partie);
  }
  const k = p.kandidaten.find(k => k.id === p.quelle);
  assert.equal(k.buchGemeinsamBis, 14);
  assert.deepEqual(k.buchAbweichung, {at: 15, buch: 'Bg3', partie: 'Bb5'});
});

test('KE.2 Pilot: 14 Buchhalbzüge, dann dieselbe Partie, vollständige Quellen und ehrliche Zugumstellung', () => {
  const k = p.kandidaten.find(k => k.id === p.quelle);
  assert.equal(k.weiss, 'Ding Liren');
  assert.equal(k.turnier, 'WCh 2023');
  assert.equal(p.z, [...p.buch.z.split(' ').slice(0, 14), ...k.z.split(' ').slice(14)].join(' '));
  assert.notEqual(p.z, k.z);
  assert.equal(p.zugumstellung.original, k.z.split(' ').slice(0, 14).join(' '));
  assert.equal(p.zugumstellung.bis, 14);
  const original = new Chess();
  k.z.split(' ').slice(0, 14).forEach(m => original.move(m));
  assert.equal(p.zugumstellung.gemeinsam, epd(original));
  assert.equal(p.stellungen[13].epd, epd(original));
  const c = new Chess();
  assert.deepEqual(p.start, {fen: c.fen(), epd: epd(c)});
  const z = p.z.split(' ');
  assert.equal(z.length, 87);
  assert.equal(p.stellungen.length, z.length);
  assert.equal(p.h, 'B'.repeat(14) + 'M'.repeat(z.length - 14));
  z.forEach((san, i) => {
    assert.equal(c.move(san).san, san);
    assert.deepEqual(p.stellungen[i], {at: i + 1, fen: c.fen(), epd: epd(c),
      h: i < 14 ? 'B' : 'M', quelle: i < 14 ? p.buch.id : k.id});
  });
  assert.equal(z.at(-1), 'Qf7');
  assert.deepEqual(p.ende, {art: 'partieende', ergebnis: '1-0', matt: c.isCheckmate()});
  assert.equal(p.ende.matt, false);
  assert.deepEqual(londonPilot(), p);
});

test('KE.2 Pilot: nur London hat ein Gerüst, Rechnungen und weitere Kurse bleiben ausdrücklich offen', () => {
  assert.ok(plan.kurse.slice(1).every(k => !k.hauptfilm));
  assert.ok(p.offen.some(s => s.startsWith('KE.3:')));
  assert.ok(p.offen.some(s => s.startsWith('KE.4:')));
  const d = read('docs/meisterkurse/eroeffnungen.md');
  assert.ok(d.includes('KE.2 bleibt für die übrigen 19 Kurse offen'));
  assert.ok(d.includes('kein Matt auf dem Brett'));
});
