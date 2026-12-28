// Auswertung der Lichess-Partien im Browser (partien.js) zu Kennzahlen verdichten. Reine Funktionen.
// Das vom PC importierte Profil (profil.js) hat Vorrang; hier zählt nur, was der Browser selbst gefunden hat.
import {ART} from './muster.js';import {stand,rang,ladeModell,kompetenzenFehler,zaehlt,KOMPETENZEN,K as KK} from './kompetenz.js';import {aktualisiere,starteKur,empfehlung,zaehlung} from './transfer.js';
const slow=x=>!/bullet/i.test(x.sp);
export function verdichte(K,F,letzte=100){const g=K.filter(x=>slow(x)&&x.n!=null&&x.v=='standard').slice(0,letzte),ids=new Set(g.map(x=>x.id)),e=F.filter(x=>x.art!='gut'&&ids.has(x.id)),n=g.length;if(!n)return null;
 const zahl=(f,l=e)=>l.filter(f).length,arten=Object.keys(ART).map(k=>({k,n:zahl(x=>x.art==k)})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
 const mitZeit=e.filter(x=>x.dauer!=null),v=g.filter(x=>x.mx>=300),op={};
 for(const x of g){const k=(x.me=='w'?'Weiß: ':'Schwarz: ')+(x.op||'').split(/[:,]/)[0],o=op[k]??={k,n:0,p:0,f:0};o.n++;o.p+=x.win==x.me?1:x.win?0:.5;o.f+=e.filter(y=>y.id==x.id&&y.ph=='auf').length}
 return{n,fehler:e.length,arten,phase:{auf:zahl(x=>x.ph=='auf'),mitte:zahl(x=>x.ph=='mitte'),end:zahl(x=>x.ph=='end')},
  hastig:[mitZeit.filter(x=>x.dauer<=5&&x.rest>=60).length,mitZeit.length],zeitnot:[mitZeit.filter(x=>x.rest<30).length,mitZeit.length],
  verspielt:[v.filter(x=>x.win!=x.me).length,v.length],zeit:[g.filter(x=>x.win&&x.win!=x.me&&x.st=='outoftime').length,g.filter(x=>x.win&&x.win!=x.me).length],
  oeff:Object.values(op).filter(o=>o.n>=5).sort((a,b)=>a.p/a.n-b.p/b.n)}}
// Fehlerart aus eigenen Partien als Denkfehler-Kategorie des PC-Profils, wo es eine passende gibt (sonst bleibt der Name der Art)
const DENK={einsteller:'Figur ungedeckt gelassen',aufgemacht:'Figur ungedeckt gelassen',drohung:'Drohung nicht geprüft',matt:'Schach/Schlagzug des Gegners übersehen'};
export const denkName=a=>DENK[a]||ART[a]?.[0]||a;
// Fehler einer Art je Partie in den letzten n langsamen Partien seit t
export function quote(K,F,art,seit,n=10){const g=K.filter(x=>slow(x)&&x.n!=null&&x.v=='standard'&&x.at>=seit).slice(0,n),s=new Set(g.map(x=>x.id));return{n:g.length,q:g.length?F.filter(x=>s.has(x.id)&&x.art!='gut'&&(!art||x.art==art)).length/g.length:null}}

// Regeln, die sich aus den importierten Partien ablesen lassen: [erreicht, Text]. ab = Beginn des Schritts
export function regel(a,K,z,ab,jetzt=Date.now()){const tag=x=>new Date(x).toLocaleDateString('sv'),g=[...K].sort((x,y)=>x.at-y.at),tage=t=>Math.min(z,Math.floor((jetzt-Math.max(ab,t))/864e5));
 if(a=='stopp'){let row=0,t='',bruch=0;for(const x of g){if(tag(x.at)!=t){t=tag(x.at);row=0}if(row>=2)bruch=x.at;row=x.win&&x.win!=x.me?row+1:0}const n=tage(bruch);return[n,`${n} von ${z} Tagen eingehalten`]}
 if(a=='inkrement'){const l=g.filter(x=>x.inc===0||x.hb).at(-1),n=tage(l?.at||0);return[n,`${n} von ${z} Tagen ohne Partie ohne Zugabe`]}
 if(a=='lang'){const n=Math.min(z,g.filter(x=>x.t0>=1800).length);return[n,`${n} von ${z} Partien`]}
 const r=g.filter(x=>/rapid/i.test(x.sp)&&x.el);let n=0;for(let i=r.length-1;i>=0&&r[i].el>=2000&&n<z;i--)n++;return[n,r.length?`Zuletzt ${r.at(-1).el}, ${n} von ${z} Partien ab 2000`:'Noch keine Rapidpartie importiert']}

// Lichess liefert englische Eröffnungsnamen
const NAMEN={'Sicilian Defense':'Sizilianisch',"Queen's Pawn Game":'Damenbauernspiel','Benoni Defense':'Benoni','Italian Game':'Italienisch','Indian Defense':'Indisch','Caro-Kann Defense':'Caro-Kann','Englund Gambit':'Englund-Gambit','Englund Gambit Declined':'Englund-Gambit abgelehnt',"Petrov's Defense":'Russisch','Russian Game':'Russisch',"Bishop's Opening":'Läuferspiel','Ruy Lopez':'Spanisch','Philidor Defense':'Philidor','Slav Defense':'Slawisch','Scandinavian Defense':'Skandinavisch',"King's Pawn Game":'Königsbauernspiel','King’s Pawn Game':'Königsbauernspiel','Center Game':'Mittelgambit','London System':'London','French Defense':'Französisch','Scotch Game':'Schottisch','Four Knights Game':'Vierspringerspiel','Three Knights Opening':'Dreispringerspiel','Vienna Game':'Wiener Partie',"King's Gambit":'Königsgambit',"King's Gambit Accepted":'Königsgambit angenommen',"King's Gambit Declined":'Königsgambit abgelehnt',"Queen's Gambit":'Damengambit',"Queen's Gambit Declined":'Damengambit abgelehnt',"Queen's Gambit Accepted":'Damengambit angenommen',"King's Indian Defense":'Königsindisch',"Queen's Indian Defense":'Damenindisch','Nimzo-Indian Defense':'Nimzo-Indisch','Pirc Defense':'Pirc','Modern Defense':'Modern','Alekhine Defense':'Aljechin','English Opening':'Englisch','Dutch Defense':'Holländisch','Bird Opening':'Bird','Zukertort Opening':'Zukertort',"King's Knight Opening":'Königsspringerspiel','Horwitz Defense':'Horwitz','Nimzowitsch Defense':'Nimzowitsch','Owen Defense':'Owen','Grünfeld Defense':'Grünfeld','Trompowsky Attack':'Trompowsky','Hungarian Opening':'Ungarisch'};
export const deName=k=>{const[f,n]=k.split(': ');return n?`${NAMEN[n]||n} mit ${f}`:NAMEN[k]||k||'unbekannt'};

// ---------- Kompetenzprofil auf „Fortschritt“ (TE.3, docs/kompetenz.md). Drei Kanäle je Kompetenz, nie zu einer Zahl verrechnet.
// Nur ausgewertete Partien (n gesetzt) zählen: partie() filtert unausgewertete nicht, ihre Züge zählten sonst ohne Fehler.
export const kompetenzStand=({antworten=[],partien=[],fehler=[],profil=false,modell=null,jetzt=Date.now()}={})=>stand(modell,{antworten,partien:partien.filter(g=>g&&g.n!=null),fehler,profil},{jetzt});
// Profil vom PC (TE.6, docs/kompetenz.md Punkt 13): `messung` aus tools/meine.py, kompakt als Listen, Bedenkzeit wie im Browser.
// {v:1, partien:[[id, at, sp, me, zn, win, st, mx]], fehler:[[id, zug, art, ph, vor, nach, ur]]}; ur nur 'zeitnot'|'vorschnell'|null.
// Je Partie hat das Profil Vorrang; Browser-Partien, die es nicht kennt (meist jüngere), kommen samt Fehlern dazu. Ohne gültige
// `messung` bleibt es bei den Browser-Daten (null, wenn es keine gibt).
const SP_PC={klassisch:'classical'};
export function mitProfil(browser,prof){const m=prof?.messung;if(m?.v!==1||!Array.isArray(m.partien)||!Array.isArray(m.fehler))return browser||null;
 const n={},fehler=[];for(const [id,zug,art,ph,vor,nach,ur] of m.fehler){if(!id||!art)continue;n[id]=(n[id]||0)+1;fehler.push({id,zug,art,ph,vor,nach,...(ur?{ur}:{})})}
 const partien=m.partien.filter(x=>x?.[0]&&Number.isFinite(x[1])&&Number.isFinite(x[4])).map(([id,at,sp,me,zn,win,st,mx])=>({id,at,sp:SP_PC[sp]||sp,v:'standard',me,zn,win:win||'',st,...(Number.isFinite(mx)?{mx}:{}),n:n[id]||0}));
 const ids=new Set(partien.map(g=>g.id));
 return{partien:[...partien,...(browser?.partien||[]).filter(g=>g&&!ids.has(g.id))],fehler:[...fehler,...(browser?.fehler||[]).filter(e=>e&&!ids.has(e.id))],profil:true}}

// ---------- Kur im Tagesplan (TE.5, docs/kompetenz.md Punkte 9 bis 11). Mit Daten: Kuren neu einstufen und neue Kandidaten vor ihrem
// ersten Schritt starten, sonst fließt Training in den Ausgangswert. Empfohlen werden danach nur laufende Kuren (empfehlung ohne
// daten), also nie eine Kompetenz, deren Start am Ausgangswert scheiterte. Ohne Daten (noch nicht geladen): nur laufende Kuren.
// Heraus fallen A, B, E ohne eigenen Fehler der Kompetenz in `pool`: deren Schritt fände nichts. C und D brauchen keine eigenen Fehler (kontrast.json).
// Kurschritte bekommen x = ['kur', komp, form], die Regel x = ['regel', regel-id]; tue() in app.js kennt beides.
export function kurPlan(modell,minuten,{daten=null,pool=[],jetzt=Date.now()}={}){let m=ladeModell(modell);const vor=JSON.stringify(m);
 if(daten){daten={antworten:daten.antworten||[],partien:(daten.partien||[]).filter(g=>g&&g.n!=null),fehler:daten.fehler||[]};m=aktualisiere(m,daten,{jetzt}).modell;
  for(const komp of rang(stand(m,daten,{jetzt}),m).neu){const r=starteKur(m,komp,daten,{jetzt});if(r.ok)m=r.modell}}
 const eigen=new Set(pool.flatMap(kompetenzenFehler)),da=s=>['regel','C','D'].includes(s.form)||['A','B','E'].includes(s.form)&&eigen.has(s.komp);
 const schritte=empfehlung(m,minuten,{jetzt}).filter(da).map(s=>({...s,x:s.form=='regel'?s.x:['kur',s.komp,s.form]}));
 return{modell:m,schritte,geaendert:JSON.stringify(m)!=vor}}
const KLASSE={blitz:'Blitz',rapid:'Schnellschach',classical:'Klassisch',correspondence:'Fernschach'},
 dz=(x,d=1)=>x.toLocaleString('de',{maximumFractionDigits:d}),pz=x=>Math.round(x*100)+' %';
// Bereich als SVG: Spur, Bereich, Wert. Skala 0 bis max; die Farben kommen aus style.css (hell und dunkel).
const balken=(w,[a,b],max,lab)=>{const x=v=>Math.max(0,Math.min(100,v/max*100)).toFixed(1);
 return`<svg viewBox="0 0 100 8" preserveAspectRatio="none" role="img" aria-label="${lab}"><rect class="sp" width="100" height="8" rx="4"/><rect class="br" x="${x(a)}" width="${(x(b)-x(a)).toFixed(1)}" height="8" rx="4"/><rect class="kw" x="${Math.max(0,Math.min(98.5,x(w)-.75)).toFixed(1)}" width="1.5" height="8"/></svg>`};
const zeile=(name,svg,text)=>`<div class="kz"><span>${name}</span>${svg}<small>${text}</small></div>`;
function uebungZeile(u){const menge=`${u.n} von ${KK.MIN_BEGEGNUNGEN} ersten Begegnungen`;
 if(u.text)return zeile('Übung','',`${u.text} · ${menge}`);
 const [a,b]=u.bereich,lab=`${pz(u.anteil)} beim ersten Mal richtig, Bereich ${pz(a)} bis ${pz(b)}`;
 return zeile('Übung',balken(u.anteil,u.bereich,1,lab),`${lab} · ${u.n} erste Begegnungen`)}
function partieZeile(p){if(p.quelle===null)return zeile('Partie','',p.text);
 const h=p.haupt&&p.klassen[p.haupt],kl=h?` (${KLASSE[p.haupt]||p.haupt})`:'',un=h?.ungenau?' · teils genähert, darum ungenau':'';
 if(!h)return zeile('Partie','',`${p.text} · noch keine ausgewertete Partie`);
 if(p.text)return zeile('Partie','',`${p.text} · ${dz(h.zuege,0)} von ${dz(KK.MIN_ZUEGE,0)} eigenen Zügen${kl}${un}`);
 const [a,b]=h.bereich,lab=`${dz(h.je100)} Fehler je 100 Züge, Bereich ${dz(a)} bis ${dz(b)}`;
 return zeile('Partie',balken(h.je100,h.bereich,Math.max(2,Math.ceil(b)),lab),`${lab} · ${dz(h.zuege,0)} Züge aus ${dz(h.partien,0)} Partien${kl}${un}`)}
const pruefZeile=x=>zeile('Prüfung','',x.n?`${x.bestanden} von ${x.n} bestanden`:'noch keine Prüfung');
export function kompetenzHtml(st,{nachProfil=false}={}){
 return`<p class="soft" style="margin:0 0 4px;font-size:13px">Drei getrennte Messungen je Kompetenz. Der Bereich zeigt, wie sicher ein Wert ist; unter der Mindestmenge gibt es keine Einstufung.${st.quelle=='profil'?' Partien: aus deinem PC-Profil, jüngere aus dem Browser.':nachProfil?' Partien: nur die im Browser ausgewerteten, nach deinem PC-Profil.':''}</p>`+
  Object.values(st.komp).map(k=>`<div class="kp"><b>${k.name}</b>${uebungZeile(k.uebung)}${partieZeile(k.partie)}${pruefZeile(k.pruefung)}</div>`).join('')}

// ---------- Messung auf „Fortschritt“ (TE.6, docs/kompetenz.md Punkte 12 und 13). Je Kompetenz mit Kur (laufend oder früher):
// Fehler je 100 eigene Züge je Kalenderwoche (ab Montag) und Bedenkzeitklasse mit zaehlung(), also denselben Regeln wie der
// Partiekanal (Deckel, ohne Bullet, nur Standard). Der Ausgangswert kommt fest aus kuren[komp].basis und wird nie neu berechnet.
// Die erste Woche beginnt erst mit der Kur, sonst mischten sich Partien des Ausgangszeitraums hinein. Minuten je Kompetenz liefert
// `minuten(von, bis)` (in der App Ln.minutenJeKompetenz). Quelle egal: Wer das Profil vom PC hat, übergibt dessen Partien und
// Fehler mit profil:true (Vorrang, wie stand()); sonst die im Browser ausgewerteten (nur Partien mit n).
export const VERLAUF={WOCHEN:12,   // zwölf Wochen passen lesbar in eine Zeile; die Summe seit Kurbeginn zählt trotzdem alles
 DUENN:200};                       // unter 200 eigenen Zügen (etwa fünf Partien) ist eine Wochenquote Zufall: hohl gezeichnet
export const wochenStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return+d};
const naechste=t=>wochenStart(wochenStart(t)+8*864e5);   // nächster Montag, auch über die Zeitumstellung
export function kurVerlauf(modell,{partien=[],fehler=[],profil=false}={},{jetzt=Date.now(),wochen=VERLAUF.WOCHEN,minuten=()=>({})}={}){
 const m=ladeModell(modell),P=partien.filter(g=>g&&g.n!=null&&Number.isFinite(g.at)),komp={};
 for(const {id,name} of KOMPETENZEN){const kur=m.kuren[id];if(!kur||!Number.isFinite(kur.start)||!kur.basis)continue;
  const b=kur.basis,erst=wochenStart(jetzt)-(wochen-1)*7*864e5,ab=Math.max(kur.start,erst);
  const klassen=[kur.sp,...[...new Set(P.filter(g=>zaehlt(g)&&g.sp!=kur.sp&&g.at>=ab&&g.at<=jetzt).map(g=>g.sp))].sort()];
  const W=[];for(let von=ab;von<=jetzt;von=naechste(von)){const bis=naechste(von);
   W.push({von,bis,minuten:minuten(von,Math.min(bis,jetzt+1))[id]||0,klassen:Object.fromEntries(klassen.map(sp=>[sp,zaehlung(P,fehler,id,sp,{von,bis})]))})}
  komp[id]={id,name,sp:kur.sp,status:kur.status,start:kur.start,klassen,
   basis:{fehler:b.fehler,zuege:b.zuege,partien:b.partien,je100:b.zuege?b.fehler/b.zuege*100:null},
   seit:zaehlung(P,fehler,id,kur.sp,{von:kur.start}),minuten:minuten(kur.start,jetzt+1)[id]||0,wochen:W}}
 return{quelle:profil?'profil':'browser',komp}}
const tagMon=t=>new Date(t).toLocaleDateString('de',{day:'numeric',month:'short'});
// Kurve der Hauptklasse: Wochenwerte als Punkte (hohl unter VERLAUF.DUENN), Ausgangswert gestrichelt. Farben aus style.css.
function kurve(k){const n=k.wochen.length,pts=k.wochen.map(w=>w.klassen[k.sp]),b=k.basis.je100;
 const max=Math.max(2,Math.ceil(Math.max(b??0,...pts.map(p=>p.je100??0))*1.15)),X=i=>n>1?8+i*284/(n-1):150,Y=v=>(70-v/max*62).toFixed(1);
 const lab=`Fehler je 100 Züge je Woche in ${KLASSE[k.sp]||k.sp}`+(b!=null?`, Ausgangswert ${dz(b)}`:'');
 const linie=pts.map((p,i)=>p.je100==null?null:`${X(i).toFixed(1)},${Y(p.je100)}`),pfad=linie.filter(Boolean).join(' ');
 return`<svg class="kv" viewBox="0 0 300 78" role="img" aria-label="${lab}"><line class="ax" x1="0" x2="300" y1="70" y2="70"/>${b!=null?`<line class="ba" x1="0" x2="300" y1="${Y(b)}" y2="${Y(b)}"/>`:''}${pfad.includes(' ')?`<polyline class="li" points="${pfad}"/>`:''}${pts.map((p,i)=>p.je100==null?'':`<circle class="${p.zuege<VERLAUF.DUENN?'pd':'pv'}" cx="${X(i).toFixed(1)}" cy="${Y(p.je100)}" r="3"/>`).join('')}</svg>`}
const wert=c=>c.zuege?`${dz(c.je100)} <small>(${dz(c.zuege,0)})</small>`:'–';
export function kurVerlaufHtml(v){const L=Object.values(v?.komp||{});if(!L.length)return'';
 return`<p class="soft" style="margin:12px 0 4px;font-size:13px">Verlauf seit Kurbeginn: Fehler je 100 eigene Züge je Woche, gestrichelt der feste Ausgangswert. Hohle Punkte: unter ${VERLAUF.DUENN} Zügen, noch Zufall. Partien: ${v.quelle=='profil'?'aus deinem PC-Profil, jüngere aus dem Browser':'die im Browser ausgewerteten'}.</p>`+
  L.map(k=>{const b=k.basis,s=k.seit,kl=KLASSE[k.sp]||k.sp;
   return`<div class="kp"><b>${k.name}</b><small class="soft">Kur seit ${tagMon(k.start)} · gemessen in ${kl}</small>${kurve(k)}
<small class="soft" style="display:block;font-size:13px;line-height:1.35">Ausgangswert ${b.je100==null?'–':dz(b.je100)} Fehler je 100 Züge (${dz(b.zuege,0)} Züge aus ${dz(b.partien,0)} Partien). Seit Kurbeginn ${s.zuege?`${dz(s.je100)} aus ${dz(s.zuege,0)} Zügen in ${dz(s.partien,0)} Partien`:'noch keine Partie'}. Training: ${dz(k.minuten,0)} Minuten.</small>
<details class="kvw"><summary><span>Je Woche</span></summary><table><thead><tr><th>Woche ab</th>${k.klassen.map(sp=>`<th>${KLASSE[sp]||sp}</th>`).join('')}<th>Min.</th></tr></thead><tbody>${k.wochen.map(w=>`<tr><th>${tagMon(w.von)}</th>${k.klassen.map(sp=>`<td>${wert(w.klassen[sp])}</td>`).join('')}<td>${dz(w.minuten,0)}</td></tr>`).join('')}</tbody></table></details></div>`}).join('')}
