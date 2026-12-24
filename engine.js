// Stockfish im Web Worker. Anfragen laufen strikt nacheinander.
let w,cb,chain=Promise.resolve(),ready;
function boot(){return ready??=new Promise((ok,no)=>{let on=false;const F=()=>{ready=null;w?.terminate();w=null;no(Error('Stockfish konnte nicht geladen werden. Prüf deine Internetverbindung und versuch es noch einmal.'))};setTimeout(()=>on||F(),25e3);const ja=ok;ok=()=>{on=true;ja()};try{w=new Worker('engine/stockfish-19-lite-single.js')}catch(e){return F()}
 w.onerror=F;w.onmessage=e=>{const l=''+(e.data?.data??e.data);if(l.startsWith('uciok'))ok();cb?.(l)};w.postMessage('uci')})}
export const warm=()=>boot().catch(()=>{});
// -> [{cp, pv:[uci]}] aus Sicht der Seite am Zug; Matt = ±(10000-10n)
export function analyse(fen,{ms=300,depth,multi=1,elo}={}){const run=async()=>{await boot();return new Promise((r,no)=>{const o={};let best;const T=setTimeout(()=>{cb=null;ready=null;w?.terminate();w=null;no(Error('Stockfish antwortet nicht. Versuch es noch einmal.'))},(depth?0:ms)+2e4);
  cb=l=>{const m=l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);if(m)o[m[1]]={cp:m[2]=='mate'?(m[3]>0?1e4-m[3]*10:-1e4-m[3]*10):+m[3],pv:m[4].trim().split(' ')};
   if(l.startsWith('bestmove')){clearTimeout(T);cb=null;best=l.split(' ')[1];const a=Object.values(o);a.best=best;r(a)}};
  const s=(n,v)=>w.postMessage(`setoption name ${n} value ${v}`);s('MultiPV',multi);s('UCI_LimitStrength',!!elo);if(elo)s('UCI_Elo',Math.max(1320,elo));
  w.postMessage('position fen '+fen);w.postMessage(depth?`go depth ${depth}`:`go movetime ${ms}`)})};
 const p=chain.then(run);chain=p.catch(()=>{});return p}
