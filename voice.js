// Trainerstimme: vorab erzeugte Clips (audio/), sonst die Gerätestimme. Tempo ohne Tonhöhenänderung.
import {speak} from './explain.js';
const PC={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'};
const MV=/^(?:\.\.\.)?(?:(0-0-0|0-0)|([SLTDK]?)([a-h]?[1-8]?)(x?)([a-h][1-8])(?:=([SLTD]))?)([+#])?(?![\wäöü])/;
// Zugansage in Bausteinen: "Springer nach Eff drei" + "Schach!"
export function moveParts(s){const m=s.match(MV);if(!m)return null;const[all,cas,p,from,x,to,prom,ch]=m,o=[];
 if(cas)o.push(cas=='0-0'?'Kurze Rochade':'Lange Rochade');
 else o.push(speak(p?`${PC[p]} ${x?'schlägt':'nach'} ${to}`:`Bauer ${x?'schlägt':'nach'} ${to}`));
 if(prom)o.push(`und wird ${PC[prom]}`);if(ch)o.push(ch=='+'?'Schach!':'Matt!');return{len:all.length,parts:o}}
export const norm=s=>speak(s).toLowerCase().replace(/[^a-zäöüß0-9]+/g,' ').trim();
export function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
export const sentences=t=>t.split(/(?<=[.!?:])\s+/).filter(Boolean);
// Text in vorhandene Clips zerlegen; null, wenn ein Teil fehlt
export function segments(text,has){const s=sentences(text),o=[];
 for(let i=0;i<s.length;){let j=s.length;for(;j>i;j--){const k=norm(s.slice(i,j).join(' '));if(!k||has(k)){k&&o.push(k);break}}
  if(j>i){i=j;continue}
  const m=moveParts(s[i]);if(!m)return null;for(const p of m.parts){const k=norm(p);if(!has(k))return null;o.push(k)}
  // Rest des Satzes, notfalls über den Doppelpunkt hinweg
  const r=s[i].slice(m.len).replace(/^[\s.,:!?]+/,'');i++;if(r){let e=s.length;for(;e>=i;e--){const k=norm([r,...s.slice(i,e)].join(' '));if(has(k)){o.push(k);break}}if(e<i)return null;i=e}}
 return o}
let idx=null,packs={},q=[],busy=false,idle=[],gen=0;export const miss=new Set;export const opt={on:false,rate:1};
const el=typeof Audio=='undefined'?null:new Audio();const canOgg=!!el?.canPlayType('audio/ogg; codecs=opus');
const load=()=>idx??=canOgg?fetch('audio/index.json').then(r=>r.ok?r.json():null).catch(()=>null):Promise.resolve(null);
const pack=n=>packs[n]??=fetch('audio/'+n).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete packs[n];return null});
export async function preload(name){if(!opt.on)return;const x=await load();for(const n of x?.packs||[])if(n.startsWith(name+'.')||n.startsWith('coach.')||n.startsWith('zuege.'))pack(n)}
const play=(src,g)=>new Promise(r=>{const end=()=>{el.onended=el.onerror=el.onpause=null;r()};el.src=src;el.preservesPitch=true;el.defaultPlaybackRate=el.playbackRate=opt.rate;el.onended=el.onerror=end;el.onpause=()=>{if(g!=gen)end()};el.play().catch(end)});
const device=(t,g)=>new Promise(r=>{const y=window.speechSynthesis;if(!y)return r();const u=new SpeechSynthesisUtterance(speak(t));u.lang='de-DE';u.rate=opt.rate;const v=y.getVoices().find(v=>v.lang.startsWith('de'));if(v)u.voice=v;const n=setTimeout(r,3000+t.length*110/opt.rate);u.onend=u.onerror=()=>{clearTimeout(n);r()};y.speak(u)});
async function pump(){if(busy)return;busy=true;const g=gen;
 while(q.length&&g==gen){const t=q.shift(),x=await load();if(g!=gen)break;const seg=x&&segments(t,k=>hash(k)in x.clips);let ok=false;
  if(seg){const bufs=await Promise.all(seg.map(k=>pack(x.packs[x.clips[hash(k)][0]])));if(g!=gen)break;
   if(bufs.every(Boolean)){ok=true;for(let i=0;i<seg.length&&g==gen;i++){const[,o,l]=x.clips[hash(seg[i])],u=URL.createObjectURL(new Blob([bufs[i].slice(o,o+l)],{type:'audio/ogg'}));await play(u,g);URL.revokeObjectURL(u)}}}
  else if(x)miss.add(t);
  if(!ok&&g==gen)await device(t,g)}
 if(g==gen){busy=false;idle.splice(0).forEach(f=>f())}}
export function talk(t){if(!opt.on||!t)return;q.push(t);pump()}
export function hush(){gen++;q=[];busy=false;el?.pause();window.speechSynthesis?.cancel();idle.splice(0).forEach(f=>f())}
// wartet, bis der Coach ausgesprochen hat
export const quiet=()=>opt.on&&(busy||q.length)?new Promise(r=>idle.push(r)):Promise.resolve();
export function setRate(r){opt.rate=r;if(el)el.playbackRate=r}
