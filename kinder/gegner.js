// Gegner für Kinder und Einsteiger (KG.1). Spielt wie ein Kind: sieht einfache Schläge, übersieht Deckungen,
// zieht Figuren heraus, greift gern an. Acht Stärken; bis Stärke 5 ohne Engine, darüber mit `rechne`.
// Reines Modul: kein DOM, kein Speicher, keine Engine. Aufbau und Messung: docs/kinder-gegner.md.
import {Chess} from '../chess.js';

const WERT={p:1,n:3,b:3,r:5,q:9,k:100};
// Wahrnehmung je Stärke (1..5): schlag = sieht einen möglichen Schlag, deckung = prüft, ob das Zielfeld gedeckt ist,
// haengen = prüft, ob danach eine andere eigene Figur hängt, matt = sieht eigenes Matt in einem Zug,
// abwehr = prüft, ob der Gegner danach in einem Zug mattsetzt, tau = Streuung in Bauern.
// Vorlieben: rochade, schach, angriff, raus (Leichtfigur von der Grundreihe), dame (Dame früh heraus), endspiel (König einengen),
// mitte (Figuren zur Mitte statt an den Rand, Mittelbauern; wächst mit der Stärke).
const KIND=[null,
 {schlag:.35,deckung:0,  haengen:0,  matt:.2, abwehr:0,  tau:3.5,rochade:0,  schach:.6, angriff:.2, raus:.3,dame:.5,endspiel:0,  mitte:0},
 {schlag:.75,deckung:.15,haengen:.1, matt:.7, abwehr:.1, tau:1.3,rochade:.4, schach:.5, angriff:.25,raus:.4,dame:.4,endspiel:.9, mitte:.2},
 {schlag:.9, deckung:.55,haengen:.55,matt:.85,abwehr:.35,tau:.8, rochade:4,  schach:.4, angriff:.3, raus:.5,dame:.2,endspiel:1.1,mitte:.4},
 {schlag:1,  deckung:.8, haengen:.8, matt:.95,abwehr:.7, tau:.5, rochade:3,  schach:.3, angriff:.3, raus:.5,dame:.1,endspiel:1.3,mitte:.6},
 {schlag:1,  deckung:.92,haengen:.92,matt:1,  abwehr:.85,tau:.4, rochade:3,  schach:.25,angriff:.3, raus:.4,dame:0, endspiel:1.4,mitte:.8}];
// Ab Stärke 6: Kandidaten der Engine (MultiPV), daraus wählt er mit Streuung tau (Bauern), höchstens verlust (cp)
// unter dem besten; mit Wahrscheinlichkeit fehler zieht er wie ein Kind der Stärke 5.
const ENGINE=[null,null,null,null,null,null,
 {multi:6,depth:2,tau:.9,verlust:400,fehler:.45},
 {multi:6,depth:3,tau:.7,verlust:300,fehler:.3},
 {multi:5,depth:5,tau:.5,verlust:220,fehler:.18}];
export const STAERKEN=8;

// Reproduzierbarer Zufall für Tests und das Turnier der Stärken.
export function zufall(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

// --- Brett als 8×8 (Zeile 0 = 8. Reihe), Angreifer und Abtausch ---
const IN=(r,f)=>r>=0&&r<8&&f>=0&&f<8,SPR=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],
 GER=[[1,0],[-1,0],[0,1],[0,-1]],DIA=[[1,1],[1,-1],[-1,1],[-1,-1]],FELD=(r,f)=>'abcdefgh'[f]+(8-r);
function angreifer(B,r,f,farbe){const a=[],dr=farbe=='w'?1:-1;
 for(const df of[-1,1]){const p=IN(r+dr,f+df)&&B[r+dr][f+df];if(p&&p.color==farbe&&p.type=='p')a.push([r+dr,f+df,1])}
 for(const[x,y]of SPR){const p=IN(r+x,f+y)&&B[r+x][f+y];if(p&&p.color==farbe&&p.type=='n')a.push([r+x,f+y,3])}
 for(const[x,y]of[...GER,...DIA]){const gerade=!x||!y;let i=r+x,j=f+y;
  while(IN(i,j)){const p=B[i][j];if(p){if(p.color==farbe&&(p.type=='q'||p.type==(gerade?'r':'b')))a.push([i,j,WERT[p.type]]);break}i+=x;j+=y}}
 for(const[x,y]of[...GER,...DIA]){const p=IN(r+x,f+y)&&B[r+x][f+y];if(p&&p.color==farbe&&p.type=='k')a.push([r+x,f+y,100])}
 return a}
// Was gewinnt `farbe`, wenn sie auf (r,f) schlägt und beide Seiten immer mit der billigsten Figur zurückschlagen?
// Abbrechen darf jede Seite (darum max mit 0). Röntgen über Figuren dahinter, weil das Brett mitläuft.
function abtausch(B,r,f,farbe){const ziel=B[r][f];if(!ziel)return 0;const S=B.map(z=>z.slice()),gewinn=[];let am=farbe,opfer=WERT[ziel.type],n=0;
 for(;;){const a=angreifer(S,r,f,am);if(!a.length)break;a.sort((x,y)=>x[2]-y[2]);const[i,j,v]=a[0];
  if(v==100&&angreifer(S,r,f,am=='w'?'b':'w').length)break;
  gewinn[n]=opfer-(n?gewinn[n-1]:0);opfer=v;S[r][f]=S[i][j];S[i][j]=null;am=am=='w'?'b':'w';n++}
 while(--n>0)gewinn[n-1]=-Math.max(-gewinn[n-1],gewinn[n]);return Math.max(0,gewinn[0]||0)}
// Höchster Gewinn des Gegners durch einen Schlag auf eine Figur von `farbe` (ohne König); getrennt nach Feld `nur`.
function haengt(B,farbe,nur){const g=farbe=='w'?'b':'w';let ziel=0,rest=0;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=B[r][f];if(!p||p.color!=farbe||p.type=='k')continue;const v=abtausch(B,r,f,g);
  if(FELD(r,f)==nur)ziel=Math.max(ziel,v);else rest=Math.max(rest,v)}
 return{ziel,rest,alle:Math.max(ziel,rest)}}
const material=(B,farbe)=>{let s=0;for(const z of B)for(const p of z)if(p&&p.type!='k')s+=p.color==farbe?WERT[p.type]:-WERT[p.type];return s};

// Jeder legale Zug mit dem, was er am Brett wirklich bedeutet (eine Halbzugtiefe plus Abtausch auf jedem Feld).
// netto = geschlagenes Material minus das, was der Gegner danach am billigsten gewinnt.
export function einschaetzen(fen){const c=new Chess(fen),wir=c.turn(),sie=wir=='w'?'b':'w',vorher=c.board(),
 stand=material(vorher,wir),zugNr=+fen.split(' ')[5]||1,liste=[];
 for(const m of c.moves({verbose:true})){c.move(m);const B=c.board(),h=haengt(B,wir,m.to),
  gewinn=(m.captured?WERT[m.captured]:0)+(m.promotion?WERT[m.promotion]-1:0),[r,f]=[8-+m.to[1],'abcdefgh'.indexOf(m.to[0])];
  let angriff=0;if(m.piece!='k')for(let i=0;i<8;i++)for(let j=0;j<8;j++){const p=B[i][j];if(!p||p.color!=sie||p.type=='p')continue;
   if(angreifer(B,i,j,wir).some(([x,y])=>x==r&&y==f))angriff+=p.type=='k'?0:(WERT[p.type]>WERT[m.piece]||!angreifer(B,i,j,sie).length?1:.4)}
  let flucht=0,naehe=0,rand=0;if(stand+gewinn>=3){const k=koenig(B,sie),u=koenig(B,wir);
   for(const[x,y]of[...GER,...DIA]){const i=k[0]+x,j=k[1]+y;if(IN(i,j)&&!(B[i][j]?.color==sie)&&!angreifer(B,i,j,wir).length)flucht++}
   naehe=Math.max(Math.abs(k[0]-u[0]),Math.abs(k[1]-u[1]));rand=Math.min(k[0],7-k[0],k[1],7-k[1])}
  liste.push({uci:m.from+m.to+(m.promotion||''),san:m.san,figur:m.piece,von:m.from,nach:m.to,flags:m.flags,gewinn,
   verlustZiel:h.ziel,verlustRest:h.rest,netto:gewinn-h.alle,schach:c.inCheck(),matt:c.isCheckmate(),patt:c.isStalemate(),
   angriff,flucht,naehe,rand,vorne:stand+gewinn,zugNr,farbe:wir});
  c.undo()}
 const best=Math.max(...liste.map(x=>x.netto));for(const x of liste)x.geschenkt=x.netto<=-2&&best-x.netto>=2;
 return liste}
// Zwei Halbzüge: was kostet der Zug x, wenn der Gegner die beste Antwort findet (Gabel, Fesselung, Abzug, Matt)?
// Nach seiner Antwort rettet man eine hängende Figur oder schlägt zurück. Im Schach werden die eigenen Antworten
// ausgerechnet (es sind wenige), denn oft bleibt nur ein Zug, der etwas kostet.
// Für die Geschwindigkeit mit den inneren Zuglisten von chess.js (_moves, _makeMove, _undoMove; die Datei liegt fest im
// Repository): moves({verbose:true}) baut für jeden Zug zwei FEN und wäre hier zwanzigmal langsamer.
const nimmt=m=>(m.captured?WERT[m.captured]:0)+(m.promotion?WERT[m.promotion]-1:0);
function tiefNetto(fen,x){const c=new Chess(fen),wir=c.turn(),sie=wir=='w'?'b':'w';c.move({from:x.uci.slice(0,2),to:x.uci.slice(2,4),promotion:x.uci[4]});
 let schlimmst=-Infinity;for(const r of c._moves()){c._makeMove(r);let wert;const genommen=nimmt(r);
  if(c.inCheck()){const antworten=c._moves();if(!antworten.length)wert=100;
   else{let best=-Infinity;for(const q of antworten){c._makeMove(q);best=Math.max(best,nimmt(q)-haengt(c.board(),wir).alle);c._undoMove()}
    wert=genommen-best}}
  else{const B=c.board(),h=[];let zurueck=0;
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){const p=B[i][j];if(!p||p.type=='k')continue;
    if(p.color==wir){const v=abtausch(B,i,j,sie);if(v>0)h.push(v)}else zurueck=Math.max(zurueck,abtausch(B,i,j,wir))}
   h.sort((a,b)=>b-a);const h0=h[0]||0,h1=h[1]||0;
   wert=genommen+Math.min(h1,h0-zurueck)}
  c._undoMove();if(wert>schlimmst)schlimmst=wert}
 return x.gewinn-Math.max(0,schlimmst==-Infinity?0:schlimmst)}
// Was ein Zug nach einem oder zwei Halbzügen kostet (das Schlimmere von beiden).
const wert=(fen,x)=>Math.min(x.netto,x.tief??=tiefNetto(fen,x));
// Geschenk = kostet mindestens zwei Einheiten, und ein anderer Zug kostet zwei weniger. Erst schnell gegen das beste
// netto nach einem Halbzug (eine obere Schranke); nur wenn das „Geschenk“ sagt, gegen den besten Wert aller Züge.
function geschenk(fen,liste,x){const v=wert(fen,x),schnell=Math.max(...liste.map(y=>y.netto));
 if(!(v<=-2&&schnell-v>=2))return false;return Math.max(...liste.map(y=>wert(fen,y)))-v>=2}
// geschenkt(fen, uci): verschenkt dieser Zug vermeidbar mindestens eine Leichtfigur? (Für Tests und das Turnier.)
export function geschenkt(fen,uci){const l=einschaetzen(fen),x=l.find(y=>y.uci==uci);return!!x&&geschenk(fen,l,x)}
function koenig(B,farbe){for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=B[r][f];if(p&&p.type=='k'&&p.color==farbe)return[r,f]}return[0,0]}
function gegnerMatt(fen,uci){const c=new Chess(fen);c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]});
 for(const m of c._moves()){c._makeMove(m);const t=c.inCheck()&&!c._moves().length;c._undoMove();if(t)return true}return false}
const MITTE=q=>(7-Math.abs('abcdefgh'.indexOf(q[0])-3.5)*2-Math.abs(+q[1]-4.5)*2)/7;
const gumbel=rng=>-Math.log(-Math.log(Math.max(1e-12,Math.min(1-1e-12,rng()))));

// Wie ein Kind der Stärke s den Zug sieht (ohne Streuung).
function gefuehl(x,P,sieht){let s=0;
 if(x.gewinn&&sieht.schlag(x))s+=x.gewinn;
 if(sieht.deckung)s-=x.verlustZiel;if(sieht.haengen)s-=x.verlustRest;
 if(x.matt&&sieht.matt)s+=50;
 if(x.patt&&x.vorne>=2&&(sieht.matt||sieht.deckung))s-=20;
 if(x.schach)s+=P.schach;s+=P.angriff*x.angriff;
 const grund=x.farbe=='w'?'1':'8',frueh=x.zugNr<=12;
 if(x.flags.includes('k')||x.flags.includes('q'))s+=P.rochade;
 else if(x.figur=='k'&&frueh)s-=.6+P.rochade*.3;
 if(frueh&&(x.figur=='n'||x.figur=='b')&&x.von[1]==grund)s+=P.raus;
 if(frueh&&x.figur=='q')s+=P.dame;
 if(frueh&&x.figur=='p'&&'de'.includes(x.von[0])&&'27'.includes(x.von[1]))s+=.3+P.mitte*.5;
 if(frueh&&'nbq'.includes(x.figur))s+=P.mitte*(MITTE(x.nach)-MITTE(x.von));
 if(frueh&&(x.figur=='r'||x.figur=='p'&&'ah'.includes(x.von[0])))s-=P.mitte*.4;
 // Mit klarem Vorsprung den König einengen: wenig Fluchtfelder, an den Rand, den eigenen König heranführen.
 if(x.vorne>=3&&P.endspiel)s+=P.endspiel*((8-x.flucht)/2-x.rand*.4+(x.schach?.3:0)-x.naehe*.15);
 if(!frueh&&x.figur=='p'&&P.endspiel)s+=P.endspiel*.8*((x.farbe=='w'?+x.nach[1]:9-+x.nach[1])/8)**3;
 return s}

// Geschenkt = mindestens eine Leichtfigur netto verloren, obwohl es vermeidbar war: nach dem Abtausch (einschaetzen)
// oder nach der besten Antwort des Gegners (tiefNetto); vermeidbar heißt, ein anderer Zug kostet zwei Einheiten weniger.
// Nie mehr als ein Geschenk in vier eigenen Zügen: das Gedächtnis gehört zur Partie und wird vom Aufrufer mitgegeben.
// Fehlt es, verschenkt der Gegner gar nichts Vermeidbares.
function darfSchenken(g){if(!g)return false;const n=g.zuege||0;return!(g.geschenkt||[]).some(i=>i>n-4)}
function merken(g,fen,liste,x){if(!g)return;g.zuege=(g.zuege||0)+1;g.geschenkt=(g.geschenkt||[]).filter(i=>i>g.zuege-5);
 if(geschenk(fen,liste,x))g.geschenkt.push(g.zuege)}
// Erster Zug der Reihe, der kein Geschenk ist; null, wenn es in der Reihe keinen gibt.
function ohneGeschenk(fen,reihe,liste,pruefe=()=>true){for(const x of reihe)if(pruefe(x)&&!geschenk(fen,liste,x))return x;return null}

function kindZug(fen,s,rng,liste,g){const P=KIND[s];
 const sieht={schlag:()=>rng()<P.schlag,deckung:rng()<P.deckung,haengen:rng()<P.haengen,matt:rng()<P.matt,abwehr:rng()<P.abwehr};
 // Mit großem Vorsprung (ab fünf Bauern) wird auch ein Kind ruhiger und streut weniger.
 const tau=P.tau*(liste[0].vorne-liste[0].gewinn>=5?.4:1),
  reihe=liste.map(x=>({x,w:gefuehl(x,P,sieht)+tau*gumbel(rng)})).sort((a,b)=>b.w-a.w).map(v=>v.x),
  sicher=x=>!sieht.abwehr||!gegnerMatt(fen,x.uci);
 if(!darfSchenken(g))return ohneGeschenk(fen,reihe,liste,sicher)||ohneGeschenk(fen,reihe,liste);
 return reihe.slice(0,6).find(sicher)||reihe[0]}

// zug(fen, {staerke 1..8, rng, rechne, gedaechtnis}) → UCI. Bis Stärke 5 sofort (ohne Engine), ab 6 mit rechne ein
// Promise auf UCI. rechne(fen, {multi, depth}) liefert wie analyse() in engine.js [{cp, pv:[uci…]}] aus Sicht des Ziehenden.
// Fehlt rechne, zieht Stärke 6 bis 8 wie ein starkes Kind (Stärke 5, ohne Streuung). Immer mit await aufrufen.
export function zug(fen,{staerke=3,rng=Math.random,rechne,gedaechtnis}={}){
 const s=Math.max(1,Math.min(STAERKEN,Math.round(staerke)||1)),liste=einschaetzen(fen);if(!liste.length)return null;
 if(s<=5||!rechne){const x=kindZug(fen,Math.min(s,5),rng,liste,gedaechtnis);merken(gedaechtnis,fen,liste,x);return x.uci}
 const E=ENGINE[s],nach=new Map(liste.map(x=>[x.uci,x])),wurf=rng();
 return Promise.resolve(rechne(fen,{multi:E.multi,depth:E.depth})).then(a=>{
  const kand=(a||[]).filter(v=>v?.pv?.[0]&&nach.has(v.pv[0])).sort((p,q)=>q.cp-p.cp);let x;
  if(!kand.length||wurf<E.fehler)x=kindZug(fen,5,rng,liste,gedaechtnis);
  else{const best=kand[0].cp,
    w=kand.filter(v=>v.cp>=best-E.verlust).map(v=>({x:nach.get(v.pv[0]),w:v.cp/100+.3*gefuehl(nach.get(v.pv[0]),KIND[5],{schlag:()=>false})+E.tau*gumbel(rng)}))
     .sort((p,q)=>q.w-p.w).map(v=>v.x);
   // Ist gerade kein Geschenk erlaubt und verlieren alle Kandidaten der Engine eine Figur (nach einem oder zwei
   // Halbzügen; echte Opfer eingeschlossen), zieht er wie ein starkes Kind, das die Regel einhält.
   x=darfSchenken(gedaechtnis)?w[0]:ohneGeschenk(fen,w,liste);
   if(!x)x=kindZug(fen,5,rng,liste,gedaechtnis)}
  merken(gedaechtnis,fen,liste,x);return x.uci})}

// anpassen(staerke, ergebnis) → Stärke. ergebnis aus Sicht des Kindes: 'sieg' | 'remis' | 'niederlage' (oder 1, 0.5, 0).
// Zwei Siege nacheinander: eine Stufe stärker; zwei Niederlagen nacheinander: eine Stufe schwächer. Den ersten Sieg
// (die erste Niederlage) trägt die Stärke selbst als +0,25 (−0,25) mit, darum genügt es, das Ergebnis jeder Partie
// zurückzugeben; zug und die Anzeige runden. Statt eines Ergebnisses geht auch die Liste seit der letzten Änderung.
const PUNKT=x=>x===1||x=='sieg'?1:x===0||x=='niederlage'?0:.5;
export function anpassen(staerke,ergebnis){const roh=+staerke||1,s=Math.max(1,Math.min(STAERKEN,Math.round(roh)));
 if(Array.isArray(ergebnis)){const e=ergebnis.map(PUNKT).slice(-2);
  return e.length==2&&e[0]==e[1]&&e[0]!=.5?Math.max(1,Math.min(STAERKEN,s+(e[0]?1:-1))):s}
 const e=PUNKT(ergebnis),offen=roh-s;
 if(e==1)return offen>0||s==STAERKEN?Math.min(STAERKEN,s+(offen>0)):s+.25;
 if(e==0)return offen<0||s==1?Math.max(1,s-(offen<0)):s-.25;
 return s}

// --- Warnung vor groben Fehlern des Kindes (KG.2) ---
// warnung(fen, uci, {gedaechtnis}) → null oder {art:'matt'|'dame'|'figur', felder, text:{k8, k5}}. Gewarnt wird nur, wenn
// der Zug vermeidbar etwas Großes kostet, und nur nach einem Halbzug (keine Gabeln, Fesselungen, Abzüge):
// - matt: danach setzt der Gegner in einem Zug matt, ein anderer Zug verhindert es;
// - dame / figur: danach gewinnt der Gegner durch einen legalen Schlag mindestens zwei Einheiten an Dame, Turm, Läufer
//   oder Springer (Bauern nicht), der Zug kostet netto mindestens zwei, und ein anderer Zug ohne Matt kostet zwei weniger.
//   Kein Schlag zählt, nach dem das Kind selbst in einem Zug mattsetzt (Falle).
// Der Text nennt den Grund (ungedeckt, kleinere Figur kann schlagen, sonst „nicht sicher“), nie den besseren Zug,
// und keine Felder: die zeigt `felder` am Brett (gefährdete Figur und Angreifer, beim Matt Mattfeld und König).
// Gedächtnis je Partie und Seite: höchstens drei Warnungen; dieselbe Frage (gleiche Stellung, gleicher Zug) bekommt
// dieselbe Antwort und zählt nicht neu. Ohne Gedächtnis wird ohne Grenze gewarnt.
const NAME={n:['Dein Springer','deinen Springer'],b:['Dein Läufer','deinen Läufer'],
 r:['Dein Turm','deinen Turm'],q:['Deine Dame','deine Dame']};
const ANGREIFER={1:'Ein Bauer',3:'Eine kleinere Figur',5:'Ein Turm'};
export function warnText(art,typ,grund,billig){if(art=='matt')return{k8:'Achtung! Dann kann dich dein Gegner sofort mattsetzen.',k5:'Halt! Pass auf deinen König auf.'};
 const[nom,akk]=NAME[typ],sie=typ=='q'?'Sie':'Er',k5='Halt! '+nom+' ist in Gefahr.';
 if(grund=='ungedeckt')return{k8:'Achtung! '+nom+' ist nicht gedeckt. '+sie+' kann geschlagen werden.',k5};
 if(grund=='billiger')return{k8:'Achtung! '+ANGREIFER[billig]+' kann '+akk+' schlagen.',k5};
 return{k8:'Achtung! '+nom+' ist nicht sicher. '+sie+' kann verloren gehen.',k5}}
const zieh=(c,u)=>{try{return c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}catch{return null}};
function mattIn1(c){for(const m of c._moves()){c._makeMove(m);const t=c.inCheck()&&!c._moves().length;c._undoMove();if(t)return m}return null}
// Gefährdete Figur nach dem Zug: höchster Verlust durch einen legalen Schlag, der dem Kind kein Matt in einem Zug erlaubt.
function gefahr(c,wir){const sie=wir=='w'?'b':'w',B=c.board(),schlaege=c.moves({verbose:true}).filter(m=>m.captured);let best=null;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=B[r][f];if(!p||p.color!=wir||!NAME[p.type])continue;
  const v=abtausch(B,r,f,sie),feld=FELD(r,f);if(v<2||best&&(v<best.v||v==best.v&&p.type!='q'))continue;
  const echt=schlaege.filter(m=>m.to==feld).some(m=>{c.move(m);const falle=!!mattIn1(c);c.undo();return!falle});
  if(echt)best={v,feld,typ:p.type,r,f}}
 if(!best)return null;
 // Angreifer nur aus legalen Schlägen (keine gefesselten Figuren), die billigste zuerst.
 const a=schlaege.filter(m=>m.to==best.feld).sort((x,y)=>WERT[x.piece]-WERT[y.piece]),billig=WERT[a[0].piece];
 best.grund=!angreifer(B,best.r,best.f,wir).length?'ungedeckt':billig<WERT[best.typ]?'billiger':'unsicher';
 best.billig=billig>=5?5:billig>=3?3:1;best.angreifer=[...new Set(a.map(m=>m.from))];return best}
export function warnung(fen,uci,{gedaechtnis:g}={}){const schluessel=fen+' '+uci;
 if(g?.letzte?.schluessel==schluessel)return g.letzte.w;if(g&&(g.warnungen||0)>=3)return null;
 const w=pruefeWarnung(fen,uci);if(w&&g){g.warnungen=(g.warnungen||0)+1;g.letzte={schluessel,w}}return w}
function pruefeWarnung(fen,uci){let c;try{c=new Chess(fen)}catch{return null}const wir=c.turn();
 if(!uci||!zieh(c,uci)||c.isCheckmate())return null;
 const liste=einschaetzen(fen),x=liste.find(y=>y.uci==uci);if(!x||liste.length<2)return null;
 const andere=liste.filter(y=>y.uci!=uci),k=koenig(c.board(),wir),
  matt=c.moves({verbose:true}).find(m=>{c.move(m);const t=c.isCheckmate();c.undo();return t});
 if(matt)return andere.some(y=>!gegnerMatt(fen,y.uci))?{art:'matt',felder:[matt.to,FELD(k[0],k[1])],text:warnText('matt')}:null;
 if(x.netto>-2)return null;const h=gefahr(c,wir);
 if(!h||!andere.some(y=>y.netto>=x.netto+2&&!gegnerMatt(fen,y.uci)))return null;
 return{art:h.typ=='q'?'dame':'figur',felder:[h.feld,...h.angreifer],text:warnText('',h.typ,h.grund,h.billig)}}
