// Stellungsbaum für ein Kapitel (kapitel.js): Züge von Spielern deiner Stärke (human.json), Meisterzüge (.cache/kap-gm.json aus pgnmentor) und Stockfish, für beide Farben.
// node tools/kapitel-baum.mjs vorstoss [Stellungen=3500] [ms=1000]   (WSL2, nativer Stockfish; Zwischenspeicher .cache/kap-sf.json, ein zweiter Lauf rechnet nur Neues)
// -> kapitel/<id>.json {start:'e4 c6 …', k:[[[san, cp aus Sicht des Ziehenden, Anteil Spieler in %, Anteil Meister in %, Zielknoten oder -1, 1 = Köder] …] …]}; Knoten 0 = Stellung nach start
import fs from 'fs';import {Chess} from '../chess.js';import {pool} from './engine.mjs';
const id=process.argv[2]||'vorstoss',N=+process.argv[3]||3500,ms=+process.argv[4]||1000,TIEF=38,lies=f=>JSON.parse(fs.readFileSync(f)),epd=f=>f.split(' ').slice(0,4).join(' ');
const {KAPITEL}=await import('../kapitel/'+id+'.js'),H=lies('human.json'),G=lies('.cache/kap-gm.json'),ZW='.cache/kap-sf.json',Z=fs.existsSync(ZW)?lies(ZW):{};
const E=await pool(26,{threads:1,hash:128});let gerechnet=0;
const sf=async(fen,multi,t)=>{const k=epd(fen),z=Z[k];if(z&&z.m>=multi&&z.t>=t)return z.l;const c=new Chess(fen);if(c.isGameOver())return[];const r=await E.analyse(fen,{time:t,multi});gerechnet++;Z[k]={m:multi,t,l:r.map(x=>[c.move({from:x.pv[0].slice(0,2),to:x.pv[0].slice(2,4),promotion:x.pv[0][4]}).san,x.cp,(c.undo(),x.pv.slice(0,8).join(' '))])};return Z[k].l};
const flach=async fen=>{const k='~'+epd(fen);if(Z[k])return Z[k];const c=new Chess(fen),r=await E.analyse(fen,{depth:3,multi:4});return Z[k]=r.map(x=>{const s=c.move({from:x.pv[0].slice(0,2),to:x.pv[0].slice(2,4),promotion:x.pv[0][4]}).san;c.undo();return s})};
const gw=c=>100/(1+Math.exp(-.00368208*c)),c0=new Chess();for(const s of KAPITEL.start.split(' '))c0.move(s);
const K=new Map,Q=new Map([[epd(c0.fen()),{fen:c0.fen(),p:1,ply:KAPITEL.start.split(' ').length}]]);
// Feste Wege (Fallen, Aufgaben): jede Stellung darauf gehört in den Baum
const fest=new Map;for(const w of KAPITEL.wege()){const c=new Chess();for(const s of w.split(' ').filter(Boolean)){const e=epd(c.fen());(fest.get(e)||fest.set(e,new Set).get(e)).add(c.move(s).san)}}
while(Q.size&&K.size<N){const b=[...Q].sort((x,y)=>y[1].p-x[1].p).slice(0,Math.min(200,N-K.size));b.forEach(([k])=>Q.delete(k));
 await Promise.all(b.map(async([k,q])=>{const c=new Chess(q.fen);if(c.isGameOver()){K.set(k,{...q,z:[]});return}
  const l=await sf(q.fen,10,ms),h=H[k]?.[0]>=60?H[k][1]:[],g=G[k]||{},gn=Object.values(g).reduce((a,x)=>a+x[0],0),best=l[0][1],M=new Map(l.map(([s,cp])=>[s,{s,cp,h:0,g:0}]));
  for(const[s,a]of h)(M.get(s)||M.set(s,{s,h:0,g:0}).get(s)).h=a;for(const[s,[n]]of Object.entries(g))if(gn>=8&&n/gn>=.03)(M.get(s)||M.set(s,{s,h:0,g:0}).get(s)).g=n/gn;
  // Köder: sieht bei flacher Suche gut aus, verliert bei tiefer viel
  const b0=l[0][0].replace(/[+#]/g,''),best0=b0.includes('x')?b0:'';const fl=await flach(q.fen);for(const s of fl)if(!M.has(s))M.set(s,{s,h:0,g:0});
  for(const s of fest.get(k)||[])(M.get(s)||M.set(s,{s,h:0,g:0}).get(s)).fest=1;
  for(const s of fl){const m=M.get(s);if(m.cp==null){const d=new Chess(q.fen);d.move(s);const r=await sf(d.fen(),1,Math.min(ms,600));m.cp=r.length?-r[0][1]:d.isCheckmate()?1e4:0}m.k=gw(best)-gw(m.cp)>=10&&gw(best)>=25&&!(q.schlag&&best0.endsWith(q.schlag))}
  const z=[...M.values()].filter(m=>m.fest||m.k||m.h>=.02||m.g>=.04||m.cp!=null&&best-m.cp<=30&&l.findIndex(x=>x[0]==m.s)<5);
  for(const m of z){const d=new Chess(q.fen);d.move(m.s);m.fen=d.fen();if(m.cp==null){const r=await sf(m.fen,1,Math.min(ms,600));m.cp=r.length?-r[0][1]:d.isCheckmate()?1e4:0}
   const nah=m.k?.1:m.cp!=null&&best-m.cp<=30?.12:0,p=m.fest?1:q.p*Math.max(h.length&&gn>=8?(m.h+m.g)/2:h.length?m.h:m.g,nah);m.p=p}
  K.set(k,{...q,z})}));
 for(const[k]of b)for(const m of K.get(k).z){const e=epd(m.fen);if(K.has(e)||K.get(k).ply+1>=TIEF&&m.p<1)continue;const o=Q.get(e);if(!o||o.p<m.p)Q.set(e,{fen:m.fen,p:m.p,ply:K.get(k).ply+1,schlag:m.s.includes('x')&&m.s.replace(/[+#]/g,'').slice(-2)})}
 fs.writeFileSync(ZW,JSON.stringify(Z));console.log(K.size,'Stellungen',gerechnet,'gerechnet, p',b.at(-1)[1].p.toExponential(1))}
E.close();
// Endwerte: hat der Zielknoten eine eigene Rechnung, gilt deren Ergebnis
const nr=new Map([...K.keys()].map((k,i)=>[k,i])),aus=[...K].map(([k,n])=>n.z.map(m=>{const e=epd(m.fen),t=nr.get(e)??-1,b=t>=0&&K.get(e).z.length?-Math.max(...K.get(e).z.map(x=>x.cp)):m.cp;return[m.s,Math.round(b),Math.round(m.h*100),Math.round(m.g*100),t,...(m.k?[1]:[])]}).sort((a,b)=>b[1]-a[1]));
fs.writeFileSync(`kapitel/${id}.json`,JSON.stringify({start:KAPITEL.start,k:aus}));console.log('fertig',aus.length,'Stellungen',(fs.statSync(`kapitel/${id}.json`).size/1e3|0)+' kB, tiefste',Math.max(...[...K.values()].map(n=>n.ply)))
