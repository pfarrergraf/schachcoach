// Abspieler der Meisterkurse (KU.2). Der Kurs läuft als Film wie „Zeig mir“ (folgen.js: Pfeile, Felder, Zeichen, Leiste, Zurück/Pause/Vor)
// über Ku.bilder(K); an einer Frage hält er an und wartet auf den Zug des Lernenden (ctx.input(seite) → {m} wie in app.js).
// Antwort m: weiter mit dem Antwortbild. ok: Text, dann das Antwortbild. w: Grund, die Widerlegung wird vorgespielt, dann zurück zur Frage.
// Jeder andere Zug: sonst. Nach zwei Fehlversuchen der Tipp h, nach dem dritten die Auflösung (das Antwortbild). Nebenteile laufen mit.
// Jederzeit „Selbst spielen“: ab der Stellung des aktuellen Bilds zieht der Lernende (ctx.input(K.seite)); der Gegner antwortet aus
// K.ueben[].baum[epd], sonst mit ctx.engine(fen) (UCI oder SAN), ohne beides kommt ein Hinweis. „Zurück zum Film“ führt an dieselbe Stelle.
// Während einer offenen Frage bleibt die Bewertungsleiste aus (ctx.wert(null)) und die Notationszeile leer; die Lösung steht erst nach der Antwort.
// Statistik-Schritt: ctx.tafel(Ku.tafel(ctx.stufen, b.stat, {seite}), {seite, ep}) nach dem Satz; nennt der Schritt stufen (b.statStufen), nur diese Zeilen wie im Film (GG.7: passt bei 390×800), fehlen sie alle, die ganze Tafel (Punkte aus Sicht von K.seite), je Stufe 1,5 s mehr Lesezeit; ohne Eintrag oder ohne ctx.tafel nur der Satz.
// Vertiefung (tiefer-Teil): kommt der Film im Fluss an seinem ersten Bild an, fragt er „Ja, zeigen“ / „Nein, weiter“; die Wahl gilt je Teil (KU.9c) und wird über
// ctx.tiefer(nr, wahl) gemerkt, nr = erste Schrittnummer des Teils (Ku.kapitel); ctx.tiefer(nr) liefert die gemerkte Wahl oder null. Nein springt hinter den Teil
// (und hinter folgende schon abgelehnte), meldet den letzten übersprungenen Schritt als gesehen, und Zurück/Vor lassen ihn dann ebenfalls aus. Vor zählt als Fluss;
// Zurück oder ein Link in den Teil spielt ihn ohne Frage.
// Ohne ctx.tiefer keine Frage, die Vertiefung läuft mit.
// In der Pause zusätzlich „Link zu dieser Stelle“ (nur mit ctx.link): ctx.link(nr) mit der Nummer des Schritts, der gerade steht (KU.3).
// Verweis (KU.7b): Ku.verweisAm(K, P, n, ctx.index, ctx.namen) je Bild; beim ersten Auftreten im Teil „Das kennst du aus „…“.“ (SAETZE.kennst), solange das Bild steht
// je Kurs aus dem Index ein Knopf (SAETZE.zumKurs) → ctx.verweis(id, nr) mit der Nummer des Schritts (Rückweg macht die App); ohne Kurs nur der Satz. Ohne ctx.index kein Verweis.
// Musterkurs: am ersten Bild ohne Frage einmal „Dieses Muster kommt in diesen Eröffnungen vor: …“ (KOMMT_IN, Ku.inVerweise(K, ctx.index, ctx.namen) aus K.in),
// solange es steht, je Eröffnung mit Kurs derselbe Knopf → ctx.verweis(id, nr); geplante Eröffnungen ohne Kurs nur im Satz.
// Falle (KU.7b): am ersten Bild des Falle-Teils, das keine Frage ist, einmal je Teil falleSaetze(b.falle, K.seite) vor dem Satz des Bilds (wer stellt sie, gesund oder nicht).
// Übung zwischendurch (GG.7): ist das letzte Bild eines Schritts im Fluss fertig, wartet der Film auf ctx.ueben(nr) (etwa baumUebung unten).
// KV.1 Springen: ctx.springe?({zu, stopp}) meldet die Griffe an (am Ende ctx.springe(null)). zu(nr) springt an den Anfang des Schritts nr (wie ein Link: Frage offen,
// Vertiefung ohne Frage, Pause bleibt), stopp(ziel) beendet den Film mit {fertig:false, ziel}; beides gilt nicht, solange eine Übung (ctx.ueben) läuft (Rückgabe false).
// ctx.ort?(nr) meldet jeden Schritt, der steht, für die Leiste; ort(null), solange eine Übung läuft. Springen verfälscht den Lernstand nicht: Fragen zählen nur beantwortet,
// und ctx.stelle meldet nach einem Sprung nach vorn (hinter den weitesten Schritt, den der Film im Fluss erreicht hat; Anfang: Option bis = gesehen bis, ohne sie ab - 1) nur Schritte bis dorthin, bis ein Sprung zurückführt.
// ctx = {B, say, acts, bar, line, tick, alive, talk, hush, quiet, input, wert?(fen|null), engine?(fen), stelle?(nr), ort?(nr), springe?(griffe), frage?(ergebnis), stufen?, tafel?(zeilen, {seite, ep}), tiefer?(nr, wahl?), link?(nr), index?, namen?, verweis?(id, nr), ueben?(nr)}.
// Liefert {fertig:true, fragen:[{nr, versuche, fehl, tipp, erst, geloest}]} (erst = richtig beim ersten Versuch ohne Tipp; für KU.4), nach stopp {fertig:false, ziel, fragen}.
import {Chess} from './chess.js';import {de} from './explain.js';import * as Ku from './kurse.js';

const FARBE={'!!':'good','!':'good','?!':'trap','?':'trap','??':'trap'};
const san=s=>String(s).replace(/[!?]+$/,'').replace(/[+#]$/,'');
const finde=(o,s)=>Object.entries(o||{}).find(([k])=>san(k)==san(s))?.[1];
export const SAETZE={richtig:'Richtig.',loesung:'Ich zeige dir die Lösung.',sonst:'Das ist nicht der Zug, den ich suche. Schau noch einmal.',tipp:'Tipp',
 selbst:'Ab hier spielst du selbst. Mit „Zurück zum Film“ geht es an derselben Stelle weiter.',
 ohneGegner:'Für diese Stellung kenne ich keinen Gegenzug. Geh zurück zum Film.',
 tiefer:'Jetzt kommt eine Vertiefung für Stufe {stufe}: „{k}“. Willst du sie sehen?',ja:'Ja, zeigen',nein:'Nein, weiter',
 geht:'Geht „{name}“ hier?',gehtZeile:'Geht das hier? {i} von {n}',ja1:'Ja',nein1:'Nein',beenden:'Beenden',
 gehtJa:'Richtig, hier geht es.',gehtDoch:'Doch, hier geht es.',nichtJa:'Richtig, hier geht es nicht.',nichtDoch:'Hier geht es nicht.',fehlt:'Bedingung: {t}',besser:'Besser ist: {z}.',
 spielZug:'Dann spiel den Zug.',stattdessen:'Was spielst du stattdessen?',zugTipp:'Die Figur, die zieht, steht auf {f}.',
 gewonnen:'Matt. Du hast gewonnen.',verloren:'Matt. Diesmal gewinnt der Gegner.',patt:'Patt. Die Partie endet remis.',remis:'Remis. Die Partie ist zu Ende.',
 ueben:'Selbst üben',uebZeile:'Übung {i} von {n}',neu:'Neu beginnen',hoechstens:'Dafür hast du höchstens {n} Züge.',remisZuege:'Halte {n} Züge lang durch.',bewerten:'Ich bewerte die Stellung.',
 ueMatt:'Matt. Geschafft.',ueMattGegner:'Matt. Diesmal gewinnt der Gegner. Versuch es noch einmal.',ueDurch:'Der Bauer ist durch. Geschafft.',ueGehalten:'Gehalten. Geschafft.',
 ueGewinn:'Geschafft. Du stehst auf Gewinn.',ueGewinnNicht:'Die Züge sind um, und du stehst noch nicht auf Gewinn. Versuch es noch einmal.',ueZuegeUm:'Die Züge sind um. Versuch es noch einmal.',
 ueZuEnde:'Die Partie ist zu Ende, aber das Ziel ist nicht erreicht. Versuch es noch einmal.',ueVerloren:'Die Stellung ist jetzt verloren. Versuch es noch einmal.',
 ohneWert:'Ich kann die Stellung gerade nicht bewerten. Versuch es später noch einmal.',kennst:'Das kennst du aus „{t}“.',zumKurs:'Zu „{t}“',
 falleDu:'Achtung, eine Falle: Du stellst sie.',falleGegner:'Achtung, eine Falle: Der Gegner stellt sie dir.',falleW:'Achtung, eine Falle: Weiß stellt sie.',falleS:'Achtung, eine Falle: Schwarz stellt sie.',
 falleGesund:'Die Falle ist gesund: Wer sie stellt, verliert nichts, auch wenn der andere richtig antwortet.',falleUngesund:'Die Falle ist nicht gesund: Wer richtig antwortet, steht danach besser als der, der sie stellt.'};
// Vorlage mit Platzhalter außerhalb von SAETZE, damit tools/stimme.mjs (Spur st) sie nicht roh einsammelt; gefüllt je Musterkurs: KOMMT_IN mit Ku.aufzaehlen(Ku.inVerweise(…))
export const KOMMT_IN='Dieses Muster kommt in diesen Eröffnungen vor: {t}.';
// Kennzeichen einer Falle f = b.falle aus Sicht des Kurses (seite = K.seite; ohne Seite nach Farbe): wer sie stellt, dann gesund oder nicht
export const falleSaetze=(f,seite)=>[seite?(f.fuer==seite?SAETZE.falleDu:SAETZE.falleGegner):f.fuer=='w'?SAETZE.falleW:SAETZE.falleS,f.gesund?SAETZE.falleGesund:SAETZE.falleUngesund];
const UCI=/^[a-h][1-8][a-h][1-8][qrbn]?$/;
const mache=(c,s)=>{try{return typeof s!='string'?null:UCI.test(s)?c.move({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]}):c.move(s.replace(/[!?]+$/,''))}catch{return null}};

export async function spiele(ctx,K,{ab=1,bis=null,warte=ms=>new Promise(r=>setTimeout(r,ms))}={}){const{B,say,acts,bar,line,tick,alive,talk,hush,quiet}=ctx,P=Ku.bilder(K),E=new Map;
 // Einheit = Bilder eines Schritts; Frage und Antwort sind je eine eigene Einheit
 const id=n=>P[n].nr+(P[n].antwort?'a':''),anf=n=>{while(n>0&&id(n-1)==id(n))n--;return n},ende=n=>{while(n<P.length-1&&id(n+1)==id(n))n++;return n};
 let i=P.findIndex(b=>b.nr>=ab),aus=false,weck=()=>{},behalte=false,wunsch=false,gesprungen=ab>1;i=i<0?anf(P.length-1):anf(i);
 const geh=n=>{hush();B.can=null;i=n;gesprungen=true;weck('sprung')},schlaf=ms=>Promise.race([warte(ms),new Promise(r=>weck=r)]);
 // W = Wahl je tiefer-Teil (Schlüssel tn: erste Schrittnummer des Teils); nach „Nein“ gehört der Teil nicht mehr zum Weg; hinter = erstes Bild ab n, das zum Weg gehört
 const W=new Map,kap=Ku.kapitel(K),tn=n=>kap[P[n].teil].nr,weg=n=>!!P[n]?.tiefer&&W.get(tn(n))===false,hinter=n=>{while(n<P.length&&weg(n))n++;return n};
 const zurueck=()=>{let n=anf(Math.max(0,anf(i)-1));while(n>0&&weg(n))n=anf(n-1);geh(weg(n)?anf(i):n)},vor=()=>{if(!P[i])return;let n=i<ende(i)?ende(i):i+1;if(weg(n))n=hinter(n);if(aus&&n<P.length)n=ende(n);geh(n);gesprungen=false};
 let vw=[];const IV=ctx.index?Ku.inVerweise(K,ctx.index,ctx.namen):[],i0=P.findIndex(b=>!b.frage),VG=new Set,vwKnoepfe=()=>ctx.verweis?vw.filter(v=>v.kurs).map(v=>[SAETZE.zumKurs.replace('{t}',v.titel),()=>{if(P[i]){hush();ctx.verweis(v.id,P[i].nr)}}]):[];
 const selbstKnopf=['Selbst spielen',()=>{if(!P[i])return;wunsch=true;geh(i)}];
 const klein=l=>Object.assign(l,{art:'klein'}),knoepfe=()=>acts(klein([['Zurück',zurueck],aus?['Weiter',()=>halte(false),1]:['Pause',()=>halte(true)],['Vor',vor],selbstKnopf,
  ...aus&&ctx.link?[['Link zu dieser Stelle',()=>{if(P[i])ctx.link(P[i].nr)}]]:[],...vwKnoepfe()]));
 // halte: die eine Pause, auch von außen (ctx.pause: App verlassen, Benachrichtigung); an einer Frage und beim Selbstspielen (fest) schweigt nur die Stimme
 let fest=false;const halte=an=>{if(an==aus)return;if(fest)return hush();aus=an;hush();ctx.pausiert?.(an);knoepfe();weck(an?'halt':'sprung')};ctx.pause?.(halte);
 // Stumm oder ohne Clip: Zeit zum Lesen statt Zeit zum Hören
 const lese=(t,nach=1000)=>{const t0=Date.now();return Promise.race([new Promise(r=>weck=r),(async()=>{await quiet();const d=Date.now()-t0;if(d<t.length*25)await warte(Math.max(1800,t.length*62)-d);await warte(nach)})()])};
 const zeig=b=>{B.set(b.fen,{side:K.seite,last:b.last});if(b.a.length)B.arrows(b.a);if(b.m&&b.zug)B.badge(b.last.to,b.m,FARBE[b.m]);if(b.felder.length)B.hint(b.felder);ctx.wert?.(b.frage?null:b.fen)};

 // Selbst spielen ab fen: der Lernende zieht K.seite, der Gegner aus baum oder Engine; endet mit „Zurück zum Film“ (auch nach Matt und Patt)
 async function selbst(fen){const c=new Chess(fen);let weg=false;const warten=()=>new Promise(r=>weck=r);
  hush();talk.replaceChildren();acts([['Zurück zum Film',()=>{weg=true;hush();B.can=null;weck('film')}]]);line('Selbst gespielt');ctx.wert?.(null);
  B.set(c.fen(),{side:K.seite});say(SAETZE.selbst,'stat');
  const gegner=async()=>{const L=(K.ueben||[]).map(u=>u.baum?.[Ku.epd(c.fen())]).find(l=>l?.length);if(L)return L[0];
   if(!ctx.engine)return null;try{return await Promise.race([warten(),ctx.engine(c.fen())])}catch{return null}};
  for(;;){alive();if(weg)return;
   if(c.isGameOver()){say(c.isCheckmate()?(c.turn()==K.seite?SAETZE.verloren:SAETZE.gewonnen):c.isStalemate()?SAETZE.patt:SAETZE.remis,c.isCheckmate()&&c.turn()!=K.seite?'good':'stat');await warten();alive();return}
   let m;if(c.turn()==K.seite){const r=await Promise.race([warten(),Promise.resolve(ctx.input(K.seite)).then(x=>({m:x?.m??null}))]);alive();B.can=null;if(weg||!r?.m)return;m=mache(c,r.m.san)}
   else{const s=await gegner();alive();if(weg)return;m=mache(c,s);if(!m){say(SAETZE.ohneGegner,'stat');await warten();alive();return}}
   if(!m)continue;B.set(c.fen(),{side:K.seite,last:m});tick()}}

 // Frage: 'weiter' (zum Antwortbild) oder 'sprung' (Zurück/Vor/Lösung)
 async function frage(b,n){const F=b.frage,e=E.get(F.nr)||{nr:F.nr,versuche:0,fehl:0,tipp:false,erst:null,geloest:null},neu=e.erst==null;E.set(F.nr,e);let fehl=0;
  const tipp=()=>{if(!F.h)return;e.tipp=true;say(`${SAETZE.tipp}: ${F.h}`,'stat',F.h)};
  const schluss=ok=>{if(neu){e.erst=ok&&!fehl&&!e.tipp;e.geloest=ok;ctx.frage?.({...e})}behalte=true;return'weiter'};
  for(;;){alive();zeig(b);acts(klein([['Zurück',zurueck],F.h&&['Tipp',tipp],selbstKnopf,['Lösung',()=>{if(neu&&e.erst==null){e.erst=false;e.geloest=false;ctx.frage?.({...e})}behalte=true;geh(n+1)}]]));
   const r=await Promise.race([new Promise(r=>weck=r),Promise.resolve(ctx.input(F.seite)).then(x=>({m:x?.m??null}))]);alive();B.can=null;
   if(i!=n||!r?.m)return'sprung';
   if(neu)e.versuche++;const s=r.m.san,ok=finde(F.ok,s),w=finde(F.w,s);
   if(san(s)==san(F.m)){say(SAETZE.richtig,'good');return schluss(true)}
   if(ok){say(ok,'good');if(await lese(ok)=='sprung')return'sprung';return schluss(true)}
   fehl++;if(neu)e.fehl++;
   if(w){const[grund,folge]=[].concat(w);say(grund,'trap');if(await lese(grund,400)=='sprung')return'sprung';
    if(folge){const c=new Chess(r.m.after);for(const z of folge.trim().split(/\s+/)){const m=c.move(z.replace(/[!?]+$/,''));B.set(c.fen(),{side:K.seite,last:m});B.arrows([[m.from,m.to,'#d62b1f']]);tick();if(await schlaf(1100)=='sprung'||i!=n)return'sprung'}
     if(await schlaf(1400)=='sprung'||i!=n)return'sprung'}}
   else{const t=F.sonst||SAETZE.sonst;say(t,'trap');if(await lese(t,400)=='sprung')return'sprung'}
   if(fehl>=3){say(SAETZE.loesung,'stat');return schluss(false)}
   if(fehl==2)tipp()}}

 // GG.7: ctx.ueben(nr), sobald das letzte Bild des Schritts nr im Fluss fertig ist (nicht nach Zurück, Vor oder Sprung); der Film wartet, die Knöpfe gehören solange der Übung
 let ueb=false;const geuebt=async n=>{if(!ctx.ueben||P[i]?.nr==P[n].nr)return;fest=ueb=true;ctx.ort?.(null);await ctx.ueben(P[n].nr);fest=ueb=false;alive();knoepfe()};
 // KV.1: weit = weitester Schritt im Fluss, luecke = nach einem Sprung nach vorn dahinter (dann meldet stelle nichts Neues)
 let weit=bis??ab-1,luecke=!!P[i]&&P[i].nr>weit+1,ziel;
 ctx.springe?.({zu:nr=>{if(ueb||!P.length)return false;let n=P.findIndex(b=>b.nr>=nr);n=anf(n<0?P.length-1:n);luecke=P[n].nr>weit+1;geh(n);return true},
  stopp:z=>{if(ueb)return false;ziel=z;hush();B.can=null;weck('sprung');return true}});
 knoepfe();
 while(i<P.length){alive();if(ziel!==undefined)break;if(wunsch){wunsch=false;fest=true;await selbst(P[i].fen);fest=false;alive();i=anf(i);knoepfe();continue}
  if(ctx.tiefer&&P[i].tiefer&&P[anf(i)].anfang&&!gesprungen){const tk=tn(i);if(!W.has(tk))W.set(tk,(await ctx.tiefer(tk))??null);alive();
   if(W.get(tk)==null){const b=P[i],n=i,t=SAETZE.tiefer.replace('{stufe}',b.stufe??'').replace('{k}',b.k);line(b.k,null);if(!behalte)talk.replaceChildren();behalte=false;say(t,'stat');
    acts(klein([['Zurück',zurueck],[SAETZE.ja,()=>weck('ja'),1],[SAETZE.nein,()=>weck('nein')]]));const r=await new Promise(r=>weck=r);alive();knoepfe();
    if(i!=n||r=='sprung')continue;W.set(tk,r=='ja');ctx.tiefer(tk,r=='ja')}
   if(W.get(tk)===false){const n=hinter(i);if(!luecke){weit=Math.max(weit,P[n-1].nr);ctx.stelle?.(P[n-1].nr)}i=n;continue}}
  gesprungen=false;
  const b=P[i],n=i;zeig(b);if(b.zug)tick();bar((i+1)/P.length);line(b.k,b.frage?null:{history:()=>b.h});ctx.ort?.(b.nr);if(!luecke||b.nr<=weit){weit=Math.max(weit,b.nr);ctx.stelle?.(b.nr)}
  const T0=b.stat&&ctx.tafel?Ku.tafel(ctx.stufen,b.stat,{seite:K.seite}):null,Tw=T0&&b.statStufen?.length?T0.filter(r=>b.statStufen.includes(r.k)):null,T=Tw?.length?Tw:T0,mehr=T?T.length*1500:0;
  const fs=b.falle&&!b.frage&&!VG.has(b.teil+'|falle')?(VG.add(b.teil+'|falle'),falleSaetze(b.falle,K.seite)):[];
  if(b.text||T||fs.length){if(!behalte)talk.replaceChildren();if(b.m&&b.zug)say(`${de(b.zug.san)}${b.m}`,FARBE[b.m],null);for(const t of fs)say(t,'trap');if(b.text)say(b.text);if(T)ctx.tafel(T,{seite:K.seite||b.stat.split(' ')[1],ep:b.stat})}behalte=false;
  const va=ctx.index&&!b.frage?Ku.verweisAm(K,P,n,ctx.index,ctx.namen):[],vi=IV.length&&!b.frage&&id(n)==id(i0)?IV.filter(x=>!va.some(y=>y.id==x.id)):[],v=[...va,...vi];if(v.map(x=>x.id).join()!=vw.map(x=>x.id).join()){vw=v;knoepfe()}
  let vt=fs.map(t=>' '+t).join('');for(const x of va)if(!VG.has(b.teil+'|'+x.id)){VG.add(b.teil+'|'+x.id);const t=SAETZE.kennst.replace('{t}',x.titel);vt+=' '+t;say(t,'stat')}
  if(vi.length&&!VG.has('|in')){VG.add('|in');const t=KOMMT_IN.replace('{t}',Ku.aufzaehlen(vi.map(x=>x.titel)));vt+=' '+t;say(t,'stat')}
  if(b.frage){fest=true;const w=await frage(b,n);fest=false;if(w=='weiter'&&i==n){i++;await geuebt(n)}knoepfe();continue}
  let w=await(b.text||vt?lese(b.text+vt,(b.antwort?2500:1000)+mehr):Promise.race([new Promise(r=>weck=r),warte(1300+mehr)]));alive();
  while(w!='sprung'&&aus){w=await new Promise(r=>weck=r);alive()}
  if(w!='sprung'&&i==n){i++;await geuebt(n)}}
 hush();ctx.pause?.(null);ctx.springe?.(null);return ziel!==undefined?{fertig:false,ziel,fragen:[...E.values()]}:{fertig:true,fragen:[...E.values()]}}

// Übung „Geht das hier?“ eines Musterkurses M (KU.7b) über L = Ku.mischung(M, n, zufall, vorn). Je Stelle erst Ja/Nein (das Brett nimmt noch keinen Zug),
// dann der Zug: bei geht der Schlüsselzug m, bei gehtNicht der bessere Zug besser (fehlt er, endet die Stelle nach der Erklärung). gehtNicht: Überschrift
// „Bedingung: …“ (SAETZE.fehlt mit Ku.bedingungKurz), dann warum mit den Feldern, die es nennt (Ku.felderIn), dann die Widerlegung (m und folge, rote Pfeile);
// nach dem besseren Zug „Besser ist: …“ (SAETZE.besser mit Ku.zugWorte) und dieser mit grünem Pfeil. geht: nach dem Zug warum mit der folge. Danach „Weiter“ zur nächsten Stelle. Falsche Züge wie
// an einer Frage des Films: sonst, nach zwei Fehlversuchen der Tipp (Startfeld markiert), nach dem dritten oder mit „Lösung“ die Lösung. Bewertungsleiste aus,
// keine Notation. ctx.muster?(e) je Stelle; „Beenden“ hört auf. Liefert {fertig, stellen:[{id, muster, geht, jaNein, zug, erst}]}
// (zug = richtiger Zug ohne Hilfe, null ohne Zugfrage; erst = Ja/Nein richtig und Zug ohne Hilfe, für Ln.kursMuster).
export const WEITER_MS=6e5;
export async function uebe(ctx,M,L,{warte=ms=>new Promise(r=>setTimeout(r,ms))}={}){const{B,say,acts,line,tick,alive,talk,hush,quiet}=ctx,R=[],name=String(M.titel||'').replace(/^Probe:\s*/,'');
 let weck=()=>{},aus=false;const warten=()=>new Promise(r=>weck=r),halt=[SAETZE.beenden,()=>{aus=true;hush();B.can=null;weck('aus')}],klein=l=>Object.assign(l,{art:'klein'});
 const lese=(t,nach=1000)=>{const t0=Date.now();return Promise.race([warten(),(async()=>{await quiet();const d=Date.now()-t0;if(d<t.length*25)await warte(Math.max(1800,t.length*62)-d);await warte(nach)})()])};
 const vorspielen=async(S,zuege,farbe)=>{const c=new Chess(S.fen);for(const z of zuege){const m=mache(c,z);if(!m)break;B.set(c.fen(),{side:S.seite,last:m});B.arrows([[m.from,m.to,farbe]]);tick();if(await Promise.race([warten(),warte(1100)])=='aus')return}};
 // Zug ziel in der Stellung S: true = richtig ohne Hilfe, false = mit Tipp, Fehlversuch oder Lösung, null = beendet
 async function zug(S,ziel){const z=mache(new Chess(S.fen),ziel);let fehl=0,tipp=false;
  for(;;){alive();B.set(S.fen,{side:S.seite});if(tipp)B.hint([z.from]);acts(klein([['Lösung',()=>weck('loesung')],halt]));
   const r=await Promise.race([warten(),Promise.resolve(ctx.input(S.seite)).then(x=>({m:x?.m??null}))]);alive();B.can=null;
   if(aus||!r)return null;if(r=='loesung'){say(SAETZE.loesung,'stat');return false}if(!r.m)return null;
   if(san(r.m.san)==san(ziel)){say(SAETZE.richtig,'good');return!fehl&&!tipp}
   fehl++;say(SAETZE.sonst,'trap');if(await lese(SAETZE.sonst,400)=='aus')return null;
   if(fehl>=3){say(SAETZE.loesung,'stat');return false}
   if(fehl==2){tipp=true;say(`${SAETZE.tipp}: ${SAETZE.zugTipp.replace('{f}',z.from)}`,'stat')}}}
 for(const[x,S]of L.entries()){alive();if(aus)break;hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(S.fen,{side:S.seite});ctx.bar?.(x/L.length);
  line(SAETZE.gehtZeile.replace('{i}',x+1).replace('{n}',L.length),null);say(SAETZE.geht.replace('{name}',name),'stat');
  acts(klein([[SAETZE.ja1,()=>weck('ja'),1],[SAETZE.nein1,()=>weck('nein')],halt]));const a=await warten();alive();if(aus)break;acts(klein([halt]));
  const jaNein=(a=='ja')==S.geht,ziel=S.geht?S.m:S.besser;
  if(S.geht)say(jaNein?SAETZE.gehtJa:SAETZE.gehtDoch,jaNein?'good':'trap');
  else{say(jaNein?SAETZE.nichtJa:SAETZE.nichtDoch,jaNein?'good':'trap');const b=S.bedingung;
   // die verletzte Bedingung nur als kurze Überschrift (ku-sicht1: ihr Ja-Satz klang wie das Gegenteil); der Grund an dieser Stellung steht in warum
   if(b){const t=SAETZE.fehlt.replace('{t}',Ku.bedingungKurz(b));say(t,'stat');if(await lese(t,400)=='aus')break}
   // warum an dieser Stellung zuerst mit den Feldern, die es nennt, dann die Widerlegung
   if(S.warum){const fw=Ku.felderIn(S.warum);B.set(S.fen,{side:S.seite});say(S.warum,'trap');if(fw.length)B.hint(fw);if(await Promise.race([warten(),warte(1500)])=='aus')break;
    await vorspielen(S,[S.m,...S.folge||[]],'#d62b1f');if(aus||await lese(S.warum,800)=='aus')break}}
  let r=null;
  if(ziel){say(S.geht?SAETZE.spielZug:SAETZE.stattdessen,'stat');r=await zug(S,ziel);if(r===null)break;
   if(S.geht){if(S.warum)say(S.warum,'good');await vorspielen(S,[S.m,...S.folge||[]],'#15781b');if(aus||await lese(S.warum||'',1200)=='aus')break}
   else{const z=mache(new Chess(S.fen),ziel),t=SAETZE.besser.replace('{z}',Ku.zugWorte(S.fen,ziel));B.set(S.fen,{side:S.seite});B.arrows([[z.from,z.to,'#15781b']]);say(t,'good');if(await lese(t,400)=='aus')break;
    await vorspielen(S,[ziel],'#15781b');if(aus)break}}
  const e={id:S.id,muster:S.muster??M.id,geht:S.geht,jaNein,zug:ziel?r:null,erst:jaNein&&r!==false};R.push(e);ctx.muster?.(e);
  // nach der Antwort bleibt die Stelle stehen, bis „Weiter“ (oder „Beenden“); WEITER_MS nur als Rückfall
  if(!aus){acts(klein([['Weiter',()=>weck('weiter'),1],halt]));if(await Promise.race([warten(),warte(WEITER_MS)])=='aus')break;acts(klein([halt]))}}
 hush();ctx.bar?.(1);return{fertig:!aus,stellen:R}}

// Übung nach dem Film (u aus K.ueben): Ende einer Übung als reine Funktion. c = Partie nach dem Zug m, n = eigene Züge bisher, cp = Bewertung aus Sicht von Weiß
// (undefined: noch nicht geholt, null: nicht zu haben). Liefert null (weiter), {bewerten:true} (erst ctx.bewerte, dann noch einmal mit cp) oder {bestanden, satz, v?}.
// matt: Matt gesetzt; umwandlung: eigener Zug wandelt um; gewinn: Matt, oder nach zuege eigenen Zügen mindestens GEWINN Bauern; remis: nach zuege (ohne: 12) eigenen Zügen
// oder bei Spielende, nicht matt und nicht unter VERLOREN Bauern; halten: Ku.haltenErgebnis nach zuege Zügen oder bei Spielende. Endstellungen ohne Engine (Matt ±1e4, sonst 0).
// Bei matt, umwandlung, gewinn ist zuege die Höchstzahl eigener Züge (ohne: bis die Partie endet). Ohne Bewertung zählt bei gewinn nur Matt, bei remis das Brett.
export const GEWINN=3,VERLOREN=-2.5;const grenze=u=>u.zuege??(u.ziel=='remis'?12:null);
export function uebungEnde(u,c,n,m,cp){const ich=m.color==u.seite,matt=c.isCheckmate(),aus=c.isGameOver(),mx=grenze(u),voll=mx!=null&&n>=mx,e=(bestanden,satz,v)=>v==null?{bestanden,satz}:{bestanden,satz,v};
 if(u.ziel=='halten'){if(!aus&&!voll)return null;const w=matt?(c.turn()=='w'?-1e4:1e4):aus?0:cp;if(w===undefined)return{bewerten:true};
  const r=Ku.haltenErgebnis(u,w,n,aus);return r?e(r.bestanden,r.satz,r.v):e(null,SAETZE.ohneWert)}
 if(matt)return ich?e(true,SAETZE.ueMatt):e(false,SAETZE.ueMattGegner);
 if(u.ziel=='umwandlung'&&ich&&m.promotion)return e(true,SAETZE.ueDurch);
 if(aus)return u.ziel=='remis'?e(true,SAETZE.ueGehalten):e(false,SAETZE.ueZuEnde);
 if(!voll||!ich)return null;if(u.ziel!='gewinn'&&u.ziel!='remis')return e(false,SAETZE.ueZuegeUm);if(cp===undefined)return{bewerten:true};
 const v=cp==null?null:(u.seite=='w'?cp:-cp)/100;
 return u.ziel=='gewinn'?(v!=null&&v>=GEWINN?e(true,SAETZE.ueGewinn,v):e(false,SAETZE.ueGewinnNicht,v)):v!=null&&v<VERLOREN?e(false,SAETZE.ueVerloren,v):e(true,SAETZE.ueGehalten,v)}

// Übung u spielen: der Lernende zieht u.seite ab u.fen, der Gegner aus u.baum[epd], sonst ctx.engine(fen) (UCI oder SAN); ohne beides SAETZE.ohneGegner.
// Vorher u.text und Ku.zielText(u) (bei halten) bzw. die Zahl der Züge. Bewertet wird nur, wenn uebungEnde es verlangt: ctx.bewerte(fen) → cp aus Sicht von Weiß
// (in app.js eine eigene Rechnung, nicht die Werte des Kurses). Leiste aus, keine Notation. Knöpfe „Neu beginnen“ (von vorn) und „Beenden“.
// Liefert {ziel, bestanden:true|false|null (beendet, ohne Gegner, ohne Bewertung), n, v?}.
export async function uebung(ctx,u,{nr=1,von=1}={}){const{B,say,acts,line,tick,alive,talk,hush}=ctx,klein=l=>Object.assign(l,{art:'klein'}),mx=grenze(u);let weck=()=>{},aus=null;
 const warten=()=>new Promise(r=>weck=r),knopf=(t,w)=>[t,()=>{aus=w;hush();B.can=null;weck(w)}];
 for(;;){const c=new Chess(u.fen);let n=0,e=null;aus=null;hush();talk.replaceChildren();B.can=null;ctx.wert?.(null);B.set(c.fen(),{side:u.seite});ctx.bar?.(0);
  line(von>1?SAETZE.uebZeile.replace('{i}',nr).replace('{n}',von):SAETZE.ueben,null);acts(klein([knopf(SAETZE.neu,'neu'),knopf(SAETZE.beenden,'aus')]));
  say(u.text);const zt=Ku.zielText(u);if(zt)say(zt,'stat');else if(mx!=null)say((u.ziel=='remis'?SAETZE.remisZuege:SAETZE.hoechstens).replace('{n}',mx),'stat');
  const gegner=async()=>{const L=u.baum?.[Ku.epd(c.fen())];if(L?.length)return L[0];if(!ctx.engine)return null;try{return await Promise.race([warten(),ctx.engine(c.fen())])}catch{return null}};
  const ende=async m=>{const r=uebungEnde(u,c,n,m);if(!r?.bewerten)return r;say(SAETZE.bewerten,'stat');let cp=null;
   if(ctx.bewerte)try{cp=await Promise.race([warten(),ctx.bewerte(c.fen())])}catch{}alive();return aus?null:uebungEnde(u,c,n,m,typeof cp=='number'?cp:null)};
  for(;;){alive();const r=await Promise.race([warten(),Promise.resolve(ctx.input(u.seite)).then(x=>({m:x?.m??null}))]);alive();B.can=null;if(aus||!r?.m)break;
   const m=mache(c,r.m.san);if(!m)continue;n++;B.set(c.fen(),{side:u.seite,last:m});tick();if((e=await ende(m))||aus)break;
   const s=await gegner();alive();if(aus)break;const g=mache(c,s);if(!g){e={bestanden:null,satz:SAETZE.ohneGegner};break}
   B.set(c.fen(),{side:u.seite,last:g});tick();if((e=await ende(g))||aus)break}
  if(aus=='neu')continue;acts([]);if(aus||!e)return{ziel:u.ziel,bestanden:null,n};
  say(e.satz,e.bestanden?'good':e.bestanden===false?'trap':'stat');return e.v==null?{ziel:u.ziel,bestanden:e.bestanden,n}:{ziel:u.ziel,bestanden:e.bestanden,n,v:e.v}}}

// GG.7: Übung des Göring-Kurses (GG.6) nach einem Kapitel oder als Wiederholung. Gs = Modul kapitel/goering-stand.js, G = Gs.lade(K), U = Gs.uebung(G, stand, punkt, …).
// Weiß zieht der Lernende ohne Pfeile, ohne Leiste und ohne Notation; Schwarz kommt aus Gs.schwarz. Vor dem ersten eigenen Zug, zu dem ein Muster passt, einmal
// „Welches Muster passt hier?“ (auch als Zeile über dem Gespräch, die Knöpfe verdecken es sonst bei 412×790; Gs.MUSTER; zählt nicht fürs Meistern und ist kein Tipp; falsch geraten: nach dem Zug das richtige Muster). Urteil Gs.zug:
// gut oder auch gut → das Brett zeigt U.fen (bei „auch“ den Baumzug mit grünem Pfeil); Fehler → Grund, Widerlegung mit roten Pfeilen, dieselbe Stelle noch einmal;
// beim zweiten Fehler zeigt die App den Zug. art 'engine' (Zug außerhalb des Baums): ctx.urteil(fen, san) → Verlust in Prozentpunkten wie urteile() in kapitel.js,
// dann Gs.zug(…, {verlust}); ohne Urteil dieselbe Stelle noch einmal. sek ab dem Moment, in dem die Stellung steht. Knöpfe Tipp (Gs.tipp: die Übung zählt dann nicht)
// und Überspringen (Gs.abbrechen). Zum Schluss Gs.bewerte(G, ctx.stand(), U, ctx.tag) und ctx.buche?(ergebnis); mit weiter:true (im Film) danach „Weiter“.
// ctx = {B, say, acts, line, tick, alive, talk, hush, input, wert?, stand() → Lernstand, tag, urteil?(fen, san), buche?(ergebnis)}. Liefert {ende, abbruch, ergebnis}.
// KV.2: derselbe Ablauf für alle Kurse (Gs = kapitel/varianten.js mit V = Gs.lade(id)): eigene Farbe G.ich (Göring: Gs.ICH), ohne Gs.MUSTER kein Raten;
// ctx.widerlege?(fen, san) liefert eine Widerlegung, wo die Daten keine haben; setzt Gs.schwarz U.sag (die Frage „Was machst du, wenn …?“), sagt der Coach sie vor dem Zug; U.vor > 0: SATZ.vor statt SATZ.los; x.text nach dem Urteil (Erklärung).
export async function baumUebung(ctx,Gs,G,U,{warte=ms=>new Promise(r=>setTimeout(r,ms)),weiter=false}={}){const{B,say,acts,line,tick,alive,talk,hush}=ctx,S=Gs.SATZ,klein=l=>Object.assign(l,{art:'klein'}),ich=G.ich||Gs.ICH||'w';
 let weck=()=>{};const warten=()=>new Promise(r=>weck=r),pause=ms=>Promise.race([warten(),warte(ms)]),halt=[S.ueberspringen,()=>{Gs.abbrechen(U);hush();B.can=null;weck('aus')}];
 const folge=async(fen,L,farbe)=>{const c=new Chess(fen);for(const z of L||[]){const m=mache(c,z);if(!m)break;B.set(c.fen(),{side:ich,last:m});B.arrows([[m.from,m.to,farbe]]);tick();if(await pause(1100)=='aus')return false}return true};
 hush();talk.replaceChildren();ctx.wert?.(null);B.can=null;B.set(U.fen,{side:ich});line(SAETZE.ueben,null);say(U.vor?S.vor:S.los,'stat');let gefragt=false,geraten=null,schluss=false;
 while(!U.ende){alive();const fen=U.fen;
  if(new Chess(fen).turn()!=ich){acts(klein([halt]));if(await pause(700)=='aus')break;const s=Gs.schwarz(G,U,ctx.stand());if(!s)break;
   if(U.sag){say(U.sag,'stat');U.sag=null;if(await pause(1800)=='aus')break}B.set(U.fen,{side:ich,last:mache(new Chess(fen),s)});tick();continue}
  const e=Ku.epd(fen),soll=U.leit.get(e)||G.N[e]?.z?.[0]?.san,mu=Gs.MUSTER&&soll&&Gs.muster(soll);
  if(!gefragt&&mu){gefragt=true;line(S.welches,null);say(S.welches,'stat');acts(Object.assign([...Object.entries(Gs.MUSTER).map(([k,t])=>[t,()=>weck(k)]),halt],{art:'klein gmu'}));const a=await warten();alive();line(SAETZE.ueben,null);if(U.ende)break;
   geraten=a==mu;say(geraten?SAETZE.richtig:S.muster_nein,geraten?'good':'stat')}
  acts(klein([[SAETZE.tipp,()=>{const m=mache(new Chess(fen),Gs.tipp(G,U));if(m){B.hint([m.from]);say(`${SAETZE.tipp}: ${SAETZE.zugTipp.replace('{f}',m.from)}`,'stat')}}],halt]));
  const t0=Date.now(),r=await Promise.race([warten(),Promise.resolve(ctx.input(ich)).then(x=>({m:x?.m??null}))]);alive();B.can=null;if(U.ende)break;if(!r?.m){Gs.abbrechen(U);break}
  const san=r.m.san,sek=(Date.now()-t0)/1e3;let x=Gs.zug(G,U,san,{sek});
  if(x?.art=='engine'){say(SAETZE.bewerten,'stat');let v=null;try{v=ctx.urteil?await Promise.race([warten(),ctx.urteil(fen,san)]):null}catch{}alive();if(U.ende)break;
   x=typeof v=='number'?Gs.zug(G,U,san,{sek,verlust:v}):null;if(!x){say(S.ohne_engine,'stat');B.set(fen,{side:ich});continue}}
  if(!x||x.art=='regelwidrig'){B.set(fen,{side:ich});continue}
  // ohne Widerlegung aus den Daten: ctx.widerlege?(fen, san) → [san, …] (Engine der Oberfläche; Göring gibt es nicht mit)
  if(x.ok===false&&x.nochmal&&!x.widerlegung&&ctx.widerlege){try{x.widerlegung=await Promise.race([warten(),ctx.widerlege(fen,san)])}catch{}alive();if(U.ende)break}
  if(x.ok===false&&x.nochmal){say(x.satz,'trap');if(x.grund)say(x.grund,'trap');if(await pause(1200)=='aus')break;
   if(x.widerlegung?.length){if(!await folge(fen,x.widerlegung,'#d62b1f'))break;if(await pause(1400)=='aus')break}B.set(fen,{side:ich});continue}
  say(x.satz,x.ok?'good':'trap');if(!x.ok&&x.grund)say(x.grund,'trap');if(x.text)say(x.text,'stat');if(geraten===false&&x.muster){say(Gs.MUSTER[x.muster]+'.','stat');geraten=null}schluss=!!x.ende;
  const z=x.ok&&x.art=='baum'?san:x.zeige||x.zurueck||san;if(z!=san&&await pause(900)=='aus')break;
  const m=mache(new Chess(fen),z);B.set(U.fen,{side:ich,last:m});if(z!=san)B.arrows([[m.from,m.to,'#15781b']]);tick()}
 acts([]);let o=null;
 if(!U.abbruch&&['fertig','baum'].includes(U.ende)){if(!schluss)say(U.fehler.size?S.ende_fehler:S.ende,U.fehler.size?'stat':'good');o=Gs.bewerte(G,ctx.stand(),U,ctx.tag);ctx.buche?.(o)}
 // im Film (weiter): Ergebnis und Schlussstellung bleiben stehen, bis „Weiter“ (WEITER_MS nur als Rückfall)
 if(o&&weiter){acts(klein([['Weiter',()=>weck('weiter'),1]]));await Promise.race([warten(),warte(WEITER_MS)]);alive();acts([])}
 return{ende:U.ende,abbruch:!!U.abbruch,ergebnis:o}}

// GG.7: Stand des Göring-Kurses als Karte unter dem Gespräch (nach dem Film und nach jeder Wiederholung). R = Gs.bericht(G, stand, tag).
// Oben ehrlich, was zum Meistern fehlt, und was als Nächstes dran ist; aufklappbar die Fallen und die Äste (in Arbeit zuerst) je neu / in Arbeit / sitzt
const hx=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
export function baumStand(R,ST=['neu','in Arbeit','sitzt']){const nm=R.name||'Äste';const A=R.aeste,f=R.fallen.filter(x=>x.stand==2).length,mk=(t,s)=>`<li><span>${hx(t)}</span><em class="g${s}">${ST[s]}</em></li>`;
 return`<div class="gst" role="status"><b>${hx(R.fehlt)}</b><p>${hx(R.naechstes)}</p><p class="gz">${nm}: ${A.sitzt} sitzen · ${A.arbeit} in Arbeit · ${A.neu} neu. Fallen: ${f} von ${R.fallen.length} sitzen.</p>`
  +`<details><summary>Fallen</summary><ul>${R.fallen.map(x=>mk(`${x.titel} (${x.art})`,x.stand)).join('')}</ul></details>`
  +`<details><summary>${nm}</summary><ul>${R.liste.map(x=>mk(x.text,x.stand)).join('')}</ul></details><p class="gz">${hx(R.regel)}</p></div>`}

// KV.1: Inhalt eines Kurses K für die Kapitelliste: kapitel aus Ku.kapitel (nr = erster Schritt, bis = letzter, falle, tiefer, stufe, gemerkt), gemerkt = dieselben, nur
// die gemerkten (sie stehen oben), uebungen aus K.ueben ({x, titel, ziel}). merk = Schrittnummern gemerkter Kapitel (gemerkt(stand, id)).
// KV.2: abfragen = Einstiege „Varianten abfragen“ (art 'antwort') und „Fallen vermeiden“ (art 'falle') für Kurse mit kurse/varianten/<id>.json (VARIANTEN), sonst leer.
// KV.3: auch e-goering (Äste und Fallen aus kapitel/goering-stand.js, die Oberfläche wählt das Modul).
// Titel der Übungen nur zum Lesen (nicht gesprochen, darum nicht in SAETZE): u.titel, sonst nach ziel.
export const UEB_TITEL={remis:'{n} Züge durchhalten',matt:'Matt setzen',gewinn:'Den Vorteil verwerten',umwandlung:'Den Bauern durchbringen',halten:'Die Stellung halten'};
export const uebTitel=u=>typeof u?.titel=='string'&&u.titel.trim()?u.titel.trim():(UEB_TITEL[u?.ziel]||'Selbst spielen').replace('{n}',grenze(u||{})??'');
export function inhalt(K,merk=[]){const M=new Set(merk),N=Ku.anzahl(K),k=Ku.kapitel(K);
 const kapitel=k.map((t,x)=>({...t,bis:(k[x+1]?.nr??N+1)-1,stufe:K.teile[x].stufe??null,gemerkt:M.has(t.nr)}));
 return{anzahl:N,kapitel,gemerkt:kapitel.filter(t=>t.gemerkt),uebungen:(K.ueben||[]).map((u,x)=>({x,titel:uebTitel(u),ziel:u.ziel})),abfragen:VARIANTEN.has(K.id)?ABFRAGEN:[]}}
export const VARIANTEN=new Set(['e-london','e-goering']),ABFRAGEN=[{art:'antwort',titel:'Varianten abfragen',kurz:'Was machst du, wenn …?'},{art:'falle',titel:'Fallen vermeiden',kurz:'Nicht hineintappen, selbst bestrafen'}];
// Kapitel, in dem der Schritt nr liegt (vor dem ersten: das erste)
export const kapitelAn=(K,nr)=>{const k=Ku.kapitel(K);let t=k[0];for(const x of k)if(x.nr<=nr)t=x;return t};
// Gemerkte Kapitel („Immer wieder üben“) im Lernstand: stand.ku[id].merk = [nr, …] (erste Schrittnummer des Kapitels, aufsteigend; leer: kein Feld)
export const gemerkt=(stand,id)=>[...stand?.ku?.[id]?.merk||[]];
export function merke(stand,id,nr,an){const p=(stand.ku??={})[id]??={bis:0,r:{}},M=new Set(p.merk||[]);if(an)M.add(nr);else M.delete(nr);
 if(M.size)p.merk=[...M].sort((a,b)=>a-b);else delete p.merk;return!!an}
