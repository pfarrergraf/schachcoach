// WL.2: 40 falsche erste Züge aus Lichess-Aufgaben (CC0), Widerlegung mit nativem Stockfish gerechnet und eingefroren.
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/widerlegung.mjs [puzzle.csv] > log
// Schreibt widerlegung-wert.json; tests/widerlegung-daten.test.mjs baut daraus jede Folge neu auf und rechnet nichts.
//
// Auswahl, vor jeder Rechnung festgelegt (nicht nach dem Ausgang der Widerlegung):
// 1. Aufgaben: Rating RATING, Beliebtheit >= POP, mindestens SPIELE Lösungen, Abweichung <= ABW. Je Thema in der Reihenfolge
//    THEMEN zählt eine Aufgabe nur für das erste Thema, das sie trägt. Startwert: FNV-1a(SAAT+PuzzleId); je Thema die
//    VORRAT Aufgaben mit dem kleinsten Wert, in dieser Reihenfolge abgearbeitet, bis JE Fälle stehen.
// 2. Stellung = FEN nach Moves[0] (der Lernende ist am Zug), Lösung = Moves[1]. Rechnung über alle legalen Züge, Tiefe TIEFE.
// 3. Falscher Zug: nicht die Lösung, mindestens ABSTAND cp schlechter als der beste Zug, kein Matt (cp < MATT); naheliegend:
//    der zweitbeste Zug, wenn er das erfüllt, sonst der bestbewertete Schlagzug, der es erfüllt, sonst fällt die Aufgabe weg.
// 4. widerlegung() aus widerlegung.js mit rechne(fen,{alle}) = analyse(fen,{depth:TIEFE, multi: alle ? alle Züge : 8}).
//    Die Hauptzeilen werden auf PV Züge gekürzt, bevor das Modul sie sieht: Erzeugung und Test sehen dieselben Werte.
//
// WL.4, Begründung des richtigen Zugs an denselben 40 Stellungen:
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/widerlegung.mjs --begruendung > log
// Liest widerlegung-wert.json und ergänzt je Fall nur zwei Felder: bwerte (eigene Werte, gleiches Format wie werte) und
// begruendung (Kurzfassung zum Vergleich). begruendung(fen, loesung, rechne, {frueher: falsch}): die Lösung ist der
// richtige Zug, der falsche Zug aus WL.2 gilt als früher gespielt. rechne(fen,{alle}) wie oben; vor dem Zug alle Züge.
// Die übrigen Felder bleiben unverändert; schon vorhandene bwerte werden wiederverwendet, Stockfish rechnet nur, was fehlt.
//
// WL.5, Urteil in drei Stufen (PLAN.md 15.2), Fall aus dem Plan mit der weißen Dame auf c4 und auf g4:
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/widerlegung.mjs --urteil
// Rechnet je Fassung urteil() für Dd4 (mit Partiezug Td5), Td5 und (nur c4) Da6 (Werte gemeinsam, vor dem Zug und beim Verteidiger
// alle Züge, sonst MULTI) und schreibt den Block URTEIL am Ende von tests/widerlegung-faelle.mjs neu.
//
// WL.7, Rangliste, Gesamtlage, Pointe in der Folge (PLAN.md 16.1), Stellung aus dem Plan:
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/widerlegung.mjs --rang
// Rechnet ueberblick() mit dem gespielten Zug Sxe3 und widerlegung() für Td6 (Werte gemeinsam, mit allen Zügen, wo das Modul sie
// verlangt, sonst MULTI), seit WL.8 dazu denkimpuls() und entscheidungen() (PLAN.md 16.2), und schreibt tests/widerlegung-rang.mjs
// neu. Schon vorhandene Werte bleiben, Stockfish rechnet nur, was fehlt.
import fs from 'fs';import os from 'os';import path from 'path';import readline from 'readline';import {fileURLToPath} from 'url';
import {Chess} from '../chess.js';import * as Wl from '../widerlegung.js';import {pool,info} from './engine.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const AUSWAHL={SAAT:'wl-2026-12-28',THEMEN:['fork','pin','skewer','discoveredAttack','hangingPiece','mateIn2','backRankMate','promotion'],
 JE:5,VORRAT:20,RATING:[1000,2000],POP:80,SPIELE:500,ABW:90,TIEFE:18,MULTI:8,PV:4,ABSTAND:150,MATT:9000,FAEDEN:16};
const A=AUSWAHL;
export const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h};
const zug=(fen,u)=>new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});

// Regel 3 auf den Zeilen [cp, Tiefe, uci, ...] der Aufgabenstellung (beste zuerst) -> uci oder null
export function falscherZug(fen,zeilen,loesung){const best=zeilen[0][0],ok=l=>l[2]!=loesung&&best-l[0]>=A.ABSTAND&&l[0]<A.MATT;
 if(zeilen[1]&&ok(zeilen[1]))return zeilen[1][2];
 const s=zeilen.find(l=>ok(l)&&zug(fen,l[2]).captured);return s?s[2]:null}

async function kandidaten(datei){const T=Object.fromEntries(A.THEMEN.map(t=>[t,[]]));let n=0;
 const rl=readline.createInterface({input:fs.createReadStream(datei),crlfDelay:Infinity});
 for await(const l of rl){if(!n++)continue;const [id,fen,moves,rating,abw,pop,spiele,themen]=l.split(',');
  if(+rating<A.RATING[0]||+rating>A.RATING[1]||+pop<A.POP||+spiele<A.SPIELE||+abw>A.ABW)continue;
  const th=themen.split(' '),t=A.THEMEN.find(x=>th.includes(x));if(!t)continue;
  const h=fnv(A.SAAT+id),L=T[t];if(L.length==A.VORRAT&&h>=L.at(-1).h)continue;
  L.push({h,id,fen,moves:moves.split(' '),rating:+rating,themen:th});L.sort((a,b)=>a.h-b.h);if(L.length>A.VORRAT)L.pop()}
 return{T,zeilen:n-1}}

const kurz=L=>L.map(l=>[l.cp,l.depth,...l.pv.slice(0,A.PV)]);

async function begruenden(){
 const e=info();if(e.kind!='native')throw new Error('natives Stockfish nötig (STOCKFISH=...), gefunden: '+e.path);
 const datei=path.join(ROOT,'widerlegung-wert.json'),D=JSON.parse(fs.readFileSync(datei,'utf8'));
 const P=await pool(A.FAEDEN,{threads:1,hash:64});
 const analyse=async(fen,multi)=>{const L=await P.analyse(fen,{depth:A.TIEFE,multi});
  const flach=L.filter(l=>l.depth<A.TIEFE);if(flach.length)throw new Error('Tiefe '+flach[0].depth+' in '+fen);return L};
 await Promise.all(D.faelle.map(async c=>{const bwerte={},alt=c.bwerte||{};
  // eine Stellung mit alle=true braucht jeden legalen Zug; liegt sie nur mit MULTI Zeilen vor, wird sie neu gerechnet.
  // Schon gerechnete Stellungen (alt) werden übernommen, gespeichert wird nur, was die Begründung braucht.
  const rechne=async(fen,{alle})=>{const k=Wl.epd(fen),n=new Chess(fen).moves().length;
   if(!bwerte[k]&&alt[k]&&!(alle&&alt[k].length<n))bwerte[k]=alt[k];
   if(!bwerte[k]||alle&&bwerte[k].length<n)bwerte[k]=kurz(await analyse(fen,alle?n:A.MULTI));
   return bwerte[k].map(([cp,depth,...pv])=>({cp,depth,pv}))};
  const B=await Wl.begruendung(c.fen,c.loesung,rechne,{frueher:c.falsch});
  c.begruendung={stufe:B.stufe,lage:B.lage.t,gleich:B.gleich?.z.length??0,folge:B.folge?.schritte.length??0,verlockend:B.verlockend.map(v=>v.san)};c.bwerte=bwerte;
  console.log(c.id,c.loesung,'· Stufe',B.stufe,'·',B.text,'· verlockend:',B.verlockend.map(v=>v.san).join(' ')||'–')}));
 P.close();
 D.kopf.begruendung='bwerte: Werte der Begründung (WL.4) im Format von werte, vor dem Zug alle Züge; begruendung: Kurzfassung';
 fs.writeFileSync(datei,'{"kopf":'+JSON.stringify(D.kopf)+',\n"faelle":[\n'+D.faelle.map(c=>JSON.stringify(c)).join(',\n')+'\n]}\n');
 console.log('ergänzt: widerlegung-wert.json');
}

export const URTEIL_FAELLE={c4:'1r4k1/5pp1/3p1q1p/8/1pQ5/1P2P3/P4PPP/3R2K1 w - - 0 1',g4:'1r4k1/5pp1/3p1q1p/8/1p4Q1/1P2P3/P4PPP/3R2K1 w - - 0 1'};
async function urteile(){
 const e=info();if(e.kind!='native')throw new Error('natives Stockfish nötig (STOCKFISH=...), gefunden: '+e.path);
 const P=await pool(A.FAEDEN,{threads:1,hash:64});
 const analyse=async(fen,multi)=>{const L=await P.analyse(fen,{depth:A.TIEFE,multi});
  const flach=L.filter(l=>l.depth<A.TIEFE);if(flach.length)throw new Error('Tiefe '+flach[0].depth+' in '+fen);return L};
 const out={};
 await Promise.all(Object.entries(URTEIL_FAELLE).map(async([k,fen])=>{const werte={},laeuft={};
  const rechne=async(f,{alle})=>{const e=Wl.epd(f),n=new Chess(f).moves().length,multi=alle?n:A.MULTI;
   while(laeuft[e])await laeuft[e];
   if(!werte[e]||werte[e].length<Math.min(multi,n)&&alle){laeuft[e]=analyse(f,multi).then(L=>{werte[e]=kurz(L)});await laeuft[e];delete laeuft[e]}
   return werte[e].map(([cp,depth,...pv])=>({cp,depth,pv}))};
  for(const [z,o] of [['Qd4',{partie:'Rd5'}],['Rd5',{}],...(k=='c4'?[['Qa6',{}]]:[])]){const R=await Wl.urteil(fen,z,rechne,o);
   console.log(k,z,R.urteil.t,R.urteil.abstand,R.cp,'·',R.text,'· Wege:',R.wege?Object.values(R.wege).map(W=>W.schritte.map(s=>s.san).join(' ')).join(' | '):'–')}
  out[k]={fen,werte}}));
 P.close();
 const datei=path.join(ROOT,'tests/widerlegung-faelle.mjs'),alt=fs.readFileSync(datei,'utf8'),i=alt.indexOf('\n// WL.5:');
 const block='\n// WL.5: Urteil in drei Stufen (PLAN.md 15.2), ebenso gerechnet (tools/widerlegung.mjs --urteil, Tiefe '+A.TIEFE+'; alle Züge vor dem Zug\n'+
  '// und beim Verteidiger, sonst '+A.MULTI+'). Weiße Dame auf c4 und auf g4; gerechnet für Dd4 (Partiezug Td5), Td5 und auf c4 Da6.\n'+
  'export const URTEIL={\n'+Object.entries(out).map(([k,c])=>' '+k+':{fen:'+JSON.stringify(c.fen)+',werte:{\n'+
   Object.entries(c.werte).map(([e,L])=>'  '+JSON.stringify(e)+':'+JSON.stringify(L)).join(',\n')+'}}').join(',\n')+'\n};\n';
 fs.writeFileSync(datei,(i<0?alt.replace(/\n*$/,'\n'):alt.slice(0,i+1))+block.slice(1));console.log('geschrieben: tests/widerlegung-faelle.mjs');
}

export const RANG_FEN='k2r3r/p5pp/PpN2p2/1P1n4/4p3/R1P1P3/6PP/5RK1 b - - 0 1';
async function rang(){
 const e=info();if(e.kind!='native')throw new Error('natives Stockfish nötig (STOCKFISH=...), gefunden: '+e.path);
 // Schon gerechnete Stellungen bleiben (seit WL.8): Stockfish rechnet nur, was fehlt, damit die Beispiele aus WL.7 gleich bleiben.
 const alt=fs.existsSync(path.join(ROOT,'tests/widerlegung-rang.mjs'))?(await import('../tests/widerlegung-rang.mjs')).RANG.werte:{};
 const P=await pool(A.FAEDEN,{threads:1,hash:64}),werte={...alt};
 const rechne=async(f,{alle})=>{const k=Wl.epd(f),n=new Chess(f).moves().length,multi=alle?n:A.MULTI;
  if(!werte[k]||alle&&werte[k].length<n){const L=await P.analyse(f,{depth:A.TIEFE,multi});
   const flach=L.filter(l=>l.depth<A.TIEFE);if(flach.length)throw new Error('Tiefe '+flach[0].depth+' in '+f);werte[k]=kurz(L)}
  return werte[k].map(([cp,depth,...pv])=>({cp,depth,pv}))};
 const U=await Wl.ueberblick(RANG_FEN,rechne,{gespielt:'Nxe3'}),W=await Wl.widerlegung(RANG_FEN,'Rd6',rechne);
 const I=await Wl.denkimpuls(RANG_FEN,rechne),E=await Wl.entscheidungen(U.folge,rechne);P.close();
 console.log('Denkimpuls:',I.satz);for(const e of E.e)console.log('Entscheidung',e.i,e.frage,e.erwartet.san,'nicht',e.nicht.san);
 console.log('Merksatz:',Wl.wiedererkennung(I,{pointe:E.e.length>0}).satz);
 console.log(U.text);console.log('Folge:',U.folge.schritte.map(s=>s.san).join(' '));
 for(const p of U.pointen)console.log('Pointe',p.i,p.satz,'·',p.widerlegung.schritte.map(s=>s.san).join(' '),'·',p.widerlegung.ergebnis.satz);
 console.log('Td6:',W.schritte.map(s=>s.satz).join(' '),W.ergebnis.satz);
 const datei=path.join(ROOT,'tests/widerlegung-rang.mjs');
 fs.writeFileSync(datei,'// WL.7: Werte für Rangliste, Gesamtlage und Pointe (PLAN.md 16.1), gerechnet mit tools/widerlegung.mjs --rang: natives Stockfish,\n'+
  '// Tiefe '+A.TIEFE+', alle Züge, wo das Modul sie verlangt, sonst '+A.MULTI+'; Zeilen [cp, Tiefe, ...Hauptzeile in UCI, höchstens '+A.PV+' Züge]. Die Tests rechnen nichts neu.\n'+
  'export const RANG={fen:'+JSON.stringify(RANG_FEN)+',werte:{\n'+Object.entries(werte).map(([k,L])=>' '+JSON.stringify(k)+':'+JSON.stringify(L)).join(',\n')+'}};\n');
 console.log('geschrieben: tests/widerlegung-rang.mjs');
}

async function main(){
 if(process.argv.includes('--rang'))return rang();
 if(process.argv.includes('--begruendung'))return begruenden();
 if(process.argv.includes('--urteil'))return urteile();
 const e=info();if(e.kind!='native')throw new Error('natives Stockfish nötig (STOCKFISH=...), gefunden: '+e.path);
 const datei=process.argv[2]||path.join(os.homedir(),'.local/share/schachcoach/puzzle.csv');
 const {T,zeilen}=await kandidaten(datei);console.log('Aufgaben gelesen:',zeilen,Object.entries(T).map(([t,L])=>t+' '+L.length).join(', '));
 const P=await pool(A.FAEDEN,{threads:1,hash:64});
 const analyse=async(fen,multi)=>{const L=await P.analyse(fen,{depth:A.TIEFE,multi});
  const flach=L.filter(l=>l.depth<A.TIEFE);if(flach.length)throw new Error('Tiefe '+flach[0].depth+' in '+fen);return L};
 const anzahl=fen=>new Chess(fen).moves().length;
 // je Thema: Aufgaben der Reihe nach, bis JE Fälle stehen (Kandidaten parallel in Blöcken, Reihenfolge bleibt)
 const faelle=[],weg=[];
 await Promise.all(A.THEMEN.map(async t=>{const L=T[t],genommen=[];
  for(let i=0;i<L.length&&genommen.length<A.JE;){
   const block=L.slice(i,i+A.JE-genommen.length);i+=block.length;
   const r=await Promise.all(block.map(async q=>{const fen=zug(q.fen,q.moves[0]).after,loesung=q.moves[1];
    const wahl=kurz(await analyse(fen,anzahl(fen))).map(l=>l.slice(0,3)),falsch=falscherZug(fen,wahl,loesung);
    return{q,fen,loesung,wahl,falsch}}));
   for(const x of r){if(x.falsch)genommen.push(x);else weg.push(x.q.id+' ('+t+')')}}
  for(const x of genommen)faelle.push({...x,thema:t})}));
 faelle.sort((a,b)=>A.THEMEN.indexOf(a.thema)-A.THEMEN.indexOf(b.thema)||a.q.h-b.q.h);
 console.log('Fälle:',faelle.length,'· ohne passenden falschen Zug:',weg.length,weg.join(' '));
 const out=await Promise.all(faelle.map(async x=>{const werte={};
  const rechne=async(fen,{alle})=>{const k=Wl.epd(fen);if(!werte[k])werte[k]=kurz(await analyse(fen,alle?anzahl(fen):A.MULTI));
   return werte[k].map(([cp,depth,...pv])=>({cp,depth,pv}))};
  const falsch=zug(x.fen,x.falsch).san,W=await Wl.widerlegung(x.fen,falsch,rechne);
  console.log(x.q.id,x.thema,falsch,'→',W.schritte.map(s=>s.san).join(' '),'·',W.ende,W.ergebnis.art);
  return{id:x.q.id,thema:x.thema,themen:x.q.themen,rating:x.q.rating,fen:x.fen,loesung:zug(x.fen,x.loesung).san,falsch,
   wahl:x.wahl,ende:W.ende,schritte:W.schritte.length,erz:W.schritte.filter(s=>s.e).map(s=>s.e.t),werte}}));
 P.close();
 const z=(f,a)=>a.reduce((o,k)=>(o[f(k)]=(o[f(k)]||0)+1,o),{});
 console.log('ende:',JSON.stringify(z(c=>c.ende,out)));
 console.log('Erzwungen (e.t):',JSON.stringify(z(x=>x,out.flatMap(c=>c.erz))));
 for(const c of out)delete c.erz;
 const kopf={quelle:'Lichess-Aufgaben (CC0), puzzle.csv',engine:'natives Stockfish, Tiefe '+A.TIEFE+', MultiPV alle Züge beim Verteidiger, sonst '+A.MULTI,
  hinweis:'werte: je Stellung (EPD) [cp, Tiefe, ...Hauptzeile in UCI, höchstens '+A.PV+' Züge], cp aus Sicht der Seite am Zug; wahl: Aufgabenstellung [cp, Tiefe, Zug]',auswahl:A};
 fs.writeFileSync(path.join(ROOT,'widerlegung-wert.json'),'{"kopf":'+JSON.stringify(kopf)+',\n"faelle":[\n'+out.map(c=>JSON.stringify(c)).join(',\n')+'\n]}\n');
 console.log('geschrieben: widerlegung-wert.json');
}
if(process.argv[1]&&path.resolve(process.argv[1])==fileURLToPath(import.meta.url))main().catch(x=>{console.error(x);process.exit(1)});
