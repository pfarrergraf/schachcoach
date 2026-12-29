// Leichte Aufgaben für die Kinderansicht (TASKS.md KG.3) aus der Lichess-Aufgabendatenbank (CC0) -> kinder/aufgaben.json
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/kinder-aufgaben.mjs [puzzle.csv]
// Quelle: $HOME/.local/share/schachcoach/puzzle.csv (entpackt, gestreamt gelesen). Form der Ausgabe:
//   {v, themen:{<thema>:[[id, fen, zuege, schwierigkeit 1..5]]}}
// fen und zuege wie in puzzles.json und bei Lichess: fen ist die Stellung VOR dem ersten Zug, zuege (UCI, Leerzeichen)
// beginnt mit dem Zug des Gegners, danach abwechselnd Kind und Gegner; das Kind zieht also zuege[1], zuege[3].
// Auswahl: Wertung 400 bis 1000, kleine Abweichung, beliebt und oft gespielt, höchstens zwei Züge des Kindes. Jede Aufgabe
// gehört genau einem Thema (Vorrang wie VORRANG; ein Mattbild der Grundreihe ist grundreihe, nicht matt1). schaefermatt hat
// bei Lichess keine Kennung: Matt in einem Zug, die Dame schlägt auf f7 (f2), ein eigener Läufer deckt sie, Zug höchstens 12.
// Je Thema werden die Kandidaten reihum über fünf Wertungsstufen und fünf Figurenbänder genommen (Vielfalt).
// Eindeutig: chess.js prüft Legalität und Matt (matt1 und das letzte Mattbild: genau ein Mattzug), Stockfish (MultiPV 2,
// Tiefe TIEFE, höchstens 8 Fäden) jeden Zug des Kindes: der Lösungszug ist der beste, der zweitbeste setzt nicht matt
// (bei Matt) bzw. liegt mindestens LUECKE cp darunter. Diese Prüfung läuft nur hier; das Gate prüft die Datei ohne Engine.
// Schwierigkeit: Punkte aus Wertung, Zahl der Züge und Figuren, je Thema in Fünftel geteilt; innerhalb einer Stufe wenige
// Figuren zuerst.
import fs from 'fs';import readline from 'readline';import os from 'os';import {fileURLToPath} from 'url';import {Chess} from '../chess.js';

export const THEMEN=['matt1','ungedeckt','gabel','fesselung','spiess','abzug','grundreihe','schaefermatt'];
export const VORRANG=['schaefermatt','grundreihe','matt1','abzug','spiess','fesselung','gabel','ungedeckt'];
export const ZIEL=new URL('../kinder/aufgaben.json',import.meta.url),QUELLE=os.homedir()+'/.local/share/schachcoach/puzzle.csv';
export const WERTUNG=[400,1000],ANZAHL=150,MIN=120,TIEFE=18,LUECKE=200,FAEDEN=8,STUFEN=5,MAXBYTES=250*1024;
const LICHESS={matt1:'mateIn1',ungedeckt:'hangingPiece',gabel:'fork',fesselung:'pin',spiess:'skewer',abzug:'discoveredAttack',grundreihe:'backRankMate'};
export const figuren=fen=>fen.split(' ')[0].replace(/[^a-zA-Z]/g,'').length;
const zug=(c,u)=>{try{return c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}};

// Eine CSV-Zeile -> {id, fen, zuege, wertung, rd, beliebt, gespielt, themen:Set} (die Spalten enthalten keine Kommas in Anführungszeichen)
export function zeile(l){const c=l.split(',');if(c.length<8||!/^\d+$/.test(c[3]))return null;
 return{id:c[0],fen:c[1],zuege:c[2],wertung:+c[3],rd:+c[4],beliebt:+c[5],gespielt:+c[6],themen:new Set(c[7].split(' '))}}

// Grobe Güte, ohne Brett
export const guete=p=>p.wertung>=WERTUNG[0]&&p.wertung<=WERTUNG[1]&&p.rd<=90&&p.beliebt>=85&&p.gespielt>=200&&p.zuege.split(' ').length<=4;

// Schäfermatt: Matt in einem Zug, Dame schlägt auf f7/f2, ein eigener Läufer deckt das Feld, früh in der Partie
export function schaefer(p){const Z=p.zuege.split(' ');if(Z.length!=2||!p.themen.has('mateIn1'))return false;
 const c=new Chess(p.fen);if(!zug(c,Z[0])||+c.fen().split(' ')[5]>12)return false;
 const ich=c.turn(),f=ich=='w'?'f7':'f2',m=zug(c,Z[1]);
 return!!m&&m.piece=='q'&&m.to==f&&!!m.captured&&c.isCheckmate()&&c.attackers(f,ich).some(q=>c.get(q).type=='b')}

// Thema einer Aufgabe nach VORRANG oder null. Taktikthemen ohne Matt, Mattthemen nur Matt in eins oder zwei.
export function thema(p){
 const matt=p.themen.has('mateIn1')||p.themen.has('mateIn2');
 for(const t of VORRANG){
  if(t=='schaefermatt'){if(schaefer(p))return t;continue}
  if(!p.themen.has(LICHESS[t]))continue;
  if(t=='grundreihe'||t=='matt1'){if(matt)return t;continue}
  if(!p.themen.has('mate')&&!matt)return t}
 return null}

// Stellungen, in denen das Kind zieht: [{fen, soll}] (nach dem Zug des Gegners); null, wenn ein Zug illegal ist
export function stellungen(p){const c=new Chess(p.fen),Z=p.zuege.split(' '),S=[];
 for(let i=0;i<Z.length;i++){if(i%2)S.push({fen:c.fen(),soll:Z[i]});if(!zug(c,Z[i]))return null}
 return{S,ende:c}}

// Prüfung ohne Engine: legal, Matt bei Mattthemen, genau ein Mattzug im letzten Zug; bei Taktik schlägt der letzte Zug des
// Kindes, gibt Schach oder wandelt um (kein stiller Königszug im Endspiel, der mit dem Thema nichts zu tun hat)
export function brett(p,t){const r=stellungen(p);if(!r)return false;
 const matt=['matt1','grundreihe','schaefermatt'].includes(t);
 if(matt){if(!r.ende.isCheckmate())return false;const c=new Chess(r.S.at(-1).fen);if(c.moves().filter(m=>m.endsWith('#')).length!=1)return false}
 else{const m=r.ende.history({verbose:true}).at(-1);if(!m.captured&&!m.promotion&&!r.ende.isCheck())return false}
 return true}

// Engine-Urteil über eine Stellung mit MultiPV-2-Zeilen [{cp, pv}]: ist soll eindeutig?
export function eindeutig(L,soll){if(!L.length||L[0].pv[0]!=soll)return false;if(L.length<2)return true;
 return L[0].cp>=9000?L[1].cp<9000:L[0].cp-L[1].cp>=LUECKE}

// Punkte für die Schwierigkeit (0..1): Wertung, Züge des Kindes, Figuren
export const punkte=p=>.45*(p.wertung-WERTUNG[0])/(WERTUNG[1]-WERTUNG[0])+.35*Math.min(1,(figuren(p.fen)-3)/29)+.2*(p.zuege.split(' ').length>2?1:0);

// Gewählte Aufgaben eines Themas -> [[id, fen, zuege, schwierigkeit]] in Fünfteln, je Stufe wenige Figuren zuerst
export function ordnen(P){const A=[...P].sort((a,b)=>punkte(a)-punkte(b)||(a.id<b.id?-1:1));
 return A.map((p,i)=>({p,s:1+Math.floor(STUFEN*i/A.length)})).sort((a,b)=>a.s-b.s||figuren(a.p.fen)-figuren(b.p.fen)||punkte(a.p)-punkte(b.p)||(a.p.id<b.p.id?-1:1))
  .map(({p,s})=>[p.id,p.fen,p.zuege,s])}

// Kandidaten eines Themas in Reihenfolge: reihum über Wertungsstufen x Figurenbänder (FIGUREN), damit vom Endspiel mit
// drei Figuren bis zur vollen Mittelspielstellung alles vorkommt; in jedem Fach beliebt zuerst, dann id
export const FIGUREN=[7,12,18,24,32];
export function reihe(P){const w=(WERTUNG[1]-WERTUNG[0]+1)/STUFEN,B=Array.from({length:STUFEN*FIGUREN.length},()=>[]);
 for(const p of P)B[Math.min(STUFEN-1,Math.floor((p.wertung-WERTUNG[0])/w))*FIGUREN.length+FIGUREN.findIndex(f=>figuren(p.fen)<=f)].push(p);
 for(const b of B)b.sort((a,c)=>c.beliebt-a.beliebt||(a.id<c.id?-1:1));
 const R=[];for(let i=0;B.some(b=>i<b.length);i++)for(const b of B)if(i<b.length)R.push(b[i]);return R}

export function schreiben(T){const t=THEMEN.map(k=>JSON.stringify(k)+':[\n'+T[k].map(a=>JSON.stringify(a)).join(',\n')+'\n]').join(',\n');
 return'{"v":1,"themen":{\n'+t+'\n}}\n'}

async function main(){
 const quelle=process.argv[2]||QUELLE,K=Object.fromEntries(THEMEN.map(t=>[t,[]]));let n=0;
 const rl=readline.createInterface({input:fs.createReadStream(quelle)});
 for await(const l of rl){if(!n++)continue;const p=zeile(l);if(!p||!guete(p))continue;const t=thema(p);if(t&&brett(p,t))K[t].push(p)}
 console.log(n-1,'Zeilen;',THEMEN.map(t=>t+' '+K[t].length).join(', '));
 const {pool}=await import('./engine.mjs'),E=await pool(FAEDEN,{threads:1,hash:32}),T={};
 console.log('Engine',E.kind,E.path);
 for(const t of THEMEN){const R=reihe(K[t]),ok=[];let i=0,geprueft=0;
  while(ok.length<ANZAHL&&i<R.length){const B=R.slice(i,i+=FAEDEN*4);geprueft+=B.length;
   const V=await Promise.all(B.map(async p=>{for(const s of stellungen(p).S){const c=new Chess(s.fen);if(c.moves().length==1)continue;
     if(!eindeutig(await E.analyse(s.fen,{depth:TIEFE,multi:2}),s.soll))return false}return true}));
   B.forEach((p,j)=>{if(V[j]&&ok.length<ANZAHL)ok.push(p)})}
  if(ok.length<MIN)throw Error(t+': nur '+ok.length+' eindeutige Aufgaben');
  T[t]=ordnen(ok);console.log(t,ok.length,'von',geprueft,'geprüft')}
 E.close();const s=schreiben(T);if(Buffer.byteLength(s)>MAXBYTES)throw Error('zu groß: '+Buffer.byteLength(s));
 fs.writeFileSync(ZIEL,s);console.log('geschrieben',fileURLToPath(ZIEL),Buffer.byteLength(s),'Bytes')}

if(process.argv[1]&&fileURLToPath(import.meta.url)==fs.realpathSync(process.argv[1]))main().catch(x=>{console.error(x);process.exit(1)});
