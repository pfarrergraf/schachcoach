// VT.2: vertiefung.json für den Piloten (TASKS.md, Abschnitt VT; Format im Kopf von vertiefung.js, Schwellen in docs/vertiefung.md).
//   STOCKFISH=$HOME/.local/bin/stockfish node tools/vertiefung.mjs > log
// Rechnet mit einem Stockfish-Prozess (FAEDEN Fäden, Tiefe TIEFE, eine Hauptvariante) und legt jede Rechnung in vertiefung-wert.json
// ab ({tiefe, w:{<EPD>:{cp, pv:[uci]}}}, cp aus Sicht der Seite am Zug). Ein zweiter Lauf rechnet nur, was fehlt.
// tests/vertiefung-daten.test.mjs prüft vertiefung.json gegen das Brett, human.json und vertiefung-wert.json und rechnet nichts.
//
// Regeln je Schlüssel (Stellung mit dem Gegner am Zug), vor jeder Rechnung festgelegt:
// 1. quellen: Lektionen und Folgen „Zeig mir“ der Seite des Lernenden, deren Weg durch die Stellung führt (auch über Zugumstellung).
// 2. name: nameImEintrag(openings.json), am Weg des Eintrags wie nameVon; fehlt ein Eintrag, fehlt der Name.
// 3. antworten: Züge aus human.json ab ANTEIL_MIN, höchstens ANTWORTEN_MAX, häufigste zuerst. Der beste Zug von Stockfish ist
//    immer dabei (beste:true); steht er nicht unter den häufigen, ersetzt er den seltensten (mit Anteil, wenn human.json ihn kennt,
//    sonst ohne und am Ende). Eigene Antwort = bester Zug danach, folge = die nächsten FOLGE Halbzüge der Hauptvariante,
//    cp = Bewertung dieser Stellung aus Sicht des Lernenden, b = Bausteine vom Brett (Vt.bausteine).
// 4. verwertung: ab der Stellung, erster Zug = beste Verteidigung, dann je Seite der beste Zug, höchstens VERWERTUNG_MAX
//    Halbzüge. Schluss nach einem eigenen Zug, wenn die Lage eindeutig und ruhig ist (docs/vertiefung.md): Matt; oder Bewertung ab
//    GEWONNEN_CP; oder Material ab MATERIAL_MIN Bauerneinheiten mehr und Bewertung ab KLAR_CP. Ruhig = der beste Zug des Gegners
//    danach schlägt nichts.
// 5. matts: auf allen Wegen ab der Stellung (Antworten mit Folge, Verwertung, Fortsetzungen und falsche Züge der Lektionen aus
//    `quellen`) jede Stellung, in der die Seite am Zug Matt in höchstens MATT_ZUEGE Zügen erzwingt; Folge = Hauptvariante bis
//    zum Matt (auf dem Brett geprüft), Titel „Matt auf <Feld>“. Je Weg zählt nur das früheste Matt, dieselbe Mattstellung einmal.
//    Fallen (art 'falle', Titel = Titel der Lektion): in einer Lektion aus `quellen` der Art 'set' ein Zug des Gegners, der die
//    Bewertung um mindestens KLAR_CP für den Lernenden verbessert (Falle des Lernenden), oder in einer Lektion der Art 'avoid' ein
//    falscher Zug des Lernenden (Feld `w`), der mindestens KLAR_CP kostet (Falle des Gegners). Ein Matt, das in derselben Stellung
//    endet wie eine Falle, entfällt (die Falle zeigt es schon); jeder Titel einmal je Eintrag. Höchstens MATTS_MAX Einträge: eigene zuerst, darin Matts vor Fallen, dann der kürzere Weg.
//    Zur Falle des Gegners steht abwehr = der Zug der Lektion an derselben Stelle (VT.8 e: der Lernende übt die Abwehr aus
//    eigener Sicht); weicht der Repertoirezug des Vorrats davon ab, meldet der Lauf das am Ende (Liste für den Integrator).
// 7. moegl (VT.8 a): in jeder Stellung, in der ein Weg von „Mehr wissen“ nach einem Zug fragt (nach jeder Antwort des Gegners,
//    vor jedem eigenen Zug der Verwertung, vor jedem Zug des Lernenden in einer eigenen Falle oder einem eigenen Matt, an der Abwehr
//    einer Falle des Gegners), alle legalen Züge mit Wert und
//    Folge (MultiPV über alle Züge, Tiefe ALLE_TIEFE); so urteilt der Ablauf über jeden gespielten Zug ohne Rechnung im Browser.
//    Cache in vertiefung-wert.json unter alle ({tiefe, w:{<EPD>:[{cp, pv:[uci]}]}}).
// 8. Repertoirezug (vt-q1): Kennt der Vorrat (Vt.repertoire) nach dem Zug des Gegners einen Repertoirezug, der bester, gleich gut
//    oder spielbar ist, ist er die Antwort (rep:1), auch wenn Stockfish einen anderen vorzieht; Folge = Hauptvariante nach ihm,
//    cp = Bewertung nach ihm. Ist er laut moegl (eine MultiPV-Rechnung, also vergleichbar) um mehr als STAERKER_CP schlechter als
//    der beste Zug dort, steht der unter staerker {zug, d, b?}. Die Fälle meldet der Lauf am Ende (Liste für den Integrator).
//    Dieselbe Regel gilt für jeden eigenen Zug der Folge nach einer Antwort und der Verwertung (linie, rep): eine Hauptantwort je Stellung.
// 9. fehler (VT.8 d): Fehler des Gegners der Art 'f' aus Vt.fehler(opt.offen), deren Folge im Vorrat vor dem Gewinn endet: Folge des
//    Vorrats, dann wie linie (Repertoirezug, sonst Hauptvariante, Tiefe TIEFE) bis FEHLER_FOLGE_MAX Halbzüge; Schluss nach dem eigenen
//    Zug, an dem der Vorteil greifbar ist (Vt.greifbar), sonst an der letzten ruhigen Stelle (der beste Zug des Gegners schlägt
//    nichts). Endet sie mit einem eigenen Schlagzug, den der Gegner zurückschlagen könnte, folgt sie dem Zurückschlagen (billigster
//    Stein) und der Strafe, wenn danach eine ruhige Stelle mit Gewinn kommt (Englund 5.Sxe5 fxe5 6.Dh5+). Gespeichert nur mit Gewinn
//    auf dem Brett gegenüber der Stellung vor dem Fehler. Ungenauigkeiten ('u') rechnet das
//    Werkzeug nicht nach: Eröffnungsungenauigkeiten ohne Gewinn im Vorrat sollen fehlen.
// 6. versuch: Hat der Lernende zuletzt geschlagen und greift eine Antwort das Feld an: zurück. Sonst die erste Antwort ohne
//    Schlag, deren Stein einen eigenen Stein angreift (der wertvollste): Angriff. Sonst die erste Falle des Gegners. Sonst keiner.
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
import {Chess} from '../chess.js';import * as Vt from '../vertiefung.js';import * as Bg from '../begleiter.js';import * as Wl from '../widerlegung.js';
import {LESSONS} from '../lessons.js';import {FOLGEN,bilder} from '../folgen.js';import {NAMEN,PERSON} from '../warum.js';import * as Vr from '../vorrat.js';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export const R={TIEFE:22,FAEDEN:16,HASH:2048,FOLGE:4,MATERIAL_MIN:Vt.K.MATERIAL_MIN,MATTS_MAX:3,PV:16,ALLE_TIEFE:18,ALLE_PV:1+Wl.K.WEG_MAX};
// Pilot (TASKS.md VT): Englund-Gambit nach 2.dxe5; London gegen 2...c5 (...Db6 hat dort 2 %, die Falle nach ...Db6 Sc3 steht unter
// matts); London gegen ...Ld6; Caro-Kann Vorstoß nach 3...Lf5 (der Lernende hat Schwarz).
export const PILOT=[{zuege:'d4 e5 dxe5',seite:'w'},{zuege:'d4 d5 Bf4 c5 e3',seite:'w'},{zuege:'d4 d5 Bf4 Nf6 e3 e6 Nf3',seite:'w'},{zuege:'e4 c6 d4 d5 e5 Bf5',seite:'b'}];

const json=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f)));
const sanVon=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const ruhe=s=>s.replace(/[!?]+$/,'');
const matt=cp=>cp>=1e4-10*Vt.K.MATT_ZUEGE;
const anders=f=>f=='w'?'b':'w';

// Wege der Lektionen: [{L, zuege:[san], w:{i:{SAN:[text, Widerlegung]}}}]
export const lektionsWege=()=>LESSONS.map(L=>{const z=[],w={};for(const x of L.line||[]){z.push(sanVon(x));if(x&&x.w)w[z.length-1]=x.w}return{L,zuege:z,w}});
// Index des Halbzugs, nach dem der Weg die Stellung erreicht (-1 = nie); auch über Zugumstellung
export function durch(zuege,key){const c=new Chess;if(Vt.epd(c.fen())==key)return 0;for(const [i,z] of zuege.entries()){try{c.move(z)}catch{return-1}if(Vt.epd(c.fen())==key)return i+1}return-1}
export function quellen(key,seite){
 const lektionen=lektionsWege().filter(x=>x.L.side==seite&&durch(x.zuege,key)>=0).map(x=>x.L.id);
 const folgen=FOLGEN.filter(F=>F.side==seite&&bilder(F).some(b=>Vt.epd(b.fen)==key)).map(F=>F.id);
 return{lektionen,folgen}}

export async function main(){
 const {open}=await import('./engine.mjs');
 const O=json('openings.json'),H=json('human.json'),T=json('traps.json'),wf=path.join(ROOT,'vertiefung-wert.json');
 const W=fs.existsSync(wf)?json('vertiefung-wert.json'):{tiefe:R.TIEFE,w:{}};if(W.tiefe!=R.TIEFE)W.w={},W.tiefe=R.TIEFE;
 let E=null,neu=0;const sichere=()=>fs.writeFileSync(wf,JSON.stringify(W)+'\n');
 // Rechnung je Stellung (EPD), cp aus Sicht der Seite am Zug
 const an=async fen=>{const k=Vt.epd(fen);if(W.w[k])return W.w[k];if(new Chess(fen).moves().length==0)return null;
  E??=await open({threads:R.FAEDEN,hash:R.HASH});const [r]=await E.analyse(fen,{depth:R.TIEFE});
  const pv=matt(r.cp)?r.pv:r.pv.slice(0,R.PV);W.w[k]={cp:r.cp,pv};if(++neu%10==0)sichere();console.error('  ',k,r.cp,pv.slice(0,3).join(' '));return W.w[k]};
 const sanUci=(fen,u)=>Wl.zug(fen,u)?.san;
 // alle legalen Züge einer Stellung (Regel 7), cp aus Sicht der Seite am Zug, pv ab dem Zug
 if(W.alle?.tiefe!=R.ALLE_TIEFE)W.alle={tiefe:R.ALLE_TIEFE,w:{}};
 const alleZuege=async fen=>{const k=Vt.epd(fen);if(W.alle.w[k])return W.alle.w[k];if(new Chess(fen).moves().length==0)return null;
  E??=await open({threads:R.FAEDEN,hash:R.HASH});const L=await E.analyse(fen,{depth:R.ALLE_TIEFE,multi:99});
  W.alle.w[k]=L.map(l=>({cp:l.cp,pv:l.pv.slice(0,R.ALLE_PV)}));sichere();console.error('   alle',k,L.length);return W.alle.w[k]};
 const staerker=[];const D={v:Vt.V,erzeugt:new Date().toISOString().slice(0,10),sf:{tiefe:R.TIEFE},e:{}};
 for(const P of PILOT){const g0=Vt.spiele(P.zuege),s0=g0.fen,key=Vt.epd(s0),ich=P.seite,er=anders(ich);
  console.error(P.zuege);
  const lv=async fen=>{const c=new Chess(fen);if(c.isCheckmate())return c.turn()==ich?-Vt.K.MATT_CP:Vt.K.MATT_CP;if(c.isDraw()||c.isStalemate())return 0;
   const r=await an(fen);return c.turn()==ich?r.cp:-r.cp};
  const e={zuege:P.zuege,seite:ich,quellen:quellen(key,ich)};
  const N=Vt.nameImEintrag(O,P.zuege,P.zuege);if(N)e.name=N
  const h=H[key];if(h)e.n=h[0];
  // Antworten
  const r0=await an(s0),beste=sanUci(s0,r0.pv[0]);
  const mitDaten=x=>({zug:x[0],anteil:x[1],partien:Math.round(h[0]*x[1])});
  let A=(h?.[1]||[]).filter(x=>x[1]>=Vt.K.ANTEIL_MIN).sort((a,b)=>b[1]-a[1]).slice(0,Vt.K.ANTWORTEN_MAX).map(mitDaten);
  if(!A.some(a=>a.zug==beste)){const x=h?.[1].find(x=>x[0]==beste);A=A.slice(0,Vt.K.ANTWORTEN_MAX-1);A.push(x?mitDaten(x):{zug:beste});A.sort((a,b)=>(b.anteil??-1)-(a.anteil??-1))}
  const vid=Vt.vorratVon(e),VP=vid&&json('vorrat/'+vid+'.json');
  const hv=(fen,uci,n)=>{const c=new Chess(fen),pv=[];for(const u of uci.slice(0,n)){const m=Wl.zug(c.fen(),u);if(!m)break;c.move(m.san);pv.push(m.san)}return pv};
  // Regel 8 auf dem ganzen Weg: eigener Zug = Repertoirezug, wo der Vorrat einen kennt, sonst die Hauptvariante weiter; nach einem
  // Wechsel auf den Repertoirezug die Hauptvariante der neuen Stellung. -> n Halbzüge SAN ab fen
  const rep=fen=>VP&&new Chess(fen).turn()==ich?Vt.repertoire(VP,fen)?.m??null:null;
  const linie=async(fen,n)=>{const o=[];let pv=(await an(fen))?.pv||[],j=0;
   while(o.length<n){if(new Chess(fen).isGameOver())break;let z=pv[j]&&sanUci(fen,pv[j]);const rz=rep(fen);
    if(rz&&rz!=z||!z){z=rz||sanUci(fen,(await an(fen))?.pv?.[0]);if(!z)break;o.push(z);fen=Wl.zug(fen,z).after;pv=(await an(fen))?.pv||[];j=0;continue}
    o.push(z);fen=Wl.zug(fen,z).after;j++}
   return o};
  for(const a of A){if(a.zug==beste)a.beste=true;const f1=Wl.zug(s0,a.zug).after,r=await an(f1);
   let pv=await linie(f1,1+R.FOLGE);a.cp=r.cp;
   const rp=VP&&Vt.repertoire(VP,f1);
   if(rp&&rp.m!=sanUci(f1,r.pv[0])){const f2=Wl.zug(f1,rp.m).after,r2=await an(f2);a.cp=new Chess(f2).isCheckmate()?Vt.K.MATT_CP:-r2.cp;a.rep=1;
    const L=await alleZuege(f1),bz=L&&hv(f1,L[0].pv,3),ri=L?.findIndex(l=>Wl.zug(f1,l.pv[0])?.san==rp.m);
    if(bz&&ri>0&&L[0].cp-L[ri].cp>Vt.K.STAERKER_CP){const b=Vt.bausteine(f1,bz[0],bz[2]);a.staerker={zug:bz[0],d:L[0].cp-L[ri].cp,...(b.length?{b}:{})};
     staerker.push(`${P.zuege} ${a.zug}: Repertoire ${rp.m} (${Vr.ARTEN[rp.k]}), stärker ${bz[0]}, Abstand ${a.staerker.d} cp (moegl Tiefe ${R.ALLE_TIEFE})`)}}
   a.antwort=pv[0];a.b=Vt.bausteine(f1,a.antwort,pv[2]);a.folge=pv.slice(1).join(' ');if(!a.b.length)delete a.b}
  e.antworten=A;
  // Verwertung
  {const S=[];let fen=s0;
   while(S.length<Vt.K.VERWERTUNG_MAX){const c=new Chess(fen);if(c.isGameOver())break;const r=await an(fen),zug=S.length?rep(fen)||sanUci(fen,r.pv[0]):beste,m=Wl.zug(fen,zug);
    S.push({zug,fen});fen=m.after;
    if(m.color!=ich)continue;const c2=new Chess(fen);if(c2.isCheckmate())break;if(c2.isGameOver())break;
    const r2=await an(fen),ruhig=!Wl.zug(fen,r2.pv[0])?.captured,w=-r2.cp,mat=Vt.ergebnis(fen,ich).n;
    if(ruhig&&(w>=Vt.K.GEWONNEN_CP||mat>=R.MATERIAL_MIN&&w>=Vt.K.KLAR_CP))break}
   // Bausteine erst jetzt: der Zweck eines stillen Zugs braucht den nächsten eigenen Zug (VT.8 b)
   for(const [i,x] of S.entries()){const b=Vt.bausteine(x.fen,x.zug,S[i+2]?.zug);delete x.fen;if(b.length)x.b=b}
   e.verwertung={schritte:S,cp:await lv(fen),tiefe:R.TIEFE}}
  // Wege für Matts und Fallen
  const wege=[];// [{ab:[san] ab s0}]
  for(const a of A)wege.push([a.zug,a.antwort,...(a.folge?a.folge.split(' '):[])]);
  wege.push(e.verwertung.schritte.map(x=>x.zug));
  const fallen=[];
  for(const x of lektionsWege().filter(x=>e.quellen.lektionen.includes(x.L.id))){const i0=durch(x.zuege,key),rest=x.zuege.slice(i0).map(ruhe);wege.push(rest);
   // Falle des Lernenden: erster Zug des Gegners auf dem Weg, der KLAR_CP schenkt
   let fen=s0,gefunden=false;for(const [j,z] of rest.entries()){const m=Wl.zug(fen,z);if(!m)break;
    if(!gefunden&&m.color==er&&x.L.kind=='set'){const v=await lv(fen),nach=await lv(m.after);if(v<Vt.K.GEWONNEN_CP&&nach-v>=Vt.K.KLAR_CP){let f=rest.slice(j,j+Vt.K.VERWERTUNG_MAX);
      while(f.length%2)f=f.slice(0,-1);// endet mit dem Zug des Lernenden (der Gegner beginnt: gerade Länge)
      if(f.length>1)fallen.push({titel:x.L.title,seite:ich,art:'falle',ab:rest.slice(0,j).join(' '),folge:f.join(' ')});gefunden=true}}
    // Falle des Gegners: falscher Zug des Lernenden aus der Lektion
    const wf=x.w[i0+j];if(wf&&m.color==ich&&x.L.kind=='avoid')for(const [falsch,[,wid]] of Object.entries(wf)){const mf=Wl.zug(fen,falsch);if(!mf)continue;
     const v=await lv(fen),nach=await lv(mf.after);if(v-nach<Vt.K.KLAR_CP)continue;let f=[falsch,...(wid||'').split(' ').filter(Boolean).map(ruhe)];
     wege.push([...rest.slice(0,j),...f]);while(f.length%2)f=f.slice(0,-1);// endet mit dem Zug des Gegners (der Lernende beginnt)
     if(!f.length||!Vt.spiele(f,fen))continue;const abwehr=ruhe(rest[j]),rp=rep(fen);
     if(rp&&rp!=abwehr)staerker.push(`${P.zuege} ${rest.slice(0,j).join(' ')}: Abwehr der Lektion ${abwehr}, Repertoire ${rp} (VT.8 e)`);
     fallen.push({titel:x.L.title,seite:er,art:'falle',ab:rest.slice(0,j).join(' '),folge:f.join(' '),abwehr})}
    fen=m.after}}
  // Matts: jede Stellung auf den Wegen
  const matts=[],gesehen=new Set();
  for(const weg of wege){let fen=s0;for(let j=0;j<=weg.length;j++){const c=new Chess(fen);if(c.isGameOver())break;
   const r=await an(fen);if(r&&matt(r.cp)){const cc=new Chess(fen),f=[];let mz=null;for(const u of r.pv){const m=Wl.zug(cc.fen(),u);if(!m)break;cc.move(m.san);f.push(m.san);mz=m}
    const k=Vt.epd(cc.fen());if(cc.isCheckmate()&&!gesehen.has(k)){gesehen.add(k);const s=c.turn();matts.push({titel:'Matt auf '+mz.to,seite:s,art:'matt',ab:weg.slice(0,j).join(' '),folge:f.join(' ')})}if(cc.isCheckmate())break}
   if(j==weg.length)break;const m=Wl.zug(fen,weg[j]);if(!m)break;fen=m.after}}
  const ende=M=>Vt.epd(Vt.spiele(M.folge,Vt.spiele(M.ab,s0).fen).fen),fallenEnde=new Set(fallen.map(ende));
  const alle=[...matts.filter(M=>!fallenEnde.has(ende(M))),...fallen];
  alle.sort((a,b)=>(a.seite!=ich)-(b.seite!=ich)||(a.art!='matt')-(b.art!='matt')||(a.ab?a.ab.split(' ').length:0)-(b.ab?b.ab.split(' ').length:0));
  const titel=new Set,einmal=alle.filter(M=>!titel.has(M.titel)&&titel.add(M.titel));
  if(einmal.length)e.matts=einmal.slice(0,R.MATTS_MAX);
  // Versuch
  const last=g0.zuege.at(-1);
  if(last.captured&&A.some(a=>new Chess(Wl.zug(s0,a.zug).after).attackers(last.to,er).length))e.versuch={t:'zurueck',z:last.to};
  else{for(const a of A){const m=Wl.zug(s0,a.zug);if(m.captured)continue;const B=Bg.brett(m.after);
    const z=Bg.angriffe(B,m.to).filter(q=>B[q]?.c==ich&&B[q].t!='k').sort((p,q)=>Bg.WERT[B[q].t]-Bg.WERT[B[p].t])[0];if(z){e.versuch={t:'angriff',z};break}}
   const F=(e.matts||[]).find(M=>M.seite==er&&M.art=='falle');if(!e.versuch&&F)e.versuch={t:'falle',titel:F.titel}}
  // Werte aller Züge an jeder Frage (Regel 7)
  const fragen=new Map,frage=fen=>fragen.set(Vt.epd(fen),fen);
  for(const a of A)frage(Wl.zug(s0,a.zug).after);
  {let fen=s0;for(const x of e.verwertung.schritte){const m=Wl.zug(fen,x.zug);if(m.color==ich)frage(fen);fen=m.after}}
  for(const M of e.matts||[]){let fen=Vt.spiele(M.ab||'',s0).fen;if(M.abwehr)frage(fen);
   if(M.seite==ich)for(const z of M.folge.split(' ')){const m=Wl.zug(fen,z);if(m.color==M.seite)frage(fen);fen=m.after}}
  e.moegl={};
  for(const [k,fen] of fragen){const L=await alleZuege(fen);if(!L)continue;
   e.moegl[k]={t:R.ALLE_TIEFE,z:L.map(l=>{const c=new Chess(fen),s=[];for(const u of l.pv.slice(0,R.ALLE_PV)){const m=Wl.zug(c.fen(),u);if(!m)break;c.move(m.san);s.push(m.san)}
    return[s[0],l.cp,s.slice(1).join(' ')]})}}
  // Fehler des Gegners (Regel 9)
  if(VP){const offen=[],F=[];Vt.fehler(VP,e,{offen});
   // Schluss ab Index von: nach dem eigenen Zug, an dem der Vorteil greifbar ist, sonst an der letzten ruhigen Stelle -> {n, cp, gegen}
   const stopp=async(f1,f,von=0)=>{let fen=f1,n=0,cpN=null,gegenN=null;
    for(let i=0;i<f.length;i++){fen=Wl.zug(fen,f[i]).after;if(i%2||i<von)continue;const c=new Chess(fen),r=c.isGameOver()?null:await an(fen);
     const gegen=r?sanUci(fen,r.pv[0]):null,cp=c.isCheckmate()?Vt.K.MATT_CP:r?-r.cp:0;
     if(!(c.isCheckmate()||gegen&&!Wl.zug(fen,gegen).captured))continue;n=i+1;cpN=cp;gegenN=gegen;if(Vt.greifbar(fen,cp,ich,gegen))break}
    return{n,cp:cpN,gegen:gegenN}};
   const gewinnt=(f1,f,n,vor)=>{if(!n)return false;const erg=Vt.ergebnis(Vt.spiele(f.slice(0,n),f1).fen,ich,vor);return erg.matt==ich||!erg.matt&&erg.n-Vt.ergebnis(vor,ich).n>0};
   const MAX=Vt.K.FEHLER_FOLGE_MAX;
   for(const o of offen.filter(o=>o.k=='f')){const f1=Wl.zug(o.fen,o.zug).after;let f=[],x=f1;
    for(const z of o.f.slice(0,MAX)){const m=Wl.zug(x,z);if(!m)break;f.push(m.san);x=m.after}
    f.push(...await linie(x,MAX-f.length));let s=await stopp(f1,f);
    // Endet die Folge mit einem eigenen Schlagzug, den der Gegner zurückschlagen könnte (Stockfish tut es nicht, weil es mehr kostet),
    // zeigt sie das Zurückschlagen (der billigste Stein) und die Strafe dafür, wenn danach eine ruhige Stelle mit Gewinn kommt
    if(s.n){const g=Vt.spiele(f.slice(0,s.n),f1),last=g.zuege.at(-1);
     const zr=last.captured&&new Chess(g.fen).moves({verbose:true}).filter(v=>v.to==last.to&&v.captured).sort((p,q)=>Bg.WERT[p.piece]-Bg.WERT[q.piece])[0];
     if(zr&&zr.san!=s.gegen&&s.n+1<MAX){const f2=[...f.slice(0,s.n),zr.san];f2.push(...await linie(Wl.zug(g.fen,zr.san).after,MAX-f2.length));
      const s2=await stopp(f1,f2,s.n+1);if(s2.n&&gewinnt(f1,f2,s2.n,o.fen))f=f2,s=s2}}
    const ok=gewinnt(f1,f,s.n,o.fen);
    console.error('   fehler',o.ab.join(' '),o.zug,ok?f.slice(0,s.n).join(' ')+' '+s.cp:'ohne Gewinn: '+f.join(' '));
    if(ok)F.push({ab:o.ab.join(' '),zug:o.zug,folge:f.slice(0,s.n).join(' '),cp:s.cp,...(s.gegen?{gegen:s.gegen}:{})})}
   if(F.length)e.fehler=F}
  // Prüfung
  const fe=Vt.pruefe(e,key,{openings:O,human:H,traps:T,lektionen:LESSONS,folgen:FOLGEN,person:[NAMEN,PERSON],vorrat:VP});
  if(fe.length){console.error('FEHLER',P.zuege,fe);process.exitCode=1}
  D.e[key]=e}
 E?.close();sichere();
 // moegl je Stellung auf einer Zeile (sonst eine Zeile je Zahl)
 const M=[],txt=JSON.stringify(D,(k,v)=>k=='z'&&Array.isArray(v?.[0])?'\u0000'+(M.push(v)-1):v,1).replace(/"\\u0000(\d+)"/g,(_,i)=>JSON.stringify(M[i]));
 fs.writeFileSync(path.join(ROOT,'vertiefung.json'),txt+'\n');
 for(const t of staerker)console.error('stärker:',t);
 console.error('geschrieben:',Object.keys(D.e).length,'Einträge,',neu,'neue Rechnungen; Sätze für die Stimme:',Vt.texte(D).length);
}
if(import.meta.url==pathToFileURL(process.argv[1]).href)await main();
