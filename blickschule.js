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
import {NAME,de} from './explain.js';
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
 MATT_CP:5000,        // Form Z: ab diesem Betrag ist eine Bewertung Matt (Stockfish-Werte um 10000)
 STILL_CP:150,        // Schritt 3: stille Drohung, wenn der Lernende nach seinem besten Zug und einem Passen des Gegners so viel gewinnt
 BAND_VIEL:25,        // Ausgleich: ab so vielen Steinen auf dem Brett (mit Bauern und Königen) Band 1
 BAND_WENIG:14,       // Ausgleich: bis zu so vielen Steinen Band 3, dazwischen Band 2
 AUSGLEICH:10,        // Ausgleich: Anteile von Schlagzug, Schach und jedem Band weichen zwischen den Klassen höchstens so viele Punkte ab
 AUFSTIEG:.8,         // Stufe bestanden: in jeder Klasse mindestens dieser Anteil richtig
 MIN_JE_KLASSE:8,     // Stufe bestanden: in jeder Klasse mindestens so viele Aufgaben
 FENSTER:10,          // Stufe bestanden: je Klasse zählen die letzten so vielen ersten Versuche
 UHR_S:15             // Stufe 3 (Form F): Ziel und Grenze je Stellung in Sekunden
};
export const KLASSEN=['drohung','chance','ruhig'];
export const SCHRITTE=[{n:1,id:'veraendert',frage:'Was hat sein Zug verändert?'},{n:2,id:'droht',frage:'Was spielt er, wenn ich nichts tue?'},
 {n:3,id:'kann',frage:'Welche Schachs, Schlagzüge und Drohungen habe ich?'},{n:4,id:'kontrolle',frage:'Mein Zug: Was ist seine stärkste Antwort? Erst Schachs, dann Schlagzüge, dann Drohungen.'}];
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

// ---------- Form Z: Folgen zum Zuschauen (BS.3)
// Zwölf feste Aufgaben aus blickschule.json, vier je Klasse, von Hand gewählt: jede Klasse in allen drei Bändern, Schritt 1
// mit mindestens einem Feld, Schritt 4 mit Widerlegung, kein Satz mit einer Mattbewertung als Zahl; chance mit Schach,
// Schlagzug und stiller Drohung, drohung auch einmal im Schach (Begründung in docs/blickschule.md). Eine Folge ist eine
// Liste von Bildern {s, fen, zug?, pfeile, saetze}: s Schritt (0 Einstieg, 1 bis 4), fen die gezeigte Stellung, zug ein
// Zug (UCI), den das Brett zu Beginn des Bildes spielt, pfeile wie folgen.js ('e2e4' grün, 'e2e4r' rot), saetze
// [{b, p, t}] mit b Baustein, p Werte (Felder, Züge in UCI, Zahlen) und t dem fertigen Satz. Jeder Satz kommt aus
// BAUSTEINE; tests/blickschule-folgen.test.mjs prüft jeden gegen das Brett.
export const FOLGEN={
 drohung:['bs-162kpe1','bs-ai9o3p','bs-4a0xr1','bs-13doamm'],
 chance:['bs-1nb2lom','bs-xqnjbn','bs-3cnrbt','bs-1yzhsg5'],
 ruhig:['bs-6k7hjx','bs-1jgeazv','bs-es2kyg','bs-qox8d8']
};
const AKK={p:'Bauern',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
// Figur mit Possessiv im Akkusativ: deinen Läufer auf c4, seine Dame auf d8
const akk=(pos,t,f)=>(t=='q'?pos+'e':pos+'en')+' '+AKK[t]+(f?' auf '+f:'');
const nom=(pos,t,f)=>(t=='q'?pos+'e':pos)+' '+NAME[t]+(f?' auf '+f:'');
const gross=s=>s[0].toUpperCase()+s.slice(1);
const reihe=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' und '+L.at(-1);
// Platzhalter: zug/zuege UCI in der Stellung des Bildes (droht: nach dem Passen), figur/ziele Felder mit Figuren der
// Stellung des Bildes, n Zahl. Die Possessive hängen am Baustein, nicht an den Werten.
export const BAUSTEINE={
 start:'Geh mit mir die vier Fragen durch.',
 er_spielt:'Er spielt {zug}.',
 er_schlaegt:'Er schlägt {dein}.',
 er_schach:'Er gibt Schach.',
 f1:SCHRITTE[0].frage,f2:SCHRITTE[1].frage,f3:SCHRITTE[2].frage,f4:SCHRITTE[3].frage,
 greift:'{Sein} greift {ziele} an.',
 offen:'Jetzt greift auch {sein} {ziele} an.',
 fesselt:'{Sein} fesselt {dein} an {hinter}.',
 ungedeckt:'{Seinen} deckt jetzt niemand mehr.',
 du_greifst:'Du greifst {ihn} an.',
 nichts_neu:'Er greift damit nichts Neues an.',
 im_schach:'Du stehst im Schach.',
 schach_abwehren:'Zuerst musst du das Schach abwehren.',
 droht:'Wenn du nichts tust, spielt er {zug}.',
 droht_schlag:'Damit schlägt er {dein}.',
 droht_schach:'Das ist Schach.',
 droht_matt:'Das ist matt.',
 kosten:'Danach stehst du etwa {n} Bauern schlechter.',
 kosten_matt:'Danach setzt er dich bald matt.',
 nichts_droht:'Wenn du nichts tust, droht dir nichts Ernstes.',
 liste_keine:'Du hast kein Schach und keinen Schlagzug.',
 liste_eins:'Du hast genau einen Schach- oder Schlagzug: {zuege}.',
 liste:'Du hast {n} Schachs und Schlagzüge: {zuege}.',
 liste_viele:'Du hast {n} Schachs und Schlagzüge.',
 chance:'Der stärkste ist {zug}.',
 chance_still:'Du stellst eine Drohung auf: {zug}.',
 still_droht:'Danach drohst du etwas, das dir etwa {n} Bauern bringt.',
 still_matt:'Danach drohst du Matt.',
 vorsprung:'Dieser Zug ist etwa {n} Bauern besser als jeder andere.',
 vorsprung_matt:'Jeder andere Zug verliert die Partie.',
 keine_chance:'Keiner davon ist deutlich besser als ein ruhiger Zug.',
 besser_als_ruhig_eins:'{zuege} ist deutlich besser als jeder ruhige Zug.',
 besser_als_ruhig:'{zuege} sind deutlich besser als jeder ruhige Zug.',
 angenommen:'Angenommen, du spielst {zug}.',
 antwort:'Dann antwortet er {zug}.',
 antwort_schlag:'Er schlägt {dein}.',
 antwort_schach:'Das ist Schach.',
 antwort_matt:'Das ist matt.',
 verlust:'Damit stehst du etwa {n} Bauern schlechter.',
 verlust_matt:'Danach setzt er dich bald matt.',
 zurueck:'Nimm den Zug zurück.',
 besser:'Spiel lieber {zug}.',
 spiel:'Du spielst {zug}.',
 sicher:'Seine Schachs und Schlagzüge danach schaden dir nicht.',
 sicher_nichts:'Danach hat er kein Schach und keinen Schlagzug.'
};
const ZUGFEN={droht:freiFen};
// Satz aus Baustein b mit Werten p in der Stellung fen. Wirft, wenn ein Platzhalter fehlt oder ein Zug nicht geht.
export function satz(b,p,fen){const T=BAUSTEINE[b];if(T==null)throw Error('kein Baustein '+b);
 const c=new Chess(fen),fig=f=>{const x=c.get(f);if(!x)throw Error(b+': kein Stein auf '+f);return x.type};
 const san=m=>{const x=zug((ZUGFEN[b]||(f=>f))(fen),m);if(!x)throw Error(b+': Zug '+m+' geht nicht');return de(x.san)};
 const V={zug:()=>san(p.zug),zuege:()=>reihe(p.zuege.map(san)),n:()=>String(p.n),
  dein:()=>akk('dein',fig(p.dein),p.dein),Sein:()=>gross(nom('sein',fig(p.sein),p.sein)),sein:()=>nom('sein',fig(p.sein),p.sein),
  Seinen:()=>gross(akk('sein',fig(p.sein),p.sein)),ziele:()=>reihe(p.ziele.map(f=>akk('dein',fig(f),f))),
  hinter:()=>akk('dein',fig(p.hinter),fig(p.hinter)=='k'?null:p.hinter),ihn:()=>fig(p.sein)=='q'?'sie':'ihn'};
 const t=T.replace(/\{(\w+)\}/g,(_,k)=>{if(!V[k])throw Error(b+': Platzhalter '+k);return V[k]()});
 return{b,p,t}}

const bauern=cp=>Math.round(cp/100);
// Schritt 4 in Form Z: der Zug, den der Coach prüft. Ein Fehler, dessen beste Antwort Schach oder Schlagzug ist; von
// allen solchen der mit dem kleinsten Verlust (der verlockendste), bei Gleichstand nach UCI. Verlust gegen den besten
// Zug, in Klasse chance gegen den zweitbesten (der Abstand zum besten ist die verpasste Chance aus Schritt 3).
export function kandidat(A){const r=rang(A.wert),ref=r[A.k=='chance'?1:0]?.[1][0];if(ref==null)return null;
 const L=[];for(const [u,v] of r){const x=zug(A.fen,u);if(!x||v.length<2||ref-v[0]<K.FEHLER_CP)continue;const y=zug(x.after,v[1]);
  if(y&&(y.captured||/[+#]/.test(y.san)))L.push({uci:u,antwort:uci(y),verlust:ref-v[0],wert:v[0]})}
 L.sort((a,b)=>a.verlust-b.verlust||a.uci.localeCompare(b.uci));return L[0]||null}

// Die Folge zu einer Aufgabe a mit Wert wert (Form Z)
export function folge(a,wert){const A=aufgabe(a,wert),S=A.schritte,s1=S[1],f=A.fen,B=[];
 const bild=(s,fen,saetze,pfeile=[],zug)=>B.push({s,fen,...(zug?{zug}:{}),pfeile,saetze:saetze.map(([b,p])=>satz(b,p||{},fen))});
 // 0 Einstieg: Stellung vor seinem Zug, der Zug als Pfeil
 const z=s1.zug,e0=[['start'],['er_spielt',{zug:z.uci}]];if(z.geschlagen)e0.push(['er_schlaegt',{dein:z.geschlagen.feld}]);
 bild(0,a.fen,e0,[z.von+z.nach+'r']);
 // 1 Verändert: das Brett spielt seinen Zug
 const e1=[['f1']],p1=[];if(z.schach)e1.push(['er_schach']);
 if(s1.greift.length){e1.push(['greift',{sein:z.nach,ziele:s1.greift}]);p1.push(...s1.greift.map(s=>z.nach+s+'r'))}
 const off={};for(const o of s1.offen)(off[o.von]||=[]).push(o.auf);
 for(const [von,ziele] of Object.entries(off)){e1.push(['offen',{sein:von,ziele}]);p1.push(...ziele.map(s=>von+s+'r'))}
 for(const x of s1.fesselt){e1.push(['fesselt',{sein:x.von,dein:x.auf,hinter:x.hinter}]);p1.push(x.von+x.hinter+'r')}
 const c=new Chess(f);for(const s of s1.ungedeckt.filter(s=>s1.felder.includes(s))){e1.push(['ungedeckt',{sein:s}],['du_greifst',{sein:s}]);p1.push(...c.attackers(s,A.ich).map(v=>v+s))}
 if(e1.length==1||e1.length==2&&z.schach)e1.push(['nichts_neu']);
 bild(1,f,e1,[...new Set(p1)],z.uci);
 // 2 Droht
 const d=S[2],e2=[['f2']];let p2=[];
 if(d.schach){e2.push(['im_schach'],['schach_abwehren']);p2=d.zuege.map(u=>u+'r')}
 else if(d.droht){const u=d.zuege[0],x=zug(freiFen(f),u);e2.push(['droht',{zug:u}]);if(x.captured)e2.push(['droht_schlag',{dein:x.to}]);
  if(x.san.endsWith('#'))e2.push(['droht_matt']);else if(x.san.endsWith('+'))e2.push(['droht_schach']);
  e2.push(d.kosten>=K.MATT_CP?['kosten_matt']:['kosten',{n:bauern(d.kosten)}]);p2=[u+'r']}
 else e2.push(['nichts_droht']);
 bild(2,f,e2,p2);
 // 3 Kann ich
 const L=S[3].liste,ch=S[3].chance,e3=[['f3']],r=rang(wert);
 e3.push(!L.length?['liste_keine']:L.length==1?['liste_eins',{zuege:[L[0].uci]}]:L.length<=6?['liste',{n:L.length,zuege:L.map(m=>m.uci)}]:['liste_viele',{n:L.length}]);
 if(ch){e3.push(ch.art=='drohung'?['chance_still',{zug:ch.uci}]:['chance',{zug:ch.uci}]);
  e3.push(r[1][1][0]<=-K.MATT_CP?['vorsprung_matt']:['vorsprung',{n:bauern(r[0][1][0]-r[1][1][0])}]);
  if(ch.art=='drohung')e3.push(wert.st>=K.MATT_CP?['still_matt']:['still_droht',{n:bauern(wert.st)}])}
 else if(L.length){const z=u=>wert.z[u][0],ruhig=r.filter(([u])=>!L.some(m=>m.uci==u));
  // ohne Chance: sind Schachs oder Schlagzüge (etwa Zurückschlagen) deutlich besser als jeder ruhige Zug, sag welche
  if(ruhig.length){const top=ruhig[0][1][0],gut=L.filter(m=>z(m.uci)-top>=K.CHANCE_ABSTAND).map(m=>m.uci);
   e3.push(!gut.length?['keine_chance']:[gut.length==1?'besser_als_ruhig_eins':'besser_als_ruhig',{zuege:gut}])}}
 bild(3,f,e3,ch?[ch.uci]:[]);
 // 4 Kontrolle: der geprüfte Zug, das Brett spielt ihn, seine Antwort, zurück und der beste Zug
 const k=kandidat(A),best=r[0][0],sicher=new Chess(zug(f,best).after).moves({verbose:true}).some(m=>m.captured||/[+#]/.test(m.san))?'sicher':'sicher_nichts';
 if(k){bild(4,f,[['f4'],['angenommen',{zug:k.uci}]],[k.uci]);const x=zug(f,k.uci),y=zug(x.after,k.antwort),e4=[['antwort',{zug:k.antwort}]];
  if(y.captured)e4.push(['antwort_schlag',{dein:y.flags.includes('e')?y.to[0]+y.from[1]:y.to}]);
  if(y.san.endsWith('#'))e4.push(['antwort_matt']);else if(y.san.endsWith('+'))e4.push(['antwort_schach']);
  e4.push(k.wert<=-K.MATT_CP?['verlust_matt']:['verlust',{n:bauern(k.verlust)}]);
  bild(4,x.after,e4,[k.antwort+'r'],k.uci);bild(4,f,[['zurueck'],['besser',{zug:best}],[sicher]],[best])}
 else bild(4,f,[['f4'],['spiel',{zug:best}],[sicher]],[best]);
 return{id:a.id,k:a.k,bilder:B}}

// ---------- Stufen, Bestehen, Kompetenzen (BS.4)
// Stufe 1 Form G mit allen vier Fragen, Stufe 2 Form G nur mit Schritt 2 und 4, Stufe 3 Form F mit Uhr.
export const STUFEN=[{n:1,form:'G',schritte:[1,2,3,4]},{n:2,form:'G',schritte:[2,4]},{n:3,form:'F',schritte:[],uhr:K.UHR_S}];
// Schritt -> Kompetenz aus kompetenz.js: Schritt 1 und 2 sehen auf den Gegner (drohung), Schritt 3 und 4 sind die
// Kontrolle vor dem eigenen Zug (sicherheit). Begründung in docs/blickschule.md.
export const SCHRITT_KOMPETENZ={1:'drohung',2:'drohung',3:'sicherheit',4:'sicherheit'};

// Wertung einer Aufgabe A (aus aufgabe()) auf Stufe s. Form G: antworten {1,2,3,4} wie bei werte(); gelöst, wenn jeder
// Schritt der Stufe richtig ist. Form F: antworten {zug}, sek Sekunden bis zum Zug; gelöst, wenn der Zug kein Fehler ist
// und höchstens UHR_S dauert. Ergebnis {id, k, s, richtig, schritte:{n:richtig}} bzw. {id, k, s, richtig, zug, verlust,
// fehler, schritt (fehlerSchritt), sek}; null, wenn eine Antwort nicht wertbar ist.
export function loese(A,s,antworten={},sek=null){const st=STUFEN[s-1];if(!st)return null;const o={id:A.id,k:A.k,s};
 if(st.form=='F'){const k=kontrolle(A.fen,A.wert,antworten.zug);if(!k||k.fehler==null)return null;
  return{...o,richtig:!k.fehler&&sek!=null&&sek<=st.uhr,zug:k.uci,verlust:k.verlust,fehler:k.fehler,schritt:fehlerSchritt(A,k.uci),sek}}
 const schritte={};for(const n of st.schritte){const w=werte(A,n,antworten[n]);if(!w)return null;schritte[n]=w.richtig}
 return{...o,richtig:Object.values(schritte).every(Boolean),schritte}}

// Bestehen einer Stufe aus ihren Ergebnissen in zeitlicher Folge: je Aufgabe zählt nur der erste Versuch (kein Auswendig-
// lernen), je Klasse die letzten FENSTER davon. Bestanden, wenn jede Klasse mindestens MIN_JE_KLASSE hat und davon
// mindestens den Anteil AUFSTIEG richtig. Ergebnis {bestanden, je:{k:{n, richtig, quote}}}.
export function bestehen(ergebnisse){const erst=new Map;for(const e of ergebnisse)if(e&&!erst.has(e.id))erst.set(e.id,e);
 const je={};for(const k of KLASSEN){const L=[...erst.values()].filter(e=>e.k==k).slice(-K.FENSTER),r=L.filter(e=>e.richtig).length;
  je[k]={n:L.length,richtig:r,quote:L.length?r/L.length:null}}
 return{bestanden:KLASSEN.every(k=>je[k].n>=K.MIN_JE_KLASSE&&je[k].quote>=K.AUFSTIEG),je}}

// Aktuelle Stufe aus allen Ergebnissen (Feld s): die erste nicht bestandene; fertig, wenn alle bestanden sind.
export function stufe(ergebnisse){for(const st of STUFEN)if(!bestehen(ergebnisse.filter(e=>e?.s==st.n)).bestanden)return{stufe:st.n,fertig:false};
 return{stufe:STUFEN.length,fertig:true}}

// Antworten für den Übungskanal von kompetenz.js ({t, id, y, o, kp}), je Kompetenz höchstens eine je Aufgabe (uebung()
// zählt nur die erste Begegnung mit einer id). Form G: Kompetenz der gestellten Schritte, richtig, wenn alle ihre Schritte
// richtig sind. Form F: ein Fehler zählt bei der Kompetenz des Schritts, der ihn gefunden hätte; ein Zug ohne Fehler bei
// drohung in Klasse drohung, sonst bei sicherheit. Die Uhr zählt nur für das Bestehen, nicht für die Kompetenz.
export function kompetenzAntworten(e,t){if(!e)return[];const o={};
 if(e.schritte)for(const [n,r] of Object.entries(e.schritte)){const kp=SCHRITT_KOMPETENZ[n];o[kp]=(o[kp]??true)&&r}
 else o[e.fehler?SCHRITT_KOMPETENZ[e.schritt]:e.k=='drohung'?'drohung':'sicherheit']=!e.fehler;
 return Object.entries(o).map(([kp,r])=>({t,id:'bs:'+e.id+':'+kp,y:'blick',o:r?1:0,kp}))}
