// Nebenvarianten und Fallen wie im Schachbuch: Chips unter dem Brett, Animation mit Rückkehr, „Was wäre wenn?“.
// Daten: `v` an Lektionsknoten (von Hand, geprüft von tools/check.mjs) und varianten.json (tools/varianten.py).
// Eintrag {z:"SAN-Folge ab der Stellung VOR dem Knotenzug", t?:Text, art:linie|falle|gegner|fehler, d?, e?, p?, g?, w?}
// Texte: t aus den Daten, sonst feste Standardsätze (STD unten). Reine Funktionen (texte, zeile, liste) laufen auch in Node.
import {Chess} from './chess.js';import {de,gain} from './explain.js';

export const ARTEN=['linie','falle','gegner','fehler'];
export const schluessel=(id,k,ply)=>k?`${id}~${k}:${ply}`:`${id}:${ply}`;
// Fingerabdruck der Stellung (FNV-1a über die ersten vier FEN-Felder, wie fp() in tools/varianten.py)
export const fp=fen=>{const s=fen.split(' ').slice(0,4).join(' ');let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
// Automatische Varianten zu Schlüssel und Stellung; veraltete (anderer Fingerabdruck) fallen weg
export const auto=(data,key,fen)=>{const e=data?.k?.[key];return e&&e.f==fp(fen)?e.v:[]};
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
// Handgeschriebene Varianten eines Knotens: Schülerzug {m,…,v:[…]}, Gegnerzug ["Zug","Kommentar",{v:[…]}]
export const vVon=x=>(Array.isArray(x)?x[2]?.v:typeof x=='object'?x.v:null)||[];
// Alle Teile einer Lektion als vollständige Knotenfolge (wie tools/varianten.py)
export const teile=L=>[{at:0,nodes:L.line},...[].concat(L.alt||[]).map(a=>({at:a.at,nodes:[...L.line.slice(0,a.at),...a.line]}))];
const nrv=fen=>{const f=fen.split(' ');return[f[1],+f[5]]};
// Zug mit Nummer in deutscher Notation: 9.Lc4 / 9…Sxe5
export const nr=(fen,san)=>{const[t,n]=nrv(fen);return(t=='w'?`${n}.`:`${n}…`)+de(san)};
// Folge mit Nummern: "9…Sxe5 10.Te1 Se7 11.Txe5"
export function zeile(fen,sans){const c=new Chess(fen),o=[];for(const[i,s]of sans.entries()){const[t,n]=nrv(c.fen());o.push(t=='w'?`${n}.${de(s)}`:i==0?`${n}…${de(s)}`:de(s));c.move(s)}return o.join(' ')}
// Gesprochene Fassung: ohne Zugnummern und Fragezeichen hinter Zügen
export const sprich=t=>t.replace(/(^|[\s(])\d+(\.|…)(?=[SLTDKa-h0])/g,'$1').replace(/([a-h][1-8]|0-0(-0)?)[+#]?[?!]+/g,'$1');
// gain() mit Zugnummer am Anfang: „10.Te1 greift …“
const gn=(fen,ucis,cp)=>{const g=gain(fen,ucis,cp),m=g.moves[0];return{...g,text:m&&g.text.startsWith(de(m.san))?nr(fen,m.san)+g.text.slice(de(m.san).length):g.text}};
const bauern=cp=>(Math.round(Math.abs(cp)/10)/10).toLocaleString('de',{minimumFractionDigits:1});
// Feste Standardsätze für Varianten ohne Text aus den Daten
const STD={
 gleich:h=>`Das ist ungefähr so stark wie ${h}.`,besser:h=>`Das ist für dich etwas besser als ${h}.`,schlechter:h=>`Das ist für ihn etwas besser als ${h}.`,
 klar:'Danach stehst du klar besser.',besser2:'Danach stehst du besser.',klarDu:'Danach stehst du klar schlechter.',schlechterDu:'Danach stehst du schlechter.',weg:'Dein Vorteil ist damit weg.',
 schwaecher:cp=>`Das ist etwa ${bauern(cp)} Bauerneinheiten schwächer als der beste Zug.`,widerlegung:x=>`Die Widerlegung ist ${x}.`,strafe:x=>`Die Bestrafung ist ${x}.`,matt:'Das führt zum Matt.',mattDu:'Am Ende bist du matt.',mattEr:'Am Ende ist er matt.',gm:'Großmeister spielen das oft.'};
// -> {chip, satz (ein Satz wie im Buch), lang (Coach-Text zur Animation)}. haupt = Lektionszug an dieser Stelle.
export function texte(v,fen,haupt){const z=v.z.split(' '),a=z[0],A=nr(fen,a),H=haupt?nr(fen,haupt):'',c=new Chess(fen),m=c.move(a),nach=c.fen(),rest=z.length>1?zeile(nach,z.slice(1)):'';
 const t0=v.t?v.t.trim().replace(/([^.!?])$/,'$1.'):'',rd=v.q=='runde'?t0:'',t=rd?'':t0;let chip,satz,lang;   // runde: Hinweis auf die Nebenrunde kommt zusätzlich ans Ende
 if(v.art=='linie'){chip=`${A} – andere Linie`;satz=`Andere Linie: ${A} …, wir spielen aber ${H}.`;
  lang=[`Andere Linie: ${zeile(fen,z)}.`,t,/hier üben wir|hier zuerst|wir spielen|in dieser lektion/i.test(t)?'':`Wir spielen aber ${H}.`]}
 else if(v.art=='falle'){const echt=v.e==null||v.e<=-100;chip=echt?`Falle für dich: ${A}?`:`Fehler: ${A}?`;satz=echt?`Achtung: Nach ${A}? gerätst du in eine Falle.`:`Achtung: ${A}? wäre hier ein Fehler.`;
  const mt=z.at(-1).endsWith('#'),e=v.e,best=e!=null&&v.d!=null?e-v.d:null;
  lang=[rest?`Spielst du ${A}?, folgt ${rest}.`:`${A}? ist ein Fehler.`,t||(z[1]?STD.widerlegung(nr(nach,z[1])):''),mt?STD.mattDu:e==null?'':e<=-150?STD.klarDu:e<-50?STD.schlechterDu:best>=100?STD.weg:v.d!=null?STD.schwaecher(v.d):'']}
 else if(v.art=='fehler'){chip=`Falle für ihn: ${A}?`;satz=`Spielt er hier ${A}?, gerät er in eine Falle.`;
  const mt=z.at(-1).endsWith('#');
  lang=[rest?`Spielt er ${A}?, folgt ${rest}.`:`${A}? ist ein Fehler.`,t||(z[1]?STD.strafe(nr(nach,z[1])):''),mt?STD.mattEr:t?'':v.e>=150?STD.klar:v.e>=100?STD.besser2:'']}
 else{chip=`Wenn er ${A} spielt`;satz=`Häufig ist hier auch ${A}.`;
  lang=[rest?`Spielt er ${A}, geht es weiter mit ${rest}.`:`Er kann auch ${A} spielen.`,v.d==null||!H?'':v.d>=50?STD.besser(H):v.d<=-50?STD.schlechter(H):STD.gleich(H),t,(v.g||0)>=.3&&(v.p||0)<.08?STD.gm:'']}
 // Gesprochene Fassung aus Bausteinen (Einleitung, Zugansagen, feste Sätze), damit für alles Clips der einen Stimme vorhanden sind
 const zg=l=>l.map(s=>de(s)+'.').join(' '),kern=s=>s&&(s.startsWith('Das ist etwa ')?'Das ist schwächer als der beste Zug.':s);let kurz,vor,nachher;
 if(v.art=='linie'){kurz=`Andere Linie: ${zg([a])} Wir spielen aber: ${zg([haupt])}`;vor=`Andere Linie: ${zg(z)}`;nachher=[t,lang[2]?`Wir spielen aber: ${zg([haupt])}`:'']}
 else if(v.art=='gegner'){kurz=`Häufig ist hier auch: ${zg([a])}`;vor=`Spielt er: ${zg([a])}${rest?` Dann geht es weiter mit: ${zg(z.slice(1))}`:''}`;nachher=[lang[1]?`${v.d>=50?'Das ist für dich etwas besser als':v.d<=-50?'Das ist für ihn etwas besser als':'Das ist ungefähr so stark wie'}: ${zg([haupt])}`:'',t,lang[3]]}
 else{const du=v.art=='falle';kurz=du?`${v.e==null||v.e<=-100?'Achtung, Falle für dich':'Achtung, das wäre ein Fehler'}: ${zg([a])}`:`In eine Falle gerät er mit: ${zg([a])}`;vor=`${du?'Spielst du':'Spielt er'}: ${zg([a])}${rest?` Dann folgt: ${zg(z.slice(1))}`:' Das ist ein Fehler.'}`;
  nachher=[t||(z[1]?`${du?'Die Widerlegung ist':'Die Bestrafung ist'}: ${zg([z[1]])}`:''),kern(lang[2])]}
 return{chip,satz,sprechSatz:kurz,sprechLang:[vor,...nachher,rd].filter(Boolean).join(' '),lang:[...lang,rd].filter(Boolean).join(' '),zuege:z,erster:m}}
// Varianten eines Knotens: handgeschriebene zuerst, dann automatische (ohne Dopplungen beim ersten Zug)
export function liste(x,auto){const o=[],seen=new Set;for(const v of [...vVon(x),...(auto||[])]){const a=v.z.split(' ')[0];if(seen.has(a))continue;seen.add(a);o.push(v)}return o}
// Welcher Satz nach dem Zug? Fallen vor anderen Linien, nur wichtige (w) oder handgeschriebene (ohne d)
export const wichtig=l=>['falle','fehler','linie','gegner'].map(a=>l.find(v=>v.art==a&&(v.w||v.d==null))).find(Boolean)||null;

// ---------- Oberfläche
let DATA=null,LADE=null,tok=0,el=null;
export const laden=()=>LADE??=fetch('varianten.json').then(r=>r.ok?r.json():{k:{}}).catch(()=>({k:{}})).then(d=>DATA=d);
const CSS=`#neben{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:6px max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left))}#neben[hidden]{display:none}#neben>span{flex:none;font-size:13px;font-weight:600;color:var(--sec)}
#neben button{flex:none;min-height:34px;max-width:100%;overflow:hidden;text-overflow:ellipsis;padding:0 13px;border-radius:18px;font-size:14px;font-weight:600;white-space:nowrap;background:var(--fill);color:var(--label)}
#neben button.falle,#neben button.fehler{background:var(--red-bg);color:var(--red-tx)}#neben button.wenn{background:var(--tint-bg);color:var(--tint)}
@media(min-width:860px){#neben{margin:0 0 6px}}@media(orientation:landscape) and (max-height:600px){#neben{margin:0 0 4px}}`;
function zeile0(){if(el?.isConnected)return el;if(!document.getElementById('vr-css')){const s=document.createElement('style');s.id='vr-css';s.textContent=CSS;document.head.append(s)}
 el=document.createElement('div');el.id='neben';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-label','Nebenvarianten');const ln=document.getElementById('line');ln.after(el);return el}
export function aus(){tok++;if(el)el.hidden=true}
const GRUEN='#15781b',GELB='#e8a800',ROT='#d62b1f';
// Zustand von Brett, Aufgabe, Knöpfen und Zeile merken und exakt wiederherstellen
function merke(ctx){const{B}=ctx,$=s=>document.querySelector(s),t=$('#task'),a=$('#acts'),l=$('#line');
 const s={fen:B.game.fen(),side:B.side,last:B.last,can:B.can,on:B.onmove,hints:B.hints,acts:[...a.children],gross:a.classList.contains('gross'),
  task:{h:t.hidden,t:t.textContent,c:t.className,ti:t.title,o:t.onclick},line:{h:l.hidden,x:l.innerHTML}};B.can=null;
 return()=>{B.set(s.fen,{side:s.side,last:s.last});if(s.hints?.length)B.hint(s.hints);B.onmove=s.on;B.can=s.can;a.replaceChildren(...s.acts);a.classList.toggle('gross',s.gross);
  Object.assign(t,{hidden:s.task.h,textContent:s.task.t,className:s.task.c,title:s.task.ti,onclick:s.task.o});l.hidden=s.line.h;l.innerHTML=s.line.x}}
const linie=(t)=>{const l=document.getElementById('line');l.hidden=false;l.innerHTML=`<b>${t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</b>`};
const warte=(ctx,l)=>new Promise(r=>ctx.acts(l.map(([t,v,p])=>[t,()=>r(v),p])));

// Lektion: ctx = {B, say, ask, acts, pause, tick, analyse, book (Objekt), Stop}. Liefert {zug, warte, aus}.
export function lektion(ctx,L){const T=teile(L),hist=[];let gesagt=new Set,busy=false;
 const fuer=h=>liste(T[h.k].nodes[h.ply],auto(DATA,schluessel(L.id,h.k,h.ply),h.fen)).map(v=>({v,h}));
 // nach einem Zug der Lektion: merken und höchstens einen Buch-Satz sagen
 function zug(k,ply,fen){const h={k,ply,fen,san:M(T[k].nodes[ply])};if(hist.at(-1)?.k!==k||hist.at(-1)?.ply!==ply-1)hist.length=0;hist.push(h);if(el)el.hidden=true;
  const w=wichtig(fuer(h).map(x=>x.v)),id=schluessel(L.id,k,ply);if(!w||gesagt.has(id))return;gesagt.add(id);
  try{const s=texte(w,fen,h.san);ctx.say(s.satz,w.art=='falle'||w.art=='fehler'?'trap':'',s.sprechSatz)}catch{}}
 // Schüler ist am Zug: Chips der letzten beiden Züge und „Was wäre wenn?“
 function warte_(){const z=zeile0(),my=++tok,l=hist.slice(-2).reverse().flatMap(fuer).slice(0,4);z.replaceChildren();
  const cap=document.createElement('span');cap.textContent='Nebenvarianten';z.append(cap);
  const knopf=(t,c,fn)=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=async()=>{if(busy||my!=tok||!ctx.B.can)return;busy=true;z.hidden=true;
   try{await fn()}catch(e){if(!(e instanceof ctx.Stop))console.error(e)}finally{busy=false;if(my==tok)z.hidden=false}};z.append(b)};
  for(const{v,h}of l){let x;try{x=texte(v,h.fen,h.san)}catch{continue}knopf(x.chip,v.art,()=>spiele(ctx,v,h,x))}
  knopf('Was wäre wenn?','wenn',()=>frei(ctx));z.hidden=false}
 return{zug,warte:warte_,aus}}

// Variante abspielen: Stellung merken, Züge mit Pfeil nacheinander, Coach-Text, „Nochmal“ und „Zurück zur Lektion“
async function spiele(ctx,v,h,x){const{B,say,ask,pause,tick}=ctx,zur=merke(ctx),my=tok,side=B.side,user=new Chess(h.fen).turn()==side[0];
 try{for(;;){B.set(h.fen,{side});linie('Nebenvariante: '+x.chip);ask('');ctx.acts([]);say(x.lang,v.art=='falle'||v.art=='fehler'?'trap':'',x.sprechLang);
   const c=new Chess(h.fen);for(const[i,s]of x.zuege.entries()){const m=c.move(s),mine=(i%2==0)==user;await pause(i?650:900);if(my!=tok)return;
    B.arrows([[m.from,m.to,i==0&&(v.art=='falle'||v.art=='fehler')?ROT:mine?GRUEN:GELB]]);await pause(650);if(my!=tok)return;B.set(m.after,{side,last:m});tick();
    const l=document.getElementById('line');l.innerHTML=`<b>Nebenvariante</b> ${zeile(h.fen,x.zuege.slice(0,i+1)).replace(/[&<>]/g,'')}`}
   const k=await warte(ctx,[['Nochmal','n'],['Zurück zur Lektion','z',1]]);if(my!=tok)return;if(k=='z')break}
  ask('');zur();say('Zurück zur Lektion.','',null)}catch(e){if(my==tok)zur();throw e}}

// „Was wäre wenn?“: freies Ziehen für beide Seiten, der Coach antwortet mit dem besten Zug und einem Satz
async function frei(ctx){const{B,say,ask,pause,tick,analyse}=ctx,zur=merke(ctx),my=tok,side=B.side,stapel=[{fen:B.game.fen(),last:B.last}];
 const key=f=>f.split(' ').slice(0,4).join(' ');linie('Was wäre wenn? Zieh für eine Seite.');ask('Zieh einen Zug, für dich oder für deinen Gegner.','',null);
 try{for(;;){const top=stapel.at(-1),g=new Chess(top.fen);B.set(top.fen,{side,last:top.last});if(g.isGameOver()){say(g.isCheckmate()?'Matt.':'Die Partie ist zu Ende.','',null)}
   B.can=g.isGameOver()?null:g.turn();
   const r=await new Promise(res=>{B.onmove=m=>res({m});ctx.acts([stapel.length>1&&['Zug zurück',()=>res({zurueck:1})],['Zurück zur Lektion',()=>res({ende:1}),1]].filter(Boolean))});if(my!=tok)return;
   if(r.ende)break;if(r.zurueck){stapel.pop();continue}
   const m=r.m,f=top.fen;B.can=null;ctx.acts([]);let loss,ant,cp;const bk=ctx.book?.[key(f)];
   if(m.san.endsWith('#')){say(`${nr(f,m.san)} ist matt.`,'good',de(m.san));stapel.push({fen:m.after,last:m});continue}
   if(bk?.[m.san]){const best=Math.max(...Object.values(bk).map(q=>q[0]));loss=best-bk[m.san][0];const d=new Chess(m.after);ant=(bk[m.san][1]||'').split(' ').filter(Boolean).map(s=>d.move(s).lan);cp=-bk[m.san][0]}
   if(!ant?.length){const[b]=await analyse(f,{ms:400}),[a]=await analyse(m.after,{ms:500});if(my!=tok)return;ant=a?.pv||[];cp=a?.cp??0;loss=(b?.cp??0)+cp}
   const urteil=loss<=40?'ein guter Zug':loss<=150?'ungenau':'ein Fehler',gw=ant.length?gn(m.after,ant,cp):{text:'',moves:[]};
   const s=`${nr(f,m.san)} ist ${urteil}.${gw.text?` Beste Antwort: ${gw.text}.`:''}`;say(s,loss>150?'trap':loss<=40?'good':'',`${de(m.san)}. ${loss<=40?'Das ist ein guter Zug':loss<=150?'Das ist ungenau':'Das ist ein Fehler'}.${gw.text?` Beste Antwort: ${sprich(gw.text)}.`:''}`);
   stapel.push({fen:m.after,last:m});const a=gw.moves[0];if(!a)continue;await pause(700);if(my!=tok)return;
   B.arrows([[a.from,a.to,GELB]]);await pause(700);if(my!=tok)return;B.set(a.after,{side,last:a});tick();stapel.push({fen:a.after,last:a})}
  ask('');zur();say('Zurück zur Lektion.','',null)}catch(e){if(my==tok)zur();throw e}}
