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
import {Chess} from './chess.js';
import * as Bm from './baum.js';
import * as Wl from './widerlegung.js';
import * as Wa from './warum.js';
import * as Fr from './faustregeln.js';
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
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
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

// Zug des Systems aus den verwandten Stellungen: die anderen Antworten des Gegners auf denselben Zug (Geschwister im Baum).
// Der häufigste eigene Zug dort, wenn mindestens AUTOPILOT_MIN Geschwister ihn haben -> {zug, gegen:[SAN des Gegners]} oder null
export function systemZug(B,id){const P=Bm.positionen(B),p=P.get(id);if(p?.eltern==null)return null;const z=new Map;
 for(const k of B.K[p.eltern].g||[]){if(!k.n||k.n==id)continue;const e=B.K[k.n]?.e;if(!e)continue;const pk=P.get(k.n),san=pk?.pfad.at(-1);if(!san)continue;
  const m=Wl.zug(pk.fen,e.m);if(!m)continue;(z.get(m.san)||z.set(m.san,[]).get(m.san)).push(san)}
 let best=null;for(const [zug,gegen] of z)if(!best||gegen.length>best.gegen.length)best={zug,gegen};
 return best&&best.gegen.length>=K.AUTOPILOT_MIN?best:null}

// ---------- Werte: erst die vorgerechneten, dann die Rechnung im Browser
async function zeilen(q,fen,o){const v=q.wert?.(fen),L=v&&Wl.lies(fen,v);if(L)return{...L,quelle:'wert'};if(!q.rechne)return null;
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
//  cp, bestCp, autopilot:{zug, gegen}|null, weg (Ergebnis entlang der Zeile, siehe weg)|null, folge (widerlegung.js)|null,
//  mehr (urteilMehr hat noch etwas zu rechnen), gruende:[{art, text}], satz, fertig; nach urteilMehr dazu neu:[{art, text}]}
export async function urteilKurz(fen,zug,quellen={}){const m=Wl.zug(fen,zug);if(!m)throw new Error('Zug nicht legal: '+zug);
 const q=quellen,u=Wl.uci(m),k=knoten(q.baum,fen),e=k?.n?.e,haupt=e?Wl.zug(fen,e.m)?.san??null:null,
  ok=(e?.ok||[]).map(s=>Wl.zug(fen,s)?.san).filter(Boolean);
 const o={fen,zug:m.san,uci:u,stufe:null,rang:null,abstand:null,bester:haupt,haupt,quelle:null,cp:null,bestCp:null,autopilot:null,weg:null,folge:null,mehr:false,gruende:[],satz:'',fertig:true};
 let ich=null;
 if(haupt&&(m.san==haupt||ok.includes(m.san))){o.quelle='baum';o.stufe=m.san==haupt?'bester':'gleich';o.rang=m.san==haupt?1:null;o.abstand=m.san==haupt?0:null}
 else{const w=await zeilen(q,fen,{alle:false,multi:K.MULTI});
  if(!w?.z.length){o.fertig=false;o.satz=FEST.offen;return o}
  o.quelle=w.quelle;
  const i=w.z.findIndex(x=>x.uci==u);ich=w.z[i];if(i<0){ich=await nachher(q,m);if(!ich){o.fertig=false;o.satz=FEST.offen;return o}}
  const b=w.z[0];o.rang=i<0?null:i+1;o.cp=ich.cp;o.bestCp=b.cp;
  // gleich bewertete Züge vor dem gespielten zählen nicht als „besser“
  if(i>0&&ich.cp==b.cp)o.rang=1;
  o.abstand=Math.max(0,kappe(b.cp)-kappe(ich.cp));
  // jeder Vergleichssatz nennt den Zug, an dem Rang und Abstand gemessen sind; der Zug des Repertoires steht in haupt
  o.bester=o.rang==1?m.san:b.san;
  o.stufe=stufeVon(o.rang,o.abstand,Wl.vorschau(fen,ich.pv,Wl.K.WEG_MAX).n)}
 const schlecht=['ungenau','fehler'].includes(o.stufe);
 // Autopilot: der gespielte Zug ist der Zug des Systems aus den verwandten Stellungen, hier aber schlechter als der Zug des Baums
 if(k&&haupt&&m.san!=haupt&&schlecht){const s=systemZug(k.B,k.id);if(s&&s.zug==m.san)o.autopilot=s}
 if(schlecht){o.weg=ich?weg(m.after,ich.pv.slice(1)):null;o.mehr=!!rechneVon(q)}
 o.gruende=gruende(o,q);o.satz=satz(o);return o}
const rechneVon=q=>q.rechne||(q.wert&&(f=>q.wert(f)));
// Rest auf Abruf: bei ungenau und Fehler die Folge, was der Gegner jetzt tut (widerlegung.js); Gründe und Satz neu, Stufe bleibt.
// neu = Gründe, die die Kurzfassung noch nicht gesagt hat: der Ablauf sagt beim Zeigen der Folge nur sie, nie den Satz noch einmal.
export async function urteilMehr(o,quellen={}){if(!o.mehr)return o;const r={...o,mehr:false};
 try{r.folge=await Wl.widerlegung(o.fen,o.zug,rechneVon(quellen));if(!r.folge.fertig)r.fertig=false}catch{r.folge=null}
 r.gruende=gruende(r,quellen);r.satz=satz(r);const alt=new Set(o.gruende.map(g=>g.text));r.neu=r.gruende.filter(g=>!alt.has(g.text));return r}
// Alles auf einmal (Werkzeug, Tests): urteilKurz, dann urteilMehr.
export async function urteil(fen,zug,quellen={}){return urteilMehr(await urteilKurz(fen,zug,quellen),quellen)}

// ---------- Gründe aus den vorhandenen Bausteinen
// Die Folge ist nur dann ein Grund, wenn sie mit Matt oder einem gesicherten Gewinn endet. Bei stillen Zügen bricht sie nach
// FOLGE_MAX Halbzügen ab (ende 'max'), oft mitten in einem Tausch; deren Material ist kein Grund.
const FOLGE_ENDE=['gewinn','matt'];
function gruende(o,q){const G=[],x=Wa.eintrag(q.warum,o.fen,o.zug),y=o.bester&&o.bester!=o.zug?Wa.eintrag(q.warum,o.fen,o.bester):null;
 if(o.stufe=='bester'||o.stufe=='gleich'){if(x?.warum)G.push({art:'warum',text:x.warum});return G}
 const nicht=y?.nicht?.find(n=>n.m==o.zug)?.s;if(nicht)G.push({art:'warum',text:nicht});
 // vor urteilMehr (oder wenn die Folge nicht zu rechnen war) zählt der Weg entlang der schon gelieferten Zeile
 // (trägt die Folge nicht, bleibt der Weg Grund: was die Kurzfassung gesagt hat, nimmt urteilMehr nicht zurück)
 if(o.folge&&FOLGE_ENDE.includes(o.folge.ende)&&o.folge.ergebnis.art!='nichts')G.push({art:'folge',text:o.folge.ergebnis.satz});
 else if(o.weg)G.push({art:'folge',quelle:'weg',text:o.weg.satz});
 if(o.stufe!='spielbar')for(const r of Fr.erkenne(o.fen,o.zug))if(Fr.REGEL[r.id]?.art=='warnung')G.push({art:'faustregel',id:r.id,text:Fr.REGEL[r.id].regel});
 const un=q.unterschied?.(o.fen,o.zug,o.bester);if(un)G.push({art:'unterschied',text:un});
 if(y?.warum)G.push({art:'warum',text:y.warum});
 // ehrlich: kein einfacher Grund, nur der Abstand aus der Rechnung; steht die Folge noch aus (mehr), sagt das erst urteilMehr
 if(!G.length&&!o.mehr&&o.abstand!=null&&o.bester){const t=o.abstand>=K.KAPPE_CP?FEST.entschieden:o.abstand<=K.SPIELBAR_CP?FEST.klein:FEST.ohneGrund;
  G.push({art:'abstand',text:fuell(t,{best:o.bester,cp:Wl.bauern(o.abstand)})})}
 return G}

// ---------- Der Satz des Coachs: Rang, Grund, Urteil (PLAN 21.1)
export function satz(o){const t=[],v={zug:o.zug,best:o.bester};
 if(o.stufe=='bester')t.push(o.quelle=='baum'?FEST.haupt:FEST.bester);
 else if(o.stufe=='gleich')t.push(fuell(o.quelle=='baum'?FEST.gleichBaum:FEST.gleich,v));
 else if(o.stufe=='spielbar')t.push(o.rang==3?FEST.rang3:o.rang==2?FEST.rang2:FEST.rangWeiter,fuell(FEST.nochBesser,v));
 else if(o.stufe){if(o.autopilot)t.push(FEST.autopilot,fuell(FEST.autopilotWo,{zug:o.zug,gegen:liste(o.autopilot.gegen.slice(0,K.AUTOPILOT_NENNEN).map(s=>'…'+s))}));
  t.push(fuell(o.stufe=='fehler'?FEST.fehler:FEST.ungenau,v))}
 if(o.quelle!='baum'&&o.haupt&&o.haupt!=o.zug&&o.haupt!=o.bester)t.push(fuell(FEST.repertoire,{haupt:o.haupt}));
 for(const g of o.gruende)if(!t.includes(g.text))t.push(g.text);
 if(o.stufe=='spielbar')t.push(FEST.gehtAuch);
 if(!o.fertig)t.push(FEST.offen);
 return t.join(' ')}
