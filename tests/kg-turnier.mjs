// Turnier der Stärken (KG.1, vorab; das Gate rechnet nichts davon):
//   node tests/kg-turnier.mjs [--paare 1-2,2-3,…] [--partien 200] [--faeden 8] [--aus tests/kg-turnier-ergebnis.mjs]
// Je Paar spielt die stärkere Seite die Hälfte der Partien mit Weiß. Höchstens 300 Halbzüge, danach remis.
// Ab Stärke 6 rechnet Stockfish ($STOCKFISH, sonst ~/.local/bin/stockfish) mit einem Faden je Arbeiter, nice 15.
// Ergebnis: Siege, Remis, Niederlagen der stärkeren Seite, Rochaden, Geschenke und Verstöße gegen die Geschenkregel.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';
import {Chess} from '../chess.js';import {zug,zufall,einschaetzen} from '../kinder/gegner.js';
const SF=process.env.STOCKFISH||os.homedir()+'/.local/bin/stockfish';

function motor(){const p=spawn('nice',['-n','15',SF],{stdio:['pipe','pipe','ignore']});let puffer='',cb=null;
 p.stdout.on('data',d=>{puffer+=d;let i;while((i=puffer.indexOf('\n'))>=0){const l=puffer.slice(0,i).trim();puffer=puffer.slice(i+1);cb?.(l)}});
 const send=s=>p.stdin.write(s+'\n');send('uci');send('setoption name Threads value 1');send('setoption name Hash value 16');
 const rechne=(fen,{multi=1,depth=6})=>new Promise(r=>{const o={};
  cb=l=>{const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);
   if(m)o[m[1]]={cp:m[2]=='mate'?(m[3]>0?1e4-m[3]*10:-1e4-m[3]*10):+m[3],pv:m[4].split(' ')};
   if(l.startsWith('bestmove')){cb=null;r(Object.values(o))}};
  send('setoption name MultiPV value '+multi);send('position fen '+fen);send('go depth '+depth)});
 return{rechne,ende:()=>p.kill()}}

async function partie(weiss,schwarz,seed,rechne){const c=new Chess(),rng=zufall(seed),g={w:{},b:{}},s={w:weiss,b:schwarz},
 st={rochade:{w:0,b:0},geschenkt:{w:0,b:0},verstoss:{w:0,b:0},zuege:{w:0,b:0}},spur={w:[],b:[]};
 while(!c.isGameOver()&&c.history().length<300){const f=c.turn(),fen=c.fen(),u=await zug(fen,{staerke:s[f],rng,rechne,gedaechtnis:g[f]});
  const x=einschaetzen(fen).find(y=>y.uci==u);st.zuege[f]++;spur[f].push(x.geschenkt?1:0);
  if(x.geschenkt){st.geschenkt[f]++;if(spur[f].slice(-4).reduce((a,b)=>a+b,0)>1)st.verstoss[f]++}
  if(x.flags.includes('k')||x.flags.includes('q'))st.rochade[f]=1;
  c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}
 const erg=c.isCheckmate()?(c.turn()=='w'?'b':'w'):'=',grund=c.isCheckmate()?'matt':c.isStalemate()?'patt':c.isInsufficientMaterial()?'material':c.isThreefoldRepetition()?'wiederholung':c.isDraw()?'50':'grenze';
 return{erg,grund,plies:c.history().length,...st}}

if(isMainThread){const arg=k=>{const i=process.argv.indexOf('--'+k);return i>0?process.argv[i+1]:null};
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
else{let m=null;parentPort.on('message',async a=>{if(!a){m?.ende();process.exit(0)}
  if(Math.max(a.weiss,a.schwarz)>5&&!m)m=motor();
  const r=await partie(a.weiss,a.schwarz,a.seed,m?.rechne);parentPort.postMessage({...a,...r})})}
