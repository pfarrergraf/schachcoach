// „Mehr wissen“ (VT.4): die vier Wege der Vertiefung auf dem Bildschirm. Bekommt wie baum.js einen Kontext von app.js:
// ctx = {B, say, ask, acts, choose, input, pause, tick, alive, line, bar, talk, hush, quiet, rechne?}. Zuschauen läuft über
// folgen.js (`zeige`, gleiche Knöpfe Zurück/Pause/Vor, Pfeile, Zeichen), selbst spielen über input/choose. Jeder Weg hat den
// Knopf „Zur Auswahl“ und lässt sich damit jederzeit verlassen; der Lauf kehrt dann zurück, ohne die Lektion abzubrechen.
// Sätze und Werte kommen aus vertiefung.js (FEST, daten); Beschreibung: docs/vertiefung.md.
import {Chess} from './chess.js';
import {de} from './explain.js';
import * as Fo from './folgen.js';
import * as Vt from './vertiefung.js';
import * as Ln from './lernen.js';
import * as Co from './coachpartie.js';
import * as Wl from './widerlegung.js';
import * as Vr from './vorrat.js';
import {coachLauf} from './coachpartie-lauf.js';

const RAUS_T='Zur Auswahl';
class Raus extends Error{}
const pfeil=m=>m.from+m.to;
const zugIn=(fen,san)=>{try{return new Chess(fen).move(san)}catch{return null}};

// ---------- 1. Folgen zum Zuschauen (Format wie FOLGEN in folgen.js; Texte schon mit de())
export function folgeVersuch(E){const W=Vt.daten(E);if(!W)return null;const T=[],v=Vt.satzVersuch(E,W.start);
 if(v)T.push({k:Vt.FEST.wegVersuch.replace('{gegner}',W.gegner=='w'?'Weiß':'Schwarz'),s:E.zuege,z:[de(v)]});
 for(const a of W.antworten){const m1=zugIn(W.start,a.zug),m2=zugIn(m1.after,a.antwort),lage=Vt.satzLage(a.cp),z=[];
  z.push([a.zug,de(Vt.satzAnteil(a,E.seite)||'')]);
  z.push([a.antwort,de(Vt.FEST.antwort.replace('{zug}',a.antwort)),{a:pfeil(m2)}]);
  const g=Vt.satzZug(m1.after,a.antwort,a.b,Vt.weg(a)[2]);if(g)z.push(de(g));
  const st=Vt.satzStaerker(m1.after,a);if(st){z.push(de(st));const g2=Vt.satzZug(m1.after,a.staerker.zug,a.staerker.b);if(g2)z.push(de(g2))}
  if(a.folge&&Vt.spiele(a.folge,m2.after))z.push([a.folge,lage?de(lage):'']);else if(lage)z.push(de(lage));
  T.push({k:de(a.zug),s:E.zuege,z})}
 return{id:'vt-versuch',side:E.seite,titel:Vt.FEST.wegVersuch,teile:T}}
export function folgeVerwertung(E){const W=Vt.daten(E),Vw=W?.verwertung;if(!Vw)return null;let fen=W.start;const z=[];
 for(const [i,x] of Vw.schritte.entries()){const m=zugIn(fen,x.zug);z.push([x.zug,de(Vt.satzZug(fen,x.zug,x.b,Vw.schritte[i+2]?.zug)||'')]);fen=m.after}
 z.push(de(Vt.ergebnis(fen,E.seite,W.start).satz));const l=Vt.satzLage(Vw.cp);if(l)z.push(de(l));
 return{id:'vt-auskosten',side:E.seite,titel:Vt.vorteil(Vw)?Vt.FEST.wegAuskosten:Vt.FEST.wegWeiter,teile:[{k:Vt.vorteil(Vw)?Vt.FEST.wegAuskosten:Vt.FEST.wegWeiter,s:E.zuege,z}]}}
// Fallen: Der erste Zug des Opfers in der Folge bekommt „?“ (die Falle kostet ab 150 cp, docs/vertiefung.md)
export function folgeMatts(E){const W=Vt.daten(E);if(!W?.matts.length)return null;
 const T=W.matts.map(M=>{const z=M.zuege.map((m,i)=>m.san+(M.art=='falle'&&!i&&m.color!=M.seite?'?':''));
  return{k:M.titel,s:[...Vt.spiele(E.zuege).zuege,...(Vt.spiele(M.ab||'',W.start).zuege)].map(m=>m.san).join(' '),z:[de(Vt.satzMatt(M,E.seite)),[z.join(' '),de(Vt.satzMattEnde(E,M))]]}});
 return{id:'vt-fallen',side:E.seite,titel:Vt.FEST.wegFallen,teile:T}}

// ---------- 2. Urteil über einen gespielten Zug (VT.8 a): coachpartie.js urteilKurz (CO.1) mit den Werten aus Vt.daten (wert),
// ohne Zug der Linie (den gesuchten Zug nennt danach „Gesucht war“); fehlen sie, die Rechnung im Browser (rechne), wenn der Kontext sie mitbringt. urteilMehr
// nicht: Es rechnet Stellungen, die die Daten nicht kennen. ->
// {stufe, ok (bester oder gleich), wieder (die Frage kommt später noch einmal: alles unter „spielbar“), saetze:[Urteil mit Abstand],
//  folge:[chess.js-Züge nach dem gespielten Zug, höchstens Wl.K.WEG_MAX]} oder null (keine Werte)
const STUFE_OK=['bester','gleich'],STUFE_KLASSE={bester:'good',gleich:'good',spielbar:'',ungenau:'trap',fehler:'trap'};
export async function urteil(fen,ist,{wert=null,rechne=null}={}){const m=zugIn(fen,ist);if(!m)return null;
 const zeilen=async f=>{const v=wert?.(f);if(v)return v;if(!rechne)return null;try{return await rechne(f,{alle:false,multi:Co.K.MULTI})}catch{return null}};
 let u;try{u=await Co.urteilKurz(fen,ist,{wert:wert||undefined,rechne:rechne||undefined})}catch{return null}
 if(!u.fertig||!u.stufe)return null;
 const t=[u.satz];
 if(!STUFE_OK.includes(u.stufe)&&u.abstand!=null&&!u.gruende.some(g=>g.art=='abstand'))
  t.push(u.abstand>=Co.K.KAPPE_CP?Co.fuell(Co.FEST.entschieden,{best:u.bester}):Co.fuell(Vt.FEST.abstand,{cp:Wl.bauern(u.abstand)}));
 // Folge des gespielten Zugs: seine Zeile vor dem Zug, sonst die beste Zeile danach
 let folge=[];if(!STUFE_OK.includes(u.stufe)){const z=Wl.lies(fen,await zeilen(fen)||[])?.z.find(x=>x.san==m.san);
  const p=z?z.pv.slice(1):Wl.lies(m.after,await zeilen(m.after)||[])?.z[0]?.pv||[];let f=m.after;
  for(const x of p.slice(0,Wl.K.WEG_MAX)){const y=zugIn(f,{from:x.slice(0,2),to:x.slice(2,4),promotion:x[4]});if(!y)break;folge.push(y);f=y.after}}
 return{stufe:u.stufe,ok:STUFE_OK.includes(u.stufe),wieder:!['bester','gleich','spielbar'].includes(u.stufe),klasse:STUFE_KLASSE[u.stufe],bester:u.bester,saetze:t,folge}}

// ---------- 3. Sitzung eines Wegs: Knopf „Zur Auswahl“ neben allen anderen, alive wirft dann Raus (nicht Stop)
function sitzung(ctx,warte,Q={},titel=''){let raus=false,vor=null;const weck=[];
 const verlass=()=>{raus=true;ctx.hush?.();const v=vor;vor=null;v?.();for(const f of weck.splice(0))f()};
 const alive=()=>{ctx.alive();if(raus)throw new Raus};
 const acts=l=>{vor=l.find(x=>x?.[0]=='Vor')?.[1]||null;ctx.acts([...l,[RAUS_T,verlass]])};
 const bisRaus=()=>new Promise(r=>weck.push(r));
 const S={alive,acts,
  // Nach dem Zuschauen steht über den Fragen der Titel des Wegs, nicht die Überschrift des letzten Abschnitts (VT.8 g)
  zeige:async F=>{if(F)await Fo.zeige({...ctx,acts,alive},F,warte);vor=null;alive();ctx.line(titel);acts([])},
  input:async side=>{acts([]);const r=await Promise.race([ctx.input(side),bisRaus().then(()=>null)]);ctx.B.can=null;alive();ctx.ask('');acts([]);return r},
  choose:async l=>{const v=await Promise.race([ctx.choose([...l,[RAUS_T,Raus]]),bisRaus().then(()=>Raus)]);if(v===Raus)raus=true;alive();return v},
  sag:(t,c='',stumm=false)=>ctx.say(de(t),c,stumm?null:undefined),
  frage:t=>ctx.ask(de(t)),
  setze:(fen,side,last=null)=>{ctx.B.set(fen,{side,...(last?{last}:{})})},
  // Zug des Gegners (oder der Gegenseite) auf dem Brett
  ziehe:async(fen,san,side)=>{await ctx.pause(450);alive();const m=zugIn(fen,san);ctx.B.set(m.after,{side,last:m});ctx.tick?.();return m},
  // eigener Zug: Frage, Eingabe, Vergleich. Richtig -> weiter. Sonst (VT.8 a) das Urteil über den gespielten Zug (Stufe mit
  // Abstand, auch „geht auch“), der Zug und seine Folge auf dem Brett, dann der gesuchte Zug mit Pfeil und erst auf „Weiter“ die
  // nächste Frage. Ohne Werte nur der gesuchte Zug. auch = Züge, die ebenso richtig sind (der stärkere Zug neben dem
  // Repertoirezug, vt-q1; danach steht der Satz `auchSatz`). -> {ok, ist, m (der gespielte richtige oder der gesuchte Zug), stufe|null, wieder (später noch einmal fragen)}
  selbst:async(fen,soll,side,{frage=Vt.FEST.deinZug,grund=null,auch=[],auchSatz=null}={})=>{S.frage(frage);const r=await S.input(side);const ist=r?.m?.san;
   const m=zugIn(fen,soll),gr=grund?' '+grund:'';ctx.ask('');
   if(ist==soll){ctx.B.set(m.after,{side,last:m});S.sag(Vt.FEST.richtig+gr,'good');await ctx.pause(600);alive();return{ok:true,ist,m,stufe:'bester',wieder:false}}
   if(ist&&auch.includes(ist)){const x=zugIn(fen,ist);ctx.B.set(x.after,{side,last:x});S.sag(Vt.FEST.richtig+(auchSatz?' '+auchSatz:''),'good');
    await ctx.pause(600);alive();return{ok:true,ist,m:x,stufe:'bester',wieder:false}}
   const u=ist?await urteil(fen,ist,Q):null;alive();
   if(u){const x=zugIn(fen,ist);ctx.B.set(x.after,{side,last:x});for(const t of u.saetze)S.sag(t,u.klasse,true);
    const F=u.folge;if(F.length){S.sag(Co.fuell(Vt.FEST.erlaubt,{gegner:side=='w'?'Schwarz':'Weiß'})+' '+(Vt.satzZug(x.after,F[0].san,null,F[2]?.san)||F[0].san+'.'),'',true);
     for(const y of F){await ctx.pause(750);alive();ctx.B.set(y.after,{side,last:y})}await ctx.pause(900);alive()}}
   ctx.B.set(m.after,{side,last:m});ctx.B.arrows?.([[m.from,m.to,'#15781b']]);S.sag(Vt.satzGesucht(soll)+gr,u?.ok?'good':u?.stufe=='spielbar'?'':'trap');
   await S.choose([['Weiter',1,1]]);const wieder=u?u.wieder:true;
   return{ok:!!u?.ok,ist,m,stufe:u?.stufe??null,wieder,...(wieder?{nochmal:{fen,soll,side,frage,grund,auch,auchSatz}}:{})}},
  // Kontext für einen fremden Ablauf (Coach-Partie): „Zur Auswahl“ in jeder Knopfzeile; nach dem Verlassen schweigen say, ask und acts,
  // die offene Eingabe gibt null (wie „Runde beenden“), und das nächste alive wirft Raus
  fremd:()=>({...ctx,de,alive,choose:S.choose,acts:l=>{if(!raus)acts(l)},say:(...a)=>{if(!raus)ctx.say(...a)},ask:(...a)=>{if(!raus)ctx.ask(...a)},
   input:side=>Promise.race([ctx.input(side),bisRaus().then(()=>{ctx.B.can=null;return null})])}),
  ende:()=>{ctx.hush?.();ctx.ask('');ctx.line('');ctx.acts([])}};
 return S}
// Rahmen: Ergebnis {weg, gefragt, richtig, verfehlt:[{fen, soll, ist}], fragen:[{fen, soll, ist, ok, stufe?}], raus}; fragen für VT.5
// (Lernstand, uebergabe; eine wiederholte Frage steht zweimal darin, die schlechtere Antwort zählt); ist = null heißt: ohne
// Antwort verlassen. Nach einem Fehler (unter „spielbar“, siehe urteil) kommt dieselbe Frage am Ende des Wegs noch einmal (VT.8 a),
// mit derselben Frage und demselben Grund, einmal je Frage.
async function rahmen(ctx,E,weg,opt,f){const titel=de(Vt.wege(E).find(w=>w.id==weg)?.t||''),S=sitzung(ctx,opt.warte,{wert:Vt.daten(E)?.wert,rechne:ctx.rechne},titel),R={weg,gefragt:0,richtig:0,verfehlt:[],fragen:[],raus:false};
 const Q=[],zaehle=(fen,soll,r,neu=true)=>{const x={fen,soll,ist:r.ist??null};R.gefragt++;R.fragen.push({...x,ok:!!r.ok,...(r.stufe?{stufe:r.stufe}:{})});if(r.ok)R.richtig++;else R.verfehlt.push(x);
  if(neu&&r.nochmal)Q.push(r.nochmal)};
 try{ctx.talk?.replaceChildren?.();ctx.ask('');ctx.line(titel);await f(S,zaehle,R);
  if(Q.length)S.sag(Vt.FEST.nochmal);
  for(const q of Q){S.setze(q.fen,q.side);zaehle(q.fen,q.soll,await S.selbst(q.fen,q.soll,q.side,{frage:q.frage,grund:q.grund,auch:q.auch,auchSatz:q.auchSatz}),false)}}catch(e){if(!(e instanceof Raus))throw e;R.raus=true}
 S.ende();return R}

// ---------- 4. Die vier Wege
// Zweite Ebene (VT.8 c): Paket des Vorrats zum Eintrag (opt.vorrat: Paket oder null für Tests, sonst vorrat.js lade); ohne -> null
const vorratZu=(E,opt)=>opt.vorrat!==undefined?Promise.resolve(opt.vorrat):Promise.resolve(Vt.vorratVon(E)).then(id=>id?Vr.lade(id):null).catch(()=>null);
// Zweige einer Ebene zum Zuschauen: Zug des Gegners mit Anteil, eigene Antwort mit Grund, Lage (Sätze mit Zug stumm). Danach
// „Hier weiter vertiefen“ in diesen Zweig, solange der Vorrat ihn kennt und weder der Vorteil greifbar noch EBENE_BIS_ZUG erreicht ist.
// Wer tiefer geht, folgt diesem Weg: Danach geht es zur nächsten Frage, ohne die übrigen Zweige darüber noch einmal abzuspielen.
async function zweige(S,P,L,side){
 for(const z of L.zweige){S.setze(L.fen,side);const m1=await S.ziehe(L.fen,z.zug,side);const t=Vt.satzAnteil(z,side);if(t)S.sag(t,'',true);
  await S.ziehe(m1.after,z.antwort,side);S.sag(Vt.FEST.antwort.replace('{zug}',z.antwort)+(z.grund?' '+z.grund:''),'',true);
  const l=Vt.satzLage(z.cp);if(l)S.sag(l);if(z.ende)S.sag(z.ende=='vorteil'?Vt.FEST.tieferVorteil:Vt.FEST.tieferZug,z.ende=='vorteil'?'good':'');
  const N=!z.ende&&Vt.ebene(P,z.fen,side);
  if(await S.choose(N?[[Vt.FEST.tiefer,1,1],['Weiter',0]]:[['Weiter',0,1]]))return zweige(S,P,N,side)}}
// „Was Schwarz versuchen kann“: jede Antwort vorgespielt (Anteil, eigene Antwort, Grund, Lage), danach als Frage, dann auf Wunsch
// eine Ebene tiefer (VT.8 c)
export const versuch=(ctx,E,opt={})=>rahmen(ctx,E,'versuch',opt,async(S,zaehle)=>{const W=Vt.daten(E),side=E.seite,VP=vorratZu(E,opt);
 await S.zeige(folgeVersuch(E));S.sag(Vt.FEST.selbstFrage);
 for(const a of W.antworten){const m1=zugIn(W.start,a.zug);S.setze(W.start,side);await S.ziehe(W.start,a.zug,side);
  const g=Vt.satzZug(m1.after,a.antwort,a.b,Vt.weg(a)[2]);
  zaehle(m1.after,a.antwort,await S.selbst(m1.after,a.antwort,side,{frage:Vt.satzFrage(a,side),grund:g,auch:a.staerker?[a.staerker.zug]:[],auchSatz:Vt.staerkerZeile(m1.after,a)}));
  const P=await VP;S.alive();const L=P&&Vt.ebene(P,zugIn(m1.after,a.antwort).after,side);
  if(L&&!L.ende&&await S.choose([[Vt.FEST.tiefer,1,1],['Weiter',0]]))await zweige(S,P,L,side)}});
// VT.8 d: häufige Fehler des Gegners (Vt.fehler) auf dem Brett: Weg bis vor den Fehler, Fehler mit Anteil und Art, eigene Antwort
// mit Grund, Folge bis zum Gewinn (ohne Fehler mit Gewinn ein Satz, fehlerKeine). Sätze mit Zug und das gezählte Ergebnis bleiben stumm (wie die zweite Ebene: Der Vorrat steht
// nicht in der Liste der Stimme), Einleitung und Lage werden gesprochen. Nach jedem Fehler „Weiter“.
async function fehlerZeigen(S,E,L){const side=E.seite,s0=Vt.start(E);S.sag(Vt.FEST.fehlerEin.replace('{gegner}',side=='w'?'Schwarz':'Weiß'));
 for(const f of L){let fen=s0;S.setze(fen,side);for(const z of f.ab)fen=(await S.ziehe(fen,z,side)).after;
  fen=(await S.ziehe(fen,f.zug,side)).after;S.sag(Vt.satzFehler(f,side),'trap',true);
  fen=(await S.ziehe(fen,f.folge[0],side)).after;S.sag(Vt.FEST.antwort.replace('{zug}',f.folge[0])+(f.grund?' '+f.grund:''),'',true);
  for(const z of f.folge.slice(1))fen=(await S.ziehe(fen,z,side)).after;
  S.sag(f.ergebnis.satz,'',true);const l=Vt.satzLage(f.cp);if(l)S.sag(l,f.greifbar?'good':'');
  await S.choose([['Weiter',1,1]])}}
// „Vorteil auskosten“ (unter K.BEQUEM_CP „Wie es weitergeht“): Verwertung vorgespielt, dann selbst gegen die beste Verteidigung,
// danach (VT.8 d) die häufigen Fehler des Gegners aus dem Vorrat zum Zuschauen
export const auskosten=(ctx,E,opt={})=>rahmen(ctx,E,'auskosten',opt,async(S,zaehle)=>{const W=Vt.daten(E),Vw=W.verwertung,side=E.seite,VP=vorratZu(E,opt);
 await S.zeige(folgeVerwertung(E));S.sag(Vt.vorteil(Vw)?Vt.FEST.selbstAuskosten:Vt.FEST.selbstWeiter);let fen=W.start;S.setze(fen,side);
 for(const [i,x] of Vw.schritte.entries()){if(i%2==0){fen=(await S.ziehe(fen,x.zug,side)).after;continue}
  const r=await S.selbst(fen,x.zug,side);zaehle(fen,x.zug,r);fen=r.m.after}
 const l=Vt.satzLage(Vw.cp);S.sag(Vt.ergebnis(fen,side,W.start).satz+(l?' '+l:''));
 const P=await VP;S.alive();if(!P)return;const L=Vt.fehler(P,E);
 // ohne Fehler folgt der Satz fehlerKeine gleich dem Ergebnis, ohne „Weiter“ davor
 if(L.length){await S.choose([['Weiter',1,1]]);await fehlerZeigen(S,E,L)}else S.sag(Vt.FEST.fehlerKeine.replace('{gegner}',side=='w'?'Schwarz':'Weiß'))});
// „Fallen und Matts“ (VT.8 e): zuschauen (eigene Fallen und Matts zuerst), ohne eigenes erzwungenes Matt danach der Satz keinMatt
// (nicht davor: zeige leert die Sprechblase), dann immer aus eigener Sicht: eigene Falle oder eigenes Matt selbst setzen, zur Falle des Gegners den Zug der Abwehr finden
// (ein falscher Zug bekommt das Urteil mit Folge wie überall, die Frage kommt am Ende noch einmal). Ohne abwehr nur zuschauen.
export const fallen=(ctx,E,opt={})=>rahmen(ctx,E,'fallen',opt,async(S,zaehle)=>{const W=Vt.daten(E),side=E.seite;
 await S.zeige(folgeMatts(E));if(!Vt.eigenesMatt(E))S.sag(Vt.FEST.keinMatt);
 for(const M of W.matts){if(M.seite!=side&&!M.abwehr)continue;let fen=M.fen;
  if(M.seite!=side){S.sag(Vt.FEST.selbstAbwehr);S.setze(fen,side);const r=await S.selbst(fen,M.abwehr,side,{grund:Vt.satzZug(fen,M.abwehr)});zaehle(fen,M.abwehr,r);
   if(r.ok)await S.choose([['Weiter',1,1]]);continue}
  S.sag(M.art=='matt'?Vt.FEST.selbstMatt:Vt.FEST.selbstFalle);S.setze(fen,side);
  for(const m of M.zuege){if(m.color!=side){fen=(await S.ziehe(fen,m.san,side)).after;continue}
   const r=await S.selbst(fen,m.san,side);zaehle(fen,m.san,r);fen=r.m.after}
  S.sag(Vt.satzMattEnde(E,M)+' '+Vt.FEST.geschafft,'good');await S.choose([['Weiter',1,1]])}});
// Antwort des Gegners nach Anteil gewichtet (ohne Anteil: kleines Gewicht, die beste Verteidigung kommt so auch einmal)
export function waehle(A,rng=Math.random){const w=A.map(a=>a.anteil??0.02),s=w.reduce((x,y)=>x+y,0);let r=rng()*s;
 for(const [i,a] of A.entries()){r-=w[i];if(r<0)return a}return A.at(-1)}
// „Ausspielen“: mit ctx.coach(start) -> Quellen wie coachpartie.js runde (app.js, mit Vorrat) eine Coach-Partie (coachpartie-lauf.js
// coachLauf) ab der Stellung des Eintrags; der Coach antwortet nach Häufigkeit, am Ende je Abweichung ein Satz. Werte: zuerst die der
// Quellen (Vorrat), dann die der Vertiefung, dann die Rechnung. Gebucht wird nur über uebergabe: fragen sind die Abweichungen
// (ok bei „gleich gut“), gelöste Züge stehen nicht darin. Ohne ctx.coach (oder wenn die Quellen nicht laden) der einfache Ablauf:
// entlang der Antworten (eigene Antwort und Folge), nach der Partie die Stelle der Abweichung.
async function coachSpiel(ctx,S,E,R,opt){const W=Vt.daten(E),start={farbe:E.seite=='w'?'weiss':'schwarz',pfad:Vt.spiele(E.zuege).zuege.map(m=>m.san)};
 const q=await Promise.resolve().then(()=>ctx.coach(start)).catch(()=>null);S.alive();if(!q)return false;S.sag(Vt.FEST.ausspielen);
 const r=await coachLauf(S.fremd(),start,{...q,wert:f=>q.wert?.(f)??W.wert?.(f)??null},{titel:de(Vt.FEST.wegAusspielen),rng:opt.rng,...(opt.ende?{ende:opt.ende}:{})});
 R.runden=r.runden;
 for(const a of r.alle){R.gefragt+=a.zuege;R.richtig+=a.zuege;
  for(const x of a.abweichungen){const f={fen:x.fen,soll:x.haupt??x.bester,ist:x.zug},ok=STUFE_OK.includes(x.stufe);R.fragen.push({...f,ok,stufe:x.stufe});if(!ok){R.richtig--;R.verfehlt.push(f)}}}
 return true}
export const ausspielen=(ctx,E,opt={})=>rahmen(ctx,E,'ausspielen',opt,async(S,zaehle,R)=>{const W=Vt.daten(E),side=E.seite,rng=opt.rng||Math.random;
 if(ctx.coach&&await coachSpiel(ctx,S,E,R,opt))return;
 for(;;){S.sag(Vt.FEST.ausspielen);const a=waehle(W.antworten,rng),wg=Vt.weg(a);S.setze(W.start,side);
  let fen=(await S.ziehe(W.start,a.zug,side)).after,ab=null;
  for(const [i,z] of wg.entries()){if(i%2){const m=zugIn(fen,z);if(!m)break;fen=(await S.ziehe(fen,z,side)).after;continue}
   S.frage(Vt.FEST.deinZug);const r=await S.input(side),ist=r?.m?.san;R.gefragt++;R.fragen.push({fen,soll:z,ist:ist??null,ok:ist==z});
   if(ist!=z){ab={fen,soll:z,ist:ist??null};R.verfehlt.push(ab);break}R.richtig++;const m=zugIn(fen,z);fen=m.after;S.setze(fen,side,m)}
  if(ab){const m=zugIn(ab.fen,ab.soll),x=ab.ist&&zugIn(ab.fen,ab.ist);S.setze(ab.fen,side);
   ctx.B.arrows?.([[m.from,m.to,'#15781b'],...(x?[[x.from,x.to,'#d62b1f']]:[])]);S.sag(Vt.satzAbweichung(ab.soll),'trap')}
  else{const l=Vt.satzLage(a.cp);S.sag(Vt.FEST.wegEnde+(l?' '+l:''),'good')}
  if(!await S.choose([['Noch einmal',1,1]]))break}});

export const LAUF={versuch,auskosten,fallen,ausspielen};
// „Möchtest du mehr wissen?“: Auswahl der Wege, bis „Zurück“. -> [Ergebnis je gegangenem Weg]
export async function mehrWissen(ctx,E,opt={}){const L=Vt.wege(E),erg=[];
 for(;;){ctx.alive();ctx.ask(de(Vt.FEST.wahl));const v=await ctx.choose([...L.map((w,i)=>[w.t,w.id,!i]),['Zurück',null]]);ctx.alive();ctx.ask('');
  if(v==null)break;erg.push(await LAUF[v](ctx,E,opt))}
 ctx.acts([]);return erg}

// ---------- 5. Lernstand (VT.5): Fragen der Vertiefung als Zugkarten von lernen.js (`z|<epd>|<SAN>`, gleiche IDs wie Lektions-,
// Ketten- und Baumkarten), keine eigene Buchführung. Gebucht werden nur Züge der Seite des Eintrags (E.seite), auch in „Fallen und
// Matts“ (VT.8 e: dort spielt der Lernende nur noch seine Seite, zur Falle des Gegners die Abwehr).
const zielVon=(kat,E,fen)=>({l:'vt:'+E.zuege,art:'main',titel:'Vertiefung: '+(E.name?Vt.nameText(E.name):E.zuege),gruppe:gruppeVon(kat,E),runde:'vertiefung',nr:+fen.split(' ')[5]||1});
const gruppeVon=(kat,E)=>kat.lessons?.find(l=>l.id==E.quellen?.lektionen?.[0])?.group||'Vertiefung';
// alle Fragen, die die vier Wege stellen können -> [{fen, soll, vor}] (vor: die zwei Halbzüge davor, für die Vorschau der Karte)
export function fragen(E){const W=Vt.daten(E),o=new Map;if(!W||!E.seite)return[];const s0=Vt.spiele(E.zuege).zuege.map(m=>m.san);
 const strecke=(z,ab=0)=>{const c=new Chess,h=[c.fen()],S=[...s0,...z];
  for(const [i,s] of S.entries()){const fen=c.fen();if(i>=s0.length+ab&&c.turn()==E.seite){const id=Ln.zugId(fen,s);if(!o.has(id))o.set(id,{fen,soll:s,vor:i>=2?{fen:h[i-2],zuege:S.slice(i-2,i)}:null})}
   try{c.move(s)}catch{return}h.push(c.fen())}};
 for(const a of W.antworten)strecke([a.zug,...Vt.weg(a)]);
 if(W.verwertung)strecke(W.verwertung.schritte.map(x=>x.zug));
 for(const M of W.matts){const ab=Vt.spiele(M.ab||'',W.start).zuege.map(m=>m.san);
  if(M.seite==E.seite)strecke([...ab,...M.zuege.map(m=>m.san)],ab.length);else if(M.abwehr)strecke([...ab,M.abwehr],ab.length)}
 return[...o.values()]}
// Zugkarte zur Frage: vorhandene Karte (Lektion, Kette, Baum) bekommt das Ziel dazu, sonst neue Karte; gleiche Stellung mit
// anderem Zug macht beide mehrdeutig (wie kette.karte und baum.karte)
export function karte(kat,E,f){const kid=Ln.zugId(f.fen,f.soll),ziel=zielVon(kat,E,f.fen);let k=kat.karten.get(kid);
 if(k){if(!k.ziel.some(z=>z.l==ziel.l))k.ziel.push(ziel);return k}
 const m=new Chess(f.fen).move(f.soll),e=Vt.epd(f.fen);
 k={id:kid,typ:'zug',fen:f.fen,epd:e,soll:m.san,lan:m.lan,seite:E.seite,ok:{},w:{},ziel:[ziel],vor:f.vor??null,gruppe:ziel.gruppe,vertiefung:true};kat.karten.set(kid,k);kat.nach.zug.push(k);
 for(const o of kat.nach.zug)if(o!==k&&o.epd==e&&o.soll!=k.soll){o.mehrdeutig=k.mehrdeutig=true;(o.andere=o.andere||[]).push({soll:k.soll,ziel:k.ziel});(k.andere=k.andere||[]).push({soll:o.soll,ziel:o.ziel})}
 return k}
// Beim Laden: Fragen, die schon im Lernstand stehen, aber in keiner Lektion (sonst kennt der Planer sie nach einem Neustart nicht,
// lernen.js speichert zu Zugkarten keine Stellung). Ohne stand alle Fragen. Nur Geübtes, damit Lektionskarten nicht ohne Grund
// mehrdeutig werden. -> Zahl neuer Karten
export function registriere(kat,D,stand=null){let neu=0;
 for(const E of Object.values(D?.e||{}))for(const f of fragen(E)){const id=Ln.zugId(f.fen,f.soll);if(kat.karten.has(id)||stand&&!stand.karten?.[id])continue;karte(kat,E,f);neu++}return neu}
// Ergebnisse von mehrWissen an lernen.js: jede gefragte Stellung einmal (die schlechteste Antwort zählt), richtig = gut, falsch
// = schwer (Ln.antwort); ohne Antwort verlassene Fragen zählen nicht, „spielbar“ („Dein Zug geht auch“, VT.8 a) auch nicht. Spielt der Lernende den Zug einer vorhandenen Karte
// derselben Stellung (etwa den der Lektion), zählt das für diese Karte als gelöst; ist er dort „auch gut“, wird nichts gebucht.
// -> Zahl gebuchter Karten
export function uebergabe(stand,kat,E,erg,{sek=3,jetzt=Date.now()}={}){const z=new Map,ix=new Map;let F=null;
 for(const o of kat.nach.zug)(ix.get(o.epd)||ix.set(o.epd,[]).get(o.epd)).push(o);
 const buche=(id,f,ok)=>z.set(id,{f,ok:(z.get(id)?.ok??true)&&ok});
 for(const R of [].concat(erg||[]))for(const f of R?.fragen||[]){if(f.ist==null||f.stufe=='spielbar'||f.fen.split(' ')[1]!=E.seite)continue;
  if(!f.ok){const A=ix.get(Vt.epd(f.fen))||[],L=A.find(o=>o.soll==f.ist);if(L){buche(L.id,{fen:f.fen,soll:L.soll},true);continue}if(A.some(o=>o.ok?.[f.ist]))continue}
  buche(Ln.zugId(f.fen,f.soll),f,f.ok)}
 for(const [id,{f,ok}] of z){if(!kat.karten.has(id))F??=new Map(fragen(E).map(x=>[Ln.zugId(x.fen,x.soll),x]));Ln.antwort(stand,karte(kat,E,F?.get(id)||f),{ok,sek,jetzt})}
 return z.size}
