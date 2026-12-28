import test from 'node:test';import assert from 'node:assert/strict';
import {K,neuesModell,pruefung,AKTIV} from '../kompetenz.js';
import {R,FORMEN,MISCHUNG,kur,zaehlung,starteKur,paar,ziehe,werte,mitPruefung,status,fehlen,aktualisiere,REGELN,EMPF,AKTION,empfehlung} from '../transfer.js';
import {plane,neuerStand,katalog} from '../lernen.js';

const T=Date.UTC(2026,11,27,12),D=864e5;
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mv=n=>Array(2*n).fill('x').join(' ');
// n Partien zu je 40 eigenen Zügen (Blitz) ab Zeitpunkt t0 im Abstand von einer Stunde, f(i) Fehler der Partie i (einsteller → sicherheit)
let nr=0;
const reihe=(n,t0,f,o={})=>{const P=[],F=[];for(let i=0;i<n;i++){const id='g'+nr++;P.push({id,sp:'blitz',v:'standard',me:'w',win:'w',at:t0+i*36e5,mv:mv(40),...o});
 for(let j=0;j<f(i);j++)F.push({id,art:'einsteller',ph:'mitte',vor:50,nach:-250,zug:j+1,fen:id+'/'+j})}return{partien:P,fehler:F}};
const plus=(...d)=>({partien:d.flatMap(x=>x.partien),fehler:d.flatMap(x=>x.fehler)});
// Ausgangsfenster: 40 Partien mit je 2 Fehlern in den Tagen vor T = 80 Fehler auf 1600 Züge (5 je 100)
const BASIS=reihe(40,T-30*D,()=>2);
const START=starteKur(neuesModell(),'sicherheit',BASIS,{jetzt:T});
const bestanden=(t,ok=true)=>({komp:'sicherheit',t,klassen:{sicher:[11,12],fehler:[10,12]},richtig:21,n:24,bestanden:ok});
const mit=(m,...pr)=>({...m,pruef:[...m.pruef,...pr]});
const setze=(m,st)=>({...m,kuren:{...m.kuren,sicherheit:{...m.kuren.sicherheit,status:st}}});
const SITZT=mit(START.modell,bestanden(T+D),bestanden(T+8*D));   // zwei bestandene Prüfungen, 7 Tage Abstand
const J=T+60*D;

test('Kur aus fünf Formen; bei uebung_sitzt und hinweis wechselt die Form zu mehr B und E, dazu eine Regel',()=>{
 const n=kur(START.modell,'sicherheit');assert.equal(n.wechsel,false);assert.equal(n.regel,null);assert.deepEqual(n.formen.map(f=>f.id),['A','B','C','D','E']);
 assert.equal(n.formen.reduce((s,f)=>s+f.anteil,0),100);assert.equal(FORMEN.length,5);
 for(const st of ['uebung_sitzt','hinweis']){const w=kur(setze(START.modell,st),'sicherheit'),a=Object.fromEntries(w.formen.map(f=>[f.id,f.anteil]));
  assert.equal(w.wechsel,true);assert.ok(w.regel?.text&&w.regel.id);assert.equal(w.formen.reduce((s,f)=>s+f.anteil,0),100);
  for(const f of ['B','E'])assert.ok(a[f]>n.formen.find(x=>x.id==f).anteil,f);for(const f of ['C','D'])assert.ok(a[f]<n.formen.find(x=>x.id==f).anteil,f)}
 // ohne Ja-Nein-Paare nur A, B, E
 const t=kur(neuesModell(),'taktik');assert.deepEqual(t.formen.map(f=>f.id),['A','B','E']);assert.equal(t.formen.reduce((s,f)=>s+f.anteil,0),100);assert.equal(t.status,null);
 assert.ok(kur({v:1,kuren:{taktik:{status:'hinweis'}},pruef:[],gezogen:[]},'taktik').regel.id=='regel_allgemein');
 assert.ok(MISCHUNG.wechsel.B+MISCHUNG.wechsel.E>MISCHUNG.normal.B+MISCHUNG.normal.E)});

test('Kurbeginn hält den Ausgangswert fest: 90 Tage, eine Bedenkzeitklasse, mindestens 1500 Züge',()=>{
 assert.equal(START.ok,true);const k=START.modell.kuren.sicherheit;
 assert.deepEqual(k,{start:T,sp:'blitz',basis:{fehler:80,zuege:1600,partien:40},status:'training'});
 // zu alt, andere Klasse, nach Kurbeginn: zählt nicht
 const fremd=plus(BASIS,reihe(10,T-100*D,()=>5),reihe(10,T-5*D,()=>5,{sp:'rapid'}),reihe(5,T+D,()=>5));
 assert.deepEqual(starteKur(neuesModell(),'sicherheit',fremd,{jetzt:T,sp:'blitz'}).modell.kuren.sicherheit.basis,{fehler:80,zuege:1600,partien:40});
 // 37 Partien = 1480 Züge: kein Beginn
 const w=starteKur(neuesModell(),'sicherheit',reihe(37,T-30*D,()=>2),{jetzt:T});assert.equal(w.ok,false);assert.equal(w.grund,'basis');assert.equal(w.basis.zuege,1480);assert.ok(w.basis.zuege<K.MIN_ZUEGE);
 assert.equal(starteKur(START.modell,'sicherheit',BASIS,{jetzt:T}).grund,'laeuft');
 const zwei=starteKur(START.modell,'drohung',BASIS,{jetzt:T,sp:'blitz'});assert.equal(zwei.ok,true);
 assert.equal(starteKur(zwei.modell,'taktik',BASIS,{jetzt:T,sp:'blitz'}).grund,'voll');
 assert.equal(starteKur(neuesModell(),'rechnen',BASIS,{jetzt:T}).grund,'unbekannt');
 // das Eingabemodell bleibt unverändert
 const m=neuesModell();starteKur(m,'sicherheit',BASIS,{jetzt:T});assert.deepEqual(m,neuesModell())});

test('Status ohne Kur: offen bei zu wenig Daten, beobachtet sonst; kaputte Kur ohne Ausgangswert ebenso',()=>{
 assert.equal(status(neuesModell(),'sicherheit',{},{jetzt:T}).status,'offen');
 assert.equal(status(neuesModell(),'sicherheit',BASIS,{jetzt:T}).status,'beobachtet');
 assert.equal(status({v:1,kuren:{sicherheit:{status:'training'}},pruef:[],gezogen:[]},'sicherheit',{},{jetzt:T}).status,'offen')});

test('training → uebung_sitzt: zwei bestandene Prüfungen seit Kurbeginn mit mindestens 7 Tagen Abstand',()=>{
 const st=m=>status(m,'sicherheit',BASIS,{jetzt:J}).status;
 assert.equal(st(START.modell),'training');
 assert.equal(st(mit(START.modell,bestanden(T+D),bestanden(T+8*D-1))),'training','7 Tage minus 1 ms');
 assert.equal(st(mit(START.modell,bestanden(T+D),bestanden(T+8*D))),'uebung_sitzt','genau 7 Tage');
 assert.equal(st(mit(START.modell,bestanden(T+D),bestanden(T+8*D,false))),'training','nicht bestanden zählt nicht');
 assert.equal(st(mit(START.modell,bestanden(T-8*D),bestanden(T+D))),'training','vor Kurbeginn zählt nicht');
 assert.equal(st(mit(START.modell,{...bestanden(T+D),komp:'drohung'},bestanden(T+8*D))),'training','andere Kompetenz zählt nicht');
 assert.equal(st(mit(START.modell,bestanden(T+D),bestanden(T+3*D),bestanden(T+9*D))),'uebung_sitzt','erste und letzte zählen')});

test('uebung_sitzt ↔ hinweis ↔ behoben: Quote unter dem Ausgangswert, belegt erst ab 20 Partien',()=>{
 const st=(m,d)=>status(m,'sicherheit',plus(BASIS,d),{jetzt:J});
 assert.equal(st(SITZT,reihe(10,T+D,()=>2)).status,'uebung_sitzt','gleiche Quote');
 const h=st(SITZT,reihe(2,T+D,()=>1));assert.equal(h.status,'hinweis');assert.equal(h.vergleich.belegt,false);assert.ok(h.fehlen>=18,'sagt, wie viele Partien fehlen');
 // belegt, aber 19 Partien: hinweis; 20 Partien: behoben
 const h19=st(SITZT,reihe(19,T+D,()=>0));assert.equal(h19.vergleich.belegt,true);assert.equal(h19.status,'hinweis');assert.equal(h19.fehlen,1);
 assert.equal(st(SITZT,reihe(20,T+D,()=>0)).status,'behoben');
 for(const von of ['uebung_sitzt','hinweis']){const r=st(setze(SITZT,von),reihe(20,T+D,()=>0));assert.equal(r.vorher,von);assert.equal(r.status,'behoben',von)}
 assert.equal(st(setze(SITZT,'uebung_sitzt'),reihe(19,T+D,()=>0)).status,'hinweis','uebung_sitzt → hinweis');
 // Prüfungen aus daten wie in stand()
 assert.equal(status(START.modell,'sicherheit',{...BASIS,pruefungen:[bestanden(T+D),bestanden(T+8*D)]},{jetzt:J}).status,'uebung_sitzt');
 // hinweis fällt zurück auf uebung_sitzt, wenn die Quote wieder steigt
 assert.equal(st(setze(SITZT,'hinweis'),reihe(10,T+D,()=>3)).status,'uebung_sitzt');
 // training springt bei späterer Einstufung direkt nach behoben, wenn alles erfüllt ist
 assert.equal(st(START.modell,reihe(25,T+D,()=>0)).status,'training','ohne Prüfungen nie weiter');
 assert.equal(st(setze(SITZT,'training'),reihe(25,T+D,()=>0)).status,'behoben')});

test('behoben bleibt, bis die letzten 40 Partien wieder beim Ausgangswert liegen; aus rueckfall führt nur eine neue Kur',()=>{
 const B=setze(SITZT,'behoben'),st=d=>status(B,'sicherheit',plus(BASIS,d),{jetzt:J}).status;
 // knapp unter dem Ausgangswert, Vergleich nicht mehr belegt: bleibt behoben
 const knapp=reihe(40,T+D,i=>i<36?2:1);assert.equal(status(B,'sicherheit',plus(BASIS,knapp),{jetzt:J}).vergleich.belegt,false);assert.equal(st(knapp),'behoben');
 assert.equal(st(reihe(40,T+D,()=>2)),'rueckfall','gleich dem Ausgangswert');
 assert.equal(st(reihe(39,T+D,()=>3)),'behoben','unter 40 Partien kein Urteil');
 // nur die letzten 40 zählen: gute Partien davor retten nicht
 assert.equal(st(plus(reihe(30,T+D,()=>0),reihe(40,T+10*D,()=>2))),'rueckfall');
 assert.equal(st(plus(reihe(40,T+D,()=>3),reihe(40,T+10*D,()=>1))),'behoben');
 const RF=setze(SITZT,'rueckfall');assert.equal(status(RF,'sicherheit',plus(BASIS,reihe(40,T+D,()=>0)),{jetzt:J}).status,'rueckfall');
 assert.ok(!AKTIV.includes('rueckfall'));const neu=starteKur(RF,'sicherheit',plus(BASIS,reihe(40,T+D,()=>0)),{jetzt:J});
 assert.equal(neu.ok,true);assert.equal(neu.modell.kuren.sicherheit.status,'training');assert.equal(neu.modell.kuren.sicherheit.start,J)});

test('KM.2: ausgehend von training mit 40 Ausgangspartien ändert eine Partie mit 5 Fehlern den Status nicht',()=>{
 const fuenf=reihe(1,T+D,()=>5);assert.equal(zaehlung(fuenf.partien,fuenf.fehler,'sicherheit','blitz').fehler,5);
 const a=aktualisiere(START.modell,plus(BASIS,fuenf),{jetzt:T+2*D});assert.deepEqual(a.wechsel,[]);assert.equal(a.modell.kuren.sicherheit.status,'training');
 assert.equal(status(START.modell,'sicherheit',plus(BASIS,fuenf),{jetzt:T+2*D}).vergleich.belegt,false);
 // auch aus uebung_sitzt: 5 Fehler lassen es dort, eine fehlerfreie Partie gibt hinweis, nie behoben
 assert.equal(status(setze(SITZT,'uebung_sitzt'),'sicherheit',plus(BASIS,fuenf),{jetzt:J}).status,'uebung_sitzt');
 assert.equal(status(setze(SITZT,'uebung_sitzt'),'sicherheit',plus(BASIS,reihe(1,T+D,()=>0)),{jetzt:J}).status,'hinweis');
 // aktualisiere meldet Wechsel und schreibt sie ins neue Modell
 const w=aktualisiere(SITZT,plus(BASIS,reihe(20,T+D,()=>0)),{jetzt:J});assert.deepEqual(w.wechsel,[{komp:'sicherheit',von:'training',nach:'behoben'}]);
 assert.equal(w.modell.kuren.sicherheit.status,'behoben');assert.equal(SITZT.kuren.sicherheit.status,'training')});

test('fehlen: Schätzung bis zum Beleg, null wenn es nicht reicht',()=>{
 const b={fehler:80,zuege:1600};assert.equal(fehlen(b,{fehler:0,zuege:0,partien:0}),null);
 assert.equal(fehlen(b,{fehler:20,zuege:400,partien:10}),null,'gleiche Quote wird nie belegt');
 const n=fehlen(b,{fehler:5,zuege:400,partien:10});assert.ok(n>=10&&n<R.FEHLEN_MAX)});

// ---------- Prüfung
// Beispielvorrat im Format aus PLAN.md, Abschnitt 5: je Stellung ein sicheres und ein fehlerhaftes Paar
const VORRAT=[...Array(60)].flatMap((_,i)=>[[`s${i}`,`p${i}`,`fen${i}`,'Nxe5','sicher'],[`f${i}`,`p${i}`,`fen${i}`,'Bxf7+','fehler','Qh5+']]);
const antw=(paare,{sicher,fehler,strafe='Qh5+'})=>{let s=0,f=0;return paare.map(p=>p.urteil=='sicher'?{id:p.id,urteil:s++<sicher?'sicher':'fehler',strafe:'Qh5',ms:1000}:{id:p.id,urteil:f++<fehler?'fehler':'sicher',strafe,ms:3000})};

test('Ziehen: 24 neue Paare, 12 je Klasse, je Stellung eines, nie ein schon gezogenes Paar, Vorrat erschöpft wird gemeldet',()=>{
 const a=ziehe(neuesModell(),'sicherheit',VORRAT,{jetzt:T,rng:mulberry(1)});assert.equal(a.ok,true);assert.equal(a.paare.length,24);
 const z=p=>p.filter(x=>x.urteil=='sicher').length;assert.equal(z(a.paare),12);assert.equal(new Set(a.paare.map(p=>p.fen)).size,24);
 assert.deepEqual(a.modell.gezogen,a.paare.map(p=>p.id));assert.equal(a.modell.ziehung.sicherheit,T);
 assert.deepEqual(ziehe(neuesModell(),'sicherheit',VORRAT,{jetzt:T,rng:mulberry(1)}).paare,a.paare,'fester Startwert, gleiche Ziehung');
 // offen (B1): solange die Prüfung nicht gewertet ist, kommt dieselbe zurück; danach sperrt das Ziehen 7 Tage
 const o=ziehe(a.modell,'sicherheit',VORRAT,{jetzt:T+8*D,rng:mulberry(2)});assert.equal(o.fort,true);assert.deepEqual(o.paare,a.paare);
 const fertig=(r,t)=>mitPruefung(r.modell,werte(r.paare,[],{komp:'sicherheit',jetzt:t})),af=fertig(a,T+D);
 assert.equal(ziehe({...a.modell,offen:{}},'sicherheit',VORRAT,{jetzt:T+7*D-1,rng:mulberry(2)}).grund,'zu_frueh','das Ziehen zählt wie eine Prüfung');
 assert.equal(ziehe(af,'sicherheit',VORRAT,{jetzt:T+7*D-1,rng:mulberry(2)}).grund,'zu_frueh');
 const b=ziehe(af,'sicherheit',VORRAT,{jetzt:T+8*D,rng:mulberry(2)});assert.equal(b.ok,true);
 const altF=new Set(a.paare.map(p=>p.fen));for(const p of b.paare){assert.ok(!a.modell.gezogen.includes(p.id));assert.ok(!altF.has(p.fen),'keine gesehene Stellung')}
 const c=ziehe(fertig(b,T+8*D),'sicherheit',VORRAT,{jetzt:T+16*D,rng:mulberry(3)});assert.equal(c.ok,false);assert.equal(c.grund,'vorrat');assert.ok(c.frei.sicher+c.frei.fehler<24);
 // über viele Startwerte: nie ein gezogenes Paar, nie eine Stellung doppelt
 for(let s=1;s<=50;s++){const m={...neuesModell(),gezogen:VORRAT.slice(0,40).map(x=>x[0])},r=ziehe(m,'sicherheit',VORRAT,{jetzt:T,rng:mulberry(s)});
  assert.ok(r.ok);for(const p of r.paare)assert.ok(!m.gezogen.includes(p.id));assert.equal(new Set(r.paare.map(p=>p.fen)).size,24)}
 // Prüfungen anderer Kompetenzen sperren nicht; eine gewertete Prüfung sperrt 7 Tage
 assert.equal(ziehe(a.modell,'drohung',VORRAT,{jetzt:T,rng:mulberry(4)}).ok,true);
 assert.equal(ziehe(mit(neuesModell(),bestanden(T-6*D)),'sicherheit',VORRAT,{jetzt:T}).grund,'zu_frueh');
 // fehlerhafte Paare ohne Strafe taugen nicht; zu kleiner Vorrat
 assert.equal(ziehe(neuesModell(),'sicherheit',VORRAT.map(x=>x.slice(0,5)),{jetzt:T}).grund,'vorrat');
 assert.deepEqual(paar(VORRAT[1]),{id:'f0',partie:'p0',fen:'fen0',zug:'Bxf7+',urteil:'fehler',strafe:'Qh5+'})});

test('Bestehensregel: ab 20 richtigen und mindestens 9 je Klasse; „Fehler“ zählt nur mit dem bestrafenden Zug',()=>{
 const P=ziehe(neuesModell(),'sicherheit',VORRAT,{jetzt:T,rng:mulberry(7)}).paare,w=o=>werte(P,antw(P,o),{komp:'sicherheit',jetzt:T});
 let e=w({sicher:12,fehler:8});assert.equal(e.richtig,20);assert.equal(e.bestanden,false,'20 richtig, aber 8 in einer Klasse');
 e=w({sicher:8,fehler:12});assert.equal(e.richtig,20);assert.equal(e.bestanden,false);
 e=w({sicher:11,fehler:9});assert.equal(e.bestanden,true);assert.deepEqual(e.klassen,{sicher:[11,12],fehler:[9,12]});
 assert.equal(w({sicher:9,fehler:11}).bestanden,true);assert.equal(w({sicher:10,fehler:9}).bestanden,false,'19 richtig');
 assert.equal(w({sicher:12,fehler:12}).richtig,24);assert.equal(w({sicher:12,fehler:12,strafe:'Qh5'}).richtig,24,'Schachzeichen egal');
 e=w({sicher:12,fehler:12,strafe:'Qg4'});assert.equal(e.klassen.fehler[0],0,'falscher bestrafender Zug');assert.equal(e.bestanden,false);
 e=w({sicher:12,fehler:12,strafe:null});assert.equal(e.klassen.fehler[0],0,'ohne bestrafenden Zug');
 // ein fehlerhaftes Paar ohne Strafe zählt nie als richtig
 assert.equal(werte([{id:'x',fen:'q',urteil:'fehler',strafe:null}],[{id:'x',urteil:'fehler'}]).richtig,0);
 // fehlende Antworten sind falsch; Zeit je Antwort
 e=werte(P,antw(P,{sicher:12,fehler:12}).slice(0,20),{komp:'sicherheit',jetzt:T});assert.equal(e.n,24);assert.equal(e.richtig,20);
 assert.equal(w({sicher:12,fehler:12}).ms,2000);assert.equal(w({sicher:12,fehler:12}).einzeln.length,24);
 // Ergebnis passt zum Prüfungskanal in kompetenz.js
 const m=mitPruefung(neuesModell(),w({sicher:11,fehler:9}));assert.equal(m.pruef[0].einzeln,undefined);
 const k=pruefung(m.pruef).sicherheit;assert.equal(k.n,1);assert.equal(k.bestanden,1);assert.deepEqual(k.letzte.klassen.fehler,[9,12])});

// ---------- KM.5 Empfehlung
const BUDGETS=[5,15,30,45,60,90];
const summe=l=>l.reduce((a,x)=>a+x.sek,0),formSek=(l,...f)=>summe(l.filter(x=>f.includes(x.form)));
const planMit=(minuten,schritte)=>plane(neuerStand(),katalog({}),{minuten,jetzt:T,rng:mulberry(1),schritte});

test('Empfehlung: je Budget höchstens Budget, plane nimmt die Schritte unverändert an und bleibt im Budget',()=>{
 for(const st of ['training','uebung_sitzt'])for(const minuten of BUDGETS){const m=setze(START.modell,st),l=empfehlung(m,minuten,{jetzt:J});
  assert.ok(l.length>0,st+' '+minuten);assert.ok(summe(l)<=minuten*60*EMPF.ANTEIL,st+' '+minuten);
  assert.equal(new Set(l.map(x=>x.id)).size,l.length);
  for(const x of l){assert.ok(Number.isInteger(x.sek)&&x.sek>0);assert.equal(x.komp,'sicherheit');assert.ok(!('art' in x)&&!('typ' in x));
   assert.ok(x.form=='regel'?x.sek==EMPF.REGEL_SEK:x.sek>=(x.form=='E'?EMPF.MIN_E:EMPF.MIN_SEK));assert.equal(x.x[0],x.form=='regel'?'regel':AKTION[x.form])}
  const p=planMit(minuten,l),plan=p.items.filter(i=>i.art=='plan');
  assert.deepEqual(plan,l.map(x=>({art:'plan',typ:'plan',gruppe:'',seite:'',...x})));
  assert.ok(summe(p.items)<=minuten*60,'Schritte und Blitz passen in '+minuten+' Minuten')}});

test('Empfehlung: bei uebung_sitzt ohne Rückgang wechselt die Form (mehr B und E, weniger C und D) und die Regel kommt als Schritt',()=>{
 for(const minuten of BUDGETS){const a=empfehlung(setze(START.modell,'training'),minuten,{jetzt:J}),b=empfehlung(setze(START.modell,'uebung_sitzt'),minuten,{jetzt:J});
  assert.ok(formSek(b,'B','E')>formSek(a,'B','E'),'B+E '+minuten);assert.ok(formSek(b,'C','D')<=formSek(a,'C','D'),'C+D '+minuten);
  if(minuten>=30)assert.ok(formSek(b,'C','D')<formSek(a,'C','D'),'C+D '+minuten);
  assert.equal(a.filter(x=>x.form=='regel').length,0);const r=b.filter(x=>x.form=='regel');assert.equal(r.length,1);
  assert.deepEqual(r[0].x,['regel',REGELN.sicherheit.id]);assert.equal(r[0].d,REGELN.sicherheit.text);assert.equal(b[0].form,'regel')}
 assert.equal(empfehlung(setze(START.modell,'training'),5,{jetzt:J})[0].form,'A');
 assert.equal(empfehlung(setze(START.modell,'uebung_sitzt'),5,{jetzt:J}).find(x=>x.form!='regel').form,'B');
 assert.deepEqual(empfehlung(setze(START.modell,'hinweis'),30,{jetzt:J}).map(x=>x.form),empfehlung(setze(START.modell,'uebung_sitzt'),30,{jetzt:J}).map(x=>x.form))});

test('Empfehlung: zwei Kuren teilen die Zeit, ohne C und D ohne Paare; ohne Fokus oder Zeit keine Schritte',()=>{
 const m={...START.modell,kuren:{...START.modell.kuren,taktik:{start:T+D,sp:'blitz',basis:{fehler:40,zuege:1600,partien:40},status:'training'}}};
 for(const minuten of BUDGETS){const l=empfehlung(m,minuten,{jetzt:J}),s=summe(l.filter(x=>x.komp=='sicherheit')),t=summe(l.filter(x=>x.komp=='taktik'));
  assert.ok(s>0&&t>0,'beide '+minuten);assert.ok(Math.abs(s-t)<=2,'gleich verteilt '+minuten);assert.equal(l[0].komp,'sicherheit');
  assert.ok(!l.some(x=>x.komp=='taktik'&&['C','D'].includes(x.form)));assert.ok(summe(planMit(minuten,l).items)<=minuten*60)}
 for(const minuten of BUDGETS){assert.deepEqual(empfehlung(neuesModell(),minuten,{jetzt:J}),[]);assert.deepEqual(empfehlung(setze(START.modell,'behoben'),minuten,{jetzt:J}),[])}
 const neu=empfehlung(neuesModell(),30,{daten:BASIS,jetzt:T});assert.ok(neu.length&&neu.every(x=>x.komp=='sicherheit'&&x.status==null&&x.form!='regel'),'Kandidat aus den Partien ohne Kur');
 assert.deepEqual(empfehlung(START.modell,1,{jetzt:J}),[]);assert.deepEqual(empfehlung(START.modell,0,{jetzt:J}),[]);
 assert.equal(planMit(15,[]).items.filter(i=>i.art=='plan').length,0)});
test('B6: kurze Schritttitel ohne doppelten Doppelpunkt, Kennungen bleiben',async()=>{const {KOMPETENZEN}=await import('../kompetenz.js');
 const l=empfehlung(setze(START.modell,'training'),60,{jetzt:T}),t=Object.fromEntries(l.map(x=>[x.id,x.t]));
 assert.equal(t['k|sicherheit|D'],'Kontrolle: Kontrast');assert.equal(t['k|sicherheit|C'],'Kontrolle: Neue Stellungen');
 assert.ok(l.every(x=>/^k\|sicherheit\|(regel|[A-E])$/.test(x.id)),'Kennungen der Schritte unverändert');
 for(const k of KOMPETENZEN)for(const f of FORMEN){const s=`${k.kurz}: ${f.name}`;assert.ok(s.length<=28,s);assert.equal(s.split(':').length,2,s)}
 const app=(await import('node:fs')).readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.match(app,/e\.typ=='plan'\?\(e\.komp\?e\.t:'Dein Plan: '\+e\.t\)/,'Kurschritte in Heute ohne „Dein Plan:“')});
