// Belege für faustregeln.js mit nativem Stockfish, eingefroren in faustregeln-wert.json. Die Tests rechnen nichts neu.
//
// FR.3, König und Bauer gegen König:
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --kpk > log
// FR.1 und FR.2, Anwendung: der Pflichtfall (PLAN 16) und je Regel vier Beispielstellungen (zwei „gilt“, zwei „gilt nicht“):
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/faustregeln.mjs --anwendung [--nur fall,fall] > log
// Führt anwendung() aus faustregeln.js mit Stockfish als Rechenfunktion aus und friert jede Stellung ein, nach der sie fragt
// (MultiPV über alle legalen Züge, Tiefe ANW.TIEFE, ein Prozess mit einem Faden je Fall, FAEDEN Fälle zugleich).
// Gerechnet werden nur Fälle, die in faustregeln-wert.json fehlen oder deren Stellung und Zug sich geändert haben; --nur rechnet die
// genannten neu. Gespeichert: anwendung.<fall> = {…Fall, werte:{epd:[[cp, tiefe, ...pv]]}}. Weicht bei einem Beispiel die Regel oder
// pruefung.gilt vom Eintrag ab, meldet das Werkzeug ABWEICHUNG und endet mit Exit 1 (die Werte sind trotzdem gespeichert).
// Der Test spielt die Anwendung mit diesen Werten nach (anwendungRechne) und rechnet nichts neu.
// Auswahl, vor jeder Rechnung festgelegt: ZAHL Stellungen aus einem Zufallsgenerator (mulberry32, Startwert FNV-1a(SAAT)).
// Je Stellung: Farbe des Bauern, Seite am Zug, Bauernfeld (Reihen 2 bis 7, alle Linien), beide Könige gleichverteilt;
// verworfen wird nur, was nicht legal ist (Felder doppelt, Könige nebeneinander, die Seite nicht am Zug steht im Schach) und
// eine Stellung, die schon gezogen wurde. Stockfish rechnet jede Stellung auf Tiefe TIEFE; liegt der Wert aus Sicht des
// Bauern zwischen REMIS_CP und GEWINN_CP (weder klar remis noch klar gewonnen), rechnet er sie noch einmal auf TIEFE_NACH.
// Keine Stellung fällt nach dem Ergebnis weg. Gespeichert: kpk.stellungen = [[fen, cp, tiefe], ...], cp aus Sicht der Seite am Zug.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import {pool,info} from './engine.mjs';
import {anwendung} from '../faustregeln.js';
import {Chess} from '../chess.js';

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

// HASH: so hat der Pflichtfall gerechnet (ein Prozess mit FAEDEN Fäden, vor FR.2); seit FR.2 ein Faden und HASH_FALL je Fall
export const ANW={TIEFE:22,PV:8,FAEDEN:16,HASH:1024,HASH_FALL:256};
// Beispielstellungen: regel = erwartete Absicht (regel.id), gilt = erwartetes pruefung.gilt. Jede Stellung vor dem Einfrieren mit
// nativem Stockfish geprüft; die Endspiel-Fälle mit König und Bauer entscheidet kpk() exakt.
export const BEISPIELE={
 ft1:{regel:'figuren-tauschen',gilt:true,fen:'3rk3/8/8/8/2K5/8/4P3/3R4 w - - 0 1',zug:'Rxd8+'},
 ft2:{regel:'figuren-tauschen',gilt:true,fen:'3rk3/8/8/8/8/2N5/5PPP/3R2K1 w - - 0 1',zug:'Rxd8+'},
 ft3:{regel:'figuren-tauschen',gilt:false,fen:'3rk3/8/8/8/8/8/P7/K2R4 w - - 0 1',zug:'Rxd8+'},
 ft4:{regel:'figuren-tauschen',gilt:false,fen:'3rk3/5p2/8/2b5/8/8/4PP2/3R1BK1 w - - 0 1',zug:'Rxd8+'},
 bt1:{regel:'bauern-tauschen',gilt:true,fen:'4k3/8/5p2/4P3/3P4/8/8/4K3 b - - 0 1',zug:'fxe5'},
 bt2:{regel:'bauern-tauschen',gilt:true,fen:'8/8/8/4k3/p7/1p6/P7/2K5 w - - 0 1',zug:'axb3'},
 bt3:{regel:'bauern-tauschen',gilt:false,fen:'4k3/3N4/5p2/4P3/3P4/8/8/4K3 b - - 0 1',zug:'fxe5'},
 bt4:{regel:'bauern-tauschen',gilt:false,fen:'r3k3/8/Q7/5p2/4P3/8/8/4K3 b - - 0 1',zug:'fxe4'},
 kpk1:{regel:'kpk',gilt:true,fen:'k7/8/2K5/8/1P6/8/8/8 w - - 0 1',zug:'Kb6'},
 kpk2:{regel:'kpk',gilt:true,fen:'8/8/8/P7/8/8/7k/1K6 w - - 0 1',zug:'Kb2'},
 kpk3:{regel:'kpk',gilt:false,fen:'k7/8/2K5/8/1P6/8/8/8 w - - 0 1',zug:'Kd5'},
 kpk4:{regel:'kpk',gilt:false,fen:'1k6/8/8/8/P7/8/8/1K6 w - - 0 1',zug:'Kb2'},
 q1:{regel:'quadrat',gilt:true,fen:'8/8/8/8/1P6/8/6k1/K7 w - - 0 1',zug:'b5'},
 q2:{regel:'quadrat',gilt:true,fen:'8/8/8/5k2/P7/8/8/7K b - - 0 1',zug:'Ke5'},
 q3:{regel:'quadrat',gilt:false,fen:'k7/8/2K5/8/1P6/8/8/8 w - - 0 1',zug:'b5'},
 q4:{regel:'quadrat',gilt:false,fen:'8/8/8/4k3/1PK5/8/8/8 b - - 0 1',zug:'Kd6'},
 tm1:{regel:'turm-mehrbauer',gilt:true,fen:'1K6/1P2k3/8/8/3R4/8/r7/8 w - - 0 1',zug:'Kc7'},
 tm2:{regel:'turm-mehrbauer',gilt:true,fen:'1K6/1P2k3/8/8/3R4/8/2r5/8 w - - 0 1',zug:'Ka7'},
 tm3:{regel:'turm-mehrbauer',gilt:false,fen:'4k3/8/r7/4PK2/8/8/8/1R6 w - - 0 1',zug:'Kg5'},
 tm4:{regel:'turm-mehrbauer',gilt:false,fen:'3k4/8/7r/3PK3/8/8/8/R7 w - - 0 1',zug:'Kf5'},
 ul1:{regel:'ungleiche-laeufer',gilt:true,fen:'8/4k3/3b4/8/4P3/5B2/4K3/8 w - - 0 1',zug:'Kd3'},
 ul2:{regel:'ungleiche-laeufer',gilt:true,fen:'8/4k3/3b4/8/4P3/5B2/4K3/8 b - - 0 1',zug:'Bc5'},
 ul3:{regel:'ungleiche-laeufer',gilt:false,fen:'8/8/4k3/P6P/8/3B4/4K3/2b5 w - - 0 1',zug:'a6'},
 ul4:{regel:'ungleiche-laeufer',gilt:false,fen:'8/8/2k5/8/8/1P2P1P1/4K1b1/2B5 w - - 0 1',zug:'Kd3'},
 do1:{regel:'dame-offen',gilt:true,fen:'8/5pkp/8/8/8/1q6/4Q2P/7K w - - 0 1',zug:'Qe5+'},
 do2:{regel:'dame-offen',gilt:true,fen:'8/5p1p/6k1/p7/8/q7/5PPK/3Q4 w - - 0 1',zug:'Qg4+'},
 do3:{regel:'dame-offen',gilt:false,fen:'2r3k1/pp6/1q6/8/8/8/3Q1PPP/6K1 w - - 0 1',zug:'Qd5+'},
 do4:{regel:'dame-offen',gilt:false,fen:'6k1/pp6/8/8/8/2r5/q4PPP/3Q2K1 w - - 0 1',zug:'Qd8+'},
 sr1:{regel:'springer-rand',gilt:true,fen:'rnbqkbnr/p1pppppp/8/1p6/8/2N5/PPPPPPPP/R1BQKBNR w KQkq - 0 2',zug:'Na4'},
 sr2:{regel:'springer-rand',gilt:true,fen:'rnbqkb1r/pppp1ppp/5n2/4p3/2B1P3/3P4/PPP2PPP/RNBQK1NR b KQkq - 0 3',zug:'Nh5'},
 sr3:{regel:'springer-rand',gilt:false,fen:'r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1 b - - 0 9',zug:'Na5'},
 sr4:{regel:'springer-rand',gilt:false,fen:'r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 5',zug:'Na5'},
 tl1:{regel:'turm-linie',gilt:true,fen:'3r2k1/pp3pp1/7p/8/8/7P/PP3PP1/2R3K1 w - - 0 1',zug:'Rc7'},
 tl2:{regel:'turm-linie',gilt:true,fen:'2r3k1/pp3pp1/7p/8/8/7P/PP3PP1/4R1K1 w - - 0 1',zug:'Rd1'},
 tl3:{regel:'turm-linie',gilt:false,fen:'2r3k1/pp3pp1/4p2p/8/8/7P/PP3PP1/3R2K1 w - - 0 1',zug:'Rd5'},
 tl4:{regel:'turm-linie',gilt:false,fen:'2r3k1/5pp1/7p/8/8/2N5/5PPP/2R3K1 w - - 0 1',zug:'Rd1'},
 br1:{regel:'bauernraub',gilt:true,fen:'r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',zug:'Nxe5'},
 br2:{regel:'bauernraub',gilt:true,fen:'r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 6',zug:'Nxd5'},
 br3:{regel:'bauernraub',gilt:false,fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2',zug:'exd5'},
 br4:{regel:'bauernraub',gilt:false,fen:'rnbqkbnr/ppp1pppp/8/3P4/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2',zug:'Qxd5'},
 ro1:{regel:'rochade',gilt:true,fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',zug:'O-O'},
 ro2:{regel:'rochade',gilt:true,fen:'r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 b kq - 0 8',zug:'O-O'},
 ro3:{regel:'rochade',gilt:false,fen:'r1bqk2r/pppp1ppp/2n2n2/2b1P3/2Bp4/2P2N2/PP3PPP/RNBQK2R b KQkq - 0 6',zug:'O-O'},
 ro4:{regel:'rochade',gilt:false,fen:'r1bqkbnr/pppp1ppp/8/n3p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',zug:'O-O'},
 sc1:{regel:'schach',gilt:true,fen:'rnbqkbnr/1pp2ppp/p2p4/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4',zug:'Bb5+'},
 sc2:{regel:'schach',gilt:true,fen:'rnbqkb1r/ppp1pppp/5n2/1N1p4/8/8/PPPPPPPP/R1BQKBNR w KQkq - 2 3',zug:'Nd6+'},
 // FR.5: ein Schach, das sichtbar Material holt (Gabel), meldet die Erkennung nicht mehr; „gilt nicht“ heißt hier ein Schach ins Matt
 sc3:{regel:'schach',gilt:false,fen:'6k1/5p1p/4p1p1/3nQqPP/8/8/5PK1/8 w - - 1 48',zug:'Qb8+'},
 sc4:{regel:'schach',gilt:false,fen:'R7/5ppk/6p1/8/1B2r3/2P3P1/1q1r1PK1/R7 w - - 4 35',zug:'Rh1+'},
};
// dc5 (FR.5): Aufgabe 1380 aus puzzles.json, das Damenschach gabelt König und Turm e7: keine Absicht (regel null)
export const ANW_FAELLE={pflicht:{fen:'2k4r/1qp2p1p/1p6/8/Q7/1P6/2P4P/2KR4 b - - 0 1',zug:'Rd8'},dc5:{fen:'5rk1/p3R3/1pp2pP1/8/2q1n2Q/8/P6P/5RK1 b - - 2 42',zug:'Qc5+'},...BEISPIELE};
// GL.5: unabhängige Kontrollrechnung vor und nach jedem Beispielzug, jeweils nur die beste Linie.
// Sie benutzt weder anwendung() noch dessen eingefrorene MultiPV-Werte.
export const GEGENLESEN={TIEFE:26,FAEDEN:16,HASH:64};
async function gegenlesen(){
 if(info().kind!='native')throw Error('natives Stockfish nötig: STOCKFISH=$HOME/.local/bin/stockfish');
 const e=await pool(GEGENLESEN.FAEDEN,{threads:1,hash:GEGENLESEN.HASH});let faelle;
 try{faelle=await Promise.all(Object.entries(BEISPIELE).map(async([id,F])=>{
  const c=new Chess(F.fen);c.move(F.zug);const after=c.fen();
  const [vor]=await e.analyse(F.fen,{depth:GEGENLESEN.TIEFE});
  const [nach]=await e.analyse(after,{depth:GEGENLESEN.TIEFE});
  console.log('gegenlesen',id,'vor',vor.cp,'nach',-nach.cp);
  return[id,{...F,after,vor,nach}]}))}finally{e.close()}
 const alt=JSON.parse(fs.readFileSync(DATEI,'utf8'));
 alt.gegenlesen={auswahl:GEGENLESEN,hinweis:'Unabhängige GL.5-Kontrolle: vor und nach aus Sicht der jeweiligen Seite am Zug; MultiPV 1.',faelle:Object.fromEntries(faelle)};
 fs.writeFileSync(DATEI,JSON.stringify(alt,null,0).replace(/\],\[/g,'],\n[')+'\n');
 console.log('gegenlesen',faelle.length,'Beispiele gerechnet');
}
const epd=fen=>fen.split(' ').slice(0,4).join(' ');
// Rechenfunktion aus eingefrorenen Werten (Tests): unbekannte Stellung wirft, die Anwendung endet dann mit fertig:false
export const anwendungRechne=werte=>fen=>{const z=werte[epd(fen)];if(!z)throw Error('kein Wert: '+fen);return z.map(([cp,depth,...pv])=>({cp,depth,pv}))};
async function anwendungAlle(nur){
 if(info().kind!='native')throw Error('natives Stockfish nötig: STOCKFISH=$HOME/.local/bin/stockfish');
 const alt=fs.existsSync(DATEI)?JSON.parse(fs.readFileSync(DATEI,'utf8')):{},vor=alt.anwendung||{};
 const offen=Object.entries(ANW_FAELLE).filter(([k,F])=>nur?nur.includes(k):!(vor[k]&&vor[k].fen==F.fen&&vor[k].zug==F.zug));
 const e=await pool(Math.min(ANW.FAEDEN,offen.length||1),{threads:1,hash:ANW.HASH_FALL}),aus={};let falsch=0;
 await Promise.all(offen.map(async([k,F])=>{const werte={};
  const rechne=async fen=>{const key=epd(fen);if(!werte[key]){const L=await e.analyse(fen,{depth:ANW.TIEFE,multi:99});werte[key]=L.map(l=>[l.cp,l.depth,...l.pv.slice(0,ANW.PV)])}
   return werte[key].map(([cp,depth,...pv])=>({cp,depth,pv}))};
  const A=await anwendung(F.fen,F.zug,rechne);aus[k]={...F,werte};
  const ab=F.regel&&(A.regel?.id!=F.regel||A.pruefung?.gilt!==F.gilt||!A.fertig);if(ab)falsch++;
  console.log(ab?'ABWEICHUNG':'ok',k,Object.keys(werte).length,'Stellungen;',A.regel?.id,'gilt',A.pruefung?.gilt,A.pruefung?.grund,'verlust',A.verlust,
   A.vorrang?A.vorrang.schritte.map(s=>s.san).join(' '):'kein Vorrang','|',A.abwicklung.schritte.map(s=>s.san).join(' '),A.abwicklung.ergebnis.t,A.abwicklung.ergebnis.cp,'|',A.saetze.join(' '))}));
 e.close();
 const neu={};for(const k of Object.keys(ANW_FAELLE))if(aus[k]||vor[k])neu[k]=aus[k]||vor[k];
 alt.anwendung={auswahl:ANW,hinweis:'werte: epd -> [[cp, tiefe, ...pv]] je legalem Zug, cp aus Sicht der Seite am Zug; Rechenweg: anwendung() in faustregeln.js',...neu};
 fs.writeFileSync(DATEI,JSON.stringify(alt,null,0).replace(/\],\[/g,'],\n[')+'\n');
 console.log('anwendung',offen.length,'Fälle gerechnet,',falsch,'Abweichungen');if(falsch)process.exitCode=1;
}

if(process.argv[1]&&path.resolve(process.argv[1])==fileURLToPath(import.meta.url)){
 const a=process.argv.slice(2);
 if(a.includes('--kpk'))await kpk();
 else if(a.includes('--gegenlesen'))await gegenlesen();
 else if(a.includes('--anwendung')){const n=a.indexOf('--nur');await anwendungAlle(n>=0?a[n+1].split(','):null)}
 else{console.error('Aufruf: node tools/faustregeln.mjs --kpk | --anwendung [--nur fall,fall] | --gegenlesen');process.exit(2)}
}
