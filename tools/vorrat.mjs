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
// Zwischenstände liegen außerhalb des Repositorys unter $HOME/.cache/schachcoach-vorrat.
import fs from 'fs';import os from 'os';import path from 'path';import zlib from 'zlib';import {fileURLToPath} from 'url';
import {Chess} from '../chess.js';import {epd,K,folge,art,V,weiter as weiterVon,folgezug as folgezugVon} from '../vorrat.js';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),J=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
export const CACHE=path.join(os.homedir(),'.cache','schachcoach-vorrat');
export const TIEFE=24,TIEF=30,MULTI=3,MAXPLY=28,ENTSCHIEDEN=300,FADEN=16,PROZESSE=4;
// Systeme in der Reihenfolge von TASKS.md (VR.2, VR.3). vor = feste Züge ab der Grundstellung, danach verzweigt der Baum.
// fest = so viele eigene Züge nach `vor` müssen dem Repertoire folgen, damit eine Falle zum System gehört.
export const SYSTEME={
 london:{name:'Londoner System',seite:'w',rep:'weiss',vor:'',fest:2,erst:'d4'},
 caro:{name:'Caro-Kann',seite:'b',rep:'schwarz',vor:'e4',fest:1},
 slaw:{name:'Slawisch',seite:'b',rep:'schwarz',vor:'d4 d5 c4',fest:1},
 ital:{name:'Italienisch',seite:'w',rep:'weiss',vor:'e4 e5 Nf3 Nc6',fest:1},
};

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
export function zwangslinien(id,D,rep=repertoire(D.R[SYSTEME[id].rep])){const S=SYSTEME[id],v=S.vor?S.vor.split(' '):[];
 const passt=z=>{const c=new Chess;
  if(v.some((m,i)=>z[i]!=m))return false;let eig=0;for(let i=0;i<z.length;i++){const am=c.turn();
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
export function zaehle(id,D){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),k=new Map;let rest=0,restNodes=[];
 const H=D.H,El=D.E,B=D.B;
 const eigeneZuege=(c,e)=>{const m=rep.get(e)||top(B[e],v=>v[0])||El[e]?.[1]?.[0]?.[0]||H[e]?.[1]?.[0]?.[0];return m?[m]:[]};
 const {fallen,zwang}=zwangslinien(id,D,rep);
 const lauf=(c,ply)=>{const e=epd(c.fen());if(k.has(e))return;const eigen=c.turn()==S.seite,h=H[e];
  const node={ply,eigen,p:h?.[0]||0,z:[],extra:0,falle:zwang.has(e)};k.set(e,node);if(ply>=MAXPLY||c.isGameOver())return;
  let z;if(eigen){z=eigeneZuege(c,e);node.extra=(h?.[1]||[]).filter(([m,a])=>a>=K.ANTEIL_MIN&&!z.includes(m)).length}
  else{z=(h?.[1]||[]).filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m);const g=El[e]?.[1]?.[0]?.[0]||(h?null:top(B[e],v=>v[0]));if(g&&!z.includes(g))z.push(g)}
  for(const m of zwang.get(e)?.keys()||[])if(!z.includes(m))z.push(m);
  if(!z.length){rest+=MAXPLY-ply;restNodes.push(e);return}
  for(const m of z){const d=new Chess(c.fen());if(!d.move(m))continue;node.z.push(m);lauf(d,ply+1)}};
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);lauf(c,c.history().length);
 return{id,k,rest,restNodes,fallen}}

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
 for(const e0 of Z.restNodes){const c=new Chess(e0+' 0 1');for(let i=Z.k.get(e0).ply;i<MAXPLY;i++){const L=c.moves();if(!L.length)break;const m=pick(L);c.move(m);
  const e=epd(c.fen());if(k[e]||i+1>=MAXPLY)continue;const nx=c.moves();if(!nx.length)break;knoten(e,c.turn()==SYSTEME[Z.id].seite,[pick(nx)],0,0,null)}}
 const s=JSON.stringify({v:1,id:Z.id,k});return{stellungen:Object.keys(k).length,roh:s.length,gzip:zlib.gzipSync(s,{level:9}).length}}

// ---- Rechnen (VR.2, VR.3) ----
// Zwischenstand: $CACHE/<id>.jsonl, je fertige Stellung eine Zeile, roh wie die Engine sie liefert (packen rechnet um):
//   {v, e: EPD, ply, t: Tiefe, multi, l:[{cp, pv:[uci], depth}], x?:{SAN:{cp, pv, depth}}}
//   cp in l aus Sicht der Seite am Zug; x = häufige eigene Züge außerhalb der drei Varianten, gerechnet in der Stellung
//   nach dem Zug (Tiefe TIEFE-1), cp also aus Sicht des Gegners.
// Baum Halbzug für Halbzug (Breitensuche, je EPD einmal): eigene Stellung folgt dem Repertoirezug, sonst dem besten Zug;
// Gegner mit allen Zügen ab 2 % (human.json) und der besten Verteidigung. Fallen- und Lektionslinien laufen immer bis zu
// ihrem Ende. Sonst endet eine Linie ab ±ENTSCHIEDEN (eigene Sicht) und bei Halbzug MAXPLY.
export const RV=1;
export function lies(datei){const M=new Map;if(!fs.existsSync(datei))return M;
 for(const z of fs.readFileSync(datei,'utf8').split('\n')){if(!z.trim())continue;let r;try{r=JSON.parse(z)}catch{continue}// abgebrochene letzte Zeile
  if(r?.v===RV&&r.multi===MULTI&&r.e&&Array.isArray(r.l))M.set(r.e,r)}return M}

// Sperrdatei mit PID: false, wenn ein anderer lebender Prozess sie hält; sonst übernehmen
const lebt=pid=>{try{process.kill(pid,0);return true}catch(x){return x.code=='EPERM'}};
export function sperre(datei,pid=process.pid){try{const alt=+fs.readFileSync(datei,'utf8').trim();if(alt&&alt!=pid&&lebt(alt))return false}catch{}
 fs.mkdirSync(path.dirname(datei),{recursive:true});fs.writeFileSync(datei,String(pid));return true}
export const entsperre=(datei,pid=process.pid)=>{try{if(+fs.readFileSync(datei,'utf8').trim()==pid)fs.unlinkSync(datei)}catch{}};

const sanVon=(fen,uci)=>{try{const c=new Chess(fen);return c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]})?.san||null}catch{return null}};
const nach=(fen,m)=>{try{const c=new Chess(fen);return c.move(m)?c.fen():null}catch{return null}};

// Züge, mit denen der Baum nach einer gerechneten Stellung weitergeht (rein; Tests ohne Engine)
export function kinder(fen,r,{S,rep,H,zwang,ply,maxply=MAXPLY}){const e=epd(fen),eigen=fen.split(' ')[1]==S.seite,z=[...(zwang.get(e)?.keys()||[])];
 const c=new Chess(fen);if(c.isGameOver()||!r.l.length)return z;
 const cp=r.l[0].cp,v=eigen?cp:-cp;if(ply>=maxply||Math.abs(v)>=ENTSCHIEDEN)return z;
 const best=sanVon(fen,r.l[0].pv[0]),L=eigen?[rep.get(e)||best]:[...(H[e]?.[1]||[]).filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m),best];
 for(const m of L)if(m&&!z.includes(m))z.push(m);return z}

// Eine Stellung rechnen: Tiefe TIEFE mit MULTI Varianten, Tiefe TIEF an knappen eigenen Stellungen und an Fallen,
// dazu häufige eigene Züge außerhalb der Varianten, die nicht ohnehin als Kind gerechnet werden
export async function stelle(E,fen,{S,rep,H,zwang}){const e=epd(fen),eigen=fen.split(' ')[1]==S.seite;
 let l=await E.analyse(fen,{depth:TIEFE,multi:MULTI}),t=TIEFE;
 if(zwang.has(e)||(eigen&&l[1]&&l[0].cp-l[1].cp<K.GLEICH_CP)){l=await E.analyse(fen,{depth:TIEF,multi:MULTI});t=TIEF}
 const r={v:RV,e,t,multi:MULTI,l:l.map(({cp,pv,depth})=>({cp,pv:pv.slice(0,16),depth}))};
 if(eigen){const pv=new Set(r.l.map(x=>sanVon(fen,x.pv[0]))),kind=new Set([rep.get(e),...(zwang.get(e)?.keys()||[])]),x={};
  for(const [m,a] of H[e]?.[1]||[])if(a>=K.ANTEIL_MIN&&!pv.has(m)&&!kind.has(m)){const f=nach(fen,m);if(!f)continue;
   const y=(await E.analyse(f,{depth:TIEFE-1,multi:1}))[0];if(y)x[m]={cp:y.cp,pv:y.pv.slice(0,16),depth:y.depth}}
  if(Object.keys(x).length)r.x=x}
 return r}

// Ganzen Baum rechnen. E: Engine (analyse), datei: Zwischenstand. Fertige Stellungen werden übersprungen, außer eine
// Stellung liegt inzwischen auf einer Fallenlinie und hat noch nicht Tiefe TIEF (die neue Zeile gilt, lies() nimmt die letzte).
export async function rechne(id,D,{E,datei,maxply=MAXPLY,log=()=>{}}){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),{zwang}=zwangslinien(id,D,rep),ctx={S,rep,H:D.H,zwang};
 const fertig=lies(datei),seen=new Set,t0=Date.now();let ebene=[],neu=0;
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);ebene.push(c.fen());seen.add(epd(c.fen()));let ply=c.history().length;
 fs.mkdirSync(path.dirname(datei),{recursive:true});
 while(ebene.length){const naechste=[];
  await Promise.all(ebene.map(async fen=>{const e=epd(fen);let r=fertig.get(e);if(r&&zwang.has(e)&&r.t<TIEF)r=null;// erst später zur Falle geworden
   if(!r){r={...await stelle(E,fen,ctx),ply};fs.appendFileSync(datei,JSON.stringify(r)+'\n');fertig.set(e,r);neu++}
   for(const m of kinder(fen,r,{...ctx,ply,maxply})){const f=nach(fen,m);if(!f)continue;const k=epd(f);if(seen.has(k))continue;seen.add(k);naechste.push(f)}}));
  log(`Halbzug ${ply}: ${ebene.length} Stellungen, neu gerechnet ${neu}, ${((Date.now()-t0)/6e4).toFixed(1)} min`);ebene=naechste;ply++}
 return{stellungen:seen.size,neu}}

// ---- Packen (VR.2, VR.3): Paket vorrat/<id>.json aus dem Zwischenstand (Format: Kopf von vorrat.js) ----
// Baum wie beim Rechnen; Stellungen ohne Rechnung fehlen (ein Paket aus einem laufenden Lauf ist ein Teilbaum).
// Zug-Werte: Varianten aus der Stellung selbst; Züge im Baum außerhalb der Varianten aus dem Kind (Tiefe des Kinds);
// häufige eigene Züge aus x. `f` fehlt, wenn das Kind im Paket steht (dann gilt weg()). Folgen höchstens FOLGE Halbzüge.
export const FOLGE=8;
const sanFolge=(fen,pv,max=FOLGE)=>{const c=new Chess(fen),f=[];for(const u of pv){if(f.length>=max)break;try{const m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!m)break;f.push(m.san)}catch{break}}return f};
export function packe(id,D,M,{erzeugt=new Date().toISOString().slice(0,10)}={}){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),{zwang}=zwangslinien(id,D,rep),ctx={S,rep,H:D.H,zwang};
 const namen=new Map(Object.entries(D.O||{})),fens=new Map,ply=new Map;
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);let ebene=[c.fen()],p0=c.history().length;fens.set(epd(c.fen()),c.fen());ply.set(epd(c.fen()),p0);
 const kids=new Map;// EPD -> [[SAN, Kind-EPD]]
 while(ebene.length){const nx=[];for(const fen of ebene){const e=epd(fen),r=M.get(e);if(!r)continue;const L=[];
   for(const m of kinder(fen,r,{...ctx,ply:ply.get(e)})){const f=nach(fen,m);if(!f)continue;const k=epd(f);if(!M.has(k))continue;L.push([m,k]);
    if(!fens.has(k)){fens.set(k,f);ply.set(k,ply.get(e)+1);nx.push(f)}}kids.set(e,L)}ebene=nx;p0++}
 const k={};
 for(const [e,fen] of fens){const r=M.get(e);if(!r)continue;const eigen=fen.split(' ')[1]==S.seite,best=r.l[0]?.cp??0,h=D.H[e],p=h?.[0]||0,z=[],im=new Map(kids.get(e)||[]);
  const add=(m,cp,t,pv)=>{if(z.some(y=>y.m==m))return;const d=Math.max(0,best-cp),o={m,k:z.length?(art(d)=='b'?'g':art(d)):'b',d,t};
   const hm=h?.[1]?.find(y=>y[0]==m);if(hm){o.a=hm[1];o.n=Math.round(hm[1]*p)}
   const f=nach(fen,m);if(!im.has(m)&&pv){const s=sanFolge(f,pv);if(s.length)o.f=s.join(' ')}
   const fa=zwang.get(e)?.get(m);if(fa)o.fa=fa;if(eigen&&rep.get(e)==m)o.rep=1;z.push(o)};
  for(const x of r.l){const m=sanVon(fen,x.pv[0]);if(m)add(m,x.cp,r.t,x.pv.slice(1))}
  for(const [m,kk] of im){const y=M.get(kk);if(y?.l[0])add(m,-y.l[0].cp,y.t,null)}
  for(const [m,y] of Object.entries(r.x||{}))add(m,-y.cp,y.depth,y.pv);
  const v=eigen?best:-best,n=namen.get(e);k[e]={...(n?{n}:{}),e:[v,r.t],...(p?{p}:{}),z}}
 return{v:V,id,name:S.name,seite:S.seite,erzeugt,sf:{tiefe:TIEFE,schluessel:TIEF,multi:MULTI},k}}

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

async function rechnen(id,{grenze=MAXPLY}={}){const datei=path.join(CACHE,id+'.jsonl'),lock=path.join(CACHE,id+'.lock');
 if(!SYSTEME[id])throw Error('Unbekanntes System: '+id);
 if(!sperre(lock)){console.log('Läuft schon (PID '+fs.readFileSync(lock,'utf8').trim()+'), nicht neu gestartet.');return}
 const frei=()=>entsperre(lock);process.on('exit',frei);for(const s of['SIGTERM','SIGINT','SIGHUP'])process.on(s,()=>process.exit(1));
 const {pool}=await import('./engine.mjs');const E=await pool(PROZESSE,{threads:FADEN/PROZESSE,hash:256});
 console.log(new Date().toISOString(),'rechnen',id,'Engine',E.kind,E.path,'Prozesse',PROZESSE,'Fäden',FADEN,'bis Halbzug',grenze);
 try{const r=await rechne(id,await daten(),{E,datei,maxply:grenze,log:s=>console.log(new Date().toISOString(),s)});console.log('fertig',JSON.stringify(r))}
 finally{E.close()}}

async function packen(id){const D=await daten(),M=lies(path.join(CACHE,id+'.jsonl')),P=packe(id,D,M),s=JSON.stringify(P);
 fs.mkdirSync(path.join(ROOT,'vorrat'),{recursive:true});fs.writeFileSync(path.join(ROOT,'vorrat',id+'.json'),s);
 const r={gerechnet:M.size,stellungen:Object.keys(P.k).length,roh:s.length,gzip:zlib.gzipSync(s,{level:9}).length,abdeckung:abdeckung(P)};console.log(id,JSON.stringify(r));return r}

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
 if(cmd=='rechnen'&&sys)await rechnen(sys,{grenze:o('--grenze')||MAXPLY});
 else if(cmd=='packen'&&sys)await packen(sys);
 else if(cmd=='schaetzen')await schaetzen(sys=='alle'||!sys?Object.keys(SYSTEME):[sys],{zeit:o('--zeit'),tief:o('--tief')});
 else{console.log('Aufruf: node tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M] | rechnen <system> [--grenze PLY] | packen <system>');process.exit(1)}}
