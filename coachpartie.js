// Coach-Partie (docs/vision-2500/PLAN.md, Abschnitt 21; TASKS.md, Abschnitt CO): Urteil über den eigenen Zug unter den
// Möglichkeiten statt richtig oder falsch. Reines Modul: kein DOM, kein Speicher, keine eigene Rechnung. Beschreibung und
// Schwellen: docs/coachpartie.md.
//
// Quellen in dieser Reihenfolge (CO.1):
//  baum    Repertoire-Bäume ({weiss, schwarz} aus baum.js, oder ein einzelner Baum): eigener Zug `e.m` und gleichwertige `e.ok`
//  wert    wert(fen) -> vorgerechnete Zeilen wie rechne (oder null), etwa aus einer Wertedatei
//  rechne  rechne(fen, {alle, multi}) -> [{cp, pv, depth?}] wie in widerlegung.js (Stockfish im Browser, drei Varianten)
//  warum   warum.json (optional): Grund für den besten Zug und Satz zum gespielten
//  unterschied (optional) unterschied(fen, zug, bester) -> Satz oder null (Spur ru, wenn vorhanden)
//  system  (optional) id aus systeme des Baums ('ital', 'caro' …): Zug des Repertoires ist der Zug in dieses System (e oder a)
import {Chess} from './chess.js';
import * as Bm from './baum.js';
import * as Wl from './widerlegung.js';
import * as Fr from './faustregeln.js';
import * as Bg from './begleiter.js';
import * as Vo from './vorrat.js';
import * as Ln from './lernen.js';
import {de as deStd} from './explain.js';
import {nameDe} from './vertiefung.js';
// warum.js erst bei Bedarf (nur mit quellen.warum): so lädt die App es nicht beim Start mit (TE.10); fehlt es offline, fehlen nur seine Gründe
let Wa=null;const waLaden=q=>q?.warum&&!Wa?import('./warum.js').then(m=>{Wa=m},()=>{}):null;
export const V=1;

// Schwellen an einer Stelle (Begründung in docs/coachpartie.md)
export const K={
 MULTI:3,            // PLAN 21: Rechnung im Browser mit drei Varianten
 GLEICH_CP:10,       // „gleich“: höchstens so viele Hundertstel hinter dem besten
 SPIELBAR_CP:40,     // „spielbar“: zweit- oder drittbeste Möglichkeit, höchstens so weit hinter dem besten, kein Materialverlust
 SPIELBAR_RANG:3,
 FEHLER_CP:150,      // ab hier „Fehler“ (wie `sf.fehler` in repertoire.json); darunter „ungenau“
 KAPPE_CP:1000,      // Werte über ±10 Bauern (und Matt) gelten als entschieden; dazwischen zählt kein Abstand
 AUTOPILOT_MIN:2,    // so viele verwandte Stellungen müssen denselben eigenen Zug haben, damit er „Zug des Systems“ heißt
 AUTOPILOT_NENNEN:3, // so viele dieser Stellungen nennt der Satz (die häufigsten Gegnerzüge zuerst, Reihenfolge des Baums)
};
export const STUFEN=['bester','gleich','spielbar','ungenau','fehler'];

// Feste Sätze. Ohne {…} sind sie fest und können aufgenommen werden (tools/stimme.mjs), mit {…} bleiben sie stumm.
export const FEST={
 bester:'Das ist der beste Zug.',
 haupt:'Das ist der Zug deines Repertoires.',
 gleich:'{zug} ist so gut wie {best}.',
 gleichBaum:'{zug} ist so gut wie der Zug deines Repertoires, {best}.',
 rang2:'Du hast die zweitbeste Möglichkeit gewählt.',
 rang3:'Du hast die drittbeste Möglichkeit gewählt.',
 rangWeiter:'Dein Zug ist nicht unter den drei besten, aber nah dran.',
 nochBesser:'Noch besser ist {best}.',
 gehtAuch:'Dein Zug geht auch.',
 ungenau:'{zug} ist ungenau. Besser ist {best}.',
 fehler:'{zug} ist ein Fehler. Richtig ist {best}.',
 autopilot:'Jetzt bist du in den Autopiloten gefallen.',
 autopilotWo:'Gegen {gegen} ist {zug} dein Zug, hier nicht.',
 repertoire:'Dein Repertoire spielt hier {haupt}.',
 klein:'Stockfish zieht {best} vor, um {cp} Bauern; der Unterschied ist klein.',
 ohneGrund:'Stockfish zieht {best} vor, um {cp} Bauern; einen einfachen Grund dafür gibt es hier nicht.',
 entschieden:'Stockfish zieht {best} vor; der Unterschied ist entscheidend.',
 offen:'Die Rechnung ist hier noch nicht fertig.',
};
export const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a.at(-1);
const kappe=cp=>Math.max(-K.KAPPE_CP,Math.min(K.KAPPE_CP,cp));
export const epd=fen=>fen.split(' ').slice(0,4).join(' ');

// ---------- Baum: Knoten zu einer Stellung (über den FEN-Schlüssel, also auch nach Zugumstellung und ab benannter Stellung)
const IDX=new WeakMap;
function index(B){let I=IDX.get(B);if(!I){I=new Map;for(const [id,p] of Bm.positionen(B))if(!I.has(epd(p.fen)))I.set(epd(p.fen),id);IDX.set(B,I)}return I}
// baum = {weiss, schwarz} oder ein Baum; gewählt wird der Baum der Seite am Zug -> {B, id, n} oder null
export function knoten(baum,fen){if(!baum)return null;const f=fen.split(' ')[1];
 const B=baum.K?baum:baum[f=='w'?'weiss':'schwarz'];if(!B?.K||B.seite!=f)return null;
 const id=index(B).get(epd(fen));return id==null?null:{B,id,n:B.K[id]}}

// Eigener Zug des Repertoires an Knoten n, im gewählten System: e, wenn er ins System führt, sonst der Zweig a, der hineinführt
// (an der Wurzel von Weiß: d4 Londoner, e4 Italienisch). Ohne System oder ohne passenden Zweig: e. -> {m, ok} oder null
export function eigenZug(B,n,system=null){const e=n?.e;if(!e)return null;const i=system==null?-1:(B.systeme||[]).findIndex(x=>x.id==system);
 if(i<0||B.K[e.n]?.s==i)return{m:e.m,ok:e.ok||[]};const a=(n.a||[]).find(x=>B.K[x.n]?.s==i);
 return a?{m:a.m,ok:[e.m,...(e.ok||[])].filter(x=>x!=a.m)}:{m:e.m,ok:e.ok||[]}}

// Zug des Systems aus den verwandten Stellungen: die anderen Antworten des Gegners auf denselben Zug (Geschwister im Baum).
// Der häufigste eigene Zug dort, wenn mindestens AUTOPILOT_MIN Geschwister ihn haben -> {zug, gegen:[SAN des Gegners]} oder null
export function systemZug(B,id){const P=Bm.positionen(B),p=P.get(id);if(p?.eltern==null)return null;const z=new Map;
 for(const k of B.K[p.eltern].g||[]){if(!k.n||k.n==id)continue;const e=B.K[k.n]?.e;if(!e)continue;const pk=P.get(k.n),san=pk?.pfad.at(-1);if(!san)continue;
  const m=Wl.zug(pk.fen,e.m);if(!m)continue;(z.get(m.san)||z.set(m.san,[]).get(m.san)).push(san)}
 let best=null;for(const [zug,gegen] of z)if(!best||gegen.length>best.gegen.length)best={zug,gegen};
 return best&&best.gegen.length>=K.AUTOPILOT_MIN?best:null}

// ---------- Werte: erst die vorgerechneten, dann die Rechnung im Browser
// Vorgerechnete Zeilen dürfen mehr als o.multi sein (Vorrat: alle eingeordneten Züge): verglichen wird unter den ersten o.multi, der Rest
// (rest) liefert nur den Wert eines Zugs außerhalb, ohne Rechnung
async function zeilen(q,fen,o){let L=null;try{const v=q.wert?.(fen);L=v&&Wl.lies(fen,v)}catch{}const n=o?.multi||K.MULTI;
 if(L)return{...L,z:L.z.slice(0,n),rest:L.z.slice(n),quelle:'wert'};if(!q.rechne)return null;
 let r;try{r=await q.rechne(fen,o)}catch{return null}const w=Wl.lies(fen,r);return w&&{...w,quelle:'rechnung'}}
// Wert des gespielten Zugs, wenn er nicht unter den Varianten ist: Stellung danach rechnen, Wert umdrehen
async function nachher(q,m){const c=new Chess(m.after);
 if(c.isCheckmate())return{uci:Wl.uci(m),san:m.san,cp:1e4,pv:[Wl.uci(m)]};if(c.isGameOver())return{uci:Wl.uci(m),san:m.san,cp:0,pv:[Wl.uci(m)]};
 const w=await zeilen(q,m.after,{alle:false,multi:1});const b=w?.z[0];return b?{uci:Wl.uci(m),san:m.san,cp:-b.cp,pv:[Wl.uci(m),...b.pv]}:null}

// Stufe aus Werten. rang = Platz unter den Varianten (null = nicht darunter), d = Abstand in cp (gekappt), n = Materialbilanz auf dem
// eigenen Weg aus Sicht des Ziehenden (vorschau, wie widerlegung.js urteilVon)
export function stufeVon(rang,d,n){if(rang==1)return'bester';if(d<=K.GLEICH_CP)return'gleich';
 // außerhalb der drei Varianten (rang null) ist der Zug höchstens viertbeste; liegt er so nah, heißt er auch spielbar
 if((rang==null||rang<=K.SPIELBAR_RANG)&&d<=K.SPIELBAR_CP&&!(n<0))return'spielbar';
 return d<K.FEHLER_CP?'ungenau':'fehler'}

// Weg des Gegners nach dem eigenen Zug entlang der Zeile, die die Rechnung schon geliefert hat (kein weiterer Aufruf). Ein Grund nur,
// wenn er mit Matt endet oder mit einem Gewinn, den der nächste Zug der Zeile nicht zurückschlägt; endet die Zeile mitten im Tausch
// oder nach max Halbzügen ohne solchen Gewinn -> null. nach = Stellung nach dem eigenen Zug, pv = Zeile ab dem Gegnerzug (UCI)
export function weg(nach,pv,max=Wl.K.WEG_MAX){const c=new Chess(nach),a=c.turn(),S=[],n=Math.min(max,pv?.length||0);
 for(let i=0;i<n;i++){const seite=c.turn()==a?'a':'v';let m;try{m=c.move({from:pv[i].slice(0,2),to:pv[i].slice(2,4),promotion:pv[i][4]})}catch{return null}
  S.push({seite,umw:m.promotion});if(seite=='v')continue;
  const r=Wl.ergebnis(nach,c.fen(),a,S);if(r.art=='matt')return r;if(r.art=='nichts'||!(r.n>=1))continue;
  if(c.isGameOver())return r;if(i+1>=pv.length)return null;
  const z=Wl.zug(c.fen(),pv[i+1]);if(z&&!z.captured)return r}
 return null}

// ---------- Urteil
// Wie widerlegung.js WL.6 in zwei Teilen: urteilKurz steht nach höchstens zwei Aufrufen von rechne fest (Varianten vor dem Zug und,
// wenn der Zug nicht darunter ist, die Stellung danach), ohne Folge; urteilMehr rechnet bei ungenau und Fehler die Folge auf Abruf.
// fen = Stellung vor dem Zug, zug = SAN oder UCI, quellen siehe oben. ->
// {fen, zug, uci, stufe, rang, abstand (cp, gekappt)|null, bester (SAN), haupt (SAN des Repertoires)|null, quelle:'baum'|'wert'|'rechnung',
//  cp, bestCp, autopilot:{zug, gegen}|null, plan:{zug, gegen}|null (CO.11: Zug des Systems, der nichts verliert, freie Partie), abwaegen (abwaegung)|null, weg (Ergebnis entlang der Zeile, siehe weg)|null, folge (widerlegung.js)|null,
//  mehr (urteilMehr hat noch etwas zu rechnen), gruende:[{art, text}], satz, fertig; nach urteilMehr dazu neu:[{art, text}]}
export async function urteilKurz(fen,zug,quellen={}){const m=Wl.zug(fen,zug);if(!m)throw new Error('Zug nicht legal: '+zug);
 // soll(fen) -> {m, ok} (Fallen-Runde): der Zug der Übung geht dem Baum vor, der Zug des Baums zählt dann als gleich gut
 const q=quellen,u=Wl.uci(m),k=knoten(q.baum,fen),eb=k&&eigenZug(k.B,k.n,q.system),el=q.soll?.(fen)||null,
  e=el?{m:el.m,ok:[...(el.ok||[]),...(eb?[eb.m,...eb.ok]:[])]}:eb,haupt=e?Wl.zug(fen,e.m)?.san??null:null,
  ok=(e?.ok||[]).map(s=>Wl.zug(fen,s)?.san).filter(s=>s&&s!=haupt),
  hq=!haupt?null:el&&!(eb&&Wl.zug(fen,eb.m)?.san==haupt)?'linie':'baum';
 const o={fen,zug:m.san,uci:u,stufe:null,rang:null,abstand:null,bester:haupt,haupt,hauptQuelle:hq,quelle:null,cp:null,bestCp:null,autopilot:null,plan:null,abwaegen:null,weg:null,folge:null,mehr:false,gruende:[],satz:'',fertig:true};
 let ich=null;
 if(haupt&&(m.san==haupt||ok.includes(m.san))){o.quelle=hq;o.stufe=m.san==haupt?'bester':'gleich';o.rang=m.san==haupt?1:null;o.abstand=m.san==haupt?0:null}
 else{const w=await zeilen(q,fen,{alle:false,multi:K.MULTI});
  if(!w?.z.length){o.fertig=false;o.satz=FEST.offen;return o}
  o.quelle=w.quelle;
  const i=w.z.findIndex(x=>x.uci==u);ich=w.z[i];if(i<0){ich=w.rest?.find(x=>x.uci==u)||await nachher(q,m);if(!ich){o.fertig=false;o.satz=FEST.offen;return o}}
  const b=w.z[0];o.rang=i<0?null:i+1;o.cp=ich.cp;o.bestCp=b.cp;
  // gleich bewertete Züge vor dem gespielten zählen nicht als „besser“
  if(i>0&&ich.cp==b.cp)o.rang=1;
  o.abstand=Math.max(0,kappe(b.cp)-kappe(ich.cp));
  // jeder Vergleichssatz nennt den Zug, an dem Rang und Abstand gemessen sind; der Zug des Repertoires steht in haupt
  o.bester=o.rang==1?m.san:b.san;
  o.stufe=stufeVon(o.rang,o.abstand,Wl.vorschau(fen,ich.pv,Wl.K.WEG_MAX).n)}
 // Autopilot: der gespielte Zug ist der Zug des Systems aus den verwandten Stellungen, hier aber schlechter als der Zug des Baums.
 // CO.11 (PLAN 23.4): verliert er nichts (höchstens PLAN_MAX_CP, kein Material, kein Matt), heißt er in der freien Partie weder ungenau noch
 // „nicht unter den drei besten“ (auch als spielbar nicht). In einer Übung (soll: Fallen-Runde, Lektion) bleibt es der Autopilot: dort ist
 // genau dieser Zug oft die Lehre (London 5: Sf3 statt Sc3)
 if(k&&haupt&&m.san!=haupt&&['spielbar','ungenau','fehler'].includes(o.stufe)){const s=systemZug(k.B,k.id);
  if(s&&s.zug==m.san){if(!q.soll&&o.abstand<=K.PLAN_MAX_CP&&!(Wl.vorschau(fen,ich.pv,Wl.K.WEG_MAX).n<0)){o.stufe='spielbar';o.plan=s}else if(o.stufe!='spielbar')o.autopilot=s}}
 // CO.11: Planzug und stärkerer Zug nebeneinander (beide richtig), wenn einer von beiden gespielt ist
 const ab=eb?abwaegung(fen,q,Wl.zug(fen,eb.m)?.san):null;if(ab&&(m.san==ab.plan||m.san==ab.stark))o.abwaegen=ab;
 const schlecht=['ungenau','fehler'].includes(o.stufe);
 if(schlecht){o.weg=ich?weg(m.after,ich.pv.slice(1)):null;o.mehr=!!rechneVon(q)}
 await waLaden(q);o.gruende=gruende(o,q);o.satz=satz(o);return o}
// für widerlegung.js: vorgerechnete Zeilen zuerst; alle=true (eine Zeile je legalem Zug) kann der Vorrat nicht, das rechnet der Browser
const rechneVon=q=>{const r=q.rechne,w=q.wert;if(!w)return r||null;
 return(f,o={})=>{if(!o.alle||!r){let v=null;try{v=w(f);if(!Wl.lies(f,v))v=null}catch{v=null}if(v||!r)return v}return r(f,o)}};
// Rest auf Abruf: bei ungenau und Fehler die Folge, was der Gegner jetzt tut (widerlegung.js); Gründe und Satz neu, Stufe bleibt.
// neu = Gründe, die die Kurzfassung noch nicht gesagt hat: der Ablauf sagt beim Zeigen der Folge nur sie, nie den Satz noch einmal.
export async function urteilMehr(o,quellen={}){if(!o.mehr)return o;const r={...o,mehr:false};
 try{r.folge=await Wl.widerlegung(o.fen,o.zug,rechneVon(quellen));if(!r.folge.fertig)r.fertig=false}catch{r.folge=null}
 await waLaden(quellen);r.gruende=gruende(r,quellen);r.satz=satz(r);const alt=new Set(o.gruende.map(g=>g.text));r.neu=r.gruende.filter(g=>!alt.has(g.text));return r}
// Alles auf einmal (Werkzeug, Tests): urteilKurz, dann urteilMehr.
export async function urteil(fen,zug,quellen={}){return urteilMehr(await urteilKurz(fen,zug,quellen),quellen)}

// ---------- Gründe aus den vorhandenen Bausteinen
// Die Folge ist nur dann ein Grund, wenn sie mit Matt oder einem gesicherten Gewinn endet. Bei stillen Zügen bricht sie nach
// FOLGE_MAX Halbzügen ab (ende 'max'), oft mitten in einem Tausch; deren Material ist kein Grund.
const FOLGE_ENDE=['gewinn','matt'];
function gruende(o,q){const G=[],x=Wa?.eintrag(q.warum,o.fen,o.zug)??null,y=o.bester&&o.bester!=o.zug?Wa?.eintrag(q.warum,o.fen,o.bester)??null:null;
 // CO.9 (a): auch der richtige Zug bekommt einen Grund – Notiz der Übung (Lektion, Folge), Warum, sonst was der Zug auf dem Brett tut
 // CO.11: in einer Abwägung zuerst, was der Planzug zum Plan beiträgt bzw. was der stärkere Zug sofort bringt
 const ab=o.abwaegen?.text;if(ab)G.push({art:'plan',text:o.zug==o.abwaegen.plan?ab.beitrag:ab.bringt});
 if(o.stufe=='bester'||o.stufe=='gleich'){const n=q.notiz?.(o.fen,o.zug);if(n)G.push({art:'notiz',text:n});if(x?.warum&&x.warum!=n)G.push({art:'warum',text:x.warum});
  if(!G.length){const t=zugSatz(o.fen,o.zug);if(t)G.push({art:'zug',text:t})}return G}
 const nicht=y?.nicht?.find(n=>n.m==o.zug)?.s;if(nicht)G.push({art:'warum',text:nicht});
 // vor urteilMehr (oder wenn die Folge nicht zu rechnen war) zählt der Weg entlang der schon gelieferten Zeile
 // (trägt die Folge nicht, bleibt der Weg Grund: was die Kurzfassung gesagt hat, nimmt urteilMehr nicht zurück)
 if(o.folge&&FOLGE_ENDE.includes(o.folge.ende)&&o.folge.ergebnis.art!='nichts')G.push({art:'folge',text:o.folge.ergebnis.satz});
 else if(o.weg)G.push({art:'folge',quelle:'weg',text:o.weg.satz});
 if(o.stufe!='spielbar')for(const r of Fr.erkenne(o.fen,o.zug))if(Fr.REGEL[r.id]?.art=='warnung')G.push({art:'faustregel',id:r.id,text:Fr.REGEL[r.id].regel});
 const un=q.unterschied?.(o.fen,o.zug,o.bester);if(un)G.push({art:'unterschied',text:un});
 if(y?.warum)G.push({art:'warum',text:y.warum});
 // ehrlich: kein einfacher Grund, nur der Abstand aus der Rechnung; steht die Folge noch aus (mehr), sagt das erst urteilMehr
 // der Planzug (CO.11) nennt den Abstand schon im zweiten Satz
 if(!G.length&&!o.mehr&&!o.plan&&o.abstand!=null&&o.bester){const t=o.abstand>=K.KAPPE_CP?FEST.entschieden:o.abstand<=K.SPIELBAR_CP?FEST.klein:FEST.ohneGrund;
  G.push({art:'abstand',text:fuell(t,{best:o.bester,cp:Wl.bauern(o.abstand)})})}
 return G}

// ---------- CO.9: was ein Zug auf dem Brett tut (Rückfall, wenn Lektion, Folge und Warum nichts sagen)
Object.assign(FEST,{
 droht:'{zug} droht {z}.',
 uebersieht:'{zug} übersieht {z}.',
 uebersiehtDrohung:'{zug} übersieht die Drohung {z}.',
 falleWar:'Die Falle war {zug}.',
 abwGrund:'Zug {nr}, {zug}: {was}; richtig war {best}.',
 abwUngenau:'Zug {nr}: {zug} war ungenau, richtig war {best}.',
 abwFehler:'Zug {nr}: {zug} war ein Fehler, richtig war {best}.',
 abwSpielbar:'Zug {nr}: {zug} geht auch, besser ist {best}.',
 abwGleich:'Zug {nr}: {zug} ist so gut wie {best}.',
});
// Eigener Zug: Bausteine (Schach, Schlag, Angriff, Fesselung …) als Satz, sonst der stille Satz (deckt, rettet, bereitet vor) -> Text oder null
export function zugSatz(fen,san){const m=Wl.zug(fen,san);if(!m)return null;const b=Wl.bausteine(fen,m.san,null,false);
 return b.length?Wl.satz({fen,san:m.san,b}):Wl.stillSatz(fen,m.san)}
// Drohung nach einem Zug (Stellung nach, der Gegner des Ziehenden ist am Zug): was der Ziehende als Nächstes spielte, wenn die andere
// Seite nichts täte – Matt, Schlag auf eine hängende Einheit (mit Schach vor ohne; bei gleichem Gewinn mit der billigeren Figur:
// …Sxe5 statt …Dxe5, wenn e5 einmal gedeckt ist), sonst null. -> SAN oder null
export function drohung(nach){const n=Bg.nullzug(nach);if(!n)return null;let best=null,bw=0;
 for(const d of new Chess(n).moves({verbose:true})){const w=d.san.endsWith('#')?99:d.captured&&Wl.haengt(n,d)?Bg.WERT[d.captured]+(d.san.endsWith('+')?.5:0)-Bg.WERT[d.piece]/100:0;
  if(w>bw){bw=w;best=d.san}}
 return best}
// Absicht eines Gegnerzugs (fen = Stellung davor): die Drohung, sonst die Bausteine des Zugs -> Text oder null. Nennt nie den eigenen Zug.
export function gegnerSatz(fen,san){const m=Wl.zug(fen,san);if(!m)return null;const d=drohung(m.after),schwarz=m.color=='b';
 if(d)return fuell(FEST.droht,{zug:m.san,z:(schwarz?'…':'')+d});const b=Wl.bausteine(fen,m.san,null,false);return b.length?Wl.satz({fen,san:m.san,b}):null}
// Notizen zu Gegnerzügen aus Lektion und Folge verraten oft, dass eine Falle kommt („stellt dabei eine Falle“, „Musst du wirklich weg?“):
// der Coach stellt die Falle, er kündigt sie nicht an (PLAN 21.5). Solche Sätze fallen weg, der Rest bleibt.
const VERRAET=/\?|Falle|Achtung|Moment|Autopilot|deine Hand|Halt/;
export const ohneAnkuendigung=t=>(t||'').match(/[^.!?]+(?:[.!?]+|$)/g)?.map(x=>x.trim()).filter(x=>!VERRAET.test(x)).join(' ')||null;

// ---------- Der Satz des Coachs: Rang, Grund, Urteil (PLAN 21.1)
// bekannt = Gründe, die schon gesagt sind (CO.9: bei Wiederholung kurz); gilt nur für gute Züge, nach einem Fehler alles
// Züge des Gegners in den verwandten Stellungen (Autopilot, CO.11); Züge von Schwarz mit „…“
const gegenVon=(fen,x)=>{const p=fen.split(' ')[1]=='w'?'…':'';return liste(x.gegen.slice(0,K.AUTOPILOT_NENNEN).map(s=>p+s))},gegenListe=o=>gegenVon(o.fen,o.autopilot||o.plan);
export function satz(o,bekannt=null){const t=[],v={zug:o.zug,best:o.bester},gut=o.stufe=='bester'||o.stufe=='gleich';
 // CO.11 (PLAN 23.5): der Plan steht im ersten Satz, der stärkere Zug im zweiten, die Zahl höchstens dort
 const A=o.abwaegen,amPlan=A&&o.zug==A.plan;
 if(amPlan)t.push(FEST.plan,A.text?.mehr??fuell(FEST.planMehr,{zug:A.stark,cp:Wl.bauern(A.abstand)}));
 // Zug des Systems aus den verwandten Stellungen: wo er dein Zug ist und was das Repertoire hier spielt, dann der Abstand (nicht „Plan“: das
 // Repertoire spielt hier anderes)
 else if(o.plan){t.push(fuell(FEST.systemWo,{zug:o.zug,haupt:o.haupt,gegen:gegenListe(o)}));
  t.push(o.bester==o.haupt?fuell(FEST.systemMehr,{haupt:o.haupt,cp:Wl.bauern(o.abstand)}):fuell(FEST.planMehr,{zug:o.bester,cp:Wl.bauern(o.abstand)}))}
 else if(o.stufe=='bester')t.push(o.quelle=='baum'?FEST.haupt:o.quelle=='linie'?FEST.linie:FEST.bester);
 else if(o.stufe=='gleich')t.push(fuell(o.quelle=='baum'?FEST.gleichBaum:o.quelle=='linie'?FEST.gleichLinie:FEST.gleich,v));
 // spielbar: nennt der Abstand den besseren Zug schon („Stockfish zieht … vor, um … Bauern“), fehlt „Noch besser ist …“ – sonst stünde er
 // doppelt da, und der Satz vor der Wahl wäre zu lang für die Handybreite (CO.7)
 else if(o.stufe=='spielbar'){t.push(o.rang==3?FEST.rang3:o.rang==2?FEST.rang2:FEST.rangWeiter);if(!o.gruende.some(g=>g.art=='abstand'))t.push(fuell(FEST.nochBesser,v))}
 else if(o.stufe){if(o.autopilot)t.push(FEST.autopilot,fuell(FEST.autopilotWo,{zug:o.zug,gegen:gegenListe(o)}));
  t.push(fuell(o.stufe=='fehler'?FEST.fehler:FEST.ungenau,v))}
 if(A&&!amPlan)t.push(fuell(FEST.planStark,{plan:A.plan}));
 else if(!o.plan&&o.quelle!='baum'&&o.quelle!='linie'&&o.haupt&&o.haupt!=o.zug&&o.haupt!=o.bester)t.push(fuell(o.hauptQuelle=='linie'?FEST.linieHier:FEST.repertoire,{haupt:o.haupt}));
 // CO.10 (e): bei gleich nennt der Satz den Zug zuletzt („Sf3 ist so gut wie …“), dann fällt der vorangestellte Zug eines Grundes weg („Sf3. Du
 // entwickelst …“); bei ungenau und Fehler steht zuletzt der richtige Zug, da bleibt er stehen
 const nennt=o.stufe=='gleich',ohneZug=x=>nennt&&x.startsWith(o.zug+'. ')?x.slice(o.zug.length+2):x;
 for(const g of o.gruende){const x=ohneZug(g.text);if(!t.includes(x)&&!(gut&&bekannt?.has(g.text)))t.push(x)}
 if(o.stufe=='spielbar'&&!o.plan)t.push(FEST.gehtAuch);
 if(!o.fertig)t.push(FEST.offen);
 return t.join(' ')}

// ---------- CO.11 Plan und Engine abwägen (PLAN 23): Gelernt wird der Zug, der zum Plan passt; ist ein anderer deutlich stärker, stehen
// beide nebeneinander, und der Coach lehrt, woran man erkennt, dass sich das Abweichen lohnt. Beide Züge sind richtig.
Object.assign(K,{
 ABWAEG_CP:40,    // Abwägen, wenn ein anderer Zug mindestens so viele Hundertstel stärker ist als der Planzug (TASKS CO.11)
 PLAN_MAX_CP:100, // PLAN 23.4: bis hierher (etwa ein Bauer, kein Material, kein Matt) bleibt ein Zug des Systems Planzug; darüber Autopilot
 ABWAEG_HALB:6,   // so viele Halbzüge der Folge nach dem stärkeren Zug (drei bis sechs) ohne Eintrag in ABWAEGEN
});
Object.assign(FEST,{
 plan:'Das ist dein Plan.',
 systemWo:'Gegen {gegen} ist {zug} dein Zug; hier spielt dein Repertoire {haupt}.',
 systemMehr:'{haupt} ist hier etwa {cp} Bauern stärker.',
 planMehr:'Stockfish sieht noch mehr in {zug}, etwa {cp} Bauern.',
 planStark:'Dein Plan ist {plan}. Beide Züge sind richtig.',
 abwFrage:'Woran erkennst du, dass sich das Abweichen hier lohnt?',
});
// Texte je Stellung (EPD), am Brett geprüft (tests/coachpartie-abwaegen.test.mjs). plan = Zug des Repertoires, stark = bester Zug des Vorrats,
// abstand und folge (SAN nach stark, Anfang der Vorratsfolge) gelten ohne geladenen Vorrat. aufbau = was der eigene Aufbau will, gegner = was der
// Aufbau des Gegners will, beitrag = was der Planzug dazu beiträgt, mehr = zweiter Satz nach „Das ist dein Plan.“, bringt = was stark sofort
// bringt, koennen = was man danach können muss, antworten[0] = das Merkmal am Brett (die Reihenfolge mischt der Ablauf), grund = ein Satz.
// Aufgenommen sind die Pilotstellungen und alle Stellungen aus docs/vorrat-abweichungen.md mit mindestens 40 Hundertstel und Partien in human.json.
const ITAL_AUFBAU='Dein Aufbau ist ruhig: c3 und d3, dann rochieren; der Läufer c4 zielt auf f7.';
const LONDON_AUFBAU='Dein Aufbau steht fest: Bf4, e3, c3, Nf3, dann Nbd2 und Bd3.';
export const ABWAEGEN={
 // 1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.c3 Bg4
 'r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2P2N2/PP1P1PPP/RNBQK2R w KQkq -':{plan:'d3',stark:'Qb3',abstand:71,folge:['Na5','Bxf7+','Ke7','Qa3','Kxf7','Qxa5'],
  aufbau:ITAL_AUFBAU,gegner:'Schwarz fesselt mit Bg4 den Springer f3 an die Dame.',
  beitrag:'d3 deckt den Bauern e4 und öffnet dem Läufer c1 den Weg.',
  mehr:'Stockfish sieht noch mehr in Qb3, weil die Dame b7 angreift und zusammen mit dem Läufer f7.',
  bringt:'Qb3 greift sofort zwei Bauern an: b7 und, mit dem Läufer c4, f7.',
  koennen:'Danach musst du wissen: Nach Na5 schlägst du auf f7 mit Schach und holst mit Qa3 den Springer a5.',
  antworten:['Der Läufer ist von c8 weg: b7 ist ungedeckt, und f7 deckt nur der König.','Die Dame auf b3 kann nicht angegriffen werden.','Weiß hat schon mehr Figuren entwickelt.'],
  grund:'Das Abweichen lohnt sich, weil Bg4 den Bauern b7 ohne Schutz lässt und f7 nur vom König gedeckt ist.'},
 // 1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.c3 Nf6
 'r1bqkb1r/ppp2ppp/2np1n2/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -':{plan:'d3',stark:'Ng5',abstand:57,folge:['d5','exd5','Na5','Qa4+','Nd7','Nxf7'],
  aufbau:ITAL_AUFBAU,gegner:'Schwarz greift mit Nf6 den Bauern e4 an.',
  beitrag:'d3 deckt den Bauern e4 und öffnet dem Läufer c1 den Weg.',
  mehr:'Stockfish sieht noch mehr in Ng5, weil Springer und Läufer f7 zu zweit angreifen.',
  bringt:'Ng5 greift f7 sofort zum zweiten Mal an; gedeckt ist f7 nur vom König.',
  koennen:'Danach musst du wissen: Nach d5 schlägst du auf d5, nach Na5 gibst du Schach auf a4, und nach Nd7 schlägt der Springer auf f7.',
  antworten:['Springer und Läufer greifen f7 zu zweit an, gedeckt ist f7 nur vom König.','Der Springer auf g5 kann nicht vertrieben werden.','Schwarz kann den Bauern e4 nicht schlagen.'],
  grund:'Das Abweichen lohnt sich, weil f7 nur vom König gedeckt ist und Springer und Läufer es zu zweit angreifen.'},
 // 1.d4 d5 2.Bf4 Nf6 3.e3 Bf5 4.Nf3 e6 5.c3 c5
 'rn1qkb1r/pp3ppp/4pn2/2pp1b2/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -':{plan:'Nbd2',stark:'Bxb8',abstand:45,folge:['Qxb8','Qa4+','Kd8','Ne5'],
  aufbau:LONDON_AUFBAU,gegner:'Schwarz hat den Läufer vor e6 nach f5 gebracht und greift mit c5 das Zentrum an.',
  beitrag:'Nbd2 entwickelt den letzten Springer und deckt die Felder c4 und e4.',
  mehr:'Stockfish sieht noch mehr in Bxb8, weil danach das Schach auf a4 kommt.',
  bringt:'Bxb8 tauscht den Springer, der das Schach auf a4 mit Nbd7 abwehren könnte.',
  koennen:'Danach musst du wissen: Nach Qxb8 folgt Qa4+, und nach Kd8 kommt Ne5.',
  antworten:['Die Diagonale von a4 zum König e8 ist frei.','Der Läufer f4 ist angegriffen.','Der Springer b8 ist ungedeckt.'],
  grund:'Das Abweichen lohnt sich, weil die Diagonale von a4 zum König frei ist und der Springer b8, der das Schach mit Nbd7 abwehren würde, dann weg ist.'},
 // 1.d4 d5 2.Bf4 Nf6 3.e3 Bf5 4.Nf3 h6
 'rn1qkb1r/ppp1ppp1/5n1p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -':{plan:'Nbd2',stark:'c4',abstand:40,folge:['e6','Qb3','Nbd7','Nc3'],
  aufbau:LONDON_AUFBAU,gegner:'Schwarz hat den Läufer nach f5 gebracht und ihm mit h6 das Feld h7 zum Rückzug frei gemacht.',
  beitrag:'Nbd2 entwickelt den Springer und deckt die Felder c4 und e4.',
  mehr:'Stockfish sieht noch mehr in c4, weil danach die Dame von b3 den Bauern b7 angreift.',
  bringt:'c4 greift sofort d5 an und macht der Dame den Weg nach b3 frei.',
  koennen:'Danach musst du wissen: Nach e6 kommt Qb3, und Nc3 bringt den nächsten Angreifer gegen d5.',
  antworten:['Der Läufer ist von c8 weg: b7 ist ungedeckt.','Der Bauer d5 ist ungedeckt.','Schwarz hat den Bauern e6 schon gezogen.'],
  grund:'Das Abweichen lohnt sich, weil Bf5 den Bauern b7 ohne Schutz lässt: Nach c4 greift die Dame von b3 aus b7 an.'},
};
// feste Sätze der Tafel für die Vertonung (tools/stimme.mjs: eine Zeile, siehe Beiblatt wiring)
export const abwaegenTexte=()=>[...new Set(Object.values(ABWAEGEN).flatMap(T=>[T.aufbau,T.gegner,T.beitrag,T.mehr,T.bringt,T.koennen,T.grund,...T.antworten]))];
// Zug des eigenen Systems an fen, der nichts verliert (PLAN 23.4: abstand höchstens PLAN_MAX_CP, auf der Zeile pv [UCI ab san] kein Material):
// Karten und „Warum?“ nennen ihn nie ungenau oder „nicht unter den besten“. -> 'baum' (Zug des Baums oder ein gleich guter dort) | 'system'
// (systemZug: dein Zug in den verwandten Stellungen) | null
export function planZug(baum,fen,san,{abstand=null,pv=null,system=null}={}){const k=knoten(baum,fen);if(!k)return null;
 if(abstand==null||abstand>K.PLAN_MAX_CP||(pv&&Wl.vorschau(fen,pv,Wl.K.WEG_MAX).n<0))return null;
 const e=eigenZug(k.B,k.n,system);if(e&&[e.m,...e.ok].some(x=>Wl.zug(fen,x)?.san==san))return'baum';
 return systemZug(k.B,k.id)?.zug==san?'system':null}
// Abwägung an fen: plan = Zug des Plans (SAN; ohne: Zug des Baums im System q.system). Mit vorgerechneten Werten (q.wert, Vorrat) entscheiden
// die Werte: der beste Zug ist mindestens ABWAEG_CP stärker, der Planzug verliert höchstens PLAN_MAX_CP und kein Material; ohne Werte gilt
// ABWAEGEN. Keine Rechnung im Browser. -> {fen, plan, stark, abstand, tiefe|null, folge:[SAN nach stark], text (Eintrag in ABWAEGEN)|null} oder null
export function abwaegung(fen,q={},plan=null){const T0=ABWAEGEN[epd(fen)]??null;
 if(!plan){const k=knoten(q.baum,fen),e=k&&eigenZug(k.B,k.n,q.system);plan=e?Wl.zug(fen,e.m)?.san??null:null}
 if(!plan)return null;
 let L=null;try{const v=q.wert?.(fen);L=v&&Wl.lies(fen,v)}catch{}
 let stark,abstand,folge,tiefe=null;
 if(L?.z.length){const b=L.z[0],p=L.z.find(x=>x.san==plan);if(!p||b.san==plan)return null;abstand=Math.max(0,kappe(b.cp)-kappe(p.cp));
  if(abstand<K.ABWAEG_CP||abstand>K.PLAN_MAX_CP||Wl.vorschau(fen,p.pv,Wl.K.WEG_MAX).n<0)return null;
  stark=b.san;tiefe=L.t??null;folge=sans(fen,b.pv,1+K.ABWAEG_HALB).slice(1)}
 else if(T0?.plan==plan)({stark,abstand,folge}=T0);
 else return null;
 const text=T0&&T0.plan==plan&&T0.stark==stark?T0:null;
 return{fen,plan,stark,abstand,tiefe,folge:text?.folge??folge,text}}

// ---------- Die Runde (CO.2): reiner Zustand. Der Ablauf auf dem Bildschirm steht in coachpartie-lauf.js.
// Schwellen der Runde (Begründung in docs/coachpartie.md)
Object.assign(K,{
 ENDE_VON:12,ENDE_BIS:15, // Ende nach Zug 12 bis 15, je Runde per Zufall: danach ist die Eröffnung gespielt
 ENTSCHIEDEN_CP:300,      // ab drei Bauern (eine Figur) ist die Stellung entschieden
 VERSUCHE:2,              // nach so vielen Fehlversuchen an einer Stelle zeigt der Coach den Zug
 SELTEN:.02,              // „Ungesehenes zuerst“ nur unter Zügen ab diesem Anteil (wie der Vorrat: Gegnerzüge ab 2 %)
 MENSCH_MIN:.02,          // aus human.json nur Züge ab diesem Anteil (gibt es keinen, der häufigste)
 BUCH_CP:30,              // aus book.json die Züge höchstens so weit hinter dem besten, gleich gewichtet
});
Object.assign(FEST,{
 lageName:'Eröffnung: {name}.',
 lageZug:'Der Gegner spielt {zug}.',
 lageAbweichung:'Damit weicht der Gegner vom Plan deines Repertoires ab.', // k:'a' im Baum: nicht im Plan, kein Großmeisterzug, unter 30 %
 lageFehler:'Das ist ein Fehler des Gegners. Findest du die Strafe?',
 lageAussen:'Diese Stellung steht nicht mehr in deinem Repertoire.',
 lageZurueck:'Die Stellung steht wieder in deinem Repertoire.',
 nochmal:'Nimm den Zug zurück und versuch es noch einmal.',
 zeigen:'Hier spielst du {best}.',
 endeZug:'Die Eröffnung ist gespielt. Hier endet die Runde.',
 endeEntschieden:'Die Stellung ist entschieden. Hier endet die Runde.',
 endeMatt:'Matt. Die Partie ist zu Ende.',
 endeRemis:'Remis. Die Partie ist zu Ende.',
 endeWunsch:'Du hast die Runde beendet.',
 endeOffen:'Hier kennt der Coach keinen Zug mehr. Die Runde endet.',
 treu:'Du bist die ganze Partie im Repertoire geblieben.',
 treuAussen:'Du hast keinen schwächeren Zug gespielt, auch außerhalb deines Repertoires.', // Urteile auch aus Vorrat oder Rechnung
 treuOffen:'Nicht jeder Zug ließ sich beurteilen; bei den anderen hast du keinen schwächeren Zug gespielt.', // ST.4: ein Urteil fehlt (Rechnung offen)
 karten:'Diese Stellungen kommen als Karten wieder.',
 nochEine:'Noch eine Runde mit anderer Variante?',
});
// Knöpfe der Wahl bei „spielbar“ (Beschriftung, nicht gesprochen)
export const WAHL={meine:'In meiner Variante weiter',haupt:'Zurück zur Hauptvariante'};
// CO.11: Wahl nach der Abwägung (Beschriftung, nicht gesprochen; Züge in SAN, der Ablauf wandelt sie)
export const WAHL_ABW={plan:'Mit {plan} weiter',stark:'Mit {stark} weiter'};
export const schluessel=(fen,san)=>epd(fen)+'|'+san;
// vor dem Zug nur, was die Stelle einordnet; Fallen-Notizen verraten oft die Lösung und kommen erst nach dem Zug (PLAN 21.5:
// der Coach stellt die Falle, er kündigt sie nicht an)
const HINWEIS=['uebergang','umstellung'],NACHHER=['falle','falle-gegen'];

// Knoten zu einer Stellung im Baum einer Farbe, gleich wer am Zug ist -> {B, id, n} oder null
function knotenBei(B,fen){if(!B?.K)return null;const id=index(B).get(epd(fen));return id==null?null:{B,id,n:B.K[id]}}
const systemIndex=(B,system)=>system==null?-1:(B.systeme||[]).findIndex(x=>x.id==system);

// Kandidaten für den Gegnerzug, erste Quelle mit Antwort: vorrat(fen) -> [{m|san, a}] (Spur vr, siehe vorratQuellen), Baum (g nach Anteil,
// ohne Linien, die du noch nicht kennst, im gewählten System), human.json (Anteil), book.json (nah am besten, gleich gewichtet).
// -> [{san, w, anteil, quelle, kante}] oder []
export function gegnerKandidaten(fen,q={},{farbe=null,system=null,mehr=false,luecken=false}={}){const E=epd(fen),san=z=>Wl.zug(fen,z)?.san;
 const v=q.vorrat?.(fen);if(v?.length){const o=v.map(x=>({san:san(x.san??x.m),anteil:x.a??x.anteil??null,quelle:'vorrat',kante:null})).filter(x=>x.san);
  if(o.length)return o.map(x=>({...x,w:Math.max(Bm.GEWICHT.min,x.anteil??.02)}))}
 const B=farbe&&q.baum?.[farbe],k=knotenBei(B,fen);
 if(k&&!k.n.e){let g=(k.n.g||[]).filter(x=>x.n&&(luecken||!B.K[x.n].lu));const i=systemIndex(B,system),im=g.filter(x=>B.K[x.n].s==i);if(i>=0&&im.length)g=im;
  const o=g.map(x=>{let w=Math.max(Bm.GEWICHT.min,x.a??.02);if(mehr&&(x.k=='a'||x.k=='f'))w*=Bm.GEWICHT.abweichung;return{san:san(x.m),w,anteil:x.a??null,quelle:'baum',kante:x}}).filter(x=>x.san);
  if(o.length)return o}
 const h=q.mensch?.[E]?.[1];if(h?.length){let o=h.filter(x=>x[1]>=K.MENSCH_MIN);if(!o.length)o=[h.reduce((a,b)=>b[1]>a[1]?b:a)];
  o=o.map(x=>({san:san(x[0]),w:x[1],anteil:x[1],quelle:'mensch',kante:null})).filter(x=>x.san);if(o.length)return o}
 const b=q.buch?.[E];if(b){const z=Object.entries(b),best=Math.max(...z.map(x=>x[1][0]));
  const o=z.filter(x=>x[1][0]>=best-K.BUCH_CP).map(x=>({san:san(x[0]),w:1,anteil:null,quelle:'buch',kante:null})).filter(x=>x.san);if(o.length)return o}
 // ohne Beleg aus Partien: der beste Zug des Vorrats (vorgerechnet, statt Stockfish im Browser)
 const vb=q.vorrat?.(fen,{bester:true});if(vb?.length){const o=vb.map(x=>({san:san(x.san??x.m),w:1,anteil:null,quelle:'vorrat',kante:null})).filter(x=>x.san);if(o.length)return o}
 return[]}
function ziehe(a,rng){let r=rng()*a.reduce((s,x)=>s+x.w,0);for(const x of a){r-=x.w;if(r<0)return x}return a.at(-1)}
// Gegnerzug: Ungesehenes zuerst (gesehen = Menge von schluessel(fen, SAN)), darunter nach Anteil gewichtet; ohne Kandidaten die
// Rechnung spiele(fen) -> SAN/UCI (Stockfish auf der gewählten Stufe). -> {san, quelle, anteil, kante, neu, schluessel} oder null
export async function gegnerZug(fen,q={},{rng=Math.random,gesehen=new Set,...o}={}){const a=gegnerKandidaten(fen,q,o);
 if(a.length){const neu=a.filter(x=>!gesehen.has(schluessel(fen,x.san))&&(x.anteil==null||x.anteil>=K.SELTEN)),x=ziehe(neu.length?neu:a,rng);
  return{san:x.san,quelle:x.quelle,anteil:x.anteil,kante:x.kante,neu:!gesehen.has(schluessel(fen,x.san)),schluessel:schluessel(fen,x.san)}}
 if(!q.spiele)return null;let z;try{z=await q.spiele(fen)}catch{return null}const m=z&&Wl.zug(fen,z);
 return m?{san:m.san,quelle:'rechnung',anteil:null,kante:null,neu:!gesehen.has(schluessel(fen,m.san)),schluessel:schluessel(fen,m.san)}:null}

// Wo man steht, vor dem eigenen Zug: Name (wenn er neu ist), letzter Zug des Gegners, was er ändert. Nennt nie den erwarteten Zug:
// ein Hinweis des Baums, der ihn (englisch oder deutsch) enthält, und die Hinweise zu Fehlern des Gegners („bestrafen: dxe5“) entfallen.
export function enthaelt(t,san,de=deStd){if(!san)return false;const w=new Set(t.split(/[\s.,;:!?()…\/–-]+/).map(x=>x.replace(/[+#]/g,'')));
 return[san,de(san)].some(s=>w.has(s.replace(/[+#]/g,'')))}
// CO.11 (d): was der Aufbau des Gegners will, für benannte Stellungen (der Ablauf fragt nur, wenn der Name neu ist). Quellen in dieser
// Reihenfolge: Tafel ABWAEGEN (gegner), Begleiter (gegnerplan; begleiter = begleiter.json oder Bg.begleiter), Sätze der Baum-Notizen
// (Plan und Übergang dieser Stellung; der Plan der Stellung davor sagt voraus, was der Gegner gleich spielt, und stimmt nach einem anderen
// Zug nicht), deren Gegenstand der Gegner ist und die keine Auswahl aufzählen („kann“, „drei Wege“). Ein Satz, der den erwarteten Zug
// nennt oder eine Falle ankündigt, zählt nicht. B = Baum der eigenen Farbe. CO.12: zuletzt absicht.json ({<EPD>: {t, s}}, geschrieben für
// benannte Stellungen, die keine der drei anderen Quellen abdeckt; der Test hält die Schlüssel frei von Überschneidung, darum ist die Stelle
// in der Reihenfolge gleichgültig, und was Tafel, Begleiter und Baum sagen, bleibt unverändert).
// -> {text, quelle:'tafel'|'begleiter'|'baum'|'absicht'} oder null
const AUSWAHL=/\bkann\b|\bWege?\b|Hauptwege|beachte/i,saetzeVon=t=>(t||'').split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/);
export function gegnerAufbau(fen,{B=null,begleiter=null,absicht=null,soll=null,de=deStd}={}){const E=epd(fen),geg=fen.split(' ')[1]=='w'?'Schwarz':'Weiß',
  ok=t=>!!t&&!enthaelt(t,soll,de)&&!VERRAET.test(t);
 const T=ABWAEGEN[E]?.gegner;if(ok(T))return{text:T,quelle:'tafel'};
 const g=(begleiter?.daten??begleiter)?.e?.[E]?.gegnerplan;if(ok(g))return{text:g,quelle:'begleiter'};
 const k=knotenBei(B,fen),gegen=new RegExp('^('+geg+'|Sein |Seine )');
 if(k)for(const t of [k.n.no?.p,k.n.u])for(const s of saetzeVon(t))if(gegen.test(s)&&!AUSWAHL.test(s)&&ok(s))return{text:s,quelle:'baum'};
 const a=absichtSatz(absicht,fen);return ok(a)?{text:a,quelle:'absicht'}:null}
// CO.12: der einzige Zugriff auf absicht.json. Jeder Satz spricht zu der Seite am Zug (der Gegner hat eben gezogen); seite = deine Farbe
// ('w'|'b'): ist die andere Seite am Zug (eben dein eigener Zug, etwa auf der Namenskarte), kein Satz
export const absichtSatz=(absicht,fen,seite=null)=>seite&&fen.split(' ')[1]!=seite?null:absicht?.[epd(fen)]?.t??null;
// CO.12: Sparring (baum.js) – an einer Stelle, an der du ziehst (x = Schritt 'du' aus sparring.schritt()), sagt der Coach, was der Aufbau des
// Gegners will, wenn der Name der Stellung neu ist (nameAlt = Name beim letzten eigenen Zug). gesagt = Texte, die dieser Lauf schon
// gezeigt hat: steht der Satz darin, kommt er nicht noch einmal. Nur Tafel und absicht.json: Begleiter und Notizen des Baums sagt das
// Sparring schon selbst (Begleiter nach dem Gegnerzug, Plan der Stellung nach deiner Antwort). -> {text, quelle} oder null
export function sparAufbau(B,x,{nameAlt=null,gesagt=new Set,absicht=null,begleiter=null}={}){if(!x?.name||x.name==nameAlt)return null;
 const ga=gegnerAufbau(x.fen,{B,begleiter,absicht,soll:x.soll});return ga&&(ga.quelle=='tafel'||ga.quelle=='absicht')&&![...gesagt].some(t=>t&&t.includes(ga.text))?ga:null}
// absicht = Satz zur Drohung oder Absicht des letzten Gegnerzugs (gegnerSatz oder Notiz der Übung); zusatz = weitere Texte zur Stelle (Hinweise des Baums, Begleiter): durch denselben Filter, jeder Text einmal
// aufbau = was der Aufbau des Gegners will (gegnerAufbau, nur an benannten Stellen); steht er schon in einem Hinweis, sagt ihn der Hinweis
export function lage({name=null,nameNeu=false,zug=null,absicht=null,aufbau=null,kante=null,imBaum=true,warImBaum=true,soll=null,zusatz=[]},de=deStd){const t=[];
 if(name&&nameNeu)t.push(fuell(FEST.lageName,{name}));if(zug)t.push(fuell(FEST.lageZug,{zug}));
 // CO.11 (d): der Aufbau des Gegners gleich hinter dem Zug, vor der Frage
 if(aufbau&&!enthaelt(aufbau,soll,de)&&![kante?.h,...zusatz].some(z=>z&&z!=aufbau&&z.includes(aufbau)))t.push(aufbau);
 // CO.9 (b): was der Gegnerzug will oder droht, gleich hinter dem Zug
 if(absicht&&absicht!=aufbau&&!enthaelt(absicht,soll,de))t.push(absicht);
 if(!imBaum&&warImBaum)t.push(FEST.lageAussen);else if(imBaum&&!warImBaum)t.push(FEST.lageZurueck);
 if(kante?.k=='f')t.push(FEST.lageFehler);else{if(kante?.k=='a')t.push(FEST.lageAbweichung);if(kante?.h&&!enthaelt(kante.h,soll,de))t.push(kante.h)}
 for(const z of zusatz)if(z&&!t.includes(z)&&!enthaelt(z,soll,de))t.push(z);
 return t}

// Beim Zeigen der Folge (ungenau, Fehler) nur das sagen, was die Kurzfassung noch nicht gesagt hat: m = urteilMehr(kurz). CO.9 (d): dazu,
// was der Zug übersehen hat – den ersten Zug des Gegners in der Folge, und war er schon vorher gedroht (drohung, s.offen), die Drohung.
// Die Schritte tragen ihren Satz (widerlegung.js), den der Ablauf beim Zug auf dem Brett sagt.
export const mehrSaetze=(m,drohung=null)=>{const S=m.folge?.schritte||[],a=S.find(x=>x.seite=='a'),
  z=a&&(m.folge.angreifer=='b'?'…':'')+a.san,u=!z?null:fuell(z==drohung?FEST.uebersiehtDrohung:FEST.uebersieht,{zug:m.zug,z});
 return{schritte:S,ergebnis:m.folge?.ergebnis||null,saetze:[...(m.neu||[]).map(g=>g.text),...(u?[u]:[])]}};

// Ein Satz je Abweichung im Abschluss (CO.9 e): Zug, was geschah (der erste Grund, der kein bloßer Abstand ist), was richtig war
export function abwSatz(a){const v={nr:a.nr,zug:a.zug,best:a.haupt??a.bester};
 if(a.stufe=='ungenau'||a.stufe=='fehler')return a.was?fuell(FEST.abwGrund,{...v,was:a.was.replace(/[.!]+$/,'')}):fuell(a.stufe=='fehler'?FEST.abwFehler:FEST.abwUngenau,v);
 return fuell(a.stufe=='spielbar'?FEST.abwSpielbar:FEST.abwGleich,v)}

// runde(start, quellen, optionen) -> Zustand s
//  start   {system} (Zug 1 eines Systems; Farbe aus dem Baum) oder {farbe, pfad:[SAN] | fen} (Lektion, Falle, benannte Stellung);
//          Fallen-Runde (CO.3): dazu linie:[SAN] ab der Grundstellung (beide Seiten, siehe varianten) und ok {epd: [SAN]}: solange
//          die Partie der Linie folgt, spielt der Coach ihre Züge (quelle 'falle') und der eigene Zug der Linie ist der Maßstab;
//          uebung: true (Zeile ohne Falle, CO.4): Wahl „Zurück zur Hauptvariante“ statt „Zurück zur Falle“, Abschluss ohne „Falle“;
//          notiz {schluessel(fen, SAN): Text} (CO.9: Grund des eigenen Zugs, Absicht des Gegnerzugs aus Lektion oder Folge),
//          war {fen (epd), san, text} (worin die Falle bestand; nach dem Bestehen gesagt, wenn die Runde an der Stelle vorbeikam)
//  quellen wie urteil (baum = {weiss, schwarz}, wert, rechne, warum …) und für den Gegner: vorrat, mensch (human.json), buch (book.json),
//          spiele(fen) -> Zug (Stockfish auf der Stufe), name(fen) -> Name außerhalb des Baums (openings.json),
//          begleite(farbe, sans) -> [{t}|Text] (Begleiter nach dem Gegnerzug; nur gegen den Coach, entscheidet der Aufrufer)
//  optionen rng, gesehen (Menge von schluessel), ende (Zugnummer; sonst 12 bis 15 per Zufall), mehr, luecken,
//          abwaegen (CO.11, nur die Coach-Partie: Planzug oder stärkerer Zug einer Abwägestellung mit Tafel -> aktion 'abwaegen')
// Ablauf: await s.schritt() -> {art:'gegner', san, fen, nach, quelle, anteil, neu} | {art:'du', fen, nr, lage:[Sätze], soll} |
//  {art:'ende', grund, text}; await s.antworte(san) -> {urteil (urteilKurz), aktion:'weiter'|'wahl'|'abwaegen'|'nochmal'|'zeigen', versuch, zug,
//  hinweise (Fallen-Notizen des Baums zur Stelle, erst wenn der Zug steht: weiter, zeigen, waehle)};
//  bei 'wahl' s.waehle('meine'|'haupt'), bei 'abwaegen' (dazu abwaegen = urteil.abwaegen) s.waehle('plan'|'stark'); s.mehr(urteil) rechnet die Folge auf Abruf; s.beende(); s.abschluss()
export function runde(start={},quellen={},{rng=Math.random,gesehen=new Set,ende=null,mehr=false,luecken=false,abwaegen=false}={}){
 const q=quellen,system=start.system??null,uebung=!!start.uebung;let farbe=start.farbe??null;
 if(!farbe&&system)farbe=['weiss','schwarz'].find(f=>q.baum?.[f]?.systeme?.some(x=>x.id==system))??null;
 if(!farbe)throw new Error('Farbe oder System fehlt');
 const B=q.baum?.[farbe],seite=farbe=='weiss'?'w':'b',c=new Chess(start.fen||undefined),vor=[];if(!start.fen)for(const z of start.pfad||[])vor.push(c.move(z).san);
 const linie=start.linie&&!start.fen?sanLinie(start.linie):null;
 if(linie&&vor.some((z,i)=>linie[i]!=z))throw new Error('Startweg weicht von der Linie ab');
 const s={farbe,system,seite,fen:c.fen(),vor,hist:[],zuege:[],gesehen:new Set(gesehen),neuGesehen:[],ende:null,endeZug:ende??K.ENDE_VON+Math.floor(rng()*(K.ENDE_BIS-K.ENDE_VON+1)),
  name:null,nameDe:null,imBaum:!!knotenBei(B,c.fen()),wert:null,offen:null,letzter:null,aufbauGesagt:new Set,lageGesagt:new Set,
  linie,aufLinie:!!linie,falle:linie?{gezeigt:false,ungeprueft:false,verlassen:false}:null};
 const ply=()=>vor.length+s.hist.length,linienZug=()=>s.aufLinie?linie[ply()]??null:null;
 const notiz=(f,san)=>start.notiz?.[schluessel(f,san)]??q.notiz?.(f,san)??null;
 const uq={...q,system,notiz,soll:linie?f=>{const z=linienZug();return z&&epd(f)==epd(s.fen)?{m:z,ok:start.ok?.[epd(f)]||[]}:null}:q.soll},nr=()=>+s.fen.split(' ')[5];
 const ziehen=(san,wer)=>{const ch=new Chess(s.fen),m=ch.move(san);if(s.aufLinie&&ply()<linie.length&&linie[ply()]!=m.san)s.aufLinie=false;s.hist.push({fen:s.fen,san:m.san,wer});s.fen=ch.fen();return m};
 const aus=(grund,text)=>{s.ende=grund;return{art:'ende',grund,text}};
 const sollAn=fen=>{const z=linienZug();if(z)return z;const k=knoten(q.baum,fen),e=k&&eigenZug(k.B,k.n,system);return e?Wl.zug(fen,e.m)?.san??null:null};
 s.schritt=async()=>{if(s.ende)return{art:'aus'};if(s.offen)throw new Error('Erst antworten oder wählen');
  const ch=new Chess(s.fen);
  if(ch.isCheckmate())return aus('matt',FEST.endeMatt);if(ch.isGameOver())return aus('remis',FEST.endeRemis);
  // dreimal dieselbe Stellung: ch kennt nur die FEN, nicht den Verlauf (CO.7: Caro-Kann lief viermal Sf1/Sg3 gegen Sf6/Sh5)
  if(s.hist.filter(h=>epd(h.fen)==epd(s.fen)).length>=2)return aus('remis',FEST.endeRemis);
  // Fallen-Runde: die Linie ist gespielt und der eigene Zug darauf steht (endet sie mit dem Gegner, nach der Antwort darauf)
  if(s.aufLinie&&ply()>=linie.length&&ch.turn()!=seite)return aus('falle',FEST.endeFalle);
  if(!s.aufLinie&&s.wert!=null&&Math.abs(s.wert)>=K.ENTSCHIEDEN_CP)return aus('entschieden',FEST.endeEntschieden);
  if(ch.turn()!=seite){const fen=s.fen,lz=linienZug(),g=lz?linienGegner(fen,lz,B,s.gesehen):await gegnerZug(fen,q,{rng,gesehen:s.gesehen,farbe,system,mehr,luecken});
   if(!g)return aus('offen',FEST.endeOffen);
   if(!s.gesehen.has(g.schluessel)){s.gesehen.add(g.schluessel);s.neuGesehen.push(g.schluessel)}
   ziehen(g.san,'gegner');s.letzter=g;return{art:'gegner',san:g.san,fen,nach:s.fen,quelle:g.quelle,anteil:g.anteil,neu:g.neu,kante:g.kante}}
  if(!s.aufLinie&&nr()>s.endeZug)return aus('zug',FEST.endeZug);
  const k=knotenBei(B,s.fen),imBaum=!!k,roh=k?Bm.positionen(B).get(k.id)?.name??null:q.name?.(s.fen)??null,name=nameDe(roh),soll=sollAn(s.fen);
  // was der Gegnerzug ändert: Hinweise des Baums zur Stelle (ohne den zum Gegnerfehler, den sagt lageFehler) und der Begleiter
  // (der geht den Weg ab Grundstellung: ohne ihn, also bei Start ab bloßer Stellung, schweigt er)
  const hw=k?Bm.hinweise(B,k.id):[],zusatz=[...hw.filter(h=>HINWEIS.includes(h.art)).map(h=>h.text),
   ...(start.fen?[]:q.begleite?.(farbe,[...vor,...s.hist.map(h=>h.san)])||[]).map(b=>b?.t??b).filter(t=>!s.aufbauGesagt.has(t))];
  // Fallen-Runde und Übung (start.linie): kein Satz zum Repertoire, „steht nicht mehr …“ verwirrt mitten in der Falle (co-co9ok)
  // CO.9 (b): Absicht des Gegnerzugs – Notiz der Übung ohne Ankündigung der Falle, sonst Drohung oder Bausteine; die Drohung merkt
  // sich die Stelle für den Fehler (d: „… übersieht …“)
  // CO.11 (d): an einer benannten Stelle (Name neu) dazu, was der Aufbau des Gegners will; er ersetzt die Bausteine des Zugs, nicht aber
  // eine Drohung oder die Notiz der Übung (eine Zeile mehr nur, wo etwas droht)
  // was zum Aufbau des Gegners einmal gesagt ist (Tafel, Begleiter, Baum), kommt in dieser Runde nicht wieder, auch wenn der Name wechselt
  // ST.3: der Aufbau des Gegners folgt dem rohen Namen (auch eine neue Untervariante wie „Steinitz Gegengambit“), die Ansage
  // „Eröffnung: …“ nur dem deutschen (Eröffnung und eine Variante), sonst stünde dieselbe Zeile zweimal da
  const nameNeu=!!roh&&roh!=s.name,ga0=nameNeu?gegnerAufbau(s.fen,{B,begleiter:q.begleiter,absicht:q.absicht,soll}):null,ga=ga0&&!s.aufbauGesagt.has(ga0.text)&&!s.lageGesagt.has(ga0.text)?ga0:null;
  const gv=s.letzter&&s.hist.at(-1),dr=gv?drohung(s.fen):null,nz=gv?ohneAnkuendigung(notiz(gv.fen,gv.san)):null,
   absicht=gv?nz??(ga&&!dr?null:gegnerSatz(gv.fen,gv.san)):null;
  const l=lage({name,nameNeu:!!name&&name!=s.nameDe,zug:s.letzter?.san??null,absicht,aufbau:ga?.text??null,kante:s.letzter?.kante??null,imBaum,warImBaum:start.linie?imBaum:s.imBaum,soll,zusatz});
  if(ga&&l.includes(ga.text))s.aufbauGesagt.add(ga.text);for(const z of zusatz)if(l.includes(z))s.lageGesagt.add(z);
  if(roh){s.name=roh;s.nameDe=name}s.imBaum=imBaum;s.letzter=null;
  s.offen={fen:s.fen,nr:nr(),ply:s.hist.length,soll,linie:linienZug(),lok:start.ok?.[epd(s.fen)]||[],versuche:[],urteil:null,wahl:null,gezeigt:false,gespielt:null,drohung:dr&&(seite=='w'?'…':'')+dr,
   hinweise:hw.filter(h=>NACHHER.includes(h.art)).map(h=>h.text)};
  // absicht: die Lage hat schon gesagt, was der letzte Gegnerzug will oder droht (die Abwägung sagt dann den Satz der Tafel zum Gegner nicht)
  return{art:'du',fen:s.fen,nr:nr(),lage:l,soll,absicht:!!absicht&&l.includes(absicht)}};
 const fertig=(san,wert)=>{const x=s.offen;ziehen(san,'ich');x.gespielt=Wl.zug(x.fen,san).san;s.wert=wert;s.zuege.push(x);s.offen=null};
 s.antworte=async san=>{const x=s.offen;if(!x||x.wahlUrteil&&!x.wahl)throw new Error('Kein Zug erwartet');
  const r=await urteilKurz(x.fen,san,uq);x.versuche.push({san:r.zug,stufe:r.stufe});if(!x.urteil)x.urteil=r;
  const best=x.linie??r.haupt??r.bester,wertVon=z=>z==r.zug?r.cp:z==r.bester&&r.bestCp!=null?r.bestCp:null;
  // Fallen-Runde: ein anderer brauchbarer Zug als der der Linie verlässt die Falle; die Wahl lässt zurück (keine Sackgasse).
  // Ohne Urteil (keine Werte) zählt ein anderer Zug nie als bestanden: die Runde geht ohne Linie weiter
  // die Antwort auf den letzten Gegnerzug der Linie misst sich am Baum oder an der Rechnung; ohne Urteil zählt sie nicht
  if(s.aufLinie&&!x.linie&&!r.stufe)s.falle.ungeprueft=true;
  if(x.linie&&r.zug!=x.linie){if(!r.stufe){s.falle.ungeprueft=true;s.aufLinie=false}
   else if(!['ungenau','fehler'].includes(r.stufe)){x.wahlUrteil=r;x.zurueck=x.linie;return{urteil:r,aktion:'wahl',falle:!uebung,versuch:x.versuche.length,zug:x.linie}}}
  // CO.11: Planzug oder stärkerer Zug, beide richtig; erst die Wahl (womit man weiterspielt) setzt den Zug. Nicht in einer Übung (Linie)
  if(abwaegen&&r.abwaegen?.text&&!x.linie&&!['ungenau','fehler'].includes(r.stufe)){x.wahlUrteil=r;x.abw=r.abwaegen;
   return{urteil:r,aktion:'abwaegen',abwaegen:r.abwaegen,versuch:x.versuche.length,zug:r.zug}}
  // spielbar außerhalb des Baums: keine Hauptvariante, zu der es zurückginge, also weiter
  if(r.stufe=='spielbar'&&r.haupt){x.wahlUrteil=r;return{urteil:r,aktion:'wahl',versuch:x.versuche.length,zug:best}}
  if(r.stufe=='ungenau'||r.stufe=='fehler'){
   if(x.versuche.filter(v=>v.stufe=='ungenau'||v.stufe=='fehler').length<K.VERSUCHE||!best)return{urteil:r,aktion:'nochmal',versuch:x.versuche.length,zug:null};
   x.gezeigt=true;if(s.falle)s.falle.gezeigt=true;fertig(best,wertVon(best));return{urteil:r,aktion:'zeigen',versuch:x.versuche.length,zug:best,hinweise:x.hinweise}}
  fertig(r.zug,r.cp);return{urteil:r,aktion:'weiter',versuch:x.versuche.length,zug:r.zug,hinweise:x.hinweise}};
 s.waehle=w=>{const x=s.offen,r=x?.wahlUrteil;if(!r)throw new Error('Keine Wahl offen');
  if(x.abw){if(w!='plan'&&w!='stark')throw new Error('Wahl: plan oder stark');x.wahl=w;const z=x.abw[w];fertig(z,z==r.zug?r.cp:null);return{zug:z,hinweise:x.hinweise}}
  if(w!='meine'&&w!='haupt')throw new Error('Wahl: meine oder haupt');
  x.wahl=w;const z=w=='meine'?r.zug:x.zurueck??r.haupt??r.bester;if(w=='meine'&&x.zurueck)s.falle.verlassen=true;fertig(z,z==r.zug?r.cp:z==r.bester?r.bestCp:null);return{zug:z,hinweise:x.hinweise}};
 // die Folge gehört zum Urteil der Stelle: der Abschluss nennt sie (CO.9 e)
 s.mehr=async r=>{const m=await urteilMehr(r,uq);if(s.offen?.urteil===r)s.offen.urteil=m;return m};
 s.notiz=notiz; // CO.5: Notizen der Übung auch für die Zeile nach dem Zug
 s.beende=()=>{if(!s.ende){s.ende='wunsch';s.offen=null}return{art:'ende',grund:'wunsch',text:FEST.endeWunsch}};
 // Abschluss: wo abgewichen wurde (erster Versuch nicht der Zug des Repertoires bzw. nicht der beste; CO.9 e: je Abweichung ein Satz
 // mit Zug, was geschah, was richtig war), was merken (Gründe der ungenauen Züge und Fehler), welche Stellen als Karten wiederkommen
 // (Schlüssel wie baum.js: z|<epd>|<SAN>)
 s.abschluss=()=>{const ab=[],merk=[],karten=[];
  for(const x of s.zuege){const r=x.urteil;if(!r?.stufe)continue;const soll=r.haupt??r.bester;   // ST.4: ohne Urteil (Rechnung offen) keine Abweichung, kein Satz „… so gut wie {best}“
   if(r.stufe!='bester'&&!(r.stufe=='gleich'&&!r.haupt))ab.push({nr:x.nr,ply:x.ply,fen:x.fen,zug:r.zug,stufe:r.stufe,bester:r.bester,haupt:r.haupt,wahl:x.wahl,gezeigt:x.gezeigt,
    was:r.gruende.find(g=>!['abstand','zug'].includes(g.art))?.text??null});
   if(r.stufe=='ungenau'||r.stufe=='fehler'){if(soll)karten.push({id:'z|'+epd(x.fen)+'|'+soll,fen:x.fen,san:soll,zug:r.zug,nr:x.nr});
    for(const g of r.gruende)if(g.art!='abstand'&&!merk.includes(g.text))merk.push(g.text)}}
  // „im Repertoire geblieben“ nur, wenn jedes Urteil aus Baum oder Linie kam (CO.8: der Gegner kann den Baum verlassen haben);
  // nach einer Abwägung zählt der gewählte Zug (CO.11: mit dem stärkeren weiter heißt außerhalb des Repertoires)
  const imRep=x=>!x.urteil||(x.abw?x.wahl=='plan':['baum','linie'].includes(x.urteil.quelle));
  const t=ab.length?ab.map(abwSatz):[s.zuege.some(x=>x.urteil&&!x.urteil.stufe)?FEST.treuOffen:s.zuege.every(imRep)?FEST.treu:FEST.treuAussen];
  if(karten.length)t.push(FEST.karten);
  // Fallen-Runde: bestanden, wenn die Linie zu Ende gespielt ist und der Coach keinen Zug zeigen musste; null = per Wahl verlassen
  // (endet die Linie mit Matt oder Remis, steht dieses Ende da, die Linie ist trotzdem gespielt)
  const f=s.falle,bestanden=!f?undefined:f.verlassen?null:!f.gezeigt&&!f.ungeprueft&&(s.ende=='falle'||s.aufLinie&&ply()>=linie.length&&['matt','remis'].includes(s.ende));
  // CO.9 (b): nach dem Bestehen, worin die Falle bestand – wenn die Runde an ihrer Stelle vorbeikam
  const w=start.war;if(bestanden&&w&&s.hist.some(h=>epd(h.fen)==w.fen))t.push(fuell(FEST.falleWar,{zug:w.san}),...(w.text?[w.text]:[]));
  t.push(!f?FEST.nochEine:bestanden?FEST.bestanden:bestanden===null?(uebung?FEST.linieVerlassen:FEST.umgangen):FEST.nichtBestanden);
  // CO.6: Verlauf für den Lernstand – jeder Gegnerzug (Schlüssel) und jeder eigene Zug (ok: erster Versuch weder ungenau noch Fehler und
  // nicht gezeigt; null ohne Urteil), in der Reihenfolge der Partie
  const ich=new Map(s.zuege.map(x=>[x.ply,x.urteil?.stufe?!['ungenau','fehler'].includes(x.urteil.stufe)&&!x.gezeigt:null]));
  const verlauf=s.hist.map((h,i)=>h.wer=='gegner'?{wer:'gegner',schluessel:schluessel(h.fen,h.san)}:{wer:'ich',ok:ich.get(i)??null});
  return{ende:s.ende,zuege:s.zuege.length,abweichungen:ab,merken:merk.slice(0,3),karten,gesehen:s.neuGesehen,verlauf,bestanden,saetze:t,satz:t.join(' ')}};
 return s}

// ---------- Fallen-Runde (CO.3): Fallen aus Lektion, Folge „Zeig mir“ und traps.json, ihre Varianten und die Runde dazu
// (runde mit start.linie, siehe oben). Der Coach stellt die Falle, indem er die Züge der Linie spielt; er kündigt sie nicht an.
Object.assign(K,{
 FALLE_TIEFE:2, // eine Abzweigung aus dem Baum läuft weiter, bis du so viele eigene Züge darauf gespielt hast (oder der Baum endet)
 VARIANTEN_MAX:5, // höchstens so viele Varianten je Falle (die häufigsten Antworten zuerst); mehr ist keine Übung, sondern Abfrage
});
Object.assign(FEST,{
 linie:'Das ist der Zug dieser Übung.',
 gleichLinie:'{zug} ist so gut wie der Zug dieser Übung, {best}.',
 linieHier:'Diese Übung spielt hier {haupt}.',
 endeFalle:'Hier endet die Variante.',
 bestanden:'Geschafft. Diese Variante sitzt.',
 nichtBestanden:'Diese Variante üben wir noch einmal.',
 umgangen:'Damit bist du der Falle ausgewichen.',
 linieVerlassen:'Damit hast du die Linie der Übung verlassen.', // Übung ohne Falle (start.uebung, CO.4)
 naechste:'Der Gegner kann auch anders angreifen. Nächste Variante?',
});
WAHL.falle='Zurück zur Falle';
export const KNOPF_FALLE={naechste:'Nächste Variante',nochmal:'Diese Variante noch einmal'};

// Linie in SAN ab der Grundstellung prüfen und vereinheitlichen (Fehler bei einem illegalen Zug)
export function sanLinie(z){const c=new Chess;return(typeof z=='string'?z.split(' ').filter(Boolean):z).map(x=>{try{return c.move(x).san}catch{throw new Error('Linie nicht legal bei '+x)}})}
const fenNach=z=>{const c=new Chess;for(const x of z)c.move(x);return c.fen()};
// Gegnerzug aus der Linie, mit der Kante des Baums, wenn es eine gibt (für die Lage)
function linienGegner(fen,san,B,gesehen){const k=knotenBei(B,fen),kante=(k?.n.g||[]).find(x=>Wl.zug(fen,x.m)?.san==san)||null,sl=schluessel(fen,san);
 return{san,quelle:'falle',anteil:kante?.a??null,kante,neu:!gesehen.has(sl),schluessel:sl}}

// Eine Falle -> {id, titel, farbe, quelle, pfad:[SAN] ab Grundstellung, ab: Index in pfad, an dem der Gegner abzweigen kann (oder null),
//  ok:{epd:[SAN]} (weitere gute eigene Züge der Lektion), alt:[[SAN]] (weitere Pfade der Lektion), extra:[SAN] (Gegnerzüge, die an ab
//  dazugehören, etwa der beste Zug aus traps.json)}
// Lektion (kind avoid oder „Falle“ in einer Frage): Abzweigung nach dem kritischen eigenen Zug (der mit `w` oder „Falle“ in `q`)
export const istFallenLektion=L=>L?.kind=='avoid'||(L?.line||[]).some(x=>x&&typeof x=='object'&&!Array.isArray(x)&&/Falle/.test(x.q||''));
export function falleAusLektion(L){const pfad=[],ok={},notiz={},c=new Chess;let krit=null,war=null;
 for(const x of L.line){const eigen=x&&typeof x=='object'&&!Array.isArray(x),m=eigen?x.m:Array.isArray(x)?x[0]:x,fen=c.fen();
  if(eigen){if(x.ok)ok[epd(fen)]=Object.keys(x.ok);if(krit==null&&(x.w||/Falle/.test(x.q||'')||(x.v||[]).some(v=>v.art=='falle'))){krit=pfad.length;
   const [z,w]=Object.entries(x.w||{})[0]||[],f=z&&Wl.zug(fen,z);if(f)war={fen:epd(fen),san:f.san,text:(Array.isArray(w)?w[0]:w)||null}}}
  const san=c.move(m).san;pfad.push(san);
  // CO.9: Notizen je Zug (Erklärung t deines Zugs, Satz zum Gegnerzug); nie q und h, die fragen oder verraten
  const t=eigen?x.t:Array.isArray(x)?x[1]:null;if(t)notiz[schluessel(fen,san)]=t}
 const alt=(Array.isArray(L.alt)?L.alt:L.alt?[L.alt]:[]).map(a=>{try{return sanLinie([...pfad.slice(0,a.at),...a.line.map(y=>typeof y=='string'?y:Array.isArray(y)?y[0]:y.m)])}catch{return null}}).filter(Boolean);
 return{id:'lektion:'+L.id,titel:L.title,farbe:L.side=='b'?'schwarz':'weiss',quelle:'lektion',pfad,ab:krit==null?null:krit+1,ok,alt,extra:[],notiz,war}}
// Folge „Zeig mir“: die Teile als Ketten (neu ab jedem `s` oder `fen`; Teile mit `fen` beginnen nicht beim ersten Zug und entfallen).
// Gewählt wird die längste Kette, auf der jeder eigene Zug im Baum steht (Zug des Baums oder gleichwertig), weiter bis zur Pointe: Teile, die einen Fehler
// vorführen („Bc3??“), fallen so von selbst weg. Abzweigung nach dem eigenen Zug an der letzten Stelle, an der eine Kette einen
// eigenen Fehler zeigt (?, ??, ?!); gibt es keine, nach dem ersten eigenen Zug mit „!“ oder „!!“ hinter dem Startweg.
export function falleAusFolge(F,baum){const seite=F.side=='b'?'b':'w',farbe=seite=='w'?'weiss':'schwarz',K_=[];let k=null;
 for(const T of F.teile){if(T.fen){k=null;continue}
  if(T.s!=null||!k){k={pfad:[],marke:[],text:[],start:0,c:new Chess};for(const z of (T.s||'').split(' ').filter(Boolean)){k.pfad.push(k.c.move(z).san);k.marke.push(null);k.text.push(null)}k.start=k.pfad.length;K_.push(k)}
  for(const z of T.z){if(!Array.isArray(z))continue;const t=z[0].split(' ').filter(Boolean);
   // der Satz eines Stücks gehört zu seinem letzten Zug (CO.9: Notiz je Zug)
   t.forEach((w,i)=>{const mk=w.match(/[!?]+$/)?.[0]||(i==t.length-1?z[2]?.m:null)||null;k.pfad.push(k.c.move(w.replace(/[!?]+$/,'')).san);k.marke.push(mk);k.text.push(i==t.length-1?z[1]||null:null)})}}
 const fehlerStellen=new Set,fehlerZug=new Map,imBaum=(fen,san)=>{const kn=knoten(baum,fen),e=kn&&eigenZug(kn.B,kn.n,null);return!!e&&[e.m,...e.ok].some(m=>Wl.zug(fen,m)?.san==san)};
 const ketten=K_.map(k=>{const c=new Chess;let n=0;
  for(let i=0;i<k.pfad.length;i++){const fen=c.fen(),eigen=c.turn()==seite;
   if(eigen&&i>=k.start&&/\?/.test(k.marke[i]||'')){fehlerStellen.add(epd(fen));if(!fehlerZug.has(epd(fen)))fehlerZug.set(epd(fen),{fen:epd(fen),san:k.pfad[i],text:[k.text[i],k.text[i+1]].filter(Boolean).join(' ')||null})}
   if(eigen&&!imBaum(fen,k.pfad[i]))break;c.move(k.pfad[i]);n=i+1}
  return{...k,n}});
 const best=ketten.reduce((a,b)=>b.n>(a?.n??-1)?b:a,null);if(!best)return null;const eigenAm=i=>(i%2==0)==(seite=='w');
 // CO.9 (c): hinter dem Baum geht die Kette weiter bis zur Pointe (Sdb5, a3 im Pflichtfall), bis zu einem eigenen Zug, den sie als
 // Fehler vorführt; diese Züge misst die Runde an der Übung (Quelle 'linie'), nicht am Baum
 let ende=best.n;while(ende<best.pfad.length&&!(eigenAm(ende)&&/\?/.test(best.marke[ende]||'')))ende++;
 const pfad=best.pfad.slice(0,ende),c=new Chess;let krit=null,erst=null;
 // der Pfad endet mit deinem Zug (ein Gegnerzug am Ende verlangte eine Antwort, die die Folge nicht zeigt)
 while(pfad.length>best.start&&!eigenAm(pfad.length-1))pfad.pop();
 // Notizen aus allen Ketten (die gewählte zuerst), je Stellung und Zug: auch die Teile mit eigenem Startweg erklären so die Züge davor;
 // eigene Züge, die eine Kette als Fehler vorführt, bekommen keine
 const notiz={};for(const k of [best,...K_.filter(x=>x!=best)]){const c2=new Chess;
  k.pfad.forEach((z,i)=>{const sl=schluessel(c2.fen(),z);if(k.text[i]&&!(c2.turn()==seite&&/\?/.test(k.marke[i]||''))&&!(sl in notiz))notiz[sl]=k.text[i];c2.move(z)})}
 for(let i=0;i<pfad.length;i++){const eigen=c.turn()==seite;if(eigen&&fehlerStellen.has(epd(c.fen())))krit=i;if(eigen&&erst==null&&i>=best.start&&/!/.test(best.marke[i]||''))erst=i;c.move(pfad[i])}
 const war=krit==null?null:fehlerZug.get(epd(fenNach(pfad.slice(0,krit))))??null;
 krit??=erst;return{id:'folge:'+F.id,titel:F.titel,farbe,quelle:'folge',pfad,ab:krit==null?null:krit+1,ok:{},alt:[],extra:[],notiz,war}}
// traps.json: line endet vor dem Fehler des Gegners (bad), du bestrafst ihn (punish); side = deine Farbe. Abzweigung am Fehler:
// statt bad spielt der Gegner den besten Zug (best) oder was echte Gegner dort sonst spielen.
export function falleAusTrap(t){const pfad=sanLinie([...t.line.split(' '),t.bad,t.punish]),n=t.line.split(' ').length;
 return{id:'trap:'+t.name,titel:t.name,farbe:t.side=='b'?'schwarz':'weiss',quelle:'trap',pfad,ab:n,ok:{},alt:[],extra:t.best?[t.best]:[]}}
// Einträge aus traps.json, die zum Repertoire gehören: jede Stellung der Linie steht im Baum deiner Farbe
export function trapsImRepertoire(T,baum){return(T||[]).filter(t=>{const B=baum?.[t.side=='b'?'schwarz':'weiss'];if(!B?.K)return false;const c=new Chess;
 try{for(const z of t.line.split(' ')){c.move(z);if(!knotenBei(B,c.fen()))return false}}catch{return false}return true})}

// Abzweigung weiterführen: eigener Zug des Baums, Gegner mit dem häufigsten Zug (gegnerKandidaten), bis tiefe eigene Züge stehen
function verlaengere(z,farbe,q,tiefe){const L=[...z],c=new Chess(fenNach(z)),seite=farbe=='weiss'?'w':'b';let eigen=0;
 for(let i=0;i<4*tiefe&&eigen<tiefe&&!c.isGameOver();i++){const fen=c.fen();
  if(c.turn()==seite){const k=knoten(q.baum,fen),e=k&&eigenZug(k.B,k.n,null),m=e&&Wl.zug(fen,e.m);if(!m)break;c.move(m.san);L.push(m.san);eigen++}
  else{const a=gegnerKandidaten(fen,q,{farbe});if(!a.length)break;const x=a.reduce((p,y)=>y.w>p.w?y:p);c.move(x.san);L.push(x.san)}}
 return L}
// Varianten einer Falle, jede eine eigene Runde: zuerst der Pfad der Quelle, dann die anderen Antworten des Gegners an der Abzweigung
// (gegnerKandidaten: Vorrat, Baum, human.json, book.json – dieselbe Stelle wie in der Partie; ab K.SELTEN, Fehler des Gegners
// eingeschlossen; nach Anteil), dann die weiteren Pfade der Lektion. -> [{linie:[SAN], quelle, zug (SAN an der Abzweigung)|null, anteil}]
export function varianten(f,q={},{tiefe=K.FALLE_TIEFE}={}){const out=[],pfad=sanLinie(f.pfad),seen=new Set;
 const dazu=(linie,quelle,zug,anteil=null)=>{const s=linie.join(' ');if(!seen.has(s)){seen.add(s);out.push({linie,quelle,zug,anteil})}};
 if(f.ab==null||f.ab>pfad.length){dazu(pfad,f.quelle,null)}
 else{const vor=pfad.slice(0,f.ab),fen=fenNach(vor),basis=pfad[f.ab]??null,
   a=gegnerKandidaten(fen,q,{farbe:f.farbe}).filter(x=>x.anteil==null||x.anteil>=K.SELTEN).sort((x,y)=>y.w-x.w);
  if(basis)dazu(pfad,f.quelle,basis,a.find(x=>x.san==basis)?.anteil??null);
  const zuege=[...a.map(x=>({san:x.san,quelle:x.quelle,anteil:x.anteil})),...(f.extra||[]).map(z=>({san:Wl.zug(fen,z)?.san,quelle:f.quelle,anteil:null}))];
  for(const x of zuege)if(x.san&&x.san!=basis&&!out.some(v=>v.zug==x.san))dazu(verlaengere([...vor,x.san],f.farbe,q,tiefe),x.quelle,x.san,x.anteil)}
 for(const l of f.alt||[])dazu(l,f.quelle,null);
 if(!out.length&&pfad.length)dazu(pfad,f.quelle,null); // kennt niemand eine Antwort an der Abzweigung, bleibt der Pfad selbst
 return out.slice(0,K.VARIANTEN_MAX)}
// Start der Runde zu einer Variante: runde(falleStart(f, v), quellen, optionen)
export const falleStart=(f,v)=>({farbe:f.farbe,linie:v.linie,ok:f.ok||{},notiz:f.notiz||{},war:f.war||null,...(f.ab==null?{uebung:true}:{})});

// ---------- Einstiege (CO.4): Gruppe der Lektionen -> System des Baums, Baustein für „Heute“
// lessons.js und repertoire.json benennen ihre Systeme verschieden (und linien.json noch einmal anders: carovor, slaw …); die
// Brücke steht darum hier, fest. 'ander' (Gegen Nebenzüge) hat keine Gruppe; Gruppen mit zwei Systemen (Muster) fehlen absichtlich.
export const SYSTEM_DER_GRUPPE={'Londoner System (Weiß)':'london','Londoner System: Pläne (Weiß)':'london','Italienisch und Evans-Gambit (Weiß)':'ital',
 'Italienisch: Pläne (Weiß)':'ital','Caro-Kann (Schwarz)':'caro','Slawisch (Schwarz)':'slav','Sizilianisch: Beschleunigter Drachen (Schwarz)':'bdrachen'};
export const systemDerGruppe=g=>SYSTEM_DER_GRUPPE[g]??null;
Object.assign(K,{HEUTE_SEK:240}); // Baustein Coach-Partie: Zug 12 bis 15 mit Erklärungen, etwa vier Minuten
// Baustein „Coach-Partie“ für den Plan, Format wie kette.heuteItems. items: der Plan des Tages. CO.6: fällig ist ein System aus dem
// eigenen Lernstand (heuteFaellig: lange nicht gespielt oder eine verfehlte Variante); ein System ohne Coach-Partie, wenn der Plan eine
// seiner Linien zum Prüfen bringt (typ 'kette', der Einstieg). Zuerst verfehlte Varianten, dann die längste Pause, dann die meisten Linien.
// stand = Lernstand (lernen.js), imRep(gruppe) = im Repertoire (ohne: alle Systeme mit Coach-Partie)
export function heuteItems(items,{max=1,stand=null,imRep=null,jetzt=Date.now()}={}){const n={},m=new Map,d=Ln.tag(jetzt),S=stand?.co?.s||{};
 for(const it of items)if(it.typ=='kette')n[it.gruppe]=(n[it.gruppe]||0)+1;
 for(const [gruppe,k] of Object.entries(n)){const id=systemDerGruppe(gruppe);if(id&&!S[id]&&!(m.get(id)?.n>=k))m.set(id,{system:id,seite:/\(Weiß\)$/.test(gruppe)?'w':'b',n:k,offen:0,tage:0})}
 for(const [id,x] of Object.entries(S)){const G=Object.keys(SYSTEM_DER_GRUPPE).filter(g=>SYSTEM_DER_GRUPPE[g]==id);
  if(!G.length||imRep&&!G.some(imRep)||!heuteFaellig(x,d))continue;m.set(id,{system:id,seite:/\(Weiß\)$/.test(G[0])?'w':'b',n:n[G[0]]||0,offen:x.o||0,tage:d-x.l})}
 return[...m.values()].sort((a,b)=>b.offen-a.offen||b.tage-a.tage||b.n-a.n).slice(0,max).map(({offen,tage,...x})=>({id:'co|'+x.system,typ:'coach',art:'partie',...x,sek:K.HEUTE_SEK}))}

// ---------- CO.6 Lernstand und Abwechslung. Liegt als stand.co im Lernstand von lernen.js (wie stand.kette, stand.baum) und wird mit
// ihm gespeichert; die Funktionen ändern nur das übergebene Objekt. Beschreibung und Schwellen: docs/coachpartie.md.
//  g {schluessel(fen, SAN des Gegners): [Runden, bestanden in Folge, Tag, letztes Ergebnis 1 | 0 | -1 (nur gesehen)]}
//  s {system: {l: Tag der letzten Runde, n: Runden, u: [Varianten, gesehen, sicher], o: Varianten, deren letzter Abschnitt verfehlt war}}
//  f {falle.id|Zug der Abzweigung: [Runden, je bestanden 1 | 0, letztes Ergebnis 1 | 0 | -1 (umgangen)]}
Object.assign(K,{
 VAR_MIN:.05,       // Variante: Gegnerzug mit Wahl, der in mindestens 5 von 100 Partien des Systems vorkommt (Anteile entlang des Wegs malgenommen)
 VAR_TIEFE:24,      // Varianten nur bis Zug 12 (so weit geht jede Runde)
 SICHER:2,          // sicher: so viele Runden nacheinander ohne ungenauen Zug, Fehler oder gezeigten Zug im Abschnitt der Variante
 CO_MAX:2000,       // so viele Gegnerzüge merkt der Lernstand höchstens (die zuletzt gesehenen bleiben)
 HEUTE_ABSTAND:3,   // „Heute“: ein System ist nach so vielen Tagen ohne Runde fällig, mit verfehlter Variante schon am nächsten Tag
});
Object.assign(FEST,{uebersicht:'{name}: {g} von {z} Varianten gesehen, {s} sicher.'});
export const costand=stand=>stand.co??={v:1,g:{},s:{},f:{}};
export const heuteFaellig=(x,d)=>d-x.l>=K.HEUTE_ABSTAND||x.o>0&&d>x.l;

// Varianten eines Systems: dieselben Quellen wie der Gegnerzug der Runde (gegnerKandidaten: Vorrat, Baum, human.json, book.json), eigene
// Züge aus dem Baum (sonst der beste des Vorrats). Gezählt wird jeder Gegnerzug an einer Stelle mit Wahl (mehr als ein Kandidat), den
// mindestens K.VAR_MIN aller Partien des Systems erreichen; erzwungene Züge (1.e4 für Caro-Kann) zählen nicht.
// -> [{schluessel, fen, san, anteil (Anteil an allen Partien des Systems), ply}]
export function systemVarianten(system,q={},{farbe=null}={}){farbe??=['weiss','schwarz'].find(f=>q.baum?.[f]?.systeme?.some(x=>x.id==system))??null;if(!farbe)return[];
 const seite=farbe=='weiss'?'w':'b',o=[],da=new Set;
 const eigen=fen=>{const k=knoten(q.baum,fen),e=k&&eigenZug(k.B,k.n,system);return e?e.m:q.wert?.(fen)?.[0]?.pv?.[0]??null};
 const geh=(fen,anteil,ply)=>{if(ply>=K.VAR_TIEFE)return;const c=new Chess(fen);if(c.isGameOver())return;
  if(c.turn()==seite){const m=eigen(fen),z=m&&Wl.zug(fen,m);if(z){c.move(z.san);geh(c.fen(),anteil,ply+1)}return}
  const a=gegnerKandidaten(fen,q,{farbe,system}).filter(x=>x.anteil>0),summe=a.reduce((t,x)=>t+x.anteil,0);
  for(const x of a){const r=anteil*x.anteil/summe,key=schluessel(fen,x.san);if(r<K.VAR_MIN||da.has(key))continue;da.add(key);
   if(a.length>1)o.push({schluessel:key,fen,san:x.san,anteil:r,ply});const d=new Chess(fen);d.move(x.san);geh(d.fen(),r,ply+1)}};
 geh(new Chess().fen(),1,0);return o}

// Runde verbuchen: a = abschluss(); liste = systemVarianten (ohne: jeder Gegnerzug ist eine Variante, etwa in der Fallen-Runde). Jeder
// Gegnerzug gilt als gesehen; jede Variante bekommt das Ergebnis ihres Abschnitts (die eigenen Züge bis zur nächsten Variante): bestanden
// ohne ungenauen Zug, Fehler oder gezeigten Zug, ohne eigenen Zug mit Urteil nur gesehen. Je Ergebnis eine Antwort im Protokoll
// (lernen.js log: y 'coach', id 'co|<schlüssel>', kp 'eroeffnung', e bei der ersten Begegnung; docs/kompetenz.md). -> [{schluessel, ok}]
export function verbuchen(stand,a,{liste=null,jetzt=Date.now(),sek=0}={}){const C=costand(stand),d=Ln.tag(jetzt),V=liste&&new Set(liste.map(x=>x.schluessel)),seg=[];let cur=null;
 for(const z of a.verlauf||[]){if(z.wer=='gegner'){const e=C.g[z.schluessel]??=[0,0,d,-1];e[0]++;e[2]=d;if(!V||V.has(z.schluessel))seg.push(cur={schluessel:z.schluessel,r:[],neu:e[0]==1})}
  else if(cur&&z.ok!=null)cur.r.push(z.ok)}
 const o=seg.map(x=>({schluessel:x.schluessel,ok:x.r.length?!x.r.includes(false):null,neu:x.neu})),mit=o.filter(x=>x.ok!=null);
 for(const x of mit){const e=C.g[x.schluessel];e[1]=x.ok?e[1]+1:0;e[3]=x.ok?1:0;
  Ln.log(stand,{t:jetzt,k:'a',id:'co|'+x.schluessel,y:'coach',o:x.ok?1:0,s:Math.round(sek/mit.length*10)/10,kp:'eroeffnung',...(x.neu?{e:1}:{})})}
 const ks=Object.keys(C.g);if(ks.length>K.CO_MAX)for(const k of ks.sort((x,y)=>C.g[x][2]-C.g[y][2]).slice(0,ks.length-K.CO_MAX))delete C.g[k];
 return o.map(({neu,...x})=>x)}
// Ungesehenes zuerst über Runden hinweg: gesehen sind alle gemerkten Gegnerzüge außer denen, deren Abschnitt zuletzt verfehlt war – die
// kommen wie ungesehene wieder
export const gesehenAus=stand=>new Set(Object.entries(stand?.co?.g||{}).filter(([,e])=>e[3]!=0).map(([k])=>k));
// Übersicht je System: {zahl, gesehen, sicher, offen} über die Liste aus systemVarianten
export function uebersicht(stand,liste){const G=stand?.co?.g||{},e=liste.map(x=>G[x.schluessel]).filter(Boolean);
 return{zahl:liste.length,gesehen:e.length,sicher:e.filter(x=>x[1]>=K.SICHER).length,offen:e.filter(x=>x[3]==0).length}}
export const uebersichtSatz=(name,u)=>fuell(FEST.uebersicht,{name,g:u.gesehen,z:u.zahl,s:u.sicher});
// nach jeder Runde des Systems: Tag, Zahl der Runden und die Übersicht (für „Mein Repertoire“ und „Heute“, die das Netz nicht laden)
export function systemVerbuchen(stand,system,u,{jetzt=Date.now()}={}){const C=costand(stand),x=C.s[system]??={l:0,n:0};
 x.l=Ln.tag(jetzt);x.n++;x.u=[u.zahl,u.gesehen,u.sicher];x.o=u.offen;return x}
export const uebersichtVon=(stand,system)=>{const u=stand?.co?.s?.[system]?.u;return u?{zahl:u[0],gesehen:u[1],sicher:u[2]}:null};
// Verfehltes kommt als Karte wieder: der richtige Zug als Zugkarte des Katalogs (Baum, Lektion, Linie: z|<epd>|<SAN>), sonst als
// Fehlerkarte (lernen.js fehlerHinzu, mit dem besten Zug). Richtige Züge gehen nicht durch die Karten (sie zählen sonst in die
// Behaltensquote und bremsen neue Lektionen). -> {zug, fehler} (Zahl der Karten)
export function kartenVerbuchen(stand,kat,a,{jetzt=Date.now()}={}){let zug=0,fehler=0;
 for(const k of a.karten||[]){const z=kat?.karten?.get(k.id);if(z){Ln.antwort(stand,z,{ok:false,jetzt});zug++}else if(k.zug&&k.zug!=k.san){Ln.fehlerHinzu(stand,k.fen,k.zug,{best:k.san,jetzt});fehler++}}
 return{zug,fehler}}
// Fallen-Runde: Ergebnis je Variante merken (bestanden true, nicht bestanden false, umgangen null) und die Reihenfolge der nächsten Runde:
// ungesehene Varianten zuerst, dann nie bestandene, dann bestandene; innerhalb in der Reihenfolge der Lektion
const fKey=(falle,v)=>(falle.id??falle.titel)+'|'+v.zug;
export function falleVerbuchen(stand,falle,v,bestanden){const e=costand(stand).f[fKey(falle,v)]??=[0,0,-1];e[0]++;if(bestanden)e[1]=1;e[2]=bestanden?1:bestanden===false?0:-1;return e}
export function falleReihenfolge(stand,falle,V){const F=stand?.co?.f||{},r=v=>{const e=F[fKey(falle,v)];return!e?0:e[1]?2:1};
 return V.map((v,i)=>({v,i,r:r(v)})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.v)}

// ---------- Vorrat (Spur vr, vorrat.js, docs/vorrat.md): erste Quelle für Werte und Gegnerzüge. Zugriff auf die Pakete nur hier.
// Pakete heißen anders als die Systeme des Baums (slav -> slaw); ohne System (Fallen-Runde) nach Farbe und erstem Zug des Wegs
// (Drachen: kein Paket, nichts laden), ohne Weg die Pakete der Farbe (Weiß: London; Italienisch erst ab 1.e4).
export const VORRAT_DES_SYSTEMS={london:'london',ital:'ital',caro:'caro',slav:'slaw'};
export const vorratIds=({system=null,farbe=null,pfad=null}={})=>{if(system)return VORRAT_DES_SYSTEMS[system]?[VORRAT_DES_SYSTEMS[system]]:[];
 const [a,b]=pfad||[];if(farbe=='weiss')return!a||a=='d4'?['london']:a=='e4'?['ital']:[];
 if(farbe=='schwarz')return!a?['caro','slaw']:a=='d4'?['slaw']:a=='e4'&&(!b||b=='c6')?['caro']:[];return[]};
// pakete (geladen, null = fehlt) -> Quellen {vorrat, wert} oder {} (dann wie bisher Baum, human.json, Rechnung):
//  wert(fen)    alle eingeordneten Züge der Stellung als Zeilen wie rechne: cp aus Sicht des Ziehenden (Wert der Stellung minus Abstand),
//               pv = Zug und Folge (f, sonst der Weg des Baums), depth = Tiefe des Zugs
//  vorrat(fen)  Gegnerzüge mit Beleg aus Partien (ab 2 %) oder Falle; ohne solche null. vorrat(fen, {bester:true}): der beste Zug
export function vorratQuellen(pakete){const P=(pakete||[]).filter(p=>p?.k);if(!P.length)return{};
 const bei=fen=>{for(const p of P){const s=Vo.stellung(p,fen);if(s?.z.length)return{p,s}}return null};
 return{
  wert(fen){const x=bei(fen),e=x?.s.e?.[0];if(typeof e!='number')return null;const {p,s}=x,b=s.am==p.seite?e:-e;
   return[...s.z].sort((a,c)=>a.d-c.d).map(z=>({cp:b-z.d,pv:[z.m,...(z.f?Vo.folge(z.f):Vo.weg(p,fen,z.m))],depth:z.t??null}))},
  vorrat(fen,{bester=false}={}){const x=bei(fen);if(!x||x.s.eigen)return null;
   if(bester){const z=Vo.bester(x.p,fen);return z?[{m:z.m,a:null}]:null}
   const o=x.s.z.filter(z=>z.a>=K.MENSCH_MIN||z.fa).map(z=>({m:z.m,a:z.a??null}));return o.length?o:null},
  // CO.5: ein Zug eingeordnet (vorrat.js einordnen: Art, Abstand, Anteil, Folge, Grund r, Falle fa), ohne zug alle der Stellung; null = unbekannt
  einordnen(fen,zug=null){const x=bei(fen);if(!x)return null;return zug?Vo.einordnen(x.p,fen,zug):x.s.z.map(z=>Vo.einordnen(x.p,fen,z.m)).filter(Boolean)}}}

// ---------- CO.5 Vertiefen an jeder Stelle: Daten zu den Angeboten „Warum?“ und „Andere Variante“ (Ablauf: coachpartie-lauf.js vertiefen)
Object.assign(K,{
 RANG_N:3,           // „Warum?“: so viele Züge nennt die Rangliste (wie MULTI)
 FOLGE_HALB:6,       // so viele Halbzüge der Folge nach dem eigenen Zug zeigt „Warum?“ auf dem Brett
 VERLOCKEND_MIN:.04, // verlockend: ein Zug, den mindestens so viele Menschen (1200 bis 1499) hier spielen und der mehr als spielbar kostet
 VERLOCKEND_MAX:2,   // höchstens so viele verlockende Züge (die häufigsten), ohne Vorrat je einer Rechnung im Browser
 VERLOCKEND_RECHNE:1, // davon ohne Vorrat höchstens so viele mit einer Rechnung im Browser (je eine Sekunde): „Warum?“ antwortet so in unter drei Sekunden (CO.7)
 ANDERE_HALB:4,      // „Andere Variante“: Gegnerzug, deine Antwort und so weiter, so viele Halbzüge
 SELBST_ZUEGE:3,     // „Selbst spielen“: so viele eigene Züge ab der Stelle, dann zurück
 LESE_MS:62,         // co-q4: nach bester und gleich ohne Klick weiter, frühestens nach der Lesezeit (je Zeichen, wie zeigen.js ablauf)
 LESE_MIN:1800,      // und mindestens so lange; Stimme und Vorführung verlängern (pause wartet auf beide)
});
// co-q4: Lesezeit der Sätze zu einem Zug (ms), ohne Ton die Zeit, bis es von selbst weitergeht
export const lesezeit=texte=>Math.max(K.LESE_MIN,texte.filter(Boolean).reduce((n,t)=>n+String(t).length,0)*K.LESE_MS);
Object.assign(FEST,{
 kFolge:'So geht es nach {zug} weiter: {folge}.',
 kBest:'Am stärksten ist hier {best}.',
 kDanach:'Danach kommen {liste}.',
 kPlatz:'Dein Zug {zug} steht auf Platz {platz}.',
 kNicht:'Dein Zug {zug} ist nicht unter den {n} besten.',
 kVerlockend:'Verlockend ist {zug}, viele spielen ihn hier.',
 kKostet:'{zug} kostet {cp} Bauern.',
 kFalle:'{zug} läuft in die Falle {name}.',
 kNichts:'Mehr weiß der Coach zu dieser Stelle nicht.',
 kRep:'Stockfish zieht {best} um {cp} Bauern vor; für dein Repertoire zählt das nicht.',
 kLinie:'Stockfish zieht {best} um {cp} Bauern vor; die Übung bleibt bei {zug}.',
 aStatt:'Statt {zug} spielt der Gegner auch {anders}.',
 aAnteil:'{anders} kommt in {p} von hundert Partien.',
 aAntwort:'Darauf spielst du {antwort}.',
 wennZieh:'Zieh einen Zug. Der Coach prüft ihn.',
 selbst:'Spiel von hier aus selbst weiter. Der Coach antwortet.',
 selbstEnde:'Genug probiert. Zurück zur Stelle.',
});
const UCI_=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
// Zeile (UCI oder SAN) ab fen als SAN, höchstens max Halbzüge; bricht beim ersten illegalen Zug ab
const sans=(fen,pv,max)=>{const c=new Chess(fen),o=[];for(const x of(pv||[]).slice(0,max)){let m;try{m=c.move(UCI_.test(x)?{from:x.slice(0,2),to:x.slice(2,4),promotion:x[4]}:x)}catch{m=null}if(!m)break;o.push(m.san)}return o};
const proz=a=>a>=.005&&a<.995?String(Math.round(a*100)):null;
// „Warum?“ (CO.5): die ganze Kette zum eigenen Zug, der steht. fen = Stellung davor, zug = SAN. Quellen wie urteil (Vorrat zuerst,
// sonst Rechnung; ohne Vorrat rechnet sie höchstens 2 + VERLOCKEND_RECHNE Stellungen). mass = 'baum' | 'linie', wenn der Zug der des Repertoires
// bzw. der Übung ist: dann kein Platz, sondern ehrlich der Abstand (wie urteil: der Zug des Repertoires ist der Maßstab). ->
// {zug, folge:[SAN ab zug]|[], rang:[{san, cp, abstand}], platz (gleich bewertete davor zählen nicht)|null, verlockend:[{san, anteil, abstand, grund}], saetze}
// Kopf der Kette zu einem Zug des Plans (siehe kette) -> [Text] oder null
function planKopf(fen,san,q,{mass,ich,b,d,platz}){const k=knoten(q.baum,fen),eb=k&&eigenZug(k.B,k.n,q.system),haupt=eb?Wl.zug(fen,eb.m)?.san??null:null;
 const A=haupt&&mass!='linie'&&!q.soll?.(fen)?abwaegung(fen,q,haupt):null;
 if(A&&san==A.plan)return[FEST.plan,A.text?.mehr??fuell(FEST.planMehr,{zug:A.stark,cp:Wl.bauern(A.abstand)})];
 if(A&&san==A.stark)return[FEST.bester,fuell(FEST.planStark,{plan:A.plan}),A.text?.bringt].filter(Boolean);
 if(!b||d==null||d<5||san==b.san||d>K.PLAN_MAX_CP||Wl.vorschau(fen,ich.pv,Wl.K.WEG_MAX).n<0)return null;
 const cp=Wl.bauern(d);
 // der Zug des Repertoires ist Plan, auch wenn der Aufrufer keinen Maßstab nennt (nicht in einer Übung)
 if(mass=='baum'||!mass&&san==haupt&&!q.soll?.(fen))return[FEST.plan,fuell(FEST.planMehr,{zug:b.san,cp})];
 if(mass||q.soll?.(fen)||(platz>1&&d<=K.GLEICH_CP)||!haupt||haupt==san)return null;
 const s=systemZug(k.B,k.id);if(s?.zug!=san)return null;
 return[fuell(FEST.systemWo,{zug:san,haupt,gegen:gegenVon(fen,s)}),b.san==haupt?fuell(FEST.systemMehr,{haupt,cp}):fuell(FEST.planMehr,{zug:b.san,cp})]}
export async function kette(fen,zug,q={},{mass=null}={}){const m=Wl.zug(fen,zug);if(!m)return null;
 const w=await zeilen(q,fen,{alle:false,multi:K.RANG_N}),Z=w?[...w.z,...(w.rest||[])]:[],b=Z[0]??null,ab=x=>b?Math.max(0,kappe(b.cp)-kappe(x.cp)):null;
 const rang=(w?.z||[]).map(x=>({san:x.san,cp:x.cp,abstand:ab(x)})),ich=Z.find(x=>x.san==m.san)??null;
 const platz=rang.some(x=>x.san==m.san)?1+rang.filter(x=>x.cp>ich.cp).length:null;
 // Folge: die Zeile des Zugs (Vorrat: f oder sein Weg), sonst die Stellung danach (eine Rechnung)
 const v=q.einordnen?.(fen,m.san),pv=ich?.pv??(v?.f?[m.san,...v.f]:null)??(await nachher(q,m))?.pv,folge=pv?sans(fen,pv,K.FOLGE_HALB+1):[];
 // verlockend: von Menschen oft gespielt (Vorrat a, sonst human.json), nicht der Zug, nicht der beste, mehr als spielbar daneben
 const an=new Map;for(const x of q.mensch?.[epd(fen)]?.[1]||[]){const s=Wl.zug(fen,x[0])?.san;if(s)an.set(s,x[1])}
 for(const e of q.einordnen?.(fen)||[])if(e.a!=null)an.set(e.m,e.a);
 await waLaden(q);const nicht=b?Wa?.eintrag(q.warum,fen,b.san)?.nicht??[]:[],verlockend=[];let rn=0;
 for(const [s,a] of[...an].filter(([s,a])=>a>=K.VERLOCKEND_MIN&&s!=m.san&&s!=b?.san).sort((x,y)=>y[1]-x[1])){if(verlockend.length>=K.VERLOCKEND_MAX)break;
  const mm=Wl.zug(fen,s);let x=Z.find(z=>z.san==s);if(!x&&b&&!q.einordnen?.(fen,s)&&rn<K.VERLOCKEND_RECHNE){rn++;x=await nachher(q,mm)}if(!x)continue;
  const d=ab(x);if(d==null||d<=K.SPIELBAR_CP)continue;const e=q.einordnen?.(fen,s),wg=weg(mm.after,x.pv.slice(1));
  const grund=e?.r??(e?.fa?fuell(FEST.kFalle,{zug:s,name:e.fa}):null)??nicht.find(n=>n.m==s)?.s??wg?.satz??null;
  verlockend.push({san:s,anteil:a,abstand:d,grund})}
 const t=[];
 if(folge.length>1)t.push(fuell(FEST.kFolge,{zug:m.san,folge:folge.slice(1).join(' ')}));
 // CO.11 (PLAN 23.5): Zug des Plans (Abwägestellung, Repertoire oder System), der nichts verliert: der Plan steht vorn (nach der Folge, vor
 // den verlockenden Zügen), der stärkere Zug danach, die Zahl höchstens dort; keine Rangliste mit Abständen, nie „nicht unter den besten“. Am
 // stärkeren Zug der Abwägung beide nebeneinander wie abwaegenUeben. In einer Übung (soll, mass linie) bleibt es bei Platz und Abstand, wie
 // urteil beim Autopiloten
 const kopf=planKopf(fen,m.san,q,{mass,ich,b,d:ich&&b?ab(ich):null,platz});if(kopf)t.push(...kopf);
 for(const x of verlockend)t.push(fuell(FEST.kVerlockend,{zug:x.san}),x.grund??fuell(FEST.kKostet,{zug:x.san,cp:Wl.bauern(x.abstand)}));
 if(!kopf&&rang.length){t.push(fuell(FEST.kBest,{best:rang[0].san}));
  // unter einem Zehntel Bauer kein Abstand; liegt der eigene Zug so nah am besten (gleich), zählt kein Platz
  if(rang.length>1)t.push(fuell(FEST.kDanach,{liste:liste(rang.slice(1).map(x=>x.abstand>=5?`${x.san} (${Wl.bauern(x.abstand)} Bauern dahinter)`:x.san))}));
  const d=ich?ab(ich):null,v={zug:m.san,best:rang[0].san};
  if(mass&&m.san!=rang[0].san){if(d!=null)t.push(d<5?fuell(FEST.gleich,v):fuell(mass=='linie'?FEST.kLinie:FEST.kRep,{...v,cp:Wl.bauern(d)}))}
  else t.push(platz>1&&d<=K.GLEICH_CP?fuell(FEST.gleich,v):platz?fuell(FEST.kPlatz,{zug:m.san,platz}):fuell(FEST.kNicht,{zug:m.san,n:rang.length}))}
 if(!t.length)t.push(FEST.kNichts);
 return{zug:m.san,folge,rang,platz,verlockend,saetze:t}}
// „Andere Variante“ (CO.5): was der Gegner an fen statt san noch spielt (Kandidaten wie gegnerZug, die häufigsten zuerst); i = der
// wievielte (der Knopf noch einmal: der nächste). Deine Antwort: Zug des Baums im System, sonst der beste (Vorrat, sonst eine Rechnung).
// -> {fen, anders, anteil, antwort|null, linie:[SAN ab anders], n (Zahl der anderen), saetze} oder null (keine andere Antwort bekannt)
export async function andere(fen,san,q={},{farbe=null,system=null,i=0}={}){
 const A=gegnerKandidaten(fen,q,{farbe,system}).filter(x=>x.san!=san).sort((a,b)=>(b.anteil??-1)-(a.anteil??-1));if(!A.length)return null;
 const x=A[i%A.length],nach=Wl.zug(fen,x.san).after,k=knoten(q.baum,nach),e=k&&eigenZug(k.B,k.n,system);let antwort=e?Wl.zug(nach,e.m)?.san??null:null;
 const w=await zeilen(q,nach,{alle:false,multi:1}),Z=w?[...w.z,...(w.rest||[])]:[],z=antwort?Z.find(y=>y.san==antwort):Z[0];if(!antwort)antwort=z?.san??null;
 const linie=[x.san,...(z?sans(nach,z.pv,K.ANDERE_HALB-1):antwort?[antwort]:[])],p=proz(x.anteil);
 const t=[fuell(FEST.aStatt,{zug:san,anders:x.san})];if(p)t.push(fuell(FEST.aAnteil,{anders:x.san,p}));
 const g=gegnerSatz(fen,x.san);if(g)t.push(g);
 const ga=antwort&&(q.notiz?.(nach,antwort)??zugSatz(nach,antwort));
 return{fen,anders:x.san,anteil:x.anteil,antwort,linie,n:A.length,saetze:t,antwortSaetze:antwort?[fuell(FEST.aAntwort,{antwort}),...(ga?[ga]:[])]:[]}}

// ---------- SG.3 Sprechfassung der Sätze mit Zügen und Zahlen: die Anzeige bleibt, gesprochen steht jeder Zug als eigener Satz (eine der 768 Zugansagen)
// und die Zahl in einem ganzen Satz (je Wert aufgenommen, tools/stimme.mjs); kein Zug wird mitten in einen Satz geklebt. Die übrigen Sätze sind fest.
// Nicht hier: lageZug und droht (gegnerSatz), die tools/stimme.mjs im Baum schon ganz sammelt („Der Gegner spielt g6.“; außerhalb grundSprich); Gründe aus widerlegung.js;
// Sätze mit Zuglisten (systemWo, autopilotWo, kFolge und kDanach: je Zug ein Satz in grundSprich). Ab kBest: „Warum?“ (kette), „Andere Variante“ (andere), Kopf des Plans.
export const SPRICH={
 gleich:'{zug}. Das ist so gut wie der beste Zug. {best}.',
 gleichBaum:'{zug}. Das ist so gut wie der Zug deines Repertoires. {best}.',
 gleichLinie:'{zug}. Das ist so gut wie der Zug dieser Übung. {best}.',
 nochBesser:'Noch besser ist dieser Zug. {best}.',
 ungenau:'{zug}. Das ist ungenau. Besser ist dieser Zug. {best}.',
 fehler:'{zug}. Das ist ein Fehler. Richtig ist dieser Zug. {best}.',
 repertoire:'Dein Repertoire spielt hier einen anderen Zug. {haupt}.',
 linieHier:'Diese Übung spielt hier einen anderen Zug. {haupt}.',
 klein:'Stockfish zieht diesen Zug vor. {best}. Der Unterschied ist mit {cp} Bauern klein.',
 ohneGrund:'Stockfish zieht diesen Zug vor. {best}. Der Unterschied beträgt {cp} Bauern. Einen einfachen Grund dafür gibt es hier nicht.',
 entschieden:'Stockfish zieht diesen Zug vor. {best}. Der Unterschied ist entscheidend.',
 abwGrund:'Zug {nr}. {zug}. {was}. Richtig war dieser Zug. {best}.',
 abwUngenau:'Zug {nr}. {zug}. Das war ungenau. Richtig war dieser Zug. {best}.',
 abwFehler:'Zug {nr}. {zug}. Das war ein Fehler. Richtig war dieser Zug. {best}.',
 abwSpielbar:'Zug {nr}. {zug}. Das geht auch. Besser ist dieser Zug. {best}.',
 abwGleich:'Zug {nr}. {zug}. Genauso gut ist dieser Zug. {best}.',
 zeigen:'Hier spielst du diesen Zug. {best}.',
 uebersieht:'{zug}. Das übersieht diesen Zug. {z}.',
 uebersiehtDrohung:'{zug}. Das übersieht die Drohung. {z}.',
 kBest:'Am stärksten ist hier dieser Zug. {best}.',
 kPlatz:'{zug}. Dein Zug steht auf Platz {platz}.',
 kNicht:'{zug}. Dein Zug ist nicht unter den {n} besten.',
 kVerlockend:'Verlockend ist dieser Zug. {zug}. Viele spielen ihn hier.',
 kKostet:'{zug}. Dieser Zug ist schwächer. Der Unterschied beträgt {cp} Bauern.',
 kFalle:'{zug}. Dieser Zug läuft in die Falle {name}.',
 kRep:'Stockfish zieht diesen Zug vor. {best}. Der Unterschied beträgt {cp} Bauern. Für dein Repertoire zählt das nicht.',
 kLinie:'Stockfish zieht diesen Zug vor. {best}. Der Unterschied beträgt {cp} Bauern. Die Übung bleibt bei diesem Zug. {zug}.',
 planMehr:'Stockfish sieht noch mehr in diesem Zug. {zug}. Der Unterschied beträgt {cp} Bauern.',
 systemMehr:'{haupt}. Dieser Zug ist hier stärker. Der Unterschied beträgt {cp} Bauern.',
 planStark:'Dein Plan ist dieser Zug. {plan}. Beide Züge sind richtig.',
 falleWar:'Die Falle war dieser Zug. {zug}.',
 aStatt:'{zug}. Statt dieses Zuges spielt der Gegner auch diesen. {anders}.',
 aAnteil:'{anders}. Dieser Zug kommt in {p} von hundert Partien.',
 aAntwort:'Darauf spielst du diesen Zug. {antwort}.',
};
// Werte der Zahlensätze (für tools/stimme.mjs): Zugnummern wie die Bausteine „Zug“ + „3“ (ST.1, bis 40); je Schlüssel die Werte seiner Zahl (der eine
// Platzhalter, der kein Zug ist): Abstand wie widerlegung.js bauern (eine Stelle nach dem Komma), klein bis SPIELBAR_CP, sonst bis zur Kappe; Platz und
// Zahl der Rangliste bis RANG_N; Anteil in Prozent wie proz (1 bis 99). Die Namen der Fallen (kFalle) sammelt tools/stimme.mjs aus den Daten.
const cpVon=(a,b)=>Array.from({length:(b-a)/10+1},(_,i)=>Wl.bauern(a+i*10)),bisN=n=>Array.from({length:n},(_,i)=>String(i+1));
// kette rechnet den Abstand aus zwei gekappten Werten (kappe je Seite): bis zur doppelten Kappe; alle Abstände sprechen denselben Satz
export const SPRICH_WERTE={nr:bisN(40),klein:cpVon(0,K.SPIELBAR_CP),ohneGrund:cpVon(K.SPIELBAR_CP,K.KAPPE_CP),kKostet:cpVon(K.SPIELBAR_CP,2*K.KAPPE_CP),
 kRep:cpVon(0,2*K.KAPPE_CP),kLinie:cpVon(0,2*K.KAPPE_CP),planMehr:cpVon(0,2*K.KAPPE_CP),systemMehr:cpVon(0,2*K.KAPPE_CP),kPlatz:bisN(K.RANG_N),kNicht:bisN(K.RANG_N),aAnteil:bisN(99)};
const ZUG_RE='…?(?:[KDTLS][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0(?:-0)?)(?:=[DTLS])?[+#]?',
 FELD_RE={zug:ZUG_RE,best:ZUG_RE,haupt:ZUG_RE,z:ZUG_RE,anders:ZUG_RE,antwort:ZUG_RE,plan:ZUG_RE,cp:'\\d+,\\d',nr:'\\d+',platz:'\\d+',n:'\\d+',p:'\\d+',was:'[^;:]+?',name:'[^;]+?'},
 SPRICH_RE=Object.entries(SPRICH).map(([k,s])=>{const N=[],q=FEST[k].split(/(\{\w+\})/).map(x=>{const m=x.match(/^\{(\w+)\}$/);if(!m)return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');N.push(m[1]);return`(${FELD_RE[m[1]]})`}).join('');
  return[new RegExp('(?<=^|\\s)'+q+'(?=\\s|$)','g'),N,s,FEST[k].length]}).sort((a,b)=>b[3]-a[3]); // längere zuerst: „Zug 3: … ist so gut wie …“ vor „… ist so gut wie …“
// angezeigter Text (deutsche Notation) -> Sprechfassung; Text ohne solche Sätze bleibt, wie er ist
export const sprich=t=>SPRICH_RE.reduce((a,[re,N,s])=>a.replace(re,(...m)=>fuell(s,Object.fromEntries(N.map((n,i)=>[n,m[i+1]])))),String(t));

// SG.3 Gründe als eigener Satz: „Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.“ spricht „Ld6. Das greift den Bauern auf h2 an.
// Das ist die beste Verteidigung.“ Teilsätze im Wortlaut von widerlegung.js, warum.js und vertiefung.js FEST (tests/sg3.test.mjs), verbunden wie dort
// liste() („, “ und „ und “). Umgeformt wird ein Satz nur, wenn jeder Teil hier steht (sonst bleibt er: Abzug „greift mit … an“, „nimmt … das Feld“,
// Abstände in Bauern, „die 7. Reihe“), der Satz nicht schon ganz aufgenommen ist (im Baum, aus den Daten) und jeder neue Satz ganz da ist: ganz(t) ->
// gibt es einen Clip für den ganzen Satz (voice.js ganz; so spricht vor der Aufnahme alles wie bisher). Werte je Platz: art = geschlagene, angegriffene, gedeckte, gerettete Einheit (nie der König; ein Bauer nie auf
// der 1. oder 8. Reihe), frei = Läufer, Turm, Dame, entwickelt = Figur; fesselt nur vor dem König oder einer wertvolleren Einheit, ein Bauer nur vor
// König oder Dame (widerlegung.js fesselbar). Teile mit einem Zug sprechen ihn als eigenen Satz (z). Steht der Zug schon als Satz davor („Deine Antwort:
// hxg3. hxg3 schlägt …“), fällt er weg: „Deine Antwort: hxg3. Das schlägt den Läufer auf g3.“
const EINH={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},FELDER=[...'abcdefgh'].flatMap(a=>[...'12345678'].map(n=>a+n)),
 auf=t=>FELDER.filter(f=>t!='p'||!/[18]/.test(f[1])),artAuf=(T,p='z')=>[...T].flatMap(t=>auf(t).map(f=>({art:EINH[t],[p]:f}))),
 FESSEL={p:'kq',n:'rqk',b:'rqk',r:'qk',q:'k'},LINIEN=[...'abcdefgh'].map(l=>({l}));
export const GRUND={
 matt:{t:'setzt matt'},schach:{t:'gibt Schach'},still:{t:'ist ein stiller Zug'},einziger:{t:'ist der einzige legale Zug'},beste:{t:'ist die beste Verteidigung'},
 verlustEntscheidend:{t:'ist erzwungen: Jeder andere Zug verliert entscheidend'},verlustMatt:{t:'ist erzwungen: Jeder andere Zug führt zum Matt'},
 rochiert:{t:'bringt den König aus der Mitte'},zentrum:{t:'besetzt das Zentrum'},entwickeltFigur:{t:'entwickelt eine Figur'},
 schlaegt:{t:'schlägt {art} auf {z}',w:artAuf('pnbrq')},greift:{t:'greift {art} auf {z} an',w:artAuf('pnbrq')},deckt:{t:'deckt {art} auf {z}',w:artAuf('pnbrq')},
 rettet:{t:'bringt {art} von {z} in Sicherheit',w:artAuf('pnbrq')},frei:{t:'gibt {art} auf {f} frei',w:artAuf('brq','f')},
 fesselt:{t:'fesselt {art} auf {z} an {hinter}',w:Object.entries(FESSEL).flatMap(([t,H])=>artAuf(t).flatMap(o=>[...H].map(h=>({...o,hinter:EINH[h]}))))},
 kontrolliert:{t:'kontrolliert das Feld {z}',w:FELDER.map(z=>({z}))},entwickelt:{t:'entwickelt {art}',w:[...'nbrq'].map(t=>({art:EINH[t]}))},
 sperrt:{t:'sperrt die {l}-Linie',w:LINIEN},oeffnet:{t:'öffnet die {l}-Linie',w:LINIEN},
 umwandlung:{t:'wandelt den Bauern in {art} um',w:['einen Springer','einen Läufer','einen Turm','eine Dame'].map(art=>({art}))},
 vor:{t:'bereitet {z} vor',s:'Das bereitet diesen Zug vor.'},verhindert:{t:'verhindert {z}',s:'Das verhindert diesen Zug.'},
 drohtMatt:{t:'droht Matt mit {z}',s:'Das droht Matt mit diesem Zug.'},drohtUmwandlung:{t:'droht die Umwandlung mit {z}',s:'Das droht die Umwandlung mit diesem Zug.'},
 droht:{t:'droht {z}',s:'Das droht diesen Zug.'}, // SG.3 (a): FEST.droht (gegnerSatz) außerhalb des Baums
};
// alle ganzen Sätze der Gründe (für tools/stimme.mjs): „Das {Teil}.“ je Wert, bei Teilen mit Zug der feste Satz s (der Zug folgt als eigener Satz)
export const grundSaetze=()=>[...new Set(Object.values(GRUND).flatMap(g=>g.s?[g.s]:(g.w||[{}]).map(v=>'Das '+fuell(g.t,v)+'.')))];
let GS=null;const GRUND_ZUG=Object.values(GRUND).filter(g=>g.s).map(g=>[new RegExp('^'+g.t.replace('{z}','('+ZUG_RE+')')+'$'),g.s]),
 GRUND_RE=new RegExp('(?<=^|\\s)('+ZUG_RE+') ([a-zäöü][^.!?]*)\\.(?=\\s|$)','g'),
 grundTeil=x=>{const d='Das '+x+'.';if((GS??=new Set(grundSaetze())).has(d))return[d];for(const [re,s] of GRUND_ZUG){const m=x.match(re);if(m)return[s,m[1]]}return null};
// SG.3 (a): „Der Gegner spielt exf6.“ (lageZug) außerhalb des Baums als fester Satz mit dem Zug als eigenem Satz: „Der Gegner spielt diesen Zug. exf6.“
// (im Baum ganz gesammelt, dort bleibt er; tools/stimme.mjs sammelt LAGE_SPRICH)
export const LAGE_SPRICH='Der Gegner spielt diesen Zug.';
const LAGE_RE=new RegExp('(?<=^|\\s)'+FEST.lageZug.replace('.','\\.').replace('{zug}','('+ZUG_RE+')')+'(?=\\s|$)','g');
// SG.3 (b): Zugfolge und Rangliste aus „Warum?“ (kFolge, kDanach) je Zug ein Satz: „So geht es nach Sf3 weiter: Sc6 Lb5 a6.“ spricht „Sf3. So geht es
// weiter. Sc6. Lb5. a6.“, „Danach kommen Sc6, Lb5 (0,3 Bauern dahinter) und a6.“ spricht „Danach kommen diese Züge. Sc6. Lb5. Der Unterschied beträgt
// 0,3 Bauern. a6.“ (der Satz mit der Zahl ist je Wert gesammelt, SPRICH kRep); tools/stimme.mjs sammelt FOLGE_SPRICH
export const FOLGE_SPRICH={folge:'So geht es weiter.',danach1:'Danach kommt dieser Zug.',danach:'Danach kommen diese Züge.'};
const UNTERSCHIED='Der Unterschied beträgt {cp} Bauern.',ZUG_ALLEIN=new RegExp('^'+ZUG_RE+'$'),DANACH_TEIL=new RegExp('^('+ZUG_RE+')(?: \\((\\d+,\\d) Bauern dahinter\\))?$'),
 FOLGE_RE=new RegExp('(?<=^|\\s)'+FEST.kFolge.replace('.','\\.').replace('{zug}','('+ZUG_RE+')').replace('{folge}','([^.!?]+)')+'(?=\\s|$)','g'),
 DANACH_RE=new RegExp('(?<=^|\\s)'+FEST.kDanach.replace('.','\\.').replace('{liste}','([^.!?]+)')+'(?=\\s|$)','g'),
 folgeSprich=(a,z,f,ganz,M)=>{const F=f.split(' ');return ganz(a)||!F.every(x=>ZUG_ALLEIN.test(x))||!ganz(FOLGE_SPRICH.folge)?a:M+z+'. '+FOLGE_SPRICH.folge+' '+F.map(x=>x+'.').join(' ')+M},
 danachSprich=(a,l,ganz,M)=>{const L=l.split(/, | und /).map(x=>x.match(DANACH_TEIL)),f=L.length>1?FOLGE_SPRICH.danach:FOLGE_SPRICH.danach1;
  if(ganz(a)||!L.every(Boolean)||!ganz(f))return a;const T=L.map(([,z,cp])=>[z+'.',cp&&fuell(UNTERSCHIED,{cp})]);
  return T.every(([,u])=>!u||ganz(u))?M+f+' '+T.flat().filter(Boolean).join(' ')+M:a};
// SG.3 (c): Züge des Gegners aus den verwandten Stellungen (systemWo, autopilotWo; gegenVon, höchstens AUTOPILOT_NENNEN) je Zug ein Satz: „Gegen …e6
// und …c5 ist Ld3 dein Zug; hier spielt dein Repertoire c4.“ spricht „Ld3. Das ist dein Zug gegen diese Züge. …e6. …c5. Dein Repertoire spielt hier
// einen anderen Zug. c4.“ (nennt der nächste Satz den Zug des Repertoires gleich zuerst, systemMehr, fällt „c4.“ hier weg), „Gegen …e6 ist Ld3 dein
// Zug, hier nicht.“ spricht „Ld3. Das ist dein Zug gegen diesen Zug. …e6. Hier aber nicht.“; tools/stimme.mjs sammelt WO_SPRICH
export const WO_SPRICH={gegen1:'Das ist dein Zug gegen diesen Zug.',gegen:'Das ist dein Zug gegen diese Züge.',nicht:'Hier aber nicht.'};
const WO_REP=SPRICH.repertoire.split(' {')[0],woRe=k=>new RegExp('(?<=^|\\s)'+FEST[k].replace(/[.;]/g,'\\$&').replace('{gegen}','([^.!?;,]+(?:, [^.!?;,]+)*)')
  .replace('{zug}','('+ZUG_RE+')').replace('{haupt}','('+ZUG_RE+')')+'(?=\\s|$)','g'),SYSTEM_WO_RE=woRe('systemWo'),AUTOPILOT_WO_RE=woRe('autopilotWo'),
 woSprich=(a,l,z,schluss,ende,ganz,M)=>{const L=l.split(/, | und /),f=L.length>1?WO_SPRICH.gegen:WO_SPRICH.gegen1;
  return ganz(a)||!L.every(x=>ZUG_ALLEIN.test(x))||!ganz(f)||!ganz(schluss)?a:M+z+'. '+f+' '+L.map(x=>x+'.').join(' ')+' '+schluss+ende+M},
 systemWoSprich=(a,l,z,h,n,ganz,M)=>woSprich(a,l,z,WO_REP,n.startsWith(' '+h+' ')||n.startsWith(' '+h+'.')?'':' '+h+'.',ganz,M);
// Sprechfassung der Gründe (die Läufe, als letzter Schritt vor ctx.say); Text, der ganz aufgenommen ist, bleibt. M markiert Anfang und Ende jedes Grundes (grundBlasen).
// vor = was die Blase davor gesprochen hat: endet sie mit dem Zug („Der Gegner spielt diesen Zug. Dg3.“), fällt er am Anfang dieser Blase weg („Das droht diesen Zug. Dxg7.“)
const gs=(t,ganz,M='',vor='')=>t==null||ganz(t)?t:String(t).replace(GRUND_RE,(a,z,r,i,s)=>{const T=r.split(/, | und /).map(grundTeil);
 if(!T.every(Boolean)||ganz(a)||!T.every(([d])=>ganz(d)))return a;
 const p=s.slice(0,i);return(p.endsWith(' '+z+'. ')||p==z+'. '||!p.trim()&&(' '+(vor??'').trim()).endsWith(' '+z+'.')?'':z+'. ')+T.map(([d,y])=>M+(y?d+' '+y+'.':d)).join(' ')+M})
 .replace(LAGE_RE,(a,z)=>ganz(a)||!ganz(LAGE_SPRICH)?a:M+LAGE_SPRICH+' '+z+'.'+M)
 .replace(FOLGE_RE,(a,z,f)=>folgeSprich(a,z,f,ganz,M)).replace(DANACH_RE,(a,l)=>danachSprich(a,l,ganz,M))
 .replace(SYSTEM_WO_RE,(a,l,z,h,i,s)=>systemWoSprich(a,l,z,h,s.slice(i+a.length),ganz,M)).replace(AUTOPILOT_WO_RE,(a,l,z)=>woSprich(a,l,z,WO_SPRICH.nicht,'',ganz,M));
export const grundSprich=(t,ganz,vor)=>gs(t,ganz,'',vor);
// SG.3 (d) Grund als eigener Satz in eigener Blase: angezeigt t, gesprochen w -> [[angezeigt, gesprochen], …]. Wird w umgeformt, steht jeder Grund
// in einer eigenen Blase („exf6.“ | „Das schlägt den Springer auf f6.“), angezeigt wie gesprochen; was davor und danach steht, bleibt je eine Blase.
// Passen Anzeige und Sprechfassung nicht Grund für Grund zueinander, bleibt es eine Blase wie bisher (gesprochen grundSprich)
const GM='\u0001',teile=x=>x.split(/\s*\u0001\s*/).filter(Boolean);
export const grundBlasen=(t,w,ganz,vor)=>{const W=gs(w,ganz,GM,vor);if(W==null||!W.includes(GM))return[[t,w]];
 const a=teile(gs(t,ganz,GM,vor)??''),b=teile(W);return a.length==b.length?a.map((x,i)=>[x,b[i]]):[[t,W.replaceAll(GM,'')]]};
