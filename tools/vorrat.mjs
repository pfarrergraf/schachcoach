// Vorrat (TASKS.md, Abschnitt VR; Format im Kopf von vorrat.js, Beschreibung docs/vorrat.md).
//   node tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M]
//     zählt den Baum ohne Engine (human.json, elite.json, book.json, repertoire.json, traps.json) und schätzt
//     Stellungen, Rechenzeit und Dateigröße. --zeit N rechnet N Stichproben mit Tiefe 24 und drei Varianten,
//     --tief M davon M mit Tiefe 30 (nice -n 15 und STOCKFISH=$HOME/.local/bin/stockfish setzen, 16 Fäden).
//   node tools/vorrat.mjs rechnen <system> [--grenze PLY]
//     rechnet den Baum (Zwischenstand <system>.jsonl, fortsetzbar, Sperrdatei <system>.lock). Start im Hintergrund:
//     setsid nohup nice -n 15 env STOCKFISH=$HOME/.local/bin/stockfish node tools/vorrat.mjs rechnen london \
//       >> $HOME/.cache/schachcoach-vorrat/london.log 2>&1 < /dev/null &
//   node tools/vorrat.mjs packen <system>
//     schreibt vorrat/<system>.json aus dem Zwischenstand (auch während des Laufs: Teilbaum) und misst gzip und Abdeckung.
//   node tools/vorrat.mjs folgen <system|alle>
//     schreibt vorrat/<system>-folgen.json (VR.4, fertige Folgen im Format von folgen.js) nur aus dem Paket, ohne Engine.
//   node tools/vorrat.mjs pruefen [system|alle]
//     Wächter ohne Rechnung (pruefe) und Abweichungen zum Repertoire (abweichungen, für die Spur bt).
// Zwischenstände liegen außerhalb des Repositorys unter $HOME/.cache/schachcoach-vorrat.
import fs from 'fs';import os from 'os';import crypto from 'crypto';import path from 'path';import zlib from 'zlib';import {fileURLToPath} from 'url';
import {Chess} from '../chess.js';import {epd,K,folge,art,V,weiter as weiterVon,folgezug as folgezugVon} from '../vorrat.js';
import {ergebnis,bausteine,wort,K as WK,satz as wlSatz,stillSatz,haengt,MERK as WMERK,FEST as WF} from '../widerlegung.js';import {KARTE} from '../saetze.js';import {PERSON,NAMEN} from '../warum.js';
import {de} from '../explain.js';import {nullzug} from '../begleiter.js';import {artikel,FEST as VF} from '../vertiefung.js';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),J=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
export const CACHE=path.join(os.homedir(),'.cache','schachcoach-vorrat');
export const TIEFE=24,TIEF=30,MULTI=3,MAXPLY=28,ENTSCHIEDEN=300,FADEN=16,PROZESSE=4;
// Systeme in der Reihenfolge von TASKS.md (VR.2, VR.3). vor = feste Züge ab der Grundstellung, danach verzweigt der Baum.
// fest = so viele eigene Züge nach `vor` müssen dem Repertoire folgen, damit eine Falle zum System gehört.
// gruppe = Gruppe der Lektionen (lessons.js), unter der die fertigen Folgen (VR.4) stehen.
// teil = System in repertoire.json (Feld s der Knoten) ohne feste Startzüge: an der Wurzel nur dessen Züge (hVon).
export const SYSTEME={
 london:{name:'Londoner System',seite:'w',rep:'weiss',vor:'',fest:2,erst:'d4',gruppe:'Londoner System (Weiß)'},
 caro:{name:'Caro-Kann',seite:'b',rep:'schwarz',vor:'e4',fest:1,gruppe:'Caro-Kann (Schwarz)'},
 slaw:{name:'Slawisch',seite:'b',rep:'schwarz',vor:'d4 d5 c4',fest:1,gruppe:'Slawisch (Schwarz)'},
 ital:{name:'Italienisch',seite:'w',rep:'weiss',vor:'e4 e5 Nf3 Nc6',fest:1,gruppe:'Italienisch und Evans-Gambit (Weiß)'},
 ander:{name:'Gegen Nebenzüge (1.c4, 1.Sf3 …)',seite:'b',rep:'schwarz',vor:'',teil:'ander',fest:1,gruppe:'Übergänge (Schwarz)'},
};
const start=S=>{const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);return c};
// EPD der Wurzel eines Teilsystems (sonst null)
export const wurzelVon=id=>SYSTEME[id]?.teil?epd(start(SYSTEME[id]).fen()):null;
// human.json, wie der Baum eines Systems es sieht. Teilsystem: human.json kennt an der Grundstellung nur die vier
// häufigsten Züge; dort stehen stattdessen die Züge, deren Knoten in repertoire.json zum System gehören, mit der Zahl der
// Partien nach dem Zug (human.json) und dem Anteil an allen Partien des Systems. Sonst human.json unverändert.
const hSicht=new WeakMap;
export function hVon(id,D){const S=SYSTEME[id];if(!S?.teil)return D.H;let G=hSicht.get(D.H);if(!G)hSicht.set(D.H,G=new Map);if(G.has(id))return G.get(id);
 const R=D.R[S.rep],i=R.systeme.findIndex(s=>s.id==S.teil),w=R.k[R.wurzel],c=start(S),L=[];
 for(const x of [w.e,...(w.a||[]),...(w.g||[])])if(x&&R.k[x.n]?.s===i){const d=new Chess(c.fen());if(!d.move(x.m))continue;const n=D.H[epd(d.fen())]?.[0];if(n)L.push([x.m,n])}
 const N=L.reduce((a,[,n])=>a+n,0),H=Object.create(D.H);H[epd(c.fen())]=[N,L.sort((a,b)=>b[1]-a[1]).map(([m,n])=>[m,+(n/N).toFixed(4)])];G.set(id,H);return H}

// Repertoire als Abbildung EPD -> eigener Zug (repertoire.json, Graph k ab wurzel)
export function repertoire(R){const M=new Map,seen=new Set;
 const lauf=(id,c)=>{if(seen.has(id+'|'+epd(c.fen())))return;seen.add(id+'|'+epd(c.fen()));const x=R.k[id];if(!x)return;
  if(x.e){if(!M.has(epd(c.fen())))M.set(epd(c.fen()),x.e.m);for(const a of[x.e,...(x.a||[])]){const d=new Chess(c.fen());if(d.move(a.m)&&a.n)lauf(a.n,d)}}
  for(const g of x.g||[]){const d=new Chess(c.fen());if(d.move(g.m)&&g.n)lauf(g.n,d)}};
 lauf(R.wurzel,new Chess);return M}

const top=(o,f)=>Object.entries(o||{}).sort((a,b)=>f(b[1])-f(a[1]))[0]?.[0];
// Zugfolgen einer Lektion (lessons/ANLEITUNG.md): Hauptlinie, je falscher Zug (`w`) Präfix + Zug + Strafe, je `alt`
// Präfix bis Halbzug `at` + Nebenlinie (mit deren `w`). -> [[SAN]], je Linie `ab` = Index des falschen Zugs (sonst Länge)
const zugVon=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
export function lektionsLinien(L){const aus=[];
 const mit=(l,ab)=>Object.assign(l,{ab}),linie=(items,pre)=>{const z=items.map(zugVon);aus.push(mit([...pre,...z],pre.length+z.length));
  items.forEach((x,i)=>{for(const [m,v] of Object.entries(x?.w||{}))aus.push(mit([...pre,...z.slice(0,i),m,...folge(Array.isArray(v)?v[1]:'')],pre.length+i))})};
 linie(L.line,[]);const main=L.line.map(zugVon);
 for(const a of Array.isArray(L.alt)?L.alt:L.alt?[L.alt]:[])linie(a.line,main.slice(0,a.at));
 return aus.filter(l=>{const c=new Chess;try{for(const m of l)if(!c.move(m))return false;return true}catch{return false}})}

// Fallen eines Systems: traps.json und Lektionen außer `main` (D.L, Hauptlinie), wenn die Linie mit `vor` beginnt und
// die ersten `fest` eigenen Züge danach dem Repertoire folgen. -> {fallen:[Name], zwang: Map EPD -> Map SAN -> Name der Falle ('' vor dem Fallenzug)}
export function zwangslinien(id,D,rep=repertoire(D.R[SYSTEME[id].rep])){const S=SYSTEME[id],v=S.vor?S.vor.split(' '):[],w0=wurzelVon(id);
 const erste=w0&&new Set(hVon(id,D)[w0][1].map(([m])=>m)),passt=z=>{const c=new Chess;
  if(v.some((m,i)=>z[i]!=m)||erste&&!erste.has(z[v.length]))return false;let eig=0;for(let i=0;i<z.length;i++){const am=c.turn();
   if(i>=v.length&&am==S.seite&&eig<S.fest){const r=rep.get(epd(c.fen()));if(r&&r!=z[i])return false;if(!r&&S.erst&&i==0&&z[i]!=S.erst)return false;eig++}
   try{if(!c.move(z[i]))return false}catch{return false}}return true},T=D.T.filter(t=>passt(t.line.split(' ')));
 const zwang=new Map,add=(l,name,ab)=>{const c=new Chess;for(const [i,m] of l.entries()){const e=epd(c.fen());if(!zwang.has(e))zwang.set(e,new Map);
  if(!zwang.get(e).get(m))zwang.get(e).set(m,i>=ab?name:'');try{if(!c.move(m))break}catch{break}}};
 for(const t of T){const l=t.line.split(' ');add([...l,t.bad,t.punish],t.name,l.length)}
 const lek=(D.L||[]).filter(l=>l.kind!='main'&&passt(lektionsLinien(l)[0]||[]));
 for(const l of lek)for(const z of lektionsLinien(l))add(z,l.title,z.ab);
 return{fallen:[...T.map(t=>t.name),...lek.map(l=>l.title)],zwang}}

// Baum ohne Engine ablaufen. Eigene Stellung: Repertoirezug, sonst book.json, elite.json, human.json (Ersatz für den
// besten Zug). Gegner: Züge ab 2 % (human.json), dazu der häufigste Großmeisterzug als Ersatz für die beste Verteidigung,
// dazu die Fallenlinien. Ohne Daten vor Zug 14 läuft eine Linie mit je einem Zug weiter (gezählt, nicht gespielt).
export function zaehle(id,D,{maxply}={}){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),k=new Map,MP=maxply||S.maxply||MAXPLY,w0=wurzelVon(id);let rest=0,restNodes=[];
 const H=hVon(id,D),El=D.E,B=D.B;
 const eigeneZuege=(c,e)=>{const m=rep.get(e)||top(B[e],v=>v[0])||El[e]?.[1]?.[0]?.[0]||H[e]?.[1]?.[0]?.[0];return m?[m]:[]};
 const {fallen,zwang}=zwangslinien(id,D,rep);
 const lauf=(c,ply)=>{const e=epd(c.fen());if(k.has(e))return;const eigen=c.turn()==S.seite,h=H[e];
  const node={ply,eigen,p:h?.[0]||0,z:[],extra:0,falle:zwang.has(e)};k.set(e,node);if(ply>=MP||c.isGameOver())return;
  let z;if(eigen){z=eigeneZuege(c,e);node.extra=(h?.[1]||[]).filter(([m,a])=>a>=K.ANTEIL_MIN&&!z.includes(m)).length}
  else{z=(h?.[1]||[]).filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m);const g=El[e]?.[1]?.[0]?.[0]||(h?null:top(B[e],v=>v[0]));if(g&&!z.includes(g)&&e!==w0)z.push(g)}
  for(const m of zwang.get(e)?.keys()||[])if(!z.includes(m))z.push(m);
  if(!z.length){rest+=MP-ply;restNodes.push(e);return}
  for(const m of z){const d=new Chess(c.fen());if(!d.move(m))continue;node.z.push(m);lauf(d,ply+1)}};
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);lauf(c,c.history().length);
 return{id,k,rest,restNodes,fallen,maxply:MP}}

// Ersatzpaket mit der gezählten Form, um die ausgelieferte Größe (gzip) zu schätzen: je eigener Stellung drei Varianten
// plus die häufigen Züge, je nicht weiterverfolgtem Zug eine Folge von acht Halbzügen, Gründe ab „ungenau“. Linien ohne
// Daten laufen als Zufallsfolge bis Zug 14 weiter (eigene Stellung drei Züge, Gegner nur die beste Verteidigung).
export function ersatz(Z,D){let n=7;const rnd=()=>(n=(n*1103515245+12345)%2147483648)/2147483648,k={},pick=L=>L[Math.floor(rnd()*L.length)];
 const folge=fen=>{const c=new Chess(fen),f=[];for(let i=0;i<8;i++){const L=c.moves();if(!L.length)break;const m=pick(L);f.push(m);c.move(m)}return f.join(' ')};
 const satz=m=>pick(['Danach hängt der Bauer auf '+m.slice(-2)+'.','Der Zug '+m+' lässt das Feld '+pick([...'abcdefgh'])+pick([...'12345678'])+' ohne Schutz.','Nach '+m+' fehlt dir ein Tempo für die Entwicklung.']);
 const art=d=>d<=0?'b':d<15?'g':d<50?'s':d<150?'u':'f';
 const knoten=(e,eigen,weiter,extra,p,h)=>{const c=new Chess(e+' 0 1'),L=c.moves(),z=[],zz=[...new Set([...weiter,...(h||[]).filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m)])];
  if(eigen)for(const m of L){if(zz.length>=MULTI+extra)break;if(!zz.includes(m))zz.push(m)}
  for(const m of zz){if(!L.includes(m))continue;const d=new Chess(c.fen());d.move(m);const hm=(h||[]).find(y=>y[0]==m),dd=z.length?Math.floor(rnd()*200):0,o={m,k:art(dd),d:dd,t:TIEFE};
   if(hm){o.a=hm[1];o.n=Math.round(hm[1]*p)}if(!weiter.includes(m))o.f=folge(d.fen());if(dd>=50)o.r=satz(m);z.push(o)}
  k[e]={e:[Math.floor(rnd()*200)-100,TIEFE],...(p?{p}:{}),z}};
 for(const [e,x] of Z.k)knoten(e,x.eigen,x.z,x.extra,x.p,D.H[e]?.[1]);
 for(const e0 of Z.restNodes){const c=new Chess(e0+' 0 1');for(let i=Z.k.get(e0).ply;i<Z.maxply;i++){const L=c.moves();if(!L.length)break;const m=pick(L);c.move(m);
  const e=epd(c.fen());if(k[e]||i+1>=Z.maxply)continue;const nx=c.moves();if(!nx.length)break;knoten(e,c.turn()==SYSTEME[Z.id].seite,[pick(nx)],0,0,null)}}
 const s=JSON.stringify({v:1,id:Z.id,k});return{stellungen:Object.keys(k).length,roh:s.length,gzip:zlib.gzipSync(s,{level:9}).length}}

// ---- Rechnen (VR.2, VR.3) in zwei Stufen ----
// Zwischenstand: $CACHE/<id>.jsonl, je fertige Stellung eine Zeile, roh wie die Engine sie liefert (packen rechnet um):
//   {v, e: EPD, ply, t: Tiefe, multi, l:[{cp, pv:[uci], depth}], x?:{SAN:{cp, pv, depth}}}
//   cp in l aus Sicht der Seite am Zug; x = häufige eigene Züge außerhalb der drei Varianten, gerechnet in der Stellung
//   nach dem Zug (Tiefe t-1), cp also aus Sicht des Gegners.
// Baum: eigene Stellung folgt dem Repertoirezug, sonst dem besten Zug; Gegner mit allen Zügen ab 2 % (human.json) und der
// besten Verteidigung. Fallen- und Lektionslinien laufen immer bis zu ihrem Ende. Sonst endet eine Linie ab ±ENTSCHIEDEN
// (eigene Sicht) und bei Halbzug MAXPLY.
// Reihenfolge nach Erreichenswahrscheinlichkeit p (Produkt der Anteile; eigener Zug 1; beste Verteidigung mindestens 2 %;
// ohne Statistik trägt der Zug des Baums alles weiter). Stellungen unter `min` entfallen, Fallenlinien nie.
// Stufe 1: Tiefe 20, Schlüsselstellen 24; Stufe 2: 24 und 30. Schlüssel: Fallenlinien, Hauptlinie (Repertoirezug und
// häufigster Gegnerzug), p ab HOCH. Ein knapper Abstand ist kein Grund für mehr Tiefe: dann heißt es „gleich gut“.
export const RV=1,STUFEN={1:{basis:20,schluessel:24},2:{basis:24,schluessel:30}},HOCH=.01;
// Je EPD die tiefste Zeile (bei gleicher Tiefe die letzte)
export function lies(datei){const M=new Map;if(!fs.existsSync(datei))return M;
 for(const z of fs.readFileSync(datei,'utf8').split('\n')){if(!z.trim())continue;let r;try{r=JSON.parse(z)}catch{continue}// abgebrochene letzte Zeile
  if(r?.v===RV&&r.multi===MULTI&&r.e&&Array.isArray(r.l)&&!(M.get(r.e)?.t>r.t))M.set(r.e,r)}return M}

// Sperrdatei mit PID: false, wenn ein anderer lebender Prozess sie hält; sonst übernehmen
const lebt=pid=>{try{process.kill(pid,0);return true}catch(x){return x.code=='EPERM'}};
export function sperre(datei,pid=process.pid){try{const alt=+fs.readFileSync(datei,'utf8').trim();if(alt&&alt!=pid&&lebt(alt))return false}catch{}
 fs.mkdirSync(path.dirname(datei),{recursive:true});fs.writeFileSync(datei,String(pid));return true}
export const entsperre=(datei,pid=process.pid)=>{try{if(+fs.readFileSync(datei,'utf8').trim()==pid)fs.unlinkSync(datei)}catch{}};

// Reine Hilfen über chess.js, gemerkt (packen baut den Baum bei der Suche nach der Schwelle mehrfach; ohne Merken 90 s je Lauf)
const merke=(f,max=4e5)=>{const C=new Map;return(...a)=>{const k=a.join('|');if(C.has(k))return C.get(k);if(C.size>=max)C.clear();const v=f(...a);C.set(k,v);return v}};
const sanVon=merke((fen,uci)=>{try{const c=new Chess(fen);return c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]})?.san||null}catch{return null}});
const nach=merke((fen,m)=>{try{const c=new Chess(fen);return c.move(m)?c.fen():null}catch{return null}});
const vorbei=merke(fen=>new Chess(fen).isGameOver());

// Kontext für kinder, gewichte und stelle: Repertoire, human.json aus Sicht des Systems (hVon), Fallen, Wurzel, letzter Halbzug
export const kontext=(id,D,rep=repertoire(D.R[SYSTEME[id].rep]),zwang=zwangslinien(id,D,rep).zwang)=>({S:SYSTEME[id],rep,H:hVon(id,D),zwang,wurzel:wurzelVon(id),maxply:SYSTEME[id].maxply||MAXPLY});
// Züge, mit denen der Baum nach einer gerechneten Stellung weitergeht (rein; Tests ohne Engine)
export function kinder(fen,r,{S,rep,H,zwang,ply,maxply=MAXPLY,wurzel=null}){const e=epd(fen),eigen=fen.split(' ')[1]==S.seite,z=[...(zwang.get(e)?.keys()||[])];
 if(vorbei(fen)||!r.l.length)return z;
 const cp=r.l[0].cp,v=eigen?cp:-cp;if(ply>=maxply||Math.abs(v)>=ENTSCHIEDEN)return z;
 const best=sanVon(fen,r.l[0].pv[0]),L=eigen?[rep.get(e)||best]:[...(H[e]?.[1]||[]).filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m),best];
 for(const m of L)if(m&&!z.includes(m)&&!(e===wurzel&&!H[e][1].some(y=>y[0]==m)))z.push(m);return z}// Teilsystem: an der Wurzel nur seine Züge

// Gewicht je Kind (Anteil der Partien, die von hier aus dorthin gehen) und ob es auf der Hauptlinie liegt (rein).
// Eigener Zug 1. Gegner: Anteil aus human.json, die beste Verteidigung mindestens ANTEIL_MIN; ohne Statistik trägt der
// beste Zug alles. Fallenzüge ihren Anteil, mindestens 0 (sie entfallen nie). Hauptlinie: eigener Zug des Baums,
// beim Gegner der häufigste Zug, ohne Statistik der beste.
export function gewichte(fen,r,L,{S,rep,H}){const e=epd(fen),eigen=fen.split(' ')[1]==S.seite,h=H[e]?.[1]||[],best=r.l[0]&&sanVon(fen,r.l[0].pv[0]);
 const statistik=h.some(([,a])=>a>=K.ANTEIL_MIN),haupt=eigen?(rep.get(e)||best):statistik?h[0][0]:best;
 return L.map(m=>{const a=h.find(y=>y[0]==m)?.[1]||0;
  const w=eigen?(m==(rep.get(e)||best)?1:0):!statistik?(m==best?1:0):a>=K.ANTEIL_MIN?a:m==best?Math.max(a,K.ANTEIL_MIN):a;
  return{m,w,haupt:m==haupt}})}

// Eine Stellung rechnen: Tiefe `tiefe` mit MULTI Varianten, dazu häufige eigene Züge außerhalb der Varianten, die nicht
// ohnehin als Kind gerechnet werden (Tiefe tiefe-1)
export async function stelle(E,fen,{S,rep,H,zwang},tiefe=STUFEN[1].basis){const e=epd(fen),eigen=fen.split(' ')[1]==S.seite;
 const l=await E.analyse(fen,{depth:tiefe,multi:MULTI});
 const r={v:RV,e,t:tiefe,multi:MULTI,l:l.map(({cp,pv,depth})=>({cp,pv:pv.slice(0,16),depth}))};
 if(eigen){const pv=new Set(r.l.map(x=>sanVon(fen,x.pv[0]))),kind=new Set([rep.get(e),...(zwang.get(e)?.keys()||[])]),x={};
  for(const [m,a] of H[e]?.[1]||[])if(a>=K.ANTEIL_MIN&&!pv.has(m)&&!kind.has(m)){const f=nach(fen,m);if(!f)continue;
   const y=(await E.analyse(f,{depth:tiefe-1,multi:1}))[0];if(y)x[m]={cp:y.cp,pv:y.pv.slice(0,16),depth:y.depth}}
  if(Object.keys(x).length)r.x=x}
 return r}

// Baum rechnen, wahrscheinlichste Stellungen zuerst. E: Engine (analyse, size), datei: Zwischenstand. Eine Stellung mit
// gespeicherter Zeile ab der nötigen Tiefe wird nicht neu gerechnet (tiefere Werte aus früheren Läufen gelten weiter).
// min: Stellungen mit kleinerem p entfallen (Fallenlinien nie); bis: Zeitpunkt (ms), danach keine neue Stellung mehr.
// -> {stellungen (gerechnet oder übernommen), neu, ausgelassen (unter min), schwelle (kleinstes p im Baum), zeit (true: bis erreicht)}
export async function rechne(id,D,{E,datei,maxply,stufe=1,min=0,bis=Infinity,log=()=>{}}){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),{zwang}=zwangslinien(id,D,rep),ctx=kontext(id,D,rep,zwang);maxply||=ctx.maxply;
 const {basis,schluessel}=STUFEN[stufe],fertig=lies(datei),t0=Date.now(),offen=new Map,fertigJetzt=new Set,heap=[];
 let neu=0,ausgelassen=0,schwelle=1,zeit=false,aktiv=0,warten=[],zuletzt=0;
 // Max-Heap über [Rang, EPD]; Fallenlinien zuerst (Rang 2 + p), veraltete Einträge werden beim Ziehen übersprungen
 const rang=x=>(x.falle?2:0)+x.p,hoch=(i,j)=>heap[i][0]>heap[j][0]||heap[i][0]==heap[j][0]&&heap[i][1]<heap[j][1];
 const push=x=>{heap.push([rang(x),x.e]);let i=heap.length-1;while(i&&hoch(i,(i-1)>>1)){[heap[i],heap[(i-1)>>1]]=[heap[(i-1)>>1],heap[i]];i=(i-1)>>1}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&hoch(l,m))m=l;if(r<heap.length&&hoch(r,m))m=r;if(m==i)break;[heap[i],heap[m]]=[heap[m],heap[i]];i=m}}return top};
 const neuOffen=(fen,p,ply,falle,haupt)=>{const e=epd(fen);if(fertigJetzt.has(e))return;const x=offen.get(e);
  if(x){x.p+=p;x.ply=Math.min(x.ply,ply);x.falle||=falle;x.haupt||=haupt;push(x);return}
  if(!falle&&p<min){ausgelassen++;return}const y={e,fen,p,ply,falle,haupt};offen.set(e,y);push(y)};
 const nimm=()=>{while(heap.length){const [rg,e]=pop(),x=offen.get(e);if(x&&rang(x)==rg){offen.delete(e);fertigJetzt.add(e);return x}}return null};
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);
 fs.mkdirSync(path.dirname(datei),{recursive:true});neuOffen(c.fen(),1,c.history().length,zwang.has(epd(c.fen())),true);
 const bearbeite=async x=>{const soll=x.falle||x.haupt||x.p>=HOCH?schluessel:basis;let r=fertig.get(x.e);
  if(!r||r.t<soll){r={...await stelle(E,x.fen,ctx,soll),ply:x.ply};fs.appendFileSync(datei,JSON.stringify(r)+'\n');fertig.set(x.e,r);neu++}
  if(!x.falle)schwelle=Math.min(schwelle,x.p);
  const L=kinder(x.fen,r,{...ctx,ply:x.ply,maxply});
  for(const {m,w,haupt} of gewichte(x.fen,r,L,ctx)){const f=nach(x.fen,m);if(!f)continue;const fa=zwang.get(x.e)?.has(m)||false;
   if(w>0||fa)neuOffen(f,x.p*w,x.ply+1,fa,x.haupt&&haupt)}
  if(Date.now()-zuletzt>6e4){zuletzt=Date.now();log(`${fertigJetzt.size} Stellungen, neu gerechnet ${neu}, offen ${offen.size}, p bis ${schwelle.toExponential(2)}, ${((Date.now()-t0)/6e4).toFixed(1)} min`)}};
 const arbeiter=async()=>{for(;;){if(Date.now()>=bis){zeit=true;return}const x=nimm();
  if(!x){if(!aktiv)return;await new Promise(ok=>warten.push(ok));continue}
  aktiv++;try{await bearbeite(x)}finally{aktiv--;warten.splice(0).forEach(ok=>ok())}}};
 await Promise.all(Array.from({length:E.size||4},arbeiter));
 return{stellungen:fertigJetzt.size,neu,ausgelassen,offen:offen.size,schwelle,zeit}}

// ---- Packen (VR.2, VR.3): Paket vorrat/<id>.json aus dem Zwischenstand (Format: Kopf von vorrat.js) ----
// Baum wie beim Rechnen; Stellungen ohne Rechnung fehlen (ein Paket aus einem laufenden Lauf ist ein Teilbaum).
// Zug-Werte: Varianten aus der Stellung selbst; Züge im Baum außerhalb der Varianten aus dem Kind (Tiefe des Kinds);
// häufige eigene Züge aus x. `f` fehlt, wenn das Kind im Paket steht (dann gilt weg()). Folgen höchstens FOLGE Halbzüge.
export const FOLGE=8;
const sanFolgeRoh=merke((fen,pv)=>{const c=new Chess(fen),f=[];for(const u of pv.split(',')){if(f.length>=FOLGE||!u)break;try{const m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!m)break;f.push(m.san)}catch{break}}return f.join(' ')});
const sanFolge=(fen,pv)=>{const s=sanFolgeRoh(fen,pv.slice(0,FOLGE).join(','));return s?s.split(' '):[]};
// luecken (Liste, wird gefüllt): Repertoirezüge, die der Baum spielen würde, deren Folgestellung aber nicht gerechnet ist
// ({e, m}); am Halbzug-Ende und ab ±ENTSCHIEDEN fehlt nichts. Kopf `rep`: Prüfsumme (repPruef) und Zahl der Lücken.
export function packe(id,D,M,{erzeugt=new Date().toISOString().slice(0,10),luecken=[],schwelle=0}={}){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),{zwang}=zwangslinien(id,D,rep),ctx=kontext(id,D,rep,zwang);
 const namen=new Map(Object.entries(D.O||{})),fens=new Map,ply=new Map,pk=new Map,gekuerzt=new Map;
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);let ebene=[c.fen()],p0=c.history().length;fens.set(epd(c.fen()),c.fen());ply.set(epd(c.fen()),p0);pk.set(epd(c.fen()),1);
 const kids=new Map;// EPD -> [[SAN, Kind-EPD]]
 while(ebene.length){const nx=[];for(const fen of ebene){const e=epd(fen),r=M.get(e);if(!r)continue;const L=[],eigen=fen.split(' ')[1]==S.seite,pe=pk.get(e)||0;
   const K2=kinder(fen,r,{...ctx,ply:ply.get(e)}),W=new Map(gewichte(fen,r,K2,ctx).map(g=>[g.m,g.w]));
   for(const m of K2){const f=nach(fen,m);if(!f)continue;const k=epd(f),fa=zwang.get(e)?.has(m),pz=pe*(W.get(m)||0);
    if(!M.has(k)){if(eigen&&rep.get(e)==m)luecken.push({e,m});continue}
    // seltene Gegnerzüge: Zug bleibt in z (Wert und Folge aus dem Kind), nur der Teilbaum dahinter entfällt
    if(!eigen&&!fa&&!fens.has(k)&&pz<schwelle){if(!gekuerzt.has(e))gekuerzt.set(e,new Map);gekuerzt.get(e).set(m,k);continue}
    L.push([m,k]);
    if(!fens.has(k)){fens.set(k,f);ply.set(k,ply.get(e)+1);nx.push(f)}if(ply.get(k)>ply.get(e))pk.set(k,(pk.get(k)||0)+pz)}kids.set(e,L)}ebene=nx;p0++}
 const k={};
 for(const [e,fen] of fens){const r=M.get(e);if(!r)continue;const eigen=fen.split(' ')[1]==S.seite,best=r.l[0]?.cp??0,h=ctx.H[e],p=h?.[0]||0,z=[],im=new Map(kids.get(e)||[]);
  const add=(m,cp,t,pv)=>{if(z.some(y=>y.m==m))return;const d=Math.max(0,best-cp),o={m,k:z.length?(art(d)=='b'?'g':art(d)):'b',d,t};
   const hm=h?.[1]?.find(y=>y[0]==m);if(hm){o.a=hm[1];o.n=Math.round(hm[1]*p)}
   const f=nach(fen,m);if(!im.has(m)&&pv){const s=sanFolge(f,pv);if(s.length)o.f=s.join(' ')}
   const fa=zwang.get(e)?.get(m);if(fa)o.fa=fa;if(eigen&&rep.get(e)==m)o.rep=1;z.push(o)};
  for(const x of r.l){const m=sanVon(fen,x.pv[0]);if(m)add(m,x.cp,r.t,x.pv.slice(1))}
  for(const [m,kk] of im){const y=M.get(kk);if(y?.l[0])add(m,-y.l[0].cp,y.t,null)}
  for(const [m,kk] of gekuerzt.get(e)||[]){const y=M.get(kk);if(!y?.l[0])continue;add(m,-y.l[0].cp,y.t,fens.has(kk)?null:y.l[0].pv);
   const o=z.find(w=>w.m==m);if(!o.f&&!fens.has(kk)){const s=sanFolge(nach(fen,m),y.l[0].pv);if(s.length)o.f=s.join(' ')}}
  for(const [m,y] of Object.entries(r.x||{}))add(m,-y.cp,y.depth,y.pv);
  const v=eigen?best:-best,n=namen.get(e);k[e]={...(n?{n}:{}),e:[v,r.t],...(p?{p}:{}),z}}
 const T=[...fens.keys()].map(e=>M.get(e)?.t).filter(Boolean);
 const P={v:V,id,name:S.name,seite:S.seite,erzeugt,sf:{tiefe:T.length?Math.min(...T):0,schluessel:T.length?Math.max(...T):0,multi:MULTI},k};
 P.rep={...repPruef(P,rep),offen:luecken.length};
 if(schwelle>0)P.kurz={p:schwelle,zuege:[...gekuerzt.values()].reduce((n,x)=>n+x.size,0)};return P}

// ---- Wächter (VR.5): prüft ein Paket ohne Rechnung ----
// Prüfsumme der Repertoireseite, soweit das Paket von ihr abhängt: je eigene Stellung im Paket mit Repertoirezug die
// Zeile „EPD Zug“, sortiert, SHA-256 (16 Zeichen). Texte, Muster und andere Systeme in repertoire.json zählen nicht.
export function repPruef(P,rep){const L=Object.keys(P.k).filter(e=>e.split(' ')[1]==P.seite&&rep.has(e)).map(e=>e+' '+rep.get(e)).sort();
 return{n:L.length,pruef:crypto.createHash('sha256').update(L.join('\n')).digest('hex').slice(0,16)}}
// -> Liste der Befunde (leer = in Ordnung): Format, legale Züge und Folgen, jeder Wert mit Tiefe, Art passt zum Abstand,
// Anteil, Partien und p wie in human.json, rep:1 genau am Repertoirezug, Prüfsumme und Tiefen im Kopf.
const repVon=new WeakMap,repGemerkt=R=>{if(!repVon.has(R))repVon.set(R,repertoire(R));return repVon.get(R)};
export function pruefe(P,D){const S=SYSTEME[P.id],aus=[],rep=S?repGemerkt(D.R[S.rep]):new Map,T=[],tief=t=>Number.isInteger(t)&&t>0,HS=S?hVon(P.id,D):D.H;
 if(!S)return['unbekanntes System '+P.id];if(P.v!==V||P.seite!==S.seite)aus.push('Kopf: v oder seite falsch');
 for(const [e,x] of Object.entries(P.k)){const c=(()=>{try{return new Chess(e+' 0 1')}catch{return null}})(),h=HS[e],eigen=e.split(' ')[1]==P.seite,w=e+':';
  if(!c||epd(c.fen())!=e){aus.push(w+' keine gültige EPD');continue}
  if(!Array.isArray(x.e)||!Number.isFinite(x.e[0])||!tief(x.e[1]))aus.push(w+' Bewertung ohne Tiefe');else T.push(x.e[1]);
  if((x.p||0)!==(h?.[0]||0))aus.push(w+' p '+x.p+' statt '+(h?.[0]||0)+' (human.json)');
  if(x.z.length&&(x.z[0].k!='b'||x.z[0].d!==0))aus.push(w+' erster Zug nicht der beste');
  for(const [i,z] of x.z.entries()){const v=w+' '+z.m+':',d=new Chess(c.fen());let ok=false;try{ok=!!d.move(z.m)}catch{}
   if(!ok){aus.push(v+' nicht legal');continue}if(!tief(z.t))aus.push(v+' Wert ohne Tiefe');
   if(!Number.isFinite(z.d)||z.d<0)aus.push(v+' Abstand fehlt');else if(i&&z.k!=(art(z.d)=='b'?'g':art(z.d)))aus.push(v+' Art '+z.k+' passt nicht zu Abstand '+z.d);
   const hm=h?.[1]?.find(y=>y[0]==z.m);
   if(z.a!==undefined||z.n!==undefined){if(!hm||z.a!==hm[1]||z.n!==Math.round(hm[1]*h[0]))aus.push(v+' Anteil oder Partien ohne Beleg')}else if(hm)aus.push(v+' Anteil fehlt');
   if(!!z.rep!=(eigen&&rep.get(e)==z.m))aus.push(v+(z.rep?' rep:1, Repertoire hat '+(rep.get(e)||'nichts'):' Repertoirezug ohne rep:1'));
   if(z.f!==undefined){const f=new Chess(d.fen());for(const m of folge(z.f)){let g=false;try{g=!!f.move(m)}catch{}if(!g){aus.push(v+' Folge nicht spielbar bei '+m);break}}}}}
 const q=repPruef(P,rep);if(P.rep?.pruef!==q.pruef||P.rep?.n!==q.n)aus.push('Prüfsumme des Repertoires weicht ab ('+(P.rep?.pruef||'fehlt')+' statt '+q.pruef+'): neu packen');
 if(T.length&&(P.sf?.tiefe!==Math.min(...T)||P.sf?.schluessel!==Math.max(...T)))aus.push('Kopf: sf.tiefe oder sf.schluessel passt nicht zu den Knoten');
 return aus}
// Für die Spur bt: eigene Stellungen, an denen der Repertoirezug nach dem Vorrat (höhere Tiefe als repertoire.json)
// spielbar, ungenau oder ein Fehler ist -> [{e, rep, best, d, t, k}]; „gleich gut“ zählt nicht.
export function abweichungen(P){const aus=[];for(const [e,x] of Object.entries(P.k)){if(e.split(' ')[1]!=P.seite)continue;
 const r=x.z.find(z=>z.rep);if(r&&'suf'.includes(r.k))aus.push({e,rep:r.m,best:x.z[0].m,d:r.d,t:r.t,k:r.k})}return aus}

// ---------- VR.4 Fertige Folgen (Format von folgen.js), nur aus dem Paket, ohne Engine. Quellen: häufige Fehler (Anteil ab
// ANTEIL_MIN) und Fallenzüge (fa) mit Art 'f' an Stellungen des Baums, eigene wie gegnerische. Jeder Satz ist ein fester Satz
// (FS, MERK, haeufig) oder kommt aus ergebnis() in widerlegung.js (Material vor und nach der Folge); das Fehlerzeichen folgt aus
// dem Verlust an Gewinnaussicht wie bei Lichess. Ohne Materialgewinn oder Matt am Ende der Folge entfällt der Kandidat, damit
// kein Satz mehr sagt als die Rechnung. Doppelte (gleiche Stellung, gleicher Fehlerzug) zu vorhandenen Folgen entfallen.
// BE.34: Einstieg nennt, wer am Zug ist; weitere Fehler derselben Stellung mit „Auch …“, gleiches Ergebnis nicht noch einmal;
// nach jeder Strafe und beim richtigen Zug die Lage danach aus dem Wert des Baums (KARTE in saetze.js, wort() in widerlegung.js)
export const FS={du:'Du bist am Zug.',gegner:'Dein Gegner ist am Zug.','??':'Das ist ein grober Fehler.','?':'Das ist ein Fehler.',
 auch:{'??':'Auch dieser Zug ist ein grober Fehler.','?':'Auch dieser Zug ist ein Fehler.'},gleich:'Das Ergebnis ist dasselbe.',
 richtig:'Richtig ist dieser Zug.',rep:'Richtig ist dieser Zug aus deinem Repertoire.',chance:'Damit lässt du die Chance aus.',halb:'Mindestens jeder zweite Spieler auf deiner Stufe zieht hier so.',
 // BE.36: was der Fehler übersieht (fehlerGrund), Lage am Anfang (lageTeil)
 gMatt:'Der Zug lässt ein Matt zu.',gZiel:'Auf {z} ist {nom} nicht sicher.',gDeckung:'Der Zug nimmt {dat} auf {z} die Deckung.',
 gLinie:'Danach ist {nom} auf {z} angegriffen.',gUngedeckt:'{Nom} auf {z} bleibt ungedeckt stehen.',gAngegriffen:'{Nom} auf {z} bleibt angegriffen.',
 gSieht:'Der Zug übersieht {zug}.',droht:'Dein Gegner droht {zug}.',drohst:'Du drohst {zug}.'};
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
export const danach=cp=>KARTE['danach '+wort(cp)];
// BE.36 (b): Ergebnissätze aus widerlegung.js aus Sicht des Lernenden (du = der Lernende ist der Angreifer der Strafe)
export const duSatz=(t,du)=>t.replace(/(^|\. )(Weiß|Schwarz) (gewinnt|setzt|hat)(?!\p{L})/gu,(_,v,s,w)=>v+(du?'Du '+{gewinnt:'gewinnst',setzt:'setzt',hat:'hast'}[w]:'Dein Gegner '+w));
// BE.36 (a): Satz zu einem Zug wie in der Karte (BE.32): „Dein Gegner: Dxf4 schlägt den Läufer auf f4.“; Grund aus den Bausteinen, sonst
// stillSatz (rettet, verhindert, deckt, bereitet vor, Absicht); ohne Grund null. ich = Farbe des Lernenden, weiter = nächster Zug derselben Seite
// Bausteine ohne Leerlauf: keine Fesselung eines Bauern, kein Abzugsangriff auf ein Ziel, das der Zug selbst schon angreift
export function steine(fen,san,weiter=null,vor=true){const c=new Chess(fen),m=zug1(c,san);if(!m)return[];const B=bausteine(fen,san,weiter,vor);
 return B.filter(b=>!(b.t=='fesselt'&&c.get(b.z)?.type=='p')&&!(b.t=='greift'&&b.f!=m.to&&B.some(d=>d.t=='greift'&&d.f==m.to&&d.z==b.z)))}
// Absicht (stillSatz) beim Zug des Gegners in der dritten Person; „seinen König“ nennt der Satz nicht (PERSON in warum.js)
const ER={bietest:'bietet',willst:'will',parierst:'pariert',entwickelst:'entwickelt','bringst deinen':'bringt den','gibst deinem':'gibt dem'};
export function zugSatz(fen,san,ich,weiter=null){const b=steine(fen,san,weiter),du=new Chess(fen).turn()==ich;let t=b.length?wlSatz({fen,san,b}):stillSatz(fen,san,weiter);
 if(t&&!du)t=t.replace(/\. Du (bietest|willst|parierst|entwickelst|bringst deinen|gibst deinem) /,(_,v)=>'. Dein Gegner '+ER[v]+' ');
 return t?(du?KARTE.deinZug:KARTE.gegner)+' '+de(t):null}
// Strafe Zug für Zug: je Zug mit Grund ein Schritt, Züge ohne Grund gehen im nächsten Schritt mit; der letzte Schritt trägt dazu ende
// (Ergebnis und Lage danach). Der erste Zug der Strafe bekommt „!“ (Fallen-Runde: falleAusFolge sucht den eigenen Zug mit „!“).
// schon = Sätze, die in der Folge schon stehen (Set, wird ergänzt): ein Grund, der schon dasteht, gilt als kein Grund
export function strafeSchritte(st,L,ich,ende,schon=new Set){const c=new Chess(st),o=[];let mit=[];
 L.forEach((m,i)=>{let t=zugSatz(c.fen(),m,ich,L[i+2]??null);const letzt=i==L.length-1;if(schon.has(t))t=null;else if(t)schon.add(t);zug1(c,m);mit.push(m);
  // erster Schritt mit mehreren Zügen (der erste ohne eigenen Satz): „!“ direkt am ersten Zug, {m} gälte dem letzten
  if(t||letzt){if(!o.length&&mit.length>1)mit[0]+='!';o.push([mit.join(' '),[t,letzt?ende:null].filter(Boolean).join(' '),...(o.length||mit.length>1?[]:[{m:'!'}])]);mit=[]}});
 return o}
// Sätze eines Fehlers der Folge: vorMk = Zeichen des Fehlers davor (gleich: „Auch …“), grund = was der Fehler übersieht, vor = Ergebnissatz
// des Fehlers davor, cp = Wert nach dem Fehler (eigene Sicht), du = der Lernende straft
export const fehlerSatz=(mk,a,vorMk,grund=null)=>(vorMk==mk?FS.auch[mk]:FS[mk])+(grund?' '+grund:'')+(a?' '+haeufig(a):'');
export const strafeSatz=(erg,vor,cp,du)=>(vor===erg.satz?FS.gleich:duSatz(erg.satz,du))+' '+danach(cp);
export const richtigGrund=(fen,m,ich)=>zugSatz(fen,m,ich)||KARTE.deinZug+' '+de(m)+'.';
export const richtigSatz=(z,cp,grund=null)=>(grund?grund+' ':'')+(z.rep?FS.rep:FS.richtig)+' '+danach(cp);
// BE.36 (a): Was übersieht der Fehler san an fen (st = Stellung danach, L = Strafe)? Ziel ist das Feld des wertvollsten Schlags der Strafe,
// wenn die geschlagene Figur schon nach dem Fehler dort stand. Der Reihe nach: Matt, der Zug stellt sie dorthin (ziel), er nimmt ihr eine
// Deckung (deckung), danach greift sie eine Figur mehr an (linie), sie war schon angegriffen (ungedeckt, angegriffen); sonst nur der
// erste Zug der Strafe. -> {t, satz}
const NOM={p:'der Bauer',n:'der Springer',b:'der Läufer',r:'der Turm',q:'die Dame',k:'der König'},DAT={p:'dem Bauern',n:'dem Springer',b:'dem Läufer',r:'dem Turm',q:'der Dame',k:'dem König'};
export function fehlerGrund(fen,san,st,L,erg){if(erg.art=='matt')return{t:'matt',satz:FS.gMatt};
 const c=new Chess(st),a=c.turn(),v=a=='w'?'b':'w';let s=null;
 for(const m of L){const x=zug1(c,m);if(!x)break;if(x.color==a&&x.captured&&!x.flags.includes('e')&&(!s||WERT[x.captured]>WERT[s.captured]))s=x}
 const C=new Chess(st),q=s&&C.get(s.to);if(!q||q.color!=v||q.type!=s.captured)return{t:null,satz:fuell(FS.gSieht,{zug:de(L[0])})};
 const z=s.to,F=new Chess(fen),m=zug1(new Chess(fen),san),w={nom:NOM[q.type],Nom:NOM[q.type][0].toUpperCase()+NOM[q.type].slice(1),dat:DAT[q.type],z};
 const g=t=>({t,satz:fuell(FS['g'+t[0].toUpperCase()+t.slice(1)],w)});
 if(m.to==z)return g('ziel');
 if(F.attackers(z,v).includes(m.from)&&!C.attackers(z,v).includes(m.to))return g('deckung');
 const vorA=F.attackers(z,a).length;if(C.attackers(z,a).length>vorA)return g('linie');
 if(vorA)return g(C.attackers(z,v).length?'angegriffen':'ungedeckt');
 return{t:null,satz:fuell(FS.gSieht,{zug:de(L[0])})}}
// BE.36 (c): Drohung der Seite, die nicht am Zug ist (Nullzug): Matt oder Schlag auf eine hängende Einheit, die wertvollste zuerst
export function drohSatz(fen,ich){const n=nullzug(fen);if(!n)return null;const wd=d=>d.san.endsWith('#')?99:WERT[d.captured];
 const d=new Chess(n).moves({verbose:true}).filter(d=>d.san.endsWith('#')||d.captured&&haengt(n,d)).sort((x,y)=>wd(y)-wd(x)||(x.san<y.san?-1:1))[0];
 return d?fuell(d.color==ich?FS.drohst:FS.droht,{zug:de(d.san)}):null}
// BE.36 (c): Lage am Anfang: Name der Eröffnung, der letzte Zug vor der Stellung mit seinem Grund, die Drohung, wer am Zug ist
export function lageTeil(pfad,ich,eig,name){const c=new Chess(),vor=pfad.slice(0,-1),z=[];for(const m of vor)c.move(m);
 if(name)z.push(fuell(VF.name,{name:artikel(name)+name}));
 const l=pfad.at(-1);if(l){z.push([l,zugSatz(c.fen(),l,ich)||(c.turn()==ich?KARTE.deinZug:KARTE.gegner)+' '+de(l)+'.']);c.move(l);const d=drohSatz(c.fen(),ich);if(d)z.push(d)}
 z.push(eig?FS.du:FS.gegner);return{k:'Die Lage',s:vor.join(' '),z}}
// Wert nach dem Zug z an der Stellung x aus Sicht der eigenen Seite (x.e eigene Sicht, z.d Sicht des Ziehenden)
const nachZug=(x,z,eig)=>eig?x.e[0]-z.d:x.e[0]+z.d;
// Titel sagt, was man lernt: erster Zug der Strafe mit Schach, sonst der Schlag auf die wertvollste Figur, sonst der erste Zug;
// dazu was die Strafe gewinnt (aus dem Ergebnissatz)
const WERT={p:1,n:3,b:3,r:5,q:9};
export function zielVon(st,L){const c=new Chess(st),a=c.turn();let erst=null,s=null;
 for(const m of L){const x=zug1(c,m);if(!x)break;if(x.color!=a)continue;erst??=x;if(x.captured&&(!s||WERT[x.captured]>WERT[s.captured]))s=x}
 return/[+#]/.test(erst.san)?{mo:'schach',feld:erst.to}:s?{mo:'schlaegt',feld:s.to}:{mo:'sonst',feld:erst.to}}
const MOTIV_T={schach:f=>'Das Schach auf '+f,schlaegt:f=>'Der Schlag auf '+f,sonst:f=>'Der Zug nach '+f},MIT_T={schach:f=>'Mit Schach auf '+f,schlaegt:f=>'Mit dem Schlag auf '+f,sonst:f=>'Mit dem Zug nach '+f};
// BE.36 (f): nach = Wort zum Fehlerzug („dem Springerzug nach c3“), wenn zwei Folgen sonst denselben Titel hätten
export function titelVon(name,eig,{mo,feld},erg,nach=null){const was=erg.satz.match(/gewinnt (.+?)(?: für .+)?\.$/)?.[1],n=nach?'Nach '+nach+' ':'';
 if(mo=='matt')return name+': '+(eig?nach?n+'folgt ein Matt':'Dieser Fehler führt ins Matt':nach?n+'setzt du matt':'Nach dem Fehler setzt du matt');
 if(!was)return null;const t=eig?MOTIV_T[mo](feld):MIT_T[mo](feld),k=t[0].toLowerCase()+t.slice(1);
 return name+': '+(eig?nach?n+'kostet '+k+' '+was:t+' kostet '+was:(nach?n+k:t)+' '+was+' gewinnen')}
const TYP={p:'Bauern',n:'Springer',b:'Läufer',r:'Turm',q:'Damen',k:'Königs'};
export const nachWort=(fen,san)=>{const m=zug1(new Chess(fen),san);return /[kq]/.test(m.flags)?'der Rochade':m.captured?'dem '+TYP[m.piece]+'schlag auf '+m.to:'dem '+TYP[m.piece]+'zug nach '+m.to};
export const artVon=(h,eig)=>h.fa?'falle':eig?'fehler':'verwerten';
// BE.36 (d): Merksatz, der zu dieser Stellung passt, sonst keiner. Matt; das Motiv des ersten Zugs der Strafe (widerlegung.js motiv: Gabel,
// Fesselung, Abzug, Umwandlung, Mattdrohung); beim eigenen Fehler, was er übersehen hat (fehlerGrund); beim Fehler des Gegners die hängende Figur.
export const MERK={matt:'Prüf vor jedem Zug, ob der Gegner danach matt setzen kann.',ziel:'Bevor du eine Figur auf ein Feld stellst, zähl, wer es angreift und wer es deckt.',
 deckung:'Bevor eine Figur wegzieht, prüf, was sie deckt.',schachUnd:'Gibt dein Gegner Schach und greift zugleich etwas an, such die Antwort, die beides löst.',
 angegriffen:'Greift dein Gegner etwas an, deck es oder bring es in Sicherheit, bevor du etwas anderes spielst.'};
// Motiv des ersten Zugs der Strafe wie motiv() in widerlegung.js, mit den Bausteinen ohne Leerlauf (steine)
export function motivVon(st,L){const B=steine(st,L[0],L[2]??null,false),hat=t=>B.some(x=>x.t==t),m=zug1(new Chess(st),L[0]),gr=B.filter(x=>x.t=='greift').length;
 if(hat('matt')||hat('drohtMatt'))return'matt';if(hat('umwandlung')||hat('drohtUmwandlung'))return'umwandlung';if(hat('fesselt'))return'fesselung';
 if(B.some(x=>x.t=='greift'&&x.f!=m.to))return'abzug';if(gr>=2||gr&&hat('schach'))return'gabel';if(m.captured&&haengt(st,m))return'haengt';return null}
export function merkVon(fen,st,L,erg,g,eig){if(erg.art=='matt')return eig?MERK.matt:WF.merkMatt;
 const mo=motivVon(st,L);if(mo&&mo!='haengt')return WF[WMERK[mo].satz];
 if(eig)return g.t=='ziel'||g.t=='deckung'?MERK[g.t]:g.t=='linie'?WF.merkAbzug:g.t=='ungedeckt'||g.t=='angegriffen'?(new Chess(fen).inCheck()?MERK.schachUnd:MERK.angegriffen):null;
 const c=new Chess(st),n=L.filter(m=>zug1(c,m)?.captured).length;
 return g.t=='linie'?WF.merkAbzug:g.t=='angegriffen'?(n>=2?WF.merkTausch:null):g.t||mo=='haengt'?WF.merkHaengt:null}
export const MERKSAETZE=[...Object.values(MERK),...['merkMatt','merkAbzug','merkHaengt','merkTausch',...Object.values(WMERK).map(x=>x.satz)].map(k=>WF[k])];
const ORD=[[2,'zweite'],[3,'dritte'],[4,'vierte'],[5,'fünfte'],[6,'sechste'],[7,'siebte'],[8,'achte'],[9,'neunte'],[10,'zehnte'],[12,'zwölfte'],
 [15,'fünfzehnte'],[20,'zwanzigste'],[25,'fünfundzwanzigste'],[30,'dreißigste'],[40,'vierzigste'],[50,'fünfzigste']];
// Satz zur Häufigkeit: nächste Ordnungszahl zu 1/a (auf der Log-Skala); ab der Hälfte „mindestens jeder zweite“
export const haeufig=a=>{if(a>=.5)return FS.halb;const x=1/a,[,w]=ORD.reduce((b,o)=>Math.abs(Math.log(o[0]/x))<Math.abs(Math.log(b[0]/x))?o:b);return`Etwa jeder ${w} Spieler auf deiner Stufe zieht hier so.`};
export const HAEUFIG=[FS.halb,...ORD.map(([,w])=>`Etwa jeder ${w} Spieler auf deiner Stufe zieht hier so.`)];
const aussicht=c=>100/(1+Math.exp(-.00368208*c));
// Fehlerzeichen aus Wert vor dem Zug (Sicht des Ziehenden) und Abstand d: ?! ab 5, ? ab 10, ?? ab 15 Prozentpunkte
export const zeichen=(vb,d)=>{const v=aussicht(vb)-aussicht(vb-d);return v>=15?'??':v>=10?'?':v>=5?'?!':''};
const zug1=(c,m)=>{try{return c.move(m)}catch{return null}};
const bestVon=x=>x?.z?.length?x.z.find(y=>y.k=='b')||[...x.z].sort((p,q)=>p.d-q.d)[0]:null;
// Folge nach dem Zug z an der Stellung fen: seine Folge f, sonst je Stellung des Baums der beste Zug und am Ende dessen f
export function linie(P,fen,z,max=16){const c=new Chess(epd(fen)+' 0 1'),f=[];if(!zug1(c,z.m))return f;
 const nimm=L=>{for(const s of L){if(f.length>=max||!zug1(c,s))return;f.push(s)}};
 if(z.f){nimm(folge(z.f));return f}
 while(f.length<max){const b=bestVon(P.k[epd(c.fen())]);if(!b||!zug1(c,b.m))break;f.push(b.m);if(b.f){nimm(folge(b.f));break}}return f}
// Schnitt wie folge() in widerlegung.js, ohne Rechnung: Material zählt, wenn der nächste Zug es nicht zurückschlägt; nach dem
// ersten Gewinn geht es weiter, solange der Angreifer schlägt oder Schach gibt, und die Folge endet nach seinem Zug mit dem
// größten Gewinn; Matt beendet sie sofort; höchstens FOLGE_MAX Halbzüge. start = Stellung nach dem Fehler -> {L, erg}
export function schnitt(start,L,max=WK.FOLGE_MAX){const a=new Chess(start).turn(),c=new Chess(start),S=[],o=[];let gw=null,matt=false;
 // am Rand des Fensters einen angefangenen Abtausch zu Ende spielen (sonst zählt ein Schlag, der gleich zurückgeschlagen wird)
 for(let i=0;i<L.length&&(i<max||i<max+4&&o.length==i&&/x/.test(o[i-1])&&zug1(new Chess(c.fen()),L[i])?.captured);i++){const seite=c.turn()==a?'a':'v',m=zug1(c,L[i]);if(!m)break;
  if(gw&&seite=='a'&&!m.captured&&!/[+#]/.test(m.san))break;o.push(m.san);S.push({seite,umw:m.promotion});
  if(seite=='v')continue;if(c.isCheckmate()){matt=true;break}
  const n=ergebnis(start,c.fen(),a,S).n;if(n>=1&&(!gw||n>gw.n)&&(i+1>=L.length||!zug1(new Chess(c.fen()),L[i+1])?.captured))gw={len:o.length,n}}
 if(gw&&!matt){o.length=gw.len;S.length=gw.len}
 const e=new Chess(start);for(const m of o)e.move(m);return{L:o,erg:ergebnis(start,e.fen(),a,S)}}
// Art des ersten Zugs der Strafe für den Merksatz (am Brett: Bausteine aus widerlegung.js)
export const motiv=(start,san,erg)=>{if(erg.art=='matt')return'matt';const t=bausteine(start,san).map(b=>b.t);return t.includes('matt')||t.includes('schach')?'schach':t.includes('schlaegt')?'schlaegt':'sonst'};
const uciVon=(fen,m)=>{const x=zug1(new Chess(fen),m);return x?x.from+x.to:''};
// Pfade ab dem Start des Systems entlang weiter() mit Erreichenswahrscheinlichkeit (Produkt der Anteile der Gegnerzüge)
export function pfade(P){const c=new Chess();for(const m of (SYSTEME[P.id]?.vor||'').split(' ').filter(Boolean))c.move(m);
 const e0=epd(c.fen()),M=new Map([[e0,{s:c.history(),p:1}]]),Q=[e0];
 while(Q.length){const e=Q.shift(),{s,p}=M.get(e),eig=e.split(' ')[1]==P.seite;
  for(const z of weiterVon(P,e+' 0 1'))if(!M.has(z.fen)){M.set(z.fen,{s:[...s,z.m],p:eig?p:p*(z.a||0)});Q.push(z.fen)}}return M}
export const FOLGEN_MAX=8,MEHR=2;
// BE.34: Beginnt die Strafe mit einem Zug ohne Schach, Schlag und Baustein (Rochade, stiller Springerzug), sagt der Merksatz
// „Züge, die angreifen“ etwas Falsches und der Pfeil zeigt auf nichts: solche Kandidaten entfallen
export const stillOk=(st,L,erg)=>motiv(st,L[0],erg)!='sonst'||bausteine(st,L[0]).length>0;
// Name der Eröffnung (openings.json, ohne ECO-Schlüssel und ohne Abspiel) zur letzten benannten Stellung der Zugfolge
// openings.json lässt zwei Namen der Nebenzüge englisch; sie stehen in den Sätzen der Folgen (Vertonung)
const DEUTSCH={Hungarian:'Ungarische Eröffnung',Grob:'Grob-Eröffnung'};
const nameVon=(O,ms,voll=false)=>{const c=new Chess();let n=null;for(const m of ms){c.move(m);const x=O?.[c.fen().split(' ').slice(0,3).join(' ')];if(x){n=x.replace(/^[A-E]\d\d /,'').replace(/^(Hungarian|Grob) Eröffnung/,(_,w)=>DEUTSCH[w]);n=voll?n.replace(/: /,', ').trim():n.split(':')[0].trim()}}return n};
// -> {folgen, zahl:{kandidaten, doppelt, schwach, ohneGewinn, still}}. Je Stellung eine Folge: der häufigste Fehler (Fallen zuerst)
// ganz, bis zu MEHR weitere Fehler derselben Stellung mit ihrer Strafe dahinter. vorhanden = Set 'EPD SAN' der Fehlerzüge
// vorhandener Folgen, namen = openings.json.
export function folgenAus(P,{vorhanden=new Set,namen=null,max=FOLGEN_MAX}={}){const S=SYSTEME[P.id],G=new Map,zahl={kandidaten:0,doppelt:0,schwach:0,ohneGewinn:0,still:0};
 for(const [e,{s,p}] of pfade(P)){const x=P.k[e],eig=e.split(' ')[1]==P.seite,fen=e+' 0 1';
  for(const z of x.z){if(z.k!='f'||!((z.a||0)>=K.ANTEIL_MIN||z.fa))continue;zahl.kandidaten++;
   if(vorhanden.has(e+' '+z.m)){zahl.doppelt++;continue}
   const mk=zeichen(eig?x.e[0]:-x.e[0],z.d);if(mk!='?'&&mk!='??'){zahl.schwach++;continue}
   const c=new Chess(fen);c.move(z.m);const st=c.fen(),{L,erg}=schnitt(st,linie(P,fen,z));if(erg.art=='nichts'||!L.length){zahl.ohneGewinn++;continue}
   if(!stillOk(st,L,erg)){zahl.still++;continue}
   if(!G.has(e))G.set(e,{e,s,p,x,eig,K:[]});G.get(e).K.push({z,mk,st,L,erg})}}
 const fa=g=>g.K.some(k=>k.z.fa),w=g=>g.p*g.K.reduce((a,k)=>a+(k.z.a||0),0);
 for(const g of G.values())g.K.sort((u,v)=>!!v.z.fa-!!u.z.fa||(v.z.a||0)-(u.z.a||0)||(u.z.m<v.z.m?-1:1));
 const L0=[...G.values()].sort((u,v)=>fa(v)-fa(u)||w(v)-w(u)||(u.e<v.e?-1:1));
 const ich=P.seite,T0=[];
 const folgen=L0.slice(0,max).map((g,i)=>{const {s,eig,x}=g,pfad=s.join(' '),fen=g.e+' 0 1',zn=Math.floor(s.length/2)+1,teile=[];
  // BE.36: je Fehler, was er übersieht (fehlerGrund), und die Strafe Zug für Zug (strafeSchritte); Ergebnis aus Sicht des Lernenden
  for(const k of g.K)k.g=fehlerGrund(fen,k.z.m,k.st,k.L,k.erg);
  // weitere Fehler nur, wenn keiner ihrer Sätze in der Folge schon steht (gleiche Häufigkeit und gleiches Zeichen, dasselbe Ergebnis wie zwei davor)
  const saetze=(L,k)=>{const p=L.at(-1);return[fehlerSatz(k.mk,k.z.a,p?.mk,k.g.satz),strafeSatz(k.erg,p?p.erg.satz:null,nachZug(x,k.z,eig),!eig)]},K3=[g.K[0]],da=saetze([],g.K[0]);
  for(const k of g.K.slice(1)){if(K3.length>MEHR)break;const t=saetze(K3,k);if(t.some(y=>da.includes(y)))continue;K3.push(k);da.push(...t)}
  const [h,...mehr]=K3;
  const fz=k=>{const j=K3.indexOf(k);return[k.z.m,fehlerSatz(k.mk,k.z.a,j?K3[j-1].mk:null,k.g.satz),{m:k.mk}]},nach=k=>(pfad+' '+k.z.m).trim();
  const schon=new Set,strafe=k=>{const j=K3.indexOf(k);return strafeSchritte(k.st,k.L,ich,strafeSatz(k.erg,j?K3[j-1].erg.satz:null,nachZug(x,k.z,eig),!eig),schon)};
  // Name der Eröffnung; nennt er eine Person (Caro-Kann), die Variante (Text nach dem Doppelpunkt in openings.json), sonst keiner
  const lname=[nameVon(namen,s),nameVon(namen,s,true)?.split(', ').slice(1).join(', ')].find(n=>n&&!NAMEN.test(n))||null;teile.push(lageTeil(s,ich,eig,lname));
  if(eig){teile.push({k:'Hier darfst du nicht hineintappen',s:pfad,z:[fz(h),...strafe(h)]});
   for(const k of mehr)teile.push({k:'Hier darfst du nicht hineintappen',s:pfad,z:[fz(k),...strafe(k)]});
   const r=folgezugVon(P,fen),rr=r&&'bg'.includes(r.k)?r:bestVon(x);
   teile.push({k:'So geht es richtig',s:pfad,z:[[rr.m,richtigSatz(rr,nachZug(x,rr,true),richtigGrund(fen,rr.m,ich)),{a:uciVon(fen,rr.m)}]]})}
  else{teile.push({k:'Der Fehler des Gegners',s:pfad,z:[fz(h)]},{k:'So nutzt du den Fehler',z:strafe(h)});
   const y=P.k[epd(h.st)],alt=y&&y.z.filter(v=>v.k=='f'&&(v.a||0)>=K.ANTEIL_MIN).map(v=>({v,m:zeichen(y.e[0],v.d)})).filter(q=>q.m=='?'||q.m=='??').sort((u,v)=>v.v.a-u.v.a)[0];
   if(alt)teile.push({k:'Hier darfst du nicht hineintappen',s:nach(h),z:[[alt.v.m,FS[alt.m]+' '+FS.chance,{m:alt.m}]]});
   for(const k of mehr)teile.push({k:'Der Fehler des Gegners',s:pfad,z:[fz(k)]},{k:'So nutzt du den Fehler',z:strafe(k)})}
  const mk=merkVon(fen,h.st,h.L,h.erg,h.g,eig);if(mk)teile.push({k:'Merksatz',s:nach(h),z:[['',mk,{a:uciVon(h.st,h.L[0])+(eig?'r':'')}]]});
  const q=K3.map(k=>{const o={m:k.z.m,d:k.z.d,t:k.z.t};for(const f of ['a','n','fa'])if(k.z[f]!=null)o[f]=k.z[f];return o});
  const name=nameVon(namen,[...s,h.z.m])||S.name,titel0=name+': '+(eig?'Vorsicht im ':'Der Fehler des Gegners im ')+zn+'. Zug',mo=motiv(h.st,h.L[0],h.erg);
  const tv=(nw,nm=name)=>titelVon(nm,eig,mo=='matt'?{mo}:zielVon(h.st,h.L),h.erg,nw)||titel0;T0.push([tv,nachWort(fen,h.z.m),nameVon(namen,[...s,h.z.m],true)||name,' im '+zn+'. Zug']);
  return{id:'vr-'+P.id+'-'+(i+1),gruppe:S.gruppe,side:P.seite,art:artVon(h.z,eig),titel:tv(null),
   kurz:duSatz(h.erg.satz,!eig).replace(/\.$/,''),teile,q:{e:g.e,w:x.e,z:q}}});
 // BE.36 (f): gleicher Titel im System: alle mit dem Fehlerzug in Worten, bleibt es gleich, mit dem ganzen Namen der Variante, dann mit der
 // Zugnummer (nie „(2)“)
 const dopp=()=>{const n=new Map;for(const f of folgen)n.set(f.titel,(n.get(f.titel)||0)+1);return folgen.map(f=>n.get(f.titel)>1)};
 dopp().forEach((d,j)=>{if(d)folgen[j].titel=T0[j][0](T0[j][1])});dopp().forEach((d,j)=>{if(d)folgen[j].titel=T0[j][0](T0[j][1],T0[j][2])});dopp().forEach((d,j)=>{if(d)folgen[j].titel+=T0[j][3]});
 return{folgen,zahl}}
// Wächter für fertige Folgen ohne Rechnung: Quelle steht so im Paket, Zeichen passt zum Wert, Folge ist die des Baums und
// endet mit dem genannten Ergebnis, Sätze ohne Person, Name und englische Figurenbuchstaben -> Liste der Befunde
const SAN_IM_TEXT=/(?<![\wäöü])(?:[NBQR][a-h]?[1-8]?x?[a-h][1-8]|O-O)/;
export function pruefeFolgen(F,P){const aus=[];if(F.paket!==P.rep?.pruef)aus.push('Folgen passen nicht zum Paket (Prüfsumme)');
 for(const f of F.folgen||[]){const wo=f.id+': ',q=f.q||{},x=P.k[q.e],T=f.teile.flatMap(t=>t.z);
  if(!x||x.e.join()!==String(q.w)||!q.z?.length){aus.push(wo+'Stellung nicht im Paket');continue}
  const eig=q.e.split(' ')[1]==P.seite,schon=new Set;let vor=null,vorMk=null;
  if(f.art!==artVon(q.z[0],eig))aus.push(wo+'Art passt nicht: '+f.art);
  if(F.folgen.filter(g=>g.titel==f.titel).length>1)aus.push(wo+'Titel doppelt: '+f.titel);if(/\(\d+\)$/.test(f.titel))aus.push(wo+'Titel mit Nummer: '+f.titel);
  // BE.36: Strafe Zug für Zug hinter dem Fehlerzug (im selben Teil, beim Gegner im nächsten), du und dein Gegner statt der Farben
  // Fehlerzug = erster Zug eines Teils mit Zeichen (dieselbe Zugschrift kann vorher in einer anderen Strafe stehen)
  const teilVon=y=>f.teile.findIndex(t=>{const v=t.z.find(Array.isArray);return v&&v[0]==y&&v[2]?.m});
  const hinter=y=>{const j=teilVon(y);if(j<0)return[];const r=f.teile[j].z.filter(Array.isArray).slice(1);return r.length?r:(f.teile[j+1]?.z||[]).filter(Array.isArray)};
  for(const y of q.z){const z=x.z.find(v=>v.m==y.m);
   if(!z||z.d!==y.d||z.t!==y.t||z.k!=='f'||z.a!==y.a||z.n!==y.n||z.fa!==y.fa){aus.push(wo+y.m+': Quelle nicht im Paket');continue}
   if(!Number.isInteger(y.t)||y.t<=0)aus.push(wo+y.m+': Wert ohne Tiefe');
   const mk=zeichen(eig?x.e[0]:-x.e[0],y.d),c=new Chess(q.e+' 0 1');c.move(y.m);const {L,erg}=schnitt(c.fen(),linie(P,q.e+' 0 1',z));
   const fz=f.teile[teilVon(y.m)]?.z.find(Array.isArray);
   if(!fz||fz[2]?.m!==mk||mk!='?'&&mk!='??')aus.push(wo+y.m+': Fehlerzeichen passt nicht zum Wert ('+mk+')');
   else if(fz[1]!==fehlerSatz(mk,y.a,vorMk,fehlerGrund(q.e+' 0 1',y.m,c.fen(),L,erg).satz))aus.push(wo+y.m+': Satz zum Fehlerzug passt nicht');
   if(!stillOk(c.fen(),L,erg))aus.push(wo+y.m+': Strafe beginnt mit einem stillen Zug');
   if(JSON.stringify(hinter(y.m))!==JSON.stringify(strafeSchritte(c.fen(),L,P.seite,strafeSatz(erg,vor,nachZug(x,z,eig),!eig),schon))||erg.art=='nichts')aus.push(wo+y.m+': Folge oder Ergebnis passt nicht zum Baum');vor=erg.satz;vorMk=mk}
  // „So geht es richtig“ nur mit bestem oder gleich gutem Zug; „die Chance auslassen“ nur mit häufigem Fehler nach dem Fehler des Gegners
  for(const t of f.teile){const v=t.z.find(Array.isArray);if(!v)continue;
   if(t.k=='So geht es richtig'){const z=x.z.find(y=>y.m==v[0]);if(!z||!'bg'.includes(z.k)||v[1]!==richtigSatz(z,nachZug(x,z,true),richtigGrund(q.e+' 0 1',z.m,P.seite)))aus.push(wo+'richtiger Zug nicht bester oder gleich gut: '+v[0])}
   if(t.k=='Merksatz'&&!MERKSAETZE.includes(v[1]))aus.push(wo+'Merksatz nicht aus dem Katalog: '+v[1]);
   if(v[1]?.endsWith(FS.chance)){const c=new Chess();for(const m of (t.s||'').split(' ').filter(Boolean))zug1(c,m);const y=P.k[epd(c.fen())],z=y?.z.find(w=>w.m==v[0]),mk=z&&zeichen(y.e[0],z.d);
    if(eig||!z||z.k!='f'||!((z.a||0)>=K.ANTEIL_MIN)||v[2]?.m!==mk||v[1]!==FS[mk]+' '+FS.chance)aus.push(wo+'ausgelassene Chance nicht belegt: '+v[0])}}
  for(const t of [f.titel,f.kurz,...T.map(v=>typeof v=='string'?v:v[1])]){if(SAN_IM_TEXT.test(t))aus.push(wo+'englische Zugschrift: '+t);if(/\{\w+\}/.test(t))aus.push(wo+'Platzhalter: '+t)}
  for(const t of T.map(v=>typeof v=='string'?v:v[1]))if(PERSON.test(t)||NAMEN.test(t))aus.push(wo+'Person oder Name im Satz: '+t);
  for(const t of [f.kurz,...T.map(v=>typeof v=='string'?v:v[1])])if(/(?<!\p{L})(Weiß|Schwarz)(?!\p{L})/u.test(t))aus.push(wo+'Farbe statt du oder dein Gegner: '+t);
  // spielbar: jede Zugfolge ab ihrer Startstellung
  let b=null;for(const t of f.teile){if(t.s!=null||!b){b=new Chess();for(const m of (t.s||'').split(' ').filter(Boolean))if(!zug1(b,m)){aus.push(wo+'Start nicht spielbar: '+t.s);break}}
   for(const v of t.z)if(Array.isArray(v))for(const m of v[0].split(' ').filter(Boolean))if(!zug1(b,m.replace(/[!?]+$/,''))){aus.push(wo+'Zug nicht spielbar: '+m);break}}}
 return aus}
// Fehlerzüge (EPD vor dem Zug und SAN) in vorhandenen Folgen: folgen.js und die Folgen der Kapitel
export async function vorhandeneFolgen(){const {FOLGEN,bilder}=await import('../folgen.js'),A=[...FOLGEN],dir=path.join(ROOT,'kapitel');
 for(const f of fs.existsSync(dir)?fs.readdirSync(dir):[]){if(f.endsWith('-folgen.json'))A.push(...J('kapitel/'+f).folgen);else if(f.endsWith('.js'))A.push(...((await import('../kapitel/'+f)).KAPITEL?.folgen||[]))}
 const S=new Set;for(const F of A)for(const b of bilder(F))if(b.zug)S.add(epd(b.zug.before)+' '+b.zug.san);return S}
export const folgenDatei=id=>path.join(ROOT,'vorrat',id+'-folgen.json');
export function folgenPaket(P,vorhanden,namen){const {folgen,zahl}=folgenAus(P,{vorhanden,namen});return{F:{v:1,id:P.id,gruppe:SYSTEME[P.id].gruppe,paket:P.rep.pruef,folgen},zahl}}

// Abdeckung (VR.2): Anteil der Partien aus human.json, die bis Zug N im Baum bleiben. Eigene Stellung: alles folgt dem
// Zug des Baums (folgezug, die Annahme: der Schüler spielt sein Repertoire). Gegner: je Zug im Baum dessen Anteil `a`;
// Züge ohne Anteil zählen nicht. Gegnerstellungen ohne Zug mit Anteil (jenseits Halbzug 16) geben alles an den Zug des Baums
// weiter; ab dort ist der Wert eine obere Schranke (`schranke: true`). Zug N = Halbzug 2N (Weiß) bzw. 2N-1 vor dem eigenen Zug N
// (Schwarz: Stellung nach dem N-ten Zug von Weiß). `entschieden`: Linien, die vorher ab ±ENTSCHIEDEN endeten.
export function abdeckung(P,zuege=[6,8,10],start){const c=new Chess(start||undefined);for(const m of start?[]:(SYSTEME[P.id]?.vor||'').split(' ').filter(Boolean))c.move(m);
 const ziel=N=>P.seite=='w'?2*N:2*N-1,max=Math.max(...zuege.map(ziel));let ebene=new Map([[epd(c.fen()),1]]),ply=c.history().length;const aus={};let tot=0,schranke=false;
 const fenOf=e=>e+' 0 1';
 while(ply<max){const nx=new Map;
  for(const [e,w] of ebene){const x=P.k[e];if(!x)continue;const eigen=e.split(' ')[1]==P.seite,L=weiterVon(P,fenOf(e));
   if(!L.length){if(Math.abs(x.e[0])>=ENTSCHIEDEN)tot+=w;continue}
   const fz=!eigen&&!x.z.some(z=>z.a)&&folgezugVon(P,fenOf(e));if(fz)schranke=true;
   for(const z of L){const g=eigen?w:fz?(z.m==fz.m?w:0):w*(z.a||0);if(g>0)nx.set(z.fen,(nx.get(z.fen)||0)+g)}}
  ebene=nx;ply++;for(const N of zuege)if(ziel(N)==ply)aus[N]={weiter:+[...ebene.values()].reduce((a,b)=>a+b,0).toFixed(4),entschieden:+tot.toFixed(4),...(schranke?{schranke}:{})}}
 return aus}

export async function daten(){const L=[...(await import('../lessons/basis.js')).LESSONS,...(await import('../lessons/ergaenzung.js')).LESSONS];
 return{H:J('human.json'),E:J('elite.json'),B:J('book.json'),T:J('traps.json'),R:J('repertoire.json'),O:J('openings.json'),L}}

async function rechnen(id,{grenze=0,stufe=1,min=0,stunden=0,prozesse=16,faeden=1}={}){const datei=path.join(CACHE,id+'.jsonl'),lock=path.join(CACHE,id+'.lock');
 if(!SYSTEME[id])throw Error('Unbekanntes System: '+id);if(!STUFEN[stufe])throw Error('Stufe 1 oder 2');
 if(!sperre(lock)){console.log('Läuft schon (PID '+fs.readFileSync(lock,'utf8').trim()+'), nicht neu gestartet.');return}
 const frei=()=>entsperre(lock);process.on('exit',frei);for(const s of['SIGTERM','SIGINT','SIGHUP'])process.on(s,()=>process.exit(1));
 const {pool}=await import('./engine.mjs');const E=await pool(prozesse,{threads:faeden,hash:faeden>1?256:64});
 console.log(new Date().toISOString(),'rechnen',id,'Stufe',stufe,JSON.stringify(STUFEN[stufe]),'Engine',E.kind,E.path,'Prozesse',prozesse,'Fäden je Prozess',faeden,'bis Halbzug',grenze||SYSTEME[id].maxply||MAXPLY,'min',min,'Stunden',stunden||'ohne Grenze');
 try{const r=await rechne(id,await daten(),{E,datei,maxply:grenze,stufe,min,bis:stunden?Date.now()+stunden*36e5:Infinity,log:s=>console.log(new Date().toISOString(),s)});
  console.log(new Date().toISOString(),r.zeit?'abgebrochen (Zeit)':'fertig',JSON.stringify(r))}
 finally{E.close()}}

// Größe (VR.3): höchstens GRENZE Bytes gzip; sonst zuerst seltene Gegnerzüge kürzen (kleinste Erreichenswahrscheinlichkeit,
// nie Fallen- und Lektionslinien). kuerze sucht die kleinste Schwelle p, bei der das Paket unter ZIEL bleibt (Reserve für
// Neupacken nach Änderungen am Repertoire) -> {P, s (JSON), gzip, schwelle}.
export const GRENZE=600000,ZIEL=590000;
const gz=s=>zlib.gzipSync(s).length;// Standardstufe 6 wie beim Ausliefern (Stufe 9 wäre 2 % kleiner und zu optimistisch)
export function kuerze(id,D,M,{ziel=ZIEL,luecken=[],...o}={}){const mit=p=>{const L=[],P=packe(id,D,M,{...o,luecken:L,schwelle:p}),s=JSON.stringify(P);return{P,s,gzip:gz(s),schwelle:p,L}};
 let r=mit(0);if(r.gzip>ziel){let lo=-9,hi=0,best=null;// log10(p)
  for(let i=0;i<20&&hi-lo>.02;i++){const m=(lo+hi)/2,x=mit(+(10**m).toPrecision(2));if(x.gzip<=ziel){best=x;hi=m}else lo=m}
  r=best||mit(1)}
 luecken.push(...r.L);delete r.L;return r}

async function packen(id){const D=await daten(),M=lies(path.join(CACHE,id+'.jsonl')),luecken=[],{P,s,gzip}=kuerze(id,D,M,{luecken}),voll=packe(id,D,M);
 fs.mkdirSync(path.join(ROOT,'vorrat'),{recursive:true});fs.writeFileSync(path.join(ROOT,'vorrat',id+'.json'),s);
 const r={gerechnet:M.size,stellungen:Object.keys(P.k).length,ungekuerzt:Object.keys(voll.k).length,...(P.kurz?{kurz:P.kurz}:{}),roh:s.length,gzip,abdeckung:abdeckung(P),abdeckungUngekuerzt:abdeckung(voll),
  luecken:luecken.length,befunde:pruefe(P,D).length,abweichungen:abweichungen(P).length};console.log(id,JSON.stringify(r));
 if(gzip>GRENZE)console.log('  Achtung: auch gekürzt über',GRENZE,'Bytes gzip');
 for(const l of luecken.slice(0,10))console.log('  Repertoirezug ohne gerechnetes Kind:',l.e,l.m);return r}

// Alle Pakete in vorrat/ prüfen; Abweichungen zum Repertoire als Liste (für wiring an bt)
async function pruefen(ids){const D=await daten();let schlecht=0;
 for(const id of ids){const f=path.join(ROOT,'vorrat',id+'.json');if(!fs.existsSync(f)){console.log(id,'kein Paket');continue}
  const P=JSON.parse(fs.readFileSync(f,'utf8')),b=pruefe(P,D),a=abweichungen(P);schlecht+=b.length;
  console.log(id,JSON.stringify({befunde:b.length,abweichungen:a.length,lueckenBeimPacken:P.rep?.offen}));for(const x of b.slice(0,20))console.log('  Befund:',x);
  // Zeilen für docs/vorrat-abweichungen.md: Stellung, p, Repertoire, bester, Abstand, Tiefe, Art
  for(const x of a.sort((u,v)=>v.d-u.d||(P.k[v.e].p||0)-(P.k[u.e].p||0)))console.log('| `'+x.e+'` | '+(P.k[x.e].p||0)+' | '+x.rep+' | '+x.best+' | '+x.d+' | '+x.t+' | '+x.k+' |')}
 if(schlecht)process.exitCode=1}

// VR.4: vorrat/<system>-folgen.json aus dem Paket schreiben
async function folgenSchreiben(ids){const vorhanden=await vorhandeneFolgen(),namen=J('openings.json');
 for(const id of ids){const f=path.join(ROOT,'vorrat',id+'.json');if(!fs.existsSync(f)){console.log(id,'kein Paket');continue}
  const P=JSON.parse(fs.readFileSync(f,'utf8')),{F,zahl}=folgenPaket(P,vorhanden,namen),b=pruefeFolgen(F,P);fs.writeFileSync(folgenDatei(id),JSON.stringify(F,null,1)+'\n');
  console.log(id,JSON.stringify({...zahl,folgen:F.folgen.length,befunde:b.length}));for(const x of F.folgen)console.log('  '+x.id+' '+x.titel+' – '+x.kurz);for(const x of b)console.log('  Befund:',x)}}

async function stichprobe(Z,n,m){const {pool}=await import('./engine.mjs');const E=await pool(PROZESSE,{threads:FADEN/PROZESSE,hash:256});
 const L=[...Z.k.entries()].filter(([,x])=>x.ply<MAXPLY),pick=Array.from({length:Math.min(n,L.length)},(_,i)=>L[Math.floor(i*L.length/n)]);
 const zeit=[],tief=[];let eng=0,eig=0;
 await Promise.all(pick.map(async([e,x],i)=>{const t0=Date.now();const r=await E.analyse(e+' 0 1',{depth:TIEFE,multi:MULTI});zeit.push((Date.now()-t0)/1e3);
  if(x.eigen){eig++;if(r[1]&&r[0].cp-r[1].cp<K.GLEICH_CP)eng++}
  if(i<m){const t1=Date.now();await E.analyse(e+' 0 1',{depth:TIEF,multi:MULTI});tief.push((Date.now()-t1)/1e3)}}));
 E.close();const mit=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;return{n:zeit.length,s24:mit(zeit),s30:mit(tief),n30:tief.length,eng:eig?eng/eig:0}}

async function schaetzen(ids,{zeit=0,tief=0}={}){const D=await daten();const aus={};
 for(const id of ids){const Z=zaehle(id,D),L=[...Z.k.values()],eig=L.filter(x=>x.eigen).length,extra=L.reduce((a,x)=>a+x.extra,0),fa=L.filter(x=>x.falle).length;
  const g=ersatz(Z,D),r={stellungen:Z.k.size,eigene:eig,gegner:Z.k.size-eig,extra,fallenStellungen:fa,fallen:Z.fallen.length,ohneDaten:Z.restNodes.length,rest:Z.rest,
   bisPly16:L.filter(x=>x.ply<=16).length,ersatz:g};
  // Stunden bei FADEN Fäden: Tiefe 30 an allen eigenen Stellungen mit knappem Abstand (Anteil aus der Stichprobe, auch in
  // den Linien ohne Statistik, dort ist jede zweite Stellung eine eigene) und an Fallen; häufige Züge außerhalb der drei
  // Varianten kosten je eine Rechnung ohne MultiPV (etwa 0,6 einer Stellung).
  if(zeit){const s=await stichprobe(Z,zeit,tief);const N=Z.k.size+Z.rest,eigAlle=eig+Math.round(Z.rest/2),n30=Math.min(N,Math.round(eigAlle*s.eng)+fa),
   cpu=(N-n30)*s.s24+n30*(s.s30||s.s24*6)+extra*s.s24*.6;Object.assign(r,{probe:s,gesamt:N,tief30:n30,stunden:+(cpu/PROZESSE/3600).toFixed(1)})}
  aus[id]=r;console.log(id,JSON.stringify(r))}
 // Ergebnisse je System zusammenführen; ein Lauf ohne --zeit behält die letzte Zeitprobe
 fs.mkdirSync(CACHE,{recursive:true});const f=path.join(CACHE,'schaetzung.json'),alt=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')).aus||{}:{};
 for(const [id,r] of Object.entries(aus))alt[id]=r.probe?{...r,am:new Date().toISOString()}:{...(alt[id]?.probe?{probe:alt[id].probe,gesamt:alt[id].gesamt,tief30:alt[id].tief30,stunden:alt[id].stunden,am:alt[id].am}:{}),...r};
 fs.writeFileSync(f,JSON.stringify({aus:alt},null,1));return aus}

if(process.argv[1]&&fileURLToPath(import.meta.url)==path.resolve(process.argv[1])){const [cmd,sys]=process.argv.slice(2),o=n=>{const i=process.argv.indexOf(n);return i>0?+process.argv[i+1]:0};
 if(cmd=='rechnen'&&sys)await rechnen(sys,{grenze:o('--grenze')||0,stufe:o('--stufe')||1,min:o('--min'),stunden:o('--stunden'),prozesse:o('--prozesse')||16,faeden:o('--faeden')||1});
 else if(cmd=='packen'&&sys)await packen(sys);
 else if(cmd=='folgen'&&sys)await folgenSchreiben(sys=='alle'?Object.keys(SYSTEME):[sys]);
 else if(cmd=='pruefen')await pruefen(sys=='alle'||!sys?Object.keys(SYSTEME):[sys]);
 else if(cmd=='schaetzen')await schaetzen(sys=='alle'||!sys?Object.keys(SYSTEME):[sys],{zeit:o('--zeit'),tief:o('--tief')});
 else{console.log('Aufruf: node tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M] | rechnen <system> [--stufe 1|2] [--min P] [--stunden H] [--prozesse N] [--faeden T] [--grenze PLY] | packen <system> | folgen <system|alle> | pruefen [system|alle]');process.exit(1)}}
