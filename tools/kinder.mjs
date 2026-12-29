// Prüft die Aufgaben der Kinder-Prüfung (kinder/pruefung.json, TASKS.md KL.1) und der Lektionen (kinder/stufen/*.json,
// KL.2 bis KL.4, Stufen 0 bis 5) mit chess.js und Stockfish.
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/kinder.mjs          rechnet fehlende Bewertungen, prüft, schreibt
//   node tools/kinder.mjs --neu                                         rechnet alle Bewertungen neu
// In den Lektionen prüft jeder Schritt mit `ziel` (zusammen, allein) nach seiner `regel` (sonst nach dem Thema der Lektion):
// dieselben Regeln wie die Prüfung, dazu deckt (gedeckte Figuren des Gegners antippen), eigen (eigene ungedeckte Figuren
// antippen), tausch, retten (Stockfish) und luft (Stockfish, danach kein Matt in einem Zug). Ein Spiel muss sein Ziel
// erreichen können (Tiefe SPIEL): matt (Stockfish sieht Matt), mehr (mindestens MEHR cp), halten (höchstens HALTEN cp schlechter).
// Was chess.js allein entscheidet (Felder, Schach, Matt, Patt, Sonderzüge), leitet soll() ab. Eröffnung (Stufe 5): mitte (Bauer
// nach d4, e4, d5, e5), entwicklung (Springer oder Läufer verlässt sein Startfeld, Springer nicht an den Rand, oder Rochade) und
// unentwickelt (eigene Springer und Läufer auf dem Startfeld antippen) nach festen Regeln, alle Lösungen zugelassen; mitte und
// entwicklung nur mit sicher(): danach steht keine eigene Figur ungedeckt oder von einer billigeren Figur angegriffen (außer der
// Figur, die gerade gleich viel oder mehr geschlagen hat), und der Gegner hat kein Matt in einem Zug. Italienisch nach BUCH (Stellung -> Züge der Partie). Für Taktik und Wert gilt das
// Fenster aus Stockfish: richtig ist jeder Zug höchstens OK Bauerneinheiten (cp) unter dem besten, jeder andere liegt
// mindestens LUECKE darunter. Das Gate rechnet nichts, es vergleicht nur mit den gespeicherten Bewertungen (`sf`).
import fs from 'fs';import {fileURLToPath,pathToFileURL} from 'url';import {Chess} from '../chess.js';

export const DATEI=new URL('../kinder/pruefung.json',import.meta.url),TIEFE=20,SPIEL=30,OK=130,LUECKE=200,MEHR=150,HALTEN=60;
export const STUFEN=[0,1,2,3,4,5].map(n=>new URL('../kinder/stufen/'+n+'.json',import.meta.url));
// Themen, deren Lösung Stockfish bestimmt (schaefermatt nur, wenn Schwarz verteidigt)
export const ENGINE=['wert','gedeckt','gabel','fesselung','spiess','abzug','tausch','retten','luft','fallen'];
export const mitEngine=a=>ENGINE.includes(a.thema)||a.thema=='schaefermatt'&&a.fen.split(' ')[1]=='b';
const W={p:1,n:3,b:3,r:5,q:9,k:100};
const figuren=(c,farbe)=>c.board().flat().filter(p=>p&&p.color==farbe);
const ohne=s=>s.replace(/[+#]/g,'');
const START={b1:'n',g1:'n',c1:'b',f1:'b',b8:'n',g8:'n',c8:'b',f8:'b'},MITTE=['d4','e4','d5','e5'];
// Eröffnungswissen: Züge ab der Grundstellung -> erlaubte Antworten (mit Leerzeichen getrennt)
export const BUCH={italienisch:[['e4 e5 Nf3','Nc6'],['e4 e5 Nf3 Nc6','Bc4'],['e4 e5 Nf3 Nc6 Bc4','Bc5'],['e4 e5 Bc4 Nc6','Nf3'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6','d4'],['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4','exd4'],['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4','cxd4'],
 ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6','d4']]};
const lage=f=>f.split(' ').slice(0,3).join(' ');
function buch(a){for(const [z,e] of BUCH[a.thema]){const c=new Chess();for(const m of z.split(' '))c.move(m);if(lage(c.fen())==lage(a.fen))return e.split(' ')}
 throw Error(a.id+': Stellung nicht im Buch '+a.thema)}
// Verliert der Zug nichts sofort? (siehe oben; Rochade ausgenommen)
function sicher(c,m){if(m.san.startsWith('O-O'))return true;const ich=c.turn(),er=ich=='w'?'b':'w';c.move(m);
 const ok=!c.moves().some(x=>x.endsWith('#'))&&!figuren(c,ich).some(p=>{if(p.type=='k'||p.square==m.to&&W[m.captured]>=W[m.piece])return false;const A=c.attackers(p.square,er);
  return A.length&&(!c.isAttacked(p.square,ich)||A.some(q=>W[c.get(q).type]<W[p.type]))});c.undo();return ok}

// Erwartete Lösung aus der Stellung -> Liste (Züge, Felder) oder Index; bei Engine-Themen die Züge im Fenster von sf
export function soll(a,sf){
 const c=new Chess(a.fen),M=c.moves({verbose:true}),ich=c.turn(),er=ich=='w'?'b':'w';
 const R=ich=='w'?'1':'8',von=typ=>{const P=figuren(c,ich).filter(p=>p.type==typ);if(P.length!=1)throw Error(a.id+': '+P.length+' Figuren '+typ);return M.filter(m=>m.from==P[0].square).map(m=>m.to)};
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
  case'deckt':return figuren(c,er).filter(p=>p.type!='k'&&c.isAttacked(p.square,er)).map(p=>p.square);
  case'eigen':return figuren(c,ich).filter(p=>p.type!='k'&&!c.isAttacked(p.square,ich)).map(p=>p.square);
  case'drohung':return figuren(c,ich).filter(p=>{if(p.type=='k')return false;const A=c.attackers(p.square,er);
   return A.length&&(!c.isAttacked(p.square,ich)||A.some(q=>W[c.get(q).type]<W[p.type]))}).map(p=>p.square);
  case'mitte':return M.filter(m=>m.piece=='p'&&MITTE.includes(m.to)&&sicher(c,m)).map(m=>m.san);
  case'entwicklung':return M.filter(m=>(m.san.startsWith('O-O')||START[m.from]==m.piece&&m.from[1]==R&&!(m.piece=='n'&&'ah'.includes(m.to[0])))&&sicher(c,m)).map(m=>m.san);
  case'unentwickelt':return figuren(c,ich).filter(p=>START[p.square]==p.type&&p.square[1]==R).map(p=>p.square);
  case'italienisch':return buch(a);
  case'matt1':case'mattdame':case'grundreihe':case'mattturm':case'schaefermatt':if(!mitEngine(a))return M.filter(m=>m.san.endsWith('#')).map(m=>m.san);
 }
 if(!mitEngine(a))throw Error(a.id+': Thema ohne Regel '+a.thema);
 if(!sf)return null;const e=Math.max(...Object.values(sf.z));
 let L=Object.keys(sf.z).filter(m=>sf.z[m]>=e-OK);
 // Schäfermatt abwehren, Luft für den König: nur Züge, nach denen der Gegner kein Matt in einem Zug hat
 if(a.thema=='schaefermatt'||a.thema=='luft')L=L.filter(s=>{c.move(s);const ok=!c.moves().some(x=>x.endsWith('#'));c.undo();return ok});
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
 if(['wert','gedeckt','tausch'].includes(a.thema)&&!z.captured)F.push(a.id+': '+m+' schlägt nichts');
 return F}

// Datei so schreiben, dass jede Aufgabe eine Zeile ist (lesbare Diffs)
export function schreibe(d){const z=o=>JSON.stringify(o);
 const t=Object.entries(d.t).map(([k,v])=>' '+z(k)+':'+z(v)).join(',\n'),a=d.a.map(x=>' '+z(x)).join(',\n');
 const sf=Object.entries(d.sf||{}).map(([k,v])=>' '+z(k)+':'+z(v)).join(',\n');
 return'{"v":'+d.v+',\n"t":{\n'+t+'\n},\n"a":[\n'+a+'\n],\n"sf":{\n'+sf+'\n}}\n'}

// Lektionen: Schritte mit ziel als Aufgabe in der Form der Prüfung ({id, thema, fen, ziel}); thema = regel oder Thema der Lektion
export const aufgabenVon=d=>d.l.flatMap(L=>L.schritte.filter(s=>s.ziel!=null&&s.art!='spiel').map(s=>({id:s.id,thema:s.regel||L.thema,fen:s.fen,ziel:s.ziel})));
export const spieleVon=d=>d.l.flatMap(L=>L.schritte.filter(s=>s.art=='spiel'));
// Kann das Kind (am Zug) das Ziel des Spiels erreichen? sf = {fen, t, cp, pv}
export function spielFehler(s,sf){if(!sf)return[s.id+': Stockfish-Bewertung fehlt'];if(sf.fen!=s.fen)return[s.id+': Bewertung zu alter Stellung'];
 // Matt in n Zügen steht als 10000-10n; es muss in die Grenze passen
 const ok={matt:sf.cp>=9000&&(1e4-sf.cp)/10<=s.grenze,mehr:sf.cp>=MEHR,halten:sf.cp>=-HALTEN}[s.ziel];
 return ok?[]:[s.id+': Ziel '+s.ziel+' bei '+sf.cp+' cp in '+s.grenze+' Zügen nicht erreichbar']}
// alle Fehler einer Stufen-Datei
export const stufeFehler=d=>[...aufgabenVon(d).flatMap(a=>fehler(a,d.sf[a.id])),...spieleVon(d).flatMap(s=>spielFehler(s,d.sf[s.id]))];

// Stufen-Datei: eine Lektion je Kopfzeile, ein Schritt je Zeile
export function schreibeStufe(d){const z=o=>JSON.stringify(o);
 const l=d.l.map(({schritte,...L})=>' '+z(L).slice(0,-1)+',"schritte":[\n'+schritte.map(s=>'  '+z(s)).join(',\n')+']}').join(',\n');
 const sf=Object.entries(d.sf||{}).map(([k,v])=>' '+z(k)+':'+z(v)).join(',\n');
 return'{"v":'+d.v+',\n"l":[\n'+l+'\n],\n"sf":{\n'+sf+'\n}}\n'}

async function main(){const neu=process.argv.includes('--neu'),lies=u=>{const d=JSON.parse(fs.readFileSync(u,'utf8'));d.sf=neu?{}:d.sf||{};return d};
 const P=lies(DATEI),S=STUFEN.filter(u=>fs.existsSync(u)).map(u=>({u,d:lies(u)}));
 const alt=(sf,x,t=TIEFE)=>!sf[x.id]||sf[x.id].fen!=x.fen||sf[x.id].t<t;
 const auftrag=[...P.a.filter(a=>mitEngine(a)&&alt(P.sf,a)).map(a=>({sf:P.sf,a,multi:99})),
  ...S.flatMap(({d})=>[...aufgabenVon(d).filter(a=>mitEngine(a)&&alt(d.sf,a)).map(a=>({sf:d.sf,a,multi:99})),...spieleVon(d).filter(s=>alt(d.sf,s,SPIEL)).map(a=>({sf:d.sf,a,multi:1}))])];
 if(auftrag.length){const {pool}=await import('./engine.mjs');const e=await pool(Math.min(8,+process.env.FAEDEN||8),{threads:1,hash:128});
  await Promise.all(auftrag.map(async({sf,a,multi})=>{const c=new Chess(a.fen),L=await e.analyse(a.fen,{depth:multi==1?SPIEL:TIEFE,multi}),san=u=>{const m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});c.undo();return m.san};
   if(multi==1){const d=new Chess(a.fen),pv=[];for(const u of L[0].pv.slice(0,8)){try{pv.push(d.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{break}}sf[a.id]={fen:a.fen,t:SPIEL,cp:L[0].cp,pv}}
   else{const z={};for(const l of L)z[san(l.pv[0])]=l.cp;sf[a.id]={fen:a.fen,t:TIEFE,z}}
   console.log('bewertet',a.id)}));
  e.close()}
 for(const k of Object.keys(P.sf))if(!P.a.some(a=>a.id==k))delete P.sf[k];
 fs.writeFileSync(DATEI,schreibe(P));
 const F=P.a.flatMap(a=>fehler(a,P.sf[a.id]));
 for(const {u,d} of S){const ids=new Set([...aufgabenVon(d).filter(mitEngine),...spieleVon(d)].map(x=>x.id));
  for(const k of Object.keys(d.sf))if(!ids.has(k))delete d.sf[k];fs.writeFileSync(u,schreibeStufe(d));F.push(...stufeFehler(d))}
 for(const f of F)console.log('FEHLER',f);
 const zeile=(id,z)=>{const e=Math.max(...Object.values(z));console.log(id.padEnd(18),Object.entries(z).sort((x,y)=>y[1]-x[1]).slice(0,5).map(([m,v])=>m+':'+(v-e)).join(' '))};
 if(process.argv.includes('--alle'))for(const a of P.a.filter(mitEngine))zeile(a.id,P.sf[a.id].z);
 for(const {d} of S){for(const a of aufgabenVon(d).filter(mitEngine))if(d.sf[a.id])zeile(a.id,d.sf[a.id].z);
  for(const s of spieleVon(d))if(d.sf[s.id])console.log(s.id.padEnd(18),s.ziel,d.sf[s.id].cp,d.sf[s.id].pv.join(' '))}
 console.log(P.a.length+' Prüfungsaufgaben, '+S.reduce((n,{d})=>n+aufgabenVon(d).length,0)+' Lektionsaufgaben, '+F.length+' Fehler');process.exit(F.length?1:0)}

if(process.argv[1]&&import.meta.url==pathToFileURL(process.argv[1]).href)main();
