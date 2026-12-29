// Abläufe der Kinderansicht auf der Bühne (KZ.3 ff.). Einstieg: „Weißt du schon, wie man Schach spielt?“; Prüfung über kinder/pruefung.js
// (KL) mit Aufgaben am Brett (ziehen, Felder antippen, wählen), ehrlicher Rückmeldung mit Erklärung auf dem Brett, jederzeit „Später weiter“.
// Der Stand (kinder/ansicht.js, STAND) wird nach jeder Antwort geschrieben; naechste(z) ist aus dem Zustand wiederholbar, also geht es
// nach einem Abbruch mit derselben Aufgabe weiter. h (von einrichten): {app:()=>{B, say, ask, acts, choose, input, alive, start, tab, talk},
// S (Stufen), gruppe, seite(renderer, satz), rate(), st?, daten?}. st und daten geben Tests mit; im Browser localStorage und pruefung.json.
import * as Zu from '../zugang.js';
import {Chess} from '../chess.js';
import {tx,lesen,STAND,leisteHtml} from './ansicht.js';

// Höchstens so viele Sekunden zählt eine Aufgabe: Wer weggeht, beendet sonst die Prüfung (ZEIT in pruefung.js) und landet zu tief.
export const SEK=60;
// Feste Sätze (k8, höchstens zwölf Wörter); alle ohne Zug und Zahl, damit sie vertont werden können
export const SATZ={frage:'Weißt du schon, wie man Schach spielt?',
 nein:'Dann fangen wir ganz vorne an. Zuerst lernst du, wie die Figuren ziehen.',
 los:'Ich zeige dir ein paar kleine Aufgaben. So sehe ich, wo wir anfangen.',
 weiter:'Schön, dass du wieder da bist. Hier geht es weiter.',
 spaeter:'Gut, wir machen später genau hier weiter.',
 richtig:'Richtig.',falsch:'Nicht ganz.',loesung:'Richtig ist:',
 fehlt:'Die Aufgaben laden gerade nicht. Versuch es gleich noch einmal.'};
export const KNOPF={ja:'Ja',bisschen:'Ein bisschen',nein:'Noch nicht',los:'Los geht’s',tipp:'Tipp',spaeter:'Später weiter',fertig:'Fertig',weiter:'Weiter',start:'Zum Start'};

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const schreiben=(st,o)=>st.setItem(Zu.sk(STAND),JSON.stringify(o));
const speicher=h=>h.st||globalThis.localStorage;

// Prüfungsmodul mit Daten; im Browser pruefung.json neben diesem Modul, einmal geladen
let PM=null;
export const pruefModul=daten=>PM??=import('./pruefung.js').then(async P=>{P.laden(daten||await fetch(new URL('./pruefung.json',import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}));return P}).catch(e=>{PM=null;throw e});

// ---------- Einstieg: Ja / Ein bisschen → Prüfung, Noch nicht → Stufe 0 (die erste Stufe)
export const EINSTIEG=[[KNOPF.ja,'ja'],[KNOPF.bisschen,'bisschen'],[KNOPF.nein,'nein']];
export const einstieg=h=>h.app().start(KNOPF.los,async()=>{const c=h.app(),st=speicher(h);
 c.B.set(new Chess().fen(),{side:'w'});c.ask(SATZ.frage);
 const v=await c.choose(EINSTIEG.map(([t,w],i)=>[t,w,i==0]));c.alive();c.ask('');
 if(v==='nein'){schreiben(st,{...lesen(st),einstieg:'nein',stufe:h.S.STUFEN[0].id});c.say(SATZ.nein);await c.choose([[KNOPF.los,1,1]]);c.alive();return c.tab('home')}
 schreiben(st,{...lesen(st),einstieg:v});return pruefen(c,h)});

// ---------- Prüfung (angefangen oder neu)
export const pruefung=h=>h.app().start('Was kannst du schon?',async()=>pruefen(h.app(),h));

// Zustand zum Fortsetzen; ist die letzte Prüfung fertig oder veraltet, eine neue (ohne die Stellungen von damals)
export function zustand(stand,P,gruppe){const p=stand.pruefung,z=p?.z;
 if(z&&z.v===P.V&&!p.ergebnis&&Array.isArray(z.verlauf))return z;return P.start({gruppe,vorher:z?.verlauf?.map(e=>e.id)||[]})}

async function pruefen(c,h){const st=speicher(h),g=h.gruppe;let P;
 try{P=await pruefModul(h.daten)}catch{c.alive();c.say(SATZ.fehlt,'trap');await c.choose([[KNOPF.start,1,1]]);c.alive();return c.tab('home')}
 c.alive();let z=zustand(lesen(st),P,g);schreiben(st,{...lesen(st),pruefung:{z}});c.say(z.verlauf.length?SATZ.weiter:SATZ.los);
 for(;;){const a=P.naechste(z);if(!a)break;
  const r=await aufgabe(c,a,g);c.alive();if(r.abbruch)return spaeter(c);
  const ok=P.richtig(a,r.eingabe);z=P.antwort(z,{ok,tipp:r.tipp,sek:r.sek});schreiben(st,{...lesen(st),pruefung:{z}});
  rueckmeldung(c,a,{...r,ok},g);
  // nach der letzten Antwort kein „Später weiter“: sonst fehlte das Ergebnis und die Prüfung hinge offen
  const w=await c.choose([P.naechste(z)&&[KNOPF.spaeter,'x'],[KNOPF.weiter,1,1]].filter(Boolean));c.alive();c.B.arrows([]);c.B.hint([]);if(w==='x')return spaeter(c);c.talk?.replaceChildren()}
 const e=P.ergebnis(z),S=h.S,stufe=S.STUFEN.some(s=>s.id===e.stufe)?e.stufe:S.STUFEN.at(-1).id;
 schreiben(st,{...lesen(st),pruefung:{z,ergebnis:e},stufe});
 const satz=tx(e.satz,g),namen=await import('./stufen.js').then(m=>m.NAMEN,()=>({}));c.alive();
 h.seite(()=>ergebnisHtml({e,S,gruppe:g,namen,rate:h.rate?.()??1}),satz);return c.tab('home')}

async function spaeter(c){c.ask('');c.say(SATZ.spaeter);await c.pause?.(1200);c.alive();return c.tab('home')}

// Eine Aufgabe am Brett → {eingabe, tipp, sek} oder {abbruch}. zug: SAN, felder: angetippte Felder, wahl: Index.
export function aufgabe(c,a,g){return new Promise(res=>{const B=c.B,t0=Date.now(),wahl=[];let tipp=false,aus=false,weg=null;
 B.set(a.fen,{side:a.seite});B.arrows([]);B.hint([]);c.ask(tx(a.text,g));
 const ende=x=>{if(aus)return;aus=true;weg?.();B.can=null;c.acts([]);res({...x,tipp,sek:Math.min(SEK,Math.max(0,Math.round((Date.now()-t0)/1000)))})};
 const knoepfe=()=>c.acts([...(a.art==='wahl'?a.wahl.map((w,i)=>[tx(w,g),()=>ende({eingabe:i})]):[]),
  !tipp&&a.hilfe&&[KNOPF.tipp,()=>{tipp=true;c.say(tx(a.hilfe,g));knoepfe()}],[KNOPF.spaeter,()=>ende({abbruch:true})],
  a.art==='felder'&&[KNOPF.fertig,()=>ende({eingabe:[...wahl]}),1]]);
 if(a.art==='zug')c.input(a.seite).then(({m})=>ende({eingabe:m.san}));
 if(a.art==='felder'){B.can=null;const tip=e=>{try{c.alive()}catch{return weg()}const s=B.at(e);if(!s)return;e.preventDefault();const i=wahl.indexOf(s);i<0?wahl.push(s):wahl.splice(i,1);B.hint([...wahl])};
  B.el.addEventListener('pointerdown',tip);weg=()=>B.el.removeEventListener('pointerdown',tip)}
 knoepfe()})}

// Rückmeldung: ehrlich, kurz, mit dem Warum; was richtig gewesen wäre, steht auf dem Brett (Pfeil, Felder) bzw. im Satz
export function rueckmeldung(c,a,{ok,eingabe},g){const warum=tx(a.warum,g),B=c.B;c.ask('');
 if(a.art==='zug'&&!ok){B.set(a.fen,{side:a.seite});const m=(()=>{try{return new Chess(a.fen).move(a.ziel[0])}catch{return null}})();if(m)B.arrows([[m.from,m.to]])}
 if(a.art==='felder'){B.hint(a.ziel);if(!ok&&eingabe?.length)B.bads=eingabe.filter(f=>!a.ziel.includes(f)),B.draw?.()}
 const loes=a.art==='wahl'&&!ok?' '+SATZ.loesung+' '+tx(a.wahl[a.ziel],g)+'.':'';
 c.say((ok?SATZ.richtig:SATZ.falsch)+loes+(warum?' '+warum:''),ok?'good':'trap')}

// Ergebnis: zuerst, was schon klappt (die höchsten Themen zuerst, wie im Satz von ergebnis()), dann, wo es losgeht, ein Knopf zum Start.
// Keine Zahl, keine Note.
export function ergebnisHtml({e,S,gruppe,namen={},rate=1}){const st=t=>S.STUFEN.findIndex(s=>s.themen.includes(t)),gross=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const kann=[...e.kann].sort((a,b)=>st(b)-st(a)).slice(0,4).map(t=>gross(namen[t]||t)),s=S.STUFEN.find(x=>x.id===e.stufe);
 return`<div class="pg kd"><h2 class="lt" tabindex="-1">Die Aufgaben sind fertig</h2><p class="kz-satz" id="kz-satz">${esc(tx(e.satz,gruppe))}</p>
 ${kann.length?`<h3 class="sec">Das klappt schon</h3><ul class="kz-kann">${kann.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`:''}
 ${s?`<h3 class="sec">Hier geht es los</h3><p class="kz-hier">${esc(tx(s.titel,gruppe))}</p>`:''}
 <button class="kz-los" data-kz="heim"><b>${KNOPF.start}</b></button>${leisteHtml(rate)}</div>`}
