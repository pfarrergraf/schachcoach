// PW.1: vollständige Widerlegungen sammeln, vorrechnen und ohne Engine prüfen.
// STOCKFISH=/absoluter/pfad/stockfish node tools/wider.mjs [--workers=8]
// Native Engine außerhalb der Tabu-Pfade bereitstellen; kein npm-Rückfall.
// Ausgabe: wider-wert.json, fortsetzbar; maximal 16 Prozesse mit je einem Faden.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';

export const DEPTH = 20;
export const MAX_LOSS = 60;
export const key = fen => fen.split(' ').slice(0,4).join(' ');
const move = x => typeof x === 'string' ? x : Array.isArray(x) ? x[0] : x.m;
const uci = x => ({from:x.slice(0,2), to:x.slice(2,4), promotion:x[4]});

export function nativeExecutable(exe) {
  if (!exe || !path.isAbsolute(exe) || /\.[cm]?js$/i.test(exe)) {
    throw Error('Native Engine fehlt: STOCKFISH auf eine absolute Programmdatei außerhalb der Tabu-Pfade setzen');
  }
  const allowed = p => {
    if (p.split(path.sep).some(s => ['.cache','_scratch','audio','plan.bin','.env'].includes(s) || s.startsWith('.env.'))) {
      throw Error('STOCKFISH liegt in einem Tabu-Pfad');
    }
  };
  allowed(path.resolve(exe));
  const resolved = fs.realpathSync(exe);
  allowed(resolved);
  return resolved;
}

export function collect(lessons) {
  const lines = [], positions = new Map();
  for (const lesson of lessons) {
    const parts = [{at:0,line:lesson.line}, ...[].concat(lesson.alt || [])];
    parts.forEach((part, variant) => {
      const board = new Chess();
      lesson.line.slice(0,part.at).forEach(x => board.move(move(x)));
      part.line.forEach((node, offset) => {
        for (const [wrong, entry] of Object.entries(node.w || {})) {
          const label = `${lesson.id}~${variant}:${part.at+offset}:${wrong}`;
          const c = new Chess(board.fen()), steps = [];
          const play = san => {
            const result = c.move(san);
            if (result.san !== san) throw Error(`${label}: SAN ${san} -> ${result.san}`);
          };
          play(wrong);
          // Historisches Format: w[1] == Fehlzug bedeutet keine weitere Folge.
          const sequence = !entry[1] || entry[1] === wrong ? [] : entry[1].trim().split(/\s+/);
          for (const [ply, san] of sequence.entries()) {
            positions.set(key(c.fen()),c.fen());
            steps.push({fen:c.fen(),san,punisher:ply%2 === 0});
            play(san);
          }
          positions.set(key(c.fen()),c.fen());
          lines.push({label,steps,end:c.fen()});
        }
        board.move(move(node));
      });
    });
  }
  return {lines,positions};
}

// Jede legale Alternative braucht einen endlichen Wert in Tiefe 20.
// So kann eine ausgelassene bessere Antwort nicht als guter Beleg durchgehen.
export function validPosition(fen, entry) {
  if (!entry || !Number.isInteger(entry.depth) || entry.depth < DEPTH || !entry.moves) return false;
  const legal = new Chess(fen).moves();
  return Object.keys(entry.moves).length === legal.length &&
    legal.every(san => Number.isFinite(entry.moves[san]));
}

export function inspect(collected, data) {
  const errors = [], defenders = [];
  if (data?.v !== 1 || data?.engine?.kind !== 'native' || data?.engine?.depth !== DEPTH) {
    return {errors:['wider-wert.json: Belege einer nativen Engine in Tiefe 20 fehlen'],defenders};
  }
  const missing = new Set();
  for (const [epd,fen] of collected.positions) {
    if (!validPosition(fen,data.positions?.[epd])) {
      missing.add(epd);
      errors.push(`wider-Wert fehlt/ungültig: ${epd}`);
    }
  }
  for (const line of collected.lines) for (const step of line.steps) {
    const epd = key(step.fen);
    if (missing.has(epd)) continue;
    const values = data.positions[epd].moves, best = Math.max(...Object.values(values));
    const loss = best-values[step.san];
    const result = {line:line.label,san:step.san,fen:step.fen,cp:values[step.san],best,loss,
      alternatives:Object.keys(values).filter(san => values[san] === best)};
    if (step.punisher && loss > MAX_LOSS) errors.push(`wider schwach ${line.label}: ${step.san} ${loss} cp Verlust (best ${result.alternatives.join(' ')})`);
    if (!step.punisher && loss > 0) defenders.push(result);
  }
  return {errors,defenders};
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some(a => !/^--workers=\d+$/.test(a))) throw Error('Aufruf: node tools/wider.mjs [--workers=1..16]');
  const workers = Number(args[0]?.split('=')[1] || 8);
  if (!Number.isInteger(workers) || workers < 1 || workers > 16) throw Error('workers muss zwischen 1 und 16 liegen');
  // Vor info()/pool(): deren automatische Suche würde .cache/ öffnen.
  const resolved = nativeExecutable(process.env.STOCKFISH);
  const {LESSONS} = await import('../lessons.js');
  const collected = collect(LESSONS), target = 'wider-wert.json';
  const old = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target,'utf8')) : null;
  const data = old?.v === 1 && old?.engine?.kind === 'native' && old.engine.depth === DEPTH && old.engine.file === path.basename(resolved)
    ? old : {v:1,engine:{kind:'native',depth:DEPTH,file:path.basename(resolved)},positions:{}};
  const pending = [...collected.positions].filter(([epd,fen]) => !validPosition(fen,data.positions[epd]));
  console.log(`${collected.lines.length} Widerlegungen, ${collected.positions.size} Stellungen, ${pending.length} neu; Tiefe ${DEPTH}, ${workers} Fäden`);
  const save = () => {
    fs.writeFileSync(target+'.tmp',JSON.stringify(data)+'\n');
    fs.renameSync(target+'.tmp',target);
  };
  if (pending.length) {
    const {pool} = await import('./engine.mjs');
    const engine = await pool(Math.min(workers,pending.length),{exe:resolved,threads:1,hash:128});
    let completed = 0;
    try {
      // Feste Arbeiter: bei einem Fehler laufen keine neuen Aufgaben mehr an.
      let failed = false;
      const results = await Promise.allSettled(Array.from({length:Math.min(workers,pending.length)},async () => {
        try {
          while (pending.length && !failed) {
            const [epd,fen] = pending.shift(), c = new Chess(fen), legal = c.moves();
            const lines = legal.length ? await engine.analyse(fen,{depth:DEPTH,multi:legal.length}) : [];
            const entry = {depth:DEPTH,moves:{}};
            for (const line of lines) {
              if (line.depth < DEPTH) throw Error(`Suchtiefe fehlt: ${epd}`);
              entry.moves[new Chess(fen).move(uci(line.pv[0])).san] = line.cp;
            }
            if (!validPosition(fen,entry)) throw Error(`Unvollständige Enginewerte: ${epd}`);
            data.positions[epd] = entry;
            save();
            if (++completed%10 === 0) console.log(`${completed} neue Stellungen gespeichert`);
          }
        } catch (error) { failed = true; throw error; }
      }));
      const error = results.find(r => r.status === 'rejected');
      if (error) throw error.reason;
    } finally { engine.close(); }
  }
  save();
  const report = inspect(collected,data);
  fs.writeFileSync('lanes/status/pw-wider.json',JSON.stringify(report,null,2)+'\n');
  console.log(`${report.errors.length} Fehler, ${report.defenders.length} schwächere Verteidigungszüge; Bericht lanes/status/pw-wider.json`);
  if (report.errors.length) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {console.error(error.message);process.exitCode=1;});
}
