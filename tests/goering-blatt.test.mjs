// GG.5: Blatt docs/meisterkurse/goering.md passt zum Plan kurse/plan/goering.json.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {DOC, text, ersetze, blatt, nummer, de, wert} from '../tools/goering-blatt.mjs';

const P = JSON.parse(fs.readFileSync(new URL('../kurse/plan/goering.json', import.meta.url), 'utf8'));
const doc = fs.readFileSync(DOC, 'utf8');

test('Blatt ist aus dem aktuellen Plan erzeugt', () => {
  assert.equal(ersetze(doc, text(P)), doc, 'node tools/goering-blatt.mjs ausführen');
});

test('jede Weggabelung von Schwarz hat einen Abschnitt, jede Antwort des Baums eine Zeile', () => {
  const {abschnitte} = blatt(P);
  const gabeln = Object.values(P.knoten).filter(k => k.am == 'b' && k.z?.length > 1);
  assert.equal(abschnitte.length, gabeln.length);
  for (const k of gabeln) {
    const ab = abschnitte.find(a => a.weg.join(' ') == k.s.split(' ').slice(7).join(' '));
    assert.ok(ab, 'Abschnitt fehlt: ' + k.s);
    assert.deepEqual(ab.zeilen.map(z => z.er), k.z.map(z => z.san));
  }
});

test('jeder Verweis „weiter unter …“ zeigt auf einen Abschnitt', () => {
  const titel = new Set([...doc.matchAll(/^#### (.+)$/gm)].map(m => m[1]));
  const ziele = [...doc.matchAll(/weiter unter „([^“]+)“/g)].map(m => m[1]);
  assert.ok(ziele.length >= 20);
  for (const z of ziele) assert.ok(titel.has(z), 'kein Abschnitt: ' + z);
});

test('jede Antwort mit mindestens 5 % (n >= 100) steht im Blatt, Weiß antwortet mit dem Zug des Baums', () => {
  const {abschnitte} = blatt(P);
  let n = 0;
  for (const ab of abschnitte) for (const z of ab.zeilen) {
    if (z.anteil.q && z.anteil.a >= .05) n++;
    if (z.du.length) assert.ok(doc.includes(`| ${nummer([z.er], ab.ply)} |`), z.er);
  }
  assert.ok(n >= 40, 'zu wenige Hauptantworten: ' + n);
  for (const k of Object.values(P.knoten)) if (k.am == 'b' && k.z && k.ply >= 7) for (const q of ['human', 'roh', 'elite']) {
    const d = k.daten?.[q]; if (!d || d.n < 100) continue;
    for (const x of d.z) if ((q == 'roh' ? x[2] : x[1]) >= .05) assert.ok(k.z.some(z => z.san == x[0]), `${k.s}: ${x[0]} fehlt im Baum`);
  }
});

test('Fallen, Pläne und Abwägung stehen mit den Zahlen aus dem Plan im Blatt', () => {
  for (const f of P.fallen) {
    assert.ok(doc.includes(`(\`${f.id}\``), f.id);
    for (const o of f.orte) assert.ok(doc.includes(nummer(o.zug.split(' '), 7 + o.weg.split(' ').length)), f.id + ' ' + o.zug);
  }
  for (const p of P.plaene) assert.ok(doc.includes(`(\`${p.id}\`)`) && doc.includes(`Wert ${wert(p.wert.cp)} (Tiefe ${p.wert.t})`), p.id);
  for (const k of ['vor', 'nxc3', 'bc4', 'bxb2']) assert.ok(doc.includes(`| ${wert(P.abwaegung[k].cp)} | ${P.abwaegung[k].t} |`), k);
});

test('Quellen, Rechentiefe und Vorbild sind genannt', () => {
  for (const q of ['human', 'elite']) assert.ok(doc.includes(P.quellen[q].sha256), q);
  assert.ok(doc.includes(`**${P.quellen.roh.partien} ohne\n  Bullet**`) || doc.includes(`${P.quellen.roh.partien} ohne`), 'Rohpartien');
  assert.ok(doc.includes(P.quellen.engine.name.replace('Stockfish ', '')), 'Engine');
  const ks = Object.values(P.knoten);
  assert.ok(doc.includes(`${ks.length} Stellungen`) && doc.includes(`${ks.filter(k => k.t >= 30).length} Stellungen tragen Tiefe 30`));
  assert.ok(doc.includes(`${ks.filter(k => k.schluessel).length} Schlüsselstellungen`));
  assert.ok(doc.includes('youtu.be/wOqswMlR6X8'), 'Vorbild');
  assert.ok(doc.includes('## Was ungeprüft ist'));
  assert.ok(/\+1,39 Punkte je 100 Partien/.test(doc) && /nicht belegt besser/.test(doc), 'ehrlicher Satz');
});

test('Notation deutsch', () => {
  assert.equal(de('Nxc3'), 'Sxc3'); assert.equal(de('Bxf7+'), 'Lxf7+'); assert.equal(de('Qb3'), 'Db3'); assert.equal(de('e8=Q'), 'e8=D'); assert.equal(de('O-O'), 'O-O');
  assert.equal(nummer(['dxc3', 'Nxc3', 'Bb4'], 7), '4…dxc3 5.Sxc3 Lb4');
  assert.ok(!/\| \d+\.(N|B|R|Q)[a-h]/.test(doc), 'englische Figurenbuchstaben im Blatt');
});
