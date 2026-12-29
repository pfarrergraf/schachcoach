#!/usr/bin/env node
// Statistik nach Stufen nur für die Stellungen der Kurse (kurse/stufen.json).
// Lokale Roh-PGNs, ein Durchgang, feste Schlüsselmenge. Kein Netz, keine Engine.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';

export const STUFEN = [
  {k:'1400', von:1300, bis:1499, art:'online', quelle:'Lichess Standard, gewertet, CC0'},
  {k:'1600', von:1500, bis:1699, art:'online', quelle:'Lichess Standard, gewertet, CC0'},
  {k:'1800', von:1700, bis:1899, art:'online', quelle:'Lichess Standard, gewertet, CC0'},
  {k:'2000', von:1900, bis:2099, art:'online', quelle:'Lichess Standard, gewertet, CC0'},
  {k:'2200', von:2100, bis:2399, art:'online', quelle:'Lichess Standard, gewertet, CC0'},
  {k:'2500+', von:2500, bis:null, art:'online', quelle:'Lichess Elite Database, CC0'},
  {k:'GM', von:null, bis:null, art:'brett', quelle:'Lichess Broadcasts, GM-Titel, CC BY-SA 4.0'},
];
// PLY: tiefster gezählter Halbzug. ZUEGE/MIN_ANTEIL/MIN_N: Form von kurse/stufen.json.
export const PLY = 40, ZUEGE = 4, MIN_ANTEIL = 0.03, MIN_N = 100, KINDER = 3, MAX_BYTES = 600000;
const RESULT = {'1-0':[2,0], '0-1':[0,2], '1/2-1/2':[1,1]};
const SELF = fileURLToPath(import.meta.url);
const ROOT = path.dirname(path.dirname(SELF));
const DEFAULT_RAW = path.join(os.homedir(), '.local/share/schachcoach/roh');
const DEFAULT_STATE = '/tmp/schachcoach-kurse/stufen';
const STATE_ROOTS = [DEFAULT_STATE, path.join(os.homedir(), '.local/share/schachcoach/kurse/stufen')];

export const key = b => b.fen().split(' ').slice(0,4).join(' ');

export function play(board,token) {
  if (['--','Z0','0000','@@@@'].includes(token)) throw new Error('Nullzug');
  const clean=token.replace(/0/g,'O').replace(/[+#?!]+$/,'');
  const castle=/^O-O(?:-O)?$/.test(clean);
  const parsed=/^([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([QRBN]))?$/.exec(clean);
  if (castle || parsed) {
    // Die im Repo fest eingebundene chess.js-Version prüft die Legalität.
    // SAN direkt gegen ihre legalen Zugobjekte abgleichen: Der allgemeine
    // Parser erzeugt sonst für jeden Kandidaten erneut SAN und Zwischen-FENs.
    // Die privaten Methoden gehören zur vendorten Datei, nicht zu einem SDK;
    // Differenztests vergleichen SAN und volle FEN mit Chess.move().
    const piece=castle?'k':(parsed[1]?.toLowerCase() || 'p');
    const moves=board._moves({legal:true,piece});
    const to=castle?null:(8-Number(parsed[5][1]))*16+parsed[5].charCodeAt(0)-97;
    const candidates=moves.filter(m=>castle?
      !!(m.flags & (clean==='O-O'?32:64)):
      m.to===to && (!parsed[2] || (m.from&15)===parsed[2].charCodeAt(0)-97) &&
      (!parsed[3] || 8-(m.from>>4)===Number(parsed[3])) &&
      (m.promotion || null)===(parsed[6]?.toLowerCase() || null));
    if (candidates.length===1) {
      const move=candidates[0], san=board._moveToSan(move,moves);
      if (san.replace(/[+#]+$/,'')===clean) {board._makeMove(move);return san;}
    }
  }
  return board.move(token).san;
}

export function tokens(text) {
  text = text.replace(/\{[^}]*\}|;[^\n]*/g, ' ');
  while (/\([^()]*\)/.test(text)) text = text.replace(/\([^()]*\)/g, ' ');
  return text.split(/\s+/).map(t => t.replace(/^\d+\.+/, '').replace(/[?!]+$/g, ''))
    .filter(t => t && !/^(?:\$\d+|1-0|0-1|1\/2-1\/2|\*)$/.test(t));
}

export function tempo(tags, text='', source='human') {
  const tc = tags.TimeControl || '';
  let seconds;
  // Online-PGN: Sekunden plus Inkrement, Lichess-Schätzung mit 40 Zügen.
  const numeric = /^(\d+)\+(\d+)$/.exec(tc);
  if (numeric) seconds = +numeric[1] + 40 * +numeric[2];
  else if (/^\d+$/.test(tc)) seconds = +tc;
  else if (source === 'broadcast') {
    const minutes = /(\d+)\s*(?:minutes?|min\b|')/i.exec(tc);
    const period = /^(?:\d+\/)?(\d{3,})(?::|\+|$)/.exec(tc);
    const clock = /%clk (\d+):(\d+):(\d+)/.exec(text);
    if (minutes) seconds = +minutes[1] * 60;
    else if (period) seconds = +period[1];
    else if (clock) seconds = +clock[1]*3600 + +clock[2]*60 + +clock[3];
  }
  if (/ultra.?bullet|bullet/i.test(tags.Event || '')) return 'bullet';
  if (seconds !== undefined) return seconds < 180 ? 'bullet' : seconds < 480 ? 'blitz' : seconds < 1500 ? 'rapid' : 'klassisch';
  const e = tags.Event || '';
  if (/classical/i.test(e)) return 'klassisch';
  if (/rapid/i.test(e)) return 'rapid';
  if (/blitz/i.test(e)) return 'blitz';
  return null; // Unklare Bedenkzeit wird ausgelassen, nicht als Nicht-Bullet geraten.
}

export function tiers(tags, source, text='') {
  if (!RESULT[tags.Result] || tags.FEN || tags.SetUp === '1' ||
      !['Standard','Chess',undefined].includes(tags.Variant) ||
      [tags.WhiteTitle,tags.BlackTitle].includes('BOT')) return null;
  const speed = tempo(tags, text, source);
  if (!speed || speed === 'bullet') return null;
  if (source !== 'broadcast' && !/^Rated\b/i.test(tags.Event || '')) return null;
  if (source === 'broadcast') {
    // Broadcast ist kein Beweis für Brettschach. Internet/unklare Spielorte auslassen.
    const site = tags.Site || '';
    if (!site || /^(?:\?|-)$/u.test(site) || /https?:|online|internet|chess\.com|lichess/i.test(site) ||
        /online|internet|titled tuesday|speed chess/i.test(tags.Event || '')) return null;
    return [tags.WhiteTitle === 'GM' ? 'GM' : null, tags.BlackTitle === 'GM' ? 'GM' : null];
  }
  return ['White','Black'].map(side => {
    const rating = Number(tags[side+'Elo']);
    if (!Number.isInteger(rating)) return null;
    if (source === 'elite') return rating >= 2500 ? '2500+' : null;
    return STUFEN.slice(0,5).find(s => rating >= s.von && rating <= s.bis)?.k || null;
  });
}


export function empty() {
  return {partien:0, seiten:0, tempo:{}, datum:[null,null], nodes:new Map()};
}

// Wiederkehrende erste zwölf Halbzüge nur einmal legal nachspielen. Der Cache
// enthält weder Spieler noch Resultate; Zählung und Stufen bleiben je Partie neu.
const openings = new Map();
// keys: Set der EPDs, die gezählt werden; null zählt jede Stellung (nur für Tests).
export function countGame(tree, tags, text, source, keys=null) {
  const sides = tiers(tags, source, text);
  if (!sides?.some(Boolean)) return false;
  // Nur vollständig beendete Partien, insbesondere nicht das abgeschnittene Ende der Teil-Datei.
  const clean = text.replace(/\{[^}]*\}|;[^\n]*/g, ' ').trim();
  if (!clean.endsWith(tags.Result)) return false;
  const sans = tokens(text), b = new Chess(), rows = [];
  if (!sans.length || sans.slice(0,PLY).some(s=>['--','Z0','0000','@@@@'].includes(s))) return false;
  const prefixLength = Math.min(12,sans.length), prefix = sans.slice(0,prefixLength).join(' ');
  const cached = openings.get(prefix);
  let prefixFen;
  try {
    if (cached) { rows.push(...cached.rows); b.load(cached.fen); }
    for (let i=cached?prefixLength:0; i<Math.min(PLY,sans.length); i++) {
      const epd = key(b), san = play(b,sans[i]);
      rows.push([epd,san,i%2]);
      if (i===prefixLength-1) prefixFen=b.fen();
    }
  } catch { return false; } // Keine Teilstatistik einer illegalen Hauptfolge.
  if (!cached) {
    if (openings.size>=10000) openings.delete(openings.keys().next().value);
    openings.set(prefix,{fen:prefixFen,rows:rows.slice(0,prefixLength)});
  }
  const speed = tempo(tags,text,source), date = tags.UTCDate || tags.Date;
  for (const stage of new Set(sides.filter(Boolean))) {
    const t = tree[stage] ||= empty();
    t.partien++;
    t.seiten += sides.filter(s => s===stage).length;
    t.tempo[speed] = (t.tempo[speed] || 0)+1;
    if (/^\d{4}\.\d{2}\.\d{2}$/.test(date || '')) {
      t.datum[0] = !t.datum[0] || date<t.datum[0] ? date : t.datum[0];
      t.datum[1] = !t.datum[1] || date>t.datum[1] ? date : t.datum[1];
    }
  }
  for (const [epd,san,color] of rows) {
    const stage=sides[color];
    if (!stage || (keys && !keys.has(epd))) continue;
    const nodes = tree[stage].nodes;
    const moves = nodes.get(epd) || {};
    const a = moves[san] ||= [0,0];
    a[0]++; a[1]+=RESULT[tags.Result][color]; nodes.set(epd,moves);
  }
  return true;
}

export async function* games(lines) {
  let tags={}, moves=[];
  for await (const line of lines) {
    const tag = /^\[(\w+) "(.*)"\]\s*$/.exec(line);
    if (tag) {
      if (moves.length) { yield [tags,moves.join('\n')]; tags={}; moves=[]; }
      tags[tag[1]]=tag[2];
    } else if (line.trim()) moves.push(line);
  }
  if (moves.length) yield [tags,moves.join('\n')];
}

function atomic(file, data) {
  fs.writeFileSync(file+'.part',data); fs.renameSync(file+'.part',file);
}
const readJSON = file => JSON.parse(fs.readFileSync(file,'utf8'));

// ---------- Schlüsselmenge: welche Stellungen gezählt werden ----------

// Halbzug einer vollen FEN, sonst null (EPD ohne Zähler).
function plyOf(fen) {
  const f=fen.trim().split(/\s+/);
  return f.length>=6 && /^\d+$/.test(f[5]) ? (Number(f[5])-1)*2+(f[1]==='b'?1:0) : null;
}
function uci(board,m) {
  return board.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}).san;
}

// {keys: Map(EPD -> {von, weg}), kerne: [{id, epd, kinder: [[SAN, EPD]]}]}
// Jede EPD entsteht durch Nachspielen mit chess.js, nie aus Plantext.
export function schluessel(root=ROOT) {
  const keys=new Map(), kerne=[], fehler=[];
  const add=(epd,von,weg)=>{ if(!keys.has(epd)) keys.set(epd,{von,weg}); };
  // Stellungen vor jedem gezählten Halbzug und die letzte, solange sie gezählt werden kann.
  const folge=(moves,von,isUci=false)=>{
    const b=new Chess(), weg=[];
    for (let i=0;i<moves.length;i++) {
      if (i<PLY) add(key(b),von,weg.join(' '));
      weg.push(isUci?uci(b,moves[i]):play(b,moves[i]));
    }
    if (moves.length<PLY) add(key(b),von,weg.join(' '));
    return b;
  };
  const sans=s=>String(s).trim().split(/\s+/).filter(Boolean);
  const plan=readJSON(path.join(root,'kurse/plan/eroeffnungen.json'));
  for (const K of plan.kurse) {
    const b=folge(sans(K.z),K.id);
    if (key(b)!==K.kern) throw new Error(`${K.id}: z führt nicht zur Kernstellung`);
    const kinder=b.moves().map(san=>{const c=new Chess(b.fen());c.move(san);return [san,key(c)];});
    kerne.push({id:K.id,epd:K.kern,weg:keys.get(K.kern).weg,kinder});
    const h=K.hauptfilm;
    if (h) {
      if (h.buch?.z) folge(sans(h.buch.z),K.id+' Buch');
      if (h.z) folge(sans(h.z),K.id+' Film');
      for (const e of h.explorer||[]) {
        const m=/[?&]play=([^&]+)/.exec(e.url||'');
        if (m) folge(m[1].split(','),K.id+' Meister',true);
      }
    }
  }
  // Abweichungen, Fallen, stat-Stellen, Muster: überall s (SAN vom Anfang), fen, stat.
  const files=['kurse/plan/eroeffnungen.json','kurse/plan/muster.json',
    ...fs.readdirSync(path.join(root,'kurse')).filter(f=>/^[enm]-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')).sort().map(f=>'kurse/'+f)];
  for (const file of files) {
    const id=path.basename(file,'.json');
    const walk=(o,von)=>{
      if (Array.isArray(o)) return o.forEach(x=>walk(x,von));
      if (!o || typeof o!=='object') return;
      const here=typeof o.id==='string'?o.id:von;
      try {
        if (typeof o.s==='string' && o.s.trim()) folge(sans(o.s),here);
        if (typeof o.stat==='string') add(key(new Chess(o.stat.split(' ').length===4?o.stat+' 0 1':o.stat)),here+' stat','');
        if (typeof o.fen==='string' && /^\S+ [wb] /.test(o.fen)) {
          const ply=plyOf(o.fen);
          if (ply===null || ply<PLY) add(key(new Chess(o.fen)),here,'');
        }
      } catch (error) { fehler.push(`${file} ${here}: ${error.message}`); }
      for (const [k,v] of Object.entries(o)) if (v && typeof v==='object' && k!=='kandidaten') walk(v,here);
    };
    walk(readJSON(path.join(root,file)),id);
  }
  for (const K of kerne) for (const [,epd] of K.kinder) if (!keys.has(epd)) keys.set(epd,{von:K.id+' Antwort',weg:'',kind:true});
  return {keys,kerne,fehler};
}
export const keyHash = keys => createHash('sha256').update([...keys.keys()].sort().join('\n')).digest('hex').slice(0,16);

// ---------- Zählen: Rohdaten oder fertige Chargen ----------

function serialize(tree) {
  return Object.fromEntries(Object.entries(tree).map(([k,t])=>[k,{...t,nodes:[...t.nodes]}]));
}
function mergeInto(total, part) {
  for (const [stage,t] of Object.entries(part)) {
    const target=total[stage] ||= empty();
    for (const field of ['partien','seiten']) target[field]+=t[field];
    for (const [k,v] of Object.entries(t.tempo)) target.tempo[k]=(target.tempo[k]||0)+v;
    for (const d of t.datum.filter(Boolean)) {
      if (!target.datum[0] || d<target.datum[0]) target.datum[0]=d;
      if (!target.datum[1] || d>target.datum[1]) target.datum[1]=d;
    }
    for (const [epd,moves] of (t.nodes instanceof Map?t.nodes:new Map(t.nodes))) {
      const old=target.nodes.get(epd) || {};
      for (const [san,[n,p]] of Object.entries(moves)) { const a=old[san] ||= [0,0]; a[0]+=n; a[1]+=p; }
      target.nodes.set(epd,old);
    }
  }
  return total;
}

// Eine Quelle lesen. Der Lichess-Kopf wird in mehreren Workern gelesen: jeder
// zählt nur jede parts-te Partie, ohne Zwischenkopie auf der Platte.
export async function scan({file,source,keys,part=0,parts=1}) {
  keys=new Set(keys);
  let child;
  if (file.endsWith('.zst')) child=spawn('zstd',['-dc',file],{stdio:['ignore','pipe','pipe']});
  else if (file.endsWith('.zip')) child=spawn('unzip',['-p',file],{stdio:['ignore','pipe','pipe']});
  let err='';
  child?.stderr.on('data',d=>{err=(err+d).slice(-2000)});
  const ended=child && new Promise((resolve,reject)=>{ child.once('error',reject); child.once('close',code=>resolve(code)); });
  const lines=createInterface({input:child?.stdout || fs.createReadStream(file),crlfDelay:Infinity});
  let scanned=0; const tree={};
  for await (const [tags,text] of games(lines)) {
    if (scanned++%parts!==part) continue;
    countGame(tree,tags,text,source,keys);
  }
  const code=ended?await ended:0;
  // Die Kopfdatei ist absichtlich ein abgeschnittener zstd-Strom; das letzte,
  // unvollständige PGN fällt in countGame heraus. Andere Fehler sind hart.
  const truncated=source==='human' && code!==0 && /premature end/i.test(err);
  if (code!==0 && !truncated) throw new Error(`${path.basename(file)}: ${err || code}`);
  return {file,source,part,parts,scanned,truncated,tree:serialize(tree)};
}

// Fertige, ungefilterte Chargen eines früheren Laufs (eine Quelle) auf die Schlüssel filtern.
// Chargen-Dateien: [[EPD, {SAN:[n, doppelte Punkte]}]] je Stufe und 5000 Partien.
export function chargen({folder,keys}) {
  keys=new Set(keys);
  const meta=readJSON(path.join(folder,'source.json')), tree={};
  for (const batch of meta.batches) for (const entry of batch.entries) {
    const rows=JSON.parse(gunzipSync(fs.readFileSync(path.join(folder,entry.file))));
    const {stage,file:_f,besucht:_b,...counts}=entry;
    mergeInto(tree,{[stage]:{...counts,nodes:rows.filter(([epd])=>keys.has(epd))}});
  }
  return {file:meta.file,source:meta.source,scanned:meta.scanned,truncated:!!meta.truncated,tree:serialize(tree)};
}

async function pool(tasks,workers) {
  const done=new Array(tasks.length); let cursor=0;
  await Promise.all(Array.from({length:Math.min(workers,tasks.length)},async()=>{
    while (cursor<tasks.length) {
      const i=cursor++;
      done[i]=await new Promise((resolve,reject)=>{
        const worker=new Worker(new URL(import.meta.url),{workerData:tasks[i]});
        worker.once('message',resolve); worker.once('error',reject);
        worker.once('exit',code=>{if(code)reject(new Error(`Worker-Ende ${code}`))});
      });
      console.log(`${done.filter(Boolean).length}/${tasks.length} ${path.basename(tasks[i].file||tasks[i].folder)}`);
    }
  }));
  return done;
}

function rawSources(raw) {
  const elite=path.join(raw,'elite');
  const sources=[{file:path.join(raw,'lichess_head.pgn.zst'),source:'human'},
    ...fs.readdirSync(elite).sort().flatMap(name=>
      /^lichess_elite_.*\.zip$/.test(name)?[{file:path.join(elite,name),source:'elite'}]:
      /^lichess_db_broadcast_.*\.pgn\.zst$/.test(name)?[{file:path.join(elite,name),source:'broadcast'}]:[])];
  for (const source of ['human','elite','broadcast'])
    if (!sources.some(s=>s.source===source)) throw new Error(`Rohdaten fehlen: ${source}`);
  for (const s of sources) fs.accessSync(s.file,fs.constants.R_OK);
  return sources;
}
function checkState(state) {
  state=path.resolve(state);
  if (!STATE_ROOTS.some(root=>state===root||state.startsWith(root+path.sep)))
    throw new Error('Zwischenstand nur unter ~/.local/share/schachcoach/kurse/stufen/ oder /tmp/schachcoach-kurse/stufen/');
  return state;
}

// Rohdaten zählen. Jede fertige Quelle wird als kleine Datei je Schlüsselmenge
// gespeichert; ein Abbruch wiederholt nur die fehlenden Quellen.
export async function zaehlen({raw=DEFAULT_RAW,state=DEFAULT_STATE,workers=8,keys}) {
  if (!Number.isInteger(workers)||workers<1||workers>16) throw new Error('1 bis 16 Worker erlaubt');
  state=checkState(state);
  const folder=path.join(state,'zaehlung-'+keyHash(keys));
  fs.mkdirSync(folder,{recursive:true});
  const list=[...keys.keys()];
  const tasks=rawSources(raw).flatMap(s=>s.source==='human'?
    Array.from({length:workers},(_,part)=>({...s,part,parts:workers})):[{...s,part:0,parts:1}]);
  const id=t=>{const st=fs.statSync(t.file);return createHash('sha256').update(JSON.stringify([2,path.resolve(t.file),st.size,st.mtimeMs,PLY,t.part,t.parts])).digest('hex').slice(0,20);};
  const todo=tasks.filter(t=>!fs.existsSync(path.join(folder,id(t)+'.json')));
  console.log(`${tasks.length-todo.length}/${tasks.length} Quellen schon gezählt, ${list.length} Stellungen`);
  await pool(todo.map(t=>({kind:'scan',...t,keys:list,out:path.join(folder,id(t)+'.json')})),workers);
  return tasks.map(t=>readJSON(path.join(folder,id(t)+'.json')));
}

// Chargen eines früheren vollständigen Laufs: jede Quelle muss fertig sein, der
// Kopf vollständig aufgeteilt, jede Elite- und Broadcast-Datei genau einmal vorhanden.
export async function ausChargen({raw=DEFAULT_RAW,state=DEFAULT_STATE,workers=8,keys}) {
  state=checkState(state);
  const dirs=fs.readdirSync(state).filter(d=>/^[0-9a-f]{20}$/.test(d)&&fs.existsSync(path.join(state,d,'source.json')));
  const metas=dirs.map(d=>({d,m:readJSON(path.join(state,d,'source.json'))})).filter(({m})=>m.done);
  const split=fs.readdirSync(state).filter(d=>d.startsWith('kopf-')).map(d=>readJSON(path.join(state,d,'split.json')));
  if (split.length!==1) throw new Error(`genau eine Kopf-Aufteilung erwartet, gefunden ${split.length}`);
  const want=[...split[0].files,...rawSources(raw).filter(s=>s.source!=='human').map(s=>s.file)].sort();
  const have=metas.map(({m})=>m.file).sort();
  if (JSON.stringify(want)!==JSON.stringify(have)) throw new Error('Chargen unvollständig oder doppelt');
  for (const {m} of metas) {
    const seen=new Set(m.batches.flatMap(b=>b.entries.map(e=>b.batch+'/'+e.stage)));
    if (seen.size!==m.batches.reduce((n,b)=>n+b.entries.length,0)) throw new Error(`doppelte Charge in ${m.file}`);
  }
  const list=[...keys.keys()];
  const results=await pool(metas.map(({d})=>({kind:'chargen',folder:path.join(state,d),keys:list})),workers);
  return results.map(r=>({...r,kopf:split[0]}));
}

// ---------- kurse/stufen.json ----------

const floor3 = x => Math.floor(x*1000)/1000, round2 = x => Math.round(x*100)/100;
export function eintrag(moves) {
  const list=Object.entries(moves||{}), n=list.reduce((s,[,m])=>s+m[0],0);
  if (!n) return null;
  if (n<MIN_N) return [n];
  return [n,list.sort((a,b)=>b[1][0]-a[1][0]||(a[0]<b[0]?-1:1))
    .filter(([,m])=>m[0]/n>=MIN_ANTEIL).slice(0,ZUEGE)
    .map(([san,[c,p]])=>[san,floor3(c/n),round2(p/(2*c))])];
}

// total: {stufe: {partien, seiten, tempo, datum, nodes: Map}}
export function bauen(total, plan) {
  const stufen=STUFEN.map(s=>{const t=total[s.k]||empty();
    return {...s,partien:t.partien,seiten:t.seiten,zeitraum:t.datum,bedenkzeit:Object.fromEntries(Object.entries(t.tempo).sort())};});
  const at=(epd,stage)=>eintrag(total[stage]?.nodes.get(epd));
  // Je Kernstellung die Stellungen nach den drei häufigsten Antworten jeder Stufe (ab n = 100).
  const keep=new Set([...plan.keys].filter(([,v])=>!v.kind).map(([epd])=>epd));
  for (const K of plan.kerne) for (const s of STUFEN) {
    const e=at(K.epd,s.k);
    for (const [san] of (e?.[1]||[]).slice(0,KINDER)) keep.add(K.kinder.find(([m])=>m===san)[1]);
  }
  const k={};
  for (const epd of [...keep].sort()) {
    k[epd]={};
    for (const s of STUFEN) { const e=at(epd,s.k); if (e) k[epd][s.k]=e; }
  }
  return {v:1,ply:PLY,stufen,k};
}
export function schreiben(out) {
  const {k,...head}=out;
  return JSON.stringify(head).slice(0,-1)+',"k":{\n'+
    Object.entries(k).map(([e,v])=>JSON.stringify(e)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n';
}

// Stellungen, in denen der häufigste Zug von 1400 und von 2200 aufwärts auseinanderfällt.
export function beispiele(out, plan, count=3) {
  const found=[];
  for (const [epd,e] of Object.entries(out.k)) {
    const low=e['1400'];
    const high=['2200','2500+','GM'].map(s=>[s,e[s]]).find(([,x])=>x?.[1]?.length);
    if (!low?.[1]?.length || !high || low[1][0][0]===high[1][1][0][0]) continue;
    found.push({epd,low,high,score:Math.min(low[0],high[1][0]),info:plan.keys.get(epd)});
  }
  return found.sort((a,b)=>b.score-a.score||(a.epd<b.epd?-1:1)).slice(0,count);
}
const label = k => k==='2500+'?'2500+ online':k;
const pct = x => Math.round(x*100)+' %', dez = x => String(x).replace('.',',');
function zugfolge(weg) {
  return weg.split(' ').filter(Boolean).map((m,i)=>i%2?m:`${i/2+1}.${m}`).join(' ') || 'Grundstellung';
}

export function dokument(out, plan, quellen) {
  const rows=out.stufen.map(s=>`| ${label(s.k)} | ${s.art==='brett'?'GM-Titel am Brett (FIDE)':s.von+'–'+(s.bis??'')+' Lichess'} | ${s.partien} | ${s.seiten} | ${s.zeitraum.map(d=>d??'–').join(' bis ')} | ${Object.entries(s.bedenkzeit).map(([k,n])=>k+': '+n).join(', ')} |`).join('\n');
  const ex=beispiele(out,plan).map(({epd,low,high,info},i)=>{
    const [hs,he]=high, a=low[1][0], b=he[1][0];
    const lowB=low[1].find(m=>m[0]===b[0]), highA=he[1].find(m=>m[0]===a[0]);
    return `${i+1}. **${info.von}**, nach ${zugfolge(info.weg)} (\`${epd}\`): `+
      `Stufe 1400 spielt am häufigsten **${a[0]}** (${pct(a[1])} von n = ${low[0]}, Punkte ${dez(a[2])})`+
      `${highA?`, ${label(hs)} nur zu ${pct(highA[1])}`:`, bei ${label(hs)} nicht unter den häufigsten Zügen`}. `+
      `Stufe ${label(hs)} spielt am häufigsten **${b[0]}** (${pct(b[1])} von n = ${he[0]}, Punkte ${dez(b[2])})`+
      `${lowB?`, 1400 nur zu ${pct(lowB[1])}`:`, bei 1400 nicht unter den häufigsten Zügen`}.`;
  }).join('\n');
  const kerne=plan.kerne.length, n=Object.keys(out.k).length;
  return `# Spielstärken in den Meisterkursen\n\n`+
    `\`kurse/stufen.json\` zeigt für die Stellungen der Kurse, was jede Spielstärke dort spielt und wie oft sie damit punktet. `+
    `Erzeugt mit \`node tools/stufen.mjs bauen\` aus lokalen Rohdaten, ohne Netz und ohne Engine. Stand: ${n} Stellungen, davon ${kerne} Kernstellungen.\n\n`+
    `## Stufen und gezählte Partien\n\n`+
    `| Stufe | Wertung des Ziehenden | Partien | Spielerseiten | Partie-Datum | Bedenkzeit (Partien) |\n`+
    `| --- | --- | ---: | ---: | --- | --- |\n${rows}\n\n`+
    `Eine Partie zählt je Stufe einmal; spielen beide Seiten in derselben Stufe, zählt sie dort zwei Spielerseiten. `+
    `Gezählt wird nur der Zug des Spielers der Stufe, auch gegen stärkere oder schwächere Gegner. Die Lücke 2400–2499 ist gewollt.\n\n`+
    `**Lichess-Zahlen liegen höher als FIDE-Zahlen**; eine feste Umrechnung gibt es nicht. Die Stufen 1400 bis **2500+ online** sind Lichess-Wertungen, `+
    `**GM** ist ausschließlich der GM-Titel am Brett aus den Broadcasts. Lichess- und FIDE-Wertungen stehen nie in derselben Stufe, online und Brett werden nicht addiert. `+
    `„3000“ kommt praktisch nur online vor und steckt in **2500+ online**.\n\n`+
    `## Quellen und Lizenzen\n\n`+
    `- Stufen 1400 bis 2200: \`roh/lichess_head.pgn.zst\`, der Anfang einer Monatsdatei der [Lichess-Datenbank](https://database.lichess.org/), CC0 (Vorbild \`tools/human.py\`). `+
      `Der Dateianfang ist keine zufällige Stichprobe des Monats; der tatsächlich gezählte Zeitraum steht in der Tabelle.\n`+
    `- 2500+ online: \`roh/elite/lichess_elite_*.zip\`, [Lichess Elite Database von Nikonoel](https://database.nikonoel.fr/), CC0. Die Archive sind schon auf starke Gegner vorgefiltert; `+
      `gezählt wird zusätzlich nur der Zug eines Spielers ab 2500.\n`+
    `- GM: \`roh/elite/lichess_db_broadcast_*.pgn.zst\`, [lichess.org, Broadcast-Datenbank](https://database.lichess.org/#broadcasts), CC BY-SA 4.0. `+
      `Nur im PGN als GM geführte Spieler; Partien ohne Spielort oder mit erkennbarem Online-Turnier fallen weg. Titel werden nicht aus Wertungszahlen geraten.\n\n`+
    `Quellen und Lizenzen wie in \`tools/elite.py\`. \`human.json\` und \`elite.json\` werden nicht benutzt und nicht verändert, die Carlsen-Dateien nicht gezählt.\n\n`+
    `## Form von \`kurse/stufen.json\`\n\n`+
    `\`{v, ply, stufen:[{k, von, bis, art, quelle, partien, seiten, zeitraum, bedenkzeit}], k:{<EPD>:{<stufe>:[n, [[san, anteil, punkte], …]]}}}\`. `+
    `EPD sind die ersten vier FEN-Felder wie in \`human.json\`. \`n\` = Stellungsbesuche der Stufe. Höchstens ${ZUEGE} Züge, jeder ab ${MIN_ANTEIL*100} %, `+
    `\`anteil\` abgerundet auf drei Stellen, \`punkte\` = Ergebnis des Ziehenden nach diesem Zug (Sieg 1, Remis 0,5, Niederlage 0). `+
    `**Unter n = ${MIN_N} steht nur \`[n]\`**, ohne Züge. Fehlt eine Stufe, kam die Stellung dort nicht vor.\n\n`+
    `## Welche Stellungen\n\n`+
    `Aus \`kurse/plan/eroeffnungen.json\`: jede Stellung auf dem Weg \`z\` zu den ${kerne} Kernstellungen; bei Kursen mit Hauptfilm (zuerst London) jede Stellung der Buchfolge, `+
    `der Filmpartie und der Meister-Abfragen bis Halbzug ${PLY}. Je Kernstellung die Stellungen nach den ${KINDER} häufigsten Antworten jeder Stufe (ab n = ${MIN_N}, Vereinigung über die Stufen). `+
    `Dazu jede Folge \`s\`, jede \`fen\` (bis Halbzug ${PLY}) und jedes \`stat\` aus dem Plan, aus \`kurse/plan/muster.json\` und aus den Kursdateien \`kurse/[enm]-*.json\`. `+
    `Kommen Abweichungen, Fallen oder neue Kurse dazu, denselben Befehl wiederholen.\n\n`+
    `## Wo sich das Spiel der Starken unterscheidet\n\n${ex || 'Noch keine Stellung mit genug Partien in beiden Stufen.'}\n\n`+
    `## Grenzen\n\n`+
    `- Monat und Zeitraum: siehe Tabelle. Die Stufen 1400 bis 2200 stammen aus dem Anfang einer Monatsdatei (Partie-Datum oben), 2500+ online und GM aus anderen Zeiträumen.\n`+
    `- Online gegen Brett: andere Bedenkzeiten, andere Gegnerauswahl. Unterschiede zwischen 2500+ online und GM sind keine reine Stärkefrage.\n`+
    `- Kleine Mengen: unter n = ${MIN_N} keine Anteile. Auch darüber ist ein Punktwert nur ein Ergebnis, keine Bewertung des Zuges.\n`+
    `- n zählt Stellungsbesuche, nicht Personen; Zugumstellungen landen in derselben Stellung, Wiederholungen zählen erneut.\n`+
    `- Kein Bullet (Basis + 40 × Inkrement unter 180 Sekunden), keine ungewerteten Online-Partien, keine BOT-Partien, nur Standard aus der Grundstellung, nur beendete Partien `+
      `mit legaler Hauptfolge bis Halbzug ${PLY}. Klassisch heißt hier geschätzte Dauer ab 1500 Sekunden.\n\n`+
    `## Wiederholen\n\n`+
    '```sh\n'+
    'node tools/stufen.mjs bauen                          # Rohdaten unter ~/.local/share/schachcoach/roh\n'+
    'node tools/stufen.mjs schluessel > /tmp/schluessel.json  # nur die Stellungsliste\n'+
    'node tools/stufen.mjs bauen --schluessel /tmp/schluessel.json --worker 8\n'+
    '```\n\n'+
    `Braucht Node.js, \`zstd\` und \`unzip\`. Zwischenstände (eine kleine Datei je Quelle und Stellungsliste) liegen nur unter \`/tmp/schachcoach-kurse/stufen/\` `+
    `oder \`~/.local/share/schachcoach/kurse/stufen/\`, nie im Repo; ein abgebrochener Lauf zählt nur die fehlenden Quellen nach. `+
    `Diese Fassung: ${quellen}.\n`;
}

// ---------- Aufruf ----------

if (!isMainThread) {
  const {kind,out,...task}=workerData;
  if (kind==='chargen') parentPort.postMessage(chargen(task));
  else scan(task).then(result=>{atomic(out,JSON.stringify(result));parentPort.postMessage({file:task.file});}).catch(error=>{throw error});
} else if (process.argv[1] && path.resolve(process.argv[1])===SELF) {
  const [command,...args]=process.argv.slice(2);
  const opt=name=>{const i=args.indexOf('--'+name);return i<0?undefined:args[i+1];};
  const fromFile=file=>{const j=readJSON(file);return {keys:new Map(j.keys.map(([e,v])=>[e,v])),kerne:j.kerne,fehler:[]};};
  if (command==='schluessel') {
    const plan=schluessel();
    for (const f of plan.fehler) console.error('Hinweis',f);
    process.stdout.write(JSON.stringify({v:1,keys:[...plan.keys],kerne:plan.kerne})+'\n');
  } else if (command==='bauen') {
    const plan=opt('schluessel')?fromFile(opt('schluessel')):schluessel();
    for (const f of plan.fehler) console.error('Hinweis',f);
    const o={raw:opt('roh'),state:opt('zwischen'),workers:Number(opt('worker')||8),keys:plan.keys};
    for (const k of Object.keys(o)) if (o[k]===undefined) delete o[k];
    const results=args.includes('--chargen')?await ausChargen(o):await zaehlen(o);
    const total={};
    for (const r of results) mergeInto(total,r.tree);
    const out=bauen(total,plan), text=schreiben(out);
    if (Buffer.byteLength(text)>MAX_BYTES) throw new Error(`kurse/stufen.json zu groß: ${Buffer.byteLength(text)} Bytes`);
    atomic(path.join(ROOT,'kurse/stufen.json'),text);
    const how=args.includes('--chargen')?
      `aus den Zählchargen eines vollständigen Rohdatenlaufs (gleiche Filter und Zählregeln, ${results.length} Quelldateien)`:
      `direkt aus den Rohdaten (${results.length} Teilläufe)`;
    atomic(path.join(ROOT,'docs/meisterkurse/stufen.md'),dokument(out,plan,how));
    for (const s of out.stufen) console.log(`${label(s.k)}: ${s.partien} Partien`);
    console.log(`kurse/stufen.json: ${Object.keys(out.k).length} Stellungen, ${Buffer.byteLength(text)} Bytes`);
  } else {
    console.error('Aufruf: node tools/stufen.mjs schluessel | bauen [--schluessel datei] [--roh dir] [--zwischen dir] [--worker n] [--chargen]');
    process.exitCode=1;
  }
}
