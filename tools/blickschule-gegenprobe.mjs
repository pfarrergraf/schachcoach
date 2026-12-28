// GL.1: unabhängige Stichprobe, keine Produktionsdaten ändern.
// STOCKFISH=$HOME/.local/bin/stockfish node tools/blickschule-gegenprobe.mjs > /tmp/gl-gegenprobe.log
// Ergebnisse: handoff/lanes/gl-blickschule-pruefung.json. Rechnet ohne den BS-Zwischenspeicher.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';
import {FOLGEN} from '../blickschule.js';
import {pool} from './engine.mjs';

const root=new URL('../',import.meta.url),read=f=>JSON.parse(fs.readFileSync(new URL(f,root)));
const output=new URL('handoff/lanes/gl-blickschule-pruefung.json',root);
const classes=['drohung','chance','ruhig'],all=read('blickschule.json').a,stored=read('blickschule-wert.json').w;
const move=(fen,u)=>new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const pass=fen=>{const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';return p.join(' ')};

// Alle zwölf Folgen, dazu über die übrige Reihenfolge verteilte Aufgaben; genau 20 je Klasse.
export function auswahl(){return classes.flatMap(k=>{
 const ids=new Set(FOLGEN[k]),rest=all.filter(a=>a.k==k&&!ids.has(a.id));
 for(let i=0;i<16;i++)ids.add(rest[Math.floor(i*rest.length/16)].id);
 return all.filter(a=>a.k==k&&ids.has(a.id));
})}

// Grenzwerte absichtlich ausgeschrieben: keine Klassifikation aus blickschule.js übernehmen.
export function einordnen(fen,lines,free,still){
 const [e0,e1,e2]=lines.map(x=>x.cp),open=Math.abs(e0)<=150,check=new Chess(fen).isCheck();
 if(check)return lines.length>=3&&e0-e2>=150&&open?'drohung':null;
 const best=move(fen,lines[0].pv[0]),chance=e0-e1>=200&&(best.captured||/[+#]/.test(best.san)||still>=150);
 if(chance&&free-(e0-e1)<80&&e1>-150)return 'chance';
 if(free>=200&&e0-e2>=150&&open)return 'drohung';
 if(free<80&&lines.length>=3&&e0-e2<=50&&open)return 'ruhig';
 return null;
}

async function main(){
 if(!process.env.STOCKFISH)throw Error('STOCKFISH explizit setzen (kein Zugriff auf Repo-Caches).');
 const E=await pool(8,{threads:1,hash:64}),rows=[];
 const report={v:1,datum:new Date().toISOString(),engine:E.path,tiefe:20,multi:3,
  methode:'Frische Prozesse, ucinewgame je Rechnung, acht Prozesse mit je einem Faden; kein BS-Cache. Alle zwölf Folgen und 16 weitere Aufgaben je Klasse. Drei beste Züge, Freizug und stille Drohung neu gerechnet.',
  ergebnisse:rows};
 let next=0;const selected=auswahl();
 try{await Promise.all(Array.from({length:8},async()=>{while(next<selected.length){
  const a=selected[next++],fen=new Chess(a.fen).move(a.zug).after;
  const lines=await E.analyse(fen,{depth:20,multi:3});
  let free=null,still=null,freelines=[];
  if(!new Chess(fen).isCheck()){freelines=await E.analyse(pass(fen),{depth:20,multi:3});free=lines[0].cp+freelines[0].cp}
  const best=move(fen,lines[0].pv[0]);
  if(!best.captured&&!/[+#]/.test(best.san))still=(await E.analyse(pass(best.after),{depth:20,multi:1}))[0].cp-lines[0].cp;
  const actual=einordnen(fen,lines,free,still),old=stored[a.id];
  rows.push({id:a.id,klasse:a.k,folge:FOLGEN[a.k].includes(a.id),fen,
   bestand:{e:old.e,fz:old.fz,st:old.st??null,beste:Object.entries(old.z).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3)},
   neu:{klasse:actual,fz:free,st:still,linien:lines,freizug:freelines},bestaetigt:actual==a.k});
  rows.sort((a,b)=>selected.findIndex(x=>x.id==a.id)-selected.findIndex(x=>x.id==b.id));
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(rows.length+'/60',a.id,a.k,'→',actual,JSON.stringify(lines.map(x=>x.cp)),'fz',free);
 }}))}finally{E.close()}
 const deviations=rows.filter(r=>!r.bestaetigt);
 console.log('Abweichungen',deviations.map(r=>r.id).join(', ')||'keine');
 if(deviations.length)process.exitCode=1;
}
if(process.argv[1]===fileURLToPath(import.meta.url))await main();
