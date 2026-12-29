// Prüft die Aufgaben der Kinder-Prüfung (kinder/pruefung.json) mit chess.js und Stockfish (TASKS.md KL.1).
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/kinder.mjs          rechnet fehlende Bewertungen, prüft, schreibt
//   node tools/kinder.mjs --neu                                         rechnet alle Bewertungen neu
// Was chess.js allein entscheidet (Felder, Schach, Matt, Patt, Sonderzüge), leitet soll() ab. Für Taktik und Wert gilt das
// Fenster aus Stockfish: richtig ist jeder Zug höchstens OK Bauerneinheiten (cp) unter dem besten, jeder andere liegt
// mindestens LUECKE darunter. Das Gate rechnet nichts, es vergleicht nur mit den gespeicherten Bewertungen (`sf`).
import fs from 'fs';import {fileURLToPath,pathToFileURL} from 'url';import {Chess} from '../chess.js';

export const DATEI=new URL('../kinder/pruefung.json',import.meta.url),TIEFE=20,OK=130,LUECKE=200;
// Themen, deren Lösung Stockfish bestimmt (schaefermatt nur, wenn Schwarz verteidigt)
export const ENGINE=['wert','gedeckt','gabel','fesselung','spiess','abzug'];
export const mitEngine=a=>ENGINE.includes(a.thema)||a.thema=='schaefermatt'&&a.fen.split(' ')[1]=='b';
const W={p:1,n:3,b:3,r:5,q:9,k:100};
const figuren=(c,farbe)=>c.board().flat().filter(p=>p&&p.color==farbe);
const ohne=s=>s.replace(/[+#]/g,'');

// Erwartete Lösung aus der Stellung -> Liste (Züge, Felder) oder Index; bei Engine-Themen die Züge im Fenster von sf
export function soll(a,sf){
 const c=new Chess(a.fen),M=c.moves({verbose:true}),ich=c.turn(),er=ich=='w'?'b':'w';
 const von=typ=>{const P=figuren(c,ich).filter(p=>p.type==typ);if(P.length!=1)throw Error(a.id+': '+P.length+' Figuren '+typ);return M.filter(m=>m.from==P[0].square).map(m=>m.to)};
 switch(a.thema){
  case'springer':return von('n');case'laeufer':return von('b');case'bauer':return von('p');case'turm':return von('r');case'dame':return von('q');case'koenig':return von('k');
  case'schlagen':return M.filter(m=>m.captured).map(m=>m.san);
  case'schach':return c.attackers(c.findPiece({type:'k',color:ich})[0],er);
  case'abwehr':return c.isCheck()?M.filter(m=>m.piece=='k').map(m=>m.to):[];
  case'matt':return c.isCheckmate()?0:c.isCheck()?1:2;
  case'patt':return c.isCheckmate()?0:c.isStalemate()?1:2;
  case'rochade':return M.filter(m=>m.san.startsWith('O-O')).map(m=>m.san);
  case'umwandlung':return M.filter(m=>m.promotion=='q').map(m=>m.san);
  case'enpassant':return M.filter(m=>m.flags.includes('e')).map(m=>m.san);
  case'ungedeckt':return figuren(c,er).filter(p=>p.type!='k'&&!c.isAttacked(p.square,er)).map(p=>p.square);
  case'drohung':return figuren(c,ich).filter(p=>{if(p.type=='k')return false;const A=c.attackers(p.square,er);
   return A.length&&(!c.isAttacked(p.square,ich)||A.some(q=>W[c.get(q).type]<W[p.type]))}).map(p=>p.square);
  case'matt1':case'mattdame':case'grundreihe':case'mattturm':case'schaefermatt':if(!mitEngine(a))return M.filter(m=>m.san.endsWith('#')).map(m=>m.san);
 }
 if(!mitEngine(a))throw Error(a.id+': Thema ohne Regel '+a.thema);
 if(!sf)return null;const e=Math.max(...Object.values(sf.z));
 let L=Object.keys(sf.z).filter(m=>sf.z[m]>=e-OK);
 // Schäfermatt abwehren: nur Züge, nach denen Weiß kein Matt in einem Zug hat
 if(a.thema=='schaefermatt')L=L.filter(s=>{c.move(s);const ok=!c.moves().some(x=>x.endsWith('#'));c.undo();return ok});
 return L}

// Liste der Fehler einer Aufgabe (leer = in Ordnung)
export function fehler(a,sf){const F=[],c=new Chess(a.fen),san=c.moves();
 let s;try{s=soll(a,sf)}catch(x){return[x.message]}
 if(s==null)return[a.id+': Stockfish-Bewertung fehlt'];
 const gleich=Array.isArray(s)?s.length==a.ziel.length&&s.every(x=>a.ziel.map(ohne).includes(ohne(x))):s===a.ziel;
 if(!gleich)F.push(a.id+': ziel '+JSON.stringify(a.ziel)+' statt '+JSON.stringify(s));
 if(Array.isArray(s)&&!s.length)F.push(a.id+': keine Lösung');
 if(mitEngine(a)){const e=Math.max(...Object.values(sf.z));
  if(Object.keys(sf.z).sort().join()!=[...san].sort().join())F.push(a.id+': Bewertung deckt nicht alle Züge');
  for(const [m,cp] of Object.entries(sf.z))if(!a.ziel.includes(m)&&cp>e-LUECKE)F.push(a.id+': '+m+' nur '+(e-cp)+' cp schlechter, Lücke zu klein');
  for(const m of a.ziel)F.push(...muster(a,m))}
 return F}

// Gestalt der Lösung: Gabel greift zwei Figuren an, Spieß und Abzug geben Schach, Fesselung bindet eine Figur an den König
function muster(a,m){const c=new Chess(a.fen),ich=c.turn(),er=ich=='w'?'b':'w',z=c.move(m),F=[];
 const k=c.findPiece({type:'k',color:er})[0];
 if(a.thema=='gabel'){const n=figuren(c,er).filter(p=>(W[p.type]>=3)&&c.attackers(p.square,ich).includes(z.to)).length;if(n<2)F.push(a.id+': '+m+' ist keine Gabel')}
 if((a.thema=='spiess'||a.thema=='abzug')&&!c.isCheck())F.push(a.id+': '+m+' gibt kein Schach');
 if(a.thema=='abzug'&&!c.attackers(k,ich).some(q=>q!=z.to))F.push(a.id+': '+m+' ist kein Abzugsschach');
 if(a.thema=='fesselung'){const g=figuren(c,er).filter(p=>p.type!='k').some(p=>{const d=new Chess(c.fen());d.remove(p.square);return d.attackers(k,ich).includes(z.to)});if(!g)F.push(a.id+': '+m+' fesselt nichts')}
 if((a.thema=='wert'||a.thema=='gedeckt')&&!z.captured)F.push(a.id+': '+m+' schlägt nichts');
 return F}

// Datei so schreiben, dass jede Aufgabe eine Zeile ist (lesbare Diffs)
export function schreibe(d){const z=o=>JSON.stringify(o);
 const t=Object.entries(d.t).map(([k,v])=>' '+z(k)+':'+z(v)).join(',\n'),a=d.a.map(x=>' '+z(x)).join(',\n');
 const sf=Object.entries(d.sf||{}).map(([k,v])=>' '+z(k)+':'+z(v)).join(',\n');
 return'{"v":'+d.v+',\n"t":{\n'+t+'\n},\n"a":[\n'+a+'\n],\n"sf":{\n'+sf+'\n}}\n'}

async function main(){const neu=process.argv.includes('--neu'),d=JSON.parse(fs.readFileSync(DATEI,'utf8'));d.sf=neu?{}:d.sf||{};
 const offen=d.a.filter(a=>mitEngine(a)&&(!d.sf[a.id]||d.sf[a.id].fen!=a.fen||d.sf[a.id].t<TIEFE));
 if(offen.length){const {open}=await import('./engine.mjs');const e=await open({threads:Math.min(8,+process.env.FAEDEN||8),hash:256});
  for(const a of offen){const c=new Chess(a.fen),L=await e.analyse(a.fen,{depth:TIEFE,multi:99}),z={};
   for(const l of L){const m=c.move({from:l.pv[0].slice(0,2),to:l.pv[0].slice(2,4),promotion:l.pv[0][4]});c.undo();z[m.san]=l.cp}
   d.sf[a.id]={fen:a.fen,t:TIEFE,z};console.log('bewertet',a.id)}
  e.close()}
 for(const k of Object.keys(d.sf))if(!d.a.some(a=>a.id==k))delete d.sf[k];
 fs.writeFileSync(DATEI,schreibe(d));
 const F=d.a.flatMap(a=>fehler(a,d.sf[a.id]));for(const f of F)console.log('FEHLER',f);
 for(const a of d.a.filter(mitEngine)){const z=d.sf[a.id].z,e=Math.max(...Object.values(z));console.log(a.id.padEnd(16),Object.entries(z).sort((x,y)=>y[1]-x[1]).slice(0,4).map(([m,v])=>m+':'+(v-e)).join(' '))}
 console.log(d.a.length+' Aufgaben, '+F.length+' Fehler');process.exit(F.length?1:0)}

if(process.argv[1]&&import.meta.url==pathToFileURL(process.argv[1]).href)main();
