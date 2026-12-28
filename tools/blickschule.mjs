// Blickschule: geprüfte Stellungen -> blickschule.json und blickschule-wert.json (docs/vision-2500/PLAN.md, 13.1 und 13.3).
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/blickschule.mjs
// Quellen: Lichess-Aufgaben (CC0) außerhalb von puzzles.json, kontrast.json und pruef.json (Stellung nach dem ersten Zug
// und tiefer in der Lösung), der Stellungsbaum repertoire.json und die Meisterstatistik elite.json. Jede Stellung hat
// einen bekannten letzten Zug des Gegners. Ablauf in Stufen, jedes Engine-Ergebnis im Zwischenspeicher
// /tmp/schachcoach-bs/cache.jsonl (Abbruch und Neustart kosten nichts):
//   1 Kandidaten  2 Vorfilter (Tiefe VOR, multi 3)  3 Bestätigung (Tiefe K.TIEFE, multi 3, Freizug multi 3, st)
//   4 Auswahl mit Ausgleich  5 volle Werte (multi 99, Widerlegungen) nur für die Auswahl, Klasse dann noch einmal prüfen.
import fs from 'fs';import path from 'path';import os from 'os';import readline from 'readline';import {fileURLToPath} from 'url';
import {Chess} from '../chess.js';import {K,KLASSEN,klasse,freiFen,zug,uci,merkmale,ausgleich,V} from '../blickschule.js';import {pool} from './engine.mjs';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),RAW='/tmp/schachcoach-bs';
const CSV=process.env.PUZZLE_CSV||path.join(os.homedir(),'.local/share/schachcoach/puzzle.csv');
const VOR=12,            // Vorfilter-Tiefe: nur zum Sortieren, entscheidet nichts
 FAEDEN=16,              // höchstens 16 Fäden (Spurregel)
 JE=30,                  // Stellungen je Klasse
 TEIL=[8,3],             // Lichess-Aufgaben: nur Kennungen mit fnv(id) % 8 == 3 (feste, nachvollziehbare Teilmenge)
 GRUPPE=+process.env.BS_GRUPPE||1500,            // höchstens so viele Aufgaben je Themengruppe
 WIDER=4;                // Widerlegungen: so viele Antworten je Fehlerzug ansehen
const fnv=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
const K4=f=>f.split(' ').slice(0,4).join(' '),log=(...a)=>console.log(...a);
fs.mkdirSync(RAW,{recursive:true});

// Zwischenspeicher der Engine: Schlüssel Tiefe|multi|fen -> [{cp, pv:[2 Züge], d}]
const CF=path.join(RAW,'cache.jsonl'),cache=new Map();
if(fs.existsSync(CF))for(const l of fs.readFileSync(CF,'utf8').split('\n'))if(l){try{const [k,v]=JSON.parse(l);cache.set(k,v)}catch{}}   // letzte Zeile nach Abbruch unvollständig
const out=fs.createWriteStream(CF,{flags:'a'});let E;
async function ana(fen,depth,multi){const k=depth+'|'+multi+'|'+fen;if(cache.has(k))return cache.get(k);
 const r=(await E.analyse(fen,{depth,multi})).map(x=>({cp:x.cp,pv:x.pv.slice(0,2),d:x.depth}));cache.set(k,r);out.write(JSON.stringify([k,r])+'\n');return r}
const alle=(L,f,n=FAEDEN*2)=>{let i=0;const run=async()=>{while(i<L.length){const x=L[i++];await f(x)}};return Promise.all(Array.from({length:n},run))};

// --- 1 Kandidaten -------------------------------------------------------------------------------------------------
// Ausschluss: Kennungen, Partien und Stellungen aus puzzles.json, kontrast.json, pruef.json (wenn vorhanden)
const ausId=new Set,ausFen=new Set,ausPartie=new Set;
for(const p of JSON.parse(fs.readFileSync(path.join(ROOT,'puzzles.json'))))ausId.add(p[0]),ausFen.add(K4(p[1]));
for(const f of ['kontrast.json','pruef.json']){const p=path.join(ROOT,f);if(!fs.existsSync(p))continue;
 // Format noch offen (Spur PW): jeder Text, der wie Kennung, Partie oder Stellung aussieht, wird ausgeschlossen
 const walk=x=>{if(typeof x=='string'){if(/^[A-Za-z0-9]{5}$/.test(x))ausId.add(x);else if(/^[A-Za-z0-9]{8}$/.test(x))ausPartie.add(x);
   else if((x.match(/\//g)||[]).length==7)ausFen.add(K4(x));const g=x.match(/lichess\.org\/(?:game\/)?([A-Za-z0-9]{8})/);if(g)ausPartie.add(g[1])}
  else if(x&&typeof x=='object')Object.values(x).forEach(walk)};walk(JSON.parse(fs.readFileSync(p)))}
// Kandidat: {q, partie, fen (vor dem Gegnerzug), zug (SAN), nach}
const kand=[];
function neu(q,partie,fen,m){const x=zug(fen,m);if(!x)return;const nach=x.after;if(ausFen.has(K4(fen))||ausFen.has(K4(nach)))return;
 if(new Chess(nach).moves().length<3)return;kand.push({q,partie,fen,zug:x.san,nach})}
async function lichess(){const rl=readline.createInterface({input:fs.createReadStream(CSV),crlfDelay:Infinity}),gruppe={},roh=[];let kopf=true;
 for await(const l of rl){if(kopf){kopf=false;continue}const c=l.split(','),id=c[0],partie=(c[8].match(/lichess\.org\/(?:game\/)?(\w{8})/)||[])[1]||null;
  if(ausId.has(id)){if(partie)ausPartie.add(partie);continue}
  if(fnv(id)%TEIL[0]!=TEIL[1])continue;const th=c[7].split(' ');
  const g=th.includes('equality')||th.includes('defensiveMove')?'halten':th.includes('opening')?'eroeffnung':th.includes('endgame')?'endspiel':'mitte';
  if((gruppe[g]=(gruppe[g]||0)+1)>GRUPPE)continue;roh.push({id,partie,fen:c[1],moves:c[2].split(' '),g})}
 for(const r of roh){if(r.partie&&ausPartie.has(r.partie))continue;const c=new Chess(r.fen);
  for(let i=0;i<r.moves.length;i++){const vor=c.fen(),m=r.moves[i];neu('lichess:'+r.id+':'+(i+1),r.partie,vor,m);
   try{c.move({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]})}catch{break}}}
 return gruppe}
function baeume(){const el=JSON.parse(fs.readFileSync(path.join(ROOT,'elite.json')));
 for(const [f,v] of Object.entries(el))for(const [san,anteil] of v[1]||[])if(anteil>=0.05&&fnv(f+san)%4==1)neu('elite',null,f+' 0 1',san);
 const rep=JSON.parse(fs.readFileSync(path.join(ROOT,'repertoire.json')));
 for(const s of ['weiss','schwarz']){const B=rep[s];if(!B?.k)continue;const seen=new Set;
  const geh=(id,c,tiefe)=>{if(seen.has(id)||tiefe>40)return;seen.add(id);for(const g of B.k[id]?.g||[]){const f=c.fen();if(fnv(f+g.m)%2==0)neu('repertoire',null,f,g.m);
   if(g.n==null)continue;const d=new Chess(f);try{d.move(g.m)}catch{continue}geh(g.n,d,tiefe+1)}};
  geh(B.wurzel,new Chess(),0)}}

// --- Werte --------------------------------------------------------------------------------------------------------
// Wert aus Sicht des Lernenden (am Zug in `nach`); multi 3 oder 99 für z, Freizug multi 3
async function wert(nach,depth,multi){const L=await ana(nach,depth,multi);if(!L.length)return null;const e=L[0].cp,c=new Chess(nach);
 const z=Object.fromEntries(L.map(x=>[x.pv[0],x.pv[1]?[x.cp,x.pv[1]]:[x.cp]]));let fz=null,dz=[],F=[];
 if(!c.isCheck()){F=await ana(freiFen(nach),depth,3);if(!F.length)return null;fz=e+F[0].cp;dz=F.filter(x=>e+x.cp>=K.DROHT_CP).map(x=>x.pv[0])}
 // t: kleinste erreichte Tiefe aller Linien, die eine Bedingung tragen (Zug, Freizug)
 const w={t:Math.min(...L.map(x=>x.d),...F.map(x=>x.d)),e,fz,dz,z};
 // st: bester Zug still -> Gewinn, wenn der Gegner danach passt
 const b=zug(nach,L[0].pv[0]);if(b&&!b.captured&&!/[+#]/.test(b.san)&&!new Chess(b.after).isCheck()){const G=await ana(freiFen(b.after),depth,1);if(G.length){w.st=G[0].cp-e;w.t=Math.min(w.t,G[0].d)}}
 return w}

// --- 4 Auswahl mit Ausgleich ------------------------------------------------------------------------------------
// N Stellungen je Klasse (JE, als Pilot bis hinab zu 20). Anteile je Band und der Schlagzüge weichen zwischen den
// Klassen höchstens K.AUSGLEICH Punkte ab (bei N Stellungen D = N·AUSGLEICH/100 Stück). Schach lässt klasse() nur in
// drohung zu; dort höchstens D. Gesucht wird über Untergrenzen t je Band: jede Klasse liegt in [t, t+D].
function auswahl(P){
 for(let N=JE;N>=20;N--){const D=Math.floor(K.AUSGLEICH*N/100);let x=0;
  const Q=P.filter(p=>!p.m.schach||p.k=='drohung'&&x++<D),Z={};
  for(const k of KLASSEN)for(const b of [1,2,3]){const L=Q.filter(p=>p.k==k&&p.m.band==b);Z[k+b]={S:L.filter(p=>p.m.schlag),N:L.filter(p=>!p.m.schlag)}}
  const n=(k,b)=>Z[k+b].S.length+Z[k+b].N.length;let best=null;
  for(let t1=0;t1<=N;t1++)for(let t2=0;t1+t2<=N;t2++)for(let t3=0;t1+t2+t3<=N;t3++){const plan={};let ok=true;
   for(const k of KLASSEN){const c=[t1,t2,t3];if(c.some((v,i)=>v>n(k,i+1))){ok=false;break}
    let rest=N-t1-t2-t3;for(let i=0;i<3;i++){const d=Math.min(rest,D,n(k,i+1)-c[i]);c[i]+=d;rest-=d}if(rest){ok=false;break}plan[k]=c}
   if(!ok)continue;
   const lo=(k,i)=>Math.max(0,plan[k][i]-Z[k+(i+1)].N.length),hi=(k,i)=>Math.min(plan[k][i],Z[k+(i+1)].S.length);
   const G=KLASSEN.map(k=>[0,1,2].reduce((a,i)=>[a[0]+lo(k,i),a[1]+hi(k,i)],[0,0]));let cap=null;
   for(let t=0;t<=N;t++){const c=G.map(g=>Math.min(Math.max(t,g[0]),g[1])),sp=Math.max(...c)-Math.min(...c),sum=c.reduce((a,b)=>a+b);
    if(sp<=D&&(!cap||sum>cap.sum))cap={c,sum,sp}}
   if(!cap)continue;const bs=Math.max(...[0,1,2].map(i=>Math.max(...KLASSEN.map(k=>plan[k][i]))-Math.min(...KLASSEN.map(k=>plan[k][i]))));
   const score=bs+cap.sp;if(!best||score<best.score)best={score,plan,cap,lo,hi}}
  if(!best)continue;
  const wahl={};KLASSEN.forEach((k,j)=>{const s=[0,1,2].map(i=>best.lo(k,i));let rest=best.cap.c[j]-s.reduce((a,b)=>a+b);
   for(let i=0;i<3;i++){const d=Math.min(rest,best.hi(k,i)-s[i]);s[i]+=d;rest-=d}
   wahl[k]=[0,1,2].flatMap(i=>[...Z[k+(i+1)].S.slice(0,s[i]),...Z[k+(i+1)].N.slice(0,best.plan[k][i]-s[i])])});
  return{wahl,N,pilot:N<JE,plan:best.plan,ausgeglichen:true}}
 return rueckfall(P)}
// Pilot, wenn die Bänder nicht ausgleichbar sind: N = so viele, wie die knappste Klasse hat (höchstens JE, mindestens 20);
// jede Klasse nimmt die Bänder in der Reihenfolge, in der die knappste Klasse sie füllt; Schlagzüge so gleich wie möglich.
function rueckfall(P){const D=Math.floor(K.AUSGLEICH*JE/100);let x=0;const Q=P.filter(p=>!p.m.schach||p.k=='drohung'&&x++<D);
 const n={};for(const k of KLASSEN)n[k]=[1,2,3].map(b=>Q.filter(p=>p.k==k&&p.m.band==b).length);
 const knapp=KLASSEN.reduce((a,k)=>n[k].reduce((s,v)=>s+v)<n[a].reduce((s,v)=>s+v)?k:a),N=Math.min(JE,n[knapp].reduce((s,v)=>s+v));if(N<20)return null;
 const ord=[0,1,2].sort((i,j)=>n[knapp][j]-n[knapp][i]),plan={};
 for(const k of KLASSEN){const c=[0,0,0];let rest=N;for(const i of ord){c[i]=Math.min(rest,n[k][i]);rest-=c[i]}plan[k]=c}
 const Z={};for(const k of KLASSEN)for(const b of [1,2,3]){const L=Q.filter(p=>p.k==k&&p.m.band==b);Z[k+b]={S:L.filter(p=>p.m.schlag),N:L.filter(p=>!p.m.schlag)}}
 const lo=(k,i)=>Math.max(0,plan[k][i]-Z[k+(i+1)].N.length),hi=(k,i)=>Math.min(plan[k][i],Z[k+(i+1)].S.length);
 const G=KLASSEN.map(k=>[0,1,2].reduce((a,i)=>[a[0]+lo(k,i),a[1]+hi(k,i)],[0,0]));let cap=null;
 for(let t=0;t<=N;t++){const c=G.map(g=>Math.min(Math.max(t,g[0]),g[1])),sp=Math.max(...c)-Math.min(...c),sum=c.reduce((a,b)=>a+b);
  if(!cap||sp<cap.sp||sp==cap.sp&&sum>cap.sum)cap={c,sum,sp}}
 const wahl={};KLASSEN.forEach((k,j)=>{const s=[0,1,2].map(i=>lo(k,i));let rest=cap.c[j]-s.reduce((a,b)=>a+b);
  for(let i=0;i<3;i++){const d=Math.min(rest,hi(k,i)-s[i]);s[i]+=d;rest-=d}
  wahl[k]=[0,1,2].flatMap(i=>[...Z[k+(i+1)].S.slice(0,s[i]),...Z[k+(i+1)].N.slice(0,plan[k][i]-s[i])])});
 return{wahl,N,pilot:true,plan,ausgeglichen:false}}

// --- Ablauf -------------------------------------------------------------------------------------------------------
const t0=Date.now(),zeit=()=>Math.round((Date.now()-t0)/1000)+' s';
const gruppen=await lichess();baeume();
// je Stellung nur ein Kandidat; Reihenfolge fest (Hash)
{const s=new Set;for(let i=kand.length-1;i>=0;i--){const k=K4(kand[i].nach);if(s.has(k))kand.splice(i,1);else s.add(k)}}
kand.sort((a,b)=>fnv(a.q+a.fen)-fnv(b.q+b.fen));
log('Kandidaten',kand.length,'Gruppen',JSON.stringify(gruppen),'ausgeschlossene Partien',ausPartie.size,zeit());
E=await pool(FAEDEN,{threads:1,hash:64});

// 2 Vorfilter
await alle(kand,async c=>{const w=await wert(c.nach,VOR,3);c.v=w&&klasse(c.nach,w)});
const vor={};for(const c of kand)if(c.v)vor[c.v]=(vor[c.v]||0)+1;log('Vorfilter',JSON.stringify(vor),zeit());

// 3 Bestätigung mit Tiefe K.TIEFE, je Klasse und Band, bis genug Vorrat da ist (eine Stellung je Partie)
const VORRAT=2,P=[],partien=new Set;
for(const k of [...KLASSEN].reverse())for(const b of [3,2,1]){   // knappe Klassen und Bänder zuerst: sie bekommen die Partie
 const L=kand.filter(c=>c.v==k&&merkmale(c).band==b);let ok=0,i=0;
 while(ok<VORRAT*JE&&i<L.length){const S=L.slice(i,i+FAEDEN*2);i+=S.length;
  await alle(S,async c=>{const w=await wert(c.nach,K.TIEFE,3);c.k=w&&w.t>=K.TIEFE?klasse(c.nach,w):null});
  for(const c of S)if(c.k==k&&!(c.partie&&partien.has(c.partie))){if(c.partie)partien.add(c.partie);c.m=merkmale(c);P.push(c);ok++}}
 log('bestätigt',k,'Band',b,ok,'von',i,zeit())}

// 4 und 5: auswählen, volle Werte rechnen, Klasse prüfen; wer herausfällt, wird ersetzt
const raus=new Set;let A;
const zaehl=()=>Object.fromEntries(KLASSEN.map(k=>[k,[1,2,3].map(b=>P.filter(p=>!raus.has(p)&&p.k==k&&p.m.band==b).length)]));
for(let runde=1;;runde++){A=auswahl(P.filter(p=>!raus.has(p)));
 if(!A){log('Keine Auswahl mit mindestens 20 je Klasse; bestätigt je Klasse und Band',JSON.stringify(zaehl()));process.exit(1)}const L=KLASSEN.flatMap(k=>A.wahl[k]);
 await alle(L.filter(c=>!c.w),async c=>{const w=await wert(c.nach,K.TIEFE,99);
  // Widerlegungen: jede Antwort, nach der der Fehlerzug immer noch mindestens FEHLER_CP verliert
  for(const [u,v] of Object.entries(w.z))if(w.e-v[0]>=K.FEHLER_CP){const nach=zug(c.nach,u).after,R=await ana(nach,K.TIEFE,WIDER);
   for(const r of R)if(!v.includes(r.pv[0])&&-r.cp<=w.e-K.FEHLER_CP)v.push(r.pv[0]);if(v.length==1&&R[0])v.push(R[0].pv[0])}
  c.w=w});
 const neuRaus=L.filter(c=>c.w.t<K.TIEFE||klasse(c.nach,c.w)!=c.k||Object.keys(c.w.z).length!=new Chess(c.nach).moves().length);
 log('Runde',runde,'Auswahl',L.length,'je Klasse',A.N,'Bänder',JSON.stringify(A.plan),'heraus',neuRaus.length,zeit());
 if(!neuRaus.length)break;neuRaus.forEach(c=>raus.add(c));if(runde>8)throw Error('Auswahl wird nicht stabil')}
E.close();out.end();

// Ausgabe: Reihenfolge Klasse, Band, Hash; Kennung aus dem Inhalt (Stellung und Zug), bleibt beim Neuerzeugen gleich
const L=KLASSEN.flatMap(k=>A.wahl[k].sort((a,b)=>a.m.band-b.m.band||fnv(a.q)-fnv(b.q)));
const aufg=L.map(c=>({id:'bs-'+fnv(K4(c.fen)+' '+c.zug).toString(36),fen:c.fen,zug:c.zug,k:c.k,q:c.q,partie:c.partie}));
const W=Object.fromEntries(L.map((c,i)=>[aufg[i].id,c.w]));
const heute=new Date().toISOString().slice(0,10),g=ausgleich(aufg),zahl=zaehl();
const pilot=A.pilot?{pilot:true,abstand:g.abstand,befund:'Pilot mit '+A.N+' je Klasse: '+(A.ausgeglichen?'mehr Stellungen lassen sich aus den Quellen nicht nach Bändern ausgeglichen füllen':'die Bänder lassen sich aus den Quellen nicht ausgleichen')+'. Bestätigt je Klasse und Band (1 viele, 2 mittel, 3 wenige Steine): '+KLASSEN.map(k=>k+' '+zahl[k].join('/')).join(', ')+'.'}:{};
fs.writeFileSync(path.join(ROOT,'blickschule.json'),JSON.stringify({v:V,erzeugt:heute,quelle:'Lichess-Aufgaben (CC0), repertoire.json, elite.json',...pilot,a:aufg}).replace(/\},\{"id"/g,'},\n{"id"')+'\n');
fs.writeFileSync(path.join(ROOT,'blickschule-wert.json'),JSON.stringify({v:V,erzeugt:heute,sf:{tiefe:K.TIEFE},w:W}).replace(/\],"bs-/g,'],\n"bs-')+'\n');
fs.writeFileSync(path.join(RAW,'bericht.json'),JSON.stringify({kandidaten:kand.length,vor,bestaetigt:zahl,ausgleich:g,N:A.N,plan:A.plan},null,1));
log('fertig',aufg.length,'Stellungen, je Klasse',A.N,'Pilot',!!A.pilot,'Ausgleich',JSON.stringify(g.abstand),zeit());
