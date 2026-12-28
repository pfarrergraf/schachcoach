// Widerlegung als Folge mit Begründung (docs/vision-2500/PLAN.md, Abschnitt 15): aus einer Stellung und einem falschen Zug
// die nächsten Halbzüge mit einem Satz je Zug, bei jedem Zug des Verteidigers die Angabe, warum er nichts Besseres hat, und am
// Ende das Ergebnis auf dem Brett. Reines Modul: kein DOM, kein Speicher, keine eigene Rechnung. Stockfish kommt als übergebene
// Funktion `rechne`. Beschreibung: docs/widerlegung.md.
//
// rechne(fen, {alle}) -> [{cp, pv:[zug, ...], depth?}] (auch als Promise), eine Zeile je Kandidat (MultiPV), wie engine.js
//                `analyse` und tools/engine.mjs: cp aus Sicht der Seite am Zug nach dem ersten Zug der Zeile, Matt = ±(10000-10n).
//                Züge als UCI oder SAN. alle=true: Stellung des Verteidigers, die Erzwungen-Regeln brauchen eine Zeile für
//                jeden legalen Zug; alle=false: Stellung des Angreifers, die besten Züge genügen (für „ebenso gut“).
//                Wirft sie, liefert sie nichts oder ist die Zeit um, endet die Folge mit fertig:false.
// Angreifer = die Seite, die nach dem falschen Zug am Zug ist; Verteidiger = die Seite, die den falschen Zug gespielt hat.
import {Chess} from './chess.js';
import * as Bg from './begleiter.js';
export const V=1;

// Schwellen an einer Stelle (Begründung in docs/widerlegung.md)
export const K={
 FOLGE_MAX:7,        // PLAN: „bis zu sechs Halbzüge“, der Pflichtfall Tg4 Kf7 h7 Sg6+ Txg6 Kxg6 h8D hat sieben. Gelesen als:
                     // der erste Zug der Widerlegung und bis zu sechs weitere. Der Pflichtfall gilt.
 ERZWUNGEN_CP:150,   // jeder andere Zug des Verteidigers verliert mindestens so viel mehr: „erzwungen“
 GLEICH_CP:30,       // ein anderer Zug des Angreifers liegt höchstens so weit hinter dem besten: „ebenso gut“
 MATT_CP:9000,       // ab diesem Betrag ist ein Wert ein Matt; Abstände zwischen zwei Matts sind keine Bauern
 TIEFE_MIN:14,       // PLAN: mindestens Tiefe 14 oder eine Sekunde je Stellung (die App rechnet, das Modul meldet nur `tiefe`)
 BAUSTEINE_MAX:3,    // höchstens so viele Bausteine im Satz eines Zugs
};

const ART={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},
 DAT={p:'dem Bauern',n:'dem Springer',b:'dem Läufer',r:'dem Turm',q:'der Dame',k:'dem König'},
 EIN={p:'einen Bauern',n:'einen Springer',b:'einen Läufer',r:'einen Turm',q:'eine Dame'},
 MEHR={p:'Bauern',n:'Springer',b:'Läufer',r:'Türme',q:'Damen'},ZAHL=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht'],
 ZU={q:'Dame',r:'Turm',b:'Läufer',n:'Springer'},SEITE={w:'Weiß',b:'Schwarz'},W=Bg.WERT;
const anders=f=>f=='w'?'b':'w';
export const epd=fen=>fen.split(' ').slice(0,4).join(' ');
const UCI=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
// Zug als UCI oder SAN -> chess.js-Zug oder null
export function zug(fen,m){try{return new Chess(fen).move(typeof m=='string'&&UCI.test(m)?{from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}:m)}catch{return null}}
export const uci=m=>m.from+m.to+(m.promotion||'');
const matt=cp=>Math.abs(cp)>=K.MATT_CP;
export const bauern=cp=>(cp/100).toFixed(1).replace('.',',');
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a.at(-1);

// ---------- 1. Werte einer Stellung aus der Rechenfunktion
// -> {t, z:[{uci, san, cp, pv:[uci]}]} beste Zeile zuerst; jeder Zug jeder Zeile muss legal sein (sonst Fehler: falscher Stub)
export function lies(fen,r){const zeilen=Array.isArray(r)?r:r?.lines;if(!zeilen?.length)return null;const z=[],tiefen=[];
 for(const l of zeilen){const c=new Chess(fen),pv=[];
  for(const x of l.pv||[]){let m;try{m=c.move(UCI.test(x)?{from:x.slice(0,2),to:x.slice(2,4),promotion:x[4]}:x)}catch{m=null}
   if(!m)throw new Error('Zug '+x+' nicht legal in '+fen);pv.push(uci(m))}
  if(!pv.length||typeof l.cp!='number')throw new Error('Zeile ohne Zug oder Wert in '+fen);
  if(z.some(e=>e.uci==pv[0]))continue;z.push({uci:pv[0],san:zug(fen,pv[0]).san,cp:l.cp,pv});if(l.depth!=null)tiefen.push(l.depth)}
 z.sort((a,b)=>b.cp-a.cp);const t=r?.t??(tiefen.length?Math.min(...tiefen):null);return{t,z}}
async function werte(rechne,fen,alle){let r;try{r=await rechne(fen,{alle})}catch{return null}return lies(fen,r)}

// ---------- 2. Bausteine: was ein Zug auf dem Brett tut. Reine Geometrie aus der Stellung vor dem Zug (fen) und dem Zug.
// {t:'matt'}                 setzt matt
// {t:'schach'}               gibt Schach (ohne Matt)
// {t:'schlaegt', z}          schlägt die Einheit auf z (en passant: das Feld des geschlagenen Bauern)
// {t:'umwandlung'}           der Bauer wird umgewandelt (Figur aus dem Zug)
// {t:'drohtMatt', z}         nach dem Zug wäre z (SAN) Matt, wenn die andere Seite nichts täte (Nullzug); nicht bei Schach und
//                            nicht, wenn derselbe Zug (SAN) schon vor dem Zug Matt war
// {t:'drohtUmwandlung', z}   nach dem Zug wäre die Umwandlung z (SAN) möglich, wenn die andere Seite nichts täte; nicht bei
//                            Schach und nicht, wenn dieselbe Umwandlung schon vor dem Zug möglich war
// {t:'fesselt', f, z, h}     der gezogene Läufer, Turm oder die Dame auf f fesselt die Einheit auf z an den König oder eine
//                            wertvollere Figur auf h (z und h stehen auf einer Linie der Figur, dazwischen nichts)
// {t:'sperrt', l}            stiller Zug (kein Schach, kein Schlagen, keine Umwandlung): der gezogene Turm oder die Dame steht auf der Linie l (a–h) oder Reihe l (1–8), der gegnerische
//                            König steht auf der Nachbarlinie, und jedes Feld von l neben dem König ist von der Figur angegriffen
// {t:'greift', f, z}         die Figur auf f greift die Einheit auf z neu an (Regel aus begleiter.js: gleich- oder höherwertige
//                            Figur, zu wenig gedeckte Einheit; auch Abzug); nicht der König (das ist Schach)
// {t:'vor', z}               bereitet den eigenen Zug z vor (begleiter.js: erst jetzt möglich oder jetzt gestützt); nur als
//                            Rückfall, wenn sonst kein Baustein stimmt, mit dem nächsten eigenen Zug der Folge
const lage=(fen,san)=>{const m=zug(fen,san);if(!m)return null;return{fen,m,A:Bg.brett(fen),N:Bg.brett(m.after),ich:m.color,er:anders(m.color)}};
const RICHT={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};RICHT.q=[...RICHT.b,...RICHT.r];
const feld=(x,y)=>x>=0&&x<8&&y>=0&&y<8?String.fromCharCode(97+x)+(y+1):null,xy=f=>[f.charCodeAt(0)-97,+f[1]-1];
const nullStellung=x=>Bg.nullzug(x.m.after);
// Züge der ziehenden Seite, wenn die andere Seite aussetzen müsste
const nullZuege=x=>{const n=nullStellung(x);return n?new Chess(n).moves({verbose:true}):[]};
function fesselungen(x){const s=x.N[x.m.to],o=[];if(!RICHT[s.t])return o;const [x0,y0]=xy(x.m.to);
 for(const [dx,dy] of RICHT[s.t]){let i=1,f,erst=null;
  while((f=feld(x0+dx*i,y0+dy*i))){const e=x.N[f];i++;if(!e)continue;
   if(!erst){if(e.c!=x.er||e.t=='k')break;erst=f;continue}
   if(e.c==x.er&&(e.t=='k'||W[e.t]>W[x.N[erst].t]))o.push({t:'fesselt',f:x.m.to,z:erst,h:f});break}}
 return o}
function sperren(x){const s=x.N[x.m.to],o=[];if(!'rq'.includes(s.t)||/[+#]/.test(x.m.san)||x.m.captured||x.m.promotion)return o;
 const k=Object.keys(x.N).find(q=>x.N[q].t=='k'&&x.N[q].c==x.er),[kx,ky]=xy(k),[x0,y0]=xy(x.m.to),an=new Set(Bg.angriffe(x.N,x.m.to));
 if(Math.abs(kx-x0)==1){const F=[-1,0,1].map(d=>feld(x0,ky+d)).filter(Boolean);if(F.every(f=>f!=x.m.to&&an.has(f)))o.push({t:'sperrt',l:x.m.to[0]})}
 if(Math.abs(ky-y0)==1){const F=[-1,0,1].map(d=>feld(kx+d,y0)).filter(Boolean);if(F.every(f=>f!=x.m.to&&an.has(f)))o.push({t:'sperrt',l:x.m.to[1]})}
 return o}
// Drohungen nur, wenn sie neu sind: ein Zug mit derselben SAN war vor dem Zug nicht schon Matt bzw. nicht schon möglich
const vorher=x=>new Set(new Chess(x.fen).moves());
const drohMatt=x=>{if(/[+#]/.test(x.m.san))return[];const alt=vorher(x);return nullZuege(x).filter(g=>g.san.endsWith('#')&&!alt.has(g.san)).map(g=>g.san)};
const drohUmw=x=>{if(/[+#]/.test(x.m.san)||x.m.promotion)return[];const alt=new Set([...vorher(x)].map(t=>t.replace(/[+#]$/,'')));
 return nullZuege(x).filter(g=>g.promotion=='q'&&!alt.has(g.san.replace(/[+#]$/,''))).map(g=>g.san)};
const ziel=x=>x.m.flags.includes('e')?x.m.to[0]+x.m.from[1]:x.m.to;
const PRUEF={
 matt:x=>x.m.san.endsWith('#'),
 schach:x=>x.m.san.endsWith('+'),
 schlaegt:(x,b)=>!!x.m.captured&&b.z==ziel(x),
 umwandlung:x=>!!x.m.promotion,
 drohtMatt:(x,b)=>drohMatt(x).includes(b.z),
 drohtUmwandlung:(x,b)=>drohUmw(x).includes(b.z),
 fesselt:(x,b)=>fesselungen(x).some(p=>p.f==b.f&&p.z==b.z&&p.h==b.h),
 sperrt:(x,b)=>sperren(x).some(p=>p.l==b.l),
 greift:(x,b)=>x.N[b.z]?.t!='k'&&Bg.pruefe(x.fen,x.m.san,{t:'a',f:b.f,z:b.z}),
 vor:(x,b)=>Bg.pruefe(x.fen,x.m.san,{t:'v',z:b.z}),
};
export const ARTEN=Object.keys(PRUEF);
// Stimmt der Baustein auf dem Brett?
export function pruefe(fen,san,b){const x=lage(fen,san);return!!x&&!!PRUEF[b?.t]&&!!PRUEF[b.t](x,b)}
// Alle Bausteine in der Reihenfolge des Satzes. weiter = nächster eigener Zug der Folge (SAN oder UCI), bevorzugt bei Drohungen
// und Rückfall für 'vor' (nur mit vor=true; die Folge nutzt ihn beim Angreifer).
export function bausteine(fen,san,weiter=null,vor=true){const x=lage(fen,san);if(!x)return[];const m=x.m,o=[];
 const nw=weiter&&nullStellung(x)?zug(nullStellung(x),weiter)?.san:null,wahl=a=>a.includes(nw)?nw:[...a].sort()[0];
 if(PRUEF.matt(x))o.push({t:'matt'});else if(PRUEF.schach(x))o.push({t:'schach'});
 if(m.captured)o.push({t:'schlaegt',z:ziel(x)});if(m.promotion)o.push({t:'umwandlung'});
 const dm=drohMatt(x);if(dm.length)o.push({t:'drohtMatt',z:wahl(dm)});
 const du=drohUmw(x);if(du.length&&!dm.length)o.push({t:'drohtUmwandlung',z:wahl(du)});
 const fs=fesselungen(x);o.push(...fs);o.push(...sperren(x));
 // greift: Figuren nach Wert; Bauern nur, wenn sonst nichts zu sagen ist
 const gr=Bg.bausteine(fen,m.san).filter(b=>b.t=='a'&&x.N[b.z].t!='k'&&!fs.some(p=>p.z==b.z))
  .sort((a,b)=>W[x.N[b.z].t]-W[x.N[a.z].t]||a.z.localeCompare(b.z)),fig=gr.filter(b=>x.N[b.z].t!='p');
 for(const b of fig.length||o.length?fig:gr)o.push({t:'greift',f:b.f,z:b.z});
 if(vor&&!o.length&&nw&&PRUEF.vor(x,{z:nw}))o.push({t:'vor',z:nw});
 return o.slice(0,K.BAUSTEINE_MAX)}

// ---------- 3. Feste Sätze. Der Zug steht am Satzanfang (Stimme: segments() in voice.js). SAN bleibt englisch, die Anzeige
// übersetzt mit de() aus explain.js. Platzhalter: {art} {z} {f} {mit} {hinter} {l} {cp} {seite} {was} {gegen} {zug} {n}
export const FEST={
 matt:'setzt matt',
 schach:'gibt Schach',
 schlaegt:'schlägt {art} auf {z}',
 umwandlung:'wandelt den Bauern in {art} um',
 drohtMatt:'droht Matt mit {z}',
 drohtUmwandlung:'droht die Umwandlung mit {z}',
 fesselt:'fesselt {art} auf {z} an {hinter}',
 sperrt:'sperrt die {l}-Linie',
 sperrtReihe:'sperrt die {l}. Reihe',
 greift:'greift {art} auf {z} an',
 abzug:'greift mit {mit} auf {f} {art} auf {z} an',
 vor:'bereitet {z} vor',
 still:'ist ein stiller Zug',
 einziger:'ist der einzige legale Zug',
 verlust:'ist erzwungen: Jeder andere Zug kostet mindestens {cp} Bauern mehr',
 verlustMatt:'ist erzwungen: Jeder andere Zug führt zum Matt',
 drohung:'ist erzwungen: Gegen {z} hilft kein Zug',
 beste:'ist die beste Verteidigung',
 ebenso:'Ebenso gut: {z}.',
 ergMatt:'{seite} setzt matt.',
 ergUmwandlung:'Der Bauer ist zur {art} geworden.',
 bilanz:'{seite} hat jetzt Material im Wert von {n} mehr als vor der Folge.',
 gewinnt:'{seite} gewinnt {was}.',
 gewinntFuer:'{seite} gewinnt {was} für {gegen}.',
 qualitaet:'{seite} gewinnt die Qualität.',
 nichts:'Auf dem Brett ist noch kein Material gewonnen.',
 offen:'Die Rechnung ist nicht rechtzeitig fertig geworden. Bis hierher reicht sie.',
 fehler:'Deshalb war {zug} ein Fehler.',
};
// Teilsatz zu einem Baustein (setzt pruefe voraus; Figurennamen kommen vom Brett)
export function teil(fen,san,b){const x=lage(fen,san);if(!x)return null;
 if(b.t=='schlaegt')return fuell(FEST.schlaegt,{art:ART[x.m.captured],z:b.z});
 if(b.t=='umwandlung')return fuell(FEST.umwandlung,{art:EIN[x.m.promotion]});
 if(b.t=='fesselt')return fuell(FEST.fesselt,{art:ART[x.N[b.z].t],z:b.z,hinter:ART[x.N[b.h].t]});
 if(b.t=='sperrt')return fuell(/\d/.test(b.l)?FEST.sperrtReihe:FEST.sperrt,b);
 if(b.t=='greift')return b.f==x.m.to?fuell(FEST.greift,{art:ART[x.N[b.z].t],z:b.z}):fuell(FEST.abzug,{mit:DAT[x.N[b.f].t],f:b.f,art:ART[x.N[b.z].t],z:b.z});
 return fuell(FEST[b.t],b)}
// Teilsatz zur Erzwungen-Angabe
export const erzTeil=e=>e.t=='verlust'?fuell(FEST.verlust,{cp:bauern(e.cp)}):e.t=='drohung'?fuell(FEST.drohung,{z:e.z}):FEST[e.t];
// Satz eines Schritts: „Tg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Tg3, Tg5.“
export function satz(s){const t=[...new Set(s.b.map(b=>teil(s.fen,s.san,b)))];if(s.e)t.push(erzTeil(s.e));if(!t.length)t.push(FEST.still);
 return s.san+' '+liste(t)+'.'+(s.gleich?.length?' '+fuell(FEST.ebenso,{z:s.gleich.join(', ')}):'')}

// ---------- 4. Erzwungen: warum der Verteidiger nichts Besseres hat (in dieser Reihenfolge, die erste Regel, die stimmt)
// {t:'einziger'}            einziger legaler Zug
// {t:'verlustMatt'}         der Zug führt nicht ins Matt, jeder andere Zug schon
// {t:'verlust', cp}         jeder andere Zug verliert mindestens ERZWUNGEN_CP mehr (cp = kleinster Abstand); nicht, wenn der
//                           Zug selbst ins Matt führt (Abstände zwischen Matts sind keine Bauern)
// {t:'drohung', z}          nach jeder Antwort spielt der Angreifer denselben Zug z (SAN nach dem gespielten Zug): Hauptzeile
//                           jeder Antwort in den Werten der Stellung, beim gespielten Zug der nächste Zug der Folge. z muss
//                           schlagen, Schach geben oder umwandeln; ein stiller Zug ist keine Drohung
// {t:'beste'}               sonst: beste Verteidigung, nicht erzwungen
// 'verlust' und 'drohung' brauchen eine Zeile für jeden legalen Zug (MultiPV über alle Züge); fehlt einer, gelten sie nicht.
export function erzwungen(fen,w,m,weiter=null){const legal=new Chess(fen).moves({verbose:true});if(legal.length==1)return{t:'einziger'};
 const z=w?.z||[],ich=z.find(e=>e.uci==uci(m));if(!ich||!legal.every(l=>z.some(e=>e.uci==uci(l))))return{t:'beste'};
 const andere=z.filter(e=>e!==ich);
 if(ich.cp>-K.MATT_CP){if(andere.every(e=>e.cp<=-K.MATT_CP))return{t:'verlustMatt'};
  const ab=Math.min(...andere.map(e=>ich.cp-e.cp));if(ab>=K.ERZWUNGEN_CP)return{t:'verlust',cp:ab}}
 const ref=weiter&&zug(m.after,weiter)?uci(zug(m.after,weiter)):ich.pv[1],d=ref&&zug(m.after,ref);
 if(d&&(d.captured||d.promotion||/[+#]/.test(d.san))&&andere.every(e=>e.pv[1]==ref))return{t:'drohung',z:d.san};
 return{t:'beste'}}
// Gleich gute Züge des Angreifers: höchstens GLEICH_CP hinter dem besten; ist der beste ein Matt, nur Matts in gleich vielen Zügen
export const gleich=w=>{const [b,...r]=w.z;return r.filter(e=>matt(b.cp)?e.cp==b.cp:b.cp-e.cp<=K.GLEICH_CP).map(e=>e.san)};

// ---------- 5. Ergebnis aus dem Material vor und nach der Folge (nicht aus der Bewertung)
const zaehle=(fen,f)=>{const o={p:0,n:0,b:0,r:0,q:0};for(const s of Object.values(Bg.brett(fen)))if(s.c==f&&s.t!='k')o[s.t]++;return o};
const summe=o=>Object.entries(o).reduce((a,[t,n])=>a+W[t]*n,0);
const stueck=(t,n,eine)=>n==1?(t=='q'&&eine?'die Dame':EIN[t]):ZAHL[n]+' '+MEHR[t];
const was=(o,start)=>liste(['q','r','b','n','p'].filter(t=>o[t]>0).map(t=>stueck(t,o[t],start[t]==1)));
// start = Stellung nach dem falschen Zug, ende = Stellung nach der Folge, a = Angreifer, S = Schritte (für Umwandlungen)
// -> {art:'matt'|'umwandlung'|'dame'|'turm'|'qualitaet'|'figur'|'bauern'|'nichts', n (Materialgewinn in Bauern), satz}
export function ergebnis(start,ende,a,S=[]){const v=anders(a),sd=SEITE[a],c=new Chess(ende);
 if(c.isCheckmate()&&c.turn()==v)return{art:'matt',n:null,satz:fuell(FEST.ergMatt,{seite:sd})};
 const A0=zaehle(start,a),A1=zaehle(ende,a),D0=zaehle(start,v),D1=zaehle(ende,v),n=summe(A1)-summe(A0)-(summe(D1)-summe(D0));
 const umw=S.filter(s=>s.seite=='a'&&s.umw).map(s=>s.umw).filter(t=>A1[t]>A0[t]);
 if(umw.length){const t=umw.at(-1);return{art:'umwandlung',n,satz:fuell(FEST.ergUmwandlung,{art:ZU[t]})+(n>0?' '+fuell(FEST.bilanz,{seite:sd,n:n==1?'einem Bauern':n+' Bauern'}):'')}}
 const weg={},gab={};for(const t of ['q','r','b','n','p']){const d=Math.max(0,D0[t]-D1[t]),g=Math.max(0,A0[t]-A1[t]),k=Math.min(d,g);weg[t]=d-k;gab[t]=g-k}
 const hoch=['q','r','b','n','p'].find(t=>weg[t]>0);
 if(n<=0||!hoch)return{art:'nichts',n,satz:FEST.nichts};
 const nur=o=>Object.entries(o).filter(([,k])=>k>0).map(([t,k])=>t+k).join();
 if(nur(weg)=='r1'&&['n1','b1'].includes(nur(gab)))return{art:'qualitaet',n,satz:fuell(FEST.qualitaet,{seite:sd})};
 const art={q:'dame',r:'turm',b:'figur',n:'figur',p:'bauern'}[hoch],G=nur(gab);
 return{art,n,satz:G?fuell(FEST.gewinntFuer,{seite:sd,was:was(weg,D0),gegen:was(gab,A0)}):fuell(FEST.gewinnt,{seite:sd,was:was(weg,D0)})}}

// ---------- 6. Die Folge
// start = Stellung nach dem falschen Zug (Angreifer am Zug). Je Stellung ein Aufruf von rechne. Ende nach einem Zug des
// Angreifers, der matt setzt oder Material gegenüber dem Start gewinnt, das der beste Zug des Verteidigers nicht zurückschlägt;
// spätestens nach FOLGE_MAX Halbzügen. Schritt: {fen, san, uci, nach, seite:'a'|'v', cp, b:[Baustein], e?, gleich?, satz}
export async function folge(start,rechne){const a=new Chess(start).turn(),S=[];let fen=start,w=await werte(rechne,fen,false),fertig=true,ende='max',tiefe=null;
 const t=x=>{if(x?.t!=null)tiefe=tiefe==null?x.t:Math.min(tiefe,x.t)};t(w);
 for(let i=0;i<K.FOLGE_MAX;i++){const c=new Chess(fen);if(c.isGameOver()){ende='aus';break}
  if(!w?.z.length){fertig=false;ende='offen';break}
  const best=w.z[0],m=zug(fen,best.uci),seite=c.turn()==a?'a':'v',s={fen,san:m.san,uci:best.uci,nach:m.after,seite,cp:best.cp};
  if(m.promotion)s.umw=m.promotion;if(seite=='a'){const g=gleich(w);if(g.length)s.gleich=g}S.push(s);
  const n=new Chess(m.after),wn=n.isGameOver()?null:await werte(rechne,m.after,seite=='a');t(wn);
  if(seite=='v')s.e=erzwungen(fen,w,m,wn?.z[0]?.uci);
  // Bausteine mit dem nächsten eigenen Zug der Folge (für Drohungen und 'vor')
  s.b=bausteine(fen,m.san,wn?.z[0]?.pv[1]??best.pv[2]??null,seite=='a');s.satz=satz(s);
  if(seite=='a'){if(n.isCheckmate()){ende='matt';break}
   const gew=ergebnis(start,m.after,a,S).n;
   if(gew>=1){if(n.isGameOver()){ende='gewinn';break}if(!wn){fertig=false;ende='offen';break}
    if(!zug(m.after,wn.z[0].uci).captured){ende='gewinn';break}}}
  else if(!wn&&!n.isGameOver()){fertig=false;ende='offen';break}
  fen=m.after;w=wn}
 const e=ergebnis(start,S.length?S.at(-1).nach:start,a,S);if(!fertig)e.satz+=' '+FEST.offen;
 return{start,angreifer:a,schritte:S,ergebnis:e,fertig,ende,tiefe}}
// Aus der Stellung vor dem falschen Zug: wie folge, dazu falsch (SAN) und der Schlusssatz „Deshalb war … ein Fehler.“
export async function widerlegung(fen,falsch,rechne){const m=zug(fen,falsch);if(!m)throw new Error('Zug nicht legal: '+falsch);
 const r=await folge(m.after,rechne);return{fen,falsch:m.san,...r,fehler:fuell(FEST.fehler,{zug:m.san})}}

// ---------- 7. Prüfung einer fertigen Folge gegen Brett und Werte (Tests und tools/widerlegung.mjs)
// W = Ergebnis von folge/widerlegung, wert(fen) -> Werte wie lies() (gespeichert, je Stellung der Folge). Liste der Fehler.
export function pruefeFolge(W,wert){const F=[];let fen=W.start;
 W.schritte.forEach((s,i)=>{const wo='Schritt '+(i+1)+' '+s.san+': ';if(s.fen!=fen)return F.push(wo+'Stellung passt nicht zur Folge');
  const m=zug(fen,s.uci);if(!m||m.san!=s.san||m.after!=s.nach)return F.push(wo+'Zug nicht legal');
  const w=wert(fen),wn=wert(s.nach);if(!w)return F.push(wo+'kein Wert');
  if(w.z[0].uci!=s.uci)F.push(wo+'nicht der beste Zug der Werte');
  for(const b of s.b)if(!pruefe(fen,s.san,b))F.push(wo+'Baustein stimmt nicht: '+JSON.stringify(b));
  if(s.b.length>K.BAUSTEINE_MAX)F.push(wo+'zu viele Bausteine');
  if(s.seite=='v'){const e=erzwungen(fen,w,m,wn?.z[0]?.uci);if(JSON.stringify(e)!=JSON.stringify(s.e))F.push(wo+'Erzwungen-Angabe nicht gedeckt: '+JSON.stringify(s.e)+' statt '+JSON.stringify(e))}
  else{if(s.e)F.push(wo+'Erzwungen beim Angreifer');if(JSON.stringify(s.gleich||[])!=JSON.stringify(gleich(w)))F.push(wo+'gleich gute Züge passen nicht')}
  if(s.satz!=satz(s))F.push(wo+'Satz nicht aus den Bausteinen');if(/\{\w+\}/.test(s.satz))F.push(wo+'Platzhalter übrig');
  fen=s.nach});
 if(W.schritte.length>K.FOLGE_MAX)F.push('Folge zu lang');
 const e=ergebnis(W.start,fen,W.angreifer,W.schritte);if(!W.fertig)e.satz+=' '+FEST.offen;
 if(JSON.stringify(e)!=JSON.stringify(W.ergebnis))F.push('Ergebnis passt nicht zum Material: '+W.ergebnis.satz+' statt '+e.satz);
 return F}
