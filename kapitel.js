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
 T.orte=K.fallen.flatMap(f=>f.orte.map(([weg,zug,text,zeig])=>({falle:f,weg,zug,text,zeig,n:geh(T,weg),opfer:andere(f.wer)})));
 T.frei=K.fallen.flatMap(f=>f.frei.map(([weg,zug,text,zeig])=>({falle:f,weg,zug,text,zeig,frei:true,n:geh(T,weg),opfer:andere(f.wer)})));return T}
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

// GE.5/GE.6: Folge je Ort zum Ansehen. art 'f' = nach dem Köder die Strafe (freier Zug: wie es weitergeht), 'b' = statt des Köders der bessere Zug.
// Daten: o.zeig = {f, b} (Schritte wie in folgen.js); ohne Daten die beste Folge aus dem Baum ohne Sätze. -> Folge für Fo.zeige (ctx.zeig)
export const zugNr=(c,san)=>`${c.moveNumber()}${c.turn()=='w'?'.':'…'} ${de(san)}`;
// „Am besten ist:“ nie allein: wer, statt welches Zuges, welcher Zug (c = Stellung vor dem Zug)
export const besserSatz=(c,statt,best)=>`Besser als ${zugNr(c,statt)} ist für ${c.turn()=='w'?'Weiß':'Schwarz'} ${zugNr(c,best)}.`;
// GE.3: Jede Blase ein ganzer Satz mit dem Zug darin (nie „Darauf kommt:“ und der Zug als eigene Blase); alle Fassungen aus Baum und Fallen zählt texte(K,T) auf
const ROCH={'O-O':'kurz rochieren','O-O-O':'lang rochieren'};
export const willSatz=(wer,san)=>`${wer=='w'?'Weiß':'Schwarz'} will ${ROCH[ohne(san)]||de(san)+' spielen'}.`;
// Zug im Satz ohne Nummer (die Stellung steht auf dem Brett; „20. Sxe5“ und „20… Sxe5“ wären für die Stimme derselbe Clip)
const zugWort=san=>({'O-O':'die kurze Rochade','O-O-O':'die lange Rochade'})[ohne(san)]||de(san);
export const daraufSatz=san=>`Darauf kommt ${zugWort(san)}.`;
export const partieSatz=san=>`In der Partie kam ${zugWort(san)}.`;
// Vorausschauen: die Züge, die man sich vorstellen soll (c = Stellung davor)
export function vorausSatz(c,zug){const erst=c.turn(),nr=c.moveNumber();return'Es folgen '+zug.map((s,j)=>{const p=(erst=='b')+j;return(p%2?j?'':`${nr}… `:`${nr+(p>>1)}. `)+de(s)}).join(' ')+'.'}
export function ortFolge(T,o,art,side=o.opfer){const vor=stellung(T,o.weg),z=o.zeig?.[art];let s=o.weg,schritte=z;
 if(art=='f'){s=(o.weg+' '+o.zug).trim();if(!z){const e=kante(T,o.n,o.zug);schritte=(e&&e[4]>=0?folge(T,e[4],4):[]).map(m=>[m,''])}if(o.frei)schritte=[o.text,...schritte]}
 else if(!z){const b=T.k[o.n]?.[0]?.[0];schritte=b?[[b,besserSatz(vor,o.zug,b)],o.text]:[o.text]}
 return{id:`ort:${o.falle.id}:${o.weg}:${o.zug}:${art}`,side,titel:o.falle.titel,teile:[{k:art=='b'?'Besser':o.frei?'So geht es weiter':'Die Strafe',s:(T.start+' '+s).trim(),z:schritte}]}}
// Halbzüge einer Folge: [{san, t}], t = Satz beim letzten Zug seines Schritts (wie folgen.js bilder)
export const halbzuege=z=>z.flatMap(x=>{if(typeof x=='string')return[];const m=x[0].split(' ').filter(Boolean);return m.map((san,i)=>({san,t:i==m.length-1?x[1]:''}))});
// Werte für die Leiste (cp aus Sicht von Weiß) je Stellung der Folge, nie live: W (kapitel/<id>-folgen.json, tools/kapitel-orte.mjs, Stockfish Tiefe 24), sonst aus dem
// Baum (dort oft flacher gerechnet: nach 7…Sf6? 8.Sg5 Le6 9.Sxe6 fxe6 10.Lxe6 sagt der Baum +2,3, Tiefe 24 +3,5)
export function folgeWerte(T,F,W={}){const t=F.teile[0],c=new Chess,o={};for(const m of t.s.split(' ').filter(Boolean))c.move(m);let n=geh(T,t.s.split(' ').slice(T.start.split(' ').length).join(' '));
 const setze=(cp)=>{const f=c.fen();if(W[f])o[f]=W[f][0];else if(cp!=null)o[f]=cp};
 const bester=n=>n>=0&&T.k[n].length?(T.farbe(n)=='w'?1:-1)*T.k[n][0][1]:null;setze(bester(n));
 for(const{san}of halbzuege(t.z)){const e=kante(T,n,san),w=n>=0&&e?(T.farbe(n)=='w'?1:-1)*e[1]:null;c.move(san);n=e?e[4]:-1;setze(c.isCheckmate()?(c.turn()=='w'?-1e4:1e4):w)}return o}
// Alle Stellungen der Folgen (für tools/kapitel-orte.mjs und die Werkzeuge, die kapitel/<id>-folgen.json schreiben)
export function ortFens(T){const o=new Set;for(const x of[...T.orte,...T.frei])for(const a of x.frei?['f']:['f','b']){const t=ortFolge(T,x,a).teile[0],c=new Chess;for(const m of t.s.split(' ').filter(Boolean))c.move(m);o.add(c.fen());for(const{san}of halbzuege(t.z)){c.move(san);o.add(c.fen())}}return[...o]}
// Bilanz in Worten: Bewertung (halbe Bauern) und Material getrennt. Endliche Sätze (wertSaetze), damit sie als ganze Clips aufgenommen werden können.
const HALB=['','einen halben Bauern','einen Bauern','anderthalb Bauern','zwei Bauern','zweieinhalb Bauern','drei Bauern','dreieinhalb Bauern','vier Bauern','viereinhalb Bauern','fünf Bauern','mehr als fünf Bauern'];
const FARBE=w=>w?'Weiß':'Schwarz';
export function wertSatz(cp,jetzt=true,fen){if(cp==null)return'';const we=cp>0;
 if(Math.abs(cp)>9000){if(fen&&new Chess(fen).isCheckmate())return`${FARBE(!we)} ist matt.`;return jetzt?`${FARBE(we)} kann matt setzen.`:`Vorher konnte ${FARBE(we)} schon matt setzen.`}
 const h=Math.min(11,Math.round(Math.abs(cp)/50));if(!h)return jetzt?'Jetzt ist es ausgeglichen.':'Vorher stand es ausgeglichen.';return jetzt?`Jetzt steht ${FARBE(we)} um ${HALB[h]} besser.`:`Vorher stand ${FARBE(we)} um ${HALB[h]} besser.`}
const ZAHL=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht'],ART=[['q','Dame','Damen','eine'],['r','Turm','Türme','einen'],['m','Figur','Figuren','eine'],['p','Bauern','Bauern','einen']];
const menge=(n,[,e,m,a])=>n==1?`${a} ${e}`:`${ZAHL[n]||n} ${m}`,liste=l=>l.length>1?l.slice(0,-1).join(', ')+' und '+l.at(-1):l[0]||'';
// Material aus Sicht von wer ('w'|'b'): Springer und Läufer zählen als Figur
export function materialSatz(fen,wer='w'){const z={w:{q:0,r:0,m:0,p:0},b:{q:0,r:0,m:0,p:0}};for(const ch of fen.split(' ')[0]){const k=ch.toLowerCase(),f=ch==k?'b':'w';if('nb'.includes(k))z[f].m++;else if(k in z[f])z[f][k]++}
 const d=ART.map(a=>[a,z[wer][a[0]]-z[andere(wer)][a[0]]]),mehr=d.filter(x=>x[1]>0).map(([a,n])=>menge(n,a)),weniger=d.filter(x=>x[1]<0).map(([a,n])=>menge(-n,a));
 if(!mehr.length&&!weniger.length)return'Beim Material ist es gleich.';return`Beim Material hat ${FARBE(wer=='w')} ${[mehr.length&&liste(mehr)+' mehr',weniger.length&&liste(weniger)+' weniger'].filter(Boolean).join(' und ')}.`}
// Bilanz nach einer Folge: vorher (cp vor dem Köder, nur bei der Strafe), jetzt, Material aus Sicht der Seite, die besser steht
export function bilanz(vor,cp,fen){const o=[];if(vor!=null)o.push(wertSatz(vor,false));if(cp!=null){o.push(wertSatz(cp,true,fen));if(Math.abs(cp)<=9000)o.push(materialSatz(fen,cp>=0?'w':'b'))}return o.filter(Boolean)}
export const wertSaetze=()=>{const o=[];for(const j of[true,false])for(const s of[1,-1])for(let h=0;h<=11;h++)o.push(wertSatz(s*h*50,j));for(const w of[1,-1])o.push(wertSatz(w*1e4,true),wertSatz(w*1e4,false),`${FARBE(w<0)} ist matt.`);return[...new Set(o)]};

// ---------- 4. Oberfläche. ctx wie bei baum.js, dazu analyse, wert, zeig(folge), brich(x) (beendet input), weiter(fen,side), still
export const SATZ={richtig:'Richtig erkannt.',falle:'Das war eine Falle.',sicher:'Der Zug ist gut.',fehl_sicher:'Nein, der Zug ist in Ordnung.',fehl_falle:'Nein, das ist eine Falle.',strafe:'Jetzt zeig, wie man sie bestraft.',dran:'Du bist am Zug.',noch:'Versuch es noch einmal.',
 blick:'Ist dieser Zug gut, oder tappt man in eine Falle?',du_b:'Ich spiele Weiß. Spiel du Caro-Kann.',du_w:'Jetzt bist du Weiß, und ich spiele Caro-Kann.',ich_stelle:'Ich stelle dir eine Falle. Tapp nicht hinein.',du_stellst:'Stell mir eine Falle. Der Tipp zeigt dir den Weg.',beide:'Heute sage ich nicht, wann eine Falle kommt.',uhr:'An der kritischen Stelle läuft die Uhr. Zehn Sekunden.',
 spaeter:'Wir steigen ein paar Züge später ein.',halt:'Halt kurz an. Hier liegt eine Falle.',mein_fehler:'Halt kurz an. Mein letzter Zug war ein Fehler.',getappt:'Du bist in die Falle getappt.',vermieden:'Falle erkannt und vermieden.',genau:'Genau, das ist die Strafe.',bestraft:'Genau, das bestraft meinen Fehler.',mehr:'Da war mehr drin. Was hat mein letzter Zug hergegeben?',teuer:'Dieser Zug kostet zu viel.',ungenau:'Spielbar, aber ungenau.',
 keine:'Diesmal kam keine Falle aufs Brett. Dein Weg war trotzdem gesund.',wegvon:'Der Zug ist gut, führt aber von der Falle weg. Probier einen anderen.',fertig:'Runde geschafft.',theorie:'Spiel den Hauptweg selbst. Andere gute Züge erkenne ich an.',auch:'Auch gut. Wir bleiben beim Hauptweg.',ende_linie:'Bis hierher reicht der Hauptweg. Gut gespielt.',
 voraus:'Stell dir die Züge nur im Kopf vor. Welcher Zug ist danach richtig?',voraus_ja:'Richtig vorausgesehen.',voraus_nein:'Schau, was auf dem Brett steht.',halten:'Halte, was du hast.',weg:'Damit gibst du zu viel her.',gehalten:'Gehalten. Genau so geht das.',raten:'Rate den nächsten Zug.',erste:'Die erste Partie spielen wir mit Ankündigung.',vorab:'Zuerst ziehe ich die Anfangszüge vor, danach bist du am Zug.',vorab_schnell:'Kennst du sie schon, tipp auf Weiterspielen.',
 frei_einf:'Die Einführung zeigt dir zuerst die Idee, die Zugfolge und die Muster.',frei_abfr:'Ein paar Fallen zeige ich dir zuerst in den Abfragen.',frei_frage_e:'Willst du erst die Einführung sehen?',frei_frage_a:'Willst du erst die Abfragen machen?',erst_zeigen:'Diese Fallen zeige ich dir zuerst.',meister:'Genau wie in der Partie.',selbst:'Jetzt spielst du die Folge selbst weiter.',gut_auch:'Auch ein guter Zug.',nicht:'Hier gab es Besseres.'};
// Ansage zu Beginn einer Partie: nennt das Kapitel eigene Sätze (du_b, du_w), gelten die
export const satz=K=>({...SATZ,...K.saetze});
export const texte=(K,T=null)=>[...new Set([...Object.values(satz(K)),K.titel+'.',...K.fallen.flatMap(f=>[f.titel+'.',f.muster,...[...f.orte,...f.frei].flatMap(o=>[o[2],...['f','b'].flatMap(a=>(o[3]?.[a]||[]).map(x=>typeof x=='string'?x:x[1]))])]),...wertSaetze(),...materialSaetze(K),...K.theorie.flatMap(t=>[t.titel+'.',...t.z.filter(Array.isArray).map(x=>x[1])]),...K.pruef.flatMap(p=>[p.titel+'.',p.text,...p.tipps]),...K.partien.flatMap(p=>[p.titel+'.',p.intro,p.ende,...partieSaetze(K,p)]),...(T?baumSaetze(K,T):[])])];
// GE.3: Sätze aus Baum und Fallen (T = lade(K, kapitel/<id>.json)). Fallen-Blick: Lage und Zug je Ort; Partie und Hauptweg: „Darauf kommt …“ nach einem teuren Zug
// im Baum, „Besser als …“ nach einem ungenauen; Vorausschauen: jede Frage, die vorausFrage stellen kann. Nur Züge außerhalb des Baums (Stockfish) bleiben Rückfall:
// daraufSatz in pruefen und abseits des Baums, besserSatz mit Stockfish-Zug; die Stimme setzt sie dann aus Stücken zusammen, wenn kein ganzer Clip passt.
function baumSaetze(K,T){const o=[],h0=stellung(T).history().length,an=n=>{const p=h0+T.tiefe[n];return{moveNumber:()=>(p>>1)+1,turn:()=>p%2?'b':'w'}};
 for(const x of[...T.orte,...T.frei])o.push(lage(K,stellung(T,x.weg)),willSatz(x.opfer,x.zug));
 for(const[n,z]of T.k.entries())if(T.tiefe[n]!=null&&z.length)for(const e of z){const v=verlust(T,n,e[0]);if(v>=FEHLER){if(e[4]>=0&&T.k[e[4]].length)o.push(daraufSatz(T.k[e[4]][0][0]))}
  else if(v>=GUT&&ohne(z[0][0])!=ohne(e[0]))o.push(besserSatz(an(n),e[0],z[0][0]))}
 for(const L of K.theorie){const z=L.z.map(sanVon);for(let t=2;t<=6;t++)for(let ab=0;ab<Math.max(1,z.length-t);ab++){const soll=z[ab+t],n=soll?geh(T,z.slice(0,ab+t).join(' ')):-1;if(n<0||!(verlust(T,n,soll)<GUT))continue;
  const f=T.k[n].filter(e=>verlust(T,n,e[0])>=8&&ohne(e[0])!=ohne(soll));if(f.length<2)continue;const c=stellung(T,z.slice(0,ab).join(' '));o.push(vorausSatz(c,z.slice(ab,ab+t)));for(const s of z.slice(ab,ab+t))c.move(s);for(const e of f)o.push(besserSatz(c,e[0],soll))}}
 return o}
// Musterpartie: der Partiezug, wenn der eigene Versuch abweicht
function partieSaetze(K,p){const c=new Chess,o=[];for(const m of K.start.split(' ').filter(Boolean))c.move(m);for(const[i,s]of p.z.split(' ').entries()){if(c.turn()==p.side&&i>=p.ab)o.push(partieSatz(s));c.move(s)}return o}
// Material am Ende jeder gezeigten Folge, aus Sicht beider Seiten (welche besser steht, sagt erst die Bewertung)
function materialSaetze(K){const o=[];for(const f of K.fallen)for(const x of[...f.orte,...f.frei])for(const a of['f','b']){const z=x[3]?.[a];if(!z)continue;const c=new Chess;
  for(const m of (K.start+' '+(a=='f'?x[0]+' '+x[1]:x[0])).split(' ').filter(Boolean))c.move(m);for(const{san}of halbzuege(z))c.move(san);o.push(materialSatz(c.fen(),'w'),materialSatz(c.fen(),'b'))}return o}
const klar=c=>{c.talk.replaceChildren();c.ask('')},lan=(fen,san)=>{const m=new Chess(fen).move(san);return[m.from,m.to]};
async function setze(ctx,c,san,wo){const m=c.move(san);ctx.B.set(c.fen(),{last:m});ctx.tick();ctx.line(wo,c);return m}
// Kurze Antwort am Brett; die Leiste läuft mit (Baum ab Knoten n, sonst ctx.W) und ist danach wieder leer
async function zeigeFolge(ctx,fen,sans,T,n=-1){const c=new Chess(fen);for(const s of sans){await ctx.pause(900);const e=T&&n>=0?kante(T,n,s):null,w=e?(T.farbe(n)=='w'?1:-1)*e[1]:null,m=c.move(s);n=e?e[4]:-1;ctx.B.set(c.fen(),{last:m});ctx.tick();ctx.wert?.(c.isCheckmate()?(c.turn()=='w'?-1e4:1e4):ctx.W?.[c.fen()]?.[0]??w)}await ctx.pause(1300);ctx.wert?.(null)}
// GE.6: Folge zum Ort am Brett (Abspieler wie „Zeig mir“: Pause, Zurück, Vor), danach die Bilanz in Worten; „Noch einmal zeigen“ oder „Weiter“.
// vor: Bilanz mit „Vorher …“ (Wert der Stellung vor dem Köder bzw. vor dem guten Zug)
export const NOCHMAL='Noch einmal zeigen';
async function vorfuehren(ctx,T,o,art,vor=art=='f',side){const F=ortFolge(T,o,art,side),w=folgeWerte(T,F,ctx.W),t=F.teile[0],H=halbzuege(t.z),c=new Chess,v0=vor?folgeWerte(T,ortFolge(T,{...o,zeig:{b:[]}},'b'),ctx.W):{};
 for(const m of t.s.split(' ').filter(Boolean))c.move(m);const s0=c.fen();for(const{san}of H)c.move(san);const B=bilanz(vor?v0[stellung(T,o.weg).fen()]??null:null,w[c.fen()]??null,c.fen());
 for(;;){if(ctx.zeig)await ctx.zeig(F,w);else{ctx.B.set(s0);for(const x of t.z)if(typeof x=='string')ctx.say(x);await zeigeFolge(ctx,s0,H.map(h=>h.san));for(const h of H)if(h.t)ctx.say(h.t)}ctx.alive();
  for(const x of B)ctx.say(x,'stat');const v=await ctx.choose([['Weiter',1,1],[NOCHMAL,'w']]);ctx.alive();ctx.wert?.(null);if(v!='w')return}}
// Wie gut ist san? Erst der Baum, sonst Stockfish. -> {v: Verlust in Prozentpunkten, best, antwort:[san…]}
async function urteile(ctx,T,n,fen,san){const e=kante(T,n,san);if(e)return{v:verlust(T,n,san),best:T.k[n][0][0],antwort:e[4]>=0?folge(T,e[4],3):[],cp:e[1]};
 const c=new Chess(fen),m=c.move(san);if(c.isCheckmate())return{v:0,best:san,antwort:[],cp:1e4};const[a]=await ctx.analyse(fen,{ms:350}),b=c.isGameOver()?null:(await ctx.analyse(c.fen(),{ms:350}))[0],cp=b?-b.cp:0,zug=(f,u)=>{try{return new Chess(f).move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san}catch{return null}};
 return{v:a.pv[0]==m.lan?0:Math.max(0,g(a.cp)-g(cp)),best:zug(fen,a.pv[0]),antwort:b?[zug(m.after,b.pv[0])].filter(Boolean):[],cp}}
async function gegner(ctx,T,n,c,P){const e=n>=0&&T.k[n].length?coachZug(T,n,P):null;if(e)return e[0];const r=await ctx.analyse(c.fen(),{ms:300,elo:ctx.elo});return c.moves({verbose:true}).find(m=>m.lan==(r.best||r[0].pv[0])).san}

export async function blick(ctx,T,fallen,{n=6,uhr=false}={}){const R=blickRunde(T,fallen,n);let ok=0;klar(ctx);
 for(const[i,o]of R.entries()){const c=stellung(T,o.weg),fen=c.fen(),letzt=c.history({verbose:true}).at(-1);ctx.talk.replaceChildren();ctx.bar(i/R.length);ctx.B.set(fen,{side:o.opfer,last:letzt});ctx.line('Fallen-Blick',c);if(!i)ctx.say(lage(T.K,c));await ctx.still(700);
  ctx.wert?.(null);const[a,b]=lan(fen,o.zug);ctx.B.arrows([[a,b,'#1f6fb2']]);ctx.say(willSatz(o.opfer,o.zug));ctx.ask(SATZ.blick);const t0=Date.now(),v=await ctx.choose([['Guter Zug','g'],['Falle!','f']]);ctx.alive();ctx.ask('');
  const sek=(Date.now()-t0)/1e3,ja=(v=='f')==o.falsch;if(ja)ok++;ctx.say(ja?SATZ.richtig:o.falsch?SATZ.fehl_falle:SATZ.fehl_sicher,ja?'good':'trap');
  if(uhr&&ja&&sek>ZEIT)ctx.say(`${Math.round(sek)} Sekunden. Das geht noch schneller.`,'stat',null);
  // GE.5/GE.6: nach jeder Antwort die Folge am Brett. Falle: erst die Strafe (wer „Falle!“ sagt, zieht sie zuerst selbst), dann der bessere Zug auf der Stellung davor
  await setze(ctx,c,o.zug,'Fallen-Blick');await ctx.pause(500);if(o.falsch){if(ja)await strafe(ctx,T,c,kante(T,o.n,o.zug)[4],o.falle);await vorfuehren(ctx,T,o,'f');await vorfuehren(ctx,T,o,'b',false)}
  else await vorfuehren(ctx,T,o,'f')}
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
 const hilft=S==1&&offen[0]?.falle.wer==ich,vor=einstieg(T,offen,gew,ich,Math.random,hilft);let P=plane(),n=geh(T,vor),c=stellung(T,vor),treffer=0,fehler=0,nach=0,ruhe=0,strafK=null,skr=null;const erg=[];klar(ctx);ctx.wert?.(null);
 ctx.B.set(new Chess().fen(),{side:ich});ctx.say(satz(T.K)['du_'+ich]);if(S<S0)ctx.say(SATZ.erste);
 if(S==1){const f=offen[0].falle;ctx.say(f.wer==ich?SATZ.du_stellst:SATZ.ich_stelle);ctx.say(f.titel+'.');ctx.say(f.muster)}else ctx.say(S==2?SATZ.beide:SATZ.uhr);if(gp<3){ctx.say(SATZ.vorab);ctx.say(SATZ.vorab_schnell)}if(vor)ctx.say(SATZ.spaeter);
 {const d=new Chess();for(const s of (T.start+' '+vor).trim().split(' ')){const m=d.move(s);await ctx.pause(VOR_MS);ctx.B.set(d.fen(),{last:m});ctx.tick()}ctx.sprungEnde()}
 const knoepfe=(fen,tipp)=>ctx.acts([['Tipp',tipp],['Aufhören',()=>ctx.brich({aus:1})]]);
 for(;;){if(c.isGameOver())break;const dran=c.turn(),fen=c.fen();ctx.line(wo,c);
  if(dran!=ich){// Zug des Coachs
   await ctx.pause(550);const sk=skr?.[0];if(sk&&c.moves().some(m=>ohne(m)==ohne(sk.san))){skr.shift();await setze(ctx,c,sk.san,wo);n=kante(T,n,sk.san)?.[4]??-1;if(sk.t)ctx.say(sk.t);continue}skr=null;
   const o=offen.find(o=>o.n==n&&o.opfer!=ich);
   if(o&&(S<3||Math.random()<.8)){await setze(ctx,c,o.zug,wo);n=kante(T,n,o.zug)[4];strafK={o,erst:true,nach:o.falle.nach};skr=halbzuege(ortFolge(T,o,'f').teile[0].z);if(S==1)ctx.say(SATZ.mein_fehler,'trap');continue}
   if(o)offen=offen.filter(x=>x!=o);
   const s=await gegner(ctx,T,n,c,P);ctx.alive();await setze(ctx,c,s,wo);n=kante(T,n,s)?.[4]??-1;continue}
  // Zug des Spielers
  const krit=offen.find(o=>o.n==n&&o.opfer==ich),t0=Date.now();let versuch=0,ab=0,hilfe=false,uhr;
  if(krit&&S==1)ctx.say(SATZ.halt,'trap');
  if(S==3&&(krit||strafK?.erst)){const z=()=>ctx.ask(`Deine Zeit: ${Math.max(0,ZEIT-Math.floor((Date.now()-t0)/1e3))} Sekunden.`,'',null);z();uhr=setInterval(()=>{try{ctx.alive();z()}catch{clearInterval(uhr)}},500)}else ctx.ask(strafK?.erst&&S==1?SATZ.strafe:SATZ.dran,'',strafK?.erst&&S==1?undefined:null);
  let zug;try{for(;;){knoepfe(fen,async()=>{hilfe=true;const e=n>=0&&T.k[n].length?(strafK||krit?T.k[n][0]:wegZug(T,n,P)):null,p=e?lan(fen,e[0]):await ctx.analyse(fen,{ms:400}).then(r=>[r[0].pv[0].slice(0,2),r[0].pv[0].slice(2,4)]);if(ctx.B.game.fen()==fen)ctx.B.arrows([p])});
   const a=await ctx.input(ich);ctx.alive();if(a.aus){clearInterval(uhr);ctx.ask('');ctx.acts([]);return{erg,treffer,fehler,aus:true,fen,S}}ctx.acts([]);
   const sek=(Date.now()-t0)/1e3,u=await urteile(ctx,T,n,fen,a.m.san);ctx.alive();
   if(krit&&ohne(a.m.san)==ohne(krit.zug)){clearInterval(uhr);versuch++;ctx.ask('');ctx.say(SATZ.getappt,'trap');ctx.say(krit.falle.titel+'.');await vorfuehren(ctx,T,krit,'f');klar(ctx);ctx.B.set(fen);ctx.say(SATZ.noch);continue}
   if(strafK&&u.v>=(strafK.erst?GUT:FEHLER)){versuch++;ctx.say(SATZ.mehr,'trap');await ctx.pause(700);ctx.B.set(fen);continue}
   if(u.v>=FEHLER){versuch++;fehler++;ctx.say(SATZ.teuer,'trap');if(u.antwort[0]){ctx.say(daraufSatz(u.antwort[0]));await zeigeFolge(ctx,a.m.after,u.antwort,T,kante(T,n,a.m.san)?.[4]??-1)}ctx.B.set(fen);ctx.say(SATZ.noch);if(versuch>1&&u.best)ctx.B.hint(lan(fen,u.best)[0]);continue}
   // Stufe 1, du stellst die Falle: gesunde Züge, die von ihr wegführen, noch einmal
   const zn=kante(T,n,a.m.san)?.[4]??-1;if(S==1&&!strafK&&!krit&&!erg.length&&offen[0]?.falle.wer==ich&&n>=0&&P[n]>.02&&!(zn>=0&&P[zn]>.02)){hilfe=true;ctx.say(SATZ.wegvon);await ctx.pause(500);ctx.B.set(fen);{const p=lan(fen,wegZug(T,n,P)[0]);ab++?ctx.B.arrows([p]):ctx.B.hint(p[0])}continue}
   zug={san:a.m.san,u,sek};break}}finally{clearInterval(uhr)}
  ctx.ask('');const sauber=!versuch&&!hilfe;
  if(krit){buche(st,krit.falle,'m',{ok:sauber,weg:krit.weg,sek:zug.sek,tag:ctx.tag});ctx.save();erg.push([krit.falle,'m',sauber]);if(sauber)treffer++;ctx.say(SATZ.vermieden,'good');if(S>1)ctx.say(krit.falle.titel+'.');if(!sauber||S==1)ctx.say(krit.text);offen=offen.filter(o=>o.falle!=krit.falle);P=plane();await ctx.pause(500)}
  else if(strafK?.erst){const o=strafK.o;buche(st,o.falle,'s',{ok:sauber,weg:o.weg,sek:zug.sek,tag:ctx.tag});ctx.save();erg.push([o.falle,'s',sauber]);if(sauber)treffer++;ctx.say(SATZ.bestraft,'good');if(S>1)ctx.say(o.falle.titel+'.');offen=offen.filter(x=>x.falle!=o.falle);P=plane();
   // GE.5: erst die Folge zum Ansehen (Brett aus der eigenen Sicht), dann spielt der Lernende sie selbst weiter; mit Uhr (Stufe 3) ohne Unterbrechung
   if(S<3){await vorfuehren(ctx,T,o,'f',false,ich);klar(ctx);const d=new Chess(fen),m=d.move(zug.san);ctx.B.set(d.fen(),{side:ich,last:m});ctx.say(SATZ.selbst)}}
  else if(zug.u.v>=GUT){ctx.say(SATZ.ungenau,'stat');if(zug.u.best&&ohne(zug.u.best)!=ohne(zug.san)){ctx.say(besserSatz(c,zug.san,zug.u.best),'stat',null);ctx.B.set(fen);ctx.B.arrows([lan(fen,zug.u.best)]);await ctx.pause(1600);const d=new Chess(fen),m=d.move(zug.san);ctx.B.set(d.fen(),{last:m})}}
  {const sk=skr?.[0];if(sk&&ohne(sk.san)==ohne(zug.san)){skr.shift();if(sk.t)ctx.say(sk.t)}else skr=null}
  c.move(zug.san);n=kante(T,n,zug.san)?.[4]??-1;ctx.line(wo,c);
  if(strafK){if(strafK.nach--<=0)strafK=null;else strafK.erst=false}
  // Ende: keine Falle mehr erreichbar (nach einer Falle noch ein ruhiger Zug), oder der Baum ist zu Ende; die gezeigte Folge (skr) wird erst zu Ende gespielt
  const p=n>=0?(T.k[n].length?P[n]:0):0;if(!strafK&&!skr?.length&&(p<(erg.length?.12:.02))&&(ruhe++>=(erg.length?1:3)))break}
 ctx.ask('');ctx.acts([]);st.p=gp+1;ctx.save();if(!erg.length)ctx.say(SATZ.keine);else ctx.say(SATZ.fertig,'good');return{erg,treffer,fehler,fen:c.fen(),S}}

// Mehrere kurze Partien hintereinander. Rückgabe wie spiel (letzte Partie), treffer und von über alle
export async function runde(ctx,T,o,partien=2){let r,treffer=0,von=0;for(let i=0;i<partien;i++){r=await spiel(ctx,T,o);treffer+=r.treffer;von+=r.erg.length;if(r.aus||i==partien-1)break;const v=await ctx.choose([[`Nächste Partie (${i+2} von ${partien})`,'n',1],['Aufhören','x']]);ctx.alive();if(v=='x')break}
 if(von&&!r.aus)ctx.say(`${treffer} von ${von} Fallen sauber gelöst.`,'stat',null);return{...r,treffer,von}}

export async function theorieSpiel(ctx,T,L,ich){const c=stellung(T);let n=0,fehler=0;const wo=L.titel;klar(ctx);ctx.B.set(c.fen(),{side:ich});ctx.say(L.titel+'.');ctx.say(SATZ.theorie);await ctx.pause(500);
 for(const[i,x]of L.z.entries()){const san=sanVon(x),fen=c.fen();ctx.bar(i/L.z.length);
  if(c.turn()==ich){let v=0;ctx.ask(SATZ.dran,'',null);for(;;){ctx.acts([['Tipp',()=>{fehler++;const[a,b]=lan(fen,san);v++?ctx.B.arrows([[a,b]]):ctx.B.hint(a)}]]);const{m}=await ctx.input(ich);ctx.alive();ctx.acts([]);if(ohne(m.san)==ohne(san)){c.move(m.san);break}
    const u=await urteile(ctx,T,n,fen,m.san);ctx.alive();if(u.v<GUT){ctx.say(SATZ.auch,'good');await ctx.pause(500);ctx.B.set(fen);await ctx.still(250);await setze(ctx,c,san,wo);break}
    fehler++;ctx.say(u.v>=FEHLER?SATZ.teuer:SATZ.ungenau,'trap');if(u.v>=FEHLER&&u.antwort[0]){ctx.say(daraufSatz(u.antwort[0]));await zeigeFolge(ctx,m.after,u.antwort.slice(0,2),T,kante(T,n,m.san)?.[4]??-1)}ctx.B.set(fen);if(++v>1){const[a,b]=lan(fen,san);ctx.B.arrows([[a,b]])}}ctx.ask('')}
  else{await ctx.pause(550);await setze(ctx,c,san,wo)}
  ctx.line(wo,c);if(Array.isArray(x)){ctx.say(x[1]);await ctx.pause(300)}n=kante(T,n,san)?.[4]??-1}
 ctx.bar(1);ctx.say(SATZ.ende_linie,'good');return{fehler,fen:c.fen()}}

export async function voraus(ctx,T,linien,{n=4,tiefe=2}={}){let ok=0,t=tiefe;const da=new Set;klar(ctx);for(let i=0;i<n;i++){let F;for(let j=0;j<12;j++){F=vorausFrage(T,linien,t)||vorausFrage(T,linien,2);if(!F||!da.has(F.n))break}if(!F)break;da.add(F.n);const c=stellung(T,F.vor),erst=c.turn();ctx.talk.replaceChildren();ctx.bar(i/n);const dran=F.zug.length%2?andere(erst):erst;
  ctx.B.set(c.fen(),{side:dran,last:c.history({verbose:true}).at(-1)});ctx.wert?.(null);ctx.line('Vorausschauen',c);ctx.say(vorausSatz(c,F.zug));ctx.ask(SATZ.voraus);
  const v=await ctx.choose(F.wahl.map(s=>[de(s),s]));ctx.alive();ctx.ask('');const ja=v==F.soll;if(ja)ok++;ctx.say(ja?SATZ.voraus_ja:SATZ.voraus_nein,ja?'good':'trap');
  for(const s of F.zug){await ctx.pause(650);await setze(ctx,c,s,'Vorausschauen')}
  if(!ja){const e=kante(T,F.n,v);if(e?.[4]>=0&&T.k[e[4]].length){const f=c.fen();await zeigeFolge(ctx,f,[v,...folge(T,e[4],1)],T,F.n);ctx.B.set(f)}ctx.say(besserSatz(c,v,F.soll),'',null)}await ctx.pause(500);await setze(ctx,c,F.soll,'Vorausschauen');t=Math.max(2,Math.min(6,t+(ja?1:-1)));await ctx.choose([['Weiter',1,1]]);ctx.alive()}
 ctx.bar(1);ctx.say(`${ok} von ${n} richtig vorausgesehen.`,'',null);return{ok,tiefe:t}}

export async function pruefen(ctx,T,p,ich=p.side){const c=p.fen?new Chess(p.fen):stellung(T,p.weg);let n=0,sauber=true,h=0;klar(ctx);ctx.B.set(c.fen(),{side:ich});ctx.say(p.titel+'.');ctx.say(p.text);
 while(n<p.zuege&&!c.isGameOver()){const fen=c.fen();if(c.turn()!=ich){await ctx.pause(400);const r=await ctx.analyse(fen,{ms:300,elo:ctx.elo});ctx.alive();await setze(ctx,c,c.moves({verbose:true}).find(m=>m.lan==(r.best||r[0].pv[0])).san,p.titel);continue}
  ctx.bar(n/p.zuege);ctx.ask(`${SATZ.halten} Zug ${n+1} von ${p.zuege}.`,'',null);ctx.acts([['Tipp',async()=>{if(h<p.tipps.length)return ctx.say(p.tipps[h++]);sauber=false;const[b]=await ctx.analyse(fen,{ms:600});if(ctx.B.game.fen()==fen)ctx.B.arrows([[b.pv[0].slice(0,2),b.pv[0].slice(2,4)]])}],['Aufhören',()=>ctx.brich({aus:1})]]);
  const a=await ctx.input(ich);ctx.alive();ctx.acts([]);if(a.aus){ctx.ask('');return{aus:true,fen}}const d=new Chess(a.m.after);let cp=d.isCheckmate()?1e4:0,r;if(!d.isGameOver()){[r]=await ctx.analyse(a.m.after,{ms:450});ctx.alive();cp=-r.cp}
  if(cp<p.min){const[b]=await ctx.analyse(fen,{ms:450});ctx.alive();if(b.cp>=p.min||g(b.cp)-g(cp)>=FEHLER){sauber=false;ctx.say(SATZ.weg,'trap');if(r){const m=d.move({from:r.pv[0].slice(0,2),to:r.pv[0].slice(2,4),promotion:r.pv[0][4]});ctx.say(daraufSatz(m.san));await zeigeFolge(ctx,a.m.after,[m.san])}ctx.B.set(fen);continue}}
  c.move(a.m.san);ctx.line(p.titel,c);n++}
 ctx.bar(1);ctx.ask('');ctx.say(SATZ.gehalten,'good');return{ok:sauber,fen:c.fen()}}

export async function mitraten(ctx,T,p){const c=stellung(T),Z=p.z.split(' ');let ok=0,von=0,schnell=false;klar(ctx);ctx.B.set(c.fen(),{side:p.side});ctx.say(p.titel+'.');ctx.say(p.intro);await ctx.pause(400);
 for(const[i,s]of Z.entries()){const fen=c.fen();ctx.bar(i/Z.length);if(c.turn()!=p.side||i<p.ab||schnell){await ctx.pause(i<p.ab?450:700);await setze(ctx,c,s,p.titel);continue}
  von++;ctx.ask(SATZ.raten,'',von==1?undefined:null);ctx.acts([['Tipp',()=>ctx.B.hint(lan(fen,s)[0])],['Zeig den Zug',()=>ctx.brich({zeig:1})],['Nur zusehen',()=>{schnell=true;ctx.brich({zeig:1})}]]);const a=await ctx.input(p.side);ctx.alive();ctx.acts([]);ctx.ask('');
  if(a.zeig){von--;await setze(ctx,c,s,p.titel);continue}if(ohne(a.m.san)==ohne(s)){ok++;c.move(s);ctx.line(p.titel,c);ctx.say(SATZ.meister,'good',ok==1?undefined:null);continue}
  const u=await urteile(ctx,T,-1,fen,a.m.san);ctx.alive();if(u.v<GUT)ok++;ctx.say(u.v<GUT?SATZ.gut_auch:SATZ.nicht,u.v<GUT?'good':'trap');ctx.say(partieSatz(s));if(u.v>=FEHLER&&u.antwort[0])await zeigeFolge(ctx,a.m.after,u.antwort.slice(0,1));ctx.B.set(fen);await ctx.still(500);await setze(ctx,c,s,p.titel)}
 ctx.bar(1);ctx.say(p.ende,'good');if(von)ctx.say(`${ok} von ${von} Zügen gut.`,'stat',null);return{ok,von,fen:c.fen()}}
