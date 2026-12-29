// Eigenes Spielerprofil: kommt vom PC (tools/meine.py), wird hier übernommen und getrennt vom Spielstand gespeichert.
// Alles bleibt auf diesem Gerät. Reine Funktionen, bis auf Speicher (IndexedDB sc-profil; früher localStorage sc-profil, zieht beim Laden um).
import {de,THEME} from './explain.js';import {sk,erster} from './zugang.js';
const K=sk('sc-profil'),TC={bullet:'Bullet',blitz:'Blitz',rapid:'Schnellschach',klassisch:'Klassisch'},KL={Einsteller:'Figur eingestellt',Drohung:'Drohung übersehen',Taktik:'Taktik verpasst',Zeitnot:'Zeitnot',Schnell:'zu schnell gezogen',Eroeffnung:'Eröffnungsabweichung',Sonst:'sonstiges'};
const key=f=>f.split(' ').slice(0,4).join(' '),pc=x=>Math.round(x)+' %';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let P=null,U={n:0,l:[]},dbp;
const idb=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open(K,1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;no(r.error)}});
const tx=async(m,f)=>{const t=(await idb()).transaction('p',m),q=f(t.objectStore('p'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error||q.error)})};
const hatDb=()=>typeof indexedDB!='undefined',alt=()=>{try{return localStorage.getItem(K)}catch{return null}},weg=()=>{try{localStorage.removeItem(K)}catch{}};
// Synchron für alle Aufrufer; vorher einmal laden() abwarten (app.js beim Start)
export const profil=()=>P;
// Übernahmen auf dieses Gerät (BE.31): {n: alle bisher, l: die letzten zehn, neueste zuerst: {t ms, weg datei|code|link, stand, partien}}; liegt klein neben dem Profil (IndexedDB, Schlüssel u)
export const uebernahmen=()=>U;
const vermerk=(o,weg,t=Date.now())=>({n:U.n+1,l:[{t,weg,stand:o.erstellt||o.stand?.bis||null,partien:o.stand.partien},...U.l].slice(0,10)});
const ordnen=u=>u&&typeof u.n=='number'&&Array.isArray(u.l)?u:{n:0,l:[]};
// Ist o älter als das vorhandene Profil? Zuerst nach erstellt, bei gleichem Tag nach dem Ende der Partien
export const aelter=(o,a=profil())=>{if(!a)return false;const e=x=>x.erstellt||x.stand?.bis||'',b=x=>x.stand?.bis||'';return e(o)<e(a)||e(o)==e(a)&&b(o)<b(a)};
// Profil aus IndexedDB holen. Ein altes sc-profil aus localStorage zieht einmalig um und wird erst nach geglücktem Schreiben entfernt.
export async function laden(){const a=alt();if(!hatDb()){try{P=a?pruefen(JSON.parse(a)):null}catch{P=null}return P}
 try{U=ordnen(await tx('readonly',s=>s.get('u')))}catch{}
 try{let o=await tx('readonly',s=>s.get('p'));if(a){if(!o){o=pruefen(JSON.parse(a));await tx('readwrite',s=>s.put(o,'p'))}weg()}P=o||null}
 catch{try{P=a?pruefen(JSON.parse(a)):null}catch{P=null}}return P}
export async function loeschen(){try{if(hatDb())await tx('readwrite',s=>s.delete('p'))}catch{throw Error('Das Profil ließ sich nicht entfernen. Versuch es noch einmal.')}weg();P=null}
export function pruefen(o){if(!o||typeof o!='object'||o.v!==1||typeof o.stand?.partien!='number'||!Array.isArray(o.fehler)||typeof o.kennzahlen!='object')throw Error('Das ist kein Schachprofil.');
 for(const f of o.fehler)if(typeof f.fen!='string'||typeof f.san!='string')throw Error('Das Profil ist beschädigt.');return o}
// Text aus Datei oder Zwischenablage: reines JSON oder Code „SCP1:…“ (gzip+base64)
export async function lesen(text){const t=String(text).trim();if(t[0]=='{')return pruefen(JSON.parse(t));
 if(!t.startsWith('SCP1:'))throw Error('Das ist weder eine Profildatei noch ein Profilcode.');
 if(typeof DecompressionStream=='undefined')throw Error('Dieses Gerät kann den Code nicht entpacken. Nimm die Datei.');
 return pruefen(JSON.parse(new TextDecoder().decode(await entpacken(Uint8Array.from(atob(t.slice(5).replace(/\s+/g,'')),c=>c.charCodeAt(0))))))}
const entpacken=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
// Ende der vom Profil abgedeckten Zeit in ms (Ende des Tages `stand.bis`); 0 ohne Profil. Der Browser wertet nur Partien danach aus.
export const bisMs=(o=profil())=>{const t=Date.parse(o?.stand?.bis);return t?t+864e5:0};
// Profil und Vermerk in der Liste „Übernahmen“ gemeinsam schreiben; weg: datei, code oder link
export async function speichern(o,weg_='datei'){pruefen(o);const u=vermerk(o,weg_);
 try{if(hatDb()){await tx('readwrite',s=>{s.put(o,'p');return s.put(u,'u')});weg()}else localStorage.setItem(K,JSON.stringify(o))}
 catch(e){throw Error(e?.name=='QuotaExceededError'?'Auf diesem Gerät ist nicht genug Platz für das Profil. Gib im Browser Speicher frei und versuch es noch einmal.':'Das Profil ließ sich auf diesem Gerät nicht speichern. Versuch es noch einmal.')}P=o;U=u}
// Hinweis vor einem eigenen Zug in einer Stellung, in der du in deinen Partien oft schlecht gezogen hast
export function hinweis(fen,o=profil()){const h=o?.hinweise?.find(x=>x.k==key(fen));if(!h)return'';
 return`In deinen Partien verlierst du hier oft nach ${de(h.s)} (${h.n} mal gespielt, nur ${h.p} % der Punkte).${h.b?` Versuch lieber ${de(h.b)}.`:''}`}
const md=t=>{const L=esc(t).split('\n'),o=[];let ul=false;const inl=s=>s.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
 for(const l of L){const m=/^\s*[-*] (.*)/.exec(l);if(m){if(!ul){o.push('<ul style="margin:6px 0 6px 18px;padding:0">');ul=true}o.push('<li>'+inl(m[1])+'</li>');continue}if(ul){o.push('</ul>');ul=false}
  const h=/^#{1,6} (.*)/.exec(l);if(h)o.push('<p style="margin:12px 0 4px"><b>'+inl(h[1])+'</b></p>');else if(l.trim())o.push('<p style="margin:6px 0">'+inl(l)+'</p>')}
 if(ul)o.push('</ul>');return o.join('')};
export const markdown=md;
// Erklärkarte (von Claude-Agenten geprüft) zu einer Stellung: frage, tipp, warum, uebersehen, merksatz, denkfehler, motiv
let KM;export function karte(fen,o=profil()){if(!o?.fehler)return null;if(KM?.o!==o)KM={o,m:new Map(o.fehler.filter(f=>f.warum||f.frage).map(f=>[key(f.fen),f]))};return KM.m.get(key(fen))||null}
// Häufigkeit der Denkfehler, absteigend: {n, liste:[[Name,Anzahl]]}
// extra: Namen von Denkfehlern aus neuen Partien, die der Browser selbst gefunden hat (meine.js › denkName)
export function denkfehler(o=profil(),extra=[]){const c={};for(const f of o?.fehler||[])if(f.denkfehler)c[f.denkfehler]=(c[f.denkfehler]||0)+1;for(const n of extra)c[n]=(c[n]||0)+1;const liste=Object.entries(c).sort((a,b)=>b[1]-a[1]);return{n:liste.reduce((a,x)=>a+x[1],0),liste}}
// Gewichte für den Planer: {fehler(fen) -> 0..1 (häufiger Denkfehler, hoher Lehrwert), haeufigster}; ohne Denkfehler-Daten null
// extra: [{fen, denkfehler}] aus neuen Partien; ohne Lehrwert, zählen nur über die Häufigkeit ihres Denkfehlers
export function gewichte(o=profil(),extra=[]){const d=denkfehler(o,extra.map(x=>x.denkfehler));if(!d.n)return null;const top=d.liste[0][1],share=Object.fromEntries(d.liste.map(([k,n])=>[k,n/top])),m=new Map((o?.fehler||[]).map(f=>[key(f.fen),(share[f.denkfehler]||0)*.7+(Math.min(3,Math.max(1,f.lehrwert||1))-1)/2*.3]));for(const x of extra)if(!m.has(key(x.fen)))m.set(key(x.fen),(share[x.denkfehler]||0)*.7);
 return{fehler:fen=>m.get(key(fen))||0,haeufigster:d.liste[0][0]}}
function zahlen(o){const k=o.kennzahlen,rows=[];for(const t of Object.keys(TC)){const a=k[t+'-alle'];if(a)rows.push(`<div class="meter"><span>${TC[t]}</span><i style="--v:${a.punkte}%"></i><span>${pc(a.punkte)}</span></div><p class="soft" style="margin:0 0 10px;font-size:13px">${a.partien.toLocaleString('de')} Partien, ${a.fehlerPro100.toString().replace('.',',')} Fehler je 100 Züge, ${a.einstellerProPartie.toString().replace('.',',')} eingestellte Figuren je Partie</p>`)}return rows.join('')}
function muster(o){const t=o.muster;if(!t)return'';return`<h3 class="sec">Deine Muster</h3><div class="card">${md(t)}</div>`}
function denk(o,extra=[]){const d=denkfehler(o,extra.map(x=>x.denkfehler));if(!d.n)return'';return`<h3 class="sec">Deine Denkfehler</h3><div class="card" style="padding-top:8px;padding-bottom:8px">${d.liste.map(([k,n])=>`<div class="meter"><span>${esc(k).replace('/','/&#8203;')}</span><i style="--v:${(n/d.liste[0][1]*100).toFixed(1)}%"></i><span>${pc(n/d.n*100)}</span></div>`).join('')}</div><p class="soft" style="margin:6px 16px 0;font-size:13px">Verteilung über ${d.n.toLocaleString('de')} Fehlstellungen aus deinen Partien${extra.length?`, davon ${extra.length.toLocaleString('de')} aus neuen Partien seit dem Profil (vom Browser gefunden, ohne Erklärkarte)`:' (erklärt)'}.</p>`}
function bilanz(o){const b=(o.bilanz||[]).filter(x=>x.n>=15).sort((a,b)=>a.p-b.p).slice(0,4);return b.map(x=>`<p style="margin:6px 0"><b>${esc(x.o)}</b> mit ${x.f=='w'?'Weiß':'Schwarz'}: ${x.n} Partien, ${pc(x.p)} der Punkte${x.pm?`, oft schwach nach ${esc(de(x.pm.s))}`:''}.</p>`).join('')}
function aufgaben(o){const a=o.aufgaben;if(!a?.n)return'';const v=Object.values(a.verknuepfung||{}).filter(x=>x.aufgQuote!=null&&x.verpasst>=3).sort((p,q)=>q.verpasst-p.verpasst).slice(0,3);
 return`<h3 class="sec">Aufgaben und Partien</h3><div class="card"><p style="margin:0">Du löst ${pc(a.q)} deiner ${a.n.toLocaleString('de')} Aufgaben.</p>${v.map(x=>`<p style="margin:8px 0 0">${esc(x.motiv)}: ${pc(x.aufgQuote)} in Aufgaben gelöst, in Partien aber ${x.verpasst} mal verpasst.</p>`).join('')}</div>`}
const tag=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?`${+m[3]}.${+m[2]}.${m[1]}`:esc(s||'unbekannt')};
// Statuszeile, solange ein Profil da ist; daran sieht man jederzeit, ob und welches Profil angekommen ist
// BE.31: Zeitraum, Partien, Fehlstellungen, erstellt, übernommen (Datum und Uhrzeit der letzten Übernahme auf dieses Gerät)
const zwei=n=>String(n).padStart(2,'0'),zeit=t=>{const d=new Date(t);return`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}, ${zwei(d.getHours())}:${zwei(d.getMinutes())} Uhr`};
const anz=(n,e,m)=>`${n.toLocaleString('de')} ${n==1?e:m}`,WEG={datei:'Datei',code:'Code',link:'Link'};
export const status=(o=profil(),u=U)=>o&&`Profil vom PC: ${anz(o.stand.partien,'Partie','Partien')}${o.stand.von&&o.stand.bis?` vom ${tag(o.stand.von)} bis ${tag(o.stand.bis)}`:''}, ${anz(o.fehler.length,'Fehlstellung','Fehlstellungen')}. Erstellt am ${tag(o.erstellt||o.stand?.bis)}${u.l[0]?`, übernommen am ${zeit(u.l[0].t)}`:''}.`;
// Antippen der Statuszeile: die letzten zehn Übernahmen und die Gesamtzahl
export const liste=(u=U)=>`<p class="soft" style="margin:0 0 6px">${u.n?anz(u.n,'Übernahme','Übernahmen'):'Noch keine Übernahme vermerkt; das Profil kam vor dieser Liste aufs Gerät.'}${u.n>u.l.length?`, die letzten ${u.l.length}`:''}</p>${u.l.length?`<ul style="margin:0 0 10px 18px;padding:0">${u.l.map(x=>`<li>${zeit(x.t)} · ${WEG[x.weg]||'unbekannt'} · Stand ${tag(x.stand)} · ${anz(x.partien,'Partie','Partien')}</li>`).join('')}</ul>`:''}`;
// Anfang von „Fortschritt“: Statuszeile oder Einladung, Meldungen (#pm), Übernahme, Aktualisieren, Entfernen
export function kopf(o=profil()){
 return`<div class="card" id="pst">${o?`<details id="pue" style="border:0;padding:0"><summary><span>${status(o)}</span></summary><p style="margin:0 0 4px"><b>Übernahmen</b></p>${liste()}</details>`:`<p style="margin:0">Noch kein Profil vom PC. Die Auswertung deiner Lichess-Partien entsteht auf dem PC und bleibt auf diesem Gerät.</p>`}<p id="pm" role="status" style="margin:6px 0 0"></p></div>
 <div class="list">${o?'<button class="act" id="pfile">Aktualisieren</button><button class="act" id="pdel">Entfernen</button>':'<button class="act" id="pfile">Profil vom PC übernehmen</button>'}</div><input id="pdat" type="file" accept=".json,application/json,text/plain" hidden>
 <details style="border:0"><summary><span>Mit Code statt Datei</span></summary><label for="pcd" style="margin:0 0 6px">Profilcode</label><textarea id="pcd" rows="3" aria-describedby="pm"></textarea><button class="act" id="pcode" style="margin-top:8px">Code übernehmen</button></details>`}
// Abschnitt für „Fortschritt“ (Wertungen und Fehlerarten); ohne Profil leer, Übernahme steht in kopf()
export function abschnitt(o=profil(),extra=[]){if(!o)return'';
 const kl=Object.entries(o.kennzahlen['blitz-alle']?.fehlerKlassen||{}).sort((a,b)=>b[1]-a[1]),sum=kl.reduce((a,x)=>a+x[1],0);
 return`<h3 class="sec">Deine Partien</h3><div class="card">${zahlen(o)}<p class="soft" style="margin:0;font-size:13px">${o.stand.partien.toLocaleString('de')} Partien von ${esc(o.stand.von)} bis ${esc(o.stand.bis)}.</p></div>
 ${kl.length?`<h3 class="sec">Fehlerarten im Blitz</h3><div class="card" style="padding-top:8px;padding-bottom:8px">${kl.map(([k,n])=>`<div class="meter"><span>${KL[k]||k}</span><i style="--v:${n/sum*100}%"></i><span>${pc(n/sum*100)}</span></div>`).join('')}</div>`:''}
 ${aufgaben(o)}${denk(o,extra)}${muster(o)}${o.bericht?`<h3 class="sec">Dein Coachingbericht</h3><div class="card">${md(o.bericht)}</div>`:''}
 ${bilanz(o)?`<h3 class="sec">Eröffnungen mit schwacher Bilanz</h3><div class="card">${bilanz(o)}</div>`:''}`}
// Knöpfe aus kopf() verdrahten. ctx: {save, neu, frage}. save(alt) nach dem Speichern (darf async sein): Fehlstellungen ins Fehlertraining (alt = bisheriges Profil),
// Rückgabe Zahl neuer Fehlerkarten oder null, wenn das Fehlertraining sich nicht laden ließ (be-q1: nicht mehr nach S.mist); neu = Seite neu aufbauen und Meldung oben zeigen
// Sofort „Profil wird gelesen …“ und Knöpfe gesperrt; das Dateifeld wird vor dem Öffnen geleert, damit dieselbe Datei wieder wählbar ist.
export function binden(root,{save,neu,frage=t=>globalThis.confirm?globalThis.confirm(t):true}){const q=s=>root.querySelector(s),m=t=>{const e=q('#pm');if(e){e.textContent='';setTimeout(()=>{e.textContent=t},60)}};if(!q('#pfile'))return;
 const sperr=b=>{for(const s of['#pfile','#pcode','#pdel']){const e=q(s);if(e)e.disabled=b}};
 const nimm=async(lies,code)=>{sperr(true);m('Profil wird gelesen …');q('#pcd')?.removeAttribute('aria-invalid');
  try{const o=await lesen(await lies());if(aelter(o)&&!frage('Dieses Profil ist älter als das vorhandene. Trotzdem übernehmen?')){sperr(false);m('Nicht übernommen. Das vorhandene Profil bleibt.');return}
   const alt=profil();await speichern(o,code?'code':'datei');const n=await save(alt);neu(`Profil übernommen. ${n==null?'Die Fehlstellungen kommen gleich ins Fehlertraining.':n?`${n.toLocaleString('de')} ${n==1?'neue Fehlstellung liegt':'neue Fehlstellungen liegen'} im Fehlertraining.`:'Keine neuen Fehlstellungen, alle lagen schon im Fehlertraining.'}`)}
  catch(e){sperr(false);if(code)q('#pcd')?.setAttribute('aria-invalid','true');m(e instanceof SyntaxError?'Das lässt sich nicht lesen. Nimm die Profildatei oder den Code, den der PC erstellt hat.':e.message||'Das hat nicht geklappt.')}};
 q('#pfile').addEventListener('click',()=>{const i=q('#pdat');i.value='';i.click()});
 q('#pdat').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)nimm(()=>f.text())});
 q('#pcode')?.addEventListener('click',()=>nimm(()=>q('#pcd').value,1));
 q('#pdel')?.addEventListener('click',async()=>{sperr(true);try{await loeschen();neu('Profil entfernt.')}catch(e){sperr(false);m(e.message)}})}
// BE.28: Profil vom PC kommt verschlüsselt als profil.bin (tools/profil-bin.mjs); profil.ver nennt Stand und Prüfsumme des Klartexts.
// Der Schlüssel kommt einmalig über den Link #profil=<22 Zeichen> und bleibt in localStorage. Ohne Link höchstens einmal je Stunde nachsehen.
const KK=sk('sc-profil-key'),KV=sk('sc-profil-ver'),KZ=sk('sc-profil-zeit'),STUNDE=36e5;
const lg=k=>{try{return localStorage.getItem(k)}catch{return null}},ls=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
let LK=null;
// Sofort beim Start, vor allem anderen: Schlüssel aus der Adresse nehmen und die Adresse bereinigen. Rückgabe: Schlüssel oder null
export function linkLesen(h=globalThis.location?.hash||''){if(!erster())return null;const m=/^#profil=([\w-]{22})$/.exec(h);if(!m)return null;try{history.replaceState(null,'',location.pathname+location.search)}catch{}return LK=m[1]}
// Erst nach laden() aufrufen, sonst hielte aelter() ein älteres profil.bin für neu. Rückgabe: null (nichts Neues, Fehler still),
// {fehler} nur direkt nach dem Link, {alt,o,satz} nach der Übernahme (alt = bisheriges Profil, für das Fehlertraining).
// Der Link übernimmt auch eine schon gesehene Fassung (etwa nach „Entfernen“), nur kein älteres Profil. Ein falscher Schlüssel wird nicht gespeichert; ist nur das Netz weg, bleibt der Schlüssel aus dem Link für den nächsten Versuch.
export async function abholen({link=LK,holen=globalThis.fetch,jetzt=Date.now()}={}){LK=null;const k=link||lg(KK);if(!k)return null;
 if(!link&&jetzt-(+lg(KZ)||0)<STUNDE)return null;ls(KZ,String(jetzt));
 const fehl=t=>link?{fehler:t||'Das Profil vom PC ließ sich nicht öffnen. Prüf den Link und deine Internetverbindung.'}:null,netz=()=>{if(link)ls(KK,link);return fehl()};
 let v,b,o;try{const r=await holen('profil.ver',{cache:'no-store'});if(!r.ok)throw 0;v=(await r.text()).trim()}catch{return netz()}
 if(!link&&v==lg(KV))return null;
 try{const r=await holen('profil.bin',{cache:'no-store'});if(!r.ok)throw 0;b=new Uint8Array(await r.arrayBuffer())}catch{return netz()}
 try{const key=await crypto.subtle.importKey('raw',b64(k),'AES-GCM',false,['decrypt']),d=await entpacken(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));
  ls(KK,k);if(v.split(' ')[1]!=await sha(d)){ls(KZ,'0');return fehl('Die Auswertung vom PC ist noch nicht ganz hochgeladen. Sie kommt beim nächsten Öffnen der App.')}
  o=pruefen(JSON.parse(new TextDecoder().decode(d)))}catch{return fehl()}
 if(!link&&v==lg(KV)||aelter(o)){ls(KV,v);return aelter(o)?fehl('Das Profil vom PC ist älter als das auf diesem Gerät. Das vorhandene bleibt.'):null}
 const alt=profil();try{await speichern(o,'link')}catch(e){return fehl(e.message)}
 ls(KV,v);return{alt,o,satz:`Neue Auswertung vom PC übernommen (Stand ${tag(o.erstellt||o.stand.bis)}).`}}
export{key as fenKey,THEME};
