// Bestehende check-Hinweise mit einer expliziten nativen Engine in Tiefe 20 nachprüfen.
// STOCKFISH=/absoluter/pfad node tools/pw-hinweise.mjs [--refresh] [--book]
// Historische Befunde bleiben erhalten; Ausgabe: lanes/status/pw-hinweise.json.
import fs from 'node:fs';
import path from 'node:path';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
import {pool} from './engine.mjs';
import {nativeExecutable,key,validPosition} from './wider.mjs';
const args=process.argv.slice(2);
if(args.some(a=>!['--refresh','--book'].includes(a)))throw Error('Erlaubt: --refresh, --book');
const bk=JSON.parse(fs.readFileSync('book.json')),target='lanes/status/pw-hinweise.json';
const old=fs.existsSync(target)?JSON.parse(fs.readFileSync(target)):[];
const W=v=>Math.abs(v)>=9000||Math.abs(v)<=400?v:Math.sign(v)*(400+(Math.abs(v)-400)*.3);
const M=x=>typeof x==='string'?x:Array.isArray(x)?x[0]:x.m;
const pending=[];
for(const L of LESSONS)for(const [variant,P] of [{line:L.line,at:0},...[].concat(L.alt||[])].entries()){
 const c=new Chess(); L.line.slice(0,P.at).forEach(x=>c.move(M(x)));
 for(const [offset,x] of P.line.entries()){
  if(typeof x==='object'&&!Array.isArray(x)){
   const v=bk[key(c.fen())],best=Math.max(...Object.values(v).map(q=>q[0]));
   for(const [san,kind,threshold] of [[x.m,'main',60],...Object.keys(x.ok||{}).map(s=>[s,'ok',70])]){
    const loss=W(best)-W(v[san][0]);
    if(loss>threshold){const id=`${L.id}~${variant}:${P.at+offset}:${kind}:${san}`;
     if(!old.some(r=>r.id===id))pending.push({id,lesson:L.id,variant,at:P.at+offset,san,kind,gambit:!!x.gambit,fen:c.fen(),old:{cp:v[san][0],best,loss}});
    }
   }
  } c.move(M(x));
 }
}
for(const r of old)if(args.includes('--refresh')||!r.evidence.pv)pending.push(r);
const resolved=nativeExecutable(process.env.STOCKFISH);
const saveBook=()=>{
 if(!args.includes('--book'))return;
 for(const r of old)for(const [san,cp] of Object.entries(r.evidence.moves)){
  const pv=r.evidence.pv?.[san];
  if(typeof pv!=='string')throw Error(`PV fehlt: ${r.id} ${san}`);
  bk[key(r.fen)][san]=[cp,pv];
 }
 fs.writeFileSync('book.json.tmp',JSON.stringify(bk));fs.renameSync('book.json.tmp','book.json');
};
if(!pending.length){saveBook();console.log(`${old.length} historische Befunde; keine neuen Hinweise`);process.exit(0)}
const engine=await pool(8,{exe:resolved,threads:1,hash:128});
try{
 let failed=false;
 const results=await Promise.allSettled(Array.from({length:8},async()=>{try{while(pending.length&&!failed){
 const r=pending.shift(),c=new Chess(r.fen),lines=await engine.analyse(r.fen,{depth:20,multi:c.moves().length}),entry={depth:20,moves:{},pv:{}};
 for(const l of lines){
  if(l.depth<20)throw Error('Tiefe fehlt');
  const board=new Chess(r.fen),san=l.pv.slice(0,6).map(u=>board.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san);
  entry.moves[san[0]]=l.cp;entry.pv[san[0]]=san.slice(1).join(' ');
 }
 if(!validPosition(r.fen,entry))throw Error('Werte unvollständig');
 const best=Math.max(...Object.values(entry.moves));r.evidence=entry;r.cp=entry.moves[r.san];r.best=best;r.loss=best-r.cp;r.alternatives=Object.keys(entry.moves).filter(s=>entry.moves[s]===best);
 r.engine={kind:'native',depth:20,file:path.basename(resolved)};
 if(!old.some(x=>x.id===r.id))old.push(r);
 fs.writeFileSync(target+'.tmp',JSON.stringify(old,null,2)+'\n');fs.renameSync(target+'.tmp',target);console.log(`${old.length}: ${r.id} ${r.loss} cp`);
}}catch(error){failed=true;throw error}}));
 const error=results.find(r=>r.status==='rejected');if(error)throw error.reason;
}finally{engine.close()}
saveBook();
