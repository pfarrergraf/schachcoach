// Blickschule (docs/vision-2500/PLAN.md, Abschnitt 13.1): vier Schritte nach jedem Gegnerzug, erwartete Antworten und
// Wertung. Reine Funktionen: kein DOM, kein Speicher, keine Engine. Schritt 1 und die Schachs und Schlagzüge aus Schritt 3
// rechnet chess.js; alles, was Stockfish braucht (Freizug, bester Zug, Verlust je Zug), kommt vorberechnet als `wert`.
//
// Aufgabe:  {id, fen, zug, k}      fen = Stellung VOR dem Gegnerzug, zug = sein Zug (SAN), k = Klasse
// Wert:     {t, e, fz, dz:[uci], z:{uci:[cp, antwortUci, ...weitere Widerlegungen]}, st?}
//           Sicht des Lernenden (am Zug nach dem Gegnerzug). t Tiefe, e Bewertung des besten Zugs, fz Kosten des
//           Freizugs (e minus Bewertung, wenn der Lernende passt), dz Züge, mit denen der Gegner nach dem Freizug die
//           Drohung ausführt (bester zuerst), z je eigener Zug Bewertung danach und beste Antwort; ist der Zug ein Fehler,
//           folgen weitere Antworten, nach denen er immer noch mindestens FEHLER_CP verliert. st: Gewinn, wenn der Gegner
//           nach dem besten Zug passt (nur bei stillem bestem Zug); ab STILL_CP ist der beste Zug eine stille Drohung.
import {Chess} from './chess.js';
export const V=1;

// Schwellen an einer Stelle (Annahmen aus dem Plan, Begründung in docs/blickschule.md).
export const K={
 TIEFE:20,            // Stockfish-Tiefe für jede Bedingung der Klassen
 DROHUNG_FREI:200,    // Klasse drohung: der Freizug kostet mindestens so viel
 DROHUNG_ABSTAND:150, // Klasse drohung: bester Zug mindestens so viel besser als der drittbeste
 RUHIG_FREI:80,       // Klasse ruhig: der Freizug kostet weniger; Klasse chance: Passen ist weniger schlechter als der zweitbeste Zug
 CHANCE_ABSTAND:200,  // Klasse chance: bester Zug mindestens so viel besser als der zweitbeste
 CHANCE_ZWEIT:150,    // Klasse chance: der zweitbeste Zug steht über minus so viel (ohne die Chance nicht verloren; sonst ist es drohung)
 RUHIG_BAND:50,       // Klasse ruhig: die drei besten Züge liegen innerhalb davon
 OFFEN_CP:150,        // Klassen drohung und ruhig: bei bestem Spiel zwischen -150 und +150
 DROHT_CP:150,        // Schritt 2 außerhalb der Klassen (eigene Partien): ab diesen Kosten des Freizugs droht etwas
 FEHLER_CP:200,       // Schritt 4: ab diesem Verlust ist der eigene Zug ein Fehler (wie partien.js und kontrast.json)
 OK_CP:50,            // Schritt 3 ohne Chance: ein Zug bis zu diesem Verlust ist keine falsche Antwort
 STILL_CP:150,        // Schritt 3: stille Drohung, wenn der Lernende nach seinem besten Zug und einem Passen des Gegners so viel gewinnt
 BAND_VIEL:25,        // Ausgleich: ab so vielen Steinen auf dem Brett (mit Bauern und Königen) Band 1
 BAND_WENIG:14,       // Ausgleich: bis zu so vielen Steinen Band 3, dazwischen Band 2
 AUSGLEICH:10         // Ausgleich: Anteile von Schlagzug, Schach und jedem Band weichen zwischen den Klassen höchstens so viele Punkte ab
};
export const KLASSEN=['drohung','chance','ruhig'];
export const SCHRITTE=[{n:1,id:'veraendert',frage:'Was hat sein Zug verändert?'},{n:2,id:'droht',frage:'Was spielt er, wenn ich nichts tue?'},
 {n:3,id:'kann',frage:'Welche Schachs, Schlagzüge und Drohungen habe ich?'},{n:4,id:'kontrolle',frage:'Mein Zug: Was antwortet er darauf mit Schach oder Schlagen?'}];
export const NICHTS='nichts';

const W={p:1,n:3,b:3,r:5,q:9,k:100},FELDER=[...'abcdefgh'].flatMap(f=>[1,2,3,4,5,6,7,8].map(r=>f+r));
const anders=f=>f=='w'?'b':'w',sort=a=>[...new Set(a)].sort();
const UCI=/^([a-h][1-8])([a-h][1-8])([qrbn])?$/;
// Zug (SAN, UCI oder {from,to,promotion}) in der Stellung fen -> chess.js-Zug oder null
export function zug(fen,m){if(m==null||m==NICHTS)return null;const c=new Chess(fen),u=typeof m=='string'&&m.match(UCI);
 try{return c.move(u?{from:u[1],to:u[2],promotion:u[3]}:m)}catch{return null}}
export const uci=x=>x&&x.from+x.to+(x.promotion||'');
// Stellung, in der der Lernende passt: der Gegner ist noch einmal am Zug
export function freiFen(fen){const p=fen.split(' ');p[1]=anders(p[1]);p[3]='-';return p.join(' ')}

// Angreifer je Feld für eine Farbe, als Felder
const angriffe=(c,farbe)=>Object.fromEntries(FELDER.map(s=>[s,c.attackers(s,farbe)]));
// Fesselungen durch Langschrittler der Farbe `von`: [{von, auf, hinter}] (hinter = König oder wertvollere Figur)
const RICHT={r:[[1,0],[-1,0],[0,1],[0,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]]};
function fesselungen(c,von){const o=[],at=s=>c.get(s);
 for(const s of FELDER){const p=at(s);if(!p||p.color!=von||!'rbq'.includes(p.type))continue;
  for(const [df,dr] of p.type=='q'?[...RICHT.r,...RICHT.b]:RICHT[p.type]){let f=s.charCodeAt(0)-97,r=+s[1],vorn=null;
   for(;;){f+=df;r+=dr;if(f<0||f>7||r<1||r>8)break;const q=String.fromCharCode(97+f)+r,x=at(q);if(!x)continue;
    if(x.color==von)break;if(!vorn){vorn={q,x};continue}
    if(x.type=='k'||W[x.type]>W[vorn.x.type])o.push({von:s,auf:vorn.q,hinter:q});break}}}
 return o}

// Schritt 1: was sein Zug verändert hat. Alles aus chess.js, Vergleich der Angriffe vor und nach dem Zug.
//  greift: eigene Figuren, die die gezogene Figur neu angreift (bei Rochade auch der Turm)
//  offen: eigene Figuren, die eine andere seiner Figuren neu angreift (Abzug, geöffnete Linie) [{von, auf}]
//  deckt_nicht: seine Figuren, die die gezogene Figur nicht mehr deckt; ungedeckt: seine Figuren, die vorher gedeckt
//  waren und jetzt gar nicht mehr (Könige zählen hier nicht); fesselt: neue Fesselungen eigener Figuren; mir_offen: seine Figuren, die ich neu angreife
//  felder: die Felder, die der Lernende antippen soll (neu angegriffene eigene Figuren, seine ungedeckten Figuren, die ich
//  angreife); auch: Felder, die er zusätzlich antippen darf
export function veraendert(fen,san){const c=new Chess(fen),er=c.turn(),ich=anders(er);
 const A0=angriffe(c,er),M0=angriffe(c,ich),P0=fesselungen(c,er),m=c.move(san);
 const A1=angriffe(c,er),M1=angriffe(c,ich),P1=fesselungen(c,er);
 // gezogene Figuren: Feld vorher -> Feld nachher
 const weg={[m.from]:m.to};if(m.flags.includes('k'))weg[m.to[1]=='1'?'h1':'h8']=(m.to[1]=='1'?'f1':'f8');if(m.flags.includes('q'))weg[m.to[1]=='1'?'a1':'a8']=(m.to[1]=='1'?'d1':'d8');
 const gezogen=new Set(Object.values(weg)),neu=s=>weg[s]||s;
 const meine=FELDER.filter(s=>c.get(s)?.color==ich),seine=FELDER.filter(s=>c.get(s)?.color==er);
 const greift=[],offen=[];for(const s of meine){const vor=new Set(A0[s].map(neu));
  for(const a of A1[s])if(!vor.has(a)){if(gezogen.has(a))greift.push(s);else offen.push({von:a,auf:s})}}
 const deckt_nicht=[],ungedeckt=[],mir_offen=[];const zurueck=Object.fromEntries(Object.entries(weg).map(([a,b])=>[b,a]));
 for(const s of seine){const s0=zurueck[s]||s;
  if(!gezogen.has(s)&&c.get(s).type!='k'){const d0=A0[s0].map(neu);if(d0.some(a=>gezogen.has(a))&&!A1[s].some(a=>gezogen.has(a)))deckt_nicht.push(s);if(d0.length&&!A1[s].length)ungedeckt.push(s)}
  if(M1[s].some(a=>!M0[s0].includes(a)))mir_offen.push(s)}
 const alt=new Set(P0.map(p=>neu(p.von)+p.auf+p.hinter)),fesselt=P1.filter(p=>!alt.has(p.von+p.auf+p.hinter));
 const felder=sort([...greift,...offen.map(o=>o.auf),...ungedeckt.filter(s=>M1[s].length)]);
 return{zug:{san:m.san,uci:uci(m),von:m.from,nach:m.to,figur:m.promotion||m.piece,farbe:er,geschlagen:m.captured?{figur:m.captured,feld:m.flags.includes('e')?m.to[0]+m.from[1]:m.to}:null,
   schach:c.isCheck(),rochade:m.flags.includes('k')?'kurz':m.flags.includes('q')?'lang':null,ep:m.flags.includes('e'),umwandlung:m.promotion||null},
  fen:c.fen(),greift:sort(greift),offen:offen.sort((a,b)=>(a.auf+a.von).localeCompare(b.auf+b.von)),deckt_nicht:sort(deckt_nicht),ungedeckt:sort(ungedeckt),fesselt,
  mir_offen:sort(mir_offen),felder,auch:sort([...deckt_nicht,...ungedeckt,...mir_offen].filter(s=>!felder.includes(s)))}}

// Schritt 2: was er spielt, wenn ich nichts tue. Steht der Lernende im Schach, droht das Schlagen des Königs.
// grenze: Kosten des Freizugs, ab denen etwas droht (drohung und ruhig: zwischen RUHIG_FREI und DROHUNG_FREI ist nichts).
// Klasse chance: der Freizug enthält die verpasste Chance, dort droht nichts (aufgabe() gibt grenze Infinity).
export function droht(fen,wert,grenze=K.DROHT_CP){const c=new Chess(fen);
 if(c.isCheck()){const k=c.findPiece({type:'k',color:c.turn()})[0];return{droht:true,schach:true,kosten:null,zuege:c.attackers(k,anders(c.turn())).map(a=>a+k)}}
 const d=wert.fz>=grenze;return{droht:d,schach:false,kosten:wert.fz,zuege:d?wert.dz:[]}}

const rang=wert=>Object.entries(wert.z).sort((a,b)=>b[1][0]-a[1][0]);
// Schritt 3: alle Schachs und Schlagzüge des Lernenden (chess.js); `chance` ist der beste Zug, wenn er mindestens
// CHANCE_ABSTAND besser ist als der zweitbeste und Schach, Schlagzug oder stille Drohung ist.
export function kann(fen,wert){const c=new Chess(fen),M=c.moves({verbose:true});
 const liste=M.filter(m=>m.captured||m.san.match(/[+#]/)).map(m=>({san:m.san,uci:uci(m),schach:/[+#]/.test(m.san),schlag:!!m.captured}));
 const r=rang(wert),b=r[0]&&M.find(m=>uci(m)==r[0][0]);let chance=null;
 if(b&&(r.length<2||r[0][1][0]-r[1][1][0]>=K.CHANCE_ABSTAND)){const art=/[+#]/.test(b.san)?'schach':b.captured?'schlag':wert.st>=K.STILL_CP?'drohung':null;if(art)chance={san:b.san,uci:uci(b),art}}
 return{liste,chance}}

// Schritt 4: der gewählte eigene Zug. verlust gegenüber dem besten; ab FEHLER_CP ist er ein Fehler, und die Antwort
// des Gegners ist die Widerlegung (antwort die beste, antworten alle gleich guten). Ohne Wert für den Zug: verlust null.
export function kontrolle(fen,wert,m){const x=zug(fen,m);if(!x)return null;const u=uci(x),v=wert.z[u];
 if(!v)return{san:x.san,uci:u,verlust:null,fehler:null,antwort:null,antworten:[]};const verlust=Math.max(0,rang(wert)[0][1][0]-v[0]),fehler=verlust>=K.FEHLER_CP;
 const A=fehler?v.slice(1).map(a=>zug(x.after,a)).filter(Boolean).map(a=>({san:a.san,uci:uci(a)})):[];
 return{san:x.san,uci:u,verlust,fehler,antwort:A[0]||null,antworten:A}}

// Klasse aus den Werten (Bedingungen aus Abschnitt 13.1); null, wenn keine passt. Für Werkzeug und Test.
// Für drohung und ruhig trennt jede Grenze zwischen RUHIG_FREI und DROHUNG_FREI gleich; Schritt 2 nimmt DROHT_CP.
// chance zuerst: Passen kostet gegen den zweitbesten Zug gemessen (fz - (e0 - e1)) weniger als RUHIG_FREI. Gegen den
// besten gemessen zählte die verpasste Chance selbst als Drohung; eine solche Stellung ist darum nie drohung.
export function klasse(fen,wert){const r=rang(wert).map(x=>x[1][0]),e=i=>r[i]??-1e4,offen=Math.abs(e(0))<=K.OFFEN_CP;
 if(new Chess(fen).isCheck())return r.length>=3&&e(0)-e(2)>=K.DROHUNG_ABSTAND&&offen?'drohung':null;
 if(r.length>=2&&kann(fen,wert).chance&&wert.fz-(e(0)-e(1))<K.RUHIG_FREI&&e(1)>-K.CHANCE_ZWEIT)return'chance';
 if(wert.fz>=K.DROHUNG_FREI&&e(0)-e(2)>=K.DROHUNG_ABSTAND&&offen)return'drohung';
 if(wert.fz<K.RUHIG_FREI&&r.length>=3&&e(0)-e(2)<=K.RUHIG_BAND&&offen)return'ruhig';
 return null}

// Band nach Zahl der Steine (mit Bauern und Königen): 1 viele, 2 mittel, 3 wenige
export function band(fen){const n=fen.split(' ')[0].replace(/[^a-z]/gi,'').length;return n>=K.BAND_VIEL?1:n<=K.BAND_WENIG?3:2}
// Merkmale einer Aufgabe für den Ausgleich: Art des Gegnerzugs und Band der Stellung danach
export function merkmale(a){const m=zug(a.fen,a.zug);return{schlag:!!m.captured,schach:/[+#]/.test(m.san),band:band(m.after)}}
// Anteile je Klasse in Prozent und größte Abweichung zwischen den Klassen je Merkmal: {anteile:{k:{schlag,schach,b1,b2,b3}}, abstand:{…}}
export function ausgleich(liste){const an={},ab={},keys=['schlag','schach','b1','b2','b3'];
 for(const k of KLASSEN){const L=liste.filter(a=>a.k==k).map(merkmale),n=L.length||1;
  an[k]=Object.fromEntries(keys.map(x=>[x,Math.round(1000*L.filter(m=>x[0]=='b'?m.band==+x[1]:m[x]).length/n)/10]))}
 for(const x of keys){const v=KLASSEN.map(k=>an[k][x]);ab[x]=Math.round(10*(Math.max(...v)-Math.min(...v)))/10}
 return{anteile:an,abstand:ab}}

// Eine Aufgabe mit allen erwarteten Antworten (Schritt 4 hängt am gewählten Zug: kontrolle, werte(A,4,…)).
export function aufgabe(a,wert){const s1=veraendert(a.fen,a.zug),f=s1.fen;
 return{id:a.id,k:a.k||null,vor:a.fen,fen:f,ich:new Chess(f).turn(),wert,schritte:{1:s1,2:droht(f,wert,a.k=='chance'?Infinity:K.DROHT_CP),3:kann(f,wert)}}}

// Zug als UCI; ein UCI-Text bleibt, wie er ist (auch das Schlagen des Königs, das chess.js nicht zieht)
const alsUci=(fen,m)=>typeof m=='string'&&UCI.test(m)?m:uci(zug(fen,m));
const gleich=(fen,a,b)=>{const u=alsUci(fen,a);return!!u&&b.includes(u)};
// Wertung einer Antwort auf Schritt n. Antworten: 1 Liste von Feldern ([] = nichts verändert), 2 und 3 Zug oder NICHTS,
// 4 {zug, antwort: Zug oder NICHTS}. Ergebnis {richtig, teil?, ...}; null, wenn die Antwort nicht wertbar ist.
export function werte(A,n,antwort){const S=A.schritte;
 if(n==1){const t=sort(antwort||[]),soll=S[1].felder,ok=new Set([...soll,...S[1].auch]);
  const treffer=t.filter(s=>soll.includes(s)),falsch=t.filter(s=>!ok.has(s)),fehlt=soll.filter(s=>!t.includes(s));
  const richtig=!fehlt.length&&!falsch.length;return{richtig,teil:!richtig&&treffer.length>0,treffer,fehlt,falsch}}
 if(n==2){const d=S[2],nichts=antwort==NICHTS;
  if(d.schach&&antwort=='schach')return{richtig:true};
  return{richtig:d.droht?!nichts&&gleich(freiFen(A.fen),antwort,d.zuege):nichts,droht:d.droht,zuege:d.zuege}}
 if(n==3){const c=S[3].chance;if(antwort==NICHTS)return{richtig:!c,chance:c};const k=kontrolle(A.fen,A.wert,antwort);if(!k)return null;
  return{richtig:c?k.uci==c.uci:k.verlust!=null&&k.verlust<=K.OK_CP,chance:c,verlust:k.verlust}}
 if(n==4){const k=kontrolle(A.fen,A.wert,antwort?.zug);if(!k||k.fehler==null)return null;const nichts=antwort.antwort==NICHTS;
  return{richtig:k.fehler?!nichts&&gleich(zug(A.fen,k.uci).after,antwort.antwort,k.antworten.map(a=>a.uci)):nichts,...k}}
 return null}

// Form F: welcher Schritt hätte den Fehler des gewählten Zugs gefunden? 3 verpasste Chance, 1 die Widerlegung nutzt,
// was sein Zug verändert hat, 2 die Widerlegung ist die Drohung, sonst 4. null: kein Fehler oder nicht wertbar.
export function fehlerSchritt(A,m){const k=kontrolle(A.fen,A.wert,m);if(!k?.fehler)return null;const S=A.schritte,c=S[3].chance;
 if(c&&k.uci!=c.uci)return 3;const w=k.antwort?.uci;if(!w)return 4;
 const s1=S[1],quelle=new Set([s1.zug.nach,...s1.offen.map(o=>o.von)]);
 if(quelle.has(w.slice(0,2))&&s1.felder.includes(w.slice(2,4)))return 1;
 if(S[2].droht&&S[2].zuege.includes(w))return 2;return 4}
