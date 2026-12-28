// Erzeugt warum.json (Einträge „Warum dieser Zug“ je Zugkarte des Piloten) und warum-wert.json (Stockfish-Werte je Stellung).
// Quelle: lessons.js (nur gelesen), human.json (nur gelesen), tools/warum-notizen.json (Bausteine und freie Sätze je Karten-ID).
// Nur fehlende Werte werden gerechnet; das Gate rechnet nichts neu. Regeln und Sätze kommen aus warum.js.
//   node tools/warum.mjs                 # rechnet fehlende Werte mit $STOCKFISH oder $HOME/.local/bin/stockfish, baut warum.json
//   node tools/warum.mjs --ohne-engine   # bricht ab, wenn ein Wert fehlt
//   node tools/warum.mjs --vorlage       # Werte wie oben, dann je Karte Bausteine, andere Züge, Folgen und Plan als Hilfe für die Notizen
// Notiz je Karten-ID: {b:[Baustein], w:'zweiter Satz von warum', n:{san:'Satz nach dem festen Satz'}, p:'Ziel des Plans'}
// Format und Regeln: docs/warum.md.
import fs from 'fs';import os from 'os';import {Chess} from '../chess.js';import {LESSONS} from '../lessons.js';
import * as Wa from '../warum.js';

const U=p=>new URL('../'+p,import.meta.url),lies=p=>JSON.parse(fs.readFileSync(U(p),'utf8'));
const OHNE=process.argv.includes('--ohne-engine'),VORLAGE=process.argv.includes('--vorlage'),K=Wa.K;
const TIEFE=20,FADEN=16,PV_MAX=10;   // Rechentiefe (Mindestens K.TIEFE_MIN), Fäden zusammen, gespeicherte Halbzüge je Folge
const P=Wa.PILOT.map(id=>{const L=LESSONS.find(l=>l.id==id);if(!L)throw new Error('Pilotlektion fehlt: '+id);return L});
const H=lies('human.json'),NOT=fs.existsSync(U('tools/warum-notizen.json'))?lies('tools/warum-notizen.json'):{};
const WP='warum-wert.json',W=fs.existsSync(U(WP))?lies(WP).e:{};
const KA=Wa.karten(P),wert=fen=>W[Wa.epd(fen)];
const uciSan=(fen,pv,n=99)=>{const c=new Chess(fen),o=[];for(const u of pv.slice(0,n)){try{o.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{break}}return o};
const nach=(fen,san)=>{const c=new Chess(fen);c.move(san);return c.fen()};
const speichern=()=>{const k=new Set(KA.map(x=>x.epd)),o=Object.keys(W).filter(e=>k.has(e)).sort();
 fs.writeFileSync(U(WP),'{"v":'+Wa.V+',"e":{\n'+o.map(e=>JSON.stringify(e)+':'+JSON.stringify(W[e])).join(',\n')+'\n}}\n')};

// ---------- Stockfish: je Stellung alle Züge (MultiPV über alle legalen Züge), cp aus Sicht der Seite am Zug = nach dem Zug aus
// Sicht des Ziehenden; Folge = PV ohne den Zug selbst (beginnt mit der Antwort). Ein Pool, erst beim ersten fehlenden Wert geöffnet.
let EP=null;const engine=()=>EP||=(async()=>{if(OHNE)throw new Error('Wert fehlt (ohne --ohne-engine aufrufen)');
 const {pool}=await import('./engine.mjs'),n=Math.max(1,Math.min(4,Math.floor((os.availableParallelism?.()||4)/4)));
 console.log('Stockfish mit',n,'×',FADEN/n,'Fäden, Tiefe',TIEFE);
 return pool(n,{exe:process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish',threads:FADEN/n,hash:512})})();
const fens=[...new Map(KA.map(k=>[k.epd,k.fen])).values()].filter(f=>!(wert(f)?.t>=K.TIEFE_MIN));
let fertig=0;
await Promise.all(fens.map(async fen=>{const r=await (await engine()).analyse(fen,{depth:TIEFE,multi:99}),z={};
 for(const x of r){const [m,...f]=uciSan(fen,x.pv,PV_MAX+1);if(m)z[m]=[x.cp,...f]}
 W[Wa.epd(fen)]={t:Math.min(...r.map(x=>x.depth)),z};speichern();console.log(`Wert ${++fertig}/${fens.length}`)}));
// Zweiter Durchgang: gewählte andere Züge mit zu kurzer Folge (MultiPV-Nebenzeilen enden oft früh) einzeln nachrechnen.
// cp bleibt aus dem ersten Durchgang (eine Rangliste), nur die Folge kommt aus der Stellung nach dem Zug.
const kurz=[];for(const k of KA){const w=wert(k.fen);for(const x of Wa.andere(k.fen,k.soll,{human:H,wert:w}))
 if(!w.z[x.m]||w.z[x.m].length-1<K.FOLGE_MAX)kurz.push([k.fen,x.m])}
await Promise.all([...new Map(kurz.map(x=>[Wa.epd(x[0])+'|'+x[1],x])).values()].map(async([fen,m])=>{const w=wert(fen);if(!w.z[m])throw new Error('Zug ohne Wert: '+m);
 const a=nach(fen,m),[s]=await (await engine()).analyse(a,{depth:TIEFE-1}),f=uciSan(a,s.pv,PV_MAX);
 if(f.length>w.z[m].length-1)w.z[m]=[w.z[m][0],...f];w.t=Math.min(w.t,s.depth+1);console.log('Folge nachgerechnet:',m)}));
if(EP)(await EP).close();
speichern();

// ---------- Vorlage für die Notizen
const fmt=(fen,m)=>{const w=wert(fen),v=Wa.verlust(w,m);return`${m} (Verlust ${v} cp, nach dem Zug ${w.z[m]?.[0]}): ${(w.z[m]||[]).slice(1).join(' ')}`};
const texte=(L,m)=>[...L.line,...[].concat(L.alt||[]).flatMap(a=>a.line)].filter(x=>x&&typeof x=='object'&&!Array.isArray(x)&&x.m==m).map(x=>x.t);
if(VORLAGE){for(const k of KA){const p=Wa.plan(P,k.id),w=wert(k.fen),L=P.find(l=>l.id==p.l);
 console.log(`\n## ${k.id}\n${p.l} ${p.runde} · Zug ${k.soll} · bester ${Wa.bester(w)} · Lektionszug ${fmt(k.fen,k.soll)}${Wa.melden(w,k.soll)?' · MELDEN':''}`);
 console.log('ok:',JSON.stringify(k.ok),'· Bausteine:',JSON.stringify(Wa.bausteine(k.fen,k.soll,p.z)));
 for(const x of Wa.andere(k.fen,k.soll,{human:H,wert:w}))console.log(` nicht ${x.quelle} ${(x.a*100).toFixed(0)} %: ${fmt(k.fen,x.m)}`);
 console.log(` plan: ${p.z.join(', ')} · Folge ${p.f.join(' ')}${p.ende?' · Ende':''}`);console.log(' t:',texte(L,k.soll).join(' | '))}}

// ---------- Einträge aus Notizen und Werten; jeder Eintrag muss pruefeEintrag leer bestehen
const e={},fehlt=[],fehler=[],befunde=[],leer=[];
for(const k of KA){const N=NOT[k.id],w=wert(k.fen),p=Wa.plan(P,k.id),vs=Wa.verlust(w,k.soll);
 if(Wa.melden(w,k.soll))befunde.push(`${p.l}: ${k.soll} liegt ${vs} cp hinter ${Wa.bester(w)} (Tiefe ${w.t})`);
 if(!N){fehlt.push(k.id);continue}
 const an=Wa.andere(k.fen,k.soll,{human:H,wert:w});if(!an.length)leer.push(`${p.l}: ${k.soll}`);
 const r={b:N.b,warum:[Wa.satz(k.fen,k.soll,N.b||[]),N.w].filter(Boolean).join(' '),
  nicht:an.map(({m})=>{const cp=Wa.verlust(w,m),s=N.n?.[m];if(!s)fehler.push(`${k.id}: Satz zu ${m} fehlt`);
   return{m,cp,f:w.z[m].slice(1,1+K.FOLGE_MAX),s:[Wa.nichtSatz(m,cp,vs),s].filter(Boolean).join(' ')}}),
  plan:{z:p.z,f:p.f,s:p.z.length?[Wa.planSatz(p.z),N.p].filter(Boolean).join(' '):N.p||p.merksatz}};
 for(const m of Object.keys(N.n||{}))if(!an.some(x=>x.m==m))fehler.push(`${k.id}: Satz zu ${m}, der nicht ausgewählt ist`);
 if(!N.w)fehler.push(`${k.id}: w fehlt`);if(p.z.length&&!N.p)fehler.push(`${k.id}: p fehlt`);
 for(const f of Wa.pruefeEintrag(r,{fen:k.fen,soll:k.soll,wert:w,human:H,P:p}))fehler.push(`${k.id}: ${f}`);
 e[k.id]=r}
console.log(JSON.stringify({karten:KA.length,eintraege:Object.keys(e).length,ohneNotiz:fehlt.length,stellungen:new Set(KA.map(k=>k.epd)).size}));
if(befunde.length)console.log(`Lektionszüge mehr als ${K.MELDEN_CP} cp hinter dem besten:\n `+befunde.join('\n '));
if(leer.length)console.log(`Karten ohne anderen Zug (Lektionszug ist der beste, kein Zug ab ${K.ANTEIL_MIN*100} % in human.json): ${leer.length}\n `+leer.join('\n '));
if(fehlt.length&&!VORLAGE)console.log('Ohne Notiz:\n '+fehlt.join('\n '));
if(fehler.length){console.log('Fehler:\n '+fehler.join('\n '));process.exit(1)}
if(fehlt.length){if(!VORLAGE)process.exit(1)}
else fs.writeFileSync(U('warum.json'),'{"v":'+Wa.V+',"e":{\n'+Object.entries(e).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n');
