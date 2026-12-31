// Kapitel (z. B. „Caro-Kann: der Vorstoß“): zuschauen, Fallen erkennen, selbst spielen (beide Farben), Theorie, Vorausschauen, Prüfstellungen, Partien.
// Teil 1 bis 3 sind reine Funktionen ohne DOM (tests/kapitel.test.mjs), Teil 4 ist die Oberfläche; alles Nötige kommt als ctx von app.js.
// Daten: kapitel/<id>.js (Fallen, Texte) und kapitel/<id>.json (Stellungsbaum, tools/kapitel-baum.mjs). Beschreibung: docs/kapitel.md
import {Chess} from './chess.js';import {de} from './explain.js';
export const g=c=>100/(1+Math.exp(-.00368208*c));
export const GUT=5,FEHLER=10,ZEIT=10,PAUSEN=[0,1,3,7,16,35];
const andere=f=>f=='w'?'b':'w',ohne=s=>s.replace(/[+#!?]/g,''),sanVon=x=>Array.isArray(x)?x[0]:x;

// ---------- 1. Stellungsbaum. Kante: [san, cp aus Sicht des Ziehenden, % Spieler, % Meister, Zielknoten|-1, (1 = Köder)]
export function lade(K,D){const T={K,k:D.k,start:K.start,tiefe:[0]},q=[0];
 for(let i=0;i<q.length;i++)for(const e of T.k[q[i]])if(e[4]>=0&&T.tiefe[e[4]]==null){T.tiefe[e[4]]=T.tiefe[q[i]]+1;q.push(e[4])}
 T.farbe=n=>T.tiefe[n]%2==K.start.split(' ').length%2?'w':'b';
 T.orte=K.fallen.flatMap(f=>f.orte.map(([weg,zug,text])=>({falle:f,weg,zug,text,n:geh(T,weg),opfer:andere(f.wer)})));
 T.frei=K.fallen.flatMap(f=>f.frei.map(([weg,zug,text])=>({falle:f,weg,zug,text,n:geh(T,weg),opfer:andere(f.wer)})));return T}
export const kante=(T,n,san)=>n>=0?T.k[n].find(e=>ohne(e[0])==ohne(san)):undefined;
export function geh(T,weg){let n=0;for(const s of weg.split(' ').filter(Boolean)){const e=kante(T,n,s);if(!e||e[4]<0)return-1;n=e[4]}return n}
export const verlust=(T,n,san)=>{const e=kante(T,n,san);return e?g(T.k[n][0][1])-g(e[1]):null};
export function stellung(T,weg=''){const c=new Chess;for(const s of (T.start+' '+weg).split(' ').filter(Boolean))c.move(s);return c}
// Beste Folge ab Knoten n, höchstens max Halbzüge
export function folge(T,n,max=4){const o=[];while(n>=0&&T.k[n].length&&o.length<max){const e=T.k[n][0];o.push(e[0]);n=e[4]}return o}

// ---------- 2. Steuerung: Wie wahrscheinlich kommt von jeder Stellung aus eine der Zielstellungen aufs Brett?
// ziele: Map Knoten -> Gewicht (0..1). ich = Farbe des Spielers. Der Coach lenkt (Höchstwert), der Spieler zieht nach Häufigkeit.
// hilft: Der Spieler will selbst dorthin (Stufe 1, er stellt die Falle), dann zählt auch bei ihm der beste Weg.
export function naehe(T,ziele,ich,hilft=false){const P=new Float64Array(T.k.length),r=[...T.k.keys()].filter(n=>T.tiefe[n]!=null).sort((a,b)=>T.tiefe[b]-T.tiefe[a]);
 for(let lauf=0;lauf<4;lauf++)for(const n of r){const z=T.k[n];let p=0;
  if(z.length){const b=g(z[0][1]);if(T.farbe(n)==ich&&!hilft){let s=0;for(const e of z){if(b-g(e[1])>=FEHLER)continue;const w=e[2]+e[3]+6;s+=w;if(e[4]>=0)p+=w*P[e[4]]}p=s?p/s:0}
   else for(const e of z)if(e[4]>=0&&b-g(e[1])<FEHLER)p=Math.max(p,P[e[4]]*.98)}
  P[n]=Math.max(p,ziele.get(n)||0)}return P}
// Späterer Einstieg: Wege, die von selbst selten entstehen, beginnen kurz vor der kritischen Stelle. -> Zugfolge oder ''
export function einstieg(T,orte,gew,ich,rng=Math.random,hilft=false){const w=orte.map(gew);let r=rng()*w.reduce((a,x)=>a+x,0),o=orte.at(-1);for(let i=0;i<orte.length;i++)if((r-=w[i])<0){o=orte[i];break}
 const p=naehe(T,new Map([[o.n,1]]),ich,hilft)[0],z=o.weg.split(' ');if(rng()>=(p<.2?.9:.3))return'';
 // Eigene Falle: mal steht sie schon (Fehler des Coachs erkennen), mal fehlt noch der eigene vorbereitende Zug
 return o.opfer!=ich&&!hilft&&rng()<.6?o.weg:z.slice(0,-1).join(' ')}
export const ziel=o=>new Map(o.map(x=>[x.n,1]));
// Zug des Coachs im Baum: gesund, gern häufig, und dorthin, wo eine Zielstellung liegt
export function coachZug(T,n,P,rng=Math.random){const z=T.k[n],b=z.length&&g(z[0][1]),l=z.filter(e=>b-g(e[1])<FEHLER&&e[4]>=0);if(!l.length)return z[0]||null;
 const m=Math.max(...l.map(e=>P[e[4]])),w=l.map(e=>(m>.02?(P[e[4]]/m)**3:b-g(e[1])<GUT?1:.1)*(4+e[2]+e[3]));let r=rng()*w.reduce((a,x)=>a+x,0);for(let i=0;i<l.length;i++)if((r-=w[i])<0)return l[i];return l.at(-1)}
// Bester eigener Zug auf dem Weg zu einer Falle (Tipp)
export function wegZug(T,n,P){const z=T.k[n];if(!z?.length)return null;const b=g(z[0][1]),l=z.filter(e=>b-g(e[1])<FEHLER&&e[4]>=0&&P[e[4]]>.02).sort((x,y)=>P[y[4]]-P[x[4]]);return l[0]||z[0]}

// ---------- 3. Fortschritt. stand.kap[<kapitel>] = {f:{<falle>:{m,s}}, s:{<schritt>:[mal, letzter Tag]}}; m = meiden, s = stellen
export function kstand(stand,id){return(stand.kap??={})[id]??={f:{},s:{}}}
export const art=(f,ich)=>f.wer==ich?'s':'m';
export function buche(st,falle,a,{ok,weg,sek=99,tag}){const x=(st.f[falle.id]??={})[a]??={n:0,ok:0,r:0,w:[],z:0,t:tag};x.n++;if(ok){x.ok++;x.r++;if(!x.w.includes(weg))x.w.push(weg);if(sek<=ZEIT)x.z++}else x.r=0;x.t=tag+PAUSEN[Math.min(x.r,PAUSEN.length-1)];return x}
export const beherrscht=(f,x)=>!!x&&x.ok>=3&&x.r>=2&&x.w.length>=Math.min(2,f.orte.length)&&x.z>=1;
export const faellig=(x,tag)=>!!x&&x.t<=tag;
export function fallenStand(K,st){return K.fallen.map(f=>{const x=st.f[f.id]||{};return{f,m:beherrscht(f,x.m)?2:x.m?.ok?1:0,s:beherrscht(f,x.s)?2:x.s?.ok?1:0}})}
// Stufe aus dem Können: 1 angekündigt, 2 gemischt ohne Ankündigung, 3 mit Uhr
export function stufe(st,fallen,ich){const r=fallen.map(f=>st.f[f.id]?.[art(f,ich)]?.r||0);const m=Math.min(...r);return m>=2?3:m>=1?2:1}
export function schritte(s){return[...s.folgen.map(i=>({id:'z:'+i,art:'zeig',folge:i})),
 ...(s.fallen.length?[{id:'b:'+s.id,art:'blick'},{id:'pb:'+s.id,art:'spiel',ich:'b'},{id:'pw:'+s.id,art:'spiel',ich:'w'}]:[]),...s.theorie.map(i=>({id:'t:'+i,art:'theorie',linie:i})),...(s.theorie.length?[{id:'v:'+s.id,art:'voraus'}]:[]),
 ...(s.pruef||[]).map(i=>({id:'e:'+i,art:'pruef',pruef:i})),...(s.partien||[]).map(i=>({id:'m:'+i,art:'partie',partie:i}))].map(x=>({...x,station:s.id}))}
export const alleSchritte=K=>K.stationen.flatMap(schritte);
export const faelligeFallen=(K,st,tag)=>K.fallen.flatMap(f=>['m','s'].filter(a=>faellig(st.f[f.id]?.[a],tag)).map(a=>({f,a})));
// Was kommt als Nächstes? Fällige Wiederholungen zuerst (ab drei), sonst der nächste neue Schritt, zuletzt gemischtes Spiel
export function naechstes(K,st,tag){const F=faelligeFallen(K,st,tag),neu=alleSchritte(K).find(s=>!st.s[s.id]);
 if(F.length>=3&&st.w!=tag||F.length&&!neu){const zahl=i=>F.filter(x=>(x.a=='m')==(x.f.wer!=i)).length,ich=zahl('b')>=zahl('w')?'b':'w';return{art:'wieder',ich,fallen:F.filter(x=>art(x.f,ich)==x.a).map(x=>x.f)}}
 return neu||{art:'wieder',ich:(st.n||0)%2?'w':'b',fallen:K.fallen}}
export const fortschritt=(K,st)=>{const a=alleSchritte(K);return{da:a.filter(s=>st.s[s.id]).length,von:a.length,fest:fallenStand(K,st).reduce((n,x)=>n+(x.m==2)+(x.s==2),0),fallen:K.fallen.length*2}};
// GE.1: Lernweg eines Kapitels in vier Abschnitten: Einführung (Film), Abfragen, selbst üben und spielen, Vertiefen.
// Einführung: K.einfuehrung = ID des Meisterkurses, K.einfuehrungBis = Titel seines letzten Kurskapitels in der Einführung. Sie zeigt die Kurskapitel bis
// dahin ohne tiefer:true (film = Kurs bis zur Grenze, Vertiefungen überspringt der Abspieler); alle übrigen Kurskapitel stehen unter „Vertiefen“.
// Gesehen ist sie, wenn der Kursstand (stand.ku[kurs].bis, nur im Fluss gezählt) ihren letzten Schritt erreicht. Ku = kurse.js (erst beim Öffnen geladen).
// min: geschätzte Dauer im Lesetempo des Films (kurse-lauf.js: je Text max(1,8 s; 62 ms je Zeichen) + 1 s, nach einer Antwort 2,5 s; Zug ohne Text 1,3 s), je Frage 8 s.
export const EINF_FRAGE_MS=8000;
export function einfuehrung(K,kurs,Ku){if(!K.einfuehrung||!kurs?.teile)return null;const kap=Ku.kapitel(kurs),N=Ku.anzahl(kurs),g=kap.findIndex(t=>t.k==K.einfuehrungBis);
 if(g<0||kap[g].tiefer)throw new Error(`Kapitel ${K.id}: Grenze der Einführung „${K.einfuehrungBis}“ fehlt im Kurs ${K.einfuehrung} oder ist eine Vertiefung`);
 const alle=kap.map((t,i)=>({k:t.k,nr:t.nr,bis:(kap[i+1]?.nr??N+1)-1,tiefer:!!t.tiefer,ein:i<=g&&!t.tiefer})),film={...kurs,teile:kurs.teile.slice(0,g+1)};let ms=0;
 for(const b of Ku.bilder(film))if(!b.tiefer)ms+=b.frage?EINF_FRAGE_MS:b.text?Math.max(1800,b.text.length*62)+(b.antwort?2500:1000):1300;
 return{kurs:K.einfuehrung,titel:kurs.titel,film,teile:alle.filter(t=>t.ein),vertiefen:alle.filter(t=>!t.ein),bis:alle[g].bis,min:Math.round(ms/6e4)}}
export const einfBis=(stand,E)=>stand?.ku?.[E.kurs]?.bis||0;
export const einfGesehen=(stand,E)=>!!E&&einfBis(stand,E)>=E.bis;
// Abfragen = zuschauen und antworten, Selbst üben = selbst ziehen; beide in der Reihenfolge der Stationen. Der große Knopf: erst die Einführung (weiter am
// Anfang des ersten Kurskapitels, das noch nicht ganz gesehen ist), dann die offenen Abfragen zeig und blick (GE.2, FREI_NACH: erst alle Fallen gezeigt und
// erkannt, dann selbst spielen), dann wie bisher naechstes(). Ein Kurskapitel unter „Vertiefen“ ist gesehen, wenn der
// Kursstand sein Ende erreicht hat; eine Vertiefung innerhalb der Einführung nur, wenn dafür auch „Ja“ gemerkt ist (sonst wurde sie übersprungen).
export const ABFRAGE=new Set(['zeig','blick','voraus','partie']);
export function lernweg(K,st,tag,stand,E){const S=alleSchritte(K),b=E?einfBis(stand,E):0,offen=E&&b<E.bis?E.teile.find(t=>t.bis>b):null,tv=E&&stand?.ku?.[E.kurs]?.tiefer;
 const ja=nr=>(typeof tv=='boolean'?tv:tv?.[nr])===true;
 return{einf:E?{...E,gesehen:!offen,begonnen:!!offen&&b>0,teile:E.teile.map(t=>({...t,gesehen:b>=t.bis})),vertiefen:E.vertiefen.map(t=>({...t,gesehen:b>=t.bis&&(t.nr>E.bis||ja(t.nr))}))}:null,
  abfragen:S.filter(s=>ABFRAGE.has(s.art)),ueben:S.filter(s=>!ABFRAGE.has(s.art)),
  naechstes:offen?{art:'einf',ab:b>0?offen.nr:1}:E&&S.find(s=>FREI_NACH.has(s.art)&&!st.s[s.id])||naechstes(K,st,tag)}}
// GE.2: Frei spielen („Gegen mich spielen“, „Mit Uhr“, alle Fallen gemischt) erst nach Einführung und Abfragen. Die Abfragen gelten als erledigt, wenn jede
// Falle gezeigt und im Fallen-Blick erkannt ist: alle Schritte zeig und blick. voraus und Musterpartien zählen nicht (voraus kommt in naechstes erst nach der
// Theorie seiner Station, sonst stünde das freie Spiel erst am Ende des Kapitels). Rückgabe: der vorgeschlagene Schritt davor, sonst null.
export const FREI_NACH=new Set(['zeig','blick']);
export function vorFrei(K,st,tag,stand,E){const L=lernweg(K,st,tag,stand,E);return L.naechstes.art=='einf'?L.naechstes:L.abfragen.find(s=>FREI_NACH.has(s.art)&&!st.s[s.id])||null}
// Gespielte Partien im Kapitel (st.p, nur zu Ende gespielte). Wer vor GE.2 schon Partien hatte (Schritte pb:/pw: oder Wiederholungen), gilt als erfahren.
export const partien=st=>st.p??(st.n||Object.keys(st.s).some(k=>/^p[bw]:/.test(k))?3:0);
// GE.2: Eine Falle ist erklärt, wenn ihre Folge im Kapitel gesehen ist (f.erklaert.folge) oder ihr Kurskapitel in Einführung oder Vertiefen (f.erklaert.kurs,
// Titel; LE = lernweg().einf). Ohne Angabe gilt sie als erklärt. Der Fallen-Blick einer Station nimmt nur erklärte Fallen; ist keine erklärt, zuerst die Folge.
export function erklaert(f,st,LE){const e=f.erklaert;if(!e)return true;if((e.folge||[]).some(i=>st.s['z:'+i]))return true;return!!LE&&[...LE.teile,...LE.vertiefen].some(t=>t.gesehen&&(e.kurs||[]).includes(t.k))}
export function blickWahl(station,fa,st,LE){const e=fa.filter(f=>erklaert(f,st,LE));if(e.length)return{fallen:e};
 const z=schritte(station).find(q=>q.art=='zeig'&&fa.some(f=>f.erklaert?.folge?.includes(q.folge)));return z?{zeig:z}:{fallen:fa}}
// Satz vor der ersten Frage: wo in der Eröffnung wir stehen und wer dran ist (c = Stellung ab der Grundstellung)
export function lage(K,c){const h=c.history(),n=h.length;return`Wir stehen im ${K.name} nach ${Math.ceil(n/2)}${n%2?'.':'…'} ${de(h.at(-1))}, und ${c.turn()=='w'?'Weiß':'Schwarz'} ist am Zug.`}
// Vorausschauen: Zugfolge der Länge tiefe aus der Theorie, dann drei Möglichkeiten für den nächsten Zug, davon genau eine gut
export function vorausFrage(T,linien,tiefe,rng=Math.random){for(let v=0;v<80;v++){const L=linien[rng()*linien.length|0],z=L.z.map(sanVon),ab=rng()*Math.max(1,z.length-tiefe)|0,vor=z.slice(0,ab),zug=z.slice(ab,ab+tiefe),soll=z[ab+tiefe];if(!soll)continue;
  const n=geh(T,[...vor,...zug].join(' '));if(n<0||!(verlust(T,n,soll)<GUT))continue;const f=T.k[n].filter(e=>verlust(T,n,e[0])>=8&&ohne(e[0])!=ohne(soll)).sort(()=>rng()-.5).slice(0,2);if(f.length<2)continue;
  return{linie:L,vor:vor.join(' '),zug,soll,n,wahl:[soll,...f.map(e=>e[0])].sort(()=>rng()-.5)}}return null}
// Fallen-Blick: gemischt echte Fallen und harmlose Zwillinge, keine Stellung doppelt
export function blickRunde(T,fallen,n,rng=Math.random){const M=l=>l.filter(o=>fallen.includes(o.falle)).sort(()=>rng()-.5),a=M(T.orte).map(o=>({...o,falsch:true})),b=M(T.frei).map(o=>({...o,falsch:false})),h=Math.min(b.length,Math.floor(n/2));return[...a.slice(0,n-h),...b.slice(0,h)].sort(()=>rng()-.5)}

// ---------- 4. Oberfläche. ctx wie bei baum.js, dazu analyse, wert, zeig(folge), brich(x) (beendet input), weiter(fen,side), still
export const SATZ={richtig:'Richtig erkannt.',falle:'Das war eine Falle.',sicher:'Der Zug ist gut.',fehl_sicher:'Nein, der Zug ist in Ordnung.',fehl_falle:'Nein, das ist eine Falle.',strafe:'Jetzt zeig, wie man sie bestraft.',besser:'Am besten ist:',darauf:'Darauf kommt:',noch:'Versuch es noch einmal.',
 blick:'Ist dieser Zug gut, oder tappt man in eine Falle?',du_b:'Ich spiele Weiß. Spiel du Caro-Kann.',du_w:'Jetzt bist du Weiß, und ich spiele Caro-Kann.',ich_stelle:'Ich stelle dir eine Falle. Tapp nicht hinein.',du_stellst:'Stell mir eine Falle. Der Tipp zeigt dir den Weg.',beide:'Heute sage ich nicht, wann eine Falle kommt.',uhr:'An der kritischen Stelle läuft die Uhr. Zehn Sekunden.',
 spaeter:'Wir steigen ein paar Züge später ein.',halt:'Halt kurz an. Hier liegt eine Falle.',mein_fehler:'Halt kurz an. Mein letzter Zug war ein Fehler.',getappt:'Du bist in die Falle getappt.',vermieden:'Falle erkannt und vermieden.',genau:'Genau, das ist die Strafe.',bestraft:'Genau, das bestraft meinen Fehler.',mehr:'Da war mehr drin. Was hat mein letzter Zug hergegeben?',teuer:'Dieser Zug kostet zu viel.',ungenau:'Spielbar, aber ungenau.',
 keine:'Diesmal kam keine Falle aufs Brett. Dein Weg war trotzdem gesund.',wegvon:'Der Zug ist gut, führt aber von der Falle weg. Probier einen anderen.',fertig:'Runde geschafft.',theorie:'Spiel den Hauptweg selbst. Andere gute Züge erkenne ich an.',auch:'Auch gut. Wir bleiben beim Hauptweg.',ende_linie:'Bis hierher reicht der Hauptweg. Gut gespielt.',
 voraus:'Stell dir die Züge nur im Kopf vor. Welcher Zug ist danach richtig?',voraus_ja:'Richtig vorausgesehen.',voraus_nein:'Schau, was auf dem Brett steht.',halten:'Halte, was du hast.',weg:'Damit gibst du zu viel her.',gehalten:'Gehalten. Genau so geht das.',raten:'Rate den nächsten Zug.',erste:'Die erste Partie spielen wir mit Ankündigung.',vorab:'Zuerst ziehe ich die Anfangszüge vor, danach bist du am Zug.',vorab_schnell:'Kennst du sie schon, tipp auf Weiterspielen.',
 frei_einf:'Die Einführung zeigt dir zuerst die Idee, die Zugfolge und die Muster.',frei_abfr:'Ein paar Fallen zeige ich dir zuerst in den Abfragen.',frei_frage_e:'Willst du erst die Einführung sehen?',frei_frage_a:'Willst du erst die Abfragen machen?',erst_zeigen:'Diese Fallen zeige ich dir zuerst.',meister:'Genau wie in der Partie.',gut_auch:'Auch ein guter Zug. In der Partie kam:',nicht:'Hier gab es Besseres. In der Partie kam:'};
// Ansage zu Beginn einer Partie: nennt das Kapitel eigene Sätze (du_b, du_w), gelten die
export const satz=K=>({...SATZ,...K.saetze});
export const texte=K=>[...new Set([...Object.values(satz(K)),K.titel+'.',...K.fallen.flatMap(f=>[f.titel+'.',f.muster,f.strafe,...f.orte.map(o=>o[2]),...f.frei.map(o=>o[2])]),...K.theorie.flatMap(t=>[t.titel+'.',...t.z.filter(Array.isArray).map(x=>x[1])]),...K.pruef.flatMap(p=>[p.titel+'.',p.text,...p.tipps]),...K.partien.flatMap(p=>[p.titel+'.',p.intro,p.ende])])];
const klar=c=>{c.talk.replaceChildren();c.ask('')},lan=(fen,san)=>{const m=new Chess(fen).move(san);return[m.from,m.to]};
async function setze(ctx,c,san,wo){const m=c.move(san);ctx.B.set(c.fen(),{last:m});ctx.tick();ctx.line(wo,c);return m}
async function zeigeFolge(ctx,fen,sans){const c=new Chess(fen);for(const s of sans){await ctx.pause(900);const m=c.move(s);ctx.B.set(c.fen(),{last:m});ctx.tick()}await ctx.pause(1300)}
// Wie gut ist san? Erst der Baum, sonst Stockfish. -> {v: Verlust in Prozentpunkten, best, antwort:[san…]}
async function urteile(ctx,T,n,fen,san){const e=kante(T,n,san);if(e)return{v:verlust(T,n,san),best:T.k[n][0][0],antwort:e[4]>=0?folge(T,e[4],3):[],cp:e[1]};
 const c=new Chess(fen),m=c.move(san);if(c.isCheckmate())return{v:0,best:san,antwort:[],cp:1e4};const[a]=await ctx.analyse(fen,{ms:350}),b=c.isGameOver()?null:(await ctx.analyse(c.fen(),{ms:350}))[0],cp=b?-b.cp:0,zug=(f,u)=>{try{return new Chess(f).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san}catch{return null}};
 return{v:a.pv[0]==m.lan?0:Math.max(0,g(a.cp)-g(cp)),best:zug(fen,a.pv[0]),antwort:b?[zug(m.after,b.pv[0])].filter(Boolean):[],cp}}
async function gegner(ctx,T,n,c,P){const e=n>=0&&T.k[n].length?coachZug(T,n,P):null;if(e)return e[0];const r=await ctx.analyse(c.fen(),{ms:300,elo:ctx.elo});return c.moves({verbose:true}).find(m=>m.lan==(r.best||r[0].pv[0])).san}

export async function blick(ctx,T,fallen,{n=6,uhr=false}={}){const R=blickRunde(T,fallen,n);let ok=0;klar(ctx);
 for(const[i,o]of R.entries()){const c=stellung(T,o.weg),fen=c.fen(),letzt=c.history({verbose:true}).at(-1);ctx.talk.replaceChildren();ctx.bar(i/R.length);ctx.B.set(fen,{side:o.opfer,last:letzt});ctx.line('Fallen-Blick',c);if(!i)ctx.say(lage(T.K,c),'',null);await ctx.still(700);
  const[a,b]=lan(fen,o.zug);ctx.B.arrows([[a,b,'#1f6fb2']]);ctx.say(`${o.opfer=='w'?'Weiß':'Schwarz'} will ${de(o.zug)} spielen.`,'',null);ctx.ask(SATZ.blick);const t0=Date.now(),v=await ctx.choose([['Guter Zug','g'],['Falle!','f']]);ctx.alive();ctx.ask('');
  const sek=(Date.now()-t0)/1e3,ja=(v=='f')==o.falsch;if(ja)ok++;ctx.say(ja?SATZ.richtig:o.falsch?SATZ.fehl_falle:SATZ.fehl_sicher,ja?'good':'trap');
  if(o.falsch){await setze(ctx,c,o.zug,'Fallen-Blick');await ctx.pause(500);if(ja)await strafe(ctx,T,c,kante(T,o.n,o.zug)[4],o.falle);else{ctx.say(o.falle.muster);await zeigeFolge(ctx,c.fen(),folge(T,kante(T,o.n,o.zug)[4],3))}ctx.say(o.falle.strafe);ctx.say(SATZ.besser);ctx.say(`${de(T.k[o.n][0][0])}. ${o.text}`)}
  else{await setze(ctx,c,o.zug,'Fallen-Blick');ctx.say(o.text)}
  if(uhr&&ja&&sek>ZEIT)ctx.say(`${Math.round(sek)} Sekunden. Das geht noch schneller.`,'stat',null);
  await ctx.choose([['Weiter',1,1]]);ctx.alive()}
 ctx.bar(1);ctx.say(`${ok} von ${R.length} richtig erkannt.`,ok>=R.length-1?'good':'',null);return{ok,von:R.length}}
// Der Fehler steht auf dem Brett, der Spieler zieht die Strafe. true = im ersten Versuch
async function strafe(ctx,T,c,n,falle){let sauber=true;const fen=c.fen(),s=c.turn();ctx.ask(SATZ.strafe);ctx.B.set(fen,{side:s,last:c.history({verbose:true}).at(-1)});
 for(;;){ctx.acts([['Tipp',()=>{sauber=false;ctx.B.hint(lan(fen,T.k[n][0][0])[0])}]]);const{m}=await ctx.input(s);ctx.alive();ctx.acts([]);const u=await urteile(ctx,T,n,fen,m.san);ctx.alive();if(u.v<GUT){ctx.ask('');ctx.say(SATZ.genau,'good');c.move(m.san);ctx.line('Fallen-Blick',c);return sauber}
  sauber=false;ctx.say(SATZ.mehr,'trap');await ctx.pause(700);ctx.B.set(fen)}}

// Eine Partie gegen den Coach. ich: Farbe des Spielers, fallen: Auswahl, stufe 1 bis 3
// GE.2: Die erste Partie im Kapitel ist immer Stufe 1 mit Ankündigung; in den ersten drei sagt der Coach vorher, was passiert. Die Anfangszüge laufen in Ruhe
// (ctx.pause: „Weiterspielen“ oder Tippen aufs Brett spult vor, ctx.sprungEnde beendet das Vorspulen vor dem ersten eigenen Zug).
export const VOR_MS=900;
export async function spiel(ctx,T,{ich,fallen,stufe:st0}){ctx.B.can=null;const st=ctx.kap,gp=partien(st),S0=st0||stufe(st,fallen,ich),S=gp?S0:1,wo=`${T.K.name}, Stufe ${S}`;let offen=T.orte.filter(o=>fallen.includes(o.falle));
 // Stufe 1: nur eine Falle, die am wenigsten geübte; sonst alle
 if(S==1){const l=[...new Set(offen.map(o=>o.falle))].map(f=>[f,st.f[f.id]?.[art(f,ich)]?.r||0]).sort((a,b)=>a[1]-b[1]||Math.random()-.5);offen=offen.filter(o=>o.falle==l[0][0])}
 // Wege, die noch nicht geübt sind, bekommen mehr Gewicht
 const gew=o=>{const x=st.f[o.falle.id]?.[art(o.falle,ich)];return!x?1:(x.w.includes(o.weg)?.45:1)*(faellig(x,ctx.tag)?1:.6)},plane=()=>naehe(T,new Map(offen.map(o=>[o.n,gew(o)])),ich,hilft);
 const hilft=S==1&&offen[0]?.falle.wer==ich,vor=einstieg(T,offen,gew,ich,Math.random,hilft);let P=plane(),n=geh(T,vor),c=stellung(T,vor),treffer=0,fehler=0,nach=0,ruhe=0,strafK=null;const erg=[];klar(ctx);
 ctx.B.set(new Chess().fen(),{side:ich});ctx.say(satz(T.K)['du_'+ich]);if(S<S0)ctx.say(SATZ.erste);
 if(S==1){const f=offen[0].falle;ctx.say(f.wer==ich?SATZ.du_stellst:SATZ.ich_stelle);ctx.say(f.titel+'.');ctx.say(f.muster)}else ctx.say(S==2?SATZ.beide:SATZ.uhr);if(gp<3){ctx.say(SATZ.vorab);ctx.say(SATZ.vorab_schnell)}if(vor)ctx.say(SATZ.spaeter);
 {const d=new Chess();for(const s of (T.start+' '+vor).trim().split(' ')){const m=d.move(s);await ctx.pause(VOR_MS);ctx.B.set(d.fen(),{last:m});ctx.tick()}ctx.sprungEnde()}
 const knoepfe=(fen,tipp)=>ctx.acts([['Tipp',tipp],['Aufhören',()=>ctx.brich({aus:1})]]);
 for(;;){if(c.isGameOver())break;const dran=c.turn(),fen=c.fen();ctx.line(wo,c);
  if(dran!=ich){// Zug des Coachs
   await ctx.pause(550);const o=offen.find(o=>o.n==n&&o.opfer!=ich);
   if(o&&(S<3||Math.random()<.8)){await setze(ctx,c,o.zug,wo);n=kante(T,n,o.zug)[4];strafK={o,erst:true,nach:o.falle.nach};if(S==1)ctx.say(SATZ.mein_fehler,'trap');continue}
   if(o)offen=offen.filter(x=>x!=o);
   const s=await gegner(ctx,T,n,c,P);ctx.alive();await setze(ctx,c,s,wo);n=kante(T,n,s)?.[4]??-1;continue}
  // Zug des Spielers
  const krit=offen.find(o=>o.n==n&&o.opfer==ich),t0=Date.now();let versuch=0,ab=0,hilfe=false,uhr;
  if(krit&&S==1)ctx.say(SATZ.halt,'trap');
  if(S==3&&(krit||strafK?.erst)){const z=()=>ctx.ask(`Deine Zeit: ${Math.max(0,ZEIT-Math.floor((Date.now()-t0)/1e3))} Sekunden.`,'',null);z();uhr=setInterval(()=>{try{ctx.alive();z()}catch{clearInterval(uhr)}},500)}else ctx.ask(strafK?.erst&&S==1?SATZ.strafe:'Du bist am Zug.','',strafK?.erst&&S==1?undefined:null);
  let zug;try{for(;;){knoepfe(fen,async()=>{hilfe=true;const e=n>=0&&T.k[n].length?(strafK||krit?T.k[n][0]:wegZug(T,n,P)):null,p=e?lan(fen,e[0]):await ctx.analyse(fen,{ms:400}).then(r=>[r[0].pv[0].slice(0,2),r[0].pv[0].slice(2,4)]);if(ctx.B.game.fen()==fen)ctx.B.arrows([p])});
   const a=await ctx.input(ich);ctx.alive();if(a.aus){clearInterval(uhr);ctx.ask('');ctx.acts([]);return{erg,treffer,fehler,aus:true,fen,S}}ctx.acts([]);
   const sek=(Date.now()-t0)/1e3,u=await urteile(ctx,T,n,fen,a.m.san);ctx.alive();
   if(krit&&ohne(a.m.san)==ohne(krit.zug)){clearInterval(uhr);versuch++;ctx.ask('');ctx.say(SATZ.getappt,'trap');ctx.say(krit.falle.titel+'.');await zeigeFolge(ctx,a.m.after,folge(T,kante(T,n,krit.zug)[4],3));ctx.say(krit.falle.strafe);await ctx.pause(600);ctx.B.set(fen);ctx.say(SATZ.noch);continue}
   if(strafK&&u.v>=(strafK.erst?GUT:FEHLER)){versuch++;ctx.say(SATZ.mehr,'trap');await ctx.pause(700);ctx.B.set(fen);continue}
   if(u.v>=FEHLER){versuch++;fehler++;ctx.say(SATZ.teuer,'trap');if(u.antwort[0]){ctx.say(SATZ.darauf);ctx.say(de(u.antwort[0])+'.');await zeigeFolge(ctx,a.m.after,u.antwort)}ctx.B.set(fen);ctx.say(SATZ.noch);if(versuch>1&&u.best)ctx.B.hint(lan(fen,u.best)[0]);continue}
   // Stufe 1, du stellst die Falle: gesunde Züge, die von ihr wegführen, noch einmal
   const zn=kante(T,n,a.m.san)?.[4]??-1;if(S==1&&!strafK&&!krit&&!erg.length&&offen[0]?.falle.wer==ich&&n>=0&&P[n]>.02&&!(zn>=0&&P[zn]>.02)){hilfe=true;ctx.say(SATZ.wegvon);await ctx.pause(500);ctx.B.set(fen);{const p=lan(fen,wegZug(T,n,P)[0]);ab++?ctx.B.arrows([p]):ctx.B.hint(p[0])}continue}
   zug={san:a.m.san,u,sek};break}}finally{clearInterval(uhr)}
  ctx.ask('');const sauber=!versuch&&!hilfe;
  if(krit){buche(st,krit.falle,'m',{ok:sauber,weg:krit.weg,sek:zug.sek,tag:ctx.tag});ctx.save();erg.push([krit.falle,'m',sauber]);if(sauber)treffer++;ctx.say(SATZ.vermieden,'good');if(S>1)ctx.say(krit.falle.titel+'.');if(!sauber||S==1)ctx.say(krit.text);offen=offen.filter(o=>o.falle!=krit.falle);P=plane();await ctx.pause(500)}
  else if(strafK?.erst){const o=strafK.o;buche(st,o.falle,'s',{ok:sauber,weg:o.weg,sek:zug.sek,tag:ctx.tag});ctx.save();erg.push([o.falle,'s',sauber]);if(sauber)treffer++;ctx.say(SATZ.bestraft,'good');if(S>1)ctx.say(o.falle.titel+'.');ctx.say(o.falle.strafe);offen=offen.filter(x=>x.falle!=o.falle);P=plane()}
  else if(zug.u.v>=GUT){ctx.say(SATZ.ungenau,'stat');if(zug.u.best){ctx.say(SATZ.besser,'stat');ctx.say(de(zug.u.best)+'.','stat')}}
  c.move(zug.san);n=kante(T,n,zug.san)?.[4]??-1;ctx.line(wo,c);
  if(strafK){if(strafK.nach--<=0)strafK=null;else strafK.erst=false}
  // Ende: keine Falle mehr erreichbar (nach einer Falle noch ein ruhiger Zug), oder der Baum ist zu Ende
  const p=n>=0?(T.k[n].length?P[n]:0):0;if(!strafK&&(p<(erg.length?.12:.02))&&(ruhe++>=(erg.length?1:3)))break}
 ctx.ask('');ctx.acts([]);st.p=gp+1;ctx.save();if(!erg.length)ctx.say(SATZ.keine);else ctx.say(SATZ.fertig,'good');return{erg,treffer,fehler,fen:c.fen(),S}}

// Mehrere kurze Partien hintereinander. Rückgabe wie spiel (letzte Partie), treffer und von über alle
export async function runde(ctx,T,o,partien=2){let r,treffer=0,von=0;for(let i=0;i<partien;i++){r=await spiel(ctx,T,o);treffer+=r.treffer;von+=r.erg.length;if(r.aus||i==partien-1)break;const v=await ctx.choose([[`Nächste Partie (${i+2} von ${partien})`,'n',1],['Aufhören','x']]);ctx.alive();if(v=='x')break}
 if(von&&!r.aus)ctx.say(`${treffer} von ${von} Fallen sauber gelöst.`,'stat',null);return{...r,treffer,von}}

export async function theorieSpiel(ctx,T,L,ich){const c=stellung(T);let n=0,fehler=0;const wo=L.titel;klar(ctx);ctx.B.set(c.fen(),{side:ich});ctx.say(L.titel+'.');ctx.say(SATZ.theorie);await ctx.pause(500);
 for(const[i,x]of L.z.entries()){const san=sanVon(x),fen=c.fen();ctx.bar(i/L.z.length);
  if(c.turn()==ich){let v=0;ctx.ask('Du bist am Zug.','',null);for(;;){ctx.acts([['Tipp',()=>{fehler++;const[a,b]=lan(fen,san);v++?ctx.B.arrows([[a,b]]):ctx.B.hint(a)}]]);const{m}=await ctx.input(ich);ctx.alive();ctx.acts([]);if(ohne(m.san)==ohne(san)){c.move(m.san);break}
    const u=await urteile(ctx,T,n,fen,m.san);ctx.alive();if(u.v<GUT){ctx.say(SATZ.auch,'good');await ctx.pause(500);ctx.B.set(fen);await ctx.still(250);await setze(ctx,c,san,wo);break}
    fehler++;ctx.say(u.v>=FEHLER?SATZ.teuer:SATZ.ungenau,'trap');if(u.v>=FEHLER&&u.antwort[0]){ctx.say(SATZ.darauf);ctx.say(de(u.antwort[0])+'.');await zeigeFolge(ctx,m.after,u.antwort.slice(0,2))}ctx.B.set(fen);if(++v>1){const[a,b]=lan(fen,san);ctx.B.arrows([[a,b]])}}ctx.ask('')}
  else{await ctx.pause(550);await setze(ctx,c,san,wo)}
  ctx.line(wo,c);if(Array.isArray(x)){ctx.say(x[1]);await ctx.pause(300)}n=kante(T,n,san)?.[4]??-1}
 ctx.bar(1);ctx.say(SATZ.ende_linie,'good');return{fehler,fen:c.fen()}}

export async function voraus(ctx,T,linien,{n=4,tiefe=2}={}){let ok=0,t=tiefe;const da=new Set;klar(ctx);for(let i=0;i<n;i++){let F;for(let j=0;j<12;j++){F=vorausFrage(T,linien,t)||vorausFrage(T,linien,2);if(!F||!da.has(F.n))break}if(!F)break;da.add(F.n);const c=stellung(T,F.vor),erst=c.turn(),nr=c.moveNumber();ctx.talk.replaceChildren();ctx.bar(i/n);const dran=F.zug.length%2?andere(erst):erst;
  ctx.B.set(c.fen(),{side:dran,last:c.history({verbose:true}).at(-1)});ctx.line('Vorausschauen',c);ctx.say(F.zug.map((s,j)=>{const p=(erst=='b')+j;return(p%2?j?'':`${nr}… `:`${nr+(p>>1)}. `)+de(s)}).join(' '),'',null);ctx.ask(SATZ.voraus);
  const v=await ctx.choose(F.wahl.map(s=>[de(s),s]));ctx.alive();ctx.ask('');const ja=v==F.soll;if(ja)ok++;ctx.say(ja?SATZ.voraus_ja:SATZ.voraus_nein,ja?'good':'trap');
  for(const s of F.zug){await ctx.pause(650);await setze(ctx,c,s,'Vorausschauen')}
  if(!ja){const e=kante(T,F.n,v);if(e?.[4]>=0&&T.k[e[4]].length){const f=c.fen();await zeigeFolge(ctx,f,[v,...folge(T,e[4],1)]);ctx.B.set(f)}}await ctx.pause(500);await setze(ctx,c,F.soll,'Vorausschauen');ctx.say(SATZ.besser);ctx.say(de(F.soll)+'.');t=Math.max(2,Math.min(6,t+(ja?1:-1)));await ctx.choose([['Weiter',1,1]]);ctx.alive()}
 ctx.bar(1);ctx.say(`${ok} von ${n} richtig vorausgesehen.`,'',null);return{ok,tiefe:t}}

export async function pruefen(ctx,T,p,ich=p.side){const c=p.fen?new Chess(p.fen):stellung(T,p.weg);let n=0,sauber=true,h=0;klar(ctx);ctx.B.set(c.fen(),{side:ich});ctx.say(p.titel+'.');ctx.say(p.text);
 while(n<p.zuege&&!c.isGameOver()){const fen=c.fen();if(c.turn()!=ich){await ctx.pause(400);const r=await ctx.analyse(fen,{ms:300,elo:ctx.elo});ctx.alive();await setze(ctx,c,c.moves({verbose:true}).find(m=>m.lan==(r.best||r[0].pv[0])).san,p.titel);continue}
  ctx.bar(n/p.zuege);ctx.ask(`${SATZ.halten} Zug ${n+1} von ${p.zuege}.`,'',null);ctx.acts([['Tipp',async()=>{if(h<p.tipps.length)return ctx.say(p.tipps[h++]);sauber=false;const[b]=await ctx.analyse(fen,{ms:600});if(ctx.B.game.fen()==fen)ctx.B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]])}],['Aufhören',()=>ctx.brich({aus:1})]]);
  const a=await ctx.input(ich);ctx.alive();ctx.acts([]);if(a.aus){ctx.ask('');return{aus:true,fen}}const d=new Chess(a.m.after);let cp=d.isCheckmate()?1e4:0,r;if(!d.isGameOver()){[r]=await ctx.analyse(a.m.after,{ms:450});ctx.alive();cp=-r.cp}
  if(cp<p.min){const[b]=await ctx.analyse(fen,{ms:450});ctx.alive();if(b.cp>=p.min||g(b.cp)-g(cp)>=FEHLER){sauber=false;ctx.say(SATZ.weg,'trap');if(r){const m=d.move({from:r.pv[0].slice(0,2),to:r.pv[0].slice(2,4),promotion:r.pv[0][4]});ctx.say(SATZ.darauf);ctx.say(de(m.san)+'.');await zeigeFolge(ctx,a.m.after,[m.san])}ctx.B.set(fen);continue}}
  c.move(a.m.san);ctx.line(p.titel,c);n++}
 ctx.bar(1);ctx.ask('');ctx.say(SATZ.gehalten,'good');return{ok:sauber,fen:c.fen()}}

export async function mitraten(ctx,T,p){const c=stellung(T),Z=p.z.split(' ');let ok=0,von=0,schnell=false;klar(ctx);ctx.B.set(c.fen(),{side:p.side});ctx.say(p.titel+'.');ctx.say(p.intro);await ctx.pause(400);
 for(const[i,s]of Z.entries()){const fen=c.fen();ctx.bar(i/Z.length);if(c.turn()!=p.side||i<p.ab||schnell){await ctx.pause(i<p.ab?450:700);await setze(ctx,c,s,p.titel);continue}
  von++;ctx.ask(SATZ.raten,'',von==1?undefined:null);ctx.acts([['Tipp',()=>ctx.B.hint(lan(fen,s)[0])],['Zeig den Zug',()=>ctx.brich({zeig:1})],['Nur zusehen',()=>{schnell=true;ctx.brich({zeig:1})}]]);const a=await ctx.input(p.side);ctx.alive();ctx.acts([]);ctx.ask('');
  if(a.zeig){von--;await setze(ctx,c,s,p.titel);continue}if(ohne(a.m.san)==ohne(s)){ok++;c.move(s);ctx.line(p.titel,c);ctx.say(SATZ.meister,'good',ok==1?undefined:null);continue}
  const u=await urteile(ctx,T,-1,fen,a.m.san);ctx.alive();if(u.v<GUT)ok++;ctx.say(u.v<GUT?SATZ.gut_auch:SATZ.nicht,u.v<GUT?'good':'trap');ctx.say(de(s)+'.');if(u.v>=FEHLER&&u.antwort[0])await zeigeFolge(ctx,a.m.after,u.antwort.slice(0,1));ctx.B.set(fen);await ctx.still(500);await setze(ctx,c,s,p.titel)}
 ctx.bar(1);ctx.say(p.ende,'good');if(von)ctx.say(`${ok} von ${von} Zügen gut.`,'stat',null);return{ok,von,fen:c.fen()}}
