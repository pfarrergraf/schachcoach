import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, existsSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {Chess} from '../chess.js';
import {epd, verlust, SERIE, serieBaum, serieFallen, rechneSerienKurs, rechneSerie} from '../tools/kurs-linien.mjs';
import {texte, kurs, replay, analyse, zaehler, ctxFuer, pruefeBaumweg, pruefeKurs} from './kurs-plan-e-pruef.mjs';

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

test('KE-Serie: Baumsuche nach Besuchen, Abbruch beim ersten Treffer gleich der vollen Suche', async () => {
  const k = kurs('e-london'), ctx = ctxFuer(k), paare = serieBaum(k, ctx);
  assert.ok(paare.length > 100);
  paare.forEach((p, i) => {
    assert.ok(p.n >= SERIE.nMin && p.anteil >= SERIE.anteilMin);
    if (i) assert.ok(paare[i - 1].besuche >= p.besuche);
    assert.deepEqual(p.z.slice(0, 3), k.z.split(' '));
    assert.equal(epd(replay(new Chess().fen(), p.z)), p.epd);
  });
  // Volle Suche: alle Paare rechnen, je Seite das mit den meisten Besuchen und Verlust ab 10.
  const voll = {};
  for (const p of paare) {
    const x = new Chess(p.fen); x.move(p.zug);
    if (x.isGameOver() || voll[p.seite]) continue;
    const v = verlust((await ctx.suche(p.fen, SERIE.tiefe, 1)).cp, (await ctx.suche(x.fen(), SERIE.tiefe, 1)).cp, p.seite);
    if (v >= SERIE.fallenVerlust) voll[p.seite] = p;
  }
  const r = await serieFallen(k, [], ctx);
  for (const f of r.fallen) {
    pruefeBaumweg(k, f);
    assert.equal(f.fehler, voll[f.fehlerSeite].zug); assert.equal(f.gestellt.epd, voll[f.fehlerSeite].epd);
  }
  for (const s of r.fallenSuche) {
    assert.ok(s.baum.gescannt <= SERIE.fallenScanMax && s.baum.gescannt <= s.baum.gesamt);
    assert.equal(s.gefunden, Boolean(voll[s.fehlerSeite]) || s.baum.gescannt === SERIE.fallenScanMax);
  }
});

test('KE-Serie: externer Ordner, fortsetzbar, kein zweites Rechnen', async () => {
  await assert.rejects(rechneSerie(new URL('../_serie', import.meta.url).pathname, {analyse, engine: {}, texte}), /Externer Ordner/);
  const dir = mkdtempSync(join(tmpdir(), 'ke-serie-'));
  try {
    const engine = {name: 'stub', sha256: '0'.repeat(64)}, log = () => {};
    zaehler.aufrufe = 0;
    const a = await rechneSerie(dir, {analyse, engine, texte, nur: ['e-slawisch'], log});
    assert.deepEqual(a, ['e-slawisch']); assert.ok(zaehler.aufrufe > 0);
    assert.ok(existsSync(join(dir, 'e-slawisch.json')) && existsSync(join(dir, 'e-slawisch.cache.json')));
    rmSync(join(dir, 'e-slawisch.json'));
    zaehler.aufrufe = 0;
    await rechneSerie(dir, {analyse, engine, texte, nur: ['e-slawisch'], log});
    assert.equal(zaehler.aufrufe, 0, 'Cache trägt die zweite Runde');
    const r = JSON.parse(readFileSync(join(dir, 'e-slawisch.json'), 'utf8'));
    assert.equal(r.humanSha256, createHash('sha256').update(texte.human).digest('hex'));
    pruefeKurs(kurs('e-slawisch'), r);
  } finally { rmSync(dir, {recursive: true, force: true}); }
});
