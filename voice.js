// Trainerstimme: eine einzige Stimme aus vorab erzeugten Clips (audio/, Qwen3-TTS Stimme B). Fehlt ein Clip, bleibt der Coach stumm:
// nie eine zweite Stimme. Ausnahme: die Sprachausgabe des Geräts, nur im Kinderzugang (opt.ersatz, gesetzt von kinder/ansicht.js). Tempo ohne Tonhöhenänderung.
import {speak} from './explain.js';
const PC={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'};
const MV=/^(?:\.\.\.|…)?(?:(0-0-0|0-0)|([SLTDK]?)([a-h]?[1-8]?)(x?)([a-h][1-8])(?:=([SLTD]))?)([+#])?(?![\wäöü])/;
// Zugansage in Bausteinen: "Springer nach Eff drei" + "Schach!"
export function moveParts(s){const m=s.match(MV);if(!m)return null;const[all,cas,p,from,x,to,prom,ch]=m,o=[];
 if(cas)o.push(cas=='0-0'?'Kurze Rochade':'Lange Rochade');
 else o.push(speak(p?`${PC[p]} ${x?'schlägt':'nach'} ${to}`:`Bauer ${x?'schlägt':'nach'} ${to}`));
 if(prom)o.push(`und wird ${PC[prom]}`);if(ch)o.push(ch=='+'?'Schach!':'Matt!');return{len:all.length,parts:o}}
export const norm=s=>speak(s).toLowerCase().replace(/[^a-zäöüß0-9]+/g,' ').trim();
export function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
export const sentences=t=>t.split(/(?<=[.!?:])\s+/).filter(Boolean);
// ST.1: ein Satz aus Satzteilen, Zügen und Zahlen ("Der Gegner spielt" + "Springer nach f6"; "Zug" + "3"), wenige Clips vor vielen. Zugnummern fallen weg; ein Feld wie e4 gilt
// nur als Bauernzug am Satzanfang, nach einem Verb des Ziehens oder neben einem anderen Zug (ohne Komma dazwischen). -> [[Schlüssel, Position]] oder null
const ZN=/^(?:\d+(?:\.(?:\.\.|…)?|…)|\.\.\.|…)/,ZV=new Set('spielt spielst spiele spielen zieht ziehst ziehe ziehen ist war wie hier antwortet antwortest antworte kommt folgt'.split(' '));
function teile(s,p0,has){const w=[...s.matchAll(/\S+/g)].map(x=>{const k=x[0].replace(/^[(„"»]+/,''),c=k.replace(ZN,''),m=moveParts(c),san=m&&c.slice(0,m.len),z=m&&!/[^.,:;!?)"“«]/.test(c.slice(m.len))?m:null;
  return{a:p0+x.index,e:p0+x.index+x[0].length,z,schwach:z&&c==k&&/^[a-h][1-8]$/.test(san),komma:/,$/.test(k),feld:/^[a-h][1-8]\W*$/.test(c),wort:k.toLowerCase().replace(/[^a-zäöüß]/g,'')}});
 // ST.4: auch als letztes Wort nach einem Komma, wenn davor weder Zug noch Feld steht („so gut wie der Zug deines Repertoires, c6.“)
 for(const[i,t]of w.entries())if(t.schwach){const v=w[i-1],n=w[i+1];if(!(i==0||v?.z&&!v.komma||n?.z&&!n.schwach&&!t.komma||ZV.has(v?.wort)||v?.komma&&!v.z&&!v.feld&&i==w.length-1))t.z=null}
 const b=Array(w.length+1).fill(null);b[w.length]=[];
 for(let i=w.length-1;i>=0;i--){let best=null;const nimm=(l,r)=>{if(r&&(!best||l.length+r.length<best.length))best=[...l,...r]};
  if(w[i].z){const l=w[i].z.parts.map(p=>[norm(p),w[i].a]);if(l.every(([k])=>has(k)))nimm(l,b[i+1])}
  else for(let j=i+1;j<=w.length&&!w[j-1].z;j++){const k=norm(s.slice(w[i].a-p0,w[j-1].e-p0));if(!k)nimm([],b[j]);else if(has(k))nimm([[k,w[i].a]],b[j])}
  b[i]=best}
 return b[0]}
// ST.2: Sprechfassung eines angezeigten Satzes. Lange Zugfolgen (mehr als vier Halbzüge) werden gesprochen durch einen Satz ohne Züge ersetzt
export const KURZ_UMSTELLUNG='Diese Stellung kennst du auch aus einer anderen Zugfolge.';
const KURZ=[[/^Diese Stellung kennst du auch über /,KURZ_UMSTELLUNG]],
 halbzuege=t=>t.split(/\s+/).filter(w=>moveParts(w.replace(/^[(„"»]+/,'').replace(ZN,''))).length;
// ST.4: „Mögliche Fortsetzung: <mehr als vier Halbzüge>.“ (Fehler an der Kante, repertoire.json) fällt gesprochen ganz weg
const WEG=/^Mögliche Fortsetzung:$/;
// SG.3: steht der Zug eben am Ende des vorigen Satzes, sagt das Urteil „Das“ statt ihn noch einmal in den Satz zu kleben
// („Fast immer spielt Schwarz: Qxb2. Qxb2 ist ungenau.“ -> „… Qxb2. Das ist ungenau.“, beide Sätze ganz aufgenommen)
const NOCHMAL=/^(\S+) (ist ein Fehler|ist ungenau)\.$/,
 nochmal=(x,v)=>{const m=x.match(NOCHMAL);return m&&moveParts(m[1])?.len==m[1].length&&(v==m[1]+'.'||v?.endsWith(' '+m[1]+'.'))?`Das ${m[2]}.`:null};
export const sprechfassung=t=>{let neu=false;const S=sentences(t),s=S.flatMap((x,i)=>{if(WEG.test(x)&&halbzuege(S[i+1]||'')>4){neu=true;return[]}if(i&&WEG.test(S[i-1])&&halbzuege(x)>4)return[];
 const d=i&&nochmal(x,S[i-1]);if(d){neu=true;return[d]}
 const k=KURZ.find(([r])=>r.test(x));if(!k||halbzuege(x)<=4)return[x];neu=true;return[k[1]]});return neu?s.join(' '):t};
// Text in vorhandene Clips zerlegen; null, wenn ein Teil fehlt. at (BE.35): je Clip die Zeichenposition seines Anfangs im Text
// ST.4: geht es so nicht, wird auch am Semikolon zerlegt („{was}; richtig war {best}.“: der Grund ist als ganzer Satz aufgenommen)
const teilsaetze=t=>t.split(/(?<=[.!?:;])\s+/).filter(Boolean);
export function segments(text,has,at=[]){return zerlege(text,has,at,sentences)??(/;\s/.test(text)?zerlege(text,has,at,teilsaetze):null)}
// SG.2: über alle Zerlegungen (von hinten), nicht gierig: ein langer Clip vorn darf keinen Satz ohne Clip zurücklassen
// („Sd6#. Ersticktes Matt.“ ganz, dann fehlt „Dein eigener Springer …“ allein). SG.3: ganzer Clip zuerst, Schnitte an Satzgrenzen, im Satz nur gegen
// Stille: Kosten [Schnitte im Satz, Clips] in dieser Reihenfolge verglichen. Satzgrenze wie tools/ton-ganz.mjs grenzen (nach . ! ? … und Doppelpunkt,
// auch hinter schließenden Anführungszeichen; Semikolon ist im Satz); zwei Clips an derselben Stelle (Zug + „Schach!“) sind ein Schnitt im Satz.
// Bei gleichen Kosten gilt die zuerst gefundene: der längste Satzbogen.
const imSatz=(text,L)=>L.reduce((n,[,p],i)=>n+(i&&p<=L[i-1][1]||p&&!/[.!?…:][”“"»)]*\s+$/.test(text.slice(0,p))?1:0),0);
function zerlege(text,has,at,satzweise){const s=satzweise(text),st=[];for(let i=0,p=0;i<s.length;i++){p=text.indexOf(s[i],p);st.push(p);p+=s[i].length}
 const b=Array(s.length+1).fill(null);b[s.length]=[];
 for(let i=s.length-1;i>=0;i--){let best=null,bk=0;const nimm=(l,r)=>{if(!r)return;const L=[...l,...r],k=imSatz(text,L);if(!best||k<bk||k==bk&&L.length<best.length){best=L;bk=k}};
  for(let j=s.length;j>i;j--){const k=norm(s.slice(i,j).join(' '));if(!k)nimm([],b[j]);else if(has(k))nimm([[k,st[i]]],b[j])}
  // Zug am Satzanfang, Rest des Satzes notfalls über den Doppelpunkt hinweg; sonst Satzteile, Züge und Zahlen (ST.1)
  const m=moveParts(s[i]),l=m&&m.parts.map(p=>[norm(p),st[i]]);
  if(l?.every(([k])=>has(k))){const r=s[i].slice(m.len).replace(/^[\s.,:!?]+/,''),ra=st[i]+s[i].length-r.length;
   if(!r)nimm(l,b[i+1]);else for(let e=s.length;e>i;e--){const k=norm([r,...s.slice(i+1,e)].join(' '));if(has(k))nimm([...l,[k,ra]],b[e])}}
  if(!has(norm(s[i]))){const t=teile(s[i],st[i],has);if(t)nimm(t,b[i+1])} // steht der Satz ganz, sind Satzteile nie weniger Clips
  b[i]=best}
 if(!b[0])return null;at.push(...b[0].map(([,p])=>p));return b[0].map(([k])=>k)}
// opt.onseg(text, pos) (BE.35): beim Start jedes Clips die Zeichenposition im Text; pos = Länge des Texts: zu Ende gesprochen oder übersprungen
// Deckt ein Clip mehrere Sätze (SG.2: ganze Blase), meldet onseg jeden weiteren Satzanfang, sobald der Clip so weit ist: Anteil der Dauer nach
// Länge der Sprechfassung. satzZeiten(text, von, bis): Zeichenbereich des Clips -> [{pos, anteil}] je Satzanfang darin, ohne den ersten
// und ohne Schnitt nach nackter Zugnummer („Nach 12. Sd6#“); schneidet wie zeigen.js saetze auch an „…“ und Zeilenumbruch, lieber einmal zu oft
export function satzZeiten(text,von,bis){const o=[],L=n=>speak(text.slice(von,n)).length,g=L(bis);
 for(const m of text.matchAll(/[.!?:…]+\s+|\n\s*/g)){const p=m.index+m[0].length;if(p>von&&p<bis&&!/(^|[\s(])\d+\.\s*$/.test(text.slice(0,p)))o.push({pos:p,anteil:g?L(p)/g:(p-von)/(bis-von)})}return o}
let idx=null,ix=null,packs={},q=[],busy=false,idle=[],gen=0;export const miss=new Set;export const opt={on:false,rate:1,onseg:null,spricht:null,halt:null};
const el=typeof Audio=='undefined'?null:new Audio();const kann=!!el?.canPlayType('audio/mp4; codecs="mp4a.40.2"');
// Kurston (KU): je Kurs ein eigener Index <KURSTON><id>/index.json, dazu fest/ für die festen Sätze; Paketnamen relativ zum Index. Der Ordner
// darf später woandershin zeigen: nur hier ändern. <KURSTON>index.json nennt die vorhandenen Ordner, so wird nie ein fehlender abgerufen.
export const KURSTON='audio/kurse/';
let kurs=null;
const holen=b=>fetch(b+'index.json').then(r=>r.ok?r.json():null).catch(()=>null);
// Beim Kursstart: Clips von Kurs id (und fest) dazunehmen; der vorige Kurs fällt weg. Ohne Kursordner bleibt alles wie ohne Aufruf.
export function kursTon(id){kurs=!kann?null:holen(KURSTON).then(v=>Promise.all(['fest',id].filter(n=>v?.kurse?.includes(n)).map(n=>holen(KURSTON+n+'/').then(x=>x?.type=='audio/mp4'?{b:KURSTON+n+'/',x}:null)))).then(l=>l.filter(Boolean));
 return Promise.resolve(kurs).then(()=>{})}
const load=()=>idx??=kann?fetch('audio/index.json').then(r=>r.ok?r.json():null).then(x=>ix=x?.type=='audio/mp4'?x:null).catch(()=>null):Promise.resolve(null);
const pack=n=>packs[n]??=fetch(n).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete packs[n];return null});
// SG.3: gibt es einen Clip für den ganzen Text t (Hauptindex, sobald geladen)? Für coachpartie.js grundSprich: vor dem Laden und ohne Ton false
export const ganz=t=>{if(opt.on)load();const k=norm(String(t??''));return!!ix&&!!k&&hash(k) in ix.clips};
export async function preload(name){if(!opt.on)return;const x=await load();for(const n of x?.packs||[])if([name,'zuege'].includes(n.split(/[~.]/)[0]))pack('audio/'+n)}
// Läuft ein Clip, ist el.onended sein end: eine späte Absage (AbortError) des alten play() trifft so nicht den neuen Clip, hush beendet ihn sofort
// opt.halt(): der Clip wurde von außen angehalten (Benachrichtigung des Handys, Kopfhörer, Anruf); die App hält dann den ganzen Ablauf an
// opt.spricht(an) (MA.3): Beginn und Ende jedes Clips, auch beim Abbruch über hush (onpause), für die Zeiten des Coachs in der Aufnahme
const play=(src,g,tick)=>new Promise(r=>{const end=()=>{el.onended=el.onerror=el.onpause=null;opt.spricht?.(false);r()};el.src=src;el.preservesPitch=true;el.defaultPlaybackRate=el.playbackRate=opt.rate;el.onended=el.onerror=end;el.ontimeupdate=tick&&(()=>{if(g==gen&&el.duration>0&&isFinite(el.duration))tick(el.currentTime/el.duration)});el.onpause=()=>{if(g!=gen)end();else if(!el.ended)opt.halt?.()};opt.spricht?.(true);el.play().catch(()=>{if(el.onended==end)end()})});
async function pump(){if(busy)return;busy=true;const g=gen;
 while(q.length&&g==gen){const t=q.shift(),x=await load(),K=await kurs;if(g!=gen)break;
  const Q=[...x?[{b:'audio/',x}]:[],...K||[]],wo=k=>{const h=hash(k);return Q.find(s=>h in s.x.clips)},at=[],seg=Q.length?segments(t,k=>!!wo(k),at):null;
  if(!seg){if(Q.length)miss.add(t);if(opt.ersatz){opt.onseg?.(t,0);await opt.ersatz(t);if(g!=gen)break}opt.onseg?.(t,t.length);continue}
  const C=seg.map(k=>{const s=wo(k),[p,o,l]=s.x.clips[hash(k)];return{f:s.b+s.x.packs[p],o,l,type:s.x.type}}),bufs=await Promise.all(C.map(c=>pack(c.f)));if(g!=gen)break;if(!bufs.every(Boolean)){if(opt.ersatz){opt.onseg?.(t,0);await opt.ersatz(t);if(g!=gen)break}opt.onseg?.(t,t.length);continue}
  for(let i=0;i<seg.length&&g==gen;i++){const{o,l,type}=C[i],u=URL.createObjectURL(new Blob([bufs[i].slice(o,o+l)],{type}));const M=satzZeiten(t,at[i],at.find(p=>p>at[i])??t.length);let m=0;
   opt.onseg?.(t,at[i]);await play(u,g,M.length?a=>{while(m<M.length&&M[m].anteil<=a&&g==gen)opt.onseg?.(t,M[m++].pos)}:null);m=M.length;URL.revokeObjectURL(u)}
  if(g==gen)opt.onseg?.(t,t.length)}
 if(g==gen){busy=false;idle.splice(0).forEach(f=>f())}}
export function talk(t){if(!opt.on||!t)return;q.push(t);pump()}
export function hush(){gen++;q=[];busy=false;el?.pause();el?.onended?.();opt.ersatzStopp?.();idle.splice(0).forEach(f=>f())}
// wartet, bis der Coach ausgesprochen hat
export const quiet=()=>opt.on&&(busy||q.length)?new Promise(r=>idle.push(r)):Promise.resolve();
export function setRate(r){opt.rate=r;if(el)el.playbackRate=r}
