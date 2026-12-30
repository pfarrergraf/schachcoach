import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Chess} from '../chess.js';
import {epd, rechneSerie, einsammeln, vorhandeneSerie, erstelle, dokument, istSerieDatei} from '../tools/kurs-linien.mjs';
import {read, texte, plan, kurs, replay, analyse, pruefeKurs} from './kurs-plan-e-pruef.mjs';

const alle = {...texte, muster: read('kurse/plan/muster.json'), stufen: read('kurse/stufen.json')};
const regeln = JSON.parse(alle.muster).zaehlung.filter(r => r.san);
const stufen = JSON.parse(alle.stufen);
// Plan vor jedem Einsammeln: ohne serieQuelle liest vorhandeneSerie() nichts, die Pakete auf main stören den Test nicht.
const planOhneSerie = (p => JSON.stringify({...p, kurse: p.kurse.map(({serieQuelle, ...k}) => k)}))(JSON.parse(texte.plan));

function pruefeEingesammelt(k) {
  if (k.hauptfilm) return;
  pruefeKurs(k, k);
  const n = k.hauptfolge.z.split(' ').length;
  assert.equal(k.abschnitte[0].von, 0); assert.equal(k.abschnitte.at(-1).bis, n);
  k.abschnitte.forEach((a, i) => {
    if (i) assert.equal(a.von, k.abschnitte[i - 1].bis);
    assert.ok(a.bis > a.von); assert.equal(a.vorschlag, true); assert.equal(a.vertiefung, a.stufe > 1400);
  });
  for (const s of k.stat) assert.match(s.status, /^(gezaehlt|erfasst-ohne-besuche|stellung-nicht-erfasst|jenseits-ply)$/);
  for (const m of k.muster) {
    assert.match(m.zug, new RegExp(regeln.find(r => r.id === m.id).san));
    const c = new Chess(m.fen); c.move(m.zug); assert.equal(m.epd, epd(new Chess(m.fen)));
  }
  assert.equal(k.partie.ergebnis, k.seite === 'w' ? '1-0' : '0-1'); assert.match(k.partieGrund, /lokalen Auszug geprüft/);
  const hf = k.hauptfolge.z.split(' '), pz = k.partie.z.split(' ');
  assert.deepEqual(pz.slice(0, k.partie.hauptfolgeGemeinsamBis), hf.slice(0, k.partie.hauptfolgeGemeinsamBis));
  if (k.partie.hauptfolgeGemeinsamBis < Math.min(pz.length, hf.length)) assert.notEqual(pz[k.partie.hauptfolgeGemeinsamBis], hf[k.partie.hauptfolgeGemeinsamBis]);
}

test('KE-Einsammeln: Stub-Ergebnisse einmalig übernehmen, London nur Fallen ergänzen', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ke-einsammeln-'));
  try {
    const engine = {name: 'stub', sha256: '0'.repeat(64)};
    await rechneSerie(dir, {analyse, engine, texte, nur: ['e-london', 'e-slawisch'], log: () => {}});
    const erg = ['e-london', 'e-slawisch'].map(id => JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8')));
    const r = einsammeln(planOhneSerie, erg, alle);
    assert.deepEqual(r.uebernommen, ['e-london', 'e-slawisch']);
    const neu = erstelle(undefined, undefined, undefined, undefined, undefined, r.serie);
    const text = JSON.stringify(neu, null, 2) + '\n';
    // Danach liest erstelle() dieselben Felder aus der Datei: byte-gleich.
    assert.equal(JSON.stringify(erstelle(undefined, undefined, undefined, undefined, undefined, vorhandeneSerie(text)), null, 2) + '\n', text);
    assert.deepEqual(einsammeln(text, erg, alle).uebersprungen.map(u => u.id), ['e-london', 'e-slawisch'], 'einmalig');
    const s = neu.kurse.find(k => k.id === 'e-slawisch');
    pruefeEingesammelt(s);
    assert.equal(s.stat[0].status, stufen.k[s.kern] ? 'gezaehlt' : 'stellung-nicht-erfasst');
    // London: Hauptfilm, alte Fallen und stat bleiben byte-gleich.
    const l = neu.kurse[0], alt = kurs('e-london');
    for (const f of ['hauptfilm', 'rechnung', 'fallen', 'stat', 'muster', 'abschnitte', 'abweichungen', 'fragen']) assert.deepEqual(l[f], alt[f], f);
    assert.equal(l.fallenSuche.length, 2);
    for (const f of l.fallenSerie) {
      assert.equal(f.haeufigkeit.status, 'belegt');
      assert.ok(!alt.fallen.some(a => a.gestellt.epd === f.gestellt.epd && a.fehler === f.fehler));
      replay(new Chess().fen(), [...f.z, f.stellen, f.fehler]);
    }
    assert.deepEqual(l.statSerie.map(x => x.ort.id), l.fallenSerie.map(f => f.id));
    assert.match(dokument(neu), /\| e-slawisch \| \d+ \(/);
    // Falscher Stand: abbrechen statt übernehmen.
    assert.throws(() => einsammeln(texte.plan, [{...erg[1], humanSha256: '0'}], alle), /humanSha256 passt nicht/);
    assert.throws(() => einsammeln(texte.plan, [{...erg[1], serie: {...erg[1].serie, tiefe: 1}}], alle), /serie passt nicht/);
  } finally { rmSync(dir, {recursive: true, force: true}); }
});

test('KE-Einsammeln: eingesammelte Kurse im Plan sind vollständig und legal', () => {
  for (const k of plan.kurse.filter(k => k.serieQuelle)) pruefeEingesammelt(k);
});

test('KE-Einsammeln: --einsammeln findet jede Kurs-Datei, auch mit Ziffer, aber keinen Cache', () => {
  for (const k of plan.kurse) {
    assert.equal(istSerieDatei(`${k.id}.json`), true, k.id);
    assert.equal(istSerieDatei(`${k.id}.cache.json`), false, k.id);
  }
  assert.ok(plan.kurse.some(k => /\d/.test(k.id)));
});
