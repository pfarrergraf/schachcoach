// Lichess-Anmeldung (OAuth mit PKCE, ohne besondere Rechte) und Abruf der eigenen Partien.
// Der Schlüssel liegt nur auf diesem Gerät und bewusst nicht im exportierbaren Trainingsstand.
import {sk,erster} from './zugang.js';
const API='https://lichess.org',K=sk('sc-lichess'),P=sk('sc-lichess-login'),ID='pfarrergraf.github.io/schachcoach';
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rand=()=>b64(crypto.getRandomValues(new Uint8Array(48)));
const home=()=>location.origin+location.pathname.replace(/index\.html$/,'');
export const possible=()=>erster()&&isSecureContext&&window.top===window;
export const account=()=>get(K)?.name||null;
export async function login(){if(!erster())return;
 const verifier=rand(),state=rand();localStorage.setItem(P,JSON.stringify({verifier,state}));
 const code_challenge=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
 location.href=`${API}/oauth?`+new URLSearchParams({response_type:'code',client_id:ID,redirect_uri:home(),code_challenge_method:'S256',code_challenge,state});
}
// Rückkehr von Lichess. Ergebnis: null (keine Anmeldung), {name} oder {error}
export async function finish(){
 const q=new URLSearchParams(location.search);if(!q.has('state')||!(q.has('code')||q.has('error')))return null;
 const p=get(P);localStorage.removeItem(P);history.replaceState(null,'',home());
 if(!p||p.state!=q.get('state'))return{error:'Die Anmeldung passt nicht zu diesem Gerät. Bitte starte sie noch einmal.'};
 if(q.has('error'))return{error:'Die Anmeldung wurde abgebrochen.'};
 try{
  const r=await fetch(`${API}/api/token`,{method:'POST',body:new URLSearchParams({grant_type:'authorization_code',code:q.get('code'),code_verifier:p.verifier,redirect_uri:home(),client_id:ID})});
  if(!r.ok)throw 0;const token=(await r.json()).access_token;if(!token)throw 0;
  const a=await fetch(`${API}/api/account`,{headers:{Authorization:'Bearer '+token}});if(!a.ok)throw 0;
  const name=(await a.json()).username;localStorage.setItem(K,JSON.stringify({token,name}));return{name}
 }catch{return{error:'Lichess hat die Anmeldung nicht bestätigt. Bitte versuche es noch einmal.'}}
}
export async function logout(){
 const t=get(K)?.token;localStorage.removeItem(K);
 if(t)try{await fetch(`${API}/api/token`,{method:'DELETE',headers:{Authorization:'Bearer '+t}})}catch{}
}
// Alle Partien als Strom, in Paketen an take(). Fehler als Error mit lesbarem Text; bereits Geliefertes bleibt gespeichert.
export async function stream(opt,take){
 const s=get(K);if(!s)throw Error('Bitte melde dich zuerst bei Lichess an.');
 const q=new URLSearchParams({evals:true,clocks:true,opening:true,...opt}),A=new AbortController();let r,T;const tick=()=>{clearTimeout(T);T=setTimeout(()=>A.abort(),6e4)};
 const weg=()=>Error('Die Verbindung zu Lichess ist abgebrochen. Beim nächsten Start geht es dort weiter.');tick();
 try{
  try{r=await fetch(`${API}/api/games/user/${encodeURIComponent(s.name)}?${q}`,{signal:A.signal,headers:{Authorization:'Bearer '+s.token,Accept:'application/x-ndjson'}})}catch{throw Error('Lichess ist gerade nicht erreichbar. Bist du online?')}
  if(r.status==401){localStorage.removeItem(K);throw Error('Deine Lichess-Anmeldung ist abgelaufen. Bitte melde dich unter „Partie“ neu an.')}
  if(r.status==429)throw Error('Lichess bittet um eine Pause. Beim nächsten Start versuche ich es wieder.');
  if(!r.ok)throw Error(`Lichess hat die Partien nicht geliefert (Fehler ${r.status}).`);
  const R=r.body.getReader(),D=new TextDecoder();let rest='',l=[];
  for(;;){let x;try{x=await R.read()}catch{if(l.length)await take(l);throw weg()}tick();rest+=x.done?D.decode():D.decode(x.value,{stream:true});const z=rest.split('\n');rest=z.pop();if(x.done&&rest.trim())z.push(rest);
   for(const y of z)if(y.trim())try{l.push(JSON.parse(y))}catch{if(l.length)await take(l);throw weg()}
   if(l.length>=50||x.done){if(l.length)await take(l);l=[]}if(x.done)return}
 }finally{clearTimeout(T);A.abort()}
}
