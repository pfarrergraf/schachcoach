// Warum dieser Zug (docs/vision-2500/PLAN.md, Abschnitt 14): je Zugkarte einer Lektion ein geprüfter Eintrag mit
// `warum` (was der Zug leistet), `nicht` (bis zu drei naheliegende andere Züge mit Verlust und Folge) und `plan`
// (die nächsten zwei eigenen Züge der Lektion). Reines Modul: kein DOM, kein Speicher, keine Engine. Alles, was Stockfish
// braucht, kommt vorberechnet als `wert` (warum-wert.json, erzeugt von tools/warum.mjs). Beschreibung: docs/warum.md.
//
// Daten (warum.json):  {v, e:{<Karten-ID>: Eintrag}}            Karten-ID = `z|<epd>|<SAN>` wie lernen.js (zugId)
// Eintrag:             {b:[Baustein], warum, nicht:[{m, cp, f:[san], s}], plan:{z:[san], f:[san], s}}
//                      nicht[].cp = Verlust des anderen Zugs gegen den besten Zug (cp, nie negativ), keine Bewertung
//                      b = Bausteine des ersten Satzes von `warum`; f in `nicht` = Folge nach dem anderen Zug (beginnt mit
//                      der Antwort des Gegners); plan.f = Züge bis zum letzten Zug aus plan.z (beginnt mit der Antwort)
// Wert (je EPD):       {t, z:{san:[cp, ...folge]}}   t Tiefe, cp Bewertung nach dem Zug aus Sicht des Ziehenden
import {Chess} from './chess.js';
import {zugId,zugKarten} from './lernen.js';
import {NAME,de} from './explain.js';
import * as Bg from './begleiter.js';
export const V=1;

// Schwellen an einer Stelle (PLAN.md, Abschnitt 14; Begründung in docs/warum.md)
export const K={
 ANTEIL_MIN:.08,   // ein Zug aus human.json (1200 bis 1499) gilt als naheliegend ab diesem Anteil
 NICHT_MAX:3,      // höchstens so viele andere Züge je Eintrag
 TIEFE_MIN:18,     // Mindesttiefe für jeden Wert und jede Folge
 SPIELBAR_CP:50,   // verliert ein anderer Zug weniger, heißt er „spielbar“
 BESTER_CP:30,     // „bester Zug“ nur, wenn der Lektionszug höchstens so weit hinter dem besten liegt
 MELDEN_CP:60,     // liegt der Lektionszug weiter zurück, meldet das Werkzeug ihn im Statusbericht
 MATT_CP:9000,     // ab diesem Betrag ist ein Wert ein Matt (tools/engine.mjs: ±(10000-10n)); Abstände in Bauern ergeben dort keinen Sinn
 PLAN_EIGENE:2,    // `plan`: die nächsten zwei eigenen Züge der Lektion
 BAUSTEINE_MAX:3,  // höchstens so viele Bausteine im ersten Satz
 FOLGE_MIN:2,      // jede Folge in `nicht` hat mindestens so viele Halbzüge (Antwort und eigener Zug)
 FOLGE_MAX:4,      // und höchstens so viele (zwei Antworten, zwei eigene Züge): genug für den Grund, kurz genug zum Vorlesen
};
// Pilot: drei Lektionen (TASKS.md, Abschnitt WA). Caro-Kann-Vorstoß aus Sicht von Schwarz, weil Caro-Kann zum Repertoire gehört.
export const PILOT=['evans-main','london-main','caro-vorstoss-schwarz'];

export const epd=fen=>fen.split(' ').slice(0,4).join(' ');
export const karte=(fen,san)=>zugId(fen,san);
const zug=(fen,m)=>{try{return new Chess(fen).move(m)}catch{return null}};
const W=Bg.WERT,HEIM={w:['b1','g1','c1','f1'],b:['b8','g8','c8','f8']},ZENTRUM=['d4','e4','d5','e5'];

// ---------- 1. Karten der Lektionen und Plan
// Alle eigenen Züge der Lektionen als Zugkarten (lernen.js), in der Reihenfolge Lektion, Hauptlinie, Runden aus `alt`.
export const karten=lessons=>zugKarten(lessons);
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
// Runden einer Lektion als Zugfolgen: [{runde, schritte:[{fen, san, eigen}]}]; `alt.at` = Halbzug der Abweichung
export function runden(L){return[{line:L.line,at:0,n:'haupt'},...[].concat(L.alt||[]).map((a,i)=>({...a,n:'alt'+(i+1)}))].map(R=>{
 const c=new Chess,S=[];for(const x of L.line.slice(0,R.at)){const fen=c.fen(),m=c.move(M(x));S.push({fen,san:m.san,eigen:typeof x=='object'&&!Array.isArray(x)})}
 for(const x of R.line){const fen=c.fen(),m=c.move(M(x));S.push({fen,san:m.san,eigen:typeof x=='object'&&!Array.isArray(x)})}
 return{runde:R.n,schritte:S}})}
// Plan zur Karte: das erste Vorkommen in den Lektionen (Reihenfolge von `lessons`, je Lektion Hauptlinie vor `alt`), dort die
// nächsten PLAN_EIGENE eigenen Züge der Runde. z = diese Züge, f = alle Halbzüge bis zum letzten davon (beginnt mit der Antwort
// des Gegners), ende = die Runde hat weniger eigene Züge übrig. Ohne Züge gilt im Satz die Notiz p, der Merksatz der Lektion
// (merksatz) nur ohne Notiz (tools/warum.mjs). null, wenn die Karte fehlt.
export function plan(lessons,id){
 for(const L of lessons)for(const R of runden(L)){const i=R.schritte.findIndex(s=>s.eigen&&karte(s.fen,s.san)==id);if(i<0)continue;
  const rest=R.schritte.slice(i+1),z=[],f=[];
  for(const s of rest){if(z.length>=K.PLAN_EIGENE)break;f.push(s.san);if(s.eigen)z.push(s.san)}
  while(f.length&&!rest[f.length-1].eigen)f.pop();
  return{l:L.id,runde:R.runde,z,f,ende:z.length<K.PLAN_EIGENE,merksatz:L.end||null}}
 return null}

// ---------- 2. Naheliegende andere Züge
// Züge aus human.json zur Stellung: [{m, a}] nach Anteil absteigend
export const partien=(human,fen)=>(human?.[epd(fen)]?.[1]||[]).map(([m,a])=>({m,a}));
// Rangliste aus dem Wert: [[san, cp, folge]] nach cp absteigend, bei Gleichstand nach SAN
export const rang=w=>Object.entries(w?.z||{}).map(([s,[cp,...f]])=>[s,cp,f]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
export const bester=w=>rang(w)[0]?.[0]??null;
// Verlust eines Zugs gegenüber dem besten (cp, nie negativ); null ohne Wert für den Zug
export function verlust(w,san){const r=rang(w),x=r.find(e=>e[0]==san);return x?Math.max(0,r[0][1]-x[1]):null}
// Auswahl: der beste Zug von Stockfish, falls er nicht der Lektionszug ist, dann die Züge aus human.json ab ANTEIL_MIN nach
// Anteil (bei Gleichstand nach SAN), ohne den Lektionszug, zusammen höchstens NICHT_MAX; bleibt sie leer, der zweitbeste Zug von
// Stockfish. Ergebnis [{m, a, quelle}], quelle 'engine', 'partien' oder 'zweiter'.
export function andere(fen,soll,{human=null,wert=null}={}){const s=zug(fen,soll)?.san;if(!s)throw new Error('Lektionszug nicht spielbar: '+soll);
 const o=[],hat=m=>o.some(x=>x.m==m),P=partien(human,fen),anteil=m=>P.find(x=>x.m==m)?.a??0;
 const b=bester(wert);if(b&&b!=s&&zug(fen,b))o.push({m:b,a:anteil(b),quelle:'engine'});
 for(const x of [...P].filter(x=>x.a>=K.ANTEIL_MIN).sort((p,q)=>q.a-p.a||p.m.localeCompare(q.m))){
  if(o.length>=K.NICHT_MAX)break;const m=zug(fen,x.m)?.san;if(!m||m==s||hat(m))continue;o.push({m,a:x.a,quelle:'partien'})}
 // „nicht“ ist nie leer (Eigentümer 28.12., wa-q2): ist die Auswahl leer, kommt der zweitbeste Zug von Stockfish dazu
 if(!o.length){const z=rang(wert).find(e=>e[0]!=s&&zug(fen,e[0]));if(z)o.push({m:z[0],a:anteil(z[0]),quelle:'zweiter'})}
 return o}

// ---------- 3. Bausteine: was der Zug auf dem Brett leistet. Reine Geometrie aus der Stellung vor dem Zug (fen) und dem Zug.
// {t:'entwickelt'}                 Springer oder Läufer verlässt sein Ausgangsfeld
// {t:'rochiert'}                   Rochade
// {t:'schlaegt', z}               schlägt die Einheit auf z
// {t:'zentrum'}                   Bauer zieht auf d4, e4, d5 oder e5
// {t:'greift', f, z}              die Figur auf f greift die Einheit auf z neu an (Regel aus begleiter.js: Schach, gleich- oder
//                                  höherwertige Figur, zu wenig gedeckte Einheit; auch Abzug)
// {t:'deckt', z}                  der gezogene Stein deckt die eigene Einheit auf z neu (nicht den König)
// {t:'kontrolliert', z}           der gezogene Stein greift das leere Feld z neu an (aufgezählt nur d4, e4, d5, e5)
// {t:'verhindert', z}             der Gegnerzug z (SAN, wäre ohne den Zug möglich) ist danach unmöglich oder landet auf einem
//                                  Feld, das der gezogene Stein neu angreift, und zwar mit einem billigeren Stein oder ungedeckt
// {t:'frei', f}                   gibt den Läufer oder die Dame auf f frei (begleiter.js)
// {t:'oeffnet', l}                öffnet die Linie l für die eigenen Türme (letzter eigener Bauer verlässt sie)
// {t:'vor', z}                    bereitet den eigenen Zug z vor (begleiter.js: erst jetzt möglich oder jetzt gestützt)
const lage=(fen,san)=>{const m=zug(fen,san);if(!m)return null;return{fen,m,A:Bg.brett(fen),N:Bg.brett(m.after),ich:m.color,er:m.color=='w'?'b':'w',
 rochade:m.flags.includes('k')||m.flags.includes('q')}};
const neu=(x,z)=>!x.rochade&&Bg.angriffe(x.N,x.m.to).includes(z)&&!Bg.angriffe(x.A,x.m.from).includes(z);
// Nicht gezählt: der Gegnerzug zielt auf das Feld, das der Zug betritt oder räumt, oder sein Stein wurde geschlagen, Unmöglichkeit
// durch Schach (dann ist jeder andere Zug unmöglich) und Schlagzüge, die nur angegriffen werden (das ist ein Tausch).
function verhindert(x,z){const vor=Bg.nullzug(x.fen);if(!vor)return false;const g=zug(vor,z);if(!g||g.san!=z)return false;
 if(g.to==x.m.to||g.to==x.m.from||g.from==x.m.to)return false;
 const d=zug(x.m.after,{from:g.from,to:g.to,promotion:g.promotion});if(!d)return!/[+#]/.test(x.m.san);
 if(x.rochade||g.captured||!neu(x,g.to))return false;const X=Bg.brett(d.after),P=d.promotion||d.piece;
 return Bg.angriffe(X,x.m.to).includes(g.to)&&(W[x.m.piece]<W[P]||!Bg.angreifer(X,g.to,x.er).length)}
const PRUEF={
 entwickelt:x=>'nb'.includes(x.m.piece)&&HEIM[x.ich].includes(x.m.from),
 rochiert:x=>x.rochade,
 schlaegt:(x,b)=>!!x.m.captured&&b.z==(x.m.flags.includes('e')?x.m.to[0]+x.m.from[1]:x.m.to),
 zentrum:x=>x.m.piece=='p'&&ZENTRUM.includes(x.m.to),
 greift:(x,b)=>Bg.pruefe(x.fen,x.m.san,{t:'a',f:b.f,z:b.z}),
 deckt:(x,b)=>b.z!=x.m.to&&x.N[b.z]?.c==x.ich&&x.N[b.z].t!='k'&&neu(x,b.z),
 kontrolliert:(x,b)=>!x.N[b.z]&&neu(x,b.z),
 verhindert:(x,b)=>verhindert(x,b.z),
 frei:(x,b)=>Bg.pruefe(x.fen,x.m.san,{t:'f',f:b.f}),
 oeffnet:(x,b)=>Bg.pruefe(x.fen,x.m.san,{t:'o',l:b.l}),
 vor:(x,b)=>Bg.pruefe(x.fen,x.m.san,{t:'v',z:b.z}),
};
export const ARTEN=Object.keys(PRUEF);
// Stimmt der Baustein auf dem Brett?
export function pruefe(fen,san,b){const x=lage(fen,san);return!!x&&!!PRUEF[b?.t]&&!!PRUEF[b.t](x,b)}
// Alle Bausteine, die auf dem Brett stimmen; kandidaten = eigene Folgezüge für 'vor' (z. B. die nächsten Züge der Lektion)
export function bausteine(fen,san,kandidaten=[]){const x=lage(fen,san);if(!x)return[];const o=[],m=x.m;
 if(PRUEF.entwickelt(x))o.push({t:'entwickelt'});if(x.rochade)o.push({t:'rochiert'});
 if(m.captured)o.push({t:'schlaegt',z:m.flags.includes('e')?m.to[0]+m.from[1]:m.to});if(PRUEF.zentrum(x))o.push({t:'zentrum'});
 const alt=Bg.bausteine(fen,san,kandidaten);
 for(const b of alt)if(b.t=='a')o.push({t:'greift',f:b.f,z:b.z});
 // deckt: zuerst Einheiten, die der Gegner angreift, dann nach Wert
 const bedroht=z=>Bg.angreifer(x.N,z,x.er).length>0;
 for(const z of Object.keys(x.N).filter(z=>PRUEF.deckt(x,{z})).sort((a,b)=>bedroht(b)-bedroht(a)||W[x.N[b].t]-W[x.N[a].t]||a.localeCompare(b)))o.push({t:'deckt',z});
 for(const z of ZENTRUM)if(PRUEF.kontrolliert(x,{z}))o.push({t:'kontrolliert',z});
 const vor=Bg.nullzug(fen);if(vor)for(const g of new Chess(vor).moves({verbose:true}))if(verhindert(x,g.san))o.push({t:'verhindert',z:g.san});
 for(const b of alt){if(b.t=='f')o.push({t:'frei',f:b.f});if(b.t=='o')o.push({t:'oeffnet',l:b.l});if(b.t=='v')o.push({t:'vor',z:b.z})}
 return o}

// ---------- 4. Feste Sätze. Der Zug steht am Satzanfang (Stimme: segments() in voice.js). SAN bleibt englisch, die Anzeige
// übersetzt mit de(). Platzhalter: {zug} {art} {feld} {mit} {z} {l} {cp}
const ART={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},DAT={p:'dem Bauern',n:'dem Springer',b:'dem Läufer',r:'dem Turm',q:'der Dame',k:'dem König'};
export const FEST={
 entwickelt:'entwickelt {art}',
 rochiert:'bringt den König aus der Mitte',
 schlaegt:'schlägt {art} auf {z}',
 zentrum:'besetzt das Zentrum',
 greift:'greift {art} auf {z} an',
 schach:'gibt Schach',
 matt:'setzt matt',
 abzug:'greift mit {mit} auf {f} {art} auf {z} an',
 deckt:'deckt {art} auf {z}',
 kontrolliert:'kontrolliert das Feld {z}',
 verhindert:'verhindert {z}',
 frei:'gibt {art} auf {f} frei',
 oeffnet:'öffnet die {l}-Linie',
 vor:'bereitet {z} vor',
 spielbar:'{zug} ist spielbar.',
 staerker:'{zug} ist objektiv stärker, etwa {cp} Bauern.',
 kostet:'{zug} kostet etwa {cp} Bauern.',
 plan:'Plan: {z}.',
 bester:'Das ist der beste Zug.',
 mattAus:'{zug} lässt das Matt aus.',
 mattSpaeter:'{zug} setzt erst in {n} matt.',
 mattEbenso:'{zug} setzt ebenso schnell matt.',
 mattStaerker:'{zug} ist stärker: Damit setzt du in {n} matt.',
 mattAbwehr:'{zug} ist stärker und wehrt das Matt ab.',
 mattZu:'{zug} lässt ein Matt zu.',
};
const fuell=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'{'+k+'}');
export const bauern=cp=>(cp/100).toFixed(1).replace('.',',');
// Teilsatz zu einem Baustein (setzt pruefe voraus; Figurennamen kommen vom Brett)
export function teil(fen,san,b){const x=lage(fen,san);if(!x)return null;const st=f=>x.N[f]||x.A[f];
 if(b.t=='entwickelt')return fuell(FEST.entwickelt,{art:ART[x.m.piece]});
 if(b.t=='schlaegt')return fuell(FEST.schlaegt,{art:ART[x.m.captured],z:b.z});
 if(b.t=='greift'){const z=st(b.z);if(z.t=='k')return x.m.san.endsWith('#')?FEST.matt:FEST.schach;
  return b.f==x.m.to?fuell(FEST.greift,{art:ART[z.t],z:b.z}):fuell(FEST.abzug,{mit:DAT[x.N[b.f].t],f:b.f,art:ART[z.t],z:b.z})}
 if(b.t=='deckt')return fuell(FEST.deckt,{art:ART[x.N[b.z].t],z:b.z});
 if(b.t=='frei')return fuell(FEST.frei,{art:ART[x.N[b.f].t],f:b.f});
 return fuell(FEST[b.t],b)}
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a.at(-1);
// Erster Satz von `warum` aus Bausteinen: „Nf3 entwickelt den Springer, kontrolliert das Feld e5 und bereitet O-O vor.“
// Doppelte Teilsätze (zweimal Schach) fallen weg.
export function satz(fen,san,bs){const s=zug(fen,san)?.san;if(!s||!bs?.length)return null;
 return s+' '+liste([...new Set(bs.map(b=>teil(fen,san,b)))])+'.'}
// m = anderer Zug, cp = sein Verlust, vSoll = Verlust des Lektionszugs. Liegt der Lektionszug mehr als BESTER_CP hinter m,
// heißt m „objektiv stärker“ mit dem Vorsprung, sonst nach dem eigenen Verlust „spielbar“ oder „kostet“.
// roh = [Wert nach dem Lektionszug, Wert nach m] aus dem Wert: ist einer davon ein Matt, gilt ein Matt-Satz statt Bauern.
export const staerker=(cp,vSoll)=>vSoll!=null&&vSoll-cp>K.BESTER_CP;
// Beide werden matt gesetzt: kein Matt-Satz (Bauern wie sonst; im eigenen Lektionszug kommt das nicht vor).
const matt=cp=>Math.abs(cp)>=K.MATT_CP,zuege=cp=>Math.round((1e4-Math.abs(cp))/10),inZ=n=>n==1?'einem Zug':n+' Zügen';
function mattSatz(m,[s,a]){const S=matt(s)&&s>0,A=matt(a)&&a>0;
 if(S&&A)return zuege(a)>zuege(s)?fuell(FEST.mattSpaeter,{zug:m,n:inZ(zuege(a))}):zuege(a)==zuege(s)?fuell(FEST.mattEbenso,{zug:m}):
  fuell(FEST.mattStaerker,{zug:m,n:inZ(zuege(a))});
 if(S)return fuell(FEST.mattAus,{zug:m});if(A)return fuell(FEST.mattStaerker,{zug:m,n:inZ(zuege(a))});
 const s_=matt(s)&&s<0,a_=matt(a)&&a<0;if(s_&&!a_)return fuell(FEST.mattAbwehr,{zug:m});if(a_&&!s_)return fuell(FEST.mattZu,{zug:m});
 return null}
export const nichtSatz=(m,cp,vSoll=0,roh=null)=>(roh&&mattSatz(m,roh))||(staerker(cp,vSoll)?fuell(FEST.staerker,{zug:m,cp:bauern(vSoll-cp)}):
 fuell(cp<K.SPIELBAR_CP?FEST.spielbar:FEST.kostet,{zug:m,cp:bauern(cp)}));
// Rohwerte für nichtSatz aus dem Wert der Stellung
export const roh=(w,soll,m)=>[w?.z?.[soll]?.[0],w?.z?.[m]?.[0]];
export const planSatz=z=>fuell(FEST.plan,{z:z.join(', dann ')});
// Für die Anzeige: Notation deutsch
export const zeige=t=>de(t);

// ---------- 5. Eintrag zur Karte und Prüfung
export const eintrag=(daten,fen,san)=>daten?.e?.[karte(fen,san)]||null;
// Folge ab einer Stellung spielbar? Liefert die SAN, wie chess.js sie schreibt, oder null
export function spielbar(fen,f){const c=new Chess(fen),o=[];for(const s of f){try{o.push(c.move(s).san)}catch{return null}}return o}
const BESTER=/\bbeste[rn]?\s+Zug/i;
// ---------- Freie Sätze gegen das Brett (WA.3)
// Figur mit Feld („Läufer f5“, „Springer d2“): die Figur steht vor oder nach dem Lektionszug auf dem Feld, gleich welcher Farbe;
// beim Satz zu einem anderen Zug auch entlang dessen Folge, beim Plan-Satz auch entlang des Plans. „Dame auf f7“ ist ein Ziel, kein Standort, und wird nicht geprüft.
const FIG={Bauer:'p',Springer:'n','Läufer':'b',Turm:'r',Dame:'q','König':'k'};
const FIGFELD=/(?<!\p{L})(Bauer|Springer|Läufer|Turm|Dame|König)(?:s|n|es)? ([a-h][1-8])(?![\p{L}\d])/gu;
export const figurFelder=t=>[...(t||'').matchAll(FIGFELD)].map(a=>({t:FIG[a[1]],f:a[2],text:a[0]}));
// Züge im Satz: Figurenzüge, Schlagzüge, Rochaden und Bauernzüge mit „...“. Ein bloßes „d4“ ist auch ein Feld und zählt nicht.
const ZUG=/(?<![\p{L}\d.…])(\.\.\.|…)?(O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?)[+#]?(?![\p{L}\d-])/gu;
export const satzZuege=t=>[...(t||'').matchAll(ZUG)].filter(a=>a[1]||!/^[a-h][1-8]/.test(a[2])).map(a=>a[2]);
// Keine Person: keine Namen, keine dritte Person für den Gegner (Schwarz und Weiß heißen so). „er“ und „ihn“ für eine Figur sind
// richtiges Deutsch; als Person zählen „sein König“, „seine Dame“ … (Figuren besitzen keine Figuren), „Er“ am Satzanfang und „er“
// als zweites oder drittes Wort eines Satzes („Nimmt er auf g3, …“, „Also nimmt er.“), wie in den Texten `t` der Lektionen.
export const NAMEN=/(?<!\p{L})(Evans|Caro|Philidor|Morphy|Steinitz|Nimzowitsch|Aljechin|Capablanca|Lasker|Petrosjan|Karpow|Kasparow|Kasparov|Carlsen|Fischer|Anand|Kramnik)(?!\p{L})/u;
export const PERSON=/(?<!\p{L})[Ss]ein(e[mnrs]?)? (König|Dame|Damen|Turm|Türme|Läufer|Springer|Bauer|Bauern|Figur|Figuren|Stellung|Zug|Plan)(?!\p{L})|(?:^|[.!?:;] )(Er|Ihm|Ihn) |(?:^|[.!?:;] )(?:\p{L}+ )?\p{L}+ er(?!\p{L})/u;
const ohne=s=>s.replace(/[+#]$/,'');
// Stellungen entlang einer Zugfolge ab fen (fen selbst nicht)
const linie=(fen,z)=>{const c=new Chess(fen),P=[];for(const m of z){try{c.move(m)}catch{break}P.push(c.fen())}return P};
// Alle Züge, die in einer Stellung der Karte geometrisch möglich sind: vor und nach dem Lektionszug, nach jeder Antwort darauf
// („nimmt Schwarz auf g3, öffnet hxg3 …“), entlang des Plans und jeder Folge in `nicht`, je für beide Seiten (Nullzug). Eine
// spätere Absicht („Bb2“ am Rundenende) muss dort wenigstens ziehbar sein.
function moeglich(e,fen,s){const nach=zug(fen,s).after,P=[fen,...linie(fen,[s,...(e.plan?.f||[])])];
 for(const a of new Chess(nach).moves())P.push(...linie(nach,[a]));for(const n of e.nicht||[])P.push(...linie(fen,[n.m,...(n.f||[])]));
 const o=new Set;for(const f of P)for(const g of[f,Bg.nullzug(f)])if(g)for(const m of new Chess(g).moves())o.add(ohne(m));return o}
// Prüfung der freien Sätze eines Eintrags; ok/w = Urteile der Lektion zur Karte (lernen.js zugKarten). Liste der Fehler.
export function pruefeText(e,{fen,soll,ok={},w={}}){const F=[],m0=zug(fen,soll);if(!m0)return['Lektionszug nicht spielbar'];
 const B=[Bg.brett(fen),Bg.brett(m0.after)],steht=(b,x)=>b.some(X=>X[x.f]?.t==x.t),Z=moeglich(e,fen,m0.san),br=P=>P.map(f=>Bg.brett(f));
 const saetze=[['warum',e.warum,B],['plan',e.plan?.s,[...B,...br(linie(m0.after,e.plan?.f||[]))]],
  ...(e.nicht||[]).map(n=>[n.m,n.s,[...B,...br(linie(fen,[n.m,...(n.f||[])]))]])];
 for(const [wo,t,b] of saetze){
  for(const x of figurFelder(t))if(!steht(b,x))F.push(wo+': „'+x.text+'“ steht nicht auf dem Brett');
  for(const z of satzZuege(t))if(!Z.has(ohne(z)))F.push(wo+': Zug '+z+' passt zu keiner Stellung der Karte');
  if(NAMEN.test(t||''))F.push(wo+': Name im Satz');if(PERSON.test(t||''))F.push(wo+': dritte Person im Satz');
  if(/\{\w+\}/.test(t||''))F.push(wo+': Platzhalter übrig')}
 // Urteil der Lektion: was sie unter ok gelten lässt, „kostet“ nicht; was sie unter w als falsch führt, ist nicht „spielbar“
 for(const n of e.nicht||[]){if(ok[n.m]!=null&&/ kostet /.test(n.s||''))F.push(n.m+': Lektion lässt den Zug gelten, Eintrag sagt „kostet“');
  if(w[n.m]!=null&&/ ist spielbar/.test(n.s||''))F.push(n.m+': Lektion führt den Zug als falsch, Eintrag sagt „spielbar“')}
 return F}
// Prüfung eines Eintrags gegen Brett, Wert und Lektion: Liste der Fehler (leer = in Ordnung).
// fen/soll = Karte, wert = Wert der Stellung, human = human.json, P = plan(...) der Karte
export function pruefeEintrag(e,{fen,soll,wert,human=null,P=null}){const F=[],s=zug(fen,soll)?.san;if(!s)return['Lektionszug nicht spielbar'];
 if(!wert||!(wert.t>=K.TIEFE_MIN))F.push('Wert fehlt oder zu flach');
 const vs=verlust(wert,s);if(vs==null)F.push('kein Wert für den Lektionszug');
 // warum: Bausteine stimmen, der erste Satz ist der feste Satz aus ihnen
 if(!e.b?.length||e.b.length>K.BAUSTEINE_MAX)F.push('Zahl der Bausteine');
 for(const b of e.b||[])if(!pruefe(fen,s,b))F.push('Baustein stimmt nicht: '+JSON.stringify(b));
 const erster=satz(fen,s,e.b||[]);if(!erster||!e.warum?.startsWith(erster))F.push('warum beginnt nicht mit dem festen Satz');
 if(BESTER.test(e.warum||'')&&!(vs!=null&&vs<=K.BESTER_CP))F.push('„bester Zug“ bei '+vs+' cp Abstand');
 // nicht: genau die Auswahl, Verlust aus dem Wert, Folge spielbar und tief genug belegt, Wortwahl nach Verlust
 const soll_=andere(fen,s,{human,wert}).map(x=>x.m),ist=(e.nicht||[]).map(n=>n.m);
 if(JSON.stringify(soll_)!=JSON.stringify(ist))F.push('Auswahl anders: '+ist.join(' ')+' statt '+soll_.join(' '));
 for(const n of e.nicht||[]){const v=verlust(wert,n.m),m=zug(fen,n.m);
  if(v==null||n.cp!==v)F.push(n.m+': Verlust '+n.cp+' statt '+v);
  if(!m||!n.f||n.f.length<K.FOLGE_MIN||n.f.length>K.FOLGE_MAX||!spielbar(m.after,n.f))F.push(n.m+': Folge nicht spielbar');
  const w=wert?.z?.[n.m];if(!w||JSON.stringify(w.slice(1,1+(n.f||[]).length))!=JSON.stringify(n.f||[]))F.push(n.m+': Folge nicht aus dem Wert');
  if(!n.s?.startsWith(nichtSatz(n.m,n.cp,vs,roh(wert,s,n.m))))F.push(n.m+': Satz passt nicht zum Verlust');
  if(staerker(n.cp,vs)&&/spielbar/i.test(n.s||''))F.push(n.m+': „spielbar“, obwohl stärker als der Lektionszug');
  if(BESTER.test(n.s||'')&&n.m!=bester(wert))F.push(n.m+': „bester Zug“ ohne Beleg')}
 // plan: Züge aus der Lektion, spielbar
 if(!e.plan)F.push('plan fehlt');
 else{if(P&&(JSON.stringify(e.plan.z)!=JSON.stringify(P.z)||JSON.stringify(e.plan.f)!=JSON.stringify(P.f)))F.push('plan weicht von der Lektion ab');
  const m=zug(fen,s);if(!m||!spielbar(m.after,e.plan.f||[]))F.push('plan nicht spielbar');
  if(e.plan.z?.length&&!e.plan.s?.startsWith(planSatz(e.plan.z)))F.push('plan beginnt nicht mit dem festen Satz');
  if(!e.plan.z?.length&&!e.plan.s)F.push('plan ohne Ziel')}
 return F}
// Meldung für den Statusbericht: Lektionszug mehr als MELDEN_CP hinter dem besten
export const melden=(wert,soll)=>{const v=verlust(wert,soll);return v!=null&&v>K.MELDEN_CP};
