// Lehr-Systematik: Karten, Planer, Musterblitz, Ernstfall, Messgrößen, Migration. Reine Logik, kein DOM.
// Alle Zeiten kommen als Parameter (`jetzt` in ms), Zufall als `rng`; so ist alles in Node testbar. Beschreibung: docs/lernen.md
import {Chess} from './chess.js';import {kompetenzKarte} from './kompetenz.js';import {EMPF} from './transfer.js';import * as Bs from './blickschule.js';import {sk} from './zugang.js';
export const DAY=864e5;
export const KEY=sk('schachcoach-lernen');
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const epd=f=>f.split(' ').slice(0,4).join(' ');
const uci=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
export const tag=(t=Date.now())=>Math.floor((t-new Date(t).getTimezoneOffset()*6e4)/DAY);
const med=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const rnd=(r,a)=>a[Math.floor(r()*a.length)];
// Stellschrauben an einer Stelle. Dauer in Sekunden (Startwerte geschätzt, werden aus Messwerten ersetzt).
export const P={retention:.9,maxS:180,leiter:[1,3,7,21,60],reserve:.08,
 prior:{zug:10,fehler:35,taktik:40,sicher:8,endspiel:120,blitz:90,lektionszug:15,lektionbasis:30,kurs:15},
 zeit:{zug:[2,8],kurs:[3,15],fehler:[8,45],sicher:[3,12],endspiel:[0,1e9]},   // [leicht unter, schwer über] Sekunden
 limits:[10,7,5],logMax:1200,seenMax:3000,
 uhren:{'3+2':[3,2],'5+3':[5,3],'10+5':[10,5],'15+10':[15,10]}};
export const FOKUS_BENJAMIN=['Italienisch und Evans-Gambit (Weiß)','Londoner System (Weiß)','Caro-Kann (Schwarz)','Slawisch (Schwarz)','Sizilianisch'];
export const imFokus=(gruppe,fokus)=>!fokus||fokus.some(f=>(gruppe||'').startsWith(f));
const ART={main:'Hauptvariante',set:'Falle stellen',avoid:'Falle meiden'};
// Denkfehler, bei denen „Sicher oder Falle?“ (Zug sieht sicher aus, verliert aber) besonders hilft: etwas mehr Fallen-Karten
export const FALLE_BEZUG=new Set(['Drohung nicht geprüft','Figur ungedeckt gelassen','Schach/Schlagzug des Gegners übersehen','Materialgier']);
const LEITER_TYP=new Set(['taktik','sicher']);   // Übungskarten: nur Verpatztes wandert in den Stapel (Specht)

// ---------- 1. Karten
export const zugId=(fen,san)=>'z|'+epd(fen)+'|'+san;
// Eine Karte je (Stellung, Sollzug). Dieselbe Stellung mit anderem Sollzug in anderer Lektion = eigene Karte mit `andere`.
export function zugKarten(lessons){const K=new Map,pos=new Map;
 for(const L of lessons){const parts=[{line:L.line,at:0,n:'haupt'},...[].concat(L.alt||[]).map((a,i)=>({...a,n:'alt'+(i+1)}))];
  for(const Pt of parts){const c=new Chess,F=[c.fen()],S=[];L.line.slice(0,Pt.at).forEach(x=>{S.push(c.move(M(x)).san);F.push(c.fen())});
   for(const [i,x] of Pt.line.entries()){const mine=typeof x=='object'&&!Array.isArray(x);
    if(mine){const fen=c.fen(),n=S.length,m=c.move(x.m),id=zugId(fen,m.san);let k=K.get(id);
     if(!k){k={id,typ:'zug',fen,epd:epd(fen),soll:m.san,lan:m.lan,seite:L.side,ok:{},w:{},ziel:[],vor:n>=2?{fen:F[n-2],zuege:S.slice(n-2)}:null};K.set(id,k);(pos.get(k.epd)||pos.set(k.epd,[]).get(k.epd)).push(k)}
     Object.assign(k.ok,x.ok);for(const [s,w] of Object.entries(x.w||{}))k.w[s]=w;
     if(!k.ziel.some(z=>z.l==L.id))k.ziel.push({l:L.id,art:L.kind,titel:L.title,gruppe:L.group,runde:Pt.n,nr:Math.ceil((n+1)/2),t:x.t||'',plan:Pt.line.slice(i+1).filter(y=>typeof y=='object'&&!Array.isArray(y)).slice(0,2).map(y=>y.m)});
     S.push(m.san);F.push(c.fen())}
    else{const m=c.move(M(x));S.push(m.san);F.push(c.fen())}}}}
 for(const a of pos.values())if(a.length>1)for(const k of a){k.mehrdeutig=true;k.andere=a.filter(o=>o!==k).map(o=>({soll:o.soll,ziel:o.ziel}))}
 for(const k of K.values())k.gruppe=k.ziel[0].gruppe;
 return [...K.values()]}
// Warum und Plan zur Zugkarte (TE.8, PLAN.md Abschnitt 14): Erklärung `t` der ersten Lektion, ihre nächsten zwei eigenen Züge
// mit Zugnummer (englische SAN, die App übersetzt), die Idee der Lektion und, wo weniger als zwei Züge folgen,
// der Schluss (`end`) der Runde, falls `lessons` mitkommt.
// TE.10: w = Eintrag aus warum.json zur Karte (warum, nicht, plan), geht vor t; ohne Datei null
export function erklaerung(k,lessons,warum=null){const z=k?.ziel?.[0];if(!z)return null;const L=lessons?.find(l=>l.id==z.l);
 const alt=/^alt(\d+)$/.exec(z.runde||''),ende=(alt?[].concat(L?.alt||[])[alt[1]-1]?.end:L?.end)||'';
 return{t:z.t||'',idee:L?.idea||'',plan:(z.plan||[]).map((s,j)=>(z.nr+j+1)+(k.seite=='w'?'.':'…')+s),ende:(z.plan||[]).length<2?ende:'',titel:z.titel,w:warum?.e?.[k.id]||null}}
export const zielText=k=>{const t=z=>`${z.titel} (${ART[z.art]||z.art})`,zl=k.ziel.length>2?`${k.ziel.slice(0,2).map(t).join(' und ')} und ${k.ziel.length-2} weitere`:k.ziel.map(t).join(' und ');return k.mehrdeutig?`Ziel: ${zl}. In anderen Lektionen ist hier ${k.andere.map(o=>o.soll).join(' oder ')} das Ziel.`:`Ziel: ${zl}`};
// Antwort auf eine Zugkarte: richtig | ok (eigene Alternative oder Buchzug) | andereLinie (Sollzug einer anderen Lektion) | falsch
export function bewerte(k,san,{book}={}){const mate=s=>s.endsWith('#');
 if(san==k.soll||mate(k.soll)&&mate(san))return{urteil:'richtig'};
 if(k.ok[san])return{urteil:'ok',text:k.ok[san]};
 const a=(k.andere||[]).find(o=>o.soll==san);if(a)return{urteil:'andereLinie',ziel:a.ziel};
 if(k.w[san])return{urteil:'falsch',text:k.w[san][0],folge:k.w[san][1]};
 const v=book?.[k.epd];if(v?.[san]){const b=Math.max(...Object.values(v).map(q=>q[0]));if(b-v[san][0]<=45)return{urteil:'ok'}}
 return{urteil:'falsch'}}
export function taktikKarten(puzzles){return puzzles.map(([pid,fen,ms,rating,th])=>({id:'t|'+pid,typ:'taktik',pid,fen,zuege:ms.split(' '),rating,themen:th,seite:fen.split(' ')[1]=='w'?'b':'w'}))}
// „Sicher oder Falle?“. Falle: erster Zug einer Lichess-Aufgabe (echter Fehlzug). Sicher: Aufgabenlösung, Buch- und Partienzüge mit kleinem Verlust.
export function sicherKarten({puzzles=[],book=null,human=null}={}){const o=[],seen=new Set;
 for(const [pid,fen,ms,rating,th] of puzzles){const u=ms.split(' ');if(u.length<2)continue;const w=fen.split(' ')[1];
  o.push({id:'s|f|'+pid,typ:'sicher',urteil:'falle',quelle:'aufgabe',fen0:fen,pre:null,uci:u[0],wider:u[1],rating,themen:th,seite:w});
  o.push({id:'s|l|'+pid,typ:'sicher',urteil:'sicher',quelle:'loesung',fen0:fen,pre:u[0],uci:u[1],rating,themen:th,seite:w=='w'?'b':'w'})}
 const add=(q,e,san,cp,best)=>{const id=e+'|'+san;if(seen.has(id))return;seen.add(id);o.push({id:'s|'+q[0]+'|'+id,typ:'sicher',urteil:'sicher',quelle:q,fen:e+' 0 1',epd:e,san,verlust:best-cp,seite:e.split(' ')[1]})};
 for(const [e,v] of Object.entries(book||{})){const l=Object.entries(v).sort((a,b)=>b[1][0]-a[1][0]),b=l[0]?.[1][0];if(b==null||Math.abs(b)>250)continue;l.filter(x=>b-x[1][0]<=30).slice(0,2).forEach(([s,q])=>add('buch',e,s,q[0],b))}
 for(const [e,h] of Object.entries(human||{})){if(h[0]<150)continue;const l=h[1].filter(m=>m[2]!=null),b=Math.max(...l.map(m=>m[2]));if(!l.length||Math.abs(b)>250)continue;l.filter(m=>m[1]>=.06&&b-m[2]<=30).forEach(m=>add('partien',e,m[0],m[2],b))}
 return o}
// Stellung und SAN einer Sicher-Karte auflösen (erst bei Bedarf, spart Startzeit)
export function stellung(k){if(k.typ!='sicher'||k.san)return k;const c=new Chess(k.fen0);if(k.pre)c.move(uci(k.pre));k.fen=c.fen();k.san=c.move(uci(k.uci)).san;if(k.wider)k.widerSan=c.move(uci(k.wider)).san;return k}
export const endspielKarten=E=>E.map(e=>({id:'e|'+e.id,typ:'endspiel',eid:e.id,fen:e.fen,ziel:e.ziel,titel:e.titel,seite:e.fen.split(' ')[1]}));
export const fehlerKarte=(fen,san,{best,motiv,art}={})=>({id:'f|'+epd(fen),typ:'fehler',fen,san,seite:fen.split(' ')[1],...(best?{best}:{}),...(motiv?{motiv}:{}),...(art?{art}:{})});
// Fehlstellung (eigene Partie, Ernstfall, Profil-Import) als fällige Fehlerkarte anlegen. Gleiche Stellung nur einmal. Rückgabe: Karte (neu: `neu:true`)
export function fehlerHinzu(stand,fen,san,{best,motiv,art,jetzt=Date.now()}={}){const k=fehlerKarte(fen,san,{best,motiv,art}),heute=tag(jetzt),c=stand.karten[k.id];
 if(c){if(best&&!c.best)c.best=best;if(motiv&&!c.motiv)c.motiv=motiv;if(art&&!c.art)c.art=art;return k}
 stand.karten[k.id]={typ:'fehler',fen,san,s:.4,d:6,n:0,x:0,l:heute,f:heute,...(best?{best}:{}),...(motiv?{motiv}:{}),...(art?{art}:{})};k.neu=true;return k}
// Fehlstellungen des PC-Profils als Fehlerkarten (be-q1). Der Übungsstand je Stellung liegt nur hier (stand.karten['f|<EPD>']), nicht im Profil und nicht in S.mist.
// alt = bisheriges Profil: dessen Stellungen, die im neuen fehlen, fallen weg, wenn nie geübt und nicht eigen (art gesetzt oder EPD in eigen). Rückgabe: Zahl neuer Karten
export function profilAbgleich(stand,neu,alt=null,{eigen=new Set,jetzt=Date.now()}={}){const da=new Set((neu?.fehler||[]).map(f=>epd(f.fen)));
 for(const f of alt?.fehler||[]){const e=epd(f.fen),c=stand.karten['f|'+e];if(c&&!da.has(e)&&!c.n&&!c.art&&!eigen.has(e))delete stand.karten['f|'+e]}
 let n=0;for(const f of neu?.fehler||[])if(fehlerHinzu(stand,f.fen,f.san,{best:f.best,motiv:f.mo,jetzt}).neu)n++;return n}

export function katalog({lessons=[],pfad=null,puzzles=[],book=null,human=null,endspiele=[],zug=null}={}){
 const karten=new Map,nach={zug:[],taktik:[],sicher:[],endspiel:[]},lek=new Map;
 for(const k of [...(zug||zugKarten(lessons)),...taktikKarten(puzzles),...sicherKarten({puzzles,book,human}),...endspielKarten(endspiele)]){karten.set(k.id,k);nach[k.typ].push(k)}
 for(const k of nach.zug)for(const z of k.ziel)(lek.get(z.l)||lek.set(z.l,[]).get(z.l)).push(k);
 const wertung=[...nach.taktik].sort((a,b)=>a.rating-b.rating);
 return{karten,nach,lek,wertung,lessons,pfad:pfad||lessons,
  zaehle(){const z={};for(const t in nach)z[t]=nach[t].length;z.falle=nach.sicher.filter(k=>k.urteil=='falle').length;z.sicherAusLoesung=nach.sicher.filter(k=>k.quelle=='loesung').length;z.sicherAusBuch=nach.sicher.filter(k=>k.quelle=='buch').length;z.sicherAusPartien=nach.sicher.filter(k=>k.quelle=='partien').length;z.mehrdeutig=nach.zug.filter(k=>k.mehrdeutig).length;z.positionen=new Set(nach.zug.map(k=>k.epd)).size;return z}}}
export const karteAus=(kat,stand,id)=>kat.karten.get(id)||(stand.karten[id]?.typ=='kurs'?kursAus(stand,id):null)||(stand.karten[id]?.fen?{id,typ:stand.karten[id].typ,fen:stand.karten[id].fen,san:stand.karten[id].san,seite:stand.karten[id].fen.split(' ')[1],best:stand.karten[id].best,motiv:stand.karten[id].motiv,art:stand.karten[id].art}:null);

// ---------- Meisterkurse (KU.4). Karten kommen aus Ku.karten(K) (Fragen mit karte:true), der Kurs wird erst beim Abspielen geladen;
// darum trägt der Stand die Karte selbst (fen, san, Frage, Erklärung, ok, w). Gleiche Stellung nie doppelt: steht dort schon eine
// Zugkarte mit demselben Zug (Katalog, auch ungeübt) oder eine Kurskarte eines anderen Kurses, zählt die Antwort für diese. Verlangt die
// Zugkarte dort einen anderen Zug, entsteht keine Karte (die Frage zählt nur für den Fortschritt), sonst fragten zwei Karten widersprüchlich.
// Fortschritt je Kurs in stand.ku[id] = {bis: gesehen bis Schritt nr, r: {nr: 1|0 richtig beim ersten Versuch im letzten Durchgang}, tiefer?: {nr: Wahl vor der Vertiefung je Teil}}.
const KURS_FELD=['kurs','art','nr','fen','san','seite','q','t','h','merk','ok','w'];
function kursAus(stand,id){const c=stand.karten[id];if(!c?.fen)return null;const k={id,typ:'kurs',seite:c.fen.split(' ')[1]};for(const f of KURS_FELD)if(c[f]!=null)k[f]=c[f];return k}
const kursP=(stand,id)=>(stand.ku??={})[id]??={bis:0,r:{}};
export function kursGesehen(stand,id,nr){const p=kursP(stand,id);if(!(nr>p.bis))return false;p.bis=nr;return true}
// Wahl vor einer Vertiefung je tiefer-Teil (KU.9c): stand.ku[id].tiefer = {nr: true|false}, nr = erste Schrittnummer des Teils (Ku.kapitel); ohne wahl die gemerkte
// Wahl oder null. Die alte Form true|false (eine Wahl für den ganzen Kurs) gilt beim Lesen für jeden Teil und weicht beim ersten Schreiben der neuen.
export function kursTiefer(stand,id,nr,wahl){const v=stand?.ku?.[id]?.tiefer;if(wahl===undefined)return typeof v=='boolean'?v:v?.[nr]??null;
 const p=kursP(stand,id);if(!p.tiefer||typeof p.tiefer!='object')p.tiefer={};p.tiefer[nr]=!!wahl;return!!wahl}
// Übung „Geht das hier?“ eines Musterkurses (Kl.uebe): e = {id, erst, …} je Stelle in stand.ku[id].g[e.id] = 1|0 (richtig: Ja/Nein und Zug ohne Hilfe);
// ohne e die Kennungen, die zuletzt falsch waren – sie kommen in der nächsten Übung zuerst (Ku.mischung(M, n, zufall, vorn))
export function kursMuster(stand,id,e){if(!e)return Object.entries(stand?.ku?.[id]?.g||{}).filter(([,r])=>!r).map(([k])=>k);(kursP(stand,id).g??={})[e.id]=e.erst?1:0;return!!e.erst}
// e = Ergebnis einer Frage aus kurse-lauf.js ({nr, fehl, tipp, erst, geloest}); k = Karte aus Ku.karten(K) zu dieser Frage oder null
export function kursFrage(stand,kat,id,e,k=null,{jetzt=Date.now()}={}){kursP(stand,id).r[e.nr]=e.erst?1:0;if(!k?.fen)return null;
 const heute=tag(jetzt),g=e.erst?3:e.geloest?2:1,ep=epd(k.fen),frueh=c=>{if(c&&g==1)c.f=Math.min(c.f??heute,heute+1)};
 const zk=kat?.karten?.get?.(zugId(k.fen,k.san)),z=zk?.typ=='zug'?zk:null,zu=z?{zug:true}:{};
 if(!z&&kat?.nach?.zug?.some(x=>x.epd==ep))return{id:null,zug:true,anders:true};
 const kid=z?z.id:Object.keys(stand.karten).find(i=>i.startsWith('kurs|')&&stand.karten[i].fen&&epd(stand.karten[i].fen)==ep)||k.id;let c=stand.karten[kid];
 if(c&&c.f>heute){frueh(c);return{id:kid,...zu}}   // schon geplant (etwa Film zweimal am Tag): nur ein Fehler holt sie vor
 if(!c&&!z){c=stand.karten[kid]={typ:'kurs'};for(const f of KURS_FELD)if(k[f]!=null)c[f]=k[f]}
 return{id:kid,...zu,...antwort(stand,z||kursAus(stand,kid),{ok:!!e.geloest,tipp:!!e.tipp,fehl:e.fehl||0,note:g,jetzt})}}
// Stand eines Kurses für die Liste: gesehen bis, Anteil (mit anzahl = Ku.anzahl(K)), Fragen richtig beim ersten Versuch / beantwortet
export function kursStand(stand,id,{anzahl=null}={}){const p=stand.ku?.[id];if(!p)return null;const r=Object.values(p.r);
 return{bis:p.bis,anteil:anzahl?Math.min(1,p.bis/anzahl):null,richtig:r.filter(Boolean).length,beantwortet:r.length}}

// ---------- Spielstand
// Version 2 (TE.1): Antworten tragen Karte, Tipp, Fehlversuche, Kompetenz und erste Begegnung. Ältere Einträge bleiben unverändert stehen.
export const V=2;
export const neuerStand=()=>({v:V,karten:{},lek:{},g:[],tg:{},log:[],pt:[],dz:{},tempo:{z:null,limit:P.limits[0],runden:[],zuletzt:[]},th:{},r:null,neuStopp:false,alt:{}});
// Stand auf die aktuelle Version heben (Speicher und Import): v1 bekommt nur die neue Nummer, sonst bleibt alles stehen. Unbekannt: null.
export function hebe(s){if(!s||typeof s!='object'||!s.karten||!Array.isArray(s.log))return null;if(s.v==V)return s;if(s.v!=1)return null;
 s.v=V;return s}
export const laden=(st=globalThis.localStorage)=>{try{return hebe(JSON.parse(st.getItem(KEY)))}catch{return null}};
export const speichern=(stand,st=globalThis.localStorage)=>{stand.g=stand.g.slice(-P.seenMax);stand.log=stand.log.slice(-P.logMax);stand.pt=stand.pt.slice(-100);stand.tempo.zuletzt=stand.tempo.zuletzt.slice(-300);stand.tempo.runden=stand.tempo.runden.slice(-60);
 const keep=tag()-120;for(const d in stand.tg)if(+d<keep)delete stand.tg[d];try{st.setItem(KEY,JSON.stringify(stand))}catch{}};

// ---------- Ereignisprotokoll und Messgrößen
// k: 'a' Antwort (Format docs/kompetenz.md; nur sie trägt `id`), 'l' Lektion, 'b' Blitzrunde, 'p' Partie. Felder mit 0 entfallen.
export function log(stand,ev){const e={t:Date.now(),...ev};stand.log.push(e);if(stand.log.length>P.logMax*1.25)stand.log=stand.log.slice(-P.logMax);
 if(e.k=='a'){const d=stand.tg[tag(e.t)]??={},q=d[e.y]??=[0,0,0];q[0]++;q[1]+=e.o;q[2]+=e.s||0}return e}
export function trefferquote(stand,{typ,tage=30,jetzt=Date.now()}={}){let n=0,ok=0,s=0;const von=tag(jetzt)-tage+1;for(const [d,v] of Object.entries(stand.tg))if(+d>=von&&v[typ]){n+=v[typ][0];ok+=v[typ][1];s+=v[typ][2]}return{n,ok,quote:n?ok/n:null,mittelSek:n?s/n:null}}
export const behaltensquote=(stand,{n=100}={})=>{const a=stand.log.filter(e=>e.k=='a'&&e.y=='zug').slice(-n);return a.length?{n:a.length,quote:a.reduce((x,e)=>x+e.o,0)/a.length}:{n:0,quote:null}};
export function einstellerProPartie(stand,{letzte=10,uhr=null}={}){const a=stand.pt.filter(p=>!uhr||p.uhr==uhr).slice(-letzte);return a.length?{n:a.length,pro:a.reduce((x,p)=>x+p.einst,0)/a.length}:{n:0,pro:null}}
// Kompetenz einer Karte für das Protokoll; null, wenn die Kartenart nicht zählt oder unbekannt ist
export const kompetenzVon=karte=>{try{return kompetenzKarte({typ:karte.typ,themen:karte.themen,art:karte.art})}catch{return null}};
// Übungsminuten je Kompetenz aus dem Protokoll ('a' und 'l' mit Sekunden). Alte Einträge ohne `kp` werden über die Kartenart zugeordnet.
export function minutenJeKompetenz(stand,{von=0,bis=Infinity}={}){const o={};
 for(const e of stand.log){if(!(e.t>=von&&e.t<bis)||!(e.s>0)||e.k!='a'&&e.k!='l')continue;const k=e.kp||(e.k=='a'?kompetenzVon({typ:e.y,art:e.art}):null);if(k)o[k]=(o[k]||0)+e.s/60}
 for(const k in o)o[k]=Math.round(o[k]*10)/10;return o}
// Erste Begegnungen für den Übungskanal: das Protokoll ist gekürzt, darum zählt die Markierung `e` (Regel in docs/kompetenz.md).
export const ersteAntworten=stand=>stand.log.filter(e=>e.k=='a'&&e.id&&e.e);
export const tempoZahl=stand=>({zahl:stand.tempo.z,limit:stand.tempo.limit,medianSek:stand.tempo.runden.at(-1)?.med??null,runden:stand.tempo.runden.length});
export const zeitBisZug20=(stand,{letzte=10}={})=>{const a=stand.pt.slice(-letzte).map(p=>p.z20).filter(x=>x!=null);return{n:a.length,sek:med(a)}};
export function bericht(stand,jetzt=Date.now()){const q=t=>trefferquote(stand,{typ:t,jetzt}),w=Object.values(stand.karten).reduce((a,c)=>(a.w+=c.w||0,a.f+=c.wf||0,a),{w:0,f:0});
 const sa=stand.log.filter(e=>e.k=='a'&&e.y=='sicher'&&e.u).slice(-300);
 return{sicherFehler:{n:sa.length,fehlalarm:sa.filter(e=>!e.o&&e.u=='falle').length,uebersehen:sa.filter(e=>!e.o&&e.u=='sicher').length},einsteller:einstellerProPartie(stand),tempo:tempoZahl(stand),zug20:zeitBisZug20(stand),behalten:behaltensquote(stand),
  quote:{zug:q('zug'),fehler:q('fehler'),taktik:q('taktik'),sicher:q('sicher'),endspiel:q('endspiel')},specht:{wiedersehen:w.w,fehlerfrei:w.f,quote:w.w?w.f/w.w:null},karten:Object.keys(stand.karten).length}}

// ---------- Dauer je Kartentyp aus Messwerten (gleitend gemischt mit dem Startwert, Gewicht 5)
export const dauer=(stand,typ)=>{const d=stand.dz[typ],p=P.prior[typ];return d?(d[1]+5*p)/(d[0]+5):p};
function messeDauer(stand,typ,sek){if(!(sek>0&&sek<600))return;const d=stand.dz[typ]??=[0,0];d[0]++;d[1]+=sek;if(d[0]>200){d[0]*=.5;d[1]*=.5}}

// ---------- 2. Zeitplan: FSRS-artig. s = Stabilität (Tage bis Behalten auf 90 % fällt), d = Schwierigkeit 1..10
// Behalten nach t Tagen: R=1/(1+t/(9s)). Note 1 falsch, 2 schwer (Tipp oder langsam), 3 gut, 4 leicht.
export const behalten=(t,s)=>1/(1+t/(9*s));
export const abstand=(s,r=P.retention)=>Math.max(1,Math.round(9*s*(1/r-1)));
export function note(stand,typ,{ok,tipp=false,sek=0}){if(!ok)return 1;if(tipp)return 2;
 if(typ=='taktik'){const m=med(stand.log.filter(e=>e.k=='a'&&e.y=='taktik'&&e.o).map(e=>e.s))||40;return sek>2*m?2:sek<.5*m?4:3}
 const[l,h]=P.zeit[typ]||[0,1e9];return sek>h?2:sek<l&&sek>0?4:3}
function lerne(c,g,heute){const neu=!c.s;
 if(neu){c.s=[.4,.8,1,3][g-1];c.d=5+(g==1?1:0);c.n=0;c.x=0}
 else{const r=behalten(Math.max(0,heute-c.l),c.s);
  if(g==1){c.s=Math.max(.3,Math.min(c.s,2*c.d**-.13*((c.s+1)**.3-1)*Math.exp(.3*(1-r))));c.x++}
  else c.s=Math.min(P.maxS,Math.max(c.s*1.05,c.s*(1+(g==2?.6:g==4?1.3:1)*5*(11-c.d)*c.s**-.2*(Math.exp(1.1*(1-r))-1))));
  c.d=Math.min(10,Math.max(1,c.d+[1,.4,-.1,-.5][g-1]))}
 c.n++;c.l=heute;c.f=heute+(g==1?1:abstand(c.s));delete c.fertig;return c}
function stapel(c,g,heute,sek){const neu=!c.n;if(neu){c.n=0;c.x=0;c.w=0;c.wf=0;c.st=0;c.t1=sek}else{c.w=(c.w||0)+1;if(g>=3)c.wf=(c.wf||0)+1;c.tl=sek}
 c.n++;c.l=heute;if(g>=3&&!neu){c.st++;if(c.st>=P.leiter.length){c.fertig=true;c.f=1e9;return c}}else if(g<3){c.st=0;c.x++}
 c.f=heute+P.leiter[c.st];return c}
// Antwort verbuchen. karte = Katalogkarte oder Fehlerkarte. Rückgabe: {note, sofort, ende, faellig}. `sofort`: gleich noch einmal fragen, `ende`: am Ende der Einheit noch einmal.
export function antwort(stand,karte,{ok,tipp=false,fehl=0,sek=0,jetzt=Date.now(),note:n=null,u=null}={}){const heute=tag(jetzt),typ=karte.typ,g=n??note(stand,typ,{ok,tipp,sek});
 let c=stand.karten[karte.id];const erst=LEITER_TYP.has(typ)?!c&&!stand.g.includes(karte.id):!(c?.n>0),kp=kompetenzVon(karte);
 log(stand,{t:jetzt,k:'a',id:karte.id,y:typ,o:ok&&g>=2?1:0,s:Math.round(sek*10)/10,...(tipp?{h:1}:{}),...(fehl>0?{f:fehl}:{}),...(kp?{kp}:{}),...(typ=='fehler'&&karte.art?{art:karte.art}:{}),...(erst?{e:1}:{}),...(u?{u}:{})});messeDauer(stand,typ,sek);
 if(LEITER_TYP.has(typ)){stand.g.push(karte.id);if(!c&&g>=3)return{note:g,sofort:false,ende:false,faellig:null};c??=stand.karten[karte.id]={typ};stapel(c,g,heute,sek)}
 else{c??=stand.karten[karte.id]={typ};if(typ=='fehler'||typ=='endspiel'&&karte.fen){c.fen??=karte.fen;c.san??=karte.san;if(karte.best)c.best??=karte.best;if(karte.motiv)c.motiv??=karte.motiv;if(karte.art)c.art??=karte.art}if(typ=='fehler')c.run=ok&&g>=2?(c.run||0)+1:0;lerne(c,g,heute)}
 if(typ=='zug'){const b=behaltensquote(stand);if(b.n>=30){if(b.quote<.8)stand.neuStopp=true;else if(b.quote>.85)stand.neuStopp=false}}
 const lt=LEITER_TYP.has(typ);return{note:g,sofort:g==1&&!lt,ende:g==1&&!lt,faellig:c.f}}
// Lektion beendet (erstes Lernen oder Ansehen): alle ihre Zugkarten bekommen einen Zeitplan. fehler = Karten-IDs falscher Züge oder Anzahl.
export function lektionFertig(stand,kat,lid,{fehler=[],sek=0,jetzt=Date.now()}={}){const heute=tag(jetzt),ks=kat.lek.get(lid)||[],bad=Array.isArray(fehler)?new Set(fehler):null,anz=bad?bad.size:fehler;
 for(const k of ks){const g=bad?bad.has(k.id)?1:3:anz>1?2:3,c=stand.karten[k.id];if(c?.s&&g>=3){lerne(c,3,heute)}else if(c?.s&&g<3){lerne(c,g,heute)}else{stand.karten[k.id]={typ:'zug'};lerne(stand.karten[k.id],g,heute)}}
 stand.lek[lid]={n:(stand.lek[lid]?.n||0)+1,t:heute};if(sek&&ks.length){messeDauer(stand,'lektionszug',sek/ks.length)}
 log(stand,{t:jetzt,k:'l',l:lid,e:anz,...(sek>0?{s:Math.round(sek),kp:'eroeffnung'}:{})});return ks.length}

// ---------- Planer
// Reihenfolge mischen: aufeinanderfolgende Karten sollen aus anderer Eröffnung, anderer Farbe, anderer Art kommen.
export function mische(items,rng=Math.random){const pool=[...items],o=[];let p=null;
 while(pool.length){let b=0,bs=-1e9;for(let i=0;i<Math.min(pool.length,30);i++){const x=pool[i];const s=(p?(x.gruppe&&x.gruppe!=p.gruppe?2:0)+(x.seite!=p.seite?1:0)+(x.typ!=p.typ?1:0):0)-i*.05+rng()*.1;if(s>bs){bs=s;b=i}}
  p=pool.splice(b,1)[0];o.push(p)}
 return o}
const einstellerHoch=stand=>{const e=einstellerProPartie(stand);return e.n>=3&&e.pro>1.5};
function ziehe(kat,stand,gesehen,{typ,n,rng,r,falle=null}){const o=[];if(n<=0)return o;
 if(typ=='taktik'){const W=kat.wertung;if(!W.length)return o;const schwach=Object.entries(stand.th||{}).filter(([,v])=>v[1]>=5).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,4).map(v=>v[0]);
  for(let i=0;i<n;i++){const aim=r-60+rng()*120,t=schwach.length&&rng()<.45?rnd(rng,schwach):null;let pick=null;
   for(const span of [80,160,300,700,3e3]){const l=bandW(W,aim-span,aim+span).filter(k=>!gesehen.has(k.id)&&!o.includes(k)&&(!t||k.themen.split(' ').includes(t)));if(l.length){pick=rnd(rng,l);break}}
   if(pick)o.push(pick)}return o}
 const A=kat.nach.sicher;if(!A.length)return o;
 const F=A.filter(k=>k.urteil=='falle'),Sl=A.filter(k=>k.quelle=='loesung'),Sb=A.filter(k=>k.quelle=='buch'||k.quelle=='partien');
 for(let i=0,t=0;i<n&&t<n*20;t++){const x=(falle==null?i%2==0:rng()<falle)?rnd(rng,F):rng()<.5?rnd(rng,Sl):rnd(rng,Sb);if(gesehen.has(x.id)||o.includes(x))continue;o.push(x);i++}
 return rng()<.5?o:o.reverse()}
function bandW(W,lo,hi){let a=0,b=W.length;while(a<b){const m=(a+b)>>1;W[m].rating<lo?a=m+1:b=m}const s=a;b=W.length;while(a<b){const m=(a+b)>>1;W[m].rating<=hi?a=m+1:b=m}return W.slice(s,a)}
export function plane(stand,kat,{minuten=15,jetzt=Date.now(),fokus=null,rng=Math.random,blitz,taktikzahl,fehlerGewicht=null,haeufigsterDenkfehler=null,schritte=[]}={}){
 const heute=tag(jetzt),B=minuten*60,r=taktikzahl??stand.r??1400,D=t=>dauer(stand,t),bl=(blitz??minuten>=10)?D('blitz'):0,sp=schritte.map(x=>({art:'plan',typ:'plan',gruppe:'',seite:'',...x})),ss=sp.reduce((a,x)=>a+x.sek,0),nutz=Math.max(0,B-bl-ss)*(1-P.reserve);   // schritte: Schritte des persönlichen Plans, kommen vor allem anderen und zählen zur Zeit
 const f=[];for(const [id,c] of Object.entries(stand.karten)){if(c.fertig||c.f>heute)continue;const k=karteAus(kat,stand,id);if(!k)continue;if(k.typ=='zug'&&!imFokus(k.gruppe,fokus))continue;f.push({id,typ:k.typ,gruppe:k.gruppe||'',seite:k.seite,art:'faellig',sek:0,pr:c.s?behalten(heute-c.l,c.s):.5-Math.min(.4,(heute-c.f)*.01),...(fehlerGewicht&&k.typ=='fehler'?{vor:fehlerGewicht(k.fen)*.2-(rng()-.5)*.1}:{})})}   // vor: häufiger Denkfehler und hoher Lehrwert kommen etwas früher dran
 for(const x of f)x.sek=D(x.typ)*(LEITER_TYP.has(x.typ)?1:1+(1-x.pr)*1.6);   // erwartete Zeit samt sofortiger und abschließender Wiederholung bei Fehlern
 for(let i=f.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[f[i],f[j]]=[f[j],f[i]]}f.sort((a,b)=>a.pr-(a.vor||0)-(b.pr-(b.vor||0)));const nimm=[],spaet=[];let fs=0,fall=0,ls=0,lall=0;   // Übungsstapel (Specht) zuerst höchstens 25 % der Einheit, damit er Zugkarten nicht verdrängt
 for(const x of f){const l=LEITER_TYP.has(x.typ);if(l)lall+=x.sek;else fall+=x.sek;if(l&&ls+x.sek>nutz*.25){spaet.push(x);continue}if(fs+x.sek>nutz)continue;nimm.push(x);fs+=x.sek;if(l)ls+=x.sek}
 const sum={};for(const x of nimm)sum[x.typ]=(sum[x.typ]||0)+1;
 fall+=Math.min(lall,nutz*.25);const neuOk=fall<=(B-bl-ss)/2&&!stand.neuStopp;let rest=nutz-fs;const neu=[];
 if(neuOk){const gel=stand.lek,max=minuten>=30?2:1;for(const L of kat.pfad){if(neu.length>=max)break;if(gel[L.id]||!imFokus(L.group,fokus))continue;const ks=(kat.lek.get(L.id)||[]).filter(k=>!stand.karten[k.id]),ld=dauer(stand,'lektionbasis')+ks.length*dauer(stand,'lektionszug');if(ld<=rest){neu.push({id:'l|'+L.id,typ:'lektion',art:'neu',lektion:L.id,gruppe:L.group,seite:L.side,sek:ld,karten:ks.length});rest-=ld}else break}}
 for(const x of spaet)if(x.sek<=rest){nimm.push(x);rest-=x.sek}   // übrige Zeit gehört erst dem Stapel (Rückstand), dann neuen Übungen
 const gesehen=new Set(stand.g),ue=[],sh=einstellerHoch(stand)?.65:.45;
 if(rest>0){const ns=Math.floor(rest*sh/D('sicher')),nt=Math.floor(rest*(1-sh)/D('taktik'));
  for(const k of ziehe(kat,stand,gesehen,{typ:'sicher',n:ns,rng,falle:FALLE_BEZUG.has(haeufigsterDenkfehler)?.65:null}))ue.push({id:k.id,typ:'sicher',art:'uebung',seite:k.seite,gruppe:'',sek:D('sicher')});
  for(const k of ziehe(kat,stand,gesehen,{typ:'taktik',n:nt,rng,r}))ue.push({id:k.id,typ:'taktik',art:'uebung',seite:k.seite,gruppe:'',sek:D('taktik')})}
 const items=[...(bl?[{id:'blitz',typ:'blitz',art:'blitz',gruppe:'',sek:bl}]:[]),...sp,...mische(nimm,rng),...neu,...mische(ue,rng)];
 return{items,budget:B,minuten:Math.round(items.reduce((a,x)=>a+x.sek,0)/6)/10,faellig:{n:f.length,sek:Math.round(fall),nach:sum,gewaehlt:nimm.length,zurueck:f.length-nimm.length},neuErlaubt:neuOk,neuStopp:!!stand.neuStopp,
  text:f.length?`Heute fällig: ${[['zug','Züge'],['fehler','Fehler'],['taktik','Aufgaben'],['sicher','Sicher-Karten'],['endspiel','Endspiele']].map(([t,n])=>sum[t]?`${sum[t]} ${n}`:'').filter(Boolean).join(', ')||'nichts'}, etwa ${Math.max(1,Math.round(fs/60))} Minuten.${f.length>nimm.length?` ${f.length-nimm.length} weitere warten.`:''}`:'Nichts fällig.'}}
// Ablauf einer Einheit: weiter() liefert die nächste Karte, antwort() verbucht und legt Fehlzüge ans Ende (einmal).
// Ist die Zeit der Einheit aufgebraucht (gemessen aus den gemeldeten Sekunden), entfallen die restlichen Übungen; Fälliges bleibt.
// Blitz und Lektion melden ihre Dauer mit zugabe(sek).
export function sitzung(stand,kat,plan,{jetzt=()=>Date.now()}={}){const q=[...plan.items],ende=[];let cur=null,t=0;
 return{get rest(){return q.length+ende.length},get gebraucht(){return t},zugabe(sek){t+=sek},
  weiter(){if(!q.length&&ende.length)q.push(...ende.splice(0));do{cur=q.shift()||null}while(cur&&cur.art=='uebung'&&t>=plan.budget);return cur},
  antwort(item,res){const k=karteAus(kat,stand,item.id);if(!k)return null;t+=res.sek||0;const a=antwort(stand,k,{jetzt:jetzt(),...res});if(a.ende&&!item.nochmal)ende.push({...item,nochmal:true});return a}}}

// Stufe 0 bis 6 einer Lektion oder eines Endspiels (Stabilität der Karten: <1, 1, 3, 7, 16, 35, 80 Tage), für Schritte des persönlichen Plans
export function stufe(stand,kat,id){const ks=id.startsWith('e|')?[id]:(kat.lek.get(id)||[]).map(k=>k.id);if(!id.startsWith('e|')&&!stand.lek[id]?.n)return 0;const s=ks.map(i=>stand.karten[i]?.s).filter(Boolean).sort((a,b)=>a-b);if(!s.length)return 0;const m=s[s.length>>1];return m<1?0:m<3?1:m<7?2:m<16?3:m<35?4:m<80?5:6}

// ---------- 3. Musterblitz
export function blitzRunde(stand,kat,{rng=Math.random,r,n=10}={}){const T=stand.tempo,z=T.z??Math.max(900,(r??stand.r??1400)-500),W=kat.wertung,used=new Set(T.zuletzt);let l=[];
 for(const span of [100,200,400,1e3]){l=bandW(W,z-span,z+span).filter(k=>!used.has(k.id));if(l.length>=n*3)break}
 const a=[];while(a.length<n&&l.length){const i=Math.floor(rng()*l.length);a.push(l.splice(i,1)[0])}
 return{limit:T.limit,n:a.length,aufgaben:a,zahl:z}}
// antworten: [{id, ok (erster Zug richtig), sek}]. Zu spät zählt als falsch und wandert in den Specht-Stapel.
export function blitzErgebnis(stand,runde,antworten,{jetzt=Date.now()}={}){const T=stand.tempo,L=runde.limit;let z=runde.zahl,tr=0;const zeiten=[];
 for(const a of antworten){const k=runde.aufgaben.find(x=>x.id==a.id),ok=a.ok&&a.sek<=L;if(ok){tr++;zeiten.push(a.sek)}
  const e=1/(1+10**((k.rating-z)/400));z+=16*((ok?1:0)-e);antwort(stand,k,{ok,sek:a.sek,jetzt,note:ok?3:1});T.zuletzt.push(k.id)}
 const q=antworten.length?tr/antworten.length:0,m=med(zeiten);let lim=L;const i=P.limits.indexOf(L);
 if(q>=.9&&i<P.limits.length-1)lim=P.limits[i+1];else if(q<.7&&i>0)lim=P.limits[i-1];
 T.z=Math.round(z);T.limit=lim;T.runden.push({t:jetzt,q,med:m,limit:L,z:T.z});messeDauer(stand,'blitz',antworten.reduce((a,x)=>a+Math.min(x.sek,L),0)+20);
 log(stand,{t:jetzt,k:'b',q,m,l:L,z:T.z});
 return{treffer:tr,n:antworten.length,quote:q,medianSek:m,zahl:T.z,limitAlt:L,limitNeu:lim,text:lim<L?`${Math.round(q*100)} % richtig. Ab jetzt ${lim} Sekunden.`:lim>L?`Nur ${Math.round(q*100)} % richtig. Wieder ${lim} Sekunden.`:q>=.9?`Stark, ${Math.round(q*100)} % richtig.`:`${Math.round(q*100)} % richtig. Erst ab 90 % wird die Zeit kürzer.`}}

// ---------- 4. Ernstfall-Partie: Uhr und Auswertung
export const uhrNamen=Object.keys(P.uhren);
export function neueUhr(name='5+3'){const[m,i]=P.uhren[name];return{name,rest:{w:m*6e4,b:m*6e4},inc:i*1e3,am:'w',seit:null,zuege:{w:0,b:0}}}
export const uhrStart=(u,jetzt)=>{u.seit=jetzt;return u};
// Spieler am Zug hat gezogen: Zeit abziehen, Zuschlag, Uhr wechseln. Vor dem ersten eigenen Zug läuft keine Zeit.
export function uhrZug(u,jetzt){const f=u.am,v=u.zuege[f]==0||u.seit==null?0:jetzt-u.seit;u.rest[f]=Math.max(0,u.rest[f]-v);const verloren=u.rest[f]<=0&&v>0;if(u.zuege[f]>0&&!verloren)u.rest[f]+=u.inc;u.zuege[f]++;u.am=f=='w'?'b':'w';u.seit=jetzt;return{farbe:f,sek:v/1e3,rest:u.rest[f]/1e3,verloren}}
export function uhrStand(u,jetzt){const r={...u.rest};if(u.seit!=null&&u.zuege[u.am]>0)r[u.am]=Math.max(0,r[u.am]-(jetzt-u.seit));return{w:r.w/1e3,b:r.b/1e3,verloren:r.w<=0?'w':r.b<=0?'b':null}}
// partie: {seite, uhr, ergebnis, zuege:[{san,farbe,fen (vor dem Zug),sek,rest (Sekunden nach dem Zug),verlust (cp, optional),cpVor (optional)}]}
export function auswerten(partie){const mein=partie.zuege.filter(z=>z.farbe==partie.seite),bewertet=mein.filter(z=>z.verlust!=null),
 einst=bewertet.filter(z=>z.verlust>=200&&(z.cpVor==null||z.cpVor>-300)),nr=z=>mein.indexOf(z)+1,sek=mein.reduce((a,z)=>a+(z.sek||0),0),m20=mein.slice(0,20);
 const fehler=[...einst].sort((a,b)=>b.verlust-a.verlust).slice(0,3).map(z=>({nr:nr(z),fen:z.fen,san:z.san,verlust:z.verlust,sek:z.sek,rest:z.rest}));
 return{zuege:mein.length,zeitverbrauch:Math.round(sek),mittelProZug:mein.length?Math.round(sek/mein.length*10)/10:0,einsteller:einst.length,einstellerZuege:einst.map(nr),
  schnellschuesse:einst.filter(z=>z.sek!=null&&z.sek<3).length,zeitnotFehler:einst.filter(z=>z.rest!=null&&z.rest<20).length,
  z20:mein.length>=20?Math.round(m20.reduce((a,z)=>a+(z.sek||0),0)):null,restBeiZug20:mein.length>=20?mein[19].rest??null:null,fehler,ergebnis:partie.ergebnis||null,uhr:partie.uhr||null}}
// Auswertung ins Protokoll, Fehler als fällige Fehlerkarten. Rückgabe: Auswertung mit `karten` (zum Üben nach der Partie).
export function ernstfallAbschluss(stand,partie,{jetzt=Date.now()}={}){const a=auswerten(partie),heute=tag(jetzt),karten=[];
 for(const f of a.fehler){const k=fehlerKarte(f.fen,f.san),c=stand.karten[k.id]??={typ:'fehler',fen:f.fen,san:f.san,s:.4,d:6,n:0,x:0,l:heute};c.f=heute;if(c.n)c.x=(c.x||0)+1;delete c.fertig;karten.push(k)}
 stand.pt.push({t:jetzt,einst:a.einsteller,zuege:a.zuege,z20:a.z20,uhr:a.uhr,verbrauch:a.zeitverbrauch,schnell:a.schnellschuesse,zeitnot:a.zeitnotFehler});
 log(stand,{t:jetzt,k:'p',e:a.einsteller,z:a.zuege,u:a.uhr});return{...a,karten}}

// ---------- 6. Migration: alter Spielstand S der App -> Karten, ohne Verlust
export function migriere(S,kat,{jetzt=Date.now()}={}){const st=neuerStand(),heute=tag(jetzt),IV=[1,1,3,7,16,35,80],IM=[1,3,10,30,90],T=ms=>ms?tag(ms):heute;
 for(const L of kat.lessons){const s=S.les?.[L.id];if(!s?.n)continue;const iv=IV[Math.min(6,s.lvl||0)],f=T(s.next);st.lek[L.id]={n:s.n,t:f-iv};
  for(const k of kat.lek.get(L.id)||[]){const c=st.karten[k.id];const n={typ:'zug',s:iv,d:s.err>1?6.5:5,f,l:f-iv,n:s.n,x:0};
   if(c){c.s=Math.min(c.s,n.s);c.f=Math.min(c.f,n.f);c.n=Math.max(c.n,n.n)}else st.karten[k.id]=n}}
 for(const e of kat.nach.endspiel){const s=S.les?.['e-'+e.eid];if(!s?.n)continue;const iv=IV[Math.min(6,s.lvl||0)],f=T(s.next);st.karten[e.id]={typ:'endspiel',s:iv,d:5,f,l:f-iv,n:s.n,x:0}}
 for(const x of S.mist||[]){const k=fehlerKarte(x.fen,x.san),lv=x.lvl||0,fertig=lv>=5,iv=fertig?120:IM[Math.min(4,lv)],f=T(x.next);st.karten[k.id]={typ:'fehler',fen:x.fen,san:x.san,...(x.best?{best:x.best}:{}),...(x.mo?{motiv:x.mo}:{}),s:iv,d:6,f:fertig?1e9:f,l:f-iv,n:lv,x:0,...(fertig?{fertig:true}:{})}}
 st.g=(S.seen||[]).map(i=>'t|'+i).slice(-P.seenMax);st.th=JSON.parse(JSON.stringify(S.th||{}));st.r=S.r??null;
 if(S.ju)st.alt.sicher=[...S.ju];
 for(const [t,bad,n] of S.gb||[])st.pt.push({t,einst:bad,zuege:n,z20:null,uhr:null,verbrauch:null,alt:1});
 st.migriert=jetzt;return st}
export function ladeOderMigriere(S,kat,{storage=globalThis.localStorage,jetzt=Date.now()}={}){let st=laden(storage);if(!st){st=migriere(S,kat,{jetzt});speichern(st,storage)}return st}

// ---------- Blickschule im Tagesplan (BE.1, Ablauf in app.js, Regeln in blickschule.js und docs/blickschule.md)
// SEK: Länge des Schritts in „Heute“ (etwa drei Aufgaben der Form G oder eine Folge und zwei Aufgaben). JE_RUNDE: so viele
// Aufgaben spielt der Schritt. KOMP: Die Blickschule übt drohung und sicherheit (SCHRITT_KOMPETENZ), darum kommt sie in
// den Tagesplan, wenn die Empfehlung an einer dieser beiden arbeitet. GESEHEN: Länge der Liste in blickLog().
export const BLICK={SEK:180,JE_RUNDE:3,KOMP:['drohung','sicherheit'],GESEHEN:2000};
// Schritt der Blickschule hinter den letzten Kurschritt für drohung oder sicherheit; nichts, wenn alle Stufen bestanden sind.
// Die Zeit kommt aus den Formen dieser Kompetenzen (die längste zuerst, jede behält EMPF.MIN_SEK), damit die Kur ihren Anteil
// an der Einheit (EMPF.ANTEIL) nicht überschreitet; bleibt weniger als EMPF.MIN_SEK übrig, kein Schritt.
export function blickSchritt(schritte,{fertig=false}={}){const i=schritte.findLastIndex(s=>BLICK.KOMP.includes(s.komp));if(fertig||i<0)return schritte;
 const l=schritte.map(s=>({...s})),geber=l.filter(s=>BLICK.KOMP.includes(s.komp)&&s.form!='regel').sort((a,b)=>b.sek-a.sek);let sek=0;
 for(const s of geber){const g=Math.max(0,Math.min(BLICK.SEK-sek,s.sek-EMPF.MIN_SEK));s.sek-=g;sek+=g}
 if(sek<EMPF.MIN_SEK)return schritte;
 return[...l.slice(0,i+1),{id:'k|blick',t:'Blickschule',d:'Vier Fragen nach jedem Zug des Gegners',x:['blick'],sek,komp:l[i].komp},...l.slice(i+1)]}
// Erklärung zum eigenen Zug u (UCI) in Schritt 4 und Form F, aus den festen Sätzen der Blickschule. Rückgabe {fehler, zug, antwort,
// zeig, saetze:[[baustein, p, fen]]} oder null (kein Wert). Bezug wie kandidat(): Gab es eine Chance (Schritt 3), misst der Verlust
// gegen den zweitbesten Zug, denn die verpasste Chance erklärt der Satz zur Chance; die Antwort des Gegners zeigt die App nur,
// wenn der Zug auch danach mindestens K.FEHLER_CP verliert. Matt nur, wenn der eigene Zug selbst ins Matt führt.
export function blickRueck(A,u){const k=Bs.kontrolle(A.fen,A.wert,u);if(!k||k.fehler==null)return null;const x=Bs.zug(A.fen,u),K=Bs.K;
 const r=Object.entries(A.wert.z).sort((a,b)=>b[1][0]-a[1][0]),v=A.wert.z[k.uci][0],ch=A.schritte[3].chance,cp=n=>Math.round(n/100),o=[];
 if(!k.fehler){o.push([x.after&&new Chess(x.after).moves({verbose:true}).some(m=>m.captured||/[+#]/.test(m.san))?'sicher':'sicher_nichts',{},x.after]);return{fehler:false,zug:k.uci,antwort:null,zeig:null,saetze:o}}
 const ref=ch?r[1][1][0]:r[0][1][0],verlust=ref-v,besser=ch?ch.uci:r[0][0];let antwort=null;
 if(verlust>=K.FEHLER_CP&&k.antwort){const y=Bs.zug(x.after,k.antwort.uci);antwort=k.antwort.uci;o.push(['antwort',{zug:antwort},x.after]);
  if(y.captured)o.push(['antwort_schlag',{dein:y.flags.includes('e')?y.to[0]+y.from[1]:y.to},x.after]);
  if(y.san.endsWith('#'))o.push(['antwort_matt',{},x.after]);else if(y.san.endsWith('+'))o.push(['antwort_schach',{},x.after]);
  if(v<=-K.MATT_CP)o.push(['verlust_matt',{},x.after]);else if(verlust<K.MATT_CP)o.push(['verlust',{n:cp(verlust)},x.after])}
 o.push(['besser',{zug:besser},A.fen]);
 if(ch&&k.uci!=ch.uci)o.push(r[1][1][0]<=-K.MATT_CP?['vorsprung_matt',{},A.fen]:['vorsprung',{n:cp(r[0][1][0]-r[1][1][0])},A.fen]);
 return{fehler:true,zug:k.uci,antwort,zeig:besser,saetze:o}}
// Ergebnis merken: nur der erste Versuch je Aufgabe und Stufe zählt (bestehen() in blickschule.js), darum nur er.
// liste: [{id, k, s, richtig}] in zeitlicher Folge. Rückgabe true, wenn es der erste Versuch war.
export function blickMerke(liste,e){if(!e||liste.some(x=>x.id==e.id&&x.s==e.s))return false;liste.push({id:e.id,k:e.k,s:e.s,richtig:!!e.richtig});return true}
// Ergebnis ins Antwortprotokoll (BE.6): je Kompetenz eine Antwort aus kompetenzAntworten() mit kp, die Sekunden geteilt.
// Erste Begegnung (e) je Antwort-id, nicht je Aufgabe: Form F liefert nur eine Kompetenz, Form G danach beide; sonst
// zählte die zweite nie im Übungskanal. gesehen: ids mit e, dauerhaft (das Protokoll ist gekürzt), höchstens BLICK.GESEHEN.
// neu=false: die Aufgabe lief schon (eigener Fehler in S.bf), dann keine erste Begegnung, die ids kommen nach gesehen.
export function blickLog(stand,gesehen,e,sek,{jetzt=Date.now(),neu:auch=true}={}){const l=Bs.kompetenzAntworten(e,jetzt);
 for(const x of l){const neu=auch&&!gesehen.includes(x.id);if(!auch&&!gesehen.includes(x.id))gesehen.push(x.id);if(neu)gesehen.push(x.id);log(stand,{t:x.t,k:'a',y:'blick',id:x.id,o:x.o,s:Math.round(sek/l.length*10)/10,kp:x.kp,...(neu?{e:1}:{})})}
 if(gesehen.length>BLICK.GESEHEN)gesehen.splice(0,gesehen.length-BLICK.GESEHEN);return l}
// Erstbefüllung von gesehen aus dem alten Stand: erste Antworten im Protokoll und alle Kompetenzen der Aufgaben, die schon
// einen Versuch haben (liste wie blickMerke), damit eine Wiederholung nach dem Kürzen nicht als erste Begegnung gilt.
export const blickGesehen=(stand,liste)=>[...new Set([...ersteAntworten(stand).filter(e=>e.y=='blick').map(e=>e.id),...liste.flatMap(x=>BLICK.KOMP.map(k=>`bs:${x.id}:${k}`))])];
// Nächste Aufgabe auf Stufe s: zufällig unter den noch nicht versuchten (so bleiben die Klassen ausgeglichen und die Reihenfolge
// verrät keine Klasse), sonst zufällig unter allen (zählt dann nicht mehr).
export function blickWahl(aufgaben,liste,s,{rng=Math.random}={}){const da=new Set(liste.filter(x=>x.s==s).map(x=>x.id)),neu=aufgaben.filter(a=>!da.has(a.id));
 return(neu.length?rnd(rng,neu):rnd(rng,aufgaben))||null}
// Nächste Folge zum Zuschauen: die Klassen im Wechsel, zuerst die noch nicht gesehenen, sonst die am längsten nicht gesehene.
// folgen: FOLGEN aus blickschule.js, gesehen: ids, zuletzt gesehen hinten.
export function blickFolge(folgen,gesehen){const ks=Object.keys(folgen),n=Math.max(...ks.map(k=>folgen[k].length)),l=[];
 for(let i=0;i<n;i++)for(const k of ks)if(folgen[k][i])l.push(folgen[k][i]);
 return l.find(id=>!gesehen.includes(id))||l.slice().sort((a,b)=>gesehen.indexOf(a)-gesehen.indexOf(b))[0]||null}

// ---------- Eigene Fehler „Drohung übersehen“ in der geführten Routine (BE.2, Ablauf in app.js)
// Ein Fehlereintrag aus partien.js kennt nur die Stellung vor dem eigenen Fehlzug (fen), den Zug (san), die Partie (id) und
// den wievielten eigenen Zug (zug). Den letzten Gegnerzug liefert die Partie g ({id, me, mv}): Die Züge werden nachgespielt,
// bis die Stellung vor einem eigenen Zug gleich fen ist. Rückgabe eine Aufgabe wie in blickschule.json ({id, fen, zug, k})
// mit fen VOR seinem Zug und k null (keine Klasse: zählt nicht für die Stufen), dazu san des eigenen Fehlzugs; null, wenn
// der Fehler im ersten Zug der Partie liegt oder die Stellung in der Partie nicht vorkommt.
export function fehlerAufgabe(e,g){if(!e?.fen||!g?.mv||e.id!=g.id)return null;const c=new Chess();
 for(const s of g.mv.split(' ')){try{c.move(s)}catch{return null}}const v=c.history({verbose:true});
 const i=v.findIndex(m=>m.before==e.fen&&m.color==g.me);if(i<1)return null;
 return{id:'bf:'+g.id+':'+(e.zug??i),fen:v[i-1].before,zug:v[i-1].san,k:null,san:e.san}}
// Wert wie in tools/blickschule.mjs aus Stockfish-Linien ([{cp, pv:[uci]}], Matt ±10000): r die Linien der Stellung nach
// seinem Zug (Sicht des Lernenden, MultiPV über alle Züge), f nach dem Passen des Lernenden (Sicht des Gegners, MultiPV 3;
// im Schach leer), s nach dem besten Zug und einem Passen des Gegners (Sicht des Lernenden; nur bei stillem bestem Zug,
// sonst leer). Ohne Tiefe t: der Browser rechnet mit fester Knotenzahl. null ohne Linien.
export function fehlerWert(r,f=[],s=[]){if(!r?.length||!r[0].pv?.length)return null;const e=r[0].cp,z={};
 for(const x of r)if(x.pv?.[0]&&!z[x.pv[0]])z[x.pv[0]]=x.pv[1]?[x.cp,x.pv[1]]:[x.cp];
 const w=f.length?{e,fz:e+f[0].cp,dz:f.filter(x=>e+x.cp>=Bs.K.DROHT_CP).map(x=>x.pv[0]),z}:{e,fz:null,dz:[],z};
 if(s.length)w.st=s[0].cp-e;return w}
// Aus Aufgabe und Wert die geführte Routine ({A, F} für bsGefuehrt) oder null, wenn die Stellung nicht passt: Schritt 2 muss
// eine Drohung (oder ein Schach) erwarten, sonst widerspräche die Routine der Fehlerart; jeder Zug des Lernenden braucht
// einen Wert, sonst lehnt Schritt 4 ihn ab; der Zug aus der Partie (san) muss auch nach dieser Rechnung ein Fehler sein, sonst
// hieße die Rückmeldung danach „sicher“; und die Folge mit den Erklärungen muss sich bauen lassen.
export function fehlerFuehrung(a,wert){if(!a||!wert)return null;let A,F;try{A=Bs.aufgabe(a,wert);F=Bs.folge(a,wert)}catch{return null}
 const M=new Chess(A.fen).moves({verbose:true});if(M.length<2||!A.schritte[2].droht||M.some(m=>!wert.z[Bs.uci(m)]))return null;
 if(a.san&&!Bs.kontrolle(A.fen,wert,a.san)?.fehler)return null;
 return{A,F}}
// Nächster eigener Fehler der Art drohung: der erste noch nicht gesehene (die Liste kommt neueste zuerst), sonst der am längsten
// nicht gesehene. gesehen: fen, zuletzt gesehen hinten.
export function fehlerWahl(fehler,gesehen){const l=fehler.filter(x=>x.art=='drohung');
 return l.find(x=>!gesehen.includes(x.fen))||l.slice().sort((a,b)=>gesehen.indexOf(a.fen)-gesehen.indexOf(b.fen))[0]||null}
// BE.3 Begleiter (begleiter.js, PLAN.md 13.3): was der Coach nach einem Gegnerzug sagt. e = Bg.eintrag(), stufe = S.help
// (0 Begleiten, 1 Anstoßen, 2 Still), darf = Bg.darf (nur gegen den Coach). zug:false im Sparring, das selbst nach dem Zug fragt (dann auch ohne Frage).
// gesagt: Gegnerplan und Pläne einmal je Partie. Ohne Eintrag null: der Coach schweigt. Rückgabe {saetze:[{k, t}], ausserhalb}.
const BG_NOM={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'},BG_ART={p:'deinen Bauern',n:'deinen Springer',b:'deinen Läufer',r:'deinen Turm',q:'deine Dame',k:'deinen König'};
export function bgBaustein(fen,b,de=s=>s){const c=new Chess(fen),p=c.turn()=='w'?'…':'',st=q=>c.get(q)||{},nom=q=>`${st(q).type=='q'?'Die':'Der'} ${BG_NOM[st(q).type]} ${q}`;
 if(b.t=='a')return st(b.z).type=='k'?`${nom(b.f)} gibt Schach.`:`${nom(b.f)} greift ${BG_ART[st(b.z).type]} ${b.z} an.`;
 if(b.t=='o')return[1,2,3,4,5,6,7,8].some(r=>st(b.l+r).type=='p'&&st(b.l+r).color==c.turn())?`${c.turn()=='w'?'Schwarz':'Weiß'} hat jetzt die halboffene ${b.l}-Linie.`:`Die ${b.l}-Linie ist jetzt offen.`;
 if(b.t=='f')return`${nom(b.f)} sieht jetzt weiter.`;
 if(b.t=='v')return b.z=='O-O'?'Das bereitet die kurze Rochade vor.':b.z=='O-O-O'?'Das bereitet die lange Rochade vor.':`Das bereitet ${p}${de(b.z)} vor.`;
 return null}
export function begleitung(e,{stufe=0,modus='coach',darf=()=>false,de=s=>s,zug=true,gesagt=new Set}={}){
 if(!e||stufe>=2||!darf(modus))return null;const o=[],p=new Chess(e.fen).turn()=='w'?'…':'',neu=t=>t&&!gesagt.has(t)&&gesagt.add(t),er=e.erkennen.map(b=>bgBaustein(e.fen,b,de)).filter(Boolean);
 if(stufe==1){if(er.length)o.push({k:'erkennen',t:er.join(' ')});if(zug)o.push({k:'frage',t:'Was ist dein Zug?'});return o.length?{saetze:o,ausserhalb:e.ausserhalb}:null}
 if(e.ueblich&&e.gespielt&&e.ueblich.m!=e.gespielt)o.push({k:'ueblich',t:`Meist kommt hier ${p}${de(e.ueblich.m)} (${Math.round(e.ueblich.a*100)} %).`});
 if(er.length)o.push({k:'erkennen',t:er.join(' ')});
 if(e.droht)o.push({k:'droht',t:`Ohne Gegenwehr droht ${p}${de(e.droht.z[0])}. Das kostet etwa ${(e.droht.cp/100).toFixed(1).replace('.',',')} Bauern.`});
 if(neu(e.gegnerplan))o.push({k:'gegnerplan',t:e.gegnerplan});
 if(zug){o.push({k:'zug',t:e.ausserhalb?`Das steht nicht in deinem Repertoire. Gut ist hier ${de(e.zug)}.`:e.luecke?`Diese Linie kennst du noch nicht. Im Repertoire folgt ${de(e.zug)}.`:`Im Repertoire folgt ${de(e.zug)}.`});
  for(const p of e.plaene)if(neu(p.t))o.push({k:'plan',t:p.t})}
 return o.length?{saetze:o,ausserhalb:e.ausserhalb}:null}
// ---------- BE.4 Nachbesprechung eigener Londoner Partien (begleiter.js nachbesprechung, Ablauf in app.js). epd = Bg.epd,
// damit Zugumstellungen dieselbe Stellung treffen wie im Begleiter. „Du spielst hier meist …“ nur ab MEIST_MIN Partien und
// nur, wenn ein Zug allein vorn liegt.
export const NACH={MEIST_MIN:3,MAX:30};
const nz=s=>String(s).replace(/[+#!?]/g,'');
// Eigene Partie im Aufbau (aufbau.eigen bis Halbzug aufbau.bis, erster eigener Zug = aufbau.eigen[0])
export function londoner(sans,aufbau){const w=aufbau.farbe=='weiss'?0:1,e=sans.slice(0,aufbau.bis).filter((_,i)=>i%2==w).map(nz);return e[0]==aufbau.eigen[0]&&aufbau.eigen.every(m=>e.includes(m))}
// Eigene Züge je Stellung (Weiß, bis Halbzug bis) aus den eigenen Partien: Map epd → {san: Zahl}
export function eigeneZuegeJe(partien,{epd,bis=16,aufbau=null}={}){const Z=new Map;
 for(const g of partien){if(g?.me!='w'||g.v&&g.v!='standard'||!g.mv)continue;const sans=g.mv.split(' ');if(aufbau&&!londoner(sans,aufbau))continue;const c=new Chess;
  for(let i=0;i<Math.min(bis,sans.length);i++){const vor=c.turn()=='w'?epd(c.fen()):null;let m;try{m=c.move(sans[i])}catch{break}
   if(vor){const z=Z.get(vor)||{};z[m.san]=(z[m.san]|0)+1;Z.set(vor,z)}}}
 return Z}
// Häufigster eigener Zug in einer Stellung: {m, n, von} oder null
export function meist(Z,key){const z=Z.get(key);if(!z)return null;const l=Object.entries(z).sort((a,b)=>b[1]-a[1]),von=l.reduce((s,x)=>s+x[1],0);
 return von<NACH.MEIST_MIN||l[1]&&l[1][1]==l[0][1]?null:{m:l[0][0],n:l[0][1],von}}
// Schritte der Nachbesprechung aus r = Bg.nachbesprechung(G, sans): der erste Abzweig des Gegners, die Stelle, an der er den
// Baum verließ (falls später), und die erste eigene Abweichung. imRegion(id) = Knoten in der Region des Begleiters
// (G.region.has): dann zählen nur Abzweige aus der Region, nicht schon 1…Sf6 vor dem Aufbau. Je Schritt die Stellung, in der du am Zug warst:
// {ply, fen, last, pfeil (Zug des Repertoires oder null), saetze:[{k, t}]}. Zug des Repertoires nach dem Abzweig: Eintrag des
// Begleiters, sonst der Baumzug (soll). Nichts zu sagen: [].
export function nachSchritte(r,sans,{Z=new Map,epd=f=>f,de=s=>s,imRegion=null}={}){if(!r)return[];const e=r.eigen;
 const A=imRegion?r.abzweige.filter(a=>imRegion(r.schritte[a.ply-1]?.von)):r.abzweige,ab=A.slice(0,1);
 const raus=A.find(a=>a.art=='ausserhalb'||a.art=='luecke');if(raus&&raus!=A[0])ab.push(raus);
 const bis=Math.max(e?.ply||0,...ab.map(a=>a.ply+1)),c=new Chess,F=[c.fen()],M=[null];
 for(let i=0;i<bis&&i<sans.length;i++){try{M.push(c.move(sans[i]))}catch{break}F.push(c.fen())}
 const pf=(fen,san)=>{if(!san)return null;try{const m=new Chess(fen).move(san);return{from:m.from,to:m.to}}catch{return null}},la=m=>m?{from:m.from,to:m.to}:null;
 const Im=k=>`Im ${Math.ceil(k/2)}. Zug`,pr=x=>Math.round(x*100)+' %',out=[];
 const mein=k=>{const san=M[k]?.san,m=F[k-1]&&san?meist(Z,epd(F[k-1])):null;return m?{k:'meist',t:`Du spielst hier meist ${de(m.m)} (${m.n} von ${m.von} Partien).`}:null};
 const eig=()=>({k:'eigen',t:`${Im(e.ply)} hast du ${de(e.gespielt)} gespielt. Im Repertoire steht ${de(e.soll)}.`});
 for(const a of ab){const k=a.ply+1;if(!F[a.ply])continue;const zug=a.eintrag?.zug||r.schritte.find(s=>s.ply==k&&s.seite=='eigen')?.soll||null,hier=e?.ply==k,o=[];
  o.push({k:'abzweig',t:`${Im(a.ply)} spielte Schwarz …${de(a.gespielt)}${a.anteil!=null?` (${pr(a.anteil)})`:''}. Meist kommt hier …${de(a.ueblich.m)} (${pr(a.ueblich.a)}).`});
  if(a.art=='ausserhalb')o.push({k:'raus',t:'Damit verließ die Partie dein Repertoire.'});else if(a.art=='luecke')o.push({k:'raus',t:'Diese Linie kennst du noch nicht.'});
  if(hier)o.push(eig());else if(zug){const g=M[k]?.san;o.push({k:'zug',t:`Im Repertoire folgt ${de(zug)}.${!g?'':nz(g)==nz(zug)?' So hast du auch gespielt.':` Du hast ${de(g)} gespielt.`}`})}
  const m=mein(k);if(m)o.push(m);
  out.push({ply:k,fen:F[a.ply],last:la(M[a.ply]),pfeil:pf(F[a.ply],hier?e.soll:zug),saetze:o})}
 if(e&&!out.some(s=>s.ply==e.ply)&&F[e.ply-1]){const o=[eig()],m=mein(e.ply);if(m)o.push(m);out.push({ply:e.ply,fen:F[e.ply-1],last:la(M[e.ply-1]),pfeil:pf(F[e.ply-1],e.soll),saetze:o})}
 return out.sort((x,y)=>x.ply-y.ply)}
