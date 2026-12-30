// Meisterkurse (PLAN.md, Abschnitt 26; Format: docs/meisterkurse/format.md). Rein: ohne DOM, Speicher und Engine.
// Ein Kurs kurse/<id>.json ist ein Drehbuch für App, Film und festen Link. Hier: Prüfung (pruefe), Bilder für Abspieler und Film
// (bilder, wie Fo.bilder in folgen.js, dazu frage, felder, nr), Schritte, Sätze für die Stimme, Wiederholungskarten, Link und Kurzfassung.
// nr = laufende Nummer des Schritts über alle Teile, ab 1. Hauptfilm = alle Teile ohne art:'abweichung'|'falle' und ohne tiefer:true (Nebenteile).
// Nachtrag 29.12.: Stufen, Vertiefung (tiefer), Musterkurse (art:'muster', mischung), Fallen, Statistik-Schritt {stat}, belegte Partien, Merksprüche
// als Kennung in kurse/merksprueche.json. pruefe() liefert harte Fehler; hinweise() und quer() die zusätzlichen Meldungen (Fehler nur bei stand:'geprueft').
import {Chess} from './chess.js';import {beziehung,saetze as zSaetze} from './zeigen.js';import {segments,moveParts,norm} from './voice.js';

export const ANFANG='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const HERKUNFT={B:'Buch/Theorie',M:'Meisterpartie',S:'Statistik',E:'Stockfish',T:'Tablebase'};
export const ZEICHEN=['!!','!','!?','?!','?','??'];
export const STUFEN=[1400,1600,1800,2000,2200,2500];
// Schlüssel der Stufen in kurse/stufen.json (Spur sf); haeufig.stufe darf auch so heißen
const STUFEN_DATEN=['1400','1600','1800','2000','2200','2500+','GM'];
const ARTEN={eroeffnung:'e',endspiel:'n',muster:'m'},QUELLEN=['buch','partie','statistik','engine','tablebase'],ZIELE=['matt','gewinn','remis','umwandlung','halten'];
export const epd=f=>f.split(' ').slice(0,4).join(' ');
const ohne=s=>s.replace(/[!?]+$/,''),zeichen=s=>s.match(/[!?]+$/)?.[0]||'';
const obj=x=>!!x&&typeof x=='object'&&!Array.isArray(x);
export const istStat=x=>obj(x)&&'stat' in x,istFrage=x=>obj(x)&&!('stat' in x);
// Nebenteil: läuft nicht im Hauptfilm, der nächste Teil ohne fen und s geht am Ende des letzten Hauptteils weiter
export const nebenteil=T=>T.art=='abweichung'||T.art=='falle'||T.tiefer===true;
const istKennung=s=>typeof s=='string'&&/^[a-z0-9-]+$/.test(s);
// Stufenschlüssel wie in kurse/stufen.json: Kursstufe 2500 heißt dort '2500+'
const stufeK=x=>x==2500?'2500+':String(x);
// Merkspruch als Text: merksatz ist die Kennung in kurse/merksprueche.json (sprueche); ein alter Satz im Kurs gilt weiter
export const merkspruch=(K,sprueche)=>istKennung(K.merksatz)?sprueche?.[K.merksatz]?.text??null:K.merksatz??null;
const pfeile=a=>a?a.trim().split(/\s+/).map(p=>[p.slice(0,2),p.slice(2,4),p[4]=='r'?'#d62b1f':'#15781b']):[];
const felder=f=>f?f.trim().split(/\s+/):[];
const zug=(fen,san)=>{try{return new Chess(fen).move(san)}catch{return null}};
// Folge in SAN ab fen: Liste der Züge (verbose) oder null, wenn einer nicht regelgerecht ist
const folge=(fen,s)=>{const c=new Chess(fen),o=[];for(const m of s.trim().split(/\s+/).filter(Boolean)){try{o.push(c.move(ohne(m)))}catch{return null}}return o};

// Brett am Anfang eines Teils: T.fen, sonst K.fen, sonst Grundstellung, dann T.s. Ohne fen und s geht der Teil am Ende des letzten Hauptteils weiter.
function brett(K,T,haupt){if(!T.fen&&T.s==null&&haupt){const c=new Chess(haupt.f0);for(const m of haupt.z)c.move(m);return c}
 const c=new Chess(T.fen||K.fen||ANFANG);if(T.s)for(const m of T.s.trim().split(/\s+/).filter(Boolean)){try{c.move(m)}catch{throw new Error(`Teil „${T.k}“: Vorlauf ${m} nicht regelgerecht`)}}return c}
const stand=c=>{const L=c.history({verbose:true});return{f0:L[0]?.before||c.fen(),z:L.map(m=>m.san)}};

// Bilder: je Zug ein Bild, der Text steht beim letzten Zug des Schritts. Eine Frage gibt zwei Bilder: die Frage (ohne Zug und ohne Pfeile,
// damit nichts die Antwort verrät) und die Antwort m mit Erklärung t, Pfeilen a und Feldern f. h = Züge bis hierher, hk = Herkunft des Zugs,
// vor = Stellung vor dem Schritt, roh = Zug wie im Kurs geschrieben. Wirft bei einem Zug, der nicht regelgerecht ist.
// haupt = gehört zum Hauptfilm; stufe = Stufe des Teils (sonst des Kurses); tiefer, falle {fuer, haeufig, gesund, verteidigung} vom Teil;
// fehlzug {nr, san, fen davor} = erster Zug dessen, der in die Falle tappt; stat = EPD der Statistik-Tafel; muster = Verweise des Schritts (beim Bild mit dem Text).
export function bilder(K){const o=[];let nr=0,haupt=null;
 for(const[ti,T]of K.teile.entries()){const ab=T.art=='abweichung',nb=nebenteil(T),c=brett(K,T,haupt),neu=o.length;let last=c.history({verbose:true}).at(-1)||null;
  const fa=T.art=='falle'?{fuer:T.fuer,haeufig:T.haeufig??null,gesund:T.gesund,verteidigung:T.verteidigung}:null;
  const bild=x=>o.push({k:T.k,teil:ti,abweichung:ab,haupt:!nb,tiefer:T.tiefer===true,stufe:T.stufe??K.stufe??null,falle:fa,nr,anfang:o.length==neu,last,zug:null,text:'',m:'',frage:null,stat:null,statStufen:null,muster:[],neben:0,a:[],felder:[],hk:'',...x,fen:c.fen(),h:c.history({verbose:true})});
  const zieh=(san,wo)=>{try{return last=c.move(ohne(san))}catch{throw new Error(`Teil „${T.k}“, Schritt ${nr}: ${san} ist ${wo} nicht regelgerecht`)}};
  for(const x of T.z){nr++;const vor=c.fen();
   if(typeof x=='string'){bild({text:x,vor});continue}
   if(istStat(x)){bild({text:x.text||'',vor,stat:x.stat===true?epd(vor):x.stat,statStufen:Array.isArray(x.stufen)?x.stufen.map(stufeK):null,muster:x.muster||[]});continue}
   if(istFrage(x)){bild({text:x.q,vor,frage:{...x,fen:vor,seite:c.turn(),nr}});const m=zieh(x.m,'als Antwort der Frage');
    bild({zug:m,roh:x.m,text:x.t,m:zeichen(x.m),a:pfeile(x.a),felder:felder(x.f),hk:x.hk||'',vor,antwort:true,muster:x.muster||[]});continue}
   const[z,t,e={}]=x,Z=z.trim()?z.trim().split(/\s+/):[],L1=Z.length-1;
   if(!Z.length){bild({text:t,vor,a:pfeile(e.a),felder:felder(e.f),muster:e.muster||[]});continue}
   for(const[i,s]of Z.entries()){const m=zieh(s,'hier'),ende=i==L1,sagt=e.v?!i:ende;
    bild({zug:m,roh:s,text:sagt?t:'',m:ende&&e.m||zeichen(s),neben:e.v?i?-1:L1:0,a:ende?pfeile(e.a):[],felder:ende?felder(e.f):[],hk:e.h?.[i]||'',vor,muster:sagt&&e.muster||[]})}}
  if(fa){const b=o.slice(neu).find(b=>b.zug&&b.zug.color!=T.fuer);fa.fehlzug=b?{nr:b.nr,san:b.zug.san,fen:b.zug.before}:null}
  if(!nb)haupt=stand(c)}
 return o}

// Schritte mit laufender Nummer: {nr, teil, k, abweichung, x (Schritt wie im Kurs), fen (Stellung davor)}
export const schritte=K=>{const o=[];for(const b of bilder(K))if(!o.length||o.at(-1).nr!=b.nr)o.push({nr:b.nr,teil:b.teil,k:b.k,abweichung:b.abweichung,x:K.teile[b.teil].z[b.nr-1-K.teile.slice(0,b.teil).reduce((n,T)=>n+T.z.length,0)],fen:b.vor});return o};
export const kapitel=K=>{let nr=1;return K.teile.map(T=>{const r={k:T.k,nr,...T.tiefer?{tiefer:true}:{},...T.art=='falle'?{falle:true}:{}};nr+=T.z.length;return r})};
export const anzahl=K=>K.teile.reduce((n,T)=>n+T.z.length,0);

// Alle Sätze für die Stimme, ohne Doppelte: Schritte, Fragen (q, h, t, ok, w, sonst), Statistik-Text, Verteidigung einer Falle, Merkspruch
// (aus sprueche, ein alter Satz im Kurs gilt weiter), Übungen; beim Musterkurs Erkennungszeichen, Bedingungen und die Begründungen der Stellen
export function texte(K,{sprueche}={}){const o=[];for(const T of K.teile){for(const x of T.z){if(typeof x=='string')o.push(x);else if(Array.isArray(x))o.push(x[1]);
  else if(istStat(x))o.push(x.text);else o.push(x.q,x.h,x.t,...Object.values(x.ok||{}),...Object.values(x.w||{}).map(w=>[].concat(w)[0]),x.sonst)}
  o.push(T.verteidigung?.t)}
 o.push(merkspruch(K,sprueche),...(K.ueben||[]).flatMap(u=>[u.text,zielText(u)]));
 if(K.art=='muster')o.push(...(K.zeichen||[]),...(K.bedingungen||[]).flatMap(b=>b.kurz?[b.text,b.kurz]:[b.text]),...[...(K.geht||[]),...(K.gehtNicht||[])].map(S=>S.warum));
 return[...new Set(o.filter(t=>typeof t=='string'&&t.trim()))]}

// Wiederholungskarten aus Fragen mit karte:true. id stabil über Kurs, Stellung und Zug.
// merk = Kennung des Merkspruchs (oder der alte Satz); h, ok, w aus der Frage, damit die Karte ohne den Kurs erklären kann (lernen.js, KU.4).
export const karten=K=>bilder(K).filter(b=>b.frage?.karte).map(b=>{const m=zug(b.fen,ohne(b.frage.m));return{id:`kurs|${K.id}|${epd(b.fen)}|${m.san}`,kurs:K.id,art:K.art,nr:b.nr,fen:b.fen,seite:b.frage.seite,san:m.san,q:b.frage.q,t:b.frage.t,merk:K.merksatz,...b.frage.h?{h:b.frage.h}:{},...b.frage.ok?{ok:b.frage.ok}:{},...b.frage.w?{w:b.frage.w}:{}}});

// Fester Link: #kurs=<id>&zug=<nr> (nr fehlt: 1); ausLink liefert {id, nr} oder null (zug fehlt: 1)
export const link=(K,nr=1)=>`#kurs=${encodeURIComponent(K.id??K)}&zug=${nr}`;
export function ausLink(hash){const p=new URLSearchParams(String(hash||'').replace(/^#/,'')),id=p.get('kurs');if(!id||!/^[a-z0-9-]+$/.test(id))return null;
 const n=parseInt(p.get('zug')||'1',10);return{id,nr:n>0?n:1}}

// Teile auswählen: Teile, die weiterlaufen würden, bekommen ihre Startstellung als fen; neu[i] = neue Teilnummer (ab 1) des alten Teils i
function auswahl(K,behalte){const P=bilder(K),teile=[],neu=[];
 for(const[i,T]of K.teile.entries()){if(!behalte(T,i))continue;neu[i]=teile.length+1;teile.push(!T.fen&&T.s==null&&i>0?{...T,fen:P.find(b=>b.teil==i).vor}:T)}
 return{teile,neu}}
// Kurzfassung: nur die Teile aus kurzfassung (Teilnummern ab 1)
export function kurz(K){if(!K.kurzfassung?.length)return K;const{teile}=auswahl(K,(T,i)=>K.kurzfassung.includes(i+1)),{kurzfassung,...R}=K;return{...R,teile}}
// Kern für das Video: Kurs ohne tiefer-Teile; kurzfassung zeigt danach auf die neuen Teilnummern
export function kern(K){if(!K.teile.some(T=>T.tiefer===true))return K;const{teile,neu}=auswahl(K,T=>T.tiefer!==true),{kurzfassung,...R}=K;
 const kf=(kurzfassung||[]).map(n=>neu[n-1]).filter(Boolean);return{...R,teile,...kf.length?{kurzfassung:kf}:{}}}

// Gemischte Übung „Geht das hier?“ aus geht und gehtNicht eines Musterkurses M: höchstens n Stellen (fehlt n: alle), nie zweimal hintereinander
// dieselbe Eröffnung (aus), solange das möglich ist. zufall() liefert [0,1) wie Math.random. Jede Stelle: {...Stelle, id, muster, geht, seite,
// bedingung (bei gehtNicht die verletzte Bedingung)}; die id ist stabil (für den Stand der App). vorn = Kennungen, die zuerst kommen (falsch beantwortete),
// soweit die Regel es erlaubt; bei kleinem n sind sie damit dabei.
export function mischung(M,n,zufall=Math.random,vorn=[]){const V=new Set(vorn);const B=new Map((M.bedingungen||[]).map(b=>[b.k,b])),z=S=>({...S,muster:M.id,seite:S.fen.split(' ')[1]});
 let rest=[...(M.geht||[]).map((S,i)=>z({...S,id:`${M.id}|geht|${i+1}`,geht:true})),...(M.gehtNicht||[]).map((S,i)=>z({...S,id:`${M.id}|nicht|${i+1}`,geht:false,bedingung:B.get(S.fehlt)||null}))];
 const k=Math.min(n??rest.length,rest.length),o=[];
 // lassen sich aus R noch k Stellen ziehen, ohne Wiederholung hintereinander und nicht mit a am Anfang?
 const geht=(R,k,a)=>{const c=new Map;for(const S of R)c.set(S.aus,(c.get(S.aus)||0)+1);let s=0;for(const[g,x]of c)s+=Math.min(x,g==a?Math.floor(k/2):Math.ceil(k/2));return s>=k};
 while(o.length<k){const a=o.at(-1)?.aus,frei=rest.filter(S=>S.aus!=a);let C=frei.filter(S=>geht(rest.filter(x=>x!==S),k-o.length-1,S.aus));
  if(!C.length)C=frei.length?frei:rest;if(C.some(S=>V.has(S.id)))C=C.filter(S=>V.has(S.id));const S=C[Math.min(C.length-1,Math.floor(zufall()*C.length))];o.push(S);rest=rest.filter(x=>x!==S)}
 return o}

// „Geht das hier?“ bei Nein (ku-sicht1): Überschrift „Bedingung: …“ der verletzten Bedingung = b.kurz, sonst b.text (so sammelt tools/stimme.mjs den Satz ein).
export const bedingungKurz=b=>String(b?.kurz||'').trim()||String(b?.text||'').trim();
// Felder, die ein Satz nennt (in der Reihenfolge, ohne Doppel), zum Markieren am Brett
export const felderIn=t=>[...new Set(String(t||'').match(/(?<![\p{L}\d-])[a-h][1-8](?![\p{L}\d-])/gu)||[])];
// Zug in Worten ohne Notation, für „Besser ist: …“: „die kurze Rochade“, „Der Springer zieht von f3 nach g5“, „Der Läufer schlägt auf h7, mit Schach“, Umwandlung „… und wird Dame“
const WORT={p:'Der Bauer',n:'Der Springer',b:'Der Läufer',r:'Der Turm',q:'Die Dame',k:'Der König'},ZU_W={q:'Dame',r:'Turm',b:'Läufer',n:'Springer'};
export function zugWorte(fen,s){let m;try{m=new Chess(fen).move(String(s).replace(/[!?]+$/,''))}catch{return null}
 const t=m.san.startsWith('O-O-O')?'die lange Rochade':m.san.startsWith('O-O')?'die kurze Rochade':`${WORT[m.piece]} ${m.captured?`schlägt von ${m.from} auf ${m.to}`:`zieht von ${m.from} nach ${m.to}`}${m.promotion?` und wird ${ZU_W[m.promotion]}`:''}`;
 return t+(m.san.endsWith('#')?', matt':m.san.endsWith('+')?', mit Schach':'')}

// Tafel des Statistik-Schritts aus kurse/stufen.json S für die EPD ep: Zeilen in der Reihenfolge von S.stufen, je Stufe
// {k, art:'online'|'brett', n, wenig, zuege:[{san, anteil, punkte, anzahl}]}. Zug alt [san, anteil, punkte], neu [san, anteil, punkte|null, anzahl];
// wenig = unter 100 Besuchen (dann steht nur [n]). Fehlt die Stellung: null. punkte gelten für die Seite am Zug, mit seite für diese Seite
// (ku-sicht1: Punkte aus Sicht des Lernenden); von/nach für die Pfeile am Brett (null, wenn der Zug in ep nicht geht).
export function tafel(S,ep,{zuege=3,seite=null}={}){const e=S?.k?.[ep];if(!obj(e))return null;const A=new Map((S.stufen||[]).map(s=>[s.k,s])),dreh=!!seite&&seite!=ep.split(' ')[1];
 const vn=san=>{try{const m=new Chess(ep+' 0 1').move(san.replace(/[!?]+$/,''));return{von:m.from,nach:m.to}}catch{return{von:null,nach:null}}};
 const o=[...new Set([...A.keys(),...Object.keys(e)])].filter(k=>Array.isArray(e[k])&&Number.isInteger(e[k][0])).map(k=>{const[n,z=[]]=e[k];
  return{k,art:A.get(k)?.art||(k=='GM'?'brett':'online'),n,wenig:n<100||!z.length,
   zuege:n<100?[]:z.slice(0,zuege).map(([san,anteil,punkte,anzahl])=>({san,anteil,punkte:punkte==null?null:dreh?+(1-punkte).toFixed(4):punkte,anzahl:anzahl??null,...vn(san)}))}});
 return o.length?o:null}
// Probekurse lesen zusätzlich kurse/probe-stufen.json (wie tools/kurs-pruef.mjs): Stufen und Stellungen dazu, echte zuerst
export const stufenFuer=(K,echt,probe)=>!K?.probe||!probe?echt:{...echt,stufen:[...(echt?.stufen||[]),...(probe.stufen||[]).filter(s=>!(echt?.stufen||[]).some(t=>t.k==s.k))],k:{...echt?.k,...probe.k}};

// Wert aus kurse/<id>.wert.json in Centipawns aus Sicht von Weiß; Matt in n = ±(10000-10n), Tablebase win/loss = ±10000, draw = 0.
// Mattstellungen und Patt brauchen keinen Eintrag.
export function wertVon(W,fen){const c=new Chess(fen);if(c.isCheckmate())return c.turn()=='w'?-1e4:1e4;if(c.isStalemate()||c.isInsufficientMaterial())return 0;
 const e=W?.k?.[epd(fen)];if(!e)return null;if(e.tb)return{win:1e4,draw:0,loss:-1e4}[e.tb]??null;if(e.matt!=null)return Math.sign(e.matt)*(1e4-10*Math.abs(e.matt));return e.cp??null}
const gew=c=>100/(1+Math.exp(-.00368208*c));
// Verlust an Gewinnaussicht (Prozentpunkte) für die Seite, die zieht; null ohne Werte
export function verlust(W,vor,nach){const a=wertVon(W,vor),b=wertVon(W,nach);if(a==null||b==null)return null;return(vor.split(' ')[1]=='w'?1:-1)*(gew(a)-gew(b))}
// Stellungen, die einen Wert brauchen: jede Stellung des Films (vor und nach jedem Zug), nach jedem ok- und w-Zug einer Frage und der Start einer Übung mit ziel halten
export function stellungen(K){const s=new Set((K.ueben||[]).filter(u=>u.ziel=='halten'&&typeof u.fen=='string').map(u=>{try{return new Chess(u.fen).fen()}catch{return null}}).filter(Boolean));for(const b of bilder(K)){s.add(b.fen);if(b.zug)s.add(b.zug.before);
  if(b.frage)for(const k of[...Object.keys(b.frage.ok||{}),...Object.keys(b.frage.w||{})]){const m=zug(b.fen,ohne(k));if(m)s.add(m.after)}}
 return[...s].filter(f=>{const c=new Chess(f);return!c.isCheckmate()&&!c.isStalemate()&&!c.isInsufficientMaterial()})}

// Übung mit ziel:'halten' (Übung ab einer Planstellung): bestanden, wenn die Bewertung nach zuege eigenen Zügen aus Sicht der Übungsseite
// nicht unter schwelle (Bauern) liegt. Sätze in Klartext, ohne Notation und ohne das Wort Remis.
const zahl=x=>(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(1).replace('.',',');
const bauern=x=>{const a=Math.round(Math.abs(x)*10)/10;return a==.5?'einen halben Bauern':a==1?'einen Bauern':a==1.5?'anderthalb Bauern':a.toFixed(1).replace('.',',').replace(/,0$/,'')+' Bauern'};
const lage=v=>v>=90?'auf Gewinn':v<=-90?'auf Verlust':Math.abs(v)<.3?'ausgeglichen':`etwa ${bauern(v)} ${v>0?'besser':'schlechter'}`;
export function zielText(u){if(u?.ziel!='halten'||typeof u.schwelle!='number')return null;const s=u.schwelle,n=u.zuege;
 return`Halte die Stellung ${n} Züge lang. `+(s<0?`Danach darfst du höchstens ${bauern(s)} schlechter stehen.`:s>0?`Danach sollst du noch mindestens ${bauern(s)} besser stehen.`:'Danach soll die Stellung mindestens ausgeglichen sein.')}
// cp: Bewertung aus Sicht von Weiß (wie wertVon) nach dem n-ten eigenen Zug; vorbei: Partie zu Ende (Matt, Patt, Wiederholung).
// null, solange die Übung läuft; sonst {bestanden, v (Bauern, Sicht der Übungsseite), satz}.
export function haltenErgebnis(u,cp,n,vorbei=false){if(u?.ziel!='halten'||(n<u.zuege&&!vorbei)||cp==null)return null;const v=(u.seite=='w'?cp:-cp)/100,ok=v>=u.schwelle;
 const wo=vorbei&&n<u.zuege?`Nach ${n} ${n==1?'Zug':'Zügen'} ist die Partie zu Ende und du stehst ${lage(v)}.`:`Nach ${n} Zügen stehst du ${lage(v)}.`;
 return{bestanden:ok,v,satz:ok?`Geschafft. ${wo}`:`Noch nicht. ${wo} `+(u.schwelle<0?`Du durftest höchstens ${bauern(u.schwelle)} schlechter stehen.`:u.schwelle>0?`Du solltest mindestens ${bauern(u.schwelle)} besser stehen.`:'Die Stellung sollte mindestens ausgeglichen sein.')}}

// Toleranzen wie tests/folgen.test.mjs: Zeichen ?! 3–12, ? 8–18, ?? ab 14 Punkte Verlust; ohne Zeichen höchstens 6,5, mit ! oder !! höchstens 4
const MIN={'?!':3,'?':8,'??':14},MAX={'?!':12,'?':18};
const STAERKER=/stärker wäre|besser wäre|stärker ist|besser ist/i;

// Aussagen gegen die Stellung (vorsichtig: nur klare Widersprüche). „Springer auf e5 greift f7 an“ (greift, bedroht, deckt, schützt, fesselt):
// die Beziehung muss vor oder nach dem Schritt bestehen. „ist matt“: die Stellung danach ist matt. „Schach!“ / „gibt Schach“: danach steht ein König im Schach.
// Verneinte Sätze (nicht, kein) und Sätze mit Bedingung oder Drohung zählen nicht.
const FIG='(?:Bauer|Springer|Läufer|Turm|Dame|König)\\p{L}*',REL={greift:'greift',bedroht:'greift',deckt:'deckt',schützt:'deckt',fesselt:'fesselt'};
const AUSSAGE=new RegExp(`${FIG}\\s+(?:auf\\s+)?([a-h][1-8])\\s+(greift|bedroht|deckt|schützt|fesselt)\\p{L}*\\s+(?:[\\p{L}]+\\s+){0,3}?([a-h][1-8])(?![\\p{L}\\d])`,'gu');
const VORBEHALT=/(?<!\p{L})(nicht|kein\p{L}*|droht|drohen|würde|wäre|wären|sonst|wenn|falls|könnte|soll)(?!\p{L})/iu;
export function aussagen(text,vor,nach){const f=[];
 for(const s of text.split(/(?<=[.!?…])\s+/)){if(VORBEHALT.test(s))continue;
  for(const[,von,v,bis]of s.matchAll(AUSSAGE)){const art=REL[v];if(![vor,nach].some(p=>p&&beziehung(p,von,bis,art)))f.push(`„${s}“: ${von} ${v} ${bis} stimmt nicht`)}
  if(/(?<!\p{L})(ist|setzt|steht)\s+(schach)?matt(?!\p{L})(?!\s+in\b)|Schachmatt/iu.test(s)&&!new Chess(nach).isCheckmate())f.push(`„${s}“: die Stellung ist nicht matt`);
  if(/(^|\s)Schach!|gibt\s+Schach|ist\s+Schach(?!\p{L})/u.test(s)&&!new Chess(nach).inCheck())f.push(`„${s}“: kein Schach`)}
 return f}

const str=x=>typeof x=='string'&&x.trim().length>0,PF=/^([a-h][1-8]){2}r?(\s+([a-h][1-8]){2}r?)*$/,FF=/^[a-h][1-8](\s+[a-h][1-8])*$/,ERG=['1-0','0-1','1/2-1/2'];
const stufeOk=x=>STUFEN.includes(x),epdOk=e=>{if(typeof e!='string'||e.trim().split(/\s+/).length!=4)return false;try{new Chess(e+' 0 1');return true}catch{return false}};
// Verweise auf Musterkurse: K.muster, T.muster, muster in Schritten, Fragen und Statistik-Schritten
const verweise=K=>[...(K.muster||[]),...(K.teile||[]).flatMap(T=>[...(T.muster||[]),...(T.z||[]).flatMap(x=>Array.isArray(x)?x[2]?.muster||[]:obj(x)?x.muster||[]:[])])];

// Prüfung. opt: {wert: Inhalt von <id>.wert.json, buch: book.json}. Ohne wert werden Zeichen nicht geprüft, ohne buch braucht jeder Zug Herkunft.
// Liefert eine Liste von harten Fehlern (leer = gut). Die zusätzlichen Meldungen des Nachtrags liefern hinweise() und quer().
// Englische Figur in einem deutschen Satz (KAI ku-ton1): R, N, B, Q vor einem Feld ('Rd4', 'Nxe5', 'Qh5', 'Rad1') oder als Umwandlung ('e8=Q').
// Ein Text, der nur aus einem Zug besteht (auch mit ?! oder ??), ist ein Zugfeld und zählt nicht. Liefert die Fundstellen.
const ENGLISCH=/(?<![\p{L}\d])(?:[RNBQ][a-h1-8]?x?[a-h][1-8]|[a-h]x?[a-h]?[18]=[RNBQ])(?![\p{L}\d])/gu;
export const englisch=t=>typeof t!='string'||/^\s*\S+\s*$/.test(t)?[]:t.match(ENGLISCH)||[];
export function pruefe(K,{wert,buch}={}){const F=[],f=t=>F.push(t);
 if(!K||typeof K!='object')return['kein Kurs'];
 // Form
 if(K.v!==1)f('v muss 1 sein');
 const probe=K.probe===true;
 if(!str(K.id)||!(probe?/^probe-[a-z0-9-]+$/:/^[enm]-[a-z0-9-]+$/).test(K.id))f(`id ${K.id}: e-<name>, n-<name> oder m-<name> (Probe: probe-<name> mit probe:true)`);
 if(!(K.art in ARTEN))f(`art ${K.art}: eroeffnung, endspiel oder muster`);else if(!probe&&str(K.id)&&K.id[0]!=ARTEN[K.art])f(`id ${K.id} passt nicht zu art ${K.art}`);
 if(!Number.isInteger(K.rang)||K.rang<1)f('rang: ganze Zahl ab 1');
 for(const k of['titel','kurz','gruppe','merksatz'])if(!str(K[k]))f(k+' fehlt');
 if(!['w','b'].includes(K.seite))f('seite: w oder b');
 if(K.ziel!=null&&!['gewinn','remis'].includes(K.ziel))f('ziel: gewinn oder remis');
 if(K.stufe!=null&&!stufeOk(K.stufe))f(`stufe ${K.stufe}: ${STUFEN.join(', ')}`);
 const ref=(x,wo)=>{if(x!=null&&(!Array.isArray(x)||!x.length||x.some(r=>!/^(m|probe)-[a-z0-9-]+$/.test(r))))f(`${wo}: muster braucht eine Liste von Kennungen m-<name>`)};ref(K.muster,'Kurs');
 if(K.fen!=null){try{new Chess(K.fen)}catch{f('fen ungültig: '+K.fen)}}else if(K.art=='endspiel')f('Endspiel ohne fen');
 if(!Array.isArray(K.quellen))f('quellen fehlt');else{const ks=new Set;for(const q of K.quellen){if(!str(q?.k)||ks.has(q.k))f('Quelle ohne eindeutiges k');ks.add(q?.k);
  if(!QUELLEN.includes(q?.art))f(`Quelle ${q?.k}: art ${q?.art}`);if(!str(q?.text))f(`Quelle ${q?.k}: text fehlt`);
  // belegte Partie: Spieler, Ort, Jahr, Ergebnis und Beleg; die Züge spielen sich vom Anfang regelgerecht nach
  if(q?.art=='partie'){for(const k of['weiss','schwarz','ort','url'])if(!str(q[k]))f(`Quelle ${q.k}: ${k} fehlt`);if(!Number.isInteger(q.jahr)||q.jahr<1400||q.jahr>2100)f(`Quelle ${q.k}: jahr`);
   if(!ERG.includes(q.ergebnis))f(`Quelle ${q.k}: ergebnis ${ERG.join(', ')}`);if(q.zuege!=null&&(typeof q.zuege!='string'||!folge(ANFANG,q.zuege)))f(`Quelle ${q.k}: zuege nicht regelgerecht`);
   if(q.legende!=null&&typeof q.legende!='boolean')f(`Quelle ${q.k}: legende true oder false`)}}}
 const hat=a=>(K.quellen||[]).some(q=>q.art==a);
 if(!Array.isArray(K.teile)||!K.teile.length)return[...F,'teile fehlt'];
 const n=anzahl(K);
 for(const T of K.teile){if(!str(T?.k))f('Teil ohne k');if(T.art!=null&&!['abweichung','falle'].includes(T.art))f(`Teil „${T.k}“: art ${T.art}`);if(!Array.isArray(T.z)||!T.z.length){f(`Teil „${T.k}“ ohne Schritte`);continue}
  if(T.stufe!=null&&!stufeOk(T.stufe))f(`Teil „${T.k}“: stufe ${T.stufe}`);ref(T.muster,`Teil „${T.k}“`);
  if(T.tiefer!=null&&typeof T.tiefer!='boolean')f(`Teil „${T.k}“: tiefer true oder false`);
  if(T.tiefer===true&&!(stufeOk(T.stufe)&&T.stufe>(K.stufe??0)))f(`Teil „${T.k}“: tiefer braucht eine stufe über der des Kurses`);
  if(T.art=='falle'){if(!['w','b'].includes(T.fuer))f(`Falle „${T.k}“: fuer w oder b`);if(typeof T.gesund!='boolean')f(`Falle „${T.k}“: gesund true oder false`);
   const H=T.haeufig;if(H!=null){if(!obj(H)||!Number.isInteger(H.n)||H.n<0||!(stufeOk(H.stufe)||STUFEN_DATEN.includes(H.stufe)))f(`Falle „${T.k}“: haeufig {n, anteil, stufe}`);
    else if(H.n<100?H.anteil!=null:H.anteil!=null&&!(typeof H.anteil=='number'&&H.anteil>0&&H.anteil<=1))f(`Falle „${T.k}“: anteil ${H.n<100?'erst ab n = 100':'zwischen 0 und 1'}`)}
   if(!obj(T.verteidigung)||!str(T.verteidigung.s)||!str(T.verteidigung.t))f(`Falle „${T.k}“: verteidigung {s:'SAN-Folge', t:'warum'} fehlt`)}
  else for(const k of['fuer','gesund','haeufig','verteidigung'])if(T[k]!=null)f(`Teil „${T.k}“: ${k} nur bei art falle`);
  if(T.fen!=null){try{new Chess(T.fen)}catch{f(`Teil „${T.k}“: fen ungültig`)}}
  for(const x of T.z){if(typeof x=='string'){if(!str(x))f(`Teil „${T.k}“: leerer Text`);continue}
   if(Array.isArray(x)){const[z,t,e={}]=x;if(typeof z!='string'||!str(t)||x.length>3||typeof e!='object'){f(`Teil „${T.k}“: Schritt [Züge, Text, {…}] erwartet`);continue}
    for(const k of Object.keys(e))if(!['a','f','m','h','v','q','muster'].includes(k))f(`Teil „${T.k}“: unbekannt ${k} in „${t.slice(0,40)}“`);ref(e.muster,`Teil „${T.k}“`);
    if(e.m&&!ZEICHEN.includes(e.m))f(`Teil „${T.k}“: Zeichen ${e.m}`);
    if(e.a&&!PF.test(e.a.trim()))f(`Teil „${T.k}“: Pfeile ${e.a}`);
    if(e.f&&!FF.test(e.f.trim()))f(`Teil „${T.k}“: Felder ${e.f}`);
    const nz=z.trim()?z.trim().split(/\s+/).length:0;if(e.h!=null&&(typeof e.h!='string'||!/^[BMSET]*$/.test(e.h)||e.h.length!=nz))f(`Teil „${T.k}“: Herkunft h=${e.h} braucht ${nz} Buchstaben aus BMSET`);continue}
   if(istStat(x)){if(x.stat!==true&&!epdOk(x.stat))f(`Teil „${T.k}“: stat braucht true oder eine EPD`);if(x.text!=null&&!str(x.text))f(`Teil „${T.k}“: stat mit leerem text`);
    if(x.stufen!=null&&(!Array.isArray(x.stufen)||!x.stufen.length||x.stufen.length>3||x.stufen.some(k=>!str(k)&&!Number.isInteger(k))||new Set(x.stufen.map(stufeK)).size<x.stufen.length))f(`Teil „${T.k}“: stat stufen braucht eine bis drei verschiedene Stufen`);
    for(const k of Object.keys(x))if(!['stat','text','muster','stufen'].includes(k))f(`Teil „${T.k}“: unbekannt ${k} im Statistik-Schritt`);ref(x.muster,`Teil „${T.k}“`);continue}
   if(istFrage(x)){for(const k of['q','m','t','sonst'])if(!str(x[k]))f(`Frage in „${T.k}“: ${k} fehlt`);
    if(x.hk!=null&&!/^[BMSET]$/.test(x.hk))f(`Frage in „${T.k}“: hk ${x.hk}`);if(x.m&&zeichen(x.m)&&!ZEICHEN.includes(zeichen(x.m)))f(`Frage in „${T.k}“: Zeichen an ${x.m}`);
    for(const k of Object.keys(x))if(!['q','m','t','h','ok','w','sonst','a','f','hk','karte','muster'].includes(k))f(`Frage in „${T.k}“: unbekannt ${k}`);ref(x.muster,`Frage in „${T.k}“`);continue}
   f(`Teil „${T.k}“: Schritt unbekannter Form`)}}
 if(K.kurzfassung!=null&&(!Array.isArray(K.kurzfassung)||K.kurzfassung.some(i=>!Number.isInteger(i)||i<1||i>K.teile.length)))f('kurzfassung: Teilnummern ab 1');
 if(!Array.isArray(K.ueben))f('ueben fehlt (Liste, darf leer sein)');
 if(F.length)return F;
 // Legalität des Films
 let P;try{P=bilder(K)}catch(e){return[e.message]}
 for(const b of P){if(b.zug&&ohne(b.roh)!=b.zug.san)f(`Schritt ${b.nr}: schreibe ${b.zug.san} statt ${ohne(b.roh)}`)}
 // Fragen: Seite, ok, w mit Widerlegung
 for(const b of P.filter(x=>x.frage)){const Q=b.frage,wo=`Frage ${b.nr} („${Q.q.slice(0,30)}“)`;
  if(Q.seite!=K.seite)f(`${wo}: am Zug ist nicht die Seite des Kurses`);
  const m=zug(b.fen,ohne(Q.m));
  for(const[s,t]of Object.entries(Q.ok||{})){const a=zug(b.fen,ohne(s));if(!a)f(`${wo}: ok ${s} nicht regelgerecht`);else{if(a.san!=s)f(`${wo}: schreibe ok ${a.san} statt ${s}`);if(a.san==m?.san)f(`${wo}: ok ${s} ist der gesuchte Zug`)}if(!str(t))f(`${wo}: ok ${s} ohne Text`)}
  for(const[s,w]of Object.entries(Q.w||{})){const a=zug(b.fen,ohne(s)),[t,fo]=[].concat(w);if(!a){f(`${wo}: w ${s} nicht regelgerecht`);continue}
   if(a.san!=s)f(`${wo}: schreibe w ${a.san} statt ${s}`);if(a.san==m?.san)f(`${wo}: w ${s} ist der gesuchte Zug`);if(!str(t))f(`${wo}: w ${s} ohne Grund`);
   if(fo!=null&&(typeof fo!='string'||!folge(a.after,fo)))f(`${wo}: Widerlegung zu ${s} nicht regelgerecht: ${fo}`)}
  if(Q.a&&!PF.test(Q.a.trim()))f(`${wo}: Pfeile ${Q.a}`);
  if(Q.f&&!FF.test(Q.f.trim()))f(`${wo}: Felder ${Q.f}`)}
 // Fallen: Fehlzug = erster Zug im Teil von dem, der hineintappt (davor darf der Köder der stellenden Seite stehen);
 // die Verteidigung beginnt in der Stellung vor dem Fehlzug mit einem anderen Zug
 for(const T of K.teile){if(T.art!='falle')continue;const fz=P.find(b=>b.falle?.verteidigung===T.verteidigung)?.falle.fehlzug,wo=`Falle „${T.k}“`;
  if(!fz){f(`${wo}: kein Zug dessen, der hineintappt`);continue}
  const V=folge(fz.fen,T.verteidigung.s);if(!V)f(`${wo}: verteidigung ${T.verteidigung.s} nicht regelgerecht`);
  else{if(V[0]?.san==fz.san)f(`${wo}: verteidigung beginnt mit dem Fehlzug ${fz.san}`);
   for(const e of aussagen(T.verteidigung.t,fz.fen,V.at(-1)?.after||fz.fen))f(`${wo}, Verteidigung: ${e}`)}}
 // Herkunft je Zug: ohne h nur, solange der Zug im Buch steht. M braucht eine Partie, T eine Tablebase in quellen.
 for(const b of P.filter(x=>x.zug)){const ib=!!buch?.[epd(b.zug.before)]?.[b.zug.san];
  if(!b.hk&&!ib)f(`Schritt ${b.nr}: ${b.zug.san} ohne Herkunft (h, bei Fragen hk)`);
  if(b.hk=='M'&&!hat('partie'))f(`Schritt ${b.nr}: Herkunft M ohne Partie in quellen`);if(b.hk=='T'&&!hat('tablebase'))f(`Schritt ${b.nr}: Herkunft T ohne Tablebase in quellen`)}
 // Zugzeichen gegen die Werte
 if(wert){const fehlt=new Set;for(const s of stellungen(K))if(wertVon(wert,s)==null)fehlt.add(s);for(const s of fehlt)f(`ohne Bewertung: ${epd(s)}`);
  for(const[i,b]of P.entries()){if(!b.zug)continue;const v=verlust(wert,b.zug.before,b.fen);if(v==null)continue;const w=`Schritt ${b.nr}: ${b.zug.san}${b.m} verliert ${v.toFixed(1)}`;
   if(b.m.includes('?')){if(v<MIN[b.m]||v>(MAX[b.m]??101))f(w+' (Zeichen passt nicht)')}
   else if(b.m=='!'||b.m=='!!'?v>4:v>6.5&&!STAERKER.test(P.slice(i).find(x=>x.text)?.text||''))f(w+' (braucht ein Zeichen oder den Hinweis auf den stärkeren Zug)')}
  for(const b of P.filter(x=>x.frage))for(const s of Object.keys(b.frage.ok||{})){const a=zug(b.fen,ohne(s));const v=a&&verlust(wert,b.fen,a.after);if(v!=null&&v>6.5)f(`Frage ${b.nr}: ok ${s} verliert ${v.toFixed(1)}, ist nicht gleich gut`)}}
 // Aussagen gegen die Stellung
 for(const b of P){if(!b.text)continue;const vor=b.frage?b.fen:b.vor;for(const e of aussagen(b.text,vor,b.fen))f(`Schritt ${b.nr}: ${e}`)}
 for(const b of P.filter(x=>x.frage)){for(const[s,t]of[...Object.entries(b.frage.ok||{}),...Object.entries(b.frage.w||{}).map(([s,w])=>[s,[].concat(w)[0]])]){const a=zug(b.fen,ohne(s));if(a&&typeof t=='string')for(const e of aussagen(t,b.fen,a.after))f(`Frage ${b.nr}, ${s}: ${e}`)}}
 // Ende des Hauptfilms: Eröffnung bis Matt oder Zug 30, Endspiel bis Matt, Umwandlung oder Remis (Tablebase, Patt, zu wenig Material)
 const H=P.filter(b=>b.haupt);if(!H.length)f('kein Hauptfilm (nur Nebenteile)');else{const e=H.at(-1),c=new Chess(e.fen),zl=H.filter(b=>b.zug).at(-1)?.zug;
  if(K.art=='eroeffnung'&&!c.isCheckmate()&&+e.fen.split(' ')[5]<30)f(`Hauptfilm endet vor Zug 30 ohne Matt (Zug ${e.fen.split(' ')[5]})`);
  if(K.art=='endspiel'){const remis=c.isStalemate()||c.isInsufficientMaterial()||wert?.k?.[epd(e.fen)]?.tb=='draw',um=!!zl?.promotion;
   if(!c.isCheckmate()&&!um&&!remis)f('Vorführung endet nicht in Matt, Umwandlung oder Remis');
   if(K.ziel=='remis'&&!remis)f('ziel remis, aber die Vorführung endet nicht remis');if(K.ziel=='gewinn'&&remis)f('ziel gewinn, aber die Vorführung endet remis')}}
 // Übungen
 for(const[i,u]of(K.ueben||[]).entries()){const wo=`Übung ${i+1}`;let c;try{c=new Chess(u.fen)}catch{f(wo+': fen ungültig');continue}
  if(u.seite!=c.turn())f(wo+': seite muss am Zug sein');if(!ZIELE.includes(u.ziel))f(wo+': ziel '+u.ziel);if(!str(u.text))f(wo+': text fehlt');
  if(u.zuege!=null&&!(Number.isInteger(u.zuege)&&u.zuege>0))f(wo+': zuege');
  if(u.ziel=='halten'){if(u.zuege==null)f(wo+': ziel halten braucht zuege');if(!(typeof u.schwelle=='number'&&Math.abs(u.schwelle)<=10))f(wo+': ziel halten braucht schwelle in Bauern (−10 bis 10)');
   else if(wert){const v=wertVon(wert,u.fen);if(v!=null&&(u.seite=='w'?v:-v)<u.schwelle*100)f(`${wo}: startet schon unter der Schwelle (${zahl((u.seite=='w'?v:-v)/100)} < ${zahl(u.schwelle)})`)}}
  for(const[k,L]of Object.entries(u.baum||{})){let p;try{p=new Chess(k+' 0 1')}catch{f(`${wo}: baum-Stellung ungültig ${k}`);continue}
   if(epd(p.fen())!=k&&k.split(' ').length!=4)f(`${wo}: baum-Schlüssel ist keine EPD`);if(p.turn()==u.seite)f(`${wo}: baum ${k}: dort zieht der Gegner`);
   if(!Array.isArray(L)||!L.length||L.some(s=>!zug(p.fen(),s)))f(`${wo}: baum ${k}: Züge nicht regelgerecht`)}}
 for(const t of texte(K)){const e=englisch(t);if(e.length)f(`englische Figur in „${t.length>70?t.slice(0,67)+'…':t}“: ${e.join(', ')} (deutsch: K D T L S)`)}
 if(K.art=='muster')muster(K,f);
 return F}

// Musterkurs: zeichen, bedingungen {k, text, f?, a?}, in (Kurse), geht und gehtNicht als Stellen
// {fen, s?, aus, m, folge:[SAN], warum, fehlt? (nur gehtNicht, k einer Bedingung), besser? (nur gehtNicht)}
function muster(K,f){
 if(!Array.isArray(K.zeichen)||!K.zeichen.length||K.zeichen.some(z=>!str(z)))f('zeichen: Liste von Sätzen');
 const ks=new Set;if(!Array.isArray(K.bedingungen)||!K.bedingungen.length)f('bedingungen fehlt');
 else for(const b of K.bedingungen){if(!str(b?.k)||ks.has(b.k))f('Bedingung ohne eindeutiges k');ks.add(b?.k);if(!str(b?.text))f(`Bedingung ${b?.k}: text fehlt`);if(b?.kurz!=null&&!(str(b.kurz)&&b.kurz.length<=40))f(`Bedingung ${b.k}: kurz höchstens 40 Zeichen`);
  if(b?.a!=null&&!(typeof b.a=='string'&&PF.test(b.a.trim())))f(`Bedingung ${b.k}: Pfeile ${b.a}`);if(b?.f!=null&&!(typeof b.f=='string'&&FF.test(b.f.trim())))f(`Bedingung ${b.k}: Felder ${b.f}`)}
 if(!Array.isArray(K.in)||K.in.some(r=>!/^(e|probe)-[a-z0-9-]+$/.test(r)))f('in: Liste von Kennungen e-<name>');
 for(const[art,nicht]of[['geht',false],['gehtNicht',true]]){if(!Array.isArray(K[art])){f(art+' fehlt (Liste)');continue}
  for(const[i,S]of K[art].entries()){const wo=`${art} ${i+1}`;let c;try{c=new Chess(S.fen)}catch{f(wo+': fen ungültig');continue}
   if(S.s!=null){const L=typeof S.s=='string'&&folge(ANFANG,S.s);if(!L)f(wo+': s nicht regelgerecht');else if(epd(L.at(-1)?.after||ANFANG)!=epd(c.fen()))f(wo+': s führt nicht zur fen')}
   if(!str(S.aus))f(wo+': aus fehlt');if(!str(S.warum))f(wo+': warum fehlt');
   const m=str(S.m)&&zug(S.fen,ohne(S.m));if(!m)f(`${wo}: m ${S.m} nicht regelgerecht`);else{if(m.san!=S.m)f(`${wo}: schreibe ${m.san} statt ${S.m}`);
    if(!Array.isArray(S.folge)||S.folge.some(x=>typeof x!='string')||!folge(m.after,S.folge.join(' ')))f(wo+': folge nicht regelgerecht')}
   if(nicht){if(!ks.has(S.fehlt))f(`${wo}: fehlt ${S.fehlt} ist keine Bedingung`);
    if(S.besser!=null){const b=zug(S.fen,S.besser);if(!b||b.san!=S.besser)f(`${wo}: besser ${S.besser} nicht regelgerecht`);else if(m&&b.san==m.san)f(`${wo}: besser ist der Schlüsselzug`)}}
   else if(S.fehlt!=null||S.besser!=null)f(`${wo}: fehlt und besser nur bei gehtNicht`)}}}

// Zusätzliche Meldungen des Nachtrags für einen Kurs (Fehler nur bei stand:'geprueft', sonst Hinweise).
// opt: {sprueche: kurse/merksprueche.json, stufen: kurse/stufen.json, kurse: {<id>: Kurs} aller bekannten Kurse,
// eroeffnungen: Kennungen der geplanten Eröffnungen (eroeffnungen(plan, linien))}. Fehlt sprueche oder stufen, fehlt der Eintrag.
export function hinweise(K,{sprueche,stufen,kurse,eroeffnungen}={}){const H=[],h=t=>H.push(t);if(!obj(K)||!Array.isArray(K.teile))return H;
 if(K.stufe==null)h('stufe fehlt');
 if(!istKennung(K.merksatz))h('merksatz ist keine Kennung in kurse/merksprueche.json');
 else{const e=sprueche?.[K.merksatz];if(!str(e?.text))h(`Merkspruch ${K.merksatz} fehlt in kurse/merksprueche.json`);else if(e.fuer!=K.id)h(`Merkspruch ${K.merksatz} gehört zu ${e.fuer}`)}
 const V=verweise(K),Z=K.teile.flatMap(T=>T.z||[]);
 if(kurse)for(const r of new Set(V))if(kurse[r]?.art!='muster')h(`muster-Verweis ${r}: kein Musterkurs mit dieser Kennung`);
 if(K.art=='eroeffnung'){const Fa=K.teile.filter(T=>T.art=='falle');
  if(!Fa.some(T=>T.fuer==K.seite))h('keine Falle, die die Seite des Kurses stellt');if(!Fa.some(T=>T.fuer&&T.fuer!=K.seite))h('keine Falle, in die die Seite des Kurses tappen kann');
  if(!V.length)h('kein Verweis auf ein Muster');if(!Z.some(istStat))h('kein Statistik-Schritt {stat}');
  if(!(K.quellen||[]).some(q=>q.art=='partie'&&str(q.weiss)&&str(q.schwarz)))h('keine belegte Partie in quellen')}
 for(const T of K.teile)if(T.art=='falle'&&T.haeufig==null)h(`Falle „${T.k}“ ohne haeufig`);
 if(K.art=='muster'){const S=[...(K.geht||[]),...(K.gehtNicht||[])];if((K.geht||[]).length<2)h('weniger als zwei geht');if((K.gehtNicht||[]).length<2)h('weniger als zwei gehtNicht');
  if(new Set(S.map(x=>x.aus)).size<3)h('Stellen aus weniger als drei Eröffnungen');if((K.in||[]).length<3)h('in: weniger als drei Kurse');
  if(kurse)for(const r of K.in||[])if(!kurse[r]&&!eroeffnungen?.has(r))h(eroeffnungen?`in: ${r} gibt es weder als Kurs noch in kurse/plan/eroeffnungen.json oder linien.json`:`in: Kurs ${r} gibt es nicht`)}
 let P=null;try{P=bilder(K)}catch{}
 if(P)for(const b of P)if(b.stat&&!stufen?.k?.[b.stat])h(`Schritt ${b.nr}: stat ${b.stat} ohne Eintrag in kurse/stufen.json`);
 if(P&&stufen)for(const b of P)for(const k of b.statStufen||[])if(!(stufen.stufen||[]).some(s=>s.k==k))h(`Schritt ${b.nr}: stat-Stufe ${k} fehlt in kurse/stufen.json`);
 // anteil darf ab n = 100 fehlen, wenn kurse/stufen.json den Fehlzug nicht ausweist (unter der Zählschwelle); weist sie ihn aus, Hinweis
 if(P&&stufen)for(const T of K.teile){const H=T.haeufig,fz=T.art=='falle'&&obj(H)&&H.n>=100&&H.anteil==null&&P.find(b=>b.falle?.verteidigung===T.verteidigung)?.falle.fehlzug;if(!fz)continue;
  const sk=stufeK(H.stufe),z=stufen.k?.[epd(fz.fen)]?.[sk]?.[1]?.find(x=>x[0]==fz.san);
  if(z)h(`Falle „${T.k}“: haeufig ohne anteil, kurse/stufen.json führt ${fz.san} bei ${sk} mit ${String(Math.round(z[1]*1000)/10).replace(".",",")} %`)}
 for(const T of K.teile){let n=0;for(const x of T.z||[]){if(Array.isArray(x)&&String(x[0]).trim())break;if(istFrage(x))n++}if(n>1)h(`Kapitel „${T.k}“: ${n} Fragen vor dem ersten Zug`)}
 // KU.9f: höchstens zwei Tafeln im Hauptfilm; eine Tafel braucht eine (gewählte) Stufe mit 100 Partien; keine Wörter über fehlende oder eigene Daten; Merkspruch kurz
 const ns=P?P.filter(b=>b.stat&&b.haupt).length:0;if(ns>2)h(`Hauptfilm: ${ns} Statistik-Schritte (höchstens zwei)`);
 if(P&&stufen)for(const b of P){const R=b.stat&&tafel(stufen,b.stat)?.filter(r=>!b.statStufen||b.statStufen.includes(r.k));if(R?.length&&R.every(r=>r.wenig))h(`Schritt ${b.nr}: Tafel ohne Stufe mit mindestens 100 Partien`)}
 for(const t of texte(K,{sprueche}))for(const m of t.matchAll(DATENWORT))h(`„${m[0]}“ in ${auszug(t)} (gesprochen)`);
 const mw=(merkspruch(K,sprueche)||'').split(/\s+/).filter(w=>/[\p{L}\d]/u.test(w)).length;if(mw>12)h(`Merkspruch mit ${mw} Wörtern (höchstens zwölf)`);
 return H}
const DATENWORT=/nicht\s+erfasst|zu\s+wenig\s+Partien|in\s+deinen\s+Partien/giu;

// Regeln aus der Gegenlesung (Integrator ku-regeln1, 30.12.): nur Hinweise, nie Fehler, ändern den Stand im Index nicht.
// (a) deutsche Kurznotation in gesprochenen Sätzen ('Lxg5', 'Ke3', 'Dc2+'); (b) Musterkurs: Bedingung, die in keinem gehtNicht fehlt;
// (c) Musterkurs: aus einer Stelle passt nicht zu s (Kennung oder Name aus kurse/plan/eroeffnungen.json, sonst linien.json mit vor; Kernstellung auf dem Weg von s,
// Zugumstellung zählt; nicht auffindbar = still); (d) 'ungedeckt' mit Feld, auf dem eine gedeckte Figur steht; 'niemand schlägt' / 'kann nicht schlagen'
// mit Feld, auf das vor und nach dem Schritt ein Schlagzug geht; (e) dieselbe Frage q mehr als zweimal; (f) zwei Felder mit Strich in gesprochenen Sätzen
// (texte ohne zeichen eines Musterkurses; quellen sind ohnehin nicht dabei). opt: {plan: kurse/plan/eroeffnungen.json, linien: linien.json}.
const DEUTSCH=/(?<![\p{L}\d])(?:[KDTLS][a-h1-8]?x?[a-h][1-8]|[a-h]x?[a-h]?[18]=[DTLS])[+#]?(?![\p{L}\d])/gu;
export const deutsch=t=>typeof t!='string'||/^\s*\S+\s*$/.test(t)?[]:t.match(DEUTSCH)||[];
// (f) ku-strich1: zwei Felder mit Strich ohne Leerzeichen ('e3–e4', 'b1-h7'; 'e4 – d5' ist ein Gedankenstrich); die Stimme verschluckt den Strich. strich(t) → [{s:'e3–e4', von, nach}]
const STRICH=/(?<![\p{L}\d])([a-h][1-8])[-–—‑]([a-h][1-8])(?![\p{L}\d])/gu;
export const strich=t=>typeof t!='string'?[]:[...t.matchAll(STRICH)].map(m=>({s:m[0],von:m[1],nach:m[2]}));
const auszug=t=>`„${t.length>70?t.slice(0,67)+'…':t}“`,FELD=/(?<![\p{L}\d])[a-h][1-8](?![\p{L}\d])/g;
const DECKUNG=/ungedeckt|niemand\s+deckt|deckt\s+niemand|nicht\s+gedeckt/iu,SCHLAG=/niemand\s+schlägt|schlägt\s+niemand|kann\s+(?:\p{L}+\s+|[a-h][1-8]\s+){0,5}?nicht\s+(?:zurück)?schlagen/iu;
const schlaege=(fen,q)=>{try{return new Chess(fen).moves({verbose:true}).filter(m=>m.to==q&&m.captured)}catch{return[]}};
// Sätze gegen die Stellungen vor und nach dem Schritt; Felder aus dem Satzteil mit dem Stichwort (zwischen Kommas), sonst aus dem ganzen Satz
function schlagSaetze(text,vor,nach){const o=[];
 for(const s of text.split(/(?<=[.!?…])\s+/)){const d=DECKUNG.test(s),k=SCHLAG.test(s);if(!d&&!k)continue;
  const teil=s.split(/[,;:–]/).find(x=>DECKUNG.test(x)||SCHLAG.test(x)),Q=[...new Set((teil.match(FELD)||[]).length?teil.match(FELD):s.match(FELD)||[])];
  for(const q of Q){if(d){const c=new Chess(nach),p=c.get(q);if(p&&c.isAttacked(q,p.color))o.push(`${auszug(s)}: ${q} ist gedeckt`)}
   if(k&&schlaege(vor,q).length&&schlaege(nach,q).length)o.push(`${auszug(s)}: auf ${q} geht ein Schlagzug (${schlaege(nach,q)[0].san})`)}}
 return o}
// KU.6 Stimme: tools/stimme.mjs nimmt jeden Satz aus texte(K) (zerlegt wie zeigen.js saetze) als Clip auf, Züge kommen aus dem Paket zuege.
// stimmLuecken(K, opt) → Texte, die voice.js segments() mit genau diesen Clips nicht zerlegen kann (der Satz bliebe stumm). opt wie texte().
export function stimmLuecken(K,opt={}){if(!obj(K)||!Array.isArray(K.teile))return[];const T=texte(K,opt),C=new Set;
 for(const t of T){for(const x of zSaetze(t))C.add(norm(x.text));for(const w of t.split(/\s+/)){const m=moveParts(w.replace(/^[(„"»]+/,'').replace(/^(?:\d+\.(?:\.\.|…)?|\.\.\.|…)/,''));if(m)for(const p of m.parts)C.add(norm(p))}}
 return T.filter(t=>!segments(t,k=>C.has(k)))}
export function regeln(K,{plan,linien}={}){const H=[],h=t=>H.push(t);if(!obj(K)||!Array.isArray(K.teile))return H;
 for(const t of texte(K))if(deutsch(t).length)for(const m of t.matchAll(DEUTSCH)){const a=Math.max(0,m.index-30),e=m.index+m[0].length+30;h(`Notation ${m[0]} in „${a?'…':''}${t.slice(a,e)}${e<t.length?'…':''}“ (in Worten sagen)`)}
 for(const t of texte({...K,zeichen:[]}))for(const x of strich(t))h(`Strich ${x.s} in ${auszug(t)} (sagen: von ${x.von} nach ${x.nach})`);
 const Q=new Map;for(const T of K.teile)for(const x of T.z||[])if(istFrage(x)&&str(x.q)){const q=x.q.trim().replace(/\s+/g,' ');Q.set(q,(Q.get(q)||0)+1)}
 for(const[q,n]of Q)if(n>2)h(`Frage ${auszug(q)} ${n}-mal`);
 let P=null;try{P=bilder(K)}catch{}
 if(P){for(const b of P)if(b.text)for(const e of schlagSaetze(b.text,b.frage?b.fen:b.vor,b.fen))h(`Schritt ${b.nr}: ${e}`);
  for(const b of P.filter(x=>x.frage))for(const[s,t]of[...Object.entries(b.frage.ok||{}),...Object.entries(b.frage.w||{}).map(([s,w])=>[s,[].concat(w)[0]])]){const a=zug(b.fen,ohne(s));
   if(a&&typeof t=='string')for(const e of schlagSaetze(t,b.fen,a.after))h(`Frage ${b.nr}, ${s}: ${e}`)}}
 if(K.art=='muster'){const N=K.gehtNicht||[];for(const b of K.bedingungen||[])if(str(b?.k)&&!N.some(S=>S.fehlt==b.k))h(`Bedingung ${b.k}: in keinem gehtNicht als fehlt`);
  const E=[...plan?.kurse||[],...plan?.auswahl?.kandidaten||[]].map(k=>({id:k.id,name:k.name,f:k.kern,z:k.z})).concat((linien?.systeme||[]).map(s=>({id:'e-'+s.id,name:s.name,z:s.vor})));
  const kern=e=>{if(e.f)return e.f.split(' ').slice(0,3).join(' ');const L=typeof e.z=='string'&&folge(ANFANG,e.z);return L?.length?epd(L.at(-1).after).split(' ').slice(0,3).join(' '):null};
  for(const[art,L]of[['geht',K.geht||[]],['gehtNicht',N]])for(const[i,S]of L.entries()){if(!str(S?.aus)||typeof S.s!='string')continue;const a=S.aus.trim().toLowerCase();
   const T=E.filter(e=>e.id==S.aus||e.name?.toLowerCase()==a||e.name?.toLowerCase().startsWith(a+':')),C=(T.some(e=>e.f)?T.filter(e=>e.f):T).map(kern).filter(Boolean);if(!C.length)continue;
   const W=folge(ANFANG,S.s);if(!W)continue;const weg=new Set([ANFANG,...W.map(m=>m.after)].map(f=>f.split(' ').slice(0,3).join(' ')));
   if(!C.some(k=>weg.has(k)))h(`${art} ${i+1}: aus ${S.aus} passt nicht zu s`)}
  for(const[art,L]of[['geht',K.geht||[]],['gehtNicht',N]])for(const[i,S]of L.entries())if(str(S?.warum)){try{new Chess(S.fen)}catch{continue}
   for(const e of schlagSaetze(S.warum,S.fen,S.fen))h(`${art} ${i+1}: ${e}`)}}
 return H}

// Kennungen der Eröffnungen, die ein Musterkurs in `in` nennen darf, auch ohne Kurs: Kurse und Kandidaten aus kurse/plan/eroeffnungen.json,
// Systeme aus linien.json als e-<id>.
export const eroeffnungen=(plan,linien)=>new Set([...plan?.kurse||[],...plan?.auswahl?.kandidaten||[]].map(k=>k.id).concat((linien?.systeme||[]).map(s=>'e-'+s.id)));
// Eröffnungen in `in` eines Musterkurses: {id, kurs:true} mit Kurs (Verweis als Link), {id, kurs:false} nur geplant (Verweis als Text).
export const inKurse=(M,kurse)=>(M.in||[]).map(id=>({id,kurs:!!kurse?.[id]}));
// Verweis „Das kennst du aus …“ (KU.7b) am Bild n von P = bilder(K): Verweise des Teils (an jedem seiner Bilder) und des Schritts (K.muster bleibt Kursangabe).
// Je Kennung {id, titel, kurs}: kurs = es gibt den Kurs in index (kurse/index.json, Liste) → Link; sonst nur Text mit dem Namen aus namen (planNamen); ohne Namen fällt er weg.
export function verweisAm(K,P,n,index,namen){const b=P[n];if(!b)return[];const I=new Map((Array.isArray(index)?index:[]).map(e=>[e.id,e]));
 return[...new Set([...K.teile[b.teil]?.muster||[],...b.muster||[]])].map(id=>({id,titel:I.get(id)?.titel??namen?.[id]??null,kurs:I.has(id)})).filter(v=>v.titel)}
// Namen geplanter Kurse aus kurse/plan/*.json (kurse, auswahl.kandidaten, muster; je {id, name}) und aus linien.json (systeme als e-<id>); spätere Pläne gewinnen
export const planNamen=(...P)=>Object.fromEntries(P.flatMap(p=>[...(p?.systeme||[]).map(s=>({id:'e-'+s.id,name:s.name})),...p?.kurse||[],...p?.auswahl?.kandidaten||[],...p?.muster||[]]).filter(x=>x?.id&&x.name).map(x=>[x.id,x.name]));
// Eröffnungen aus `in` eines Musterkurses für den Abspieler (KU.7b, „Das Muster kommt vor in …“): je Kennung {id, titel, kurs}; titel = kurzer Name aus namen
// (planNamen), sonst der Titel im Index; kurs = steht in index → Link, sonst nur Text; ohne Namen fällt sie weg. Kein Musterkurs: [].
export function inVerweise(K,index,namen){if(K?.art!='muster')return[];const I=new Map((Array.isArray(index)?index:[]).map(e=>[e.id,e]));
 return inKurse(K,Object.fromEntries(I)).map(({id,kurs})=>({id,titel:namen?.[id]??I.get(id)?.titel??null,kurs})).filter(v=>v.titel)}
// „A“, „B“ und „C“
export const aufzaehlen=T=>{const q=T.map(t=>`„${t}“`);return q.length<2?q.join(''):q.slice(0,-1).join(', ')+' und '+q.at(-1)};
// Stand im Index (ku-ton8): geprueft nur ohne Fehler und Hinweise und wenn der Kurs schon geprueft war oder ausdrücklich freigegeben ist
// (Gegenlesung, kurs-pruef --frei=<id>); neue Kurse bleiben entwurf.
export const standNeu=(sauber,vorher,frei)=>sauber&&(vorher=='geprueft'||!!frei)?'geprueft':'entwurf';
// Eintrag in kurse/index.json; merkspruch = Text aus kurse/merksprueche.json, fehlt ohne Text; schritte = anzahl(K) (für den Stand in der Liste);
// vorhanden = Kennung der Übung in endspiele.js, die der Kurs ersetzt (aus kurse/plan/endspiele.json, Feld vorhanden)
export function eintrag(K,stand,sprueche,vorhanden){const t=merkspruch(K,sprueche);
 return{id:K.id,art:K.art,rang:K.rang,titel:K.titel,kurz:K.kurz,seite:K.seite,gruppe:K.gruppe,...K.stufe!=null?{stufe:K.stufe}:{},...t?{merkspruch:t}:{},
  schritte:anzahl(K),...vorhanden?{vorhanden}:{},stand}}
// Liste „Meisterkurse“ (KU.3): Gruppen Eröffnungen, Endspiele, Muster (je nach rang), dann jede andere Art; leere Gruppen fehlen.
// Endspiele aus endspiele.js stehen hinter den Endspielkursen, außer der Kurs ersetzt sie (vorhanden); Einträge {alt:i (Stelle in E), titel, kurz}.
export const GRUPPEN={eroeffnung:'Eröffnungen',endspiel:'Endspiele',muster:'Muster'};
export function liste(index,E=[]){const I=(Array.isArray(index)?index:[]).filter(e=>obj(e)&&e.id&&e.art),weg=new Set(I.map(e=>e.vorhanden).filter(Boolean));
 const arten=[...new Set([...Object.keys(GRUPPEN),...I.map(e=>e.art)])],nach=(a,b)=>(a.rang??1e9)-(b.rang??1e9);
 return arten.map(art=>({art,titel:GRUPPEN[art]||art,eintraege:[...I.filter(e=>e.art==art).sort(nach),
  ...art=='endspiel'?E.flatMap((x,alt)=>weg.has(x.id)?[]:[{alt,titel:x.titel,kurz:x.text}]):[]]})).filter(g=>g.eintraege.length)}

// Kursübergreifende Meldungen (bei „alle“): derselbe Merkspruch für mehrere Kurse, derselbe Spruchtext unter zwei Kennungen.
// Liefert {<id>: [Meldung]}. Gleiche Satzanfänge meldet anfaenge (Info, ohne Wirkung auf den Stand).
const normW=t=>t.toLowerCase().replace(/[^\p{L}\d\s]/gu,' ').trim().split(/\s+/);
export function quer(Ks,{sprueche}={}){const o=Object.fromEntries(Ks.map(K=>[K.id,[]])),gruppe=(m,k,id)=>(m.get(k)||m.set(k,new Set).get(k)).add(id);
 const kenn=new Map,text=new Map;
 for(const K of Ks){if(istKennung(K.merksatz))gruppe(kenn,K.merksatz,K.id);const t=merkspruch(K,sprueche);if(t)gruppe(text,normW(t).join(' '),K.merksatz)}
 for(const[k,ids]of kenn)if(ids.size>1)for(const id of ids)o[id].push(`Merkspruch ${k} doppelt: ${[...ids].join(', ')}`);
 for(const[,ms]of text)if(ms.size>1)for(const K of Ks)if(ms.has(K.merksatz))o[K.id].push(`Merkspruch mit gleichem Text unter ${[...ms].join(', ')}`);
 return o}
// Gleicher Satzanfang (erste vier Wörter, gesprochene Sätze aus texte): Info {<id>: [Meldung]}, nie Fehler, kein Einfluss auf den Stand.
// Gemeldet nur, wenn der Anfang in mehr als einem Drittel der Kurse steht (mindestens 5 Kurse) oder mehr als dreimal im selben Kurs.
export function anfaenge(Ks,{sprueche}={}){const o=Object.fromEntries(Ks.map(K=>[K.id,[]])),kurse=new Map,je={};
 for(const K of Ks){const z=je[K.id]=new Map;
  for(const s of texte(K,{sprueche}).flatMap(t=>t.split(/(?<=[.!?…:])\s+/))){const w=normW(s);if(w.length<4)continue;const a=w.slice(0,4).join(' ');
   z.set(a,(z.get(a)||0)+1);(kurse.get(a)||kurse.set(a,new Set).get(a)).add(K.id)}}
 for(const[a,ids]of kurse)if(ids.size>=5&&ids.size>Ks.length/3)for(const id of ids)o[id].push(`Satzanfang „${a}“ in ${ids.size} von ${Ks.length} Kursen`);
 for(const K of Ks)for(const[a,n]of je[K.id])if(n>3)o[K.id].push(`Satzanfang „${a}“ ${n}-mal in diesem Kurs`);
 return o}
