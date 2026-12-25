// Bewertet in jeder Lektionsstellung (und nach jedem Gegnerzug aus einer Nebenvariante v) ALLE legalen Züge vorab -> book.json {epd:{san:[cp aus Sicht des Ziehenden, "Folgezüge"]}}
// Aufruf: npm run precompute  |  node tools/precompute.mjs [Optionen] [Pfad/zum/Stockfish]   (nimmt vorhandene Stellungen aus book.json mit)
// Engine: tools/engine.mjs (nativer Stockfish aus .cache/engines, sonst npm-Paket als Rückfall). Standard nativ: Tiefe 20, MultiPV = alle Züge.
// Optionen (oder Umgebung): --depth=N (D, nativ 20, npm 12)  --time=ms (T, je Stellung)  --workers=N (W, Prozesse)  --threads=N (Threads je Prozess, 1)
//   --hash=MB (je Prozess, 128)  --out=Datei (BF)   Umgebung außerdem: LF=Lektionsdatei
import {Chess} from '../chess.js';import fs from 'fs';import {pool,info,cores} from './engine.mjs';
const {LESSONS}=await import(process.env.LF||'../lessons.js');const {vVon}=await import('../varianten.js');
const A=Object.fromEntries(process.argv.slice(2).filter(a=>a.startsWith('--')).map(a=>a.slice(2).split('=')).map(([k,v])=>[k,v??true])),pos=process.argv.slice(2).filter(a=>!a.startsWith('--'));
if(pos[0])process.env.STOCKFISH=pos[0];
const E=info(),nat=E.kind=='native',BF=A.out||process.env.BF||'book.json',M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,key=f=>f.split(' ').slice(0,4).join(' ');
const depth=+(A.depth||process.env.D||(nat?20:12))||undefined,time=+(A.time||process.env.T||0)||undefined,W=+(A.workers||process.env.W||(nat?Math.min(32,Math.max(1,cores()-2)):4)),threads=+(A.threads||1),hash=+(A.hash||128);
const old=fs.existsSync(BF)?JSON.parse(fs.readFileSync(BF)):{},out={},todo=new Map();
for(const L of LESSONS)for(const [line,at] of [[L.line,0],...[].concat(L.alt||[]).map(a=>[a.line,a.at])]){const c=new Chess();L.line.slice(0,at).forEach(x=>c.move(M(x)));
 for(const x of line){if(c.turn()==L.side){const k=key(c.fen());old[k]?out[k]=old[k]:todo.set(k,c.fen())}
  // Nebenvariante am Gegnerzug (v): Stellung nach seinem anderen Zug, damit check.mjs den Fehler bewerten kann
  else for(const v of vVon(x)){const d=new Chess(c.fen());try{d.move(v.z.split(' ')[0]);const k=key(d.fen());old[k]?out[k]=old[k]:todo.set(k,d.fen())}catch{}}
  c.move(M(x))}}
const q=[...todo.values()];console.log(`${nat?'nativ':'npm'} ${E.path} | Tiefe ${depth||'-'}${time?' Zeit '+time+' ms':''} | ${W} Prozesse x ${threads} Thread(s) | ${q.length} neue Stellungen`);
if(q.length){
 const P=await pool(Math.min(W,q.length),{threads,hash}),t0=Date.now();let n=0;
 await Promise.all(q.map(async fen=>{const c=new Chess(fen),L=await P.analyse(fen,{depth,time,multi:c.moves().length}),v={};
  for(const {cp,pv} of L){const d=new Chess(fen),s=pv.slice(0,6).map(u=>d.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);v[s[0]]=[cp,s.slice(1).join(' ')]}
  out[key(fen)]=v;if(++n%50==0)console.log(`  ${n}/${q.length} ${Math.round((Date.now()-t0)/1e3)} s`)}));
 P.close();
}
fs.writeFileSync(BF,JSON.stringify(out));console.log(Object.keys(out).length,'Stellungen ->',BF);process.exit()
