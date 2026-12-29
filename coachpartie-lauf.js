// Coach-Partie auf dem Bildschirm (TASKS.md, Abschnitt CO.2): Ablauf der Runde aus coachpartie.js. Bekommt wie baum.js baumSparring
// alles übergeben, ctx = {B (Brett), say, ask, acts, input, choose, pause, alive, bar?, de, talk?, hint?, begleite?(farbe, sans) ->
// [{t, cls, v?}]}. Erklärungen laufen nur über say (damit die Vorführung auf dem Brett, Spur zg, von selbst greift); keine eigene
// Rechnung: rechne, spiele, wert, vorrat, name stehen in den Quellen (siehe coachpartie.js runde). Beschreibung: docs/coachpartie.md.
import {Chess} from './chess.js';
import * as Co from './coachpartie.js';

// Sätze ohne Platzhalter können aufgenommen werden und sprechen; alles mit Zug oder Zahl bleibt stumm (wie BE.23)
const FESTE=new Set(Object.values(Co.FEST).filter(t=>!t.includes('{')));
const KLASSE={bester:'good',gleich:'good',spielbar:'',ungenau:'trap',fehler:'trap'};
const zugVon=(fen,san)=>{try{return new Chess(fen).move(san)}catch{return null}};
// letzter Zug auf dem Brett, auch der letzte des Startwegs (Lektion, Falle)
const letzter=s=>{const h=s.hist.at(-1);if(h)return zugVon(h.fen,h.san);if(!s.vor?.length)return null;const c=new Chess;let m=null;for(const z of s.vor)m=c.move(z);return m};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// de (explain.js) wandelt Figuren nur nach Anfang, Leerzeichen, Punkt oder Klammer; „…Nf6“ (Züge von Schwarz) darum stückweise
export const deText=(t,de)=>String(t).split('…').map(de).join('…');
export const KNOPF={nochEine:'Noch eine Runde',fertig:'Fertig',beenden:'Runde beenden',zurueck:'Zurücknehmen',weiter:'Weiter',tipp:'Tipp'};

// Eigener Zug oder „Runde beenden“ -> Zug (chess.js) oder null
const zugOderEnde=(ctx,side,extra)=>new Promise(res=>{ctx.acts([...extra,[KNOPF.beenden,()=>res(null)]]);Promise.resolve(ctx.input(side)).then(r=>res(r?.m??null))});

// Eine Runde bis zum Ende; s = Co.runde(…)
async function spiele(ctx,s,sag,ton){const {B:Br,ask,acts,choose,pause,alive,bar}=ctx,side=s.seite;
 Br.set(s.fen,{side,last:letzter(s)});acts([]);
 for(let guard=0;guard<300;guard++){const x=await s.schritt();alive();
  if(x.art=='aus')return;
  if(x.art=='ende'){sag(x.text);await pause(500);alive();return}
  if(x.art=='gegner'){await pause(520);alive();Br.set(x.nach,{side,last:zugVon(x.fen,x.san)});bar?.(Math.min(1,s.hist.length/(2*s.endeZug)));continue}
  // du: wo man steht (nie der erwartete Zug), dann der eigene Zug, bis er steht
  for(const t of x.lage){const b=ton.get(t);if(b)sag(t,b.cls||'',b.v??null);else sag(t)}
  let gesagt=null;
  for(let v=0;v<20;v++){ask(`Dein Zug? (Zug ${x.nr})`,'',null);
   const tipp=x.soll&&ctx.hint?[[KNOPF.tipp,()=>ctx.hint(zugVon(x.fen,x.soll)?.from)]]:[];
   const m=await zugOderEnde(ctx,side,tipp);alive();Br.can=null;acts([]);
   if(!m){s.beende();ask('');sag(Co.FEST.endeWunsch);return}
   ask('');const r=await s.antworte(m.san);alive();const u=r.urteil;
   // das Urteil jeder Antwort genau einmal; zeigt der Coach nach dem zweiten Versuch den Zug, nicht denselben Satz noch einmal
   if(!(r.aktion=='zeigen'&&u.satz==gesagt))sag(u.satz,KLASSE[u.stufe]??'');gesagt=u.satz;
   if(r.aktion=='nochmal'){
    // die Folge auf dem Brett (der eigene Zug steht schon), dazu nur, was die Kurzfassung noch nicht gesagt hat
    const f=Co.mehrSaetze(await s.mehr(u));alive();
    for(const st of f.schritte){await pause(750);alive();Br.set(st.nach,{side,last:zugVon(st.fen,st.san)})}
    for(const t of f.saetze)sag(t,'trap');
    if(f.schritte.length){await choose([[KNOPF.zurueck,1,1]]);alive()}else{await pause(700);alive()}
    Br.set(u.fen,{side,last:letzter(s)});sag(Co.FEST.nochmal);continue}
   // Fallen-Notizen des Baums erst, wenn der Zug steht
   if(r.aktion=='wahl'){const w=await choose([[Co.WAHL.meine,'meine'],[Co.WAHL.haupt,'haupt',1]]);alive();const z=s.waehle(w);Br.set(s.fen,{side,last:letzter(s)});
    for(const t of z.hinweise||[])sag(t);break}
   Br.set(s.fen,{side,last:letzter(s)});
   if(r.aktion=='zeigen')sag(Co.fuell(Co.FEST.zeigen,{best:r.zug}));
   for(const t of r.hinweise||[])sag(t);
   if(r.aktion=='zeigen'){await choose([[KNOPF.weiter,1,1]]);alive();break}
   await pause(u.stufe=='bester'&&!r.hinweise?.length?400:900);alive();break}}}

// coachLauf(ctx, start, quellen, opt) – start und quellen wie coachpartie.js runde, opt wie dort (rng, gesehen, ende, mehr, luecken)
// und titel. Nach jeder Runde der Abschluss und „Noch eine Runde“ (mit allem, was schon gesehen ist: Ungesehenes zuerst).
// -> {runden, abschluss (der letzten Runde), alle:[abschluss], gesehen:[schluessel]}
export async function coachLauf(ctx,start,quellen={},opt={}){const {ask,acts,choose,alive,bar,talk}=ctx,de=ctx.de||(t=>t);
 const sag=(t,cls='',v)=>ctx.say(deText(t,de),cls,v!==undefined?v:FESTE.has(t)?t:null);
 // Begleiter (wie baumSparring): Klasse und Stimme bleiben am Satz, die Lage filtert ihn wie die übrigen
 const ton=new Map,begleite=ctx.begleite?(f,sans)=>{const a=ctx.begleite(f,sans)||[];for(const b of a)if(b?.t)ton.set(b.t,b);return a}:quellen.begleite;
 const q={...quellen,begleite},alle=[];let gesehen=new Set(opt.gesehen||[]);
 for(;;){const s=Co.runde(start,q,{...opt,gesehen});
  if(talk)talk.innerHTML=`<div class="bm"><h3>${esc(opt.titel||'Mit dem Coach spielen')}</h3><div class="sub">Du spielst ${s.farbe=='weiss'?'Weiß':'Schwarz'}. Der Coach ordnet jeden deiner Züge ein.</div></div>`;
  await spiele(ctx,s,sag,ton);
  const a=s.abschluss();alle.push(a);acts([]);ask('');bar?.(null);
  // Abschluss: wo abgewichen, was merken, welche Stellen als Karten wiederkommen, dann die Frage nach der nächsten Runde
  sag(a.saetze[0]);for(const t of a.merken)sag(t);for(const t of a.saetze.slice(1))sag(t);
  gesehen=s.gesehen;const v=await choose([[KNOPF.nochEine,1,1],[KNOPF.fertig,0]]);alive();
  if(!v)return{runden:alle.length,abschluss:a,alle,gesehen:[...gesehen]}}}
