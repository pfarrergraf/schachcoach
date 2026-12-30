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
 // Begründung des richtigen Zugs (PLAN 15.1)
 GLEICH_GUT_CP:50,   // ein anderer Zug liegt höchstens so weit hinter dem besten: „gleich gut“
 GLEICH_GUT_MAX:4,   // höchstens so viele gleich gute Züge mit Namen
 DROHT_CP:150,       // Lage: ab diesen Kosten des Freizugs (Nullzug) droht etwas (wie DROHT_CP in blickschule.js)
 VERLOCKEND_CP:150,  // ein Schlagzug, Schach oder früher gespielter Zug verliert mindestens so viel: „verlockend, aber schlechter“
 VERLOCKEND_MAX:3,   // höchstens so viele verlockende Züge, je mit Widerlegung
 FLACH_PLATZ:3,      // PLAN: „eine flache Rechnung (zwei Halbzüge) setzt ihn unter die besten drei“ (und sie gewinnt Material)
 FOLGE_RICHTIG:5,    // PLAN: „die nächsten drei bis vier Halbzüge“: der gespielte Zug und bis zu vier weitere
 // Urteil in drei Stufen, Absicht, zwei Wege (PLAN 15.2)
 AUSSICHT_F:0.00368208, // Gewinnaussicht in Prozent = 100/(1+exp(-F·cp)), wie Lichess und tests/folgen.test.mjs
 GENAU_PKT:5,        // PLAN: „Genau“ = höchstens so viele Punkte Gewinnaussicht hinter dem besten Zug
 GEHT_PUNKTE:10,     // „Geht, aber es gab mehr“: der Zug verliert höchstens so viele Punkte Gewinnaussicht (Antwort wl-q3) …
 GEHT_CP:80,         // … oder der Lernende steht danach noch mindestens so viele cp besser; beides ohne Materialverlust am Ende des eigenen Wegs
 WEG_MAX:5,          // PLAN: „bis zu sechs Halbzüge“ je Weg; ungerade, damit jeder Weg nach dem eigenen Zug endet und Material und
                     // Merkmale nicht mitten in einem Tausch gezählt werden
 UNTERSCHIED_MAX:3,  // höchstens so viele Merkmale im Satz des Unterschieds
 // Rangliste, Gesamtlage, Pointe in der Folge (PLAN 16.1)
 RANG_MAX:4,         // PLAN: „die drei bis vier besten Züge“
 LAGE_LEICHT_CP:50,  // Gesamtlage und Wort je Zug: ab diesem Betrag „leicht besser/schlechter“, darunter „ausgeglichen“
 LAGE_DEUTLICH_CP:150, // ab diesem Betrag „deutlich besser/schlechter“
 LAGE_ENTSCHIEDEN_CP:995, // ab diesem Betrag (oder Matt) „gewonnen/verloren“; so viel rundet nicht mehr auf 9,9 Bauern. Ab hier
                     // keine Zahl, nur das Wort, und Differenzen „entscheidend“ statt Bauern (WL.10)
 POINTE_CP:100,      // PLAN: Pointe, wo ein verlockender Zug des Lernenden mindestens so viel schlechter ist als der beste
 // Denkimpuls, Folgeentscheidung, Wiedererkennung (PLAN 16.2)
 ENTSCHEIDUNG_MAX:2, // PLAN: „höchstens zwei Folgeentscheidungen je Aufgabe“
};

const ART={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'},
 DAT={p:'dem Bauern',n:'dem Springer',b:'dem Läufer',r:'dem Turm',q:'der Dame',k:'dem König'},
 EIN={p:'einen Bauern',n:'einen Springer',b:'einen Läufer',r:'einen Turm',q:'eine Dame'},
 MEHR={p:'Bauern',n:'Springer',b:'Läufer',r:'Türme',q:'Damen'},ZAHL=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht'],
 ZU={q:'Dame',r:'Turm',b:'Läufer',n:'Springer'},SEITE={w:'Weiß',b:'Schwarz'},W=Bg.WERT,
 DEIN={p:'Dein Bauer',n:'Dein Springer',b:'Dein Läufer',r:'Dein Turm',q:'Deine Dame'};
const anders=f=>f=='w'?'b':'w';
export const epd=fen=>fen.split(' ').slice(0,4).join(' ');
const UCI=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
// Zug als UCI oder SAN -> chess.js-Zug oder null
export function zug(fen,m){try{return new Chess(fen).move(typeof m=='string'&&UCI.test(m)?{from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}:m)}catch{return null}}
export const uci=m=>m.from+m.to+(m.promotion||'');
const matt=cp=>Math.abs(cp)>=K.MATT_CP;
// WL.10: ab LAGE_ENTSCHIEDEN_CP ist ein Wert (zahl) oder eine Differenz keine Bauernzahl mehr, sondern „entscheidend“
const entschieden=cp=>Math.abs(cp)>=K.LAGE_ENTSCHIEDEN_CP;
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
//                            wertvollere Figur auf h (z und h stehen auf einer Linie der Figur, dazwischen nichts), die mehr wert ist
//                            als die Figur auf f oder ungedeckt; ein Bauer auf z nur vor König oder Dame (fesselbar, DL.1)
// {t:'sperrt', l}            stiller Zug (kein Schach, kein Schlagen, keine Umwandlung): der gezogene Turm oder die Dame steht auf der Linie l (a–h) oder Reihe l (1–8), der gegnerische
//                            König steht auf der Nachbarlinie, und jedes Feld von l neben dem König ist von der Figur angegriffen
// {t:'greift', f, z}         die Figur auf f greift die Einheit auf z neu an (Regel aus begleiter.js: gleich- oder höherwertige
//                            Figur, zu wenig gedeckte Einheit; auch Abzug); nicht der König (das ist Schach)
// {t:'rettet', z}            nur in der Begründung, gegen die Drohung aus der Lage: die gezogene Figur stand auf z und war dort
//                            angegriffen, auf dem Zielfeld ist sie nicht angegriffen
// {t:'verhindert', z}        nur in der Begründung: der Drohzug z (SAN) war nach einem Nullzug möglich; nach dem Zug gibt es
//                            keinen Zug mit demselben Von- und Zielfeld mehr, oder z setzte matt und derselbe Zug setzt nicht
//                            mehr matt. Nicht, wenn der Zug Schach gibt (dann ist jeder andere Zug des Gegners ohnehin nicht möglich)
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
   if(e.c==x.er&&fesselbar(x,erst,f))o.push({t:'fesselt',f:x.m.to,z:erst,h:f});break}}
 return o}
// DL.1: Fesselung nur, wenn hinter der Einheit z der König steht oder das Schlagen der Figur h wirklich Material gewinnt: h ist
// mehr wert als z und (mehr wert als die fesselnde Figur oder ungedeckt, sobald z die Linie verlässt). Ein Bauer als vordere
// Einheit nur vor König oder Dame. (1.d4 Sf6 2.Lf4: c7 ist nicht an b8 gefesselt, Turm a8 deckt den Springer.)
function fesselbar(x,z,h){const v=x.N[z].t,t=x.N[h].t;if(t=='k')return true;if(v=='p'&&t!='q'||W[t]<=W[v])return false;
 if(W[t]>W[x.N[x.m.to].t])return true;const c=new Chess(x.m.after);c.remove(z);return!c.attackers(h,x.er).length}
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
 rettet:(x,b)=>b.z==x.m.from&&x.m.piece!='k'&&new Chess(x.fen).attackers(b.z,x.er).length>0&&!new Chess(x.m.after).attackers(x.m.to,x.er).length,
 verhindert:(x,b)=>{const n=Bg.nullzug(x.fen);if(/[+#]/.test(x.m.san)||!n)return false;const d=new Chess(n).moves({verbose:true}).find(m=>m.san==b.z);if(!d)return false;
  const g=new Chess(x.m.after).moves({verbose:true}).find(m=>m.from==d.from&&m.to==d.to&&m.promotion==d.promotion);return!g||d.san.endsWith('#')&&!g.san.endsWith('#')},
};
export const ARTEN=Object.keys(PRUEF);
// Stimmt der Baustein auf dem Brett?
export function pruefe(fen,san,b){const x=lage(fen,san);return!!x&&!!PRUEF[b?.t]&&!!PRUEF[b.t](x,b)}
// Alle Bausteine in der Reihenfolge des Satzes. weiter = nächster eigener Zug der Folge (SAN oder UCI), bevorzugt bei Drohungen
// und Rückfall für 'vor' (nur mit vor=true; die Folge nutzt ihn beim Angreifer). drohung = Drohzug des Gegners aus der Lage
// (SAN nach einem Nullzug vor dem Zug), nur in der Begründung: dann 'rettet' oder 'verhindert'.
export function bausteine(fen,san,weiter=null,vor=true,drohung=null){const x=lage(fen,san);if(!x)return[];const m=x.m,o=[];
 const nw=weiter&&nullStellung(x)?zug(nullStellung(x),weiter)?.san:null,wahl=a=>a.includes(nw)?nw:[...a].sort()[0];
 if(PRUEF.matt(x))o.push({t:'matt'});else if(PRUEF.schach(x))o.push({t:'schach'});
 if(m.captured)o.push({t:'schlaegt',z:ziel(x)});if(m.promotion)o.push({t:'umwandlung'});
 if(drohung){const n=Bg.nullzug(fen),d=n&&zug(n,drohung);
  if(d?.captured&&d.to==m.from&&PRUEF.rettet(x,{z:m.from}))o.push({t:'rettet',z:m.from});
  else if(d&&PRUEF.verhindert(x,{z:d.san}))o.push({t:'verhindert',z:d.san})}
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
 deckt:'deckt {art} auf {z}',
 still:'ist ein stiller Zug',
 einziger:'ist der einzige legale Zug',
 verlust:'ist erzwungen: Jeder andere Zug kostet mindestens {cp} Bauern mehr',
 verlustEntscheidend:'ist erzwungen: Jeder andere Zug verliert entscheidend',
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
 // Begründung des richtigen Zugs (PLAN 15.1)
 rettet:'bringt {art} von {z} in Sicherheit',
 verhindert:'verhindert {z}',
 lageSchach:'Dein König stand im Schach.',
 lageAngriff:'{wer} auf {z} war angegriffen.',
 lageMatt:'Es drohte Matt mit {z}.',
 lageUmwandlung:'Es drohte die Umwandlung mit {z}.',
 lageDrohung:'Es drohte {z}.',
 lageChanceMatt:'Hier gab es ein Matt.',
 lageChance:'Hier war Material zu gewinnen.',
 lageRuhig:'Es drohte nichts.',
 gleichEins:'{z} ist gleich gut.',
 gleichMehr:'{z} sind gleich gut.',
 gleichViele:'Gleich gut sind unter anderem {z}.',
 einzig:'Jeder andere Zug ist mindestens {cp} Bauern schlechter.',
 einzigEntscheidend:'Jeder andere Zug verliert entscheidend.',
 einzigMatt:'Nur dieser Zug führt zum Matt.',
 einzigLegal:'Es war der einzige legale Zug.',
 verlockend:'{zug} liegt nahe, kostet aber {cp} Bauern.',
 verlockendEntscheidend:'{zug} liegt nahe, verliert aber entscheidend.',
 verlockendMatt:'{zug} liegt nahe, lässt aber das Matt aus.',
 verlockendMattGegen:'{zug} liegt nahe, führt aber ins Matt.',
 frueher:'Diesen Zug hast du hier früher gespielt.',
 waere:'Deshalb wäre {zug} ein Fehler.',
 // Urteil in drei Stufen, Absicht, zwei Wege (PLAN 15.2)
 urtGenau:'{zug} ist genau.',
 urtGeht:'{zug} geht, aber es gab mehr.',
 urtFehler:'{zug} ist ein Fehler.',
 absTausch:'Du bietest {was} an.',
 absBauer:'Du willst einen Bauern gewinnen.',
 absPariert:'Du parierst die Drohung {z}.',
 absEntwickelt:'Du entwickelst {art}.',
 absRochade:'Du bringst deinen König in Sicherheit.',
 absLuft:'Du gibst deinem König Luft.',
 faustBauer:'Mit einem Mehrbauern zu tauschen ist eine gute Faustregel.',
 faustMehr:'Mit mehr Material zu tauschen ist eine gute Faustregel.',
 besser:'Besser ist {z}.',
 unterschied:'Der Unterschied: {u}.',
 uMaterial:'der beste Weg gewinnt Material im Wert von {n} mehr',
 uSchwach:'mit den Damen auf dem Brett bleiben die einzelnen Bauern {z} schwach',
 uEndspiel:'dein Weg führt in ein Turmendspiel mit einem Mehrbauern, und das ist oft nicht zu gewinnen',
 uTurm:'in deinem Weg greift der gegnerische Turm den Bauern auf {z} an',
 uGrundreihe:'in deinem Weg hat dein König auf der Grundreihe keine Luft',
 uKeiner:'Der beste Weg ist um {cp} Bauern besser.',
 uKeinerEntscheidend:'Der beste Weg ist entscheidend besser.',
 partie:'In der Partie kam {zug}.',
 // Rangliste, Gesamtlage, Pointe in der Folge (PLAN 16.1)
 rang:'{z} ({zahl}, {wort})',
 rangWort:'{z} ({wort})',
 rangliste:'Die besten Züge: {z}.',
 rangIch:'Dein Zug {z} steht auf Platz {platz} von {n} ({zahl}, {wort}).',
 rangIchWort:'Dein Zug {z} steht auf Platz {platz} von {n} ({wort}).',
 mattFuer:'Matt in {n}',
 mattGegen:'Matt gegen dich in {n}',
 gesamt:'Nach dem besten Zug {z} stehst du {wort} ({zahl}).',
 gesamtGleich:'Nach dem besten Zug {z} ist die Stellung ausgeglichen ({zahl}).',
 gesamtEnde:'Nach dem besten Zug {z} ist die Partie für dich {wort} ({zahl}).',
 gesamtEndeWort:'Nach dem besten Zug {z} ist die Partie für dich {wort}.',
 pointe:'Hier ist {zug} richtig, nicht {nicht}.',
 // Denkimpuls, Folgeentscheidung, Wiedererkennung (PLAN 16.2)
 impulsSchach:'Dein König steht im Schach. Prüfe jede Antwort: wegziehen, dazwischenziehen, schlagen.',
 impulsAngriff:'{wer} auf {z} ist angegriffen. Musst du {ihn} wegziehen, oder hast du eine eigene Drohung?',
 impulsMatt:'Es droht Matt. Was spielt der Gegner, wenn du nichts tust?',
 impulsUmwandlung:'Es droht eine Umwandlung. Was spielt der Gegner, wenn du nichts tust?',
 impulsDrohung:'Es droht etwas. Was spielt der Gegner, wenn du nichts tust?',
 impulsChanceMatt:'Schau auf den König des Gegners. Welche Schachs hast du?',
 impulsChance:'Hier ist etwas zu holen. Welche Schachs, Schlagzüge und Drohungen hast du?',
 impulsRuhig:'Es droht nichts. Welche Schachs, Schlagzüge und Drohungen hast du?',
 entFrage:'Nach {zug} bist du wieder am Zug.',
 merkSchach:'Steht dein König im Schach, prüfe jede Antwort, nicht nur die erste.',
 merkRetten:'Ist eine Figur angegriffen und du hast nichts Stärkeres, bring sie in Sicherheit.',
 merkGegen:'Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff.',
 merkGegenTausch:'Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff. Rechne bis zum Ende des Schlagabtauschs.',
 merkDrohung:'Frag dich vor jedem Zug, was der Gegner spielt, wenn du nichts tust.',
 merkMatt:'Prüfe zuerst alle Schachs: Manchmal steht am Ende ein Matt.',
 merkUmwandlung:'Ein Bauer kurz vor der Umwandlung ist oft mehr wert als eine Figur.',
 merkFesselung:'Stehen zwei Figuren des Gegners auf einer Linie, prüfe die Fesselung.',
 merkAbzug:'Zieht eine Figur von einer Linie weg, kann die Figur dahinter angreifen.',
 merkGabel:'Greift ein Zug zwei Ziele zugleich an, rettet der Gegner nur eines.',
 merkHaengt:'Schau vor jedem Zug, welche Figur des Gegners ungedeckt ist.',
 merkTausch:'Rechne einen Schlagabtausch bis zum Ende.',
 merkKann:'Prüfe vor jedem Zug alle Schachs, Schlagzüge und Drohungen.',
};
// Teilsatz zu einem Baustein (setzt pruefe voraus; Figurennamen kommen vom Brett)
export function teil(fen,san,b){const x=lage(fen,san);if(!x)return null;
 if(b.t=='schlaegt')return fuell(FEST.schlaegt,{art:ART[x.m.captured],z:b.z});
 if(b.t=='umwandlung')return fuell(FEST.umwandlung,{art:EIN[x.m.promotion]});
 if(b.t=='fesselt')return fuell(FEST.fesselt,{art:ART[x.N[b.z].t],z:b.z,hinter:ART[x.N[b.h].t]});
 if(b.t=='sperrt')return fuell(/\d/.test(b.l)?FEST.sperrtReihe:FEST.sperrt,b);
 if(b.t=='rettet')return fuell(FEST.rettet,{art:ART[x.N[x.m.to].t],z:b.z});
 if(b.t=='greift')return b.f==x.m.to?fuell(FEST.greift,{art:ART[x.N[b.z].t],z:b.z}):fuell(FEST.abzug,{mit:DAT[x.N[b.f].t],f:b.f,art:ART[x.N[b.z].t],z:b.z});
 return fuell(FEST[b.t],b)}
// Teilsatz zur Erzwungen-Angabe
export const erzTeil=e=>e.t=='verlust'?(entschieden(e.cp)?FEST.verlustEntscheidend:fuell(FEST.verlust,{cp:bauern(e.cp)})):e.t=='drohung'?fuell(FEST.drohung,{z:e.z}):FEST[e.t];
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
// start = Stellung nach dem falschen Zug (Angreifer am Zug). Je Stellung ein Aufruf von rechne. Gewinnt ein Zug des Angreifers
// Material gegenüber dem Start, das der beste Zug des Verteidigers nicht zurückschlägt, rechnet die Folge weiter, solange der
// Angreifer mit Schach oder Schlagzug weiterzieht (WL.9), und endet nach dem Zug des Angreifers mit dem größten Gewinn; Matt
// beendet sie sofort. Spätestens nach max (FOLGE_MAX) Halbzügen. Fehlt in der Verlängerung ein Wert, gilt der bisher größte
// Gewinn (fertig bleibt). Schneidet max die Verlängerung ab und ist max < FOLGE_MAX, ist ende 'max' (mit mehr Halbzügen kann
// mehr kommen). Schritt: {fen, san, uci, nach, seite:'a'|'v', cp, b:[Baustein], e?, gleich?, satz}
// o.w0 = schon gelesene Werte der Startstellung (lies), dann kein zweiter Aufruf für sie.
export async function folge(start,rechne,o={}){const a=new Chess(start).turn(),S=[],max=o.max??K.FOLGE_MAX;let fen=start,w=o.w0??await werte(rechne,fen,false),fertig=true,ende='max',tiefe=null,gw=null;
 const t=x=>{if(x?.t!=null)tiefe=tiefe==null?x.t:Math.min(tiefe,x.t)};t(w);
 for(let i=0;i<max;i++){const c=new Chess(fen);if(c.isGameOver()){ende=gw?'gewinn':'aus';break}
  if(!w?.z.length){if(gw){ende='gewinn';break}fertig=false;ende='offen';break}
  const best=w.z[0],m=zug(fen,best.uci),seite=c.turn()==a?'a':'v',s={fen,san:m.san,uci:best.uci,nach:m.after,seite,cp:best.cp};
  // gw = bisher größter Gewinn {len, n}; ein stiller Zug des Angreifers beendet die Verlängerung
  if(gw&&seite=='a'&&!m.captured&&!/[+#]/.test(m.san)){ende='gewinn';break}
  if(m.promotion)s.umw=m.promotion;if(seite=='a'){const g=gleich(w);if(g.length)s.gleich=g}S.push(s);
  const n=new Chess(m.after),wn=n.isGameOver()?null:await werte(rechne,m.after,seite=='a');t(wn);
  if(seite=='v')s.e=erzwungen(fen,w,m,wn?.z[0]?.uci);
  // Bausteine mit dem nächsten eigenen Zug der Folge (für Drohungen und 'vor')
  s.b=bausteine(fen,m.san,wn?.z[0]?.pv[1]??best.pv[2]??null,seite=='a');s.satz=satz(s);
  if(seite=='a'){if(n.isCheckmate()){ende='matt';break}
   const gew=ergebnis(start,m.after,a,S).n;
   if(gew>=1&&(!gw||gew>gw.n)){if(n.isGameOver()){gw={len:S.length,n:gew};ende='gewinn';break}
    if(!wn){if(gw){ende='gewinn';break}fertig=false;ende='offen';break}
    if(!zug(m.after,wn.z[0].uci).captured)gw={len:S.length,n:gew}}}
  else if(!wn&&!n.isGameOver()){if(gw){ende='gewinn';break}fertig=false;ende='offen';break}
  fen=m.after;w=wn}
 if(gw&&ende!='matt'){S.length=gw.len;if(ende=='max'&&max>=K.FOLGE_MAX)ende='gewinn'}
 const e=ergebnis(start,S.length?S.at(-1).nach:start,a,S);if(!fertig)e.satz+=' '+FEST.offen;
 return{start,angreifer:a,schritte:S,ergebnis:e,fertig,ende,tiefe}}
// WL.6: Ergebnis entlang der Zeile pv, die die Rechenfunktion schon geliefert hat (kein weiterer Aufruf), mit den Endregeln von
// folge vor WL.9 (ohne Verlängerung): Ende nach einem Zug des Angreifers, der matt setzt oder Material gewinnt, das der nächste Zug der Zeile nicht
// zurückschlägt; spätestens nach max Halbzügen oder am Ende der Zeile. Für Lage (Chance) und Urteil (eigener Weg) im ersten Absatz.
export function vorschau(start,pv,max){const a=new Chess(start).turn(),c=new Chess(start),S=[];
 for(let i=0;i<Math.min(max,pv.length);i++){const seite=c.turn()==a?'a':'v',m=c.move({from:pv[i].slice(0,2),to:pv[i].slice(2,4),promotion:pv[i][4]});
  S.push({seite,umw:m.promotion});if(seite=='v')continue;if(c.isCheckmate())break;
  if(ergebnis(start,c.fen(),a,S).n>=1){if(c.isGameOver()||i+1>=pv.length)break;if(!zug(c.fen(),pv[i+1]).captured)break}}
 return ergebnis(start,c.fen(),a,S)}
// BE.33 (a): Verliert der Zug wirklich etwas (Karte „sicher oder Fehler“)? cp = Wert nach dem Zug aus Sicht des Ziehenden; after, pv =
// Stellung nach dem Zug und beste Zeile des Gegners, falls bekannt. Ja, wenn cp höchstens -VERLOCKEND_CP ist oder der Gegner entlang der
// Zeile Material gewinnt oder matt setzt (vorschau): das Gegenstück zu „Chance verpasst“ (BE.14). Der Abstand zum besten Zug allein reicht nicht.
export const verliert=(cp,after=null,pv=null)=>cp<=-K.VERLOCKEND_CP||!!pv?.length&&vorschau(after,pv,K.FOLGE_MAX).art!='nichts';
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

// ---------- 8. Begründung des richtigen Zugs (PLAN 15.1): Lage, Zug, gleich gut, Folge, verlockend aber schlechter, Stufe
// fen = Stellung vor dem Zug, gespielt = der richtige Zug des Lernenden (SAN oder UCI), frueher = Zug, den der Lernende an
// dieser Stelle früher gespielt hat (Fehlerkarte), sonst null. rechne wie oben; die Stellung vor dem Zug wird mit alle=true
// gerechnet (gleich gute und verlockende Züge brauchen jeden legalen Zug), die Stellung nach einem Nullzug mit alle=false.

// Gleich gute Züge: alle anderen höchstens GLEICH_GUT_CP hinter dem besten (ist der beste ein Matt: gleich schnelles Matt)
export const gleichGut=(w,u)=>{const b=w.z[0];return w.z.filter(e=>e.uci!=u&&(matt(b.cp)?e.cp==b.cp:b.cp-e.cp<=K.GLEICH_GUT_CP)).map(e=>e.san)};
// Einziger Zug: der gespielte ist der beste und jeder andere mindestens ERZWUNGEN_CP schlechter (oder kein Matt, wo er matt setzt)
// -> null | {t:'legal'} | {t:'matt'} | {t:'verlust', cp}
export function einzig(fen,w,u){if(new Chess(fen).moves().length==1)return{t:'legal'};const [b,z]=w.z;if(b.uci!=u)return null;
 if(!z)return null;if(matt(b.cp)&&b.cp>0&&!(matt(z.cp)&&z.cp>0))return{t:'matt'};
 const ab=b.cp-z.cp;return ab>=K.ERZWUNGEN_CP&&!matt(b.cp)?{t:'verlust',cp:ab}:null}
const einzigSatz=e=>e.t=='legal'?FEST.einzigLegal:e.t=='matt'?FEST.einzigMatt:entschieden(e.cp)?FEST.einzigEntscheidend:fuell(FEST.einzig,{cp:bauern(e.cp)});
const gleichSatz=g=>g.length>K.GLEICH_GUT_MAX?fuell(FEST.gleichViele,{z:liste(g.slice(0,K.GLEICH_GUT_MAX))}):fuell(g.length==1?FEST.gleichEins:FEST.gleichMehr,{z:liste(g)});
// Lage vor dem Zug. wn = Werte der Stellung nach einem Nullzug (Gegner am Zug), e = Ergebnis entlang der besten Zeile
// (vorschau, seit WL.6 statt der gerechneten Folge) und ein = einzig()
// (beide nur beim einzigen Zug)
// -> {t:'schach'} | {t:'angriff'|'matt'|'umwandlung'|'drohung', d (Drohzug, SAN), z?, kosten} | {t:'chance', art} | {t:'ruhig'}
// Eine Drohung braucht beides: der Freizug kostet mindestens DROHT_CP, und der beste Zug des Gegners nach dem Nullzug setzt
// matt, schlägt eine hängende Figur (haengt), wandelt um oder gibt Schach. Ein stiller Zug ist keine Drohung: In Stellungen
// mit eigener Chance kostet Passen schon deshalb viel, weil die Chance verfällt; beim einzigen Zug zählt der Freizug darum
// gegen den zweitbesten Zug (wie die Klasse chance in blickschule.js). Chance: Matt, wenn die beste Zeile matt setzt oder nur
// dieser Zug zum Matt führt, sonst Material, wenn die beste Zeile Material gewinnt.
// Hängt: die geschlagene Figur ist mehr wert als die schlagende, oder es greifen mehr Figuren an, als sie decken (chess.js).
export const haengt=(n,d)=>{const c=new Chess(n),er=c.turn(),ich=anders(er);return W[d.captured]>W[d.piece]||c.attackers(d.to,er).length>c.attackers(d.to,ich).length};
export function lageVon(fen,w,wn,e=null,ein=null){const c=new Chess(fen);if(c.inCheck())return{t:'schach'};
 const n=Bg.nullzug(fen),d=wn?.z[0]&&zug(n,wn.z[0].uci),kosten=d?(ein&&w.z[1]?w.z[1]:w.z[0]).cp+wn.z[0].cp:null;
 if(d&&kosten>=K.DROHT_CP){const L={d:d.san,kosten};
  if(d.san.endsWith('#'))return{t:'matt',...L};
  if(d.captured&&!d.flags.includes('e')&&haengt(n,d))return{t:'angriff',...L,z:d.to};
  if(d.promotion)return{t:'umwandlung',...L};if(d.san.endsWith('+'))return{t:'drohung',...L}}
 if(e&&(e.art=='matt'||ein?.t=='matt'))return{t:'chance',art:'matt'};if(e&&e.art!='nichts')return{t:'chance',art:'material'};
 return{t:'ruhig'}}
export function lageSatz(fen,L){if(L.t=='schach')return FEST.lageSchach;if(L.t=='ruhig')return FEST.lageRuhig;
 if(L.t=='chance')return L.art=='matt'?FEST.lageChanceMatt:FEST.lageChance;
 if(L.t=='angriff')return fuell(FEST.lageAngriff,{wer:DEIN[Bg.brett(fen)[L.z].t],z:L.z});
 return fuell({matt:FEST.lageMatt,umwandlung:FEST.lageUmwandlung,drohung:FEST.lageDrohung}[L.t],{z:L.d})}
// Verlockend, aber schlechter (Antwort wl-q2): Züge, die auf den ersten Blick etwas gewinnen (naheliegend) und mindestens
// grenze (VERLOCKEND_CP, für die Pointe POINTE_CP) verlieren. Schlagzüge nach Wert der geschlagenen Figur, dann Schachs, dann die übrigen; bei Gleichstand der
// Zug, den Spieler von 1200 bis 1499 häufiger spielen, laut `mensch`, danach der Wert. Dazu der früher gespielte Zug, wenn er
// ebenso viel verliert, auch ohne ersten Blick. Höchstens VERLOCKEND_MAX; der früher gespielte Zug behält immer seinen Platz.
// mensch: Zugliste der Stellung aus human.json ([[san, anteil, cp]]) oder null.
// -> [{san, uci, cp, verlust, frueher?}]
export const menschVon=(H,fen)=>H?.[fen.split(' ').slice(0,4).join(' ')]?.[1]??null;
// Flache Rechnung über zwei Halbzüge, nur Material: eigener Zug, dann der Schlagzug des Gegners, der am meisten nimmt.
// -> {uci: Gewinn in Bauern} für jeden legalen Zug (Matt: 100)
const nimmt=m=>(m.captured?W[m.captured]:0)+(m.promotion?W[m.promotion]-W.p:0);
export function flach(fen){const c=new Chess(fen),o={};
 for(const m of c.moves({verbose:true})){c.move(m);const r=c.moves({verbose:true});
  o[uci(m)]=r.length?nimmt(m)-Math.max(0,...r.map(nimmt)):c.isCheckmate()?W.k:nimmt(m);c.undo()}
 return o}
// Auf den ersten Blick gewinnt ein Zug etwas, wenn (a) er schlägt und die Figur nach einfachem Abzählen auf dem Feld hängt
// (haengt: mehr wert als die schlagende oder mehr Angreifer als Verteidiger), (b) er Schach gibt und zugleich schlägt oder mit
// der ziehenden Figur eine zweite Figur angreift (kein Bauer, kein König; wie in der Antwort, ohne Abzählen), oder
// (c) die flache Rechnung Material gewinnt und höchstens FLACH_PLATZ-1 Züge mehr gewinnen. Ein beliebiges Schach wie a4+
// oder ein Schlagzug in eine gedeckte Figur zählt nicht.
export function naheliegend(fen,u,fl=flach(fen)){const m=zug(fen,u);if(!m)return false;
 if(m.captured&&haengt(fen,m))return true;
 if(/[+#]$/.test(m.san)){if(m.captured)return true;const c=new Chess(fen);c.move(m);const B=Bg.brett(c.fen()),er=anders(m.color);
  for(const [f,s] of Object.entries(B))if(s.c==er&&'nbrq'.includes(s.t)&&c.attackers(f,m.color).includes(m.to))return true}
 const g=fl[u];return g>0&&Object.values(fl).filter(x=>x>g).length<K.FLACH_PLATZ}
export function verlockende(fen,w,u,frueher=null,mensch=null,grenze=K.VERLOCKEND_CP){const b=w.z[0],fr=frueher&&zug(fen,frueher),fu=fr&&uci(fr),fl=flach(fen);
 const anteil=e=>mensch?.find(m=>m[0]==e.san)?.[1]??0;
 const schlecht=e=>e.uci!=u&&(matt(b.cp)&&b.cp>0?!(matt(e.cp)&&e.cp>0):b.cp-e.cp>=grenze);
 const art=e=>{const m=zug(fen,e.uci);return m.captured?W[m.captured]*10:/[+#]$/.test(m.san)?1:0};
 const N=w.z.filter(e=>e.uci!=fu&&schlecht(e)&&naheliegend(fen,e.uci,fl)).sort((x,y)=>art(y)-art(x)||anteil(y)-anteil(x)||y.cp-x.cp||x.san.localeCompare(y.san));
 const f=fu&&w.z.find(e=>e.uci==fu&&schlecht(e)),o=f?[...N.slice(0,K.VERLOCKEND_MAX-1),f]:N.slice(0,K.VERLOCKEND_MAX);
 return o.map(e=>({san:e.san,uci:e.uci,cp:e.cp,verlust:b.cp-e.cp,...(e===f?{frueher:true}:{})}))}
export function verlockendSatz(w,v){const b=w.z[0];
 const t=matt(v.cp)&&v.cp<0?fuell(FEST.verlockendMattGegen,{zug:v.san}):matt(b.cp)&&b.cp>0?fuell(FEST.verlockendMatt,{zug:v.san}):fuell(entschieden(v.verlust)?FEST.verlockendEntscheidend:FEST.verlockend,{zug:v.san,cp:bauern(v.verlust)});
 return v.frueher?t+' '+FEST.frueher:t}
// Teile in der Reihenfolge der Anzeige und Stufe: 1 Lage, Zug, gleich gut; 2 dazu die Folge (einziger Zug); 3 dazu die
// verlockenden Züge. teile nennt nur, was etwas zu sagen hat.
export const stufe=(ein,g,v)=>v.length?3:ein?2:1;
export const teile=(ein,g,v)=>['lage','zug',...(g.length||ein?['gleich']:[]),...(ein?['folge']:[]),...(v.length?['verlockend']:[])];

// WL.6: zuerst nur, was ohne weitere Rechnung feststeht (begruendungKurz, höchstens zwei Aufrufe von rechne: alle Züge vor dem
// Zug und der Nullzug), dann auf Abruf die Folge des einzigen Zugs und die Widerlegungen (begruendungMehr). Die Lage „Chance“
// kommt aus der Zeile des besten Zugs (vorschau), nicht aus der Folge; text ändert sich durch begruendungMehr nicht.
// mensch: Zugliste der Stellung aus human.json (menschVon) für den Gleichstand unter den verlockenden Zügen, sonst null.
// -> {fen, zug (SAN), uci, frueher, mensch, cp, verlust, lage:{…, satz}, b:[Baustein], satz, gleich:{z:[SAN], einzig?, satz}|null,
//     folge:null, verlockend:[{san, uci, cp, verlust, frueher?, satz, fehler}], stufe, teile, text (Lage, Zug, gleich gut als ein
//     Absatz), fertig, tiefe, w (Werte vor dem Zug, für begruendungMehr)}
export async function begruendungKurz(fen,gespielt,rechne,{frueher=null,mensch=null}={}){const m=zug(fen,gespielt);if(!m)throw new Error('Zug nicht legal: '+gespielt);
 const u=uci(m),o={fen,zug:m.san,uci:u,frueher:frueher&&zug(fen,frueher)?.san||null,mensch};
 const w=await werte(rechne,fen,true),ich=w?.z.find(e=>e.uci==u);
 if(!ich){o.b=bausteine(fen,m.san);o.satz=satz({fen,san:m.san,b:o.b});
  return{...o,cp:null,verlust:null,lage:null,gleich:null,folge:null,verlockend:[],stufe:null,teile:['zug'],text:o.satz+' '+FEST.offen,fertig:false,tiefe:w?.t??null,w:null}}
 let fertig=true,tiefe=w.t;
 const n=Bg.nullzug(fen),wn=n?await werte(rechne,n,false):null;if(wn?.t!=null)tiefe=tiefe==null?wn.t:Math.min(tiefe,wn.t);if(n&&!wn)fertig=false;
 const ein=einzig(fen,w,u),g=gleichGut(w,u),L=lageVon(fen,w,wn,ein?vorschau(fen,w.z[0].pv,K.FOLGE_RICHTIG):null,ein);L.satz=lageSatz(fen,L);
 const b=bausteine(fen,m.san,ich.pv[2]??null,true,L.d&&L.t!='schach'?L.d:null),zs=satz({fen,san:m.san,b});
 const gl=g.length||ein?{z:g,...(ein?{einzig:ein}:{}),satz:[g.length?gleichSatz(g):'',ein?einzigSatz(ein):''].filter(Boolean).join(' ')}:null;
 const V=verlockende(fen,w,u,frueher,mensch).map(v=>({...v,satz:verlockendSatz(w,v),fehler:fuell(v.frueher?FEST.fehler:FEST.waere,{zug:v.san})}));
 return{...o,cp:ich.cp,verlust:w.z[0].cp-ich.cp,lage:L,b,satz:zs,gleich:gl,folge:null,verlockend:V,stufe:stufe(ein,g,V),teile:teile(ein,g,V),
  text:[L.satz,zs,gl?.satz].filter(Boolean).join(' ')+(fertig?'':' '+FEST.offen),fertig,tiefe,w}}
// Rest auf Abruf: Folge (nur beim einzigen Zug, bis FOLGE_RICHTIG Halbzüge ab dem gespielten Zug) und je verlockendem Zug die
// Widerlegung. Stufe 2 bis zu fünf, Stufe 3 bis zu acht Aufrufe je verlockendem Zug. Was nicht fertig wird, sagt die jeweilige
// Folge in ihrem Ergebnissatz (FEST.offen); fertig ist dann false. -> wie begruendungKurz, mit folge und verlockend[].widerlegung
export async function begruendungMehr(B,rechne){if(!B.w)return B;let fertig=B.fertig,tiefe=B.tiefe;
 const t=x=>{if(!x.fertig)fertig=false;if(x.tiefe!=null)tiefe=tiefe==null?x.tiefe:Math.min(tiefe,x.tiefe)};
 let F=null;if(B.gleich?.einzig){F=await folge(B.fen,rechne,{max:K.FOLGE_RICHTIG,w0:B.w});t(F);if(F.schritte[0]?.uci!=B.uci)fertig=false}
 const V=[];for(const v of B.verlockend){const W=await widerlegung(B.fen,v.uci,rechne);t(W);V.push({...v,widerlegung:W})}
 return{...B,folge:F,verlockend:V,fertig,tiefe}}
// Alles auf einmal (Werkzeug, Tests): begruendungKurz, dann begruendungMehr.
export async function begruendung(fen,gespielt,rechne,o={}){return begruendungMehr(await begruendungKurz(fen,gespielt,rechne,o),rechne)}

// Prüfung einer fertigen Begründung gegen Brett und Werte (wie pruefeFolge). Liste der Fehler.
export function pruefeBegruendung(B,wert){const F=[],m=zug(B.fen,B.uci);if(!m||m.san!=B.zug)return['Zug nicht legal'];
 for(const b of B.b)if(!pruefe(B.fen,B.zug,b))F.push('Baustein stimmt nicht: '+JSON.stringify(b));
 if(B.b.length>K.BAUSTEINE_MAX)F.push('zu viele Bausteine');
 if(B.satz!=satz({fen:B.fen,san:B.zug,b:B.b}))F.push('Satz nicht aus den Bausteinen');
 if(!B.satz.startsWith(B.zug+' '))F.push('Satz nennt nicht den gespielten Zug');
 const w=wert(B.fen);if(!w)return[...F,'kein Wert'];const ich=w.z.find(e=>e.uci==B.uci);if(!ich)return[...F,'kein Wert für den Zug'];
 if(B.cp!=ich.cp||B.verlust!=w.z[0].cp-ich.cp)F.push('cp passt nicht');
 const n=Bg.nullzug(B.fen),wn=n?wert(n):null,ein=einzig(B.fen,w,B.uci),g=gleichGut(w,B.uci);
 const L={...lageVon(B.fen,w,wn,ein?vorschau(B.fen,w.z[0].pv,K.FOLGE_RICHTIG):null,ein)};L.satz=lageSatz(B.fen,L);
 if(JSON.stringify(L)!=JSON.stringify(B.lage))F.push('Lage nicht gedeckt: '+JSON.stringify(B.lage)+' statt '+JSON.stringify(L));
 if(L.d&&L.t!='schach'){const d=zug(n,L.d);if(!d)F.push('Drohzug nicht möglich');else if(L.t=='angriff'&&!(d.captured&&d.to==L.z))F.push('Drohzug schlägt nicht auf '+L.z)}
 if(JSON.stringify(B.gleich?.z||[])!=JSON.stringify(g))F.push('gleich gute Züge passen nicht');
 if(JSON.stringify(B.gleich?.einzig||null)!=JSON.stringify(ein||null))F.push('einziger Zug nicht gedeckt');
 if(ein){if(!B.folge)F.push('Folge fehlt');else{if(B.folge.schritte[0]?.uci!=B.uci)F.push('Folge beginnt nicht mit dem gespielten Zug');
  if(B.folge.start!=B.fen)F.push('Folge beginnt nicht vor dem Zug');if(B.folge.schritte.length>K.FOLGE_RICHTIG)F.push('Folge zu lang');
  F.push(...pruefeFolge(B.folge,wert).map(f=>'Folge: '+f))}}
 else if(B.folge)F.push('Folge ohne einzigen Zug');
 const V=verlockende(B.fen,w,B.uci,B.frueher,B.mensch);
 if(JSON.stringify(V.map(v=>v.uci))!=JSON.stringify(B.verlockend.map(v=>v.uci)))F.push('verlockende Züge passen nicht');
 for(const v of B.verlockend){const s=V.find(x=>x.uci==v.uci);if(!s)continue;
  if(v.satz!=verlockendSatz(w,s)||!!v.frueher!=!!s.frueher||v.verlust!=s.verlust)F.push(v.san+': Satz oder Verlust passt nicht');
  if(v.widerlegung.fen!=B.fen||v.widerlegung.falsch!=v.san)F.push(v.san+': Widerlegung zu einem anderen Zug');
  F.push(...pruefeFolge(v.widerlegung,wert).map(f=>v.san+': '+f))}
 if(B.stufe!=stufe(ein,g,B.verlockend)||JSON.stringify(B.teile)!=JSON.stringify(teile(ein,g,B.verlockend)))F.push('Stufe passt nicht');
 for(const t of [B.text,B.lage.satz,...B.verlockend.map(v=>v.satz)])if(/\{\w+\}/.test(t))F.push('Platzhalter übrig: '+t);
 return F}

// ---------- 9. Urteil in drei Stufen, Absicht des Zugs, Vergleich zweier Wege (PLAN 15.2)
// Gewinnaussicht in Prozent aus Sicht der Seite am Zug (Matt = ±(10000-10n) ergibt fast 0 oder 100)
export const aussicht=cp=>100/(1+Math.exp(-K.AUSSICHT_F*cp));
const rund=x=>Math.round(x*10)/10;
// Urteil aus den Werten vor dem Zug (alle Züge). n = Materialbilanz am Ende des eigenen Wegs aus Sicht des Ziehenden
// (vorschau entlang der Zeile des gespielten Zugs, seit WL.6), nur für „geht“ nötig; null = nicht bekannt. -> {t:'genau'|'geht'|'fehler', abstand (Punkte)}
// genau: höchstens GENAU_PKT Punkte hinter dem besten. geht: sonst, wenn der Zug höchstens GEHT_PUNKTE verliert oder selbst
// mindestens GEHT_CP wert ist, und auf dem eigenen Weg kein Material verliert (n >= 0). fehler: alles andere.
export function urteilVon(w,u,n=null){const cp=w.z.find(e=>e.uci==u).cp,abstand=rund(aussicht(w.z[0].cp)-aussicht(cp));
 if(abstand<=K.GENAU_PKT)return{t:'genau',abstand};
 return{t:(abstand<=K.GEHT_PUNKTE||cp>=K.GEHT_CP)&&(n==null||n>=0)?'geht':'fehler',abstand}}
// Grundreihe ohne Luft: der König der Seite f steht auf der eigenen Grundreihe, jedes Feld vor ihm (Nachbarlinien eingeschlossen)
// ist von eigenen Einheiten besetzt, und der Gegner hat Turm oder Dame
export function grundreihe(fen,f){const B=Bg.brett(fen),k=Object.keys(B).find(q=>B[q].c==f&&B[q].t=='k');if(!k||k[1]!=(f=='w'?'1':'8'))return false;
 const [x]=xy(k),vor=[x-1,x,x+1].map(i=>feld(i,f=='w'?1:6)).filter(Boolean);
 return vor.every(q=>B[q]?.c==f)&&Object.values(B).some(s=>s.c==anders(f)&&'rq'.includes(s.t))}
const START={w:['b1','c1','f1','g1'],b:['b8','c8','f8','g8']},TAUSCH={q:'den Damentausch',r:'den Turmtausch',b:'einen Figurentausch',n:'einen Figurentausch'};
const gleichArt=(a,b)=>a==b||'nb'.includes(a)&&'nb'.includes(b);
// Absicht des Zugs aus festen Mustern, das erste, das stimmt. L = Lage vor dem Zug (lageVon).
// {t:'pariert', z}   es drohte z (Lage), der Zug rettet die angegriffene Figur oder verhindert z (Bausteine 'rettet', 'verhindert')
// {t:'tausch', a}    die Figur a (Dame, Turm, Leichtfigur) zieht ohne zu schlagen auf ein Feld, das eine gegnerische Figur derselben
//                    Art angreift und eine eigene Einheit deckt
// {t:'bauer'}        schlägt einen Bauern, der nach einfachem Abzählen hängt (haengt)
// {t:'rochade'}      rochiert
// {t:'luft'}         Bauernzug, nach dem die Grundreihe nicht mehr ohne Luft ist (grundreihe vorher ja, nachher nein); der König
//                    steht nicht mehr auf e1/e8 (sonst wäre jeder Zug des e-Bauern aus der Grundstellung „Luft“)
// {t:'entwickelt', a} Springer oder Läufer verlässt sein Ausgangsfeld
// -> Muster oder null
export function absicht(fen,san,L=null){const x=lage(fen,san);if(!x)return null;const m=x.m;
 if(L?.d&&L.t!='schach'&&bausteine(fen,m.san,null,false,L.d).some(b=>b.t=='rettet'||b.t=='verhindert'))return{t:'pariert',z:L.d};
 if('nbrq'.includes(m.piece)&&!m.captured){const c=new Chess(m.after);
  if(c.attackers(m.to,x.er).some(q=>gleichArt(x.N[q].t,m.piece))&&c.attackers(m.to,x.ich).length)return{t:'tausch',a:m.piece}}
 if(m.captured=='p'&&haengt(fen,m))return{t:'bauer'};
 if(/[kq]/.test(m.flags))return{t:'rochade'};
 if(m.piece=='p'&&!m.captured&&x.A[x.ich=='w'?'e1':'e8']?.t!='k'&&grundreihe(fen,x.ich)&&!grundreihe(m.after,x.ich))return{t:'luft'};
 if('nb'.includes(m.piece)&&START[x.ich].includes(m.from))return{t:'entwickelt',a:m.piece};
 return null}
// Faustregel zur Absicht: Tausch mit mehr Material. -> {t:'faust', n (Materialvorsprung vor dem Zug)} oder null
export function faustregel(fen,A){if(A?.t!='tausch')return null;const ich=new Chess(fen).turn(),n=summe(zaehle(fen,ich))-summe(zaehle(fen,anders(ich)));return n>0?{n}:null}
export function absichtSatz(A){if(!A)return null;
 return A.t=='tausch'?fuell(FEST.absTausch,{was:TAUSCH[A.a]}):A.t=='pariert'?fuell(FEST.absPariert,A):A.t=='entwickelt'?fuell(FEST.absEntwickelt,{art:ART[A.a]})
  :FEST[{bauer:'absBauer',rochade:'absRochade',luft:'absLuft'}[A.t]]}
// BE.33 (c): Satz zu einem Zug ohne Baustein statt FEST.still („Se4 ist ein stiller Zug“ sagt nichts). Das erste, das auf dem Brett stimmt:
// rettet eine Figur vor einem Drohzug des Gegners oder verhindert ihn (Schlag auf eine hängende Einheit oder Matt nach einem Nullzug, das
// wertvollste Ziel zuerst; Bausteine 'rettet', 'verhindert'), deckt eine angegriffene eigene Figur, die vorher weniger Verteidiger als
// Angreifer hatte (die wertvollste), bereitet den nächsten eigenen Zug weiter vor ('vor'), die Absicht (absichtSatz); sonst null: dann
// kein Satz, die Anzeige nennt nur den Zug. Gemeinsam für Folgen, Zeilen und Karten (BE.33, Spur vt in VT.8).
// -> 'Se4 deckt den Bauern auf c5.' | 'Sf3. Du entwickelst den Springer.' | null
export function stillSatz(fen,san,weiter=null){const x=lage(fen,san);if(!x)return null;const m=x.m,n=Bg.nullzug(fen),wd=d=>d.san.endsWith('#')?99:W[d.captured];
 for(const d of n?new Chess(n).moves({verbose:true}).filter(d=>d.san.endsWith('#')||d.captured&&haengt(n,d)).sort((a,b)=>wd(b)-wd(a)):[]){
  const b=bausteine(fen,m.san,null,false,d.san).find(b=>b.t=='rettet'||b.t=='verhindert');if(b)return m.san+' '+teil(fen,m.san,b)+'.'}
 const c0=new Chess(fen),c1=new Chess(m.after),g=Object.keys(x.N).filter(q=>q!=m.to&&x.N[q].c==x.ich&&x.N[q].t!='k'&&x.A[q]?.c==x.ich&&x.A[q].t==x.N[q].t)
  .map(q=>({q,a:c1.attackers(q,x.er).length,d:c1.attackers(q,x.ich)})).filter(({q,a,d})=>a&&c0.attackers(q,x.ich).length<a&&d.length>=a&&d.includes(m.to))
  .sort((p,r)=>W[x.N[r.q].t]-W[x.N[p.q].t]||p.q.localeCompare(r.q))[0];
 if(g)return m.san+' '+fuell(FEST.deckt,{art:ART[x.N[g.q].t],z:g.q})+'.';
 const v=bausteine(fen,m.san,weiter,true).find(b=>b.t=='vor');if(v)return m.san+' '+teil(fen,m.san,v)+'.';
 const a=absichtSatz(absicht(fen,m.san));return a?m.san+'. '+a:null}
// Satz eines Schritts zum Zeigen: satz(s), bei einem Zug ohne Baustein und ohne Erzwungen-Angabe stillSatz oder nur der Zug (BE.33)
export const zeigSatz=(s,weiter=null)=>s.b?.length||s.e?s.satz:(stillSatz(s.fen,s.san,weiter)??s.san+'.')+(s.gleich?.length?' '+fuell(FEST.ebenso,{z:s.gleich.join(', ')}):'');
// Merkmale einer Stellung aus Sicht der Seite ich: Material (Vorsprung in Bauern), Damen (beide Seiten haben eine), schwach
// (gegnerische Bauern ohne eigenen Bauern auf einer Nachbarlinie), turm (eigene Bauern, die ein gegnerischer Turm angreift),
// grundreihe (eigene Grundreihe ohne Luft), endspiel ('turm': nur Türme und Bauern, jede Seite mit Turm; sonst null)
export function merkmale(fen,ich){const er=anders(ich),B=Bg.brett(fen),A=zaehle(fen,ich),D=zaehle(fen,er),c=new Chess(fen);
 const bauern=f=>Object.keys(B).filter(q=>B[q].c==f&&B[q].t=='p').sort(),P=bauern(er);
 return{material:summe(A)-summe(D),damen:A.q>0&&D.q>0,schwach:P.filter(q=>!P.some(p=>Math.abs(p.charCodeAt(0)-q.charCodeAt(0))==1)),
  turm:bauern(ich).filter(q=>c.attackers(q,er).some(a=>B[a].t=='r')),grundreihe:grundreihe(fen,ich),
  endspiel:!A.q&&!D.q&&!A.b&&!D.b&&!A.n&&!D.n&&A.r&&D.r?'turm':null}}
// Unterschied der beiden Wege aus den Merkmalen am Ende (M = dein Weg, B = bester Weg), in dieser Reihenfolge, höchstens
// UNTERSCHIED_MAX: der beste Weg hat mehr Material; im besten Weg bleiben die Damen und es gibt schwache Bauern, in deinem sind
// die Damen getauscht; dein Weg endet im Turmendspiel mit genau einem Mehrbauern, der beste nicht; in deinem Weg greift ein
// gegnerischer Turm einen Bauern an, im besten nicht; in deinem Weg ist die Grundreihe ohne Luft, im besten nicht.
// -> [{t, ...}] (leer: nur der Wert)
export function unterschiede(M,B){const o=[];
 if(B.material>M.material)o.push({t:'material',n:B.material-M.material});
 if(B.damen&&!M.damen&&B.schwach.length)o.push({t:'schwach',z:B.schwach});
 if(M.endspiel=='turm'&&M.material==1&&B.endspiel!='turm')o.push({t:'endspiel'});
 if(M.turm.length&&!B.turm.length)o.push({t:'turm',z:M.turm[0]});
 if(M.grundreihe&&!B.grundreihe)o.push({t:'grundreihe'});
 return o.slice(0,K.UNTERSCHIED_MAX)}
export function unterschiedSatz(U,cp){if(!U.length)return entschieden(cp)?FEST.uKeinerEntscheidend:fuell(FEST.uKeiner,{cp:bauern(cp)});
 const t=U.map(u=>u.t=='material'?fuell(FEST.uMaterial,{n:u.n==1?'einem Bauern':u.n+' Bauern'}):u.t=='schwach'?fuell(FEST.uSchwach,{z:liste(u.z)})
  :u.t=='turm'?fuell(FEST.uTurm,u):FEST[{endspiel:'uEndspiel',grundreihe:'uGrundreihe'}[u.t]]).join('; ');
 return fuell(FEST.unterschied,{u:t[0].toUpperCase()+t.slice(1)})}
const urteilSatz=(t,san)=>fuell({genau:FEST.urtGenau,geht:FEST.urtGeht,fehler:FEST.urtFehler}[t],{zug:san});
const endeVon=F=>F.schritte.length?F.schritte.at(-1).nach:F.start;

// fen = Stellung vor dem Zug, gespielt = Zug des Lernenden, partie = Zug aus der Partie (Fehlerkarte), sonst null.
// WL.6: urteilKurz ruft rechne höchstens zweimal auf (alle Züge vor dem Zug, dann der Nullzug) und liefert Urteil, Lage,
// Absicht, Faustregel und „Besser ist …“; der eigene Weg für „ohne Materialverlust“ kommt aus der Zeile des gespielten Zugs
// (vorschau). urteilMehr rechnet auf Abruf die beiden Wege und ihren Unterschied („geht“), die Widerlegung („fehler“) und den
// Partiezug, je wie folge(); text ändert sich dadurch nicht.
// -> {fen, zug, uci, partieZug (SAN)|null, cp, best:{san, uci, cp}, urteil:{t, abstand, satz}, lage, absicht:{t, …, satz}|null,
//     faustregel:{n, satz}|null, wege:null, unterschied:null, widerlegung:null, partie:null, text, fertig, tiefe,
//     w (Werte vor dem Zug, für urteilMehr)}
export async function urteilKurz(fen,gespielt,rechne,{partie=null}={}){const m=zug(fen,gespielt);if(!m)throw new Error('Zug nicht legal: '+gespielt);
 const u=uci(m),pm=partie&&zug(fen,partie),o={fen,zug:m.san,uci:u,partieZug:pm&&uci(pm)!=u?pm.san:null};
 const w=await werte(rechne,fen,true),ich=w?.z.find(e=>e.uci==u);
 if(!ich)return{...o,cp:null,best:null,urteil:null,lage:null,absicht:null,faustregel:null,wege:null,unterschied:null,widerlegung:null,partie:null,
  text:FEST.offen,fertig:false,tiefe:w?.t??null,w:null};
 let fertig=true,tiefe=w.t;
 const n=Bg.nullzug(fen),wn=n?await werte(rechne,n,false):null;if(wn?.t!=null)tiefe=tiefe==null?wn.t:Math.min(tiefe,wn.t);if(n&&!wn)fertig=false;
 const L=lageVon(fen,w,wn);L.satz=lageSatz(fen,L);
 const A=absicht(fen,m.san,L),Fr=faustregel(fen,A);if(A)A.satz=absichtSatz(A);if(Fr)Fr.satz=Fr.n==1?FEST.faustBauer:FEST.faustMehr;
 const b=w.z[0],U=urteilVon(w,u,vorschau(fen,ich.pv,K.WEG_MAX).n);U.satz=urteilSatz(U.t,m.san);
 const text=[U.satz,A?.satz,Fr?.satz,U.t=='geht'?fuell(FEST.besser,{z:b.san}):null].filter(Boolean).join(' ')+(fertig?'':' '+FEST.offen);
 return{...o,cp:ich.cp,best:{san:b.san,uci:b.uci,cp:b.cp},urteil:U,lage:L,absicht:A,faustregel:Fr,wege:null,unterschied:null,widerlegung:null,partie:null,text,fertig,tiefe,w}}
// Rest auf Abruf: „geht“ zwei Wege (bis zu zehn Aufrufe), „fehler“ die Widerlegung (bis zu acht), der Partiezug (bis zu acht).
export async function urteilMehr(R,rechne){if(!R.w)return R;let fertig=R.fertig,tiefe=R.tiefe,wege=null,un=null,W=null,P=null;
 const t=x=>{if(!x.fertig)fertig=false;if(x.tiefe!=null)tiefe=tiefe==null?x.tiefe:Math.min(tiefe,x.tiefe)};
 const w=R.w,ich=w.z.find(e=>e.uci==R.uci),f=new Chess(R.fen).turn();
 if(R.urteil.t=='geht'){const dein=await folge(R.fen,rechne,{max:K.WEG_MAX,w0:{t:w.t,z:[ich]}}),best=await folge(R.fen,rechne,{max:K.WEG_MAX,w0:w});t(dein);t(best);
  wege={dein,best};const mm=unterschiede(merkmale(endeVon(dein),f),merkmale(endeVon(best),f));un={m:mm,satz:unterschiedSatz(mm,w.z[0].cp-ich.cp)}}
 if(R.urteil.t=='fehler'){W=await widerlegung(R.fen,R.zug,rechne);t(W)}
 if(R.partieZug){P=await widerlegung(R.fen,R.partieZug,rechne);t(P);P.satz=fuell(FEST.partie,{zug:R.partieZug})}
 return{...R,wege,unterschied:un,widerlegung:W,partie:P,fertig,tiefe}}
// Alles auf einmal (Werkzeug, Tests, Aufrufer ohne „Mehr“): urteilKurz, dann urteilMehr; bei „geht“ steht der Unterschied in text
// hinter „Besser ist …“, wie vor WL.6.
export async function urteil(fen,gespielt,rechne,o={}){const R=await urteilMehr(await urteilKurz(fen,gespielt,rechne,o),rechne);
 return R.unterschied?{...R,text:R.text.replace(fuell(FEST.besser,{z:R.best.san}),s=>s+' '+R.unterschied.satz)}:R}

// Prüfung eines fertigen Urteils gegen Brett und Werte (wie pruefeFolge). Liste der Fehler.
export function pruefeUrteil(R,wert){const F=[],m=zug(R.fen,R.uci);if(!m||m.san!=R.zug)return['Zug nicht legal'];
 const w=wert(R.fen);if(!w)return['kein Wert'];const ich=w.z.find(e=>e.uci==R.uci);if(!ich)return['kein Wert für den Zug'];
 if(R.cp!=ich.cp||R.best.uci!=w.z[0].uci||R.best.cp!=w.z[0].cp)F.push('cp passt nicht');
 const n=Bg.nullzug(R.fen),L=lageVon(R.fen,w,n?wert(n):null);L.satz=lageSatz(R.fen,L);
 if(JSON.stringify(L)!=JSON.stringify(R.lage))F.push('Lage nicht gedeckt');
 const A=absicht(R.fen,R.zug,L);if(A)A.satz=absichtSatz(A);if(JSON.stringify(A)!=JSON.stringify(R.absicht))F.push('Absicht nicht gedeckt: '+JSON.stringify(R.absicht)+' statt '+JSON.stringify(A));
 if(JSON.stringify(faustregel(R.fen,A)?.n??null)!=JSON.stringify(R.faustregel?.n??null))F.push('Faustregel nicht gedeckt');
 const dein=R.wege?.dein,U=urteilVon(w,R.uci,vorschau(R.fen,ich.pv,K.WEG_MAX).n);
 if(U.t!=R.urteil.t||U.abstand!=R.urteil.abstand||R.urteil.satz!=urteilSatz(U.t,R.zug))F.push('Urteil nicht gedeckt: '+R.urteil.t+' statt '+U.t);
 if(R.urteil.t=='geht'){if(!R.wege)return[...F,'Wege fehlen'];
  const nur=f=>Wl0(f,R,w,ich,wert);
  for(const [k,Wg] of Object.entries(R.wege)){if(Wg.start!=R.fen||Wg.angreifer!=m.color)F.push(k+': Weg beginnt nicht vor dem Zug');
   if(Wg.schritte.length>K.WEG_MAX)F.push(k+': Weg zu lang');
   F.push(...pruefeFolge(Wg,k=='dein'?nur:wert).map(f=>k+': '+f))}
  if(dein.schritte[0]?.uci!=R.uci)F.push('dein Weg beginnt nicht mit dem gespielten Zug');
  if(R.wege.best.schritte[0]?.uci!=w.z[0].uci)F.push('bester Weg beginnt nicht mit dem besten Zug');
  const mm=unterschiede(merkmale(endeVon(dein),m.color),merkmale(endeVon(R.wege.best),m.color));
  if(JSON.stringify(mm)!=JSON.stringify(R.unterschied.m)||R.unterschied.satz!=unterschiedSatz(mm,w.z[0].cp-ich.cp))F.push('Unterschied nicht gedeckt')}
 else if(R.wege||R.unterschied)F.push('Wege ohne „geht“');
 if(R.urteil.t=='fehler'){if(!R.widerlegung||R.widerlegung.falsch!=R.zug)F.push('Widerlegung fehlt');else F.push(...pruefeFolge(R.widerlegung,wert).map(f=>'Widerlegung: '+f))}
 else if(R.widerlegung)F.push('Widerlegung ohne Fehler');
 if(R.partie)F.push(...pruefeFolge(R.partie,wert).map(f=>'Partie: '+f));
 for(const x of [R.text,R.absicht?.satz,R.unterschied?.satz,R.partie?.satz].filter(Boolean))if(/\{\w+\}/.test(x))F.push('Platzhalter übrig: '+x);
 return F}
// Werte für den eigenen Weg: in der Stellung vor dem Zug zählt nur die Zeile des gespielten Zugs (sie ist dort der „beste“)
const Wl0=(f,R,w,ich,wert)=>f==R.fen?{t:w.t,z:[ich]}:wert(f);

// ---------- 10. Rangliste, Gesamtlage, Pointe in der Folge (PLAN 16.1). Neu dazu; die Aufrufe oben bleiben, wie sie sind.
// Wort zu einem Wert aus Sicht der Seite am Zug: gewonnen, deutlich besser, leicht besser, ausgeglichen, leicht schlechter,
// deutlich schlechter, verloren (Grenzen LAGE_*; Matt zählt als gewonnen bzw. verloren)
export function wort(cp){const a=Math.abs(cp),s=cp>0?'besser':'schlechter';
 return a>=K.LAGE_ENTSCHIEDEN_CP?(cp>0?'gewonnen':'verloren'):a>=K.LAGE_DEUTLICH_CP?'deutlich '+s:a>=K.LAGE_LEICHT_CP?'leicht '+s:'ausgeglichen'}
// Zahl zu einem Wert: Bauern mit Vorzeichen („+1,2“, „-3,4“; was auf 0,0 rundet, ohne Vorzeichen), Matt als „Matt in n“ oder „Matt gegen dich in n“ (n Züge);
// ab LAGE_ENTSCHIEDEN_CP ohne Matt null (WL.10: dort nur das Wort „gewonnen“ oder „verloren“)
export const zahl=cp=>{if(matt(cp))return fuell(cp>0?FEST.mattFuer:FEST.mattGegen,{n:Math.round((1e4-Math.abs(cp))/10)});if(entschieden(cp))return null;const t=bauern(cp).replace(/^-(?=0,0$)/,'');return(cp>0&&t!='0,0'?'+':'')+t};
// Platz eines Werts: 1 + Zahl der Züge mit höherem Wert (gleiche Werte teilen sich den Platz)
const platz=(w,cp)=>1+w.z.filter(e=>e.cp>cp).length;
const eintrag=(w,e)=>({platz:platz(w,e.cp),san:e.san,uci:e.uci,cp:e.cp,wort:wort(e.cp),zahl:zahl(e.cp)});
// Rangliste aus den Werten vor dem Zug (alle Züge, wie in begruendungKurz/urteilKurz: B.w, R.w): die besten RANG_MAX Züge mit
// Wort und Zahl aus Sicht des Lernenden, auch wenn alle schlecht sind; mit u (gespielter Zug) dazu sein Platz unter allen Zügen.
// Rechnet nichts. -> {z:[{platz, san, uci, cp, wort, zahl, satz}], ich:{…, n, satz}|null, satz}
export function rangliste(w,u=null){const z=w.z.slice(0,K.RANG_MAX).map(e=>{const x=eintrag(w,e);return{...x,satz:fuell(x.zahl==null?FEST.rangWort:FEST.rang,{z:x.san,zahl:x.zahl,wort:x.wort})}});
 const e=u&&w.z.find(x=>x.uci==u),ich=e?{...eintrag(w,e),n:w.z.length}:null;if(ich)ich.satz=fuell(ich.zahl==null?FEST.rangIchWort:FEST.rangIch,{z:ich.san,platz:ich.platz,n:ich.n,zahl:ich.zahl,wort:ich.wort});
 return{z,ich,satz:fuell(FEST.rangliste,{z:liste(z.map(x=>x.satz))})}}
// Gesamtlage nach dem besten Zug, aus denselben Werten. Rechnet nichts. -> {t (Wort), san, cp, zahl, satz}
export function gesamtlage(w){const b=w.z[0],t=wort(b.cp),v={z:b.san,wort:t,zahl:zahl(b.cp)};
 return{t,san:b.san,cp:b.cp,zahl:v.zahl,satz:fuell(t=='ausgeglichen'?FEST.gesamtGleich:/gewonnen|verloren/.test(t)?(v.zahl==null?FEST.gesamtEndeWort:FEST.gesamtEnde):FEST.gesamt,v)}}
// Pointe in einer fertigen Folge F (folge, widerlegung, Wege des Urteils): an jedem Schritt des Lernenden außer dem ersten Zug der
// Folge (dessen verlockende Züge nennt schon die Begründung) die Stellung mit allen Zügen rechnen; liegt dort ein verlockender
// Zug (verlockende mit grenze POINTE_CP) mindestens POINTE_CP hinter dem Zug der Folge, hält die Erklärung an: der
// verlockendste mit Satz und Widerlegung (wie folge). Der Zug der Folge muss in diesen Werten der beste sein, sonst keine Pointe.
// lernender: Farbe; ohne Angabe bei einer Widerlegung (F.falsch) der Verteidiger, sonst der Angreifer (die Seite, die beginnt).
// Je Schritt des Lernenden ein Aufruf, je Pointe dazu bis zu acht. -> {p:[{i, san, nicht:{san, uci, cp, verlust}, satz, fehler,
// widerlegung}], fertig, tiefe}
export async function pointen(F,rechne,o={}){const P=await pointenW(F,rechne,o);return{...P,p:P.p.map(({w,...x})=>x)}}
// wie pointen, je Pointe dazu w (Werte der Stellung am Schritt, alle Züge) für die Folgeentscheidung
async function pointenW(F,rechne,{lernender=null}={}){const l=lernender??(F.falsch?anders(F.angreifer):F.angreifer),p=[];let fertig=true,tiefe=null;
 const t=x=>{if(x?.tiefe!=null)tiefe=tiefe==null?x.tiefe:Math.min(tiefe,x.tiefe)};
 for(const [i,s] of F.schritte.entries()){if(!i||new Chess(s.fen).turn()!=l)continue;
  const w=await werte(rechne,s.fen,true);if(!w){fertig=false;continue}t({tiefe:w.t});if(w.z[0].uci!=s.uci)continue;
  const v=verlockende(s.fen,w,s.uci,null,null,K.POINTE_CP)[0];if(!v)continue;
  const W=await widerlegung(s.fen,v.uci,rechne);t(W);if(!W.fertig)fertig=false;
  p.push({i,san:s.san,nicht:{san:v.san,uci:v.uci,cp:v.cp,verlust:v.verlust},satz:fuell(FEST.pointe,{zug:s.san,nicht:v.san})+' '+verlockendSatz(w,v),
   fehler:fuell(FEST.waere,{zug:v.san}),widerlegung:W,w})}
 return{p,fertig,tiefe}}
// Alles für „Mehr“ an einer Stellung (fen vor dem Zug): Rangliste und Gesamtlage aus w (ohne w: ein Aufruf mit allen Zügen),
// die Folge des besten Zugs (bis FOLGE_RICHTIG Halbzüge) und ihre Pointen. gespielt: Zug des Lernenden für seinen Platz.
// -> {fen, rangliste, gesamtlage, folge, pointen:[…], text (Gesamtlage, Rangliste, Platz), fertig, tiefe}
export async function ueberblick(fen,rechne,{w=null,gespielt=null}={}){const m=gespielt&&zug(fen,gespielt);if(gespielt&&!m)throw new Error('Zug nicht legal: '+gespielt);
 w=w??await werte(rechne,fen,true);if(!w?.z.length)return{fen,rangliste:null,gesamtlage:null,folge:null,pointen:[],text:FEST.offen,fertig:false,tiefe:w?.t??null};
 const R=rangliste(w,m?uci(m):null),G=gesamtlage(w),F=await folge(fen,rechne,{max:K.FOLGE_RICHTIG,w0:w}),P=await pointen(F,rechne);
 const tiefe=[w.t,F.tiefe,P.tiefe].filter(x=>x!=null).reduce((a,b)=>Math.min(a,b),Infinity),fertig=F.fertig&&P.fertig;
 return{fen,rangliste:R,gesamtlage:G,folge:F,pointen:P.p,text:[G.satz,R.satz,R.ich?.satz].filter(Boolean).join(' ')+(fertig?'':' '+FEST.offen),
  fertig,tiefe:tiefe==Infinity?null:tiefe}}
// Prüfung eines fertigen Überblicks gegen Brett und Werte (wie pruefeFolge). Liste der Fehler.
export function pruefeUeberblick(U,wert){const F=[],w=wert(U.fen);if(!w)return['kein Wert'];
 const u=U.rangliste.ich?.uci??null;if(JSON.stringify(rangliste(w,u))!=JSON.stringify(U.rangliste))F.push('Rangliste nicht gedeckt');
 if(JSON.stringify(gesamtlage(w))!=JSON.stringify(U.gesamtlage))F.push('Gesamtlage nicht gedeckt');
 if(U.folge.start!=U.fen||U.folge.schritte[0]?.uci!=w.z[0].uci)F.push('Folge beginnt nicht mit dem besten Zug');
 if(U.folge.schritte.length>K.FOLGE_RICHTIG)F.push('Folge zu lang');F.push(...pruefeFolge(U.folge,wert).map(f=>'Folge: '+f));
 const l=U.folge.angreifer,soll=U.folge.schritte.map((s,i)=>{if(!i||new Chess(s.fen).turn()!=l)return-1;const ws=wert(s.fen);
  return ws&&ws.z[0].uci==s.uci&&verlockende(s.fen,ws,s.uci,null,null,K.POINTE_CP).length?i:-1}).filter(i=>i>=0);
 if(JSON.stringify(soll)!=JSON.stringify(U.pointen.map(P=>P.i)))F.push('Pointen an den falschen Schritten: '+U.pointen.map(P=>P.i)+' statt '+soll);
 for(const P of U.pointen){const s=U.folge.schritte[P.i],wo='Pointe '+P.san+': ';if(!s||!P.i||s.san!=P.san||new Chess(s.fen).turn()!=l){F.push(wo+'kein Schritt des Lernenden');continue}
  const ws=wert(s.fen),v=ws&&verlockende(s.fen,ws,s.uci,null,null,K.POINTE_CP)[0];
  if(!v||ws.z[0].uci!=s.uci||v.uci!=P.nicht.uci||v.verlust!=P.nicht.verlust)F.push(wo+'nicht gedeckt');
  else if(P.satz!=fuell(FEST.pointe,{zug:s.san,nicht:v.san})+' '+verlockendSatz(ws,v))F.push(wo+'Satz nicht aus den Werten');
  if(P.widerlegung.fen!=s.fen||P.widerlegung.falsch!=P.nicht.san)F.push(wo+'Widerlegung passt nicht');else F.push(...pruefeFolge(P.widerlegung,wert).map(f=>wo+f))}
 for(const x of [U.text,...U.pointen.map(P=>P.satz)])if(/\{\w+\}/.test(x))F.push('Platzhalter übrig: '+x);
 return F}

// ---------- 11. Denkimpuls, Folgeentscheidung, Wiedererkennung (PLAN 16.2). Neu dazu; die Aufrufe oben bleiben, wie sie sind.
// Denkimpuls vor dem Zug: ein Satz zur Lage und eine Frage, die auf die Lage zeigt, ohne die Lösung zu nennen. Die Lage ist
// dieselbe wie in begruendungKurz für den besten Zug (lageVon; „Chance“ nur, wenn der beste Zug der einzige ist), aber im
// Präsens und als Frage. Der Satz nennt höchstens die eigene angegriffene Figur und ihr Feld, nie einen Zug.
// Zwei Aufrufe von rechne (alle Züge, Nullzug), wie begruendungKurz. -> {fen, lage:{…}, satz, best:{san, uci} (nicht anzeigen),
// fertig, tiefe, w, wn}
const SIE={q:'sie'},ihn=t=>SIE[t]??'ihn';
export function impulsSatz(fen,L){if(L.t=='angriff'){const t=Bg.brett(fen)[L.z].t;return fuell(FEST.impulsAngriff,{wer:DEIN[t],z:L.z,ihn:ihn(t)})}
 if(L.t=='chance')return L.art=='matt'?FEST.impulsChanceMatt:FEST.impulsChance;
 return{schach:FEST.impulsSchach,matt:FEST.impulsMatt,umwandlung:FEST.impulsUmwandlung,drohung:FEST.impulsDrohung,ruhig:FEST.impulsRuhig}[L.t]}
export async function denkimpuls(fen,rechne){const w=await werte(rechne,fen,true);
 if(!w?.z.length)return{fen,lage:null,satz:null,best:null,fertig:false,tiefe:w?.t??null,w:null,wn:null};
 const n=Bg.nullzug(fen),wn=n?await werte(rechne,n,false):null,b=w.z[0];let tiefe=w.t;if(wn?.t!=null)tiefe=tiefe==null?wn.t:Math.min(tiefe,wn.t);
 const ein=einzig(fen,w,b.uci),L=lageVon(fen,w,wn,ein?vorschau(fen,b.pv,K.FOLGE_RICHTIG):null,ein);
 return{fen,lage:L,satz:impulsSatz(fen,L),best:{san:b.san,uci:b.uci},fertig:!n||!!wn,tiefe,w,wn}}
// Verrät ein Satz die Lösung? Züge, die der Satz nennt: der beste und jeder gleich gute Zug als SAN (englisch oder mit deutschen
// Figurenbuchstaben) oder als Zielfeld. -> [SAN]
const DE={N:'S',B:'L',R:'T',Q:'D',K:'K'};
export function verraet(fen,w,satz){const b=w.z[0],L=[b.san,...gleichGut(w,b.uci)];
 return L.filter(san=>{const m=zug(fen,san),de=san.replace(/^[NBRQK]/,c=>DE[c]);return[san,de,m.to].some(x=>new RegExp('(^|[^A-Za-z0-9])'+x.replace(/[+#]/g,'\\$&')+'($|[^A-Za-z0-9])').test(satz))})}

// Folgeentscheidungen an den Pointen einer fertigen Folge F (folge, widerlegung, Folge des Überblicks): Das Brett spielt den Zug
// vor der Pointe (vorher), der Lernende zieht selbst weiter. Höchstens ENTSCHEIDUNG_MAX, in der Reihenfolge der Folge. Rechnet
// wie pointen (je Schritt des Lernenden ein Aufruf, je Pointe bis zu acht). auch: gleich gute Züge (GLEICH_GUT_CP), die ebenfalls
// als richtig gelten. -> {e:[{i, fen (vor dem Zug des Lernenden), vorher:{san, uci}, erwartet:{san, uci}, auch:[SAN],
// nicht:{san, uci, cp, verlust}, frage, grund (Satz der Pointe), fehler, widerlegung, w}], fertig, tiefe}
export async function entscheidungen(F,rechne,o={}){const P=await pointenW(F,rechne,o);
 const e=P.p.slice(0,K.ENTSCHEIDUNG_MAX).map(p=>{const s=F.schritte[p.i],v=F.schritte[p.i-1];
  return{i:p.i,fen:s.fen,vorher:{san:v.san,uci:v.uci},erwartet:{san:s.san,uci:s.uci},auch:gleichGut(p.w,s.uci),nicht:p.nicht,
   frage:fuell(FEST.entFrage,{zug:v.san}),grund:p.satz,fehler:p.fehler,widerlegung:p.widerlegung,w:p.w}});
 return{e,fertig:P.fertig,tiefe:P.tiefe}}
// Antwort des Lernenden an einer Folgeentscheidung E. Rechnet nichts (die Werte aller Züge liegen in E.w).
// richtig: der erwartete Zug; verlockend: der Zug der Pointe mit ihrer Widerlegung; gleich: ein gleich guter Zug (E.auch, wie
// gleichGut: bei Matt nur dasselbe Matt); sonst das Urteil in drei Stufen mit „Besser ist …“ (die Widerlegung rechnet der
// Aufrufer auf Abruf mit widerlegung(E.fen, zug, rechne)). Ein Zug außerhalb von E.auch heißt nie „genau“: Nahe Matt oder bei
// großem Vorsprung liegen auch Hunderte cp unter GENAU_PKT; dann gilt „geht“, wie es der Satz der Pointe verlangt.
// -> {t:'richtig'|'gleich'|'verlockend'|'geht'|'fehler', zug, uci, urteil:{t, abstand}, satz, widerlegung (nur verlockend)}
export function entscheide(E,gespielt){const m=zug(E.fen,gespielt);if(!m)throw new Error('Zug nicht legal: '+gespielt);
 const u=uci(m),ich=E.w.z.find(e=>e.uci==u),U=ich?urteilVon(E.w,u,vorschau(E.fen,ich.pv,K.WEG_MAX).n):null,o={zug:m.san,uci:u,urteil:U};
 const t=!U||U.t=='fehler'?'fehler':'geht',us=urteilSatz(t,m.san);
 if(u==E.erwartet.uci)return{t:'richtig',...o,satz:fuell(FEST.urtGenau,{zug:m.san})+' '+E.grund};
 if(u==E.nicht.uci)return{t:'verlockend',...o,satz:us+' '+E.grund,widerlegung:E.widerlegung};
 if(E.auch.includes(m.san))return{t:'gleich',...o,satz:fuell(FEST.urtGenau,{zug:m.san})+' '+fuell(FEST.gleichEins,{z:E.erwartet.san})};
 return{t,...o,satz:us+' '+fuell(FEST.besser,{z:E.erwartet.san})}}

// Wiedererkennung: höchstens ein Merksatz je Aufgabe, aus festen Sätzen (MERK), nie frei erzeugt. Er beschreibt die Lage, nicht
// den Zug, und verweist auf eine Frage der Blickschule (blickschule.js, SCHRITTE[].id), ein Motiv (Thema der Lichess-Aufgaben,
// wie in puzzles.json) oder eine Faustregel (faustregeln.js, KATALOG[].id; nur als Kennung, das Modul wird hier nicht geladen).
// I = denkimpuls(); pointe: die Aufgabe hat eine Pointe (entscheidungen().e.length); faustregel: ein Eintrag aus dem Katalog der
// Faustregeln (faustregeln.js REGEL[id], {id, regel}), den der Aufrufer zum Zug gefunden hat. Er zählt nur in ruhiger Lage ohne
// Motiv; der Merksatz ist dann der Regelsatz aus dem Katalog. Reihenfolge: Schach, angegriffene Figur (wegziehen oder
// Gegenangriff), Drohung, Motive des besten Zugs (Matt, Umwandlung, Fesselung, Abzug, Gabel, hängende Figur), Pointe,
// Faustregel, sonst die Frage nach Schachs, Schlagzügen und Drohungen. -> {id, satz, verweis:{art:'blick'|'motiv'|'faustregel', id}}
export const MERK={
 schach:{satz:'merkSchach',verweis:{art:'blick',id:'kann'}},
 retten:{satz:'merkRetten',verweis:{art:'motiv',id:'hangingPiece'}},
 gegen:{satz:'merkGegen',verweis:{art:'blick',id:'kann'}},
 gegenTausch:{satz:'merkGegenTausch',verweis:{art:'blick',id:'kontrolle'}},
 drohung:{satz:'merkDrohung',verweis:{art:'blick',id:'droht'}},
 matt:{satz:'merkMatt',verweis:{art:'blick',id:'kann'}},
 umwandlung:{satz:'merkUmwandlung',verweis:{art:'motiv',id:'promotion'}},
 fesselung:{satz:'merkFesselung',verweis:{art:'motiv',id:'pin'}},
 abzug:{satz:'merkAbzug',verweis:{art:'motiv',id:'discoveredAttack'}},
 gabel:{satz:'merkGabel',verweis:{art:'motiv',id:'fork'}},
 haengt:{satz:'merkHaengt',verweis:{art:'motiv',id:'hangingPiece'}},
 tausch:{satz:'merkTausch',verweis:{art:'blick',id:'kontrolle'}},
 kann:{satz:'merkKann',verweis:{art:'blick',id:'kann'}},
};
// Motiv des besten Zugs aus seinen Bausteinen (bausteine), null ohne Motiv
export function motiv(fen,b){const B=bausteine(fen,b.san,b.pv[2]??null,false),hat=t=>B.some(x=>x.t==t),m=zug(fen,b.san),gr=B.filter(x=>x.t=='greift').length;
 if(hat('matt')||hat('drohtMatt'))return'matt';if(hat('umwandlung')||hat('drohtUmwandlung'))return'umwandlung';if(hat('fesselt'))return'fesselung';
 if(B.some(x=>x.t=='greift'&&x.f!=m.to))return'abzug';if(gr>=2||gr&&hat('schach'))return'gabel';if(m.captured&&haengt(fen,m))return'haengt';return null}
export function wiedererkennung(I,{pointe=false,faustregel=null}={}){if(!I?.lage)return null;const L=I.lage,b=I.w.z[0];
 const mit=id=>({id,satz:FEST[MERK[id].satz],verweis:{...MERK[id].verweis}});
 if(L.t=='schach')return mit('schach');
 if(L.t=='angriff')return mit(zug(I.fen,b.uci).from==L.z?'retten':pointe?'gegenTausch':'gegen');
 if(['matt','umwandlung','drohung'].includes(L.t))return mit('drohung');
 const mo=motiv(I.fen,b)??(L.t=='chance'&&L.art=='matt'?'matt':null);if(mo)return mit(mo);
 if(pointe)return mit('tausch');
 if(faustregel&&L.t=='ruhig')return{id:'faustregel',satz:faustregel.regel,verweis:{art:'faustregel',id:faustregel.id}};
 return mit('kann')}
