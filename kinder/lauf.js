// Abläufe der Kinderansicht auf der Bühne (KZ.3 ff.). Einstieg: „Weißt du schon, wie man Schach spielt?“; Prüfung über kinder/pruefung.js
// (KL) mit Aufgaben am Brett (ziehen, Felder antippen, wählen), ehrlicher Rückmeldung mit Erklärung auf dem Brett, jederzeit „Später weiter“.
// Der Stand (kinder/ansicht.js, STAND) wird nach jeder Antwort geschrieben; naechste(z) ist aus dem Zustand wiederholbar, also geht es
// nach einem Abbruch mit derselben Aufgabe weiter. h (von einrichten): {app:()=>{B, say, ask, acts, choose, input, alive, start, tab, talk},
// S (Stufen), gruppe, seite(renderer, satz), rate(), st?, daten?}. st und daten geben Tests mit; im Browser localStorage und pruefung.json.
import * as Zu from '../zugang.js';
import {Chess} from '../chess.js';
import * as Ln from '../lernen.js';
import {richtig} from './pruefung.js';
import * as G from './gegner.js';
import {AUFGABEN_THEMEN} from './turnier.js';
import {tx,lesen,STAND,leisteHtml,naechster,baldHtml,BALD,HEUTE,erledigtDazu,REGEL_STUFE} from './ansicht.js';

// Höchstens so viele Sekunden zählt eine Aufgabe: Wer weggeht, beendet sonst die Prüfung (ZEIT in pruefung.js) und landet zu tief.
export const SEK=60;
// Feste Sätze (k8, höchstens zwölf Wörter); alle ohne Zug und Zahl, damit sie vertont werden können
export const SATZ={frage:'Weißt du schon, wie man Schach spielt?',
 nein:'Dann fangen wir ganz vorne an. Zuerst lernst du, wie die Figuren ziehen.',
 los:'Ich zeige dir ein paar kleine Aufgaben. So sehe ich, wo wir anfangen.',
 weiter:'Schön, dass du wieder da bist. Hier geht es weiter.',
 spaeter:'Gut, wir machen später genau hier weiter.',
 richtig:'Richtig.',falsch:'Nicht ganz.',loesung:'Richtig ist:',nochmalKurz:'Versuch es noch einmal.',
 fehlt:'Die Aufgaben laden gerade nicht. Versuch es gleich noch einmal.',
 // Lektion (KZ.4)
 nochmal:'Nicht ganz. Versuch es noch einmal.',hilfe:'Ich helfe dir ein bisschen.',zeigen:'Schau, so geht es.',
 gleich:'Das üben wir am Ende noch einmal.',frueher:'Zuerst schauen wir kurz auf etwas von vorher.',neu:'Jetzt kommt etwas Neues.',
 gelernt:'Heute hast du gelernt:',abbruch:'Gut, wir machen die Lektion später noch einmal.'};
export const KNOPF={ja:'Ja',bisschen:'Ein bisschen',nein:'Noch nicht',los:'Los geht’s',tipp:'Tipp',spaeter:'Später weiter',fertig:'Fertig',beenden:'Spiel beenden',pruefen:'Prüfen',weiter:'Weiter',start:'Zum Start'};

const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Lob nur einmal (KZ.9): Beginnt die Erklärung selbst mit einem Lob („Richtig gewählt: …“), entfällt das „Richtig.“ davor. Nach einem
// Fehlversuch (gezeigt, falsch) fällt ein solches Lob am Anfang der Erklärung weg.
export const LOB=/^(?!Richtig ist\b)(Richtig|Genau|Gut|Sehr gut|Stark|Prima|Super|Toll|Klasse|Schön|Bravo)\b[^:.!]*[:.!]\s*/;
export const mitLob=w=>!w?SATZ.richtig:LOB.test(w)?w:SATZ.richtig+' '+w;
export const ohneLob=w=>{const r=String(w||'').replace(LOB,'');return r.charAt(0).toUpperCase()+r.slice(1)};
// Blasen (KZ.9): bei k8 höchstens zwei Sätze je Blase. Satzende ist . ! ? (auch mit schließendem Anführungszeichen) vor einem
// Großbuchstaben, also nicht „1. e4“ und nie ein Doppelpunkt („Richtig ist: …“). Wieder zusammengefügt ergibt sich der Text.
export const MAX_SAETZE={k8:2};
export const saetze=t=>String(t||'').trim().split(/(?<=[.!?][“”"»)]?)\s+(?=[A-ZÄÖÜ„"])/).filter(Boolean);
export function blasen(t,g='k8'){const n=MAX_SAETZE[g]??Infinity,b=[];for(const s of saetze(t)){const l=b.at(-1);l&&l.length<n?l.push(s):b.push([s])}
 return b.map(l=>l.join(' '))}
const sag=(c,t,k,g)=>{for(const x of blasen(t,g))k===undefined?c.say(x):c.say(x,k)};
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

// Eine Aufgabe am Brett → {eingabe, tipp, sek} oder {abbruch}. zug: SAN, felder: angetippte Felder, wahl: Index. last: markierter Zug davor.
export function aufgabe(c,a,g){return new Promise(res=>{const B=c.B,t0=Date.now(),wahl=[];let tipp=false,aus=false,weg=null;
 B.set(a.fen,{side:a.seite,last:a.last});B.arrows([]);B.hint([]);if(!a.gefragt)c.ask(tx(a.text,g));
 const ende=x=>{if(aus)return;aus=true;weg?.();B.can=null;c.acts([]);res({...x,tipp,sek:Math.min(SEK,Math.max(0,Math.round((Date.now()-t0)/1000)))})};
 // Beim Wählen stehen die Antworten groß untereinander, Tipp und Später klein darunter (kinder.css, #acts.kz-wahl)
 const knoepfe=()=>c.acts(Object.assign([...(a.art==='wahl'?a.wahl.map((w,i)=>[tx(w,g),()=>ende({eingabe:i})]):[]),
  !tipp&&a.hilfe&&[KNOPF.tipp,()=>{tipp=true;sag(c,tx(a.hilfe,g),undefined,g);knoepfe()}],[KNOPF.spaeter,()=>ende({abbruch:true})],
  a.art==='felder'&&[KNOPF.pruefen,()=>ende({eingabe:[...wahl]}),1]],a.art==='wahl'?{art:'kz-wahl kz-w'+a.wahl.length}:{}));
 if(a.art==='zug')c.input(a.seite).then(({m})=>ende({eingabe:m.san}));
 if(a.art==='felder'){B.can=null;const tip=e=>{try{c.alive()}catch{return weg()}const s=B.at(e);if(!s)return;e.preventDefault();const i=wahl.indexOf(s);i<0?wahl.push(s):wahl.splice(i,1);B.hint([...wahl])};
  B.el.addEventListener('pointerdown',tip);weg=()=>B.el.removeEventListener('pointerdown',tip)}
 knoepfe()})}

// Rückmeldung: ehrlich, kurz, mit dem Warum; was richtig gewesen wäre, steht auf dem Brett (Pfeil, Felder) bzw. im Satz
export function rueckmeldung(c,a,{ok,eingabe},g){const warum=tx(a.warum,g),B=c.B;c.ask('');
 if(a.art==='zug'&&!ok){B.set(a.fen,{side:a.seite});const m=(()=>{try{return new Chess(a.fen).move(a.ziel[0])}catch{return null}})();if(m)B.arrows([[m.from,m.to]])}
 if(a.art==='felder'){B.hint(a.ziel);if(!ok&&eingabe?.length)B.bads=eingabe.filter(f=>!a.ziel.includes(f)),B.draw?.()}
 const loes=a.art==='wahl'&&!ok?' '+SATZ.loesung+' '+tx(a.wahl[a.ziel],g)+'.':'',gr=ok||a.art==='wahl'&&warum?'':grund(a,eingabe,g);
 // falsch: ruhig, ohne Warnzeichen (die Markierung auf dem Brett bleibt); zuerst, warum die Wahl nicht stimmt, dann die Lösung. Beim Wählen
 // sagt das Warum der Aufgabe meist schon dasselbe; dann nur das Warum.
 sag(c,ok?mitLob(warum):SATZ.falsch+(gr?' '+gr:'')+loes+(warum?' '+ohneLob(warum):''),ok?'good':'',g)}

// Warum die gewählte Antwort nicht stimmt, vom Brett berechnet; '' wenn es dazu nichts Sicheres zu sagen gibt.
// felder (je nach Thema): ungedeckt, schach, drohung, abwehr; wahl: Matt, Schach ohne Matt, kein Schach, Patt, das Spiel geht weiter.
const WERT={p:1,n:3,b:3,r:5,q:9,k:99},NOM={p:'der Bauer',n:'der Springer',b:'der Läufer',r:'der Turm',q:'die Dame',k:'der König'},
 AKK={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},
 DEIN={p:'deinen Bauern',n:'deinen Springer',b:'deinen Läufer',r:'deinen Turm',q:'deine Dame',k:'deinen König'};
const gross=t=>t.charAt(0).toUpperCase()+t.slice(1),FARBE={w:'Weiß',b:'Schwarz'};
const billigster=(C,l)=>[...l].sort((x,y)=>WERT[C.get(x).type]-WERT[C.get(y).type])[0];
export function grund(a,eingabe,g='k8'){let C;try{C=new Chess(a.fen)}catch{return''}const ich=a.seite||C.turn(),er=ich==='w'?'b':'w';
 if(a.art==='wahl'){const w=tx(a.wahl?.[eingabe],g),zug=C.turn(),k=C.board().flat().find(x=>x?.type==='k'&&x.color===zug)?.square;if(!w||!k)return'';
  const schach=C.inCheck(),ms=C.moves({verbose:true}),flucht=ms.find(m=>m.piece==='k'),wer=FARBE[zug];
  const von=()=>{const v=billigster(C,C.attackers(k,zug==='w'?'b':'w'));return v?gross(NOM[C.get(v).type])+' auf '+v+' greift den König an.':''};
  if(/^matt$/i.test(w))return!schach?'Der König steht gar nicht im Schach.':flucht?`Der König kann noch nach ${flucht.to} fliehen.`:ms.length?`${wer} kann das Schach noch abwehren.`:'';
  if(/kein matt/i.test(w))return!schach?'Der König steht gar nicht im Schach.':!ms.length?`${wer} hat keinen erlaubten Zug mehr.`:'';
  if(/kein schach/i.test(w))return schach?von():'';
  if(/^patt$/i.test(w))return schach?'Der König steht im Schach. Patt ist es nur ohne Schach.':ms.length?`${gross(NOM[ms[0].piece])} auf ${ms[0].from} darf noch ziehen.`:'';
  if(/geht weiter/i.test(w))return!ms.length?`${wer} hat keinen erlaubten Zug mehr.`:'';return''}
 if(a.art!=='felder')return'';const f=(eingabe||[]).find(x=>!a.ziel.includes(x));if(!f)return'';const p=C.get(f);
 // gesucht sind Figuren der Farbe von ziel (Prüfung: schwarze; Lektionen fragen auch nach den eigenen)
 const farbe=C.get(a.ziel[0])?.color,fremd=q=>q.color===ich?`Die Figur auf ${f} gehört dir.`:`Die Figur auf ${f} gehört ${FARBE[q.color]}.`;
 if(a.thema==='ungedeckt'){if(!p)return`Auf ${f} steht keine Figur.`;if(farbe&&p.color!==farbe)return fremd(p);if(p.type==='k')return'';
  const d=billigster(C,C.attackers(f,p.color));return d?`${gross(AKK[p.type])} auf ${f} beschützt ${NOM[C.get(d).type]} auf ${d}.`:''}
 if(a.thema==='schach'){if(!p)return`Auf ${f} steht keine Figur.`;if(p.color===ich)return p.type==='k'?'Das ist dein eigener König.':fremd(p);
  const k=C.board().flat().find(x=>x?.type==='k'&&x.color===ich)?.square;return k&&!C.attackers(k,er).includes(f)?`${gross(NOM[p.type])} auf ${f} greift deinen König nicht an.`:''}
 if(a.thema==='drohung'){if(!p)return`Auf ${f} steht keine Figur.`;if(farbe&&p.color!==farbe)return fremd(p);
  return C.attackers(f,p.color==='w'?'b':'w').length?'':`${gross(p.color===ich?DEIN[p.type]:AKK[p.type])} auf ${f} greift keine Figur an.`}
 if(a.thema==='abwehr'){const k=C.board().flat().find(x=>x?.type==='k'&&x.color===ich)?.square;if(!k)return'';if(f===k)return'Dort steht dein König gerade.';
  if(Math.max(Math.abs(f.charCodeAt(0)-k.charCodeAt(0)),Math.abs(f[1]-k[1]))>1)return'Der König zieht nur ein Feld weit.';
  if(p?.color===ich)return`Auf ${f} steht schon eine Figur von dir.`;const D=new Chess(a.fen);D.remove(k);
  return D.attackers(f,er).length?`Auf ${f} stünde dein König wieder im Schach.`:''}
 return''}

// Ergebnis: zuerst, was schon klappt (die höchsten Themen zuerst, wie im Satz von ergebnis()), dann, wo es losgeht, ein Knopf zum Start.
// Keine Zahl, keine Note.
export function ergebnisHtml({e,S,gruppe,namen={},rate=1}){const st=t=>S.STUFEN.findIndex(s=>s.themen.includes(t)),gross=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const kann=[...e.kann].sort((a,b)=>st(b)-st(a)).slice(0,4).map(t=>gross(namen[t]||t)),s=S.STUFEN.find(x=>x.id===e.stufe);
 return`<div class="pg kd"><h2 class="lt" tabindex="-1">Die Aufgaben sind fertig</h2><p class="kz-satz" id="kz-satz">${esc(tx(e.satz,gruppe))}</p>
 ${kann.length?`<h3 class="sec">Das klappt schon</h3><ul class="kz-kann">${kann.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>`:''}
 ${s?`<h3 class="sec">Hier geht es los</h3><p class="kz-hier">${esc(tx(s.titel,gruppe))}</p>`:''}
 <button class="kz-los" data-kz="heim"><b>${KNOPF.start}</b></button>${leisteHtml(rate)}</div>`}

// ---------- Lektion (KZ.4): zeigen, zusammen, allein, kleines Spiel. Die Lektion ist die erste offene der aktuellen Stufe (naechster()).
// Schritt {art:'zeig'|'zusammen'|'allein'|'spiel', fen, seite, text, zuege?, pfeile?, felder?, ziel?, hilfe?, warum?, aufgabe?, wahl?}.
// aufgabe ('zug'|'felder'|'wahl') nennt die Art der Eingabe; fehlt sie: Zahl als ziel → wahl, lauter Züge der Stellung → zug, sonst felder.
// allein: erster Fehlversuch „noch einmal“, nach dem zweiten Hilfe (Satz, beim Zug die Figur markiert), nach dem dritten zeigen und am Ende
// der Lektion noch einmal. Was Hilfe brauchte, wird eine Wiederholungskarte (lernen.js, eigener Stand unter Zu.sk(KARTEN)); fällige Karten
// kommen zu Beginn der nächsten Lektion, höchstens WDH auf einmal, nur die eine Stelle. Ab GRENZE Minuten fallen Spiel und Nachholen weg.
export const KARTEN='sc-kinder-karten',WDH=2,GRENZE=10,SPIEL=6;
export const kartenLesen=st=>{try{return Ln.hebe(JSON.parse(st.getItem(Zu.sk(KARTEN))))||Ln.neuerStand()}catch{return Ln.neuerStand()}};
const kartenSchreiben=(st,k)=>{k.log=k.log.slice(-300);st.setItem(Zu.sk(KARTEN),JSON.stringify(k))};
const datum=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`};
export function eingabeArt(s){if(s.aufgabe)return s.aufgabe;if(typeof s.ziel=='number'||s.wahl)return'wahl';
 try{const m=new Chess(s.fen).moves(),o=x=>String(x).replace(/[+#?!]/g,'');if(s.ziel?.length&&s.ziel.every(z=>m.some(x=>o(x)==o(z))))return'zug'}catch{}return'felder'}
// Aufgabe in der Form der Prüfung (ohne Tipp-Knopf: die Hilfe kommt hier nach Fehlversuchen)
const alsAufgabe=s=>({...s,art:eingabeArt(s),hilfe:null});
const zugVon=(fen,san)=>{try{return new Chess(fen).move(san)}catch{return null}};
// Lösung auf dem Brett: Pfeil für den Zug, die Felder, bei „wählen“ im Satz
function loesung(c,a,g){const B=c.B;B.set(a.fen,{side:a.seite});
 if(a.art==='zug'){const m=zugVon(a.fen,a.ziel[0]);if(m)B.arrows([[m.from,m.to]])}
 if(a.art==='felder')B.hint(a.ziel);return a.art==='wahl'?' '+SATZ.loesung+' '+tx(a.wahl[a.ziel],g)+'.':''}
// Zeigen Satz für Satz (KZ.9): Ein Satz, der eine Figur nennt, bekommt eine eigene Blase und die Figur ist markiert; Sätze ohne Figur
// hängen sich an (bei k8 bis zwei Sätze) und zeigen die Felder des Schritts, ohne solche die Markierung davor. Welche Figur: ein im Satz
// genanntes Feld (dazu genannte Figuren auf den Feldern des Schritts); sonst der Name (Bauer, Turm, …) mit Farbe („schwarze“, „dein“, „Schwarz hat“), ohne Farbe die einzige Farbe mit dieser Figur, sonst die
// Seite des Kindes; von den Feldern des Schritts nur diese, wenn sie die Figur enthalten. Mit vorgespielten Zügen (zuege) nur die Blasen.
const NAME=/(?:\b(dein|schwarz|weiß)[a-z]*\s+)?\b(Bauern?|Springer|Läufer|Turms?|Türmen?|Damen?|Königs?|Könige)(?![\p{L}\d])/gu,
 TYP={Bauer:'p',Bauern:'p',Springer:'n',Läufer:'b',Turm:'r',Turms:'r',Türme:'r',Türmen:'r',Dame:'q',Damen:'q',König:'k',Königs:'k',Könige:'k'},
 NAME1={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
export function genannt(C,satz,s){const f=[...satz.matchAll(/(?<![\p{L}\d])[a-h][1-8](?![\p{L}\d])/gu)].map(m=>m[0]),brett=C.board().flat().filter(Boolean);
 // mit Feld im Satz dazu die genannten Figuren, die unter den Feldern des Schritts stehen („der Bauer auf d6 … den Springer“)
 if(f.length)return[...new Set([...f,...brett.filter(x=>s.felder?.includes(x.square)&&[...satz.matchAll(NAME)].some(m=>TYP[m[2]]===x.type)).map(x=>x.square)])];
 const o=[],wer={Schwarz:'b',Weiß:'w'}[satz.match(/(?<!\p{L})(Schwarz|Weiß)(?!\p{L})/u)?.[1]];
 for(const m of satz.matchAll(NAME)){const t=TYP[m[2]],von=brett.filter(x=>x.type===t),farben=[...new Set(von.map(x=>x.color))];
  const farbe=m[1]==='dein'?s.seite:m[1]==='schwarz'?'b':m[1]==='weiß'?'w':wer||(farben.length===1?farben[0]:s.seite);
  let l=von.filter(x=>x.color===farbe).map(x=>x.square);const im=l.filter(q=>s.felder?.includes(q));if(im.length)l=im;o.push(...l)}
 return[...new Set(o)]}
export function zeigTeile(s,g='k8'){let C=null;if(!s.zuege?.length)try{C=new Chess(s.fen)}catch{}
 const n=MAX_SAETZE[g]??Infinity,teile=[];
 for(const satz of saetze(tx(s.text,g))){const f=C?genannt(C,satz,s):[],l=teile.at(-1);
  if(l&&l.n<n&&!f.length){l.text+=' '+satz;l.n++}else teile.push({text:satz,n:1,felder:f})}
 let vor=s.felder||[];return teile.map(t=>{vor=t.felder.length?t.felder:s.felder?.length?s.felder:vor;return{text:t.text,felder:vor}})}
// Einstieg der Werte: nennt ein Zeigen zum Thema wert die Werte von mindestens drei Figuren, stehen danach alle nebeneinander (zum
// Behalten; die Zahlen aus WERT, der König ohne Zahl). Nur sichtbar, nicht gesprochen: die Werte waren gerade einzeln zu hören.
export function werte(s,g='k8'){if(s.thema!=='wert'||s.art!=='zeig')return null;const n=new Set;
 for(const satz of saetze(tx(s.text,g)))if(/\d/.test(satz))for(const m of satz.matchAll(NAME))if(TYP[m[2]]!=='k')n.add(TYP[m[2]]);
 if(n.size<3)return null;return[...'pnbrq'].map(t=>NAME1[t]+' '+WERT[t]).concat(NAME1.k+' –').join(' · ')}
const lesezeit=t=>Math.min(4000,700+45*t.length);
async function zeigen(c,s,g){const B=c.B,t=zeigTeile(s,g),w=werte(s,g),gleich=(a,b)=>a.join()===(b||[]).join();
 B.set(s.fen,{side:s.seite});if(s.pfeile?.length)B.arrows(s.pfeile);
 for(const[i,x]of t.entries()){B.hint(x.felder);c.say(x.text);if(i<t.length-1||w||!gleich(x.felder,s.felder)){await c.pause(lesezeit(x.text));c.alive()}}
 if(w){B.hint(s.felder||[]);c.say(w,'kz-werte',null)}
 await vorfuehren(c,s)}
// Pfeile und Felder eines Schritts zeigen, Züge vorführen
async function vorfuehren(c,s){const B=c.B;B.set(s.fen,{side:s.seite});if(s.pfeile?.length)B.arrows(s.pfeile);if(s.felder?.length)B.hint(s.felder);
 if(!s.zuege?.length)return;const g=new Chess(s.fen);await c.pause(900);c.alive();
 for(const z of s.zuege){let m;try{m=g.move(z)}catch{break}B.set(g.fen(),{side:s.seite,last:m});await c.pause(900);c.alive()}}
const weiterOder=async c=>{const w=await c.choose([[KNOPF.spaeter,'x'],[KNOPF.weiter,1,1]]);c.alive();c.B.arrows([]);c.B.hint([]);c.talk?.replaceChildren();return w!=='x'};

// Allein mit Hilfe in Stufen → {fehl, hilfe, gezeigt, sek} oder {abbruch}
// Hilfe auf dem Brett bzw. bei den Antworten (ab dem zweiten Fehlversuch): beim Zug die Figur, bei Feldern ein Feld, beim Wählen
// fällt eine falsche Antwort weg (ab drei Antworten). Ohne Hilfesatz und ohne solche Hilfe bleibt es bei „noch einmal“.
const hilfeDa=(s,a)=>!!s.hilfe||a.art!=='wahl'||a.wahl.length>2;
const ohneEine=a=>{if(a.art!=='wahl'||a.wahl.length<3)return a;const weg=a.ziel===a.wahl.length-1?0:a.wahl.length-1;
 return{...a,wahl:a.wahl.filter((_,i)=>i!==weg),ziel:a.ziel>weg?a.ziel-1:a.ziel}};
export async function allein(c,s,g){const a0=alsAufgabe(s);let fehl=0,sek=0;
 for(;;){const a=fehl>=2?ohneEine(a0):a0,p=aufgabe(c,a,g);
  if(fehl>=2&&a.art==='zug'){const m=zugVon(a.fen,a.ziel[0]);if(m)c.B.hint([m.from])}
  if(fehl>=2&&a.art==='felder')c.B.hint([a.ziel[0]]);
  const r=await p;c.alive();if(r.abbruch)return r;sek+=r.sek;
  if(richtig(a,r.eingabe)){c.ask('');sag(c,mitLob(tx(s.warum,g)),'good',g);return{fehl,hilfe:fehl>=2,gezeigt:false,sek}}
  fehl++;
  if(fehl>=3){const l=loesung(c,a0,g);c.ask('');sag(c,SATZ.zeigen+l+(s.warum?' '+ohneLob(tx(s.warum,g)):''),undefined,g);return{fehl,hilfe:true,gezeigt:true,sek}}
  // Hilfe und Lösung ruhig (ohne Warnzeichen), nur der Fehlversuch selbst als solcher markiert
  // nach dem ersten Fehlversuch: warum es nicht stimmt (vom Brett) und, worauf zu schauen ist (hilfe des Schritts, eigene Blase, KZ.9);
  // ohne beides nur „noch einmal“
  const gr=grund(a,r.eingabe,g),hi=tx(s.hilfe,g);
  if(fehl==2&&hilfeDa(s,a0))sag(c,SATZ.hilfe+(hi?' '+hi:''),undefined,g);else if(hi){sag(c,gr?SATZ.falsch+' '+gr:SATZ.falsch,undefined,g);sag(c,hi,undefined,g)}else sag(c,gr?SATZ.falsch+' '+gr+' '+SATZ.nochmalKurz:SATZ.nochmal,undefined,g)}}

// Zusammen: erst zeigen, dann macht das Kind es selbst, bis es klappt (zählt nicht). Mit Aufgabe steht der Satz nur einmal da (als Aufgabe,
// einmal gesprochen), nicht zugleich im Verlauf (KZ.7).
async function zusammen(c,s,g){if(s.ziel==null){await zeigen(c,s,g);return{}}
 const a={...alsAufgabe(s),gefragt:true};loesung(c,a,g);c.ask(tx(a.text,g));await c.pause(1500);c.alive();
 for(;;){const r=await aufgabe(c,a,g);c.alive();if(r.abbruch)return r;
  if(richtig(a,r.eingabe)){c.ask('');sag(c,mitLob(tx(s.warum,g)),'good',g);return{}}
  loesung(c,a,g);const gr=grund(a,r.eingabe,g),hi=tx(s.hilfe,g);
  if(hi){sag(c,gr?SATZ.falsch+' '+gr:SATZ.falsch,undefined,g);sag(c,hi,undefined,g)}else sag(c,gr?SATZ.falsch+' '+gr+' '+SATZ.nochmalKurz:SATZ.nochmal,undefined,g);await c.pause(1500);c.alive()}}

// Kleines Spiel (KZ.9): das Kind zieht, die Antworten kommen aus zuege (der Reihe nach), danach vom Gegner der Kinder (Stärke SPIEL_GEGNER,
// schlägt also meist zurück); höchstens grenze (sonst SPIEL) Züge des Kindes oder „Spiel beenden“. Im Aufgabenkasten stehen das Ziel und der
// Zählerstand (geholt, verloren, übrige Züge); nach jedem Schlag ein Satz, was gewonnen oder verloren ist. Auf den letzten Zug antwortet
// der Gegner noch (ein Schlag auf ein gedecktes Feld zählt sonst voll), nach „Spiel beenden“ nicht. Am Ende ein Satz zum Ergebnis und, wenn
// ein Zug deutlich mehr gebracht oder weniger gekostet hätte (BESSER Punkte nach G.einschaetzen), dieser Zug als Pfeil auf dem Brett.
// Matt in einem Zug nimmt der Gegner immer, vor allem anderen. Ein Eintrag in zuege darf eine Liste sein (["Qh5","Qf3"]): der erste, der
// erlaubt ist und nichts verschenkt (G.geschenkt); passt keiner, fällt der Eintrag weg. Bei ziel 'halten' stellt der Gegner keine Dame und
// keinen Turm ein (netto ≤ −5, wenn ein anderer Zug mindestens 3 besser ist). Drohte ein Matt in einem Zug und das Kind hat es verhindert,
// sagt das Ergebnis das; wird das Kind matt, zeigt der Pfeil in der Stellung davor einen Zug, nach dem kein Matt in einem Zug mehr geht.
export const SPIEL_GEGNER=3,BESSER=2;
export const SSATZ={holt:{p:'Bauer, das ist 1.',n:'Springer, das sind 3.',b:'Läufer, das sind 3.',r:'Turm, das sind 5.',q:'Dame, das sind 9.'},
 weg:{p:'Er hat deinen Bauern geschlagen. Das ist 1.',n:'Er hat deinen Springer geschlagen. Das sind 3.',b:'Er hat deinen Läufer geschlagen. Das sind 3.',
  r:'Er hat deinen Turm geschlagen. Das sind 5.',q:'Er hat deine Dame geschlagen. Das sind 9.'},
 nichts:'Diesmal hast du nichts geschlagen.',heil:'Du hast nichts verloren. Das war das Ziel.',
 besser:'Hier ging mehr. Der Pfeil zeigt einen besseren Zug.',
 matt:'Diesmal hat er dich matt gesetzt.',schuetzen:'So schützt du dich vor dem Matt.',abgewehrt:'Du hast das Matt verhindert.'};
const ZAHL=['kein','ein','zwei','drei','vier','fünf','sechs','sieben','acht'],
 FIG={q:['eine Dame','Damen'],r:['einen Turm','Türme'],b:['einen Läufer','Läufer'],n:['einen Springer','Springer'],p:['einen Bauern','Bauern']};
const punkte=n=>n===1?'1 Punkt':n+' Punkte';
// „einen Turm und zwei Bauern“ (Akkusativ, wertvollste zuerst)
export function figurenListe(l){const n={};for(const t of l)n[t]=(n[t]||0)+1;
 const teile=Object.keys(FIG).filter(t=>n[t]).map(t=>n[t]===1?FIG[t][0]:(ZAHL[n[t]]||n[t])+' '+FIG[t][1]);
 return teile.length>1?teile.slice(0,-1).join(', ')+' und '+teile.at(-1):teile[0]||''}
const summe=l=>l.reduce((s,t)=>s+WERT[t],0);
// besserer Zug: mehr netto, dann mehr geschlagen, dann dieselbe Figur wie das Kind (der Pfeil zeigt, was sie hätte tun sollen)
const besserAls=(y,a,von)=>(y.netto-a.netto||y.gewinn-a.gewinn||(y.von===von)-(a.von===von))>0;
// Zählerstand für den Aufgabenkasten: Punkte in einer Zeile, die Zug-Zahl in einer eigenen (kinder.css, white-space:pre-line);
// innerhalb einer Zeile wird nicht umbrochen, also nie mit dem Trennpunkt am Zeilenende
export const spielStand=(geholt,verloren,rest)=>[`Geholt: ${summe(geholt)} · Verloren: ${summe(verloren)}`,rest>0&&`Noch ${rest===1?'1 Zug':rest+' Züge'}`]
 .filter(Boolean).map(t=>t.replace(/ /g,'\u00a0')).join('\n');
// Satz zum Ergebnis; ziel 'halten' (nichts verlieren) oder sonst 'mehr' (möglichst viel holen); ende 'matt' (das Kind ist matt) oder
// 'abgewehrt' (ein drohendes Matt verhindert)
export function spielErgebnis(geholt,verloren,ziel,ende){const s=[];
 if(ende==='abgewehrt')s.push(SSATZ.abgewehrt);
 if(geholt.length)s.push(`Du hast ${punkte(summe(geholt))} geholt: ${figurenListe(geholt)}.`);else if(ziel!=='halten')s.push(SSATZ.nichts);
 if(verloren.length)s.push(`Verloren hast du ${punkte(summe(verloren))}: ${figurenListe(verloren)}.`);else if(ziel==='halten'&&ende!=='matt')s.push(SSATZ.heil);
 if(ende==='matt')s.push(SSATZ.matt);
 return s.join(' ')}
const mattZug=C=>C.moves({verbose:true}).find(m=>m.san.endsWith('#'));
// Könnte die andere Seite jetzt sofort matt setzen, wäre sie am Zug? (nicht im Schach: sonst ist die Stellung so nicht möglich)
export function drohtMatt(fen){const C=new Chess(fen);if(C.inCheck())return null;const f=fen.split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';
 try{return mattZug(new Chess(f.join(' ')))||null}catch{return null}}
// Zug gegen das Matt in einem Zug: keiner, nach dem es noch geht; davon der mit dem besten netto, dann einer, der das Mattfeld deckt, dann kein Königszug
export function mattAbwehr(fen,feld){const seite=new Chess(fen).turn(),l=G.einschaetzen(fen).map(x=>{const C=new Chess(fen);C.move(x.san);
  return mattZug(C)?null:{...x,deckt:!!feld&&C.attackers(feld,seite).includes(x.nach)}}).filter(Boolean);
 return l.sort((a,b)=>b.netto-a.netto||b.deckt-a.deckt||(a.figur==='k')-(b.figur==='k'))[0]||null}
// Bei ziel 'halten': keine Dame, keinen Turm einstellen
function ohneEinstellen(fen,u){const l=G.einschaetzen(fen),x=l.find(y=>y.uci===u),b=l.reduce((a,y)=>y.netto>a.netto?y:a,l[0]);
 return x&&b&&x.netto<=-5&&b.netto-x.netto>=3?b.uci:u}
async function spiel(c,s,g,rng=Math.random){const B=c.B,P=new Chess(s.fen),antw=[...(s.zuege||[])],grenze=s.grenze||SPIEL,ziel=tx(s.text,g),
  geholt=[],verloren=[],zuege=[],gedaechtnis={};let n=0,abgewehrt=false,letzt=null,mattFeld=null;
 // 'stat': nur der Zähler ändert sich, die Vorführung zum Ziel (app.js zgText) läuft nicht nach jedem Zug von vorn
 const kasten=()=>c.ask(ziel+'\n'+spielStand(geholt,verloren,grenze-n),'stat',null);
 const gegner=()=>{const mt=mattZug(P);let m=mt?P.move(mt.san):null;
  while(!m&&antw.length)for(const san of [antw.shift()].flat()){const t=zugVon(P.fen(),san);
   if(t&&!G.geschenkt(P.fen(),t.from+t.to+(t.promotion||''))){m=P.move(san);break}}
  if(!m){let u=G.zug(P.fen(),{staerke:SPIEL_GEGNER,rng,gedaechtnis});if(u&&s.ziel==='halten')u=ohneEinstellen(P.fen(),u);m=u&&uciZug(P,u)}
  if(!m)return null;mattFeld=m.to;B.set(P.fen(),{side:s.seite,last:m});if(m.captured){verloren.push(m.captured);c.say(SSATZ.weg[m.captured])}return m};
 B.set(s.fen,{side:s.seite});c.ask(ziel+'\n'+spielStand(geholt,verloren,grenze),'',ziel);
 if(P.turn()!==s.seite&&!P.isGameOver()&&!gegner())return{};
 while(n<grenze&&!P.isGameOver()){
  // nur ein zurückhaltender Knopf: das Kind soll ziehen; „Später weiter“ bleibt über den Pfeil oben links und im nächsten Schritt
  const r=await new Promise(res=>{c.acts([[KNOPF.beenden,()=>res({fertig:true})]]);c.input(s.seite).then(x=>res(x))});
  c.alive();c.acts([]);B.can=null;if(r.fertig)break;
  const vor=P.fen(),droht=drohtMatt(vor);let m;try{m=P.move(r.m.san)}catch{break}n++;letzt=vor;if(droht&&!mattZug(P))abgewehrt=true;
  const l=G.einschaetzen(vor),x=l.find(y=>y.uci===m.from+m.to+(m.promotion||'')),best=l.reduce((a,y)=>besserAls(y,a,m.from)?y:a,l[0]);
  if(x&&best)zuege.push({fen:vor,best,luecke:best.netto-x.netto});
  if(m.captured){geholt.push(m.captured);c.say(SSATZ.holt[m.captured])}
  kasten();if(P.isGameOver())break;await c.pause(600);c.alive();if(!gegner())break;kasten()}
 const matt=P.isCheckmate()&&P.turn()===s.seite;
 c.ask('');sag(c,spielErgebnis(geholt,verloren,s.ziel,matt?'matt':abgewehrt?'abgewehrt':''),undefined,g);
 // gematt: ruhig zeigen, wie es zu verhindern war (Pfeil, das Mattfeld markiert); sonst ein deutlich besserer Zug
 const a=matt&&letzt&&mattAbwehr(letzt,mattFeld),b=!matt&&zuege.filter(z=>z.luecke>=BESSER&&z.best.netto>=0).sort((a,b)=>b.luecke-a.luecke)[0];
 if(a){await c.pause(1200);c.alive();B.set(letzt,{side:s.seite});B.arrows([[a.von,a.nach]]);B.hint([mattFeld]);c.say(SSATZ.schuetzen)}
 else if(b){await c.pause(1200);c.alive();B.set(b.fen,{side:s.seite});B.arrows([[b.best.von,b.best.nach]]);c.say(SSATZ.besser)}
 return{geholt,verloren,matt,abgewehrt}}

// Wiederholungskarte verbuchen; die Karte trägt die Stelle selbst (bleibt gültig, auch wenn sich die Lektion ändert)
function verbuchen(k,id,s,r,jetzt){Ln.antwort(k,{id,typ:'kind'},{ok:!r.gezeigt,tipp:r.hilfe,fehl:r.fehl,sek:r.sek,jetzt});
 const{fen,seite,text,ziel,hilfe,warum,aufgabe:au,wahl}=s;k.karten[id].a={art:'allein',fen,seite,text,ziel,hilfe,warum,aufgabe:au??eingabeArt(s),wahl}}
export function faellige(k,jetzt,ohne=''){const heute=Ln.tag(jetzt);
 return Object.entries(k.karten).filter(([id,c])=>c.typ==='kind'&&c.a&&c.f<=heute&&!id.startsWith('k|'+ohne+'|')).sort((x,y)=>x[1].f-y[1].f).slice(0,WDH)}

// Schluss der Lektion: „Heute hast du gelernt: …“ mit dem Ziel; endet es auf „?“ oder „!“, kein Punkt dahinter
export const gelerntSatz=ziel=>{const z=String(ziel).trim();return SATZ.gelernt+' '+(/[?!]$/.test(z)?z:z.replace(/\.$/,'')+'.')};
// h.schritt (großer Knopf, KZ.11 c): genau die Lektion, die der Knopf gezeigt hat, sonst der nächste Schritt des Wegs. Am Ende zählt sie als
// Baustein des Tages (erledigtDazu): wie der Knopf sie nannte, sonst regeln für Stufe 6, lektion für die anderen.
export const lektion=h=>{const st=speicher(h),g=h.gruppe,jetzt=()=>h.jetzt?.()??Date.now(),n0=h.schritt,
  n=n0?.art==='lektion'&&h.S.lektionen(n0.stufe,g).some(x=>x.id===n0.id)?n0:naechster(lesen(st),h.S,g,datum(jetzt()));
 const L=n.art==='lektion'&&h.S.lektionen(n.stufe,g).find(x=>x.id===n.id);
 // Probelektionen (KL liefert die Stufe noch nicht): ruhiger Satz statt einer leeren Lektion; nichts wird abgehakt
 if(!L||L.probe){h.seite(()=>baldHtml({titel:n.titel||'Lektion',satz:BALD.lektion,rate:h.rate?.()??1}),BALD.lektion);return h.app().tab('home')}
 return h.app().start(tx(L.titel,g),async()=>{const c=h.app(),t0=jetzt(),vorbei=()=>jetzt()-t0>=GRENZE*60e3;let k=kartenLesen(st);
  const raus=async()=>{c.ask('');c.say(SATZ.abbruch);await c.pause?.(1200);c.alive();return c.tab('home')};
  // 1. Wiederholung: nur die fälligen Stellen, höchstens WDH
  const wdh=faellige(k,jetzt(),L.id);if(wdh.length)c.say(SATZ.frueher);
  for(const[id,kt]of wdh){const r=await allein(c,kt.a,g);if(r.abbruch)return raus();verbuchen(k,id,kt.a,r,jetzt());kartenSchreiben(st,k);if(!await weiterOder(c))return raus()}
  if(wdh.length)c.say(SATZ.neu);
  // 2. Die Schritte; was gezeigt werden musste, kommt am Ende noch einmal
  const nach=[];
  for(const[i,s]of L.schritte.map((s,i)=>[i,s])){if(s.art==='spiel'&&vorbei())continue;
   let r;c.ask('');
   if(s.art==='zeig'){await zeigen(c,{thema:L.thema,...s},g);r={}}
   else if(s.art==='zusammen')r=await zusammen(c,{thema:L.thema,...s},g);
   else if(s.art==='spiel')r=await spiel(c,s,g,h.rng);
   else{r=await allein(c,{thema:L.thema,...s},g);if(!r.abbruch){const id='k|'+L.id+'|'+i;if(r.fehl||k.karten[id]){verbuchen(k,id,s,r,jetzt());kartenSchreiben(st,k)}if(r.gezeigt){nach.push(s);c.say(SATZ.gleich)}}}
   if(r.abbruch)return raus();if(!await weiterOder(c))return raus()}
  for(const s of nach){if(vorbei())break;const r=await allein(c,{thema:L.thema,...s},g);if(r.abbruch)return raus();if(!await weiterOder(c))return raus()}
  // 3. Abschluss: abhaken, ein Satz, was gelernt wurde
  const o=lesen(st);schreiben(st,erledigtDazu({...o,fertig:{...o.fertig,[L.id]:datum(jetzt())}},n.heute||(L.stufe===REGEL_STUFE?'regeln':'lektion'),datum(jetzt())));
  c.B.arrows([]);c.B.hint([]);c.ask('');sag(c,gelerntSatz(tx(L.ziel,g)),'good',g);
  await c.choose([[KNOPF.start,1,1]]);c.alive();return c.tab('home')})};

// ---------- Partie (KZ.5) gegen den Anfänger-Gegner (kinder/gegner.js, KG). Farbe und Stärke wählt die App: die Farbe wechselt je Partie,
// die erste Stärke folgt der Stufe, danach G.anpassen (zwei Siege: stärker, zwei Niederlagen: schwächer). „Leichter“ und „Schwerer“ gehen
// immer (ganze Stufe, sofort gespeichert). Nach einem Zug des Kindes warnt die App vor groben Fehlern (G.warnung, KG.2; bis es sie gibt,
// probeWarnung in derselben Form), höchstens WARN_MAX je Partie, mit „Zurücknehmen“; abstellbar in der Partie. „Was will er?“ zeigt die
// Drohung als Pfeil. Danach genau eine Sache, die gut war, und eine zum Üben, beide aus dieser Partie, auf dem Brett.
// Stand: lesen().partie = {staerke, farbe:'w'|'b' (die letzte), warnen:boolean}. „Aufhören“ ändert die Stärke nicht.
// h.fen (nur Tests): Startstellung; h.rng: Zufall des Gegners; c.analyse (falls da): Engine für Stärke 6 bis 8 (antwortet sie nicht,
// zieht der Gegner wie Stärke 5).
// Als Baustein partie des Tages (KZ.11 c) zählt eine Partie, die zu Ende ging oder nach PARTIE_ZUEGE eigenen Zügen aufgehört wurde
// Uhr (KZ.11 d): ist partie.uhr nicht aus (Elternseite), fragt die App vor der Partie „mit Uhr oder ohne?“; vorgewählt ist die Uhr nur beim
// Plan-Baustein partie mit Thema uhr (h.schritt). UHR_MIN Minuten je Seite, es läuft nur die Zeit der Seite am Zug (seine mit seiner
// Denkzeit), Anzeige ruhig als Statuszeile. Ist eine Zeit um, endet die Partie ruhig (Ergebnis zeit bzw. zeitEr), die Stärke bleibt.
// h.jetzt (Tests): Uhrzeit; h.takt: Abstand der Anzeige in ms.
export const WARN_MAX=3,MIN_RUECK=2,PARTIE_ZUEGE=10,UHR_MIN=10;
export const PSATZ={start:'Wir spielen eine Partie. Du spielst mit Weiß.',startS:'Wir spielen eine Partie. Du spielst mit Schwarz.',
 leichter:'Gut, ich spiele jetzt etwas leichter.',schwerer:'Gut, ich spiele jetzt etwas stärker.',
 sieg:'Matt! Du hast gewonnen.',niederlage:'Matt. Diesmal hat er gewonnen.',patt:'Patt. Das ist unentschieden.',remis:'Unentschieden. Keiner hat gewonnen.',
 aufgehoert:'Gut, wir hören hier auf.',zeit:'Die Zeit ist um. Die Partie ist vorbei.',zeitEr:'Seine Zeit ist um. Die Partie ist vorbei.',
 uhrFrage:'Spielen wir mit Uhr oder ohne?',uhrAn:'Jeder hat zehn Minuten. Deine Zeit läuft, wenn du am Zug bist.',staerker:'Beim nächsten Mal spielt er etwas stärker.',schwaecher:'Beim nächsten Mal spielt er etwas leichter.',
 warnAus:'Gut, ich warne dich nicht mehr.',warnAn:'Gut, ich warne dich wieder vor groben Fehlern.',
 droht:{schach:'Du stehst im Schach. Darum kümmerst du dich zuerst.',matt:'Er will dich mattsetzen. Schau auf den Pfeil.',
  schlagen:'Er will eine Figur von dir schlagen. Schau auf den Pfeil.',nichts:'Gerade droht er nichts. Schau trotzdem, wohin du ziehst.'},
 warn:{matt:'Pass auf! Danach kann er dich mattsetzen.',dame:'Pass auf! Danach kann er deine Dame schlagen.',haengt:'Pass auf! Danach verlierst du eine Figur.'},
 gut:{matt:'Das war gut: Hier hast du mattgesetzt.',gewinn:'Das war gut: Hier hast du eine Figur gewonnen.',bauer:'Das war gut: Hier hast du einen Bauern gewonnen.',
  rochade:'Das war gut: Hier hast du rochiert. Jetzt steht dein König sicher.',raus:'Das war gut: Hier hast du eine Figur ins Spiel gebracht.',
  warnung:'Das war gut: Nach der Warnung hast du einen besseren Zug gefunden.',sicher:'Das war gut: Nach diesem Zug stand keine Figur ungedeckt.'},
 ueben:{matt:'Zum Üben: Hier konnte er mattsetzen. Frag dich vorher: Was will er?',haengt:'Zum Üben: Hier ging eine Figur verloren. Ist das Feld gedeckt?',
  verpasst:'Zum Üben: Hier stand eine Figur von ihm ungedeckt. Schlag sie!',drohung:'Zum Üben: Hier hat er geschlagen. Frag dich vorher: Was will er?',
  schauen:'Zum Üben: Frag dich vor jedem Zug: Was will er?'},
 probier:'Probier es noch einmal: Welcher Zug ist hier besser?',besser:'Richtig, so bleibt alles gedeckt.',besserSchlag:'Richtig, die Figur gehört dir.',
 nichtBesser:'Auch so geht etwas verloren. Schau auf den Pfeil.'};
export const PKNOPF={leichter:'Leichter',schwerer:'Schwerer',droht:'Was will er?',warnAus:'Warnung aus',warnAn:'Warnung an',aufhoeren:'Aufhören',
 zurueck:'Zurücknehmen',weiter:'Weiterspielen',nochmal:'Noch eine Partie',mitUhr:'Mit Uhr',ohneUhr:'Ohne Uhr'};
// Restzeit in ms → „9:58“ (angefangene Sekunden zählen); Statuszeile aus Sicht des Kindes
export const uhrText=ms=>{const s=Math.max(0,Math.ceil(ms/1e3));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
export const uhrZeile=(rest,farbe)=>`Du ${uhrText(rest[farbe])} · Er ${uhrText(rest[farbe==='w'?'b':'w'])}`;

const gegen=f=>f==='w'?'b':'w';
const STAERKE_JE_STUFE=[1,1,2,3,3,4,4];
// Erste Stärke aus der Stufe (Index im Weg); danach die gespeicherte
export function partieStand(stand,S){const p=stand.partie||{},i=Math.max(0,S?.STUFEN?.findIndex(s=>s.id===stand.stufe)??0);
 return{staerke:p.staerke??STAERKE_JE_STUFE[Math.min(i,STAERKE_JE_STUFE.length-1)],farbe:p.farbe??null,warnen:p.warnen!==false,uhr:p.uhr!==false}}
const ganz=s=>Math.max(1,Math.min(G.STAERKEN,Math.round(s)));
const uciZug=(C,u)=>{try{return C.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}};
const mitZug=(fen,u)=>{const C=new Chess(fen);return uciZug(C,u)?C:null};

// Probe für G.warnung (KG.2) in derselben Form {art, felder, text}: Matt in einem zugelassen, Dame verloren, Figur verloren (vermeidbar)
export function probeWarnung(fen,uci){const C=mitZug(fen,uci);if(!C||C.isGameOver())return null;const nach=C.fen();
 const l=G.einschaetzen(nach),m=l.find(x=>x.matt);if(m)return{art:'matt',felder:[m.von,m.nach],text:{k8:PSATZ.warn.matt}};
 const d=l.filter(x=>x.flags.includes('c')&&C.get(x.nach)?.type==='q'&&x.netto>=3).sort((a,b)=>b.netto-a.netto)[0];
 if(d)return{art:'dame',felder:[d.nach],text:{k8:PSATZ.warn.dame}};
 if(G.geschenkt(fen,uci)){const b=l.filter(x=>x.flags.includes('c')).sort((a,b)=>b.netto-a.netto)[0];return{art:'haengt',felder:b?[b.nach]:[uci.slice(2,4)],text:{k8:PSATZ.warn.haengt}}}
 return null}

// Was will er? Seine beste Drohung in der Stellung, in der das Kind am Zug ist → {art, pfeil?}
export function drohung(fen){const C=new Chess(fen);if(C.inCheck())return{art:'schach'};
 const p=fen.split(' ');p[1]=gegen(p[1]);p[3]='-';let l;try{l=G.einschaetzen(p.join(' '))}catch{return{art:'nichts'}}
 const m=l.find(x=>x.matt);if(m)return{art:'matt',pfeil:[m.von,m.nach]};
 const s=l.filter(x=>x.gewinn&&x.netto>=1).sort((a,b)=>b.netto-a.netto)[0];return s?{art:'schlagen',pfeil:[s.von,s.nach]}:{art:'nichts'}}

// Rückblick: genau eine Sache, die gut war, und eine zum Üben, beide aus dieser Partie. verlauf: Züge des Kindes
// [{fen (davor), uci, warnung?, zurueck?, antwort?:uci (seine Antwort), matt?:uci (sein Matt danach)}]. → {gut, ueben} je {art, fen, pfeile, felder, satz, probe?}
export function rueckblick(verlauf){const z=verlauf.map(v=>{const l=G.einschaetzen(v.fen),x=l.find(y=>y.uci===v.uci);return{...v,l,x}}).filter(v=>v.x);
 if(!z.length)return null;const pf=v=>[[v.x.von,v.x.nach]],teil=(art,v,satz,o={})=>({art,fen:v.fen,pfeile:pf(v),felder:[],satz,...o});
 const frueh=v=>v.x.zugNr<=10,grund=v=>v.x.von[1]===(v.x.farbe==='w'?'1':'8');
 const bester=(f,w)=>z.filter(f).sort((a,b)=>w(b)-w(a))[0];let v,gut;
 if(v=z.find(v=>v.x.matt))gut=teil('matt',v,PSATZ.gut.matt);
 else if(v=bester(v=>v.x.gewinn>=3&&v.x.netto>=2,v=>v.x.netto))gut=teil('gewinn',v,PSATZ.gut.gewinn);
 else if(v=z.find(v=>v.zurueck&&v.x.netto>=0))gut=teil('warnung',v,PSATZ.gut.warnung);
 else if(v=z.find(v=>/[kq]/.test(v.x.flags)))gut=teil('rochade',v,PSATZ.gut.rochade);
 else if(v=bester(v=>v.x.gewinn>=1&&v.x.netto>=1,v=>v.x.netto))gut=teil('bauer',v,PSATZ.gut.bauer);
 else if(v=z.find(v=>frueh(v)&&'nb'.includes(v.x.figur)&&grund(v)&&v.x.netto>=0))gut=teil('raus',v,PSATZ.gut.raus);
 else gut=teil('sicher',z.find(v=>v.x.netto>=0&&!v.x.verlustRest&&!v.x.verlustZiel)||z[0],PSATZ.gut.sicher);
 let ueben;
 if(v=z.findLast(v=>v.matt))ueben={art:'matt',fen:v.fen,pfeile:[[v.matt.slice(0,2),v.matt.slice(2,4)]],felder:[v.x.von],satz:PSATZ.ueben.matt};
 else if(v=bester(v=>v.x.geschenkt,v=>-v.x.netto))ueben={...teil('haengt',v,PSATZ.ueben.haengt),probe:'sicher',schwelle:v.x.netto+2};
 else if(v=bester(v=>{const b=Math.max(...v.l.filter(y=>y.gewinn).map(y=>y.netto),-99);return b>=3&&b-v.x.netto>=2},v=>Math.max(...v.l.filter(y=>y.gewinn).map(y=>y.netto))-v.x.netto)){
  const b=v.l.filter(y=>y.gewinn).sort((a,c)=>c.netto-a.netto)[0];ueben={art:'verpasst',fen:v.fen,pfeile:[],felder:[b.nach],satz:PSATZ.ueben.verpasst,probe:'schlagen',ziel:b.nach}}
 else if(v=z.findLast(v=>v.antwort&&mitZug(v.fen,v.uci)?.get(v.antwort.slice(2,4)))){const C=mitZug(v.fen,v.uci);
  ueben={art:'drohung',fen:C.fen(),pfeile:[[v.antwort.slice(0,2),v.antwort.slice(2,4)]],felder:[],satz:PSATZ.ueben.drohung}}
 else{v=z.at(-1);ueben={art:'schauen',fen:v.fen,pfeile:[],felder:[],satz:PSATZ.ueben.schauen}}
 return{gut,ueben}}

// Ergebnis aus Sicht des Kindes oder null (läuft noch)
export function ausgang(C,kind){if(C.isCheckmate())return C.turn()===kind?'niederlage':'sieg';if(C.isStalemate())return'patt';if(C.isDraw())return'remis';return null}

export const spielen=h=>{const st=speicher(h),S=h.S,stand0=lesen(st),p=partieStand(stand0,S),farbe=p.farbe?gegen(p.farbe):'w',jetzt=()=>h.jetzt?.()??Date.now();
 return h.app().start('Eine Partie',async()=>{const c=h.app(),B=c.B,C=new Chess(h.fen||undefined),rng=h.rng||Math.random,gedaechtnis={},verlauf=[];
  let staerke=p.staerke,warnen=p.warnen,warnungen=0;
  const sichern=(o={})=>{const s=lesen(st);schreiben(st,{...s,partie:{...s.partie,staerke,farbe,warnen,...o}})};sichern();
  const zeige=last=>B.set(C.fen(),{side:farbe,last});
  c.ask('');c.say(farbe==='w'?PSATZ.start:PSATZ.startS);zeige();
  let uhr=null,wecker=null,takt=0;
  if(p.uhr){const plan=h.schritt?.heute==='partie'&&h.schritt.thema==='uhr';c.say(PSATZ.uhrFrage);
   const w=await c.choose([[PKNOPF.mitUhr,'u',plan?1:0],[PKNOPF.ohneUhr,'o',plan?0:1]]);c.alive();
   if(w==='u'){c.say(PSATZ.uhrAn);uhr={rest:{w:UHR_MIN*6e4,b:UHR_MIN*6e4},am:C.turn(),seit:jetzt()}}}
  const rest=f=>uhr.rest[f]-(uhr.am===f?jetzt()-uhr.seit:0),um=f=>!!uhr&&rest(f)<=0;
  const zeigeUhr=()=>uhr&&c.ask(uhrZeile({w:rest('w'),b:rest('b')},farbe),'stat',null);
  const gezogen=()=>{if(!uhr)return;const t=jetzt();uhr.rest[uhr.am]-=t-uhr.seit;uhr.am=gegen(uhr.am);uhr.seit=t;zeigeUhr()};
  if(uhr){zeigeUhr();takt=setInterval(()=>{try{c.alive()}catch{return clearInterval(takt)}zeigeUhr();if(um(uhr.am))wecker?.()},h.takt||1000)}
  const gegnerZieht=async()=>{await c.pause?.(500);c.alive();
   const u=await G.zug(C.fen(),{staerke,rng,gedaechtnis,rechne:c.analyse&&staerke>5?(f,o)=>c.analyse(f,o).catch(()=>[]):undefined});c.alive();
   const m=u&&uciZug(C,u);if(m)zeige(m);return u};
  let ende=null,aufgehoert=false;
  try{for(;;){if(ende=ausgang(C,farbe))break;
   if(C.turn()!==farbe){const u=await gegnerZieht();if(!u)break;if(um(gegen(farbe))){C.undo();zeige();ende='zeitEr';break}
    if(verlauf.length)verlauf.at(-1).antwort=u;gezogen();continue}
   const vor=C.fen();B.arrows([]);B.hint([]);
   const r=await new Promise(res=>{wecker=()=>res({zeit:true});c.acts([[PKNOPF.droht,()=>res({droht:true})],[PKNOPF.leichter,()=>res({staerke:-1})],[PKNOPF.schwerer,()=>res({staerke:1})],
    [warnen?PKNOPF.warnAus:PKNOPF.warnAn,()=>res({warnen:!warnen})],[PKNOPF.aufhoeren,()=>res({aufhoeren:true})]]);c.input(farbe).then(x=>res(x))});
   wecker=null;c.alive();c.acts([]);B.can=null;
   if(r.aufhoeren){aufgehoert=true;break}
   if(r.zeit||um(farbe)){ende='zeit';break}
   if(r.droht){const d=drohung(vor);if(d.pfeil)B.arrows([d.pfeil]);c.say(PSATZ.droht[d.art]);continue}
   if(r.staerke){const n=ganz(staerke+r.staerke);staerke=n;sichern();zeige();c.say(r.staerke<0?PSATZ.leichter:PSATZ.schwerer);continue}
   if('warnen'in r){warnen=r.warnen;sichern();zeige();c.say(warnen?PSATZ.warnAn:PSATZ.warnAus);continue}
   const m=(()=>{try{return C.move(r.m.san)}catch{return null}})();if(!m){zeige();continue}
   const uci=m.from+m.to+(m.promotion||''),e={fen:vor,uci};
   if(warnen&&warnungen<WARN_MAX&&!C.isCheckmate()){const w=await (G.warnung??probeWarnung)(vor,uci);c.alive();
    if(w){warnungen++;B.hint(w.felder||[]);sag(c,tx(w.text,h.gruppe)||PSATZ.warn.haengt,'trap',h.gruppe);
     const v=await c.choose([[PKNOPF.zurueck,'z',1],[PKNOPF.weiter,'w']]);c.alive();B.hint([]);
     if(v==='z'){C.undo();zeige();verlauf.push({fen:vor,uci,zurueckgenommen:true});continue}e.warnung=w.art}}
   if(verlauf.at(-1)?.zurueckgenommen&&verlauf.at(-1).fen===vor)e.zurueck=true;
   verlauf.push(e);zeige(m);gezogen();if(uhr&&uhr.rest[farbe]<=0&&!ausgang(C,farbe)){ende='zeit';break}}}
  finally{clearInterval(takt)}
  const kindZuege=verlauf.filter(v=>!v.zurueckgenommen);
  if(ende==='niederlage'&&kindZuege.length)kindZuege.at(-1).matt=kindZuege.at(-1).antwort;
  c.ask('');
  if(ende){const neu=ende.startsWith('zeit')?staerke:G.anpassen(staerke,ende==='patt'?'remis':ende),dazu=ganz(neu)===ganz(staerke)?'':' '+(neu>staerke?PSATZ.staerker:PSATZ.schwaecher);
   sag(c,PSATZ[ende]+dazu,ende==='sieg'?'good':undefined,h.gruppe);staerke=neu;sichern()}
  else c.say(PSATZ.aufgehoert);
  if(ende||kindZuege.length>=PARTIE_ZUEGE)schreiben(st,erledigtDazu(lesen(st),'partie',datum(jetzt())));
  if(!ende&&!aufgehoert)return c.tab('home');
  await c.choose([[KNOPF.weiter,1,1]]);c.alive();
  const rb=kindZuege.length>=MIN_RUECK&&rueckblick(kindZuege);
  if(rb){await zeigeTeil(c,rb.gut,farbe);await c.choose([[KNOPF.weiter,1,1]]);c.alive();await zeigeTeil(c,rb.ueben,farbe)}
  const w=await c.choose([[PKNOPF.nochmal,'n'],[KNOPF.start,1,1]]);c.alive();B.arrows([]);B.hint([]);c.talk?.replaceChildren();
  return w==='n'?spielen(h):c.tab('home')})};

// Ein Teil des Rückblicks auf dem Brett; „zum Üben“ mit Probe (ein Versuch, „Weiter“ überspringt): sicher = kein Zug, der so viel verliert; schlagen = die freie Figur
async function zeigeTeil(c,t,farbe){const B=c.B;B.set(t.fen,{side:farbe});B.arrows(t.pfeile||[]);B.hint(t.felder||[]);c.say(t.satz);
 if(!t.probe)return;await c.pause?.(1500);c.alive();c.ask(PSATZ.probier);
 const r=await new Promise(res=>{c.acts([[KNOPF.weiter,()=>res({weg:true})]]);c.input(new Chess(t.fen).turn()).then(res)});c.alive();c.acts([]);B.can=null;c.ask('');
 if(r.weg)return;const m=r.m,x=G.einschaetzen(t.fen).find(y=>y.san===m.san||y.uci===(m.from??'')+(m.to??''));
 const ok=t.probe==='schlagen'?x?.nach===t.ziel&&x.netto>=2:!!x&&x.netto>=t.schwelle&&!G.geschenkt(t.fen,x.uci);
 if(ok)return c.say(t.probe==='schlagen'?PSATZ.besserSchlag:PSATZ.besser,'good');
 B.set(t.fen,{side:farbe});B.arrows(t.pfeile||[]);B.hint(t.felder||[]);c.say(PSATZ.nichtBesser)}

// ---------- Rätsel (KZ.11 b): fünf Aufgaben aus kinder/aufgaben.json (KG.3) am Stück, nur aus Themen, die schon gelernt sind (raetselThemen).
// Daten {v, themen:{<thema>:[[id, fen, zuege (UCI), schwierigkeit 1…5]]}}: fen vor dem Zug des Gegners; zuege[0] spielt die App vor, das
// Kind zieht zuege[1] und gegebenenfalls zuege[3]. Beim letzten Zug eines Mattthemas gilt jeder Mattzug. Erster Fehlversuch an einem Zug:
// Hilfe (die Figur markiert), zweiter: die Lösung als Pfeil, danach vorgespielt. Schwierigkeit im Stand (raetsel.stufe, Beginn 1): gleich
// gelöst +1, mit Hilfe gleich, gezeigt −1; nur neue Rätsel zählen. Was Hilfe brauchte, wird eine Karte 'r|<id>' im Speicher KARTEN mit
// typ 'raetsel' und der Stellung (die Lektionen und die Elternseite nehmen nur typ 'kind'); fällige kommen zuerst, höchstens WDH.
// Keine Zahl, kein Zähler. Ist noch nichts gelernt, der ruhige Satz BALD.aufgaben. h.aufgaben (Tests): Daten; h.thema: nur dieses Thema, ist
// es (noch) nicht gelernt, alle gelernten (fällige Karten anderer Themen kommen trotzdem zuerst); h.leicht: nur Schwierigkeit 1, ohne sie zu
// ändern (Tagesplan „Etwas Leichtes“). Eine ganze Runde zählt als Baustein aufgaben des Tages (erledigtDazu).
export const RUNDE=5,R_STUFEN=5,GESEHEN=400,MATT_THEMEN=['matt1','grundreihe','schaefermatt'];
export const RSATZ={los:'Hier kommen fünf Rätsel. Finde jedes Mal den besten Zug.',
 auftrag:{matt1:'Setze matt in einem Zug.',grundreihe:'Schau auf die Grundreihe. Wie setzt du matt?',schaefermatt:'Hier geht ein schnelles Matt. Findest du es?',
  ungedeckt:'Eine Figur steht ungedeckt. Hol sie dir!',gabel:'Finde die Gabel. Greif zwei Figuren zugleich an.',fesselung:'Nutze die Fesselung. Was gewinnst du?',
  spiess:'Finde den Spieß. Was steht dahinter?',abzug:'Finde den Abzug. Wer gibt den Weg frei?'},
 warum:{matt1:'Der König kann nicht mehr entkommen.',grundreihe:'Der König kommt nicht aus seiner Grundreihe heraus.',
  schaefermatt:'Die Dame schlägt neben dem König, der Läufer deckt sie.',ungedeckt:'Keine Figur konnte sie beschützen.',
  gabel:'Eine Figur hat zwei angegriffen. Eine davon fällt.',fesselung:'Die gefesselte Figur konnte nicht ausweichen.',
  spiess:'Die vordere Figur musste weg. Dann fiel die hintere.',abzug:'Eine Figur zog weg und gab den Weg frei.'},
 figur:'Diese Figur ist die richtige.',fertig:'Das waren fünf Rätsel.',wieder:'Was nicht geklappt hat, kommt bald noch einmal.',
 abbruch:'Gut, dann machen wir die Rätsel später.'};
export const RKNOPF={nochmal:'Noch fünf Rätsel'};
// Gelernt ist ein Thema, wenn seine Stufe unter der des Kindes liegt, die Prüfung es kennt oder alle echten Lektionen dazu fertig sind
// (wie plan() in kinder/turnier.js). → die Themen aus AUFGABEN_THEMEN in deren Reihenfolge
export function raetselThemen(stand,S,g){const e=stand.pruefung?.ergebnis,s0=Number.isInteger(stand.stufe)?stand.stufe:-1,t=new Set(e?.kann||[]);
 for(const s of S.STUFEN){if(s.id<s0)for(const x of s.themen)t.add(x);const L=S.lektionen(s.id,g).filter(l=>!l.probe);
  for(const th of s.themen){const l=L.filter(x=>x.thema===th);if(l.length&&l.every(x=>stand.fertig[x.id]))t.add(th)}}
 return AUFGABEN_THEMEN.filter(x=>t.has(x))}
// Nächstes neues Rätsel der Schwierigkeit: das Thema, das in dieser Runde am seltensten dran war (Gleichstand: rng), darin das erste noch
// nicht gesehene (die Datei ordnet je Schwierigkeit wenige Figuren zuerst); ist dort alles gesehen, gilt gesehen nicht mehr. → {id, thema, fen, zuege, stufe} oder null
export function raetselWahl(A,themen,stufe,gesehen=[],runde=[],rng=Math.random){const weg=new Set(runde.map(x=>x.id)),alt=new Set(gesehen);
 const frei=(th,ohneAlt)=>(A.themen[th]||[]).filter(x=>x[3]===stufe&&!weg.has(x[0])&&!(ohneAlt&&alt.has(x[0]))),n=th=>runde.filter(x=>x.thema===th).length;
 for(const ohneAlt of [true,false]){const l=themen.filter(th=>frei(th,ohneAlt).length);if(!l.length)continue;
  const min=Math.min(...l.map(n)),k=l.filter(th=>n(th)===min),th=k[Math.min(k.length-1,Math.floor(rng()*k.length))],[id,fen,zuege,sw]=frei(th,ohneAlt)[0];
  return{id,thema:th,fen,zuege:zuege.split(' '),stufe:sw}}
 return null}
export const neueStufe=(s,e)=>Math.max(1,Math.min(R_STUFEN,s+(e.gezeigt?-1:e.fehl?0:1)));
export const raetselKarten=(k,jetzt)=>{const heute=Ln.tag(jetzt);return Object.entries(k.karten).filter(([,c])=>c.typ==='raetsel'&&c.a&&c.f<=heute).sort((x,y)=>x[1].f-y[1].f).slice(0,WDH)};
let AD=null;
export const aufgabenDaten=d=>d?Promise.resolve(d):AD??=fetch(new URL('./aufgaben.json',import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{AD=null;throw e});
const sanVon=(fen,u)=>{try{return new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san}catch{return null}};
// Ein Rätsel am Brett → {ok, fehl, gezeigt, sek} oder {abbruch}
export async function raetselLoesen(c,r,g){const B=c.B,P=new Chess(r.fen),seite=P.turn()==='w'?'b':'w',matt=MATT_THEMEN.includes(r.thema),
  text=RSATZ.auftrag[r.thema]||RSATZ.auftrag.matt1,warum=RSATZ.warum[r.thema]||'';
 B.set(r.fen,{side:seite});B.arrows([]);B.hint([]);c.ask(text);await c.pause?.(800);c.alive();
 let last=uciZug(P,r.zuege[0]),fehl=0,sek=0;
 for(let i=1;last&&i<r.zuege.length;i+=2){const fen=P.fen(),soll=sanVon(fen,r.zuege[i]);if(!soll)break;
  const ziel=matt&&i>=r.zuege.length-2?[...new Set([soll,...P.moves().filter(m=>m.endsWith('#'))])]:[soll],a={art:'zug',fen,seite,text,ziel,last,gefragt:true};
  for(let f=0;;){const p=aufgabe(c,a,g);if(f){const m=zugVon(fen,soll);if(m)B.hint([m.from])}
   const e=await p;c.alive();if(e.abbruch)return e;sek+=e.sek;
   if(richtig(a,e.eingabe)){last=P.move(e.eingabe);B.set(P.fen(),{side:seite,last});break}
   f++;fehl++;
   if(f>=2){B.set(fen,{side:seite,last});const m=zugVon(fen,soll);if(m)B.arrows([[m.from,m.to]]);c.ask('');sag(c,SATZ.zeigen+(warum?' '+warum:''),undefined,g);
    await c.pause?.(1500);c.alive();B.arrows([]);
    for(const u of r.zuege.slice(i)){const x=uciZug(P,u);if(!x)break;B.set(P.fen(),{side:seite,last:x});await c.pause?.(900);c.alive()}
    return{ok:false,fehl,gezeigt:true,sek}}
   sag(c,SATZ.falsch+' '+SATZ.hilfe+' '+RSATZ.figur,undefined,g)}
  if(i+1<r.zuege.length){await c.pause?.(600);c.alive();last=uciZug(P,r.zuege[i+1]);if(last)B.set(P.fen(),{side:seite,last})}}
 c.ask('');sag(c,mitLob(warum),'good',g);return{ok:!fehl,fehl,gezeigt:false,sek}}

export const aufgaben=h=>{const st=speicher(h),g=h.gruppe,jetzt=()=>h.jetzt?.()??Date.now(),alle=raetselThemen(lesen(st),h.S,g),nur=alle.filter(t=>t===h.thema),themen=nur.length?nur:alle;
 if(!themen.length){h.seite(()=>baldHtml({titel:'Rätsel',satz:BALD.aufgaben,rate:h.rate?.()??1}),BALD.aufgaben);return h.app().tab('home')}
 return h.app().start('Rätsel',async()=>{const c=h.app();let A;
  try{A=await aufgabenDaten(h.aufgaben)}catch{c.alive();c.say(SATZ.fehlt,'trap');await c.choose([[KNOPF.start,1,1]]);c.alive();return c.tab('home')}
  c.alive();const da=themen.filter(t=>A.themen?.[t]?.length),raus=async()=>{c.ask('');c.say(RSATZ.abbruch);await c.pause?.(1200);c.alive();return c.tab('home')};
  const k=kartenLesen(st),wdh=raetselKarten(k,jetzt()),runde=[];let falsch=false;
  c.say(RSATZ.los);if(wdh.length)c.say(SATZ.frueher);
  for(let i=0;i<RUNDE;i++){const rs=lesen(st).raetsel||{},stufe=h.leicht?1:rs.stufe||1,w=wdh[i];
   const r=w?{...w[1].a,id:w[0].slice(2),wdh:true}:raetselWahl(A,da,stufe,rs.gesehen,runde,h.rng);if(!r)break;
   if(!w&&i&&i===wdh.length)c.say(SATZ.neu);
   runde.push(r);const e=await raetselLoesen(c,r,g);c.alive();if(e.abbruch)return raus();if(e.fehl)falsch=true;
   const id='r|'+r.id;
   if(e.fehl||k.karten[id]){Ln.antwort(k,{id,typ:'raetsel'},{ok:!e.gezeigt,tipp:e.fehl>0,fehl:e.fehl,sek:e.sek,jetzt:jetzt()});k.karten[id].a={thema:r.thema,fen:r.fen,zuege:r.zuege,stufe:r.stufe};kartenSchreiben(st,k)}
   if(!w){const o=lesen(st);schreiben(st,{...o,raetsel:{stufe:h.leicht?o.raetsel?.stufe||1:neueStufe(stufe,e),gesehen:[...(o.raetsel?.gesehen||[]),r.id].slice(-GESEHEN)}})}
   if(i<RUNDE-1&&!await weiterOder(c))return raus()}
  schreiben(st,erledigtDazu(lesen(st),'aufgaben',datum(jetzt())));
  await c.pause?.(1200);c.alive();c.B.arrows([]);c.B.hint([]);c.ask('');sag(c,RSATZ.fertig+(falsch?' '+RSATZ.wieder:''),undefined,g);
  const w=await c.choose([[RKNOPF.nochmal,'n'],[KNOPF.start,1,1]]);c.alive();c.talk?.replaceChildren();return w==='n'?aufgaben(h):c.tab('home')})};

// ---------- Feste Kindersätze für die Vertonung (KZ.9). Gesammelt werden die Texte so, wie die Abläufe sie sprechen (zusammengesetzt wie in
// rueckmeldung, allein, zusammen, spiel und am Schluss der Lektion), dann geschnitten wie voice.js (sentences(): auch am Doppelpunkt), ein
// Clip je Stück, ohne Dubletten (norm). Jedes Stück zählt im ersten Bereich, in dem es vorkommt. d: {S (stufen.js mit geladenen Stufen),
// pruefung (pruefung.json)}; g: Gruppe (Pilot k8). → {bereiche:{oberflaeche, pruefung, partie, raetsel, stufe0…}, texte (die gesprochenen Texte)}.
// Nicht fest und darum über die Sprachausgabe des Geräts (kz-q1): Sätze mit grund() (Felder aus der Stellung), spielErgebnis(), die
// Themenliste im Ergebnis der Prüfung („Das klappt schon: …“). Die Warnungen von G.warnung (G.warnText) zählen zur Partie.
export async function festeSaetze({S,pruefung},g='k8',stufen=[0,1,2,3]){const{sentences,norm}=await import('../voice.js');
 const bereiche={},texte=[],da=new Set,fl=o=>typeof o=='string'?[o]:Object.values(o).flatMap(fl);
 const add=(b,...l)=>{const z=bereiche[b]??=[];for(const t of l.filter(Boolean)){texte.push(t);for(const s of sentences(t)){const k=norm(s);if(k&&!da.has(k)){da.add(k);z.push(s)}}}};
 const loes=a=>a.art==='wahl'?' '+SATZ.loesung+' '+tx(a.wahl[a.ziel],g)+'.':'';
 // Rückmeldungen einer Aufgabe (Prüfung: rueckmeldung; Lektion: allein und zusammen) ohne die Teile mit grund()
 const antworten=(b,a,lektion)=>{const w=tx(a.warum,g),hi=tx(a.hilfe,g);add(b,tx(a.text,g),hi,mitLob(w));
  if(!lektion)return add(b,SATZ.falsch+loes(a)+(w?' '+ohneLob(w):''));
  add(b,SATZ.falsch,SATZ.nochmal,SATZ.hilfe+(hi?' '+hi:''),SATZ.zeigen+loes(a)+(w?' '+ohneLob(w):''))};
 const ohneLeben={einstieg:null,pruefung:null,stufe:null,fertig:{}};
 add('oberflaeche',SATZ.frage,SATZ.nein,naechster(ohneLeben,S,g).satz,naechster({...ohneLeben,einstieg:'ja',pruefung:{}},S,g).satz,
  naechster({...ohneLeben,einstieg:'ja',pruefung:{ergebnis:{}},stufe:S.STUFEN.at(-1).id,fertig:Object.fromEntries(S.STUFEN.flatMap(s=>S.lektionen(s.id,g)).map(l=>[l.id,1]))},S,g).satz,
  'Das ist dein Weg.','So schnell spreche ich jetzt.',...Object.values(BALD),...Object.values(HEUTE));
 add('pruefung',SATZ.los,SATZ.weiter,SATZ.spaeter,SATZ.fehlt,'Wir fangen ganz vorne an.','Zuerst lernst du, wie die Figuren ziehen.','Als Nächstes lernst du die Eröffnung.',
  ...S.STUFEN.map(s=>'Wir starten mit: '+tx(s.titel,'k8')+'.'));
 for(const a of pruefung.a){const t=pruefung.t[a.thema]||{};antworten('pruefung',{art:t.art,text:a.text||t.text,hilfe:a.hilfe||t.hilfe,warum:a.warum||t.warum,wahl:t.wahl,ziel:a.ziel},false)}
 add('partie',...fl(PSATZ),...fl(SSATZ),PSATZ.staerker,PSATZ.schwaecher);
 add('raetsel',...fl(RSATZ),SATZ.falsch,SATZ.hilfe,SATZ.zeigen,SATZ.frueher,SATZ.neu);
 // alle Warnsätze von G.warnung: Matt; je Figur ungedeckt, nicht sicher und „… kann … schlagen“ mit einem billigeren Angreifer
 add('partie',...[G.warnText('matt'),...['n','b','r','q'].flatMap(t=>[G.warnText('',t,'ungedeckt'),G.warnText('',t,'unsicher'),
  ...[1,3,5].filter(b=>b<WERT[t]).map(b=>G.warnText('',t,'billiger',b))])].map(w=>tx(w,g)));
 for(const n of stufen){const b='stufe'+n,fertig={};add(b,SATZ.frueher,SATZ.neu,SATZ.gleich,SATZ.abbruch,SATZ.spaeter);
  for(const L of S.lektionen(n,g)){add(b,naechster({...ohneLeben,einstieg:'ja',pruefung:{ergebnis:{}},stufe:n,fertig},S,g).satz);fertig[L.id]=1;
   for(const s of L.schritte){if(s.art==='zeig'||s.art==='zusammen'&&s.ziel==null)add(b,tx(s.text,g));else if(s.art==='spiel')add(b,tx(s.text,g),SSATZ.besser);
    else antworten(b,{...s,art:eingabeArt(s)},true)}
   add(b,gelerntSatz(tx(L.ziel,g)))}}
 return{bereiche,texte}}
