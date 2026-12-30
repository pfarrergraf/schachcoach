import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from '../chess.js';
import {epd, meisterPartie} from '../tools/kurs-linien.mjs';
import {plan, kurs, replay} from './kurs-plan-e-pruef.mjs';

test('ke-q1: jede Serien-Eröffnung hat eine belegte Meisterpartie mit Sieg der Lernseite', () => {
  const ks = plan.kurse.filter(k => !k.hauptfilm);
  assert.equal(ks.length, 19);
  for (const k of ks) {
    const p = k.partie;
    assert.ok(p, k.id);
    assert.match(k.partieGrund, /lokalen Auszug geprüft/);
    assert.equal(p.geprueft, 'gegen lokalen Auszug geprüft');
    assert.equal(p.ergebnis, k.seite === 'w' ? '1-0' : '0-1', k.id);
    assert.equal(p.adresse, `https://explorer.lichess.ovh/masters/pgn/${p.id}`);
    assert.match(p.explorerAbfrage, /^https:\/\/explorer\.lichess\.ovh\/masters\?play=[a-h1-8,]+&since=2023&topGames=15&moves=0$/);
    assert.match(p.pgnSha256, /^[0-9a-f]{64}$/);
    assert.match(p.lokal.adresse, /^https:\/\/lichess\.org\/broadcast\//);
    assert.match(p.lokal.datei, /^lichess_db_broadcast_\d{4}-\d\d\.pgn\.zst$/);
    assert.ok(p.jahr >= 2023 && p.jahr === Number(p.datum.slice(0, 4)));
    assert.ok(['klassisch', 'schnell', 'unbekannt'].includes(p.tempo), `${k.id}: ${p.tempo}`);
    assert.ok(p.belegteKandidaten >= 1);
    // Züge legal, kanonisch, Kernstellung beim angegebenen Halbzug zum ersten Mal erreicht.
    const z = p.z.split(' ');
    assert.equal(z.length, p.halbzuege);
    replay(new Chess().fen(), z);
    const c = new Chess(), stellungen = z.map(m => { c.move(m); return epd(c); });
    assert.equal(stellungen[p.kernBei - 1], k.kern, k.id);
    assert.equal(stellungen.indexOf(k.kern), p.kernBei - 1);
  }
});

test('ke-q1: online oder Armageddon nur ohne belegte Alternative', () => {
  const ks = plan.kurse.filter(k => k.partie && !k.hauptfilm);
  for (const k of ks.filter(k => k.partie.online || k.partie.armageddon)) assert.equal(k.partie.belegteKandidaten, 1, `${k.id}: online nur ohne Alternative`);
});

test('ke-q1: meisterPartie bricht ab statt einen falschen Bezug zu setzen', () => {
  const k = kurs('e-slawisch'), q = {abfrage: 'x', belegt: 1, ...k.partie, z: k.partie.z};
  assert.throws(() => meisterPartie({...k, seite: 'w'}, q), /Lernseite gewinnt nicht/);
  assert.throws(() => meisterPartie({...k, kern: kurs('e-caro-kann').kern}, q), /Kernstellung nicht erreicht/);
  assert.throws(() => meisterPartie(k, {...q, z: 'e4 e5 Ke2 Nc6 ke1'}), /nicht kanonisch|Invalid move/);
  assert.equal(meisterPartie(kurs('e-london'), undefined), null);
  // Mit Hauptfolge: gemeinsamer Anfang wird gezählt.
  const mit = meisterPartie({...k, hauptfolge: {z: k.partie.z.split(' ').slice(0, 6).join(' ') + ' a3'}}, q);
  assert.equal(mit.hauptfolgeGemeinsamBis, 6);
});
