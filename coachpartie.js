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
import * as Wa from './warum.js';
import * as Fr from './faustregeln.js';
import {de as deStd} from './explain.js';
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
 const q=quellen,u=Wl.uci(m),k=knoten(q.baum,fen),e=k&&eigenZug(k.B,k.n,q.system),haupt=e?Wl.zug(fen,e.m)?.san??null:null,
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
 abgewichen:'Abgewichen bist du in Zug {nr}.',
 karten:'Diese Stellungen kommen als Karten wieder.',
 nochEine:'Noch eine Runde mit anderer Variante?',
});
// Knöpfe der Wahl bei „spielbar“ (Beschriftung, nicht gesprochen)
export const WAHL={meine:'In meiner Variante weiter',haupt:'Zurück zur Hauptvariante'};
export const schluessel=(fen,san)=>epd(fen)+'|'+san;
// vor dem Zug nur, was die Stelle einordnet; Fallen-Notizen verraten oft die Lösung und kommen erst nach dem Zug (PLAN 21.5:
// der Coach stellt die Falle, er kündigt sie nicht an)
const HINWEIS=['uebergang','umstellung'],NACHHER=['falle','falle-gegen'];

// Knoten zu einer Stellung im Baum einer Farbe, gleich wer am Zug ist -> {B, id, n} oder null
function knotenBei(B,fen){if(!B?.K)return null;const id=index(B).get(epd(fen));return id==null?null:{B,id,n:B.K[id]}}
const systemIndex=(B,system)=>system==null?-1:(B.systeme||[]).findIndex(x=>x.id==system);

// Kandidaten für den Gegnerzug, erste Quelle mit Antwort: vorrat(fen) -> [{m|san, a}] (Spur vr, Zugriff nur hier), Baum (g nach Anteil,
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
// zusatz = weitere Texte zur Stelle (Hinweise des Baums, Begleiter): durch denselben Filter, jeder Text einmal
export function lage({name=null,nameNeu=false,zug=null,kante=null,imBaum=true,warImBaum=true,soll=null,zusatz=[]},de=deStd){const t=[];
 if(name&&nameNeu)t.push(fuell(FEST.lageName,{name}));if(zug)t.push(fuell(FEST.lageZug,{zug}));
 if(!imBaum&&warImBaum)t.push(FEST.lageAussen);else if(imBaum&&!warImBaum)t.push(FEST.lageZurueck);
 if(kante?.k=='f')t.push(FEST.lageFehler);else{if(kante?.k=='a')t.push(FEST.lageAbweichung);if(kante?.h&&!enthaelt(kante.h,soll,de))t.push(kante.h)}
 for(const z of zusatz)if(z&&!t.includes(z)&&!enthaelt(z,soll,de))t.push(z);
 return t}

// Beim Zeigen der Folge (ungenau, Fehler) nur das sagen, was die Kurzfassung noch nicht gesagt hat: m = urteilMehr(kurz)
export const mehrSaetze=m=>({schritte:m.folge?.schritte||[],ergebnis:m.folge?.ergebnis||null,saetze:(m.neu||[]).map(g=>g.text)});

// runde(start, quellen, optionen) -> Zustand s
//  start   {system} (Zug 1 eines Systems; Farbe aus dem Baum) oder {farbe, pfad:[SAN] | fen} (Lektion, Falle, benannte Stellung)
//  quellen wie urteil (baum = {weiss, schwarz}, wert, rechne, warum …) und für den Gegner: vorrat, mensch (human.json), buch (book.json),
//          spiele(fen) -> Zug (Stockfish auf der Stufe), name(fen) -> Name außerhalb des Baums (openings.json),
//          begleite(farbe, sans) -> [{t}|Text] (Begleiter nach dem Gegnerzug; nur gegen den Coach, entscheidet der Aufrufer)
//  optionen rng, gesehen (Menge von schluessel), ende (Zugnummer; sonst 12 bis 15 per Zufall), mehr, luecken
// Ablauf: await s.schritt() -> {art:'gegner', san, fen, nach, quelle, anteil, neu} | {art:'du', fen, nr, lage:[Sätze], soll} |
//  {art:'ende', grund, text}; await s.antworte(san) -> {urteil (urteilKurz), aktion:'weiter'|'wahl'|'nochmal'|'zeigen', versuch, zug,
//  hinweise (Fallen-Notizen des Baums zur Stelle, erst wenn der Zug steht: weiter, zeigen, waehle)};
//  bei 'wahl' s.waehle('meine'|'haupt'); s.mehr(urteil) rechnet die Folge auf Abruf; s.beende(); s.abschluss()
export function runde(start={},quellen={},{rng=Math.random,gesehen=new Set,ende=null,mehr=false,luecken=false}={}){
 const q=quellen,system=start.system??null;let farbe=start.farbe??null;
 if(!farbe&&system)farbe=['weiss','schwarz'].find(f=>q.baum?.[f]?.systeme?.some(x=>x.id==system))??null;
 if(!farbe)throw new Error('Farbe oder System fehlt');
 const B=q.baum?.[farbe],seite=farbe=='weiss'?'w':'b',c=new Chess(start.fen||undefined),vor=[];if(!start.fen)for(const z of start.pfad||[])vor.push(c.move(z).san);
 const s={farbe,system,seite,fen:c.fen(),vor,hist:[],zuege:[],gesehen:new Set(gesehen),neuGesehen:[],ende:null,endeZug:ende??K.ENDE_VON+Math.floor(rng()*(K.ENDE_BIS-K.ENDE_VON+1)),
  name:null,imBaum:!!knotenBei(B,c.fen()),wert:null,offen:null,letzter:null};
 const uq={...q,system},nr=()=>+s.fen.split(' ')[5];
 const ziehen=(san,wer)=>{const ch=new Chess(s.fen),m=ch.move(san);s.hist.push({fen:s.fen,san:m.san,wer});s.fen=ch.fen();return m};
 const aus=(grund,text)=>{s.ende=grund;return{art:'ende',grund,text}};
 const sollAn=fen=>{const k=knoten(q.baum,fen),e=k&&eigenZug(k.B,k.n,system);return e?Wl.zug(fen,e.m)?.san??null:null};
 s.schritt=async()=>{if(s.ende)return{art:'aus'};if(s.offen)throw new Error('Erst antworten oder wählen');
  const ch=new Chess(s.fen);
  if(ch.isCheckmate())return aus('matt',FEST.endeMatt);if(ch.isGameOver())return aus('remis',FEST.endeRemis);
  if(s.wert!=null&&Math.abs(s.wert)>=K.ENTSCHIEDEN_CP)return aus('entschieden',FEST.endeEntschieden);
  if(ch.turn()!=seite){const fen=s.fen,g=await gegnerZug(fen,q,{rng,gesehen:s.gesehen,farbe,system,mehr,luecken});
   if(!g)return aus('offen',FEST.endeOffen);
   if(!s.gesehen.has(g.schluessel)){s.gesehen.add(g.schluessel);s.neuGesehen.push(g.schluessel)}
   ziehen(g.san,'gegner');s.letzter=g;return{art:'gegner',san:g.san,fen,nach:s.fen,quelle:g.quelle,anteil:g.anteil,neu:g.neu,kante:g.kante}}
  if(nr()>s.endeZug)return aus('zug',FEST.endeZug);
  const k=knotenBei(B,s.fen),imBaum=!!k,name=k?Bm.positionen(B).get(k.id)?.name??null:q.name?.(s.fen)??null,soll=sollAn(s.fen);
  // was der Gegnerzug ändert: Hinweise des Baums zur Stelle (ohne den zum Gegnerfehler, den sagt lageFehler) und der Begleiter
  // (der geht den Weg ab Grundstellung: ohne ihn, also bei Start ab bloßer Stellung, schweigt er)
  const hw=k?Bm.hinweise(B,k.id):[],zusatz=[...hw.filter(h=>HINWEIS.includes(h.art)).map(h=>h.text),
   ...(start.fen?[]:q.begleite?.(farbe,[...vor,...s.hist.map(h=>h.san)])||[]).map(b=>b?.t??b)];
  const l=lage({name,nameNeu:!!name&&name!=s.name,zug:s.letzter?.san??null,kante:s.letzter?.kante??null,imBaum,warImBaum:s.imBaum,soll,zusatz});
  if(name)s.name=name;s.imBaum=imBaum;s.letzter=null;
  s.offen={fen:s.fen,nr:nr(),ply:s.hist.length,soll,versuche:[],urteil:null,wahl:null,gezeigt:false,gespielt:null,
   hinweise:hw.filter(h=>NACHHER.includes(h.art)).map(h=>h.text)};
  return{art:'du',fen:s.fen,nr:nr(),lage:l,soll}};
 const fertig=(san,wert)=>{const x=s.offen;ziehen(san,'ich');x.gespielt=Wl.zug(x.fen,san).san;s.wert=wert;s.zuege.push(x);s.offen=null};
 s.antworte=async san=>{const x=s.offen;if(!x||x.wahlUrteil&&!x.wahl)throw new Error('Kein Zug erwartet');
  const r=await urteilKurz(x.fen,san,uq);x.versuche.push({san:r.zug,stufe:r.stufe});if(!x.urteil)x.urteil=r;
  const best=r.haupt??r.bester,wertVon=z=>z==r.zug?r.cp:z==r.bester&&r.bestCp!=null?r.bestCp:null;
  // spielbar außerhalb des Baums: keine Hauptvariante, zu der es zurückginge, also weiter
  if(r.stufe=='spielbar'&&r.haupt){x.wahlUrteil=r;return{urteil:r,aktion:'wahl',versuch:x.versuche.length,zug:best}}
  if(r.stufe=='ungenau'||r.stufe=='fehler'){
   if(x.versuche.filter(v=>v.stufe=='ungenau'||v.stufe=='fehler').length<K.VERSUCHE||!best)return{urteil:r,aktion:'nochmal',versuch:x.versuche.length,zug:null};
   x.gezeigt=true;fertig(best,wertVon(best));return{urteil:r,aktion:'zeigen',versuch:x.versuche.length,zug:best,hinweise:x.hinweise}}
  fertig(r.zug,r.cp);return{urteil:r,aktion:'weiter',versuch:x.versuche.length,zug:r.zug,hinweise:x.hinweise}};
 s.waehle=w=>{const x=s.offen,r=x?.wahlUrteil;if(!r)throw new Error('Keine Wahl offen');if(w!='meine'&&w!='haupt')throw new Error('Wahl: meine oder haupt');
  x.wahl=w;const z=w=='meine'?r.zug:r.haupt??r.bester;fertig(z,z==r.zug?r.cp:z==r.bester?r.bestCp:null);return{zug:z,hinweise:x.hinweise}};
 s.mehr=r=>urteilMehr(r,uq);
 s.beende=()=>{if(!s.ende){s.ende='wunsch';s.offen=null}return{art:'ende',grund:'wunsch',text:FEST.endeWunsch}};
 // Abschluss: wo abgewichen wurde (erster Versuch nicht der Zug des Repertoires bzw. nicht der beste), was merken (Gründe der
 // ungenauen Züge und Fehler), welche Stellen als Karten wiederkommen (Schlüssel wie baum.js: z|<epd>|<SAN>)
 s.abschluss=()=>{const ab=[],merk=[],karten=[];
  for(const x of s.zuege){const r=x.urteil;if(!r)continue;const soll=r.haupt??r.bester;
   if(r.stufe!='bester'&&!(r.stufe=='gleich'&&!r.haupt))ab.push({nr:x.nr,ply:x.ply,fen:x.fen,zug:r.zug,stufe:r.stufe,bester:r.bester,haupt:r.haupt,wahl:x.wahl,gezeigt:x.gezeigt});
   if(r.stufe=='ungenau'||r.stufe=='fehler'){if(soll)karten.push({id:'z|'+epd(x.fen)+'|'+soll,fen:x.fen,san:soll,nr:x.nr});
    for(const g of r.gruende)if(g.art!='abstand'&&!merk.includes(g.text))merk.push(g.text)}}
  const t=[ab.length?fuell(FEST.abgewichen,{nr:liste([...new Set(ab.map(a=>a.nr))].map(String))}):FEST.treu];
  if(karten.length)t.push(FEST.karten);t.push(FEST.nochEine);
  return{ende:s.ende,zuege:s.zuege.length,abweichungen:ab,merken:merk.slice(0,3),karten,gesehen:s.neuGesehen,saetze:t,satz:t.join(' ')}};
 return s}
