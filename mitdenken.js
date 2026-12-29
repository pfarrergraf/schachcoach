// Laut mitdenken (MA.1): Paket SCM1 packen und lesen, als SCME1 verschlüsseln, Zeitmarken je Zug.
// Rein: kein DOM, kein Speicher, kein Netz außer dem Abruf von mitdenken.pub in schluessel(). Format: TASKS.md,
// „Schnittstelle Laut mitdenken“, und docs/mitdenken.md. Läuft im Browser und in Node (globalThis.crypto).
import {Chess} from './chess.js';
export const MAGIC='SCM1',MAGIC_E='SCME1',INFO='schachcoach-mitdenken-1',ARTEN=['spiel','coach','sparring'];
const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true}),S=()=>globalThis.crypto.subtle;
const EC={name:'ECDH',namedCurve:'P-256'},KOPF_MAX=1<<22;
const verbinde=(...t)=>{const o=new Uint8Array(t.reduce((n,x)=>n+x.length,0));let i=0;for(const x of t){o.set(x,i);i+=x.length}return o};
const ganz=(x,min=0)=>Number.isInteger(x)&&x>=min;
export const b64=s=>Uint8Array.from(atob(String(s).replace(/\s+/g,'')),c=>c.charCodeAt(0));
export const zuB64=b=>{let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(s)};

// Fehlerliste zum Kopf; leer = gültig
export function pruefeKopf(k){const f=[],p=(ok,t)=>{if(!ok)f.push(t)};
 if(!k||typeof k!=='object')return['Kopf fehlt'];
 p(k.v===1,'v muss 1 sein');p(typeof k.id==='string'&&k.id.length>0,'id fehlt');p(ARTEN.includes(k.art),'art unbekannt');
 p(typeof k.beginn==='string'&&!isNaN(Date.parse(k.beginn)),'beginn ist kein Datum');p(k.seite==='w'||k.seite==='b','seite muss w oder b sein');
 p(typeof k.fen==='string'&&k.fen.length>0,'fen fehlt');p(typeof k.mime==='string'&&k.mime.length>0,'mime fehlt');p(ganz(k.dauer),'dauer muss ganze ms sein');
 const d=ganz(k.dauer)?k.dauer:Infinity;
 if(!Array.isArray(k.zuege))f.push('zuege fehlt');else{let vor=0;for(const z of k.zuege){
  if(!z||!ganz(z.ply)||typeof z.san!=='string'||!z.san||typeof z.vor!=='string'||!ganz(z.t)||z.t>d||z.t<vor){f.push('Zug ungültig: '+JSON.stringify(z));break}vor=z.t}}
 for(const n of ['coach','luecken']){if(!Array.isArray(k[n])){f.push(n+' fehlt');continue}
  for(const s of k[n])if(!Array.isArray(s)||s.length!==2||!ganz(s[0])||!ganz(s[1])||s[0]>s[1]||s[1]>d){f.push(n+' ungültig: '+JSON.stringify(s));break}}
 return f}

// Klartextpaket: 'SCM1' | uint32 LE Kopflänge | Kopf (JSON, UTF-8) | Tonbytes
export function packen(kopf,ton){const f=pruefeKopf(kopf);if(f.length)throw new Error('Kopf ungültig: '+f.join('; '));
 const k=te.encode(JSON.stringify(kopf)),l=new Uint8Array(4);new DataView(l.buffer).setUint32(0,k.length,true);
 return verbinde(te.encode(MAGIC),l,k,ton instanceof Uint8Array?ton:new Uint8Array(ton||0))}

export function lesen(paket){const b=paket instanceof Uint8Array?paket:new Uint8Array(paket);
 if(b.length<8||String.fromCharCode(...b.subarray(0,4))!==MAGIC)throw new Error('Kein Mitdenken-Paket');
 const n=new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(4,true);if(n>KOPF_MAX||8+n>b.length)throw new Error('Paket unvollständig');
 let kopf;try{kopf=JSON.parse(td.decode(b.subarray(8,8+n)))}catch{throw new Error('Kopf nicht lesbar')}
 const f=pruefeKopf(kopf);if(f.length)throw new Error('Kopf ungültig: '+f.join('; '));return{kopf,ton:b.subarray(8+n)}}

// Öffentlicher Schlüssel: 65 Byte P-256 unkomprimiert (Base64 oder Bytes) oder CryptoKey → CryptoKey, sonst null
export async function oeffentlich(pub){if(pub&&typeof pub==='object'&&pub.type==='public')return pub;
 try{const b=typeof pub==='string'?b64(pub):pub;if(!(b instanceof Uint8Array)||b.length!==65||b[0]!==4)return null;
  return await S().importKey('raw',b,EC,true,[])}catch{return null}}

// mitdenken.pub laden; fehlt die Datei oder taugt sie nicht, ist die Funktion ausgeblendet (null)
export async function schluessel({holen=globalThis.fetch,url='mitdenken.pub'}={}){
 try{const r=await holen(url,{cache:'no-cache'});if(!r||!r.ok)return null;return await oeffentlich((await r.text()).trim())}catch{return null}}

const aes=async(priv,pub,zweck)=>{const bits=await S().deriveBits({name:'ECDH',public:pub},priv,256),h=await S().importKey('raw',bits,'HKDF',false,['deriveKey']);
 return S().deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(0),info:te.encode(INFO)},h,{name:'AES-GCM',length:256},false,[zweck])};

// SCME1: 'SCME1' | 65 Byte flüchtiger öffentlicher Schlüssel | 12 Byte IV | AES-256-GCM(Paket) mit Tag
export async function verschluesseln(paket,pub){const empf=await oeffentlich(pub);if(!empf)throw new Error('Öffentlicher Schlüssel ungültig');
 const eph=await S().generateKey(EC,true,['deriveBits']),roh=new Uint8Array(await S().exportKey('raw',eph.publicKey));
 const iv=globalThis.crypto.getRandomValues(new Uint8Array(12)),key=await aes(eph.privateKey,empf,'encrypt');
 return verbinde(te.encode(MAGIC_E),roh,iv,new Uint8Array(await S().encrypt({name:'AES-GCM',iv},key,paket)))}

// Gegenstück für den PC und die Tests; priv: CryptoKey (ECDH, privat) oder JWK. Scheitert immer mit einem klaren Fehler.
export async function entschluesseln(datei,priv){const b=datei instanceof Uint8Array?datei:new Uint8Array(datei);
 if(b.length<5+65+12+16||String.fromCharCode(...b.subarray(0,5))!==MAGIC_E)throw new Error('Keine verschlüsselte Mitdenken-Datei');
 try{const p=priv&&priv.type==='private'?priv:await S().importKey('jwk',priv,EC,false,['deriveBits']);
  const eph=await S().importKey('raw',b.slice(5,70),EC,false,[]),key=await aes(p,eph,'decrypt');
  return new Uint8Array(await S().decrypt({name:'AES-GCM',iv:b.slice(70,82)},key,b.subarray(82)))}
 catch{throw new Error('Datei lässt sich nicht öffnen: falscher Schlüssel oder beschädigt')}}

// Dateiname nach Ortszeit: mitdenken-JJJJMMTT-HHMM.scm
export const dateiname=(d=new Date())=>{const z=n=>String(n).padStart(2,'0');
 return `mitdenken-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.scm`};

// Zeitmarken. t = Wanduhr in ms (performance.now o. ä.), alle Ausgaben in ms ab Beginn des Tons.
// Die Tonzeit steht still, solange die Aufnahme pausiert; Lücken (Hintergrund, Mikrofon weg) liegen auf der Tonachse.
// Ein Zug mit einem Halbzug, den es schon gibt (Rücknahme), ersetzt ihn und alle späteren.
export function uhr(t0){let ton=0,seit=t0,laeuft=true,cAn=null,lAn=null;const zuege=[],coach=[],luecken=[];
 const jetzt=t=>Math.round(laeuft?ton+Math.max(0,t-seit):ton);
 const spanne=(liste,an,von,t)=>{if(an)return von??jetzt(t);if(von!=null){const bis=jetzt(t);if(bis>von)liste.push([von,bis])}return null};
 return{ton:jetzt,get pausiert(){return!laeuft},
  pause(t){if(laeuft){ton=jetzt(t);laeuft=false}},
  weiter(t){if(!laeuft){seit=t;laeuft=true}},
  zug({ply,san,vor},t){while(zuege.length&&zuege.at(-1).ply>=ply)zuege.pop();zuege.push({ply,san,vor,t:jetzt(t)})},
  coach(an,t){cAn=spanne(coach,an,cAn,t)},
  luecke(an,t){lAn=spanne(luecken,an,lAn,t)},
  kopf({id,art,beginn,seite,fen,mime,ergebnis},t){const dauer=jetzt(t),zu=(s,v)=>v!=null&&dauer>v?[...s,[v,dauer]]:s;
   const k={v:1,id,art,beginn,seite,fen,mime,dauer,zuege:zuege.map(z=>({...z})),coach:zu(coach,cAn).map(s=>[...s]),luecken:zu(luecken,lAn).map(s=>[...s])};
   if(ergebnis!=null)k.ergebnis=ergebnis;return k}}}

// MA.5 Rückweg: Feld `denken` im Profil (vom PC über tools/meine.py), Format in TASKS.md „Schnittstelle Laut mitdenken“.
// Ursache → Name, Erklärung in einem Satz, passende Übung und Auftrag für diese Übung, `art` (muster.js) für die Kompetenz der
// Fehlerkarte (kompetenz.js ART_KOMPETENZ). `richtig_gedacht` speist keine Übung.
export const URSACHEN={
 nicht_gesehen:{name:'Nicht gesehen',uebung:'drohung',art:'drohung',satz:'Was der Gegner vorhatte, kam in den Gedanken nicht vor.',auftrag:'Sieh zuerst, was der Gegner will. Dann such deinen Zug.'},
 falsch_bewertet:{name:'Falsch bewertet',uebung:'bewerten',satz:'Die Stellung war gesehen, aber falsch eingeschätzt.',auftrag:'Schätz zuerst ein, wer besser steht und warum. Dann such deinen Zug.'},
 falsch_gerechnet:{name:'Falsch gerechnet',uebung:'rechnen',satz:'Die Idee war da, die Rechnung ging nicht auf.',auftrag:'Rechne jede Antwort des Gegners zu Ende, bevor du ziehst.'},
 nicht_getraut:{name:'Nicht getraut',uebung:'rechnen',satz:'Der richtige Zug war schon im Kopf, gespielt wurde ein anderer.',auftrag:'Rechne den Zug, den du siehst, ganz durch und vertrau dem Ergebnis.'},
 ohne_plan:{name:'Ohne Plan',uebung:'plan',art:'stellung',satz:'Der Zug folgte keinem Plan.',auftrag:'Überleg zuerst, welcher Plan zu dieser Stellung passt. Dann such den Zug, der ihm dient.'},
 richtig_gedacht:{name:'Richtig gedacht',uebung:null,satz:'Der Gedanke passte zur Stellung.',auftrag:''}};
export const UEBUNGEN={drohung:'Drohung sehen',rechnen:'Rechnen',bewerten:'Bewerten',plan:'Plan'};
const st=x=>typeof x==='string'?x.trim():'',fkey=f=>st(f).split(/\s+/).slice(0,4).join(' ');
// Zug vom PC (deutsche Kurzschrift wie Sf3, Lxe5, e8=D; auch englisch oder UCI) → englische SAN wie in chess.js; unmöglich: ''
const DE={S:'N',L:'B',T:'R',D:'Q'};
export const sanVon=(fen,z)=>{z=st(z);if(!z)return'';for(const x of [z.replace(/[SLTD]/g,c=>DE[c]),z])try{const m=new Chess(fen).move(x);if(m)return m.san}catch{}return''};
const escH=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Feld `denken` geprüft und bereinigt; ohne Feld oder bei falscher Fassung null. Unbrauchbare Einträge (auch ein unmöglicher Zug)
// fallen weg, der Rest bleibt; `zug` und `besser` danach in englischer SAN, `besser` leer, wenn unmöglich.
// Fehlt `ursachen`, wird aus den Stellen gezählt.
export function denken(o){const d=o?.denken;if(!d||typeof d!=='object'||d.v!==1)return null;
 const stellen=(Array.isArray(d.stellen)?d.stellen:[]).filter(s=>s&&URSACHEN[s.ursache]&&st(s.fen))
  .map(s=>({fen:st(s.fen),zug:sanVon(s.fen,s.zug),besser:sanVon(s.fen,s.besser),ursache:s.ursache,gesagt:st(s.gesagt),satz:st(s.satz),tag:st(s.tag)})).filter(s=>s.zug);
 let ursachen=(Array.isArray(d.ursachen)?d.ursachen:[]).filter(u=>u&&URSACHEN[u.art]&&Number.isFinite(u.n)&&u.n>0).map(u=>({art:u.art,n:u.n,satz:st(u.satz)}));
 if(!Array.isArray(d.ursachen)){const c={};for(const s of stellen)c[s.ursache]=(c[s.ursache]||0)+1;ursachen=Object.entries(c).map(([art,n])=>({art,n,satz:''}))}
 if(!stellen.length&&!ursachen.length)return null;
 return{v:1,partien:Number.isFinite(d.partien)?d.partien:0,ursachen,stellen}}
// Stelle zu einer Stellung (Vergleich ohne Zugzähler), sonst null
export const stelle=(d,fen)=>{const k=fkey(fen);return d?.stellen.find(s=>fkey(s.fen)===k)||null};
// Häufigste Ursachen von Fehlern, absteigend (ohne `richtig_gedacht`)
export const haeufigste=d=>(d?.ursachen||[]).filter(u=>URSACHEN[u.art].uebung).sort((a,b)=>b.n-a.n);
// Stellen, die eine Übung speisen; uebung = drohung | rechnen | bewerten | plan, ohne Angabe alle
export const uebStellen=(d,uebung=null)=>(d?.stellen||[]).filter(s=>{const u=URSACHEN[s.ursache].uebung;return u&&(!uebung||u===uebung)});
// „Das hast du gedacht: …“; Schweigen heißt „nichts gesagt“, nie „nicht gesehen“
export const gedacht=s=>s.gesagt?`Das hast du gedacht: „${s.gesagt}“`:'Zu dieser Stelle ist nichts gesagt.';
// Ursache in einem Satz: der Satz vom PC, sonst der feste
export const ursacheSatz=s=>s.satz||URSACHEN[s.ursache].satz;
// Abschnitt unter „Ich“: häufigste Ursachen mit Anteil, je Übung ein Knopf (data-dk), wenn es Stellen dafür gibt
export function ursachenHtml(d){const l=haeufigste(d);if(!l.length)return'';const sum=l.reduce((a,u)=>a+u.n,0),top=l[0].n;
 const knoepfe=Object.keys(UEBUNGEN).map(u=>[u,uebStellen(d,u).length]).filter(x=>x[1]);
 return`<h3 class="sec">Beim lauten Denken</h3><div class="card" style="padding-top:8px;padding-bottom:8px">${l.map(u=>`<div class="meter"><span>${URSACHEN[u.art].name}</span><i style="--v:${(u.n/top*100).toFixed(1)}%"></i><span>${Math.round(u.n/sum*100)} %</span></div><p class="soft" style="margin:0 0 8px;font-size:13px">${escH(u.satz||URSACHEN[u.art].satz)}</p>`).join('')}</div>`
  +`<p class="soft" style="margin:6px 16px 0;font-size:13px">${sum.toLocaleString('de')} Fehlstellungen${d.partien?` aus ${d.partien.toLocaleString('de')} ${d.partien==1?'Partie':'Partien'}`:''} mit Aufnahme, am PC eingeordnet.</p>`
  +(knoepfe.length?`<div class="list" style="margin-top:8px">${knoepfe.map(([u,n])=>`<button class="les" data-dk="${u}"><span class="tx"><b>${UEBUNGEN[u]}</b><small>Stellungen, in denen genau das schiefging</small></span><em>${n}</em></button>`).join('')}</div>`:'')}
