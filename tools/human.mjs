// tree.json -> human.json {epd:[n,[[san,anteil,cp]],besteCp,besterZug]} und traps.json.  node human.mjs <stockfish> tree.json cache.json
import {Chess} from '../chess.js';import {createRequire} from 'module';import fs from 'fs';import {fork} from 'child_process';
const key=f=>f.split(' ').slice(0,4).join(' ');
if(process.argv[3]=='w'){const sf=createRequire(import.meta.url)(process.argv[2]);let cb=()=>{};const e=sf('lite-single',l=>cb(l));await new Promise(r=>setTimeout(r,1500));
 process.on('message',fs_=>{const out=[];const nx=()=>{const f=fs_.shift();if(!f)return process.send(out);let s=null;cb=l=>{const m=l.match(/score (cp|mate) (-?\d+).* pv (\S+)/);if(m)s=[m[1]=='mate'?(m[2]>0?1e4-m[2]*10:-1e4-m[2]*10):+m[2],m[3]];if(/^bestmove/.test(l)){out.push([f,s||[-1e4,'']]);nx()}};e.processCommand('position fen '+f+' 0 1');e.processCommand('go depth 12')};nx()});process.send([]);
}else{const[,,sf,tf,cf]=process.argv,T=JSON.parse(fs.readFileSync(tf)),E=fs.existsSync(cf)?JSON.parse(fs.readFileSync(cf)):{},kids={},todo=new Set;
 for(const f in T){todo.add(key(f));kids[f]=[];for(const[s,n]of T[f].m){if(n/T[f].n<.015)continue;const c=new Chess(f+' 0 1');c.move(s);kids[f].push([s,n,key(c.fen()),c.isCheckmate(),c.isDraw()]);if(!c.isGameOver())todo.add(key(c.fen()))}}
 const q=[...todo].filter(k=>!E[k]);console.log(Object.keys(T).length,'Stellungen,',q.length,'zu bewerten');const t0=Date.now(),max=+process.argv[5]||1e9;
 await new Promise(done=>{let live=4;for(let i=0;i<4;i++){const p=fork(process.argv[1],[sf,'w']);p.on('message',o=>{for(const[f,s]of o)E[f]=s;const b=Date.now()-t0<max*1e3?q.splice(0,40):[];if(b.length)p.send(b);else{p.kill();--live||done()}})}});
 fs.writeFileSync(cf,JSON.stringify(E));console.log('offen',q.length);if(q.length)process.exit(3);
 const names=JSON.parse(fs.readFileSync('openings.json')),H={},byKey={};for(const f in T)byKey[key(f)]=f;
 for(const f in T){const k=key(f),v=kids[f].map(([s,n,c,m,d])=>[s,+(n/T[f].n).toFixed(3),m?1e4:d?0:-E[c][0]]),b=Math.max(E[k][0],...v.map(x=>x[2]));let bs=v.find(x=>x[2]==b)?.[0];if(!bs){const u=E[k][1],c=new Chess(f+' 0 1');bs=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san}H[k]=[T[f].n,v.slice(0,8),b,bs]}
 fs.writeFileSync('human.json',JSON.stringify(H));
 const nm=l=>{const c=new Chess();let n='';for(const s of l){c.move(s);n=names[c.fen().split(' ').slice(0,3).join(' ')]||n}return n.slice(4)},X=[];
 for(const f in T){const P=H[key(f)];for(const[s,n,ck]of kids[f]){const C=H[ck];if(!C||C[0]<150)continue;const cp=-C[2],cost=Math.max(0,P[2]-cp),bad=C[1].filter(m=>C[2]-m[2]>=150&&-m[2]>=120),p=bad.reduce((a,m)=>a+m[1],0);
  if(p<.25||cost>90||cp<-70||cp>170)continue;bad.sort((a,b)=>b[1]-a[1]);const l=T[f].l.split(' ').filter(Boolean).concat(s);X.push({name:nm(l),line:l.join(' '),side:l.length%2?'w':'b',n:C[0],p:+p.toFixed(2),cost,safe:cp,best:C[3],bad:bad[0][0],badp:bad[0][1],reach:T[f].n})}}
 X.sort((a,b)=>b.p*Math.log(b.n)-a.p*Math.log(a.n));const cnt={},R=[];for(const x of X){const k=x.name.split(/[:,]/)[0]+x.side;if((cnt[k]||0)>=5||R.some(y=>y.n==x.n&&y.bad==x.bad||y.bad==x.bad&&y.best==x.best&&y.side==x.side&&y.name.split(':')[0]==x.name.split(':')[0]))continue;cnt[k]=(cnt[k]||0)+1;R.push(x)}
 fs.writeFileSync('traps.json',JSON.stringify(R));console.log(X.length,'Kandidaten,',R.length,'behalten');process.exit()}
