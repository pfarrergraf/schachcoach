// Coach-Partie auf dem Bildschirm (TASKS.md, Abschnitt CO.2): Ablauf der Runde aus coachpartie.js. Bekommt wie baum.js baumSparring
// alles übergeben, ctx = {B (Brett), say, ask, acts, input, choose, pause, alive, bar?, de, talk?, hint?, begleite?(farbe, sans) ->
// [{t, cls, v?}], fragen?, vorschlag?, rede? (DL.4: 'voll'|'kurz'|'fehler', bei jedem Zug gelesen)}. Erklärungen laufen nur über say (damit die Vorführung auf dem Brett, Spur zg, von selbst greift); keine eigene
// Rechnung: rechne, spiele, wert, vorrat, name stehen in den Quellen (siehe coachpartie.js runde). Beschreibung: docs/coachpartie.md.
import {Chess} from './chess.js';
import * as Co from './coachpartie.js';
import {lade as vorratLaden} from './vorrat.js';
import {sprechfassung,ganz} from './voice.js';

// Sätze ohne Platzhalter sind als Ganzes aufgenommen; ST.2: alles andere spricht in Bausteinen (voice.js segments; fehlt einer, bleibt der Satz stumm)
const FESTE=new Set(Object.values(Co.FEST).filter(t=>!t.includes('{')));
// CO.11: die Sätze der Tafel ABWAEGEN stehen fest; ihr Schlüssel für die Stimme ist die deutsche Form (tools/stimme.mjs: de)
const TAFEL=new Set(Co.abwaegenTexte());
const DEIN_ZUG='Dein Zug?';
const KLASSE={bester:'good',gleich:'good',spielbar:'',ungenau:'trap',fehler:'trap'};
const zugVon=(fen,san)=>{try{return new Chess(fen).move(san)}catch{return null}};
// letzter Zug auf dem Brett, auch der letzte des Startwegs (Lektion, Falle)
// DL.4: der erste Satz eines Urteils (der Kopf aus Co.FEST); ein Satz endet vor einem großen Anfang oder einem Zug („dxe5 schlägt …“,
// das kennt zeigen.js saetze nicht), nicht nach einer nackten Zahl
const ersterSatz=t=>t.match(/^.*?(?<!(?:^|[\s(])\d+)[.!?](?=\s+(?:[„"(…]|\p{Lu}|[a-h](?:x[a-h])?[1-8](?![\p{L}\d])))/u)?.[0]??t;
const letzter=s=>{const h=s.hist.at(-1);if(h)return zugVon(h.fen,h.san);if(!s.vor?.length)return null;const c=new Chess;let m=null;for(const z of s.vor)m=c.move(z);return m};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// de (explain.js) wandelt Figuren nur nach Anfang, Leerzeichen, Punkt oder Klammer; „…Nf6“ (Züge von Schwarz) darum stückweise
export const deText=(t,de)=>String(t).split('…').map(de).join('…');
// Vorrat (Spur vr) als erste Quelle: Pakete zum Start laden ({system} oder Falle mit farbe) und als wert/vorrat vor die Quellen setzen.
// Fehlt ein Paket (offline ohne Kopie, nicht gepackt), bleibt es bei Baum, human.json und Rechnung. lade: Tests geben eine eigene mit.
export async function mitVorrat(quellen,start,lade=vorratLaden){const P=await Promise.all(Co.vorratIds(start).map(id=>lade(id).catch(()=>null)));
 return{...quellen,...Co.vorratQuellen(P)}}
// CO.4: Abschnitt „Üben“ der Gruppenseite (app.js): zuerst „Mit dem Coach spielen“ (data-cop -> fallen(system)), darunter k (das
// Kofferpacken, „Linien festigen“); '' ohne System zur Gruppe und ohne k. CO.6: mit dem Lernstand darunter die Übersicht des Systems
// (gemerkt nach der letzten Runde, die Seite lädt weder Baum noch Vorrat)
export const coachKnopf=(g,k='',stand=null)=>{const id=Co.systemDerGruppe(g),u=id&&Co.uebersichtVon(stand,id),b=id?`<button class="les kk" data-cop="${id}"><span class="tx"><b>Mit dem Coach spielen</b><small>Eine Partie ab dem ersten Zug. Der Coach ordnet jeden deiner Züge ein und antwortet wie echte Gegner.</small>${u?`<small class="co-u">${u.gesehen} von ${u.zahl} Varianten gesehen, ${u.sicher} sicher.</small>`:''}</span></button>`:'';
 return b||k?`<h3 class="sec">Üben</h3><div class="list">${b}${k}</div>`:''};
export const KNOPF={nochEine:'Noch eine Runde',fertig:'Fertig',beenden:'Runde beenden',zurueck:'Zurücknehmen',weiter:'Weiter',tipp:'Tipp',
 warum:'Warum ist der Zug gut?',andere:'Was hätte der Gegner noch spielen können?',wenn:'Einen anderen Zug ausprobieren',selbst:'Ab hier allein spielen',
 stelle:'Zurück zur Stelle'};   // DL.3: die vier Fragen als ganze Sätze (Blatt „Coach fragen“, ctx.fragen)

// Eigener Zug oder „Runde beenden“ (bzw. raus = andere Beschriftung) -> Zug (chess.js) oder null; frage = Versprechen, das mit dem Schlüssel
// einer Frage zur offenen Stelle erfüllt wird (DL.3: Blatt „Coach fragen“ oder Vorschlag im Verlauf) -> {angebot: Schlüssel}, der Zug bleibt
// dann offen. CO.10: Mit ctx.zurueck (app.js, in der Runde von mitEnde) liegt „Runde beenden“ auf der Zurück-Taste statt in der Zeile.
const zugOderEnde=(ctx,side,extra,raus=KNOPF.beenden,frage=null)=>new Promise(r=>{const z=raus==KNOPF.beenden?ctx.zurueck:null,res=x=>{z?.(null);r(x)};z?.(()=>res(null),raus);
 ctx.acts([...extra,...z?[]:[[raus,()=>res(null)]]]);frage?.then(k=>res({angebot:k}));Promise.resolve(ctx.input(side)).then(r=>res(r?.m??null))});
// Züge nacheinander aufs Brett (ab fen), je Zug ein Satz, wenn satz(i, m) einen liefert
async function vorfuehren(ctx,fen,linie,side,satz=()=>null){const c=new Chess(fen);
 for(let i=0;i<linie.length;i++){await ctx.pause(750);ctx.alive();const vor=c.fen(),m=zugVon(vor,linie[i]);if(!m)break;c.move(m.san);ctx.B.set(c.fen(),{side,last:m});const t=satz(i,m,vor);if(t)for(const x of[].concat(t))ctx.sag(x)}}

// CO.5 Vertiefen an jeder Stelle: nach der Erklärung eines Zugs, der steht, die Zeile „Warum?“, „Andere Variante“ (nur wenn der Gegner
// vorher auch anders spielen konnte), „Was wäre, wenn …“, „Selbst spielen“, „Weiter“. Jedes Angebot kehrt zur Stelle zurück (Brett nach
// dem Zug), die Zeile kommt wieder, bis „Weiter“. Die Angebote ändern den Lauf nicht (keine Antwort, kein Gesehen). Auch für andere Abläufe:
// stelle = {fen (vor dem Zug), zug (SAN, der steht), farbe, system?, gegner?:{fen, san} (letzter Gegnerzug davor), vorLetzter? (Zug davor,
//  für das Brett), mass? ('baum' | 'linie': der Zug ist der des Repertoires bzw. der Übung), soll? {m, ok} (Zug der Übung an der Stelle,
//  Maßstab für „Was wäre, wenn …“), notiz?(fen, san)}; quellen wie coachpartie.js runde; opt = {sag?, ton? (sonst aus ctx), weiter (Beschriftung), rng,
//  zuerst? (Angebot, das schon angetippt ist: DL.3, nur dieses eine, danach keine Zeile und kein „Weiter“), heim? (stellt nach jedem Angebot das Brett
//  wieder her; sonst nach dem Zug)}
// -> Liste der gewählten Angebote ('warum', 'andere', 'wenn', 'selbst')
export async function vertiefen(ctx,stelle,quellen={},opt={}){const {B:Br,choose,alive,ask,acts}=ctx,a=opt.sag?opt:aufbau(ctx,quellen),{sag,ton}=a,q=opt.sag?quellen:a.q;
 const side=stelle.farbe=='weiss'?'w':'b',last=zugVon(stelle.fen,stelle.zug),nach=last.after,
  uq={...q,system:stelle.system??null,...(stelle.notiz?{notiz:stelle.notiz}:{}),...(stelle.soll?{soll:f=>Co.epd(f)==Co.epd(stelle.fen)?stelle.soll:null}:{})};
 const C={...ctx,sag},g=stelle.gegner,zurueck=opt.heim||(()=>Br.set(nach,{side,last})),vor=()=>Br.set(stelle.fen,{side,last:stelle.vorLetzter??null}),erg=[];
 const A=angebote(stelle,q);let w=opt.zuerst||null;
 const halt=async()=>{await choose([[KNOPF.stelle,1,1]]);alive()};
 for(;;w=null){if(!w){if(opt.zuerst)return erg;acts([]);w=await choose([...A,[opt.weiter||KNOPF.weiter,'weiter',1]],'reihe');alive()}
  if(w=='weiter'||!w)return erg;erg.push(w);
  if(w=='warum'){const k=await Co.kette(stelle.fen,stelle.zug,uq,{mass:stelle.mass??null});alive();const [f0,...rest]=k.saetze;
   // die Folge auf dem Brett (ab der Stelle vor dem Zug), dann verlockende Züge und Rangliste
   if(k.folge.length>1){vor();sag(f0);await vorfuehren(C,stelle.fen,k.folge,side);for(const t of rest)sag(t);await halt()}
   else{for(const t of k.saetze)sag(t)}}
  else if(w=='andere'){const i=stelle.ia||0;stelle.ia=i+1;   // DL.3: je Stelle die nächste andere Antwort, auch über einzelne Fragen hinweg
   const v=await Co.andere(g.fen,g.san,uq,{farbe:stelle.farbe,system:stelle.system,i});alive();
   Br.set(g.fen,{side,last:null});for(const t of v.saetze)sag(t);
   await vorfuehren(C,g.fen,v.linie,side,i=>i==1?v.antwortSaetze:null);await halt()}
  else if(w=='wenn'){vor();sag(Co.FEST.wennZieh);ask('Was wäre, wenn …?','',null);const m=await zugOderEnde(ctx,side,[],KNOPF.stelle);alive();Br.can=null;acts([]);ask('');
   if(m){const u=await Co.urteilKurz(stelle.fen,m.san,uq);alive();Br.set(zugVon(stelle.fen,m.san).after,{side,last:zugVon(stelle.fen,m.san)});sag(Co.satz(u),KLASSE[u.stufe]??'');
    if(u.mehr){const f=Co.mehrSaetze(await Co.urteilMehr(u,uq));alive();for(const st of f.schritte){await ctx.pause(750);alive();Br.set(st.nach,{side,last:zugVon(st.fen,st.san)});if(st.seite=='a'&&st.satz)sag(st.satz)}
     for(const t of f.saetze)sag(t,'trap')}
    await halt()}}
  else if(w=='selbst'){const gesagt=sag(Co.FEST.selbst),nr=+stelle.fen.split(' ')[5];
   const s=Co.runde({farbe:stelle.farbe,system:stelle.system??null,fen:stelle.fen},q,{rng:opt.rng,ende:nr+Co.K.SELBST_ZUEGE-1});
   await spiele({...ctx,md:null},s,sag,ton,new Set,q,{zeile:false,raus:KNOPF.stelle,endeZug:Co.FEST.selbstEnde,zugGesagt:gesagt})}   // MA.3: keine Züge der Partie; ST.2: FEST.selbst hat zum Zug aufgefordert (ist er stumm, spricht „Dein Zug?“)
  zurueck()}}

// CO.11 (b): Plan und stärkerer Zug nebeneinander; A = urteil.abwaegen mit Tafel (A.text). Plan (eigener Aufbau, Aufbau des Gegners, was der
// Planzug beiträgt), Gegenvorschlag (was er sofort bringt, was man danach können muss, die Folge auf dem Brett, dann zurück), die Frage zum
// Abwägen mit drei Antworten (gemischt, keine hervorgehoben, in der einzeiligen Reihe), die Begründung, dann die Wahl, womit man weiterspielt.
// Ändert keinen Zustand (auch für Sparring und Vertiefung). opt = {sag (sonst aus ctx), schon (Text, der schon gesagt ist: das Urteil; daraus
// nichts doppelt), absicht (die Lage hat gesagt, was der letzte Gegnerzug will: dann nicht der Satz der Tafel zum Gegner), rng (Mischen),
// last (letzter Zug vor der Stelle, fürs Brett)} -> 'plan' | 'stark'
// steht derselbe Gedanke schon in einem gesagten Satz (alle Inhaltswörter darin, z. B. „Lg4 fesselt den Springer auf f3 an die Dame.“
// gegen „Schwarz fesselt mit Lg4 den Springer f3 an die Dame.“), kommt er nicht noch einmal
const FUELLWORT=new Set('schwarz weiß der die das den dem des ein eine einen mit auf an und im in zu von'.split(' ')),
 inhalt=t=>t.toLowerCase().replace(/[.,;:!?…()]/g,' ').split(/\s+/).filter(w=>w.length>1&&!FUELLWORT.has(w)),
 schonGesagt=(t,schon,de)=>{const w=inhalt(deText(t,de));return schon.includes(t)||!!w.length&&deText(schon,de).split(/(?<=[.!?])\s+/).some(x=>{const v=new Set(inhalt(x));return w.every(y=>v.has(y))})};
export async function abwaegenZeigen(ctx,A,opt={}){const {B:Br,choose,alive}=ctx,de=ctx.de||(t=>t),sag=opt.sag||aufbau(ctx,{}).sag,T=A.text,
  side=A.fen.split(' ')[1],schon=opt.schon||'',rng=opt.rng||Math.random,stelle=()=>Br.set(A.fen,{side,last:opt.last??null});
 for(const t of [T.aufbau,opt.absicht?null:T.gegner,T.beitrag,T.bringt,T.koennen])if(t&&!schonGesagt(t,schon,de))sag(t);
 stelle();await vorfuehren(ctx,A.fen,[A.stark,...A.folge],side);await choose([[KNOPF.stelle,1,1]]);alive();stelle();
 sag(Co.FEST.abwFrage);const R=T.antworten.map((t,i)=>[deText(t,de),i]);
 for(let i=R.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[R[i],R[j]]=[R[j],R[i]]}
 const a=await choose(R,'reihe');alive();sag(T.grund,a===0?'good':'trap');
 const knopf=k=>deText(Co.fuell(Co.WAHL_ABW[k],{plan:A.plan,stark:A.stark}),de);
 const w=await choose([[knopf('plan'),'plan'],[knopf('stark'),'stark']],'paar');alive();return w}
// CO.11 (b) in Sparring und Musterkarten (baum.js, ohne Runde): zug = eigener Zug, Plan- oder stärkerer Zug von A (mit Tafel). Zuerst das Urteil
// wie in der Coach-Partie (Plan im ersten Satz), dann abwaegenZeigen. „Mit {stark} weiter“: der stärkere Zug steht auf dem Brett, du spielst
// die eigenen Züge seiner Folge selbst (der Coach antwortet mit der Folge; ein anderer Zug: der Coach zeigt den Zug der Folge), dann zurück zur
// Stelle, der Planzug wird genannt („Hier spielst du d3.“); Baum bzw. Karte gehen mit ihm weiter (nach dem stärkeren Zug kennt der Baum keine
// Stellung). Feste Sätze: FEST.selbst, selbstEnde. opt = {rng, last (letzter Zug vor der Stelle), sag (ST.2: Sprecher des Laufs, sprecher(ctx); ohne ihn
// ein eigener), einmal (Stimme von „Dein Zug?“ über das Gedächtnis des Laufs)} -> {wahl:'plan'|'stark', gefragt, richtig (Züge der Folge)}
export async function abwaegenUeben(ctx,A,zug,opt={}){const {B:Br,ask,acts,choose,pause,alive}=ctx,sag=opt.sag||aufbau(ctx,{}).sag,einmal=opt.einmal||(v=>v),T=A.text,side=A.fen.split(' ')[1];
 const kopf=zug==A.plan?[Co.FEST.plan,T.mehr]:[Co.FEST.bester,Co.fuell(Co.FEST.planStark,{plan:A.plan}),T.bringt];for(const t of kopf)sag(t,'good');
 const wahl=await abwaegenZeigen(ctx,A,{sag,schon:kopf.join(' '),rng:opt.rng,last:opt.last,absicht:!!opt.absicht});let gefragt=0,richtig=0;
 if(wahl!='stark')return{wahl,gefragt,richtig};
 const c=new Chess(A.fen),m0=c.move(A.stark);Br.set(c.fen(),{side,last:m0});let zg=sag(Co.FEST.selbst);
 for(const san of A.folge){const m=zugVon(c.fen(),san);if(!m)break;
  if(c.turn()!=side){await pause(650);alive();c.move(m.san);Br.set(c.fen(),{side,last:m});continue}
  gefragt++;ask(`Dein Zug? (Zug ${c.fen().split(' ')[5]})`,'',zg?null:einmal(DEIN_ZUG));zg=true;   // ST.2: FEST.selbst hat zum Zug aufgefordert, „Dein Zug?“ nur in der Schrift
  acts(ctx.hint?[[KNOPF.tipp,()=>ctx.hint(m.from)]]:[]);
  const r=await ctx.input(side);alive();Br.can=null;acts([]);ask('');
  if(r?.m?.san==m.san)richtig++;else sag(Co.fuell(Co.FEST.zeigen,{best:m.san}),'trap');
  c.move(m.san);Br.set(c.fen(),{side,last:m})}
 await pause(600);alive();sag(Co.FEST.selbstEnde);await choose([[KNOPF.stelle,1,1]]);alive();
 Br.set(A.fen,{side,last:opt.last??null});sag(Co.fuell(Co.FEST.zeigen,{best:A.plan}));return{wahl,gefragt,richtig}}

// die Angebote der Zeile ohne „Weiter“; „Andere Variante“ nur, wenn der Gegner vorher auch anders spielen konnte
const angebote=(stelle,q)=>{const g=stelle.gegner,hatAndere=!!g&&Co.gegnerKandidaten(g.fen,q,{farbe:stelle.farbe,system:stelle.system}).some(x=>x.san!=g.san);
 return[[KNOPF.warum,'warum'],...(hatAndere?[[KNOPF.andere,'andere']]:[]),[KNOPF.wenn,'wenn'],[KNOPF.selbst,'selbst']]};

// Eine Runde bis zum Ende; s = Co.runde(…); bekannt = Gründe guter Züge, die in diesem Lauf schon gesagt sind (CO.9 a: bei Wiederholung
// nur der Kopf des Urteils, nach einem Fehler alles)
// q = Quellen (für die Zeile, CO.5); o = {zeile (Vertiefen nach jedem Zug, der steht; in „Selbst spielen“ nicht), raus (Knopf statt
// „Runde beenden“, ohne Satz), endeZug (Satz statt FEST.endeZug), rng (für die Zeile)}
async function spiele(ctx,s,sag,ton,bekannt,q={},o={}){const {B:Br,ask,acts,choose,pause,alive}=ctx,side=s.seite,zeile=o.zeile!==false,bar=zeile?ctx.bar:null;
 // CO.5: die Stelle des Zugs, der eben gestanden hat (fertig in coachpartie.js: letzter Eintrag in zuege und hist)
 // der Gegnerzug davor kann auch der letzte des Startwegs sein (Lektion, Falle, Partie ab 1.d4 e5)
 const ausVor=()=>{if(!s.vor?.length)return null;const c=new Chess;for(const z of s.vor.slice(0,-1))c.move(z);return{fen:c.fen(),san:s.vor.at(-1),wer:'gegner'}};
 // Maßstab des Zugs, der steht: Zug der Übung, des Repertoires oder ein gleichwertiger (Quelle des Urteils), sonst keiner
 const stelle=()=>{const x=s.zuege.at(-1),h=s.hist.length>1?s.hist.at(-2):ausVor(),gv=h?.wer=='gegner'?h:null,u=x.urteil,z=x.gespielt;
  const mass=z==x.linie?'linie':z==u?.haupt?u.hauptQuelle||'baum':u?.zug==z&&['baum','linie'].includes(u.quelle)?u.quelle:null;
  return{fen:x.fen,zug:z,farbe:s.farbe,system:s.system,gegner:gv?{fen:gv.fen,san:gv.san}:null,vorLetzter:gv?zugVon(gv.fen,gv.san):null,
   mass,soll:x.linie?{m:x.linie,ok:x.lok||[]}:null,notiz:s.notiz}};
 // co-q4, DL.3: nach jedem Zug, der steht, geht es ohne Klick weiter, sobald der Satz gesprochen bzw. vorgeführt ist (ohne Ton nach der
 // Lesezeit); ein Tipp aufs Brett oder „Weiterspielen“ kürzt ab. offen = Stelle dieses Zugs: ihre Fragen stehen bis zum nächsten eigenen Zug
 // im Blatt „Coach fragen“ (ctx.fragen, app.js; leer: der Knopf steht gesperrt); eine angetippte Frage (gew) hält den Ablauf an, wird
 // beantwortet und kehrt zum Brett von jetzt zurück. Nur wo sie sich lohnt (lohnt: nach einem Fehler, den der Coach zeigt, „Warum ist der
 // Zug gut?“; nach einem spielbaren Zug, der eine bessere Chance auslässt, „Einen anderen Zug ausprobieren“), steht eine Frage zusätzlich als
 // einzelner Vorschlag im Verlauf (ctx.vorschlag -> weg, nimmt ihn zurück), bis zum nächsten eigenen Zug. In „Selbst spielen“ (zeile false) keine Fragen.
 // ST.2: „Dein Zug?“ spricht höchstens einmal je Runde, die Zugnummer nie; o.zugGesagt: schon gesagt (Selbst spielen, nach FEST.selbst)
 let offen=null,gew=null,weck=null,weg=null,zugGesagt=!!o.zugGesagt;
 const jetzt=()=>Br.set(s.fen,{side,last:letzter(s)}),frag=k=>{gew=k;weck?.()},
  zeigeOffen=()=>{if(zeile)ctx.fragen?.(offen?angebote(offen,q).map(([t,k])=>[t,()=>frag(k)]):[])},
  ohneVorschlag=()=>{weg?.();weg=null},zu=()=>{offen=null;ohneVorschlag();zeigeOffen()};
 const halte=async k=>{gew=null;ohneVorschlag();ctx.fragen?.([]);await vertiefen(ctx,offen,q,{sag,ton,rng:o.rng,zuerst:k,heim:jetzt});alive();zeigeOffen()};
 const vonSelbst=async(texte,lohnt=null)=>{offen=stelle();zeigeOffen();if(lohnt&&ctx.vorschlag)weg=ctx.vorschlag(KNOPF[lohnt],()=>{weg=null;frag(lohnt)});
  const tipp=()=>{ctx.ueberspring?.();weck?.()},el=Br.el;el?.addEventListener('pointerdown',tipp);
  try{await Promise.race([pause(Co.lesezeit(texte)),new Promise(r=>weck=r)])}finally{weck=null;el?.removeEventListener('pointerdown',tipp)}alive();
  while(gew)await halte(gew)};
 Br.set(s.fen,{side,last:letzter(s)});acts([]);zeigeOffen();
 try{for(let guard=0;guard<300;guard++){const x=await s.schritt();alive();
  if(x.art=='aus')return;
  if(x.art=='ende'){zu();acts([]);sag(x.grund=='zug'&&o.endeZug||x.text);await pause(500);alive();return}
  if(x.art=='gegner'){await pause(520);alive();ctx.md?.zug({san:x.san,vor:x.fen});Br.set(x.nach,{side,last:zugVon(x.fen,x.san)});bar?.(Math.min(1,s.hist.length/(2*s.endeZug)));continue}
  // du: ein Angebot, das während des Gegnerzugs angetippt wurde; dann wo man steht (nie der erwartete Zug), dann der eigene Zug, bis er steht
  while(gew)await halte(gew);
  for(const t of x.lage){const b=ton.get(t);if(b)sag(t,b.cls||'',b.v??undefined);else sag(t)}
  let gesagt=null;
  for(let v=0;v<20;v++){let m;
   for(;;){ask(`Dein Zug? (Zug ${x.nr})`,'',zugGesagt?null:DEIN_ZUG);zugGesagt=true;
    const tipp=x.soll&&ctx.hint?[[KNOPF.tipp,()=>ctx.hint(zugVon(x.fen,x.soll)?.from)]]:[];
    m=await zugOderEnde(ctx,side,tipp,o.raus,offen&&zeile?new Promise(r=>{weck=()=>r(gew);if(gew)weck()}):null);weck=null;alive();Br.can=null;acts([]);
    if(!m?.angebot)break;ask('');await halte(m.angebot)}
   zu();
   if(!m){s.beende();ask('');if(!o.raus)sag(Co.FEST.endeWunsch);return}
   ctx.md?.zug({san:m.san,vor:x.fen});   // MA.3: der eingegebene Zug, auch ein Versuch, den der nächste ersetzt
   ask('');const r=await s.antworte(m.san);alive();const u=r.urteil;
   // das Urteil jeder Antwort genau einmal; zeigt der Coach nach dem zweiten Versuch den Zug, nicht denselben Satz noch einmal
   // nach einem Fehlversuch an der Stelle alles, sonst ohne die schon gesagten Gründe guter Züge
   // DL.4 Wie viel der Coach redet (ctx.rede, Blatt „Coach fragen“): nur ein Zug, der einfach steht (weiter), wird gekürzt; Fehler, Zeigen,
   // Abwägung und Wahl immer ganz. kurz: nur der erste Satz des Urteils; fehler: bester/gleich ohne Satz, ein Häkchen am Feld, sofort weiter
   // (Fallen-Notizen sagt er trotzdem), spielbar wie kurz. Gründe gelten erst als bekannt, wenn sie ganz gesagt sind.
   const rede=r.aktion=='weiter'&&!['ungenau','fehler'].includes(u.stufe)?ctx.rede?.()||'voll':'voll',gut=u.stufe=='bester'||u.stufe=='gleich';
   const still=rede=='fehler'&&gut&&!r.hinweise?.length,ganz=Co.satz(u,v>0?null:bekannt),st=still?null:rede=='voll'?ganz:ersterSatz(ganz);
   if(st&&!(r.aktion=='zeigen'&&u.satz==gesagt))sag(st,KLASSE[u.stufe]??'');gesagt=u.satz;
   if(gut&&st==ganz)for(const g of u.gruende)bekannt.add(g.text);
   if(r.aktion=='nochmal'){
    // die Folge auf dem Brett (der eigene Zug steht schon), dazu nur, was die Kurzfassung noch nicht gesagt hat
    // CO.9 (d): jeder Zug der Folge mit seinem Satz, dann was der eigene Zug übersehen hat
    const dr=s.offen?.drohung??null,f=Co.mehrSaetze(await s.mehr(u),dr);alive();
    for(const st of f.schritte){await pause(750);alive();Br.set(st.nach,{side,last:zugVon(st.fen,st.san)});if(st.seite=='a'&&st.satz)sag(st.satz)}
    for(const t of f.saetze)sag(t,'trap');
    if(f.schritte.length){await choose([[KNOPF.zurueck,1,1]]);alive()}else{await pause(700);alive()}
    Br.set(u.fen,{side,last:letzter(s)});sag(Co.FEST.nochmal);continue}
   // CO.11: Abwägung (nur Coach-Partie): beide Züge nebeneinander, Frage, Wahl. Was die Lage schon sagte (d: Aufbau des Gegners an einer
   // benannten Stelle), kommt nicht doppelt. Abwägung und Wahl sind Entscheidungen; danach geht es wie nach jedem Zug von selbst weiter (DL.3)
   if(r.aktion=='abwaegen'){const w=await abwaegenZeigen(ctx,r.abwaegen,{sag,schon:[...x.lage,st].join(' '),absicht:x.absicht,rng:o.rng,last:letzter(s)});alive();const z=s.waehle(w);
    Br.set(s.fen,{side,last:letzter(s)});for(const t of z.hinweise||[])sag(t);if(zeile)await vonSelbst(z.hinweise||[]);break}
   // Fallen-Notizen des Baums erst, wenn der Zug steht
   if(r.aktion=='wahl'){const w=await choose([[Co.WAHL.meine,'meine'],[r.falle?Co.WAHL.falle:Co.WAHL.haupt,'haupt',1]],'paar');alive();const z=s.waehle(w);Br.set(s.fen,{side,last:letzter(s)});
    for(const t of z.hinweise||[])sag(t);if(zeile)await vonSelbst(z.hinweise||[]);break}
   Br.set(s.fen,{side,last:letzter(s)});
   if(still){Br.badge?.(letzter(s)?.to,'✓','good');if(zeile){offen=stelle();zeigeOffen()}break}
   const zs=r.aktion=='zeigen'?Co.fuell(Co.FEST.zeigen,{best:r.zug}):null;if(zs)sag(zs);
   for(const t of r.hinweise||[])sag(t);
   // DL.3: kein „Weiter“ mehr, auch nicht nach dem Zeigen; in „Selbst spielen“ wie vorher
   if(zeile){await vonSelbst([st,zs,...(r.hinweise||[])],zs?'warum':u.stufe=='spielbar'?'wenn':null);break}
   if(zs){await choose([[KNOPF.weiter,1,1]]);alive();break}
   await pause(u.stufe=='bester'&&!r.hinweise?.length?400:900);alive();break}}}
 finally{if(zeile){ohneVorschlag();ctx.fragen?.([])}}}

// coachLauf(ctx, start, quellen, opt) – start und quellen wie coachpartie.js runde, opt wie dort (rng, gesehen, ende, mehr, luecken)
// und titel. Nach jeder Runde der Abschluss und „Noch eine Runde“ (mit allem, was schon gesehen ist: Ungesehenes zuerst).
// -> {runden, abschluss (der letzten Runde), alle:[abschluss], gesehen:[schluessel]}
// sag (deutsche Notation, feste Sätze mit Stimme), Begleiter (wie baumSparring: Klasse und Stimme bleiben am Satz, die Lage filtert
// ihn wie die übrigen) und die Quellen mit diesem Begleiter
// CO.9 (f), neuester Satz ganz sichtbar: das leistet say selbst (zgRoll in app.js, Spur zg, auch wenn danach Knöpfe erscheinen)
// ST.2: ohne eigene Stimme (v) spricht jeder Satz, wie er dasteht (lange Zugfolgen gekürzt: voice.js sprechfassung; SG.3: Sätze mit zwei Zügen oder einer Zahl wie coachpartie.js sprich); v = null: stumm (Statistik).
// Dieselbe Sprechfassung höchstens einmal je Runde (wie Sparring und Kofferpacken), wiederholt bleibt sie stumm, die Schrift bleibt;
// Satzweise: ein fester Satz (FESTE) mitten in einer längeren Fassung („Das ist der Zug dieser Übung. Du entwickelst …“) spricht auch nur
// beim ersten Mal, danach spricht die Fassung ohne ihn (nicht bei eigener Stimme v). neueRunde() vergisst das Gesagte. sag -> true, wenn der Satz gesprochen wird
const SAETZE=[...FESTE].sort((a,b)=>b.length-a.length).map(f=>[f,new RegExp('(^|\\s)'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=\\s|$)','g')]);
function ohneSchon(w,schon){if(FESTE.has(w))return w;
 for(const [f,re] of SAETZE){re.lastIndex=0;if(!re.test(w))continue;if(schon.has(f))w=w.replace(re,'$1').replace(/\s+/g,' ').trim();else schon.add(f)}
 return w||null}
// SG.3: Gründe der Engine als eigener Satz in eigener Blase, wo der Satz nicht ganz aufgenommen ist (coachpartie.js grundBlasen): (angezeigt, gesprochen)
// -> [[angezeigt, gesprochen], …]; ctx.grund ersetzt das im Messlauf. vor = was der Satz davor gesprochen hat (ein Zug am Ende fällt hier am Anfang weg)
export const grund=(d,w,vor)=>Co.grundBlasen(d,w,ganz,vor);
function aufbau(ctx,quellen){const de=ctx.de||(t=>t),schon=new Set;let vor='';
 const sag=(t,cls='',v)=>{const d=deText(t,de);let w=v!==undefined?v:FESTE.has(t)?t:TAFEL.has(t)?d:sprechfassung(Co.sprich(d));if(v===undefined&&w&&!schon.has(w))w=ohneSchon(w,schon);if(w&&schon.has(w))w=null;else if(w)schon.add(w);
  const L=(ctx.grund??grund)(d,w,vor);for(const [a,b] of L)ctx.say(a,cls,b);vor=L.map(x=>x[1]).filter(Boolean).join(' ');return!!w};
 const ton=new Map,begleite=ctx.begleite?(f,sans)=>{const a=ctx.begleite(f,sans)||[];for(const b of a)if(b?.t)ton.set(b.t,b);return a}:quellen.begleite;
 return{sag,ton,q:{...quellen,begleite},neueRunde:()=>{schon.clear();vor=''}}}
// ST.2: ein Sprecher für einen ganzen Lauf außerhalb der Coach-Runde (Sparring): feste Sätze der Abwägung höchstens einmal je Lauf
export const sprecher=ctx=>aufbau(ctx,{}).sag;
const kopf=(talk,titel,sub)=>{if(talk)talk.innerHTML=`<div class="bm"><h3>${esc(titel)}</h3><div class="sub">${esc(sub)}</div></div>`};
// Abschluss: je Abweichung ein Satz (Zug, was geschah, was richtig war), welche Stellen als Karten wiederkommen, worin die Falle bestand
// (der letzte Satz ist das Ergebnis)
const sagAbschluss=(sag,a)=>{for(const t of a.saetze)sag(t)};
// CO.10: „Runde beenden“ liegt für die ganze Runde auf der Zurück-Taste (ctx.zurueck aus app.js): sie kürzt die Erklärung ab
// (ctx.ueberspring), beendet Warten, Wahl und Zugeingabe im Wettlauf (wie vertiefung-lauf.js), und die Runde geht zum Abschluss.
// Innen ist ctx.zurueck leer, damit zugOderEnde keinen Knopf zeigt. -> true, wenn die Taste die Runde beendet hat
const ENDE={};
async function mitEnde(ctx,s,sag,f){if(!ctx.zurueck){await f(ctx);return false}let aus=false,los;const p=new Promise(r=>los=r),r=g=>(...x)=>Promise.race([g(...x),p]);
 const c={...ctx,pause:r(ctx.pause),choose:r(ctx.choose),input:r(ctx.input),alive:()=>{ctx.alive();if(aus)throw ENDE},zurueck:()=>{}};
 ctx.zurueck(()=>{aus=true;ctx.ueberspring?.();los(ENDE)},KNOPF.beenden);
 try{await f(c)}catch(e){if(e!==ENDE)throw e;ctx.B.can=null;ctx.acts([]);ctx.ask('');if(!s.ende){s.beende();sag(Co.FEST.endeWunsch)}}finally{ctx.zurueck(null)}
 return aus}

export async function coachLauf(ctx,start,quellen={},opt={}){const {ask,acts,choose,alive,bar,talk}=ctx,{sag,ton,q,neueRunde}=aufbau(ctx,quellen),st=ctx.stand||null;
 // CO.6: mit dem Lernstand (ctx.stand, ctx.kat, ctx.save wie kette.js) Ungesehenes über Runden und Tage hinweg zuerst, nach jeder Runde
 // verbuchen, Verfehltes als Karte, die Übersicht des Systems als letzter Satz vor der Wahl
 const alle=[],bekannt=new Set,liste=st&&start.system?Co.systemVarianten(start.system,q):null;let gesehen=new Set([...(opt.gesehen||[]),...Co.gesehenAus(st)]),u=null;
 for(;;){const s=Co.runde(start,q,{abwaegen:true,...opt,gesehen}),t0=Date.now();neueRunde();
  kopf(talk,opt.titel||'Mit dem Coach spielen',`Du spielst ${s.farbe=='weiss'?'Weiß':'Schwarz'}. Der Coach ordnet jeden deiner Züge ein.`);
  await ctx.md?.an({art:'coach',seite:s.seite,fen:s.fen});alive();   // MA.3: eine Aufnahme je Runde
  await mitEnde(ctx,s,sag,c=>spiele(c,s,sag,ton,bekannt,q,{rng:opt.rng}));await ctx.md?.aus();
  const a=s.abschluss();alle.push(a);acts([]);ask('');bar?.(null);sagAbschluss(sag,a);
  if(st){merke(ctx,a,liste,(Date.now()-t0)/1e3);if(liste?.length){u=Co.uebersicht(st,liste);Co.systemVerbuchen(st,start.system,u);sag(Co.uebersichtSatz(systemName(q,start.system),u),'',null)}ctx.save?.()}
  gesehen=st?new Set([...s.gesehen].filter(k=>st.co.g[k]?.[3]!==0)):s.gesehen;const v=await choose([[KNOPF.nochEine,1,1],[KNOPF.fertig,0]],'paar');alive();
  if(!v)return{runden:alle.length,abschluss:a,alle,gesehen:[...gesehen],uebersicht:u}}}
const systemName=(q,id)=>['weiss','schwarz'].map(f=>q.baum?.[f]?.systeme?.find(x=>x.id==id)?.name).find(Boolean)||id;
const merke=(ctx,a,liste,sek)=>{Co.verbuchen(ctx.stand,a,{liste,sek});Co.kartenVerbuchen(ctx.stand,ctx.kat,a)};

// fallenLauf(ctx, falle, quellen, opt) – CO.3: die Varianten einer Falle (coachpartie.js falleAus…, varianten) nacheinander als Runden;
// der Coach stellt die Falle, du spielst selbst. Bestanden: „Nächste Variante“ (der Satz FEST.naechste); nicht bestanden oder
// ausgewichen: „Diese Variante noch einmal“ zuerst. Ohne Abzweigung (ab null: eine Lektion ohne Falle, CO.4) ist es die Übung der
// Zeile selbst: der Kopf nennt keine Falle, und es fehlt der Satz „Er kann auch anders angreifen“. opt wie coachLauf, dazu varianten (sonst Co.varianten(falle, quellen)).
// -> {varianten, bestanden:[true|false|null je Variante; true bleibt, wenn sie einmal bestanden ist], alle:[abschluss], gesehen}
export async function fallenLauf(ctx,falle,quellen={},opt={}){const {ask,acts,choose,alive,bar,talk}=ctx,{sag,ton,q,neueRunde}=aufbau(ctx,quellen),bekannt=new Set;
 // CO.6: mit dem Lernstand ungesehene und nie bestandene Varianten zuerst, Ergebnis je Variante und Verfehltes als Karte gemerkt
 const st=ctx.stand||null,V0=opt.varianten||Co.varianten(falle,quellen),V=st?Co.falleReihenfolge(st,falle,V0):V0,uebung=falle.ab==null,bestanden=V.map(()=>undefined),alle=[];
 let gesehen=new Set([...(opt.gesehen||[]),...Co.gesehenAus(st)]),i=0;
 const fertig=()=>({varianten:V.length,reihenfolge:V.map(v=>v.zug),bestanden:bestanden.map(b=>b===undefined?null:b),alle,gesehen:[...gesehen]});
 while(i<V.length){const s=Co.runde(Co.falleStart(falle,V[i]),q,{...opt,gesehen});neueRunde();
  kopf(talk,falle.titel||'Falle',`Variante ${i+1} von ${V.length}. Du spielst ${s.farbe=='weiss'?'Weiß':'Schwarz'}, ${uebung?'der Coach spielt die Züge der Gegenseite':'der Coach stellt die Falle'}.`);
  await ctx.md?.an({art:'coach',seite:s.seite,fen:s.fen});alive();
  const t0=Date.now();await mitEnde(ctx,s,sag,c=>spiele(c,s,sag,ton,bekannt,q,{rng:opt.rng}));await ctx.md?.aus();
  const a=s.abschluss();alle.push(a);acts([]);ask('');bar?.(null);sagAbschluss(sag,a);gesehen=s.gesehen;
  if(st){merke(ctx,a,null,(Date.now()-t0)/1e3);Co.falleVerbuchen(st,falle,V[i],a.bestanden);ctx.save?.()}
  if(bestanden[i]!==true)bestanden[i]=a.bestanden;
  const weiter=i+1<V.length,K=Co.KNOPF_FALLE;
  if(a.bestanden&&weiter&&!uebung)sag(Co.FEST.naechste);
  const L=a.bestanden?[...(weiter?[[K.naechste,'n',1]]:[]),[K.nochmal,'w'],[KNOPF.fertig,0,!weiter]]
   :[[K.nochmal,'w',1],...(weiter?[[K.naechste,'n']]:[]),[KNOPF.fertig,0]];
  const w=await choose(L,L.length<=3?'paar':'');alive();
  if(!w)return fertig();if(w=='n')i++}
 return fertig()}
