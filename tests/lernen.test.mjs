import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';
import {kat,book,puzzles,human,LESSONS,ENDSPIELE,Ln,rng,T0} from './lernen-daten.mjs';
const DAY=Ln.DAY,M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const frisch=()=>Ln.neuerStand();
const speicher=()=>{const m={};return{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v},m}};

test('Zugkarten: jeder Schülerzug jeder Lektion (auch zweite Runden) hat eine Karte mit Ziel',()=>{
 let n=0;for(const L of LESSONS)for(const P of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess;L.line.slice(0,P.at).forEach(x=>c.move(M(x)));
  for(const x of P.line){if(typeof x=='object'&&!Array.isArray(x)){const fen=c.fen(),s=c.move(x.m).san,k=kat.karten.get(Ln.zugId(fen,s));assert.ok(k,L.id+' '+s);assert.ok(k.ziel.some(z=>z.l==L.id),L.id);n++}else c.move(M(x))}}
 assert.ok(n>1200,'Schülerzüge '+n);assert.ok(kat.nach.zug.length<=n&&kat.nach.zug.length>900)});
test('Zugkarten: keine Duplikate (Stellung+Sollzug), Sollzug legal, Vorspiel stimmt',()=>{const s=new Set;
 for(const k of kat.nach.zug){const key=k.epd+'|'+k.soll;assert.ok(!s.has(key),key);s.add(key);const c=new Chess(k.fen);assert.equal(c.move(k.soll).san,k.soll);assert.equal(c.turn()==k.seite,false);
  if(k.vor){const d=new Chess(k.vor.fen);k.vor.zuege.forEach(z=>d.move(z));assert.equal(d.fen(),k.fen)}}});
test('Mehrdeutige Stellungen: andere Sollzüge werden genannt, Ziel steht im Text',()=>{const pos={};for(const k of kat.nach.zug)(pos[k.epd]??=[]).push(k);
 const mehr=Object.values(pos).filter(a=>a.length>1);assert.ok(mehr.length>=20,'mehrdeutige Stellungen '+mehr.length);
 for(const a of mehr)for(const k of a){assert.ok(k.mehrdeutig);assert.equal(k.andere.length,a.length-1);assert.ok(k.andere.every(o=>o.soll!=k.soll));assert.match(Ln.zielText(k),/Ziel:.*In anderen Lektionen/)}
 const k=mehr[0][0],o=k.andere[0];assert.equal(Ln.bewerte(k,k.soll).urteil,'richtig');assert.equal(Ln.bewerte(k,o.soll).urteil,'andereLinie');
 const e=kat.nach.zug.find(x=>!x.mehrdeutig);assert.doesNotMatch(Ln.zielText(e),/anderen/)});
test('bewerte: richtig, ok (Alternative), falsch mit Widerlegung, Buchzug',()=>{const k=kat.nach.zug.find(x=>Object.keys(x.ok).length&&Object.keys(x.w).length&&!x.mehrdeutig);
 assert.equal(Ln.bewerte(k,Object.keys(k.ok)[0]).urteil,'ok');const w=Object.keys(k.w)[0];const r=Ln.bewerte(k,w);assert.equal(r.urteil,'falsch');assert.ok(r.text);
 const b=kat.nach.zug.find(x=>{const v=book[x.epd];return v&&!x.mehrdeutig&&!Object.keys(x.w).length&&Object.keys(v).some(s=>s!=x.soll&&!x.ok[s]&&Math.max(...Object.values(v).map(q=>q[0]))-v[s][0]<=45)});
 const s=Object.keys(book[b.epd]).find(s=>s!=b.soll&&!b.ok[s]&&Math.max(...Object.values(book[b.epd]).map(q=>q[0]))-book[b.epd][s][0]<=45);
 assert.equal(Ln.bewerte(b,s,{book}).urteil,'ok');assert.equal(Ln.bewerte(b,s).urteil,'falsch');
 const m=kat.nach.zug.find(x=>x.soll.endsWith('#'));if(m)assert.equal(Ln.bewerte(m,'Qa1#').urteil,'richtig')});
test('Taktikkarten: eine je Aufgabe, ohne Duplikate',()=>{assert.equal(kat.nach.taktik.length,puzzles.length);assert.equal(new Set(kat.nach.taktik.map(k=>k.pid)).size,puzzles.length)});
test('Sicher oder Falle: Fallen aus Aufgaben, sichere Gegenbeispiele aus Lösung, Buch und Partien',()=>{const z=kat.zaehle();
 assert.equal(z.falle,puzzles.length);assert.ok(z.sicherAusLoesung>1000&&z.sicherAusBuch>500&&z.sicherAusPartien>1000);
 assert.equal(new Set(kat.nach.sicher.map(k=>k.id)).size,kat.nach.sicher.length);const r=rng(5);
 for(let i=0;i<400;i++){const k=kat.nach.sicher[Math.floor(r()*kat.nach.sicher.length)];Ln.stellung(k);const c=new Chess(k.fen);assert.equal(c.turn(),k.seite);const m=c.move(k.san);assert.ok(m);
  if(k.urteil=='falle')assert.ok(k.widerSan,'Widerlegung');else assert.equal(k.widerSan,undefined);
  if(k.quelle=='buch'||k.quelle=='partien')assert.ok(k.verlust<=30,'kleiner Verlust')}
 const f=kat.nach.sicher.find(k=>k.urteil=='falle'),p=puzzles.find(x=>'s|f|'+x[0]==f.id);assert.equal(f.uci,p[2].split(' ')[0])});
test('Sicher: Falle und Sicher halten sich beim Ziehen die Waage',()=>{const s=frisch(),pl=Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(2)}),u=pl.items.filter(x=>x.typ=='sicher').map(x=>kat.karten.get(x.id));
 assert.ok(u.length>=6);const f=u.filter(k=>k.urteil=='falle').length;assert.ok(Math.abs(f-(u.length-f))<=1,f+' von '+u.length)});
test('Endspielkarten und Fehlerkarten',()=>{assert.equal(kat.nach.endspiel.length,ENDSPIELE.length);const k=Ln.fehlerKarte('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','e4');assert.equal(k.id,'f|rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -')});

test('Zeitplan: richtig wächst, Fehler fällt zurück und kommt morgen wieder',()=>{const s=frisch(),k=kat.nach.zug[0];let t=T0,iv=[];
 for(let i=0;i<5;i++){const a=Ln.antwort(s,k,{ok:true,sek:5,jetzt:t});iv.push(a.faellig-Ln.tag(t));t=(Ln.tag(t)+(a.faellig-Ln.tag(t)))*DAY+T0%DAY+3*36e5;t=new Date(2026,11,24+Math.round((t-T0)/DAY),9).getTime()}
 for(let i=1;i<iv.length;i++)assert.ok(iv[i]>iv[i-1],iv.join());assert.ok(iv.at(-1)>=30,iv.join());
 const sBefore=s.karten[k.id].s,a=Ln.antwort(s,k,{ok:false,sek:9,jetzt:t});assert.equal(a.note,1);assert.ok(a.sofort&&a.ende);assert.equal(a.faellig,Ln.tag(t)+1);assert.ok(s.karten[k.id].s<sBefore)});
test('Note: langsam = schwer, sehr schnell = leicht, Tipp = schwer',()=>{const s=frisch();assert.equal(Ln.note(s,'zug',{ok:true,sek:12}),2);assert.equal(Ln.note(s,'zug',{ok:true,sek:1}),4);assert.equal(Ln.note(s,'zug',{ok:true,sek:5}),3);assert.equal(Ln.note(s,'zug',{ok:true,sek:3,tipp:true}),2);assert.equal(Ln.note(s,'zug',{ok:false}),1);assert.equal(Ln.note(s,'taktik',{ok:true,sek:100}),2)});
test('Specht-Stapel: Verpatztes kommt nach 1, 3, 7, 21, 60 Tagen, Fehlerfreies nie',()=>{const s=frisch(),k=kat.nach.taktik[10],gut=kat.nach.taktik[11];let d=0;const at=()=>T0+d*DAY;
 assert.equal(Ln.antwort(s,gut,{ok:true,sek:10,jetzt:at()}).faellig,null);assert.ok(!s.karten[gut.id]);assert.ok(s.g.includes(gut.id));
 let a=Ln.antwort(s,k,{ok:false,sek:50,jetzt:at()});const got=[a.faellig-Ln.tag(at())];
 for(let i=0;i<4;i++){d+=got.at(-1);a=Ln.antwort(s,k,{ok:true,sek:10,jetzt:at()});got.push(a.faellig-Ln.tag(at()))}assert.deepEqual(got,[1,3,7,21,60]);
 d+=60;Ln.antwort(s,k,{ok:true,sek:10,jetzt:at()});assert.ok(s.karten[k.id].fertig);
 const k2=kat.nach.taktik[12];Ln.antwort(s,k2,{ok:false,sek:50,jetzt:at()});d+=1;Ln.antwort(s,k2,{ok:true,sek:5,jetzt:at()});d+=3;Ln.antwort(s,k2,{ok:false,sek:50,jetzt:at()});assert.equal(s.karten[k2.id].f,Ln.tag(at())+1);assert.equal(s.karten[k2.id].st,0);
 const b=Ln.bericht(s,at());assert.ok(b.specht.wiedersehen>=4&&b.specht.quote>0&&b.specht.quote<1)});
test('Lektion fertig: Karten bekommen Zeitplan, Fehlerkarten kommen früher',()=>{const s=frisch(),L=LESSONS[0],ks=kat.lek.get(L.id);const bad=ks[2].id;
 assert.equal(Ln.lektionFertig(s,kat,L.id,{fehler:[bad],jetzt:T0}),ks.length);assert.ok(s.lek[L.id]);assert.equal(Object.keys(s.karten).length,ks.length);
 assert.equal(s.karten[bad].f,Ln.tag(T0)+1);assert.ok(s.karten[ks[0].id].f>=Ln.tag(T0)+1)});

test('Planer: Fälliges zuerst, Neues nur bei wenig Fälligem, Einheit bleibt in der Zeit',()=>{const s=frisch(),t=Ln.tag(T0);
 let p=Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(1)});assert.ok(p.neuErlaubt);assert.equal(p.items[0].typ,'blitz');assert.ok(p.items.some(x=>x.typ=='lektion'));
 assert.ok(p.minuten<=15,p.minuten+' min');
 for(const k of kat.nach.zug.slice(0,300))s.karten[k.id]={typ:'zug',s:3,d:5,f:t-1,l:t-4,n:2,x:0};
 p=Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(1)});assert.equal(p.neuErlaubt,false);assert.ok(!p.items.some(x=>x.typ=='lektion'));assert.ok(p.minuten<=15&&p.faellig.zurueck>0);assert.match(p.text,/weitere warten/);
 const art=p.items.map(x=>x.art);assert.ok(art.indexOf('faellig')<art.indexOf('uebung')||!art.includes('uebung'));
 const z=p.items.filter(x=>x.typ=='zug');assert.ok(z.length>20);
 const eng=Ln.plane(s,kat,{minuten:5,jetzt:T0,rng:rng(1)});assert.equal(eng.items[0].typ,'zug');assert.ok(eng.minuten<=5)});
test('Planer: Interleaving mischt Eröffnungen und Farben',()=>{const s=frisch(),t=Ln.tag(T0),r=rng(3);
 const ks=kat.nach.zug.filter(()=>r()<.25);for(const k of ks)s.karten[k.id]={typ:'zug',s:3,d:5,f:t,l:t-3,n:2,x:0};
 const p=Ln.plane(s,kat,{minuten:30,jetzt:T0,rng:rng(4)}),z=p.items.filter(x=>x.typ=='zug'&&x.art=='faellig');assert.ok(z.length>40);
 const rate=a=>a.slice(1).filter((x,i)=>x.gruppe==a[i].gruppe).length/(a.length-1),roh=[...z].sort((a,b)=>a.gruppe<b.gruppe?-1:a.gruppe>b.gruppe?1:0);
 assert.ok(rate(z)<.35&&rate(z)<rate(roh)*.8,rate(z)+' gegen '+rate(roh));
 const f=z.slice(1).filter((x,i)=>x.seite==z[i].seite).length/(z.length-1);assert.ok(f<.75,'Farbwechsel '+f)});
test('Planer: Repertoire-Fokus filtert Zugkarten und neue Lektionen',()=>{const s=frisch(),t=Ln.tag(T0);for(const k of kat.nach.zug)s.karten[k.id]={typ:'zug',s:3,d:5,f:t,l:t-3,n:2,x:0};
 const p=Ln.plane(s,kat,{minuten:60,jetzt:T0,rng:rng(1),fokus:Ln.FOKUS_BENJAMIN});for(const x of p.items.filter(x=>x.typ=='zug'))assert.ok(Ln.imFokus(x.gruppe,Ln.FOKUS_BENJAMIN),x.gruppe);
 const q=Ln.plane(frisch(),kat,{minuten:30,jetzt:T0,rng:rng(1),fokus:Ln.FOKUS_BENJAMIN});const L=q.items.filter(x=>x.typ=='lektion');assert.ok(L.length>=1);for(const x of L)assert.ok(Ln.imFokus(x.gruppe,Ln.FOKUS_BENJAMIN),x.gruppe);
 assert.ok(Ln.imFokus('Sizilianisch: Drachen (Schwarz)',Ln.FOKUS_BENJAMIN));assert.ok(!Ln.imFokus('Gegen Sizilianisch (Weiß)',Ln.FOKUS_BENJAMIN));assert.ok(!Ln.imFokus('Spanisch (Weiß)',Ln.FOKUS_BENJAMIN))});
test('Planer: schlechte Behaltensquote stoppt Neues, viele Einsteller erhöhen Sicher-Anteil',()=>{const s=frisch(),k=kat.nach.zug[0];
 for(let i=0;i<40;i++)Ln.antwort(s,k,{ok:i%3==0,sek:5,jetzt:T0+i});assert.ok(s.neuStopp);assert.equal(Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(1)}).neuErlaubt,false);
 for(let i=0;i<150;i++)Ln.antwort(s,k,{ok:true,sek:5,jetzt:T0+100+i});assert.ok(!s.neuStopp);
 const a=frisch(),b=frisch();for(let i=0;i<5;i++)b.pt.push({einst:3,zuege:30});const n=x=>Ln.plane(x,kat,{minuten:15,jetzt:T0,rng:rng(1)}).items.filter(i=>i.typ=='sicher').length;assert.ok(n(b)>n(a))});
test('Dauer: Messwerte ersetzen allmählich den Startwert',()=>{const s=frisch();assert.equal(Ln.dauer(s,'zug'),10);for(let i=0;i<100;i++)Ln.antwort(s,kat.nach.zug[1],{ok:true,sek:4,jetzt:T0+i});assert.ok(Ln.dauer(s,'zug')<4.5)});
test('Sitzung: Fehlzug wird einmal am Ende wiederholt',()=>{const s=frisch(),pl={items:kat.nach.zug.slice(0,3).map(k=>({id:k.id,typ:'zug',seite:k.seite,sek:10}))},se=Ln.sitzung(s,kat,pl,{jetzt:()=>T0});
 const got=[];let it;while((it=se.weiter())){const bad=got.length==1;got.push(it.id);const a=se.antwort(it,{ok:!bad||it.nochmal,sek:4});if(bad)assert.ok(a.sofort&&a.ende)}
 assert.equal(got.length,4);assert.equal(got[3],got[1])});

test('Musterblitz: 10 leichte Aufgaben, Limit sinkt erst ab 90 %, Tempozahl bewegt sich',()=>{const s=frisch();s.r=1600;const r1=Ln.blitzRunde(s,kat,{rng:rng(1)});
 assert.equal(r1.n,10);assert.equal(r1.limit,10);assert.ok(r1.aufgaben.every(k=>k.rating>=r1.zahl-1e3&&k.rating<=1100+1e3));assert.ok(r1.aufgaben.every(k=>k.rating<1600-200),'leichter als Taktikzahl');assert.equal(new Set(r1.aufgaben.map(k=>k.id)).size,10);
 const gut=(r,n,sek=5)=>r.aufgaben.map((k,i)=>({id:k.id,ok:i<n,sek}));
 let e=Ln.blitzErgebnis(s,r1,gut(r1,8),{jetzt:T0});assert.equal(e.limitNeu,10);assert.match(e.text,/Erst ab 90/);
 const r2=Ln.blitzRunde(s,kat,{rng:rng(2)});assert.ok(!r2.aufgaben.some(k=>r1.aufgaben.includes(k)),'keine Wiederholung');const z0=s.tempo.z;
 e=Ln.blitzErgebnis(s,r2,gut(r2,9),{jetzt:T0});assert.equal(e.limitNeu,7);assert.ok(s.tempo.z>z0);assert.equal(e.medianSek,5);
 const r3=Ln.blitzRunde(s,kat,{rng:rng(3)});assert.equal(r3.limit,7);e=Ln.blitzErgebnis(s,r3,r3.aufgaben.map(k=>({id:k.id,ok:true,sek:8})),{jetzt:T0});assert.equal(e.treffer,0,'zu spät zählt falsch');assert.equal(e.limitNeu,10);
 assert.ok(Object.keys(s.karten).length>=10,'Verpatztes im Specht-Stapel');assert.equal(Ln.tempoZahl(s).runden,3)});

test('Ernstfall-Uhr: Zuschlag, keine Zeit vor dem ersten Zug, Zeitverlust',()=>{const u=Ln.neueUhr('5+3');assert.deepEqual(Ln.uhrNamen,['3+2','5+3','10+5','15+10']);let t=1e6;Ln.uhrStart(u,t);
 let r=Ln.uhrZug(u,t+9000);assert.equal(r.sek,0);assert.equal(r.rest,300);r=Ln.uhrZug(u,t+12000);assert.equal(r.farbe,'b');assert.equal(r.rest,300);
 r=Ln.uhrZug(u,t+22000);assert.equal(r.farbe,'w');assert.equal(r.sek,10);assert.equal(r.rest,300-10+3);
 const s=Ln.uhrStand(u,t+22000+20000);assert.equal(Math.round(s.b),280);assert.equal(s.verloren,null);
 const v=Ln.uhrStand(u,t+22000+400000);assert.equal(v.verloren,'b');assert.equal(Ln.uhrZug(u,t+22000+400000).verloren,true)});
const partie=()=>{const zuege=[];for(let i=0;i<50;i++){const w=i%2==0;zuege.push({san:'a'+i,farbe:w?'w':'b',fen:'fen'+i,sek:w?(i==10?2:8):5,rest:300-i*4,verlust:w?(i==10?450:i==30?250:i==40?800:20):0,cpVor:i==40?-400:0})}return{seite:'w',uhr:'5+3',ergebnis:'0-1',zuege}};
test('Ernstfall-Auswertung: Einsteller, Schnellschüsse, Zeit bis Zug 20, Fehlerkarten',()=>{const a=Ln.auswerten(partie());assert.equal(a.zuege,25);assert.equal(a.einsteller,2,'Fehler bei schon verlorener Stellung zählt nicht');assert.equal(a.schnellschuesse,1);assert.equal(a.z20,Math.round(19*8+2));assert.equal(a.fehler[0].san,'a10');assert.equal(a.fehler.length,2);
 const s=frisch(),x=Ln.ernstfallAbschluss(s,partie(),{jetzt:T0});assert.equal(x.karten.length,2);assert.equal(s.karten[x.karten[0].id].f,Ln.tag(T0));assert.equal(s.pt.length,1);
 assert.equal(Ln.einstellerProPartie(s).pro,2);assert.equal(Ln.zeitBisZug20(s).sek,154);const q=Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(1)});assert.equal(q.items.filter(i=>i.typ=='fehler').length,2)});

test('Messgrößen: Trefferquote je Typ über ein Zeitfenster, Behaltensquote',()=>{const s=frisch();for(let d=0;d<40;d++)for(let i=0;i<4;i++)Ln.antwort(s,kat.nach.zug[i],{ok:(d+i)%4!=0,sek:6,jetzt:T0-d*DAY});
 const q=Ln.trefferquote(s,{typ:'zug',tage:30,jetzt:T0});assert.equal(q.n,120);assert.ok(q.quote>.7&&q.quote<.8);assert.equal(Ln.trefferquote(s,{typ:'sicher',jetzt:T0}).quote,null);assert.ok(Ln.behaltensquote(s).n==100);assert.ok(Ln.bericht(s,T0).quote.zug.n>0)});
test('Protokoll bleibt klein und überlebt Speichern/Laden',()=>{const s=frisch(),st=speicher();for(let i=0;i<5000;i++)Ln.antwort(s,kat.nach.zug[i%50],{ok:i%5!=0,sek:5.55,jetzt:T0+i*1000});
 Ln.speichern(s,st);const j=st.m[Ln.KEY];assert.ok(j.length<250e3,'Größe '+j.length);const b=Ln.laden(st);assert.equal(b.log.length,Ln.P.logMax);assert.deepEqual(b.karten,s.karten);assert.equal(Ln.laden({getItem:()=>'kaputt'}),null)});

test('Migration: Lektionsstufen, Fehler, gesehene Aufgaben, Themen verlustfrei',()=>{const a=LESSONS[0],b=LESSONS[1],f=T0+3*DAY;
 const S={r:1710,les:{[a.id]:{n:3,lvl:3,next:f,err:0},[b.id]:{n:1,lvl:1,next:T0-2*DAY,err:2},'e-dame':{n:2,lvl:2,next:T0+DAY},'unbekannt':{n:1,lvl:1,next:T0}},
  mist:[{fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',san:'d4',next:T0-DAY,lvl:1},{fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',san:'a3',next:T0,lvl:5}],
  seen:['abc','def'],th:{fork:[3,5],pin:[1,2]},ju:[7,10],gb:[[T0-5*DAY,2,30],[T0-DAY,0,22]]};
 const st=Ln.migriere(S,kat,{jetzt:T0}),t=Ln.tag(T0);
 for(const k of kat.lek.get(a.id)){const c=st.karten[k.id];assert.ok(c,k.id);assert.ok(c.f>=t+3||kat.lek.get(b.id).includes(k));assert.equal(c.typ,'zug')}
 assert.ok(kat.lek.get(b.id).every(k=>st.karten[k.id].f<t));assert.ok(!kat.lek.get(LESSONS[5].id).some(k=>st.karten[k.id]&&!kat.lek.get(a.id).includes(k)&&!kat.lek.get(b.id).includes(k)),'ungelernte Lektion bleibt neu');
 assert.ok(st.lek[a.id]&&st.lek[b.id]&&!st.lek.unbekannt);assert.equal(st.karten['e|dame'].f,t+1);
 const f1=st.karten[Ln.fehlerKarte(S.mist[0].fen,'d4').id],f2=st.karten[Ln.fehlerKarte(S.mist[1].fen,'a3').id];assert.equal(f1.f,t-1);assert.equal(f1.san,'d4');assert.ok(f2.fertig);
 assert.deepEqual(st.g,['t|abc','t|def']);assert.deepEqual(st.th,S.th);assert.equal(st.r,1710);assert.deepEqual(st.alt.sicher,[7,10]);assert.equal(st.pt.length,2);assert.equal(Ln.einstellerProPartie(st).pro,1);
 const p=Ln.plane(st,kat,{minuten:15,jetzt:T0,rng:rng(1)});assert.ok(p.items.some(x=>x.id==f1.id||x.id==Ln.fehlerKarte(S.mist[0].fen,'d4').id),'fälliger Fehler im Plan');
 const s2=speicher(),x1=Ln.ladeOderMigriere(S,kat,{storage:s2,jetzt:T0}),x2=Ln.ladeOderMigriere({},kat,{storage:s2,jetzt:T0+1});assert.deepEqual(x1.karten,x2.karten);
 assert.deepEqual(Ln.migriere({},kat,{jetzt:T0}).karten,{})});
const fehlerStand=n=>{const s=frisch(),c=new Chess,fens=[];for(let i=0;i<n;i++){const m=c.moves();c.move(m[(i*7)%m.length]);if(c.isGameOver())c.reset();fens.push(c.fen())}
 fens.forEach((f,i)=>Ln.fehlerHinzu(s,f,'a3',{jetzt:T0}));return{s,fens}};
test('Planer: Fehlerkarten mit häufigem Denkfehler kommen zuerst, ohne Gewicht bleibt alles wie vorher',()=>{const{s,fens}=fehlerStand(40),schwer=new Set(fens.slice(0,20).map(f=>Ln.fehlerKarte(f,'a3').id));
 const nimm=o=>Ln.plane(s,kat,{minuten:5,jetzt:T0,rng:rng(3),blitz:false,...o}).items.filter(x=>x.typ=='fehler').map(x=>x.id);
 const ohne=nimm({}),mit=nimm({fehlerGewicht:fen=>schwer.has(Ln.fehlerKarte(fen,'a3').id)?1:0});
 assert.ok(mit.length>=3&&mit.length<40);assert.ok(mit.every(id=>schwer.has(id)),'nur Schwere zuerst');assert.ok(ohne.length&&ohne.some(id=>!schwer.has(id)));
 assert.deepEqual(nimm({}),ohne)});
test('Planer: häufigster Denkfehler „Drohung nicht geprüft“ gibt mehr Fallen-Karten bei Sicher oder Falle?',()=>{const anteil=o=>{let f=0,n=0;for(let sd=1;sd<=12;sd++){const u=Ln.plane(frisch(),kat,{minuten:30,jetzt:T0,rng:rng(sd),...o}).items.filter(x=>x.typ=='sicher').map(x=>kat.karten.get(x.id));f+=u.filter(k=>k.urteil=='falle').length;n+=u.length}return f/n};
 const a=anteil({}),b=anteil({haeufigsterDenkfehler:'Drohung nicht geprüft'}),c=anteil({haeufigsterDenkfehler:'Endspieltechnik'});
 assert.ok(Math.abs(a-.5)<.03,'Normal '+a);assert.ok(b>a+.08&&b<.8,'mehr Fallen '+b);assert.ok(Math.abs(c-a)<.001,'anderer Denkfehler ändert nichts');assert.ok(Ln.FALLE_BEZUG.has('Drohung nicht geprüft'))});

test('Persönlicher Plan im Planer: Schritte kommen vor allem anderen und zählen zur Zeit',()=>{const s=frisch(),sch=[{id:'p|a',t:'Mattprüfung',x:['matt','dame',3],sek:120},{id:'p|b',t:'Dein Fehler',x:['fehler','',3],sek:90}];
 const o=Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(5)}),m=Ln.plane(s,kat,{minuten:15,jetzt:T0,rng:rng(5),schritte:sch});
 assert.equal(m.items[0].typ,'blitz');assert.deepEqual(m.items.slice(1,3).map(x=>x.id),['p|a','p|b']);assert.ok(m.items.slice(1,3).every(x=>x.typ=='plan'&&x.art=='plan'&&x.x));
 assert.ok(m.minuten<=15.2,'Plan bleibt im Budget '+m.minuten);assert.ok(m.items.filter(x=>x.art=='uebung').length<=o.items.filter(x=>x.art=='uebung').length);
 const sit=Ln.sitzung(s,kat,m);assert.equal(sit.weiter().typ,'blitz');assert.equal(sit.weiter().id,'p|a');assert.equal(sit.antwort({id:'p|a',typ:'plan'},{ok:true,sek:5}),null)});
test('Fehlerkarten aus eigenen Partien tragen die Fehlerart, die Folge richtiger Antworten zählt',()=>{const st=Ln.neuerStand(),fen='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
 const k=Ln.fehlerHinzu(st,fen,'Nc3',{art:'drohung',jetzt:T0});assert.equal(st.karten[k.id].art,'drohung');assert.equal(Ln.karteAus(kat,st,k.id).art,'drohung');assert.ok(!Ln.fehlerHinzu(st,fen,'Nc3',{art:'einsteller',jetzt:T0}).neu);assert.equal(st.karten[k.id].art,'drohung');
 Ln.antwort(st,Ln.karteAus(kat,st,k.id),{ok:true,sek:5,jetzt:T0});Ln.antwort(st,Ln.karteAus(kat,st,k.id),{ok:true,sek:5,jetzt:T0+DAY*2});assert.equal(st.karten[k.id].run,2);
 Ln.antwort(st,Ln.karteAus(kat,st,k.id),{ok:false,sek:5,jetzt:T0+DAY*5});assert.equal(st.karten[k.id].run,0)});
test('Stufe einer Lektion und eines Endspiels für Schritte des persönlichen Plans',()=>{const st=Ln.neuerStand(),L=LESSONS[0];assert.equal(Ln.stufe(st,kat,L.id),0);assert.equal(Ln.stufe(st,kat,'e|'+ENDSPIELE[0].id),0);
 Ln.lektionFertig(st,kat,L.id,{fehler:[],jetzt:T0});const a=Ln.stufe(st,kat,L.id);assert.ok(a>=1&&a<=3,'Stufe '+a);for(const k of kat.lek.get(L.id))st.karten[k.id].s=40;assert.equal(Ln.stufe(st,kat,L.id),5);
 st.karten['e|'+ENDSPIELE[0].id]={typ:'endspiel',s:8};assert.equal(Ln.stufe(st,kat,'e|'+ENDSPIELE[0].id),3)});
