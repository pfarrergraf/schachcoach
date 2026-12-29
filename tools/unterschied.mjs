// RU.2: Gründe je Stellung des Repertoires -> unterschied.json (Bausteine, Verluste, Folgen) und unterschied-wert.json (Engine-Werte).
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/unterschied.mjs > log      (fortsetzbar: schon gerechnete Stellungen bleiben)
//   node tools/unterschied.mjs --texte                                          (nur Merkmal und jetzt neu, ohne Engine)
// Ablauf (docs/unterschied.md, Abschnitt Gründe):
// 1. Je Stellung mit eigenem Zug die Verwandten aus unterschied.js. Aufträge: der eigene Zug hier, der Zug jeder Verwandten hier
//    (dortHier, wenn legalHier) und der Zug von hier in der Verwandten (hierDort, wenn legalDort). Gleiche Aufträge (EPD + Von-Nach)
//    werden einmal gerechnet.
// 2. Wert eines Zugs = Stockfish auf der Stellung nach dem Zug (Tiefe TIEFE, eine Zeile, ein Faden je Prozess), Sicht der Seite am
//    Zug; Verlust = Wert nach dem fremden Zug minus Wert nach dem Repertoire-Zug (beides aus Sicht des Gegners).
// 3. Verlust unter AUCH_CP oder Zug in `ok`: 'a' (geht auch). Sonst die Folge mit widerlegung.js folge() ab der Stellung nach dem Zug,
//    rechne() aus denselben eingefrorenen Werten (eine Zeile je Stellung: „erzwungen“ ist dann ehrlich immer „beste Verteidigung“).
// 4. Merkmal und jetzt: Bausteine aus unterschied.js (am Brett geprüft), Merkmal ohne den eigenen Zug und sein Zielfeld.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as U from '../unterschied.js';import * as Wl from '../widerlegung.js';
import {de} from '../explain.js';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),G=U.GRUND,FAEDEN=16,PV=4,FLUSH=200;
const lies=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
const R=lies('repertoire.json'),BEGL=lies('begleiter.json'),WARUM=lies('warum.json');
const WD=path.join(ROOT,'unterschied-wert.json'),UD=path.join(ROOT,'unterschied.json'),nurTexte=process.argv.includes('--texte');
const W=fs.existsSync(WD)?JSON.parse(fs.readFileSync(WD,'utf8')).w:{};
const norm=s=>String(s).replace(/[+#!?]/g,'');
const nach=(fen,zt)=>Wl.zug(fen,zt);

// ---------- Werte
function schreibeWerte(){const k=Object.keys(W).sort();
 fs.writeFileSync(WD,'{"kopf":'+JSON.stringify({v:1,tiefe:G.TIEFE,zeilen:1,pv:PV,format:'EPD -> [cp aus Sicht der Seite am Zug, Tiefe, uci …]; Matt = ±(10000-10n); Endstellung: [cp, 0]'})+
  ',\n"w":{\n'+k.map(e=>JSON.stringify(e)+':'+JSON.stringify(W[e])).join(',\n')+'\n}}\n')}
// gespeicherter Wert als Zeilen für widerlegung.js
const zeilen=fen=>{const x=W[U.epd(fen)];return x&&x[1]>0?[{cp:x[0],depth:x[1],pv:x.slice(2)}]:null};
// Endstellung: kein Engine-Aufruf
function ende(fen){const c=new Chess(fen);if(c.isCheckmate())return[-10000,0];if(c.isGameOver())return[0,0];return null}
let P=null,neu=0;
// genau ein Pool: das Versprechen wird sofort gemerkt, sonst legt jeder gleichzeitige Aufruf einen eigenen Pool an
function engine(){return P??=(async()=>{if(!process.env.STOCKFISH)throw new Error('STOCKFISH=… setzen (natives Stockfish); der Zwischenspeicher des Repos wird nicht benutzt');
 const {pool,info}=await import('./engine.mjs');if(info().kind!='native')throw new Error('natives Stockfish nötig');return pool(FAEDEN,{threads:1,hash:64})})()}
const LAUF=new Map;
function wert(fen){const k=U.epd(fen);if(W[k])return Promise.resolve(W[k]);if(!LAUF.has(k))LAUF.set(k,rechneWert(fen,k).finally(()=>LAUF.delete(k)));return LAUF.get(k)}
async function rechneWert(fen,k){const e=ende(fen);if(e)return W[k]=e;
 const E=await engine(),[l]=await E.analyse(fen,{depth:G.TIEFE});if(!l||l.depth<G.TIEFE)throw new Error('Tiefe '+(l?.depth)+' in '+fen);
 W[k]=[l.cp,l.depth,...l.pv.slice(0,PV)];if(++neu%FLUSH==0){schreibeWerte();console.log('… neu gerechnet:',neu)}return W[k]}
const rechne=async fen=>{await wert(fen);return zeilen(fen)||[]};

// ---------- Aufträge
const BAEUME=['weiss','schwarz'].map(f=>Bm.baum(R,f));
// RU.8: Abdeckung je System aus dem vorhandenen unterschied.json als Tabelle (docs/unterschied.md), ohne Engine, schreibt nichts
if(process.argv.includes('--abdeckung')){const D=lies('unterschied.json'),SP=['Stellungen','Merkmal','jetzt','Verwandte','dortHier','hierDort','alle vier'];
 console.log('| Farbe | System | '+SP.join(' | ')+' |\n|---|---|'+SP.map(()=>'---:').join('|')+'|');
 for(const B of BAEUME){const t=new Map;
  for(const a of U.stellungen(B).liste){const k=a.sys==null?'(Grundstellung)':B.systeme[+a.sys]?.name??a.sys,E=D[B.farbe]?.[U.epd(a.fen)],z=t.get(k)||t.set(k,[0,0,0,0,0,0,0]).get(k);z[0]++;
   if(!E||E.z!=a.zt)continue;const dh=!!E.r?.some(r=>r[1]!=null),hd=!!E.r?.some(r=>r[2]!=null),f=[!!E.m,!!E.j?.length,!!E.r?.length,dh,hd];
   f.forEach((x,i)=>{if(x)z[i+1]++});if(f[0]&&f[1]&&dh&&hd)z[6]++}
  for(const [k,z] of t)console.log(`| ${B.farbe=='weiss'?'Weiß':'Schwarz'} | ${k} | ${z.join(' | ')} |`)}
 process.exit(0)}
const job=new Map;// epd|zt -> {fen, zt}
const auftrag=(fen,zt)=>{const k=U.epd(fen)+'|'+zt;if(!job.has(k))job.set(k,{fen,zt});return k};
const VERW=new Map;// farbe -> Map id -> verwandte
for(const B of BAEUME){const S=U.stellungen(B),M=U.alleVerwandte(B);VERW.set(B.farbe,M);
 for(const a of S.liste){auftrag(a.fen,a.zt);for(const v of M.get(a.id)){const d=S.ix.get(v.id);if(v.legalHier)auftrag(a.fen,d.zt);if(v.legalDort){auftrag(d.fen,a.zt);auftrag(d.fen,d.zt)}}}}
console.log('Aufträge:',job.size,'· schon gerechnet:',[...job.values()].filter(j=>W[U.epd(nach(j.fen,j.zt).after)]).length);

// Verlust des fremden Zugs zt in der Stellung s (vorbereitet, mit eigenem Repertoire-Zug s.zt) -> 'a' | [cp] | [cp, folge]
const FOLGE=new Map;
// `ok` steht in der SAN dieser Stellung: verglichen wird der Zug, wie er hier heißt (Bd3 hier ist dort vielleicht Bxd3)
async function grund(s,zt){
 const vr=await wert(nach(s.fen,s.zt).after),m=nach(s.fen,zt),vz=await wert(m.after),cp=vz[0]-vr[0];
 if(cp<G.AUCH_CP||s.ok.includes(norm(m.san)))return'a';
 const k=U.epd(s.fen)+'|'+zt;if(!FOLGE.has(k)){const F=await Wl.folge(m.after,rechne,{w0:Wl.lies(m.after,zeilen(m.after)||[])});
  FOLGE.set(k,F.fertig&&F.schritte.length?F.schritte.map(x=>x.uci).join(' '):null)}
 const f=FOLGE.get(k);return f?[cp,f]:[cp]}

const verraet=(text,a)=>{const z=norm(a.zug),ziel=a.zt.slice(2,4),t=text+' '+de(text);return t.includes(z)||t.includes(de(z))||t.includes(ziel)};
const person=t=>/(?<!\p{L})(Evans|Caro|Philidor|Morphy|Steinitz|Nimzowitsch|Aljechin|Capablanca|Lasker|Petrosjan|Karpow|Kasparow|Kasparov|Carlsen|Fischer|Anand|Kramnik)(?!\p{L})/u.test(t);
const passt=t=>typeof t=='string'&&t.length<=G.SATZ_MAX&&!person(t)&&!/\{\w+\}/.test(t);
// nächster eigener Zug im Repertoire (nach der häufigsten Antwort des Gegners)
function weiter(B,id){const n=B.K[id],g=n?.e?.n&&B.K[n.e.n];if(!g?.g?.length)return null;const best=[...g.g].filter(x=>x.n).sort((x,y)=>(y.a||0)-(x.a||0))[0];return best&&B.K[best.n]?.e?.m||null}

// Musterkarten je Stellung (Text x, dann Falle f)
const KARTE=new Map(BAEUME.map(B=>[B.farbe,new Map(B.muster.map(c=>[Bm.finde(B,c.pfad.split(' ')),[c.x,c.f].filter(Boolean)]).filter(([id])=>id))]));
async function main(){const out={v:1};
 // Engine zuerst (parallel über den Pool), dann Texte
 if(!nurTexte){
  await Promise.all([...job.values()].map(j=>wert(nach(j.fen,j.zt).after)));schreibeWerte();console.log('Werte fertig, neu:',neu);
  for(const B of BAEUME){const S=U.stellungen(B),M=VERW.get(B.farbe),T=[];
   for(const a of S.liste)for(const v of M.get(a.id)){const d=S.ix.get(v.id);
    if(v.legalHier)T.push(grund(a,d.zt));if(v.legalDort)T.push(grund(d,a.zt))}
   await Promise.all(T)}
  schreibeWerte();console.log('Folgen fertig:',FOLGE.size,'· neu gerechnet insgesamt:',neu)}
 const alt=fs.existsSync(UD)?JSON.parse(fs.readFileSync(UD,'utf8')):{};
 const z={stellungen:0,merkmal:0,jetzt:0,verwandte:0,dortHier:0,hierDort:0,beide:0,auch:0,kostet:0,folge:0,nicht:0};
 for(const B of BAEUME){const S=U.stellungen(B),M=VERW.get(B.farbe),o={};
  for(const a of S.liste){const k=U.kontext(B,a.id),e=U.epd(a.fen),E={z:a.zt};z.stellungen++;
   // Merkmal: begleiter.json (Gegnerplan) zuerst, dann sein letzter Zug; nie mit dem eigenen Zug oder seinem Zielfeld. RU.10: auf
   // Kartenstellungen nie ein Satz aus dem Kartentext (die Karte zeigt ihn schon, das Merkmal fehlte dort vor der Frage)
   const kt=KARTE.get(B.farbe).get(a.id)||[],bg=B.seite=='w'?BEGL.e?.[e]?.gegnerplan:null,texte=B.K[a.id].no?.p?[{q:'notiz',text:B.K[a.id].no.p}]:[];
   const m=U.merkmale(k,{begleiter:bg,texte}).find(b=>{const t=U.merkmalSatz(k,b);return passt(t)&&!verraet(t,a)&&!kt.some(x=>x.includes(t))});if(m){E.m=m;z.merkmal++}
   // jetzt: bis zu zwei Sätze; was der Zug tut, aus warum.json, wenn die Stellung dort steht (Bausteine werden neu geprüft)
   const wj=WARUM.e?.['z|'+e+'|'+a.zug]?.b?.filter(b=>U.pruefeJ(k,{t:'w',b:[b]})),J=U.jetztKandidaten(k,{weiter:weiter(B,a.id),w:wj?.length?wj:null});
   const feld=b=>b.t=='sicher'||b.t=='gedeckt',j=[];
   for(const b of J){if(j.length>=G.JETZT_MAX)break;if(feld(b)&&j.some(feld))continue;if(passt(U.jetztSatz(k,b)))j.push(b)}
   if(j.length){E.j=j;z.jetzt++}
   const r=[];let dh=0,hd=0;
   for(const v of M.get(a.id)){const d=S.ix.get(v.id);let x=null,y=null;
    if(nurTexte){const q=alt[B.farbe]?.[e]?.r?.find(t=>t[0]==d.zt);x=q?.[1]??null;y=q?.[2]??null}
    else{if(v.legalHier)x=await grund(a,d.zt);if(v.legalDort)y=await grund(d,a.zt);else{const n=U.nichtGrund(d.fen,a.zt,new Chess(a.fen).get(a.zt.slice(0,2)).type);y=n?['n',n]:['n']}}
    if(x!=null){dh++;z[x=='a'?'auch':'kostet']++;if(x[1])z.folge++}if(y!=null){hd++;if(y[0]=='n')z.nicht++;else{z[y=='a'?'auch':'kostet']++;if(y[1])z.folge++}}
    r.push([d.zt,x,y])}
   if(r.length){E.r=r;z.verwandte++}if(dh)z.dortHier++;if(hd)z.hierDort++;if(E.m&&E.j&&dh&&hd)z.beide++;
   o[e]=E}
  out[B.farbe]=o}
 (await P)?.close();
 fs.writeFileSync(UD,'{"v":1,\n'+BAEUME.map(B=>JSON.stringify(B.farbe)+':{\n'+Object.entries(out[B.farbe]).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}').join(',\n')+'\n}\n');
 console.log('Abdeckung',JSON.stringify(z));console.log('unterschied.json',fs.statSync(UD).size,'Bytes · unterschied-wert.json',fs.existsSync(WD)?fs.statSync(WD).size:0,'Bytes')}
await main();
