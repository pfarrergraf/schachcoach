// Belege für faustregeln.js mit nativem Stockfish, eingefroren in faustregeln-wert.json. Die Tests rechnen nichts neu.
//
// FR.3, König und Bauer gegen König:
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --kpk > log
// FR.1, Pflichtfall der Anwendung (PLAN 16):
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --pflicht > log
// Führt anwendung() aus faustregeln.js mit Stockfish als Rechenfunktion aus und friert jede Stellung ein, nach der sie fragt
// (MultiPV über alle legalen Züge, Tiefe ANW.TIEFE). Gespeichert: anwendung.<fall> = {fen, zug, werte:{epd:[[cp, tiefe, ...pv]]}}.
// Der Test spielt die Anwendung mit diesen Werten nach (anwendungRechne) und rechnet nichts neu.
// Auswahl, vor jeder Rechnung festgelegt: ZAHL Stellungen aus einem Zufallsgenerator (mulberry32, Startwert FNV-1a(SAAT)).
// Je Stellung: Farbe des Bauern, Seite am Zug, Bauernfeld (Reihen 2 bis 7, alle Linien), beide Könige gleichverteilt;
// verworfen wird nur, was nicht legal ist (Felder doppelt, Könige nebeneinander, die Seite nicht am Zug steht im Schach) und
// eine Stellung, die schon gezogen wurde. Stockfish rechnet jede Stellung auf Tiefe TIEFE; liegt der Wert aus Sicht des
// Bauern zwischen REMIS_CP und GEWINN_CP (weder klar remis noch klar gewonnen), rechnet er sie noch einmal auf TIEFE_NACH.
// Keine Stellung fällt nach dem Ergebnis weg. Gespeichert: kpk.stellungen = [[fen, cp, tiefe], ...], cp aus Sicht der Seite am Zug.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import {pool,open,info} from './engine.mjs';
import {anwendung} from '../faustregeln.js';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),DATEI=path.join(ROOT,'faustregeln-wert.json');
export const KPK={SAAT:'fr-kpk-2026-12-28',ZAHL:200,TIEFE:26,TIEFE_NACH:40,REMIS_CP:50,GEWINN_CP:300,FAEDEN:16};

const fnv=s=>{let h=0x811c9dc5;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0}return h};
const mulberry=a=>()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const ab=(a,b)=>Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>3)-(b>>3)));
// Stellungen nach der festen Auswahl (ohne Engine), damit Test und Werkzeug dieselbe Liste sehen
export function kpkAuswahl(A=KPK){
 const z=mulberry(fnv(A.SAAT)),n=k=>Math.floor(z()*k),out=[],seen=new Set;
 while(out.length<A.ZAHL){
  const bauer=n(2)?'b':'w',am=n(2)?'b':'w',p=(1+n(6))*8+n(8),wk=n(64),sk=n(64);
  // wk = König der Bauernseite, sk = König der anderen Seite
  if(wk==sk||wk==p||sk==p||ab(wk,sk)<=1)continue;
  const vor=bauer=='w'?8:-8,schach=ab(p+vor,sk)==1&&(p+vor>>3)==(sk>>3)&&Math.abs((p&7)-(sk&7))==1;
  if(schach&&am==bauer)continue;   // der König ohne Bauern steht im Schach, aber die Bauernseite ist am Zug
  const brett=Array(64).fill('');const up=bauer=='w';brett[wk]=up?'K':'k';brett[sk]=up?'k':'K';brett[p]=up?'P':'p';
  const reihen=[];for(let r=7;r>=0;r--){let s='',leer=0;for(let f=0;f<8;f++){const x=brett[r*8+f];if(x){if(leer)s+=leer;leer=0;s+=x}else leer++}if(leer)s+=leer;reihen.push(s)}
  const fen=reihen.join('/')+' '+am+' - - 0 1';if(seen.has(fen))continue;seen.add(fen);out.push(fen)}
 return out
}
// Wert aus Sicht der Seite am Zug -> aus Sicht des Bauern
export const ausSichtBauer=(fen,cp)=>{const am=fen.split(' ')[1],bauer=/P/.test(fen.split(' ')[0])?'w':'b';return am==bauer?cp:-cp};

async function kpk(){
 if(info().kind!='native')throw Error('natives Stockfish nötig: STOCKFISH=$HOME/.local/bin/stockfish');
 const A=KPK,liste=kpkAuswahl(A),e=await pool(A.FAEDEN,{threads:1,hash:64});let nach=0;
 const stellungen=await Promise.all(liste.map(async fen=>{
  let [z]=await e.analyse(fen,{depth:A.TIEFE});const grau=v=>{const b=ausSichtBauer(fen,v);return b>A.REMIS_CP&&b<A.GEWINN_CP||b<-A.REMIS_CP};
  if(grau(z.cp)){nach++;[z]=await e.analyse(fen,{depth:A.TIEFE_NACH})}
  return[fen,z.cp,z.depth]}));
 e.close();
 const alt=fs.existsSync(DATEI)?JSON.parse(fs.readFileSync(DATEI,'utf8')):{};
 alt.kopf={...(alt.kopf||{}),engine:'natives Stockfish (tools/engine.mjs), MultiPV 1, Threads 1 je Prozess'};
 alt.kpk={auswahl:A,hinweis:'stellungen: [fen, cp, tiefe], cp aus Sicht der Seite am Zug; Auswahl ohne Engine, siehe kpkAuswahl in tools/faustregeln.mjs',stellungen};
 fs.writeFileSync(DATEI,JSON.stringify(alt,null,0).replace(/\],\[/g,'],\n[')+'\n');
 console.log('kpk',stellungen.length,'Stellungen, nachgerechnet',nach);
}

export const ANW={TIEFE:22,PV:8,FAEDEN:16,HASH:1024};
export const ANW_FAELLE={pflicht:{fen:'2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1',zug:'Rd8'}};
const epd=fen=>fen.split(' ').slice(0,4).join(' ');
// Rechenfunktion aus eingefrorenen Werten (Tests): unbekannte Stellung wirft, die Anwendung endet dann mit fertig:false
export const anwendungRechne=werte=>fen=>{const z=werte[epd(fen)];if(!z)throw Error('kein Wert: '+fen);return z.map(([cp,depth,...pv])=>({cp,depth,pv}))};
async function pflicht(){
 if(info().kind!='native')throw Error('natives Stockfish nötig: STOCKFISH=$HOME/.local/bin/stockfish');
 const e=await open({threads:ANW.FAEDEN,hash:ANW.HASH}),alt=fs.existsSync(DATEI)?JSON.parse(fs.readFileSync(DATEI,'utf8')):{},aus={};
 for(const [k,F] of Object.entries(ANW_FAELLE)){const werte={};
  const rechne=async fen=>{const key=epd(fen);if(!werte[key]){const L=await e.analyse(fen,{depth:ANW.TIEFE,multi:99});werte[key]=L.map(l=>[l.cp,l.depth,...l.pv.slice(0,ANW.PV)])}
   return werte[key].map(([cp,depth,...pv])=>({cp,depth,pv}))};
  const A=await anwendung(F.fen,F.zug,rechne);aus[k]={...F,werte};
  console.log(k,Object.keys(werte).length,'Stellungen;',A.regel?.id,A.vorrang?A.vorrang.schritte.map(s=>s.san).join(' '):'kein Vorrang','|',A.abwicklung.schritte.map(s=>s.san).join(' '),'|',A.text,'|',A.saetze.join(' '))}
 e.close();
 alt.anwendung={auswahl:ANW,hinweis:'werte: epd -> [[cp, tiefe, ...pv]] je legalem Zug, cp aus Sicht der Seite am Zug; Rechenweg: anwendung() in faustregeln.js',...aus};
 fs.writeFileSync(DATEI,JSON.stringify(alt,null,0).replace(/\],\[/g,'],\n[')+'\n');
}

if(process.argv[1]&&path.resolve(process.argv[1])==fileURLToPath(import.meta.url)){
 const a=process.argv.slice(2);
 if(a.includes('--kpk'))await kpk();
 else if(a.includes('--pflicht'))await pflicht();
 else{console.error('Aufruf: node tools/faustregeln.mjs --kpk | --pflicht');process.exit(2)}
}
