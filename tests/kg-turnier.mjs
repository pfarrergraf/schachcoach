// Turnier der Stärken (KG.1, vorab; das Gate rechnet nichts davon):
//   node tests/kg-turnier.mjs [--paare 1-2,2-3,…] [--partien 200] [--faeden 8] [--aus tests/kg-turnier-ergebnis.mjs]
// Je Paar spielt die stärkere Seite die Hälfte der Partien mit Weiß. Höchstens 300 Halbzüge, danach remis.
// Ab Stärke 6 rechnet Stockfish ($STOCKFISH, sonst ~/.local/bin/stockfish) mit einem Faden je Arbeiter, nice 15.
// Ergebnis: Siege, Remis, Niederlagen der stärkeren Seite, Rochaden, Geschenke und Verstöße gegen die Geschenkregel.
// Unabhängige Messung: node tests/kg-turnier.mjs --messung 30 [--tiefe 10] [--aus tests/kg-messung-ergebnis.mjs]
// Je Stärke 30 Partien gegen denselben Gegner (Stärke 4, Farben im Wechsel); ein zweiter Stockfish bewertet jede Stellung
// mit fester Tiefe, gezählt werden nur die Züge der gemessenen Stärke. Verlust eines
// Zugs = Bewertung davor + Bewertung danach (aus Sicht des Gegners), jede auf ±1000 Hundertstel begrenzt.
// Gezählt werden nur Züge, solange die Partie offen ist (Bewertung davor höchstens ±500), sonst kostet im verlorenen
// Stand nichts mehr etwas. Grober Fehler ab 300 Verlust. Geschenk nach der Engine: mindestens 200 Verlust, und nach dem Zug und den ersten
// Halbzügen der Hauptvariante des Richters (bis zum eigenen Zurückschlagen) fehlen mindestens zwei Bauerneinheiten.
// Verpasste Chancen zählen dort nicht. Doppelgeschenk = zwei solche in vier eigenen Zügen.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';
import {Chess} from '../chess.js';import {zug,zufall,einschaetzen,geschenkt} from '../kinder/gegner.js';
const SF=process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish';

function motor(){const p=spawn('nice',['-n','15',SF],{stdio:['pipe','pipe','ignore']});let puffer='',cb=null;
 p.stdout.on('data',d=>{puffer+=d;let i;while((i=puffer.indexOf('\n'))>=0){const l=puffer.slice(0,i).trim();puffer=puffer.slice(i+1);cb?.(l)}});
 const send=s=>p.stdin.write(s+'\n');send('uci');send('setoption name Threads value 1');send('setoption name Hash value 16');
 const rechne=(fen,{multi=1,depth=6})=>new Promise(r=>{const o={};
  cb=l=>{const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);
   if(m)o[m[1]]={cp:m[2]=='mate'?(m[3]>0?1e4-m[3]*10:-1e4-m[3]*10):+m[3],pv:m[4].split(' ')};
   if(l.startsWith('bestmove')){cb=null;r(Object.values(o))}};
  send('setoption name MultiPV value '+multi);send('position fen '+fen);send('go depth '+depth)});
 return{rechne,neu:()=>send('ucinewgame'),ende:()=>p.kill()}}

async function partie(weiss,schwarz,seed,rechne,fens){const c=new Chess(),rng=zufall(seed),g={w:{},b:{}},s={w:weiss,b:schwarz},
 st={rochade:{w:0,b:0},geschenkt:{w:0,b:0},verstoss:{w:0,b:0},zuege:{w:0,b:0}},spur={w:[],b:[]};
 while(!c.isGameOver()&&c.history().length<300){const f=c.turn(),fen=c.fen();fens?.push(fen);const u=await zug(fen,{staerke:s[f],rng,rechne,gedaechtnis:g[f]});
  const x=einschaetzen(fen).find(y=>y.uci==u),gs=geschenkt(fen,u);st.zuege[f]++;spur[f].push(gs?1:0);
  if(gs){st.geschenkt[f]++;if(spur[f].slice(-4).reduce((a,b)=>a+b,0)>1)st.verstoss[f]++}
  if(x.flags.includes('k')||x.flags.includes('q'))st.rochade[f]=1;
  c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}
 fens?.push(c.fen());const erg=c.isCheckmate()?(c.turn()=='w'?'b':'w'):'=',grund=c.isCheckmate()?'matt':c.isStalemate()?'patt':c.isInsufficientMaterial()?'material':c.isThreefoldRepetition()?'wiederholung':c.isDraw()?'50':'grenze';
 return{erg,grund,plies:c.history().length,...st}}

const KAPPE=1000,kappe=v=>Math.max(-KAPPE,Math.min(KAPPE,v));
const WERT={p:1,n:3,b:3,r:5,q:9,k:0},mat=(c,f)=>{let s=0;for(const z of c.board())for(const p of z)if(p)s+=p.color==f?WERT[p.type]:-WERT[p.type];return s};
function materialVerlust(fen,nach,pv){const c=new Chess(fen),f=c.turn(),vor=mat(c,f);c.load(nach);const k=pv.length>=4?4:pv.length>=2?2:pv.length;
 for(const u of pv.slice(0,k))try{c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{break}return vor-mat(c,f)}
const BEZUG=4;
async function messen(staerke,seed,weiss,m,richter,tiefe){m?.neu();richter.neu();const fens=[],r=await partie(weiss?staerke:BEZUG,weiss?BEZUG:staerke,seed,m?.rechne,fens),e=[],pvs=[];
 for(const fen of fens){const c=new Chess(fen);if(c.isGameOver()){e.push(c.isCheckmate()?-KAPPE:0);pvs.push([]);continue}
  const a=(await richter.rechne(fen,{multi:1,depth:tiefe}))[0];e.push(kappe(a?.cp??0));pvs.push(a?.pv||[])}
 const verlust={w:[],b:[]},geschenk={w:[],b:[]};for(let i=0;i+1<e.length;i++){const f=i%2?'b':'w',v=Math.max(0,e[i]+e[i+1]);
  const offen=Math.abs(e[i])<=500;
  verlust[f].push(offen?v:null);geschenk[f].push(offen&&v>=200&&materialVerlust(fens[i],fens[i+1],pvs[i+1])>=2?1:0)}
 const f=weiss?'w':'b';return{...r,verlust:verlust[f],geschenk:geschenk[f]}}

if(isMainThread){const arg=k=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:null};
 if(arg('messung')){const N=+arg('messung'),tiefe=+(arg('tiefe')||10),F=Math.min(8,+(arg('faeden')||8)),aus=arg('aus'),auftraege=[];
  for(let s=1;s<=8;s++)for(let i=0;i<N;i++)auftraege.push({messung:true,staerke:s,weissM:i%2==0,seed:900000+s*1000+i,tiefe});
  const ergebnisse=[];let naechster=0;const t0=Date.now();
  await Promise.all(Array.from({length:F},()=>new Promise(fertig=>{const w=new Worker(new URL(import.meta.url));
   const gib=()=>{if(naechster>=auftraege.length){w.postMessage(null);return}w.postMessage(auftraege[naechster++])};
   w.on('message',r=>{ergebnisse.push(r);if(ergebnisse.length%20==0)console.error(ergebnisse.length+'/'+auftraege.length,((Date.now()-t0)/1000).toFixed(0)+' s');gib()});
   w.on('exit',fertig);w.on('error',e=>{console.error(e);fertig()});gib()})));
  const zeilen=[];for(let s=1;s<=8;s++){let n=0,summe=0,grob=0,gesch=0,doppel=0,partienDoppel=0;const alle=[];
   for(const r of ergebnisse.filter(r=>r.staerke==s)){let hatte=false;const v=r.verlust,g=r.geschenk;
     for(let i=0;i<v.length;i++){if(v[i]==null)continue;n++;summe+=v[i];alle.push(v[i]);if(v[i]>=300)grob++;gesch+=g[i];
      if(g[i]&&g.slice(Math.max(0,i-3),i).some(Boolean)){doppel++;hatte=true}}
    if(hatte)partienDoppel++}
   alle.sort((a,b)=>a-b);zeilen.push({staerke:s,gegner:BEZUG,zuege:n,mittlererVerlust:Math.round(summe/n),medianVerlust:alle[n>>1],grobJeZug:+(grob/n).toFixed(3),
    geschenkeJeZug:+(gesch/n).toFixed(3),doppelgeschenke:doppel,partienMitDoppelgeschenk:partienDoppel})}
  for(const z of zeilen)console.log(`Stärke ${z.staerke}: ${z.zuege} Züge, mittlerer Verlust ${z.mittlererVerlust}, Median ${z.medianVerlust}, grobe Fehler je Zug ${z.grobJeZug}, Geschenke je Zug ${z.geschenkeJeZug}, Doppelgeschenke ${z.doppelgeschenke} in ${z.partienMitDoppelgeschenk} Partien`);
  if(aus){const j=JSON.stringify({stand:new Date().toISOString().slice(0,10),partienJeStaerke:N,gegner:BEZUG,tiefe,kappe:KAPPE,staerken:zeilen},null,1);
   fs.writeFileSync(aus,aus.endsWith('.mjs')?'// Erzeugt von tests/kg-turnier.mjs --messung (nicht von Hand ändern).\nexport default '+j+';\n':j+'\n')}
  console.error('fertig in',((Date.now()-t0)/1000).toFixed(0),'s');process.exit(0)}
 const paare=(arg('paare')||'1-2,2-3,3-4,4-5,5-6,6-7,7-8').split(',').map(p=>p.split('-').map(Number)),N=+(arg('partien')||200),
  F=Math.min(8,+(arg('faeden')||8)),aus=arg('aus'),auftraege=[];
 for(const[a,b]of paare)for(let i=0;i<N;i++){const stark=Math.max(a,b),schwach=Math.min(a,b),weiss=i%2?schwach:stark;
  auftraege.push({stark,schwach,weiss:weiss,schwarz:weiss==stark?schwach:stark,seed:stark*100000+schwach*1000+i})}
 const ergebnisse=[];let naechster=0;const t0=Date.now();
 await Promise.all(Array.from({length:F},()=>new Promise(fertig=>{const w=new Worker(new URL(import.meta.url),{workerData:{}});
  const gib=()=>{if(naechster>=auftraege.length){w.postMessage(null);return}w.postMessage(auftraege[naechster++])};
  w.on('message',r=>{ergebnisse.push(r);if(ergebnisse.length%50==0)console.error(ergebnisse.length+'/'+auftraege.length,((Date.now()-t0)/1000).toFixed(0)+' s');gib()});
  w.on('exit',fertig);w.on('error',e=>{console.error(e);fertig()});gib()})));
 const tab={};for(const r of ergebnisse){const k=r.stark+'-'+r.schwach,t=tab[k]??={stark:r.stark,schwach:r.schwach,partien:0,siege:0,remis:0,niederlagen:0,plies:0,
   rochade:{},geschenkeJeZug:{},verstoesse:0,gruende:{},_z:{},_g:{},_r:{},_n:{}};const fs_=r.weiss==r.stark?'w':'b',fw=fs_=='w'?'b':'w';t.partien++;t.plies+=r.plies;t.gruende[r.grund]=(t.gruende[r.grund]||0)+1;
  if(r.erg=='=')t.remis++;else if(r.erg==fs_)t.siege++;else t.niederlagen++;t.verstoesse+=r.verstoss.w+r.verstoss.b;
  for(const[f,st]of[[fs_,r.stark],[fw,r.schwach]]){t._z[st]=(t._z[st]||0)+r.zuege[f];t._g[st]=(t._g[st]||0)+r.geschenkt[f];t._r[st]=(t._r[st]||0)+r.rochade[f];t._n[st]=(t._n[st]||0)+1}}
 const zeilen=Object.values(tab).sort((a,b)=>a.stark-b.stark).map(t=>{for(const st in t._z){t.geschenkeJeZug[st]=+(t._g[st]/t._z[st]).toFixed(3);t.rochade[st]=+(t._r[st]/t._n[st]).toFixed(2)}
  t.plies=Math.round(t.plies/t.partien);t.siegQuote=+(t.siege/t.partien).toFixed(3);t.punkte=+((t.siege+t.remis/2)/t.partien).toFixed(3);delete t._z;delete t._g;delete t._r;delete t._n;return t});
 for(const t of zeilen)console.log(`${t.stark} gegen ${t.schwach}: Siege ${t.siege}, Remis ${t.remis}, Niederlagen ${t.niederlagen} von ${t.partien} (Sieg ${(t.siegQuote*100).toFixed(1)} %, Punkte ${(t.punkte*100).toFixed(1)} %), Ø ${t.plies} Halbzüge, Rochade ${JSON.stringify(t.rochade)}, Geschenke je Zug ${JSON.stringify(t.geschenkeJeZug)}, Verstöße ${t.verstoesse}, Ende ${JSON.stringify(t.gruende)}`);
 if(aus){const j=JSON.stringify({stand:new Date().toISOString().slice(0,10),partienJePaar:N,maxHalbzuege:300,paare:zeilen},null,1);
  fs.writeFileSync(aus,aus.endsWith('.mjs')?'// Erzeugt von tests/kg-turnier.mjs (nicht von Hand ändern).\nexport default '+j+';\n':j+'\n')}
 console.error('fertig in',((Date.now()-t0)/1000).toFixed(0),'s')}
else{let m=null,richter=null;parentPort.on('message',async a=>{if(!a){m?.ende();richter?.ende();process.exit(0)}
  if(a.messung){if(a.staerke>5&&!m)m=motor();richter??=motor();parentPort.postMessage({...a,...await messen(a.staerke,a.seed,a.weissM,a.staerke>5?m:null,richter,a.tiefe)});return}
  if(Math.max(a.weiss,a.schwarz)>5&&!m)m=motor();m?.neu();
  const r=await partie(a.weiss,a.schwarz,a.seed,m?.rechne);parentPort.postMessage({...a,...r})})}
