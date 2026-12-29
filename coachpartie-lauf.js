// Coach-Partie auf dem Bildschirm (TASKS.md, Abschnitt CO.2): Ablauf der Runde aus coachpartie.js. Bekommt wie baum.js baumSparring
// alles übergeben, ctx = {B (Brett), say, ask, acts, input, choose, pause, alive, bar?, de, talk?, hint?, begleite?(farbe, sans) ->
// [{t, cls, v?}]}. Erklärungen laufen nur über say (damit die Vorführung auf dem Brett, Spur zg, von selbst greift); keine eigene
// Rechnung: rechne, spiele, wert, vorrat, name stehen in den Quellen (siehe coachpartie.js runde). Beschreibung: docs/coachpartie.md.
import {Chess} from './chess.js';
import * as Co from './coachpartie.js';
import {lade as vorratLaden} from './vorrat.js';

// Sätze ohne Platzhalter können aufgenommen werden und sprechen; alles mit Zug oder Zahl bleibt stumm (wie BE.23)
const FESTE=new Set(Object.values(Co.FEST).filter(t=>!t.includes('{')));
const KLASSE={bester:'good',gleich:'good',spielbar:'',ungenau:'trap',fehler:'trap'};
const zugVon=(fen,san)=>{try{return new Chess(fen).move(san)}catch{return null}};
// letzter Zug auf dem Brett, auch der letzte des Startwegs (Lektion, Falle)
const letzter=s=>{const h=s.hist.at(-1);if(h)return zugVon(h.fen,h.san);if(!s.vor?.length)return null;const c=new Chess;let m=null;for(const z of s.vor)m=c.move(z);return m};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// de (explain.js) wandelt Figuren nur nach Anfang, Leerzeichen, Punkt oder Klammer; „…Nf6“ (Züge von Schwarz) darum stückweise
export const deText=(t,de)=>String(t).split('…').map(de).join('…');
// Vorrat (Spur vr) als erste Quelle: Pakete zum Start laden ({system} oder Falle mit farbe) und als wert/vorrat vor die Quellen setzen.
// Fehlt ein Paket (offline ohne Kopie, nicht gepackt), bleibt es bei Baum, human.json und Rechnung. lade: Tests geben eine eigene mit.
export async function mitVorrat(quellen,start,lade=vorratLaden){const P=await Promise.all(Co.vorratIds(start).map(id=>lade(id).catch(()=>null)));
 return{...quellen,...Co.vorratQuellen(P)}}
// CO.4: Abschnitt „Üben“ der Gruppenseite (app.js): zuerst „Mit dem Coach spielen“ (data-cop -> fallen(system)), darunter k (das
// Kofferpacken, „Linien festigen“); '' ohne System zur Gruppe und ohne k
export const coachKnopf=(g,k='')=>{const id=Co.systemDerGruppe(g),b=id?`<button class="les kk" data-cop="${id}"><span class="tx"><b>Mit dem Coach spielen</b><small>Eine Partie ab dem ersten Zug. Der Coach ordnet jeden deiner Züge ein und antwortet wie echte Gegner.</small></span></button>`:'';
 return b||k?`<h3 class="sec">Üben</h3><div class="list">${b}${k}</div>`:''};
export const KNOPF={nochEine:'Noch eine Runde',fertig:'Fertig',beenden:'Runde beenden',zurueck:'Zurücknehmen',weiter:'Weiter',tipp:'Tipp'};

// Eigener Zug oder „Runde beenden“ -> Zug (chess.js) oder null
const zugOderEnde=(ctx,side,extra)=>new Promise(res=>{ctx.acts([...extra,[KNOPF.beenden,()=>res(null)]]);Promise.resolve(ctx.input(side)).then(r=>res(r?.m??null))});

// Eine Runde bis zum Ende; s = Co.runde(…); bekannt = Gründe guter Züge, die in diesem Lauf schon gesagt sind (CO.9 a: bei Wiederholung
// nur der Kopf des Urteils, nach einem Fehler alles)
async function spiele(ctx,s,sag,ton,bekannt){const {B:Br,ask,acts,choose,pause,alive,bar}=ctx,side=s.seite;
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
   // nach einem Fehlversuch an der Stelle alles, sonst ohne die schon gesagten Gründe guter Züge
   const st=Co.satz(u,v>0?null:bekannt);if(!(r.aktion=='zeigen'&&u.satz==gesagt))sag(st,KLASSE[u.stufe]??'');gesagt=u.satz;
   if(u.stufe=='bester'||u.stufe=='gleich')for(const g of u.gruende)bekannt.add(g.text);
   if(r.aktion=='nochmal'){
    // die Folge auf dem Brett (der eigene Zug steht schon), dazu nur, was die Kurzfassung noch nicht gesagt hat
    // CO.9 (d): jeder Zug der Folge mit seinem Satz, dann was der eigene Zug übersehen hat
    const dr=s.offen?.drohung??null,f=Co.mehrSaetze(await s.mehr(u),dr);alive();
    for(const st of f.schritte){await pause(750);alive();Br.set(st.nach,{side,last:zugVon(st.fen,st.san)});if(st.seite=='a'&&st.satz)sag(st.satz)}
    for(const t of f.saetze)sag(t,'trap');
    if(f.schritte.length){await choose([[KNOPF.zurueck,1,1]]);alive()}else{await pause(700);alive()}
    Br.set(u.fen,{side,last:letzter(s)});sag(Co.FEST.nochmal);continue}
   // Fallen-Notizen des Baums erst, wenn der Zug steht
   if(r.aktion=='wahl'){const w=await choose([[Co.WAHL.meine,'meine'],[r.falle?Co.WAHL.falle:Co.WAHL.haupt,'haupt',1]]);alive();const z=s.waehle(w);Br.set(s.fen,{side,last:letzter(s)});
    for(const t of z.hinweise||[])sag(t);break}
   Br.set(s.fen,{side,last:letzter(s)});
   if(r.aktion=='zeigen')sag(Co.fuell(Co.FEST.zeigen,{best:r.zug}));
   for(const t of r.hinweise||[])sag(t);
   if(r.aktion=='zeigen'){await choose([[KNOPF.weiter,1,1]]);alive();break}
   await pause(u.stufe=='bester'&&!r.hinweise?.length?400:900);alive();break}}}

// coachLauf(ctx, start, quellen, opt) – start und quellen wie coachpartie.js runde, opt wie dort (rng, gesehen, ende, mehr, luecken)
// und titel. Nach jeder Runde der Abschluss und „Noch eine Runde“ (mit allem, was schon gesehen ist: Ungesehenes zuerst).
// -> {runden, abschluss (der letzten Runde), alle:[abschluss], gesehen:[schluessel]}
// sag (deutsche Notation, feste Sätze mit Stimme), Begleiter (wie baumSparring: Klasse und Stimme bleiben am Satz, die Lage filtert
// ihn wie die übrigen) und die Quellen mit diesem Begleiter
// CO.9 (f), neuester Satz ganz sichtbar: das leistet say selbst (zgRoll in app.js, Spur zg, auch wenn danach Knöpfe erscheinen)
function aufbau(ctx,quellen){const de=ctx.de||(t=>t),sag=(t,cls='',v)=>ctx.say(deText(t,de),cls,v!==undefined?v:FESTE.has(t)?t:null);
 const ton=new Map,begleite=ctx.begleite?(f,sans)=>{const a=ctx.begleite(f,sans)||[];for(const b of a)if(b?.t)ton.set(b.t,b);return a}:quellen.begleite;
 return{sag,ton,q:{...quellen,begleite}}}
const kopf=(talk,titel,sub)=>{if(talk)talk.innerHTML=`<div class="bm"><h3>${esc(titel)}</h3><div class="sub">${esc(sub)}</div></div>`};
// Abschluss: je Abweichung ein Satz (Zug, was geschah, was richtig war), welche Stellen als Karten wiederkommen, worin die Falle bestand
// (der letzte Satz ist das Ergebnis)
const sagAbschluss=(sag,a)=>{for(const t of a.saetze)sag(t)};

export async function coachLauf(ctx,start,quellen={},opt={}){const {ask,acts,choose,alive,bar,talk}=ctx,{sag,ton,q}=aufbau(ctx,quellen);
 const alle=[],bekannt=new Set;let gesehen=new Set(opt.gesehen||[]);
 for(;;){const s=Co.runde(start,q,{...opt,gesehen});
  kopf(talk,opt.titel||'Mit dem Coach spielen',`Du spielst ${s.farbe=='weiss'?'Weiß':'Schwarz'}. Der Coach ordnet jeden deiner Züge ein.`);
  await spiele(ctx,s,sag,ton,bekannt);
  const a=s.abschluss();alle.push(a);acts([]);ask('');bar?.(null);sagAbschluss(sag,a);
  gesehen=s.gesehen;const v=await choose([[KNOPF.nochEine,1,1],[KNOPF.fertig,0]]);alive();
  if(!v)return{runden:alle.length,abschluss:a,alle,gesehen:[...gesehen]}}}

// fallenLauf(ctx, falle, quellen, opt) – CO.3: die Varianten einer Falle (coachpartie.js falleAus…, varianten) nacheinander als Runden;
// der Coach stellt die Falle, du spielst selbst. Bestanden: „Nächste Variante“ (der Satz FEST.naechste); nicht bestanden oder
// ausgewichen: „Diese Variante noch einmal“ zuerst. Ohne Abzweigung (ab null: eine Lektion ohne Falle, CO.4) ist es die Übung der
// Zeile selbst: der Kopf nennt keine Falle, und es fehlt der Satz „Er kann auch anders angreifen“. opt wie coachLauf, dazu varianten (sonst Co.varianten(falle, quellen)).
// -> {varianten, bestanden:[true|false|null je Variante; true bleibt, wenn sie einmal bestanden ist], alle:[abschluss], gesehen}
export async function fallenLauf(ctx,falle,quellen={},opt={}){const {ask,acts,choose,alive,bar,talk}=ctx,{sag,ton,q}=aufbau(ctx,quellen),bekannt=new Set;
 const V=opt.varianten||Co.varianten(falle,quellen),uebung=falle.ab==null,bestanden=V.map(()=>undefined),alle=[];let gesehen=new Set(opt.gesehen||[]),i=0;
 const fertig=()=>({varianten:V.length,bestanden:bestanden.map(b=>b===undefined?null:b),alle,gesehen:[...gesehen]});
 while(i<V.length){const s=Co.runde(Co.falleStart(falle,V[i]),q,{...opt,gesehen});
  kopf(talk,falle.titel||'Falle',`Variante ${i+1} von ${V.length}. Du spielst ${s.farbe=='weiss'?'Weiß':'Schwarz'}, ${uebung?'der Coach spielt die Züge der Gegenseite':'der Coach stellt die Falle'}.`);
  await spiele(ctx,s,sag,ton,bekannt);
  const a=s.abschluss();alle.push(a);acts([]);ask('');bar?.(null);sagAbschluss(sag,a);gesehen=s.gesehen;
  if(bestanden[i]!==true)bestanden[i]=a.bestanden;
  const weiter=i+1<V.length,K=Co.KNOPF_FALLE;
  if(a.bestanden&&weiter&&!uebung)sag(Co.FEST.naechste);
  const L=a.bestanden?[...(weiter?[[K.naechste,'n',1]]:[]),[K.nochmal,'w'],[KNOPF.fertig,0,!weiter]]
   :[[K.nochmal,'w',1],...(weiter?[[K.naechste,'n']]:[]),[KNOPF.fertig,0]];
  const w=await choose(L);alive();
  if(!w)return fertig();if(w=='n')i++}
 return fertig()}
