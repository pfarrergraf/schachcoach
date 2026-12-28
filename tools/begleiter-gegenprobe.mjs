// GL.2: 20 Drohungen frisch nachrechnen, ohne die Produktionswerte zu übernehmen.
// STOCKFISH=$HOME/.local/bin/stockfish node tools/begleiter-gegenprobe.mjs
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Chess} from '../chess.js';
import {pool} from './engine.mjs';

const root=new URL('../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root)));
export function auswahl(){
 const rows=Object.entries(read('begleiter.json').e).filter(([,r])=>r.droht)
  .sort((a,b)=>a[1].droht.cp-b[1].droht.cp||a[0].localeCompare(b[0]));
 // Einschließlich des knappsten und des stärksten Falls, über die Kosten verteilt.
 return Array.from({length:20},(_,i)=>rows[Math.floor(i*(rows.length-1)/19)]);
}
export function freizug(fen){
 if(new Chess(fen).inCheck())throw Error('Kein Freizug im Schach');
 const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';return p.join(' ');
}
const sans=(fen,pv)=>{const c=new Chess(fen);return pv.map(u=>c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)};
// Ist der angegebene Zug selbst der beste Freizug, belegt schon die Wurzelsuche seine Kosten.
// Eine separate Suche nach diesem Zug kann bei anderer Horizonttiefe abweichen.
export const bestaetigt=(wert,zug)=>wert.kosten>=150&&(wert.freizug.san[0]==zug||wert.angegeben>=150);

async function main(){
 if(!process.env.STOCKFISH)throw Error('STOCKFISH explizit setzen (kein Zugriff auf Repo-Caches).');
 const output=new URL('handoff/lanes/gl-begleiter-pruefung.json',root);
 // Ein Grenzfall wird getrennt und mit dem MultiPV der Produktionsrechnung vertieft.
 // Aufruf nach dem ersten Lauf: dieselbe Zeile mit --vertiefen.
 if(process.argv.includes('--vertiefen')){
  const report=JSON.parse(fs.readFileSync(output)),E=await pool(1,{threads:4,hash:256});
  try{for(const r of report.ergebnisse.filter(x=>!x.bestaetigt)){
   const current=read('begleiter.json').e[r.epd];
   if(JSON.stringify(current?.droht)!==JSON.stringify(r.bestand))throw Error('Drohung seit Erstprüfung geändert');
   const fen=r.epd+' 0 1',nf=freizug(fen),normal=await E.analyse(fen,{depth:24,multi:8});
   const [frei]=await E.analyse(nf,{depth:24});
   const c=new Chess(nf);c.move(r.bestand.z[0]);const [drohzug]=await E.analyse(c.fen(),{depth:23});
   const kosten=normal[0].cp+frei.cp,angegeben=normal[0].cp-drohzug.cp;
   r.nachpruefung={tiefe:24,multi:8,normal:normal.map(l=>({...l,san:sans(fen,l.pv)})),
    freizug:{...frei,san:sans(nf,frei.pv)},drohzug:{...drohzug,san:sans(c.fen(),drohzug.pv)},kosten,angegeben};
   r.bestaetigt=bestaetigt(r.nachpruefung,r.bestand.z[0]);
   fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
   console.log('Vertiefung',r.bestand.z[0],kosten,angegeben,r.bestaetigt);
  }}finally{E.close()}
  if(report.ergebnisse.some(r=>!r.bestaetigt))process.exitCode=1;
  return;
 }
 const E=await pool(8,{threads:1,hash:64}),selected=auswahl(),rows=[];
 const report={v:1,datum:new Date().toISOString(),engine:E.path,tiefe:20,multi:1,
  methode:'20 nach Kosten verteilte Drohungen einschließlich beider Extreme; frische Stockfish-Prozesse, acht Fäden insgesamt, ucinewgame je Rechnung. Eigene Stellung und Freizug Tiefe 20, angegebener Drohzug separat Tiefe 19 nachgerechnet. Kein Zugriff auf begleiter-wert.json.',
  ergebnisse:rows};
 let next=0;
 try{await Promise.all(Array.from({length:8},async()=>{while(next<selected.length){
  const [epd,r]=selected[next++],fen=epd+' 0 1',nf=freizug(fen);
  const [normal]=await E.analyse(fen,{depth:20});
  const [frei]=await E.analyse(nf,{depth:20});
  const c=new Chess(nf);c.move(r.droht.z[0]);
  const [drohzug]=await E.analyse(c.fen(),{depth:19});
  const kosten=normal.cp+frei.cp,angegeben=normal.cp-drohzug.cp;
  rows.push({epd,bestand:r.droht,neu:{normal:{...normal,san:sans(fen,normal.pv)},
   freizug:{...frei,san:sans(nf,frei.pv)},drohzug:{...drohzug,san:sans(c.fen(),drohzug.pv)},kosten,angegeben},
   bestaetigt:kosten>=150&&(sans(nf,frei.pv)[0]==r.droht.z[0]||angegeben>=150)});
  rows.sort((a,b)=>selected.findIndex(([k])=>k==a.epd)-selected.findIndex(([k])=>k==b.epd));
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(rows.length+'/20',r.droht.z[0],r.droht.cp,'→',kosten,'angegeben',angegeben);
 }}))}finally{E.close()}
 console.log('Bestätigt:',rows.filter(r=>r.bestaetigt).length+'/20');
 if(rows.some(r=>!r.bestaetigt))process.exitCode=1;
}
if(process.argv[1]===fileURLToPath(import.meta.url))await main();
