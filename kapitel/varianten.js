// KV.2: „Was machst du, wenn …?“ – Antworten und Fallen eines Meisterkurses abfragen (Pilot London). Reine Logik ohne DOM, Speicher und Engine.
// Daten: kurse/varianten/<kurs>.json (tools/kv-varianten.mjs), V = auspacken(X), in der App lade(id) im Worker (varianten-werk.js).
// Ziel = eine Antwort (antworten[]) oder eine Falle (fallen[], ein Ort davon). Der Lernende spielt seine Züge selbst, die Gegenseite folgt dem Leitweg
// zum Ziel; vor der Antwort nennt der Coach sie in Worten (U.sag = frage). Danach die Folge (höchstens NACH eigene Züge). Falle wer != ich: ausweichen
// (Köder ist ein Fehler, abwehr.folge geht weiter); wer == ich: die Gegenseite spielt den Köder, der Lernende straft (strafe.folge).
// Richtig = gesunde Züge des Knotens (knoten[i][3], unter X.gesund Punkten), am Fallenort dazu orte[].gesund; außerhalb des Baums urteilt die Engine
// der Oberfläche (verlust). Ein gesunder Zug, der nicht der Leitzug ist, gilt („auch gut“), weiter geht es mit dem Leitzug. Fehler: Grund (X.gruende
// über X.fehler bzw. die Falle) und Widerlegung, dann dieselbe Stelle noch einmal; beim zweiten Fehler zeigt der Coach den Zug.
// Sitzt: dreimal hintereinander richtig an mindestens zwei Tagen, für Antworten und Fallen gleich. Stand: stand.ku[kurs].v = {ziel: {n, ok, r, tage, t, l}}.
import {Chess} from '../chess.js';import {epd} from '../kurse.js';import {PAUSEN} from '../kapitel.js';
export const VOR=3,NACH=3,STAND=['neu','in Arbeit','sitzt'];
export const SATZ={los:'Jetzt du. Spiel deine Züge selbst, ohne Pfeile.',vor:'Die ersten Züge stehen schon auf dem Brett. Spiel von hier aus weiter.',gut:'Gut.',
 auch:'Auch ein guter Zug. Wir üben mit dem Zug des Kurses weiter.',fehler:'Dieser Zug gibt zu viel her.',falle:'Vorsicht, das ist eine Falle.',strafe:'Hier war die Strafe drin.',
 nochmal:'Versuch es an derselben Stelle noch einmal.',zeige:'So geht es richtig.',ende:'Übung geschafft.',ende_fehler:'Übung beendet. Diese Stelle kommt bald wieder.',
 ohne_engine:'Diesen Zug kann ich gerade nicht prüfen. Spiel einen Zug aus dem Kurs.',ueberspringen:'Überspringen'};
export const REGEL='Eine Antwort oder Falle sitzt, wenn du sie dreimal hintereinander richtig spielst, an mindestens zwei verschiedenen Tagen.';
export const ART={m:'ausweichen',s:'bestrafen'};
// Feste Sätze für die Stimme (tools/stimme.mjs): SATZ, Fragen, Gründe, Fallen
export const texte=X=>[...new Set([...Object.values(SATZ),REGEL,...X.antworten.map(a=>a.frage),...Object.values(X.gruende),
 ...X.fallen.flatMap(f=>[f.muster,f.strafe,...f.orte.map(o=>o.text)])])];

const zuege=s=>(s||'').split(' ').filter(Boolean),nach=(fen,san)=>{try{const c=new Chess(fen),m=c.move(san);return{fen:c.fen(),san:m.san}}catch{return null}};
const pfad=s=>{const c=new Chess,o=[];for(const m of zuege(s)){const fen=c.fen(),am=c.turn(),x=c.move(m);o.push({e:epd(fen),fen,san:x.san,am})}return o};
// Zugfolge ab dem ersten Zug in deutscher Kurzschrift: „1.d4 d5 2.Lf4 e6“
export const notation=s=>zuege(s).map((m,i)=>(i%2?'':`${(i>>1)+1}.`)+m.replace(/[NBRQK]/g,c=>({N:'S',B:'L',R:'T',Q:'D',K:'K'})[c])).join(' ');

// ---------- 1. Auspacken: knoten[i] = [Eltern, Zug, Baumzüge, gesunde Züge, pv, Anteile?]; fehler[j] = [Knoten, Zug, Verlust, Widerlegung, Grund]
export function auspacken(X){const N={},F=[],ich=X.ich||'w',du=ich=='w'?'b':'w',fe={};
 for(const[p,san,z,g,pv]of X.knoten){const c=new Chess(p<0?undefined:F[p].fen);if(san)c.move(san);const fen=c.fen(),s=p<0?'':(F[p].s+' '+san).trim();F.push({fen,s});
  N[epd(fen)]={s,am:c.turn(),z:zuege(z).map(san=>({san})),g:zuege(g),pv}}
 for(const[i,san,verlust,pv,grund]of X.fehler||[])fe[epd(F[i].fen)+'|'+san]={verlust,pv,grund};
 const antworten=X.antworten.map(a=>{const L=pfad(a.s);return{art:'antwort',id:a.id,a,e:L.at(-1).e,pfad:L,folge:pfad(a.s+' '+a.folge).slice(L.length),anteil:a.anteil??0}});
 const fallen=X.fallen.flatMap(f=>f.orte.map((o,i)=>{const a=f.wer==ich?'s':'m',L=pfad(o.weg+' '+o.zug);
  return{art:'falle',id:f.id,ort:i,falle:f,a,o,e:L.at(-1).e,pfad:L,folge:a=='s'?pfad(o.weg+' '+o.zug+' '+o.strafe.folge).slice(L.length):pfad(o.weg+' '+o.abwehr.folge).slice(L.length-1)}}));
 return mitZiel({id:X.id,name:X.name,ich,du,gesund:X.gesund,gruende:X.gruende,N,fe,antworten,fallen})}
export const mitZiel=V=>(V.ziel=id=>V.antworten.find(a=>a.id==id)||V.fallen.find(f=>f.id==id),V);

// In der App: erst beim Öffnen laden, auspacken im Worker (am Handy einige hundert Millisekunden), ohne Worker auf dem Hauptfaden
export const quelle=id=>new URL(`../kurse/varianten/${id}.json`,import.meta.url).href;
export async function lade(id){const url=quelle(id);try{return mitZiel(await new Promise((ok,nein)=>{const w=new Worker(new URL('./varianten-werk.js',import.meta.url),{type:'module'});
  w.onmessage=({data})=>{w.terminate();data.V?ok(data.V):nein(new Error(data.fehler))};w.onerror=e=>{w.terminate();nein(e)};w.postMessage({url})}))}
 catch{return auspacken(await(await fetch(url)).json())}}

// ---------- 2. Stand. 0 neu, 1 in Arbeit, 2 sitzt. Lesen legt nichts an (sonst gälte der Kurs als begonnen)
const lies=(stand,id)=>stand?.ku?.[id]?.v||{};
export const sitzt=x=>!!x&&x.r>=3&&new Set(x.tage).size>=2;
export const wert=x=>sitzt(x)?2:x?1:0;
export function buche(stand,id,zid,ok,tag){const p=(stand.ku??={})[id]??={bis:0,r:{}},x=(p.v??={})[zid]??={n:0,ok:0,r:0,tage:[],t:tag};
 x.n++;x.l=tag;if(ok){x.ok++;x.r++;x.tage.push(tag)}else{x.r=0;x.tage=[]}x.t=tag+PAUSEN[Math.min(x.r,PAUSEN.length-1)];return x}
// Ziele je Antwort und je Falle (nicht je Ort); art: 'antwort' | 'falle' | null (beides)
export const ziele=(V,art=null)=>[...(art=='falle'?[]:V.antworten),...(art=='antwort'?[]:[...new Map(V.fallen.map(f=>[f.id,f])).values()])];
// Nächstes Ziel: gemischt, Schwaches öfter. Gewicht zuletzt falsch 6, in Arbeit 4, neu 3, sitzt und fällig 1, sitzt und nicht fällig 0,25.
// ohne = Ziel der letzten Runde (kommt nicht gleich wieder, wenn es andere gibt)
export const GEWICHT=(x,tag)=>!x?3:sitzt(x)?(x.t<=tag?1:.25):x.r==0&&x.n?6:4;
export function naechstes(V,stand,tag,{art=null,rng=Math.random,ohne=null}={}){const st=lies(stand,V.id);let L=ziele(V,art);if(L.length>1)L=L.filter(z=>z.id!=ohne);
 const w=L.map(z=>GEWICHT(st[z.id],tag));let r=rng()*w.reduce((s,x)=>s+x,0);for(const[i,z]of L.entries())if((r-=w[i])<0)return z;return L.at(-1)||null}

// ---------- 3. Übung. U = uebung(V, stand, ziel, {rng}); dann abwechselnd schwarz(V, U) und zug(V, U, san); zum Schluss bewerte(V, stand, U, tag).
// Start: die Grundstellung, wenn bis zum Ziel höchstens VOR eigene Züge fehlen, sonst die Stellung VOR eigene Züge davor (U.vor = so viele Halbzüge stehen schon).
export function uebung(V,stand,ziel,{rng=Math.random}={}){let z=typeof ziel=='string'?V.ziel(ziel):ziel;
 if(z?.art=='falle'){const L=V.fallen.filter(f=>f.id==z.id);z=L[rng()*L.length|0]}
 const P=z.art=='falle'&&z.a=='m'?z.pfad.slice(0,-1):z.pfad,ich=V.ich;let i=P.length;for(let n=0;i>0;){if(P[i-1].am==ich){if(n==VOR)break;n++}i--}
 const vorne=P.slice(i),folge=z.folge,eigen=L=>L.filter(x=>x.am==ich).length,mehr=Math.min(eigen(folge),z.art=='antwort'?4:NACH);
 return{ziel:z.id,ort:z.ort??null,art:z.art,fen:(vorne[0]||{fen:new Chess().fen()}).fen,vor:i,leit:new Map([...vorne,...folge].map(x=>[x.e,x.san])),
  max:eigen(vorne)+mehr,eigene:0,ab:null,versuch:0,fehler:new Set,fehlerAb:[],zuege:[],ende:null,tipp:false,sag:null,rng}}
const zielVon=(V,U)=>U.art=='falle'?V.fallen.find(f=>f.id==U.ziel&&f.ort==U.ort):V.ziel(U.ziel);
const amZug=U=>new Chess(U.fen).turn();
// Zug der Gegenseite: Leitzug, sonst der Baumzug. Vor der Antwort steht ihre Frage in U.sag (die Oberfläche sagt sie, bevor der Zug kommt). null = Ende
export function schwarz(V,U){if(U.ende||amZug(U)==V.ich)return null;const e=epd(U.fen),san=U.leit.get(e)||V.N[e]?.z?.[0]?.san;if(!san)return U.ende='baum',null;
 const x=nach(U.fen,san);if(!x)return U.ende='baum',null;const z=zielVon(V,U);
 if(U.ab==null&&e==z.e&&(z.art=='antwort'&&x.san==z.a.san||z.art=='falle'&&z.a=='s'&&x.san==z.o.zug)){U.ab=U.eigene;if(z.art=='antwort')U.sag=z.a.frage}
 U.zuege.push({san:x.san,am:V.du});U.fen=x.fen;U.versuch=0;if(!U.leit.has(epd(U.fen))&&!V.N[epd(U.fen)]?.z?.length)U.ende='baum';return x.san}
// Urteil über einen eigenen Zug; verlust (Punkte) nur, wenn die Oberfläche einen Zug außerhalb des Baums mit der Engine geprüft hat.
// -> {ok, art:'gut'|'auch'|'falle'|'fehler'|'engine'|'regelwidrig', satz, grund?, text?, widerlegung?:[san…], nochmal?, zeige?, zurueck?, ende?}
export function zug(V,U,san,{verlust=null}={}){if(U.ende||amZug(U)!=V.ich)return null;const x=nach(U.fen,san);if(!x)return{ok:false,art:'regelwidrig'};
 const e=epd(U.fen),k=V.N[e],soll=U.leit.get(e)||k?.z?.[0]?.san,z=zielVon(V,U),
  ort=z.art=='falle'&&z.a=='m'&&e==z.e?z:V.fallen.find(f=>f.a=='m'&&f.e==e),koeder=ort&&x.san==ort.o.zug,
  ok=new Set([...(k?.g||[]),...ort?ort.o.gesund.map(g=>g.san):[],soll].filter(Boolean)),fe=V.fe[e+'|'+x.san],grund=fe&&V.gruende[fe.grund];
 if(z.art=='falle'&&z.a=='m'&&e==z.e&&U.ab==null)U.ab=U.eigene;
 const amZiel=U.ab!=null&&U.eigene==U.ab&&z.art=='falle',strafe=amZiel&&z.a=='s';let r;
 if(koeder)r={ok:false,art:'falle',satz:SATZ.falle,grund:grund||ort.falle.muster,widerlegung:[x.san,...zuege(ort.o.strafe.folge)],text:ort==z?z.o.text:null};
 else if(x.san==soll)r={ok:true,art:'gut',satz:SATZ.gut};
 else if(ok.has(x.san)||!k&&verlust!=null&&verlust<V.gesund)r={ok:true,art:'auch',satz:SATZ.auch,zurueck:soll};
 else if(!k&&verlust==null)return{ok:null,art:'engine'};
 // Verpasste Strafe: erst nur das Muster (die Strafe selbst wäre die Lösung), beim zweiten Mal die Strafe in Worten und die Erklärung
 else{const kind=V.N[epd(x.fen)];r={ok:false,art:'fehler',satz:strafe?SATZ.strafe:SATZ.fehler,grund:strafe?z.falle.muster:grund||null,
  widerlegung:strafe?[]:fe?[x.san,...zuege(fe.pv)]:kind?.pv?[x.san,...zuege(kind.pv)]:null,text:strafe?z.o.text:null}}
 if(r.ok&&amZiel)r.text=z.o.text;
 if(!r.ok){U.versuch++;if(U.versuch==1){U.fehler.add(e);U.fehlerAb.push(U.eigene)}
  // Erster Fehler: Grund und Widerlegung, nicht die Lösung (text sagt bei Fallen „Richtig ist …“); zweiter: der Zug wird gezeigt und gespielt
  if(U.versuch<2){const{text,...o}=r;return{...o,nochmal:true,satz:r.satz+' '+SATZ.nochmal}}r.zeige=soll;r.satz+=' '+SATZ.zeige;if(strafe&&r.art=='fehler')r.grund=z.falle.strafe}
 const gespielt=r.ok&&r.art=='gut'?x.san:soll;U.fen=nach(U.fen,gespielt).fen;U.zuege.push({san:gespielt,am:V.ich});U.eigene++;U.versuch=0;
 if(U.eigene>=U.max||!weiterDu(V,U)){U.ende='fertig';r.ende=true;r.satz+=' '+(U.fehler.size?SATZ.ende_fehler:SATZ.ende)}return r}
const weiterDu=(V,U)=>{const e=epd(U.fen);return U.leit.has(e)||!!V.N[e]?.z?.length};
// Widerlegung außerhalb der Daten (ctx.widerlege der App): pv = Hauptvariante der Engine nach san (UCI) → [san, bis zu n Züge] in SAN, ab fen; null ohne Folge
export function widerlegung(fen,san,pv,n=4){const c=new Chess(fen),o=[];try{o.push(c.move(san).san);for(const u of(pv||[]).slice(0,n))o.push(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san)}catch{}return o.length>1?o:null}
export const tipp=(V,U)=>{U.tipp=true;const e=epd(U.fen);return U.leit.get(e)||V.N[e]?.z?.[0]?.san||null};
export const abbrechen=U=>{U.ende??='abbruch';U.abbruch=true};
// Für den gemeinsamen Ablauf in kurse-lauf.js (baumUebung): kein Muster-Raten
export const MUSTER=null,muster=()=>null;

// ---------- 4. Buchen: nur zu Ende gespielt, ohne Tipp, und nur, wenn das Ziel erreicht war und danach mindestens ein eigener Zug kam.
// Richtig = ab dem Ziel kein Fehler. Fehler davor (auf dem Weg dorthin) zählen nicht für das Ziel.
export function bewerte(V,stand,U,tag){if(!['fertig','baum'].includes(U.ende)||U.abbruch||U.tipp||U.ab==null||U.eigene<=U.ab&&!U.fehlerAb.some(i=>i>=U.ab))return{};
 const ok=!U.fehlerAb.some(i=>i>=U.ab);return{ziel:{id:U.ziel,art:U.art,ok,x:buche(stand,V.id,U.ziel,ok,tag)}}}

// ---------- 5. Karte am Ende: welche Antwort und welche Falle sitzt, was noch fehlt (Form wie goering-stand.js bericht, für baumStand in kurse-lauf.js)
// naechst = Ziel, das „Nächste“ wirklich bringt (aus naechstes, von der Oberfläche vorab gewählt): „Als Nächstes“ nennt genau dieses
export function bericht(V,stand,tag,{naechst=null}={}){const st=lies(stand,V.id),A=V.antworten.map(z=>({text:notation(z.a.s),frage:z.a.frage,stand:wert(st[z.id])})),
 F=ziele(V,'falle').map(z=>({titel:z.falle.titel,art:ART[z.a],stand:wert(st[z.id])})),n=k=>A.filter(a=>a.stand==k).length,fa=F.filter(f=>f.stand<2).length,
 gemeistert=A.every(a=>a.stand==2)&&!fa,fehlt=gemeistert?'Alles sitzt: jede Antwort und jede Falle. Wiederholen hält es frisch.'
  :`Es fehlen noch ${A.length-n(2)} von ${A.length} Antworten und ${fa} von ${F.length} Fallen.`,
 offen=[...V.antworten.filter(z=>wert(st[z.id])==1),...V.antworten.filter(z=>!st[z.id])][0],
 naechstes=naechst?`Als Nächstes: ${naechst.art=='antwort'?naechst.a.frage:`die Falle „${naechst.falle.titel}“ (${ART[naechst.a]}).`}`:offen?`Als Nächstes: ${offen.a.frage}`:gemeistert?'Heute ist nichts fällig.':'Als Nächstes: die Fallen.';
 return{name:'Antworten',aeste:{sitzt:n(2),arbeit:n(1),neu:n(0),von:A.length},liste:A.sort((a,b)=>[1,0,2][a.stand]-[1,0,2][b.stand]),fallen:F,naechstes,fehlt,regel:REGEL,gemeistert}}
