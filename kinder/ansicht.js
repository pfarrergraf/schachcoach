// Kinderansicht (KZ.2): Startseite für Zugänge mit Altersgruppe. Ein großer nächster Schritt, darunter Weg, Spielen, Aufgaben, Für Eltern;
// Nochmal hören und Tempo sind immer da. Keine Punkte, keine Serie, kein Vergleich. Reine Teile (Texte, nächster Schritt, Weg, HTML) laufen
// ohne DOM; einrichten() hängt die Seite in app.js ein (PAGES.home). Stufen und Lektionen kommen aus kinder/stufen.js (KL); solange es
// fehlt, gelten die Probedaten PROBE in derselben Form (Schnittstelle in TASKS.md und docs/kinder.md).
import * as Zu from '../zugang.js';
import {naechstesTempo} from '../zeigen.js';

// Text je Altersgruppe: {k8, k5?, k11?, k14?}; fehlt die Gruppe, gilt k8. Ein String gilt für alle.
export const tx=(t,g)=>t==null?'':typeof t=='string'?t:(t[g]??t.k8??'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

// ---------- Probedaten in der Form von kinder/stufen.js (KL): Kennungen der Stufen sind Zahlen. Die echten Stufen gelten, sobald es
// sie gibt; hat eine Stufe dort noch keine Lektionen, stehen ihre Themen als Probelektionen da (sonst wäre der Weg „geschafft“).
const T=(k8,k5)=>k5?{k8,k5}:{k8};
const PROBE_STUFEN=[
 {id:0,titel:T('So ziehen die Figuren','Die Figuren'),themen:['turm','laeufer','dame','koenig','springer','bauer','schlagen']},
 {id:1,titel:T('Schach, Matt und Sonderregeln'),themen:['schach','abwehr','matt','patt','rochade','umwandlung','enpassant']},
 {id:2,titel:T('Nichts verschenken'),themen:['wert','gedeckt','ungedeckt','tausch','drohung']},
 {id:3,titel:T('Matt setzen'),themen:['matt1','mattdame','mattturm','grundreihe','schaefermatt']},
 {id:4,titel:T('Erste Taktik'),themen:['gabel','fesselung','spiess','abzug']},
 {id:5,titel:T('Die Eröffnung'),themen:['mitte','entwicklung','italienisch','schwarz_e4','schwarz_d4','fallen']},
 {id:6,titel:T('Dein erstes Turnier'),themen:['uhr','beruehrt','notation','remis','ruhe']}];
const PROBE_TITEL={turm:'Der Turm',laeufer:'Der Läufer',dame:'Die Dame',koenig:'Der König',springer:'Der Springer',bauer:'Der Bauer',schlagen:'Schlagen',schach:'Schach!',abwehr:'Schach abwehren',
 matt:'Matt',patt:'Patt',rochade:'Die Rochade',umwandlung:'Die Umwandlung',enpassant:'En passant',wert:'Was ist eine Figur wert?',gedeckt:'Gedeckt',ungedeckt:'Ungedeckt',tausch:'Tauschen',drohung:'Was will er?',
 matt1:'Matt in einem Zug',mattdame:'Matt mit der Dame',mattturm:'Matt mit zwei Türmen',grundreihe:'Die Grundreihe',schaefermatt:'Das Schäfermatt',gabel:'Die Gabel',fesselung:'Die Fesselung',spiess:'Der Spieß',abzug:'Der Abzug',
 mitte:'Die Mitte',entwicklung:'Figuren raus',italienisch:'Italienisch',schwarz_e4:'Mit Schwarz gegen e4',schwarz_d4:'Mit Schwarz gegen d4',fallen:'Fallen',
 uhr:'Die Uhr',beruehrt:'Berührt, geführt',notation:'Züge aufschreiben',remis:'Remis',ruhe:'Ruhig bleiben'};
// probe:true: die Lektion (kinder/lauf.js) zeigt dann nur einen ruhigen Satz und hakt nichts ab
const probeLektionen=(ST,stufe)=>(ST.find(s=>s.id===stufe)?.themen||[]).map(th=>({id:stufe+'-'+th,stufe,thema:th,probe:true,titel:T(PROBE_TITEL[th]||th),ziel:T(PROBE_TITEL[th]||th),
  schritte:[{art:'zeig',fen:'8/8/8/8/8/8/8/8 w - - 0 1',seite:'w',text:T('Schau mal.')}]}));
export const PROBE={STUFEN:PROBE_STUFEN,lektionen:(stufe,gruppe)=>probeLektionen(PROBE_STUFEN,stufe)};
// Echte Stufen von KL, je Stufe ohne Lektionen die Probelektionen; fehlt das Modul, die Probedaten. Ein fehlendes Modul ist kein Fehler.
export const mitProbe=m=>({STUFEN:m.STUFEN,lektionen:(stufe,gruppe)=>{const l=m.lektionen(stufe,gruppe);return l?.length?l:probeLektionen(m.STUFEN,stufe)}});
let ST=null;export const stufen=()=>ST??=import('./stufen.js').then(m=>m?.STUFEN&&m.lektionen?mitProbe(m):PROBE,()=>PROBE);

// ---------- Stand des Kindes (eigener Schlüssel je Zugang). Die Abläufe (kinder/lauf.js, KZ.3 ff.) schreiben ihn.
// {v:1, einstieg:null|'ja'|'bisschen'|'nein', pruefung:null|{z, ergebnis?}, stufe:<Stufen-id (Zahl)>|null, fertig:{<lektion-id>:'JJJJ-MM-TT'}}
export const STAND='sc-kinder';
const LEER=()=>({v:1,einstieg:null,pruefung:null,stufe:null,fertig:{}});
export function lesen(st=globalThis.localStorage){try{const o=JSON.parse(st?.getItem(Zu.sk(STAND)));if(o?.v===1)return{...LEER(),...o,fertig:o.fertig&&typeof o.fertig=='object'?o.fertig:{}}}catch{}return LEER()}

// Weg: jede Stufe ist fertig, jetzt dran oder kommt später. Keine Zahlen.
export function weg(stand,S,gruppe){const jetzt=aktStufe(stand,S,gruppe);let vorbei=true;
 return S.STUFEN.map(s=>{const l=S.lektionen(s.id,gruppe),fertig=l.length>0&&l.every(x=>stand.fertig[x.id]);if(s.id===jetzt)vorbei=false;
  return{id:s.id,titel:tx(s.titel,gruppe),zustand:s.id===jetzt?'jetzt':fertig||vorbei?'fertig':'spaeter'}})}
// Aktuelle Stufe: die gespeicherte (aus Prüfung oder Weg), ab da die erste mit offener Lektion
function aktStufe(stand,S,gruppe){const ids=S.STUFEN.map(s=>s.id);let i=Math.max(0,ids.indexOf(stand.stufe));
 for(;i<ids.length;i++)if(S.lektionen(ids[i],gruppe).some(x=>!stand.fertig[x.id]))return ids[i];return null}

// Der eine große nächste Schritt. art: einstieg | pruefung | lektion | spielen
export function naechster(stand,S,gruppe){
 if(!stand.einstieg)return{art:'einstieg',klein:'Los geht’s',titel:tx(T('Wir fangen an','Los geht’s'),gruppe),satz:tx(T('Tipp auf den großen Knopf, dann fangen wir an.'),gruppe)};
 if(stand.pruefung&&!stand.pruefung.ergebnis)return{art:'pruefung',klein:'Weiter mit',titel:tx(T('Was kannst du schon?'),gruppe),satz:tx(T('Du warst mitten in den ersten Aufgaben. Tipp auf den großen Knopf, dann machen wir dort weiter.'),gruppe)};
 const sid=aktStufe(stand,S,gruppe);
 if(sid==null)return{art:'spielen',klein:'Weiter mit',titel:tx(T('Eine Partie spielen'),gruppe),satz:tx(T('Du hast den ganzen Weg geschafft. Spiel eine Partie und zeig, was du kannst.'),gruppe)};
 const s=S.STUFEN.find(x=>x.id===sid),l=S.lektionen(sid,gruppe).find(x=>!stand.fertig[x.id]),st=tx(s.titel,gruppe),lt=tx(l.titel,gruppe);
 return{art:'lektion',klein:'Weiter mit',titel:st,unter:lt!==st?lt:'',id:l.id,stufe:sid,satz:`Weiter mit: ${st}.${lt!==st?` Heute: ${lt}.`:''} Tipp auf den großen Knopf.`}}

// ---------- Eigene Zeichen (24×24, currentColor)
const I={weg:'<path d="M5 20c0-5 14-5 14-10S9 5 9 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="5" cy="20" r="2.2"/><circle cx="9" cy="3.5" r="2.2"/>',
 spielen:'<path d="M9 21h8v-2.5H9zM10 18h6l-.8-6.5H16V9h-1.6c.9-.7 1.4-1.7 1.4-2.8a3.6 3.6 0 0 0-7.2 0c0 1.1.5 2.1 1.4 2.8H8.4v2.5h2.4z"/>',
 aufgaben:'<path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.5.9 1.1.9 1.8v.5h6V16c0-.7.3-1.3.9-1.8A6.5 6.5 0 0 0 12 2.5zM9 18.5h6V20a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z"/>',
 eltern:'<circle cx="8" cy="6.5" r="3"/><circle cx="16.5" cy="9" r="2.4"/><path d="M2.5 20.5c0-4 2.5-6.5 5.5-6.5s5.5 2.5 5.5 6.5zM12.8 20.5c.1-2.2-.5-4.2-1.7-5.6.9-.6 2-.9 3.1-.9h.6c2.9 0 4.7 2.4 4.7 6.5z"/>',
 nochmal:'<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 tempo:'<path d="M12 4a9 9 0 0 0-9 9 9 9 0 0 0 1.6 5.1h14.8A9 9 0 0 0 21 13a9 9 0 0 0-9-9zm0 2.2a6.8 6.8 0 0 1 6.8 6.8c0 1.1-.3 2.2-.7 3.1H5.9a6.8 6.8 0 0 1-.7-3.1A6.8 6.8 0 0 1 12 6.2z"/><path d="M12 14.4 16.6 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 zurueck:'<path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 fertig:'<path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'};
const ic=(n,px=32)=>`<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="currentColor" aria-hidden="true">${I[n]}</svg>`;
export const TEMPO_NAME={1:'normal',1.5:'schneller',2:'ganz schnell'};
const tempoName=r=>TEMPO_NAME[r]||'normal';
export const KACHELN=[['weg','Weg','Wo du gerade bist'],['spielen','Spielen','Eine Partie'],['aufgaben','Aufgaben','Kleine Rätsel'],['eltern','Für Eltern','Mit einer Frage']];
// Immer da: Nochmal hören und Tempo (auch später auf dem Brett, siehe leisteHtml)
export const leisteHtml=rate=>`<div class="kz-leiste" role="group" aria-label="Stimme"><button data-kz="nochmal">${ic('nochmal',26)}Nochmal hören</button><button data-kz="tempo" aria-label="Tempo: ${tempoName(rate)}">${ic('tempo',26)}<span>Tempo: ${tempoName(rate)}</span></button></div>`;

// Startseite. Die Klasse lt braucht tab() in app.js (Fokus auf die Überschrift).
export function startHtml({zugang,schritt,rate=1}){
 return`<div class="pg kd"><h2 class="lt kz-hallo"><span class="zg-z">${Zu.zeichenSvg(zugang.zeichen,36)}</span>Hallo, ${esc(zugang.name)}</h2>
 <p class="kz-satz" id="kz-satz">${esc(schritt.satz)}</p>
 <button class="kz-los" data-kz="los"><small>${esc(schritt.klein)}</small><b>${esc(schritt.titel)}</b>${schritt.unter?`<span>${esc(schritt.unter)}</span>`:''}</button>
 <div class="kz-kacheln">${KACHELN.map(([k,t,u])=>`<button class="kz-kachel" data-kz="${k}">${ic(k,40)}<b>${t}</b><small>${u}</small></button>`).join('')}</div>
 ${leisteHtml(rate)}</div>`}
// Weg: die Stufen als ruhiger Pfad, ohne Zahlen
export function wegHtml({weg:w,rate=1}){const satz=w.some(s=>s.zustand==='jetzt')?'Das ist dein Weg. Der blaue Stein zeigt, wo du gerade bist.':'Das ist dein Weg. Du hast ihn ganz geschafft.';
 return`<div class="pg kd"><button class="kz-zurueck" data-kz="heim">${ic('zurueck',24)}Zurück</button><h2 class="lt" tabindex="-1">Dein Weg</h2><p class="kz-satz" id="kz-satz">${satz}</p>
 <ol class="kz-weg">${w.map(s=>`<li class="kz-${s.zustand}"${s.zustand==='jetzt'?' aria-current="step"':''}><i>${s.zustand==='fertig'?ic('fertig',22):''}</i><b>${esc(s.titel)}</b>${s.zustand==='jetzt'?'<small>Hier bist du</small>':''}</li>`).join('')}</ol>
 ${leisteHtml(rate)}</div>`}
// Abläufe in kinder/lauf.js (je Art eine Funktion); was noch nicht fertig ist (KZ.4 bis KZ.6), zeigt einen ruhigen Satz statt eines Fehlers
export const LAEUFE=['einstieg','pruefung','lektion'];
// Was noch nicht fertig ist (KZ.3 bis KZ.6), zeigt einen ruhigen Satz statt eines Fehlers
export const BALD={los:'Das kommt sehr bald. Dann fangen wir hier zusammen an.',pruefung:'Das kommt sehr bald. Dann machen wir hier weiter.',lektion:'Das kommt sehr bald. Dann lernst du hier Schritt für Schritt.',
 spielen:'Bald spielst du hier gegen einen freundlichen Gegner.',aufgaben:'Bald gibt es hier kleine Rätsel für dich.'};
export const baldHtml=({titel,satz,rate=1})=>`<div class="pg kd"><button class="kz-zurueck" data-kz="heim">${ic('zurueck',24)}Zurück</button><h2 class="lt" tabindex="-1">${esc(titel)}</h2><p class="kz-satz" id="kz-satz">${esc(satz)}</p>${leisteHtml(rate)}</div>`;

// ---------- Rückfall auf die Sprachausgabe des Geräts, nur im Kinderzugang (Antwort kz-q1): Sätze ohne Clip spricht ausschließlich eine
// lokal vorhandene deutsche Stimme, im eingestellten Tempo, Feldnamen getrennt („c 5“). Ohne solche Stimme bleibt nur der sichtbare Text.
// Abschaltbar (Ton-Einstellungen des Kinderzugangs, eigener Schlüssel je Zugang). Der erste Zugang hat keinen Rückfall.
export const GERAET={schluessel:'sc-geraet',titel:'Gerätestimme',text:'Sätze ohne Aufnahme liest die deutsche Stimme dieses Geräts vor. Gibt es keine, bleibt der Text.'};
export const geraetAn=(st=globalThis.localStorage)=>{try{return st?.getItem(Zu.sk(GERAET.schluessel))!=='aus'}catch{return true}};
export const geraetSetzen=(an,st=globalThis.localStorage)=>{try{st?.setItem(Zu.sk(GERAET.schluessel),an?'an':'aus')}catch{}};
// Text für die Sprachausgabe: Züge in Worten, Feldnamen getrennt
const FIG={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König',N:'Springer',B:'Läufer',R:'Turm',Q:'Dame'};
export const vorlesbar=t=>String(t??'').replace(/\b0-0-0\b/g,'lange Rochade').replace(/\b0-0\b/g,'kurze Rochade')
 .replace(/\b([SLTDKNBRQ])[a-h]?[1-8]?(x?)([a-h][1-8])\b/g,(_,p,x,z)=>FIG[p]+(x?' schlägt ':' nach ')+z).replace(/\b[a-h]x([a-h][1-8])\b/g,'Bauer schlägt $1')
 .replace(/([1-8])\+/g,'$1, Schach').replace(/([1-8])#/g,'$1, Matt').replace(/\b([a-h])([1-8])\b/g,'$1 $2').replace(/\s+/g,' ').trim();
// Nur lokale deutsche Stimmen (Android meldet de_DE); de-DE und die Standardstimme zuerst
export function stimme(l){const d=[...(l||[])].filter(v=>v?.localService===true&&/^de([-_]|$)/i.test(v.lang||''));
 const de=v=>/^de[-_]DE$/i.test(v.lang);return d.find(v=>de(v)&&v.default)||d.find(de)||d[0]||null}
// sy: speechSynthesis, U: SpeechSynthesisUtterance; an(): Schalter; rate(): Tempo, beim Sprechen gelesen. sprich(t) → Promise<boolean>
// (true: gesprochen); akt hält die laufende Äußerung fest (Chrome räumt sie sonst weg, dann kommt kein onend). Sie endet immer: Ende, Fehler, stopp() oder spätestens nach einer Frist, falls der Browser nichts meldet.
export function geraetStimme({sy=globalThis.speechSynthesis,U=globalThis.SpeechSynthesisUtterance,an=()=>true,rate=()=>1,frist=(s,r)=>4000+s.length*180/r}={}){
 if(!sy||typeof U!='function')return null;let offen=null,akt=null;
 const sprich=t=>{const s=vorlesbar(t),v=an()&&s?stimme(sy.getVoices?.()):null;if(!v)return Promise.resolve(false);offen?.(false);
  return new Promise(res=>{const r=Math.max(.5,Math.min(3,+rate()||1));let uhr=0;const fertig=ok=>{if(offen!==fertig)return;offen=null;akt=null;clearTimeout(uhr);res(ok)};offen=fertig;
   const u=new U(s);u.voice=v;u.lang=v.lang;u.rate=r;u.onend=()=>fertig(true);u.onerror=()=>fertig(false);uhr=setTimeout(()=>{fertig(false);try{sy.cancel()}catch{}},frist(s,r));
   akt=u;try{sy.speak(u)}catch{fertig(false)}})};
 const stopp=()=>{offen?.(false);try{sy.cancel()}catch{}};
 return{sprich,stopp}}

// ---------- Im Browser: in app.js eingehängt. ctx: {S, save, vo, V, app?:()=>{B, say, ask, acts, choose, input, pause, alive, start, tab, talk}}.
// app() wird erst im Ablauf gerufen (alive gehört zur laufenden Übung). Die Abläufe (kinder/lauf.js) lädt die Ansicht erst beim Tippen.
// Liefert die Funktion für PAGES.home. Bindet einmal per Delegation an #page; tab() bleibt unberührt.
export function einrichten(ctx){const{S,save,vo,V}=ctx,seite=document.querySelector('#page');let D=null,letzt='';document.body.classList.add('kind');
 // Rückfall (kz-q1): voice.js ruft opt.ersatz für Sätze ohne Clip und opt.ersatzStopp in hush() (Verdrahtung im Beiblatt). Ein Wechsel des
 // Zugangs lädt die Seite neu, der erste Zugang bekommt den Haken also nie.
 const G=geraetStimme({an:()=>geraetAn(),rate:()=>V.opt.rate});if(G){V.opt.ersatz=G.sprich;V.opt.ersatzStopp=G.stopp}
 const sag=t=>{letzt=t;if(S.voice){V.hush();V.talk(t)}};
 const nochmal=()=>{if(!letzt)return;const o=V.opt.on;V.opt.on=true;V.hush();V.talk(letzt);V.opt.on=o};
 // offen: Unterseite, die gerade zu sehen ist; zeichnet tab('home') neu (lernen(), Einstellungen), bleibt sie stehen
 let offen=null,neu=null;const zeig=(html,satz,neu=null)=>{offen=neu;seite.innerHTML=html;document.querySelector('main').scrollTop=0;seite.querySelector('.lt')?.focus?.({preventScroll:true});if(satz)sag(satz)};
 const heim=()=>{offen=null;const h=home();zeig(h,letzt)};
 stufen().then(x=>{if(D)return;D=x;if(!offen&&document.querySelector('#page .kz-hallo'))seite.innerHTML=home()});
 seite.addEventListener('click',async e=>{const b=e.target.closest('.kd [data-kz]');if(!b)return;const k=b.dataset.kz,g=Zu.aktuell().gruppe;
  if(k==='nochmal')return nochmal();
  if(k==='tempo'){S.rate=naechstesTempo(S.rate);save();vo();const t=tempoName(S.rate);b.querySelector('span').textContent='Tempo: '+t;b.setAttribute('aria-label','Tempo: '+t);letzt=letzt||'So schnell spreche ich jetzt.';return nochmal()}
  if(k==='heim')return heim();
  if(k==='eltern')return ctx.abl?.eltern?ctx.abl.eltern():Zu.verwalten();
  if(k==='weg'){const f=()=>wegHtml({weg:weg(lesen(),D||PROBE,g),rate:S.rate});return zeig(f(),'Das ist dein Weg.',f)}
  const art=k==='los'?naechster(lesen(),D||PROBE,g).art:k;
  // Ablauf auf der Bühne; danach führt tab('home') zurück, auf die Seite, die der Ablauf mit seite(renderer, satz) setzt, sonst zum Start
  if(ctx.app&&LAEUFE.includes(art)){offen=null;const L=await import('./lauf.js');return L[art]({app:ctx.app,S:D||await stufen(),gruppe:g,seite:(f,satz)=>{offen=f;neu=satz},rate:()=>S.rate})}
  const satz=BALD[art]||BALD.los,f=()=>baldHtml({titel:KACHELN.find(x=>x[0]===k)?.[1]||'Gleich geht’s los',satz,rate:S.rate});zeig(f(),satz,f)});
 function home(){if(offen){if(neu){sag(neu);neu=null}return offen()}const g=Zu.aktuell().gruppe,s=naechster(lesen(),D||PROBE,g);letzt=s.satz;return startHtml({zugang:Zu.aktuell(),schritt:s,rate:S.rate})}
 return home}
