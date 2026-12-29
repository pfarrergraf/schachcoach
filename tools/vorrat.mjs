// Vorrat (TASKS.md, Abschnitt VR; Format im Kopf von vorrat.js, Beschreibung docs/vorrat.md).
//   node tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M]
//     zählt den Baum ohne Engine (human.json, elite.json, book.json, repertoire.json, traps.json) und schätzt
//     Stellungen, Rechenzeit und Dateigröße. --zeit N rechnet N Stichproben mit Tiefe 24 und drei Varianten,
//     --tief M davon M mit Tiefe 30 (nice -n 15 und STOCKFISH=$HOME/.local/bin/stockfish setzen, 16 Fäden).
// Zwischenstände liegen außerhalb des Repositorys unter $HOME/.cache/schachcoach-vorrat.
import fs from 'fs';import os from 'os';import path from 'path';import zlib from 'zlib';import {fileURLToPath} from 'url';
import {Chess} from '../chess.js';import {epd,K} from '../vorrat.js';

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
// Baum ohne Engine ablaufen. Eigene Stellung: Repertoirezug, sonst book.json, elite.json, human.json (Ersatz für den
// besten Zug). Gegner: Züge ab 2 % (human.json), dazu der häufigste Großmeisterzug als Ersatz für die beste Verteidigung,
// dazu die Fallenlinien. Ohne Daten vor Zug 14 läuft eine Linie mit je einem Zug weiter (gezählt, nicht gespielt).
export function zaehle(id,D){const S=SYSTEME[id],rep=repertoire(D.R[S.rep]),k=new Map;let rest=0,restNodes=[];
 const H=D.H,El=D.E,B=D.B;
 const eigeneZuege=(c,e)=>{const m=rep.get(e)||top(B[e],v=>v[0])||El[e]?.[1]?.[0]?.[0]||H[e]?.[1]?.[0]?.[0];return m?[m]:[]};
 const fallen=D.T.filter(t=>{const c=new Chess;const z=t.line.split(' ');const v=S.vor?S.vor.split(' '):[];
  if(v.some((m,i)=>z[i]!=m))return false;let eig=0;for(let i=0;i<z.length;i++){const am=c.turn();
   if(i>=v.length&&am==S.seite&&eig<S.fest){const r=rep.get(epd(c.fen()));if(r&&r!=z[i])return false;if(!r&&S.erst&&i==0&&z[i]!=S.erst)return false;eig++}
   if(!c.move(z[i]))return false}return true});
 const zwang=new Map;// EPD -> Züge, die eine Falle verlangt
 for(const t of fallen){const c=new Chess;for(const m of[...t.line.split(' '),t.bad,t.punish]){const e=epd(c.fen());(zwang.get(e)||zwang.set(e,new Set).get(e)).add(m);if(!c.move(m))break}}
 const lauf=(c,ply)=>{const e=epd(c.fen());if(k.has(e))return;const eigen=c.turn()==S.seite,h=H[e];
  const node={ply,eigen,p:h?.[0]||0,z:[],extra:0,falle:zwang.has(e)};k.set(e,node);if(ply>=MAXPLY||c.isGameOver())return;
  let z;if(eigen){z=eigeneZuege(c,e);node.extra=(h?.[1]||[]).filter(([m,a])=>a>=K.ANTEIL_MIN&&!z.includes(m)).length}
  else{z=(h?.[1]||[]).filter(([,a])=>a>=K.ANTEIL_MIN).map(([m])=>m);const g=El[e]?.[1]?.[0]?.[0]||(h?null:top(B[e],v=>v[0]));if(g&&!z.includes(g))z.push(g)}
  for(const m of zwang.get(e)||[])if(!z.includes(m))z.push(m);
  if(!z.length){rest+=MAXPLY-ply;restNodes.push(e);return}
  for(const m of z){const d=new Chess(c.fen());if(!d.move(m))continue;node.z.push(m);lauf(d,ply+1)}};
 const c=new Chess;for(const m of S.vor?S.vor.split(' '):[])c.move(m);lauf(c,c.history().length);
 return{id,k,rest,restNodes,fallen:fallen.map(t=>t.name)}}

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

async function stichprobe(Z,n,m){const {pool}=await import('./engine.mjs');const E=await pool(PROZESSE,{threads:FADEN/PROZESSE,hash:256});
 const L=[...Z.k.entries()].filter(([,x])=>x.ply<MAXPLY),pick=Array.from({length:Math.min(n,L.length)},(_,i)=>L[Math.floor(i*L.length/n)]);
 const zeit=[],tief=[];let eng=0,eig=0;
 await Promise.all(pick.map(async([e,x],i)=>{const t0=Date.now();const r=await E.analyse(e+' 0 1',{depth:TIEFE,multi:MULTI});zeit.push((Date.now()-t0)/1e3);
  if(x.eigen){eig++;if(r[1]&&r[0].cp-r[1].cp<K.GLEICH_CP)eng++}
  if(i<m){const t1=Date.now();await E.analyse(e+' 0 1',{depth:TIEF,multi:MULTI});tief.push((Date.now()-t1)/1e3)}}));
 E.close();const mit=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;return{n:zeit.length,s24:mit(zeit),s30:mit(tief),n30:tief.length,eng:eig?eng/eig:0}}

async function schaetzen(ids,{zeit=0,tief=0}={}){const D={H:J('human.json'),E:J('elite.json'),B:J('book.json'),T:J('traps.json'),R:J('repertoire.json')};const aus={};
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
 if(cmd=='schaetzen')await schaetzen(sys=='alle'||!sys?Object.keys(SYSTEME):[sys],{zeit:o('--zeit'),tief:o('--tief')});
 else{console.log('Aufruf: node tools/vorrat.mjs schaetzen <system|alle> [--zeit N] [--tief M]');process.exit(1)}}
