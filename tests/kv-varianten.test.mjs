// KV.2: Varianten und Fallen des London-Kurses, kurse/varianten/e-london.json (tools/kv-varianten.mjs), ohne Engine: nur die gespeicherte Rechnung.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';
import {KOEDER, TIEFE, GESUND, MIN_N, ANTWORTEN, FALLEN, GRUENDE, SAN} from '../tools/kv-varianten.mjs';

const lies = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const X = lies('kurse/varianten/e-london.json'), K = lies('kurse/e-london.json'), H = lies('human.json'), EL = lies('elite.json'), ST = lies('kurse/stufen.json');
const zuege = s => s.split(' ').filter(Boolean), epd = f => f.split(' ').slice(0, 4).join(' ');
const spiel = s => { const c = new Chess; for (const m of zuege(s)) assert.ok(c.move(m), s + ' | ' + m); return c; };
// Knoten auspacken: [Eltern, letzter Zug, Baumzüge, gesunde Züge, pv, Anteile] -> EPD -> {s, fen, am, z, g}
const N = new Map(), F = [];
for (const [p, san, z, g, pv, d] of X.knoten) { const c = new Chess(p < 0 ? undefined : F[p].fen); if (san) assert.ok(c.move(san), san);
  const s = p < 0 ? '' : (F[p].s + ' ' + san).trim(); F.push({fen: c.fen(), s}); N.set(epd(c.fen()), {s, fen: c.fen(), am: c.turn(), z: zuege(z), g: zuege(g), pv, d}); }
const quelle = (a, e, san) => { if (a.quelle == 'stufen') { const x = ST.k[e]?.[a.stufe]; return x && x[0] == a.n && x[1]?.find(y => y[0] == san)?.[1] == a.anteil; }
  const x = (a.quelle == 'human' ? H : EL)[e]; return x && x[0] == a.n && x[1].find(y => y[0] == san)?.[1] == a.anteil; };

test('Datei: höchstens 150 KB, Tiefe 24, Quellen benannt', () => {
  assert.ok(fs.statSync(new URL('../kurse/varianten/e-london.json', import.meta.url)).size <= 150e3);
  assert.equal(X.id, 'e-london'); assert.equal(X.ich, 'w');
  assert.ok(X.tiefe >= 24 && TIEFE >= 24); assert.equal(X.gesund, GESUND); assert.equal(X.koeder, KOEDER);
  for (const q of ['human', 'elite', 'stufen']) assert.ok(X.quellen[q], q);
});

test('Baum: alle Züge legal, Weiß spielt gesund, Schwarz mit Daten', () => {
  assert.ok(N.size > 100);
  for (const k of N.values()) {
    const leg = new Set(new Chess(k.fen).moves());
    for (const m of [...k.z, ...k.g]) assert.ok(leg.has(m), k.s + ' | ' + m);
    spiel((k.s + ' ' + k.pv).trim());
    if (k.am == 'w') { assert.ok(k.z.length <= 1, k.s); assert.ok(k.g.length >= 1, k.s); if (k.z.length) assert.ok(k.g.includes(k.z[0]), 'Baumzug nicht gesund: ' + k.s); }
    else if (k.d) for (const [w, [n, t]] of Object.entries(k.d)) { assert.ok(n >= MIN_N); assert.equal((w == 'human' ? H : EL)[epd(k.fen)][0], n, k.s + ' ' + w); assert.ok(t.length); }
  }
  // beide Zugfolgen des Kurses (1…d5 2.Lf4 und 1…Sf6 2.Lf4) führen in denselben Baum
  for (const s of ['d4 d5 Bf4', 'd4 Nf6 Bf4', 'd4 d5 Bf4 Nf6 e3']) assert.ok(N.has(epd(spiel(s).fen())), s);
});

test('Antworten: vier bis sechs, je mit Quelle und n, Frage ohne SAN, zwei bis vier eigene Folgezüge im Baum', () => {
  assert.ok(X.antworten.length >= 4 && X.antworten.length <= 6, String(X.antworten.length));
  assert.equal(X.antworten.length, ANTWORTEN.length);
  assert.equal(new Set(X.antworten.map(a => a.id)).size, X.antworten.length);
  assert.ok(X.antworten.some(a => a.grund == 'haeufig') && X.antworten.every(a => ['haeufig', 'gefahr'].includes(a.grund)));
  for (const a of X.antworten) {
    const z = zuege(a.s), vor = spiel(z.slice(0, -1).join(' ')), c = spiel(a.s);
    assert.equal(vor.turn(), 'b', a.id); assert.equal(z.at(-1), a.san);
    assert.ok(N.get(epd(vor.fen()))?.z.includes(a.san), 'Antwort nicht im Baum: ' + a.id);
    assert.ok(a.n >= (a.quelle == 'stufen' ? 1 : MIN_N) && a.anteil > 0, a.id); assert.ok(quelle(a, epd(vor.fen()), a.san), 'Anteil passt nicht zur Quelle: ' + a.id);
    assert.ok(a.frage.length > 20 && !SAN.test(a.frage) && /\?$/.test(a.frage), a.frage);
    let w = 0; for (const m of zuege(a.folge)) { const k = N.get(epd(c.fen())); assert.ok(k, a.id + ' verlässt den Baum vor ' + m);
      if (k.am == 'w') { w++; assert.ok(k.g.includes(m), a.id + ' ' + m); } else assert.ok(k.z.includes(m), a.id + ' ' + m); c.move(m); }
    assert.ok(w >= 2 && w <= 4, a.id + ': ' + w + ' eigene Züge');
  }
});

test('Fallen: Köder kostet mindestens 9,5 Punkte, Abwehr ist gesund, Strafe legal, Texte ohne SAN', () => {
  assert.equal(X.fallen.length, FALLEN.length);
  assert.ok(X.fallen.some(f => f.wer == 'w') && X.fallen.some(f => f.wer == 'b'));
  for (const f of X.fallen) {
    for (const t of [f.titel, f.muster, f.strafe, ...f.frei.map(x => x.text)]) assert.ok(t && !SAN.test(t), f.id + ': ' + t);
    for (const o of f.orte) {
      const w = `${f.id}: ${o.weg} | ${o.zug}`, c = spiel(o.weg), opfer = f.wer == 'w' ? 'b' : 'w';
      assert.equal(c.turn(), opfer, w); assert.ok(o.t >= 24, w); assert.ok(o.verlust >= KOEDER, w + ' kostet ' + o.verlust);
      assert.ok(!SAN.test(o.text), w + ': ' + o.text);
      assert.ok(o.gesund.some(x => x.san == o.abwehr.san) && !o.gesund.some(x => x.san == o.zug), w);
      assert.ok(o.gesund.every(x => x.verlust <= GESUND), w); // Verlust auf 0,1 gerundet: 4,96 steht als 5
      spiel(o.weg + ' ' + o.abwehr.folge); spiel(o.weg + ' ' + o.zug + ' ' + o.strafe.folge);
      if (o.anteil) assert.ok(quelle(o.anteil, epd(c.fen()), o.zug), 'Anteil passt nicht: ' + w);
    }
    for (const o of f.frei) spiel(o.weg + ' ' + o.zug);
  }
  // jede Falle hat einen Beleg (Quelle mit n) an mindestens einem Ort
  // jede Falle hat einen Beleg: Anteil des Köders oder wie oft die Stellung vorkam (Quelle mit n)
  for (const f of X.fallen) assert.ok(f.orte.some(o => o.anteil?.n > 0 || o.stellung?.n > 0), 'ohne Beleg: ' + f.id);
  for (const f of X.fallen) for (const o of f.orte) if (o.stellung) { const e = epd(spiel(o.weg).fen()), s = o.stellung;
    assert.equal(s.quelle == 'stufen' ? ST.k[e][s.stufe][0] : (s.quelle == 'human' ? H : EL)[e][0], s.n, f.id); }
});

test('Fallen des Kurses sind abgedeckt (Teile mit art falle)', () => {
  const kf = K.teile.filter(t => t.art == 'falle');
  assert.ok(kf.length >= 2);
  for (const t of kf) {
    const e = epd(spiel(t.s).fen());
    assert.ok(X.fallen.some(f => f.wer == t.fuer && f.orte.some(o => { const c = spiel(o.weg); if (epd(c.fen()) == e) return true;
      // Ort liegt hinter der Kursstellung (der Kurs zeigt den Weg dorthin)
      return zuege(o.weg).length > zuege(t.s).length && epd(spiel(zuege(o.weg).slice(0, zuege(t.s).length).join(' ')).fen()) == e; })), 'Kursfalle fehlt: ' + t.k);
  }
});

test('Fehler von Weiß: Grund in einem Satz, Widerlegung legal', () => {
  for (const [i, san, verlust, folge, g] of X.fehler) {
    const k = F[i]; assert.ok(k, String(i)); assert.ok(verlust >= GESUND, k.s + ' ' + san);
    assert.ok(GRUENDE[g] && X.gruende[g] == GRUENDE[g], g); spiel((k.s + ' ' + san + ' ' + folge).trim());
    // jeder belegte Fehler, der so viel kostet wie ein Köder, steht als Falle von Schwarz im Export
    if (verlust >= KOEDER) assert.ok(X.fallen.some(f => f.wer == 'b' && f.orte.some(o => epd(spiel(o.weg).fen()) == epd(k.fen) && o.zug == san)), 'Falle fehlt: ' + k.s + ' ' + san);
  }
  // Grund aus der Widerlegung: die Gabel auf c2 kostet einen Turm
  const e2 = epd(spiel('d4 d5 Bf4 Bf5 e3 Nc6 Nf3 Nb4').fen()), c2 = X.fehler.find(([i, san]) => epd(F[i].fen) == e2 && san == 'c3'); assert.equal(c2?.[4], 'turm');
});
