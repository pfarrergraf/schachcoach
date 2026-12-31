// KV.2: „Was machst du, wenn …?“ – Varianten und Fallen eines Meisterkurses (Pilot London, e-london) -> kurse/varianten/e-london.json
//   STOCKFISH=$HOME/.local/bin/stockfish nice -n 15 node tools/kv-varianten.mjs rechnen   # Baum mit Engine (fortsetzbar)
//   node tools/kv-varianten.mjs bericht                                                    # Kandidaten: Antworten, Fallen, Fehler
//   node tools/kv-varianten.mjs bauen                                                      # Export aus Baum + ANTWORTEN/FALLEN unten
// Engine-Zwischenstand in $HOME/.local/share/schachcoach/kv/wert.jsonl (Schlüssel fen|tiefe|multipv); ein neuer Lauf rechnet nur, was fehlt.
//
// Regeln (stehen auch im Export unter `regeln`):
// - Grundstellung -> 1.d4, dann 1…d5 und 1…Nf6 (die beiden Antworten, für die der Kurs gebaut ist), danach 2.Bf4.
// - Schwarz: jede Antwort mit mindestens 5 % in human.json (Lichess 1200–1499) oder elite.json (ab 2500, Turniere) bei n >= 100,
//   dazu immer der beste Zug von Stockfish. Bis Halbzug PLY.
// - Weiß: der Zug des Kurses (Teile und Ding–Nepomnjaschtschi), wenn er gesund ist; sonst der erste gesunde Zug des Londoner Aufbaus
//   (SYSTEM), sonst der häufigste gesunde Zug (elite, dann human), sonst der beste. Außerhalb des Kurses kein Zug, nach dem Weiß in der
//   besten Folge nach seinem 2. und 3. Zug einen Bauern weniger hat (kein Gambit wie Sf3 gegen Db6).
// - Jede Stellung Tiefe 24. Weiß: `gesund` = alle Züge unter 5 Punkten Verlust an Gewinnaussicht (MultiPV 8, voll -> 16, voll -> alle).
//   Schwarz: MultiPV 2. Häufige Züge (5 %, n >= 100), die nicht gesund sind, einzeln nachgerechnet (Fehler/Köder).
// - Falle: der Köder kostet mindestens KOEDER Punkte, die Abwehr ist gesund, die Strafe ist die beste Folge nach dem Köder.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';import {Chess} from '../chess.js';
import {aussicht, epd, sanPv, weiss, gesundAus} from './goering-baum.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARBEIT = path.join(os.homedir(), '.local/share/schachcoach/kv');
export const ZIEL = path.join(ROOT, 'kurse/varianten/e-london.json');
export const TIEFE = 24, GESUND = 5, MULTI = [8, 16, 99], KOEDER = 9.5, PLY = 14, MIN_N = 100, MIN_ANTEIL = .05;
export const SYSTEM = ['d4', 'Bf4', 'e3', 'Nf3', 'c3', 'Nbd2', 'Bd3', 'h3', 'O-O'];
const zuege = s => s.split(' ').filter(Boolean);
const lies = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

// ---- Engine mit Zwischenstand ---------------------------------------------------------------------------------
// Schlüssel ohne Zugzähler: dieselbe Stellung über einen anderen Weg hat denselben Wert (sonst hängt der Baum an der Reihenfolge)
const CACHE = path.join(ARBEIT, 'wert.jsonl'), cache = new Map(), schluessel = k => k.replace(/^(\S+ \S+ \S+ \S+) \d+ \d+\|/, '$1|');
function cacheLaden() { if (!fs.existsSync(CACHE)) return;
  for (const l of fs.readFileSync(CACHE, 'utf8').split('\n')) if (l) { try { const x = JSON.parse(l); cache.set(schluessel(x.k), x.r); } catch {} } }
let E = null;
async function rechne(fen, d, m) {
  const k = schluessel(`${fen}|${d}|${m}`); if (cache.has(k)) return cache.get(k);
  if (!E) throw new Error('nicht gerechnet: ' + k + ' (erst „rechnen“)');
  const r = (await E.analyse(fen, {depth: d, multi: m})).map(x => ({cp: x.cp, d: x.depth, pv: x.pv.slice(0, 12)}));
  cache.set(k, r); fs.mkdirSync(ARBEIT, {recursive: true}); fs.appendFileSync(CACHE, JSON.stringify({k, r}) + '\n');
  return r;
}
async function gesundRechnen(fen) { let r;
  for (const m of MULTI) { r = await rechne(fen, TIEFE, m); if (r.length < m || aussicht(r[0].cp) - aussicht(r[r.length - 1].cp) >= GESUND) break; }
  return {r, g: gesundAus(fen, r)}; }
// Stellung nach einem Zug, aus Sicht der Seite, die gezogen hat: Gewinnaussicht verglichen mit dem besten Zug
const fenNach = (fen, san) => { const c = new Chess(fen); c.move(san); return c.fen(); };

// ---- Quellen --------------------------------------------------------------------------------------------------
export function quellen() { return {human: lies('human.json'), elite: lies('elite.json')}; }
export const QUELLEN = {human: 'Lichess, gewertete Partien 1200 bis 1499, November 2026 (human.json, tools/human.py)',
  elite: 'Lichess Elite Database und Turnier-Übertragungen ab 2023, ab 2500 gegen ab 2300 (elite.json, tools/elite.py)'};
const daten = (Q, e) => Object.fromEntries(['human', 'elite'].filter(w => Q[w][e]?.[0] >= MIN_N).map(w => [w, {n: Q[w][e][0], z: Q[w][e][1].map(x => [x[0], x[1]])}]));
const haeufig = d => [...new Set(Object.values(d).flatMap(x => x.z.filter(z => z[1] >= MIN_ANTEIL).map(z => z[0])))];
// beste Quelle für einen Zug: größter Anteil
export const anteil = (d, san) => { let b = null; for (const [w, x] of Object.entries(d || {})) { const z = x.z.find(y => y[0] == san);
  if (z && (!b || z[1] > b.anteil)) b = {quelle: w, n: x.n, anteil: z[1]}; } return b; };

// Züge des Kurses je Stellung (Weiß am Zug)
function kursZuege() { const K = lies('kurse/e-london.json'), m = new Map();
  const add = s => { const c = new Chess; for (const z of zuege(s)) { const e = epd(c), am = c.turn(); let x; try { x = c.move(z); } catch { return; } if (am == 'w' && !m.has(e)) m.set(e, x.san); } };
  for (const t of K.teile) if (t.s) add(t.s); for (const q of K.quellen) if (q.zuege) add(q.zuege); return m; }

// ---- Baum -----------------------------------------------------------------------------------------------------
export async function baum() {
  const Q = quellen(), KZ = kursZuege(), N = new Map(); cacheLaden();
  let ebene = [{s: '', fen: new Chess().fen()}];
  while (ebene.length) {
    const neu = [];
    await Promise.all(ebene.map(async ({s, fen}) => {
      const e = epd(new Chess(fen)); if (N.has(e)) return; const ply = zuege(s).length, am = fen.split(' ')[1], d = daten(Q, e);
      const k = {s, fen, am, ply, daten: d, z: [], fehler: []}; N.set(e, k);
      if (am == 'w') {
        const {r, g} = await gesundRechnen(fen), gs = g.map(x => x.san), leg = new Chess(fen).moves();
        k.gesund = g; k.vor = weiss(r[0].cp, 'w'); k.pv = sanPv(fen, r[0].pv, 8).join(' ');
        // kein Material verschenken: Züge, nach denen Weiß in der besten Folge nach seinem 2. und 3. Zug einen Bauern weniger hat, nur als Zug des Kurses
        const opfert = m => { const x = r.find(y => sanPv(fen, y.pv, 1)[0] == m); if (!x) return false; const c = new Chess(fen), m0 = material(c), p = sanPv(fen, x.pv, 5);
          if (p.length < 5) return false; let n = 0; p.forEach((zz, i) => { c.move(zz); if ((i == 2 || i == 4) && material(c) - m0 <= -1) n++; }); return n == 2; };
        const ok = m => gs.includes(m) && leg.includes(m) && !opfert(m), top = w => d[w]?.z.map(x => x[0]).find(ok);
        const kurs = KZ.get(e), z = kurs && gs.includes(kurs) ? kurs : SYSTEM.find(ok) || top('elite') || top('human') || gs.find(ok) || gs[0];
        k.z = [z]; if (kurs && kurs != z) k.kursNichtGesund = kurs;
        // häufige Züge von Weiß, die nicht gesund sind: einzeln nachrechnen (Fehler, Köder für Fallen von Schwarz)
        for (const m of haeufig(d)) if (!gs.includes(m)) { const f = fenNach(fen, m), rr = await rechne(f, TIEFE, 2), w = weiss(rr[0].cp, 'b');
          k.fehler.push({san: m, verlust: Math.round(10 * (aussicht(r[0].cp) - aussicht(-rr[0].cp))) / 10, nach: w, folge: sanPv(f, rr[0].pv, 8).join(' '), anteil: anteil(d, m)}); }
        if (ply < PLY) neu.push({s: (s + ' ' + z).trim(), fen: fenNach(fen, z)});
      } else {
        const r = await rechne(fen, TIEFE, 2); k.vor = weiss(r[0].cp, 'b'); k.pv = sanPv(fen, r[0].pv, 8).join(' ');
        const best = sanPv(fen, r[0].pv, 1)[0], ms = ply == 1 ? ['d5', 'Nf6'] : [...new Set([...haeufig(d), best])];
        k.z = ms; if (ply < PLY) for (const m of ms) neu.push({s: s + ' ' + m, fen: fenNach(fen, m)});
      }
    }));
    ebene = neu;
  }
  // Schwarz: Verlust je Zug aus der Bewertung des Kindes (Tiefe 24)
  for (const k of N.values()) if (k.am == 'b') k.zv = k.z.map(m => { const c = N.get(epd(new Chess(fenNach(k.fen, m)))), w = c?.vor;
    if (!w) return null; const cp = x => x.matt != null ? Math.sign(x.matt) * (10000 - 10 * Math.abs(x.matt)) : x.cp;
    return Math.round(10 * (aussicht(-cp(k.vor)) - aussicht(-cp(w)))) / 10; });
  return N;
}

// ---- Bericht --------------------------------------------------------------------------------------------------
function bericht(N) {
  const L = [...N.values()], o = [];
  o.push(`${L.length} Stellungen, Weiß ${L.filter(k => k.am == 'w').length}, Schwarz ${L.filter(k => k.am == 'b').length}`);
  o.push('\n## Antworten von Schwarz (Halbzug 3 bis 8)');
  for (const k of L.filter(k => k.am == 'b' && k.ply >= 3 && k.ply <= 8)) o.push(`${k.s} | ` + k.z.map((m, i) => { const a = anteil(k.daten, m); return `${m}${a ? ` ${a.quelle} ${(a.anteil * 100).toFixed(1)}% n=${a.n}` : ''} v${k.zv[i]}`; }).join(' · '));
  o.push('\n## Köder von Schwarz (Falle für Schwarz, Weiß straft): häufig und Verlust >= KOEDER');
  for (const k of L.filter(k => k.am == 'b')) k.z.forEach((m, i) => { const a = anteil(k.daten, m); if (a && a.anteil >= MIN_ANTEIL && k.zv[i] >= KOEDER) o.push(`${k.s} ${m}? v${k.zv[i]} ${a.quelle} ${(a.anteil * 100).toFixed(1)}% n=${a.n} | Strafe ${N.get(epd(new Chess(fenNach(k.fen, m))))?.pv}`); });
  o.push('\n## Fehler von Weiß (häufig, nicht gesund)');
  for (const k of L.filter(k => k.am == 'w')) for (const f of k.fehler) o.push(`${k.s} ${f.san}? v${f.verlust} ${f.anteil.quelle} ${(f.anteil.anteil * 100).toFixed(1)}% n=${f.anteil.n} | ${f.folge} | gesund ${k.gesund.map(x => x.san).join(' ')}`);
  o.push('\n## Kurszug nicht gesund'); for (const k of L) if (k.kursNichtGesund) o.push(`${k.s} ${k.kursNichtGesund} (statt ${k.z[0]})`);
  return o.join('\n');
}

// ---- Export ---------------------------------------------------------------------------------------------------
// Antworten von Schwarz, nach denen der Coach fragt: Weg ab Grundstellung bis einschließlich der Antwort; grund = häufig oder gefährlich.
// Fragen auf Deutsch und ohne SAN (Stimme). folge = Zahl der eigenen Züge danach (2 bis 4), sie laufen über den Baum.
export const ANTWORTEN = [
  {id: 'ld6', weg: 'd4 d5 Bf4 e6 e3 Bd6', grund: 'haeufig', frage: 'Was machst du, wenn Schwarz deinen Läufer mit seinem Läufer angreift?'},
  {id: 'db6', weg: 'd4 Nf6 Bf4 c5 e3 Qb6', grund: 'gefahr', frage: 'Was machst du, wenn die schwarze Dame nach b6 kommt und deinen Bauern auf b2 angreift?'},
  {id: 'c5', weg: 'd4 d5 Bf4 c5', grund: 'haeufig', frage: 'Was machst du, wenn Schwarz sofort mit dem c-Bauern gegen deine Mitte stößt?'},
  {id: 'g6', weg: 'd4 Nf6 Bf4 g6', grund: 'haeufig', frage: 'Was machst du, wenn Schwarz seinen Läufer auf die lange Diagonale nach g7 stellen will?'},
  {id: 'lf5', weg: 'd4 d5 Bf4 Bf5', grund: 'haeufig', frage: 'Was machst du, wenn Schwarz seinen Läufer genauso früh nach f5 bringt wie du deinen nach f4?'},
  {id: 'sc6', weg: 'd4 d5 Bf4 Nc6', grund: 'haeufig', frage: 'Was machst du, wenn Schwarz seinen Springer vor den eigenen c-Bauern stellt?'}];
// Fallen wie tools/goering-fallen.mjs: wer = Farbe, die sie stellt; orte: [Weg ab Grundstellung, Köderzug, Text zum richtigen Zug, Abwehr?];
// frei: [Weg, Zug, Text] = derselbe Zug ist dort gut.
const GG = 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6 e4 Be7 e5 Nd7', VL = 'd4 Nf6 Bf4 d5 e3 c5 Nf3 Nc6 c3 Qb6 Qb3 c4 Qc2';
const F6 = 'd4 d5 Bf4 Nc6 e3 f6 Nf3 e5 dxe5 fxe5 Nxe5 Nxe5 Bxe5';
export const FALLEN = [
{id: 'griechisches-geschenk', wer: 'w', titel: 'Das griechische Geschenk',
 muster: 'Zielt dein Läufer von d3 auf h7, deckt dein Bauer auf h4 das Feld g5 und hat der König keinen Springer auf f6, prüf das Läuferopfer auf h7.',
 strafe: 'Der Läufer schlägt mit Schach auf h7, dein Springer springt mit Schach nach g5, und deine Dame kommt nach h5. Der König steht offen.',
 orte: [[GG + ' h4', 'Bb7', 'Richtig ist der Bauer nach h6. Dann steht auf h7 kein Bauer mehr, den dein Läufer mit Schach schlagen kann.', 'h6']]},
{id: 'vergifteter-laeufer', wer: 'b', titel: 'Der vergiftete Läufer',
 muster: 'Bietet Schwarz dir eine Figur an, während seine Dame auf b6 steht, schau zuerst, was auf b2 hängt, wenn deine Dame weggeht.',
 strafe: 'Die schwarze Dame schlägt auf b2 und greift deinen Turm auf a1 an. Den kannst du nicht mehr retten.',
 orte: [[VL + ' Bf5', 'Qxf5', 'Richtig ist der Rückzug der Dame nach c1. Dort deckt sie den Bauern auf b2.', 'Qc1']]},
{id: 'springer-c2', wer: 'b', titel: 'Der Springer auf c2',
 muster: 'Steht ein schwarzer Springer auf b4 und der Läufer auf f5 zielt auf c2, droht ein Schach auf c2, das König und Turm zugleich angreift.',
 strafe: 'Der Springer springt mit Schach nach c2 und greift deinen König und deinen Turm auf a1 an. Nach dem Königszug schlägt er den Turm.',
 orte: [['d4 d5 Bf4 Bf5 e3 Nc6 Nf3 Nb4', 'c3', 'Richtig ist, zuerst das Feld c2 zu decken, zum Beispiel mit dem Springer nach a3. Der Bauer nach c3 greift den Springer zwar an, aber er springt vorher mit Schach nach c2.', 'Na3']]},
{id: 'e5-gegen-lf4', wer: 'b', titel: 'Der Bauer auf e5 gegen deinen Läufer',
 muster: 'Kann Schwarz den Bauern nach e5 stoßen und deinen Läufer auf f4 angreifen, prüf vorher, ob der Läufer dann ein sicheres Feld hat und ob dein Springer auf e5 schlagen darf.',
 strafe: 'Der Bauer greift deinen Läufer an. Weicht er aus, kommt der nächste Bauernzug, und am Ende geht eine Figur verloren.',
 orte: [['d4 d5 Bf4 Nc6 e3 f6 Nf3 Bg4', 'Bd3', 'Richtig ist der Läufer nach e2. Er stellt sich vor deine Dame, dann ist dein Springer nicht mehr gefesselt. Nach dem Läufer nach d3 kommt der Bauer nach e5, und dein Läufer auf f4 geht verloren.', 'Be2'],
  ['d4 Nf6 Bf4 d6 e3 Nc6', 'Bd3', 'Richtig ist der Springer nach f3. Er zielt auf e5. Nach dem Läufer nach d3 kommt der Bauer nach e5, und dein Läufer auf f4 findet kein ruhiges Feld mehr.', 'Nf3']]},
{id: 'e5-zu-frueh', wer: 'w', titel: 'Der Bauer auf e5 zu früh',
 muster: 'Dein Läufer auf f4 und dein Springer auf f3 zielen beide auf e5. Stößt Schwarz den Bauern dorthin und deckt ihn nur eine Figur, schlägt dein d-Bauer auf e5.',
 strafe: 'Dein Bauer schlägt auf e5. Schlägt Schwarz zurück, verliert er den Bauern auf e5, und oft muss auch noch ein Springer flüchten.',
 orte: [['d4 Nf6 Bf4 d6 e3 Nc6 Nf3', 'e5', 'Der Bauer nach e5 ist zu früh. Dein Bauer schlägt auf e5, und am Ende verliert Schwarz einen Bauern.'],
  ['d4 Nf6 Bf4 d6 e3 Nbd7 Nf3', 'e5', 'Der Bauer nach e5 ist zu früh. Nach dem Tausch auf e5 schlägt dein Springer noch einmal.'],
  ['d4 d5 Bf4 Nf6 e3 Nc6 Nf3 Bg4 c3', 'e5', 'Der Bauer nach e5 ist zu früh. Dein Bauer schlägt und greift dabei den Springer auf f6 an.']]},
{id: 'db6-sc3', wer: 'w', titel: 'Die Dame auf b6 und der Springer auf c3',
 muster: 'Geht die schwarze Dame nach b6, bevor Schwarz den Bauern auf d5 gedeckt hat, prüf den Springer nach c3.',
 strafe: 'Dein Springer greift den Bauern auf d5 an. Hält die Dame ihn von a5 aus fest, schlägt dein Bauer auf c5. Schwarz verliert einen Bauern.',
 orte: [['d4 d5 Bf4 c5 e3 Nc6 Nf3', 'Qb6', 'Die Dame nach b6 ist hier ein Fehler: Der Bauer auf d5 hat keinen Schutz mehr, wenn dein Springer nach c3 kommt.']]},
{id: 'lxb8-da4', wer: 'w', titel: 'Läufer tauscht auf b8, Dame gibt Schach',
 muster: 'Ist der schwarze Läufer schon nach f5 gezogen und stößt Schwarz den Bauern nach c5, kann dein Läufer den Springer auf b8 tauschen. Danach gibt deine Dame von a4 Schach.',
 strafe: 'Dein Läufer schlägt auf b8, deine Dame gibt von a4 Schach. Nur ein Bauernopfer auf b5 hält das Schach auf, sonst muss der König ziehen und darf nicht mehr rochieren.',
 orte: [['d4 d5 Bf4 c6 e3 Bf5 Nf3 e6 c3', 'c5', 'Der Bauer nach c5 öffnet die Linie von a4 zum König. Weil der Läufer auf f5 steht und der Springer auf b8 getauscht ist, kann nur noch ein Bauer dazwischen.']]},
{id: 'koenig-offen-f6', wer: 'w', titel: 'Der Bauer auf f6 öffnet den König',
 muster: 'Hat Schwarz den Bauern nach f6 gezogen und die Mitte geöffnet, steht vieles ohne Schutz. Schau nach jedem schwarzen Zug auf die Bauern g7, d5 und c7.',
 strafe: 'Dein Läufer schlägt auf g7 oder c7, oder deine Dame schlägt auf d5. Schwarz verliert Material.',
 orte: [[F6, 'Bd6', 'Der Läufer nach d6 lässt g7 ohne Schutz. Dein Läufer schlägt auf g7 und danach den Turm auf h8.'],
  [F6, 'Qe7', 'Die Dame nach e7 lässt den Bauern auf d5 ohne Schutz. Deine Dame schlägt auf d5.'],
  [F6, 'Qg5', 'Die Dame nach g5 lässt c7 ohne Schutz. Dein Läufer schlägt auf c7.']]},
{id: 'f6-schwaeche', wer: 'w', titel: 'Der Bauer auf f6 schwächt e6',
 muster: 'Zieht Schwarz früh den f-Bauern, wird das Feld e6 schwach und die Diagonale zum König offen. Greif dann sofort mit dem Bauern nach c4 die Mitte an.',
 strafe: 'Dein Bauer greift von c4 die Mitte an, und später jagt dein Springer von h4 den Läufer. Schwarz steht dauerhaft schlechter.',
 orte: [['d4 d5 Bf4 Bf5 e3 a6 Nf3', 'f6', 'Der Bauer nach f6 schwächt das Feld e6 und die Diagonale zum König. Weiß greift mit dem Bauern nach c4 sofort die Mitte an.']]},
{id: 'springer-e5', wer: 'b', titel: 'Nach dem Tausch schlägt der Springer',
 muster: 'Hat Schwarz mit dem Bauern auf f6 und dem Bauern auf e5 die Mitte geöffnet und du hast auf e5 getauscht, schlag mit dem Springer zurück. Der schwarze König steht nach dem Bauernzug nach f6 offen.',
 strafe: 'Zieht dein Läufer weg oder schlägt er selbst auf e5, behält Schwarz eine gute Stellung, und dein Vorteil ist weg.',
 orte: [[F6.replace(/ Nxe5 Nxe5 Bxe5$/, ''), 'Bxe5', 'Richtig ist der Springer nach e5. Schlägt dein Läufer, tauscht Schwarz ihn ab, und dein Vorteil ist weg.', 'Nxe5'],
  [F6.replace(/ Nxe5 Nxe5 Bxe5$/, ''), 'Bg5', 'Richtig ist der Springer nach e5. Nach dem Läufer nach g5 stellt Schwarz seinen Läufer nach e7 dazwischen und behält die Mitte.', 'Nxe5'],
  [F6.replace(/ Nxe5 Nxe5 Bxe5$/, ''), 'Bg3', 'Richtig ist der Springer nach e5. Nach dem Läufer nach g3 stößt Schwarz den Bauern nach e4 und vertreibt deinen Springer.', 'Nxe5']]},
{id: 'lf5-ld3', wer: 'w', titel: 'Läufer gegen Läufer auf d3',
 muster: 'Stellt sich dein Läufer auf d3 dem schwarzen Läufer auf f5 entgegen, schau, was nach dem Tausch auf f5 ohne Schutz steht.',
 strafe: 'Dein Läufer schlägt auf f5. Nimmt der Bauer danach deinen anderen Läufer, schlägst du zurück und hast einen Bauern mehr.',
 orte: [  ['d4 d5 Bf4 Nc6 e3 f6 Nf3 Bf5 Bd3', 'e5', 'Der Bauer nach e5 greift deinen Läufer an, aber zuerst tauscht dein anderer Läufer auf f5. Danach schlägst du auf f4 zurück und hast einen Bauern mehr.']]},
{id: 'db6-b2', wer: 'b', titel: 'Die Dame auf b6 gegen b2',
 muster: 'Steht die schwarze Dame auf b6, schau vor jedem Zug, ob dein Bauer auf b2 danach einfach verloren geht oder ob du dafür etwas bekommst.',
 strafe: 'Die Dame schlägt auf b2 und greift danach deinen Damenflügel an. Du bist einen Bauern weniger und bekommst nichts dafür.',
 orte: [['d4 d5 Bf4 e6 e3 c5 Nf3 Qb6', 'c3', 'Richtig ist zum Beispiel der Bauer nach c4. Er greift sofort die Mitte an. Nach dem Bauern nach c3 schlägt die Dame auf b2 einfach einen Bauern.', 'c4']]},
{id: 'lg4-d4', wer: 'b', titel: 'Der Läufer auf g4 und der Bauer auf d4',
 muster: 'Steht ein schwarzer Läufer auf g4 und hilft dein Springer auf f3, den Bauern auf d4 zu decken, kann Schwarz den Springer abtauschen. Schlägt deine Dame zurück, deckt sie d4 nicht mehr.',
 strafe: 'Der Läufer tauscht auf f3, und der Springer auf c6 schlägt den Bauern auf d4.',
 orte: [['d4 d5 Bf4 c5 e3 Nc6 Nf3 cxd4 exd4 Bg4', 'h3', 'Richtig ist der Bauer nach c3. Er deckt d4. Nach dem Bauern nach h3 tauscht Schwarz auf f3, und der Bauer auf d4 fällt.', 'c3']]}];

const material = c => c.board().flat().filter(Boolean).reduce((s, p) => s + (p.color === 'w' ? 1 : -1) * {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0}[p.type], 0);
// Grund in einem Satz aus der Widerlegung (aus Sicht dessen, der den Fehler macht); feste Sätze für die Stimme
export const GRUENDE = {matt: 'Danach wirst du matt gesetzt.', dame: 'Danach verlierst du deine Dame.', turm: 'Danach verlierst du einen Turm.',
  figur: 'Danach verlierst du eine Figur.', bauern: 'Danach verlierst du zwei Bauern.', bauer: 'Danach verlierst du einen Bauern.', stellung: 'Danach steht der Gegner klar besser.'};
// fen = Stellung nach dem Fehler (der Gegner ist am Zug), nach = Bewertung aus Sicht von Weiß; Verlust = Material nach dem letzten eigenen Zug der Folge
export function grund(fen, folge, nach) {
  const s = fen.split(' ')[1] == 'b' ? 1 : -1;
  if (nach?.matt != null && Math.sign(nach.matt) == -s) return 'matt';
  const c = new Chess(fen), m0 = material(c), z = zuege(folge); let w = 0;
  for (let i = 0; i < z.length; i++) { try { c.move(z[i]); } catch { break; } if (i % 2 == 1) w = s * (material(c) - m0); }
  const v = -w; return v >= 8 ? 'dame' : v >= 5 ? 'turm' : v >= 3 ? 'figur' : v >= 2 ? 'bauern' : v >= 1 ? 'bauer' : 'stellung';
}
export const SAN = /\b(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|O-O)\b/;
const ohneSan = t => !SAN.test(t);
const STUFEN = () => lies('kurse/stufen.json');
// Anteil eines Zugs: human/elite (n >= 100), sonst kurse/stufen.json (Lichess nach Stufen) mit n der Stufe
function anteilVoll(Q, S, e, san) {
  const a = anteil(daten(Q, e), san); if (a) return a;
  let b = null; for (const [st, x] of Object.entries(S.k[e] || {})) { const z = x[1]?.find(y => y[0] == san); if (z && (!b || x[0] > b.n)) b = {quelle: 'stufen', stufe: st, n: x[0], anteil: z[1]}; }
  return b;
}
// Wie oft die Stellung vorkam: größtes n aus human/elite und den Stufen
function stellungN(Q, S, e) { let b = null;
  for (const w of ['human', 'elite']) if (Q[w][e] && (!b || Q[w][e][0] > b.n)) b = {quelle: w, n: Q[w][e][0]};
  for (const [st, x] of Object.entries(S.k[e] || {})) if (!b || x[0] > b.n) b = {quelle: 'stufen', stufe: st, n: x[0]};
  return b; }
const pfadFen = weg => { const c = new Chess; for (const z of zuege(weg)) c.move(z); return c.fen(); };

async function falleOrt(Q, S, [weg, zug, text, abwehr]) {
  const fen = pfadFen(weg), am = fen.split(' ')[1], {r, g} = await gesundRechnen(fen), kf = fenNach(fen, zug), rr = await rechne(kf, TIEFE, 2);
  const verlust = Math.round(10 * (aussicht(r[0].cp) - aussicht(-rr[0].cp))) / 10;
  if (verlust < KOEDER) throw new Error(`Köder zu billig (${verlust}): ${weg} ${zug}`);
  const ab = abwehr || g[0].san; if (!g.some(x => x.san == ab)) throw new Error(`Abwehr ${ab} nicht gesund: ${weg}`);
  const zeile = r.find(x => sanPv(fen, x.pv, 1)[0] == ab), na = weiss(rr[0].cp, am == 'w' ? 'b' : 'w');
  if (!ohneSan(text)) throw new Error('SAN im Text: ' + text);
  return {weg, zug, text, verlust, vor: weiss(r[0].cp, am), nach: na, t: TIEFE, abwehr: {san: ab, folge: sanPv(fen, zeile.pv, 10).join(' ')},
    gesund: g.map(x => ({san: x.san, verlust: x.verlust})), strafe: {folge: sanPv(kf, rr[0].pv, 10).join(' '), ...na}, anteil: anteilVoll(Q, S, epd(new Chess(fen)), zug), stellung: stellungN(Q, S, epd(new Chess(fen)))};
}

export async function bauen(N) {
  const Q = quellen(), S = STUFEN(), L = [...N.values()].sort((a, b) => a.ply - b.ply), idx = new Map(L.map((k, i) => [k.s, i]));
  const knoten = L.map(k => { const s = zuege(k.s), o = [s.length ? idx.get(s.slice(0, -1).join(' ')) : -1, s.at(-1) || '', k.z.join(' '),
    (k.gesund || []).map(x => x.san).join(' '), k.pv];
    if (k.am == 'b' && Object.keys(k.daten).length) o.push(Object.fromEntries(Object.entries(k.daten).map(([w, x]) => [w, [x.n, x.z.map(z => z[0] + ' ' + z[1]).join(',')]])));
    return o; });
  if (knoten.some(x => x[0] === undefined)) throw new Error('Elternknoten fehlt');
  const fehler = []; L.forEach((k, i) => { for (const f of k.fehler || []) fehler.push([i, f.san, f.verlust, f.folge, grund(fenNach(k.fen, f.san), f.folge, f.nach)]); });
  // Antworten: Weg im Baum, eigene Züge danach über den Baum (Schwarz: der häufigste seiner Züge, sonst der beste)
  const antworten = ANTWORTEN.map(A => {
    const c = new Chess; let k = null; for (const z of zuege(A.weg)) { k = N.get(epd(c)); if (!k) throw new Error('Weg nicht im Baum: ' + A.weg); c.move(z); }
    const san = zuege(A.weg).at(-1), a = anteilVoll(Q, S, epd(new Chess(pfadFen(A.weg.replace(/\s*\S+$/, '')))), san);
    if (!a || a.n < MIN_N && a.quelle != 'stufen') throw new Error('Antwort ohne Quelle: ' + A.weg);
    if (!ohneSan(A.frage)) throw new Error('SAN in der Frage: ' + A.frage);
    const f = []; let w = 0; while (w < (A.folge || 3)) { const kk = N.get(epd(c)); if (!kk?.z.length) break;
      let m = kk.z[0]; if (kk.am == 'b') m = [...kk.z].sort((x, y) => (anteil(kk.daten, y)?.anteil || 0) - (anteil(kk.daten, x)?.anteil || 0))[0]; else w++;
      c.move(m); f.push(m); }
    if (w < 2) throw new Error('zu wenig Folgezüge: ' + A.weg);
    return {id: A.id, s: A.weg, san, frage: A.frage, grund: A.grund, ...a, folge: f.join(' ')}; });
  if (antworten.length < 4 || antworten.length > 6) throw new Error('vier bis sechs Antworten: ' + antworten.length);
  const fehlt = [], fallen = await Promise.all(FALLEN.map(async F => { const orte = (await Promise.allSettled(F.orte.map(o => falleOrt(Q, S, o))))
      .map(x => x.status == 'fulfilled' ? x.value : fehlt.push(x.reason.message));
    for (const t of [F.titel, F.muster, F.strafe, ...(F.frei || []).map(x => x[2])]) if (!ohneSan(t)) throw new Error('SAN im Text: ' + t);
    return {...F, orte, frei: (F.frei || []).map(([weg, zug, text]) => ({weg, zug, text}))}; }));
  if (fehlt.length) throw new Error('Fallen:\n' + fehlt.join('\n'));
  const X = {v: 1, id: 'e-london', name: 'Londoner System', ich: 'w', tiefe: TIEFE, gesund: GESUND, koeder: KOEDER,
    regeln: ['Schwarz: jede Antwort mit mindestens 5 % in einer Quelle mit n >= 100, dazu der beste Zug von Stockfish; nach 1.d4 nur d5 und Sf6.',
      'Weiß: Zug des Kurses, sonst der Londoner Aufbau, sonst der häufigste gesunde Zug, sonst der beste; außerhalb des Kurses ohne Materialopfer.',
      'Jede Stellung Tiefe 24; gesund = unter 5 Punkten Verlust an Gewinnaussicht; Köder kosten mindestens 9,5 Punkte.'],
    quellen: {...QUELLEN, stufen: 'Lichess nach Stufen (kurse/stufen.json, tools/stufen.mjs)'}, gruende: GRUENDE, antworten, fallen, fehler, knoten};
  const t = JSON.stringify(X); if (t.length > 150e3) throw new Error('zu groß: ' + t.length);
  fs.mkdirSync(path.dirname(ZIEL), {recursive: true}); fs.writeFileSync(ZIEL, t + '\n');
  console.log(knoten.length, 'Knoten,', antworten.length, 'Antworten,', fallen.length, 'Fallen,', fehler.length, 'Fehler,', (t.length / 1e3).toFixed(1), 'kB ->', path.relative(ROOT, ZIEL));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const was = process.argv[2] || 'bericht';
  if (was == 'rechnen' || was == 'bauen' && process.env.STOCKFISH) { const {pool} = await import('./engine.mjs'); E = await pool(+(process.env.KV_POOL || 10), {threads: 1, hash: 128});
    console.error('Engine', E.kind, E.path); }
  const t0 = Date.now(), N = await baum();
  if (was == 'rechnen' || was == 'bericht') { fs.mkdirSync(ARBEIT, {recursive: true}); fs.writeFileSync(path.join(ARBEIT, 'bericht.txt'), bericht(N));
    console.log(N.size, 'Stellungen,', ((Date.now() - t0) / 60e3).toFixed(1), 'min; Bericht', path.join(ARBEIT, 'bericht.txt')); }
  if (was == 'bauen') await bauen(N);
  E?.close();
  process.exit(0);
}
