// Abläufe der Kinderansicht auf der Bühne (KZ.3 ff.). Einstieg: „Weißt du schon, wie man Schach spielt?“; Prüfung über kinder/pruefung.js
// (KL) mit Aufgaben am Brett (ziehen, Felder antippen, wählen), ehrlicher Rückmeldung mit Erklärung auf dem Brett, jederzeit „Später weiter“.
// Der Stand (kinder/ansicht.js, STAND) wird nach jeder Antwort geschrieben; naechste(z) ist aus dem Zustand wiederholbar, also geht es
// nach einem Abbruch mit derselben Aufgabe weiter. h (von einrichten): {app:()=>{B, say, ask, acts, choose, input, alive, start, tab, talk},
// S (Stufen), gruppe, seite(renderer, satz), rate(), st?, daten?}. st und daten geben Tests mit; im Browser localStorage und pruefung.json.
import * as Zu from '../zugang.js';
import {Chess} from '../chess.js';
import * as Ln from '../lernen.js';
import {richtig} from './pruefung.js';
import {tx,lesen,STAND,leisteHtml,naechster,baldHtml,BALD} from './ansicht.js';

// Höchstens so viele Sekunden zählt eine Aufgabe: Wer weggeht, beendet sonst die Prüfung (ZEIT in pruefung.js) und landet zu tief.
export const SEK=60;
// Feste Sätze (k8, höchstens zwölf Wörter); alle ohne Zug und Zahl, damit sie vertont werden können
export const SATZ={frage:'Weißt du schon, wie man Schach spielt?',
 nein:'Dann fangen wir ganz vorne an. Zuerst lernst du, wie die Figuren ziehen.',
 los:'Ich zeige dir ein paar kleine Aufgaben. So sehe ich, wo wir anfangen.',
 weiter:'Schön, dass du wieder da bist. Hier geht es weiter.',
 spaeter:'Gut, wir machen später genau hier weiter.',
 richtig:'Richtig.',falsch:'Nicht ganz.',loesung:'Richtig ist:',
 fehlt:'Die Aufgaben laden gerade nicht. Versuch es gleich noch einmal.',
 // Lektion (KZ.4)
 nochmal:'Nicht ganz. Versuch es noch einmal.',hilfe:'Ich helfe dir ein bisschen.',zeigen:'Schau, so geht es.',
 gleich:'Das üben wir am Ende noch einmal.',frueher:'Zuerst schauen wir kurz auf etwas von vorher.',neu:'Jetzt kommt etwas Neues.',
 gelernt:'Heute hast du gelernt:',abbruch:'Gut, wir machen die Lektion später noch einmal.'};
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
  if(richtig(a,r.eingabe)){c.say(SATZ.richtig+(s.warum?' '+tx(s.warum,g):''),'good');return{fehl,hilfe:fehl>=2,gezeigt:false,sek}}
  fehl++;
  if(fehl>=3){const l=loesung(c,a0,g);c.say(SATZ.zeigen+l+(s.warum?' '+tx(s.warum,g):''));return{fehl,hilfe:true,gezeigt:true,sek}}
  // Hilfe und Lösung ruhig (ohne Warnzeichen), nur der Fehlversuch selbst als solcher markiert
  fehl==2&&hilfeDa(s,a0)?c.say(SATZ.hilfe+(s.hilfe?' '+tx(s.hilfe,g):'')):c.say(SATZ.nochmal,'trap')}}

// Zusammen: erst zeigen, dann macht das Kind es selbst, bis es klappt (zählt nicht)
async function zusammen(c,s,g){c.say(tx(s.text,g));if(s.ziel==null){await vorfuehren(c,s);return{}}
 const a=alsAufgabe(s);loesung(c,a,g);await c.pause(1500);c.alive();
 for(;;){const r=await aufgabe(c,a,g);c.alive();if(r.abbruch)return r;
  if(richtig(a,r.eingabe)){c.say(SATZ.richtig+(s.warum?' '+tx(s.warum,g):''),'good');return{}}
  loesung(c,a,g);c.say(SATZ.nochmal,'trap');await c.pause(1500);c.alive()}}

// Kleines Spiel: das Kind zieht, die Antworten kommen aus zuege (der Reihe nach), sonst ein Zufallszug; höchstens SPIEL Züge oder „Fertig“
async function spiel(c,s,g,rng=Math.random){const B=c.B,G=new Chess(s.fen),antw=[...(s.zuege||[])];B.set(s.fen,{side:s.seite});c.say(tx(s.text,g));
 for(let n=0;n<SPIEL&&!G.isGameOver();n++){if(G.turn()!==s.seite){const m=gegenzug(G,antw,rng);if(!m)break;B.set(G.fen(),{side:s.seite,last:m});continue}
  const r=await new Promise(res=>{c.acts([[KNOPF.spaeter,()=>res({abbruch:true})],[KNOPF.fertig,()=>res({fertig:true}),1]]);c.input(s.seite).then(x=>res(x))});
  c.alive();c.acts([]);B.can=null;if(r.abbruch)return r;if(r.fertig)break;
  try{G.move(r.m.san)}catch{break}
  if(G.isGameOver())break;await c.pause(600);c.alive();const m=gegenzug(G,antw,rng);if(!m)break;B.set(G.fen(),{side:s.seite,last:m})}
 return{}}
function gegenzug(G,antw,rng){while(antw.length){try{return G.move(antw.shift())}catch{}}const l=G.moves();return l.length?G.move(l[Math.floor(rng()*l.length)]):null}

// Wiederholungskarte verbuchen; die Karte trägt die Stelle selbst (bleibt gültig, auch wenn sich die Lektion ändert)
function verbuchen(k,id,s,r,jetzt){Ln.antwort(k,{id,typ:'kind'},{ok:!r.gezeigt,tipp:r.hilfe,fehl:r.fehl,sek:r.sek,jetzt});
 const{fen,seite,text,ziel,hilfe,warum,aufgabe:au,wahl}=s;k.karten[id].a={art:'allein',fen,seite,text,ziel,hilfe,warum,aufgabe:au??eingabeArt(s),wahl}}
export function faellige(k,jetzt,ohne=''){const heute=Ln.tag(jetzt);
 return Object.entries(k.karten).filter(([id,c])=>c.typ==='kind'&&c.a&&c.f<=heute&&!id.startsWith('k|'+ohne+'|')).sort((x,y)=>x[1].f-y[1].f).slice(0,WDH)}

export const lektion=h=>{const st=speicher(h),g=h.gruppe,jetzt=()=>h.jetzt?.()??Date.now(),n=naechster(lesen(st),h.S,g);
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
   let r;
   if(s.art==='zeig'){c.say(tx(s.text,g));await vorfuehren(c,s);r={}}
   else if(s.art==='zusammen')r=await zusammen(c,s,g);
   else if(s.art==='spiel')r=await spiel(c,s,g,h.rng);
   else{r=await allein(c,s,g);if(!r.abbruch){const id='k|'+L.id+'|'+i;if(r.fehl||k.karten[id]){verbuchen(k,id,s,r,jetzt());kartenSchreiben(st,k)}if(r.gezeigt){nach.push(s);c.say(SATZ.gleich)}}}
   if(r.abbruch)return raus();if(!await weiterOder(c))return raus()}
  for(const s of nach){if(vorbei())break;const r=await allein(c,s,g);if(r.abbruch)return raus();if(!await weiterOder(c))return raus()}
  // 3. Abschluss: abhaken, ein Satz, was gelernt wurde
  const o=lesen(st);schreiben(st,{...o,fertig:{...o.fertig,[L.id]:datum(jetzt())}});
  const ziel=tx(L.ziel,g).replace(/[.!]$/,'');c.B.arrows([]);c.B.hint([]);c.ask('');c.say(SATZ.gelernt+' '+ziel+'.','good');
  await c.choose([[KNOPF.start,1,1]]);c.alive();return c.tab('home')})};
