// GG.1: tiefer Baum des Göring-Gambits (1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3) -> kurse/plan/goering.json
//   STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/goering-baum.mjs [--nur-zaehlen]
// Fortsetzbar: jede Engine-Rechnung landet sofort in $HOME/.local/share/schachcoach/goering/arbeit/wert.jsonl;
// ein neuer Lauf rechnet nur, was dort fehlt. Vorher einmal tools/goering-roh.mjs (Partien aus den Rohdaten).
//
// Regeln (stehen auch in der Datei unter `regeln`):
// - Schwarz: jede Antwort mit mindestens 5 % in einer Quelle mit n >= 100 (human.json, elite.json, Rohpartien),
//   dazu die Pflichtäste aus TASKS.md GG.1 und immer der beste Zug von Stockfish. Ohne Daten nur Stockfish.
// - Weiß: Pflichtzüge (Buch), sonst der häufigste Zug einer Quelle mit n >= 100, wenn er höchstens 30 cp unter dem
//   besten liegt (Tiefe 24), sonst der beste Zug von Stockfish.
// - Jede Stellung Tiefe 24, MultiPV 2. Schlüsselstellungen Tiefe 30, MultiPV 3.
// - Weißknoten ab Halbzug 8 mit Fortsetzung: `gesund` = alle Züge unter 5 Punkten Verlust (Tiefe 24, MultiPV 8, voll -> 16, voll -> alle).
// - Alle Wege bis nach dem 15. Zug von Schwarz (Halbzug 30), die Hauptfolge bis Halbzug 60 oder Partieende.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import {Chess} from '../chess.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARBEIT = path.join(os.homedir(), '.local/share/schachcoach/goering/arbeit');
export const ZIEL = path.join(ROOT, 'kurse/plan/goering.json');
export const KERN = 'e4 e5 Nf3 Nc6 d4 exd4 c3';
export const TIEFE = 24, SCHLUESSELTIEFE = 30, WEGE = 30, HAUPT = 60, MIN_N = 100, MIN_ANTEIL = .05, TOLERANZ = 30;
// GG.6: an jedem Weißknoten ab dem 5. Zug alle gesunden Züge (Verlust unter GESUND Punkten Gewinnaussicht), MultiPV 8, sonst 16, sonst alle
export const GESUND = 5, GESUND_MULTI = [8, 16, 99];
export const epd = c => c.fen().split(' ').slice(0, 4).join(' ');
export const aussicht = cp => 100 / (1 + Math.exp(-.00368208 * cp));

// Pflichtäste je Stellung (Zugfolge ab Grundstellung). Weiß: erster Zug ist die Empfehlung.
export const PFLICHT = {
  'e4 e5 Nf3 Nc6 d4 exd4 c3': ['dxc3', 'd5', 'Nf6', 'd3', 'Bc5', 'd6', 'Nge7', 'Qe7'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3': ['Nxc3', 'Bc4'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3': ['Bb4', 'Bc5', 'd6', 'Nf6', 'Nge7', 'g6'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Bc4': ['cxb2'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Bc4 cxb2': ['Bxb2'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bc5': ['Bc4'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bc5 Bc4': ['d6'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bc5 Bc4 d6': ['O-O'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bc5 Bc4 d6 O-O': ['Nf6'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6': ['Bc4'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6 Bc4': ['Nf6'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6 Bc4 Nf6': ['O-O'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 d5': ['exd5'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5': ['Qxd5'],
  'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5': ['cxd4'],
};
// Die ruhigen, gefährlichsten Verteidigungen (BERICHT.md): Endstellungen sind Schlüsselstellungen.
export const GEFAEHRLICH = ['e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bc5 Bc4 d6 O-O Nf6', 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 d6 Bc4 Nf6 O-O',
  'e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4'];
// Die Gambitzüge selbst: 4.c3 (erster Bauer) und die Wahl nach 4…dxc3 (5.Lc4 gibt den zweiten).
export const OPFER = ['e4 e5 Nf3 Nc6 d4 exd4', 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3'];
// Für die Abwägung 5.Sxc3 gegen 5.Lc4.
export const ABWAEGUNG = {vor: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3', nxc3: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3', bc4: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Bc4',
  bxb2: 'e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2'};

const WERT = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
export const material = c => c.board().flat().filter(Boolean).reduce((s, p) => s + (p.color === 'w' ? 1 : -1) * WERT[p.type], 0);

// ---- Häufigkeiten ------------------------------------------------------------------------------------------
const bullet = tc => { const [b, i] = String(tc).split('+').map(Number); return !(b >= 0) || b + 40 * (i || 0) < 180; };
export function rohZaehlen(datei) {
  const z = {}; let partien = 0;
  if (!fs.existsSync(datei)) return {z, partien};
  for (const l of fs.readFileSync(datei, 'utf8').split('\n')) {
    if (!l) continue; const g = JSON.parse(l); if (bullet(g.tc)) continue; partien++;
    const c = new Chess(); const seen = new Set();
    for (const s of g.z.split(' ')) {
      const k = epd(c); let m; try { m = c.move(s); } catch { break; }
      if (seen.has(k)) break; seen.add(k);
      (z[k] ||= {n: 0, z: {}}).n++; z[k].z[m.san] = (z[k].z[m.san] || 0) + 1;
    }
  }
  return {z, partien};
}
function quellen() {
  const lies = n => JSON.parse(fs.readFileSync(path.join(ROOT, n), 'utf8'));
  const roh = rohZaehlen(path.join(ARBEIT, 'roh-goering.jsonl'));
  return {human: lies('human.json'), elite: lies('elite.json'), roh};
}
// -> {human:{n, z:[[san, anteil|null]]}, elite:…, roh:{n, z:[[san, anzahl, anteil|null]]}} je nach Vorkommen
function daten(Q, k) {
  const d = {}, a = (x, n) => n >= MIN_N ? +x.toFixed(4) : null;
  for (const q of ['human', 'elite']) { const e = Q[q][k]; if (e) d[q] = {n: e[0], z: e[1].map(([s, x]) => [s, a(x, e[0])])}; }
  const r = Q.roh.z[k];
  if (r) d.roh = {n: r.n, z: Object.entries(r.z).sort((x, y) => y[1] - x[1]).map(([s, x]) => [s, x, a(x / r.n, r.n)])};
  return d;
}
// Züge mit Anteil >= 5 % aus Quellen mit n >= 100, nach Anteil
function haeufig(d) {
  const m = new Map();
  for (const q of ['human', 'roh', 'elite']) if (d[q] && d[q].n >= MIN_N)
    for (const e of d[q].z) { const x = q === 'roh' ? e[2] : e[1]; if (x != null && x >= MIN_ANTEIL && !m.has(e[0])) m.set(e[0], {san: e[0], anteil: x, quelle: q}); }
  return [...m.values()];
}

// ---- Engine mit Zwischenstand --------------------------------------------------------------------------------
const CACHE = path.join(ARBEIT, 'wert.jsonl');
const cache = new Map();
const schluessel = (fen, d, m) => `${fen}|${d}|${m}`;
export function cacheLaden() {
  if (!fs.existsSync(CACHE)) return;
  for (const l of fs.readFileSync(CACHE, 'utf8').split('\n')) if (l) { try { const x = JSON.parse(l); cache.set(x.k, x.r); } catch {} }
}
let E = null, E3 = null;
export const setzeEngine = (e, e3 = e) => { E = e; E3 = e3; };
export async function rechne(fen, d, m) {
  const k = schluessel(fen, d, m); if (cache.has(k)) return cache.get(k);
  const pool = d >= SCHLUESSELTIEFE ? E3 : E;
  const r = (await pool.analyse(fen, {depth: d, multi: m})).map(x => ({cp: x.cp, d: x.depth, pv: x.pv.slice(0, 12)}));
  cache.set(k, r); fs.appendFileSync(CACHE, JSON.stringify({k, r}) + '\n');
  return r;
}
export const sanPv = (fen, pv, n = 10) => { const c = new Chess(fen), o = [];
  for (const u of pv.slice(0, n)) { try { o.push(c.move({from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4]}).san); } catch { break; } } return o; };
// cp aus Sicht der Seite am Zug -> Sicht Weiß, Matt als {matt}
export const weiss = (cp, am) => { const v = am === 'w' ? cp : -cp;
  return Math.abs(v) >= 9000 ? {matt: Math.sign(v) * Math.round((10000 - Math.abs(v)) / 10)} : {cp: v}; };
const zahl = w => w.matt != null ? Math.sign(w.matt) * (10000 - 10 * Math.abs(w.matt)) : w.cp;

// Alle Züge mit weniger als GESUND Punkten Verlust an Gewinnaussicht für die Seite am Zug, bester zuerst.
// Ist auch die letzte MultiPV-Zeile noch gesund, wird mit mehr Zeilen nachgerechnet.
export const gesundAus = (fen, r) => r.filter(x => aussicht(r[0].cp) - aussicht(x.cp) < GESUND)
  .map(x => ({san: sanPv(fen, x.pv, 1)[0], ...weiss(x.cp, fen.split(' ')[1]), verlust: Math.round(10 * (aussicht(r[0].cp) - aussicht(x.cp))) / 10}));
export async function gesundRechnen(fen) {
  let r;
  for (const m of GESUND_MULTI) { r = await rechne(fen, TIEFE, m); if (r.length < m || aussicht(r[0].cp) - aussicht(r[r.length - 1].cp) >= GESUND) break; }
  return gesundAus(fen, r);
}

// ---- Baum ----------------------------------------------------------------------------------------------------
export async function baue({nurZaehlen = false} = {}) {
  const Q = quellen(); cacheLaden();
  if (!nurZaehlen) {
    const {pool} = await import('./engine.mjs');
    E = await pool(12, {threads: 1, hash: 256});
  }
  const K = new Map(); // epd -> Knoten
  const neu = (c, s) => { const k = epd(c); let n = K.get(k);
    if (!n) { n = {k, fen: c.fen(), s, ply: s.length, am: c.turn(), bis: 0, kinder: []}; K.set(k, n); } return n; };
  const root = neu(new Chess(), []); root.bis = HAUPT; root.haupt = true;
  let front = [root], runde = 0;
  while (front.length) {
    runde++;
    if (!nurZaehlen) {
      await Promise.all(front.map(n => rechne(n.fen, TIEFE, 2)));
      // Weiß: Stellung nach dem häufigsten Zug gleich mitrechnen (für die 30-cp-Regel)
      await Promise.all(front.filter(n => n.am === 'w' && n.ply >= 7 && n.ply < n.bis).map(n => { const h = haeufig(daten(Q, n.k))[0];
        if (!h) return null; const c2 = new Chess(n.fen); c2.move(h.san); return c2.isGameOver() ? null : rechne(c2.fen(), TIEFE, 2); }));
    }
    const weiter = new Map();
    for (const n of front) {
      n.erweitert = true;
      const c = new Chess(n.fen);
      if (c.isGameOver() || n.ply >= n.bis) { n.kinder = []; continue; }
      const sk = n.s.join(' '), d = daten(Q, n.k), best = nurZaehlen ? null : await rechne(n.fen, TIEFE, 2);
      const bestSan = best && best[0]?.pv?.length ? sanPv(n.fen, best[0].pv, 1)[0] : null;
      const h = haeufig(d);
      let kinder = [];
      if (n.ply < 7) kinder = [{san: KERN.split(' ')[n.ply], grund: 'kern'}];
      else if (PFLICHT[sk]) kinder = PFLICHT[sk].map((san, i) => ({san, grund: 'pflicht', ...(n.am === 'w' && i === 0 && PFLICHT[sk].length > 1 ? {empf: true} : {})}));
      if (n.am === 'w' && n.ply >= 7 && !PFLICHT[sk]) {
        let wahl = bestSan ? {san: bestSan, grund: 'engine'} : null;
        if (h[0] && (h[0].san === bestSan || nurZaehlen)) wahl = {san: h[0].san, grund: 'daten', quelle: h[0].quelle};
        else if (h[0]) {
          const c2 = new Chess(n.fen); c2.move(h[0].san);
          const r = await rechne(c2.fen(), TIEFE, 2), verlust = best[0].cp + r[0].cp; // Sicht Weiß: best − (−Wert danach)
          if (verlust <= TOLERANZ) wahl = {san: h[0].san, grund: 'daten', quelle: h[0].quelle, verlust};
        }
        if (wahl) kinder = [wahl];
      }
      if (n.am === 'b' && n.ply >= 7) {
        for (const x of h) if (!kinder.some(y => y.san === x.san)) kinder.push({san: x.san, grund: 'daten', quelle: x.quelle});
        if (bestSan && !kinder.some(y => y.san === bestSan)) kinder.push({san: bestSan, grund: 'engine'});
        // Hauptfolge: der häufigste Zug zuerst (Daten), sonst Pflicht, sonst Engine
        const rang = x => { const e = h.find(y => y.san === x.san); return e ? -e.anteil : 0; };
        kinder.sort((a, b) => rang(a) - rang(b));
      }
      n.kinder = kinder;
      kinder.forEach((x, i) => {
        const c2 = new Chess(n.fen), m = c2.move(x.san); x.san = m.san;
        const ch = neu(c2, [...n.s, m.san]), haupt = n.haupt && i === 0, bis = haupt ? HAUPT : WEGE;
        let neuJa = !ch.erweitert;
        if (haupt && !ch.haupt) { ch.haupt = true; neuJa = true; }
        if (bis > ch.bis) { ch.bis = bis; neuJa = true; }
        if (neuJa) weiter.set(ch.k, ch);
      });
    }
    front = [...weiter.values()];
    process.stderr.write(`Runde ${runde}: ${K.size} Stellungen, ${front.length} offen\n`);
  }
  return {K, Q, root};
}

// Schlüsselstellungen nach festen Regeln
export function schluesselRegeln(K) {
  const sch = new Map(), add = (k, w) => { if (!sch.has(k)) sch.set(k, new Set()); sch.get(k).add(w); };
  for (const n of K.values()) {
    if (n.kinder.length >= 2) add(n.k, 'weggabelung');
    const r = cache.get(schluessel(n.fen, TIEFE, 2));
    // einziger Zug, außer einfachem Zurückschlagen auf dem Feld des letzten Zugs
    if (r && r.length >= 2 && aussicht(r[0].cp) - aussicht(r[1].cp) >= 15) {
      const c = new Chess(n.fen), letzt = n.s.length ? (() => { const v = new Chess(); n.s.forEach(m => v.move(m)); return v.history({verbose: true}).at(-1); })() : null;
      if (!(letzt?.captured && r[0].pv[0]?.slice(2, 4) === letzt.to) && c.moves().length >= 2) add(n.k, 'einzig');
    }
    // Opfer: der Ziehende hat entlang der ersten Fortsetzungen nach zwei und nach vier Halbzügen (oder am Ende des Wegs)
    // mindestens einen Bauern weniger als vorher – ein Abtausch, bei dem er zurückschlägt, zählt nicht
    const c = new Chess(n.fen), vor = material(c), seite = n.am === 'w' ? 1 : -1, diff = [];
    let y = n;
    for (let i = 0; i < 4 && y?.kinder?.[0]; i++) { c.move(y.kinder[0].san); diff.push((material(c) - vor) * seite); y = K.get(epd(c)); }
    if (diff.length >= 2 && diff[1] <= -1 && diff.at(-1) <= -1) add(n.k, 'opfer');
  }
  // gefährlichste Antwort: an jeder Weggabelung von Schwarz das Kind mit dem niedrigsten Wert für Weiß
  for (const n of K.values()) if (n.am === 'b' && n.kinder.length >= 2) {
    let min = null;
    for (const x of n.kinder) { const c = new Chess(n.fen); c.move(x.san); const ch = K.get(epd(c));
      const r = cache.get(schluessel(ch.fen, TIEFE, 2)); if (!r) continue; const v = zahl(weiss(r[0].cp, ch.am));
      if (!min || v < min.v) min = {v, k: ch.k}; }
    if (min) add(min.k, 'gefaehrlich');
  }
  for (const s of OPFER) { const c = new Chess(); s.split(' ').forEach(m => c.move(m)); if (K.has(epd(c))) add(epd(c), 'opfer'); }
  for (const s of GEFAEHRLICH) { const c = new Chess(); s.split(' ').forEach(m => c.move(m)); if (K.has(epd(c))) add(epd(c), 'gefaehrlich'); }
  return sch;
}

const motor = () => { const r = spawnSync(process.env.STOCKFISH || 'stockfish', [], {input: 'uci\nquit\n', encoding: 'utf8'});
  return (r.stdout || '').match(/^id name (.*)$/m)?.[1] || 'Stockfish'; };
const sha = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');

export async function schreibe({K, Q, root}) {
  const sch = schluesselRegeln(K);
  const {pool} = await import('./engine.mjs');
  E3 = await pool(3, {threads: 4, hash: 1024});
  const liste = [...sch.keys()].map(k => K.get(k)).filter(n => !new Chess(n.fen).isGameOver());
  process.stderr.write(`Schlüsselstellungen: ${liste.length}, davon offen ${liste.filter(n => !cache.has(schluessel(n.fen, SCHLUESSELTIEFE, 3))).length}\n`);
  let fertig = 0;
  await Promise.all(liste.map(n => rechne(n.fen, SCHLUESSELTIEFE, 3).then(() => { if (++fertig % 10 === 0) process.stderr.write(`  Tiefe 30: ${fertig}/${liste.length}\n`); })));
  const wl = [...K.values()].filter(n => n.am === 'w' && n.ply >= 8 && n.kinder.length && !new Chess(n.fen).isGameOver());
  process.stderr.write(`Weißknoten für gesund: ${wl.length}, davon offen ${wl.filter(n => !cache.has(schluessel(n.fen, TIEFE, GESUND_MULTI[0]))).length}\n`);
  fertig = 0;
  const gesund = new Map();
  await Promise.all(wl.map(async n => { gesund.set(n.k, await gesundRechnen(n.fen)); if (++fertig % 50 === 0) process.stderr.write(`  gesund: ${fertig}/${wl.length}\n`); }));
  E3.close(); E?.close();
  const knoten = {};
  const reihen = [...K.values()].sort((a, b) => a.ply - b.ply || a.s.join(' ').localeCompare(b.s.join(' ')));
  for (const n of reihen) {
    const c = new Chess(n.fen), o = {s: n.s.join(' '), ply: n.ply, am: n.am};
    if (c.isGameOver()) { o.ende = c.isCheckmate() ? 'matt' : 'remis'; if (c.isCheckmate()) o.matt = 0; }
    else {
      const tief = cache.get(schluessel(n.fen, SCHLUESSELTIEFE, 3)); // wo Tiefe 30 vorliegt, gilt sie
      const r = tief || cache.get(schluessel(n.fen, TIEFE, 2));
      Object.assign(o, weiss(r[0].cp, n.am)); o.t = r[0].d;
      o.pv = sanPv(n.fen, r[0].pv, 8).join(' ');
      o.linien = r.map(x => ({...weiss(x.cp, n.am), t: x.d, pv: sanPv(n.fen, x.pv, 8).join(' ')}));
    }
    if (gesund.has(n.k)) o.gesund = gesund.get(n.k);
    if (sch.has(n.k)) o.schluessel = [...sch.get(n.k)].sort();
    if (n.haupt) o.haupt = true;
    const d = daten(Q, n.k); if (Object.keys(d).length) o.daten = d;
    if (n.kinder.length) o.z = n.kinder.map(x => { const y = {san: x.san, grund: x.grund};
      if (x.quelle) y.quelle = x.quelle; if (x.empf) y.empf = true; if (x.verlust != null) y.verlust = x.verlust; return y; });
    knoten[n.k] = o;
  }
  // Hauptfolge = immer das erste Kind ab der Grundstellung
  const hf = []; { let n = root; const da = new Set(); while (n && n.kinder.length && !da.has(n.k)) { da.add(n.k); hf.push(n.kinder[0].san); const c = new Chess(n.fen); c.move(n.kinder[0].san); n = K.get(epd(c)); }
    var hfEnde = n && da.has(n.k) ? `Zugwiederholung: die Stellung nach Halbzug ${n.ply} kehrt wieder (Dauerschach)` : new Chess(n.fen).isCheckmate() ? 'Matt' : `offen nach Halbzug ${hf.length}`; }
  const wert = s => { const c = new Chess(); s.split(' ').forEach(m => c.move(m)); const o = knoten[epd(c)]; return {cp: o.cp, matt: o.matt, t: o.t}; };
  const abw = Object.fromEntries(Object.entries(ABWAEGUNG).map(([k, s]) => [k, {s, ...wert(s)}]));
  const kurz = x => x.matt != null ? `#${x.matt}` : (x.cp / 100).toFixed(2).replace('.', ',').replace('-', '−');
  const empf = (abw.nxc3.cp ?? 0) >= (abw.bc4.cp ?? 0) - 15 ? 'Nxc3' : 'Bc4';
  abw.empfehlung = empf;
  abw.grund = `Nach 4…dxc3 rechnet Stockfish (Tiefe ${abw.nxc3.t}) 5.Sxc3 mit ${kurz(abw.nxc3)}, 5.Lc4 mit ${kurz(abw.bc4)} und nach 5…cxb2 6.Lxb2 ${kurz(abw.bxb2)} ` +
    `(Sicht Weiß). ${empf === 'Nxc3' ? '5.Sxc3 bleibt die Empfehlung: ein Bauer weniger statt zwei, bei höchstens 15 cp Unterschied.' : '5.Lc4 ist nach dieser Rechnung deutlich besser.'}`;
  const out = {
    v: 1, id: 'e-goering', name: 'Göring-Gambit', eco: 'C44', seite: 'w', stand: 'gerechnet', kern: Object.keys(knoten)[7], z: KERN,
    quellen: {
      human: {datei: 'human.json', sha256: sha(path.join(ROOT, 'human.json')), band: 'Lichess 1200 bis 1499'},
      elite: {datei: 'elite.json', sha256: sha(path.join(ROOT, 'elite.json')), band: 'Lichess-Elite'},
      roh: {datei: 'roh/lichess_head.pgn.zst (Auszug tools/goering-roh.mjs)', band: 'Lichess 11/2026, gewertet, ohne Bullet, alle Wertungszahlen', partien: Q.roh.partien,
        hinweis: 'nur Partien mit der Zugfolge 1.e4 e5 2.Sf3 Sc6 3.d4 exd4 4.c3; Zugumstellungen aus anderen Folgen fehlen'},
      engine: {name: motor(), tiefe: TIEFE, multipv: 2, schluesseltiefe: SCHLUESSELTIEFE, schluesselMultipv: 3, gesundMultipv: GESUND_MULTI},
    },
    regeln: {
      schwarz: 'jede Antwort mit mindestens 5 % in einer Quelle mit n >= 100, die Pflichtäste aus GG.1 und immer der beste Zug von Stockfish; ohne Daten nur Stockfish',
      weiss: `Pflichtzüge, sonst der häufigste Zug einer Quelle mit n >= 100, wenn er höchstens ${TOLERANZ} cp unter dem besten liegt, sonst Stockfish`,
      anteil: 'Anteile nur bei n >= 100, sonst null (n bleibt stehen)',
      tiefe: `jede Stellung Tiefe ${TIEFE} (MultiPV 2), Schlüsselstellungen Tiefe ${SCHLUESSELTIEFE} (MultiPV 3)`,
      schluessel: 'weggabelung: mindestens zwei Fortsetzungen; opfer: 4.c3 und 5.Lc4, sonst hat der Ziehende entlang der Hauptfortsetzung nach zwei und nach vier Halbzügen mindestens einen Bauern weniger (Abtausch zählt nicht); einzig: zweitbester Zug mindestens 15 Punkte Gewinnaussicht schlechter (einfaches Zurückschlagen ausgenommen); gefaehrlich: an jeder schwarzen Weggabelung die Antwort mit dem niedrigsten Wert für Weiß, dazu die ruhigen Verteidigungen aus dem Bericht',
      laenge: `alle Wege bis Halbzug ${WEGE} (nach dem 15. Zug von Schwarz), die Hauptfolge bis Halbzug ${HAUPT} oder Partieende`,
      werte: 'cp und matt aus Sicht von Weiß wie in folgen-wert.json',
      gesund: `an jedem Weißknoten ab Halbzug 8 mit Fortsetzung alle Züge mit weniger als ${GESUND} Punkten Verlust an Gewinnaussicht (100/(1+exp(−0,00368208·cp))), Tiefe ${TIEFE}, MultiPV ${GESUND_MULTI[0]}, wenn alle gesund sind ${GESUND_MULTI[1]}, dann alle legalen Züge; sie zählen beim Üben als richtig, der Baum folgt nur dem Zug unter z`,
    },
    abwaegung: abw,
    hauptfolge: hf.join(' '), hauptfolgeEnde: hfEnde,
    knoten,
  };
  // GG.2: Pläne und Fallen (tools/goering-fallen.mjs) bleiben beim Neubau des Baums stehen
  const alt = fs.existsSync(ZIEL) ? JSON.parse(fs.readFileSync(ZIEL, 'utf8')) : {};
  for (const k of ['plaene', 'fallen']) if (alt[k]) { out.regeln[k] = alt.regeln[k]; out[k] = alt[k]; }
  const {knoten: kn, ...kopf} = out;
  fs.writeFileSync(ZIEL, dateiText({...kopf, knoten: kn}));
  process.stderr.write(`geschrieben: ${ZIEL} (${Object.keys(knoten).length} Stellungen, ${sch.size} Schlüssel, Hauptfolge ${hf.length} Halbzüge)\n`);
}

// Kopf eingerückt, je Stellung eine Zeile (knoten muss der letzte Schlüssel sein)
export function dateiText(out) {
  const kopf = JSON.stringify({...out, knoten: undefined}, null, 1).replace(/\n}$/, '');
  return kopf + ',\n "knoten": {\n' + Object.entries(out.knoten).map(([k, v]) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n }\n}\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const nur = process.argv.includes('--nur-zaehlen');
  const b = await baue({nurZaehlen: nur});
  if (nur) { const B = [...b.K.values()]; console.log(JSON.stringify({stellungen: B.length, blaetter: B.filter(n => !n.kinder.length).length, rohPartien: b.Q.roh.partien})); process.exit(0); }
  await schreibe(b);
  process.exit(0);
}
