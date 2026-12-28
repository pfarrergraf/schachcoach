// Auswertung der Lichess-Partien im Browser (partien.js) zu Kennzahlen verdichten. Reine Funktionen.
// Das vom PC importierte Profil (profil.js) hat Vorrang; hier zählt nur, was der Browser selbst gefunden hat.
import {ART} from './muster.js';import {stand,rang,ladeModell,kompetenzenFehler,K as KK} from './kompetenz.js';import {aktualisiere,starteKur,empfehlung} from './transfer.js';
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
export const kompetenzStand=({antworten=[],partien=[],fehler=[],modell=null,jetzt=Date.now()}={})=>stand(modell,{antworten,partien:partien.filter(g=>g&&g.n!=null),fehler},{jetzt});

// ---------- Kur im Tagesplan (TE.5, docs/kompetenz.md Punkte 9 bis 11). Mit Daten: Kuren neu einstufen und neue Kandidaten vor ihrem
// ersten Schritt starten, sonst fließt Training in den Ausgangswert. Empfohlen werden danach nur laufende Kuren (empfehlung ohne
// daten), also nie eine Kompetenz, deren Start am Ausgangswert scheiterte. Ohne Daten (noch nicht geladen): nur laufende Kuren.
// Heraus fallen D (kontrast.json fehlt noch) und A, B, E ohne eigenen Fehler der Kompetenz in `pool`: deren Schritt fände nichts.
// Kurschritte bekommen x = ['kur', komp, form], die Regel x = ['regel', regel-id]; tue() in app.js kennt beides.
export function kurPlan(modell,minuten,{daten=null,pool=[],jetzt=Date.now()}={}){let m=ladeModell(modell);const vor=JSON.stringify(m);
 if(daten){daten={antworten:daten.antworten||[],partien:(daten.partien||[]).filter(g=>g&&g.n!=null),fehler:daten.fehler||[]};m=aktualisiere(m,daten,{jetzt}).modell;
  for(const komp of rang(stand(m,daten,{jetzt}),m).neu){const r=starteKur(m,komp,daten,{jetzt});if(r.ok)m=r.modell}}
 const eigen=new Set(pool.flatMap(kompetenzenFehler)),da=s=>s.form=='regel'||s.form=='C'||['A','B','E'].includes(s.form)&&eigen.has(s.komp);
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
 return`<p class="soft" style="margin:0 0 4px;font-size:13px">Drei getrennte Messungen je Kompetenz. Der Bereich zeigt, wie sicher ein Wert ist; unter der Mindestmenge gibt es keine Einstufung.${nachProfil?' Partien: nur die im Browser ausgewerteten, nach deinem PC-Profil.':''}</p>`+
  Object.values(st.komp).map(k=>`<div class="kp"><b>${k.name}</b>${uebungZeile(k.uebung)}${partieZeile(k.partie)}${pruefZeile(k.pruefung)}</div>`).join('')}
