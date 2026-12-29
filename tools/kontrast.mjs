// PW.3: Lichess CC0 -> geprüfte Kontrastpaare und getrennte Prüfaufgaben.
// STOCKFISH=$HOME/.local/bin/stockfish node tools/kontrast.mjs --workers=16
// Rohdaten/fortsetzbarer Arbeitsstand ausschließlich unter /tmp/schachcoach-pw/.
// Ausgabe: {v,quelle,paare:[id,partie,fen,SAN,urteil,strafe][],chance?,aufgaben?}.
// Belege: kontrast-wert.json; cp immer aus Sicht der Seite am Zug.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import readline from 'node:readline';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';
import {nativeExecutable, key} from './wider.mjs';
import {verliert} from '../widerlegung.js';

export const DEPTH = 20;
export const uci = s => ({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]});
export const game = url => {
  const m = /^https:\/\/lichess\.org\/(?:game\/)?([A-Za-z0-9]{8})(?:\/|#|$)/.exec(url);
  if (!m) throw Error('Ungültige Lichess-Partie');
  return m[1];
};
export const split = id => [...id].reduce((n,c) => (n*31+c.charCodeAt(0))>>>0,0)%2;
export function positions(puzzle) {
  const c = new Chess(puzzle[1]), result = [key(c.fen())];
  for (const move of puzzle[2].split(' ')) { c.move(uci(move)); result.push(key(c.fen())); }
  return result;
}
function shownPositions(puzzle, safe) {
  const c=new Chess(puzzle[1]);c.move(safe);
  return [...positions(puzzle),key(c.fen())];
}
export function features(fen, san) {
  const c = new Chess(fen), m = c.move(san);
  // Das Zielfeld wird VOR dem Zug auf gegnerische Angriffe geprüft.
  const b = new Chess(fen), enemy = b.turn() === 'w' ? 'b' : 'w';
  return {capture:!!m.captured,check:c.isCheck(),risky:!!m.captured || b.isAttacked(m.to,enemy)};
}
// BE.33: Kennungen der Fehlerpaare, deren Zug nichts verliert (verpasste Chance statt Fehler, widerlegung.js verliert über den Beleg der
// Stellung nach dem Zug). Die Karte „sicher oder Fehler“ fragt sie nicht als Fehler ab (app.js ladePaare).
export function chance(paare, positions) {
  return paare.filter(([,,fen,san,verdict])=>{if(verdict!=='fehler')return false;const c=new Chess(fen);c.move(san);const e=positions[key(c.fen())];
    return !!e&&!verliert(-e.cp,c.fen(),e.pv);}).map(p=>p[0]);
}
export function acceptable(best, safe, bad) {
  return [best,safe,bad].every(Number.isFinite) && Math.abs(best)<=300 &&
    best-bad>=200 && best-safe<=30 && safe>-150;
}

// Prozentpunkte statt relativer Prozentänderung; genau zehn Punkte sind erlaubt.
export function inspectBalance(data) {
  const errors = [], counts = {sicher:{n:0,capture:0,check:0},fehler:{n:0,capture:0,check:0}};
  for (const [id,,fen,san,verdict] of data.paare) try {
    if (!counts[verdict]) throw Error('Unbekanntes Urteil: '+id);
    const f=features(fen,san), c=counts[verdict];c.n++;
    for (const name of ['capture','check']) c[name]+=Number(f[name]);
  } catch(e) {errors.push(e.message);}
  const a=counts.sicher,b=counts.fehler;
  if (!a.n||!b.n) return [...errors,'Urteilsklasse fehlt'];
  for (const name of ['capture','check']) {
    if (Math.abs(a[name]*b.n-b[name]*a.n)*10>a.n*b.n) errors.push('Merkmalsanteil verschoben: '+name);
  }
  return errors;
}

// Prüft alle sichtbaren Stellungen, auch Zwischenzüge, Endstellungen und sichere Alternativen.
// Die Bestandsdatei hat keine GameUrl; ihre aus der CSV gewonnenen Partien liegen im Beleg.
export function inspectSeparation(training, exam, puzzles, evidence) {
  const errors = [];
  const normalize = s => game(s.startsWith('https://')?s:'https://lichess.org/'+s);
  const originalIds=new Set(puzzles.map(p=>p[0]));
  const recordedIds=new Set(evidence.bestand?.ids);
  if (recordedIds.size!==originalIds.size||[...originalIds].some(id=>!recordedIds.has(id)) ||
      !Array.isArray(evidence.bestand?.partien)||!evidence.bestand.partien.length) errors.push('Bestandsherkunft fehlt oder ist veraltet');
  const collect = data => {
    const ids=new Set(),games=new Set(),fens=new Set(),sources=new Set();
    for (const [id,partie,fen,san] of data.paare) {
      const sourceId=id.slice(0,-2),source=evidence.aufgaben?.[sourceId];
      ids.add(sourceId);games.add(normalize(partie));fens.add(key(fen));
      const c=new Chess(fen);c.move(san);fens.add(key(c.fen()));
      if (!source) throw Error('Quellbeleg fehlt: '+sourceId);
      games.add(normalize(source.partie));
      if (!sources.has(sourceId)) {
        positions([sourceId,source.fen,source.moves]).forEach(f=>fens.add(f));sources.add(sourceId);
      }
    }
    for (const p of data.aufgaben||[]) {ids.add(p[0]);positions(p).forEach(f=>fens.add(f));}
    return {ids,games,fens};
  };
  try {
    const sets = [collect(training),collect(exam),{ids:originalIds,
      games:new Set((evidence.bestand?.partien||[]).map(normalize)),fens:new Set(puzzles.flatMap(positions))}];
    const names=['Training','Prüfung','Bestand'];
    for (let i=0;i<sets.length;i++) for(let j=i+1;j<sets.length;j++) {
      for (const [field,label] of [['ids','Aufgabe'],['games','Partie'],['fens','Stellung']]) {
        const shared=[...sets[i][field]].find(x=>sets[j][field].has(x));
        if (shared!==undefined) errors.push(`${label} geteilt (${names[i]}/${names[j]}): ${shared}`);
      }
    }
  } catch(e) {errors.push(e.message);}
  return errors;
}

// Reines Gate: alle Behauptungen aus den beigelegten Werten prüfen, nie rechnen.
export function inspectPairs(data, evidence, {exam=false,minimum=600}={}) {
  const errors = [], groups = new Map();
  if (data?.v!==1 || !Array.isArray(data.paare) || data.quelle?.lizenz!=='CC0') return ['Paardatei/CC0-Quelle fehlt'];
  if (evidence?.v!==1 || evidence.engine?.kind!=='native' || evidence.engine.depth!==DEPTH) return ['Native Tiefe-20-Belege fehlen'];
  const value = fen => {
    const e = evidence.positions?.[key(fen)];
    if (!e || key(e.fen)!==key(fen) || !Number.isInteger(e.depth) || e.depth<DEPTH || !Number.isFinite(e.cp) || !e.pv?.length) throw Error('Beleg fehlt: '+key(fen));
    const c = new Chess(fen);c.move(uci(e.pv[0]));
    return e;
  };
  const ids = new Set();
  for (const row of data.paare) try {
    if (!Array.isArray(row)||row.length!==6) throw Error('Ungültiger Paareintrag');
    const [id,partie,fen,san,verdict,punishment] = row;
    if (!/^[A-Za-z0-9]{5}-[sf]$/.test(id)||ids.has(id)) throw Error('Ungültige/doppelte Kennung: '+id);
    ids.add(id);
    const source = evidence.aufgaben?.[id.slice(0,-2)];
    if (!source || source.partie!==partie || source.fen!==fen || !Number.isInteger(source.rating)) throw Error('Quellbeleg fehlt: '+id);
    game('https://lichess.org/'+partie);
    const c = new Chess(fen), root = value(fen);
    if (c.move(san).san!==san) throw Error('Nicht kanonisches SAN: '+id);
    const after = value(c.fen());
    if (verdict==='sicher') {
      if (!id.endsWith('-s')||punishment!==null||!features(fen,san).risky||Math.abs(root.cp)>300||root.cp+after.cp>30||-after.cp<=-150) throw Error('Sicherer Zug unbelegt: '+id);
    } else if (verdict==='fehler') {
      if (!id.endsWith('-f')||Math.abs(root.cp)>300||root.cp+after.cp<200||!punishment) throw Error('Fehler unbelegt: '+id);
      const moves = source.moves.split(' '), b = new Chess(fen);
      if (b.move(uci(moves[0])).san!==san||after.pv[0]!==moves[1]||c.move(uci(moves[1])).san!==punishment) throw Error('Bestrafung ist nicht die beste Lösung: '+id);
    } else throw Error('Unbekanntes Urteil: '+id);
    const id0=id.slice(0,-2), group=groups.get(id0)||[];group.push(row);groups.set(id0,group);
  } catch(e) {errors.push(e.message);}
  if (groups.size<minimum) errors.push(`Nur ${groups.size}/${minimum} Stellungen`);
  const roots=new Set();
  for (const [id,rows] of groups) {
    if (rows.length!==2||new Set(rows.map(r=>r[4])).size!==2||rows[0][2]!==rows[1][2]) errors.push('Beide Urteile fehlen: '+id);
    const k=key(rows[0][2]);if(roots.has(k)) errors.push('Doppelte Stellung: '+id);roots.add(k);
  }
  if (exam) {
    if (!Array.isArray(data.aufgaben)||data.aufgaben.length<minimum) return [...errors,'Zu wenige Prüfaufgaben'];
    const taskIds=new Set(), bands=new Set();
    for (const p of data.aufgaben) try {
      const source=evidence.aufgaben?.[p[0]];
      if (!source||source.fen!==p[1]||source.moves!==p[2]||source.rating!==p[3]||!groups.has(p[0])||taskIds.has(p[0])) throw Error('Prüfaufgabe ohne eindeutigen Quellbeleg: '+p[0]);
      taskIds.add(p[0]);bands.add(Math.floor(p[3]/100));
      const c=new Chess(p[1]);
      for (const [i,m] of p[2].split(' ').entries()) {
        if (i%2===1&&value(c.fen()).pv[0]!==m) throw Error('Lösungszug nicht als Bestzug belegt: '+p[0]);
        c.move(uci(m));
      }
    } catch(e) {errors.push(e.message);}
    for(let b=9;b<25;b++) if(!bands.has(b)) errors.push('Wertungsband fehlt: '+b*100);
  }
  return errors;
}
const atomic = (file, data) => {
  fs.writeFileSync(file+'.tmp',JSON.stringify(data)+'\n');fs.renameSync(file+'.tmp',file);
};
// Die offizielle Tabelle enthält keine Kommas oder Anführungszeichen in Feldern.
// Bei abweichendem Format abbrechen statt GameUrl oder FEN falsch zuzuordnen.
function csv(line) {
  if (line.includes('"')) throw Error('Unerwartetes CSV-Format: zitierte Felder');
  return line.trimEnd().split(',');
}
async function prepare(source, work, puzzles) {
  const ids = new Set(puzzles.map(p=>p[0])), excludedGames = new Set(), found = new Set();
  const out = fs.openSync(path.join(work,'candidates.jsonl'),'w');
  let count = 0;
  try {
    const lines = readline.createInterface({input:fs.createReadStream(source),crlfDelay:Infinity});
    let columns;
    for await (const line of lines) {
      const fields = csv(line);
      if (!columns) {
        columns = Object.fromEntries(fields.map((s,i)=>[s,i]));
        for (const k of ['PuzzleId','FEN','Moves','Rating','GameUrl']) if (!(k in columns)) throw Error('CSV-Spalte fehlt: '+k);
        continue;
      }
      const get = k => fields[columns[k]], id = get('PuzzleId'), partie = game(get('GameUrl'));
      if (ids.has(id)) { excludedGames.add(partie);found.add(id);continue; }
      const rating = Number(get('Rating')), moves = get('Moves');
      if (rating<900 || rating>=2500 || moves.split(' ').length>4 || Number(get('Popularity'))<80) continue;
      const p = [id,get('FEN'),moves,rating,get('Themes')];
      fs.writeSync(out,JSON.stringify({p,partie})+'\n');count++;
    }
  } finally { fs.closeSync(out); }
  if (found.size !== ids.size) throw Error(`Partie fehlt für ${ids.size-found.size} bestehende Aufgaben`);
  const meta = {source:fs.statSync(source).size,count,excludedGames:[...excludedGames],ids:[...ids]};
  atomic(path.join(work,'source.json'),meta);
  return meta;
}

// Reine Auswahl mit injizierter Engine: Tests benötigen weder Stockfish noch Rohdaten.
export async function prove(p, analyse) {
  const c = new Chess(p[1]), moves = p[2].split(' '), wrong = c.move(uci(moves[0])).san;
  const wrongFeatures = features(p[1],wrong);
  const quick = await analyse(p[1],8);
  if (Math.abs(quick.cp)>350) return null;
  const safe = new Chess(p[1]).move(uci(quick.pv[0])).san;
  const f = features(p[1],safe);
  // Exakt gleiche sichtbare Merkmale: keine Klasse ist am Schlagen/Schach erkennbar.
  if (safe===wrong || !f.risky || f.capture!==wrongFeatures.capture || f.check!==wrongFeatures.check) return null;
  const root = await analyse(p[1],DEPTH);
  if (Math.abs(root.cp)>300) return null;
  const bad = await analyse(c.fen(),DEPTH);
  if (root.cp+bad.cp<200 || bad.pv[0]!==moves[1]) return null;
  const s = new Chess(p[1]);s.move(safe);
  const good = await analyse(s.fen(),DEPTH);
  if (!acceptable(root.cp,-good.cp,-bad.cp)) return null;
  const evidence = [root,bad,good];
  const punishment = c.move(uci(moves[1])).san;
  // Auch spätere Lösungszüge der mitgelieferten Prüfaufgabe müssen Bestzüge sein.
  for (let i=2;i<moves.length;i++) {
    if (i%2===1) {
      const e = await analyse(c.fen(),DEPTH);
      if (e.pv[0]!==moves[i]) return null;
      evidence.push(e);
    }
    c.move(uci(moves[i]));
  }
  return {safe,wrong,punishment,evidence};
}

async function main() {
  const opts = {workers:16,count:600,source:path.join(os.homedir(),'.local/share/schachcoach/puzzle.csv')};
  for (const arg of process.argv.slice(2)) {
    const m = /^--(workers|count|source)=(.+)$/.exec(arg);
    if (!m) throw Error('Aufruf: node tools/kontrast.mjs [--workers=1..16] [--count=600] [--source=/pfad/puzzle.csv]');
    opts[m[1]] = m[1]==='source' ? m[2] : Number(m[2]);
  }
  if (!Number.isInteger(opts.workers)||opts.workers<1||opts.workers>16||!Number.isInteger(opts.count)||opts.count<600) throw Error('Ungültige Anzahl (workers 1..16, count mindestens 600)');
  const exe = nativeExecutable(process.env.STOCKFISH), work = '/tmp/schachcoach-pw';
  fs.mkdirSync(work,{recursive:true});
  const puzzles = JSON.parse(fs.readFileSync('puzzles.json','utf8'));
  const metaFile = path.join(work,'source.json');
  let meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile,'utf8')) : null;
  if (!meta || meta.source!==fs.statSync(opts.source).size || JSON.stringify(meta.ids)!==JSON.stringify(puzzles.map(p=>p[0]))) meta = await prepare(opts.source,work,puzzles);
  const excludedGames = new Set(meta.excludedGames), original = new Set(puzzles.flatMap(positions));
  const stateFile = path.join(work,'state.json');
  const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile,'utf8')) : {v:1,count:opts.count,source:meta.source,records:[],seen:[]};
  if (state.v!==1||state.count!==opts.count||state.source!==meta.source) throw Error('Arbeitsstand passt nicht zur Quelle/Anzahl; separaten /tmp-Arbeitsstand anlegen');
  const seen = new Set(state.seen), used = [new Set(original),new Set(original)], games = [new Set(),new Set()];
  const counts = [Array(16).fill(0),Array(16).fill(0)];
  const target = b => Math.floor(opts.count/16)+(b<opts.count%16?1:0);
  const register = r => {
    const ps=shownPositions(r.p,r.safe);
    if (excludedGames.has(r.partie)||games[1-r.set].has(r.partie)||ps.some(f=>original.has(f)||used[1-r.set].has(f))) throw Error('Arbeitsstand enthält eine nicht getrennte Stellung/Partie');
    counts[r.set][Math.floor(r.p[3]/100)-9]++;
    ps.forEach(f=>used[r.set].add(f));games[r.set].add(r.partie);
  };
  state.records.forEach(register);
  const complete = () => counts.every(a=>a.every((n,b)=>n>=target(b)));
  const save = () => {state.seen=[...seen];atomic(stateFile,state);};
  const {pool} = await import('./engine.mjs');
  const engine = complete() ? null : await pool(opts.workers,{exe,threads:1,hash:64});
  let failed = false, evaluated = 0;
  const lines = readline.createInterface({input:fs.createReadStream(path.join(work,'candidates.jsonl')),crlfDelay:Infinity});
  const iterator = lines[Symbol.asyncIterator]();
  // Iteratorzugriff ist seriell, Berechnungen laufen höchstens workers-mal parallel.
  let take = Promise.resolve();
  const next = () => {const result=take.then(()=>iterator.next());take=result.then(()=>{});return result;};
  try {
    const results = await Promise.allSettled(Array.from({length:opts.workers},async()=>{
      try {
        while (!complete()&&!failed) {
          const item = await next();if (item.done) break;
          const {p,partie} = JSON.parse(item.value), set = split(partie), band = Math.floor(p[3]/100)-9;
          if (seen.has(p[0])||excludedGames.has(partie)||counts[set][band]>=target(band)) continue;
          const ps = positions(p);
          if (ps.some(f=>used[0].has(f)||used[1].has(f))) {seen.add(p[0]);continue;}
          const proof = await prove(p,async(fen,depth)=>{
            const result = await engine.analyse(fen,{depth});
            const e = result[0];
            if (!e||e.depth<depth||!Number.isFinite(e.cp)||!e.pv?.length) throw Error('Unvollständiger Enginebeleg');
            return {fen,depth:e.depth,cp:e.cp,pv:e.pv};
          });
          seen.add(p[0]);evaluated++;
          // Parallel beendete Kandidaten müssen die Trennung erneut bestehen.
          if (proof && counts[set][band]<target(band) && !shownPositions(p,proof.safe).some(f=>used[0].has(f)||used[1].has(f))) {
            const r = {set,p,partie,...proof};state.records.push(r);register(r);save();
            console.log(`Angenommen ${state.records.length}/${2*opts.count}; Bänder ${counts.map(a=>a.join('/')).join(' | ')}`);
          } else if (evaluated%100===0) {save();console.log(`${evaluated} Kandidaten geprüft, ${state.records.length} angenommen`);}
        }
      } catch (e) {failed=true;throw e;}
    }));
    const error = results.find(r=>r.status==='rejected');if (error) throw error.reason;
  } finally {lines.close();engine?.close();save();}
  if (!complete()) throw Error('Noch nicht genügend belegte Stellungen; Arbeitsstand ist fortsetzbar');
  const quelle = {name:'Lichess puzzles',lizenz:'CC0',url:'https://database.lichess.org/#puzzles'};
  // puzzles.json enthält keine GameUrl. Die aus der ganzen CSV ermittelte
  // Partienliste wird deshalb als Herkunftsbeleg für das spätere Trennungsgate mitgeliefert.
  const evidence = {v:1,engine:{kind:'native',file:path.basename(exe),depth:DEPTH},
    bestand:{ids:meta.ids,partien:meta.excludedGames},positions:{},aufgaben:{}};
  for (const set of [0,1]) {
    const records = state.records.filter(r=>r.set===set), paare = [];
    for (const r of records) {
      const {p,partie,safe,wrong,punishment} = r;
      paare.push([p[0]+'-s',partie,p[1],safe,'sicher',null],[p[0]+'-f',partie,p[1],wrong,'fehler',punishment]);
      evidence.aufgaben[p[0]]={partie,fen:p[1],rating:p[3],moves:p[2]};
      for (const e of r.evidence) evidence.positions[key(e.fen)] = e;
    }
    atomic(set?'pruef.json':'kontrast.json',{v:1,quelle,paare,...(set?{aufgaben:records.map(r=>r.p)}:{chance:chance(paare,evidence.positions)})});
  }
  atomic('kontrast-wert.json',evidence);
  console.log('Fertig: kontrast.json, pruef.json, kontrast-wert.json');
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) main().catch(e=>{console.error(e.message);process.exitCode=1;});
