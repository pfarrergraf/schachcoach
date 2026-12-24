// Bewertet in jeder Lektionsstellung ALLE legalen Züge vorab -> book.json {epd:{san:[cp aus Sicht des Ziehenden, "Folgezüge"]}}
// Umgebung (optional): LF=Lektionsdatei BF=book-Datei W=Prozesse D=Tiefe. Aufruf: npm run precompute  (oder node tools/precompute.mjs [pfad/zu/stockfish/index.js])   (rechnet mit 4 Prozessen, nimmt vorhandene Stellungen aus book.json mit)
import {Chess} from '../chess.js';const SF=process.argv[2]||createRequire(import.meta.url).resolve('stockfish'); const {LESSONS}=await import(process.env.LF||'../lessons.js'); import {createRequire} from 'module'; import fs from 'fs'; import {fork} from 'child_process';
const BF=process.env.BF||'book.json',M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m, key=f=>f.split(' ').slice(0,4).join(' ');
if(process.argv[3]){
 const sf=createRequire(import.meta.url)(SF); let cb=()=>{}; const e=sf("lite-single",l=>cb(l)); await new Promise(r=>setTimeout(r,1500));
 const all=(fen,n)=>new Promise(r=>{const o={};cb=l=>{const m=l.match(/ depth (\d+).* multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);if(m)o[m[2]]=[m[3]=='mate'?(m[4]>0?1e4-m[4]*10:-1e4-m[4]*10):+m[4],m[5].split(' ')];if(/^bestmove/.test(l))r(Object.values(o))};
  e.processCommand('setoption name MultiPV value '+n);e.processCommand('position fen '+fen);e.processCommand('go depth '+(process.env.D||12)+' movetime 20000')});
 process.on('message',async fen=>{const v={},c=new Chess(fen);for(const [cp,pv] of await all(fen,c.moves().length)){const d=new Chess(fen);const s=pv.slice(0,6).map(u=>d.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);v[s[0]]=[cp,s.slice(1).join(' ')]}process.send([fen,v])});process.send('ready');
}else{
 const old=fs.existsSync(BF)?JSON.parse(fs.readFileSync(BF)):{},out={},todo=new Map();
 for(const L of LESSONS)for(const [line,at] of [[L.line,0],...[].concat(L.alt||[]).map(a=>[a.line,a.at])]){const c=new Chess();L.line.slice(0,at).forEach(x=>c.move(M(x)));
  for(const x of line){if(c.turn()==L.side){const k=key(c.fen());old[k]?out[k]=old[k]:todo.set(k,c.fen())}c.move(M(x))}}
 const q=[...todo.values()];let live=+(process.env.W||4);for(let i=0;i<live;i++){const p=fork(process.argv[1],[SF,'w']);p.on('message',m=>{if(m!='ready')out[key(m[0])]=m[1];const f=q.shift();if(f)p.send(f);else{p.kill();if(!--live){fs.writeFileSync(BF,JSON.stringify(out));console.log(Object.keys(out).length,'Stellungen')}}})}
}
