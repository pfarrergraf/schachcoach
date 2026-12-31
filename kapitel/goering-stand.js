// GG.6: Zwischendurch selbst üben und Meistern mit Nachweis, Göring-Gambit. Reine Logik ohne DOM, Speicher und Engine.
// Daten: Baum G = baue(P, K) aus kurse/plan/goering.json (P, Knoten über EPD) und kurse/e-goering.json (K).
// Üben: nach jedem Kapitel (Teil des Kurses) ab der Stellung davor drei bis sechs eigene Züge mit Weiß, ohne Pfeile; Schwarz weicht über die Äste ab.
// Richtig = gesund ∪ {z[0]} des Knotens (Verlust unter 5 Punkten). Führt der Zug in den Baum (auch über Zugumstellung), geht es dort weiter;
// sonst ein Satz, und es geht mit dem Baumzug weiter. Fehler: Grund und Widerlegung, dann dieselbe Stelle noch einmal.
// Meistern: jede Falle nach kapitel.js (drei Erfolge, zwei Wege, einmal schnell) und jeder Ast dreimal richtig weitergespielt an zwei Tagen.
// Stand: stand.kap.goering = {f:{falle:{s|m}}, s:{}, a:{ast:{n, ok, r, tage, t}}}; f teilt sich das Kapitel goering (GG.4).
import {Chess} from '../chess.js';import {bilder,epd} from '../kurse.js';import {kstand,buche,beherrscht,art,PAUSEN} from '../kapitel.js';
export const ID='goering',ANTEIL=.05,MIN=3,MAX=6,ICH='w',ZUSCHAUEN=120;
// Antworten, die fürs Meistern zählen, auch unter 5 %: 4…d5, ruhige Verteidigung (plaene[].gegen) und die Ergänzungen aus gg-vorbild1
export const PFLICHT=['d5','dxc3 Nxc3 Bc5','dxc3 Nxc3 d6 Bc4 Bg4 Qb3 Qd7','dxc3 Nxc3 Bb4 Bc4 Bxc3+ bxc3 Nf6 e5 d5'];
// Angriffsmuster des Kurses (gg-vorbild1): Kennung des eigenen Zugs, damit die Oberfläche fragen kann „Welches Muster passt hier?“
export const MUSTER={lc4:'Der Läufer nach c4',db3:'Die Dame nach b3',sg5:'Der Springer nach g5',da4:'Das Damenschach gegen den losen Springer',e5:'Der Bauer nach e5',lxf7:'Das Opfer auf f7',te1:'Der Turm auf die e-Linie'};
export const muster=san=>{const s=san.replace(/[+#]/g,'');return s=='Bc4'?'lc4':s=='Qb3'?'db3':s=='Ng5'?'sg5':s=='Qa4'?'da4':s=='e5'?'e5':s=='Bxf7'?'lxf7':/^R[a-h]?e1$/.test(s)?'te1':null};
export const SATZ={los:'Jetzt du. Spiel mit Weiß weiter, ohne Pfeile.',gut:'Gut.',auch:'Auch ein guter Zug. Wir üben mit dem Zug des Kurses weiter, denn auf ihn kommen die Antworten, die du kennen musst.',
 fehler:'Dieser Zug gibt zu viel her.',falle:'Vorsicht, das ist eine Falle.',strafe:'Hier war die Strafe drin.',widerlegung:'So wird der Zug widerlegt.',nochmal:'Versuch es an derselben Stelle noch einmal.',zeige:'So geht es richtig.',
 ende:'Übung geschafft.',ende_fehler:'Übung beendet. Die Stelle mit dem Fehler kommt bald wieder.',welches:'Welches Muster passt hier?',
 muster_nein:'Nicht dieses Muster. Spiel deinen Zug, dann zeige ich dir, welches passt.',ohne_engine:'Diesen Zug kann ich gerade nicht prüfen. Spiel einen Zug aus dem Kurs.',ueberspringen:'Überspringen'};
export const texte=P=>[...new Set([...Object.values(SATZ),...Object.values(MUSTER).map(t=>t+'.'),...P.fallen.flatMap(f=>[f.muster,f.strafe])])];

const zuege=s=>s.split(' ').filter(Boolean),spiel=s=>{const c=new Chess;for(const m of zuege(s))c.move(m);return c};
const nach=(fen,san)=>{try{const c=new Chess(fen),m=c.move(san);return{fen:c.fen(),san:m.san}}catch{return null}};
// Stellungen entlang einer Zugfolge ab der Grundstellung: [{e: EPD davor, fen, san, am}]
const pfad=s=>{const c=new Chess,o=[];for(const m of zuege(s)){const fen=c.fen(),am=c.turn(),x=c.move(m);o.push({e:epd(fen),fen,san:x.san,am})}return o};
const anteil=k=>(san,q=null)=>{let b=null;for(const w of['human','elite','roh']){const d=k.daten?.[w];if(!d||d.n<100)continue;const z=d.z.find(x=>x[0]==san),a=z?w=='roh'?z[2]:z[1]:0;if(!b||a>b.anteil)b={quelle:w,n:d.n,anteil:a}}return b||q};

// ---------- 0. Schlanker Export kapitel/goering-plan.json (tools/goering-export.mjs) zurück in die Form von kurse/plan/goering.json, soweit baue() sie braucht.
// Knoten [Elternindex, letzter Zug, Baumzüge, gesunde Züge, pv, Anteile]; EPD aus der Stellung des Elternknotens und einem Zug
export function auspacken(X){const N={},F=[];
 for(const[p,san,z,g,pv,d]of X.knoten){const c=new Chess(p<0?undefined:F[p].fen);if(san)c.move(san);const fen=c.fen(),s=p<0?'':(F[p].s?F[p].s+' ':'')+san;F.push({fen,s});
  N[epd(fen)]={s,ply:zuege(s).length,am:c.turn(),z:zuege(z).map(san=>({san})),gesund:zuege(g).map(san=>({san})),pv,
   ...d&&{daten:Object.fromEntries(Object.entries(d).map(([w,[n,t]])=>[w,{n,z:t.split(',').map(x=>{const[san,a]=x.split(' ');return w=='roh'?[san,0,+a]:[san,+a]})}]))}}}
 return{...X,knoten:N}}

// In der App: erst beim Öffnen des Kurses laden (K = kurse/e-goering.json); baue() im Worker, ohne Worker auf dem Hauptfaden
export const PLAN=new URL('./goering-plan.json',import.meta.url).href;
export async function lade(K){try{return mitZiel(await new Promise((ok,nein)=>{const w=new Worker(new URL('./goering-werk.js',import.meta.url),{type:'module'});
  w.onmessage=({data})=>{w.terminate();data.G?ok(data.G):nein(new Error(data.fehler))};w.onerror=e=>{w.terminate();nein(e)};w.postMessage({plan:PLAN,K})}))}
 catch{return baue(auspacken(await(await fetch(PLAN)).json()),K)}}

// ---------- 1. Baum, Äste, Fallen, Übungspunkte
export function baue(P,K){const N=P.knoten,G={P,K,N,aeste:[],fallen:[],punkte:[]},kern=zuege(P.z).length,vor=epd(spiel(P.abwaegung.vor.s).fen());
 const pf=new Set(PFLICHT.concat(P.plaene.map(p=>p.gegen)).flatMap(s=>{const L=pfad(P.z+' '+s);return L.slice(kern).filter(x=>x.am=='b').map(x=>x.e+'|'+x.san)}));
 // Breitensuche ab der Grundstellung: bei Weiß jeder Baumzug außer den nicht empfohlenen (5.Lc4 statt 5.Sxc3), bei Schwarz jeder Ast
 const seen=new Set,q=[new Chess().fen()];
 for(let i=0;i<q.length;i++){const fen=q[i],e=epd(fen),k=N[e];if(!k||seen.has(e))continue;seen.add(e);
  for(const z of k.z||[]){if(k.am=='w'&&e==vor&&z.san!=P.abwaegung.empfehlung)continue;const x=nach(fen,z.san);if(!x)continue;const ke=epd(x.fen);q.push(x.fen);
   if(k.am!='b'||k.ply<kern)continue;const id=e+'|'+z.san,a=anteil(k)(z.san),p=pf.has(id);
   if((p||a?.anteil>=ANTEIL)&&N[ke]?.z?.length)G.aeste.push({id,art:'ast',e,s:k.s,san:z.san,pfad:pfad(k.s+' '+z.san),pflicht:p,...a?{quelle:a.quelle,n:a.n,anteil:a.anteil}:{anteil:0}})}}
 G.pflichtFehlt=[...pf].filter(id=>!G.aeste.some(a=>a.id==id));
 for(const f of P.fallen){const a=art(f,ICH);for(const o of f.orte){const L=pfad(P.z+' '+o.weg+' '+o.zug),ende=L.at(-1);
  // Nach dem Köder (stellen) bzw. nach dem richtigen Zug (meiden) läuft die Übung entlang strafe bzw. abwehr weiter
  const folge=a=='s'?pfad(P.z+' '+o.weg+' '+o.zug+' '+o.strafe.folge):pfad(P.z+' '+o.weg+' '+o.abwehr.folge);
  G.fallen.push({id:f.id+'|'+o.weg,art:'falle',falle:f,a,o,e:ende.e,pfad:L,folge:folge.slice(L.length-(a=='m'?1:0))})}}
 // Übungspunkte: nach jedem Teil (nach = letzter Schritt) ab der Stellung davor, in langen Teilen zusätzlich, bevor ZUSCHAUEN Sekunden voll sind.
 // Schätzung wie in GG.3: 140 Wörter je Minute, 1,2 s je Zug, 8 s je Frage; eine Frage unterbricht das Zuschauen nicht. Nicht im Baum: zurück bis zum letzten Baumknoten
 const B=bilder(K),vorH=b=>(b.zug?b.h.slice(0,-1):b.h).map(m=>m.san);let sek=0;
 const punkt=(ti,T,h,nach,fa,mitte)=>{let n=h.length;const c=new Chess;while(n>=0){c.reset();for(const m of h.slice(0,n))c.move(m);if(N[epd(c.fen())])break;n--}
  const fen=c.fen(),e=epd(fen),ziele=[...G.aeste,...G.fallen].filter(z=>weit(z,e)!=null);if(!ziele.length&&tiefe(N,fen)<MIN)return false;
  G.punkte.push({teil:ti,k:T.k,nach,mitte,fen,e,zurueck:h.length-n,sek:Math.round(sek),ziele:ziele.map(z=>z.id),angekuendigt:fa});sek=0;return true};
 for(const[ti,T]of K.teile.entries()){const L=B.filter(b=>b.teil==ti),S=[];
  for(const b of L){const t=(b.text||'').split(/\s+/).filter(Boolean).length*60/140+(b.zug?1.2:0)+(b.frage?8:0);if(S.at(-1)?.nr==b.nr)S.at(-1).sek+=t;else S.push({nr:b.nr,sek:t,h:vorH(b)})}
  const fa=T.art=='falle'?G.fallen.filter(z=>z.pfad.at(-1).e==epd(L[0].vor)&&z.pfad.at(-1).san==L[0].zug?.san).map(z=>z.falle.id):[];let h=S[0].h;
  for(const[j,x]of S.entries()){if(j&&sek+x.sek>ZUSCHAUEN&&punkt(ti,T,h,S[j-1].nr,fa,true))h=x.h;sek+=x.sek}
  punkt(ti,T,h,S.at(-1).nr,fa,false)}
 return mitZiel(G)}
// Nach dem Worker (postMessage kann keine Funktionen übertragen) auf dem Hauptfaden erneut anhängen
export const mitZiel=G=>(G.ziel=id=>G.aeste.find(a=>a.id==id)||G.fallen.find(f=>f.id==id),G);
// Wie viele eigene Züge trägt der Baum ab fen höchstens (entlang z[0])?
const tiefe=(N,fen)=>{let n=0;for(let i=0;i<2*MAX;i++){const k=N[epd(fen)],x=k?.z?.[0]&&nach(fen,k.z[0].san);if(!x)break;if(k.am==ICH)n++;fen=x.fen}return n};
// Eigene Züge ab Stellung e bis zum Ziel (Ast: bis vor den schwarzen Zug; Falle: bis zum Köder bzw. zur Fallenstellung), null = nicht erreichbar
export function weit(z,e){const i=z.pfad.findIndex(x=>x.e==e);if(i<0)return null;const L=z.pfad.slice(i,-1).filter(x=>x.am==ICH).length,w=L+(z.art=='falle'&&z.a=='m'?1:0)+1;return w<=MAX?L:null}

// ---------- 2. Stand je Ast und Falle. 0 neu, 1 in Arbeit, 2 sitzt
export const gstand=stand=>{const st=kstand(stand,ID);st.a??={};return st};
export const sitzt=x=>!!x&&x.r>=3&&new Set(x.tage).size>=2;
export function bucheAst(st,ast,ok,tag){const x=st.a[ast.id]??={n:0,ok:0,r:0,tage:[],t:tag};x.n++;if(ok){x.ok++;x.r++;x.tage.push(tag)}else{x.r=0;x.tage=[]}x.t=tag+PAUSEN[Math.min(x.r,PAUSEN.length-1)];return x}
export const wert=(st,z)=>z.art=='ast'?(x=>sitzt(x)?2:x?1:0)(st.a[z.id]):(x=>beherrscht(z.falle,x)?2:x?1:0)(st.f[z.falle.id]?.[z.a]);
const rec=(st,z)=>z.art=='ast'?st.a[z.id]:st.f[z.falle.id]?.[z.a];
// Schwaches zuerst: zuletzt falsch, dann in Arbeit, dann neu, dann Gemeistertes nach PAUSEN; Fallen mit mehreren Orten zählen je Falle.
// Noch nicht Gemeistertes ist immer dran, außer nach zwei Fehlern heute oder wenn einem Ast nur noch ein zweiter Tag fehlt
export function liste(G,st,tag){const F=[...new Map(G.fallen.map(z=>[z.falle.id,z])).values()],o=[];
 for(const z of[...G.aeste,...F]){const x=rec(st,z),w=wert(st,z);if(x&&(w==2?x.t>tag:x.ftag==tag&&x.ft>=2||z.art=='ast'&&x.l==tag&&x.r>=3))continue;o.push({z,w,rang:w==1&&!x.r?0:w==1?1:w==0?2:3})}
 return o.sort((a,b)=>a.rang-b.rang||(b.z.anteil??1)-(a.z.anteil??1))}
// Für eine Falle die Orte (Wege), am liebsten einen noch nicht geschafften
const orte=(G,st,f,rng)=>{const L=G.fallen.filter(z=>z.falle.id==f.id).sort(()=>rng()-.5),w=st.f[f.id]?.[L[0].a]?.w||[];return[...L.filter(z=>!w.includes(z.o.weg)),...L.filter(z=>w.includes(z.o.weg))]};
export function stand(G,stand_,tag,{art=null}={}){const st=gstand(stand_),A=G.aeste.map(z=>({id:z.id,s:z.s,san:z.san,anteil:z.anteil,stand:wert(st,z)})),
 F=G.P.fallen.map(f=>{const z=G.fallen.find(z=>z.falle.id==f.id);return{id:f.id,titel:f.titel,art:z.a,stand:wert(st,z)}}),n=naechstes(G,stand_,tag,Math.random,{art});
 return{aeste:A,fallen:F,gemeistert:A.every(a=>a.stand==2)&&F.every(f=>f.stand==2),naechstes:n&&{teil:n.punkt.teil,ziel:n.z.id}}}
// GG.7: Stand zum Anzeigen. KV.3: art wie in naechstes (Einstieg „Varianten abfragen“ bzw. „Fallen vermeiden“), damit „Als Nächstes“ nennt, was „Nächste“ bringt. Ast als Zugfolge ab 4.c3 in deutscher Kurzschrift; Gruppen in Arbeit, neu, sitzt; was als Nächstes dran ist und was zum Meistern fehlt
export const STAND=['neu','in Arbeit','sitzt'],REGEL='Ein Ast sitzt, wenn du ihn dreimal hintereinander richtig weiterspielst, an mindestens zwei verschiedenen Tagen. Eine Falle sitzt nach drei Erfolgen, die letzten beiden hintereinander, über zwei verschiedene Wege, wo es sie gibt, und einmal in höchstens zehn Sekunden.';
export const folge=(s,ab=6)=>zuege(s).map((m,i)=>({m:m.replace(/[NBRQK]/g,c=>({N:'S',B:'L',R:'T',Q:'D',K:'K'})[c]),i})).slice(ab).map(({m,i},j)=>i%2?(j?m:`${i+1>>1}…${m}`):`${(i>>1)+1}.${m}`).join(' ');
export function bericht(G,stand_,tag,{art=null}={}){const S=stand(G,stand_,tag,{art}),z=n=>S.aeste.filter(a=>a.stand==n).length,A={sitzt:z(2),arbeit:z(1),neu:z(0),von:S.aeste.length};
 const aeste=G.aeste.map((a,i)=>({text:folge(a.s+' '+a.san),stand:S.aeste[i].stand,anteil:a.anteil,pflicht:!!a.pflicht})).sort((a,b)=>[1,0,2][a.stand]-[1,0,2][b.stand]);
 const fallen=S.fallen.map(f=>({titel:f.titel,art:f.art=='s'?'stellen':'meiden',stand:f.stand})),fa=fallen.filter(f=>f.stand<2).length,n=S.naechstes&&G.ziel(S.naechstes.ziel);
 const naechstes=n?n.art=='ast'?`Als Nächstes: der Ast ${folge(n.s+' '+n.san)}.`:`Als Nächstes: die Falle „${n.falle.titel}“ (${n.a=='s'?'stellen':'meiden'}).`
  :S.gemeistert?'Heute ist nichts fällig.':'Für heute ist alles geübt. Komm an einem anderen Tag wieder, denn ein Ast sitzt erst an zwei verschiedenen Tagen.';
 const fehlt=S.gemeistert?'Gemeistert: Jeder Ast und jede Falle sitzt. Wiederholen hält es frisch.'
  :`Zum Meistern fehlen noch ${A.von-A.sitzt} von ${A.von} Ästen und ${fa} von ${fallen.length} Fallen.`;
 return{aeste:A,liste:aeste,fallen,naechstes,fehlt,regel:REGEL,gemeistert:S.gemeistert}}
export const gemeistert=(G,stand_)=>{const st=gstand(stand_);return G.aeste.every(z=>wert(st,z)==2)&&G.P.fallen.every(f=>wert(st,G.fallen.find(z=>z.falle.id==f.id))==2)};
// Nächstes Ziel und der Übungspunkt dazu (kürzester Weg). null: heute ist nichts fällig. KV.3: art 'antwort' nur Äste, 'falle' nur Fallen, null beides
export const passt=(z,art)=>!art||(art=='falle')==(z.art=='falle');
export function naechstes(G,stand_,tag,rng=Math.random,{art=null}={}){const st=gstand(stand_);
 for(const{z:z0}of liste(G,st,tag).filter(x=>passt(x.z,art)))for(const z of z0.art=='falle'?orte(G,st,z0.falle,rng):[z0]){const p=G.punkte.map(p=>({p,w:weit(z,p.e)})).filter(x=>x.w!=null).sort((a,b)=>a.w-b.w)[0];if(p)return{z,punkt:p.p}}return null}

// ---------- 3. Übung. U = uebung(G, stand, punkt, {tag, rng, ziel, kapitel}); kapitel:true = gleich nach dem Kapitel (eine dort gezeigte Falle gilt als angekündigt); dann abwechselnd schwarz(G,U) und zug(G,U,san); zum Schluss bewerte(G,stand,U,tag)
export function uebung(G,stand_,punkt,{tag=0,rng=Math.random,ziel=null,kapitel=false}={}){const st=gstand(stand_),P=typeof punkt=='number'?G.punkte.find(p=>p.teil==punkt&&!p.mitte):punkt;
 let z=ziel&&G.ziel(ziel);if(!z){const L=liste(G,st,tag).filter(x=>(x.z.art=='ast'?[x.z]:G.fallen.filter(f=>f.falle.id==x.z.falle.id)).some(y=>weit(y,P.e)!=null));
  const w=L[0]?.z||G.ziel(P.ziele[rng()*P.ziele.length|0]);z=w?.art=='falle'?orte(G,st,w.falle,rng).find(f=>weit(f,P.e)!=null):w}
 // Ohne Ziel (kein Ast und keine Falle in Reichweite) folgt die Übung dem Baum
 const i=z?z.pfad.findIndex(x=>x.e==P.e):0,leit=new Map(z?[...z.pfad.slice(i),...(z.art=='falle'?z.folge:[])].map(x=>[x.e,x.san]):[]);
 return{punkt:P.teil,fen:P.fen,ziel:z?.id??null,max:z?Math.min(MAX,Math.max(MIN,weit(z,P.e)+2)):Math.min(MAX,tiefe(G.N,P.fen)),eigene:0,leit,rng,versuch:0,
  aeste:[],falle:null,fehler:new Set,fehlerAb:[],zuege:[],ende:null,angekuendigt:kapitel?P.angekuendigt:[],tipp:false,zuschauen:false}}
const amZug=U=>new Chess(U.fen).turn();
// Zug von Schwarz: auf dem Leitweg der Leitzug, an der Falle meist der Köder, sonst ein Ast nach Anteil, Ungeübtes bevorzugt. null = Übung endet
export function schwarz(G,U,stand_={}){if(U.ende||amZug(U)!='b')return null;const st=gstand(stand_),e=epd(U.fen),k=G.N[e];let san=U.leit.get(e);
 const fz=G.ziel(U.ziel)||{};if(fz.art=='falle'&&fz.a=='s'&&e==fz.e&&U.rng()<.2){san=fz.o.abwehr.san;U.leit=new Map(pfad(fz.pfad.slice(0,-1).map(x=>x.san).join(' ')+' '+fz.o.abwehr.folge).map(x=>[x.e,x.san]))}
 if(!san&&k?.z?.length){const L=k.z.filter(z=>{const x=nach(U.fen,z.san);return x&&G.N[epd(x.fen)]}),w=L.map(z=>{const a=G.aeste.find(a=>a.id==e+'|'+z.san);return((anteil(k)(z.san)?.anteil||0)+.02)*(a&&wert(st,a)<2?3:1)});
  let r=U.rng()*w.reduce((s,x)=>s+x,0);san=L.at(-1)?.san;for(const[j,z]of L.entries())if((r-=w[j])<0){san=z.san;break}}
 if(!san)return U.ende='baum',null;const x=nach(U.fen,san);U.zuege.push({san:x.san,am:'b'});
 const ast=G.aeste.find(a=>a.id==e+'|'+x.san);if(ast)U.aeste.push({id:ast.id,ab:U.eigene,fehler:false});
 if(fz.art=='falle'&&fz.a=='s'&&e==fz.e&&x.san==fz.o.zug)U.falle={id:fz.id,ab:U.eigene,fehler:false};
 U.fen=x.fen;U.versuch=0;if(!weiter(G,U))U.ende='baum';return x.san}
// Gibt es für Weiß einen Zug im Baum oder auf dem Leitweg?
const weiter=(G,U)=>{const e=epd(U.fen);return U.leit.has(e)||!!G.N[e]?.z?.length};
// Urteil über einen eigenen Zug. verlust (Prozentpunkte) nur, wenn die Oberfläche einen Zug außerhalb des Baums mit Stockfish geprüft hat.
// -> {ok, art:'baum'|'auch'|'fehler'|'engine'|'regelwidrig', satz, zurueck (Baumzug, mit dem es weitergeht), besser, widerlegung:[san…], grund, muster, ende}
export function zug(G,U,san,{sek=99,verlust=null}={}){if(U.ende||amZug(U)!=ICH)return null;const x=nach(U.fen,san);if(!x)return{ok:false,art:'regelwidrig'};
 const e=epd(U.fen),k=G.N[e],soll=U.leit.get(e)||k?.z?.[0]?.san,fz=G.ziel(U.ziel)||{},
  // Stellung einer Falle, in die Weiß tappen kann (Ziel oder nicht): der Köder ist ein Fehler dieser Falle, ein gesunder Zug zählt für sie
  ort=fz.art=='falle'&&fz.a=='m'&&e==fz.e?fz:G.fallen.find(z=>z.a=='m'&&z.e==e),koeder=ort&&x.san==ort.o.zug,
  ok=new Set([...(k?.gesund||[]).map(g=>g.san),...ort?ort.o.gesund.map(g=>g.san):[],k?.z?.[0]?.san,U.leit.get(e)].filter(Boolean)),ziel=G.N[epd(x.fen)]||U.leit.has(epd(x.fen));let r;
 if(koeder)r={ok:false,art:'fehler',grund:ort.falle.muster,satz:SATZ.falle,widerlegung:[x.san,...zuege(ort.o.strafe.folge)],besser:soll};
 else if(x.san==soll||ok.has(x.san)&&ziel)r={ok:true,art:'baum',satz:SATZ.gut};
 else if(ok.has(x.san))r={ok:true,art:'auch',satz:SATZ.auch,zurueck:soll};
 else if(!k&&verlust==null)return{ok:null,art:'engine'};
 else if(!k&&verlust<5)r={ok:true,art:'auch',satz:SATZ.auch,zurueck:soll};
 else{const kind=G.N[epd(x.fen)],uf=U.falle&&G.ziel(U.falle.id),strafe=uf?.a=='s'&&!U.falle.fehler&&U.eigene==U.falle.ab;
  r={ok:false,art:'fehler',satz:strafe?SATZ.strafe:SATZ.fehler,grund:strafe?uf.falle.strafe:null,besser:soll,widerlegung:strafe?zuege(uf.o.strafe.folge):kind?[x.san,...zuege(kind.pv)]:null,engine:!kind&&!strafe}}
 r.muster=soll?muster(soll):null;
 if(!r.ok){U.versuch++;if(U.versuch==1){const a=U.aeste.at(-1);if((koeder||ort&&ort==fz)&&!U.falle)U.falle={id:ort.id,ab:U.eigene,fehler:true};else if(U.falle&&U.falle.ab>=(a?.ab??-1))U.falle.fehler=true;else if(a)a.fehler=true;U.fehler.add(e);U.fehlerAb.push(U.eigene)}
  // Zweiter Fehler an derselben Stelle: der richtige Zug wird gezeigt und gespielt
  if(U.versuch<2)return{...r,nochmal:true,satz:r.satz+' '+SATZ.nochmal};r.zeige=soll;r.satz+=' '+SATZ.zeige}
 if(ort&&!U.falle)U.falle={id:ort.id,ab:U.eigene,fehler:false,sek};
 if(U.falle&&U.eigene==U.falle.ab&&U.falle.sek==null)U.falle.sek=sek;
 const gespielt=r.ok&&r.art=='baum'?x.san:soll;U.fen=nach(U.fen,gespielt).fen;U.zuege.push({san:gespielt,am:ICH});U.eigene++;U.versuch=0;
 if(U.eigene>=U.max||!weiterSchwarz(G,U)){U.ende='fertig';r.ende=true;r.satz+=' '+(U.fehler.size?SATZ.ende_fehler:SATZ.ende)}return r}
const weiterSchwarz=(G,U)=>{const e=epd(U.fen),k=G.N[e];return U.leit.has(e)||!!k?.z?.some(z=>{const x=nach(U.fen,z.san);return x&&G.N[epd(x.fen)]})};
// Tipp: zeigt den Zug, die Übung zählt dann nicht
export const tipp=(G,U)=>{U.tipp=true;const e=epd(U.fen);return U.leit.get(e)||G.N[e]?.z?.[0]?.san||null};
export const abbrechen=U=>{U.ende??='abbruch';U.abbruch=true};

// ---------- 4. Buchen. Nur eine zu Ende gespielte Übung zählt, ohne Tipp und ohne Zuschauen; Ankündigung (Falle gerade gezeigt) zählt nicht für die Falle.
// Ast und Falle: richtig, wenn ab ihnen mindestens ein eigener Zug kam und keiner bis zum Ende falsch war (gg-gesund1). Ein Fehler setzt nur
// den letzten Ast davor bzw. die Falle zurück; frühere Äste derselben Übung bleiben dann unverändert (weder richtig noch zurückgesetzt).
// l = letzter Übungstag, ft = Fehler am Tag ftag (zwei Fehler: das Ziel kommt erst morgen wieder, damit eine Schwäche den Tag nicht allein füllt)
const heute=(x,ok,tag)=>{x.l=tag;if(!ok){x.ft=x.ftag==tag?(x.ft||0)+1:1;x.ftag=tag}return x};
export function bewerte(G,stand_,U,tag){const st=gstand(stand_),o={aeste:[],falle:null};if(!['fertig','baum'].includes(U.ende)||U.abbruch||U.tipp||U.zuschauen)return o;
 const spaeter=ab=>U.fehlerAb.some(i=>i>=ab);
 // Übersprungen (Fehler später, anderswo gezählt): Stand bleibt, nur für den Tagesplan gilt das Ziel heute als nicht geschafft
 for(const a of U.aeste)if(a.fehler||U.eigene>a.ab&&!spaeter(a.ab))o.aeste.push({id:a.id,ok:!a.fehler,x:heute(bucheAst(st,G.ziel(a.id),!a.fehler,tag),!a.fehler,tag)});
  else if(spaeter(a.ab))heute(st.a[a.id]??={n:0,ok:0,r:0,tage:[],t:tag},false,tag);
 const z=U.falle&&G.ziel(U.falle.id);if(z&&!U.angekuendigt.includes(z.falle.id)&&(U.falle.fehler||U.eigene>U.falle.ab&&!spaeter(U.falle.ab))){const f=z.falle;o.falle={id:f.id,a:z.a,ok:!U.falle.fehler,x:heute(buche(st,f,z.a,{ok:!U.falle.fehler,weg:z.o.weg,sek:U.falle.sek??99,tag}),!U.falle.fehler,tag)}}
 else if(z&&spaeter(U.falle.ab))heute((st.f[z.falle.id]??={})[z.a]??={n:0,ok:0,r:0,w:[],z:0,t:tag},false,tag);
 return o}
