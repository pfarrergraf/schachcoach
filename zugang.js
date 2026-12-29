// Zugänge (KZ.1): Wer spielt? Jeder Zugang hat eigene Speicherschlüssel und Datenbanken.
// Der erste Zugang behält die heutigen Namen unverändert; weitere hängen „@<id>“ an. Namen, Gruppe und Zeichen bleiben auf dem Gerät.
// Gibt es nur einen Zugang, schreibt dieses Modul nichts. Ab zwei fragt es vor allen anderen Modulen „Wer spielt?“ (Top-Level-Await),
// darum kennen lernen.js, partien.js usw. schon beim Laden den richtigen Zugang. Wechsel mitten in der Sitzung: wechseln() und neu laden.
export const LISTE='sc-zugaenge',ERSTER='a',DA='sc-zugang-da',DBS=['sc-partien','sc-profil'];
export const GRUPPEN={k5:'5 bis 7 Jahre',k8:'8 bis 10 Jahre',k11:'11 bis 13 Jahre',k14:'ab 14 Jahre'};
// Eigene Zeichen (24×24, currentColor); Farben aus der Palette der App
export const ZEICHEN={
 stern:['var(--tint)','<path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z"/>'],
 sonne:['#ff6a4d','<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3.5M12 19v3.5M1.5 12H5M19 12h3.5M4.6 4.6l2.5 2.5M16.9 16.9l2.5 2.5M4.6 19.4l2.5-2.5M16.9 7.1l2.5-2.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'],
 mond:['var(--sec)','<path d="M15.5 2.5a9.5 9.5 0 1 0 6 16.5A8 8 0 0 1 15.5 2.5z"/>'],
 blatt:['var(--green)','<path d="M4 20C4 10 10 4 21 3c0 11-6 17-17 17z"/><path d="M4 20 14 10" stroke="var(--card)" stroke-width="1.6" stroke-linecap="round"/>'],
 welle:['var(--tint)','<path d="M2 9c3-3 5-3 8 0s5 3 8 0 3-2 4-2M2 16c3-3 5-3 8 0s5 3 8 0 3-2 4-2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'],
 berg:['var(--green)','<path d="M1.5 20.5 9 7l4.2 7 2.8-4 6.5 10.5z"/>'],
 herz:['var(--red)','<path d="M12 21 3.6 12.8a5.2 5.2 0 0 1 8.4-6.1 5.2 5.2 0 0 1 8.4 6.1z"/>'],
 blitz:['#ff6a4d','<path d="M13.5 1.5 4 14h7l-1.5 8.5L20 10h-7z"/>']};
export const zeichenSvg=(z,px=40)=>{const[f,p]=ZEICHEN[z]||ZEICHEN.stern;return`<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="currentColor" style="color:${f}" aria-hidden="true">${p}</svg>`};
const sp=()=>{try{return globalThis.localStorage||null}catch{return null}},sitz=()=>{try{return globalThis.sessionStorage||null}catch{return null}};
const NUR_ERSTER=()=>({v:1,l:[{id:ERSTER,name:'Erwachsene',gruppe:null,zeichen:'stern'}],akt:ERSTER});
const gilt=o=>o&&o.v===1&&Array.isArray(o.l)&&o.l.length>1&&o.l[0]?.id===ERSTER&&o.l.every(z=>z&&typeof z.id=='string'&&/^[a-z0-9]{1,12}$/.test(z.id)&&typeof z.name=='string');
// Liste aller Zugänge; ohne gespeicherte Liste gibt es nur den ersten (nichts wird geschrieben)
export function liste(st=sp()){try{const o=JSON.parse(st?.getItem(LISTE));if(gilt(o)){if(!o.l.some(z=>z.id===o.akt))o.akt=ERSTER;return o}}catch{}return NUR_ERSTER()}
function schreib(st,o){if(o.l.length<2)st.removeItem(LISTE);else st.setItem(LISTE,JSON.stringify(o));return o}
// Speichername eines Schlüssels oder einer Datenbank für einen Zugang
export const name=(k,id)=>id===ERSTER?k:k+'@'+id;
export const istKind=z=>!!z?.gruppe;
const sauber=s=>String(s??'').replace(/\s+/g,' ').trim().slice(0,24);
export function anlegen(st,{name:n,gruppe='k8',zeichen='stern'},rng=Math.random){const o=liste(st),t=sauber(n);if(!t)throw Error('Bitte gib einen Namen ein.');
 if(!GRUPPEN[gruppe])throw Error('Unbekannte Altersgruppe.');let id;do id='z'+Math.floor(rng()*36**5).toString(36);while(o.l.some(z=>z.id===id));
 const z={id,name:t,gruppe,zeichen:ZEICHEN[zeichen]?zeichen:'stern'};o.l.push(z);schreib(st,o);return z}
export function aendern(st,id,{name:n,gruppe,zeichen}){const o=liste(st),z=o.l.find(x=>x.id===id);if(!z)throw Error('Diesen Zugang gibt es nicht.');
 if(n!=null){const t=sauber(n);if(!t)throw Error('Bitte gib einen Namen ein.');z.name=t}
 if(gruppe!=null&&id!==ERSTER&&GRUPPEN[gruppe])z.gruppe=gruppe;if(zeichen!=null&&ZEICHEN[zeichen])z.zeichen=zeichen;schreib(st,o);return z}
export function wechseln(st,id){const o=liste(st);if(!o.l.some(z=>z.id===id))throw Error('Diesen Zugang gibt es nicht.');if(o.l.length>1){o.akt=id;schreib(st,o)}return o}
// Löschen: alle Schlüssel „…@id“ und die eigenen Datenbanken. Den ersten Zugang gibt es immer.
export async function loeschen(st,id,idb=globalThis.indexedDB){if(id===ERSTER)throw Error('Der erste Zugang bleibt immer.');const o=liste(st);if(!o.l.some(z=>z.id===id))return o;
 const weg=[];for(let i=0;i<st.length;i++){const k=st.key(i);if(k?.endsWith('@'+id))weg.push(k)}for(const k of weg)st.removeItem(k);
 if(idb)await Promise.all(DBS.map(d=>new Promise(ok=>{try{const r=idb.deleteDatabase(name(d,id));r.onsuccess=r.onerror=r.onblocked=()=>ok()}catch{ok()}})));
 o.l=o.l.filter(z=>z.id!==id);if(o.akt===id)o.akt=ERSTER;return schreib(st,o)}
// Kleine Hürde für Erwachsene: Wechsel vom Kinderzugang zu einem Zugang ohne Altersgruppe und die Verwaltung aus einem Kinderzugang
export function huerde(rng=Math.random){const a=12+Math.floor(rng()*8),b=3+Math.floor(rng()*6);return{frage:`Wie viel ist ${a} × ${b}?`,antwort:a*b}}
export const huerdeNoetig=(von,nach)=>istKind(von)&&!istKind(nach);
// Export und Import eines weiteren Zugangs (Für Eltern, KZ.6): alle Schlüssel mit „@<id>“, ohne die Endung, als Code. Der Import ersetzt den
// Stand dieses Zugangs ganz; ein fremder oder kaputter Code ändert nichts. Die Partien-Datenbank gehört nicht dazu.
const CODE='sc-zugang';
const b64=s=>btoa(unescape(encodeURIComponent(s))),aus64=s=>decodeURIComponent(escape(atob(s)));
export function exportieren(st,id){if(id===ERSTER)throw Error('Der erste Zugang nimmt seinen Code unter Fortschritt mit.');const d={},e='@'+id;
 for(let i=0;i<st.length;i++){const k=st.key(i);if(k?.endsWith(e))d[k.slice(0,-e.length)]=st.getItem(k)}return b64(JSON.stringify({v:1,art:CODE,daten:d}))}
export function importieren(st,id,code){if(id===ERSTER)throw Error('Der erste Zugang übernimmt seinen Code unter Fortschritt.');let o;
 try{o=JSON.parse(aus64(String(code).trim()))}catch{throw Error('Das ist kein gültiger Code.')}
 const d=o?.v===1&&o.art===CODE&&o.daten&&typeof o.daten=='object'&&!Array.isArray(o.daten)?o.daten:null;
 if(!d||!Object.entries(d).every(([k,v])=>k&&!k.includes('@')&&typeof v=='string'))throw Error('Das ist kein gültiger Code.');
 const e='@'+id,alt=[];for(let i=0;i<st.length;i++){const k=st.key(i);if(k?.endsWith(e))alt.push(k)}
 for(const k of alt)st.removeItem(k);for(const[k,v]of Object.entries(d))st.setItem(k+e,v);return Object.keys(d).length}

// Aktiver Zugang dieser Sitzung; erst nach der Wahl beim Start fest (siehe Ende der Datei)
export let AKT=ERSTER;
export const sk=k=>name(k,AKT);
export const erster=()=>AKT===ERSTER;
export const aktuell=()=>liste().l.find(z=>z.id===AKT)||NUR_ERSTER().l[0];

// ---------- Oberfläche (nur im Browser)
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// KZ.12: Wo man wechselt, steht nach dem Anlegen im Fenster und auf der Startseite
export const WECHSELN='Zum Wechseln oben auf der Startseite das Zeichen mit dem Namen antippen.';
export let hinweis=null;export const hinweisWeg=()=>{hinweis=null};
// Fenster: kopf = Knopf oben rechts (f.x), rand = Tipp neben das Blatt. Knopf, Escape/Zurück-Taste und Rand rufen f.wunsch (umschaltbar je Ansicht);
// aufgeräumt wird am close-Ereignis, denn ein zweites Escape lässt Chrome nicht mehr abbrechen.
function fenster(titel,{kopf='Fertig',rand=true}={}){const d=document.createElement('dialog');d.className='sh zg';d.setAttribute('aria-labelledby','zg-t');
 d.innerHTML=`<div class="sheet"><div class="sh-h"><h2 id="zg-t">${esc(titel)}</h2>${kopf?`<button class="x">${esc(kopf)}</button>`:''}</div><div class="sh-b"></div></div>`;document.body.append(d);
 const f={d,b:d.querySelector('.sh-b'),x:d.querySelector('.x'),zu:()=>{if(d.open)d.close()},weg:null};f.wunsch=f.zu;
 d.addEventListener('close',()=>{d.remove();f.weg?.()});d.addEventListener('cancel',e=>{e.preventDefault();f.wunsch()});
 if(rand)d.addEventListener('click',e=>{if(e.target===d)f.wunsch()});if(f.x)f.x.onclick=()=>f.wunsch();d.showModal();return f}
const knopf=z=>`<span class="zg-z">${zeichenSvg(z.zeichen)}</span><span class="tx"><b>${esc(z.name)}</b><small>${z.gruppe?GRUPPEN[z.gruppe]:'Erster Zugang'}</small></span>`;
// Hürde im offenen Fenster; löst mit true (bestanden) oder false (zurück)
export function frageHuerde(b){return new Promise(ok=>{const h=huerde();b.innerHTML=`<p class="zg-satz">Das ist für Erwachsene.</p><label for="zg-h">${h.frage}</label><input id="zg-h" type="text" inputmode="numeric" autocomplete="off"><p class="soft zg-m" role="status"></p><div class="zg-reihe"><button class="p zg-gross" data-ok>Weiter</button><button class="zg-gross zg-leise" data-zur>Zurück</button></div>`;
 const i=b.querySelector('#zg-h'),m=b.querySelector('.zg-m'),pr=()=>{if(+i.value.trim()===h.antwort)ok(true);else{m.textContent='Das stimmt nicht.';i.value='';i.focus()}};
 b.querySelector('[data-ok]').onclick=pr;i.onkeydown=e=>{if(e.key=='Enter')pr()};b.querySelector('[data-zur]').onclick=()=>ok(false);i.focus()})}
// Wechseln: Zugang setzen, beim Neuladen nicht noch einmal fragen
export function oeffnen(id){const st=sp();wechseln(st,id);try{sitz()?.setItem(DA,'1')}catch{}location.reload()}
// „Wer spielt?“ beim Start (nicht abbrechbar) und über das Zeichen oben (abbrechbar). Der aktive Zugang steht vorn, ein Tipp genügt.
// Löst mit der gewählten id; abbrechbar ohne Wahl mit null.
export function werSpielt(o,{abbrechbar=false}={}){return new Promise(fertig=>{const f=fenster('Wer spielt?',{kopf:abbrechbar&&'Abbrechen',rand:abbrechbar}),letzt=o.l.find(z=>z.id===o.akt)||o.l[0],reihe=[letzt,...o.l.filter(z=>z!==letzt)];
 let id=abbrechbar?null:letzt.id;f.weg=()=>fertig(id);if(!abbrechbar)f.wunsch=()=>{};const nimm=x=>{id=x;f.zu()};
 const malen=()=>{f.b.innerHTML=`<div class="zg-wahl">${reihe.map(z=>`<button class="zg-karte${z===letzt?' zg-letzt':''}" data-id="${z.id}"${z===letzt&&abbrechbar?' aria-current="true"':''}>${knopf(z)}</button>`).join('')}</div>`;
  f.b.querySelectorAll('[data-id]').forEach(e=>e.onclick=async()=>{const z=o.l.find(x=>x.id===e.dataset.id);if(huerdeNoetig(letzt,z)&&!await frageHuerde(f.b))return malen();nimm(z.id)});f.b.querySelector('.zg-letzt')?.focus()};malen()})}
// Zeichen des aktiven Zugangs oben auf der Startseite (KZ.12 a), erst ab zwei Zugängen; Antippen öffnet „Wer spielt?“
export const kopfZeigen=(n,heim)=>n>1&&!!heim;
export function kopf(e=globalThis.document?.getElementById('zug'),heim=true){if(!e)return;e.hidden=!kopfZeigen(liste().l.length,heim);if(e.hidden)return;const z=aktuell();
 e.innerHTML=`<span class="zg-z">${zeichenSvg(z.zeichen,22)}</span><span class="zg-kn">${esc(z.name)}</span>`;e.setAttribute('aria-label',`${z.name} spielt. Zugang wechseln`);
 e.onclick=async()=>{hinweisWeg();const id=await werSpielt({...liste(),akt:AKT},{abbrechbar:true});if(id&&id!==AKT)oeffnen(id)}}
// Wechseln aus den Einstellungen (KZ.12 d); aus einem Kinderzugang zu einem Erwachsenen erst nach der Hürde
export async function wechselZu(id){const z=liste().l.find(x=>x.id===id);if(!z||id===AKT)return;if(!huerdeNoetig(aktuell(),z))return oeffnen(id);
 const f=fenster('Wechseln',{kopf:'Abbrechen'}),zu=new Promise(ok=>f.weg=()=>ok(false));if(await Promise.race([frageHuerde(f.b),zu]))return oeffnen(id);f.zu()}
// Formular für einen neuen (z = null) oder bestehenden Zugang. Oben rechts „Abbrechen“ (KZ.12 b): mit eingetragenem Namen bzw. Änderung erst fragen.
function formular(f,z,{fertig,zurueck}){const b=f.b,erst=z?.id===ERSTER;let n=z?.name??'',g=z?.gruppe||'k8',zc=z?.zeichen||'stern',fehlt=false;
 const geaendert=()=>z?sauber(n)!==z.name||(!erst&&g!==z.gruppe)||zc!==z.zeichen:!!sauber(n);
 const fragen=()=>{if(!geaendert())return f.zu();b.innerHTML=`<p class="zg-satz">${z?'Die Änderungen verwerfen?':`„${esc(sauber(n))}“ nicht anlegen?`}</p><div class="zg-reihe"><button class="p zg-gross" data-weiter>Weiter bearbeiten</button><button class="zg-gross zg-leise zg-rot" data-verwerfen>${z?'Verwerfen':'Nicht anlegen'}</button></div>`;
  f.wunsch=()=>{malen();b.querySelector('#zg-n').focus()};b.querySelector('[data-weiter]').onclick=f.wunsch;b.querySelector('[data-verwerfen]').onclick=f.zu;b.querySelector('[data-weiter]').focus()};
 const malen=()=>{if(f.x)f.x.textContent='Abbrechen';f.wunsch=fragen;
  b.innerHTML=`<label for="zg-n">Name</label><input id="zg-n" type="text" maxlength="24" autocomplete="off" value="${esc(n)}"${fehlt?' aria-invalid="true" aria-describedby="zg-nh"':''}><p class="zg-nh" id="zg-nh" role="alert">${fehlt?'Bitte gib einen Namen ein.':''}</p>
  ${erst?'':`<h3 class="sec">Alter</h3><div class="seg" role="group" aria-label="Alter">${Object.entries(GRUPPEN).map(([k,t])=>`<button data-g="${k}" aria-pressed="${k==g}" class="${k==g?'on':''}">${t.replace(' Jahre','')}</button>`).join('')}</div>`}
  <h3 class="sec">Zeichen</h3><div class="zg-zeichen" role="radiogroup" aria-label="Zeichen">${Object.keys(ZEICHEN).map(k=>`<button role="radio" aria-label="${k}" aria-checked="${k==zc}" data-c="${k}">${zeichenSvg(k,36)}</button>`).join('')}</div>
  <p class="soft zg-m" role="status"></p><div class="zg-reihe"><button class="p zg-gross" data-s>${z?'Speichern':'Anlegen'}</button><button class="zg-gross zg-leise" data-zur>Zurück</button></div>`;
  const i=b.querySelector('#zg-n');i.oninput=()=>{n=i.value;if(fehlt&&sauber(n)){fehlt=false;i.removeAttribute('aria-invalid');i.removeAttribute('aria-describedby');b.querySelector('#zg-nh').textContent=''}};
  b.querySelectorAll('[data-g]').forEach(e=>e.onclick=()=>{g=e.dataset.g;malen()});b.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{zc=e.dataset.c;malen()});
  b.querySelector('[data-zur]').onclick=zurueck;b.querySelector('[data-s]').onclick=()=>{n=i.value;if(!sauber(n)){fehlt=true;malen();return b.querySelector('#zg-n').focus()}
   try{const st=sp(),v={name:n,gruppe:g,zeichen:zc};fertig(z?aendern(st,z.id,v):anlegen(st,v))}catch(e){b.querySelector('.zg-m').textContent=e.message}}};malen()}
// Verwaltung (Einstellungen, Für Eltern): wechseln, anlegen, umbenennen, löschen. Aus einem Kinderzugang erst nach der Hürde.
// Löst beim Schließen (gleich wodurch) mit dem zuletzt angelegten Zugang oder null; danach stimmen Zeichen oben und Hinweis auf der Startseite.
export async function verwalten({neu=false,ohneHuerde=false}={}){const st=sp();if(!st)return null;let neuZ=null;const f=fenster('Zugänge'),zu=new Promise(ok=>f.weg=()=>{if(neuZ&&liste(st).l.some(z=>z.id===neuZ.id))hinweis=`${neuZ.name} ist angelegt. ${WECHSELN}`;kopf();ok(neuZ)});
 if(istKind(aktuell())&&!ohneHuerde&&!await Promise.race([frageHuerde(f.b),zu.then(()=>false)])){f.zu();return zu}
 const uebersicht=(m='')=>{if(f.x)f.x.textContent='Fertig';f.wunsch=f.zu;const o=liste(st);f.b.innerHTML=`${o.l.length>1?`<p class="soft zg-satz">Tippe auf einen Zugang, um zu wechseln. Jeder hat seinen eigenen Fortschritt.</p>`:`<p class="soft zg-satz">Ein weiterer Zugang hat seinen eigenen Fortschritt, zum Beispiel für ein Kind. Dein Stand bleibt, wie er ist. Der persönliche Plan, das Profil vom PC und Lichess gehören nur zum ersten Zugang.</p>`}
  <div class="list">${o.l.map(z=>`<button class="les zg-zeile" data-w="${z.id}"${z.id===AKT?' aria-current="true"':''}>${knopf(z)}${z.id===AKT?'<em>Jetzt</em>':''}</button>`).join('')}</div>
  <div class="list"><button class="act" data-neu>Weiteren Zugang anlegen</button>${o.l.map(z=>`<button class="act" data-a="${z.id}">${esc(z.name)} ändern</button>`).join('')}${o.l.filter(z=>z.id!==ERSTER&&z.id!==AKT).map(z=>`<button class="act zg-rot" data-l="${z.id}">${esc(z.name)} löschen</button>`).join('')}</div>
  <p class="soft zg-m" role="status">${esc(m)}</p><p class="soft zg-satz">Mitnehmen auf ein anderes Gerät: im jeweiligen Zugang unter Fortschritt den Code kopieren.</p>`;
  f.b.querySelectorAll('[data-w]').forEach(e=>e.onclick=async()=>{if(e.dataset.w===AKT)return f.zu();const z=liste(st).l.find(x=>x.id===e.dataset.w);if(huerdeNoetig(aktuell(),z)&&!await frageHuerde(f.b))return uebersicht();oeffnen(z.id)});
  f.b.querySelector('[data-neu]').onclick=anlege;f.b.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>formular(f,liste(st).l.find(z=>z.id===e.dataset.a),{fertig:()=>uebersicht('Gespeichert.'),zurueck:()=>uebersicht()}));
  f.b.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>{const z=liste(st).l.find(x=>x.id===e.dataset.l);f.b.innerHTML=`<p class="zg-satz">„${esc(z.name)}“ und alles, was dazu gespeichert ist, wirklich löschen? Das lässt sich nicht rückgängig machen.</p><div class="zg-reihe"><button class="p zg-gross zg-rotgrund" data-ja>Löschen</button><button class="zg-gross zg-leise" data-nein>Behalten</button></div>`;
   f.b.querySelector('[data-ja]').onclick=async()=>{await loeschen(st,z.id);hinweisWeg();if(neuZ?.id===z.id)neuZ=null;uebersicht(`„${z.name}“ ist gelöscht.`)};f.b.querySelector('[data-nein]').onclick=()=>uebersicht()})};
 // KZ.12 c: nach dem Anlegen fragen, ob er gleich geöffnet wird; „Später“, Rand und Zurück-Taste lassen ihn bestehen
 const anlege=()=>formular(f,null,{zurueck:()=>uebersicht(),fertig:z=>{neuZ=z;if(f.x)f.x.textContent='Fertig';f.wunsch=f.zu;
  f.b.innerHTML=`<div class="zg-wahl"><div class="zg-karte">${knopf(z)}</div></div><p class="zg-satz">${esc(z.name)} ist angelegt. Jetzt öffnen?</p><div class="zg-reihe"><button class="p zg-gross" data-j>Jetzt öffnen</button><button class="zg-gross zg-leise" data-n>Später</button></div><p class="soft zg-satz">${WECHSELN}</p>`;
  f.b.querySelector('[data-j]').onclick=()=>oeffnen(z.id);f.b.querySelector('[data-n]').onclick=f.zu;f.b.querySelector('[data-j]').focus()}});
 neu?anlege():uebersicht();return zu}

// ---------- Start: Zugang festlegen, bevor andere Module ihre Schlüssel bilden
{const st=sp(),o=liste(st);let id=o.akt;
 if(o.l.length>1&&globalThis.document?.body&&!sitz()?.getItem(DA)){try{id=await werSpielt(o)}catch{}try{if(st&&id!==o.akt)wechseln(st,id);sitz()?.setItem(DA,'1')}catch{}}
 AKT=id}
