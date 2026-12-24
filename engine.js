// Stockfish im Web Worker. Anfragen laufen strikt nacheinander.
// Zwei Stufen: "lite" (kleines Netz, 2 MB, liegt im Cache der App) und "full" (Stockfish 19 mit großem NNUE-Netz, ~100 MB).
// "full" wird erst nach Wahl geladen (setEngine('full'), Fortschritt über loadProgress), danach liegt es im Cache "sc-engine" und läuft offline.
// Die WASM liegt wegen der 100-MB-Grenze von GitHub in Teilen (engine/voll/parts.json); sie werden geprüft, zu einem Blob zusammengesetzt und
// dem Worker über die Adresse nach dem # übergeben (stockfish.js lädt die WASM von dort). Einzel-Thread: braucht keine Cross-Origin-Isolation.
const KEY='sc-engine',CACHE='sc-engine',DIR='engine/voll/',LITE='engine/stockfish-19-lite-single.js',NAME={lite:'Schnell (lite, 2 MB)',full:'Voll (Stockfish 19 NNUE, ~100 MB)'},MB={lite:2,full:99};
let cur='lite',have=false,G=0,w,cb,chain=Promise.resolve(),ready,url,abort;const subs=new Set,store=()=>{try{return localStorage}catch{return{}}};
const tell=p=>subs.forEach(f=>{try{f(p)}catch{}}),mbs=n=>(n/1e6).toFixed(1).replace('.',','),cache=()=>caches.open(CACHE);
const manifest=async()=>{try{const m=await (await cache()).match(DIR+'parts.json');if(m)return await m.json()}catch{}};
// Liegt die große Engine vollständig im Cache?
async function cached(){try{const m=await manifest();if(!m)return false;const got=new Set((await (await cache()).keys()).map(r=>new URL(r.url).pathname.split(DIR).pop()));return got.has(m.js)&&m.parts.every(p=>got.has(p.f))}catch{return false}}
const init=(async()=>{have=await cached();if(store().getItem?.(KEY)=='full'&&have)cur='full'})();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
// Lädt fehlende Dateien in den Cache (Teile einzeln und geprüft, bei Abbruch wird beim nächsten Mal fortgesetzt) und meldet Bytes.
async function download(){
 const m=await (await fetch(DIR+'parts.json',{cache:'no-cache'})).json(),c=await cache(),all=[{f:m.js,n:m.jsBytes},...m.parts],total=all.reduce((a,p)=>a+p.n,0);let done=0;
 const rep=()=>tell({id:'full',phase:'laden',loaded:done,total,percent:done/total,text:`${mbs(done)} von ${mbs(total)} MB`});rep();
 for(const p of all){if(await c.match(DIR+p.f)){done+=p.n;rep();continue}
  const r=await fetch(DIR+p.f,{cache:'no-store'});if(!r.ok)throw Error('Download fehlgeschlagen ('+r.status+')');const rd=r.body.getReader(),ch=[];let got=0;
  for(;;){const {done:d,value}=await rd.read();if(d)break;ch.push(value);got+=value.length;done+=value.length;rep()}
  const blob=new Blob(ch,{type:p.f.endsWith('.js')?'text/javascript':'application/octet-stream'});
  if(got!=p.n||p.h&&hex(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))!=p.h){done-=got;throw Error('Die Datei '+p.f+' ist beschädigt angekommen.')}
  await c.put(DIR+p.f,new Response(blob,{headers:{'content-type':blob.type}}))}
 await c.put(DIR+'parts.json',new Response(JSON.stringify(m),{headers:{'content-type':'application/json'}}));
}
async function assemble(){const m=await manifest(),c=await cache();
 url=URL.createObjectURL(new Blob(await Promise.all(m.parts.map(async p=>(await c.match(DIR+p.f)).blob())),{type:'application/wasm'}));return DIR+m.js+'#'+encodeURIComponent(url)}
function kill(){G++;cb=null;w?.terminate();w=null;ready=null;if(url)URL.revokeObjectURL(url);url=null;const a=abort;abort=null;a?.(Error('Engine gewechselt'))}
function boot(){return ready??=new Promise(async(ok,no)=>{await init;const full=cur=='full',g=G;let on=false;const F=m=>{ready=null;w?.terminate();w=null;no(Error(m||'Stockfish konnte nicht geladen werden. Prüf deine Internetverbindung und versuch es noch einmal.'))};setTimeout(()=>on||F(),full?12e4:25e3);const ja=ok;ok=()=>{on=true;ja()};
 try{const u=full?await assemble():LITE;if(g!=G)return no(Error('Engine gewechselt'));w=new Worker(u)}catch(e){return F()}
 w.onerror=()=>F();w.onmessage=e=>{const l=''+(e.data?.data??e.data);if(l.startsWith('uciok')){if(full)w.postMessage('setoption name Hash value 32');ok()}cb?.(l)};w.postMessage('uci')})}
export const warm=()=>boot().catch(()=>{});
export const engines=()=>['lite','full'].map(id=>({id,name:NAME[id],mb:MB[id],loaded:id=='lite'||have,active:id==cur}));
export const getEngine=()=>cur;
// Fortschritt des Ladens: cb({id,phase:'laden'|'bereit'|'fehler',loaded,total,percent,text}); Rückgabe: Funktion zum Abmelden
export function loadProgress(f){subs.add(f);return()=>subs.delete(f)}
// Wechselt die Engine. 'full' wird bei Bedarf zuerst geladen (nur nach ausdrücklicher Wahl); schlägt das fehl, bleibt die bisherige aktiv.
export async function setEngine(id){await init;if(!NAME[id])throw Error('Unbekannte Engine: '+id);
 if(id=='full'&&!have){if(!('caches'in self))throw Error('Dieser Browser kann die große Engine nicht speichern.');
  try{await download();have=await cached();if(!have)throw Error('Die Engine ist nicht vollständig gespeichert.')}
  catch(e){const m=e?.name=='QuotaExceededError'?'Auf dem Gerät ist nicht genug Platz für die große Engine.':e.message;tell({id,phase:'fehler',text:m});throw Error(m)}}
 if(id!=cur){kill();cur=id}store().setItem?.(KEY,id);tell({id,phase:'bereit',percent:1,text:NAME[id]});return id}
// -> [{cp, pv:[uci]}] aus Sicht der Seite am Zug; Matt = ±(10000-10n)
// Zeit in ms, seit der letzten Anfrage aus dem Training (0, solange eine läuft)
let fg=0,last=0;export const quietFor=()=>fg?0:Date.now()-last;
export function analyse(fen,{ms=300,depth,nodes,multi=1,elo,bg}={}){if(!bg)fg++;const run=async()=>{try{await boot()}catch(e){if(cur!='full')throw e;
  const m='Die große Engine startet nicht ('+e.message+'). Die Schnelle ist wieder aktiv.';kill();cur='lite';store().setItem?.(KEY,'lite');tell({id:'full',phase:'fehler',text:m});await boot()}
  return new Promise((r,no)=>{const o={};let best;abort=no;const T=setTimeout(()=>{cb=null;abort=null;ready=null;w?.terminate();w=null;no(Error('Stockfish antwortet nicht. Versuch es noch einmal.'))},(depth||nodes?cur=='full'?6e4:0:ms)+2e4);
  cb=l=>{const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);if(m)o[m[1]]={cp:m[2]=='mate'?(m[3]>0?1e4-m[3]*10:-1e4-m[3]*10):+m[3],pv:m[4].trim().split(' ')};
   if(l.startsWith('bestmove')){clearTimeout(T);cb=null;abort=null;best=l.split(' ')[1];const a=Object.values(o);a.best=best;r(a)}};
  const s=(n,v)=>w.postMessage(`setoption name ${n} value ${v}`);s('MultiPV',multi);s('UCI_LimitStrength',!!elo);if(elo)s('UCI_Elo',Math.max(1320,elo));
  w.postMessage('position fen '+fen);w.postMessage(nodes?`go nodes ${nodes}`:depth?`go depth ${depth}`:`go movetime ${ms}`)})};
 const p=chain.then(run);chain=p.catch(()=>{}).then(()=>{if(!bg){fg--;last=Date.now()}});return p}

// Eigener Stockfish neben dem Trainings-Stockfish, für die schnelle Auswertung vieler Partien
export function motor(){const w=new Worker('engine/stockfish-19-lite-single.js');let cb,kaputt;const aus=new Error('Stockfish antwortet nicht.');
 const warte=(tu,f)=>new Promise((ok,no)=>{const T=setTimeout(()=>no(aus),4e4);kaputt=()=>{clearTimeout(T);no(aus)};cb=l=>{const r=f(l);if(r!==undefined){clearTimeout(T);ok(r)}};tu()});
 w.onmessage=e=>cb?.(''+(e.data?.data??e.data));w.onerror=()=>kaputt?.();const da=warte(()=>w.postMessage('uci'),l=>l.startsWith('uciok')||undefined);da.catch(()=>{});
 return{async rechne(fen,nodes){await da;let o=null;return warte(()=>{w.postMessage('position fen '+fen);w.postMessage('go nodes '+nodes)},l=>{const m=l.match(/ score (cp|mate) (-?\d+).* pv (.*)/);if(m)o={cp:m[1]=='mate'?(m[2]>0?1e4-m[2]*10:-1e4-m[2]*10):+m[2],pv:m[3].trim().split(' ')};if(l.startsWith('bestmove'))return o})},ende(){w.terminate()}}}
