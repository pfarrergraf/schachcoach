// Persönlicher Trainingsplan. Liegt verschlüsselt in plan.bin; der Schlüssel kommt einmalig über den Link (#plan=…) und bleibt auf dem Gerät.
import {sk,erster} from './zugang.js';
const K=sk('sc-plan-key'),T=sk('sc-plan');
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const ARTEN=['fehler','antwort','urteil','verwerten','stellungen','heim','endspiel','lektion','coach','rapid','bullet','quote','matt','stopp','inkrement','lang','wertung','export','selbst'];
const ok=p=>p&&typeof p.v=='number'&&Array.isArray(p.s)&&p.s.length&&p.s.length<=200&&p.s.every(x=>typeof x.t=='string'&&ARTEN.includes(x.x?.[0]))&&(!p.blick||Array.isArray(p.blick))&&(!p.st||Object.values(p.st).every(l=>Array.isArray(l)&&l.every(x=>typeof x.fen=='string')));
export const cached=()=>{try{const p=JSON.parse(localStorage.getItem(T));return ok(p)?p:null}catch{return null}};
export async function open(){if(!erster())return null;const m=location.hash.match(/^#plan=([\w-]{22})$/);if(m)history.replaceState(null,'',location.pathname+location.search);
 const k=m?.[1]||localStorage.getItem(K);if(!k)return null;
 try{const r=await fetch('plan.bin',{cache:'no-cache'});if(!r.ok)throw 0;const b=new Uint8Array(await r.arrayBuffer()),key=await crypto.subtle.importKey('raw',bytes(k),'AES-GCM',false,['decrypt']);
  const p=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));if(ok(p)){localStorage.setItem(K,k);localStorage.setItem(T,JSON.stringify(p));return{plan:p,neu:!!m}}}catch{if(m)return{error:'Der Plan ließ sich nicht öffnen. Prüf den Link und deine Internetverbindung.'}}
 return null}
