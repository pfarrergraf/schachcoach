import * as Zu from './zugang.js';
import * as Ki from './kinder/ansicht.js';
import * as Pr from './profil.js';import * as Ln from './lernen.js';import * as Kt from './kette.js';import * as Bm from './baum.js';import * as Fo from './folgen.js';import * as Kp from './kapitel.js';import * as Bs from './blickschule.js';import * as Bg from './begleiter.js';import * as Wl from './widerlegung.js';import * as Fr from './faustregeln.js';
import * as Li from './lichess.js';import * as Pa from './partien.js';import * as Pl from './plan.js';import {verdichte,quote,regel,deName,denkName,kompetenzStand,kompetenzHtml,kurPlan,kurVerlauf,kurVerlaufHtml,mitProfil} from './meine.js';import {kompetenzenFehler,ladeModell as kmLade,AKTIV,KOMPETENZEN} from './kompetenz.js';import {REGELN,ziehe,werte,mitPruefung,mitAntwort,paar,MIT_PAAREN} from './transfer.js';import {ART} from './muster.js';import {MATTS,zufall,reicht} from './matt.js';
import {Chess} from './chess.js';import {Board,tick,opt as BO} from './board.js';import {analyse as rechne,warm} from './engine.js';
import * as V from './voice.js';import {repertoire,endgame,pieces,planKeys,endKeys,critical,tipKey,summary} from './coach.js';import {satz,URSACHE_FRAGE,BE,KARTE} from './saetze.js';import {SELBST,selbst as selbstAuskunft,auskunftGilt} from './diagnose.js';import {ENDSPIELE} from './endspiele.js';
import * as Vt from './vertiefung.js';import * as Vl from './vertiefung-lauf.js';
import {LESSONS,PATH,REP} from './lessons.js';import * as Vr from './varianten.js';import {de,principle,line as pvLine,mv,THEME,NAME} from './explain.js';
import * as Zg from './zeigen.js';import {FOLGEN_VON,folgenNachArt} from './vorrat.js';
import * as Co from './coachpartie.js';import {fallenLauf,coachLauf,coachKnopf,mitVorrat} from './coachpartie-lauf.js';
import * as Md from './mitdenken-lauf.js';import * as Mk from './mitdenken.js';const MDO={sage:t=>say(t),melde:t=>say(t,'stat',null)};   // MA.3 Laut mitdenken: Einladung und Meldungen in der Coach-Zeile
const $=s=>document.querySelector(s),key=f=>f.split(' ').slice(0,4).join(' '),wait=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),today=()=>ymd(new Date()),rnd=a=>a[Math.random()*a.length|0];
const DAY=864e5,datum=()=>{const d=new Date();return`${['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'][d.getDay()]}, ${d.getDate()}. ${['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][d.getMonth()]}`.toUpperCase()};let K=null,LZ=null,PC=null,LP=null,IDX=null;
let run=0,alive=()=>true,halt=null;class Stop extends Error{}const sonst=x=>e=>{if(e instanceof Stop)throw e;return x};addEventListener('unhandledrejection',e=>{if(e.reason instanceof Stop)e.preventDefault()});
// ---------- Speicher
const KEY=Zu.sk('schachcoach1'),S=Object.assign({r:1400,hist:[],les:{},th:{},seen:[],mist:[],days:{},voice:false,rate:1,help:0,mins:15,lvl:1400,fav:{},user:''},read());
S.since??=today();
function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}}
function save(){PC=null;LZ&&Ln.speichern(LZ);S.seen=S.seen.slice(-3000);S.hist=S.hist.slice(-1500);S.mist=S.mist.slice(-400);const e=$('#spf');try{localStorage.setItem(KEY,JSON.stringify(S));e?.remove()}catch{if(!e)speicherVoll()}}
// Schlägt das Speichern fehl (Speicher des Browsers voll), sieht man das, statt dass Fortschritt unbemerkt verloren geht
function speicherVoll(){const e=document.createElement('p');e.id='spf';e.setAttribute('role','alert');e.textContent='Dein Fortschritt lässt sich gerade nicht speichern, der Speicher des Browsers ist voll. Nimm ihn unter Fortschritt als Code mit oder gib im Browser Speicher frei.';e.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:50;margin:0;padding:12px 16px;border-radius:12px;background:var(--card);color:var(--label);box-shadow:var(--shadow);font-size:15px';document.body.append(e)}
const bump=k=>{const x=S.px??={};x[k]=(x[k]||0)+1};
function done(k){const d=S.days[today()]??={};d[k]=(d[k]||0)+1;save()}
// ---------- Daten
const load=f=>fetch(f).then(r=>r.ok?r.json():Promise.reject(f));const D={};
const need=async(n,f,empty)=>{const a=alive,v=D[n]??(await load(f).catch(()=>null));a();if(v)D[n]=v;return v||empty};
const analyse=async(...x)=>{const a=alive;let r;try{r=await rechne(...x)}catch(e){a();throw e}a();return r};
const book=()=>need('book','book.json',{}),opens=()=>need('opens','openings.json',{}),puz=()=>need('puz','puzzles.json',[]),human=()=>need('human','human.json',{}),traps=()=>need('traps','traps.json',[]),elite=()=>need('elite','elite.json',{});
// ---------- Lernmodul (lernen.js): Katalog erst nach dem ersten Bild bauen, Zugkarten im Zwischenspeicher
const lade=(n,f,e)=>D[n]?Promise.resolve(D[n]):load(f).then(v=>D[n]=v,()=>e);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)+s.length};
const frei=()=>Promise.race([new Promise(r=>requestAnimationFrame(()=>setTimeout(r,20))),wait(400)]);
async function zugCache(){try{const c=await caches.open('sc-katalog'),u='zugkarten-v2-'+hash(JSON.stringify(LESSONS))+'.json',r=await c.match(u);return{k:r?await r.json():null,c,u}}catch{return{k:null}}}
function lernen(){return LP??=(async()=>{const q=Promise.all([lade('puz','puzzles.json',[]),lade('book','book.json',{}),lade('human','human.json',{}),lade('linien','linien.json',null),lade('warum','warum.json',null)]);await frei();const[P,Bk,H,Li0]=await q,z=await zugCache();
 K=Ln.katalog({lessons:LESSONS,pfad:PATH,puzzles:P,book:Bk,human:H,endspiele:ENDSPIELE,zug:z.k});
 if(!z.k&&z.c){const zs=JSON.stringify(K.nach.zug);z.c.keys().then(a=>Promise.all(a.map(x=>z.c.delete(x)))).then(()=>z.c.put(z.u,new Response(zs))).catch(()=>{})}
 LZ=Ln.ladeOderMigriere(S,K);profilKarten();fuelle();
 await lade('vt','vertiefung.json',null).then(d=>d&&Vl.registriere(K,d,LZ)).catch(()=>{});   // VT.5: geübte Fragen der Vertiefung als Zugkarten
 if(Li0){IDX=Kt.index(Li0);Kt.registriere(K,IDX,{systeme:IDX.daten.systeme.filter(x=>inRep(x.gruppe)||x.linien.some(l=>LZ.kette?.l?.[l.id])).map(x=>x.id)})}performance.mark('sc-plan');return LZ})().catch(e=>{LP=null;throw e})}
// Fehlstellungen des PC-Profils kommen direkt als Fehlerkarten in den Planer (be-q1), nicht mehr über S.mist. alt: bisheriges Profil bei einer Übernahme.
// Früher nach S.mist kopierte Einträge (pf) fallen dort weg; erst nach ladeOderMigriere, das ein altes S.mist noch einmal liest. Rückgabe: Zahl neuer Karten
// Nach einer Übernahme: erst das Fehlertraining laden, sonst ginge alt verloren und Karten des alten Profils blieben; offline null
const pcKarten=async alt=>{await lernen().catch(()=>{});const n=LZ?profilKarten(alt):null;save();return n};
function profilKarten(alt){const m=S.mist.length;S.mist=S.mist.filter(x=>!x.pf);let n=Ln.profilAbgleich(LZ,Pr.profil(),alt,{eigen:new Set(S.mist.map(x=>key(x.fen)))});for(const s of Mk.uebStellen(Mk.denken(Pr.profil())))if(Ln.fehlerHinzu(LZ,s.fen,s.zug,{art:Mk.URSACHEN[s.ursache].art}).neu)n++;if(n||m!=S.mist.length)save();return n}
// ---------- Bühne
const B=new Board($('#board')),fin=on=>$('#stage').classList.toggle('fin',on);
// VT.3 (vertiefung.js): Name der Eröffnung beim ersten Erreichen als Zeile über dem Text, einmal gesprochen; Antippen öffnet die Karte
let VTN=null;const vtEl=document.createElement('button');vtEl.id='vtname';vtEl.hidden=true;$('#title').after(vtEl);// CO.10: der Name steht in der Kopfzeile statt über dem Verlauf
const vtAn=()=>{VTN={run,schon:new Set};vtEl.hidden=true;opens().catch(()=>{})};
{const set=B.set;B.set=function(fen,o){set.call(this,fen,o);if(VTN?.run!==run)return vtEl.hidden=true;if(VTL)return;const N=Vt.nameNeu(D.opens,fen,VTN.schon);if(!N)return;VTN.schon.add(Vt.nameText(N));const t=Vt.satzName(N),last=o?.last,seite=this.side;
 vtEl.textContent=Vt.nameText(N);vtEl.title=t+' Antippen: mehr dazu';vtEl.hidden=false;if((S.vmode??2)>=1)queueMicrotask(()=>V.talk(t));
 vtEl.onclick=()=>Promise.all([need('vt','vertiefung.json',{}),human(),need('absicht','absicht.json',null)]).then(([d,H,A])=>{const k=Vt.karte(d,D.opens,H,fen,{last,seite,absicht:Co.absichtSatz(A,fen,seite)});const E=!VTL&&($('#stage').classList.contains('fin')||B.can)?Vt.eintragZu(d,fen,seite)?.[1]:null;sheet(esc(k.titel),()=>k.zeilen.map(z=>`<p class="vt-z${z.stumm?' soft':''}">${esc(de(z.t))}</p>`).join('')+(E?'<button class="vt-mehr" data-vtm>Möchtest du mehr wissen?</button>':''),b=>{const x=b.querySelector('[data-vtm]');if(x)x.onclick=()=>{b.closest('dialog').close();b.closest('dialog').remove();vtMehr(E)}})}).catch(()=>{})}}
// VT.4: „Möchtest du mehr wissen?“ (vertiefung-lauf.js). Stand des Ablaufs (Brett, Knöpfe, Text, Frage, Zugeingabe) wird gesichert und kommt danach zurück
// CO.10: in der Vertiefung kompakte Knopfzeilen (bis drei in einer Zeile, das Menü als rollbare Reihe, sonst 'klein'), die Nebenvarianten der Lektion ruhen
const vtArt=(l,wahl)=>l.filter(Boolean).length<=3?'paar':wahl?'reihe':'klein';let VTL=0;const vtMehr=E=>{if(VTL)return;VTL=1;$('#stage').classList.add('vtl');const g=[[...$('#acts').children],[...$('#talk').children]],k=$('#task'),kk=[k.textContent,k.className,k.hidden,k.onclick],f=B.game.fen(),sd=B.side,om=B.onmove,cn=B.can,pd=pend,id=run;Vl.mehrWissen({B,say,ask,acts:l=>acts(l.art?l:Object.assign(l,{art:vtArt(l)})),choose:l=>choose(l,vtArt(l,1)),input,pause,tick,alive,line,bar,talk:$('#talk'),hush:V.hush,quiet:V.quiet,rechne:(c=>(x,o={})=>rechner(URTEIL_BIS,c)(x,o))(new Map),coach:coQuellen,fragen:l=>{if(id===run)fragen(l)},vorschlag:(t,fn)=>id===run?vorschlag(t,fn):()=>{}},E).then(r=>{if(LZ&&K){Vl.uebergabe(LZ,K,E,r);save()}if(id!==run)return;zgFr=null;zgFrMeld();$('#acts').replaceChildren(...g[0]);$('#talk').replaceChildren(...g[1]);[k.textContent,k.className,k.hidden,k.onclick]=kk;B.set(f,{side:sd});B.onmove=om;B.can=cn;pend=pd;line('')},e=>{if(!(e instanceof Stop))console.error(e)}).finally(()=>{VTL=0;$('#stage').classList.remove('vtl')})};
// BE.36 (e): q.fens = Stellungen einer Vorrat-Folge (die späteste zuerst); ohne Eintrag zur Folge gilt der Eintrag der Stellung
const vtKnopf=q=>need('vt','vertiefung.json',{}).then(d=>{const E=Vt.fuer(d,q)[0]?.[1]||q.fens?.map(f=>Vt.eintrag(d,f)).find(Boolean);if(!E||!Vt.wege(E).length)return;const b=document.createElement('button');b.className='vt-mehr';b.textContent='Möchtest du mehr wissen?';b.onclick=()=>vtMehr(E);$('#talk').append(b)}).catch(()=>{});
function start(title,fn){const id=++run;halt=null;UEBEN=null;Vr.aus();if(!since)since=Date.now();fin(false);zgPl=null;zgFr=null;zgFrMeld();V.hush();vfAus();zgP=false;zgWeck();Md.aus();zgMehr(false);B.can=null;wert(null);ask('');line('');try{if(!history.state?.st)history.pushState({st:1},'')}catch{}alive=()=>{if(id!==run)throw new Stop};$('#page').hidden=true;$('#stage').hidden=false;$('#back').hidden=false;$('#nav').hidden=true;$('#title').textContent=title;$('#title').classList.remove('zwei');$('#kvl')?.remove();$('#talk').replaceChildren();acts([]);bar(null);warm();$('#title').focus({preventScroll:true});
 return (async()=>{try{await fn();}catch(e){if(!(e instanceof Stop)){console.error(e);ask('');say(e.message||'Da ist etwas schiefgelaufen.','trap',null);acts([['Erneut versuchen',()=>start(title,fn),1],['Zurück',()=>tab(cur)]])}}})()}
function bar(v){$('#bar').hidden=v==null;if(v!=null){$('#bar i').style.width=Math.round(v*100)+'%';$('#bar').setAttribute('aria-valuenow',Math.round(v*100))}}
// Bewertungsleiste neben dem Brett. w: Bauern-Hundertstel aus Sicht von Weiß, Matt = ±(10000-10n), null: ausblenden
function wert(w,frei){const e=$('#wert');e.classList.toggle('leer',w==null);e.hidden=w==null&&!frei;if(w==null){e.querySelector('b').textContent='';e.setAttribute('aria-label','Bewertung ausgeblendet');return}const{t,p}=Fo.leiste(w),b=e.querySelector('b'),dr=B.side=='b',we=w>=0;e.classList.toggle('dreh',dr);e.style.setProperty('--w',p+'%');b.textContent=t.replace(/^[+−]/,'');b.className=(we!=dr?'u ':'o ')+(we?'we':'sw');e.setAttribute('aria-label','Bewertung '+t)}
// t: Text im Verlauf. v: gesprochene Fassung (Standard: derselbe Text, null: stumm).
// c enthält 'task': aktuelle Aufgabe, steht fest über den Knöpfen (leerer Text räumt sie ab); sonst Verlauf in #talk
// fen (ZG.3): Stellung, auf die sich der Text bezieht (Standard: das Brett in diesem Moment); ziel (ZG.10): gesuchter Zug eines Tipps (SAN)
function say(t,c='',v=t,{fen,voll,ziel}={}){const tk=/\btask\b/.test(c);if(tk){const e=$('#task');e.hidden=!t;e.textContent=t||'';e.className=c.replace('task','').trim();e.title=t&&v?'Antippen: noch einmal hören':'';e.onclick=t&&v?()=>{if(S.voice){V.hush();V.talk(v)}}:null}if(!t)return;
 const t0=t,v0=v,kz=!tk&&zgKurz(t,v,c,fen,voll);if(kz)[t,v]=kz;
 // BE.8: Die erste Blase nach einem Zug (Grund, Gegenzug) bleibt oben im Bild und hervorgehoben; was folgt, rollt höchstens bis zu ihr
 let p=null;if(!tk){p=document.createElement('p');const k=$('#talk'),fest=ank&&ank.isConnected;p.textContent=t;if(!fest)document.querySelectorAll('#talk .now').forEach(n=>n.classList.remove('now'));p.className=(fest?'':'now ')+c;if(v){p.title='Antippen: noch einmal hören';p.onclick=()=>{if(S.voice){V.hush();V.talk(v)}}}k.append(p);if(ank===0)ank=p;while(k.children.length>14)k.firstChild.remove();k.scrollTop=Math.max(0,(ank?.isConnected?ank:p).offsetTop-10)}
 const ton=!!(v&&S.voice&&(tk||zgSpr!==alive&&(S.vmode??2)>=(/\bstat\b/.test(c)?2:1)));if(ton){V.talk(v);const n=++zgTon;V.quiet().then(()=>{if(n==zgTon){zgTon=0;zgRoll()}})}zgText(tk?$('#task'):p,t,fen,{ton,v,ziel,auto:zgSpr!==alive&&!/\bstat\b/.test(c)&&(tk?'k':true)});if(kz)zgAusf(p,t0,c,v0,fen,ziel);if(p)zgRoll(p);return p}
// ZG.2/ZG.3: Erklärungen Satz für Satz auf dem Brett vorführen (zeigen.js), für jeden Text aus say() an dieser einen Stelle.
// Von selbst nur, wenn die Einstellung es will, kein Zug aussteht, keine Uhr läuft (sonst ändert sie Zeit und Wertung) und die Übung
// nicht selbst Pfeile, Zeichen oder Hinweise zeigt; auf
// Tippen immer, dann ohne Züge, die eine ausstehende Aufgabe verraten. Texte reihen sich wie die Stimme; pause() wartet auf das Ende.
// ein erwarteter Zug (B.can), ein neuer Stand des Bretts, Antippen des Bretts, jeder Knopf, hush() und start() beenden die laufende und alle wartenden.
// Stand und Wertung der Übung bleiben unberührt (board.js zeigt nur Bilder).
let VF=null,VQ=Promise.resolve(),vfN=0,vfQ=0,zgSegN=0;const zgSt=new Map;const vfAus=()=>{vfN++;VF?.()};B.onstop=vfAus;
// ZG.8: zgP angehalten, zgSpr überspringt bis zum nächsten Schritt des Lernenden (nur in dieser Übung: alive), zgN wartende pause(),
// zgTon spricht die Stimme (Rückruf beim Verstummen), zgL/zgLetzt laufende/letzte Vorführung. zgWarte: Tempo teilt die Zeit, zgWeck beendet sie, zgHalt hält bei Pause an.
let zgP=false,zgSpr=null,zgBis=false,zgJ=null,zgN=0,zgTon=0,zgL=null,zgLetzt=null,zgD=null,zgMeld=()=>{};const zgW=new Set,zgT=ms=>ms/(S.rate||1),zgWeck=()=>{const l=[...zgW];zgW.clear();l.forEach(f=>f())};
B.onwarte=()=>{zgSpr=null;zgJ=null;zgMeld()};// wer auf einen Zug wartet (auch ohne input()), beendet das Überspringen (zgBis, zgJ: ZG.9 „Das kann ich schon“)
const zgWarte=ms=>new Promise(r=>{const f=()=>{clearTimeout(t);zgW.delete(f);r()},t=setTimeout(f,zgSpr===alive?0:zgT(ms));zgW.add(f)});
async function zgHalt(a){while(zgP&&a===alive)await new Promise(r=>zgW.add(r))}
// Befund zg-tipp/zg-sicht: die neueste Blase und der laufende Satz der Vorführung stehen ganz im Bild von #talk, auch wenn Aufgabenkasten,
// Knöpfe oder „Zeig es mir“ danach die Höhe ändern. Entscheidung zg-q1: Was Brett oder Stimme gerade zeigt, ist ganz sichtbar; läuft
// nichts mehr (Stimme verstummt: erneut rollen; Ende der Vorführung: zur neuesten Blase, auch wenn eine ältere vorgeführt wurde), gilt BE.8: nach einem Zug höchstens bis zur ersten neuen Blase (ank)
// Ein Satz im Aufgabenkasten (ZG.10, Frage) ist kein Ziel: das bisherige bleibt, sonst liefe jedes spätere zgRoll() ins Leere
let zgSicht=null;function zgRoll(el){const k=$('#talk');if(el&&!(el.closest&&!el.closest('#talk')))zgSicht=el;el=zgSicht;if(!el?.isConnected||!k?.clientHeight||el.closest&&!el.closest('#talk'))return;
 let o=0;for(let x=el;x&&x!==k;x=x.offsetParent)o+=x.offsetTop;const u=o+el.offsetHeight,h=k.clientHeight;let t=k.scrollTop;
 if(u+8>t+h)t=u+8-h;if(o-8<t)t=o-8;if(ank?.isConnected&&!zgL&&!zgTon)t=Math.min(t,ank.offsetTop-10);t=Math.max(0,Math.round(t));if(t!=k.scrollTop)k.scrollTop=t}
if(typeof ResizeObserver=='function')new ResizeObserver(()=>zgRoll()).observe($('#talk'));
const zgUhr=()=>!$('#timer').hidden||!$('#clocks').hidden;
// zeigt die Übung selbst schon Pfeile, ein Zeichen oder Hinweise, gehört ihr das Brett (der Text bleibt antippbar)
const zgEigen=()=>!!(B.pf?.length||B.bd||B.hints?.length);
// von selbst nur bei freiem Brett: geprüft beim Erscheinen und noch einmal beim Start (die Vorführung wartet in der Reihe; ein input()
// oder neuer Stand direkt nach say() kommt vor ihr und beendet sie damit nicht). Steht ein Zug aus, nur reine Marken P in der echten
// Stellung (ZG.10: Fragen und Tipps zeigen, was sie nennen; keine Züge, der erste Tipp aufs Brett beendet sie und zählt als Eingabe). Der Aufgabenkasten (auto 'k', etwa die Frage
// einer Lektion) führt nur so von selbst vor: beim Start muss ein Zug ausstehen, sonst nichts (Zeitmessung, verratene Lösung)
const zgFrei=(d,P)=>S.zv!='tippen'&&(!B._can||Zg.nurMarken(P,B.game.fen()))&&!zgUhr()&&!zgEigen()&&B.game.fen()==d.brett;
// Bezug eines Texts beim Erscheinen festhalten: Stellung, Brett, letzter Zug, Blickrichtung
const zgBezug=(t,fen,ziel)=>({t,ziel,fen:fen||B.game.fen(),brett:B.game.fen(),seite:B.side,last:B.last&&{from:B.last.from,to:B.last.to,san:B.last.san}});
const zgBilder=(d,ton)=>Zg.vorfuehrung(d.t,{...d,eingabe:B._can?{seite:B._can,fen:B.game.fen()}:null,msZeichen:62});
function zgText(el,t,fen,{ton,v,auto,ziel}){let d,R;zgD=null;try{d=zgBezug(t,fen,ziel);d.v=v;R=zgBilder(d,ton)}catch{return}if(!R.bilder.length&&!R.schritte.some(s=>s.felder.length||s.figuren.length||s.zuege.length))return;zgD=d;
 const sp=zeigText(el,R.schritte,(i,m)=>zgTipp(d,sp,i,m));const k=document.createElement('button');k.className='zm zz';k.type='button';k.textContent='Zeig es mir';k.ariaLabel='Zeig es mir';
 k.onclick=e=>{e.stopPropagation();vfAus();if(ton&&S.voice){V.hush();V.talk(v)}vorZeig(d,{sp,ton:ton&&S.voice})};el.append(' ',k);
 if(auto&&R.bilder.length&&zgFrei(d,R.bilder))vorZeig(d,{sp,ton,P:R.bilder,auto})}
// in die Reihe stellen; P: fertige Bilder (sonst beim Start neu berechnet, mit dem dann geltenden Stand der Aufgabe)
function vorZeig(d,o={}){const n=vfN;o.seit??=zgSegN;vfQ++;return VQ=VQ.then(()=>{vfQ--;return n==vfN&&vorfuehren(d,o)}).catch(()=>{})}
// ZG.8: Bild L.k; Vor/Zurück setzen L.k und wecken (0), angehalten läuft keine Zeit, Tempo gilt ab dem nächsten Bild
// BE.35 Takt der Stimme: spricht sie diesen Text (zgSt: letzte Meldung von V.opt.onseg je Text mit laufender Nummer, weckt mit 2; es zählen
// nur Meldungen nach vorZeig, also nach dem talk dazu), wechselt der Satz erst, wenn sie beim nächsten ist, und springt vor, wenn sie voraus
// ist; Züge im Satz behalten ihre Zeit. Ohne Signal (Ton aus, Text zu Ende, verstummt oder übersprungen) bleibt die Schätzung (ms).
async function vorfuehren(d,{sp=[],ton=false,P=null,nur=null,auto=false,seit=0}={}){if(auto&&B._can)P=zgBilder(d,ton).bilder;if(auto&&!zgFrei(d,P))return;if(auto=='k'&&!B._can)return;P??=zgBilder(d,ton).bilder;if(nur)P=nur(P);if(!P.length)return;
 let aus=false,weck=()=>{},an=null,k0=-1,t0=0;const L={d,sp,P,k:0,ton,weck:x=>weck(x)},ende=()=>{if(aus)return;aus=true;if(VF==ende)VF=null;if(zgL==L)zgL=null;B.zeig(null);sp.forEach(x=>x.classList.remove('an'));weck();zgMeld();zgRoll($('#talk').lastElementChild)};
 const takt=()=>L.ton&&d.v===d.t,satzSt=()=>{const e=zgSt.get(d.t);if(!takt()||!e||e.n<=seit)return -1;if(e.pos>=d.t.length)return Infinity;an??=Zg.saetze(d.t).map(x=>x.von);let s=0;while(s+1<an.length&&an[s+1]<=e.pos)s++;return s};
 VF=ende;zgL=zgLetzt=L;zgMeld();
 while(L.k<P.length){const s=satzSt();if(s>=0&&s<Infinity&&!zgP){const j=P.findIndex(x=>x.satz>=s);if(j>L.k)L.k=j}
  const k=L.k,b=P[k],n=P[k+1],warte=n&&n.satz!=b.satz&&s<Infinity&&takt(),neu=k!==k0;if(neu){k0=k;t0=Date.now();B.zeig(b);sp.forEach((x,j)=>x.classList.toggle('an',j==b.satz));zgRoll(sp[b.satz])}
  const w=await new Promise(r=>{weck=r;if(zgP)return;if(warte)V.quiet().then(()=>r(3));else setTimeout(()=>r(1),neu?zgT(b.ms):Math.max(0,zgT(b.ms)-(Date.now()-t0)))});if(aus)return;
  if(w===0)k0=-1;if(w===3&&satzSt()<Infinity)L.ton=false;if(w===1&&L.k==k)L.k++}
 if(L.ton&&!vfQ)while(satzSt()<Infinity){const w=await Promise.race([V.quiet().then(()=>3),new Promise(r=>weck=r)]);if(w!==2)break}ende()}
// Antippen: Satz i ganz; Zug m.zug bis zu diesem Zug; Feld oder Figur m.feld allein in der Stellung des Satzes
function zgTipp(d,sp,i,m){vfAus();const S1=P=>P.filter(b=>b.satz==i);
 if(!m)return vorZeig(d,{sp,nur:S1});if(m.zug!=null)return vorZeig(d,{sp,nur:P=>S1(P).slice(0,m.zug+2)});
 vorZeig(d,{sp,nur:P=>{const L=S1(P),b=L[Math.min(m.z,L.length-1)];if(!b)return[];const f=m.feld,n=x=>x.filter(q=>q==f),
  o={...b,felder:n(b.felder),figuren:n(b.figuren),letzt:n(b.letzt),pfeile:b.pfeile.filter(([a,c])=>a==f||c==f),ms:2500};if(!o.felder.length&&!o.figuren.length&&!o.letzt.length)o.felder=[f];return[o]}})}
// Text in Sätze teilen (er bleibt gleich), Varianten gekennzeichnet; Feldnamen, Figuren und Züge darin antippbar
function zeigText(p,sch,tipp){const t=p.textContent,o=[];let a=0;p.replaceChildren();
 sch.forEach((s,i)=>{if(s.von>a)p.append(t.slice(a,s.von));const e=document.createElement('span');e.className='zs'+(s.variante?' zv':'');
  const M=[...s.felder,...s.figuren].map(x=>({at:x.at,feld:x.feld,z:x.z})).concat(s.zuege.map((x,k)=>({at:x.at,zug:k}))).sort((x,y)=>x.at[0]-y.at[0]);
  let b=s.von;for(const m of M){if(m.at[0]<b||m.at[1]>s.bis)continue;if(m.at[0]>b)e.append(t.slice(b,m.at[0]));const x=document.createElement('span');x.className='zt';x.textContent=t.slice(m.at[0],m.at[1]);
   x.onclick=ev=>{ev.stopPropagation();tipp(i,m)};e.append(x);b=m.at[1]}
  if(b<s.bis)e.append(t.slice(b,s.bis));if(M.length||s.pfeile.length)e.onclick=ev=>{ev.stopPropagation();tipp(i,null)};p.append(e);o.push(e);a=s.bis});
 if(a<t.length)p.append(t.slice(a));return o}
// ZG.9 Kurzfassung für Bekanntes (Regeln: zeigen.js): Zähler im Lernstand (LZ.zg, mit ihm gespeichert). Was seit der letzten Antwort
// erklärt wurde (zgOffen, nur in derselben Übung), bekommt das Ergebnis der nächsten Antwort im Protokoll des Lernstands. Nach einem
// Fehler ist bis zur nächsten richtigen Antwort derselben Übung alles voll (zgFehl), auch was erst nach der Antwort erklärt wird.
// Nicht für Aufgabenkasten, Statistik und Texte, deren Rest nach dem ersten Satz kurz ist. Kurz: erster Satz für Text, Stimme und
// Vorführung, dazu „Ausführlich“.
let zgMarke,zgOffA=null,zgFehl=false;const zgOffen=new Set;
function zgKurz(t,v,c,fen,voll){try{const e1=Zg.erster(t);if(/\b(stat|merk)\b/.test(c)||t.length-e1.length<25||!LZ)return null;const Z=LZ.zg??={},r=Zg.neueAntworten(LZ.log,zgMarke);zgMarke=r.marke;
 if(r.oks.length){zgFehl=!r.oks.every(Boolean);Zg.verbuche(Z,zgOffen,!zgFehl);zgOffen.clear()}if(zgOffA!==alive){zgOffen.clear();zgOffA=alive;zgFehl=false}
 const k=Zg.kennung(t,fen||B.game.fen()),kurz=!voll&&!zgFehl&&Zg.kurz(Z[k]);Zg.gezeigt(Z,k,{voll:!kurz,tag:Ln.tag()});zgOffen.add(k);
 zgJ={k,a:alive};if(!kurz&&zgBis&&zgSpr===alive){zgSpr=null;zgBis=false}zgMeld();return kurz?[e1,v&&Zg.erster(v)]:null}catch{return null}}
// „Ausführlich“: dieselbe Blase mit dem ganzen Text, ganz gesprochen und vorgeführt (zählt als volle Anzeige)
function zgAusf(p,t,c,v,fen,ziel){const k=document.createElement('button');k.className='zm';k.type='button';k.textContent='Ausführlich';
 k.onclick=e=>{e.stopPropagation();hush();const q=say(t,c,v,{fen,voll:true,ziel});if(q&&p.isConnected){p.replaceWith(q);zgRoll(q)}};p.append(' ',k)}
// „Das kann ich schon“ (Leiste #zgl): die zuletzt erschienene Erklärung dieser Übung (zgJ) gilt als bekannt, bis ein Fehler kommt; dann weiter
// wie „Überspringen“, aber nur bis zur nächsten Erklärung, die noch nicht sitzt (zgKurz), oder zum nächsten Schritt des Lernenden.
// Bucht keine anderen Erklärungen und keine Antwort, ändert den Stand der Übung nicht.
function zgKann(){const j=zgJ;if(!j||j.a!==alive||!LZ)return;Zg.bekannt(LZ.zg??={},j.k,Ln.tag());save();zgJ=null;zgP=false;zgSpr=alive;zgBis=true;hush();zgWeck();zgMeld()}
// aktuelle Frage: bleibt angeheftet, bis sie beantwortet ist
const ask=(t,c='',v=t,o)=>say(t,'task '+c,v,o);
function line(where,c){$('#line').hidden=!where;if(where){const h=c?c.history({verbose:true}):[],sw=h[0]?.color=='b'?1:0,n=h.length+sw,o=[];for(let i=Math.max(sw,n-6-(n%2));i<n;i++){const m=h[i-sw],z=m.before.split(' ')[5];o.push((m.color=='w'?z+'.':o.length?'':z+'…')+de(m.san))}$('#line').innerHTML=`<b>${esc(where)}</b> ${esc(o.join(' '))}`}}
const hush=()=>{V.hush();vfAus()};
// CO.10 l.art: 'reihe' (eine rollbare Zeile, der Hauptknopf rechts fest) oder 'paar' (zwei Knöpfe nebeneinander), sonst wie bisher
function acts(l){if(l.some(Boolean))zgSpr=null;$('#acts').className=l.art||'';$('#acts').replaceChildren(...l.filter(Boolean).map(([t,fn,p])=>{const b=document.createElement('button');b.textContent=t;if(p)b.className='p';b.onclick=()=>{hush();Promise.resolve(fn(b)).catch(e=>{if(!(e instanceof Stop))say(e.message)})};return b}))}
// ank (BE.8): null aus, 0 scharf (nächste Blase wird Anker), sonst die Ankerblase. Der Zug schärft, neue Frage und Pause lösen.
let ank=null;
let pend;function input(side){ank=null;zgSpr=null;return new Promise(r=>{pend=r;B.can=side;B.onmove=m=>{hush();ank=0;r({m})}})}
const choose=(l,art)=>new Promise(r=>acts(Object.assign(l.map(([t,v,p])=>[t,()=>{acts([]);r(v)},p]),{art})));
async function pause(ms){ank=null;const a=alive;zgN++;zgMeld();try{await Promise.all([zgWarte(ms),V.quiet(),VQ]);await zgHalt(a)}finally{zgN--;zgMeld()}a()}
// kurze Pause, ohne auf die Stimme zu warten
async function still(ms,p){if(p)return zgStill(ms,p);const a=alive;await zgWarte(ms);await zgHalt(a);a()}
// ZG.5 Folge aus Daten (folgeZeig): p = Pfeil des Zugs, den der eben erschienene Satz (zgD) erklärt. Führt die Schicht diesen Satz von selbst
// vor und spielt dabei genau diesen Zug aus der Stellung des Bretts, wartet die Folge auf ihr Ende (Tempo, Pause, Überspringen wie dort);
// sonst zeigt das Brett den Pfeil ms lang wie bisher (nur auf Tippen, Satz ohne lesbaren Zug wie „h7 droht …“).
async function zgStill(ms,p){const a=alive,d=zgD;await VQ;a();const L=zgLetzt,[[von,nach]]=p;if(d&&L?.d===d&&d.brett==B.game.fen()&&Zg.spieltZug(L.P,d.brett,von,nach))return;
 B.arrows(p);await zgWarte(ms);await zgHalt(a);a()}
// ZG.8 Leiste, solange eine Erklärung läuft, in allen geführten Abläufen dieselbe (Regeln: docs/zeigen.md, „Tempo und Vorspulen“).
// Überspringen ändert nur Wartezeiten, Stimme und Bilder, nie den Stand der Übung.
function zgSchritt(r){const L=zgL;if(L){V.hush();L.ton=false;L.k=Zg.sprung(L.P,L.k,r);L.weck(0);return}if(r>0){V.hush();return zgWeck()}
 const d=zgLetzt?.d;if(d&&zgLetzt.sp[0]?.isConnected)vorZeig(d,{sp:zgLetzt.sp,nur:P=>P.filter(b=>b.satz==P.at(-1).satz)})}
// Ein Abspieler mit eigener Pause (Zeig mir, Kursfilm) meldet sie über ctx.pause an: Leiste und Knopf unten schalten dieselbe. a = alive SEINES Laufs, nie das
// gerade aktuelle: sonst läuft er nach dem Verlassen unsichtbar weiter und der nächste daneben (30.12.2026).
let zgPl=null;const zgPlayer=a=>({pause:f=>{zgPl=f&&{a,f}},pausiert:an=>{zgP=an;if(!an)zgWeck();zgMeld()}});
// Von außen anhalten: App verlassen, Benachrichtigung des Handys; Weiter geht es nur mit dem Knopf.
function zgAnhalten(){if(zgP)return V.hush();if(zgPl&&zgPl.a===alive)return zgPl.f(true);if((zgN||zgL)&&!zgUhr())return zgPause();V.hush()}
function zgPause(){if(zgPl&&zgPl.a===alive)return zgPl.f(!zgP);zgP=!zgP;V.hush();if(zgL){zgL.ton=false;zgL.weck(0)}if(!zgP)zgWeck();zgMeld()}
function zgSkip(){zgP=false;zgSpr=alive;zgBis=false;hush();zgWeck();zgMeld()}
function zgTempo(){S.rate=Zg.naechstesTempo(S.rate);save();vo();zgMeld()}
// DL.2: die Leiste ist die feste Zeile unten in #side (index.html): links Ton, Tempo und „Mehr“ (Satz zurück, Pause, Satz vor, „Das kann ich
// schon“, Ton-Einstellungen), dann #acts (rollbar), rechts der Hauptknopf. Trägt der Ablauf einen Hauptknopf (.p in #acts), steht er dort (Klasse hk,
// bleibt in #acts); sonst heißt er „Weiterspielen“, solange eine Erklärung läuft (zgN: Warten samt Stimme, zgL: Vorführung), angehalten „Weiter“.
// Eine gesprochene Frage, während der Lernende dran ist, ist keine Erklärung: Tipp, Was droht? behalten ihren Platz. DL.5: Ist er dran (B.can),
// steht kein „Weiterspielen“ (es verdeckte bei 390–412 px den Tipp); sein Tipp auf die eigene Figur beendet die Erklärung (pointerdown unten).
// Er springt nie an eine andere Stelle; ohne Aufgabe bleibt der Platz leer.
let zgZu;let zgHk=null;zgMeld=()=>{const e=$('#zgl');if(!e)return;const s=e.querySelector('[data-zg=s]');
 clearTimeout(zgZu);if(zgHk||B.can&&!zgP)s.hidden=true;else if(zgN||zgL||zgP)s.hidden=false;else zgZu=setTimeout(()=>s.hidden=true,600);s.textContent=zgP?'Weiter':'Weiterspielen';e.toggleAttribute('data-p',zgP);
 const p=e.querySelector('[data-zg=p]');e.querySelector('[data-zg=k]').hidden=!(zgJ&&zgJ.a===alive);p.textContent=zgP?'▶︎':'⏸︎';p.ariaLabel=zgP?'Weiter':'Pause';e.querySelector('[data-zg=t]').textContent=String(S.rate||1).replace('.',',')+'×'};
// Weiterspielen wie „Überspringen“; ist der Lernende schon dran, endet nur, was gerade läuft (sonst bliebe die Erklärung nach seinem Zug stumm)
function zgWeiter(){if(zgP)zgPause();if(B._can){hush();zgWeck();zgMeld()}else zgSkip()}
// DL.3 „Coach fragen“ (Sprechblase in #zgl): ctx.fragen(l), l = [[ganzer Satz, fn]] zur Stelle, die gerade steht (coachpartie-lauf.js). Der Knopf
// steht, sobald ein Lauf ihn einmal meldet, bis zum Verlassen (springt nie). Er öffnet ein Blatt von unten; ein Satz schließt es und fragt.
// DL.4: im selben Blatt, auch ohne Fragen, wie viel der Coach redet (S.rede, ctx.rede) und mit welchem Daumen (S.hand, zgHand). Gemeldet wird nur für den eigenen Lauf (zgFr.a wie zgJ). Fragen setzen wie Knöpfe in #acts das Überspringen zurück.
// coLauf meldet schon vor dem Laden (der Knopf steht ab dem Start); „Ausspielen“ der Vertiefung (vtMehr) meldet über seinen ctx und räumt danach.
let zgFr=null;function fragen(l){if(l.length)zgSpr=null;zgFr={a:alive,l};zgFrMeld()}
function zgFrMeld(){const b=$('#zgl [data-zg=f]');if(!b)return;b.hidden=zgFr?.a!==alive}
const REDE=[['voll','Ausführlich','Jeder Zug mit Begründung'],['kurz','Kurz','Nur der erste Satz'],['fehler','Nur bei Fehlern','Gute Züge bekommen ein Häkchen']],HAND=[['r','Rechts'],['l','Links']];
const wahlListe=(name,attr,l,an)=>`<div class="list" role="radiogroup" aria-label="${name}">${l.map(([k,t,u])=>`<button class="row opt" role="radio" aria-checked="${k==an}" ${attr}="${k}"><span class="tx"><b>${t}</b>${u?`<small>${u}</small>`:''}</span></button>`).join('')}</div>`;
function fragenSheet(){if(zgFr?.a!==alive)return;const l=zgFr.l;
 sheet('Coach fragen',()=>`${l.length?`<div class="list">${l.map(([t],i)=>`<button class="row" data-fr="${i}"><span class="tx"><b>${esc(t)}</b></span></button>`).join('')}</div>`:'<p class="soft" style="margin:4px 16px 0;font-size:15px">Fragen kannst du nach deinem nächsten Zug stellen.</p>'}
  <h3 class="sec">Wie viel der Coach redet</h3>${wahlListe('Wie viel der Coach redet','data-rede',REDE,S.rede||'voll')}<p class="soft" style="margin:8px 16px 0;font-size:13px">Fehler erklärt der Coach immer.</p>
  <h3 class="sec">Daumen</h3>${wahlListe('Daumen','data-hand',HAND,S.hand||'r')}`,
  (r,paint)=>{r.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>{r.closest('dialog').querySelector('.x').click();if(zgFr?.l!==l)return;hush();l[+b.dataset.fr][1]()});
   r.querySelectorAll('[data-rede]').forEach(b=>b.onclick=()=>{S.rede=b.dataset.rede;save();paint()});
   r.querySelectorAll('[data-hand]').forEach(b=>b.onclick=()=>{S.hand=b.dataset.hand;save();zgHand();paint()})})}
// DL.4 Daumen links: die Leiste gespiegelt (Hauptknopf unten links, Ton, Tempo, Fragen, Mehr rechts); nicht im Kinderzugang (style.css)
function zgHand(){document.body.toggleAttribute('data-hand-l',S.hand=='l');zgActs()}
// DL.3: eine einzelne Frage als Vorschlag im Verlauf (nach einem Fehler oder einer verpassten Chance), ohne Stimme -> Funktion, die ihn zurücknimmt
function vorschlag(t,fn){const a=alive,p=document.createElement('p'),b=document.createElement('button');p.className='vs';b.type='button';b.textContent=t;
 b.onclick=()=>{p.remove();if(a!==alive)return;hush();fn()};p.append(b);$('#talk').append(p);zgRoll(p);return()=>p.remove()}
function zgMehr(an){const m=$('#zgm');if(!m)return;m.hidden=!an;$('#zgl [data-zg=m]').ariaExpanded=String(!!an)}
function zgTonAn(){S.voice=!S.voice;if(!S.voice)V.hush();save();vo()}
// der Hauptknopf des Ablaufs: der letzte sichtbare .p in #acts (rechts außen in derselben Zeile). Passen die Knöpfe samt Hauptknopf nicht
// in die Zeile, stehen sie als volle Reihe darüber (data-voll) und der Hauptknopf bleibt unten rechts. Entschieden wird nur nach dem Inhalt,
// nie danach, ob „Weiterspielen“ gerade steht (sonst sprängen Knöpfe); erscheint es, rollen die Knöpfe daneben. Eine rollbare Reihe (reihe,
// z. B. die Antworten der Abwägung) bleibt in der Zeile; die Fragen der Coach-Partie stehen seit DL.3 im Blatt „Coach fragen“. Steht nur der
// Hauptknopf da (DL.3: neben „Coach fragen“ etwa „Zurück zur Stelle“ bei 390 px), bricht seine Beschriftung um, die Zeile bleibt.
function zgActs(){const a=$('#acts'),l=[...a.children].filter(x=>!x.hidden),p=l.filter(x=>x.tagName=='BUTTON'&&x.classList.contains('p')).at(-1)||null;
 for(const x of a.querySelectorAll('.hk'))if(x!==p)x.classList.remove('hk');if(p&&!p.classList.contains('hk'))p.classList.add('hk');
 const z=$('#zgl');a.removeAttribute('data-voll');if(z.offsetParent&&!a.classList.contains('reihe')&&!document.body.classList.contains('kind')){
  const zr=z.getBoundingClientRect(),mr=z.querySelector('[data-zg=m]').getBoundingClientRect(),zs=getComputedStyle(z),frei=S.hand=='l'?mr.left-zr.left-parseFloat(zs.paddingLeft)-4:zr.right-parseFloat(zs.paddingRight)-mr.right-4;
  a.setAttribute('data-mess','');const n=l.reduce((n,x)=>n+x.getBoundingClientRect().width,0)+6*Math.max(0,l.length-1);a.removeAttribute('data-mess');if(n>frei+1&&l.some(x=>x!==p))a.setAttribute('data-voll','')}
 if(zgHk!==p){zgHk=p;zgMeld()}}
{const e=$('#zgl');e.onclick=v=>{const k=v.target.closest('[data-zg]')?.dataset.zg;if(!k)return;v.stopPropagation();if(k!='m'&&k!='z'&&k!='v'&&k!='p')zgMehr(false);
  ({ton:zgTonAn,t:zgTempo,f:fragenSheet,m:()=>zgMehr($('#zgm').hidden),z:()=>zgSchritt(-1),p:zgPause,v:()=>zgSchritt(1),k:zgKann,e:tonSheet,s:()=>zgP?zgPause():zgWeiter()})[k]()};
 document.addEventListener('pointerdown',v=>{if(!v.target.closest?.('#zgm,[data-zg=m]'))zgMehr(false)},true);e.addEventListener('keydown',v=>{if(v.key=='Escape'&&!$('#zgm').hidden){zgMehr(false);e.querySelector('[data-zg=m]').focus()}});
 new MutationObserver(zgActs).observe($('#acts'),{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});addEventListener('resize',zgActs);zgHand()}
// DL.2: tippt der Lernende während einer Erklärung auf eine eigene Figur, endet sie; ist er dran, wählt derselbe Tipp schon die Figur (board.js).
// Nicht in einem Abspieler (Zeig mir, Kursfilm: zgPl): dort zieht niemand, Weiterspielen machte den Rest des Films stumm.
B.el.addEventListener('pointerdown',v=>{if(!(zgN||zgL||zgP||zgTon)||$('#stage').hidden||zgPl&&zgPl.a===alive)return;const q=B.at(v),f=q&&B.game.get(q);if(f&&f.color==(B._can||B.side))zgWeiter()},true);
// DL.5: dasselbe mit der Tastatur (Enter/Leertaste auf der eigenen Figur): ist der Lernende dran, steht kein „Weiterspielen“ mehr zum Ansteuern
B.el.addEventListener('keydown',v=>{if(!/^(Enter| )$/.test(v.key)||!(zgN||zgL||zgP||zgTon)||$('#stage').hidden||zgPl&&zgPl.a===alive)return;const f=B.cur&&B.game.get(B.cur);if(f&&f.color==(B._can||B.side))zgWeiter()},true);
// ZG.5 Folge aus einer Zeile pv ab fen (Verwerten, Endspiel, Chance „Stark!“): jeder Zug mit seinem Grund als Satz (zugSatz), den die
// Schicht vorführt, Schritt wie in folgeZeig; den ersten erklärt meist schon der Satz davor (erklaert), dann wartet still() nur auf dessen Vorführung.
async function zeigZeile(fen,pv,n,ich,{erklaert=true}={}){for(let i=0;i<Math.min(n,pv?.length||0);i++){const z=Wl.zug(fen,pv[i]);if(!z)break;const p=[[z.from,z.to]];
 if(i||!erklaert){B.arrows([]);ank=0;say(`${wer(fen,ich)} ${zugSatz(fen,z.san,pv[i+2])}`,'')}await still(700,p);B.set(z.after,{last:z});tick();fen=z.after}}
async function threat(fen){const c=new Chess(fen);if(c.isCheck())return say('Du stehst im Schach. Darum musst du dich zuerst kümmern.');const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';let o;try{new Chess(p.join(' '));o=await Promise.all([analyse(p.join(' '),{ms:250}),analyse(fen,{ms:200})])}catch(e){if(e instanceof Stop)return;B.game.fen()==fen&&say('Hier sehe ich keine direkte Drohung.');return}if(B.game.fen()!=fen||!B.can)return;
 const[t,n]=o;if(!t[0]||t[0].cp+(n[0]?.cp||0)<90)return say('Dein Gegner droht gerade nichts Akutes. Du kannst deinen eigenen Plan verfolgen.');B.arrows([[t[0].pv[0].slice(0,2),t[0].pv[0].slice(2,4),'#d62b1f']]);say(`Wenn du nichts tust: ${zeile(p.join(' '),t[0].pv)}`)}
const pct=x=>Math.min(x<1?99:100,Math.round(x*100))+' %';
// Wie reagieren echte Spieler? human.json: {epd:[n,[[san,anteil,cp aus Sicht des Ziehenden]]]}
async function people(fen,who='Gegner'){const h=(await human())[key(fen)];if(!h||h[0]<100)return'';const best=Math.max(...h[1].map(m=>m[2]??-1e5)),bad=h[1].filter(m=>m[2]!=null&&best-m[2]>=150),sum=bad.reduce((a,m)=>a+m[1],0);
 if(sum<.12||!bad.length)return'';const b=bad.sort((a,b)=>b[1]-a[1])[0];return`Aus ${h[0].toLocaleString('de')} Partien deiner Stärke: ${pct(sum)} machen hier${who=='Gegner'?'':' selbst'} einen groben Fehler, am häufigsten ${de(b[0])} (${pct(b[1])}).`}
// Was spielen Großmeister hier? elite.json: {fen4:[n,[[san,anteil,punkte]],c?]}. Nur ab 30 Zügen.
async function gm(fen,san){if(S.elite===false)return'';const e=(await elite())[key(fen)];if(!e||e[0]<30||!e[1][0])return'';const t=e[1][0],mine=e[1].find(q=>q[0]==san);let o='Großmeister: '+pct(t[1])+' '+de(t[0]);
 if(mine&&mine[0]==t[0])o+=' (wie du)';else if(mine)o+=' · dein '+de(san)+': '+pct(mine[1]);else if(san)o+=' · dein '+de(san)+': unter 3 %';if(e[2]?.[0])o+=' · Carlsen: '+de(e[2][0][0]);return o}
// ---------- Lektion
const gel=L=>(LZ?.lek[L.id]?.n||0)>0,kd=L=>{if(!LZ)return 0;const h=Ln.tag();return(K.lek.get(L.id)||[]).filter(k=>{const c=LZ.karten[k.id];return c&&!c.fertig&&c.f<=h}).length};
async function lesson(L){const lebt=alive;vtAn();await lernen();lebt();const quiz=gel(L),parts=[{line:L.line,at:0,end:L.end},...[].concat(L.alt||[])];let err=0,tips=0,steps=0;const stum=[],t0=Date.now(),gs=new Set;const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;const total=parts.reduce((a,p)=>a+p.line.length,0);let doneN=0;V.preload(L.id);await Promise.all([book(),Vr.laden()]);fin(false);const VN=Vr.lektion({B,say,ask,acts,pause,tick,analyse,book:D.book,Stop},L);
 const c0=new Chess();B.set(c0.fen(),{side:L.side});say((quiz?'Wiederholung. ':'')+L.title.replace(/\.$/,'')+'. '+L.idea);await choose([['Los geht’s',1,1]]);lebt();
 for(const[pi,P]of parts.entries()){const c=new Chess();L.line.slice(0,P.at).forEach(x=>c.move(M(x)));
  if(P.intro){say(P.intro);B.set(c.fen(),{side:L.side});await choose([['Zweite Runde',1,1]]);lebt()}
  const wo=P===parts[0]?(L.kind=='main'?'Hauptvariante':'Falle'):`Nebenvariante ${parts.indexOf(P)} von ${parts.length-1}`;
  for(const[i,x]of P.line.entries()){bar(doneN++/total);line(`${wo}, Zug ${Math.ceil((P.at+i+1)/2)} von ${Math.ceil((P.at+P.line.length)/2)}`,c);
   const f0=c.fen();if(c.turn()!=L.side){await pause(650);const m=c.move(M(x));B.set(c.fen(),{last:m});tick();if(Array.isArray(x)&&x[1])say(`${de(m.san)}. ${x[1]}`);VN.zug(pi,P.at+i,f0);continue}
   VN.warte();const r=await userMove(c,x,L,quiz,false,gs);VN.zug(pi,P.at+i,f0);steps++;tips+=r.tips;if(!r.clean){err++;stum.push(r)}}
  if(P.end&&P!==parts.at(-1))say(P.end,'good');if(P!==parts.at(-1)){await choose([['Weiter',1,1]]);lebt()}}
 bar(1);done('les');Vr.aus();
 // Stolperer sofort noch einmal stellen
 if(stum.length){line('');say(stum.length==1?'Diese Stelle stelle ich dir gleich noch einmal.':'Diese Stellen stelle ich dir gleich noch einmal.');await pause(1200);for(const r of stum){r.again=(await userMove(new Chess(r.fen),r.x,L,true,true,gs)).clean;lebt()}}
 const secs=Math.round((Date.now()-t0)/1e3),end=parts.at(-1).end;Ln.lektionFertig(LZ,K,L.id,{fehler:stum.map(r=>Ln.zugId(r.fen,new Chess(r.fen).move(r.x.m).san)),sek:secs});save();const dd=Math.min(...(K.lek.get(L.id)||[]).map(k=>LZ.karten[k.id]?.f??1e9))-Ln.tag(),next=dd<=1?'morgen':`in ${dd} Tagen`;
 fin(true);$('#talk').innerHTML=sumHTML(L,{err,tips,steps,secs,stum,end,next});$('#talk').scrollTop=0;ask('');line('');vtKnopf({lektion:L.id});
 $('#talk [data-hear]')?.addEventListener('click',()=>listen(end));$('#talk [data-rep]').onclick=e=>{setRep(L.group,!inRep(L.group));e.currentTarget.setAttribute('aria-checked',inRep(L.group))};
 V.talk(err?'Geschafft, mit ein paar Stolperern.':'Fehlerfrei. Stark!');if(end)V.talk(end);return{sek:secs}}
// Abschlussseite einer Lektion: drei Zahlen, Merksatz, Stolperer als Karte
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function mini(fen,side,m){const sq=s=>{const f=s.charCodeAt(0)-97,r=8-s[1];return side=='w'?[f,r]:[7-f,7-r]};let o='<svg class="mb" viewBox="0 0 8 8" role="img" aria-label="Stellung vor dem Zug"><rect width="8" height="8" class="l"/>';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)%2)o+=`<rect x="${x}" y="${y}" width="1" height="1" class="d"/>`;
 new Chess(fen).board().forEach((row,r)=>row.forEach((p,f)=>{if(p){const[x,y]=sq(p.square);o+=`<image href="pieces/${p.color+p.type.toUpperCase()}.svg" x="${x}" y="${y}" width="1" height="1"/>`}}));
 if(m){const[a,b]=sq(m.from),[c,d]=sq(m.to);o+=`<path d="M${a+.5} ${b+.5}L${c+.5} ${d+.5}" stroke="#15781b" stroke-width=".17" stroke-linecap="round" opacity=".85"/><circle cx="${c+.5}" cy="${d+.5}" r=".26" fill="#15781b" opacity=".85"/>`}return o+'</svg>'}
function sumHTML(L,o){const card=r=>{const m=new Chess(r.fen).move(r.x.m),n=r.fen.split(' ')[5],why=r.wrong&&r.x.w?.[r.wrong]?.[0];
  return`<div class="card stp">${mini(r.fen,L.side,m)}<div><p><b>Zug ${n}:</b> ${r.wrong?`du hast ${esc(de(r.wrong))} gespielt.`:'du hast die Lösung gebraucht.'}${why?` ${esc(why)}`:''}</p><p>Richtig: <b>${esc(de(r.x.m))}</b>${r.x.t?`. ${esc(r.x.t)}`:''}</p><p class="${r.again?'ok':'soft'}">${r.again?'Beim zweiten Mal richtig.':'Noch nicht sicher. Es kommt bald wieder.'}</p></div></div>`};
 return`<div class="sum"><p class="cap">${esc(L.opening||L.group)}</p><h2>${o.err?'Lektion geschafft':'Lektion fehlerfrei'}</h2><p class="soft">${esc(L.title.replace(/\.$/,''))}</p>
 <div class="big"><span><b>${o.steps-o.err} von ${o.steps}</b>auf Anhieb</span><span><b>${o.tips}</b>${o.tips==1?'Tipp':'Tipps'}</span><span><b>${mmss(o.secs)}</b>Minuten</span></div>
 ${o.end?`<h3 class="sec">Merksatz</h3><div class="card"><p>${esc(o.end)}</p><button data-hear>Anhören</button></div>`:''}
 ${o.stum.length?`<h3 class="sec">${o.stum.length==1?'Dein Stolperer':'Deine Stolperer'}</h3>${o.stum.map(card).join('')}`:''}
 <div class="list"><div class="row"><span class="tx"><b>Nächste Wiederholung</b></span><span class="soft">${o.next}</span></div><button class="row sw" data-rep role="switch" aria-checked="${inRep(L.group)}"><span class="tx"><b>Im Repertoire</b><small>${esc(gname(L.group))}</small></span><i class="knob"></i></button></div></div>`}
const listen=t=>{const o=V.opt.on;V.opt.on=true;V.hush();V.talk(t);V.opt.on=o};
async function replay(L){const c=new Chess(),v=L.line.map(x=>c.move(typeof x=='string'?x:Array.isArray(x)?x[0]:x.m));B.set(new Chess().fen(),{side:L.side});const d=new Chess();for(const m of v){await still(750);d.move(m.san);line('Zum Mitschauen',d);B.set(m.after,{last:m});tick()}}
// ST.2: „Dein Zug?“ spricht höchstens einmal je Lektion (gs: Gesagtes des Laufs, auch für die Stolperer), danach nur Schrift
async function userMove(c,x,L,quiz,again,gs=new Set){const lebt=alive;const fen=c.fen();let clean=true,h=0,T=0,wrong=null;const trap=/Falle/.test(x.q||'');if(!quiz&&!x.q)ask(x.h||`Dein Zug: ${de(x.m)}.`,'',x.h||`Und jetzt du. ${de(x.m)}.`,{ziel:x.h&&x.m});else ask(x.q&&(!quiz||trap)?x.q:'Dein Zug?',trap?'trap':'',x.q&&(!quiz||trap)?x.q:gs.has('Dein Zug?')?null:(gs.add('Dein Zug?'),'Dein Zug?'));
 const target=new Chess(fen).move(x.m),res=()=>({clean,tips:T,wrong,fen,x});
 const btn=()=>acts([['Tipp',()=>{T++;if(!h&&x.h)say(x.h,'',x.h,{ziel:x.m});else if(h<2)B.hint(target.from),say(`Diese Figur ist gefragt: ${NAME[target.piece]} auf ${target.from}.`,'',`Diese Figur ist gefragt: ${NAME[target.piece]}.`);else{B.arrows([[target.from,target.to]]);say(`${satz('tipp_loesung_dann_zug')}: ${de(target.san)}.`);clean=false}h=x.h||h?h+1:2}],['Was droht?',()=>threat(fen)]]);
 for(;;){B.set(fen,{side:L.side,last:c.history({verbose:true}).at(-1)});btn();const{m}=await input(L.side);lebt();acts([]);
  if(m.san==x.m||(target.san.endsWith('#')&&m.san.endsWith('#'))){c.move(m.san);ask('');say(`${de(m.san)}. ${x.t||'Richtig.'}`,'good');if(!again){say(await gm(fen,m.san),'stat',null);say(await people(c.fen()),'stat',null)}lebt();await pause(500);return res()}
  const bk=D.book[key(fen)]||{},best=Math.max(...Object.values(bk).map(v=>v[0]),-1e4),v=bk[m.san],loss=v?best-v[0]:0;
  if(x.ok?.[m.san]||(loss<=45&&!x.w?.[m.san])){ask('');say(x.ok?.[m.san]||`${de(m.san)} ist auch ein guter Zug.`,'',x.ok?.[m.san]||`${de(m.san)} ist auch ein guter Zug.`);say(`In dieser Lektion geht es mit ${de(x.m)} weiter.`,'',`Weiter geht es mit: ${de(x.m)}.`);await pause(1300);B.set(fen);await pause(300);c.move(x.m);B.set(c.fen(),{last:target});tick();if(x.t)say(x.t);await pause(900);return res()}
  clean=false;wrong??=m.san;const w=x.w?.[m.san];let ms=[];const d=new Chess(m.after);
  if(w){say(w[0],'trap');for(const s of(w[1]||'').split(' ').filter(Boolean)){try{ms.push(d.move(s))}catch{break}}}
  else{for(const s of (v?.[1]||'').split(' ').filter(Boolean).slice(0,3))ms.push(d.move(s));const g=ms.length?zeile(m.after,ms.map(q=>q.lan)):'';say(`${de(m.san)}. Das ist ${loss>=150?'ein Fehler':'ungenau'}.${g?` ${g}`:''}`);ms=ms.slice(0,loss>=150?3:1)}
  await wrongShow(m,ms,{fen,last:c.history({verbose:true}).at(-1)});lebt();if(!w&&x.h)say(x.h,'',x.h,{ziel:x.m})}}
// Fehlzug: rotes Feld mit Kreuz, Widerlegung mit rotem Pfeil, dann beliebig oft zeigen oder neu versuchen
const RED='#d62b1f';
async function wrongShow(m,ms,back){const lebt=alive;const a=ank;for(;;){B.set(m.after,{last:m});B.flag(m.to);let r=null;for(r of ms){await pause(900);B.arrows([[r.from,r.to,RED]]);await pause(800);B.set(r.after,{last:r});tick()}
  if(r)B.arrows([[r.from,r.to,RED]]);const k=await choose([r&&['Nochmal zeigen','z'],['Noch einmal versuchen','n',1]].filter(Boolean));lebt();if(k=='n')break}
 ank=a;B.set(back.fen,{last:back.last})}// BE.8: die Widerlegung pausiert, der Anker (Grund, Gegenzug) gilt danach weiter
// BE.9: Widerlegung als Folge (widerlegung.js, PLAN.md Abschnitt 15). Stockfish rechnet je Stellung eine Sekunde, zusammen höchstens
// FOLGE_BIS; was bis dahin fehlt, sagt die Folge selbst (Wl.FEST.offen). Ein Schritt je „Weiter“, der Satz des Schritts wird zum Anker
// (BE.8), am Ende Ergebnis aus dem Material und „Deshalb war … ein Fehler.“. Ohne Schritte (Engine aus, Partie zu Ende) wie bisher.
const FOLGE_MS=1000,FOLGE_BIS=12e3;
// BE.32: Wer zieht? Vor jedem Satz mit Zug, wo die Erklärung zwischen den Seiten wechselt, „Dein Zug:“ oder „Dein Gegner:“; nach der
// Farbe am Zug in fen (ich = Farbe des Lernenden), nie nach Angreifer und Verteidiger, die je Folge wechseln. Der Zug bleibt am Satzanfang (Stimme).
const wer=(fen,ich)=>new Chess(fen).turn()==ich?KARTE.deinZug:KARTE.gegner;
// BE.13: höchstens eine Zeile „Ich rechne …“; sie verschwindet, sobald das Ergebnis da ist, und wird nie zum Anker (BE.8)
let RECH=null;
async function rechnend(f){if(!RECH?.isConnected){const a=ank;RECH=say('Ich rechne die Stellung durch …','stat');if(ank&&ank===RECH)ank=a}try{return await f()}finally{RECH?.remove?.();RECH=null}}
// stark: liegt schon der erste Wert des Angreifers darunter, bricht die Folge nach dieser Stellung ab (schwach:true)
// c (BE.17): merkt sich die Werte je Stellung wie rechner, damit die Faustregel danach die Widerlegung nicht neu rechnet
function wlFolge(fen,stark=null,c=null){const t0=Date.now();let n=0,schwach=false;
 return Wl.folge(fen,async(f,{alle})=>{const k=f+(alle?' alle':'');if(c?.has(k))return c.get(k);if(Date.now()-t0>FOLGE_BIS)throw Error('Zeit');const r=await analyse(f,{ms:FOLGE_MS,multi:alle?new Chess(f).moves().length:4});
  if(!n++&&stark!=null&&r[0]?.cp<=stark){schwach=true;throw Error('schwach')}c?.set(k,r);return r}).then(W=>({...W,schwach}))}
// BE.10: vor = die Folge beginnt vor dem richtigen Zug m (Schritt 1 ist m, Pfeile ohne Rot); schluss = Satz nach dem Ergebnis statt
// „Deshalb war … ein Fehler.“ (null: keiner). BE.19: pointe = Speicher der Werte (Map): an jedem Schritt des Lernenden (bei einer
// Widerlegung, auch Zug um Zug, der Verteidiger) prüft pointeBei, ob dort ein naheliegender Zug falsch ist, und hält vor dem Zug an.
// BE.17: nach = einmal nach dem Schlusssatz, vor den Knöpfen (der Absatz zur Faustregel)
// BE.20: ent = Folgeentscheidungen der Aufgabe (entNeu): an einer Pointe fragt die Folge, statt zu erklären (entscheidZeig), höchstens
// ENTSCHEIDUNG_MAX je Aufgabe und nie an einer Stellung, an der der Lernende schon gezogen hat (ent.gesehen); danach erklärt sie wie BE.19
// BE.32: ich = Farbe des Lernenden (sonst die des Zugs m bzw. der Seite am Zug vor der Folge); jeder Schritt nennt, wer zieht (wer)
async function folgeZeig(m,W,back,knopf,{vor=false,schluss,pointe=null,nach=null,ent=null,ich=m?.color??new Chess(W.start).turn()}={}){const lebt=alive;const L=W.schritt?W:null,ps=L||W.falsch?'v':'a';
 for(;;){if(vor)B.set(W.start);else{B.set(m.after,{last:m});B.flag(m.to)}
  for(let i=0;;i++){let s=L?L.da(i):W.schritte[i]??null;if(s===null)break;if(i){await choose([['Weiter',1,1]]);lebt()}
   if(s===undefined){s=await rechnend(()=>L.schritt(i));lebt();if(!s)break}
   if(pointe&&i&&s.seite==ps&&(L?L.W:W).fertig){const fr=!!ent&&ent.n<Wl.K.ENTSCHEIDUNG_MAX&&!ent.gesehen.has(s.fen),p=await pointeBei(L?L.W:W,i,pointe,fr);lebt();if(p)await(fr?entscheidZeig(p,s,pointe,ent):pointeZeig(p,s,pointe))}const z=Wl.zug(s.fen,s.uci),p=[[z.from,z.to,...s.seite=='a'&&!vor?[RED]:[]]];
   B.arrows([]);ank=0;say(`${wer(s.fen,ich)} ${de(Wl.zeigSatz(s))}`,'');await still(700,p);B.set(z.after,{last:z});tick();B.arrows(p)}
  const E=(L?L.W:W).ergebnis,gew=E.art!='nichts';
  ank=0;say(de(E.satz),gew?vor?'good':'trap':'');const t=schluss===undefined?Wl.FEST.fehler.replace('{zug}',m.san):schluss;if(gew&&t)say(de(t),'');if(nach){await nach();nach=null}
  const k=await choose([['Nochmal zeigen','z'],[knopf||'Noch einmal versuchen','n',1]]);lebt();if(k=='n')break}
 if(!knopf)B.set(back.fen,{last:back.last})}
// BE.19: Pointe am Schritt i der Folge F (Wl.pointen, PLAN.md 16.1) ohne Wartezeit: gerechnet wird höchstens die Stellung dieses Schritts
// mit allen Zügen (in einer Widerlegung liegt sie schon in c, weil folge die Stellungen des Verteidigers so rechnet), alles andere
// kommt aus c oder bleibt leer. Die Widerlegung des verlockenden Zugs rechnet erst pointeZeig, auf Wunsch. -> Pointe | null
// BE.20: frage = als Folgeentscheidung (Wl.entscheidungen, dieselbe Rechnung) -> Entscheidung | null
async function pointeBei(F,i,c,frage=false){const s=F.schritte[i],k=s.fen+' alle',r=rechner(RICHTIG_BIS,c);
 const f=(fen,o)=>{const x=fen+(o?.alle?' alle':'');return c.has(x)?c.get(x):x==k?r(fen,o):Promise.resolve([])};
 const g=()=>(frage?Wl.entscheidungen:Wl.pointen)({...F,schritte:F.schritte.slice(0,i+1)},f,{lernender:new Chess(s.fen).turn()});
 const P=await(c.has(k)?g():rechnend(g)).catch(sonst({p:[],e:[]}));return(frage?P.e:P.p).find(x=>x.i==i)??null}
// Pointe p vor dem Schritt s: Satz („Hier ist … richtig, nicht …“), auf Wunsch die Widerlegung des verlockenden Zugs Zug um Zug
// (stueckweise, wie nach einem falschen Zug), dann zurück auf die Stellung vor s und weiter in der Folge
async function pointeZeig(p,s,c){const lebt=alive;ank=0;say(de(p.satz),'trap');const k=await choose([['Widerlegung zeigen','z'],['Weiter','w',1]]);lebt();if(k!='z')return;
 const mz=Wl.zug(s.fen,p.nicht.uci);let F=null;
 try{if(await rechnend(()=>(F=stueckweise(mz.after,rechner(URTEIL_BIS,c))).schritt(0))){lebt();await folgeZeig(mz,F,{fen:s.fen},'Zurück zur Folge',{schluss:p.fehler})}else say(de(p.fehler),'')}
 finally{if(F)F.halt=true}lebt();B.set(s.fen)}
// BE.20: Folgeentscheidung E vor dem Schritt s (PLAN.md 16.2): Das Brett steht nach dem Zug des Gegners (E.vorher), der Lernende zieht
// selbst, Wl.entscheide urteilt ohne Rechnung („Genau.“ mit dem Grund der Pointe, verlockend, gleich gut, sonst „Besser ist …“).
// Verlockender oder schlechter Zug: auf Wunsch seine Widerlegung Zug um Zug wie bei pointeZeig. Danach steht das Brett wieder vor s, die
// Folge spielt den erwarteten Zug. ent.log schreibt die Antwort ins Protokoll; die Sätze nennen Züge und bleiben stumm.
async function entscheidZeig(E,s,c,ent){const lebt=alive;ent.n++;ent.pointe=true;ent.gesehen.add(s.fen);B.set(s.fen);ask(de(E.frage),'',null);const t0=Date.now(),{m}=await input(new Chess(s.fen).turn());lebt();ask('');
 const r=Wl.entscheide(E,m.san);B.set(m.after,{last:m});ank=0;say(de(r.satz),{richtig:'good',gleich:'good',verlockend:'trap',fehler:'trap'}[r.t]||'',null);ent.log?.(E,r,(Date.now()-t0)/1e3);
 if(r.t=='verlockend'||r.t=='fehler'){const k=await choose([['Widerlegung zeigen','z'],['Weiter','w',1]]);lebt();
  if(k=='z'){let F=null;try{if(await rechnend(()=>(F=stueckweise(m.after,rechner(URTEIL_BIS,c))).schritt(0))){lebt();await folgeZeig(m,F,{fen:s.fen},'Zurück zur Folge',{schluss:r.t=='verlockend'?E.fehler:undefined})}}finally{if(F)F.halt=true}lebt()}}
 else{await choose([['Weiter',1,1]]);lebt()}B.set(s.fen)}
// BE.15: Folge Zug um Zug (start = Stellung nach dem falschen Zug). Im Hintergrund folge mit max = 1, 2, … über denselben Speicher
// (rechner), also je Schritt nur ein neuer Aufruf; Schritt i steht, sobald er gerechnet ist, der Rest rechnet weiter, während der
// Schüler liest; „Weiter“ steht vor dem Warten, die Lesezeit deckt so die Rechnung. da(i): Schritt | null (Folge zu Ende, keiner mehr) | undefined (noch nicht gerechnet); schritt(i) wartet darauf.
// halt=true beendet die Rechnung (die Karte ist fertig). W = die bisher gerechnete Folge, mit aus=true die ganze.
function stueckweise(start,rechne){const F={start,W:null,aus:false,halt:false},warte=[],weck=()=>{for(const r of warte.splice(0))r()};
 const R=(f,o)=>F.halt?Promise.reject(Error('halt')):rechne(f,o);
 F.da=i=>F.W?.schritte.length>i?F.W.schritte[i]:F.aus?null:undefined;
 F.schritt=async i=>{while(F.da(i)===undefined)await new Promise(r=>warte.push(r));return F.da(i)};
 F.ende=(async()=>{try{for(let k=1;;k++){F.W=await Wl.folge(start,R,{max:k});if(F.W.ende!='max'||k>=Wl.K.FOLGE_MAX)break;weck()}}catch{}F.aus=true;weck()})();   // BE.17: ende = die Folge ist fertig gerechnet
 return F}
// Falscher Zug m (Stellung davor: back): Folge rechnen und zeigen. stark: bis hierher gilt der Zug als „nicht schlecht“ (cp des
// Angreifers). knopf: Schlussknopf, wo es keinen zweiten Versuch gibt (Kontrast, Sicher oder Falle); das Brett bleibt am Ende stehen.
// c: Speicher der Karte für das Urteil (BE.22). faust (BE.17, Partiezug): Speicher der Werte; nach der Folge der Absatz zur Faustregel (faustFolge, die Aufgabe ist gelöst).
async function widerlegt(m,back,{stark=null,knopf=null,urteil=false,vorab=null,faust=null,c=new Map()}={}){const lebt=alive;if(urteil)return beurteilt(m,back,{knopf,anders:ANDERS,vorab,c});B.set(m.after,{last:m});B.flag(m.to);const W=await rechnend(()=>wlFolge(m.after,stark,faust).catch(sonst(null)));lebt();
 const kurz=async()=>{if(!knopf)return wrongShow(m,[],back);await choose([[knopf,1,1]]);lebt()};
 if(W?.schwach){say('Das ist nicht schlecht, aber es gibt etwas deutlich Stärkeres.');return kurz()}if(!W?.schritte.length)return kurz();
 return folgeZeig(m,W,back,knopf,{nach:faust&&(()=>faustFolge(back.fen,m,W.ergebnis,faust,{voll:true}))})}
// BE.11: Urteil in drei Stufen (Wl.urteilKurz/urteilMehr, PLAN.md Abschnitt 15.2) für einen Zug m, der nicht sicher richtig ist;
// back.fen = Stellung davor. Zuerst der Absatz (Urteil, Absicht, Faustregel, „Besser ist …“) nach höchstens zwei Rechnungen (BE.12);
// bei „Fehler“ danach gleich die Widerlegung (BE.15: Zug um Zug, stueckweise), bei „geht“ der Unterschied und dein Weg und der beste Weg je als Folge ab der Stellung vor
// dem Zug erst auf „Mehr“. „genau“ sagt nur den Absatz, mit anders dahinter, wo ein anderer Zug gesucht ist (Taktik, Zugkarte), dann neu
// versuchen. Mit anders nennt der Absatz weder den besten Zug noch die Wege (die Aufgabe bliebe sonst ohne Lösung, die Zugkarte
// behauptete einen „besten Zug“ statt des Lektionszugs): nur Urteil, Absicht und Faustregel. Ohne Urteil (Zeit um, Engine aus) wie
// widerlegt. Der Absatz spricht, wo seine Clips da sind (BE.18, sonst stumm); mit vorab (BE.13: Satz für den Fall ohne Urteil) spricht er dessen Clip. -> 'genau' | 'geht' | 'fehler' | null
const URTEIL_BIS=20e3,ANDERS=KARTE.anders;
// BE.14: Chance verpasst ist keine Widerlegung. Gewinnt der Gegner entlang der Zeile des gespielten Zugs (schon in urteilKurz
// gerechnet, Wl.vorschau mit den Endregeln der Folge) weder Material noch setzt er matt, zeigt die App keine Folge stiller Züge,
// sondern sagt im Urteil KARTE.chance (BE.18), dann KARTE.chanceGrund, und lässt neu versuchen; die Lösung bleibt verdeckt, nach dem Lösen zeigt richtigZeig, was möglich war.
// Ohne Zeile (pv nur der Zug selbst) gilt das nicht, ebenso wenig, wenn der Zug selbst klar verliert (Wert unter -VERLOCKEND_CP, wie
// „verlockend, aber schlechter“): Der Gewinn liegt dann nur hinter dem Ende der Zeile, die Folge zeigt ihn. widerlegung.js unterscheidet die beiden Fälle (noch) nicht (wiring).
function verpasst(R,m){const ich=R.w?.z.find(e=>e.uci==R.uci);return ich?.pv.length>=2&&ich.cp>-Wl.K.VERLOCKEND_CP&&Wl.vorschau(m.after,ich.pv.slice(1),Wl.K.FOLGE_MAX).art=='nichts'}
// BE.12: Rechenfunktion für widerlegung.js wie wlFolge, Zeitgrenze bis ab jetzt (jeder Teil, auch „Mehr“, bekommt eine neue). c merkt
// sich die Werte je Stellung, damit urteilKurz nach begruendungKurz nichts doppelt rechnet.
function rechner(bis,c=new Map()){const t0=Date.now();
 return async(f,{alle})=>{const k=f+(alle?' alle':'');if(c.has(k))return c.get(k);if(Date.now()-t0>bis)throw Error('Zeit');
  const r=await analyse(f,{ms:FOLGE_MS,multi:alle?new Chess(f).moves().length:4});c.set(k,r);return r}}
function urteilRechne(fen,m,c){return Wl.urteilKurz(fen,m.san,rechner(URTEIL_BIS,c)).catch(sonst(null))}
async function urteilMehr(R,c){const lebt=alive;const U=await rechnend(()=>Wl.urteilMehr(R,rechner(URTEIL_BIS,c)).catch(sonst(null)));lebt();return U}
// BE.17: Faustregel (Fr.anwendung, PLAN.md Abschnitt 16, docs/faustregeln.md) nach Urteil und Begründung: der Gedanke hinter dem Zug, wann die
// Regel gilt, was hier herauskommt. Gerechnet nur, wenn das Brett eine Regel erkennen lässt (Zug-Regel oder Endspiel-Regel schon jetzt), über
// denselben Speicher c wie Urteil und Widerlegung (eine Zeile aus „alle“ ersetzt die vier Zeilen); nie vor dem ersten Absatz oder dem ersten
// Schritt der Folge. Scheitert der Zug taktisch (vorrang), steht die Widerlegung schon da: nur der Satz zur Kontrolle (Blickschule, Frage 4),
// kein Knopf, denn geübt wird dann die Kontrolle, nicht das Endspiel. Sonst die drei Sätze, nur wenn alles gerechnet ist, und „Weiterüben“
// am Ende der Karte (mitIdee). Vor der Lösung (Fehlerkarte, Taktik, Zugkarte: der Lernende versucht es neu) nur der Satz zur Kontrolle,
// ohne Rechnung, denn Satz drei nennt den besten Zug; faustFolge entscheidet den Vorrang aus der gezeigten Folge (E = ihr Ergebnis).
// r: Rechenfunktion mit Zeitgrenze, wenn sie sich die mit einem anderen Teil teilt (Begründung auf „Mehr“). ohne1: Das Urteil sagte die Faustregel zum Tausch schon (urteilKurz, faustregel); dann ohne den ersten Satz.
const FAUST_BIS=20e3;let UEBEN=null,MERK_REGEL=null;   // BE.20: MERK_REGEL = Kennung der Regel, die zuletzt ganz gezeigt wurde und galt
// BE.21: nie nach einer richtig gelösten Aufgabe (richtigZeig ruft sie nicht), nur für einen abweichenden Zug oder eine eigene Idee, und eine
// Absicht nur, wenn faustregeln.js sie nicht als mehrdeutig meldet (FR.5, Feld eindeutig)
const klar=r=>r&&r.eindeutig!==false;
const faustMag=(fen,m)=>Fr.erkenne(fen,m.san).some(klar)||!!Fr.endRegel(m.after,m.color);
function faustRechne(fen,m,c,r=rechner(FAUST_BIS,c)){if(!faustMag(fen,m))return Promise.resolve(null);
 return Fr.anwendung(fen,m.san,(f,o)=>!o?.alle&&c.has(f+' alle')?Promise.resolve(c.get(f+' alle')):r(f,o)).catch(sonst(null))}
function faustSag(A,{anders=false,ohne1=false}={}){if(!klar(A?.regel))return;ank=0;if(A.vorrang){say(A.kontrolle,'');return}if(anders||!A.fertig)return;
 // BE.23: jeder Satz für sich; Gedanke und Bedingung stehen je Regel fest und sprechen, der letzte enthält Züge und bleibt stumm
 // ZG.5: der letzte nennt die Abwicklung bzw. das Endspiel nach dem Zug (hierAb, hierStill) oder den Zug selbst; die Schicht führt sie dort vor
 const S=ohne1&&A.regel.id=='figuren-tauschen'?A.saetze.slice(1):A.saetze,ab=A.abwicklung,f3=Fr.REGEL[A.regel.id].pruefung=='endspiel'?ab.schritte[0]?.fen??ab.ende:A.fen;
 S.forEach((t,i)=>i<S.length-1?say(de(t),'',de(t)):say(de(t),'',null,{fen:f3}));if(A.verweis)UEBEN=A.verweis;
 if((A.endPruefung||A.pruefung)?.gilt===true)MERK_REGEL=(A.endPruefung?A.endRegel:A.regel).id}
// nach einer gezeigten Folge mit Ergebnis E: Vorrang ohne Rechnung; sonst nur mit voll (die Aufgabe ist gelöst) die ganze Anwendung
async function faustFolge(fen,m,E,c,{voll=false,ohne1=false}={}){const r=Fr.erkenne(fen,m.san).find(klar);if(r&&E&&E.art!='nichts'){ank=0;say(Fr.kontrolle(r.id),'');return}
 if(voll)await faustNach(faustRechne(fen,m,c),{ohne1})}
// p: Promise aus faustRechne; „Ich rechne …“ nur, solange sie noch läuft
async function faustNach(p,o){const lebt=alive;const offen={};let A=await Promise.race([p,Promise.resolve(offen)]);if(A===offen){A=await rechnend(()=>p);lebt()}faustSag(A,o)}
async function urteilWege(R,back){for(const [k,W] of [[KARTE.dein,R.wege.dein],[KARTE.best,R.wege.best]])if(W.schritte.length){ank=0;say(k,'stat');await folgeZeig(null,W,back,'Weiter',{vor:true,schluss:null,pointe:W==R.wege.best?new Map():null})}
 if(back)B.set(back.fen,{last:back.last})}
// BE.19: Gesamtlage und Rangliste aus den Werten vor dem Zug (w, rechnet nichts), hinter „Mehr“; nennt den besten Zug, darum nie, solange
// die Aufgabe offen ist (anders). Der Platz des Zugs u nur, wenn er nicht schon in der Liste steht.
function rangZeig(w,u){if(!w?.z.length)return;const G=Wl.gesamtlage(w),L=Wl.rangliste(w,u);ank=0;say(de(G.satz),'stat',null);say(de(L.satz),'stat',null);
 if(L.ich&&!L.z.some(x=>x.uci==u))say(de(L.ich.satz),'stat',null)}
// „geht“ auf „Mehr“: Gesamtlage und Rangliste, Unterschied der beiden Wege, dann die Wege
// BE.17: nach dem Unterschied die Faustregel (das Urteil hat ihren Tauschsatz schon gesagt)
async function wegeZeig(R,back,platz=true,c=new Map()){rangZeig(R.w,platz?R.uci:null);const U=await urteilMehr(R,c);if(U?.unterschied){ank=0;say(de(U.unterschied.satz),'')}
 await faustNach(faustRechne(R.fen,Wl.zug(R.fen,R.uci),c),{ohne1:!!R.faustregel});if(U?.wege)await urteilWege(U,back)}
// BE.19: rang: nach dem Absatz der Platz des Zugs unter allen Zügen („Eigene Idee prüfen“); c: Werte der Stellung aus früheren Rechnungen
async function beurteilt(m,back,{knopf=null,anders=null,vorab=null,rang=false,c=new Map()}={}){const lebt=alive;B.set(m.after,{last:m});B.flag(m.to);const R=await rechnend(()=>urteilRechne(back.fen,m,c));lebt();
 const t=R?.urteil?.t;if(!t){if(vorab)say(...vorab);await widerlegt(m,back,{knopf});return null}
 const vp=t=='fehler'&&verpasst(R,m),u=vp?KARTE.chance.replace('{zug}',m.san):R.urteil.satz;
 ank=0;say(de(anders?[u,R.absicht?.satz,R.faustregel?.satz].filter(Boolean).join(' '):R.text.replace(R.urteil.satz,u)),{genau:'good',geht:'',fehler:'trap'}[t],vorab?.[2]??vorab?.[0]);
 if(rang&&!anders){const L=Wl.rangliste(R.w,R.uci);if(L.ich)say(de(L.ich.satz),'stat',null)}
 const voll=!!knopf&&!anders,ohne1=!!R.faustregel;   // BE.17: voll = die Aufgabe ist gelöst (eigene Idee), sonst versucht der Lernende es neu
 if(vp){ank=0;say(KARTE.chanceGrund,'');if(voll)await faustNach(faustRechne(back.fen,m,c),{ohne1})}
 else if(t=='fehler'){let F=null;try{if(await rechnend(()=>(F=stueckweise(m.after,rechner(URTEIL_BIS,c))).schritt(0))){lebt();
   await folgeZeig(m,F,back,knopf,{pointe:rang&&!anders?c:null,nach:()=>faustFolge(back.fen,m,F.W?.ergebnis,c,{voll,ohne1})});return t}}finally{if(F)F.halt=true}lebt()}
 else if(t=='geht'&&!anders){const k=await choose([['Mehr','m'],[knopf||'Weiter','w',1]]);lebt();if(k!='m'){if(!knopf)B.set(back.fen,{last:back.last});return t}
  await wegeZeig(R,back,!rang,c);if(knopf){await choose([[knopf,1,1]]);lebt()}return t}
 else if(t=='genau'){if(!anders)return t;say(anders,'')}
 if(knopf){await choose([[knopf,1,1]]);lebt()}else await wrongShow(m,[],back);return t}
// BE.11: Zug aus der Partie (san, Stellung davor fen) am Ende der Fehlerkarte als Widerlegung. v: derselbe Zug als verlockender Zug
// aus richtigZeig (mit frueher); mit Widerlegung (unter „Mehr“ gerechnet) ohne neue Rechnung, sonst wie widerlegt
// BE.17: danach die Faustregel zum Partiezug (Nachbesprechung des eigenen Zugs; PLAN.md 16, Pflichtfall …Td8)
async function partieZeig(fen,san,v=null,ent=null){const pm=Wl.zug(fen,san);if(!pm)return;say(de(Wl.FEST.partie.replace('{zug}',pm.san)),'');const c=new Map();
 if(!v?.widerlegung)return widerlegt(pm,{fen},{knopf:'Weiter',faust:c});const nach=()=>faustFolge(fen,pm,v.widerlegung.ergebnis,c,{voll:true});
 if(v.widerlegung.schritte.length)return folgeZeig(pm,v.widerlegung,{fen},'Weiter',{schluss:v.fehler,pointe:new Map(),nach,ent});say(de(v.fehler),'');await nach()}
// BE.10: Begründung des richtigen Zugs m (fen = Stellung davor; Wl.begruendungKurz/begruendungMehr, PLAN.md Abschnitt 15.1). Zuerst
// Lage, Zug und gleich gute Züge als ein Absatz nach höchstens zwei Rechnungen (BE.12), dann dann() (eigene Sätze der Karte); Folge
// (einziger Zug) und verlockende Züge werden erst auf „Mehr“ gerechnet, mit Hinweis. Je Teil höchstens RICHTIG_BIS; was dann fehlt,
// sagt die jeweilige Folge selbst, nicht der Absatz. Liegt der Zug mehr als GLEICH_GUT_CP hinter dem besten, kommt das Urteil (BE.11),
// aber nur bei „geht“, Wege auf „Mehr“; ein Fehler bleibt stumm, denn die Karte hat den Zug schon angenommen. urteil:false, wo die Karte
// schon „Genau.“ gesagt hat (eigene Fehler: der schnelle Weg) und in der Zugkarte (dort gilt der Lektionszug, nicht der beste der Engine).
// R.mehr: „Mehr“ wurde geöffnet (dann mit Folge und Widerlegungen). frueher: früher hier gespielter Zug (Fehlerkarte);
// back: Stellung, auf der das Brett danach steht. Der alte gain()-Satz über den Zug der Engine statt des gespielten entfällt.
// BE.16: eintrag: die Karte hat den Zug schon mit einem geprüften Eintrag aus warum.json erklärt (Zugkarte). Der genügt; der allgemeine
// Absatz (Lage, Zug, gleich gut) kommt dann erst auf „Mehr“ und wird erst dann gerechnet, damit nicht zwei Erklärungen dasselbe sagen.
// Gibt es keinen Absatz (Engine aus, Lektionszug mehr als GLEICH_GUT_CP hinter dem besten), bleibt „Mehr“ nicht leer: die Lage und
// LEKTION_PLAN bzw. FEST.offen.
const RICHTIG_BIS=15e3,LEKTION_PLAN=KARTE.lektionPlan;
// BE.20: c = Speicher der Aufgabe (Tipp, Urteil und Merksatz rechnen dieselben Stellungen); ent: Folgeentscheidungen in der Folge
async function richtigZeig(fen,m,{frueher=null,back=null,dann=null,urteil=true,eintrag=false,c=new Map(),ent=null}={}){const lebt=alive;
 if(eintrag){dann?.();dann=null;const k=await choose([['Mehr','m'],['Weiter','w',1]]);lebt();if(k!='m')return null}
 let R=await rechnend(()=>Wl.begruendungKurz(fen,m.san,rechner(RICHTIG_BIS,c),{frueher}).catch(sonst(null)));lebt();
 const ok=R?.lage&&R.verlust<=Wl.K.GLEICH_GUT_CP;if(ok)say(de([R.lage.satz,R.satz,R.gleich?.satz].filter(Boolean).join(' ')),'good');dann?.();
 if(eintrag&&!ok){say(R?.lage?`${de(R.lage.satz)} ${LEKTION_PLAN}`:Wl.FEST.offen,'');return null}
 if(!ok&&R?.lage&&urteil){const U=await urteilRechne(fen,m,c);lebt();if(U?.urteil?.t=='geht'){ank=0;say(de(U.text),'');const k=await choose([['Mehr','m'],['Weiter','w',1]]);lebt();if(k=='m')await wegeZeig(U,back,true,c)}return null}
 if(!ok)return null;const k=await choose([['Mehr','m'],['Weiter','w',1]]);lebt();if(k!='m')return R;
 // BE.19: Gesamtlage und Rangliste auf jedem „Mehr“, ohne Rechnung; BE.21: keine Faustregel nach einem richtigen Zug (der Lernende hatte
 // den Gedanken nicht; PLAN.md 16)
 const rm=rechner(RICHTIG_BIS,c);rangZeig(R.w,R.uci);if(R.stufe<2)return{...R,mehr:true};
 const M=await rechnend(()=>Wl.begruendungMehr(R,rm).catch(sonst(null)));lebt();if(!M)return R;R={...M,mehr:true};
 if(R.folge?.schritte.length)await folgeZeig(m,R.folge,back,'Weiter',{vor:true,schluss:null,pointe:c,ent});
 for(const v of R.verlockend){ank=0;say(de(v.satz),'trap');if(v.widerlegung.schritte.length)await folgeZeig(Wl.zug(fen,v.uci),v.widerlegung,back,'Weiter',{schluss:v.fehler,pointe:c});else say(de(v.fehler),'')}
 if(back)B.set(back.fen,{last:back.last});return R}
// BE.19: „Eigene Idee prüfen“ (PLAN.md 16.1) nach einer Fehler-, Taktik- oder Zugkarte, wenn die Karte bewertet ist (zählt nicht für die
// Note). I = {fen, last, c}: Stellung der Karte vor dem Zug, c der Speicher der Karte (BE.22: eine Rechnung, derselbe Zug hat in Rangliste und Idee denselben Wert), auch über mehrere Ideen. Der Lernende zieht einen
// beliebigen Zug und bekommt Urteil, Absicht, Widerlegung als Folge und seinen Platz in der Rangliste (beurteilt ohne anders: die
// Aufgabe ist gelöst, der beste Zug darf fallen). l: die Knöpfe, die sonst nach der Karte kämen; mitIdee gibt den gewählten Wert zurück.
const IDEE='Eigene Idee prüfen',IDEE_ZUG=KARTE.ideeZug;
// BE.17: Hat die Karte eine Faustregel mit Übung gezeigt (UEBEN), läuft die Übung auf „Weiterüben“ hier, dann geht es mit diesen Knöpfen weiter.
const UEBEN_K='Weiterüben';
async function mitIdee(I,l){const lebt=alive;for(;;){const u=UEBEN,x=u&&uebung(u),k=await choose([...(I?[[IDEE,IDEE]]:[]),...(x?[[`${UEBEN_K}: ${x.titel}`,UEBEN_K]]:[]),...l]);lebt();
 if(k===UEBEN_K){UEBEN=null;await uebenZeig(x);continue}if(k!==IDEE){UEBEN=null;return k}await ideeZeig(I)}}
const uebung=v=>{const E=v.art=='endspiel'&&ENDSPIELE.find(e=>e.id==v.id),L=v.art=='lektion'&&LESSONS.find(l=>l.id==v.id);return E?{E,titel:E.titel}:L?{L,titel:L.title}:null};
async function uebenZeig({E,L}){const lebt=alive;$('#talk').replaceChildren();if(L){await lesson(L);lebt();return}const r=await ending(E);lebt();const k=K?.karten.get('e|'+E.id);if(LZ&&k){Ln.antwort(LZ,k,r);save()}}
async function ideeZeig(I){const lebt=alive;I.c??=new Map();B.set(I.fen,{last:I.last});ask(IDEE_ZUG);const{m}=await input(new Chess(I.fen).turn());lebt();ask('');
 await beurteilt(m,{fen:I.fen,last:I.last},{knopf:'Weiter',rang:true,c:I.c});lebt();B.set(I.fen,{last:I.last})}
// BE.20 (PLAN.md 16.2): Denkimpuls und Merksatz über den Speicher c der Aufgabe. Wl.denkimpuls rechnet dieselben zwei Stellungen wie
// urteilKurz und begruendungKurz (alle Züge, Nullzug); nach der Begründung kostet der Merksatz darum keine Rechnung.
const IMPULS_BIS=8e3;
const impuls=(fen,c)=>Wl.denkimpuls(fen,rechner(IMPULS_BIS,c)).catch(sonst(null));
// Satz des Denkimpulses, nur wenn er keinen guten Zug nennt (Wl.verraet: der beste und jeder gleich gute, auch als Zielfeld) -> Satz | null
const impulsSatz=(fen,I)=>I?.lage&&I.satz&&!Wl.verraet(fen,I.w,I.satz).length?I.satz:null,
 festV=t=>Object.values(Wl.FEST).includes(t)?t:null;   // feste Sätze sprechen (BE.18), gefüllte (mit Feld) bleiben stumm
// Tipp mit dem Denkimpuls als erster Stufe, auf Wunsch (nicht von selbst: das Abrufen ohne Hilfe bleibt). stufe(k): die alten Stufen
// ab 0. Der Impuls wird beim ersten Druck gerechnet; gibt es keinen (Engine aus, Satz verriete die Lösung), beginnt der Tipp mit
// stufe(0). noch(): die Stellung steht noch (der Lernende hat während der Rechnung nicht gezogen).
function tippMitImpuls(fen,c,stufe,noch=()=>true){let n=0,warte=false;return async()=>{const lebt=alive;if(warte)return;
 if(!n){warte=true;const I=await rechnend(()=>impuls(fen,c)).finally(()=>warte=false);lebt();n=1;if(!noch())return;const t=impulsSatz(fen,I);if(t){ank=0;say(t,'',festV(t));return}}
 stufe(n++-1)}}
// Merksatz am Ende der Aufgabe, höchstens einer (Wl.wiedererkennung): beschreibt die Lage vor dem ersten Zug, nicht den Zug. pointe: die
// Aufgabe hatte eine Folgeentscheidung; regel: Kennung einer Faustregel, die in der Aufgabe gerechnet wurde und galt. -> Merksatz | null
async function merkSag(fen,c,{pointe=false,regel=null}={}){const lebt=alive;const g=()=>impuls(fen,c),I=await(c.has(fen+' alle')?g():rechnend(g));lebt();
 const M=Wl.wiedererkennung(I,{pointe,faustregel:regel?Fr.REGEL[regel]:null});if(M){ank=0;say(M.satz,'good')}return M}
// BE.26: Zeile pv ab fen statt des alten Einzeilers aus gain(): der erste Zug mit seinem Grund (Bausteine wie ein Schritt der Folge)
// und das Ergebnis vom Brett entlang der Zeile (Wl.vorschau, keine Rechnung); „noch kein Material“ nur mit nichts. -> Text | ''
function zeile(fen,pv,{nichts=false}={}){const m=pv?.length?Wl.zug(fen,pv[0]):null;if(!m)return'';const E=Wl.vorschau(fen,pv,Wl.K.FOLGE_MAX);
 return[zugSatz(fen,m.san,pv[2]),nichts||E.art!='nichts'?de(E.satz):''].filter(Boolean).join(' ')}
// BE.26: Erklärung nach jeder Karte „sicher oder Fehler“ (Partieblick, auch mit eigenen Zügen; Kontrast; Sicher oder Falle), ohne
// eigenes Urteil: das sagt die Karte (sonst doppelt, BE.13). m = Zug auf fen, fehler = der Zug verliert etwas (laut Karte).
// Fehler (BE.33): Fehlerkarten zeigen nur Züge, die wirklich etwas verlieren (Wl.verliert; verpasste Chancen kommen in dieser Frage nicht
// vor), also gibt es hier keinen Satz zur verpassten Chance. Nach einer Rechnung mit allen Zügen vor dem Zug, ohne „Mehr“: Gewinnt der Gegner
// entlang der Zeile des Zugs Material oder setzt matt (vorschau, FOLGE_MAX wie die Folge), zuerst dieses Ergebnis, dann der beste Weg mit
// Grund (zeile), dann die Widerlegung Zug um Zug (stueckweise, BE.15). Sonst (der Zug kostet Stellung, nicht Material) keine Folge stiller
// Züge: die Lage danach (nur „schlechter“ oder „verloren“, sonst kein Satz), die stärkste Antwort des Gegners aus derselben Zeile, der beste
// Weg mit Grund und Pfeil auf der Stellung vor dem Zug. Ohne Rechnung (Engine aus, Fehlschlag) die Widerlegung als Folge.
// Sicher (BE.32, nach richtigem wie falschem Urteil): eine Rechnung mit allen Zügen nach dem Zug; daraus in dieser Reihenfolge, was der
// Zug leistet („Dein Zug: …“, beim stillen Zug die Absicht), warum die naheliegenden Schläge und Schachs des Gegners nichts gewinnen
// (schlaege; der erste verlockende mit seiner Widerlegung als Folge; gibt es keine, KARTE.keinSchlag), die stärkste Antwort des
// Gegners auf dem Brett (antwortZeig, BE.25), wie du danach stehst und dein nächster Zug mit Grund und Pfeil. Jeder Satz mit einem Zug
// des Gegners nennt ihn (wer, KARTE.gegner). stat: Satz der Karte danach (Quelle, Monat). Hinter „Mehr“
// Gesamtlage und Rangliste vor dem Zug und „Eigene Idee prüfen“. Ist die Partie nach dem Zug vorbei, gibt es nichts zu erklären.
// BE.32: Naheliegende Schläge und Schachs des Gegners nach dem sicheren Zug m (w = Werte nach m, alle Züge, aus Sicht des Gegners):
// jeder Schlag auf das Feld des Zugs und alles, was Wl.naheliegend nennt; Schläge nach dem Wert der Figur vor Schachs, höchstens
// VERLOCKEND_MAX, die verlockenden immer zuerst ausgewählt (sie tragen die Widerlegung) und zuletzt gezeigt. t: 'verlockend' (Wl.verlockende: verliert mindestens VERLOCKEND_CP; Satz mit verlockendSatz), 'zurueck' (holt nur
// zurück, was der Zug nahm), 'nichtsGewinn'. Material entlang der Zeile ab fen gezählt, vor dem Zug: sonst hieße das Zurückschlagen
// „gewinnt einen Bauern“. Gewinnt der Gegner entlang der Zeile doch Material, fällt der Zug weg, statt dass ein Satz lügt.
// -> {l:[{san, uci, cp, t, verlust?}], n: Zahl der Schläge und Schachs vor dem Wegfallen (0: KARTE.keinSchlag)}
// Satz zum eigenen Zug san auf fen (weiter = dein Zug danach, für 'vor'): Bausteine wie ein Schritt der Folge; ohne Baustein die Absicht
// („Sf3. Du entwickelst den Springer.“) statt „ist ein stiller Zug“, wo es eine gibt
function zugSatz(fen,san,weiter=null){const b=Wl.bausteine(fen,san,weiter,true);return de(b.length?Wl.satz({fen,san,b}):Wl.stillSatz(fen,san,weiter)??san+'.')}
const WERT={p:1,n:3,b:3,r:5,q:9,k:0};
function schlaege(fen,m,w){const fl=Wl.flach(m.after),V=Wl.verlockende(m.after,w,null),vz=new Map(V.map(v=>[v.uci,v]));
 const K=w.z.map(e=>({e,z:Wl.zug(m.after,e.uci)})).filter(({e,z})=>vz.has(e.uci)||(z.captured||/[+#]$/.test(z.san))&&(z.captured&&z.to==m.to||Wl.naheliegend(m.after,e.uci,fl)));
 const rang=z=>z.captured?WERT[z.captured]*10:1,lv=[],lo=[],max=Wl.K.VERLOCKEND_MAX;
 for(const {e,z} of K.sort((x,y)=>rang(y.z)-rang(x.z))){if(vz.has(e.uci)){lv.push({...vz.get(e.uci),t:'verlockend'});continue}
  if(Wl.vorschau(fen,[Wl.uci(m),...e.pv],Wl.K.FOLGE_MAX+1).n<0)continue;
  lo.push({san:e.san,uci:e.uci,cp:e.cp,t:z.captured&&m.captured&&z.to==m.to?'zurueck':'nichtsGewinn'})}
 return{l:[...lo.slice(0,Math.max(0,max-lv.length)),...lv.slice(0,max)],n:K.length}}
async function urteilErklaer(fen,m,fehler,{stat=null,c=new Map()}={}){const lebt=alive;const halt=F=>{if(F)F.halt=true},back={fen,last:null};
 const alle=f=>rechnend(()=>rechner(URTEIL_BIS,c)(f,{alle:true})).catch(sonst(null)).then(r=>(lebt(),r?.length?{r,w:Wl.lies(f,r)}:null));
 const folgeAb=async(z,o,b)=>{let F=null;try{if(await rechnend(()=>(F=stueckweise(z.after,rechner(URTEIL_BIS,c))).schritt(0))){lebt();await folgeZeig(z,F,b,'Weiter',o);return true}}finally{halt(F)}lebt();return false};
 if(new Chess(m.after).isGameOver()){if(stat)say(stat,'stat',null);return}
 if(fehler){const V=await alle(fen),u=Wl.uci(m),ich=V?.w.z.find(e=>e.uci==u),bz=V?.w.z[0],z=bz&&bz.uci!=u&&Wl.zug(fen,bz.uci),E=ich&&Wl.vorschau(m.after,ich.pv.slice(1),Wl.K.FOLGE_MAX),wo=ich&&Wl.wort(ich.cp),
   weg=()=>{if(z){ank=0;say(KARTE.best,'stat');say(zeile(fen,bz.pv),'')}};
  if(E&&E.art=='nichts'){if(/schlechter|verloren/.test(wo)){ank=0;say(KARTE['danach '+wo],'')}await antwortZeig(m.after,ich.pv[1]&&{pv:ich.pv.slice(1)});weg();if(z){B.set(fen);B.arrows([[z.from,z.to]])}}
  else{if(E){ank=0;say(de(E.satz),'')}weg();if(!await folgeAb(m,{},back))await antwortZeig(m.after)}}
 else{const A=await alle(m.after),w=A?.w,b=w?.z[0];ank=0;say(`${KARTE.deinZug} ${zugSatz(fen,m.san,b?.pv[1])}`,'');
  if(b){const S=schlaege(fen,m,w);let F=false;if(!S.n)say(KARTE.keinSchlag,'');
   for(const v of S.l){const vm=Wl.zug(m.after,v.uci);if(v.t!='verlockend'){say(`${KARTE.gegner} ${de(KARTE[v.t].replace('{zug}',vm.san))}`,'');continue}
    say(`${KARTE.gegner} ${de(Wl.verlockendSatz(w,v))}`,'');if(!F){F=true;await folgeAb(vm,{schluss:KARTE.waereGegner.replace('{zug}',vm.san),ich:m.color},{fen:m.after,last:m});B.set(m.after,{last:m})}}}
  await antwortZeig(m.after,A?.r[0]);
  if(b){ank=0;say(KARTE['danach '+Wl.wort(-b.cp)],'');const zb=Wl.zug(m.after,b.uci),n=zb&&b.pv[1]&&Wl.zug(zb.after,b.pv[1]);
   if(n){say(`${KARTE.naechster} ${zugSatz(zb.after,n.san,b.pv[3])}`,'');B.arrows([[n.from,n.to]])}}}
 if(stat)say(stat,'stat',null);
 if(await choose([['Mehr','m'],['Weiter','w',1]])!='m'){lebt();return}lebt();
 const V=await alle(fen);B.set(fen);rangZeig(V?.w,Wl.uci(m));
 await mitIdee({fen,last:null,c},[['Weiter',1,1]]);lebt()}
// ---------- Taktik (Lichess-Aufgaben: [id,fen,züge,wertung,themen])
// BE.20: Folgeentscheidungen einer Aufgabe (folgeZeig). gesehen: Stellungen, an denen der Lernende in der Aufgabe schon gezogen hat.
// Jede Antwort geht als eigene Antwort ins Protokoll (y 'folge', id aus Stellung und erwartetem Zug), getrennt von der Note der Karte.
const entNeu=(gesehen=[])=>({n:0,pointe:false,gesehen:new Set(gesehen),log:(E,r,sek)=>{if(!LZ)return;
 Ln.log(LZ,{k:'a',y:'folge',id:'fe:'+Wl.epd(E.fen)+':'+E.erwartet.uci,o:r.t=='richtig'||r.t=='gleich'?1:0,s:Math.round(sek*10)/10});save()}});
async function pickPuzzle(theme){const P=await puz();if(!P.length)return null;const seen=new Set(S.seen),weak=Object.entries(S.th).filter(([,v])=>v[1]>=5).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,4).map(v=>v[0]),t=theme||(weak.length&&Math.random()<.45?rnd(weak):null);
 const aim=S.r-60+Math.random()*120;for(const span of [80,160,300,700,3e3]){const l=P.filter(p=>Math.abs(p[3]-aim)<span&&!seen.has(p[0])&&(!t||p[4].split(' ').includes(t)));if(l.length)return rnd(l)}const alt=theme?P.filter(p=>p[4].split(' ').includes(theme)):P;return rnd(alt.sort((a,b)=>Math.abs(a[3]-S.r)-Math.abs(b[3]-S.r)).slice(0,25))}
async function puzzle(theme,fixed){const lebt=alive;const p=fixed||await pickPuzzle(theme);lebt();if(!p){say('Die Taktikaufgaben sind noch nicht geladen. Öffne die App einmal mit Internet.');return}const[id,fen,ms,rt,th]=p,c=new Chess(fen),u=ms.split(' '),side=c.turn()=='w'?'b':'w';let clean=true,h=0,bad=0,tp=0;const wc=new Map(),von=[];let tp1=null;MERK_REGEL=null;const prev=LZ?.karten['t|'+id],themes=th.split(' '),T=themes.find(t=>THEME[t]&&!/^mateIn|sacrifice/.test(t))||themes.find(t=>THEME[t]);
 B.set(fen,{side});await pause(550);let m=mv(c,u[0]);B.set(c.fen(),{last:m});tick();ask(`${side=='w'?'Weiß':'Schwarz'} am Zug. ${themes.includes('hangingPiece')?'Welche gegnerische Figur ist ungedeckt?':/mate|Mate/.test(th)?'Schau zuerst nach Schachs, dann Schlagzügen, dann Drohungen.':rnd(['Schau zuerst nach Schachs, dann Schlagzügen, dann Drohungen.','Was hat der letzte Zug deines Gegners aufgegeben?'])}`);
 const t0=performance.now();let k1=null;for(let i=1;i<u.length;i+=2){h=0;for(;;){const f=c.fen(),g=new Chess(f),want=mv(g,u[i]);
   const st=k=>{if(!k&&T)say(`Motiv: ${THEME[T][0]}. ${THEME[T][1]}`);else if(k<2)B.hint(want.from);else B.arrows([[want.from,want.to]])};   // BE.20: beim ersten Zug zuerst der Denkimpuls
   acts([['Tipp',()=>{clean=false;tp++;if(i==1)return(tp1??=tippMitImpuls(f,wc,st,()=>c.fen()==f))();st(h++)}],['Lösung',()=>{clean=false;bad++;B.arrows([[want.from,want.to]])}]]);
   const{m:a}=await input(side);lebt();
   if(a.lan==want.lan||a.san.endsWith('#')){k1??={f,a,m};von.push(f);c.move(a.san);if(a.san.endsWith('#'))i=u.length;break}
   clean=false;bad++;acts([]);await beurteilt(a,{fen:f,last:m},{anders:ANDERS,vorab:[`${de(a.san)}. Das ist es nicht.`],c:wc});lebt()}
  if(i+1<u.length){await pause(450);m=mv(c,u[i+1]);B.set(c.fen(),{last:m});tick()}}
 acts([]);ask('');const e=1/(1+10**((rt-S.r)/400)),K=S.hist.length<40?40:20,d=Math.round(K*((clean?1:0)-e));S.r+=d;S.hist.push([Date.now(),S.r]);S.seen.push(id);for(const t of themes)if(THEME[t]){const q=S.th[t]??=[0,0];q[1]++;if(clean)q[0]++}done('puz');
 say(`${clean?rnd(['Richtig!','Sauber gelöst!','Genau so!']):'Gelöst, aber mit Hilfe.'} ${T?`${THEME[T][0]}. ${THEME[T][1]}`:''}`,'good');say(`Aufgabe ${rt}, deine Taktikzahl ${S.r} (${d>=0?'+':''}${d})`,'stat',null);const sek=(performance.now()-t0)/1e3;if(prev?.t1!=null)say(`Wiedersehen: Letztes Mal ${Math.round(prev.tl??prev.t1)} s, jetzt ${Math.round(sek)} s.`,'stat',null);
 // BE.10: Begründung des ersten Zugs erst nach der Lösung (sonst nähme „Mehr“ den Rest der Aufgabe vorweg), auf der Stellung davor
 // BE.20: in der Folge nur dort Folgeentscheidungen, wo die Aufgabe nicht schon gefragt hat; am Ende der Merksatz
 if(k1){B.set(k1.f,{last:k1.m});B.arrows([[k1.a.from,k1.a.to]]);const ent=entNeu(von);await richtigZeig(k1.f,k1.a,{back:{fen:k1.f,last:k1.m},c:wc,ent});lebt();await merkSag(k1.f,wc,{pointe:ent.pointe,regel:MERK_REGEL});lebt()}return{ok:!bad,tipp:tp>0,fehl:bad,sek,clean,id,idee:k1&&{fen:k1.f,last:k1.m,c:wc}}}
async function tactics(theme){const lebt=alive;await lernen();lebt();for(;;){const r=await puzzle(theme);lebt();if(r){Ln.antwort(LZ,K.karten.get('t|'+r.id),r);save()}await mitIdee(r?.idee,[['Nächste Aufgabe',1,1]]);lebt()}}
// ---------- Eigene Fehler
// Erklärkarte aus dem Profil: erst die Frage, Tipp auf Knopfdruck, nach Lösung oder Fehlversuch Erklärung und Merksatz
function erklaere(d){say(d.warum);if(d.uebersehen)say(d.uebersehen);if(d.merksatz)say(d.merksatz,'good');const k=[d.denkfehler,d.motiv&&d.motiv!='keins'?d.motiv:''].filter(Boolean).join(' · ');if(k)say(k,'stat',null)}
// MA.5 Rückweg: „Das hast du gedacht: …“, die Ursache in einem Satz, der bessere Zug als Pfeil auf der Stellung vor dem Fehler
async function gedachtZeig(g){let m=null;try{m=g.besser?new Chess(g.fen).move(g.besser):null}catch{}B.set(g.fen,{side:g.fen.split(' ')[1]});say(`${Mk.gedacht(g)} ${Mk.ursacheSatz(g)}${m?` Besser war ${de(m.san)}.`:''}`,'stat');if(m)await still(1600,[[m.from,m.to]])}
async function mistake(x){const lebt=alive;const c=new Chess(x.fen),side=c.turn(),d=Pr.karte(x.fen),dg=[Mk.stelle(Mk.denken(Pr.profil()),x.fen)].find(g=>g?.zug==x.san),au=dg&&Mk.URSACHEN[dg.ursache].auftrag;let erk=false;B.set(x.fen,{side});if(au)ask(`Aus deiner Partie: ${de(x.san)} war nicht gut. ${au}`,'',`Aus deiner Partie. Finde etwas Besseres als diesen Zug: ${de(x.san)}.`);else ask(d?.frage?`Aus deiner Partie: ${de(x.san)} war nicht gut. ${d.frage}`:`Aus deiner Partie. Finde etwas Besseres als diesen Zug: ${de(x.san)}.`,'',`Aus deiner Partie. Finde etwas Besseres als diesen Zug: ${de(x.san)}.`);const[b]=await analyse(x.fen,{ms:500});lebt();let wrong=0,h=0,sek=0,geht=false,pz=false,pv=null;const wc=new Map(),ent=entNeu();MERK_REGEL=null;const t0=performance.now(),dann=()=>{if(d&&!erk)erklaere(d);else if(x.motiv&&THEME[x.motiv])say(THEME[x.motiv][0]+'. '+THEME[x.motiv][1],'')};
 // BE.20: Tipp zuerst mit dem Denkimpuls, dann der Tipp der Karte, die Figur, der Pfeil
 const tipp=tippMitImpuls(x.fen,wc,k=>{if(d?.tipp&&!k)say(d.tipp);else k<(d?.tipp?2:1)?B.hint(b.pv[0].slice(0,2)):B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]])},()=>!sek);
 for(;;){acts([['Tipp',()=>{h++;tipp()}],['Was droht?',()=>threat(x.fen)]]);const{m}=await input(side);lebt();acts([]);const[r]=m.san.endsWith('#')?[{cp:-1e4,pv:[]}]:await analyse(m.after,{ms:350});lebt();const loss=b.cp+(r?.cp??0);
  if(loss<=50){ask('');sek=(performance.now()-t0)/1e3;say(`${de(m.san)}. Genau.`,'good');const rz=await richtigZeig(x.fen,m,{frueher:x.san,back:{fen:m.after,last:m},dann,urteil:false,c:wc,ent});lebt();
   pv=rz?.verlockend?.find(v=>v.frueher)??null;if(pv&&rz.mehr)pz=true;break}
  // BE.11: drei Urteile statt eines Satzes ohne Begründung; „geht“ löst die Karte mit Note 2 (wie „schwer“ in der Zugkarte), genau nach längerer
  // Rechnung wie der schnelle Weg
  const t1=performance.now(),u=await beurteilt(m,{fen:x.fen},{c:wc});lebt();if(m.san==x.san)pz=true;
  if(u=='genau'||u=='geht'){ask('');sek=(t1-t0)/1e3;geht=u=='geht';dann();break}wrong++;if(d?.warum&&!erk){erk=true;erklaere(d)}}
 // BE.11: am Ende der Partiezug als Widerlegung (PLAN.md 15.2), wenn er hier noch nicht gezeigt wurde (selbst gespielt oder unter „Mehr“)
 if(!pz){await partieZeig(x.fen,x.san,pv,ent);lebt()}
 if(dg){await gedachtZeig(dg);lebt()}
 // BE.20: Merksatz zur Wiedererkennung, außer die Karte aus dem Profil hat schon ihren eigenen gesagt (höchstens einer je Aufgabe)
 if(!d?.merksatz){await merkSag(x.fen,wc,{pointe:ent.pointe,regel:MERK_REGEL});lebt()}
 bump('fehler');if(x.art)bump('fehler:'+x.art);done('mist');return{ok:!wrong,tipp:h>0,fehl:wrong,sek,...(geht&&!wrong?{note:2}:{}),idee:{fen:x.fen,c:wc}}}
const faelligeFehler=()=>{const h=Ln.tag();return Object.entries(LZ.karten).filter(([,c])=>c.typ=='fehler'&&!c.fertig&&c.f<=h).map(([id,c])=>({id,typ:'fehler',fen:c.fen,san:c.san,seite:c.fen.split(' ')[1],best:c.best,motiv:c.motiv,art:c.art}))};
function addMistake(fen,san,art){if(LZ){const k=Ln.fehlerHinzu(LZ,fen,san,{art});save();return k}}
// Fehlerkarte außerhalb einer Einheit üben und verbuchen
async function uebe(x){const lebt=alive;const r=await mistake(x);lebt();Ln.antwort(LZ,x,r);save();await ursacheFragen(x);return r}
// Frage zur Ursache (TE.4): eigene Fehler im Browser, einmal je Fehler; „weiß nicht“ speichert nichts.
const GEFRAGT=new Set;
async function ursacheFragen(x){const lebt=alive;const e=X.F.find(y=>y.fen==x.fen&&y.art!='gut');if(!e||e.us||GEFRAGT.has(e.fen)||!('indexedDB'in window))return;GEFRAGT.add(e.fen);
 ask(URSACHE_FRAGE);const id=await choose(SELBST.map(s=>[s.text,s.id]));lebt();ask('');if(id==null)return;
 const n=await Pa.aendereFehler(e.fen,y=>selbstAuskunft(y,id)).catch(()=>null);if(n){e.us=n.us;KPD.t=0}}
// ---------- Partie mit Begleitcoach. S.help: 0 begleiten, 1 anstoßen, 2 still
const HILFE=['Begleiten','Anstoßen','Still'];
const rep=()=>repertoire(LESSONS,L=>(inRep(L.group)?2:0)+(gel(L)?1:0));
const play=async o=>{await game(o);tab('home')};
async function game({side,fen,lvl=S.lvl,ernst}){const lebt=alive;if(ernst)return ernstGame({side,ernst,lvl});const md=Md.an({art:'spiel',seite:side,fen},MDO);vtAn();await lernen();lebt();const c=new Chess(fen||undefined),names=await opens(),H=await human(),R=rep(),help=S.help,G=side=='w'&&!fen&&help<2?await begl():null;lebt();
 let prev=null,bad=[],name='',quit=false;const g={bg:new Set,say:0,lastPraise:-9,lastPlan:-9,back:0,crit:0,solved:0,row:0,fast:0,used:new Set,inBook:null,good:0,tries:{},counted:new Set};
 const no=()=>Math.floor(c.history().length/2),last=()=>c.history({verbose:true}).at(-1),nm=()=>{const n=names[c.fen().split(' ').slice(0,3).join(' ')];if(n&&n!=name){name=n;$('#title').textContent=Vt.nameDe(n)}};
 const once=k=>!g.used.has(k)&&g.used.add(k);
 const tell=(k,cls='',must)=>{if(help==2||(!must&&g.say>=10))return false;g.say++;say(satz(k),cls);return true};
 B.set(c.fen(),{side});say(side=='w'?'Du spielst Weiß.':'Du spielst Schwarz.');say(satz(help==2?'partie_start_stumm':'partie_start'));await md;lebt();
 while(!c.isGameOver()&&!quit){
  if(c.turn()!=side){acts([]);const u=await gegner(c,H,lvl);lebt();await still(350);const m=mv(c,u);Md.zug({san:m.san,vor:m.before});B.set(c.fen(),{last:m});tick();nm();continue}
  const f=c.fen(),lx=R[side+key(f)],t0=Date.now(),moves=c.moves().length;let gone=false,crit=null,tip=0,timer;
  const bg=G&&c.history().length&&once('bg'+key(f))?begleite(G,c.history(),{stufe:help,gesagt:g.bg}):[];for(const x of bg)say(x.t,x.cls,x.v);
  if(!lx&&g.inBook&&c.history().length<30&&once('buch')){const L=g.inBook;if(!g.dev&&c.history().length>3&&tell('buch_ende')&&c.history().length>=8&&L.kind=='main'&&help==0){say(satz('plan_aus_lektion'));say(L.idea)}}
  g.inBook=lx?lx.L:null;if(help<2&&!lx){const t=Pr.hinweis(f);if(t&&once('pr'+key(f)))say(t,'stat',null)}
  const pre=analyse(f,{ms:400,multi:3});pre.catch(()=>{});line(`Zug ${no()+1}`,c);const flip=()=>{const p=f.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';return p.join(' ')};
  const look=(async()=>{const r=await pre;lebt();if(gone)return;let thr=null;if(!lx&&!c.isCheck()&&r[0]&&r[0].cp<8500)thr=await analyse(flip(),{ms:180}).catch(sonst(null));lebt();if(gone&&!r[0])return;
   crit=lx?null:critical({r,thr,prev,fen:f,moves});const k0=key(f);if(crit&&!g.counted.has(k0)){g.counted.add(k0);g.crit++;crit.first=true}if(gone)return;
   if(crit){if(crit.kind!='einzig'||g.lastCrit==null||no()-g.lastCrit>=3){if(once(crit.key+k0)){g.lastCrit=no();tell(help==1?'einziger_zug':crit.key,'trap',crit.kind!='einzig')}}return}
   const st=await people(f,'selbst');if(gone)return;if((/Falle/.test(lx?.x.q||'')||st)&&once('f'+k0)&&tell('falle_warnung','trap')){if(st&&help==0)say(st,'stat',null);return}
   if(lx){if(help==0&&c.history().length>1&&!bg.length)timer=setTimeout(()=>{if(!gone&&!tip&&once('e'+k0))tell('eroeffnung_stufe1')},8000);return}
   if(help)return;const e=r[0].cp;
   if(endgame(c)){if(once('endspiel_einstieg'))return void tell('endspiel_einstieg');const k=endKeys(c,side,e).find(k=>!g.used.has(k));if(k&&once(k))tell(k);return}
   if(no()>=11&&no()-g.lastPlan>=8&&r[2]&&e-r[2].cp<40&&(!thr?.[0]||thr[0].cp+e<130)){const k=planKeys(c,side,e).find(k=>!g.used.has(k));if(k&&once(k)){g.lastPlan=no();tell(k)}}
  })().catch(()=>{});
  const hint=async()=>{tip++;clearTimeout(timer);if(lx){const x=lx.x,m=new Chess(f).move(x.m);if(tip==1)say(x.h||satz('eroeffnung_stufe1'),'',undefined,{ziel:x.h&&x.m});else if(tip==2){B.hint(m.from);say(satz('tipp_figur_'+m.piece))}else{B.arrows([[m.from,m.to]]);say(`${satz('eroeffnung_stufe3_dann_zug')}: ${de(x.m)}.`)}return}
   const r=await pre;lebt();if(gone||!r[0])return;const b=r[0].pv[0],m=new Chess(f).move({from:b.slice(0,2),to:b.slice(2,4),promotion:b[4]});if(tip==1)say(satz(tipKey(Wl.bausteine(f,m.san,r[0].pv[2]??null,true).filter(x=>x.t=='greift').length>1?'Gabel':zeile(f,r[0].pv),m.san)));else if(tip==2){B.hint(m.from);say(satz('tipp_figur_'+m.piece))}else{B.arrows([[m.from,m.to]]);say(`${satz('tipp_loesung_dann_zug')}: ${de(m.san)}.`)}};
  acts([[lx?'Wie ging das?':'Tipp',hint],['Was droht?',()=>threat(f)],['Zurück',()=>{if(c.history().length>=2){c.undo();c.undo();prev=null;pend({undo:1})}}],['Aufgeben',()=>pend({quit:1})]]);
  const a=await input(side);gone=true;clearTimeout(timer);lebt();if(a.quit){quit=true;B.can=null;break}if(a.undo){B.set(c.fen(),{last:last()});continue}Md.zug({san:a.m.san,vor:f});
  acts([]);const m=a.m,fast=Date.now()-t0<3000;await look;const[r0]=await pre;lebt();if(m.san.endsWith('#')){if(crit?.first&&!tip)g.solved++;c.move(m.san);break}
  const r1=(await analyse(m.after,{ms:250}))[0];lebt();const over=new Chess(m.after).isGameOver(),now=over?0:r1?-r1.cp:0,loss=Math.max(0,(r0?.cp??0)-now),book=lx&&(lx.all.has(m.san)||lx.x.ok?.[m.san]);
  const phase=endgame(new Chess(f))?'endspiel':c.history().length<24?'eroeffnung':'mittelspiel',kind=fast?'tempo':crit?.kind=='chance'?'chancen':'drohung';
  const note=()=>{addMistake(f,m.san);if(!bad.some(b=>b.f==f)){bad.push({f,san:m.san,text:r1&&!over?zeile(m.after,r1.pv,{nichts:true}):'Danach ist die Partie zu Ende.',loss,phase,kind})}};
  if(loss>=150&&now<400&&!book){
   if(kind=='chancen'&&now>-100){note();if(help<2&&once('verpasst'))say(satz('chance_verpasst'))}
   else{note();g.row=0;if(help<2&&g.back<3&&loss>=(help?300:150)&&r1&&!over){const n=g.tries[f]=(g.tries[f]||0)+1,e=zeile(m.after,r1.pv),show2=()=>{say(`${satz('fehler_stopp_stufe2_dann_zug')}: ${e}`,'trap');B.arrows([[r1.pv[0].slice(0,2),r1.pv[0].slice(2,4),'#d62b1f']])};
     if(n==1)say(satz('fehler_stopp_stufe1'),'trap');else show2();
     let k=await choose([['Zug zurücknehmen','u',1],n==1&&['Zeig mir warum','w'],['Trotzdem spielen','k']].filter(Boolean));lebt();if(k=='w'){show2();k=await choose([['Zug zurücknehmen','u',1],['Trotzdem spielen','k']]);lebt()}
     if(k=='u'){g.back++;B.set(f,{last:last()});continue}}
    else if(help<2&&once('notiert'))say(satz('fehler_nur_notiert'))}}
  else{
   if(loss<50)g.row++;else g.row=0;
   if(crit&&loss<30){if(crit.first&&!tip)g.solved++;if(no()-g.lastPraise>=5&&tell({chance:'lob_chance_genutzt',gefahr:'lob_drohung_pariert',einzig:'lob_einziger_zug'}[crit.kind],'good'))g.lastPraise=no()}
   else if(lx&&help==0){if(lx.all.has(m.san)){if(c.history().length>3&&g.good++%3==0)say(satz('eroeffnung_richtig'),'good')}else if(book||loss<50)say(satz('eroeffnung_abweichung_gut'));else say(`${satz('eroeffnung_abweichung_schwach_dann_zug')}: ${de(lx.x.m)}.`)}
   else if(crit&&fast&&loss>=100&&g.fast<2){g.fast++;tell('zu_schnell')}
   else if(g.row>=10&&once('serie'))tell('lob_serie','good')}
  if(lx&&!lx.all.has(m.san))g.dev=true;c.move(m.san);nm();B.set(c.fen(),{last:m});
  if(help==0&&loss<150){const gx=await gm(f,m.san);lebt();if(gx)say(gx,'stat',null);const st=await people(c.fen());lebt();if(st)say(st,'stat',null);else if(!lx&&!fen){const p=principle(c.history({verbose:true}),side);if(p&&once(p))say(p)}}prev=now}
 acts([]);done('game');const won=c.isCheckmate()&&c.turn()!=side;say(quit?'Partie beendet.':c.isCheckmate()?(won?'Matt! Gewonnen.':'Matt. Diesmal hat es dich erwischt.'):'Remis.','good');
 Md.aus(quit||c.isCheckmate()?((quit?side=='b':won==(side=='w'))?'1-0':'0-1'):'1/2-1/2').then(r=>Md.nachher(r,$('#talk')));   // MA.3: Ergebnis wie PGN, Aufgeben verliert; MA.4 die Aufnahme darunter
 const played=Math.ceil(c.history().length/2);if(played>=8){const z=summary({bad,crit:g.crit,solved:g.solved,help});z.keys.forEach(k=>say(satz(k)));S.help=z.help;(S.gb??=[]).push([Date.now(),bad.length,played]);S.gb=S.gb.slice(-60);LZ.pt.push({t:Date.now(),einst:bad.length,zuege:played,z20:null,uhr:null,verbrauch:null,coach:1});bump('coach');bump('coach:'+side);save()}
 if(bad.length){bad.sort((a,b)=>b.loss-a.loss);say(`${bad.length==1?'Eine Stelle liegt':bad.length+' Stellen liegen'} jetzt in deinem Fehlertraining. Die teuerste: Nach ${de(bad[0].san)} gilt: ${bad[0].text}`,'stat',satz('rueckblick_uebergang'))}
 const k=await choose([bad.length?['Fehler jetzt üben','m',1]:['Fertig','x',1],bad.length&&['Später','x']].filter(Boolean));lebt();if(k=='m')for(const{f,san}of bad.slice(0,5)){const r=await uebe(Ln.fehlerKarte(f,san));lebt();await mitIdee(r.idee,[['Weiter',1,1]]);lebt()}}
// Zug des Gegners: in der Eröffnung wie echte Spieler (human.json), sonst Stockfish auf der gewählten Stufe. Rückgabe: UCI
async function gegner(c,H,lvl){const f=c.fen(),hm=H[key(f)];let u;
 if(hm&&hm[0]>=100&&Math.random()<.85){let z=Math.random();const q=hm[1].find(m=>(z-=m[1])<0)||hm[1][0];u=c.moves({verbose:true}).find(m=>m.san==q[0])?.lan}
 if(!u){const r=await analyse(f,lvl<1320?{depth:lvl<1000?2:4,multi:4}:{ms:250,elo:lvl});u=r.best;if(lvl<1320){const o=r.filter(q=>r[0].cp-q.cp<(lvl<1000?250:130));u=(rnd(o)||r[0]).pv[0]}}
 return u}
// ---------- Ernstfall: Partie mit Uhr, ohne Hilfen, danach Auswertung (lernen.js)
const fmtZeit=s=>{s=Math.ceil(s);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
async function ernstGame({side,ernst:name,lvl=S.lvl}){const lebt=alive;const md=Md.an({art:'spiel',seite:side},MDO);await lernen();const c=new Chess(),H=await human(),u=Ln.neueUhr(name),zuege=[],opp=side=='w'?'b':'w',cl=$('#clocks');lebt();let over=null,iv=0;
 $('#title').textContent=`Ernstfall ${name}`;B.set(c.fen(),{side});say(`Ernstfall ${name}. Die Uhr läuft ab deinem ersten Zug. Keine Hinweise, keine Rücknahme.`,'',null);await md;lebt();
 const draw=()=>{const t=Ln.uhrStand(u,Date.now());cl.innerHTML=[opp,side].map(f=>`<div class="clk${c.turn()==f&&!c.isGameOver()?' on':''}${t[f]<20?' low':''}"><small>${f==side?'Du':'Gegner'}</small><b>${fmtZeit(t[f])}</b></div>`).join('')};
 cl.hidden=false;draw();iv=setInterval(draw,200);
 try{Ln.uhrStart(u,Date.now());
  while(!c.isGameOver()&&!over){const f=c.fen();
   if(c.turn()!=side){acts([]);const r0=Date.now(),uci=await gegner(c,H,lvl);lebt();const rest=Math.min(.04*Ln.uhrStand(u,Date.now())[opp]*1e3,900+Math.random()*3e3)-(Date.now()-r0);if(rest>0)await still(rest);
    const m=mv(c,uci),z=Ln.uhrZug(u,Date.now());Md.zug({san:m.san,vor:f});zuege.push({san:m.san,farbe:z.farbe,fen:f,sek:z.sek,rest:z.rest});B.set(c.fen(),{last:m});tick();if(z.verloren)over={zeit:opp};continue}
   acts([['Aufgeben',()=>pend({quit:1})]]);const run=u.zuege[side]>0,a=await Promise.race([input(side),...(run?[wait(Ln.uhrStand(u,Date.now())[side]*1e3+60).then(()=>({zeit:1}))]:[])]);lebt();acts([]);
   if(a.zeit){B.can=null;over={zeit:side};break}if(a.quit){B.can=null;over={auf:1};break}
   const m=a.m,z=Ln.uhrZug(u,Date.now());Md.zug({san:m.san,vor:f});c.move(m.san);zuege.push({san:m.san,farbe:side,fen:f,sek:z.sek,rest:z.rest});if(z.verloren){over={zeit:side}}}}
 finally{clearInterval(iv);cl.hidden=true}
 const loser=over?.zeit||(over?.auf?side:c.isCheckmate()?c.turn():null),erg=loser?(loser=='w'?'0-1':'1-0'):'1/2-1/2',won=loser==opp,
  kopf=over?.zeit?(loser==side?'Zeit abgelaufen':'Der Gegner hat keine Zeit mehr'):over?.auf?'Aufgegeben':c.isCheckmate()?(won?'Matt, gewonnen':'Matt, verloren'):'Remis';
 const mdr=Md.aus(erg);done('game');say(kopf+'.',won?'good':loser?'trap':'');
 const mine=zuege.filter(z=>z.farbe==side);let nA=0;const cache=new Map,ev=async f=>{if(!cache.has(f)){const g=new Chess(f);if(g.isGameOver())cache.set(f,null);else{const r=await analyse(f,{ms:150});lebt();cache.set(f,r[0]?.cp??null)}}return cache.get(f)};
 if(mine.length>=3){say('Ich sehe die Partie durch …','',null);for(const z of mine.slice(0,40)){bar(nA++/Math.min(40,mine.length));const g=new Chess(z.fen);g.move(z.san);const a=await ev(z.fen);if(a==null)continue;const b=g.isCheckmate()?-1e4:await ev(g.fen());if(b==null&&!g.isCheckmate())continue;z.cpVor=a;z.verlust=Math.max(0,a+b)}bar(null)}
 const r=Ln.ernstfallAbschluss(LZ,{seite:side,uhr:name,ergebnis:erg,zuege});save();
 fin(true);$('#talk').innerHTML=ernstHTML(r,kopf,side);$('#talk').scrollTop=0;ask('');line('');mdr.then(r=>Md.nachher(r,$('#talk')));   // MA.4
 const k=await choose([r.karten.length?['Fehler jetzt üben','m',1]:['Fertig','x',1],r.karten.length&&['Später','x']].filter(Boolean));lebt();
 if(k=='m'){fin(false);for(const x of r.karten){$('#talk').replaceChildren();const u=await uebe(Ln.fehlerKarte(x.fen,x.san));lebt();await mitIdee(u.idee,[['Weiter',1,1]]);lebt()}}}
function ernstHTML(r,kopf,side){const card=f=>{const m=new Chess(f.fen).move(f.san);return`<div class="card stp">${mini(f.fen,side,m)}<div><p><b>Zug ${f.nr}:</b> du hast ${esc(de(f.san))} gespielt. Das kostet etwa ${(f.verlust/100).toFixed(1).replace('.',',')} Bauern${f.sek!=null?`, nach ${Math.round(f.sek)} Sekunden`:''}.</p></div></div>`};
 const n=[r.schnellschuesse&&`${r.schnellschuesse} davon in unter 3 Sekunden gezogen`,r.zeitnotFehler&&`${r.zeitnotFehler} in Zeitnot (unter 20 Sekunden)`].filter(Boolean).join(', ');
 return`<div class="sum"><p class="cap">Ernstfall ${esc(r.uhr)}</p><h2>${esc(kopf)}</h2><p class="soft">${r.zuege} eigene Züge, im Schnitt ${String(r.mittelProZug).replace('.',',')} Sekunden.</p>
 <div class="big"><span><b>${r.einsteller}</b>${r.einsteller==1?'Einsteller':'Einsteller'}</span><span><b>${mmss(r.zeitverbrauch)}</b>Zeit verbraucht</span><span><b>${r.z20!=null?r.z20+' s':'–'}</b>bis Zug 20</span></div>
 ${n?`<p class="soft" style="margin-top:8px">Einsteller: ${esc(n)}.</p>`:''}
 ${r.fehler.length?`<h3 class="sec">${r.fehler.length==1?'Dein teuerster Fehler':'Deine teuersten Fehler'}</h3>${r.fehler.map(card).join('')}`:'<p class="soft" style="margin-top:12px">Kein grober Fehler gefunden. Das ist ein gutes Zeichen, aber nur bei den ersten 40 Zügen geprüft.</p>'}</div>`}
// ---------- Kurze Übungen für den Partieblick
// BE.25: Urteilsfrage in drei kurzen Sätzen (wessen Zug, Frage, Methode), der Zug nach dem Doppelpunkt. Nach der Antwort steht die
// stärkste Antwort des Gegners auf dem Brett: bei einem Fehler als erster Schritt der Widerlegung, bei einem sicheren Zug über antwortZeig (BE.26: urteilErklaer,
// mit r = erste Zeile einer Rechnung, die es schon gibt).
const urteilFrage=san=>`Dein Zug: ${de(san)}. ${satz('uebung_urteil')}`;
async function antwortZeig(fen,r=null){const lebt=alive;if(!new Chess(fen).moves().length)return;if(!r){[r]=await analyse(fen,{ms:300});lebt()}const u=r?.pv?.[0],m=u&&new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!m)return;say(`Stärkste Antwort deines Gegners: ${de(m.san)}.`);await still(850,[[m.from,m.to]]);B.set(m.after,{last:m});tick()}
// Sicher oder Fehler? Echte Züge aus der Statistik beurteilen. BE.33: als Fehler nur Züge, die wirklich etwas verlieren (Wl.verliert: Wert
// danach höchstens -1,5), nicht schon jeder Zug mit Abstand zum besten (verpasste Chance); eigene Fehler nur, wenn sie Material kosten
// (muster.js: einsteller, drohung, aufgemacht, matt) oder Wl.verliert.
async function judge(){const lebt=alive;await lernen();lebt();const G=X.F.filter(x=>x.art=='gut'),E=X.F.filter(x=>x.art!='gut'&&x.lg!='verloren'&&(/^(einsteller|drohung|aufgemacht|matt)$/.test(x.art)||Wl.verliert(x.nach)));if(G.length>=5&&E.length>=5)return urteil(G,E);const H=await human();lebt();const want=Math.random()<.5,P=Object.keys(H),top=h=>h[1].reduce((a,m)=>m[2]!=null&&(!a||m[2]>a[2])?m:a,null);let f,q,bm;
 for(let i=0;i<4e3;i++){f=P[Math.random()*P.length|0];const h=H[f],b=top(h);if(h[0]<150||!b||Math.abs(b[2])>250)continue;const l=h[1].filter(m=>m[2]!=null&&m[1]>=.06&&(want?b[2]-m[2]>=180&&Wl.verliert(m[2]):b[2]-m[2]<=30));if(l.length){q=rnd(l);bm=b;break}}
 if(!q)return;const c=new Chess(f+' 0 1'),side=c.turn(),h=H[f];B.set(c.fen(),{side});await pause(700);const m=c.move(q[0]);B.set(c.fen(),{last:m});tick();ask(urteilFrage(m.san));const t0=performance.now(),v=await choose([['Sicher',false],['Verliert etwas',true]]);lebt();ask('');const good=v==want;S.ju??=[0,0];S.ju[1]++;if(good)S.ju[0]++;LZ&&Ln.log(LZ,{k:'a',y:'blick',o:+good,s:Math.round((performance.now()-t0)/100)/10});done('jud');
 if(good)say(satz('urteil_richtig'),'good');else say(satz(want?'urteil_falsch_fehler':'urteil_falsch_sicher'),'trap');
 await urteilErklaer(f+' 0 1',m,want,{stat:`${pct(q[1])} spielen ${de(q[0])}, gezählt in ${h[0].toLocaleString('de')} Partien.${want?` Besser war ${de(bm[0])}.`:''}`});return good}
// Rollentausch: der eigene Fehlerzug steht auf dem Brett, gesucht ist die Bestrafung
async function punish(x){const lebt=alive;const c=new Chess(x.fen),m0=c.move(x.san),side=c.turn(),f=c.fen();B.set(x.fen,{side});await pause(500);B.set(f,{last:m0});tick();ask(satz('uebung_antwort'));const[b]=await analyse(f,{ms:500});lebt();let ok=true,h=0;
 for(;;){acts([['Tipp',()=>{ok=false;h++?B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]]):B.hint(b.pv[0].slice(0,2))}]]);const{m}=await input(side);lebt();acts([]);const[r]=m.san.endsWith('#')?[{cp:-1e4,pv:[]}]:await analyse(m.after,{ms:300});lebt();
  if(b.cp+(r?.cp??0)<=70){ask('');say(`${de(m.san)}. ${satz('uebung_antwort_richtig')}`,'good');break}ok=false;say('Das ist nicht schlecht, aber es gibt etwas deutlich Stärkeres.');await pause(900);B.set(f,{last:m0})}
 bump('antwort');done('pun');return ok}
// Dasselbe mit eigenen Zügen: gute, riskant aussehende gegen echte Fehler
const monat=x=>new Date(x.at).toLocaleDateString('de',{month:'long',year:'numeric'});
async function urteil(G,E){const lebt=alive;S.jz??=[];const want=Math.random()<.5,l=(want?E:G).slice(0,400),n=l.filter(x=>!S.jz.includes(x.fen)),x=rnd(n.length?n:l),c=new Chess(x.fen),side=c.turn();S.jz.push(x.fen);S.jz=S.jz.slice(-150);B.set(x.fen,{side});await pause(700);const m=c.move(x.san);B.set(c.fen(),{last:m});tick();ask(urteilFrage(m.san));
 const t0=performance.now(),v=await choose([['Sicher',false],['Verliert etwas',true]]);lebt();ask('');const good=v==want;S.ju??=[0,0];S.ju[1]++;if(good)S.ju[0]++;LZ&&Ln.log(LZ,{k:'a',y:'blick',o:+good,s:Math.round((performance.now()-t0)/100)/10});bump('urteil');done('jud');if(good)say(satz('urteil_richtig'),'good');else say(satz(want?'urteil_falsch_fehler':'urteil_falsch_sicher'),'trap');
 await urteilErklaer(x.fen,m,want,{stat:`Dein eigener Zug, ${monat(x)}.${want?` ${ART[x.art][0]}.`:' Er sah riskant aus, war aber richtig.'}`});const dg=Mk.stelle(Mk.denken(Pr.profil()),x.fen);if(dg&&dg.zug==x.san){await gedachtZeig(dg);lebt()}return good}
// Verspielte Gewinnstellung aus einer eigenen Partie noch einmal zu Ende bringen
async function verwerten(x){const lebt=alive;const c=new Chess(x.vf),side=c.turn();let n=0,ok=true;S.vz=[...(S.vz||[]).filter(f=>f!=x.id),x.id].slice(-200);B.set(x.vf,{side});say(`Hier standest du auf Gewinn, ${monat(x)}. ${!x.win?'Es wurde nur remis.':x.win==side?'Dein nächster Zug gab den Vorteil aus der Hand.':'Verloren hast du trotzdem.'}`,'stat',null);ask('Gewonnene Stellung. Bring sie sicher nach Hause.');
 for(;;){const f=c.fen();acts([['Tipp',async()=>{ok=false;const[b]=await analyse(f,{ms:500});B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]])}],['Was droht?',()=>threat(f)],['Neu beginnen',()=>pend({neu:1})]]);const a=await input(side);lebt();if(a.neu)return verwerten(x);acts([]);const m=a.m,d=new Chess(m.after);let cp=1e4;
  if(!d.isCheckmate()){if(d.isGameOver())cp=0;else{const[r]=await analyse(m.after,{ms:400});lebt();cp=-(r?.cp??0);if(cp<150){ok=false;say(`${de(m.san)}. Damit gibst du den Vorteil her. ${zeile(m.after,r.pv)}`,'trap');await zeigZeile(m.after,r.pv,1,side);await pause(1300);B.set(f);continue}}}
  if(cp<150){ok=false;say('Das wäre remis. Such einen anderen Zug.','trap');await pause(900);B.set(f);continue}
  c.move(m.san);n++;if(c.isCheckmate()||n>=15||n>=8&&cp>=900)break;const r=await analyse(c.fen(),{ms:300,elo:1900});lebt();await still(300);const o=mv(c,r.best);B.set(c.fen(),{last:o});tick();if(c.isGameOver())break;ask(`Gewonnene Stellung. Bring sie sicher nach Hause. Zug ${n+1} von höchstens 15.`,'',null)}
 ask('');acts([]);say(ok?'Sauber nach Hause gebracht.':'Geschafft. Beim nächsten Mal ohne Hilfe.','good');bump('verwerten');done('verw');return ok}
// Endspiel gegen volle Stärke mit Zielergebnis
async function ending(E){const lebt=alive;const c=new Chess(E.fen),side=c.turn(),win=E.ziel=='gewinn',t0=performance.now();let n=0,ok=true,h=0,fz=0;B.set(E.fen,{side});say(`${E.titel}. ${E.text}`);ask(satz(win?'endspiel_ziel_gewinn':'endspiel_ziel_remis'));
 for(;;){const f=c.fen();acts([['Tipp',async()=>{if(h<E.tipps.length)say(E.tipps[h]);else{ok=false;const[b]=await analyse(f,{ms:600});B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]])}h++}],['Neu beginnen',()=>pend({neu:1})]]);
  const a=await input(side);lebt();if(a.neu)return ending(E);acts([]);const m=a.m,d=new Chess(m.after);let cp=1e4;
  if(!d.isCheckmate()){if(d.isGameOver())cp=0;else{const[r]=await analyse(m.after,{ms:500});lebt();cp=-(r?.cp??0)}}
  if(win?cp<130:cp<-250){ok=false;fz++;say(satz(win?'endspiel_daneben_gewinn':'endspiel_daneben_remis'),'trap');if(!d.isGameOver()){const[r]=await analyse(m.after,{ms:300});lebt();await zeigZeile(m.after,r.pv,1,side,{erklaert:false})}await pause(1200);B.set(f);continue}
  c.move(m.san);n++;const heavy=pieces(c).some(p=>p.color==side&&'qr'.includes(p.type)),start=pieces(new Chess(E.fen)).some(p=>p.color==side&&'qr'.includes(p.type));
  if(c.isCheckmate()||win&&m.promotion&&cp>600||win&&!start&&heavy||win&&E.id=='lucena'&&m.promotion||win&&E.id=='dame-bauer'&&!pieces(c).some(p=>p.type=='p')){ask('');say(satz('endspiel_geschafft'),'good');break}
  if(!win&&(c.isGameOver()||n>=12)){ask('');say(satz('endspiel_gehalten'),'good');break}
  const r=await analyse(c.fen(),{ms:300});lebt();await still(300);const o=mv(c,r.best);B.set(c.fen(),{last:o});tick();if(!win&&c.isGameOver()&&!c.isCheckmate()){ask('');say(satz('endspiel_gehalten'),'good');break}}
 done('end');return{ok,tipp:h>0,fehl:fz,sek:(performance.now()-t0)/1e3}}
// Mattprüfung: Zufallsstellung gegen beste Verteidigung, mit Zuglimit und Uhr. Beherrscht nach drei bestandenen Prüfungen in Folge.
const mtS=id=>(S.mt??={})[id]||{n:0,row:0},sitzt=id=>mtS(id).row>=3||mtS(id).fest;
const mtText=M=>{const s=mtS(M.id),b=s.best?` Bestwert: ${s.best[0]} Züge, ${s.best[1]} Sekunden.`:'';return s.n?(sitzt(M.id)?'Beherrscht.':`${s.row} von 3 in Folge bestanden.`)+b:`Ziel: höchstens ${M.zuege} Züge und ${M.sek} Sekunden`};
async function matt(M){const lebt=alive;$('#talk').replaceChildren();const f0=zufall(M),s=(S.mt??={})[M.id]??={n:0,row:0};B.set('4k3/8/8/8/8/8/8/4K3 w - - 0 1',{side:'w'});say(`${M.titel}. Setz in höchstens ${M.zuege} Zügen matt, mit höchstens ${M.sek} Sekunden eigener Bedenkzeit. Die Uhr läuft nur, wenn du dran bist.`);
 const a0=await choose([['Los geht’s',1,1],['So geht es',2]]);lebt();if(a0==2){say(M.tipp);await choose([['Los geht’s',1,1]]);lebt()}
 const c=new Chess(f0);let n=0,zeit=0,t0=0,hilfe=false,aus='';const uhr=()=>Math.floor((zeit+(t0?Date.now()-t0:0))/1000),zeig=()=>{$('#task').textContent=`Zug ${Math.min(n+1,M.zuege)} von ${M.zuege}. ${uhr()} von ${M.sek} Sekunden.`};
 $('#talk').replaceChildren();B.set(f0,{side:'w'});ask(`Zug 1 von ${M.zuege}. 0 von ${M.sek} Sekunden.`,'',null);const tick1=setInterval(()=>{try{lebt();if(t0)zeig()}catch{clearInterval(tick1)}},250);
 try{for(;;){const f=c.fen();t0=Date.now();acts([['Tipp',async()=>{hilfe=true;const[b]=await analyse(f,{ms:400});if(c.fen()==f&&t0)B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]])}],['Aufgeben',()=>pend({auf:1})]]);
  const a=await input('w');lebt();zeit+=Date.now()-t0;t0=0;acts([]);if(a.auf){aus='Abgebrochen.';break}c.move(a.m.san);n++;zeig();if(c.isCheckmate())break;
  if(c.isStalemate()){aus='Patt. Vor jedem Zug kurz prüfen, ob der König noch ein Feld hat.';break}
  const r=await analyse(c.fen(),{nodes:4e4});lebt();await still(150);const o=mv(c,r.best);B.set(c.fen(),{last:o});tick();
  if(!reicht(c)){aus='Deine Figur ist weg. So geht kein Matt mehr.';break}if(n>=M.zuege+15||n>=M.zuege&&M.id=='ls'){aus='Das waren zu viele Züge.';break}}}
 finally{clearInterval(tick1)}
 const sek=Math.round(zeit/1000),gut=!aus&&!hilfe&&n<=M.zuege&&zeit<=M.sek*1e3;s.n++;s.row=gut?s.row+1:0;s.zuletzt=today();if(gut){if(s.row>=3)s.fest=today();if(!s.best||sek<s.best[1])s.best=[n,sek]}
 ask('');if(gut)say(`Bestanden: matt in ${n} Zügen und ${sek} ${sek==1?'Sekunde':'Sekunden'}. ${s.row>=3?'Das beherrschst du.':`${s.row} von 3 in Folge.`}`,'good',s.row>=3?'Bestanden. Das beherrschst du.':'Bestanden.');else{say(aus||(hilfe?`Matt in ${n} Zügen, aber mit Tipp. Das zählt noch nicht.`:`Matt, aber mit ${n} Zügen und ${sek} Sekunden über dem Ziel von ${M.zuege} Zügen und ${M.sek} Sekunden.`),'trap',aus||(hilfe?'Matt, aber mit Tipp. Das zählt noch nicht.':'Matt, aber noch nicht schnell genug.'));say(M.tipp)}
 bump('matt');done('end');return{ok:gut}}
// ---------- Partien auswerten
async function review(games,who,ready){const lebt=alive;await lernen();lebt();const names=await opens();let n=0,found=0,cnt={},unread=0;const all=games.length;say(`Ich gehe ${all} ${all==1?'Partie':'Partien'} durch und suche deine Wendepunkte.`,'','Ich gehe deine Partien durch und suche deine Wendepunkte.');
 for(const g of games){let c=new Chess();try{c.loadPgn(g);if(!c.history().length)throw 0}catch{n++;unread++;continue}const h=c.getHeaders(),me=who&&h.Black?.toLowerCase()==who.toLowerCase()?'b':who&&h.White?.toLowerCase()==who.toLowerCase()?'w':null,v=c.history({verbose:true});let prev=null,hits=0;const side=me||(await(async()=>{say(`${h.White||'?'} gegen ${h.Black||'?'}${h.Date||h.UTCDate?', '+(h.UTCDate||h.Date):''}: Welche Farbe hattest du?`,'','Welche Farbe hattest du?');return choose([['Weiß','w',1],['Schwarz','b',1]])})());lebt();B.set(v[0]?.before||new Chess().fen(),{side});
  for(let i=0;i<v.length;i++){lebt();bar((n+i/v.length)/all);const m=v[i];const[a]=await analyse(m.before,{ms:60});lebt();if(prev&&i&&prev.m.color==side){const loss=prev.cp+(a?.cp??0);if(loss>=200&&prev.cp>-300&&hits<3){hits++;found++;addMistake(prev.m.before,prev.m.san);const b=pvLine(prev.m.before,prev.pv,1)[0];cnt[b?.captured?'Schlagzug übersehen':'Drohung übersehen']=(cnt[b?.captured?'Schlagzug übersehen':'Drohung übersehen']||0)+1}}prev=a&&{m,cp:a.cp,pv:a.pv};if(i%6==0)B.set(m.after,{last:m})}say(`${h.White||'?'} gegen ${h.Black||'?'}: ${hits?`${hits} ${hits==1?'Wendepunkt':'Wendepunkte'}`:'kein grober Fehler'}`,'',null);n++}
 bar(null);if(unread)say(`${unread} ${unread==1?'Partie konnte':'Partien konnten'} nicht gelesen werden. Prüf den eingefügten Text.`,'trap',null);if(unread==all){await choose([['Zurück',1,1]]);lebt();return tab('game')}ready?.();say(found?`${found} ${found==1?'Wendepunkt':'Wendepunkte'} gefunden. ${Object.entries(cnt).map(([k,x])=>`${k}: ${x}`).join(', ')}. ${found==1?'Er liegt':'Sie liegen'} jetzt in deinem Fehlertraining.`:'Keine groben Fehler gefunden.','good',found?'Die Wendepunkte liegen jetzt in deinem Fehlertraining.':undefined);const k=await choose([found&&['Jetzt üben','m',1],['Fertig','x']].filter(Boolean));lebt();if(k=='m')for(const x of faelligeFehler().slice(0,10)){await uebe(x);lebt();await choose([['Weiter',1,1]]);lebt()}tab('home')}
// ---------- Meine Partien: Lichess-Abgleich bei jedem Start, Auswertung nebenbei (partien.js, meine.js)
const zahl=n=>n.toLocaleString('de'),P$=Pa.state;
function liText(){if(P$.blockiert)return'Der Schachcoach ist noch in einem anderen Tab offen, in einer älteren Fassung. Schließ den anderen Tab, dann geht es hier von selbst weiter.';if(!Li.account())return P$.msg;const o=[];
 if(P$.busy)o.push(P$.total?`Ich hole deine Partien von Lichess, bisher ${zahl(P$.total)}.`:'Ich schaue nach neuen Partien auf Lichess.');
 else{if(P$.msg)o.push(P$.msg);else if(P$.at&&!P$.first)o.push(P$.fresh?`${zahl(P$.fresh)} neue ${P$.fresh==1?'Partie':'Partien'} seit dem letzten Mal.`:'Keine neuen Partien.');if(P$.total)o.push(`${zahl(P$.total)} ${P$.total==1?'Partie':'Partien'} importiert.`)}
 if(P$.total){const ab=Pr.bisMs();o.push(P$.todo?`Stockfish hat ${zahl(P$.total-P$.todo)} davon auf deinem Gerät ausgewertet${ab?' (nur Partien nach deinem PC-Profil)':''}, die neuesten zuerst. Der Rest läuft, solange die App offen ist.`:`Stockfish hat alle${ab?' Partien nach deinem PC-Profil':''} auf deinem Gerät ausgewertet.`)}
 if(P$.found)o.push(`${zahl(P$.found)} Fehler gefunden.`);return o.join(' ')}
Pa.onchange(()=>{const e=$('#ls');if(e)e.textContent=liText();const k=$('#sw');if(k&&!k.firstElementChild&&P$.todo){k.innerHTML=schnellKnopf();knoepfe()}});
// X: Auswertung im Arbeitsspeicher. F = Fehlerstellungen, K = Partiedaten, p = verdichtet. Mit PC-Profil zählt nur, was nach dessen Ende gefunden wurde.
const X={F:[],K:[],p:null,t:0};
let PKm=null;const pkeys=()=>{const o=Pr.profil();return PKm?.o===o?PKm.s:(PKm={o,s:new Set((o?.fehler||[]).map(f=>key(f.fen)))}).s};
async function ladeMeine(neu){if(!neu&&Date.now()-X.t<2e4)return;X.t=Date.now();let F,K;try{[F,K]=await Promise.all([Pa.fehler(),Pa.koepfe()])}catch{return}
 const sig=X.F.length+':'+X.K.length,ab=Pr.bisMs(),pk=pkeys();X.F=F.filter(x=>x.art=='gut'||x.at>ab&&!pk.has(key(x.fen)));X.K=ab?K.filter(g=>g.at>ab):K;X.p=verdichte(X.K,X.F);fuelle();pruefPlan();
 if(!$('#page').hidden){if($('#mp')){$('#mp').innerHTML=meinInhalt();knoepfe()}if($('#jd')){$('#jd').innerHTML=jetzt();knoepfe()}if(cur=='home'&&LZ&&!offen()&&sig!=X.F.length+':'+X.K.length)tab('home',0,$('main').scrollTop)}}
// Neue Fehler aus eigenen Partien kommen portionsweise als Fehlerkarten in den Planer: höchstens 30 noch nie geübte gleichzeitig (die neuesten zuerst), der Rest wartet im Vorrat.
// Stellungen aus dem PC-Profil (mit Erklärkarte) haben Vorrang und kommen über profilKarten; dieselbe Stellung gibt es nie zweimal.
function fuelle(){if(!LZ)return;const pk=pkeys();let n=30-Object.values(LZ.karten).filter(c=>c.typ=='fehler'&&c.art&&!c.n&&!c.fertig).length,neu=0;
 for(const x of X.F){if(n<=0)break;if(x.art=='gut'||pk.has(key(x.fen)))continue;if(Ln.fehlerHinzu(LZ,x.fen,x.san,{art:x.art}).neu){n--;neu++}}if(neu)save()}
// Schnellmodus: Bildschirm bleibt an, mehrere Stockfish rechnen gleichzeitig
async function schnell(){const lebt=alive;let sperre=null;const wach=async()=>{try{if(!document.hidden)sperre=await navigator.wakeLock?.request('screen')}catch{}},an=()=>{try{lebt();return true}catch{return false}},v=()=>wach();document.addEventListener('visibilitychange',v);await wach();
 const t0=Date.now(),a0=P$.todo;let stop=false;say(`Lass das Handy am Ladekabel und diese Seite offen. ${sperre?'Der Bildschirm bleibt an.':'Stell den Bildschirm so ein, dass er nicht ausgeht.'} Du kannst jederzeit aufhören, es geht nichts verloren.`);acts([['Anhalten',()=>{stop=true}]]);
 const zeig=()=>{const w=a0-P$.todo,r=w>=8?(Date.now()-t0)/w*P$.todo/36e5:0;$('#task').textContent=`${zahl(P$.total-P$.todo)} von ${zahl(P$.total)} Partien ausgewertet. ${w>=8?`Noch etwa ${r<1?`${Math.max(1,Math.round(r*60))} Minuten`:`${zahl(Math.round(r))} ${Math.round(r)==1?'Stunde':'Stunden'}`}.`:'Die Restzeit steht gleich hier.'}`;bar(P$.total?1-P$.todo/P$.total:0)};
 ask('Auswertung läuft.','',null);const T=setInterval(()=>an()?zeig():clearInterval(T),1000);
 try{await Pa.schnellwerk(()=>an()&&!stop)}finally{clearInterval(T);document.removeEventListener('visibilitychange',v);sperre?.release().catch(()=>{});ladeMeine(1);Pa.work(n=>ladeMeine(n>0))}
 lebt();acts([]);ask('');say(P$.todo?`Angehalten. ${zahl(P$.total-P$.todo)} Partien sind ausgewertet.`:'Alle Partien sind ausgewertet.','good');await choose([['Fertig',1,1]]);lebt();tab(cur)}
const schnellKnopf=()=>P$.todo&&!P$.blockiert?`<button class="les" data-sw="1"><span class="tx"><b>Schnell auswerten</b><small>Mehrere Stockfish gleichzeitig. Am besten am Ladekabel.</small></span></button>`:'';
async function abgleich(){if(!Li.account())return;await Pa.profilBis(Pr.bisMs()).catch(()=>{});const f=n=>ladeMeine(n>0);Pa.sync().then(()=>{ladeMeine(1);return Pa.work(f)}).then(()=>ladeMeine(1));Pa.work(f)}
// Fehler einer Art: fällige Karten zuerst, dann neue aus dem Vorrat der eigenen Partien
const fkarte=k=>({id:k.id,typ:'fehler',fen:k.fen,san:k.san,seite:k.fen.split(' ')[1],art:LZ.karten[k.id]?.art,best:LZ.karten[k.id]?.best,motiv:LZ.karten[k.id]?.motiv});
function vorrat(art,n){const ok=typeof art=='function'?art:x=>!art||x.art==art,l=faelligeFehler().filter(ok).slice(0,n),pk=pkeys();for(const x of X.F){if(l.length>=n)break;if(x.art!='gut'&&ok(x)&&!pk.has(key(x.fen))&&!LZ.karten['f|'+key(x.fen)])l.push(fkarte(Ln.fehlerHinzu(LZ,x.fen,x.san,{art:x.art})))}return l}
const verspielt=()=>{const l=X.K.filter(x=>x.vf&&x.win!=x.me&&!/bullet/i.test(x.sp)),z=S.vz||[];return[...l.filter(x=>!z.includes(x.id)),...l.filter(x=>z.includes(x.id)).sort((a,b)=>z.indexOf(a.id)-z.indexOf(b.id))]};
const woche=()=>{if(!X.K.length)return'';const g=X.K.filter(x=>x.at>=Date.now()-7*DAY),n=r=>g.filter(x=>r.test(x.sp)).length,l=n(/rapid|classical/i),u=n(/bullet/i);return`<h3 class="sec">Deine Woche auf Lichess</h3><div class="card"><div class="big" style="margin-top:0"><span><b>${l}</b>Schnellschach und länger</span><span><b>${n(/^blitz/i)}</b>Blitz</span><span><b>${u}</b>Bullet</span></div><p class="soft" style="margin-top:12px">${l>=5&&u<=5?'So kommst du voran.':l<5?`Ziel: 5 lange Partien pro Woche, am besten 15+10. Es ${5-l==1?'fehlt noch eine':`fehlen noch ${5-l}`}.`:'Lange Partien passen. Spiel höchstens 5 Bullet pro Woche.'}</p></div>`};
// Was die Auswertung im Browser zeigt: häufigste Fehlerarten (mit dem Denkfehler des PC-Profils, wo es einen gibt) und Spielgewohnheiten
function muster(){const p=X.p;if(!p||p.n<5)return'';const z=[],proz=(a,b)=>Math.round(a/b*100)+' %';for(const a of p.arten.filter(a=>a.k!='stellung').slice(0,3))z.push(`<button class="les" data-ue="fehler" data-k="${a.k}"><span class="tx"><b>${ART[a.k][0]}</b><small>${a.n}-mal in ${p.n} Partien. ${ART[a.k][1]}${denkName(a.k)!=ART[a.k][0]?` Denkfehler: ${esc(denkName(a.k))}.`:''}</small></span></button>`);
 if(p.verspielt[1]>=3&&p.verspielt[0])z.push(`<button class="les" data-ue="verwerten"><span class="tx"><b>Gewinn verspielt</b><small>${p.verspielt[0]} von ${p.verspielt[1]} klar besseren Stellungen nicht gewonnen</small></span></button>`);
 const h=[];if(p.hastig[1]>=10)h.push(`${proz(...p.hastig)} deiner Fehler passieren in höchstens 5 Sekunden, obwohl du noch über eine Minute hast.`);if(p.zeit[1]>=5&&p.zeit[0]/p.zeit[1]>.15)h.push(`${proz(...p.zeit)} deiner Niederlagen verlierst du auf Zeit.`);const o=p.oeff[0];if(o&&o.p/o.n<.45)h.push(`Schwächste Eröffnung: ${deName(o.k)}, ${proz(o.p,o.n)} der Punkte aus ${o.n} Partien.`);
 return`<h3 class="sec">Woran es bei dir hakt</h3><p class="soft" style="margin:-6px 16px 8px;font-size:13px">Aus den letzten ${p.n} Partien ohne Bullet${Pr.bisMs()?', die nach deinem PC-Profil entstanden sind':''}.</p><div class="list">${z.join('')}</div>${h.length?`<p class="soft" style="margin:8px 16px 0">${esc(h.join(' '))}</p>`:''}`}
// Kompetenzprofil (TE.3) und Kurverlauf (TE.6); die teuren Partiedaten gelten 20 s.
let KPD={t:0,d:null,p:null};const kmod=()=>{try{return JSON.parse(localStorage.getItem(Zu.sk('sc-kompetenz')))}catch{return null}};
// Profil vom PC hat Vorrang (TE.6).
const kpd=()=>KPD.d&&mitProfil(KPD.d,Pr.profil());
const kpHtml=(d=kpd())=>d?kompetenzHtml(kompetenzStand({antworten:LZ?Ln.ersteAntworten(LZ):[],...d,modell:kmod()}),{nachProfil:!!Pr.bisMs()})+kurVerlaufHtml(kurVerlauf(kmod(),d,{minuten:(von,bis)=>LZ?Ln.minutenJeKompetenz(LZ,{von,bis}):{}})):'<p class="soft" style="margin:0">Wird berechnet …</p>';
function ladeKp(){if(KPD.p||(KPD.d&&Date.now()-KPD.t<2e4))return;KPD.p=('indexedDB'in window?Pa.zaehlDaten():Promise.resolve({})).catch(()=>({})).then(d=>{KPD={t:Date.now(),d,p:null};const e=$('#kp');if(e)e.innerHTML=kpHtml();
 if(cur=='home'&&$('#stage').hidden&&LZ&&!offen()){const v=KUR;PC=null;plan();if(KUR!=v)tab('home',0,$('main').scrollTop)}})}
// Kur im Tagesplan (TE.5): sc-kompetenz nur hier und beim Import schreiben.
let KUR='';const kspeichern=m=>{try{localStorage.setItem(Zu.sk('sc-kompetenz'),JSON.stringify(m))}catch{}};
function kurSchritte(mins){if(!LZ)return[];const d=kpd(),r=kurPlan(kmod(),mins,{daten:d&&{antworten:Ln.ersteAntworten(LZ),...d},pool:X.F});if(r.geaendert)kspeichern(r.modell);const l=Ln.blickSchritt(r.schritte,{fertig:bsStufe().fertig});KUR=l.map(s=>s.id).join();return l}
// Ein Ort für alle eigenen Partien auf „Fortschritt“: Lichess (Handy-Weg), Woche, Fehlerarten. Das PC-Profil steht direkt darunter (Pr.abschnitt) und hat Vorrang.
function meinInhalt(){const pc=Pr.profil(),a=Li.account();
 return`${a||P$.msg?`<div class="card"><p id="ls" class="soft" style="margin:0">${esc(liText())}</p>${pc?`<p class="soft" style="margin:8px 0 0;font-size:13px">Dein PC-Profil deckt die Partien bis ${esc(pc.stand.bis)} ab. Der Browser wertet nur neuere aus und führt dieselben Stellungen nicht doppelt.</p>`:''}</div>`:''}
 <div class="list" style="margin-top:12px">${a?`<button class="les" id="mine"><span class="tx"><b>Jetzt nach neuen Partien sehen</b><small>Angemeldet als ${esc(a)}. Bei jedem Start gleicht die App von selbst ab.</small></span></button><span id="sw" style="display:contents">${schnellKnopf()}</span><button class="act" id="ber">Auswertung als Datei speichern</button><button class="act" id="lout">Abmelden</button>`:Li.possible()?`<button class="les" id="lin"><span class="tx"><b>Mit Lichess anmelden</b><small>Der Coach darf nur lesen. Dein Passwort gibst du ausschließlich bei Lichess ein.</small></span></button>`:''}</div><p id="lm" role="status" class="soft" style="margin:8px 16px 0"></p>${woche()}${muster()}`}
const extraDenk=()=>X.F.filter(x=>x.art!='gut').map(x=>({fen:x.fen,denkfehler:denkName(x.art)}));
// Reiter Taktik: Üben aus eigenen Partien (Fehler wiederholen, Gewinn verwerten, nach Fehlerart) und Mattprüfung
function eigeneAbschnitt(){const d=LZ?faelligeFehler().length:0,V=verspielt().length,W=X.K.some(g=>g.me=='w'),n=k=>X.F.filter(x=>x.art==k).length,arten=Object.keys(ART).filter(n).sort((a,b)=>n(b)-n(a));if(!d&&!V&&!W&&!arten.length)return'';
 return`<h3 class="sec">Aus deinen Partien</h3><div class="list"><button class="les" id="fue"${d?'':' hidden'}><span class="tx"><b>Eigene Fehler wiederholen</b><small>${zahl(d)} heute fällig</small></span></button>${V?`<button class="les" data-ue="verwerten"><span class="tx"><b>Verspielte Gewinnstellungen</b><small>${V} ${V==1?'Partie, die':'Partien, die'} du hättest gewinnen können</small></span></button>`:''}${W?`<button class="les" id="nbs"><span class="tx"><b>Londoner Partien nachbesprechen</b><small>Wo der Gegner abbog, was du gespielt hast und was im Repertoire steht</small></span></button>`:''}</div>
 ${arten.length?`<h3 class="sec">Nach Fehlerart</h3><div class="list">${arten.map(k=>`<button class="les" data-ue="fehler" data-k="${k}"><span class="tx"><b>${ART[k][0]}</b><small>${ART[k][1]}</small></span><em>${zahl(n(k))}</em></button>`).join('')}</div>`:''}`}
const mattAbschnitt=()=>`<h3 class="sec">Mattprüfung mit Uhr</h3><div class="list">${MATTS.map(M=>`<button class="les" data-mt="${M.id}"><span class="tx"><b>${esc(M.titel)}</b><small>${esc(mtText(M))}</small></span>${sitzt(M.id)?'<em class="verw">Beherrscht</em>':''}</button>`).join('')}</div>`;
// ---------- Persönlicher Plan (plan.js): Schritte aus plan.bin, geprüft an Übungen und eigenen Partien. Es gibt nur eine Planlogik: Ln.plane bekommt die aktiven Schritte (planSchritte) als Einträge der Einheit.
let PL=Pl.cached(),PF='',PI='';const PS=()=>{const p=S.pl;return p&&PL&&p.v==PL.v?p:PL?(S.pl={v:PL.v,done:p?.done||{},b:p?.b||{}}):null};
const kn=x=>x[0]+(x[1]?':'+x[1]:'');
// Ein Schritt für Lichess und zwei zum Üben, damit Wartezeit auf Lichess das Training nicht blockiert
const aktiv=()=>{const p=PS();if(!p)return[];const w=PL.s.map((x,i)=>i).filter(i=>!p.done[PL.s[i].t]),u=w.filter(i=>TUN[PL.s[i].x[0]]),l=w.filter(i=>!TUN[PL.s[i].x[0]]),o=[...l.slice(0,Math.max(1,3-u.length)),...u].slice(0,3).sort((a,b)=>a-b);for(const i of o)p.b[PL.s[i].t]??={at:Date.now(),n:S.px?.[kn(PL.s[i].x)]||0};return o};
// Stand eines Schritts: [erreicht, Ziel, Text]
function stand(i){const s=PL.s[i],[a,k,z]=s.x,b=PS().b[s.t];if(PS().done[s.t])return[1,1,'Erledigt'];if(!b&&!['lektion','endspiel','stellungen','heim','matt'].includes(a))return[0,z||1,''];const lang=g=>/rapid|classical/i.test(g.sp);
 if(['fehler','antwort','urteil','verwerten','coach','export'].includes(a)){const n=Math.max(0,(S.px?.[kn(s.x)]||0)-b.n);return[n,z,`${Math.min(n,z)} von ${z}`]}
 if(a=='lektion'||a=='endspiel'){const n=LZ&&K?Ln.stufe(LZ,K,a=='endspiel'?'e|'+k:k):0;return[n,z,`Stufe ${n} von ${z}`]}
 if(a=='stellungen'){const l=PL.st?.[k]||[],n=l.filter(x=>(LZ?.karten['f|'+key(x.fen)]?.run||0)>=z).length;return[n,l.length||1,`${n} von ${l.length} gelöst${z>1?`, je ${z}-mal in Folge`:''}`]}
 if(a=='heim'){const l=PL.st?.[k]||[],n=l.filter(x=>(S.hm?.[x.id]||0)>=z).length;return[n,l.length||1,`${n} von ${l.length} gewonnen${z>1?`, je ${z}-mal`:''}`]}
 if(a=='matt'){const l=k.split(',');const m=l.reduce((q,id)=>q+(sitzt(id)?3:Math.min(3,mtS(id).row)),0);return[m,l.length*3,l.length>1?`${l.filter(sitzt).length} von ${l.length} beherrscht`:`${m} von 3 in Folge bestanden`]}
 if(['stopp','inkrement','lang','wertung'].includes(a)){const G=X.K.filter(g=>a=='wertung'||g.at>=b.at),[n,t]=regel(a,G,z,b.at);return[P$.at||n<z?n:z-1,z,t]}
 if(a=='rapid'){const n=X.K.filter(g=>lang(g)&&g.at>=b.at).length;return[n,z,`${Math.min(n,z)} von ${z} Partien`]}
 if(a=='bullet'){const n=X.K.filter(g=>/bullet/i.test(g.sp)&&g.at>=Date.now()-7*DAY).length,d=(Date.now()-b.at)/DAY;return[n<=z&&d>=7&&P$.at?1:0,1,`${n} Bullet in 7 Tagen, Ziel höchstens ${z}`]}
 if(a=='quote'){const q=quote(X.K,X.F,k,b.at);return[q.n>=10&&q.q<=z?1:0,1,q.n?`${q.q.toFixed(1).replace('.',',')} je Partie, Ziel ${String(z).replace('.',',')} (${q.n} von 10 Partien)`:`Ziel ${String(z).replace('.',',')} je Partie, zählt ab deiner nächsten Partie`]}
 return[0,1,'']}
function pruefPlan(){const p=PS();if(!p)return;let neu;for(let r=0;r<3;r++)for(const i of new Set([...aktiv(),...PL.s.map((x,i)=>i).filter(i=>p.b[PL.s[i].t]&&!p.done[PL.s[i].t]&&TUN[PL.s[i].x[0]])])){const[n,z]=stand(i);if(PL.s[i].x[0]!='selbst'&&n>=z){p.done[PL.s[i].t]=today();neu=1}}if(neu)aktiv();save()}
const TUN={fehler:'Üben',antwort:'Üben',urteil:'Üben',verwerten:'Üben',endspiel:'Üben',lektion:'Üben',coach:'Spielen',stellungen:'Üben',heim:'Üben',matt:'Üben'};
const PN={matt:'Mattprüfung',stellungen:'Schlüsselstellung',heim:'Gewinn verwerten',fehler:'Fehler aus deinen Partien',antwort:'Antwort auf deine Fehler',urteil:'Partieblick',verwerten:'Gewinn verwerten',endspiel:'Endspiel',lektion:'Lektion'},SEK={fehler:90,antwort:90,urteil:60,verwerten:150,endspiel:180,lektion:240,stellungen:90,heim:150,matt:120};
// Aktive Schritte als Einträge der Einheit. Fehler und Antworten nur, wenn genug eigene Fehler da sind; Gewinn verwerten nur bei verspielten Partien.
function planSchritte(mins){if(!PL||!PS())return[];const eigen=X.F.length>=10||faelligeFehler().length>=5,V=verspielt().length;
 return aktiv().map(i=>PL.s[i]).filter(s=>TUN[s.x[0]]&&s.x[0]!='coach'&&(s.x[0]!='verwerten'||V)&&(eigen||!['fehler','antwort'].includes(s.x[0]))).slice(0,mins<10?1:mins<20?2:3).map(s=>({id:'p|'+s.t,t:PN[s.x[0]]||s.t,x:s.x,sek:SEK[s.x[0]]||120}))}
// Kurschritte (TE.5): x = ['kur', Kompetenz, Form].
async function tue([a,k,f]){const lebt=alive;const kp=a=='kur'?x=>kompetenzenFehler(x).includes(k):null;if(a=='kur'&&f=='C')return judge();if(a=='kur'&&f=='D')return kontrast(k);
 if(a=='blick')return bsRunde();
 if(a=='denken'){const l=Mk.uebStellen(Mk.denken(Pr.profil()),k),z=S.dkz??=[],s=l.find(s=>!z.includes(s.fen))||l.find(s=>s.fen==z[0]);if(!s)return leer();S.dkz=[...z.filter(f=>f!=s.fen),s.fen].slice(-200);const x=fkarte(Ln.fehlerHinzu(LZ,s.fen,s.zug,{art:Mk.URSACHEN[s.ursache].art}));save();return uebe(x)}   // MA.5
 if(a=='regel'){say((Object.values(REGELN).find(r=>r.id==k)||REGELN._).text);await choose([['Weiter',1,1]]);return lebt()}
 if(a=='kur'&&f=='E'){const l=X.F.filter(kp),z=S.ez??=[],x=l.find(x=>!z.includes(x.fen))||rnd(l);if(!x)return leer();S.ez=[...z.filter(q=>q!=x.fen),x.fen].slice(-400);return game({side:x.fen.split(' ')[1],fen:x.fen})}
 if(a=='fehler'||a=='kur'&&f=='A'){const[x]=vorrat(kp||k,1);return x?uebe(x):leer()}if(a=='antwort'||a=='kur'&&f=='B'){const l=X.F.filter(kp||(x=>['drohung','einsteller','aufgemacht','matt'].includes(x.art))),z=S.az??=[],x=l.find(x=>!z.includes(x.fen))||rnd(l)||(kp?null:faelligeFehler()[0]);if(!x)return leer();S.az=[...z.filter(f=>f!=x.fen),x.fen].slice(-400);return punish(x)}
 if(a=='stellungen'){const l=(PL?.st?.[k]||[]).map(x=>fkarte(Ln.fehlerHinzu(LZ,x.fen,x.san))),[x]=l.sort((p,q)=>(LZ.karten[p.id].run||0)-(LZ.karten[q.id].run||0)||LZ.karten[p.id].f-LZ.karten[q.id].f);save();return x?uebe(x):leer()}
 if(a=='heim'){const l=PL?.st?.[k]||[],z=S.vz||[],x=l.find(x=>!z.includes(x.id))||l.slice().sort((a,b)=>z.indexOf(a.id)-z.indexOf(b.id))[0];if(!x)return leer();await verwerten({...x,vf:x.fen});const h=S.hm??={};h[x.id]=(h[x.id]||0)+1;return save()}if(a=='urteil')return judge();if(a=='verwerten'){const[x]=verspielt();return x?verwerten(x):leer()}
 if(a=='matt'){const l=k.split(',').map(id=>MATTS.find(m=>m.id==id)).filter(Boolean);return matt(l.find(m=>!sitzt(m.id))||l.sort((a,b)=>mtS(a.id).n-mtS(b.id).n)[0])}
 if(a=='endspiel'){const E=ENDSPIELE.find(e=>e.id==k)||rnd(ENDSPIELE),r=await ending(E);lebt();Ln.antwort(LZ,K.karten.get('e|'+E.id),r);save();return r}if(a=='lektion')return lesson(LESSONS.find(l=>l.id==k)||nextLesson());if(a=='coach'){const x=LESSONS.find(l=>l.id==k);return play({side:x?.side||(/^[wb]$/.test(k)?k:rnd(['w','b'])),fen:x?endFen(x):undefined})}}
// Ja-Nein-Paare (pruef.json, kontrast.json), erst bei Bedarf geladen, nicht in sw.js; ohne die Fehlerpaare in chance (BE.33: Zug verliert nichts)
const J={},ladePaare=n=>J[n]??=fetch(n).then(r=>r.json()).then(j=>j.paare.filter(p=>!j.chance?.includes(p[0])).map(paar)).catch(()=>{delete J[n];return null});
async function paarFrage(p){const lebt=alive;const c=new Chess(p.fen),side=c.turn();B.set(p.fen,{side});await pause(600);const m=c.move(p.zug);B.set(c.fen(),{last:m});tick();ask(urteilFrage(m.san));const t0=performance.now();let v=await choose([['Sicher','sicher'],['Verliert etwas','fehler']]);lebt();let s=null;
 if(v=='fehler'){ask(satz('paar_strafe'));acts([['Doch sicher',()=>pend({sicher:1})]]);const a=await input(c.turn());lebt();acts([]);if(a.sicher){v='sicher';B.can=null}else s=a.m.san}ask('');return{id:p.id,urteil:v,strafe:s,ms:Math.round(performance.now()-t0)}}
// Form D: eine Stellung mit sicherem und fehlerhaftem Zug, Rückmeldung sofort
async function kontrast(k){const lebt=alive;const P=await ladePaare('kontrast.json');lebt();if(!P)return weg();const z=S.kx??=[],l=P.filter(p=>p.urteil=='sicher'),f=l.filter(p=>!z.includes(p.id)),x=rnd(f.length?f:l),neu=f.includes(x);S.kx=[...z.filter(q=>q!=x.id),x.id].slice(-600);
 for(const p of P.filter(p=>p.fen==x.fen).sort(()=>Math.random()-.5)){$('#talk').replaceChildren();const a=await paarFrage(p),ok=werte([p],[a]).richtig==1;LZ&&Ln.log(LZ,{k:'a',y:'blick',id:'kx|'+p.id,o:+ok,s:Math.round(a.ms/100)/10,kp:k,...(neu?{e:1}:{})});save();
  say(satz(ok?'urteil_richtig':p.urteil=='sicher'?'urteil_falsch_sicher':a.urteil=='fehler'?'paar_strafe_falsch':'urteil_falsch_fehler'),ok?'good':'trap');await urteilErklaer(p.fen,new Chess(p.fen).move(p.zug),p.urteil=='fehler');lebt()}}
async function weg(){const lebt=alive;say(satz('paare_netz'));await choose([['Zurück',1,1]]);lebt();tab(cur);await new Promise(()=>{})}
// ---------- Blickschule (BE.1): Seite unter Taktik, drei Formen (Zuschauen, Geführt, Frei), Schritt in „Heute“ über die Empfehlung
// (Ln.blickSchritt). Regeln und Sätze: blickschule.js. S.bs hält nur erste Versuche je Aufgabe und Stufe, S.bz die gesehenen Folgen.
const bsDaten=async()=>{const a=await need('bs','blickschule.json'),w=await need('bsw','blickschule-wert.json');return a&&w?{a:a.a,w:w.w}:null};
const bsL=()=>S.bs??=[],bsStufe=()=>Bs.stufe(S.bs||[]),bsPf=l=>l.map(p=>[p.slice(0,2),p.slice(2,4),p.endsWith('r')?'#d62b1f':'#15781b']),
 bsZug=(fen,u)=>new Chess(fen).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),bsBest=A=>Object.entries(A.wert.z).sort((a,b)=>b[1][0]-a[1][0])[0][0],
 BSK={drohung:'Drohung',chance:'Chance',ruhig:'Ruhig'},BSF=[['Z','Zuschauen','Der Coach geht die vier Fragen an einer Stellung durch. Du tippst nur weiter.'],['G','Geführt','Du beantwortest die Fragen auf dem Brett: Felder antippen, Zug zeigen oder „nichts“.'],['F','Frei mit Uhr',`Nur die Stellung und ${Bs.K.UHR_S} Sekunden. Danach zeigt der Coach, welche Frage deinen Fehler gefunden hätte.`]];
async function bsNetz(){const lebt=alive;say('Dafür fehlen die Daten. Öffne die App einmal mit Internet.','trap');await choose([['Weiter',1,1]]);lebt()}
function bsSeite(){const st=bsStufe(),b=Bs.bestehen(bsL().filter(e=>e.s==st.stufe)).je,n=(S.bz||[]).length,z=Object.values(Bs.FOLGEN).flat().length;
 return`<div class="pg"><button class="bk" id="bsk"><i></i>Taktik</button><h2 class="lt">Blickschule</h2><p class="soft">Nach jedem Zug des Gegners vier Fragen, immer in derselben Reihenfolge.</p>
 <div class="card"><p><b>${st.fertig?'Alle drei Stufen bestanden':`Stufe ${st.stufe} von ${Bs.STUFEN.length}`}</b></p><p class="soft" style="margin:0">${st.fertig?'Übe weiter mit der Uhr, damit der Blick schnell bleibt.':`Aufstieg: je Art mindestens ${Bs.K.MIN_JE_KLASSE} Stellungen, davon ${Math.round(Bs.K.AUFSTIEG*100)} % richtig. Bisher: ${Bs.KLASSEN.map(k=>`${BSK[k]} ${b[k].richtig} von ${b[k].n}`).join(', ')}.`}</p></div>
 <h3 class="sec">So übst du</h3><div class="list">${BSF.map(([f,t,s])=>`<button class="les" data-bsf="${f}"><span class="tx"><b>${t}</b><small>${esc(s)}</small></span>${f=='Z'?`<em>${Math.min(n,z)} von ${z}</em>`:f=='G'&&st.stufe<3?`<em>Stufe ${st.stufe}</em>`:f=='F'&&st.stufe==3?'<em>Stufe 3</em>':''}</button>`).join('')}${bfVorrat().length?`<button class="les" data-bsf="E"><span class="tx"><b>Deine Fehler</b><small>Stellungen aus deinen Partien, in denen du eine Drohung übersehen hast. Dieselben Fragen, geführt.</small></span><em>${bfVorrat().length}</em></button>`:''}</div>
 <h3 class="sec">Die vier Fragen</h3><div class="card"><ol style="margin:0;padding-left:20px">${Bs.SCHRITTE.map(s=>`<li>${esc(s.frage)}</li>`).join('')}</ol></div></div>`}
const bsStart=f=>start('Blickschule',async()=>{const lebt=alive;await lernen();lebt();const D=await bsDaten();lebt();if(!D){await bsNetz();return tab('tactics')}
 for(;;){if(f=='Z')await bsZuschauen(D,Ln.blickFolge(Bs.FOLGEN,S.bz||[]));else if(f=='F')await bsFrei(D);else await bsGefuehrt(D,Math.min(2,bsStufe().stufe));lebt();
  if(await choose([['Fertig','x'],[f=='Z'?'Nächste Folge':'Nächste Stellung','n',1]])=='x'){lebt();return tab('tactics')}lebt()}});
// Schritt in „Heute“: beim ersten Mal eine Folge zum Zuschauen, dann Aufgaben der aktuellen Stufe
async function bsRunde(){const lebt=alive;const D=await bsDaten();lebt();if(!D)return bsNetz();if(!(S.bz||[]).length){await bsZuschauen(D,Ln.blickFolge(Bs.FOLGEN,[]));lebt()}
 for(let i=0;i<Ln.BLICK.JE_RUNDE;i++){const s=bsStufe().stufe;await(s==3?bsFrei(D):bsGefuehrt(D,s));lebt();await choose([['Weiter',1,1]]);lebt()}}
// Brett: Stellung vor seinem Zug, dann sein Zug
async function bsAuf(A){$('#talk').replaceChildren();B.set(A.vor,{side:A.ich});await pause(500);const m=bsZug(A.vor,A.schritte[1].zug.uci);B.set(A.fen,{last:m});tick();return m}
// Form Z: die Bilder der Folge mit Pfeilen und Sätzen, der Lernende tippt nur weiter
async function bsZuschauen(D,id){const lebt=alive;const a=D.a.find(x=>x.id==id),F=Bs.folge(a,D.w[id]),ich=new Chess(F.bilder[1].fen).turn();S.bz=[...(S.bz||[]).filter(x=>x!=id),id];save();
 for(const [i,b] of F.bilder.entries()){$('#talk').replaceChildren();bar(i/F.bilder.length);
  if(b.zug){await pause(400);B.set(b.fen,{side:ich,last:bsZug(F.bilder[i-1].fen,b.zug)});tick()}else B.set(b.fen,{side:ich});B.arrows(bsPf(b.pfeile));
  for(const x of b.saetze)say(x.t);if(i<F.bilder.length-1){await choose([['Weiter',1,1]]);lebt()}}
 bar(1);B.arrows([])}
// Schritt 1 antworten: Felder antippen (das Brett nimmt dabei keine Züge an)
function bsFelder(){const id=run;return new Promise(r=>{const l=[],h=e=>{if(id!==run)return B.el.removeEventListener('pointerdown',h);const s=B.at(e);if(!s)return;e.preventDefault();const i=l.indexOf(s);i<0?l.push(s):l.splice(i,1);B.hint([...l])};
 B.can=null;B.el.addEventListener('pointerdown',h);const ende=v=>{B.el.removeEventListener('pointerdown',h);acts([]);r(v)};acts([['Nichts verändert',()=>ende([])],['Fertig',()=>ende([...l]),1]])})}
// Zug auf dem Brett oder ein Knopf (Rückgabe UCI oder der Wert des Knopfs)
async function bsZugOder(side,knopf,wert){const lebt=alive;const a=await new Promise(r=>{pend=r;B.can=side;B.onmove=m=>{hush();r({m})};acts([[knopf,()=>{acts([]);B.can=null;r({x:wert})}]])});lebt();acts([]);return a.m?Bs.uci(a.m):a.x}
const bsUrteil=(ok,teil)=>say(ok?'Richtig.':teil?'Teilweise richtig.':'Nicht ganz.',ok?'good':'trap');
// Form G auf Stufe s: die Fragen der Stufe nacheinander, nach jeder Antwort die Erklärung aus der Folge
// x (BE.2): vorbereitete Aufgabe {A, F, merke, titel} statt einer aus blickschule.json
// BE.20: in der geführten Form (PLAN.md 16.2: „in der Blickschule Stufe 1 [des Tipps] von selbst“) vor dem eigenen Zug (Frage 4) der
// Denkimpuls, ab dem Start der Aufgabe im Hintergrund gerechnet; nicht früher, denn er nennt die angegriffene Figur (Antwort auf Frage 1).
// Nie in Form F (frei mit Uhr, ohne Hilfe). Ohne Engine oder wenn er die Lösung nennt: nichts.
async function bsGefuehrt(D,s,x){const lebt=alive;const a=x?null:Ln.blickWahl(D.a,bsL(),s),A=x?.A||Bs.aufgabe(a,D.w[a.id]),F=x?.F||Bs.folge(a,D.w[a.id]),er=A.ich=='w'?'b':'w',ant={},t0=performance.now(),imp=impuls(A.fen,new Map());
 const m0=await bsAuf(A),zurueck=()=>B.set(A.fen,{last:m0}),erkl=n=>{const b=F.bilder.find(b=>b.s==n);B.arrows(bsPf(b.pfeile));for(const x of b.saetze.slice(1))say(x.t)};
 say(`${x?.titel||`Stufe ${s}.`} ${Bs.satz('er_spielt',{zug:A.schritte[1].zug.uci},A.vor).t}`);
 for(const n of Bs.STUFEN[s-1].schritte){
  if(n==1){ask(Bs.BAUSTEINE.f1);say('Tippe deine Figuren an, die er jetzt angreift, und seine, die ungedeckt sind.');ant[1]=await bsFelder();lebt();const w=Bs.werte(A,1,ant[1]);bsUrteil(w.richtig,w.teil);B.hint(A.schritte[1].felder);erkl(1)}
  if(n==2){ask(Bs.BAUSTEINE.f2);const d=A.schritte[2];if(d.schach){ant[2]=await choose([['Nichts droht',Bs.NICHTS],['Ich stehe im Schach','schach']]);lebt()}
   else{B.set(Bs.freiFen(A.fen));say('Zieh seinen Zug oder tippe auf „Nichts droht“.');ant[2]=await bsZugOder(er,'Nichts droht',Bs.NICHTS);zurueck()}
   bsUrteil(Bs.werte(A,2,ant[2]).richtig);erkl(2)}
  if(n==3){ask(Bs.BAUSTEINE.f3);say('Zieh deinen stärksten Schach- oder Schlagzug oder deine Drohung. Sonst tippe auf „Nichts davon“.');ant[3]=await bsZugOder(A.ich,'Nichts davon',Bs.NICHTS);zurueck();bsUrteil(!!Bs.werte(A,3,ant[3])?.richtig);erkl(3)}
  if(n==4){ask(Bs.BAUSTEINE.f4);let w=null;if(imp){const t=impulsSatz(A.fen,await rechnend(()=>imp));lebt();if(t)say(t,'',festV(t))}
   for(;;){say('Zieh deinen Zug.');const z=Bs.uci((await input(A.ich)).m);lebt();
    say('Jetzt seine stärkste Antwort. Schadet dir keine, tippe auf „Keine“.');const r=await bsZugOder(er,'Keine',Bs.NICHTS);ant[4]={zug:z,antwort:r};w=Bs.werte(A,4,ant[4]);if(w)break;
    zurueck();say('Diesen Zug kann ich nicht prüfen. Nimm einen anderen.')}
   bsUrteil(w.richtig);await bsKontrolle(A,ant[4].zug);if(!w.fehler){const x=bsZug(A.fen,ant[4].zug);await richtigZeig(A.fen,x,{back:{fen:x.after,last:x}})}zurueck()}
  await choose([['Weiter',1,1]]);lebt();$('#talk').replaceChildren();B.arrows([]);B.hint([])}
 (x?.merke||bsMerke)(Bs.loese(A,s,ant),(performance.now()-t0)/1e3)}
// Schritt 4 und Form F erklären (Ln.blickRueck): die Widerlegung des Zugs auf dem Brett, dann der bessere Zug; sonst „sicher“
async function bsKontrolle(A,u){const lebt=alive;const R=Ln.blickRueck(A,u),x=bsZug(A.fen,u);B.set(x.after,{last:x});if(!R)return;const sag=l=>{for(const [b,p,f] of l)say(Bs.satz(b,p,f).t)};
 if(!R.fehler)return sag(R.saetze);const vor=R.saetze.filter(z=>z[2]!=A.fen),nach=R.saetze.filter(z=>z[2]==A.fen);
 if(R.antwort){await pause(500);const y=bsZug(x.after,R.antwort);B.set(y.after,{last:y});tick();B.arrows([[y.from,y.to,'#d62b1f']]);sag(vor);await choose([['Weiter',1,1]]);lebt()}
 B.set(A.fen);B.arrows([[R.zeig.slice(0,2),R.zeig.slice(2,4)]]);sag(nach)}
// Form F: nur die Stellung und die Uhr; nach dem Zug, welche Frage den Fehler gefunden hätte
async function bsFrei(D){const lebt=alive;const a=Ln.blickWahl(D.a,bsL(),3),A=Bs.aufgabe(a,D.w[a.id]);await bsAuf(A);ask('Dein Zug.');timerStart(Bs.K.UHR_S,'Blickschule');const t0=performance.now();
 const {m}=await input(A.ich);timerStop();lebt();const sek=Math.round((performance.now()-t0)/100)/10,u=Bs.uci(m),r=Bs.loese(A,3,{zug:u},sek),zeit=`${String(sek).replace('.',',')} Sekunden`;
 if(!r){say('Diesen Zug kann ich nicht prüfen.');return}
 if(r.fehler){say(`Das ist ein Fehler. Frage ${r.schritt} hätte ihn gefunden: ${Bs.SCHRITTE[r.schritt-1].frage}`,'trap');await bsKontrolle(A,u)}
 else say(r.richtig?`Gut, kein Fehler, ${zeit}.`:`Kein Fehler, aber ${zeit}. Ziel: höchstens ${Bs.K.UHR_S}.`,r.richtig?'good':'',null);
 bsMerke(r,sek);if(!r.fehler){const x=bsZug(A.fen,u);await richtigZeig(A.fen,x,{back:{fen:x.after,last:x}})}}
// Ergebnis speichern: der erste Versuch je Aufgabe und Stufe zählt für die Stufe; ins Protokoll jede Antwort, als erste Begegnung (e)
// nur die erste je Antwort-id (Ln.blickLog). S.bse: diese ids, beim ersten Mal aus Protokoll und S.bs befüllt
function bsMerke(r,sek){if(!r)return;if(LZ)Ln.blickLog(LZ,bsG(),r,sek);Ln.blickMerke(bsL(),r);save()}
const bsG=()=>S.bse??=Ln.blickGesehen(LZ,bsL());
// ---------- Eigene Fehler „Drohung übersehen“ in der geführten Routine (BE.2): Aufgabe aus Fehlerstellung und letztem Gegnerzug
// (Ln.fehlerAufgabe, Partie aus Pa.alle), Wert mit Stockfish im Browser wie tools/blickschule.mjs (Ln.fehlerWert), dann bsGefuehrt.
// Zählt nicht für die Stufen (S.bs), geht aber ins Protokoll. S.bf: gesehene Fehler (fen), BFX: in dieser Sitzung unpassende.
const BFX=new Set(),bfVorrat=()=>X.F.filter(x=>x.art=='drohung'&&!BFX.has(x.fen)),BFN={alle:3e5,frei:1e5};let BFG=null;
async function bfWert(fen){const lebt=alive;const c=new Chess(fen),r=await rechne(fen,{nodes:BFN.alle,multi:c.moves().length});lebt();if(!r?.length)return null;
 const f=c.isCheck()?[]:await rechne(Bs.freiFen(fen),{nodes:BFN.frei,multi:3});lebt();const b=Bs.zug(fen,r[0].pv?.[0]);let st=[];
 if(f.length&&b&&!b.captured&&!/[+#]/.test(b.san)){st=await rechne(Bs.freiFen(b.after),{nodes:BFN.frei});lebt()}
 return Ln.fehlerWert(r,f,st)}
// Nächster passender Fehler; höchstens fünf Versuche, damit niemand lange auf Stockfish wartet
async function bfNaechste(){const lebt=alive;BFG??=new Map((await Pa.alle(X.F).catch(()=>[])).map(g=>[g.id,g]));lebt();
 for(let i=0;i<5;i++){const e=Ln.fehlerWahl(bfVorrat(),S.bf||[]);if(!e)return null;const a=Ln.fehlerAufgabe(e,BFG.get(e.id));
  if(a){say('Ich rechne die Stellung durch …','stat');const x=Ln.fehlerFuehrung(a,await bfWert(e.fen).catch(()=>null));lebt();$('#talk').replaceChildren();if(x)return{e,a,...x}}
  BFX.add(e.fen)}return null}
const bfStart=()=>start('Deine Fehler',async()=>{const lebt=alive;await lernen();lebt();BFG=null;
 for(;;){const x=await bfNaechste();lebt();
  if(!x){say('Gerade passt keiner deiner Fehler „Drohung übersehen“ zu den vier Fragen.');await choose([['Zurück',1,1]]);lebt();return tab('tactics')}
  const neu=!(S.bf||[]).includes(x.e.fen),d=new Date(x.e.at),u=Bs.uci(Bs.zug(x.A.fen,x.a.san));S.bf=[...(S.bf||[]).filter(f=>f!=x.e.fen),x.e.fen].slice(-400);save();
  await bsGefuehrt(null,Math.min(2,bsStufe().stufe),{A:x.A,F:x.F,titel:`Aus deiner Partie vom ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.`,merke:(r,sek)=>bfMerke(r,sek,neu)});lebt();
  if(u){$('#talk').replaceChildren();say(`In der Partie hast du ${de(x.a.san)} gespielt.`,'',null);await bsKontrolle(x.A,u);lebt()}
  if(await choose([['Fertig','x'],['Nächster Fehler','n',1]])=='x'){lebt();return tab('tactics')}lebt()}});
// BE.4 Nachbesprechung eigener Londoner Partien (Bg.nachbesprechung, Ln.nachSchritte): neueste zuerst, nur Partien durch die
// Region des Begleiters (Londoner gegen …c5) mit Abzweig oder eigener Abweichung. „Du spielst hier meist …“ zählt die App hier aus allen eigenen Londoner Partien.
const nbStart=()=>start('Nachbesprechung',async()=>{const lebt=alive;await lernen();lebt();const G=Bg.darf('nachbesprechung')?await begl():null;lebt();
 const P=G?(await Pa.alle(X.F).catch(()=>[])).filter(g=>g.me=='w'&&g.mv&&Ln.londoner(g.mv.split(' '),G.aufbau)):[],L=[];lebt();
 if(G){const Z=Ln.eigeneZuegeJe(P,{epd:Bg.epd,bis:G.aufbau.bis,aufbau:G.aufbau});
  for(const g of P){if(L.length>=Ln.NACH.MAX)break;const sans=g.mv.split(' '),r=Bg.nachbesprechung(G,sans,{modus:'nachbesprechung'}),l=r.region?Ln.nachSchritte(r,sans,{Z,epd:Bg.epd,de,imRegion:id=>G.region.has(id)}):[];if(l.length)L.push({g,l})}}
 if(!L.length){say('Ich finde keine eigene Londoner Partie mit Weiß, zu der es etwas zu besprechen gibt.');await choose([['Zurück',1,1]]);lebt();return tab('tactics')}
 for(let i=0;;i=(i+1)%L.length){const{g,l}=L[i],d=new Date(g.at);$('#talk').replaceChildren();say(`Deine Partie vom ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}.`,'stat',null);
  for(let j=0;j<l.length;j++){const s=l[j];if(j){await choose([['Weiter',1,1]]);lebt()}B.set(s.fen,{side:'w',last:s.last});if(s.pfeil)B.arrows([[s.pfeil.from,s.pfeil.to]]);for(const x of s.saetze)say(x.t,'',BE.includes(x.t)?x.t:null)}
  if(await choose([['Fertig','x'],...(L.length>1?[['Nächste Partie','n',1]]:[])])=='x'){lebt();return tab('tactics')}lebt()}});
// wie bsMerke, aber ohne S.bs; erste Begegnung (e) nur beim ersten Mal mit diesem Fehler (S.bf, ids bs:bf:…)
function bfMerke(r,sek,neu){if(!r||!LZ)return;Ln.blickLog(LZ,bsG(),r,sek,{neu});save()}
// Prüfung: nach dem Ziehen und nach jeder Antwort speichern (offen in sc-kompetenz), gewertet erst am Ende; eine offene Prüfung geht beim
// nächsten Öffnen weiter. Zurück fragt in der Seite nach.
const verlassen=(n,von)=>document.querySelector('dialog.sh')||sheet('Prüfung unterbrechen?',()=>`<p class="soft" style="margin:0 16px">${n} von ${von} beantwortet. Deine Antworten bleiben gespeichert, beim nächsten Öffnen geht es mit der nächsten Stellung weiter.</p><div class="list" style="margin-top:12px"><button class="les" data-v="s"><span class="tx"><b>Später fortsetzen</b></span></button><button class="les" data-v="w"><span class="tx"><b>Weiter prüfen</b></span></button></div>`,
 b=>{const zu=()=>{const d=b.closest('dialog');d.close();d.remove()};b.querySelector('[data-v=w]').onclick=zu;b.querySelector('[data-v=s]').onclick=()=>{zu();tab('me')}});
async function pruefung(komp){const lebt=alive;const P=kmLade(kmod()).offen?.[komp]?[]:await ladePaare('pruef.json');lebt();if(!P)return weg();const r=ziehe(kmod(),komp,P);
 if(!r.ok){say(satz(r.grund=='zu_frueh'?'pruef_zu_frueh':'pruef_vorrat'));if(r.ab)say(`Wieder ab ${new Date(r.ab).toLocaleDateString('de',{weekday:'long',day:'numeric',month:'long'})}.`,'stat',null);await choose([['Zurück',1,1]]);lebt();return tab('me')}
 kspeichern(r.modell);const A=[...r.antworten];say(satz(r.fort?'pruef_weiter':'pruef_start'));if(r.fort)say(`${A.length} von ${r.paare.length} beantwortet.`,'stat',null);
 halt=()=>verlassen(A.length,r.paare.length);await choose([[r.fort?'Weiter':'Los',1,1]]);lebt();
 for(const [i,p] of r.paare.entries()){if(A.some(a=>a.id==p.id))continue;$('#talk').replaceChildren();say(`${i+1} von ${r.paare.length}`,'stat',null);const a=await paarFrage(p);A.push(a);kspeichern(mitAntwort(kmod(),komp,a))}
 halt=null;const w=werte(r.paare,A,{komp});kspeichern(mitPruefung(kmod(),w));$('#talk').replaceChildren();say(satz(w.bestanden?'pruef_bestanden':'pruef_nicht'),w.bestanden?'good':'trap');
 say(`${w.richtig} von ${w.n} richtig: sichere Züge ${w.klassen.sicher[0]} von ${w.klassen.sicher[1]}, Fehler mit Widerlegung ${w.klassen.fehler[0]} von ${w.klassen.fehler[1]}.`,'stat',null);await choose([['Fertig',1,1]]);lebt();tab('me')}
const pruefKnoepfe=()=>{const m=kmLade(kmod()),l=MIT_PAAREN.filter(k=>AKTIV.includes(m.kuren[k]?.status)||m.offen?.[k]);return l.length?`<div class="list" style="margin-top:12px">${l.map(k=>{const o=m.offen?.[k];return`<button class="les" data-pk="${k}"><span class="tx"><b>Prüfung${o?' fortsetzen':''}: ${KOMPETENZEN.find(x=>x.id==k).name}</b><small>${o?`${o.antworten?.length??0} von ${o.paare.length} beantwortet, das Ergebnis erst am Ende.`:'24 neue Stellungen, das Ergebnis erst am Ende. Einmal in sieben Tagen.'}</small></span></button>`}).join('')}</div>`:''};
const endFen=L=>{const c=new Chess();for(const x of L.line)c.move(typeof x=='string'?x:Array.isArray(x)?x[0]:x.m);if(c.turn()==L.side)return c.fen();c.undo();return c.turn()==L.side?c.fen():undefined};
async function leer(){const lebt=alive;say('Dafür sind noch nicht genug deiner Partien ausgewertet. Lass die App ein paar Minuten offen.');await choose([['Zurück',1,1]]);lebt();tab(cur);await new Promise(()=>{})}
const ueb=(x,titel)=>start(titel||'Mein Training',async()=>{const lebt=alive;await lernen();lebt();for(;;){$('#talk').replaceChildren();ask('');line('');await tue(x);lebt();pruefPlan();if(x[0]=='coach')return;const k=await choose([['Weiter',1,1],['Fertig','x']]);lebt();if(k=='x')return tab(cur)}});
async function eigene(){const lebt=alive;await lernen();lebt();for(const x of faelligeFehler().slice(0,20)){$('#talk').replaceChildren();const r=await uebe(x);lebt();const k=await mitIdee(r.idee,[['Weiter',1,1],['Fertig','x']]);lebt();if(k=='x')break}pruefPlan();tab(cur)}
// Die drei Schritte, die gerade dran sind
function jetzt(){const f=(PF?`<p class="soft" role="alert" style="margin:20px 16px 0">${esc(PF)}</p>`:'')+(PI?`<p class="soft" role="status" style="margin:20px 16px 0">${esc(PI)}</p>`:''),p=PS();if(!p)return f;const A=aktiv(),d=PL.s.filter(x=>p.done[x.t]).length;return`<h3 class="sec"><span>Jetzt dran</span><span>${d} von ${PL.s.length} geschafft</span></h3>${f}${A.map(i=>{const s=PL.s[i],[n,z,t]=stand(i);return`<div class="card st"><b>${i+1}. ${esc(s.t)}</b><p>${esc(s.d||'')}</p>${t?`<div class="pz"><i style="--v:${Math.min(100,n/z*100)}%"></i><span>${esc(t)}</span></div>`:''}<div class="kn">${TUN[s.x[0]]?`<button class="p" data-w="${i}">${TUN[s.x[0]]}</button>`:''}<button data-ok="${i}">Abhaken</button></div></div>`}).join('')}`}
function planListe(){const p=PS();if(!p)return'';const n=S.pn||10,l=PL.s.slice(0,n);return`<h3 class="sec">Dein Plan zu 2000</h3>${PL.s.length>10?`<div class="seg" id="pn" role="group" aria-label="Länge des Plans" style="margin-top:0">${[10,20,50,100].filter(x=>x<=PL.s.length||x==10).map(x=>`<button data-n="${x}" aria-pressed="${n==x}" class="${n==x?'on':''}">${x}</button>`).join('')}</div>`:''}<div class="list" style="margin-top:12px">${l.map((s,i)=>`<details class="${p.done[s.t]?'ok':''}"><summary><span>${i+1}. ${esc(s.t)}</span></summary><p>${esc(s.d||'')}</p>${s.w?`<p class="soft">Warum: ${esc(s.w)}</p>`:''}${p.done[s.t]?`<button data-auf="${i}">Wieder öffnen</button>`:`${stand(i)[2]?`<p class="soft">Stand: ${esc(stand(i)[2])}</p>`:''}<div class="kn">${TUN[s.x[0]]?`<button class="p" data-w="${i}">${TUN[s.x[0]]}</button>`:''}<button data-ok="${i}">Abhaken</button></div>`}</details>`).join('')}</div>
 ${PL.blick?.length?`<h3 class="sec">Fünf Blicke auf dein Spiel</h3><div class="list">${PL.blick.map(b=>`<details><summary><span>${esc(b.t)}</span></summary>${b.p.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`).join('')}</div>${PL.hin?`<p class="soft" style="margin:8px 16px 0;font-size:13px">${esc(PL.hin)}</p>`:''}`:''}`}
// ---------- Geführte Einheit (Planer: lernen.js)
const LBL={coach:'Coach-Partie',kapitel:'Kapitel',plan:'Plan',blitz:'Musterblitz',zug:'Wiederholung',fehler:'Dein Fehler',taktik:'Taktik',sicher:'Sicher oder Falle?',endspiel:'Endspiel',lektion:'Neue Lektion',kette:'Eröffnungslinie',baum:'Sparring',kurs:'Wiederholung: Meisterkurse'};
const lbl=it=>it.typ=='plan'?it.t:it.typ=='baum'?(it.art=='zwilling'?'Ähnliche Stellungen':`Sparring ${Bm.FARBNAME[it.farbe]}`):LBL[it.typ];
const fokus=()=>{const g=[...new Set(LESSONS.map(l=>l.group))].filter(inRep);return g.length?g:null};
function planNeu(){LZ.th=S.th;const g=Pr.gewichte(Pr.profil(),extraDenk()),mins=budget()/60,ps=planSchritte(mins),ks=kurSchritte(Math.max(0,mins-ps.reduce((a,x)=>a+x.sek,0)/60)),p=Ln.plane(LZ,K,{minuten:mins,fokus:fokus(),taktikzahl:S.r,schritte:[...ps,...ks],...(g?{fehlerGewicht:g.fehler,haeufigsterDenkfehler:g.haeufigster}:{})})
 if(IDX){const k=Kt.heuteItems(LZ,IDX,{fokus:fokus(),max:budget()>=900?2:1});if(k.length){p.items.splice(Math.min(1,p.items.length),0,...k);p.text=`${p.text} ${k.length} ${k.length==1?'Eröffnungslinie':'Eröffnungslinien'} zum Prüfen.`}}
 if(LZ){const b=Bm.heuteItems(LZ,[{farbe:'schwarz',seite:'b'},{farbe:'weiss',seite:'w'}],{max:budget()>=600?1:0});if(b.length){p.items.splice(Math.min(2,p.items.length),0,...b);p.text=`${p.text} Sparring ${Bm.FARBNAME[b[0].farbe]}.`}}
 if(LZ){const z=Bm.zwHeuteItems(LZ,{max:budget()>=600?1:0});if(z.length){p.items.splice(Math.min(2,p.items.length),0,...z);p.text=`${p.text} Ähnliche Stellungen unterscheiden.`}}   // RU.5: ein offenes Paar
 if(budget()>=900)p.items.splice(3,0,...Co.heuteItems(p.items,{stand:LZ,imRep:inRep}));
 if(LZ){const kp=LZ.kap?.vorstoss,n=kp?KAP_FAELLIG(kp):0;if(n>=2){p.items.splice(Math.min(2,p.items.length),0,{typ:'kapitel',id:'vorstoss',sek:240});p.text=`${p.text} ${n} Fallen aus dem Kapitel Vorstoß.`}}return p}
const plan=()=>PC&&PC.day==today()?PC.p:(PC={day:today(),p:planNeu()}).p;
// Ein Plan-Eintrag ausführen. Rückgabe: {ok} für Karten (schnelles Weiterschalten bei Treffern)
async function stepItem(it,se){const lebt=alive;if(it.typ=='kapitel'){const t0=Date.now();await kapSchritt(await kapHol(it.id),null,true);lebt();se.zugabe((Date.now()-t0)/1e3);return{}}
 if(it.typ=='blitz'){await musterblitz(se);return{}}
 if(it.typ=='plan'){const t0=performance.now(),r=await tue(it.x);lebt();se.zugabe((performance.now()-t0)/1e3);pruefPlan();return{idee:r?.idee}}   // BE.19: Fehlerkarte der Kur
 if(it.typ=='baum'&&it.art=='zwilling'){const T=await baumHol(FB[it.seite]);await ruHol();lebt();if(T){const t0=Date.now();await Bm.zwillingLauf(ctxB(),T,it.paar);lebt();se.zugabe((Date.now()-t0)/1e3)}return{}}   // RU.5
 if(it.typ=='baum'){const T=await baumHol(it.farbe);await ruHol();lebt();if(T){const t0=Date.now();await Bm.baumSparring(ctxB(),T,bOpt());lebt();se.zugabe((Date.now()-t0)/1e3)}return{}}
 if(it.typ=='coach'){const t0=Date.now();await coLauf(it.system);lebt();se.zugabe((Date.now()-t0)/1e3);return{}}
 if(it.typ=='kette'){await lwert();await ruHol();lebt();const t0=Date.now(),r=await Kt.pruefen(ctxK(),it.linie);lebt();se.zugabe((Date.now()-t0)/1e3);
  const v=await choose([...(r.tiefe<r.von?[['Fehler wiederholen','f',r.tiefe<it.tiefe]]:[]),...(r.tiefe<it.tiefe?[['Block noch einmal lernen','l']]:[]),['Weiter','x',r.tiefe>=it.tiefe]]);lebt();
  if(v=='f'){const t1=Date.now();await Kt.fehlerRunde(ctxK(),it.linie,r);lebt();se.zugabe((Date.now()-t1)/1e3);await choose([['Weiter','x',1]]);lebt()}
  if(v=='l'){const t1=Date.now();await Kt.kettenLauf(ctxK(),it.linie,{block:S.kblock||5});lebt();se.zugabe((Date.now()-t1)/1e3);await choose([['Weiter','x',1]]);lebt()}return{}}
 if(it.typ=='lektion'){const r=await lesson(LESSONS.find(l=>l.id==it.lektion));se.zugabe(r?.sek||0);return{}}
 const k=K.karten.get(it.id)||Ln.karteAus(K,LZ,it.id);if(!k)return{};let res;globalThis.scKarte=k;globalThis.scN=(globalThis.scN||0)+1;   // Prüfhaken für Browsertests
 if(it.typ=='zug'){res=await zugKarte(k);lebt();const m=res.zug&&Wl.zug(k.fen,res.zug);if(m)await richtigZeig(k.fen,m,{back:{fen:m.after,last:m},urteil:false,eintrag:res.eintrag,c:res.idee.c})}else if(it.typ=='fehler')res=await mistake(k);else if(it.typ=='sicher')res=await sicherKarte(k);else if(it.typ=='kurs')res=await kursKarte(k);
 else if(it.typ=='taktik')res=await puzzle(null,[k.pid,k.fen,k.zuege.join(' '),k.rating,k.themen]);else if(it.typ=='endspiel')res=await ending(ENDSPIELE.find(e=>e.id==k.eid));
 lebt();if(!res)return{};const a=se.antwort(it,res);if(a&&['zug','fehler','endspiel','kurs'].includes(it.typ))say(`${NOTE[a.note]}. ${wann(a)}`,'stat',null);return res}
const inRep=g=>S.rep?!!S.rep[g]:REP.includes(g);
const gname=g=>g.replace(/ \((Weiß|Schwarz)\)$/,'');
function setRep(g,v){S.rep??=Object.fromEntries([...new Set(LESSONS.map(l=>l.group))].map(x=>[x,REP.includes(x)]));S.rep[g]=v;save()}
// ---------- Kofferpacken (kette.js): Eröffnungslinien in wachsenden Blöcken lernen
const ctxK=()=>({B,say,ask,acts,input,choose,pause,alive,bar,line,de,talk:$('#talk'),stand:LZ,kat:K,erklaere:erklaereZug,idx:IDX,wert:D.lw||null,ru:D.unterschied||null,rb:D.unterschied?{w:BM.weiss||RUB.weiss,b:BM.schwarz||RUB.schwarz}:null,ton:v=>{if(S.voice&&v){V.hush();V.talk(v)}},save,hint:sq=>B.hint(sq)});
// RU.9: linien-wert.json (Spur bt, docs/buch-und-engine.md) ist freiwillig; fehlt sie, zeigt kette.js/baum.js nur, was linien.json und repertoire.json hergeben
const lwert=()=>'lw' in D?Promise.resolve(D.lw):load('linien-wert.json').then(v=>D.lw=v,()=>D.lw=null);
const SZ=g=>/^Sizilianisch: (Beschleunigter Drache|gegen Nebenvarianten)/.test(g);   // Sizilianisch im Kofferpacken = Beschleunigter Drache + Nebenvarianten
const KS=g=>IDX?IDX.daten.systeme.filter(s=>SZ(g)?SZ(s.gruppe):s.gruppe==g).map(s=>s.id):[];
function kk(g){const ids=KS(g);if(!ids.length)return'';const st=ids.map(i=>Kt.systemStand(LZ,IDX,i)),h=Kt.status(LZ,IDX,IDX.sys.get(ids[0]).linien[0].id),n=st.reduce((a,x)=>a+x.linien.length,0),ok=st.reduce((a,x)=>a+x.gesichert,0),f=st.reduce((a,x)=>a+x.faellig,0);
 return`<button class="les kk" data-k="${esc(g)}"><span class="tx"><b>Linien festigen</b><small>${h.rekord?`Rekord Hauptlinie ${h.rekord} von ${h.laenge} Zügen`:'Linien Zug für Zug lernen'} · ${ok} von ${n} gesichert</small><span class="pb" aria-hidden="true"><i style="--v:${h.laenge?Math.min(100,Math.max(h.rekord,h.gelernt)/h.laenge*100):0}%"></i></span></span>${f?'<em class="verw">fällig</em>':''}</button>`}
function koffer(g){start('Kofferpacken',async()=>{const lebt=alive;await lernen();await lwert();await ruHol();lebt();const ids=KS(g);if(!ids.length){say('Dafür gibt es noch keine Linien.');await choose([['Zurück',1,1]]);lebt();return tab('lessons')}
 Kt.registriere(K,IDX,{systeme:ids});let md='lernen';
 for(;;){fin(true);$('#talk').replaceChildren();ask('');line('');const w=await Kt.kettenWahl(ctxK(),{systeme:ids,block:S.kblock||5,modus:md});lebt();if(!w)return tab('lessons');S.kblock=w.block;md=w.modus;save();
  fin(false);$('#talk').replaceChildren();const r=w.modus=='pruefen'?await Kt.pruefen(ctxK(),w.linie):await Kt.kettenLauf(ctxK(),w.linie,{block:w.block});lebt();
  if(r.tiefe<r.von){const v=await choose([['Fehler wiederholen','f',1],['Noch eine Linie','n'],['Fertig','x']]);lebt();if(v=='x')return tab('lessons');if(v=='n')continue;await Kt.fehlerRunde(ctxK(),w.linie,r);lebt()}
  if(!await choose([['Noch eine Linie',1,1],['Fertig',0]])){lebt();return tab('lessons')}lebt()}})}
// ---------- Zeig mir (folgen.js): zuschauen, der Coach erklärt auf dem Brett
const zm=l=>`<div class="list">${l.map(f=>`<button class="les" data-zm="${f.id}"><span class="tx"><b>${esc(f.titel)}</b><small>${esc(f.kurz)}</small></span><em class="${S.zm?.[f.id]?'':'verw'}">${S.zm?.[f.id]?'gesehen':'neu'}</em></button>`).join('')}</div>`;
// BE.34: fertige Folgen aus dem Vorrat bei ihrer Eröffnung, hinter den handgeschriebenen, nach Art. Geladen erst beim Öffnen der Eröffnung,
// sw.js hält vorrat/*.json danach in sc-vorrat. VRF[gruppe] = Liste (1 = lädt), VRZ[id] = {F, l}. „Selbst üben“ nur mit Abzweigung (falleAusFolge)
const VRF={},VRZ={};
const vrHol=g=>{const id=FOLGEN_VON[g];if(!id||VRF[g])return;VRF[g]=1;load('vorrat/'+id+'-folgen.json').then(d=>{const l=folgenNachArt(d.folgen).flatMap(x=>x[1]);VRF[g]=l;for(const F of l)VRZ[F.id]={F,l};
 if(cur=='lessons'&&og==g&&$('#stage').hidden)tab('lessons',0,$('main').scrollTop)},()=>{delete VRF[g]})};
const vrZm=g=>{vrHol(g);return Array.isArray(VRF[g])?folgenNachArt(VRF[g]).map(([t,l])=>`<h3 class="sec">Zeig mir: ${t}</h3>${zm(l)}`).join(''):''};
const vrFens=F=>{const c=new Chess,o=[c.fen()];for(const m of F.teile.map(t=>t.s||'').reduce((a,b)=>b.length>a.length?b:a,'').split(' ').filter(Boolean)){c.move(m);o.push(c.fen())}return o.reverse()};
function zeigMir(id){const vr=VRZ[id],F=vr?.F||Fo.FOLGEN.find(f=>f.id==id),l=vr?.l||Fo.FOLGEN.filter(f=>f.side==F.side),N=l[l.indexOf(F)+1];let fa;start('Zeig mir',async()=>{const a=alive;vtAn();V.preload(F.id);const W=vr?{}:await need('fw','folgen-wert.json',{});a();for(;;){await Fo.zeige({B,say,acts,bar,line,tick,alive:a,talk:$('#talk'),hush,quiet:V.quiet,...zgPlayer(a),wert:f=>wert(W[f]?.[0])},F);(S.zm??={})[F.id]=today();save();
 if(vr&&fa===undefined){fa=Co.falleAusFolge(F,{weiss:await baumHol('weiss'),schwarz:await baumHol('schwarz')});a();if(fa?.ab==null)fa=null}
 vtKnopf({folge:F.id,fens:vr?vrFens(F):null});const v=await choose([N&&['Nächste Folge','n',1],['Noch einmal','w'],(!vr||fa)&&['Selbst üben','k',!N],['Fertig','x']].filter(Boolean));a();if(v=='n')return zeigMir(N.id);if(v=='k'){const f=vr?fa:Co.falleAusFolge(F,{weiss:await baumHol('weiss'),schwarz:await baumHol('schwarz')});a();return f?fallen(f):koffer(F.gruppe)}if(v=='x')return tab('lessons')}})}
// CO.3: Fallen-Runde (coachpartie-lauf.js): der Coach stellt die Falle, du spielst selbst, Variante für Variante. Quellen wie baumSparring, davor der Vorrat;
// gerechnet wird wie beim Urteil (je Aufruf eine neue Zeitgrenze, ein Speicher), der Gegner außerhalb der Linie wie in der Partie
// CO.11 (d): begleiter = Gegnerplan je Stellung (Co.gegnerAufbau); baumHol('weiss') hat BG geladen; CO.12: absicht = absicht.json
const coQuellen=async s=>{const T={weiss:await baumHol('weiss'),schwarz:await baumHol('schwarz')},H=await human(),Bk=await book(),c=new Map;return mitVorrat({baum:T,mensch:H,buch:Bk,warum:D.warum,begleiter:BG,absicht:await need('absicht','absicht.json',null),rechne:(x,o={})=>rechner(URTEIL_BIS,c)(x,o),spiele:x=>gegner(new Chess(x),H,S.lvl)},s)};
const coLauf=async f=>{const lebt=alive;fragen([]);const q=await coQuellen(f.pfad?f:{system:f});lebt();const C={...ctxB(),ueberspring:zgSkip};return f.pfad?fallenLauf(C,f,q):coachLauf(C,{system:f},q)};
function fallen(f){start(f.pfad?'Selbst üben':'Mit dem Coach spielen',async()=>{const lebt=alive;Md.an({art:'coach'},MDO);await coLauf(f);lebt();tab('lessons')})}
// ---------- Kapitel (kapitel.js): eine Variante ganz lernen, zuschauen und selbst spielen
// Kapitel je Seite der Eröffnungen, ohne das Modul zu laden: Seite und Name fürs Verzeichnis
const KAPN={vorstoss:{side:'b',titel:'Der Vorstoß'},goering:{side:'w',titel:'Das Göring-Gambit'}},KD={},KAP_FAELLIG=st=>Object.values(st.f).flatMap(x=>Object.values(x)).filter(x=>x.t<=Ln.tag()).length;
async function kapHol(id){await lernen();if(!KD[id]){const[m,d,f]=await Promise.all([import('./kapitel/'+id+'.js'),load('kapitel/'+id+'.json'),load('kapitel/'+id+'-folgen.json')]);const ei=m.KAPITEL.einfuehrung,E=ei?await Promise.all([import('./kurse.js'),load('kurse/'+ei+'.json')]).then(([Ku,ku])=>Kp.einfuehrung(m.KAPITEL,ku,Ku)).catch(()=>null):null;   // GE.1: ohne Kurs (offline) wie bisher
 KD[id]={T:Kp.lade(m.KAPITEL,d),K:m.KAPITEL,folgen:[...m.KAPITEL.folgen,...f.folgen],wert:f.wert,E}}return KD[id]}
const kapStand=id=>Kp.kstand(LZ,id),kapWeg=x=>Kp.lernweg(x.K,kapStand(x.K.id),Ln.tag(),LZ,x.E);   // GE.1: Abschnitte und der große Knopf
// GE.6: zeig(F,w) spielt eine Folge im Abspieler von „Zeig mir“ (Pause, Zurück, Vor); die Leiste steht in allen Übungsformen rechts am Brett, leer bis zur Antwort
const ctxKap=x=>({...ctxB(),tick,still,analyse,line,wert:w=>wert(w??null,1),W:x.wert||{},zeig:async(F,w)=>{const a=alive;await Fo.zeige({B,say,acts,bar:()=>{},line,tick,alive:a,talk:$('#talk'),hush,quiet:V.quiet,...zgPlayer(a),wert:f=>wert(w[f]??null,1)},F);acts([])},tag:Ln.tag(),elo:Math.max(1500,S.lvl||1400),kap:kapStand(x.K.id),brich:v=>pend(v),sprungEnde:()=>{if(zgSpr===alive){zgSpr=null;zgMeld()}}});
const SCHRITT={einf:'Einführung',zeig:'Zeig mir',blick:'Fallen-Blick',theorie:'Hauptweg spielen',voraus:'Vorausschauen',pruef:'Gegen Stockfish',partie:'Musterpartie'};
function schrittText(x,s){const K=x.K;return s.art=='einf'?`Die Einführung, ein Film von etwa ${x.E.min} Minuten`:s.art=='zeig'?(x.folgen.find(f=>f.id==s.folge)||Fo.FOLGEN.find(f=>f.id==s.folge)).titel:s.art=='blick'?'Falle oder guter Zug?':s.art=='spiel'?(s.ich=='b'?'Spiel du Schwarz, ich stelle Fallen':'Spiel du Weiß gegen mich'):s.art=='theorie'?K.theorie.find(t=>t.id==s.linie).titel:s.art=='voraus'?'Züge im Kopf sehen':s.art=='pruef'?K.pruef.find(p=>p.id==s.pruef).titel:K.partien.find(p=>p.id==s.partie).titel}
// Einen Schritt ausführen. s: Schritt oder null (= der nächste passende). Danach: noch einmal, weiter, fertig
async function kapSchritt(x,s,heute){const lebt=alive;const{T,K}=x;V.preload('kap-'+K.id);for(;;){const st=kapStand(K.id),ctx=ctxKap(x);if(!s)s=kapWeg(x).naechstes;fin(false);wert(null,1);$('#talk').replaceChildren();ask('');line('');$('#title').textContent=SCHRITT[s.art]||'Selbst spielen';let r={},w=[];
  // GE.2: freies Spiel vor Einführung und Abfragen: kurze Wahl, nie eine Sperre
  if(s.frei){const z=Kp.vorFrei(K,st,Ln.tag(),LZ,x.E),e=z?.art=='einf';s={...s,frei:0};if(z){say(e?Kp.SATZ.frei_einf:Kp.SATZ.frei_abfr);ask(e?Kp.SATZ.frei_frage_e:Kp.SATZ.frei_frage_a);const v=await choose([[e?'Erst die Einführung':'Erst die Abfragen','e',1],['Trotzdem spielen','t']]);lebt();ask('');if(v=='e'){s=z;continue}}}
  const sta=K.stationen.find(q=>q.id==s.station),fa=s.fallen||K.fallen.filter(f=>sta?.fallen.includes(f.id)),li=K.theorie.filter(t=>K.stationen.slice(0,K.stationen.indexOf(sta)+1).some(q=>q.theorie.includes(t.id)));
  if(s.art=='einf')r=await kapEinf(x,s.ab||1);
  else if(s.art=='zeig'){vtAn();const a=lebt,F=x.folgen.find(f=>f.id==s.folge)||Fo.FOLGEN.find(f=>f.id==s.folge),W=x.folgen.includes(F)?x.wert:await need('fw','folgen-wert.json',{});lebt();await Fo.zeige({B,say,acts,bar,line,tick,alive:a,talk:$('#talk'),hush,quiet:V.quiet,...zgPlayer(a),wert:f=>wert(W[f]?.[0])},F);(S.zm??={})[F.id]=today()}
  else if(s.art=='blick'){const b=Kp.blickWahl(sta,fa,st,kapWeg(x).einf);if(b.zeig){say(Kp.SATZ.erst_zeigen);await choose([['Zeig mir die Falle',1,1]]);lebt();s=b.zeig;continue}r=await Kp.blick(ctx,T,b.fallen,{n:Math.min(8,b.fallen.length*4),uhr:!!st.s[s.id]})}
  else if(s.art=='spiel'||s.art=='wieder'){r=await Kp.runde(ctx,T,{ich:s.ich,fallen:fa,stufe:s.stufe},s.art=='wieder'?3:fa.length);if(s.art=='wieder'){st.w=Ln.tag();st.n=(st.n||0)+1}if(r.fen&&!new Chess(r.fen).isGameOver())w=[['Von hier weiterspielen','g']]}
  else if(s.art=='theorie'){r=await Kp.theorieSpiel(ctx,T,K.theorie.find(t=>t.id==s.linie),s.ich||K.side);w=[['Von hier weiterspielen','g']]}
  else if(s.art=='voraus'){r=await Kp.voraus(ctx,T,li.length?li:K.theorie,{tiefe:st.v||2});st.v=r.tiefe}
  else if(s.art=='pruef'){const p=K.pruef.find(p=>p.id==s.pruef);r=await Kp.pruefen(ctx,T,p,s.ich||p.side);if(r.fen)w=[['Von hier weiterspielen','g']];if(p.beide)w.push(['Mit der anderen Farbe','f'])}
  else r=await Kp.mitraten(ctx,T,K.partien.find(p=>p.id==s.partie));
  lebt();if(s.id&&!r.aus){const a=st.s[s.id]??=[0,0];a[0]++;a[1]=Ln.tag()}save();done('kap');
  if(s.art=='theorie')w.push(['Mit der anderen Farbe','f']);
  const v=await choose([['Weiter üben','n',1],['Noch einmal','w'],...w.filter(q=>!heute||q[1]!='g'),[heute?'Weiter im Plan':'Fertig','x']]);lebt();
  if(v=='x')return;if(v=='g')return start('Partie',()=>play({side:s.ich||(s.art=='pruef'?K.pruef.find(p=>p.id==s.pruef).side:K.side),fen:r.fen}));
  if(v=='n')s=null;else if(v=='f')s={...s,ich:(s.ich||(s.art=='pruef'?K.pruef.find(p=>p.id==s.pruef).side:K.side))=='w'?'b':'w',id:null}}}
// GE.1: Einführung im Abspieler des Meisterkurses: der Kurs bis zur Grenze (Kp.einfuehrung), Vertiefungen übersprungen, ohne die gemerkte Wahl zu ändern;
// gebucht wie im Kurs (stand.ku: gesehen bis, Fragen)
async function kapEinf(x,ab){const a=alive,E=x.E,[Kl,Ku]=await Promise.all([import('./kurse-lauf.js'),import('./kurse.js')]),W=await load('kurse/'+E.kurs+'.wert.json').catch(()=>null);a();
 V.preload('kurs-'+E.kurs);V.kursTon?.(E.kurs);wert(null,1);const KK=Ku.karten(E.film),kw=w=>wert(w,1);
 return Kl.spiele({B,say,acts,bar,line,tick,alive:a,talk:$('#talk'),hush,quiet:V.quiet,...zgPlayer(a),input,wert:f=>kw(f?Ku.wertVon(W,f):null),
  stelle:nr=>{if(Ln.kursGesehen(LZ,E.kurs,nr))Ln.speichern(LZ)},frage:e=>{Ln.kursFrage(LZ,kurKat(),E.kurs,e,KK.find(k=>k.nr==e.nr)||null);save()},
  engine:async f=>{const r=await rechne(f,{ms:400});a();return r?.best},tiefer:(nr,v)=>v===undefined?false:undefined},E.film,{ab})}
const kapStart=(id,s)=>start('Kapitel',async()=>{await kapSchritt(await kapHol(id),s);tab('lessons')});
function kapKnopf(id){const st=LZ?.kap?.[id],x=KD[id],p=st&&x&&Kp.fortschritt(x.K,st),n=st?KAP_FAELLIG(st):0;if(st&&!x)kapHol(id).then(()=>{if(cur=='lessons'&&!og&&!$('#page').hidden)tab('lessons',0,$('main').scrollTop)}).catch(()=>{});return`<button class="les kk" data-kap="${id}"><span class="tx"><b>${esc(KAPN[id].titel)}: ganzes Kapitel</b><small>${p?`${p.da} von ${p.von} Schritten · ${p.fest} von ${p.fallen} Fallen sitzen`:'Zuschauen, Fallen erkennen, selbst spielen, mit beiden Farben'}</small>${p?`<span class="pb" aria-hidden="true"><i style="--v:${p.da/p.von*100}%"></i></span>`:''}</span>${n?'<em class="verw">fällig</em>':''}</button>`}
function kapSeite(id){const x=KD[id];if(!x){kapHol(id).then(()=>{if(og=='#kap-'+id&&cur=='lessons'&&!$('#page').hidden)tab('lessons')}).catch(()=>{const e=$('#kl');if(e)e.textContent='Das Kapitel konnte nicht geladen werden. Prüf die Verbindung und öffne es noch einmal.'});return'<div class="pg"><button class="bk" data-bk><i></i>Eröffnungen</button><h2 class="lt">Kapitel</h2><p class="soft" id="kl">Das Kapitel wird geladen.</p></div>'}
 const K=x.K,st=kapStand(id),p=Kp.fortschritt(K,st),L=kapWeg(x),N=L.naechstes,F=Kp.fallenStand(K,st),ST=['neu','geübt','sitzt'],ng=N.art=='wieder'?'Wiederholung: Fallen gemischt':schrittText(x,N);
 if(L.einf)return kapLernweg(x,L,p,N.art=='einf'||N.art=='wieder'?ng:`${SCHRITT[N.art]||'Selbst spielen'}: ${ng}`)+kapFallen(F,ST);
 return`<div class="pg"><button class="bk" data-bk><i></i>Eröffnungen</button><h2 class="lt">${esc(K.titel)}</h2><div class="card"><p>Erst zuschauen, dann Fallen erkennen, dann selbst spielen. Mal weichst du meinen Fallen aus, mal stellst du sie.</p><span class="pb" aria-hidden="true"><i style="--v:${p.da/p.von*100}%"></i></span><p class="soft" style="margin:8px 0 0">${p.da} von ${p.von} Schritten · ${p.fest} von ${p.fallen} Fallen sitzen</p><button class="p go" data-kn style="margin-top:12px">Weiter üben</button><p class="soft" style="margin:8px 0 0">Als Nächstes: ${esc(ng)}</p></div>
 <h3 class="sec">Gegen mich spielen</h3><div class="list"><button class="les" data-kf="${K.side}"><span class="tx"><b>Du ${esc(K.name)}, ich ${K.side=='b'?'Weiß':'Schwarz'}</b><small>Alle Fallen gemischt, ohne Ankündigung</small></span></button><button class="les" data-kf="${K.side=='b'?'w':'b'}"><span class="tx"><b>Du ${K.side=='b'?'Weiß':'Schwarz'}, ich ${esc(K.name)}</b><small>Stell mir die Fallen und nutz meine Fehler</small></span></button><button class="les" data-kf="u"><span class="tx"><b>Mit Uhr</b><small>Zehn Sekunden an der kritischen Stelle, die Farbe wechselt</small></span></button></div>
 ${K.stationen.map((q,i)=>{const l=Kp.schritte(q),d=l.filter(s=>st.s[s.id]).length;return`<details class="kst"${N.station==q.id?' open':''}><summary><span class="tx"><b>${i+1}. ${esc(q.titel)}</b><small>${esc(q.kurz)}</small></span><em>${d} von ${l.length}</em></summary><div class="list">${l.map(s=>`<button class="les" data-ks="${s.id}"><span class="tx"><b>${esc(schrittText(x,s))}</b><small>${SCHRITT[s.art]||'Selbst spielen'}</small></span><em class="${st.s[s.id]?'':'verw'}">${st.s[s.id]?'geübt':'neu'}</em></button>`).join('')}</div></details>`}).join('')}
 ${kapFallen(F,ST)}`}
const kapFallen=(F,ST)=>`<h3 class="sec">Deine Fallen</h3><div class="card kft"><table><thead><tr><th scope="col">Falle</th><th scope="col">meiden</th><th scope="col">stellen</th></tr></thead><tbody>${F.map(z=>`<tr><th scope="row">${esc(z.f.titel)}</th><td class="k${z.m}">${ST[z.m]}</td><td class="k${z.s}">${ST[z.s]}</td></tr>`).join('')}</tbody></table><p class="soft" style="margin:10px 0 0">Eine Falle sitzt nach drei Erfolgen über zwei verschiedene Wege, davon einmal in höchstens zehn Sekunden.</p></div></div>`;
// GE.1: Kapitel mit Einführung als ein Weg: 1. Einführung (Film), 2. Abfragen, 3. Selbst üben und spielen, 4. Vertiefen (der übrige Meisterkurs). Der große Knopf
// startet die Einführung, bis sie gesehen ist, danach den nächsten Schritt. Offen ist der Abschnitt, in dem der nächste Schritt liegt.
function kapLernweg(x,L,p,ng){const K=x.K,st=kapStand(K.id),E=L.einf,N=L.naechstes,ok=s=>!!st.s[s.id],sta=id=>K.stationen.find(q=>q.id==id).titel,
  zeile=s=>`<button class="les" data-ks="${s.id}"><span class="tx"><b>${esc(schrittText(x,s))}</b><small>${SCHRITT[s.art]||'Selbst spielen'} · ${esc(sta(s.station))}</small></span><em class="${ok(s)?'':'verw'}">${ok(s)?'geübt':'neu'}</em></button>`,
  ab=(n,t,kurz,auf,d,von,inn)=>`<details class="kst"${auf?' open':''}><summary><span class="tx"><b>${n}. ${t}</b><small>${kurz}</small></span><em>${d} von ${von}</em></summary><div class="list">${inn}</div></details>`,
  imN=l=>l.some(s=>s.id&&s.id==N.id),gv=E.vertiefen.filter(t=>t.gesehen).length,gegner=K.side=='b'?'Weiß':'Schwarz',
  vf=Kp.vorFrei(K,st,Ln.tag(),LZ,x.E)?'Nach Einführung und Abfragen · ':'',erst=!Kp.partien(st);   // GE.2
 return`<div class="pg"><button class="bk" data-bk><i></i>Eröffnungen</button><h2 class="lt">${esc(K.titel)}</h2><div class="card"><p>Erst die Einführung als Film, dann Abfragen, dann selbst üben und spielen. Zum Schluss vertiefst du mit dem ganzen Meisterkurs.</p><span class="pb" aria-hidden="true"><i style="--v:${p.da/p.von*100}%"></i></span><p class="soft" style="margin:8px 0 0">${E.gesehen?'Einführung gesehen':'Einführung noch nicht gesehen'} · ${p.da} von ${p.von} Schritten · ${p.fest} von ${p.fallen} Fallen sitzen</p><button class="p go" data-kn style="margin-top:12px">${E.gesehen?'Weiter':E.begonnen?'Einführung weiter ansehen':'Einführung ansehen'}</button><p class="soft" style="margin:8px 0 0">Als Nächstes: ${esc(ng)}</p></div>
 ${ab(1,'Einführung','Ein Film aus dem Meisterkurs',!E.gesehen,+E.gesehen,1,`<button class="les" data-kei><span class="tx"><b>${esc(E.titel)}</b><small>Film von etwa ${E.min} Minuten: die Idee, die Zugfolge und die Muster</small></span><em class="${E.gesehen?'':'verw'}">${E.gesehen?'gesehen':E.begonnen?'begonnen':'neu'}</em></button>`)}
 ${ab(2,'Abfragen','Zuschauen, Fallen erkennen, Züge im Kopf sehen',imN(L.abfragen),L.abfragen.filter(ok).length,L.abfragen.length,L.abfragen.map(zeile).join(''))}
 ${ab(3,'Selbst üben und spielen','Hauptwege spielen, Fallen stellen und meiden, gegen mich und gegen Stockfish',imN(L.ueben)||N.art=='wieder',L.ueben.filter(ok).length,L.ueben.length,L.ueben.map(zeile).join('')
  +`<button class="les" data-kf="${K.side}"><span class="tx"><b>Du ${esc(K.name)}, ich ${gegner}</b><small>${vf}Gegen mich spielen: ${erst?'die erste Partie mit Ankündigung, danach alle Fallen gemischt':'alle Fallen gemischt, ohne Ankündigung'}</small></span></button><button class="les" data-kf="${K.side=='b'?'w':'b'}"><span class="tx"><b>Du ${gegner}, ich ${esc(K.name)}</b><small>${vf}Gegen mich spielen: stell mir die Fallen und nutz meine Fehler</small></span></button><button class="les" data-kf="u"><span class="tx"><b>Mit Uhr</b><small>${vf}${erst?'Die erste Partie mit Ankündigung, danach zehn Sekunden an der kritischen Stelle':'Zehn Sekunden an der kritischen Stelle, die Farbe wechselt'}</small></span></button>`)}
 ${ab(4,'Vertiefen','Der übrige Meisterkurs: weitere Fallen, Verteidigungen und Pläne',false,gv,E.vertiefen.length,E.vertiefen.map(t=>`<button class="les" data-kvt="${t.nr}"><span class="tx"><b>${esc(t.k)}</b><small>${t.tiefer?'Vertiefung im Meisterkurs':'Im Meisterkurs'}</small></span><em class="${t.gesehen?'':'verw'}">${t.gesehen?'gesehen':'neu'}</em></button>`).join(''))}`}
function kofferBericht(){if(!LZ||!IDX)return'';const sy=IDX.daten.systeme.filter(x=>inRep(x.gruppe)||x.linien.some(l=>LZ.kette?.l?.[l.id]));if(!sy.length)return'';Kt.stil();
 return`<h3 class="sec">Eröffnungslinien (Kofferpacken)</h3><div class="card kt">${sy.map(x=>{const st=Kt.systemStand(LZ,IDX,x.id),h=st.linien[0];return`<div style="margin:0 0 14px"><b>${esc(x.name)}</b>${Kt.balkenHTML(h.laenge,{gelernt:h.gelernt,tiefe:h.rekord})}<span class="soft" style="font-size:14px">${st.gesichert} von ${st.linien.length} Linien gesichert · Rekord Hauptlinie ${h.rekord} von ${h.laenge}${st.faellig?` · ${st.faellig} fällig`:''}</span></div>`}).join('')}</div>`}
// ---------- Mein Repertoire (baum.js): Entscheidungsbaum je Farbe – Baum ansehen, Sparring, Muster-Karten
const BM={},FB={w:'weiss',b:'schwarz'},repDaten=()=>need('repertoire','repertoire.json',null);
// Lücken (London gegen frühes …Db6) sind standardmäßig im Sparring: genau diese Linien sollen gelernt werden; der Schalter bleibt
const bOpt=()=>({mehr:false,zweig:'haupt',luecken:true,...(S.baum||{})});
async function baumHol(farbe){await lernen();const d=await repDaten();await lwert();if(!d)return null;if(!BM[farbe]){BM[farbe]=Bm.baum(d,farbe,{nameDe:Vt.nameDe});Bm.registriere(K,BM[farbe])}if(farbe=='weiss')await begl();await need('absicht','absicht.json',null);return BM[farbe]}   // CO.12: absicht.json für Sparring (ctxB)
// RU.4: unterschied.js (erst bei Bedarf; lädt es nicht, etwa offline ohne warum.js, bleibt alles wie bisher), unterschied.json und die Bäume beider Farben für Tipp in Stufen, Verwechslung und kurzen Unterschied (Sparring, Kofferpacken,
// Zugkarten). Ohne Daten bleibt alles wie bisher.
let Ur=null;const RUB={},ruHol=async()=>{try{Ur??=await import('./unterschied.js')}catch{return null}const U=await need('unterschied','unterschied.json',null),d=await repDaten();if(U&&d)for(const f of['weiss','schwarz'])RUB[f]??=BM[f]||Bm.baum(d,f);return U};
// CO.11 (PLAN 23.4): ist der Zug auf der Zugkarte ein Zug deines Systems, der nichts verliert? (Bäume wie ruKarte; typeof wie dort)
const planKarte=(k,m,loss,pv)=>Co.planZug(BM[FB[k.seite]]||RUB[FB[k.seite]],k.fen,m.san,{abstand:loss,pv:[Wl.uci(m),...(pv||[])]});
const ruKarte=async k=>{const lebt=alive,side=k.seite,f=FB[side];let H=null;try{const U=await ruHol(),T=BM[f]||RUB[f];H=U&&T?Ur.hilfe(U,T,k.fen,k.soll):null}catch{}if(!H)return null;
 const hf=Bm.ruHilfe({B,say,pause,alive:lebt,de,talk:$('#talk'),hint:sq=>B.hint(sq),stand:LZ},Ur,H,{side,fen:k.fen});return{tipp:hf.tipp,falsch:m=>hf.falsch(m,{spielen:false}),richtig:()=>hf.richtig(LZ,f+' '+Ur.epd(k.fen))}};
// Begleiter (BE.3, begleiter.js): nur Weiß (Aufbau london-c5), nur gegen den Coach (Bg.darf). Ohne Daten oder ohne Eintrag schweigt er.
let BG=null;const begl=async()=>{if(BG)return BG;const d=await repDaten(),b=await need('begleiter','begleiter.json',null);if(d&&b)BG=Bg.begleiter(BM.weiss||Bm.baum(d,'weiss'),b);return BG};
// BE.23: Gegnerplan und Pläne stehen als Ganzes in begleiter.json (tools/stimme.mjs, Paket begleiter) und sprechen; Sätze mit Zug oder Zahl bleiben stumm
const BGK={droht:'trap',ueblich:'stat'},BGV=new Set(['gegnerplan','plan']),begleite=(G,sans,o)=>Ln.begleitung(Bg.eintrag(G,sans),{modus:'coach',darf:Bg.darf,de,...o})?.saetze.map(x=>({t:x.t,cls:BGK[x.k]||'',v:BGV.has(x.k)||BE.includes(x.t)?x.t:null}))||[];
const ctxB=()=>{const gesagt=new Set,lauf=alive;return{B,say,ask,acts,input,choose,pause,alive,bar,line,de,talk:$('#talk'),fragen:l=>{if(lauf===alive)fragen(l)},vorschlag:(t,f)=>lauf===alive?vorschlag(t,f):()=>{},rede:()=>S.rede||'voll',md:Md.einbau(MDO),zurueck:(f,t)=>{halt=f;$('#back').ariaLabel=f?t:'Zurück'},stand:LZ,kat:K,erklaere:erklaereZug,save,hint:sq=>B.hint(sq),idx:IDX,wert:D.lw||null,ru:D.unterschied||null,absicht:D.absicht||null,begleiter:BG,imRep:inRep,ton:v=>{if(S.voice&&v){V.hush();V.talk(v)}},// RU.9: Buch und Engine
 widerlege:(fen,san)=>{const m=Wl.zug(fen,san);return m?rechnend(()=>wlFolge(m.after)).catch(()=>null):null},// RU.3: Folge eines falschen Zugs auf der Muster-Karte
 urteile:(fen,san)=>rechnend(async()=>{const r=rechner(URTEIL_BIS),R=await Wl.urteilKurz(fen,san,r);return R?.urteil?.t=='fehler'?Wl.urteilMehr(R,r):R}).catch(()=>null),// RU.10: Urteil mit Abstand, bei Fehler mit Widerlegung
 begleite:(farbe,sans)=>farbe=='weiss'&&BG?begleite(BG,sans,{stufe:S.help,zug:false,gesagt}):[]}};
function bmKnopf(side){const f=FB[side],st=LZ?Bm.baumStatus(LZ,f):null;
 return`<button class="les kk" data-bm="${f}"><span class="tx"><b>Mein Repertoire</b><small>${!st||st.neu?'Alle Antworten als Baum: Abweichungen, Fallen, Übergänge. Dazu Sparring.':`Letztes Sparring vor ${st.tage} ${st.tage==1?'Tag':'Tagen'}${st.quote!=null?`, ${Math.round(st.quote*100)} % richtig`:''}`}</small></span></button>`}
function baumStart(farbe){start('Mein Repertoire',async()=>{const lebt=alive;const T=await baumHol(farbe);lebt();if(!T){say('Der Repertoire-Baum ist nicht geladen.');await choose([['Zurück',1,1]]);lebt();return tab('lessons')}
 for(;;){vtAn();fin(true);$('#talk').replaceChildren();ask('');line('');const w=await Bm.baumWahl(ctxB(),T,{vorgabe:bOpt()});lebt();if(!w)return tab('lessons');S.baum={mehr:w.mehr,zweig:w.zweig,luecken:w.luecken};save();if(w.modus=='sparring')Md.an({art:'sparring'},MDO);
  fin(false);$('#talk').replaceChildren();if(w.modus=='ansehen')await Bm.baumAnsehen(ctxB(),T);else if(w.modus=='sparring'){await ruHol();lebt();await Bm.baumSparring(ctxB(),T,{mehr:w.mehr,zweig:w.zweig,luecken:w.luecken})}else if(w.modus=='zwillinge'){await ruHol();lebt();await Bm.zwillinge(ctxB(),T)}else{const U=await need('unterschied','unterschied.json',null);lebt();await Bm.musterLauf({...ctxB(),ru:U},T,{n:6})}lebt();
  if(!await choose([['Noch etwas',1,1],['Fertig',0]])){lebt();return tab('lessons')}lebt()}})}
function baumBericht(){if(!LZ)return'';const z=['weiss','schwarz'].map(f=>[f,Bm.baumStatus(LZ,f)]).filter(([,st])=>!st.neu);if(!z.length)return'';
 return`<h3 class="sec">Mein Repertoire (Sparring)</h3><div class="list">${z.map(([f,st])=>`<div class="row"><span class="tx"><b>${Bm.FARBNAME[f]}</b><small>${st.laeufe} ${st.laeufe==1?'Sparring':'Sparrings'}, zuletzt vor ${st.tage} ${st.tage==1?'Tag':'Tagen'}</small></span><span class="soft">${st.quote==null?'–':pct(st.quote)}</span></div>`).join('')}</div>`}
function nextLesson(){return PATH.find(L=>!gel(L)&&inRep(L.group))}
const offen=()=>S.unit?.day==today()&&S.unit.budget&&S.unit.i<S.unit.p.length?S.unit:null;
// Zeit des Tages: gezählt wird die Zeit auf der Bühne (Lektion, Taktik, Partie, Einheit). Die Serie zählt erst, wenn das Tagesziel erreicht ist.
let since=0;const secToday=()=>Math.round((S.days[today()]?.sec||0)+(since?Math.min((Date.now()-since)/1e3,2400):0));
function flush(keep){if(!since)return;const s=Math.min((Date.now()-since)/1e3,2400);since=keep?Date.now():0;if(s<1)return;const d=S.days[today()]??={};d.sec=(d.sec||0)+s;if(d.sec>=S.mins*60)d.met=1;save()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();if(!$('#stage').hidden)zgAnhalten();else V.hush()}else if(!$('#stage').hidden)since=Date.now()});
const budget=()=>{const g=S.mins*60,s=secToday();return s>=g?g:Math.max(300,g-s)};
const train=(mins,weiter)=>start('Training',async()=>{const lebt=alive;await lernen();lebt();let U=weiter&&offen();if(!U){const p=plan();U=S.unit={day:today(),i:0,p:p.items,budget:p.budget}}
 const items=U.p,se=Ln.sitzung(LZ,K,{items:items.slice(U.i),budget:U.budget}),n=items.length;save();await puz();let it;
 while(it=se.weiter()){fin(false);$('#title').textContent=it.nochmal?`${lbl(it)} (noch einmal)`:`${lbl(it)} (${U.i+1} von ${n})`;$('#talk').replaceChildren();ask('');line('');bar(U.i/n);
  const res=await stepItem(it,se);lebt();if(!it.nochmal)U.i++;save();bar(U.i/n);
  if(res.ok&&it.typ=='sicher'){await pause(1000);continue}
  const nx=items[U.i];await mitIdee(res.idee,[[nx?`Weiter: ${lbl(nx)}`:se.rest?'Weiter: Fehler noch einmal':'Abschließen',1,1]]);lebt()}
 S.unit=null;done('unit');line('');flush(1);const rest=Math.ceil(Math.max(0,S.mins*60-secToday())/60);say(`Einheit geschafft. ${rest?`Bis zum Tagesziel fehlen noch ${rest} ${rest==1?'Minute':'Minuten'}.`:'Tagesziel erreicht!'}`,'good','Einheit geschafft.');bar(1);const k=await choose([['Noch eine Partie','g'],['Fertig','x',1]]);lebt();k=='g'?start('Partie',()=>play({side:rnd('wb'.split(''))})):tab('home')});
// ---------- Neue Karten-Bildschirme (lernen.js): Zugkarte, Sicher oder Falle?, Musterblitz
const NOTE=['','Nochmal','Schwer','Gut','Leicht'];
function wann(a){if(!a?.faellig)return'';const d=a.faellig-Ln.tag();return d>1e6?'Erledigt.':d<=1?'Morgen wieder.':`Wieder in ${d} Tagen.`}
// Warum und Plan zu einem Repertoirezug (TE.8) für Kofferpacken und Sparring: null, wenn keine Lektion den Zug führt.
const erklaereZug=(fen,san)=>{const k=K?.karten.get(Ln.zugId(fen,san));return k?Ln.erklaerung(k,LESSONS,D.warum):null};
// Zugkarte: Stellung, Ziel, Zug eingeben. Die Note ergibt sich aus Richtigkeit und Zeit (Ln.antwort).
async function zugKarte(k){const lebt=alive;const side=k.seite,v=k.vor;let last=null;
 if(v){B.set(v.fen,{side});const c=new Chess(v.fen);for(const z of v.zuege){await pause(450);last=c.move(z);B.set(c.fen(),{last});tick()}}else B.set(k.fen,{side});
 const zl=k.ziel.filter(z=>!/^kette:/.test(z.l)).slice(0,2).map(z=>z.titel.replace(/\.$/,'')+'.');ask(Ln.zielText(k),'',[zl.length?'Ziel: '+zl.join(' '):'Dein Zug.',k.mehrdeutig&&'In anderen Lektionen ist hier ein anderer Zug das Ziel.'].filter(Boolean).join(' '));const t0=performance.now(),E=Ln.erklaerung(k,LESSONS,D.warum),W=E?.w,nz=new Set;let tipp=false,ok=null,schwer=false,falsch=0,sek=null,idee=false,zug=null;const wc=new Map();
 // RU.4 (ruKarte, nur in Stellungen des Repertoires): Tipp in Stufen, Verwechslung, kurzer Unterschied. typeof: te.test.mjs prüft zugKarte losgelöst
 const R=typeof ruKarte=='function'?await ruKarte(k):null;lebt();
 for(;;){acts([['Tipp',()=>{tipp=true;if(R)R.tipp();else B.hint(new Chess(k.fen).move(k.soll).from)}]]);const{m}=await input(side);lebt();acts([]);sek??=(performance.now()-t0)/1e3;
  const r=Ln.bewerte(k,m.san,{book:D.book});
  if(r.urteil=='richtig'||r.urteil=='ok'){ok??=true;zug=m.san;ask('');if(r.urteil=='ok'){say(`${de(m.san)}. ${r.text||'Auch gut.'}`,'good');say(`Das Ziel hier: ${de(k.soll)}.`);if(W)say(de(W.warum),'');else if(E?.t)say(`${de(k.soll)}. ${E.t}`)}else if(W)say(de(W.warum),'good');else say(`${de(m.san)}. ${E?.t||'Richtig.'}`,'good');
   // TE.10: Eintrag aus warum.json geht vor t; BE.23: seine Sätze (warum, nicht, plan) sprechen, tools/stimme.mjs vertont sie (Paket warum)
   // ZG.5: der Plan-Satz zeigt sich in der Stellung nach Lektionszug und erster Antwort (plan.f[0]), wie tools/zeigen-abdeckung.mjs ihn misst
   if(W)for(const n of W.nicht||[])if(!nz.has(n.m))say(de(n.s),'stat');
   if(E?.idee&&!idee)say(`Die Idee: ${E.idee}`,'stat',null);if(W?.plan?.s){const c=new Chess(k.fen),f1=W.plan.f?.[0],p=de(W.plan.s);c.move(k.soll);try{f1&&c.move(f1)}catch{}say(p,'stat',p,{fen:c.fen()})}else if(E?.plan.length)say(`Als Nächstes: ${E.plan.map(p=>p.replace(/^(\d+[.…])(.+)$/,(_,n,z)=>n+de(z))).join(', dann ')}.`,'stat',null);if(E?.ende)say(E.ende,'stat');if(R){await R.richtig();lebt()}break}
  if(r.urteil=='andereLinie'){ok??=true;schwer=true;say(`Das ist in einer anderen Lektion richtig. ${Ln.zielText(k)}`,'trap','Das ist in einer anderen Lektion richtig.');await choose([['Noch einmal',1,1]]);lebt();B.set(k.fen,{side,last});continue}
  ok=false;falsch++;const ms=[];if(r.folge){const d=new Chess(m.after);for(const s of r.folge.split(' ').filter(Boolean)){try{ms.push(d.move(s))}catch{break}}}
  let zeig=false,wl=false;const V=R&&!r.text?await R.falsch(m):null;lebt();const nw=!r.text&&!V&&W?.nicht?.find(n=>n.m==m.san);if(r.text)say(r.text,'trap');
  else if(V){zeig=V.art=='auch';if(V.folge){const d=new Chess(m.after);for(const s of V.folge){try{ms.push(d.move(s))}catch{break}}if(V.ergebnis)say(de(V.ergebnis),'')}}   // RU.4: Zug einer ähnlichen Stellung
  else if(nw){nz.add(nw.m);say(de(nw.s),nw.cp<50?'':'trap');if(nw.cp<50)zeig=true;else{const d=new Chess(m.after);for(const s of nw.f||[]){try{ms.push(d.move(s))}catch{break}}}}
  else{// TE.9: kein Lektionstext, Stockfish vergleicht mit dem Sollzug. Nie „bester Zug“ behaupten.
   const SPIELBAR=50,MATT=8500,s=new Chess(k.fen).move(k.soll),[a,b]=new Chess(m.after).isGameOver()?[[],[]]:await Promise.all([m.after,s.after].map(f=>analyse(f,{ms:300}).catch(sonst([]))));lebt();
   const x=a[0],y=b[0],loss=x&&y?x.cp-y.cp:null;
   // CO.11 (PLAN 23.4): ein Zug deines Systems, der nichts verliert, heißt nicht „ist es nicht“; die Karte fragt nach dem Lektionszug
   const plan=loss!=null&&loss>=SPIELBAR&&typeof planKarte=='function'&&planKarte(k,m,loss,x.pv);
   if(plan){zeig=true;say(`${de(m.san)}. ${Co.FEST.plan}`);say(`Das Ziel hier: ${de(k.soll)}.`);if(W)say(de(W.warum),'');else if(E?.t)say(`${de(k.soll)}. ${E.t}`)}
   else if(loss!=null&&loss<SPIELBAR){zeig=true;say(`${de(m.san)}. ${loss<=-30?'Spielbar, Stockfish wertet ihn sogar höher':'Spielbar'}. Das Repertoire nimmt hier: ${de(k.soll)}.`);if(W)say(de(W.warum),'');else if(E?.t)say(`${de(k.soll)}. ${E.t}`)}
   else if(x)wl=[`${de(m.san)} ist es nicht.${loss!=null&&Math.abs(x.cp)<MATT&&Math.abs(y.cp)<MATT?` Gegenüber dem Lektionszug kostet das etwa ${(loss/100).toFixed(1).replace('.',',')} Bauern.`:''}`,'trap',`${de(m.san)}. Das ist es nicht.`]
   else say(`${de(m.san)} ist es nicht.`,'trap',`${de(m.san)}. Das ist es nicht.`)}
  await (wl?widerlegt(m,{fen:k.fen,last},{urteil:true,vorab:wl,c:wc}):wrongShow(m,ms,{fen:k.fen,last}));lebt();if(zeig){const t=new Chess(k.fen).move(k.soll);B.arrows([[t.from,t.to]])}
  if(E?.idee&&!idee){idee=true;say(`Die Idee der Lektion: ${E.idee}`,'stat',null)}
  if(falsch>=2){const t=new Chess(k.fen).move(k.soll);B.arrows([[t.from,t.to]]);say(`Gesucht war ${de(k.soll)}.`,'',`Gesucht war: ${de(k.soll)}.`)}}
 return{ok,tipp,fehl:falsch,sek,zug,eintrag:!!W&&zug==k.soll,...(schwer&&ok?{note:2}:{}),idee:{fen:k.fen,last,c:wc}}}
// Sicher oder Falle?: geplanter Zug als Pfeil, zwei große Knöpfe. Bei „Verliert etwas“ zieht der Nutzer die Widerlegung selbst.
async function sicherKarte(k){const lebt=alive;Ln.stellung(k);const side=k.seite,opp=side=='w'?'b':'w',c=new Chess(k.fen),plan=c.move(k.san);
 B.set(k.fen,{side});B.arrows([[plan.from,plan.to,'#e8a800']]);ask(urteilFrage(k.san));
 const t0=performance.now(),vp=choose([['Sicher','sicher'],['Verliert etwas','falle']]);$('#acts').classList.add('gross');const v=await vp;lebt();const sek=(performance.now()-t0)/1e3,ok=v==k.urteil;ask('');
 B.arrows([]);B.set(plan.after,{side:k.urteil=='falle'&&ok?opp:side,last:plan});tick();
 if(k.urteil=='falle'){
  if(ok){say('Richtig erkannt. Hier verliert der Zug etwas.','good');ask(`${opp=='w'?'Weiß':'Schwarz'} ist am Zug. Wie nutzt du den Fehler aus?`,'',null);await widerlege(k,plan.after,opp,plan)}
  else{say('Das war eine Falle. Der Zug verliert etwas.','trap');await urteilErklaer(k.fen,plan,true)}}
 else{say(ok?'Richtig, der Zug ist sicher.':'Der Zug ist sicher. Kein Grund zur Sorge.',ok?'good':'trap');
  const h=D.human?.[k.epd],q=h?.[1].find(m=>m[0]==k.san);
  await urteilErklaer(k.fen,plan,false,{stat:k.quelle=='loesung'?'Das ist der Lösungszug einer Taktikaufgabe.':k.quelle=='partien'&&q?`${pct(q[1])} spielen ${de(k.san)}, gezählt in ${h[0].toLocaleString('de')} Partien.`:`Stockfish: höchstens ${((k.verlust||0)/100).toFixed(1).replace('.',',')} Bauern Verlust.`})}
 return{ok,sek,u:v}}
const sicherFrei=()=>{const A=K.nach.sicher,l=A.filter(k=>Math.random()<.5?k.urteil=='falle':k.urteil=='sicher');return rnd(l.length?l:A)};
async function widerlege(k,fen,o,last){const lebt=alive;let h=0,miss=0;const bp=analyse(fen,{ms:300});bp.catch(()=>{});
 for(;;){const w=k.widerSan?new Chess(fen).move(k.widerSan):null;acts([['Tipp',()=>{if(!w)return;h++?B.arrows([[w.from,w.to]]):B.hint(w.from)}]]);const{m}=await input(o);lebt();acts([]);
  let good=m.san==k.widerSan||m.san.endsWith('#');if(!good){const[b]=await bp,[r]=await analyse(m.after,{ms:250});lebt();good=b&&b.cp+(r?.cp??0)<=70}
  if(good){say(`${de(m.san)}. Das nutzt den Fehler aus.`,'good');return}
  say('Das geht, aber es gibt etwas Stärkeres.');B.set(fen,{last});if(++miss>=2&&w)B.arrows([[w.from,w.to]])}}
// Zeitring und Uhren
let timerIv=0;
function timerStop(){clearInterval(timerIv);const t=$('#timer');if(t)t.hidden=true}
function timerStart(l,text){timerStop();const e=$('#timer');e.hidden=false;e.innerHTML=`<svg class="ring" viewBox="0 0 72 72" role="img" aria-label="Zeit"><circle cx="36" cy="36" r="30" class="bg"/><circle cx="36" cy="36" r="30" class="fg" id="tf" stroke-dasharray="188.5 188.5" transform="rotate(-90 36 36)"/><text x="36" y="45" text-anchor="middle" class="n" id="tn">${l}</text></svg><span class="soft">${esc(text)}</span>`;
 const t0=performance.now(),f=$('#tf'),n=$('#tn');timerIv=setInterval(()=>{const r=Math.max(0,l-(performance.now()-t0)/1e3);f.setAttribute('stroke-dasharray',`${(r/l*188.5).toFixed(1)} 188.5`);n.textContent=Math.ceil(r);f.classList.toggle('low',r<=3)},80)}
// Musterblitz: 10 Aufgaben, nur der erste Zug zählt, Ring für das Zeitlimit
async function musterblitz(se){const lebt=alive;await lernen();lebt();const r=Ln.blitzRunde(LZ,K,{r:S.r}),ant=[];if(!r.aufgaben.length){say('Dafür fehlen die Aufgaben. Öffne die App einmal mit Internet.','trap');return}
 say(`Musterblitz: ${r.n} Aufgaben. Du hast ${r.limit} Sekunden für den ersten Zug. Nur dieser Zug zählt.`,'',null);ask('Bereit?','',null);await choose([['Los',1,1]]);lebt();let zeit=0;
 for(const[i,k]of r.aufgaben.entries()){bar(i/r.n);$('#title').textContent=`Musterblitz ${i+1} von ${r.n}`;const side=k.seite,c=new Chess(k.fen);B.set(k.fen,{side});await still(350);const m0=mv(c,k.zuege[0]);B.set(c.fen(),{last:m0});tick();await still(300);
  const want=mv(new Chess(c.fen()),k.zuege[1]);globalThis.scKarte=k;globalThis.scN=(globalThis.scN||0)+1;ask('Finde den Zug.','',null);acts([]);const t0=performance.now();timerStart(r.limit,`Aufgabe ${i+1} von ${r.n}`);
  const a=await Promise.race([input(side),wait(r.limit*1e3).then(()=>null)]);timerStop();lebt();let ok=false,sek=r.limit;
  if(a){sek=(performance.now()-t0)/1e3;ok=a.m.lan==want.lan||a.m.san.endsWith('#')}else B.can=null;
  zeit+=Math.min(sek,r.limit);ant.push({id:k.id,ok,sek});
  if(ok)ask(`Richtig, ${sek.toFixed(1).replace('.',',')} s.`,'good',null);else{ask(a?'Das ist es nicht.':'Zu spät.','trap',null);if(a){B.set(c.fen(),{last:m0});B.flag(a.m.to)}B.arrows([[want.from,want.to,'#15781b']]);await still(1400)}
  await still(ok?450:100)}
 const e=Ln.blitzErgebnis(LZ,r,ant);se?.zugabe(zeit+20);save();bar(1);ask('');B.arrows([]);
 say(e.text,e.quote>=.7?'good':'trap',e.quote>=.7?'Stark!':null);say(`${e.treffer} von ${e.n} richtig${e.medianSek!=null?`, mittlere Zeit ${e.medianSek.toFixed(1).replace('.',',')} s`:''}. Tempozahl ${e.zahl} (${e.zahl-r.zahl>=0?'+':''}${e.zahl-r.zahl}).`,'stat',null);return e}
// ---------- Seiten
const ring=(f,min,goal)=>`<svg class="ring" viewBox="0 0 72 72" role="img" aria-label="${min} von ${goal} Minuten"><circle cx="36" cy="36" r="30" class="bg"/>${f>0?`<circle cx="36" cy="36" r="30" class="fg" stroke-dasharray="${(f*188.5).toFixed(1)} 188.5" transform="rotate(-90 36 36)"/>`:''}<text x="36" y="38" text-anchor="middle" class="n">${min}</text><text x="36" y="51" text-anchor="middle" class="u">von ${goal}</text></svg>`;
// Plan als Liste: je Kartentyp (und neue Lektion) eine Zeile mit Minuten, Haken wenn alles erledigt ist
function planRows(p,i0){const rows=[];
 p.forEach((e,i)=>{const k=e.typ=='lektion'?'l'+e.id:e.typ=='plan'||e.typ=='baum'?e.id:e.typ;let z=rows.find(r=>r.k==k);if(!z)rows.push(z={k,e,t:0,s:0,i:[]});z.i.push(i);z.t+=e.sek;if(i>=i0)z.s+=e.sek});
 return rows.map(z=>{const e=z.e,t=e.typ=='lektion'?`Neu: ${(LESSONS.find(l=>l.id==e.lektion)?.title||'').replace(/\.$/,'')}`:e.typ=='endspiel'?`Endspiel: ${K?.karten.get(e.id)?.titel||''}`:e.typ=='zug'?'Wiederholung: Eröffnungszüge':e.typ=='kette'?'Eröffnungslinien prüfen':e.typ=='baum'?lbl(e):e.typ=='fehler'?'Deine Fehler':e.typ=='plan'?(e.komp?e.t:'Dein Plan: '+e.t):LBL[e.typ],
  alle=Math.max(...z.i)<i0,st=alle?'done':z.i.includes(i0)?'next':'open';
  return`<li class="${st}"><span class="dot" aria-hidden="true"></span><span class="pt">${esc(t)}<span class="vh">${st=='done'?', erledigt':st=='next'?', als Nächstes':''}</span></span><span class="soft">${Math.max(1,Math.round((alle?z.t:z.s)/60))} Min.</span></li>`}).join('')}
// Zweistufige Eröffnungen: Liste der Eröffnungen (Repertoire zuerst), dahinter die Lektionen
let og=null;const TL={main:'Hauptvariante',set:'Falle stellen',avoid:'Falle meiden'};
const groups=()=>{const g={};for(const L of LESSONS)(g[L.group]??=[]).push(L);return g};
const grow=(o,l)=>{const n=l.filter(gel).length,d=l.reduce((a,L)=>a+kd(L),0);return`<button class="les" data-g="${esc(o)}"><span class="tx"><b>${esc(gname(o))}</b><small>${LZ?`${n} von ${l.length} gelernt${d?`, ${d} Karten heute fällig`:''}`:`${l.length} Lektionen`}</small><span class="pb" aria-hidden="true"><i style="--v:${n/l.length*100}%"></i></span></span></button>`};
// BE.36 (g): unter jedem System zuerst „Mit dem Coach spielen“ (CO.4), darunter „Linien festigen“
const coB=o=>{const id=Co.systemDerGruppe(o);return id?`<button class="les kk" data-cop="${id}"><span class="tx"><b>Mit dem Coach spielen</b><small>Eine Partie ab dem ersten Zug, der Coach ordnet jeden deiner Züge ein.</small></span></button>`:''};
const gcard=(o,l)=>`<div class="list" style="margin-bottom:10px">${grow(o,l)}${LZ?coB(o)+kk(o):''}</div>`;
const sw=(on,id,t,s)=>`<button class="row sw" role="switch" aria-checked="${!!on}" ${id}><span class="tx"><b>${t}</b>${s?`<small>${s}</small>`:''}</span><i class="knob"></i></button>`;
const trapRow=(x,i)=>`<button class="les" data-x="${i}"><span class="tx"><b>${esc(nm(x))}</b>${x.motiv?`<small>${esc(x.motiv)}</small>`:''}<small>Nach ${esc(de(x.line.split(' ').slice(-3).join(' ')))}, aus ${x.n.toLocaleString('de')} Partien</small></span><em class="${x.type=='verwerten'?'verw':'set'}">${pct(x.p)} daneben</em></button>`;
const fehlerStand=()=>{if(!LZ)return'–';const f=Object.values(LZ.karten).filter(c=>c.typ=='fehler');return`${f.filter(c=>c.fertig||c.s>=10).length}/${f.length}`};
const qz=x=>x.quote==null?'–':pct(x.quote),zs=x=>x==null?'–':String(Math.round(x*10)/10).replace('.',',');
function lernBericht(){if(!LZ)return'<h3 class="sec">Lernen</h3><div class="card"><p class="soft" style="margin:0">Wird geladen …</p></div>';const b=Ln.bericht(LZ),T=[['zug','Eröffnungszüge'],['fehler','Eigene Fehler'],['taktik','Taktik'],['sicher','Sicher oder Falle?'],['endspiel','Endspiele']].filter(([t])=>b.quote[t].n);
 const s=b.sicherFehler;
 return`<h3 class="sec">Lernen im Detail</h3><div class="card"><div class="big" style="margin-top:0"><span><b>${b.einsteller.pro==null?'–':zs(b.einsteller.pro)}</b>Einsteller pro Partie</span><span><b>${b.tempo.zahl??'–'}</b>Tempozahl${b.tempo.zahl?` (${b.tempo.limit} s)`:''}</span><span><b>${b.behalten.quote==null?'–':pct(b.behalten.quote)}</b>Behalten</span></div>
 <p class="soft" style="margin:12px 0 0;font-size:13px">Einsteller: grobe Fehler (ab 2 Bauern) je Partie, gemittelt über die letzten 10 Partien. Tempozahl: deine Wertung im Musterblitz. Behalten: richtige Antworten bei Eröffnungszügen, die letzten 100.</p></div>
 <h3 class="sec">Trefferquote nach Kartentyp (30 Tage)</h3><div class="card" style="padding-top:8px;padding-bottom:8px">${T.length?T.map(([t,n])=>`<div class="meter"><span>${n}</span><i style="--v:${(b.quote[t].quote||0)*100}%"></i><span>${qz(b.quote[t])}</span></div>`).join(''):'<p class="soft" style="margin:8px 0">Erscheint nach den ersten Karten.</p>'}</div>
 <div class="list" style="margin-top:12px"><div class="row"><span class="tx"><b>Zeit bis Zug 20</b><small>Ernstfall-Partien</small></span><span class="soft">${b.zug20.sek==null?'–':Math.round(b.zug20.sek)+' s'}</span></div><div class="row"><span class="tx"><b>Wiedersehen ohne Fehler</b><small>Aufgaben und Sicher-Karten aus dem Fehlerstapel</small></span><span class="soft">${b.specht.quote==null?'–':pct(b.specht.quote)}</span></div>${s.n?`<div class="row"><span class="tx"><b>Sicher oder Falle?</b><small>zu vorsichtig (Fehlalarm) und Falle übersehen, letzte ${s.n}</small></span><span class="soft">${s.fehlalarm} / ${s.uebersehen}</span></div>`:''}<div class="row"><span class="tx"><b>Karten im Plan</b></span><span class="soft">${b.karten}</span></div></div>`}
const PAGES={
 home(){const g=S.mins*60,sec=secToday(),met=sec>=g,n=streak(),U=offen(),pl=LZ&&!U?plan():null,items=U?U.p:pl?.items,L=LZ?nextLesson():null,left=Math.ceil((g-sec)/60);
  const info=!LZ?'Dein Plan wird vorbereitet …':U?`Angefangene Einheit: noch ${U.p.length-U.i} ${U.p.length-U.i==1?'Schritt':'Schritte'}.`:`${pl.text}${pl.neuErlaubt?'':pl.neuStopp?' Neues pausiert, bis die Wiederholungen wieder sitzen.':' Neues pausiert, heute ist viel fällig.'}`;
  return`<div class="pg"><p class="cap">${esc(datum())}</p><h2 class="lt">Heute</h2><div class="card hero"><div class="day">${ring(Math.min(1,sec/g),Math.floor(sec/60),S.mins)}<div><h2>${met?'Tagesziel erreicht':`Noch ${left} ${left==1?'Minute':'Minuten'}`}</h2><p class="soft">${met?`${S.mins} Minuten sind geschafft.`:`bis zum Tagesziel von ${S.mins} Minuten`}</p><p class="ser">${n?`${n} ${n==1?'Tag':'Tage'} in Folge`:'Die Serie zählt, sobald du dein Tagesziel erreichst.'}</p></div></div>
 <p class="soft due">${esc(info)}${LZ&&!L?' Dein Repertoire ist durch, weitere Eröffnungen findest du unter Eröffnungen.':''}</p>
 <ol class="plan" aria-label="Plan der Einheit">${items?planRows(items,U?U.i:0):''}</ol>${U?`<button class="p go" id="wei">Weiter trainieren</button><button class="go" id="go">Neu beginnen</button>`:`<button class="p go" id="go">${met?'Noch eine Einheit':sec>=60?'Weiter trainieren':'Training starten'}</button>`}</div>
<div id="jd">${jetzt()}</div>
${S.hist.length?'':`<h3 class="sec">Wie gut löst du Taktikaufgaben?</h3><div class="card"><p class="soft" style="margin:0">Wähle deine ungefähre Lichess-Aufgabenwertung. Sie passt sich danach von selbst an.</p><div class="seg" id="rt" role="group" aria-label="Aufgabenwertung">${[1200,1400,1600,1800,2000].map(x=>`<button data-r="${x}" aria-pressed="${S.r==x}" class="${S.r==x?'on':''}">${x}</button>`).join('')}</div></div>`}
 <h3 class="sec">Dein Weg zu 2000</h3><div class="card"><p>${esc(stage())}</p><div class="big"><span><b>${S.r}</b>Taktikzahl</span><span><b>${LZ?LESSONS.filter(gel).length:'–'}/${LESSONS.length}</b>Lektionen</span><span><b>${n}</b>${n==1?'Tag':'Tage'} in Folge</span></div></div><div id="tr"></div></div>`},
 lessons(){if(og?.startsWith('#kap-'))return kapSeite(og.slice(5));if(og=='#kurse')return kursSeite();const g=groups(),side=S.es||'w',sd=o=>g[o][0].side==side;
  if(og&&og!='#fallen'&&g[og]){const l=g[og];return`<div class="pg"><button class="bk" data-bk><i></i>Eröffnungen</button><h2 class="lt">${esc(gname(og))}</h2><div class="list">${sw(inRep(og),'data-rep','Im Repertoire','Neue Lektionen im Training kommen aus deinem Repertoire.')}</div>${coachKnopf(og,LZ?kk(og):'',LZ)}${Co.systemDerGruppe(og)?Md.schalter():''}${Fo.von(og).length?`<h3 class="sec">Zeig mir: zuschauen und verstehen</h3>${zm(Fo.von(og))}`:''}${vrZm(og)}<h3 class="sec">Lektionen</h3><div class="list">${l.map(L=>`<button class="les" data-l="${L.id}"><span class="tx"><b>${esc(L.title)}</b><small>${gel(L)?`${(K.lek.get(L.id)||[]).length} Karten${kd(L)?`, ${kd(L)} heute fällig`:''}`:LZ?'neu':''}</small></span><em class="${L.kind}">${TL[L.kind]}</em></button>`).join('')}</div></div>`}
  if(og=='#fallen')return`<div class="pg"><button class="bk" data-bk><i></i>Eröffnungen</button><h2 class="lt">Fallen</h2><p class="soft">Was auf deinem Niveau wirklich klappt, gezählt in echten Lichess-Partien zwischen 1200 und 1500.</p><div id="tr" class="list"></div></div>`;
  const R=Object.keys(g).filter(o=>sd(o)&&inRep(o)),W=Object.keys(g).filter(o=>sd(o)&&!inRep(o));
  return`<div class="pg"><h2 class="lt">Eröffnungen</h2><div class="seg" id="es" role="group" aria-label="Farbe">${[['w','Weiß'],['b','Schwarz']].map(([k,t])=>`<button data-es="${k}" aria-pressed="${side==k}" class="${side==k?'on':''}">${t}</button>`).join('')}</div>
  ${(k=>k.length?`<h3 class="sec"><span>Kapitel in voller Tiefe</span></h3><div class="list">${k.map(kapKnopf).join('')}</div>`:'')(Object.keys(KAPN).filter(k=>KAPN[k].side==side))}<h3 class="sec"><span>Zeig mir: zuschauen und verstehen</span></h3>${zm(Fo.FOLGEN.filter(f=>f.side==side))}
  <h3 class="sec"><span>Mein Repertoire</span></h3><div class="list" style="margin-bottom:10px">${bmKnopf(side)}</div>${R.length?`<div>${R.map(o=>gcard(o,g[o])).join('')}</div>`:'<p class="soft">Mit dieser Farbe ist noch nichts im Repertoire. Unten kannst du Eröffnungen hinzufügen.</p>'}
  <h3 class="sec"><span>Weitere Eröffnungen</span></h3>${W.length?`<div>${W.map(o=>gcard(o,g[o])).join('')}</div>`:'<p class="soft">Alles ist im Repertoire.</p>'}
  <h3 class="sec"><span>Sammlung</span></h3><div class="list"><button class="les" data-g="#kurse"><span class="tx"><b>Meisterkurse</b><small>Eröffnungen, Endspiele und Muster zum Mitmachen</small></span></button><button class="les" data-g="#fallen"><span class="tx"><b>Alle Fallen</b><small>Typische Fehler auf deinem Niveau</small></span></button></div><div class="list"><button class="act" id="rep2">Mein Repertoire ändern</button></div></div>`},
 tactics(){if(og=='#blick')return bsSeite();const bst=bsStufe();return`<div class="pg"><h2 class="lt">Taktik</h2><div class="card"><p>Aufgaben aus echten Lichess-Partien, passend zu deiner Taktikzahl ${S.r}. Schwache Motive kommen öfter dran.</p><button class="p go" id="tac" style="margin-top:4px">Gemischt starten</button></div><h3 class="sec">Hinsehen vor dem Zug</h3><div class="list"><button class="les" id="bls"><span class="tx"><b>Blickschule</b><small>Vier Fragen nach jedem Zug des Gegners</small></span><em>${bst.fertig?'Bestanden':`Stufe ${bst.stufe}`}</em></button></div><h3 class="sec">Ein Motiv gezielt üben</h3><div class="list">${['fork','pin','discoveredAttack','deflection','hangingPiece','trappedPiece','skewer','attackingF2F7','backRankMate','mateIn2','intermezzo','rookEndgame','pawnEndgame'].map(t=>`<button class="les" data-th="${t}"><span class="tx"><b>${THEME[t][0]}</b></span></button>`).join('')}</div><h3 class="sec">Musterblitz</h3><div class="card"><p>10 Aufgaben, nur der erste Zug zählt, ${LZ?Ln.tempoZahl(LZ).limit:10} Sekunden pro Aufgabe.${LZ&&Ln.tempoZahl(LZ).zahl?` Deine Tempozahl: ${Ln.tempoZahl(LZ).zahl}.`:''}</p><button class="p go" id="blz" style="margin-top:4px">Starten</button></div><h3 class="sec">Sicher oder Falle?</h3><div class="card"><p>Ein geplanter Zug: sicher oder verliert er etwas? Bei einer Falle ziehst du die Widerlegung selbst.</p><button class="p go" id="sof" style="margin-top:4px">Starten</button></div><h3 class="sec">Partieblick: sicher oder verliert er etwas?</h3><div class="card"><p>Echte Züge aus Partien deiner Stärke. Du entscheidest in ein paar Sekunden.${S.ju?` Bisher ${S.ju[0]} von ${S.ju[1]} richtig.`:''}</p><button class="p go" id="jud" style="margin-top:4px">Starten</button></div>${eigeneAbschnitt()}${mattAbschnitt()}<h3 class="sec">Endspiele</h3><div class="list">${ENDSPIELE.map(E=>`<button class="les" data-e="${E.id}"><span class="tx"><b>${esc(E.titel)}</b><small>${LZ?(LZ.karten['e|'+E.id]?.n?`${LZ.karten['e|'+E.id].n} mal geübt`:'neu'):''}</small></span><em class="${E.ziel=='gewinn'?'verw':''}">${E.ziel=='gewinn'?'Gewinnen':'Remis halten'}</em></button>`).join('')}</div></div>`},
 game(){return`<div class="pg"><h2 class="lt">Partie</h2><p class="soft">In der Eröffnung antwortet dein Gegner so, wie echte Spieler deiner Stärke ziehen. Danach übernimmt Stockfish auf der gewählten Stufe.</p><h3 class="sec">Stärke des Gegners</h3><div class="seg" id="lv" role="group" aria-label="Stärke">${[900,1200,1400,1600,1800,2000].map(x=>`<button data-v="${x}" aria-pressed="${S.lvl==x}" class="${S.lvl==x?'on':''}">${x}</button>`).join('')}</div><h3 class="sec">Wie viel soll der Coach sagen?</h3><div class="seg" id="hl" role="group" aria-label="Coach">${HILFE.map((x,i)=>`<button data-h="${i}" aria-pressed="${S.help==i}" class="${S.help==i?'on':''}">${x}</button>`).join('')}</div><p class="soft" id="hlt" style="margin:8px 16px 0">${HT[S.help]}</p><h3 class="sec">Ernstfall</h3><div class="list">${sw(S.ernst,'data-ernst','Ernstfall mit Uhr','Wie im Turnier: keine Warnungen, keine Rücknahme. Danach siehst du Zeitverbrauch und Einsteller.')}</div>${S.ernst?`<div class="seg" id="uh" role="group" aria-label="Bedenkzeit">${Ln.uhrNamen.map(x=>`<button data-u="${x}" aria-pressed="${(S.uhr||'10+5')==x}" class="${(S.uhr||'10+5')==x?'on':''}">${x}</button>`).join('')}</div>`:''}${Md.schalter()}<h3 class="sec">Neue Partie</h3><div class="list"><button class="les" data-s="w"><span class="tx"><b>Mit Weiß spielen</b></span></button><button class="les" data-s="b"><span class="tx"><b>Mit Schwarz spielen</b></span></button></div>
 <h2 class="lt" style="font-size:28px;margin-top:36px">Eigene Partien auswerten</h2><p class="soft">Der Coach sucht deine Wendepunkte und macht Übungen daraus.</p><div class="list"><button class="les" data-gomp><span class="tx"><b>Lichess-Partien: Meine Partien</b><small>Die App holt sie bei jedem Start von selbst und wertet sie im Hintergrund aus. Du findest sie unter Fortschritt.</small></span></button></div><h3 class="sec">Von Hand einfügen</h3><label for="user">Dein Lichess-Name</label><input id="user" type="text" autocapitalize="none" autocomplete="username" value="${esc(S.user)}"><label for="pgn">Partien als PGN einfügen (auf Lichess: Partie öffnen, „Teilen & Export“)</label><textarea id="pgn" rows="4"></textarea><button class="p go" id="rev">Auswerten</button></div>`},
 me(){const t=Object.entries(S.th).filter(([,v])=>v[1]>=3).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).slice(0,10);return`<div class="pg"><h2 class="lt">Fortschritt</h2>${Pr.kopf()}<div class="card"><div class="big" style="margin-top:0"><span><b>${S.r}</b>Taktikzahl</span><span><b>${S.hist.length}</b>Aufgaben</span><span><b>${fehlerStand()}</b>Fehler verlernt</span></div></div><h3 class="sec">Verlauf</h3><div class="card"><svg id="gr" viewBox="0 0 600 150" role="img" aria-labelledby="gt gd">${graph()}</svg></div><p class="soft" style="margin:8px 16px 0;font-size:13px">Die Taktikzahl misst nur Aufgaben. Deine Partiewertung liegt meist deutlich darunter.</p><h3 class="sec">Trefferquote nach Motiv</h3><div class="card" style="padding-top:8px;padding-bottom:8px">${t.length?t.map(([k,v])=>`<div class="meter"><span>${THEME[k][0]}</span><i style="--v:${v[0]/v[1]*100}%"></i><span>${pct(v[0]/v[1])}</span></div>`).join(''):'<p class="soft" style="margin:8px 0">Erscheint nach den ersten Aufgaben.</p>'}</div>
 ${kofferBericht()}${baumBericht()}
 ${lernBericht()}
 <h3 class="sec">Kompetenzen</h3><div class="card" id="kp">${kpHtml()}</div>${pruefKnoepfe()}
 <div id="mdich" hidden></div><h3 class="sec">Meine Partien</h3><div id="mp">${meinInhalt()}</div>
 ${Pr.abschnitt(Pr.profil(),extraDenk())}${Mk.ursachenHtml(Mk.denken(Pr.profil()))}
 ${planListe()}
 <h3 class="sec">Auf ein anderes Gerät mitnehmen</h3><div class="list"><button class="act" id="exp">Code kopieren</button><button class="act" id="imp">Code übernehmen</button></div><label for="code">Code</label><textarea id="code" rows="3" aria-describedby="cm"></textarea><p id="cm" role="status" class="soft" style="margin:8px 16px 0"></p>
 <h3 class="sec">Quellen</h3><p class="soft" style="margin:0 16px;font-size:13px">Dein Stand liegt nur auf diesem Gerät. Stimme: künstlich erzeugt mit Qwen3-TTS (Apache 2.0), Stockfish 19 (GPLv3) über stockfish.js, Aufgaben, Partiendaten und Eröffnungsnamen von Lichess (CC0), Figuren von Colin M. L. Burnett, chess.js. Großmeister-Zeile: Partien der Lichess-Broadcasts (CC BY-SA 4.0, lichess.org) und der Lichess Elite Database (CC0). <a href="https://github.com/pfarrergraf/schachcoach">Quelltext</a>.</p></div>`}};
function stage(){const r=S.r,p=LZ?LESSONS.filter(gel).length:0;return r<1500?'Etappe 1: keine Figur mehr einstellen. Vor jedem Zug kurz fragen, was der Gegner droht.':p<LESSONS.length/2?'Etappe 2: Eröffnungen mit Plan. Du siehst Taktik schon gut, jetzt sollen solche Stellungen öfter für dich entstehen.':'Etappe 3: Fehler aus eigenen Partien abstellen und Endspiele festigen. Spiel dafür mehr Schnellschach und weniger Bullet.'}
const kept=k=>{const d=S.days[k];return d&&(d.met||k<S.since)};
function streak(){let n=0,d=new Date();if(!kept(today()))d.setDate(d.getDate()-1);while(kept(ymd(d))){n++;d.setDate(d.getDate()-1)}return n}
function graph(){const h=S.hist.map(x=>x[1]);if(h.length<2)return'<text x="0" y="80" fill="currentColor" font-size="16">Der Verlauf beginnt mit deinen ersten Aufgaben.</text>';const a=Math.min(...h)-20,b=Math.max(...h)+20,y=v=>140-(v-a)/(b-a)*125;return`<polyline fill="none" stroke="#ff6a4d" stroke-width="4" points="${h.map((v,i)=>`${i/(h.length-1)*560},${y(v).toFixed(1)}`).join(' ')}"/><text x="0" y="14" fill="currentColor" font-size="14">${b}</text><text x="0" y="150" fill="currentColor" font-size="14">${a}</text>`}
function knoepfe(){const on=(q,f)=>document.querySelectorAll('#page '+q).forEach(b=>b.onclick=()=>f(b.dataset)),neu=()=>{const y=$('main').scrollTop;tab(cur,0);$('main').scrollTop=y};
 on('[data-ue]',d=>ueb([d.ue,d.k||''],d.k?ART[d.k][0]:undefined));on('[data-dk]',d=>ueb(['denken',d.dk],Mk.UEBUNGEN[d.dk]));on('[data-w]',d=>{const s=PL.s[d.w];PS().b[s.t]??={at:Date.now(),n:S.px?.[kn(s.x)]||0};save();ueb(s.x,PN[s.x[0]])});on('[data-sw]',()=>start('Auswertung',schnell));on('[data-mt]',d=>ueb(['matt',d.mt],'Mattprüfung'));on('[data-n]',d=>{S.pn=+d.n;save();neu()});
 on('[data-ok]',d=>{PS().done[PL.s[d.ok].t]=today();aktiv();save();neu()});on('[data-auf]',d=>{delete PS().done[PL.s[d.auf].t];save();neu()});on('#ber',bericht);on('#mine',()=>abgleich());on('#fue',()=>start('Eigene Fehler',eigene));on('#nbs',nbStart);on('[data-pk]',d=>start('Prüfung',()=>pruefung(d.pk)))}
// Auswertung als Datei, damit Trainer oder Assistent damit weiterarbeiten können
async function bericht(){const e=$('#ber');e.textContent='Datei wird erstellt …';const g=await Pa.alle();const b=new Blob([JSON.stringify({stand:today(),profil:X.p,fehler:X.F.filter(x=>x.art!='gut').slice(0,2000),partien:g,pcProfil:Pr.profil()?.stand||null,plan:S.pl||null,geuebt:S.px||null})],{type:'application/json'});const f=new File([b],`schachcoach-auswertung-${today()}.json`,{type:b.type}),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();e.textContent='Auswertung als Datei speichern';bump('export');pruefPlan();save();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
let cur='home',skip=0;addEventListener('popstate',()=>{if(skip){skip=0;return}if($('#stage').hidden)return;if(!halt)return tab(cur);try{history.pushState({st:1},'')}catch{}halt()});
const seg=b=>b.parentNode.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)}),cm=t=>{const e=$('#cm');e.textContent='';setTimeout(()=>{e.textContent=t},60)};
function tab(t,f=1,keep=0){timerStop();$('#clocks').hidden=true;flush();run++;halt=null;alive=()=>true;B.can=null;try{if(history.state?.st){skip=1;history.back()}}catch{}hush();Md.aus();zgPl=null;zgP=false;zgWeck();cur=t;$('#stage').hidden=true;$('#page').hidden=false;$('#back').hidden=true;$('#nav').hidden=false;bar(null);$('#title').textContent='Schachcoach';$('#page').innerHTML=PAGES[t]();document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});$('main').scrollTop=keep;Zu.kopf($('#zug'),t=='home');if(t!='home')Zu.hinweisWeg();else if(Zu.hinweis)($('#page').firstElementChild||$('#page')).insertAdjacentHTML('afterbegin',`<p class="zg-hinweis" role="status">${esc(Zu.hinweis)}</p>`);if(f){const h=$('#page .lt');h.tabIndex=-1;h.focus({preventScroll:true})}
 const on=(s,f)=>document.querySelectorAll('#page '+s).forEach(b=>b.onclick=()=>f(b.dataset,b));
 on('[data-md]',(d,b)=>{Md.merke(!Md.gewaehlt());b.setAttribute('aria-checked',Md.gewaehlt())});   // MA.3 Laut mitdenken, gemerkt
 on('#wei',()=>train(0,true));on('[data-r]',d=>{S.r=+d.r;save();tab('home',0)});on('#go',()=>train(S.mins));on('[data-g]',d=>{og=d.g;tab('lessons')});on('[data-k]',d=>koffer(d.k));on('[data-zm]',d=>zeigMir(d.zm));on('[data-kap]',d=>{og='#kap-'+d.kap;tab('lessons')});on('[data-kn]',()=>kapStart(og.slice(5)));on('[data-kei]',()=>kapStart(og.slice(5),{art:'einf',ab:1}));on('[data-kvt]',d=>kursStart(KD[og.slice(5)].E.kurs,+d.kvt));on('[data-ks]',d=>kapStart(og.slice(5),Kp.alleSchritte(KD[og.slice(5)].K).find(s=>s.id==d.ks)));on('[data-kf]',d=>{const id=og.slice(5),K=KD[id].K,n=kapStand(id).n||0;kapStart(id,{art:'wieder',frei:1,ich:d.kf=='u'?(n%2?'w':'b'):d.kf,fallen:K.fallen,stufe:d.kf=='u'?3:2})});on('[data-bm]',d=>baumStart(d.bm));on('[data-kurs]',d=>kursStart(d.kurs,+d.ab||1,null,{inhalt:!!d.inh}));on('[data-kinh]',d=>kursStart(d.kinh,1,null,{inhalt:true}));on('[data-ken]',d=>kursEndspiel(ENDSPIELE[d.ken]));on('[data-bk]',()=>{og=null;tab('lessons')});on('[data-es]',d=>{S.es=d.es;save();tab('lessons',0)});on('[data-rep]',(d,b)=>{setRep(og,!inRep(og));b.setAttribute('aria-checked',inRep(og))});on('#rep2',setSheet);
 on('[data-l]',d=>{const L=LESSONS.find(x=>x.id==d.l);start(L.opening,async()=>{const lebt=alive;await lesson(L);const f=B.game.fen();let k;while((k=await choose([!new Chess(f).isGameOver()&&['Von hier weiterspielen','g'],['Linie ansehen','r'],['Selbst üben','k'],['Fertig','x',1]].filter(Boolean)))=='r'){lebt();fin(false);$('#talk').replaceChildren();await replay(L);lebt()}lebt();k=='g'?start('Partie',()=>play({side:L.side,fen:f})):k=='k'?fallen(Co.falleAusLektion(L)):tab('lessons')})});
 on('[data-cop]',d=>fallen(d.cop));
 on('#tac',()=>start('Taktik',()=>tactics()));on('#bls',()=>{og='#blick';tab('tactics')});on('#bsk',()=>{og=null;tab('tactics')});on('[data-bsf]',d=>d.bsf=='E'?bfStart():bsStart(d.bsf));on('#blz',()=>start('Musterblitz',async()=>{const lebt=alive;for(;;){await musterblitz();lebt();if(await choose([['Noch eine Runde','n',1],['Fertig','x']])=='x'){lebt();return tab('tactics')}lebt()}}));on('#sof',()=>start('Sicher oder Falle?',async()=>{const lebt=alive;await lernen();lebt();for(;;){const k=Ln.stellung(sicherFrei());globalThis.scKarte=k;globalThis.scN=(globalThis.scN||0)+1;const r=await sicherKarte(k);lebt();Ln.antwort(LZ,k,r);save();await choose([['Nächste Karte',1,1]]);lebt();fin(false);$('#talk').replaceChildren()}}));on('[data-th]',d=>start(THEME[d.th][0],()=>tactics(d.th)));on('[data-v]',(d,b)=>{S.lvl=+d.v;save();seg(b)});on('[data-h]',(d,b)=>{S.help=+d.h;save();seg(b);$('#hlt').textContent=HT[S.help]});on('#jud',()=>start('Partieblick',async()=>{const lebt=alive;for(;;){await judge();lebt();await choose([['Nächster Zug',1,1]]);lebt()}}));on('[data-e]',d=>{const E=ENDSPIELE.find(x=>x.id==d.e),rec=r=>{Ln.antwort(LZ,K.karten.get('e|'+E.id),r);save()};start('Endspiel',async()=>{const lebt=alive;await lernen();lebt();rec(await ending(E));lebt();const k=await choose([['Noch einmal','n'],['Fertig','x',1]]);lebt();if(k=='n'){rec(await ending(E));lebt();await choose([['Fertig',1,1]]);lebt()}tab('tactics')})});on('[data-s]',d=>start('Partie',()=>play({side:d.s,ernst:S.ernst?(S.uhr||'10+5'):null})));on('[data-ernst]',()=>{S.ernst=!S.ernst;save();tab('game',0,$('main').scrollTop)});on('[data-u]',(d,b)=>{S.uhr=d.u;save();seg(b)});
 on('#lin',()=>Li.login());on('#lout',async()=>{await Li.logout();if(cur=='game')tab('game')});on('[data-gomp]',()=>{tab('me');setTimeout(()=>$('#mp')?.scrollIntoView({block:'start'}),30)});knoepfe();
 on('#rev',()=>{S.user=$('#user').value.trim();save();const g=$('#pgn').value.trim().split(/\n\s*\n(?=\[)/).reduce((a,x)=>{x.trim()&&a.push(x);return a},[]);const gs=[];for(const x of g)/^\s*\[/.test(x)&&!/\n\s*\n/.test(x)&&gs.length&&!/\n\s*\n/.test(gs.at(-1))&&!/^\s*\[Event/.test(x)?gs[gs.length-1]+='\n\n'+x:gs.push(x);if(!gs.length)return $('#pgn').focus();start('Auswertung',()=>review(gs.slice(0,20),S.user))});
 on('#exp',async()=>{const z=LZ||Ln.laden(),km=kmod(),us=await Pa.auskunft().catch(()=>({})),x=btoa(unescape(encodeURIComponent(JSON.stringify({...S,...(z?{lz:z}:{}),...(km?{kz:km}:{}),us}))));$('#code').value=x;$('#code').removeAttribute('aria-invalid');try{await navigator.clipboard.writeText(x);cm('Kopiert.')}catch{cm('Bitte den Code oben markieren und kopieren.')}});
 on('#imp',()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim()))));const ty=x=>Array.isArray(x)?'a':x===null?'n':typeof x;if(typeof o.r!='number'||!Array.isArray(o.hist)||Object.keys(o).some(k=>k in S&&ty(o[k])!=ty(S[k])))throw 0;const lz=o.lz&&Ln.hebe(o.lz);if(o.lz&&!lz)throw 0;const kz=o.kz,us=o.us;if(kz!=null&&kmLade(kz)!==kz||!auskunftGilt(us))throw 0;delete o.lz;delete o.kz;delete o.us;if(kz)kspeichern(kz);Object.assign(S,o);if(K){LZ=lz||Ln.migriere(S,K)}else{LZ=null;LP=null;try{lz?localStorage.setItem(Ln.KEY,JSON.stringify(lz)):localStorage.removeItem(Ln.KEY)}catch{}}save();if(us){for(const e of X.F)if(us[e.fen])e.us=us[e.fen];KPD.t=0;Pa.setzeAuskunft(us).catch(()=>{})}vo();tab('me',0);$('#imp').focus();cm('Übernommen.')}catch{$('#code').setAttribute('aria-invalid','true');cm('Dieser Code ist nicht gültig.')}});
 Pr.binden($('#page'),{save:pcKarten,neu:t=>{if('indexedDB'in window)Pa.profilBis(Pr.bisMs()).then(()=>ladeMeine(1)).catch(()=>{});tab('me',0);setTimeout(()=>{const e=$('#pm');if(e)e.textContent=t},90)}});
 if(!LZ&&t!='game'&&t!='me')lernen().then(()=>{if(cur==t&&$('#stage').hidden)tab(t,0,$('main').scrollTop)}).catch(()=>{});
 if(t=='me')ladeKp();
 if(t=='me')Md.zeige($('#mdich'));   // MA.4 Aufnahmen unter „Ich“
 if(t=='home')ladeKp();
 if(t=='me'&&!LZ)lernen().then(()=>{if(cur==t&&$('#stage').hidden)tab(t,0,$('main').scrollTop)}).catch(()=>{});
 if(t=='home'||(t=='lessons'&&og=='#fallen'))traps().then(T=>{if(cur!=t||!T.length||!$('#tr'))return;if(t=='lessons')$('#tr').innerHTML=T.map(trapRow).join('');else{const i=Math.floor(Date.now()/DAY)%Math.min(12,T.length);$('#tr').innerHTML=`<h3 class="sec">Falle des Tages</h3><div class="list">${trapRow(T[i],i)}</div>`}on('[data-x]',d=>start('Chance',()=>chance(T[d.x])))})}
// Statistische Falle: Zugfolge ansehen, dann den typischen Fehler bestrafen. p = alle groben Fehler zusammen, badp = nur der häufigste (bad).
const nm=x=>x.type=='verwerten'?x.name.replace('Falle','Vorteil verwerten'):x.name;
async function chance(x){const lebt=alive;const c=new Chess(),side=x.side,vw=x.type=='verwerten';B.set(c.fen(),{side});say(`${nm(x)}. ${x.motiv?'Motiv: '+x.motiv+'. ':''}Sieh dir an, wie die Stellung entsteht.`,'','Sieh dir an, wie die Stellung entsteht.');for(const s of x.line.split(' ')){await pause(480);const m=c.move(s);B.set(c.fen(),{last:m});tick()}
 say(`${vw?'Hier kannst du einen Vorteil verwerten.':'Hier wartet die Falle.'} ${x.cost>25?`${de(x.line.split(' ').at(-1))} ist objektiv nicht der beste Zug, er kostet dich etwa ${(x.cost/100).toFixed(1).replace('.',',')} Bauern. Aber`:'Dein Zug ist auch objektiv gut, und'} insgesamt greifen ${pct(x.p)} der Spieler deiner Stärke hier grob daneben.`,vw?'stat':'trap',`${vw?'Hier kannst du einen Vorteil verwerten.':'Hier wartet die Falle.'} ${Math.round(x.p*100)} Prozent der Spieler deiner Stärke machen hier einen groben Fehler.`);say(`Der häufigste Fehler ist ${de(x.bad)} (${pct(x.badp)} aller Spieler). Beste Antwort wäre ${de(x.best)}. Dann steht es für dich ${x.safe>=30?'trotzdem gut':x.safe>-40?'etwa ausgeglichen':'etwas schlechter'}.`,'stat',`Beste Antwort wäre: ${de(x.best)}.`);await choose([['Zeig mir den typischen Fehler',1,1]]);lebt();
 const m=c.move(x.bad);B.set(c.fen(),{last:m});tick();say(`${de(x.bad)} ist gespielt, der häufigste Fehler. ${vw?'Wie verwertest du den Vorteil?':'Wie bestrafst du ihn?'}`,'task',`Der häufigste Fehler ist: ${de(x.bad)}. ${vw?'Wie verwertest du den Vorteil?':'Wie bestrafst du ihn?'}`);const f=c.fen();const[b]=await analyse(f,{ms:500});lebt();
 for(let h=0;;){acts([['Tipp',()=>{const u=b.pv[0];h++?B.arrows([[u.slice(0,2),u.slice(2,4)]]):B.hint(u.slice(0,2))}]]);const{m:a}=await input(side);lebt();acts([]);const[r]=a.san.endsWith('#')?[{cp:-1e4,pv:[]}]:await analyse(a.after,{ms:300});lebt();if(b.cp+(r?.cp??0)<=60){const pv=[Wl.uci(a),...(r?.pv||[])];say('','task');B.set(f);say(`Stark! ${zeile(f,pv)}`,'good');await zeigZeile(f,pv,6,side);break}say(`${de(a.san)} lässt ihn entkommen. Es gibt etwas Stärkeres.`,'','Das lässt ihn entkommen. Es gibt etwas Stärkeres.');await wrongShow(a,[],{fen:f,last:m});lebt()}
 done('trap');const k=await choose([['Von hier weiterspielen','g'],['Fertig','x',1]]);lebt();k=='g'?start('Partie',()=>play({side,fen:f})):tab('home')}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{og=null;tab(b.dataset.t)});$('#back').onclick=()=>halt?halt():tab(cur);
const HT=['Er warnt, erinnert an deine Eröffnung und nennt Pläne. Löst du kritische Stellen allein, wird er von selbst stiller.','Er sagt nur, dass es kritisch wird, aber nicht warum.','Er schweigt und bespricht die Partie danach mit dir.'];
// BE.35: Meldung der Stimme je Clip (vorfuehren wartet darauf)
V.opt.halt=zgAnhalten;
if('mediaSession'in navigator)for(const[n,f]of[['pause',zgAnhalten],['stop',zgAnhalten],['play',()=>{if(zgP&&!document.hidden)zgPause()}]])try{navigator.mediaSession.setActionHandler(n,f)}catch{}
V.opt.spricht=Md.coach;Md.vorab().then(()=>{document.querySelectorAll('[data-mdl],[data-md]').forEach(e=>e.hidden=!Md.bietet());if(cur=='me')Md.zeige($('#mdich'))}).catch(()=>{});   // MA.3
V.opt.onseg=(t,pos)=>{zgSt.delete(t);zgSt.set(t,{pos,n:++zgSegN});if(zgSt.size>30)zgSt.delete(zgSt.keys().next().value);if(zgL?.d.t===t)zgL.weck(2)};
const vo=()=>{V.opt.on=S.voice;S.rate=Zg.TEMPI.reduce((a,t)=>Math.abs(t-(S.rate||1))<Math.abs(a-(S.rate||1))?t:a);V.setRate(S.rate);BO.tick=S.tick??S.voice;const b=$('#voice');b.toggleAttribute('data-off',!S.voice);b.ariaLabel=S.voice?'Ton ist an, Ton-Einstellungen öffnen':'Ton ist aus, Ton-Einstellungen öffnen';const t=$('#zgl [data-zg=ton]');t.toggleAttribute('data-off',!S.voice);t.ariaPressed=String(!!S.voice)};
// ---------- Sheets (Ton, Einstellungen)
function sheet(title,html,bind,onclose){const d=document.createElement('dialog');d.className='sh';d.setAttribute('aria-labelledby','sh-t');d.innerHTML=`<div class="sheet"><div class="sh-h"><h2 id="sh-t">${title}</h2><button class="x">Fertig</button></div><div class="sh-b"></div></div>`;const b=d.querySelector('.sh-b'),sc=d.querySelector('.sheet');
 const end=()=>{d.close();d.remove();onclose?.()},paint=()=>{const y=sc.scrollTop;b.innerHTML=html();bind(b,paint);sc.scrollTop=y};d.querySelector('.x').onclick=end;d.addEventListener('cancel',e=>{e.preventDefault();end()});d.onclick=e=>{if(e.target==d)end()};paint();document.body.append(d);d.showModal();d.querySelector('.x').focus()}
const VMODE=['Nur Fragen','Fragen und Erklärungen','Alles, auch Statistik'],TEMPO=Zg.TEMPI.map(r=>[String(r).replace('.',',')+'×',r]);
function tonSheet(){sheet('Ton',()=>{const rate=TEMPO.reduce((a,t)=>Math.abs(t[1]-S.rate)<Math.abs(a[1]-S.rate)?t:a)[1],mode=S.vmode??2;
  return`<h3 class="sec">Stimme</h3><div class="list" role="radiogroup" aria-label="Stimme">${[['aus','Aus'],['an','An']].map(([k,t])=>`<button class="row opt" role="radio" aria-checked="${(k=='an')==!!S.voice}" data-vid="${k}"><span class="tx"><b>${t}</b></span></button>`).join('')}</div>
  <h3 class="sec">Tempo</h3><div class="seg" role="group" aria-label="Tempo">${TEMPO.map(([t,r])=>`<button data-rate="${r}" aria-pressed="${r==rate}" class="${r==rate?'on':''}">${t}</button>`).join('')}</div>
  <h3 class="sec">Vorlesen</h3><div class="list" role="radiogroup" aria-label="Vorlesen">${VMODE.map((t,i)=>`<button class="row opt" role="radio" aria-checked="${i==mode}" data-vm="${i}"><span class="tx"><b>${t}</b></span></button>`).join('')}</div><p class="soft" style="margin:8px 16px 0;font-size:13px">Der Text bleibt immer sichtbar. Sobald du ziehst, hört die Stimme auf.</p>${Zu.istKind(Zu.aktuell())?`<h3 class="sec">${Ki.GERAET.titel}</h3><div class="list">${sw(Ki.geraetAn(),'data-geraet',Ki.GERAET.titel,Ki.GERAET.text)}</div>`:''}
  <h3 class="sec">Geräusche</h3><div class="list">${sw(S.tick??S.voice,'data-tick','Zuggeräusch')}</div>
  <div class="list" style="margin-top:12px"><button class="act" data-probe>Hörprobe</button></div>`},(r,paint)=>{
  const on=(s,f)=>r.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b));
  on('[data-vid]',b=>{const id=b.dataset.vid;if(id=='aus'){S.voice=false;V.hush()}else S.voice=true;save();vo();paint();if(S.voice)listen('Ich lese dir jetzt vor.')});
  on('[data-rate]',b=>{S.rate=+b.dataset.rate;save();vo();paint();listen('So schnell spreche ich jetzt.')});
  on('[data-vm]',b=>{S.vmode=+b.dataset.vm;save();paint()});
  on('[data-geraet]',()=>{const an=!Ki.geraetAn();Ki.geraetSetzen(an);if(!an)V.hush();paint()});
  on('[data-tick]',()=>{S.tick=!(S.tick??S.voice);save();vo();paint();if(S.tick)tick()});
  on('[data-probe]',()=>listen('Das ist meine Stimme. Sie liest dir Fragen und Erklärungen vor.'))})}
// Fassung: dieselbe Kennung wie der Cache-Name C in sw.js (tools/check.mjs meldet, wenn sie abweichen)
const FASSUNG='sc-58';
async function neueFassung(sw){try{const r=await sw.getRegistration();if(!r)return'Die App ist hier nicht installiert. Lade die Seite neu.';await r.update();return r.installing||r.waiting?'Neue Fassung wird geladen …':'Du hast die neueste Fassung.'}catch{return'Gerade keine Verbindung. Versuch es später noch einmal.'}}
function setSheet(){let fm='',such=false;const swOk='serviceWorker'in navigator&&isSecureContext;sheet('Einstellungen',()=>{const g=groups(),names=o=>Object.keys(g).filter(x=>g[x][0].side==o);
  const zl=Zu.liste().l;
  return`<h3 class="sec">Zugänge</h3><div class="list">${zl.length>1?zl.map(z=>`<div class="row zg-srow"><span class="zg-z">${Zu.zeichenSvg(z.zeichen,26)}</span><span class="tx"><b>${esc(z.name)}</b><small>${z.gruppe?Zu.GRUPPEN[z.gruppe]:'Erster Zugang'}</small></span>${z.id==Zu.AKT?'<em>Jetzt</em>':`<button class="zg-w" data-zw="${z.id}" aria-label="Zu ${esc(z.name)} wechseln">Wechseln</button>`}</div>`).join(''):''}<button class="act" data-zug="neu">Weiteren Zugang anlegen</button>${zl.length>1?'<button class="act" data-zug>Zugänge verwalten</button>':''}</div>
  <h3 class="sec">Tagesziel</h3><div class="seg" role="group" aria-label="Tagesziel">${[5,15,30].map(x=>`<button data-m="${x}" aria-pressed="${S.mins==x}" class="${S.mins==x?'on':''}">${x} Min.</button>`).join('')}</div><p class="soft" style="margin:8px 16px 0;font-size:13px">So viele Minuten am Tag zählen für deine Serie. Die Einheit füllt genau diese Zeit.</p>
  ${[['w','Mein Repertoire mit Weiß'],['b','Mein Repertoire mit Schwarz']].map(([s,t])=>`<h3 class="sec">${t}</h3><div class="list">${names(s).map(o=>sw(inRep(o),`data-g="${esc(o)}"`,esc(gname(o)))).join('')}</div>`).join('')}<p class="soft" style="margin:8px 16px 0;font-size:13px">Neue Lektionen kommen nur aus dem Repertoire. Die anderen Eröffnungen bleiben unter „Weitere Eröffnungen“ erreichbar.</p>
  <h3 class="sec">Coach</h3><div class="list">${sw(S.elite!==false,'data-elite','Großmeister-Zeile','Zeigt nach deinem Zug, was Großmeister dort spielen.')}<button class="les" data-ton><span class="tx"><b>Ton</b><small>${S.voice?'Stimme an':'Stimme aus'}</small></span></button></div>
  <h3 class="sec">Erklärungen</h3><div class="list">${sw(S.zv!='tippen','data-zv','Erklärungen vorführen','Zeigt jede Erklärung Satz für Satz auf dem Brett. Aus: nur, wenn du den Text antippst.')}</div>
  <h3 class="sec">App</h3><p class="soft" style="margin:0 16px">Fassung: ${FASSUNG.replace(/^sc-/,'')}</p>${swOk?`<div class="list" style="margin-top:12px"><button class="act" data-upd${such?' disabled':''}>Nach neuer Fassung suchen</button></div><p class="soft" role="status" style="margin:8px 16px 0;font-size:13px">${fm}</p>`:''}`},(r,paint)=>{
  r.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.mins=+b.dataset.m;save();paint()});
  r.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{setRep(b.dataset.g,!inRep(b.dataset.g));paint()});
  r.querySelector('[data-elite]').onclick=()=>{S.elite=S.elite===false;save();paint()};r.querySelector('[data-zv]').onclick=()=>{S.zv=S.zv=='tippen'?'auto':'tippen';save();paint()};r.querySelector('[data-ton]').onclick=()=>tonSheet();r.querySelectorAll('[data-zug]').forEach(b=>b.onclick=()=>Zu.verwalten({neu:b.dataset.zug=='neu'}).then(z=>{Zu.kopf($('#zug'),cur=='home'&&$('#stage').hidden);if(!r.isConnected)return;if(!z)return paint();r.closest('dialog').querySelector('.x').click();if(cur!='home')tab('home',0)}));r.querySelectorAll('[data-zw]').forEach(b=>b.onclick=()=>Zu.wechselZu(b.dataset.zw));const u=r.querySelector('[data-upd]');if(u)u.onclick=async()=>{such=true;fm='Ich suche …';paint();fm=await neueFassung(navigator.serviceWorker);such=false;paint()}},()=>{if(cur=='home'||cur=='lessons')tab(cur,0)})}
$('#voice').onclick=tonSheet;$('#set').onclick=setSheet;vo();
// KZ.2: Kinderzugang – eigene Startseite statt „Heute“ (jeder Weg über tab('home')), Stimme an, solange nichts gespeichert ist; KZ.3: Abläufe auf der Bühne über app()
if(Zu.istKind(Zu.aktuell())){if(!('voice'in read()))S.voice=true;vo();PAGES.home=Ki.einrichten({S,save,vo,V,app:()=>({B,say,ask,acts,choose,input,pause,alive,start,tab,analyse,talk:$('#talk')})})}
// Profil vom PC liegt in IndexedDB: vor dem ersten Bild laden, sonst sähe ladeMeine/abgleich kein Profil (bisMs 0) und nähme gedeckte Partien wieder auf
Pr.linkLesen();const PRL=Pr.laden().catch(()=>{});await Promise.race([PRL,wait(4e3)]);
// BE.28: Profil vom PC über den Link #profil=… bzw. höchstens stündlich; erst nach laden() (sonst gälte ein älteres als neu), wie die Datei ins Fehlertraining;
// Meldung auf Heute bzw. oben in Fortschritt, mitten in einer Übung kein Neuaufbau
const pcHol=()=>PRL.then(()=>Pr.abholen()).then(async r=>{if(!r)return;if(r.fehler)PI=r.fehler;else{await pcKarten(r.alt);if('indexedDB'in window)Pa.profilBis(Pr.bisMs()).then(()=>ladeMeine(1)).catch(()=>{});PI=r.satz}
 if($('#stage').hidden&&!$('#page').hidden&&(cur=='home'||cur=='me')){tab(cur,0,$('main').scrollTop);if(cur=='me')setTimeout(()=>{const e=$('#pm');if(e)e.textContent=PI},90)}}).catch(()=>{});
tab('home',0);performance.mark('sc-heute');ladeMeine(1);pcHol();Pl.open().then(x=>{if(!x)return;if(x.error){PF=x.error;return cur=='home'&&!$('#page').hidden&&tab('home',0)}PL=x.plan;pruefPlan();if(cur=='home'&&!$('#page').hidden)tab('home',0)});Li.finish().then(x=>{abgleich();if(!x)return;if(x.name){S.user=x.name;save();navigator.storage?.persist?.().catch(()=>{})}tab('me');$('#lm').textContent=x.error||'Anmeldung geklappt. Ich hole jetzt alle deine Partien.';$('#lm').scrollIntoView({block:'center'})});
// Aus dem Hintergrund zurück: nach 10 Minuten wieder nachsehen
addEventListener('visibilitychange',()=>{if(document.hidden)return;if(Date.now()-P$.at>6e5)abgleich();pcHol()});
// Neue Fassung: auf einer Übersichtsseite gleich neu laden, mitten in einer Übung erst danach
if('serviceWorker'in navigator&&isSecureContext){const alt=navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!alt)return;const T=setInterval(()=>{if($('#stage').hidden&&!P$.schnell){clearInterval(T);location.reload()}},1500)});navigator.serviceWorker.register('sw.js').catch(()=>{});addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{})})}
// KU.2: Meisterkurs über den festen Link #kurs=<id>&zug=<nr>, auch beim ersten Besuch und bei offener App. Abspieler und Kurs werden erst hier
// nachgeladen (nicht in der Startliste); der Link verschwindet aus der Adresse, damit Zurück nicht wieder in den Kurs führt
// a = alive dieses Laufs (nicht das jeweils aktuelle): ein neuer Link bei offener App beendet den alten Film
// KU.4: lernen() lädt den Lernstand nebenher (kein Warten beim Link-Einstieg); stelle und frage schreiben Fortschritt und Karten hinein, sobald er da ist (LP merkt sich das Laden)
// KU.7b: zu = {id, nr, titel} nach einem Verweis „Das kennst du aus …“: am Ende des Musterkurses führt „Zurück zu …“ an dieselbe Stelle des Ausgangskurses
// KV.1: o.inhalt öffnet zuerst den Inhalt (kvInhalt); daraus ein Kapitel (Film ab dort) oder eine Übung (sofort). Im Film die Leiste (kvLeiste) mit „Inhalt“.
function kursStart(id,ab=1,zu=null,o={}){start('Meisterkurs',async()=>{wert(null,1);const a=alive,[Kl,Ku]=await Promise.all([import('./kurse-lauf.js'),import('./kurse.js')]),K=await load('kurse/'+id+'.json').catch(()=>null);a();
 if(!K?.teile)throw new Error('Diesen Kurs gibt es nicht.');$('#title').textContent=K.titel;$('#title').classList.add('zwei');   // ku-sicht1: langer Kurstitel zweizeilig
 V.preload('kurs-'+id);V.kursTon?.(id);const W=await load('kurse/'+id+'.wert.json').catch(()=>null);a();lernen().catch(()=>{});const KK=Ku.karten(K),kw=w=>wert(w,1);kw(null);   // KU.9a: im Kurs bleibt der Platz der Leiste immer da (leer bei Fragen), das Brett springt nicht
 const MS=Ku.merkspruch(K,await load(K.probe?'kurse/probe-merksprueche.json':'kurse/merksprueche.json').catch(()=>null));a();
 // KU.7b: Index (Titel, ob der Kurs existiert) nur bei Verweisen; Namen geplanter Kurse aus kurse/plan nur, wenn ein Verweis keinen Kurs hat
 // Musterkurs: die Eröffnungen aus K.in (kurze Namen aus kurse/plan und linien.json, Link nur mit Kurs im Index)
 const MU=new Set(K.teile.flatMap(T=>T.muster||[]).concat(Ku.bilder(K).flatMap(b=>b.muster))),IN=K.art=='muster'?K.in||[]:[];let IX=null,NM=null;
 if(MU.size||IN.length){IX=await load('kurse/index.json').catch(()=>[]);a();if(IN.length||[...MU].some(m=>!IX.some?.(e=>e.id==m))){NM=Ku.planNamen(...await Promise.all([IN.length&&load('linien.json').catch(()=>null),...['muster','eroeffnungen'].map(f=>load('kurse/plan/'+f+'.json').catch(()=>null))]));a()}}
 const ST=Ku.bilder(K).some(b=>b.stat)?Ku.stufenFuer(K,await load('kurse/stufen.json').catch(()=>null),K.probe?await load('kurse/probe-stufen.json').catch(()=>null):null):null;a();
 // GG.7: Göring-Gambit – Übungsbaum erst beim Öffnen dieses Kurses (Worker in kapitel/goering-stand.js); nach Schritt p.nach jedes Übungspunkts übt der Lernende (GG.6),
 // gebucht in stand.kap.goering (ohne Lernstand nur für diese Sitzung); nach dem Film „Weiter üben“ mit dem nächsten fälligen Ziel
 const GU=id=='e-goering'?import('./kapitel/goering-stand.js').then(async m=>({m,G:await m.lade(K)})).catch(()=>null):null,GT={},gst=()=>LZ||GT;
 const gUeb=async(g,p,o)=>{await lernen().catch(()=>{});a();await Kl.baumUebung({B,say,acts,line,tick,alive:a,talk:$('#talk'),hush,input,wert:kw,stand:gst,tag:Ln.tag(),urteil:kursVerlust,buche:()=>save()},g.m,g.G,g.m.uebung(g.G,gst(),p,{tag:Ln.tag(),...o}),{weiter:!!o.kapitel});a()};
 // KV.2: Varianten und Fallen (kapitel/varianten.js), Daten erst bei der ersten Abfrage (Worker); Runden bis „Zum Inhalt“ ('i') oder „Fertig“ ('x'), dazwischen die Karte
 let KVP=null;const kvV=()=>KVP??=import('./kapitel/varianten.js').then(async Kv=>({Kv,V:await Kv.lade(id)})).catch(()=>(KVP=null,null));
 const kvAb=async art=>{await lernen().catch(()=>{});a();const g=await(GU||kvV());a();
  if(!g){hush();$('#talk').replaceChildren();say('Die Varianten sind noch nicht geladen. Öffne den Kurs einmal mit Internet.','stat',null);return choose([['Zum Inhalt','i',1],['Fertig','x']])}
  const karte=R=>{const k=$('#talk');k.insertAdjacentHTML('beforeend',Kl.baumStand(R,(g.Kv||g.m).STAND));k.scrollTop+=k.lastElementChild.getBoundingClientRect().top-k.getBoundingClientRect().top-8};   // Kopf der Karte im Bild
  // KV.3: Göring über den Übungsbaum (GU, gUeb wie „Weiter üben“), nur Äste bzw. Fallen (art); ist heute nichts fällig, gleich die Karte
  if(GU){for(;;){const n=g.m.naechstes(g.G,gst(),Ln.tag(),Math.random,{art});if(n)await gUeb(g,n.punkt,{ziel:n.z.id});else{hush();$('#talk').replaceChildren()}
   const zn=g.m.naechstes(g.G,gst(),Ln.tag(),Math.random,{art});karte(g.m.bericht(g.G,gst(),Ln.tag(),{art}));
   const u=await choose([zn&&['Nächste','n',1],['Zum Inhalt','i',!zn],['Fertig','x']].filter(Boolean));a();if(u!='n')return u}}
  // das nächste Ziel steht schon vor der Karte fest, damit „Als Nächstes“ genau das nennt, was „Nächste“ bringt
  for(let z=g.Kv.naechstes(g.V,gst(),Ln.tag(),{art}),zn;z;z=zn){
   await Kl.baumUebung({B,say,acts,line,tick,alive:a,talk:$('#talk'),hush,input,wert:kw,stand:gst,tag:Ln.tag(),urteil:kursVerlust,widerlege:async(f,s)=>{const c=new Chess(f);c.move(s);if(c.isGameOver())return null;const[x]=await analyse(c.fen(),{ms:400});return g.Kv.widerlegung(f,s,x?.pv)},buche:()=>save()},g.Kv,g.V,g.Kv.uebung(g.V,gst(),z));a();
   zn=g.Kv.naechstes(g.V,gst(),Ln.tag(),{art,ohne:z.id});karte(g.Kv.bericht(g.V,gst(),Ln.tag(),{naechst:zn}));
   const u=await choose([['Nächste','n',1],['Zum Inhalt','i'],['Fertig','x']]);a();if(u!='n')return u}return'i'};
 const ueben=GU&&(async nr=>{const g=await GU;a();for(const p of g?g.G.punkte.filter(p=>p.nach==nr):[])await gUeb(g,p,{kapitel:true})});
 // KV.1: h = Griffe des Films (zu, stopp), jn = Schritt, der steht; wahl = Auswahl im Inhalt ({nr} | {ueben:x}), ux = Übung, die sofort beginnt
 let h=null,jn=null,lst=null,wahl=null;
 const vorn=()=>{const s=LZ&&Ln.kursStand(LZ,id);return[['Film von vorn',1],...s&&s.bis>1&&s.bis<Ku.anzahl(K)?[[`Weiter ab Schritt ${s.bis}`,s.bis]]:[]]};
 const imFilm=async()=>{if(!h)return;const p=zgPl?.a===a,war=zgP;if(p&&!war)zgPl.f(true);await lernen().catch(()=>{});const w=await kvInhalt(K,Kl,id,{jetzt:jn});a();
  if((w?.ueben!=null||w?.kv)&&h?.stopp(w))return;if(w?.nr)h?.zu(w.nr);if(p&&!war&&zgPl?.a===a)zgPl.f(false)};
 if(o.inhalt){await lernen().catch(()=>{});a();wahl=await kvInhalt(K,Kl,id,{vorn:vorn()});a();if(!wahl)return tab('lessons')}
 for(;;){let ux=null,kx=wahl?.kv||null;if(kx);else if(wahl?.ueben!=null)ux=wahl.ueben;else{if(wahl?.nr)ab=wahl.nr;lst=kvLeiste(K,Ku,Kl,{zu:nr=>h?.zu(nr),inhalt:imFilm});
  const r=await Kl.spiele({B,say,acts,bar,line,tick,alive:a,talk:$('#talk'),hush,quiet:V.quiet,...zgPlayer(a),input,wert:f=>kw(f?Ku.wertVon(W,f):null),
   springe:g=>{h=g},ort:nr=>{jn=nr;lst?.(nr)},stelle:nr=>lernen().then(()=>{if(Ln.kursGesehen(LZ,id,nr))Ln.speichern(LZ)}).catch(()=>{}),frage:e=>lernen().then(()=>{Ln.kursFrage(LZ,kurKat(),id,e,KK.find(k=>k.nr==e.nr)||null);save()}).catch(()=>{}),
   engine:async f=>{const r=await rechne(f,{ms:400});a();return r?.best},stufen:ST,tafel:kursTafel,link:nr=>kursKopie(location.origin+location.pathname+Ku.link(K,nr)),
   index:IX,namen:NM,verweis:(m,nr)=>kursStart(m,1,{id,nr,titel:K.titel}),ueben,
   tiefer:(nr,v)=>v===undefined?Promise.race([lernen().then(()=>Ln.kursTiefer(LZ,id,nr)),new Promise(r=>setTimeout(r,1500,null))]).catch(()=>null):lernen().then(()=>{Ln.kursTiefer(LZ,id,nr,v);Ln.speichern(LZ)}).catch(()=>{})},K,{ab,bis:wahl?.nr?(LZ&&Ln.kursStand(LZ,id)?.bis)||0:null});a();ab=1;
  $('#kvl')?.remove();lst=null;if(r.ziel?.ueben!=null)ux=r.ziel.ueben;kx=r.ziel?.kv||null}
  wahl=null;
  // KV.2: Abfrage aus dem Inhalt; „Zum Inhalt“ öffnet ihn wieder
  if(kx){if(await kvAb(kx)=='x')return tab('lessons');wahl=await kvInhalt(K,Kl,id,{vorn:vorn()});a();if(!wahl)return tab('lessons');continue}
  // KU.9b: Schlusskarte mit dem Merkspruch über den Knöpfen, gesprochen; das Brett der letzten Stellung bleibt stehen
  if(MS&&ux==null){$('#talk').replaceChildren();say(MS,'merk')}
  // Vertiefung ausgelassen: „Vertiefung ansehen“ merkt Ja für den ersten ausgelassenen tiefer-Teil und startet dort (KU.9c: Wahl je Teil)
  const tn=LZ&&Ku.kapitel(K).find(t=>t.tiefer&&Ln.kursTiefer(LZ,id,t.nr)===false)?.nr;
  const mu=K.art=='muster'&&(K.geht?.length||K.gehtNicht?.length),ue=K.ueben?.length?K.ueben:null,g=GU&&await GU,gn=()=>g&&g.m.naechstes(g.G,gst(),Ln.tag()),gz=()=>g&&$('#talk').insertAdjacentHTML('beforeend',Kl.baumStand(g.m.bericht(g.G,gst(),Ln.tag()),g.m.STAND));a();if(ux==null)gz();   // GG.7: Stand über den Knöpfen
  const v=ux!=null&&ue?.[ux]?'u':await choose([zu&&[`Zurück zu „${zu.titel}“`,'z',1],mu&&['Geht das hier?','g',!zu],ue&&[Kl.SAETZE.ueben,'u',!zu&&!mu],gn()&&['Weiter üben','gu',!zu&&!mu&&!ue],['Noch einmal','w',!zu&&!mu&&!ue&&!gn()],tn&&['Vertiefung ansehen','t'],['Fertig','x']].filter(Boolean));a();if(v=='x')return tab('lessons');
  if(v=='z')return kursStart(zu.id,zu.nr);
  if(v=='t'){Ln.kursTiefer(LZ,id,tn,true);Ln.speichern(LZ);ab=tn}
  // Übungen nach dem Film (K.ueben) der Reihe nach; Gegner aus baum, sonst Stockfish; bewertet wird mit eigener Rechnung (1,5 s), cp aus Sicht von Weiß
  for(let u=v,x=ux??0;u=='u'||u=='n';){if(u=='n')x++;const r=await Kl.uebung({B,say,acts,bar,line,tick,alive:a,talk:$('#talk'),hush:V.hush,quiet:V.quiet,input,wert:kw,
    engine:async f=>{const r=await rechne(f,{ms:400});a();return r?.best},bewerte:async f=>{const[r]=await rechne(f,{ms:1500});a();return r?.cp==null?null:new Chess(f).turn()=='w'?r.cp:-r.cp}},ue[x],{nr:x+1,von:ue.length});a();
   const wn=x+1<ue.length;u=await choose([wn&&['Nächste Übung','n',r.bestanden!==false],['Noch einmal','u',r.bestanden===false],['Zurück zum Kurs','w'],['Fertig','x',r.bestanden!==false&&!wn]].filter(Boolean));a();if(u=='x')return tab('lessons');ab=1}
  // GG.7: Wiederholen nach Plan (naechstes: Schwaches zuerst), ohne Ankündigung
  for(let u=v,n;u=='gu'&&(n=gn());){await gUeb(g,n.punkt,{ziel:n.z.id});gz();u=await choose([gn()&&['Weiter üben','gu',1],['Zurück zum Kurs','w',!gn()],['Fertig','x']].filter(Boolean));a();if(u=='x')return tab('lessons');ab=1}
  // KU.7b: gemischte Übung „Geht das hier?“ (auch mehrmals hintereinander); zuletzt falsche Stellen kommen zuerst, das Ergebnis je Stelle steht in LZ (Ln.kursMuster)
  for(let u=v;u=='g';){await Promise.race([lernen().catch(()=>{}),wait(1500)]);a();await Kl.uebe({B,say,acts,bar,line,tick,alive:a,talk:$('#talk'),hush:V.hush,quiet:V.quiet,input,wert:kw,
    muster:e=>{if(LZ){Ln.kursMuster(LZ,id,e);Ln.speichern(LZ)}}},K,Ku.mischung(K,undefined,Math.random,LZ?Ln.kursMuster(LZ,id):[]));a();$('#title').textContent=K.titel;
   u=await choose([['Noch einmal üben','g',1],['Zurück zum Kurs','w'],['Fertig','x']]);a();if(u=='x')return tab('lessons');ab=1}}})}
// KV.1: Leiste über dem Gespräch (unter dem Brett) zum Ziehen und Antippen: Schritte 1 … N (Ku.anzahl), Marken an den Kapitelgrenzen, beim Ziehen der Kapitelname,
// Loslassen springt (zu = Griff aus Kl.spiele). Natives Schieberegler-Element: Pfeiltasten, Vorlesehilfe mit „Schritt n von N: Kapitel“. Daneben „Inhalt“. start() entfernt sie.
// Liefert ort(nr): stellt die Leiste auf den Schritt, der steht (nicht während des Ziehens); ort(null) blendet sie aus (Übung im Film).
function kvLeiste(K,Ku,Kl,{zu,inhalt}){$('#kvl')?.remove();const N=Ku.anzahl(K),d=document.createElement('div'),pos=nr=>N>1?(nr-1)/(N-1):0;d.id='kvl';
 d.innerHTML=`<div class="kvs"><span class="kvn" hidden></span><span class="kvm" aria-hidden="true">${Ku.kapitel(K).slice(1).map(t=>`<i style="--x:${pos(t.nr)}"></i>`).join('')}</span><input type="range" min="1" max="${N}" step="1" value="1" aria-label="Stelle im Kurs"></div><button type="button" class="kvi">Inhalt</button>`;
 const r=d.querySelector('input'),n=d.querySelector('.kvn');let zieh=false;
 const zeig=()=>{const v=+r.value,k=Kl.kapitelAn(K,v).k;r.setAttribute('aria-valuetext',`Schritt ${v} von ${N}: ${k}`);n.textContent=k;n.style.setProperty('--x',pos(v))};
 r.oninput=()=>{zieh=true;zeig();n.hidden=false};r.onchange=()=>{zieh=false;n.hidden=true;zu(+r.value)};r.onpointerup=r.onblur=()=>{zieh=false;n.hidden=true};
 d.querySelector('.kvi').onclick=inhalt;$('#side').prepend(d);zeig();
 return nr=>{d.hidden=nr==null;if(nr!=null&&!zieh){r.value=nr;zeig()}}}
// KV.1: Inhalt eines Kurses als Blatt (sheet, nicht in #talk, das vorgelesen wird): vorn (vor dem Start: Film von vorn, Weiter ab …), „Immer wieder üben“ (gemerkte Kapitel),
// Kapitel mit Falle und Vertiefung, Übungen aus K.ueben. Der Stern merkt ein Kapitel (Kl.merke in LZ.ku[id].merk). jetzt = Schritt, der steht (aria-current).
// KV.2: Abfragen (Kl.inhalt abfragen) vor den Kapiteln: „Varianten abfragen“, „Fallen vermeiden“.
// Liefert {nr} (Film ab dem Schritt), {ueben:x} (Übung x sofort), {kv:'antwort'|'falle'} (Abfrage sofort) oder null (geschlossen, auch über Zurück des Geräts).
function kvInhalt(K,Kl,id,{jetzt=null,vorn=[]}={}){return new Promise(fertig=>{let w=null,dl=null;const pop=()=>dl?.querySelector('.x')?.click(),cur=jetzt&&Kl.kapitelAn(K,jetzt).nr;
 const kz=t=>[`ab Schritt ${t.nr}`,t.falle&&'Falle',t.tiefer&&(t.stufe?`Vertiefung ab ${t.stufe}`:'Vertiefung')].filter(Boolean).join(' · ');
 const zk=t=>`<div class="kvz"><button class="les${t.falle?' kvf':''}" data-kvnr="${t.nr}"${t.nr==cur?' aria-current="step"':''}><span class="tx"><b>${esc(t.k)}</b><small>${esc(kz(t))}</small></span></button><button class="kvst" data-kvm="${t.nr}" aria-pressed="${!!t.gemerkt}" aria-label="„${esc(t.k)}“ immer wieder üben"><i aria-hidden="true"></i></button></div>`;
 const html=()=>{const I=Kl.inhalt(K,LZ?Kl.gemerkt(LZ,id):[]);return(vorn.length?`<div class="list kvli">${vorn.map(([t,nr])=>`<div class="kvz"><button class="les" data-kvnr="${nr}"><span class="tx"><b>${esc(t)}</b></span></button></div>`).join('')}</div>`:'')
  +(I.gemerkt.length?`<h3 class="sec"><span>Immer wieder üben</span></h3><div class="list kvli">${I.gemerkt.map(zk).join('')}</div>`:'')
  +(I.abfragen.length?`<h3 class="sec"><span>Abfragen</span></h3><div class="list kvli">${I.abfragen.map(v=>`<div class="kvz"><button class="les" data-kvv="${v.art}"><span class="tx"><b>${esc(v.titel)}</b><small>${esc(v.kurz)}</small></span></button></div>`).join('')}</div>`:'')
  +`<h3 class="sec"><span>Kapitel</span></h3><div class="list kvli">${I.kapitel.map(zk).join('')}</div>`
  +(I.uebungen.length?`<h3 class="sec"><span>Übungen</span></h3><div class="list kvli">${I.uebungen.map(u=>`<div class="kvz"><button class="les" data-kvu="${u.x}"><span class="tx"><b>${esc(u.titel)}</b><small>Sofort selbst spielen</small></span></button></div>`).join('')}</div>`:'')};
 const bind=(b,paint)=>{dl=b.closest('dialog');const zu=x=>{w=x;pop()};
  b.querySelectorAll('[data-kvnr]').forEach(x=>x.onclick=()=>zu({nr:+x.dataset.kvnr}));b.querySelectorAll('[data-kvu]').forEach(x=>x.onclick=()=>zu({ueben:+x.dataset.kvu}));b.querySelectorAll('[data-kvv]').forEach(x=>x.onclick=()=>zu({kv:x.dataset.kvv}));
  b.querySelectorAll('[data-kvm]').forEach(x=>x.onclick=()=>{if(!LZ)return;Kl.merke(LZ,id,+x.dataset.kvm,x.ariaPressed!='true');Ln.speichern(LZ);paint();b.querySelector(`[data-kvm="${x.dataset.kvm}"]`)?.focus()})};
 addEventListener('popstate',pop);sheet('Inhalt',html,bind,()=>{removeEventListener('popstate',pop);fertig(w)});dl?.querySelector('[aria-current]')?.scrollIntoView({block:'center'})})}
// KU.7b: Tafel des Statistik-Schritts (Ku.tafel) unter dem Satz; online und am Brett getrennt, je Zug Anteil und Punkte (ohne Punkte die Zahl der Partien)
// ku-sicht1: Punkte aus Sicht des Lernenden (seite, im Kopf genannt); Antippen einer Zeile zeigt deren sichtbare Züge als Pfeile, solange das Brett die Stellung ep zeigt
const TAFELFARBEN=['#e8892b','#a35fd8','#1fa8a0'];
function kursTafel(T,{seite='w',ep=''}={}){const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},pz=x=>Math.round(x*100)+' %',d=el('div','tafel');
 const zeige=z=>{if(B.game.fen().split(' ').slice(0,4).join(' ')!=ep)return;const an=!z.classList.contains('an');d.querySelectorAll('.z.an').forEach(x=>{x.classList.remove('an');x.setAttribute('aria-pressed','false');x.querySelectorAll('b[style]').forEach(b=>b.removeAttribute('style'))});
  const P=[];if(an){z.classList.add('an');z.setAttribute('aria-pressed','true');for(const s of z.querySelectorAll('span[data-von]')){if(getComputedStyle(s).display=='none')continue;const c=TAFELFARBEN[P.length];P.push([s.dataset.von,s.dataset.nach,c]);s.firstChild.style.color=c}}
  B.arrows(P)};
 for(const[art,t]of[['online','Online (Lichess-Wertung)'],['brett','Am Brett (Großmeister)']]){const R=T.filter(r=>r.art==art);if(!R.length)continue;const g=el('div','gr');g.append(el('span','',t));
  if(!d.children.length)g.append(el('span','',` wie oft · Punkte für ${seite=='b'?'Schwarz':'Weiß'}`));d.append(g);
  for(const r of R){const z=el('div','z');z.append(el('b','',r.k),el('small','',`n ${r.n}`));
   if(r.wenig)z.append(el('span','wenig','zu wenig Partien'));
   else for(const m of r.zuege){const s=el('span');if(m.von){s.dataset.von=m.von;s.dataset.nach=m.nach}s.append(el('b','',de(m.san)),` ${pz(m.anteil)} `,el('small','',m.punkte!=null?m.punkte.toFixed(2).replace('.',','):m.anzahl!=null?`n ${m.anzahl}`:''));z.append(s)}
   if(z.querySelector('span[data-von]')){z.tabIndex=0;z.setAttribute('role','button');z.setAttribute('aria-pressed','false');z.onclick=()=>zeige(z);z.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();zeige(z)}}}
   d.append(z)}}
 const k=$('#talk');k.append(d);if(d.getBoundingClientRect().bottom>k.getBoundingClientRect().bottom)k.scrollTop=k.scrollHeight}
// GG.7: Verlust eines Zugs außerhalb des Übungsbaums in Prozentpunkten, gerechnet wie urteile() in kapitel.js (null: keine Rechnung)
async function kursVerlust(fen,san){const c=new Chess(fen),m=c.move(san);if(c.isCheckmate())return 0;const[x]=await analyse(fen,{ms:350});if(!x)return null;if(x.pv?.[0]==m.lan)return 0;
 const y=c.isGameOver()?null:(await analyse(c.fen(),{ms:350}))[0];return Math.max(0,Kp.g(x.cp)-Kp.g(y?-y.cp:0))}
const kurKat=()=>K;   // der Katalog (in kursStart verdeckt K den Kurs)
// Wiederholungskarte aus einem Meisterkurs (Ln.kursFrage): Frage des Kurses, Zug auf dem Brett; ok zählt als richtig, w nennt den Grund;
// nach zwei Fehlversuchen Tipp (der Tipp der Frage, sonst das Startfeld), nach dem dritten die Lösung mit Erklärung. Vor dem ersten Satz der Ton des Kurses (ku-ton2)
// KU.7b: Merkspruch des Kurses auf der Wiederholungskarte (k.merk = Kennung in kurse/merksprueche.json, Probekurse aus probe-merksprueche.json); fehlt er, bleibt die Karte ohne
const kursMerk=k=>k.merk?Promise.all([import('./kurse.js'),load(String(k.kurs).startsWith('probe-')?'kurse/probe-merksprueche.json':'kurse/merksprueche.json')]).then(([m,s])=>m.merkspruch({merksatz:k.merk},s)).catch(()=>null):Promise.resolve(null);
async function kursKarte(k){const lebt=alive;if(k.kurs)V.kursTon?.(k.kurs);const mp=kursMerk(k),merk=async()=>{const t=await mp;lebt();if(t)say(t,'merk')},side=k.seite,ohne=x=>String(x).replace(/[!?]+$/,'').replace(/[+#]$/,''),fd=(o,m)=>Object.entries(o||{}).find(([x])=>ohne(x)==ohne(m))?.[1],t0=performance.now();let tipp=false,fehl=0,sek=null;
 const zt=()=>{tipp=true;if(k.h)say(`Tipp: ${k.h}`,'stat');else B.hint(new Chess(k.fen).move(k.san).from)};B.set(k.fen,{side});ask(k.q||'Dein Zug.');
 for(;;){acts([['Tipp',zt]]);const{m}=await input(side);lebt();acts([]);sek??=(performance.now()-t0)/1e3;const ja=ohne(m.san)==ohne(k.san),ok=ja?null:fd(k.ok,m.san);
  if(ja||ok){ask('');if(ok)say(`${de(m.san)}. ${ok}`,'good');say(`${de(k.san)}. ${k.t||'Richtig.'}`,ja?'good':'');await merk();return{ok:!fehl,tipp,fehl,sek}}
  fehl++;const w=fd(k.w,m.san);say(w?[].concat(w)[0]:`${de(m.san)} ist es nicht.`,'trap');
  if(fehl>=3){const c=new Chess(k.fen),z=c.move(k.san);B.set(c.fen(),{side,last:z});say(`${de(k.san)}. ${k.t||''}`.trim());await merk();return{ok:false,tipp,fehl,sek}}
  if(fehl==2)zt();await pause(900);lebt();B.set(k.fen,{side})}}
// Präfix '#kurs=' prüfen, das Format liest Ku.ausLink (eine Quelle mit Ku.link)
const kursLink=async()=>{if(!location.hash.startsWith('#kurs='))return;const p=(await import('./kurse.js')).ausLink(location.hash);try{history.replaceState(null,'',location.pathname+location.search)}catch{}if(p)kursStart(p.id,p.nr)};
kursLink();addEventListener('hashchange',kursLink);
// KU.3: Liste „Meisterkurse“ (Eröffnungen › Sammlung) aus kurse/index.json über Ku.liste: Kurse mit Stand je Kurs (Ln.kursStand, schritte aus dem Index),
// dazu die Endspiele aus endspiele.js, die kein Kurs ersetzt (vorhanden). Ein angefangener Kurs läuft ab dem zuletzt gesehenen Schritt weiter. Index und Lernstand werden nachgeladen, die Seite zeichnet sich danach neu.
let KIX=null,KuM=null;const kursNeu=()=>{if(og=='#kurse'&&cur=='lessons'&&$('#stage').hidden)tab('lessons',0,$('main').scrollTop)};
function kursSeite(){const kopf='<div class="pg"><button class="bk" data-bk><i></i>Eröffnungen</button><h2 class="lt">Meisterkurse</h2><p class="soft">Zuschauen, an den Fragen selbst ziehen, danach selbst spielen.</p>';
 if(!KIX||!KuM){Promise.all([load('kurse/index.json').catch(()=>[]),import('./kurse.js')]).then(([x,m])=>{KIX=Array.isArray(x)?x:[];KuM=m;kursNeu()}).catch(()=>{const e=$('#kl');if(e)e.textContent='Die Kurse konnten nicht geladen werden. Prüf die Verbindung und öffne die Seite noch einmal.'});return kopf+'<p class="soft" id="kl">Die Kurse werden geladen.</p></div>'}
 if(!LZ)lernen().then(kursNeu).catch(()=>{});
 const zeile=e=>{if(e.alt!=null)return`<button class="les" data-ken="${e.alt}"><span class="tx"><b>${esc(e.titel)}</b><small>${esc(e.kurz||'')}</small></span><em>Übung</em></button>`;
  const s0=LZ&&Ln.kursStand(LZ,e.id,{anzahl:e.schritte||null}),s=s0&&(s0.bis>0||s0.beantwortet)?s0:null,t=s?`Bis Schritt ${s.bis}${e.schritte?` von ${e.schritte}`:''}${s.beantwortet?` · ${s.richtig} von ${s.beantwortet} Fragen auf Anhieb`:''}`:e.kurz||'';
  // KV.1: bis zum Ende gesehen (bis wächst nur im Fluss, nicht durch Springen) → die Karte öffnet zuerst den Inhalt; daneben immer „Inhalt“ vor dem Start
  const durch=s&&e.schritte&&s.bis>=e.schritte;
  return`<div class="kvr"><button class="les kk" data-kurs="${esc(e.id)}"${s&&s.bis>1&&e.schritte&&s.bis<e.schritte?` data-ab="${s.bis}"`:''}${durch?' data-inh="1"':''}><span class="tx"><b>${esc(e.titel)}</b><small>${esc(t)}</small>${s?.anteil!=null?`<span class="pb" aria-hidden="true"><i style="--v:${s.anteil*100}%"></i></span>`:''}</span>${e.stand=='geprueft'?'':'<em>Entwurf</em>'}</button><button class="kvb" data-kinh="${esc(e.id)}" aria-label="Inhalt: ${esc(e.titel)}">Inhalt</button></div>`};
 return kopf+KuM.liste(KIX,ENDSPIELE).map(g=>`<h3 class="sec"><span>${esc(g.titel)}</span></h3><div class="list">${g.eintraege.map(zeile).join('')}</div>`).join('')+'</div>'}
// Endspiel aus endspiele.js ohne Kurs: dieselbe Übung wie im Tagesplan, die Karte e|<id> zählt mit
function kursEndspiel(E){if(!E)return;start(E.titel,async()=>{const lebt=alive;for(;;){const r=await ending(E);lebt();if(LZ){const k=K?.karten.get('e|'+E.id);if(k){Ln.antwort(LZ,k,r);save()}}
 if(await choose([['Noch einmal','w'],['Fertig','x',1]])=='x'){lebt();return tab('lessons')}lebt();$('#talk').replaceChildren()}})}
// Knopf „Link zu dieser Stelle“ im Film (kurse-lauf.js, ctx.link): kopieren; geht das nicht, steht der Link als Satz da
async function kursKopie(u){try{await navigator.clipboard.writeText(u);say('Link kopiert. Er öffnet den Kurs genau an dieser Stelle.','stat',null)}catch{say(`Link zu dieser Stelle: ${u}`,'stat',null)}}
