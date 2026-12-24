// Gemeinsamer Stockfish-Helfer für die Werkzeuge (UCI über child_process, Pool, MultiPV).
// Suchreihenfolge: $STOCKFISH (Programm oder npm-Modul .js) -> .cache/engines/stockfish (auch im Haupt-Checkout,
// wenn dies ein Worktree ist) -> npm-Paket `stockfish` (WASM, lite-single; in Spur-Worktrees der Rückfall).
//   import {open, pool, info} from './engine.mjs';
//   const e = await pool(8, {threads:1, hash:64});            // oder open({...}) für einen Prozess
//   const lines = await e.analyse(fen, {depth:20, multi:99}); // [{cp, pv:[uci], depth}] je MultiPV-Zeile, beste zuerst
//   e.close();
// cp aus Sicht der Seite am Zug; Matt = ±(10000-10n) wie in book.json. Mit `time` (ms) statt `depth` zeitgesteuert.
import {spawn, execSync} from 'child_process';import {createRequire} from 'module';import {fileURLToPath} from 'url';import fs from 'fs';import os from 'os';import path from 'path';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),exe=process.platform=='win32'?'.exe':'';
const mainRoot=()=>{try{return path.resolve(ROOT,execSync('git rev-parse --git-common-dir',{cwd:ROOT,stdio:['ignore','pipe','ignore']}).toString().trim(),'..')}catch{return ROOT}};
const elf=p=>{try{const b=Buffer.alloc(4),f=fs.openSync(p,'r');fs.readSync(f,b,0,4,0);fs.closeSync(f);return process.platform!='linux'||b.toString('latin1')=='\x7fELF'}catch{return false}};
// -> {kind:'native'|'npm', path}
export function info(){
 const env=process.env.STOCKFISH;if(env)return/\.[cm]?js$/.test(env)?{kind:'npm',path:env}:{kind:'native',path:env};
 for(const r of new Set([ROOT,mainRoot()])){const p=path.join(r,'.cache','engines','stockfish'+exe);if(fs.existsSync(p)&&elf(p))return{kind:'native',path:p}}
 return{kind:'npm',path:createRequire(import.meta.url).resolve('stockfish')}
}
export const native=()=>info().kind=='native';
export const cores=()=>os.availableParallelism?.()||os.cpus().length;

const mate=n=>(n>0?1:-1)*(1e4-10*Math.abs(n));
function parse(l){const a=l.match(/^info depth (\d+)(?:.*? multipv (\d+))? .*?score (cp|mate) (-?\d+)( lowerbound| upperbound)? .*? pv (.*)$/);
 return!a||a[5]?null:{i:+(a[2]||1),depth:+a[1],cp:a[3]=='mate'?mate(+a[4]):+a[4],pv:a[6].trim().split(/\s+/)}}

// Ein Prozess. opts: {threads=1, hash=64 (MB), multi (Voreinstellung), exe (Pfad überschreiben), options:{Name:Wert}}
export async function open(opts={}){
 const {threads=1,hash=64,options={}}=opts,e=opts.exe?{kind:'native',path:opts.exe}:info();let send,kill,sink=()=>{},dead;
 {const [cmd,args]=e.kind=='native'?[e.path,[]]:[process.execPath,[createRequire(import.meta.url)(e.path).findEngine(process.env.SFVARIANT||'lite-single')]];const p=spawn(cmd,args,{stdio:['pipe','pipe','ignore']});let buf='';p.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);sink(l)}});
  p.on('error',x=>{dead=x});p.stdin.on('error',()=>{});send=s=>p.stdin.write(s+'\n');kill=()=>{try{send('quit')}catch{}setTimeout(()=>p.kill(),500).unref()}}
 const wait=(re,ms=60000)=>new Promise((ok,no)=>{const T=setTimeout(()=>{sink=()=>{};no(dead||Error('Engine antwortet nicht ('+re+')'))},ms);sink=l=>{if(re.test(l)){clearTimeout(T);sink=()=>{};ok(l)}}});
 const opt=(n,v)=>send(`setoption name ${n} value ${v}`);
 send('uci');await wait(/^uciok/);
 if(e.kind=='native'){opt('Threads',threads);opt('Hash',hash)}
 for(const [k,v] of Object.entries(options))opt(k,v);
 send('isready');await wait(/^readyok/);
 let multiNow=1,busy=Promise.resolve();
 // -> [{cp, pv:[uci], depth}] nach MultiPV-Rang, .best = bestmove. depth | time (ms) | nodes; multi = Zahl der Linien (99 = alle legalen Züge)
 const analyse=(fen,{depth,time,nodes,multi=opts.multi||1}={})=>busy=busy.catch(()=>{}).then(async()=>{
  if(dead)throw dead;if(multi!=multiNow){opt('MultiPV',multi);multiNow=multi}
  const o={};send('ucinewgame');send('position fen '+fen);
  const go=['go',depth&&'depth '+depth,time&&'movetime '+time,nodes&&'nodes '+nodes].filter(Boolean).join(' ');
  const done=new Promise((ok,no)=>{const T=setTimeout(()=>no(Error('Engine-Zeitüberschreitung')),(time||0)+(depth||nodes?36e5:6e4));
   sink=l=>{const r=l.startsWith('info')?parse(l):null;if(r&&(!o[r.i]||r.depth>=o[r.i].depth))o[r.i]=r;if(l.startsWith('bestmove')){clearTimeout(T);sink=()=>{};ok(l)}}});
  send(go=='go'?'go depth 12':go);const bm=await done;
  const r=Object.keys(o).sort((a,b)=>a-b).map(k=>({cp:o[k].cp,pv:o[k].pv,depth:o[k].depth}));r.best=bm.split(' ')[1];return r});
 return{analyse,close:()=>kill(),kind:e.kind,path:e.path};
}

// n Prozesse; analyse() verteilt auf freie Prozesse (beim npm-Rückfall sind es n Node-Prozesse mit WASM).
export async function pool(n,opts={}){
 const E=await Promise.all(Array.from({length:n},()=>open(opts))),idle=[...E],wait=[];
 const get=()=>idle.length?Promise.resolve(idle.pop()):new Promise(r=>wait.push(r));
 const put=e=>{const w=wait.shift();w?w(e):idle.push(e)};
 return{size:n,kind:E[0].kind,path:E[0].path,close:()=>E.forEach(e=>e.close()),
  analyse:async(fen,o)=>{const e=await get();try{return await e.analyse(fen,o)}finally{put(e)}}}
}
