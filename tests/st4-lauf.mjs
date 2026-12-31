// ST.4: zehn Coach-Runden, fünf Sparrings und fünf Vertiefungen mit einem Lernenden, der meist den Zug des Repertoires spielt, manchmal
// einen anderen aus dem Vorrat, und die Angebote („Warum?“, „Selbst spielen“, …) zufällig antippt. -> [{wo, art, t, v}] (jede Meldung
// mit ihrer Stimme). Gebraucht von tests/st4.test.mjs; `node tests/st4-lauf.mjs` zeigt, was sich nicht zusammensetzen lässt.
import fs from 'node:fs';import {Chess} from '../chess.js';import {de} from '../explain.js';
import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {coachLauf,mitVorrat,KNOPF} from '../coachpartie-lauf.js';
import * as Vt from '../vertiefung.js';import * as Vl from '../vertiefung-lauf.js';import * as Ln from '../lernen.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=json('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')},mensch=json('human.json'),VT=json('vertiefung.json');
const VR=new Map,lade=id=>{if(!VR.has(id))VR.set(id,Promise.resolve().then(()=>json('vorrat/'+id+'.json')));return VR.get(id)};
const nie=()=>{throw new Error('keine Rechnung im Test')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
// fester Zufall (mulberry32)
export const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const legal=(f,z)=>{try{return new Chess(f).move(z)}catch{return null}};

// eigener Zug an fen: Repertoire (Baum), sonst bester Zug des Vorrats; mit Wahrscheinlichkeit p ein anderer Zug aus dem Vorrat
function zugWahl(P,rng,p){const B=[baum.weiss,baum.schwarz],pos=B.map(b=>Bm.positionen(b));
 return f=>{const k=P.map(x=>x.k?.[epd(f)]).find(Boolean),z=(k?.z||[]).filter(x=>legal(f,x.m));let soll=null;
  for(const [i,b] of B.entries())for(const [id,x] of pos[i])if(epd(x.fen)==epd(f)&&b.K[id].e?.m){soll=b.K[id].e.m;break}
  soll??=z.find(x=>x.rep)?.m??z.find(x=>x.k=='b')?.m??null;
  const andere=z.filter(x=>x.m!=soll);if(andere.length&&rng()<p)return andere[Math.floor(rng()*andere.length)].m;
  return soll&&legal(f,soll)?soll:new Chess(f).moves()[0]}}

// Kontext wie app.js: say/ask mit Stimme (v = t ohne drittes Argument) ins Protokoll; Angebote zufällig, sonst die Vorgabe
// SG.3: grund (coachpartie-lauf.js) spricht und teilt hier nichts, merkt sich aber die Sprechfassung (g: true), damit tools/ton-ganz.mjs die Gründe gegen die Sammlung umformt und teilt
function kontext(log,wo,zug,rng,{runden=0,angebot=.3,grund=null}={}){let n=runden,jetzt=[];const G=new Set;
 const B={fen:new Chess().fen(),can:null,set(f){this.fen=f},hint(){},arrows(){},badge(){}};
 const ctx={B,de,say:(t,c='',v=t)=>log.push({wo,art:'say',t,c,v,...(G.has(v)?{g:true}:{})}),grund:grund??((t,w)=>(w&&G.add(w),[[t,w]])),ask:(t,c='',v=t)=>{if(t)log.push({wo,art:'ask',t,c,v})},
  acts:l=>{jetzt=l},bar(){},line(){},tick(){},pause:async()=>{},alive(){},hush(){},quiet:()=>Promise.resolve(),
  talk:{innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null,replaceChildren(){}},
  input:async()=>{const san=zug(B.fen),m=new Chess(B.fen).move(san);return{m}},
  choose:async l=>{const k=l.map(x=>x[0]);
   if(k.includes(KNOPF.nochEine))return n-->0?1:0;
   if(k[0]=='Noch einmal')return 0;
   const w=l.find(x=>[KNOPF.weiter,KNOPF.stelle,KNOPF.zurueck,'Weiter','Zur Auswahl'].includes(x[0]));
   const offen=l.filter(x=>x!==w&&![KNOPF.fertig,'Zurück'].includes(x[0]));
   if(offen.length&&(!w||rng()<angebot))return offen[Math.floor(rng()*offen.length)][1];
   return(w||l[0])[1]}};
 return ctx}

export const RUNDEN=[['london','weiss'],['ital','weiss'],['caro','schwarz'],['slav','schwarz'],['ander','schwarz']];
// grund (SG.3 d, Test): statt der Merkfunktion ctx.grund, z. B. coachpartie.js grundBlasen mit gedachtem Index
export async function laufe({saat=7,grund=null}={}){const log=[],rng=zufall(saat);
 // zehn Coach-Runden: je System zwei (eine zweite über „Noch eine Runde“)
 for(const [sys] of RUNDEN){const q=await mitVorrat({baum,mensch,rechne:nie},{system:sys},lade),P=await Promise.all(Co.vorratIds({system:sys}).map(id=>lade(id).catch(()=>null)));
  const ctx=kontext(log,'coach:'+sys,zugWahl(P.filter(Boolean),rng,.25),rng,{runden:1,grund});
  await coachLauf(ctx,{system:sys},q,{rng,ende:12})}
 // fünf Sparrings: drei mit Weiß, zwei mit Schwarz; einzelne Züge falsch
 for(const [i,f] of ['weiss','schwarz','weiss','schwarz','weiss'].entries()){const Bt=baum[f],P=Bm.positionen(Bt);let n=0;
  const zug=fen=>{n++;const c=new Chess(fen);let soll=null;for(const [id,p] of P)if(epd(p.fen)==epd(fen)){soll=Bt.K[id].e?.m;break}
   if(!soll||rng()<.15){const m=c.moves().filter(x=>x!=soll);return m[Math.floor(rng()*m.length)]}return soll};
  const ctx={...kontext(log,'sparring:'+f+i,zug,rng,{grund}),stand:Ln.neuerStand(),kat:{nach:{zug:[]},karten:new Map},save(){}};
  await Bm.baumSparring(ctx,Bt,{rng})}
 // fünf Vertiefungen: die vier Einträge mit „Was der Gegner versuchen kann“, dazu „Vorteil auskosten“ bzw. „Fallen und Matts“ des ersten
 const E=Object.values(VT.e),wege=[[E[0],'versuch'],[E[1],'versuch'],[E[2],'versuch'],[E[3],'versuch'],[E[0],'auskosten'],[E[0],'fallen']];
 for(const [x,w] of wege.slice(0,5)){const W=Vt.daten(x),P=[await lade(Vt.vorratVon(x)).catch(()=>null)].filter(Boolean);
  const zug=zugWahl(P,rng,.3),ctx=kontext(log,'vertiefung:'+w+':'+x.zuege,f=>{const z=zug(f);return z},rng,{grund});
  await Vl.LAUF[w](ctx,x,{warte:()=>new Promise(r=>setImmediate(r)),vorrat:P[0]??null,rng})}
 return log}

if(import.meta.url==`file://${process.argv[1]}`){const {satzliste}=await import('../tools/ton-luecken.mjs'),{segments}=await import('../voice.js');
 const S=await satzliste(),L=await laufe(),fehlt=new Map;
 const {sentences}=await import('../voice.js');
 for(const x of L)if(x.v&&!segments(x.v,S.has))for(const s of sentences(x.v))if(!segments(s,S.has))fehlt.set(s,(fehlt.get(s)||'')+' '+x.wo.split(':')[0][0]);
 console.log(L.length,'Meldungen,',L.filter(x=>x.v).length,'gesprochen,',fehlt.size,'verschiedene ohne Bausteine');
 for(const [k,n] of fehlt)console.log(n,'|',k)}
