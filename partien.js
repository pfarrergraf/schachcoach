// Eigene Lichess-Partien: vollständiger Import, Abgleich bei jedem Start, Auswertung im Hintergrund.
// Liegt in IndexedDB (nicht im Trainingsstand), weil es viele tausend Partien sein können.
import * as Li from './lichess.js';import {Chess} from './chess.js';import {analyse,quietFor} from './engine.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const fin=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onabort=t.onerror=()=>no(t.error||Error('Der Speicher des Geräts ist voll.'))});
let dbp;const db=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('sc-partien',1);
 r.onupgradeneeded=()=>{const d=r.result,g=d.createObjectStore('g',{keyPath:'id'});g.createIndex('at','at');g.createIndex('todo','todo');d.createObjectStore('f',{keyPath:'fen'}).createIndex('at','at');d.createObjectStore('m')};
 r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;no(r.error)}});
const meta=async k=>rq((await db()).transaction('m').objectStore('m').get(k));
const setMeta=async(k,v)=>{const t=(await db()).transaction('m','readwrite');t.objectStore('m').put(v,k);return fin(t)};
const edge=async dir=>{const c=await rq((await db()).transaction('g').objectStore('g').index('at').openKeyCursor(null,dir));return c?.key};
export const state={total:0,todo:0,found:0,fresh:0,busy:false,working:false,msg:'',at:0};
let tell=()=>{};export const onchange=f=>tell=f;
async function count(){const t=(await db()).transaction(['g','f']),g=t.objectStore('g');[state.total,state.todo]=await Promise.all([rq(g.count()),rq(g.index('todo').count())]);state.found=await meta('found')||0;tell()}
// Bedenkzeitpartien zuerst, Bullet zuletzt, jeweils die neuesten zuerst
const slim=(g,who)=>{const nm=c=>g.players?.[c]?.user?.name||'',me=nm('white').toLowerCase()==who.toLowerCase()?'w':nm('black').toLowerCase()==who.toLowerCase()?'b':null,bullet=/bullet/i.test(g.speed),n=(g.moves||'').split(' ').length;
 const r={id:g.id,at:g.createdAt,sp:g.speed,v:g.variant,me,w:nm('white'),b:nm('black'),win:g.winner?.[0]||'',op:g.opening?.name||'',mv:g.moves||''};
 if(g.analysis?.length)r.ev=g.analysis.map(a=>a.eval??(a.mate==null?null:a.mate>0?1e4:-1e4));
 if(me&&g.variant=='standard'&&n>=8)r.todo=(bullet?0:1e14)+g.createdAt;return r};
async function put(l,who){const t=(await db()).transaction('g','readwrite'),s=t.objectStore('g');let n=0;const f=fin(t);for(const g of l){if(!g.id||!g.createdAt)continue;const q=s.getKey(g.id);q.onsuccess=()=>{if(q.result===undefined){s.put(slim(g,who));n++}}}await f;return n}
async function clear(){const t=(await db()).transaction(['g','f','m'],'readwrite');['g','f','m'].forEach(s=>t.objectStore(s).clear());return fin(t)}
// Erst Neues seit der letzten Partie, dann den Rest der Vergangenheit. Nach einem Abbruch geht es dort weiter.
async function fetchAll(){const who=Li.account(),old=await meta('who');if(old&&old!=who)await clear();if(old!=who)await setMeta('who',who);
 const add=async l=>{const n=await put(l,who);state.total+=n;tell();return n};
 const newest=await edge('prev');state.fresh=0;state.first=!newest;
 if(newest)await Li.stream({since:newest-864e5,sort:'dateAsc'},async l=>{state.fresh+=await add(l)});
 if(!await meta('full')){const o=await edge('next');await Li.stream(o?{until:o}:{},add);await setMeta('full',true)}}
export async function sync(){if(state.busy||!Li.account()||!('indexedDB'in window))return;state.busy=true;state.msg='';state.at=Date.now();
 const run=async()=>{try{await count();tell();await fetchAll()}catch(e){state.msg=e?.message||'Der Abruf hat nicht geklappt.'}finally{state.busy=false;await count().catch(()=>{});tell()}};
 if(navigator.locks)await navigator.locks.request('sc-partien',{ifAvailable:true},async k=>{if(k)await run();else{state.busy=false;await count().catch(()=>{})}});else await run()}
// ---------- Auswertung: grob über alle Züge, Verdacht genau nachgerechnet. Läuft nur, wenn Stockfish sonst nichts zu tun hat.
const cl=x=>Math.max(-1e3,Math.min(1e3,x));
const quiet=async()=>{while(document.hidden||quietFor()<1500)await wait(400)};
const rate=async(fen,ms)=>{await quiet();const[r]=await analyse(fen,{ms,bg:true});return r?.cp??0};
export async function faults(g){const c=new Chess();for(const s of g.mv.split(' '))c.move(s);const v=c.history({verbose:true}),o=[];let prev=null;
 const over=c.isCheckmate()?-1e4:c.isGameOver()?0:null;
 const val=async i=>{if(i==v.length&&over!=null)return over;const e=i&&g.ev?.[i-1];if(e!=null&&i)return v[i-1].color=='w'?-e:e;return rate(i<v.length?v[i].before:v[i-1].after,30)};
 for(let i=0;i<=v.length&&o.length<3;i++){const cp=cl(await val(i));if(prev!=null&&v[i-1].color==g.me){const m=v[i-1],bad=(a,b)=>a+b>=200&&a>-300&&b>-500;
   if(bad(prev,cp)){const a=cl(await rate(m.before,250)),b=i==v.length&&over!=null?cl(over):cl(await rate(m.after,250));if(bad(a,b))o.push({fen:m.before,san:m.san})}}prev=cp}
 return o}
export async function work(onfound=()=>{}){if(state.working)return;state.working=true;try{for(;;){const d=await db(),cur=await rq(d.transaction('g').objectStore('g').index('todo').openCursor(null,'prev'));if(!cur)break;const g=cur.value;let f=[];
   try{f=await faults(g)}catch(e){if(/Stockfish/.test(e?.message))throw e}
   const t=d.transaction(['g','f','m'],'readwrite'),G=t.objectStore('g');delete g.todo;delete g.ev;g.n=f.length;G.put(g);f.forEach(x=>t.objectStore('f').put({...x,at:g.at+(/bullet/i.test(g.sp)?0:1e14)}));
   const M=t.objectStore('m'),q=M.get('found');q.onsuccess=()=>M.put((q.result||0)+f.length,'found');await fin(t);await count();if(f.length)await onfound(Date.now()-g.at<7*864e5?f.length:0)}}catch(e){console.warn(e)}finally{state.working=false;tell()}}
// Holt die neuesten n gefundenen Fehler aus dem Vorrat
export async function take(n){if(n<1||!('indexedDB'in window))return[];const d=await db(),t=d.transaction('f','readwrite'),o=[],q=t.objectStore('f').index('at').openCursor(null,'prev');q.onsuccess=()=>{const c=q.result;if(c&&o.length<n){o.push({fen:c.value.fen,san:c.value.san});c.delete();c.continue()}};await fin(t);return o}
