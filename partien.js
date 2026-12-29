// Eigene Lichess-Partien: vollständiger Import, Abgleich bei jedem Start, Auswertung im Hintergrund.
// Liegt in IndexedDB (nicht im Trainingsstand), weil es viele tausend Partien sein können.
import * as Li from './lichess.js';import {Chess} from './chess.js';import {analyse,quietFor,motor} from './engine.js';import{art,phase,lage,freizug} from'./muster.js';import{eigeneZuege} from'./kompetenz.js';import{sk} from'./zugang.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const fin=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=t.onerror=()=>no(t.error||Error('Der Speicher des Geräts ist voll.'))});
let dbp;const db=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open(sk('sc-partien'),2);
 r.onupgradeneeded=v=>{const d=r.result;let g;if(v.oldVersion<1){g=d.createObjectStore('g',{keyPath:'id'});g.createIndex('at','at');g.createIndex('todo','todo');d.createObjectStore('m')}else{d.deleteObjectStore('f');r.transaction.objectStore('m').delete('found');
   // Fassung 1 kannte noch keine Fehlerarten: Partien mit Fehlern noch einmal einreihen
   r.transaction.objectStore('g').openCursor().onsuccess=x=>{const c=x.target.result;if(!c)return;const q=c.value;if(q.n>0){delete q.n;q.todo=rang(q);c.update(q)}c.continue()}}
  d.createObjectStore('e',{keyPath:'fen'}).createIndex('rk','rk')};
 // Ein Tab mit alter Fassung hält den Speicher fest, bis er geschlossen wird
 r.onblocked=()=>{state.blockiert=true;tell()};
 r.onsuccess=()=>{state.blockiert=false;r.result.onversionchange=()=>{r.result.close();dbp=null};ok(r.result)};r.onerror=()=>{dbp=null;no(r.error)}});
// Zeitpunkt (ms), bis zu dem ein vom PC importiertes Profil die Partien schon ausgewertet hat: der Browser rechnet nur neuere
let ab=0;
const schnell=g=>/bullet/i.test(g.sp),rang=g=>(schnell(g)?0:1e14)+g.at;
const meta=async k=>rq((await db()).transaction('m').objectStore('m').get(k));
const setMeta=async(k,v)=>{const t=(await db()).transaction('m','readwrite');t.objectStore('m').put(v,k);return fin(t)};
const edge=async dir=>{const c=await rq((await db()).transaction('g').objectStore('g').index('at').openKeyCursor(null,dir));return c?.key};
// Beim Import oder Entfernen eines PC-Profils: gedeckte Partien aus der Auswertung nehmen, frühere wieder aufnehmen
export async function profilBis(ms){ms=ms||0;if(ab==ms&&await meta('pbis')===ms)return;ab=ms;await setMeta('pbis',ms);
 const t=(await db()).transaction('g','readwrite');t.objectStore('g').openCursor().onsuccess=e=>{const c=e.target.result;if(!c)return;const x=c.value;let w=false;
  if(x.at<=ab){if(x.todo){delete x.todo;x.pf=1;w=true}}else{if(x.pf){delete x.pf;w=true}if(x.pf===undefined&&x.n==null&&!x.todo&&x.me&&x.v=='standard'&&(x.mv||'').split(' ').length>=8){x.todo=rang(x);w=true}}
  if(w)c.update(x);c.continue()};await fin(t);await count()}
export const state={total:0,todo:0,found:0,fresh:0,busy:false,working:false,msg:'',at:0};
let tell=()=>{};export const onchange=f=>tell=f;
async function count(){if(ab===0&&!state.abGeladen){state.abGeladen=true;ab=await meta('pbis')||0}const t=(await db()).transaction('g'),g=t.objectStore('g');[state.total,state.todo]=await Promise.all([rq(g.count()),rq(g.index('todo').count())]);state.found=await meta('found')||0;tell()}
// Bedenkzeitpartien zuerst, Bullet zuletzt, jeweils die neuesten zuerst
const slim=(g,who)=>{const P=c=>g.players?.[c]||{},nm=c=>P(c).user?.name||'',me=nm('white').toLowerCase()==who.toLowerCase()?'w':nm('black').toLowerCase()==who.toLowerCase()?'b':null,n=(g.moves||'').split(' ').length;
 const r={id:g.id,at:g.createdAt,sp:g.speed,v:g.variant,me,w:nm('white'),b:nm('black'),win:g.winner?.[0]||'',st:g.status,op:g.opening?.name||'',mv:g.moves||'',el:P(me=='b'?'black':'white').rating||0,ge:P(me=='b'?'white':'black').rating||0};
 if(g.analysis?.length)r.ev=g.analysis.map(a=>a.eval??(a.mate==null?null:a.mate>0?1e4:-1e4));
 if(g.clocks?.length){r.ck=g.clocks.filter((_,i)=>i%2==(me=='b'?1:0)).map(x=>Math.round(x/100));r.inc=g.clock?.increment||0;r.t0=g.clock?.initial||0}
 if(me&&g.variant=='standard'&&n>=8){if(r.at<=ab)r.pf=1;else r.todo=rang(r)}return r};
async function put(l,who){const t=(await db()).transaction('g','readwrite'),s=t.objectStore('g');let n=0;const f=fin(t);for(const g of l){if(!g.id||!g.createdAt)continue;const q=s.get(g.id);q.onsuccess=()=>{const o=q.result,x=slim(g,who);if(!o){s.put(x);n++}else if(!o.st||!o.ck&&x.ck){for(const k of['st','el','ge','ck','inc','t0'])if(x[k]!==undefined)o[k]=x[k];s.put(o)}}}await f;return n}
async function clear(){const t=(await db()).transaction(['g','e','m'],'readwrite');['g','e','m'].forEach(s=>t.objectStore(s).clear());return fin(t)}
// Erst Neues seit der letzten Partie, dann den Rest der Vergangenheit. Nach einem Abbruch geht es dort weiter.
async function fetchAll(){const who=Li.account(),old=await meta('who');if(old&&old!=who)await clear();if(old!=who)await setMeta('who',who);
 const add=async l=>{const n=await put(l,who);state.total+=n;tell();return n};
 const newest=await edge('prev');state.fresh=0;state.first=!newest;
 if(newest)await Li.stream({since:newest-864e5,sort:'dateAsc'},async l=>{state.fresh+=await add(l)});
 // Partien aus der ersten Fassung um Bedenkzeiten ergänzen (nur Blitz und länger)
 if(!newest)await setMeta('uhr',true);if(!await meta('uhr')){const u=await meta('uhrbis');await Li.stream({perfType:'blitz,rapid,classical',...u&&{until:u}},async l=>{await add(l);await setMeta('uhrbis',Math.min(...l.map(g=>g.createdAt)))});await setMeta('uhr',true)}
 if(!await meta('full')){const o=await edge('next');await Li.stream(o?{until:o}:{},add);await setMeta('full',true)}}
export async function sync(){if(state.busy||!Li.account()||!('indexedDB'in window))return;state.busy=true;state.msg='';state.at=Date.now();
 const run=async()=>{try{await count();tell();await fetchAll()}catch(e){state.msg=e?.message||'Der Abruf hat nicht geklappt.'}finally{state.busy=false;await count().catch(()=>{});tell()}};
 if(navigator.locks)await navigator.locks.request(sk('sc-partien'),{ifAvailable:true},async k=>{if(k)await run();else{state.busy=false;await count().catch(()=>{})}});else await run()}
// ---------- Auswertung: grob über alle Züge, Verdacht genau nachgerechnet. Läuft nur, wenn Stockfish sonst nichts zu tun hat.
const cl=x=>Math.max(-1e3,Math.min(1e3,x));
const quiet=async()=>{while(document.hidden||quietFor()<1500)await wait(400)};
// feste Knotenzahl statt fester Zeit: gleiche Partie, gleiches Urteil, egal wie schnell das Gerät ist
const rateNeben=async(fen,nodes)=>{await quiet();const[r]=await analyse(fen,{nodes,ms:2e4,bg:true});return r||{cp:0,pv:[]}};
export async function pruefe(g,rate=rateNeben){const c=new Chess();for(const s of g.mv.split(' '))c.move(s);const v=c.history({verbose:true}),o=[];let prev=null,mx=-1e3,vf=null,gut=null,k=0;
 const over=c.isCheckmate()?-1e4:c.isGameOver()?0:null,he=g.me=='w'?'b':'w';
 const val=async i=>{if(i==v.length&&over!=null)return over;const e=i&&g.ev?.[i-1];if(e!=null&&i)return v[i-1].color=='w'?-e:e;return(await rate(i<v.length?v[i].before:v[i-1].after,12e3)).cp};
 for(let i=0;i<=v.length;i++){const cp=cl(await val(i)),mine=(i<v.length?v[i].color:v[i-1].color==g.me?he:g.me)==g.me;if(mine){mx=Math.max(mx,cp);if(cp>=300&&i<v.length)vf=v[i].before}
  if(prev!=null&&v[i-1].color==g.me){const m=v[i-1],own=k++,bad=(a,b)=>a+b>=200&&a>-300&&b>-500;
   if(bad(prev,cp)&&o.length<5){const A=await rate(m.before,12e4),R=i==v.length&&over!=null?{cp:over,pv:[]}:await rate(m.after,12e4),a=cl(A.cp),b=cl(R.cp);
    if(bad(a,b)){const f=freizug(m.before),F=f?await rate(f,3e4):null,ck=g.ck,x={fen:m.before,san:m.san,id:g.id,at:g.at,sp:g.sp,vor:a,nach:-b,art:art(m.before,m.san,A,R,F),ph:phase(m.before),lg:lage(a),zug:own+1,rk:rang(g)};if(ck?.[own]!=null){x.rest=ck[own];if(own)x.dauer=Math.max(0,ck[own-1]-ck[own]+(g.inc||0))}o.push(x)}}
   // ein guter eigener Zug je Partie, der riskant aussieht: für „Sicher oder Fehler?“
   else if(!gut&&i>14&&Math.abs(prev)<=200&&prev+cp<=20&&(m.captured||new Chess(m.after).isAttacked(m.to,he))){const A=await rate(m.before,12e4),R=await rate(m.after,12e4);if(A.cp+R.cp<=30)gut={fen:m.before,san:m.san,id:g.id,at:g.at,sp:g.sp,art:'gut',rk:rang(g)}}}prev=cp}
 // zn: eigene Züge, fa: gefundene Fehler je Art (TE.2)
 const fa={};for(const x of o)fa[x.art]=(fa[x.art]|0)+1;
 return{e:gut?[...o,gut]:o,n:o.length,mx,vf:g.win==g.me?null:vf,zn:k,fa}}
// Nächste offene Partie, die nicht schon ein anderer Stockfish rechnet
const dran=new Set();
async function naechste(){const d=await db();return new Promise((ok,no)=>{const q=d.transaction('g').objectStore('g').index('todo').openCursor(null,'prev');q.onerror=()=>no(q.error);q.onsuccess=()=>{const c=q.result;if(!c)return ok(null);if(dran.has(c.value.id))return c.continue();dran.add(c.value.id);ok(c.value)}})}
async function eine(rate,onfound){const g=await naechste();if(!g)return false;try{let r={e:[],n:0,mx:0,vf:null};
  try{r=await pruefe(g,rate)}catch(e){if(/Stockfish|Angehalten/.test(e?.message))throw e}
  const t=(await db()).transaction(['g','e','m'],'readwrite'),G=t.objectStore('g'),q=G.get(g.id),E=t.objectStore('e'),M=t.objectStore('m');q.onsuccess=()=>{const x=q.result;if(!x)return;delete x.todo;delete x.ev;x.n=r.n;x.mx=r.mx;if(r.vf)x.vf=r.vf;if(r.zn!=null){x.zn=r.zn;x.fa=r.fa}G.put(x)};
  const u=M.get('us');r.e.forEach(x=>{const y=E.getKey(x.fen);y.onsuccess=()=>{if(y.result===undefined)E.put(mitUs(x,u.result))}});const f=M.get('found');f.onsuccess=()=>M.put((f.result||0)+r.n,'found');await fin(t);await count();await onfound(Date.now()-g.at<7*864e5?r.n:0);return true}finally{dran.delete(g.id)}}
export async function work(onfound=()=>{}){if(state.working)return;state.working=true;try{while(!state.schnell&&await eine(undefined,onfound));}catch(e){console.warn(e)}finally{state.working=false;tell()}}
// Schnellmodus: mehrere Stockfish rechnen gleichzeitig, solange weiter() wahr ist
export async function schnellwerk(weiter,onfound=()=>{}){if(state.schnell)return;state.schnell=true;const n=Math.max(1,Math.min(4,(navigator.hardwareConcurrency||4)-2)),M=[];
 try{await Promise.all(Array.from({length:n},async()=>{const m=motor();M.push(m);const rate=async(fen,nodes)=>{while(document.hidden&&weiter())await wait(400);if(!weiter())throw Error('Angehalten');return await m.rechne(fen,nodes)||{cp:0,pv:[]}};
  try{while(weiter()&&await eine(rate,onfound));}catch(e){if(e.message!='Angehalten')throw e}}))}finally{M.forEach(m=>m.ende());state.schnell=false;tell()}return n}
// Alle gefundenen Stellungen, neueste langsame Partien zuerst
async function read(store,idx,max,pick){const d=await db();return new Promise((ok,no)=>{const o=[],q=d.transaction(store).objectStore(store).index(idx).openCursor(null,'prev');let n=0;q.onerror=()=>no(q.error);q.onsuccess=()=>{const c=q.result;if(!c||n++>=max[1]||o.length>=max[0])return ok(o);const x=pick(c.value);if(x)o.push(x);c.continue()}})}
export const fehler=()=>'indexedDB'in window?read('e','rk',[3e3,3e3],x=>x):Promise.resolve([]);
// hb: mit halber Zeit begonnen (Berserk)
const kopf=({id,at,sp,n,me,win,op,mx,st,vf,el,ge,v,inc,t0,ck})=>({id,at,sp,n,me,win,op,mx,st,vf,el,ge,v,inc,t0,hb:!!(t0>=60&&ck?.[0]<=t0*.55)});
export const koepfe=()=>'indexedDB'in window?read('g','at',[4e3,4e3],kopf):Promise.resolve([]);
// Zählung einer Partie (TE.2): neue tragen zn und fa, ältere ausgewertete werden genähert (ungenau).
export const artenJePartie=E=>{const o={};for(const e of E)if(e?.id&&e.art!='gut'){const f=o[e.id]??={};f[e.art]=(f[e.art]|0)+1}return o};
export function zaehlung(g,fa){if(g.zn!=null)return{zn:g.zn,fa:g.fa||{}};if(g.n==null)return{};return{zn:eigeneZuege(g),fa:fa||{},ungenau:true}}
// Rohe Partien für den Export: bis zu 4000 langsame und 1500 Bulletpartien, neueste zuerst
export const alle=async(E)=>{const fa=artenJePartie(E??await alleFehler());let l=0,b=0;
 return read('g','at',[5500,4e4],g=>g.v!='standard'||!g.me||(schnell(g)?++b>1500:++l>4e3)?null:{id:g.id,at:g.at,sp:g.sp,v:g.v,me:g.me,win:g.win,st:g.st,op:g.op,mv:g.mv,ck:g.ck,inc:g.inc,t0:g.t0,el:g.el,ge:g.ge,n:g.n,mx:g.mx,...zaehlung(g,fa[g.id])})};
// Alle Fehlerstellungen ohne Obergrenze, dieselbe Spanne wie die Partien
export const alleFehler=async()=>rq((await db()).transaction('e').objectStore('e').getAll());
export const zaehlDaten=async()=>{const fehler=await alleFehler();return{partien:await alle(fehler),fehler}};
// Fehlereintrag ändern (TE.4, `us`); fehlt er: null.
export async function aendereFehler(fen,f){const t=(await db()).transaction('e','readwrite'),E=t.objectStore('e'),q=E.get(fen);let y=null;q.onsuccess=()=>{if(q.result){y=f(q.result);E.put(y)}};await fin(t);return y}
// Selbstauskunft im Export (te-q2): je Stellung us. Fehlt der Eintrag noch, wartet us in m:'us', bis eine() ihn anlegt.
export const mitUs=(x,w)=>w?.[x.fen]?{...x,us:w[x.fen]}:x,usAus=(E,w)=>{const o={...w};for(const e of E)if(e.us)o[e.fen]=e.us;return o};
export async function auskunft(){const t=(await db()).transaction(['e','m']);return usAus(...(await Promise.all([rq(t.objectStore('e').getAll()),rq(t.objectStore('m').get('us'))])))}
export async function setzeAuskunft(us){const t=(await db()).transaction(['e','m'],'readwrite'),E=t.objectStore('e'),M=t.objectStore('m'),q=M.get('us');q.onsuccess=()=>M.put({...q.result,...us},'us');
 for(const f in us){const g=E.get(f);g.onsuccess=()=>{if(g.result)E.put(mitUs(g.result,us))}}await fin(t)}
export const langsame=n=>read('g','at',[n,15e3],g=>schnell(g)||g.v!='standard'?null:g);
