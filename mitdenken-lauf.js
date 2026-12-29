// Laut mitdenken (MA.2): Mikrofon, Speicher, Anzeige. Paket, Verschlüsselung und Zeitachse kommen aus mitdenken.js.
// Alle Browserteile kommen über Parameter herein (Standard: die echten), darum laufen die Tests in Node mit Fakes.
// Ablauf: Knopf „Laut mitdenken“ nur mit mitdenken.pub und nie im Kinderzugang; Mikrofon erst nach Antippen; Ton in Stücken
// zu SCHEIBE ms sofort in die eigene IndexedDB DB (je Stück auch der Kopf bis hier); Lücken (Hintergrund, Mikrofon weg) auf
// der Tonachse; Wake Lock; Zeichen „Aufnahme läuft“ mit Dauer, Pause und Stopp über dem Kopf der Seite. Beschreibung: docs/mitdenken.md.
import * as M from './mitdenken.js';
import * as Zu from './zugang.js';

export const DB='sc-mitdenken',META='aufnahmen',STUECKE='stuecke',SCHEIBE=3000,BITS=24000;
export const MIMES=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4;codecs=opus','audio/mp4'];
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const SAETZE={knopf:'Laut mitdenken',laeuft:'Aufnahme läuft',pausiert:'Aufnahme pausiert',pause:'Pause',weiter:'Weiter',stopp:'Stopp',
 verweigert:'Ohne Freigabe für das Mikrofon gibt es keine Aufnahme. Die Partie läuft ohne sie weiter.',
 fehlt:'Auf diesem Gerät ist hier keine Aufnahme möglich. Die Partie läuft ohne sie weiter.',
 zurueck:d=>`Die App war ${d} im Hintergrund. In dieser Zeit fehlt der Ton, die Aufnahme läuft weiter.`,
 mikroWeg:'Das Mikrofon ist gerade nicht erreichbar. Sobald es wieder frei ist, geht die Aufnahme weiter.',
 mikroDa:d=>`Das Mikrofon ist wieder da. Die Aufnahme hat dort eine stille Stelle von ${d}.`,
 mikroEnde:'Das Mikrofon ist nicht mehr erreichbar. Die Aufnahme bis hier ist gesichert.',
 speicher:'Die Aufnahme lässt sich auf diesem Gerät gerade nicht sichern.',
 einladung:'Sag, was der Gegner will, welche Züge du siehst und warum du dich entscheidest.',
 schalter:'Nimmt auf, was du während der Partie laut denkst, verschlüsselt und nur auf diesem Gerät. Das Mikrofon geht erst mit dem Start an.'};

// Ohne Schlüssel kein Knopf; im Kinderzugang nie (istKind gilt für jeden Zugang mit Altersgruppe)
export const darf=(pub,zugang)=>!!pub&&!Zu.istKind(zugang);
export async function angeboten({zugang=Zu.aktuell(),schluessel=M.schluessel}={}){if(Zu.istKind(zugang))return null;const p=await schluessel();return darf(p,zugang)?p:null}
export const waehleMime=Rec=>MIMES.find(m=>{try{return Rec?.isTypeSupported?.(m)}catch{return false}})||'';
const z2=n=>String(n).padStart(2,'0');
export const uhrText=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+z2(m):m)+':'+z2(s%60)};
export const spanneText=ms=>{const s=Math.max(1,Math.round(ms/1000));if(s<60)return s+(s==1?' Sekunde':' Sekunden');const m=Math.round(s/60);return m+(m==1?' Minute':' Minuten')};
const neueId=()=>{const d=new Date();return M.dateiname(d).slice(10,23)+'-'+Math.random().toString(36).slice(2,6)};

// ---------- Speicher: eigene Datenbank, Kopfdaten in META (Schlüssel id), Tonstücke in STUECKE (Schlüssel [id, n])
export function speicher(idb=globalThis.indexedDB,name=DB){let db=null;
 const auf=()=>db||(db=new Promise((ok,nein)=>{const r=idb.open(name,1);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(META))d.createObjectStore(META,{keyPath:'id'});
   if(!d.objectStoreNames.contains(STUECKE))d.createObjectStore(STUECKE,{keyPath:['id','n']}).createIndex('id','id')};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>{db=null;nein(r.error)}}));
 // f(t) darf eine Anfrage liefern; aufgelöst wird mit ihrem Ergebnis erst, wenn die Transaktion fertig ist
 const tx=async(stores,mode,f)=>{const d=await auf();return new Promise((ok,nein)=>{const t=d.transaction(stores,mode);let r;t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>nein(t.error);r=f(t)})};
 return{
  merke:rec=>tx([META],'readwrite',t=>{t.objectStore(META).put(rec)}),
  stueck:(rec,n,daten)=>tx([META,STUECKE],'readwrite',t=>{t.objectStore(STUECKE).put({id:rec.id,n,daten});t.objectStore(META).put(rec)}),
  liste:async()=>(await tx([META],'readonly',t=>t.objectStore(META).getAll())||[]).sort((a,b)=>a.beginn<b.beginn?1:-1),
  eine:id=>tx([META],'readonly',t=>t.objectStore(META).get(id)),
  stuecke:async id=>(await tx([STUECKE],'readonly',t=>t.objectStore(STUECKE).index('id').getAll(id))||[]).sort((a,b)=>a.n-b.n),
  async ton(id){const s=await this.stuecke(id),b=s.map(x=>new Uint8Array(x.daten)),o=new Uint8Array(b.reduce((n,x)=>n+x.length,0));let i=0;for(const x of b){o.set(x,i);i+=x.length}return o},
  loeschen:id=>tx([META,STUECKE],'readwrite',t=>{t.objectStore(META).delete(id);const s=t.objectStore(STUECKE),r=s.index('id').getAllKeys(id);r.onsuccess=()=>{for(const k of r.result)s.delete(k)}}),
  zu:async()=>{if(db){(await db).close();db=null}}}}

// ---------- Aufnahme. jetzt() ist die Wanduhr für M.uhr; melde(satz) zeigt einen Satz (Anzeige oder Coach-Zeile).
// Mit AudioContext läuft der Ton über einen eigenen Zielstrom: fällt das Mikrofon weg, wird ein neues angeschlossen und die
// Datei bleibt eine einzige (die Lücke ist still). Ohne AudioContext endet die Aufnahme mit dem Mikrofon, gesichert bis dort.
export function aufnahme({nav=globalThis.navigator,Rec=globalThis.MediaRecorder,AC=globalThis.AudioContext||globalThis.webkitAudioContext,
 doc=globalThis.document,win=globalThis,jetzt=()=>performance.now(),datum=()=>new Date(),sp=null,art='spiel',id=neueId(),melde=()=>{}}={}){
 let rec=null,mic=null,ctx=null,ziel=null,knoten=null,lock=null,u=null,n=0,offen=Promise.resolve(),stand='aus',ende=null,fertig=null,gestoppt=false,gemeldet=false;
 const meta={seite:'w',fen:START},gruende=new Set;let hinterSeit=null,mikroSeit=null;
 const S=()=>sp||(sp=speicher());
 const fehler=()=>{if(!gemeldet){gemeldet=true;melde(SAETZE.speicher)}};
 const kopf=()=>u.kopf({id,art,beginn:meta.beginn,seite:meta.seite,fen:meta.fen,mime:rec?.mimeType||meta.mime||'audio/webm',ergebnis:meta.ergebnis},jetzt());
 const satz=()=>({id,art,beginn:meta.beginn,mime:rec?.mimeType||meta.mime,stand,dauer:u.ton(jetzt()),stuecke:n,kopf:kopf(),uebergeben:false});
 const luecke=(g,an)=>{const vor=gruende.size;if(an)gruende.add(g);else gruende.delete(g);if(!vor&&gruende.size)u.luecke(true,jetzt());if(vor&&!gruende.size)u.luecke(false,jetzt())};
 const wach=async()=>{try{lock=await nav?.wakeLock?.request?.('screen')||null}catch{lock=null}};
 const anschliessen=s=>{mic=s;const t=s.getAudioTracks?.()[0];if(t){t.onended=mikroWeg;t.onmute=()=>luecke('mikro',true);t.onunmute=()=>luecke('mikro',false)}
  if(ctx){try{knoten?.disconnect()}catch{}knoten=ctx.createMediaStreamSource(s);knoten.connect(ziel)}};
 const holen=()=>nav.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
 async function wiederholen(){if(stand=='aus'||!mikroSeit||!ctx)return;try{anschliessen(await holen())}catch{return}
  const d=jetzt()-mikroSeit;mikroSeit=null;luecke('mikro',false);melde(SAETZE.mikroDa(spanneText(d)))}
 function mikroWeg(){if(stand=='aus'||mikroSeit)return;mikroSeit=jetzt();luecke('mikro',true);
  if(!ctx){melde(SAETZE.mikroEnde);stopp();return}melde(SAETZE.mikroWeg);if(doc?.visibilityState!=='hidden')wiederholen()}
 const sichtbar=()=>{if(stand=='aus')return;if(doc.visibilityState==='hidden'){hinterSeit=jetzt();luecke('hinter',true);try{rec.requestData()}catch{}return}
  if(hinterSeit==null)return;const d=jetzt()-hinterSeit;hinterSeit=null;luecke('hinter',false);if(stand=='laeuft')melde(SAETZE.zurueck(spanneText(d)));
  wach();try{ctx?.resume?.()}catch{}if(mikroSeit)wiederholen()};
 const weglegen=()=>{try{if(rec?.state==='recording')rec.requestData()}catch{}};
 // Jedes Stück sofort sichern, in Reihenfolge; zusammen mit dem Kopf bis hier (nach einem Absturz fehlen höchstens SCHEIBE ms)
 const sichere=blob=>{const k=n++,daten=blob.arrayBuffer();offen=offen.then(async()=>S().stueck(satz(),k,await daten)).catch(fehler)};
 function aufraeumen(){doc?.removeEventListener?.('visibilitychange',sichtbar);win?.removeEventListener?.('pagehide',weglegen);
  for(const t of mic?.getTracks?.()||[])try{t.onended=null;t.stop()}catch{}try{knoten?.disconnect();ctx?.close?.()}catch{}try{lock?.release?.()}catch{}lock=null}
 async function start(){if(stand!='aus'||ende)return stand!='aus';if(!nav?.mediaDevices?.getUserMedia||!Rec){melde(SAETZE.fehlt);return false}
  // AudioContext noch im Antippen anlegen (sonst startet er in Safari angehalten); läuft er nicht, direkt vom Mikrofon aufnehmen
  try{if(AC){ctx=new AC();ziel=ctx.createMediaStreamDestination();try{ziel.channelCount=1}catch{}}}catch{ctx=null}
  let s;try{s=await holen()}catch{try{ctx?.close?.()}catch{}ctx=null;melde(SAETZE.verweigert);return false}
  anschliessen(s);
  if(ctx){try{await Promise.race([ctx.resume?.(),new Promise(r=>setTimeout(r,500))])}catch{}
   if(ctx.state!=='running'){try{knoten?.disconnect();ctx.close?.()}catch{}ctx=ziel=knoten=null}}
  const mime=waehleMime(Rec);
  try{rec=new Rec(ctx?ziel.stream:s,{...(mime?{mimeType:mime}:{}),audioBitsPerSecond:BITS})}catch{aufraeumen();melde(SAETZE.fehlt);return false}
  meta.mime=mime;meta.beginn=datum().toISOString();u=M.uhr(jetzt());stand='laeuft';
  ende=new Promise(ok=>{fertig=ok});
  rec.ondataavailable=e=>{if(e.data?.size)sichere(e.data)};
  // Das letzte dataavailable kommt vor onstop; „fertig“ steht erst, wenn alle Stücke gesichert sind
  rec.onstop=()=>{if(gestoppt)return;gestoppt=true;offen=offen.then(async()=>{stand='fertig';const s=satz();try{await S().merke(s)}catch{fehler()}aufraeumen();fertig(s)})};
  rec.onerror=()=>{if(!gestoppt){melde(SAETZE.mikroEnde);rec.onstop()}};
  offen=offen.then(()=>S().merke(satz())).catch(fehler);
  rec.start(SCHEIBE);doc?.addEventListener?.('visibilitychange',sichtbar);win?.addEventListener?.('pagehide',weglegen);wach();return true}
 function stopp(){if(!rec)return Promise.resolve(null);if(rec.state!=='inactive')try{rec.stop()}catch{rec.onstop()}else rec.onstop();return ende}
 return{start,stopp,
  pause(){if(stand!='laeuft')return;try{rec.pause()}catch{}u.pause(jetzt());stand='pausiert';offen=offen.then(()=>S().merke(satz())).catch(fehler)},
  weiter(){if(stand!='pausiert')return;try{rec.resume()}catch{}u.weiter(jetzt());stand='laeuft'},
  setze(o){Object.assign(meta,o)},
  zug(z){if(u&&stand!='fertig')u.zug(z,jetzt())},coach(an){if(u&&stand!='fertig')u.coach(an,jetzt())},
  get stand(){return stand},get dauer(){return u?u.ton(jetzt()):0},get id(){return id},get kopf(){return u?kopf():null},
  get luecke(){return gruende.size>0},gesichert:()=>offen}}

// ---------- Zeichen „Aufnahme läuft“: fest über dem Kopf der Seite, nimmt dem Brett keinen Platz. Meldungen darunter, verschwinden von selbst.
export function anzeige(a,{doc=globalThis.document,takt=(f,ms)=>setInterval(f,ms),halt=clearInterval,ziel=doc.body,beiStopp=()=>{}}={}){
 const el=(tag,cls,txt)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
 const box=el('div','md-an'),punkt=el('span','md-punkt'),text=el('span','md-tx'),lab=el('span','md-lab',SAETZE.laeuft),zeit=el('span','md-zeit'),p=el('button','md-k md-pause'),s=el('button','md-k md-stopp'),m=el('p','md-m');
 box.setAttribute('role','group');box.setAttribute('aria-label',SAETZE.knopf);lab.setAttribute('role','status');m.setAttribute('role','status');m.hidden=true;
 punkt.setAttribute('aria-hidden','true');s.setAttribute('aria-label',SAETZE.stopp);text.append(lab,zeit);box.append(punkt,text,p,s);ziel.append(box,m);
 let mz=null;
 const malen=()=>{const pa=a.stand=='pausiert';zeit.textContent=uhrText(a.dauer);lab.textContent=pa?SAETZE.pausiert:SAETZE.laeuft;
  box.dataset.stand=a.stand;p.setAttribute('aria-label',pa?SAETZE.weiter:SAETZE.pause);p.classList.toggle('md-weiter',pa)};
 const uhr=takt(malen,1000);malen();
 p.onclick=()=>{a.stand=='pausiert'?a.weiter():a.pause();malen()};
 s.onclick=async()=>{s.disabled=p.disabled=true;const r=await a.stopp();weg();beiStopp(r)};
 function weg(){halt(uhr);if(mz)halt(mz);box.remove();m.remove()}
 return{box,malen,weg,melde(t){m.textContent=t;m.hidden=false;if(mz)halt(mz);let n=0;mz=takt(()=>{if(++n>=8){m.hidden=true;halt(mz);mz=null}},1000)}}}

// ---------- Knopf „Laut mitdenken“ (MA.3 setzt ihn vor den Start der Partie). null, wenn die Funktion hier nicht angeboten wird.
// Erst das Antippen fragt nach dem Mikrofon. Verweigert: ein Satz über melde, die Partie läuft weiter.
export async function knopf({doc=globalThis.document,zugang,schluessel,melde=()=>{},gestartet=()=>{},...opt}={}){
 const pub=await angeboten({zugang,schluessel});if(!pub)return null;
 const b=doc.createElement('button');b.className='md-knopf';b.textContent=SAETZE.knopf;
 b.onclick=async()=>{b.disabled=true;let an=null;const a=aufnahme({doc,...opt,melde:t=>an?an.melde(t):melde(t)});
  if(!await a.start()){b.disabled=false;return}an=anzeige(a,{doc,...(opt.takt?{takt:opt.takt,halt:opt.halt}:{}),beiStopp:()=>{b.disabled=false}});gestartet(a,pub,an)};
 return b}

// ---------- MA.3 Einbau in Partie (art 'spiel'), Coach-Partie ('coach') und Sparring ('sparring'). Eine Aufnahme je Partie bzw. Runde:
// in einer gemeinsamen ersetzte der Halbzug der nächsten Runde die Zeitmarken der vorigen. Der Schalter ist gemerkt (Zu.sk), der Schlüssel
// wird einmal beim Start der App geladen (vorab), damit im Antippen ohne Warten entschieden wird: Mikrofon und AudioContext nur von dort.
// ply = Halbzug der Partie aus der FEN vor dem Zug (1. e4 = 1, 1… e5 = 2), in allen drei Arten gleich. Es zählt der eingegebene Zug.
export const MERK='sc-mitdenken-an';
let PUB=null,LAUF=null;
export async function vorab(o){PUB=await angeboten(o);return PUB}
export const bietet=(zugang=Zu.aktuell())=>darf(PUB,zugang);
export const gewaehlt=(ls=globalThis.localStorage)=>{try{return ls?.getItem(Zu.sk(MERK))==='1'}catch{return false}};
export const merke=(an,ls=globalThis.localStorage)=>{try{ls?.setItem(Zu.sk(MERK),an?'1':'0')}catch{}};
export const plyVon=fen=>{const p=String(fen||START).split(' ');return(Math.max(1,parseInt(p[5],10)||1)-1)*2+(p[1]==='b'?2:1)};
export const lauf=()=>LAUF;
// Schalter für die Seiten (wie sw() in app.js); ohne Angebot versteckt, vorab() in app.js blendet ihn ein. zeile: nur die Zeile für eine Liste
export const schalterZeile=(ls)=>`<button class="row sw" role="switch" aria-checked="${gewaehlt(ls)}" data-md${bietet()?'':' hidden'}><span class="tx"><b>${SAETZE.knopf}</b><small>${SAETZE.schalter}</small></span><i class="knob"></i></button>`;
export const schalter=(ls)=>`<div data-mdl${bietet()?'':' hidden'}><h3 class="sec">${SAETZE.knopf}</h3><div class="list">${schalterZeile(ls).replace(' hidden>','>')}</div></div>`;
// Startet im Antippen eine Aufnahme, wenn der Schalter an ist und die Funktion angeboten wird. Ohne seite ist es ein Vorstart (app.js vor
// dem Laden): das erste an() mit seite übernimmt ihn, auch wenn er gescheitert ist (kein zweites Fragen); Einladung und Meldungen des
// Vorstarts warten bis dahin (die Runde leert sonst die Zeile danach). Züge vor der Freigabe warten und stehen dann bei 0. Nach dem
// Start einmal die Einladung (sage), danach keine Rückmeldung zum Gesagten. -> Promise<true | false> (false: aus, verweigert, abgebrochen)
export function an({art='spiel',seite,fen}={},{sage=()=>{},melde=()=>{},ls,zugang,sp=null,...opt}={}){
 if(LAUF&&!LAUF.belegt&&LAUF.art==art&&seite){const L=LAUF;L.belegt=true;L.a.setze({seite,fen:fen||START});for(const f of L.halt.splice(0))f();
  return L.los.then(ok=>{if(!ok&&LAUF===L)LAUF=null;return ok})}
 if(LAUF)LAUF.ende();
 if(!gewaehlt(ls)||!darf(PUB,zugang??Zu.aktuell()))return Promise.resolve(false);
 const S=sp||speicher(),warte=[];let anz=null;
 const spaet=f=>t=>L.belegt?f(t):L.halt.push(()=>f(t));
 const a=aufnahme({art,sp:S,...opt,melde:t=>anz?anz.melde(t):spaet(melde)(t)});
 const L={a,art,belegt:!!seite,halt:[],
  zug({san,vor,ply}){const z={ply:ply??plyVon(vor),san,vor};if(a.stand==='aus')warte.push(z);else a.zug(z)},
  async ende(ergebnis){if(LAUF===L)LAUF=null;if(!await L.los||a.stand==='fertig')return null;if(ergebnis!=null)a.setze({ergebnis});anz?.weg();return a.stopp()}};
 if(seite)a.setze({seite,fen:fen||START});
 L.los=a.start().then(async ok=>{if(ok&&LAUF===L){
   anz=anzeige(a,{...(opt.doc?{doc:opt.doc}:{}),...(opt.takt?{takt:opt.takt,halt:opt.halt}:{}),beiStopp:()=>{if(LAUF===L)LAUF=null}});
   for(const z of warte.splice(0))a.zug(z);spaet(sage)(SAETZE.einladung);return true}
  if(LAUF===L&&L.belegt)LAUF=null;   // ein gescheiterter Vorstart bleibt stehen, bis die Runde ihn übernimmt
  // abgebrochen, während die Freigabe offen war: nichts aufnehmen, nichts liegen lassen
  if(ok){await a.stopp();try{await S.loeschen(a.id)}catch{}}return false});
 LAUF=L;return L.los}
export const zug=z=>LAUF?.zug(z);
export const coach=an=>LAUF?.a.coach(an);
export const aus=ergebnis=>LAUF?LAUF.ende(ergebnis):Promise.resolve(null);
// Für coachpartie-lauf.js und baum.js (ctx.md): an, zug, aus und der Schalter im Sparring-Menü
export const einbau=(opt={})=>({an:o=>an(o,opt),zug,aus,bietet:()=>bietet(opt.zugang),gewaehlt:()=>gewaehlt(opt.ls),merke:x=>merke(x,opt.ls)});
