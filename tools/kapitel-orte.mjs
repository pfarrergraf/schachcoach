// GE.5/GE.6: Werte für die Leiste in den Folgen je Ort (Strafe, besserer Zug, Plan nach dem guten Zug) und Prüfung der Folgen mit Stockfish Tiefe 24.
//   node tools/kapitel-orte.mjs goering            rechnet jede Stellung der Folgen ohne Wert (Tiefe 24; der Baum ist oft flacher) -> kapitel/<id>-folgen.json wert {fen:[cp Weiß]}
//   --tiefe=28 --neu: tiefer und alles neu (Tiefe 24 schwankt in scharfen Stellungen um bis zu einen Bauern)
//   node tools/kapitel-orte.mjs vorstoss --linien   Vorlage: je Ort die besten Züge vor dem Köder und die beste Folge danach (cp aus Sicht von Weiß)
//   node tools/kapitel-orte.mjs goering --pruef    jeder Zug jeder Folge gegen den besten (Tiefe 24): Verlust in Prozentpunkten, ab 5 gemeldet
// Stockfish: $STOCKFISH oder $HOME/.local/bin/stockfish (WSL2, nur CPU)
import fs from 'fs';import os from 'os';import {Chess} from '../chess.js';import * as Kp from '../kapitel.js';import {pool} from './engine.mjs';
const id=process.argv[2]||'goering',pruef=process.argv.includes('--pruef'),neu=process.argv.includes('--neu'),datei=`kapitel/${id}-folgen.json`,{KAPITEL:K}=await import('../kapitel/'+id+'.js');
const T=Kp.lade(K,JSON.parse(fs.readFileSync(`kapitel/${id}.json`))),J=JSON.parse(fs.readFileSync(datei)),W=J.wert;
const E=await pool(8,{exe:process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish',threads:4,hash:256}),tief=+(process.argv.find(a=>a.startsWith('--tiefe='))?.slice(8)||24);
const wert=async f=>{const c=new Chess(f),s=c.turn()=='w'?1:-1;if(c.isCheckmate())return-s*1e4;if(c.isGameOver())return 0;const[r]=await E.analyse(f,{depth:tief});return s*r.cp};
const linien=[...T.orte,...T.frei].flatMap(o=>(o.frei?['f']:['f','b']).map(a=>({o,a,F:Kp.ortFolge(T,o,a)})));
const san=(fen,pv,n=10)=>{const c=new Chess(fen),o=[];for(const u of pv.slice(0,n)){try{o.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{break}}return o.join(' ')};
if(process.argv.includes('--linien')){// Vorlage zum Schreiben neuer Folgen: je Ort die drei besten Züge vor dem Köder und die beste Folge nach dem Köder (bzw. nach dem freien Zug)
 const z=await Promise.all([...T.orte,...T.frei].map(async o=>{const c=Kp.stellung(T,o.weg),f0=c.fen(),w=x=>(new Chess(f0).turn()=='w'?1:-1)*x;c.move(o.zug);const[a,b]=await Promise.all([o.frei?[]:E.analyse(f0,{depth:tief,multi:3}),E.analyse(c.fen(),{depth:tief})]),s=c.turn()=='w'?1:-1;
  return`${o.frei?'FREI':'ORT'} ${o.falle.id} ${o.weg} | ${o.zug}\n${a.map(r=>`  statt: ${w(r.cp)}: ${san(f0,r.pv)}`).join('\n')}${a.length?'\n':''}  danach: ${s*b[0].cp}: ${san(c.fen(),b[0].pv)}`}));console.log(z.join('\n'));E.close();process.exit(0)}
if(!pruef){const fehlt=new Set(Kp.ortFens(T).filter(f=>neu||!W[f]));
 await Promise.all([...fehlt].map(async f=>{W[f]=[await wert(f)]}));fs.writeFileSync(datei,JSON.stringify(J));console.log(linien.length,'Folgen,',fehlt.size,'Stellungen neu gerechnet (Tiefe',tief+')')}
else{const g=Kp.g,zeilen=await Promise.all(linien.map(async({o,a,F})=>{const t=F.teile[0],c=new Chess;for(const m of t.s.split(' '))c.move(m);const out=[];
  for(const{san}of Kp.halbzuege(t.z)){const vor=c.fen(),s=c.turn()=='w'?1:-1,[b]=await E.analyse(vor,{depth:tief}),m=c.move(san),nach=s*await wert(c.fen()),best=new Chess(vor).move({from:b.pv[0].slice(0,2),to:b.pv[0].slice(2,4),promotion:b.pv[0][4]}).san;
   const v=g(b.cp)-g(nach);out.push(`${m.san}${v>=Kp.GUT?` (−${v.toFixed(0)} statt ${best})`:''}`)}
  return`${o.falle.id} ${a} ${o.weg}|${o.zug}: ${out.join(' ')}`}));for(const z of zeilen)console.log(z)}
E.close();process.exit(0)
