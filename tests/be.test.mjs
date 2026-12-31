// Spur BE: Einbau von Blickschule und Begleiter (docs/vision-2500/PLAN.md, Abschnitt 13.3). Liest nur die Dateien des
// Repositorys; Zufall nur mit festem Startwert.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Bs from '../blickschule.js';
import * as Ln from '../lernen.js';
const root=new URL('../',import.meta.url),datei=f=>fs.readFileSync(new URL(f,root),'utf8'),J=f=>JSON.parse(datei(f));
const AUF=J('blickschule.json').a,W=J('blickschule-wert.json').w;
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// BE.32: Schritte der Folge nennen, wer zieht („Dein Zug:“, „Dein Gegner:“); die Tests vor BE.32 prüfen Inhalt und Reihenfolge ohne diesen Vorsatz (eigener Test bei BE.32)
const ohneWer=t=>typeof t=='string'?t.replace(/^(?:Dein Zug|Dein Gegner): /,''):t;
const best=A=>Object.entries(A.wert.z).sort((a,b)=>b[1][0]-a[1][0])[0][0];
// richtige Antworten je Schritt, so wie die App sie vom Brett liest (Felder, UCI, NICHTS, 'schach')
const richtig=A=>{const S=A.schritte;return{1:S[1].felder,2:S[2].schach?'schach':S[2].droht?S[2].zuege[0]:Bs.NICHTS,3:S[3].chance?S[3].chance.uci:Bs.NICHTS,4:{zug:best(A),antwort:Bs.NICHTS}}};

test('BE.1: Schritt in „Heute“ hinter dem letzten Kurschritt für drohung oder sicherheit, Zeit aus deren Formen',()=>{
 const k=(komp,form,sek=240)=>({id:`k|${komp}|${form}`,komp,form,sek,x:['kur',komp,form]});
 const vor=[k('drohung','A'),k('sicherheit','regel',30),k('sicherheit','B',150),k('taktik','A')],l=Ln.blickSchritt(vor);
 assert.deepEqual(l.map(s=>s.id),['k|drohung|A','k|sicherheit|regel','k|sicherheit|B','k|blick','k|taktik|A']);
 const b=l[3];assert.deepEqual(b.x,['blick']);assert.equal(b.sek,Ln.BLICK.SEK);assert.equal(b.komp,'sicherheit');assert.equal(b.t,'Blickschule');
 assert.equal(b.art,undefined,'kein art und kein typ: plane() setzt typ plan, der im Übungskanal nie zählt');
 assert.deepEqual(l.map(s=>s.sek),[60,30,150,180,240],'zuerst die längste Form, jede behält ihre Mindestzeit; Regel und andere Kompetenzen bleiben');
 assert.deepEqual(vor.map(s=>s.sek),[240,30,150,240],'Eingabe bleibt unverändert');
 const ohne=[k('taktik','A'),k('endspiel','B')];assert.equal(Ln.blickSchritt(ohne),ohne,'ohne drohung und sicherheit kein Schritt');
 assert.deepEqual(Ln.blickSchritt([]),[]);assert.equal(Ln.blickSchritt([k('drohung','A')],{fertig:true}).length,1,'alle Stufen bestanden: kein Schritt');
 assert.equal(Ln.blickSchritt([k('drohung','A',100)]).length,1,'unter einer Minute frei: kein Schritt');
 assert.deepEqual(Ln.BLICK.KOMP,[...new Set(Object.values(Bs.SCHRITT_KOMPETENZ))],'dieselben Kompetenzen wie die Schritte der Blickschule')});

test('BE.1: Die Kur samt Blickschule bleibt in ihrem Anteil der Einheit, der Schritt läuft durch plane()',async()=>{const {kat}=await import('./lernen-daten.mjs'),{EMPF}=await import('../transfer.js');
 for(const min of [5,15,30])for(const komp of ['drohung','sicherheit']){const kur=Math.floor(min*60*EMPF.ANTEIL),a=Math.floor((kur-EMPF.REGEL_SEK)*.6),
   s=[{id:`k|${komp}|regel`,komp,form:'regel',sek:EMPF.REGEL_SEK,x:['regel','r']},{id:`k|${komp}|A`,komp,form:'A',sek:a,x:['kur',komp,'A']},{id:`k|${komp}|B`,komp,form:'B',sek:kur-EMPF.REGEL_SEK-a,x:['kur',komp,'B']}].filter(x=>x.form=='regel'||x.sek>=EMPF.MIN_SEK);
  const l=Ln.blickSchritt(s),sum=x=>x.reduce((a,y)=>a+y.sek,0),b=l.find(x=>x.id=='k|blick');
  assert.equal(sum(l),sum(s),`${min} min: gleiche Kurzeit`);assert.ok(sum(l)<=min*60*EMPF.ANTEIL);assert.ok(l.every(x=>x.form=='regel'||x.sek>=EMPF.MIN_SEK),`${min} min: jede Form behält ihre Mindestzeit`);
  if(min>=15)assert.ok(b,`${min} min: Blickschule im Plan`);
  if(b){const p=Ln.plane(Ln.neuerStand(),kat,{minuten:min,rng:zufall(3),schritte:l}),i=p.items.find(x=>x.id=='k|blick');assert.equal(i.typ,'plan');assert.deepEqual(i.x,['blick']);assert.equal(i.sek,b.sek);
   assert.ok(p.items.filter(x=>x.typ=='plan').reduce((a,x)=>a+x.sek,0)<=min*60*EMPF.ANTEIL)}}});

test('BE.1: Rückmeldung zum eigenen Zug (Schritt 4, Form F): jeder Satz stimmt auf dem Brett, Matt nur bei Matt',()=>{let n=0,still=0;
 for(const a of AUF){const A=Bs.aufgabe(a,W[a.id]),ch=A.schritte[3].chance;
  for(const [u,v] of Object.entries(A.wert.z)){const R=Ln.blickRueck(A,u),k=Bs.kontrolle(A.fen,A.wert,u);assert.ok(R,`${a.id} ${u}`);assert.equal(R.fehler,k.fehler);
   for(const [b,p,f] of R.saetze){Bs.satz(b,p,f);n++}const bs=R.saetze.map(z=>z[0]);
   if(!R.fehler){assert.deepEqual(bs.length,1);assert.ok(['sicher','sicher_nichts'].includes(bs[0]));continue}
   assert.ok(!bs.includes('sicher')&&!bs.includes('sicher_nichts'),'ein Fehler ist nie sicher');
   if(bs.includes('verlust_matt'))assert.ok(v[0]<=-Bs.K.MATT_CP,`${a.id} ${u}: Matt nur, wenn der Zug ins Matt führt`);
   for(const z of R.saetze)if(z[0]=='verlust')assert.ok(z[1].n>=Bs.K.FEHLER_CP/100&&z[1].n<Bs.K.MATT_CP/100,`${a.id} ${u}: ${z[1].n} Bauern`);
   if(ch&&u!=ch.uci){assert.equal(R.zeig,ch.uci,'verpasste Chance: die Chance zeigen');assert.ok(bs.includes('vorsprung')||bs.includes('vorsprung_matt'))}else assert.equal(R.zeig,best(A));
   if(R.antwort){assert.ok(k.antworten.some(x=>x.uci==R.antwort));const ref=ch?Object.values(A.wert.z).map(x=>x[0]).sort((x,y)=>y-x)[1]:Object.values(A.wert.z).map(x=>x[0]).sort((x,y)=>y-x)[0];assert.ok(ref-v[0]>=Bs.K.FEHLER_CP)}
   else{assert.ok(!bs.includes('antwort')&&!bs.includes('verlust'));still++}}}
 assert.ok(n>5000,`${n} Sätze`);assert.ok(still>0,'verpasste Chancen ohne weiteren Verlust zeigen keine Antwort');assert.equal(Ln.blickRueck(Bs.aufgabe(AUF[0],W[AUF[0].id]),'a1a1'),null)});

test('BE.1: Nur der erste Versuch je Aufgabe und Stufe wird gemerkt',()=>{const l=[];
 assert.equal(Ln.blickMerke(l,{id:'a',k:'drohung',s:1,richtig:false,schritte:{1:false}}),true);
 assert.equal(Ln.blickMerke(l,{id:'a',k:'drohung',s:1,richtig:true}),false,'Wiederholen zählt nicht');
 assert.equal(Ln.blickMerke(l,{id:'a',k:'drohung',s:2,richtig:true}),true,'andere Stufe zählt neu');assert.equal(Ln.blickMerke(l,null),false);
 assert.deepEqual(l,[{id:'a',k:'drohung',s:1,richtig:false},{id:'a',k:'drohung',s:2,richtig:true}],'kompakt: nur id, k, s, richtig');
 const json=JSON.parse(JSON.stringify(l));assert.deepEqual(Bs.stufe(json),Bs.stufe(l),'übersteht Speichern als JSON')});

test('BE.1: Auswahl ohne Wiederholung je Stufe, Klassen bleiben ausgeglichen',()=>{const r=zufall(7),l=[],seen=new Set;
 for(let i=0;i<AUF.length;i++){const a=Ln.blickWahl(AUF,l,1,{rng:r});assert.ok(!seen.has(a.id),'keine Aufgabe doppelt, solange neue da sind');seen.add(a.id);Ln.blickMerke(l,{id:a.id,k:a.k,s:1,richtig:true});
  if(i==29){const n=k=>l.filter(x=>x.k==k).length;for(const k of Bs.KLASSEN)assert.ok(n(k)>=4&&n(k)<=17,`nach 30 Aufgaben ${k}: ${n(k)}`)}}
 assert.equal(seen.size,90);assert.ok(Ln.blickWahl(AUF,l,1,{rng:r}),'danach Wiederholung');assert.equal(Ln.blickMerke(l,{...Ln.blickWahl(AUF,l,1,{rng:r}),s:1,richtig:true}),false);
 assert.ok(!l.some(x=>x.s==2));const a=Ln.blickWahl(AUF,l,2,{rng:r});assert.ok(a&&AUF.includes(a),'Stufe 2 beginnt frisch');assert.equal(Ln.blickWahl([],[],1),null)});

test('BE.1: Folgen zum Zuschauen im Wechsel der Klassen, zuerst neue, dann die am längsten nicht gesehene',()=>{const F=Bs.FOLGEN,g=[];
 for(let i=0;i<12;i++){const id=Ln.blickFolge(F,g);assert.ok(!g.includes(id));g.push(id)}
 assert.deepEqual(g.slice(0,3),[F.drohung[0],F.chance[0],F.ruhig[0]]);assert.deepEqual(new Set(g),new Set(Object.values(F).flat()));
 assert.equal(Ln.blickFolge(F,g),g[0]);assert.equal(Ln.blickFolge(F,[...g.slice(1),g[0]]),g[1])});

test('BE.1: Alle 90 Aufgaben laufen durch alle drei Formen, wie die App sie stellt',()=>{
 for(const a of AUF){const A=Bs.aufgabe(a,W[a.id]),R=richtig(A),F=Bs.folge(a,W[a.id]);
  for(const n of [1,2,3]){const w=Bs.werte(A,n,R[n]);assert.ok(w?.richtig,`${a.id} Schritt ${n}`)}
  assert.ok(Bs.werte(A,4,R[4])?.richtig,`${a.id} Schritt 4`);
  // die App zeigt nach Schritt 1 bis 3 das erste Bild dieses Schritts aus der Folge, ohne die Frage
  for(const n of [1,2,3]){const b=F.bilder.find(b=>b.s==n);assert.ok(b,`${a.id} Bild ${n}`);assert.equal(b.saetze[0].b,'f'+n);assert.ok(b.saetze.length>1,`${a.id} Erklärung zu Schritt ${n}`)}
  for(const b of F.bilder)for(const p of b.pfeile)assert.match(p,/^[a-h][1-8][a-h][1-8][qbn]?r?$/,`${a.id}: Pfeil ${p} (die App liest ein r am Ende als rot)`);
  for(const s of [1,2]){const e=Bs.loese(A,s,R);assert.equal(e.richtig,true,`${a.id} Stufe ${s}`);assert.ok(Bs.kompetenzAntworten(e,1).every(x=>x.o==1&&Ln.BLICK.KOMP.includes(x.kp)))}
  const f=Bs.loese(A,3,{zug:best(A)},5);assert.equal(f.richtig,true);assert.equal(Bs.loese(A,3,{zug:best(A)},Bs.K.UHR_S+1).richtig,false,'zu langsam');
  // Schritt 4 und Form F: ein Fehler mit Widerlegung, die das Brett zeigt
  const k=Bs.kandidat(A);if(k){const c=Bs.kontrolle(A.fen,A.wert,k.uci);assert.ok(c.fehler&&c.antwort);const e=Bs.loese(A,3,{zug:k.uci},5);assert.equal(e.richtig,false);assert.ok(Bs.SCHRITTE[e.schritt-1].frage)}}});

test('BE.1: Wer richtig antwortet, steigt auf; alter Stand ohne Blickschule beginnt bei Stufe 1',()=>{const r=zufall(11),l=[];
 assert.deepEqual(Bs.stufe([]),{stufe:1,fertig:false});
 for(const s of [1,2,3]){for(let i=0;i<40;i++){const a=Ln.blickWahl(AUF,l,s,{rng:r}),A=Bs.aufgabe(a,W[a.id]);Ln.blickMerke(l,s<3?Bs.loese(A,s,richtig(A)):Bs.loese(A,3,{zug:best(A)},4))}
  assert.equal(Bs.stufe(l).stufe>s||Bs.stufe(l).fertig,true,`Stufe ${s} bestanden`)}
 assert.equal(Bs.stufe(l).fertig,true);assert.ok(JSON.stringify(l).length<20000,'Speicher bleibt klein')});

test('BE.1: Einbau in app.js, Offline in sw.js, alter Export bleibt gültig',()=>{const a=datei('app.js'),sw=datei('sw.js');
 assert.match(a,/import \* as Bs from '\.\/blickschule\.js'/);
 for(const f of ['blickschule.js','blickschule.json','blickschule-wert.json'])assert.ok(sw.includes(`'${f}'`),f);
 // jede benutzte Funktion und Konstante gibt es
 for(const n of new Set([...a.matchAll(/\bBs\.(\w+)/g)].map(m=>m[1])))assert.ok(n in Bs,'Bs.'+n);
 for(const n of new Set([...a.matchAll(/\bLn\.(blick\w*|BLICK)/g)].map(m=>m[1])))assert.ok(n in Ln,'Ln.'+n);
 assert.match(a,/if\(a=='blick'\)return bsRunde\(\);/,'tue() kennt den Schritt');
 assert.match(a,/Ln\.blickSchritt\(r\.schritte,\{fertig:bsStufe\(\)\.fertig\}\);KUR=l\.map\(s=>s\.id\)\.join\(\)/,'Schritt aus der Empfehlung, KUR merkt ihn');
 for(const f of ['Z','G','F'])assert.ok(a.includes(`['${f}',`),'Form '+f);
 assert.match(a,/bsStufe=\(\)=>Bs\.stufe\(S\.bs\|\|\[\]\)/,'ohne S.bs Stufe 1');
 // Import (#imp): nur Schlüssel, die es in S schon gibt, werden auf den Typ geprüft; bs ist eine Liste wie im Export
 const ty=x=>Array.isArray(x)?'a':x===null?'n':typeof x,S={r:1400,hist:[],bs:[{id:'x',k:'ruhig',s:1,richtig:true}]},alt={r:1300,hist:[]},neu={r:1300,hist:[],bs:[],bz:['bs-1']};
 const ok=o=>!Object.keys(o).some(k=>k in S&&ty(o[k])!=ty(S[k]));assert.ok(ok(alt)&&ok(neu));
 assert.match(a,/Object\.keys\(o\)\.some\(k=>k in S&&ty\(o\[k\]\)!=ty\(S\[k\]\)\)/,'Import prüft so wie hier')});

// BE.2: erfundene Partien und erfundene Stockfish-Linien, keine echten Daten
import {Chess} from '../chess.js';
const vorZug=(mv,n)=>{const c=new Chess();for(const s of mv.split(' ').slice(0,n))c.move(s);return c.fen()};
// Schwarz übersieht nach 3.Lc4 das Matt auf f7 und spielt 3…Sf6??
const SPIEL={id:'erf1',me:'b',mv:'e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#'},FEHL={fen:vorZug(SPIEL.mv,5),san:'Nf6',id:'erf1',zug:3,art:'drohung',at:0};
// Linien der Stellung nach 3.Lc4 (Schwarz am Zug): alle Züge, g6 und De7 halten, alles andere verliert gegen Dxf7#
const linien=fen=>{const c=new Chess(fen),gut={g7g6:[0,'c4b3'],d8e7:[-30,'g1f3'],d8f6:[-60,'g1f3']};
 return c.moves({verbose:true}).map(m=>{const u=m.from+m.to+(m.promotion||''),g=gut[u];return{cp:g?g[0]:-9990,pv:[u,g?g[1]:'h5f7']}}).sort((a,b)=>b.cp-a.cp)};
const FREI=[{cp:9990,pv:['h5f7']},{cp:250,pv:['c4f7']},{cp:60,pv:['h5e5']}],STILL=[{cp:40,pv:['d7d6']}];

test('BE.2: Aufgabe aus eigenem Fehler: Stellung vor dem letzten Gegnerzug, dieser Zug, keine Klasse',()=>{
 const a=Ln.fehlerAufgabe(FEHL,SPIEL);
 assert.deepEqual(a,{id:'bf:erf1:3',fen:vorZug(SPIEL.mv,4),zug:'Bc4',k:null,san:'Nf6'});
 // Weiß: 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5 Dg5 5.Sxf7?? Dxg2
 const W={id:'erf2',me:'w',mv:'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2'},e={fen:vorZug(W.mv,8),san:'Nxf7',id:'erf2',zug:5,art:'drohung'};
 assert.deepEqual(Ln.fehlerAufgabe(e,W),{id:'bf:erf2:5',fen:vorZug(W.mv,7),zug:'Qg5',k:null,san:'Nxf7'});
 assert.equal(Ln.fehlerAufgabe({...e,zug:undefined},W).id,'bf:erf2:8','ohne Zugnummer: Halbzug');
 assert.equal(Ln.fehlerAufgabe({fen:new Chess().fen(),san:'e4',id:'erf2',zug:1},W),null,'erster Zug der Partie: kein Gegnerzug');
 assert.equal(Ln.fehlerAufgabe({...e,fen:vorZug(W.mv,7)},W),null,'Stellung vor einem Zug des Gegners zählt nicht');
 assert.equal(Ln.fehlerAufgabe({...e,fen:vorZug('d4 d5',2)},W),null,'Stellung kommt in der Partie nicht vor');
 assert.equal(Ln.fehlerAufgabe(e,{...W,id:'andere'}),null,'falsche Partie');assert.equal(Ln.fehlerAufgabe(e,undefined),null,'Partie fehlt');
 assert.equal(Ln.fehlerAufgabe(e,{...W,mv:'e4 e5 Kf3'}),null,'kaputte Züge')});

test('BE.2: Wert aus Stockfish-Linien wie tools/blickschule.mjs (Freizug, Drohzüge, stille Drohung)',()=>{
 const r=linien(FEHL.fen),w=Ln.fehlerWert(r,FREI,STILL);
 assert.equal(w.e,0);assert.equal(w.fz,9990,'Freizug: Bewertung des besten Zugs minus Bewertung nach dem Passen');
 assert.deepEqual(w.dz,['h5f7','c4f7'],'Drohzüge ab DROHT_CP, bester zuerst; h5e5 kostet nur 60');
 assert.equal(w.st,40);assert.deepEqual(w.z.g7g6,[0,'c4b3']);assert.deepEqual(w.z.g8f6,[-9990,'h5f7']);
 assert.equal(Object.keys(w.z).length,r.length,'jeder Zug hat einen Wert');
 const s=Ln.fehlerWert([{cp:30,pv:['e1e2']}]);assert.deepEqual(s,{e:30,fz:null,dz:[],z:{e1e2:[30]}},'im Schach: kein Freizug');
 assert.equal(Ln.fehlerWert([]),null);assert.equal(Ln.fehlerWert(null),null);assert.equal(Ln.fehlerWert([{cp:0,pv:[]}]),null)});

test('BE.2: Eigener Fehler „Drohung übersehen“ läuft durch die geführte Routine',()=>{
 const a=Ln.fehlerAufgabe(FEHL,SPIEL),w=Ln.fehlerWert(linien(FEHL.fen),FREI,STILL),x=Ln.fehlerFuehrung(a,w);assert.ok(x);const {A,F}=x;
 assert.equal(A.fen,FEHL.fen,'die Routine prüft die Stellung, in der der Fehler fiel');assert.equal(A.k,null);assert.equal(A.ich,'b');
 for(const n of Bs.STUFEN[0].schritte)assert.ok(F.bilder.some(b=>b.s==n),`Erklärung zu Schritt ${n}`);
 assert.deepEqual(A.schritte[1].felder,['f7'],'Schritt 1: Lc4 greift f7 an');assert.equal(Bs.werte(A,1,['f7']).richtig,true);
 assert.equal(Bs.werte(A,2,'h5f7').richtig,true,'Schritt 2: die Drohung ist Dxf7');assert.equal(Bs.werte(A,2,Bs.NICHTS).richtig,false);
 assert.equal(Bs.werte(A,4,{zug:'g8f6',antwort:'h5f7'}).richtig,true,'Schritt 4: Sf6 widerlegt Dxf7');
 assert.equal(Bs.werte(A,4,{zug:'g8f6',antwort:Bs.NICHTS}).richtig,false);assert.equal(Bs.werte(A,4,{zug:'g7g6',antwort:Bs.NICHTS}).richtig,true);
 const k=Bs.kontrolle(A.fen,A.wert,a.san);assert.equal(k.fehler,true,'der Zug aus der Partie ist ein Fehler');
 const R=Ln.blickRueck(A,k.uci);for(const [b,p,f] of R.saetze)Bs.satz(b,p,f);assert.ok(R.saetze.some(z=>z[0]=='antwort_matt'));
 for(const s of [1,2]){const L=Bs.STUFEN[s-1].schritte,ant={1:A.schritte[1].felder,2:'h5f7',3:A.schritte[3].chance?.uci||Bs.NICHTS,4:{zug:'g7g6',antwort:Bs.NICHTS}};
  const e=Bs.loese(A,s,Object.fromEntries(L.map(n=>[n,ant[n]])));assert.equal(e.richtig,true,`Stufe ${s}`);assert.equal(e.id,'bf:erf1:3');
  const P=Bs.kompetenzAntworten(e,1);assert.ok(P.length&&P.every(p=>p.id.startsWith('bs:bf:')&&p.y=='blick'),'eigene ids, nie die einer Aufgabe aus blickschule.json')}
});

test('BE.2: Unpassende Stellungen kommen nicht in die Routine',()=>{const a=Ln.fehlerAufgabe(FEHL,SPIEL),r=linien(FEHL.fen);
 assert.equal(Ln.fehlerFuehrung(a,Ln.fehlerWert(r,[{cp:100,pv:['h5e5']}])),null,'Freizug unter DROHT_CP: Schritt 2 erwartete „nichts“');
 assert.equal(Ln.fehlerFuehrung(a,Ln.fehlerWert(r.filter(x=>x.pv[0]!='g8f6'),FREI)),null,'ein Zug ohne Wert: Schritt 4 lehnte ihn ab');
 const sanft=r.map(x=>x.pv[0]=='g8f6'?{cp:-30,pv:['g8f6','g1f3']}:x).sort((x,y)=>y.cp-x.cp);
 assert.equal(Ln.fehlerFuehrung(a,Ln.fehlerWert(sanft,FREI)),null,'Zug aus der Partie ist nach dieser Rechnung kein Fehler: die Rückmeldung hieße „sicher“');
 assert.ok(Ln.fehlerFuehrung({...a,san:undefined},Ln.fehlerWert(sanft,FREI)),'ohne Zug aus der Partie nur die übrigen Bedingungen');
 assert.equal(Ln.fehlerFuehrung(a,null),null);assert.equal(Ln.fehlerFuehrung(null,{}),null);
 assert.equal(Ln.fehlerFuehrung({...a,zug:'Kd3'},Ln.fehlerWert(r,FREI)),null,'Zug geht nicht: keine Routine')});

test('BE.2: Auswahl: nur drohung, zuerst ungesehen, sonst der am längsten nicht gesehene',()=>{
 const F=[{fen:'a',art:'drohung'},{fen:'b',art:'einsteller'},{fen:'c',art:'drohung'},{fen:'d',art:'gut'}];
 assert.equal(Ln.fehlerWahl(F,[]).fen,'a');assert.equal(Ln.fehlerWahl(F,['a']).fen,'c');assert.equal(Ln.fehlerWahl(F,['c','a']).fen,'c');
 assert.equal(Ln.fehlerWahl(F,['a','c']).fen,'a');assert.equal(Ln.fehlerWahl([{fen:'b',art:'einsteller'}],[]),null)});

// BE.3: Begleiter im Sparring und in der Partie gegen den Coach (begleiter.js, begleiter.json; nur lesen)
import * as Bm from '../baum.js';import * as Bg from '../begleiter.js';import {sprechfassung} from '../voice.js';
const RB=J('repertoire.json'),DB=J('begleiter.json'),BW=Bm.baum(RB,'weiss'),PW=Bm.positionen(BW),GB=Bg.begleiter(BW,DB);
const nach=sans=>{const c=new Chess();for(const s of sans)c.move(s);return c.fen()};
const bgOpt=o=>({darf:Bg.darf,gesagt:new Set,...o});
// alle Gegnerzüge der Region, auch Kanten ohne Ziel im Baum
const gegnerZuege=()=>{const o=[];for(const id of GB.region){const n=BW.K[id],p=PW.get(id);if(!p||p.ply%2!=1)continue;for(const k of n.g||[])o.push({sans:[...p.pfad,k.m],k})}return o};
test('BE.3: Nach jedem Gegnerzug mit Eintrag der richtige Eintrag, ohne Eintrag Schweigen, außerhalb des Baums x:1',()=>{let mit=0,ohne=0,aus=0;
 for(const {sans,k} of gegnerZuege()){const fen=nach(sans),r=sans.length<=Bg.KONST.BIS?DB.e[Bg.epd(fen)]:null,e=Bg.eintrag(GB,sans),b=Ln.begleitung(e,bgOpt());
  if(!r){assert.equal(e,null,sans.join(' '));assert.equal(b,null,'schweigt: '+sans.join(' '));ohne++;continue}
  mit++;assert.equal(e.zug,r.zug);assert.equal(e.gespielt,k.m);assert.equal(e.ausserhalb,!!r.x);assert.equal(b.ausserhalb,!!r.x);
  if(Bg.knotenZu(GB,fen)==null){assert.equal(r.x,1,'außerhalb des Baums ohne x: '+sans.join(' '));assert.ok(!k.n);assert.equal(r.id,undefined);aus++}
  else assert.equal(r.x,undefined,'im Baum mit x: '+sans.join(' '));
  const t=b.saetze,kind=x=>t.filter(s=>s.k==x),er=r.k?.[k.m]?.er||[];
  assert.equal(kind('zug').length,1);assert.ok(kind('zug')[0].t.includes(r.zug+'.'));if(r.x)assert.match(kind('zug')[0].t,/nicht in deinem Repertoire/);
  assert.equal(kind('erkennen').length,er.length?1:0);assert.equal(kind('droht').length,r.droht?1:0);if(r.droht)assert.ok(kind('droht')[0].t.includes('…'+r.droht.z[0]+'.'));
  assert.deepEqual(kind('gegnerplan').map(s=>s.t),r.gegnerplan?[r.gegnerplan]:[]);assert.deepEqual(kind('plan').map(s=>s.t),(r.plaene||[]).map(p=>p.t));
  const u=r.k?.[k.m]?.u;assert.equal(kind('ueblich').length,u&&u[0]!=k.m?1:0);
  // Anstoßen: nur erkennen, dann die Frage nach dem Zug; Still und Modi ohne Begleitung: nichts
  const a=Ln.begleitung(e,bgOpt({stufe:1})).saetze;assert.deepEqual(a.map(s=>s.k),[...(er.length?['erkennen']:[]),'frage']);assert.ok(!a.some(s=>s.t.includes(r.zug)));
  assert.equal(Ln.begleitung(e,bgOpt({stufe:2})),null);assert.equal(Ln.begleitung(e,bgOpt({modus:'ernst'})),null);
  // Sparring fragt selbst nach dem Zug: kein Zug und kein Plan vorweg
  assert.ok(!(Ln.begleitung(e,bgOpt({zug:false}))?.saetze||[]).some(s=>s.k=='zug'||s.k=='plan'));
  assert.deepEqual(Ln.begleitung(e,bgOpt({stufe:1,zug:false}))?.saetze.map(s=>s.k)??[],er.length?['erkennen']:[],'Sparring: keine zweite Frage')}
 assert.ok(mit>=100&&aus>=5,`${mit} mit Eintrag, ${aus} außerhalb`);
 for(const s of [['e4','e5'],['d4','d5'],['d4','Nf6','Bf4','c5','e3','Qb6','Nc3','Qxb2','Nb5','Qb4','c3','Qa5','a4','a6','Nd6','exd6','Bxd6']])assert.equal(Ln.begleitung(Bg.eintrag(GB,s),bgOpt()),null,s.join(' '))});
test('BE.3: Sätze zu den Bausteinen stimmen auf dem Brett; Gegnerplan und Pläne einmal je Partie',()=>{const N={Bauer:'p',Springer:'n',Läufer:'b',Turm:'r',Dame:'q',König:'k'};let n=0,o=0;
 for(const [x,r] of Object.entries(DB.e))for(const [san,{er}] of Object.entries(r.k||{}))for(const b of er||[]){const t=Ln.bgBaustein(x+' 0 1',b),c=new Chess(x+' 0 1');n++;
  if(b.t=='a'){const m=t.match(/^(?:Der|Die) (\p{L}+) ([a-h][1-8]) (?:gibt Schach|greift (?:deinen|deine) (\p{L}+) ([a-h][1-8]) an)\.$/u);assert.ok(m,t);
   assert.equal(c.get(m[2]).type,N[m[1]]);assert.notEqual(c.get(m[2]).color,c.turn());if(m[4]){assert.equal(m[4],b.z);assert.equal(c.get(b.z).type,N[m[3].replace(/n$/,'')]);assert.equal(c.get(b.z).color,c.turn())}else assert.equal(c.get(b.z).type,'k')}
  else if(b.t=='f'){const m=t.match(/^(?:Der|Die) (\p{L}+) ([a-h][1-8]) sieht jetzt weiter\.$/u);assert.ok(m,t);assert.equal(c.get(m[2]).type,N[m[1]])}
  else if(b.t=='o'){const p=f=>[1,2,3,4,5,6,7,8].filter(r=>c.get(b.l+r)?.type=='p'&&c.get(b.l+r).color==f).length;assert.equal(p(c.turn()=='w'?'b':'w'),0);o++;
   assert.equal(t,p(c.turn())?`${c.turn()=='w'?'Schwarz':'Weiß'} hat jetzt die halboffene ${b.l}-Linie.`:`Die ${b.l}-Linie ist jetzt offen.`)}
  else if(b.t=='v')assert.ok(/^Das bereitet (die (kurze|lange) Rochade|…\S+) vor\.$/.test(t),t);else assert.fail('Baustein '+b.t)}
 assert.ok(n>=50&&o>=1,n+' Bausteine, '+o+' Linien');
 const s=['d4','Nf6','Bf4','c5'],gesagt=new Set,a=Ln.begleitung(Bg.eintrag(GB,s),bgOpt({gesagt})),b=Ln.begleitung(Bg.eintrag(GB,s),bgOpt({gesagt}));
 assert.ok(a.saetze.some(x=>x.k=='gegnerplan'));assert.ok(!b.saetze.some(x=>x.k=='gegnerplan'||x.k=='plan'));assert.ok(b.saetze.some(x=>x.k=='zug'))});
test('BE.3: Sparring mit Weiß: nach jedem Gegnerzug fragt es den Begleiter mit der ganzen Zugfolge und sagt seine Sätze',async()=>{const idx=new Map([...PW].map(([id,p])=>[Bg.epd(p.fen),id]));let gesagt=0,gefragt=0,treffer=0;
 for(let seed=1;seed<=12;seed++){const log=[],Br={fen:null,set(f){this.fen=f},can:null};
  const ctx={B:Br,say:(t,c,v)=>{log.push(t);if(v!=null)assert.equal(v,sprechfassung(t),t)},   // ST.2: still oder die Sprechfassung (vorher immer still)
  ask(){},acts(){},pause:async()=>{},alive(){},bar(){},de:s=>s,talk:{innerHTML:'',querySelectorAll:()=>[],querySelector:()=>null},
   stand:Ln.neuerStand(),kat:null,save(){},choose:async l=>l[0][1],input:async()=>{const id=idx.get(Bg.epd(Br.fen));return{m:new Chess(Br.fen).move(BW.K[id].e.m)}},
   begleite:(farbe,sans)=>{gefragt++;assert.equal(farbe,'weiss');assert.equal(sans.length%2,0);assert.equal(Bg.epd(nach(sans)),Bg.epd(Br.fen),'ganze Zugfolge bis zum Gegnerzug');
    const b=Ln.begleitung(Bg.eintrag(GB,sans),bgOpt({zug:false}));if(b)treffer++;return(b?.saetze||[]).map(x=>({t:x.t,cls:''}))}};
  const vorher=log.length;await Bm.baumSparring({...ctx,kat:{nach:{zug:[]},karten:new Map}},BW,{rng:zufall(seed),zweig:'haupt',luecken:true});gesagt+=log.length-vorher}
 assert.ok(gefragt>=12&&treffer>=3&&gesagt>0,`${gefragt} gefragt, ${treffer} mit Eintrag`)});
test('BE.3: Einbau in app.js und baum.js, Offline in sw.js',()=>{const a=datei('app.js'),bm=datei('baum.js'),sw=datei('sw.js');
 assert.match(a,/import \* as Bg from '\.\/begleiter\.js'/);for(const f of ['begleiter.js','begleiter.json'])assert.ok(sw.includes(`'${f}'`),f);assert.ok(!sw.includes("'begleiter-wert.json'"));
 for(const n of new Set([...a.matchAll(/\bBg\.(\w+)/g)].map(m=>m[1])))assert.ok(n in Bg,'Bg.'+n);
 assert.match(a,/G=side=='w'&&!fen&&help<2\?await begl\(\):null/,'Partie: nur Weiß ab Grundstellung, nicht Still');
 assert.match(a,/once\('bg'\+key\(f\)\)\?begleite\(G,c\.history\(\),\{stufe:help,gesagt:g\.bg\}\)/,'nach dem Gegnerzug, einmal je Stellung (auch nach Zurück)');
 assert.match(a,/Ln\.begleitung\(Bg\.eintrag\(G,sans\),\{modus:'coach',darf:Bg\.darf/,'nur gegen den Coach');
 assert.match(a,/need\('begleiter','begleiter\.json',null\)/);assert.match(a,/farbe=='weiss'&&BG\?begleite\(BG,sans,\{stufe:S\.help,zug:false,gesagt\}\)/,'Sparring fragt selbst nach dem Zug');
 assert.match(bm,/ctx\.begleite\?\.\(B\.farbe,s\.hist\.map\(h=>h\.san\)\)/)});

// ---------- BE.4 Nachbesprechung eigener Londoner Partien, nur erfundene Partien aus dem Baum
const LON=GB.aufbau,nz4=s=>String(s).replace(/[+#!?]/g,'');
const partie=(sans,o={})=>({id:'x'+sans.join(''),at:1,me:'w',v:'standard',mv:sans.join(' '),...o});
const regionPos=pred=>[...GB.region].map(id=>({id,n:BW.K[id],p:PW.get(id)})).filter(x=>x.p&&pred(x));
const inR=id=>GB.region.has(id),nOpt=o=>({epd:Bg.epd,imRegion:inR,...o});
// Gegnerknoten der Region mit mindestens zwei bekannten Zügen; gespielt wird nicht der häufigste, danach der eigene Baumzug
test('BE.4: Abzweig des Gegners in der Region mit Halbzug, gespieltem und üblichem Zug; Satz, letzter Zug und Pfeil stimmen',()=>{let n=0;
 for(const {n:N,p} of regionPos(x=>x.p.ply%2==1&&(x.n.g||[]).filter(k=>k.a!=null).length>=2)){
  const u=Bg.ueblich(N),k=N.g.find(k=>k.a!=null&&k.m!=u.m),c=new Chess(p.fen),mk=c.move(k.m),nk=Bg.knotenZu(GB,c.fen()),own=(nk!=null&&BW.K[nk].e?.m)||c.moves()[0];
  const sans=[...p.pfad,k.m,own],r=Bg.nachbesprechung(GB,sans),A=r.abzweige.filter(a=>inR(r.schritte[a.ply-1].von));
  if(A[0]?.ply!=p.ply+1)continue;assert.deepEqual([A[0].gespielt,A[0].ueblich.m],[mk.san,u.m]);assert.equal(r.eigen,null,'nur Baumzüge');assert.ok(r.region);
  const l=Ln.nachSchritte(r,sans,nOpt()),s=l[0];assert.equal(s.ply,p.ply+2);assert.equal(Bg.epd(s.fen),Bg.epd(c.fen()),'Stellung nach dem Abzweig, du am Zug');assert.deepEqual(s.last,{from:mk.from,to:mk.to});
  const t=s.saetze.find(x=>x.k=='abzweig').t;assert.ok(t.startsWith(`Im ${(p.ply+1)/2}. Zug spielte Schwarz …${mk.san} (${Math.round(k.a*100)} %).`),t);assert.ok(t.endsWith(`Meist kommt hier …${u.m} (${Math.round(u.a*100)} %).`),t);
  const z=A[0].eintrag?.zug||r.schritte[sans.length-1].soll;
  if(z){assert.ok(s.saetze.some(x=>x.k=='zug'&&x.t==`Im Repertoire folgt ${z}.${nz4(z)==nz4(own)?' So hast du auch gespielt.':` Du hast ${new Chess(c.fen()).move(own).san} gespielt.`}`),JSON.stringify(s.saetze));
   const m=new Chess(c.fen()).move(z);assert.deepEqual(s.pfeil,{from:m.from,to:m.to})}
  if(++n>=30)break}
 assert.ok(n>=10,n+' Abzweige')});
test('BE.4: Kein Abzweig vor dem Aufbau, Londoner ohne …c5 bleibt still',()=>{
 const q=['d4','Nf6','Bf4','c5','e3','Qb6','Nc3','a6','Nf3','e6'],r=Bg.nachbesprechung(GB,q);assert.equal(r.abzweig.ply,2,'1…Sf6 ist der erste Abzweig im Baum');
 const l=Ln.nachSchritte(r,q,nOpt());assert.ok(!l.some(s=>s.ply==3),'nichts zu 1…Sf6');assert.equal(l[0].ply,7);assert.match(l[0].saetze[0].t,/^Im 3\. Zug spielte Schwarz …Qb6/);
 const o=['d4','d5','Bf4','Nf6','e3','e6','Nf3','Bd6'],ro=Bg.nachbesprechung(GB,o);assert.equal(ro.region,false);assert.ok(Ln.londoner(o,LON));
 assert.ok(!Ln.nachSchritte(ro,o,nOpt()).some(s=>s.saetze.some(x=>x.k=='abzweig')))});
test('BE.4: Eigene Abweichung: gespielter Zug gegen den Zug des Repertoires, mit Pfeil auf den Repertoirezug',()=>{let n=0;
 for(const {n:k,p} of regionPos(x=>x.p.ply%2==0&&x.n.e&&x.p.ply>=4)){const soll=DB.e[Bg.epd(p.fen)]?.zug||k.e.m,c=new Chess(p.fen),frei=new Set([soll,k.e.m,...(k.e.ok||[]),...(k.a||[]).map(a=>a.m)].map(nz4));
  const x=c.moves().find(m=>!frei.has(nz4(m)));if(!x)continue;const sans=[...p.pfad,x],r=Bg.nachbesprechung(GB,sans);if(r.eigen?.ply!=sans.length)continue;
  assert.deepEqual(r.eigen,{ply:sans.length,gespielt:new Chess(p.fen).move(x).san,soll,art:'abweichung'});
  const l=Ln.nachSchritte(r,sans,nOpt()),s=l.find(s=>s.ply==sans.length);assert.ok(s);assert.equal(Bg.epd(s.fen),Bg.epd(p.fen),'Stellung vor dem eigenen Zug');
  assert.equal(s.saetze.filter(t=>t.k=='eigen').map(t=>t.t).join(),`Im ${Math.ceil(sans.length/2)}. Zug hast du ${r.eigen.gespielt} gespielt. Im Repertoire steht ${soll}.`);
  assert.ok(!s.saetze.some(t=>t.k=='zug'),'kein zweiter Repertoiresatz');
  const m=new Chess(p.fen).move(soll);assert.deepEqual(s.pfeil,{from:m.from,to:m.to});assert.deepEqual(l.map(s=>s.ply),[...l.map(s=>s.ply)].sort((a,b)=>a-b));if(++n>=20)break}
 assert.ok(n>=5,n+' Abweichungen')});
test('BE.4: „Du spielst hier meist …“ aus den eigenen Partien, über Zugumstellung gezählt, sonst still',()=>{
 // Stellung mit eigenem Zug, die über zwei Zugfolgen erreichbar ist
 const W=['d4','Nf6','Bf4','e6','e3','c5'],U=['d4','e6','Bf4','Nf6','e3','c5'];assert.equal(Bg.epd(nach(W)),Bg.epd(nach(U)));
 const c=new Chess(nach(W)),[x,y]=c.moves().filter(m=>/^[a-h]\d$/.test(m)||/^N/.test(m)).slice(0,2),
  P=[partie([...W,x,'a6']),partie([...U,x,'h6']),partie([...W,y,'b6'])],Z=Ln.eigeneZuegeJe(P,{epd:Bg.epd,aufbau:LON});
 assert.deepEqual(Ln.meist(Z,Bg.epd(nach(W))),{m:x,n:2,von:3});
 assert.equal(Ln.meist(Ln.eigeneZuegeJe(P.slice(0,2),{epd:Bg.epd}),Bg.epd(nach(W))),null,'unter MEIST_MIN');
 assert.equal(Ln.meist(Ln.eigeneZuegeJe([...P,partie([...U,y,'g6'])],{epd:Bg.epd}),Bg.epd(nach(W))),null,'Gleichstand');
 // andere Eröffnung, Schwarz, Variante und fremde Partien zählen nicht
 const fremd=[partie(['e4','e5','Nf3']),partie([...W,y],{me:'b'}),partie([...W,y],{v:'chess960'}),partie(['d4','d5','c4','e6','Nc3'])];
 assert.equal(Ln.meist(Ln.eigeneZuegeJe([...P,...fremd,...fremd],{epd:Bg.epd,aufbau:LON}),Bg.epd(nach(W))).n,2);
 assert.ok(!Ln.londoner(['e4','e5','Nf3'],LON)&&!Ln.londoner(['d4','d5','c4','e6','Nc3'],LON)&&Ln.londoner(U,LON));
 // im Satz der Nachbesprechung an der eigenen Abweichung
 const r=Bg.nachbesprechung(GB,[...W,y]),l=Ln.nachSchritte(r,[...W,y],nOpt({Z})),s=l.find(s=>s.ply==W.length+1);
 assert.ok(s,'eigene Abweichung im Beispiel');assert.ok(s.saetze.some(t=>t.t==`Du spielst hier meist ${x} (2 von 3 Partien).`),JSON.stringify(s.saetze));
 assert.throws(()=>Bg.nachbesprechung(GB,W,{modus:'ernst'}))});
test('BE.4: Einbau in app.js: erst Bg.darf, dann Nachbesprechung; Knopf unter „Aus deinen Partien“',()=>{const a=datei('app.js');
 assert.match(a,/Bg\.darf\('nachbesprechung'\)\?await begl\(\):null[\s\S]{0,600}Bg\.nachbesprechung\(G,sans,\{modus:'nachbesprechung'\}\),l=r\.region\?Ln\.nachSchritte\(r,sans,\{Z,epd:Bg\.epd,de,imRegion:id=>G\.region\.has\(id\)\}\)/);
 assert.match(a,/id="nbs"/);assert.match(a,/on\('#nbs',nbStart\)/);assert.match(a,/Ln\.eigeneZuegeJe\(P,\{epd:Bg\.epd/)});
test('BE.5: feste Sätze aus Blickschule, Begleiter und Nachbesprechung haben einen Text für die Stimme, Sätze mit Zug oder Zahl nicht',async()=>{
 const {TEXTE}=await import('../tools/stimme.mjs'),{segments,hash}=await import('../voice.js'),{BE,alle}=await import('../saetze.js');
 const h=new Set(Object.values(TEXTE).flatMap(p=>Object.keys(p))),da=k=>h.has(hash(k)),A=new Set(alle());
 const fest=Object.values(Bs.BAUSTEINE).filter(t=>!t.includes('{'));assert.ok(fest.includes(Bs.SCHRITTE[0].frage)&&fest.length>=20);
 for(const t of [...BE,...fest,'Richtig.','Nicht ganz.','Diesen Zug kann ich nicht prüfen. Nimm einen anderen.'])assert.ok(segments(t,da),t);
 for(const t of [...BE,...fest])assert.ok(A.has(t),t);
 for(const t of BE)assert.doesNotMatch(t,/\d|…\S/,'ohne Zug und Zahl: '+t);
 // feste Sätze, die lernen.js an begleitung und nachSchritte hängt, stehen in BE (sonst blieben sie stumm)
 const L=[...datei('lernen.js').matchAll(/\bt:'([^'$`{]+[.?!])'/g)].map(m=>m[1]);assert.ok(L.length>=3);for(const t of L)assert.ok(BE.includes(t),t);
 const a=datei('app.js');assert.match(a,/for\(const x of bg\)say\(x\.t,x\.cls,x\.v\)/);assert.match(a,/v:BGV\.has\(x\.k\)\|\|BE\.includes\(x\.t\)\?x\.t:null/);assert.match(a,/for\(const x of s\.saetze\)say\(x\.t,'',BE\.includes\(x\.t\)\?x\.t:null\)/);
 assert.match(a,/say\(ok\?'Richtig\.':teil\?'Teilweise richtig\.':'Nicht ganz\.',ok\?'good':'trap'\)/)});

test('BE.6: Antworten der Blickschule gehen ins Antwortprotokoll und zählen im Übungskanal von drohung und sicherheit',async()=>{
 const {uebung,IDS}=await import('../kompetenz.js');
 const A=Bs.aufgabe(...(a=>[a,W[a.id]])(AUF.find(a=>a.k=='drohung'))),R=richtig(A),T=Date.UTC(2026,11,28,10),s=Ln.neuerStand(),g=[];
 // zuerst Form F (nur drohung), dann Form G Stufe 1 (beide), dann dieselbe Aufgabe noch einmal
 const f=Ln.blickLog(s,g,Bs.loese(A,3,{zug:best(A)},6),6,{jetzt:T});assert.deepEqual(f.map(x=>x.kp),['drohung']);
 const G={...R,2:Bs.NICHTS};Ln.blickLog(s,g,Bs.loese(A,1,G),40,{jetzt:T+60e3});Ln.blickLog(s,g,Bs.loese(A,1,R),30,{jetzt:T+120e3});
 assert.equal(s.log.length,5);for(const e of s.log){assert.equal(e.k,'a');assert.equal(e.y,'blick');assert.ok(Ln.BLICK.KOMP.includes(e.kp));assert.equal(e.id,'bs:'+A.id+':'+e.kp)}
 assert.deepEqual(s.log.map(e=>[e.kp,e.o,e.s,e.e]),[['drohung',1,6,1],['drohung',0,20,undefined],['sicherheit',1,20,1],['drohung',1,15,undefined],['sicherheit',1,15,undefined]],
  'erste Begegnung je Kompetenz: sicherheit zählt beim ersten Mal in Form G, auch wenn die Aufgabe schon in Form F lief');
 const u=uebung(Ln.ersteAntworten(s),{jetzt:T+864e5});
 assert.deepEqual([u.drohung.k,u.drohung.n,u.sicherheit.k,u.sicherheit.n],[1,1,1,1]);for(const id of IDS)if(!Ln.BLICK.KOMP.includes(id))assert.equal(u[id].n,0,id);
 assert.deepEqual(Ln.minutenJeKompetenz(s),{drohung:0.7,sicherheit:0.6},'Übungsminuten bei den beiden Kompetenzen');
 // nach dem Kürzen des Protokolls gilt eine Wiederholung nicht als erste Begegnung
 s.log.splice(0);Ln.blickLog(s,g,Bs.loese(A,2,R),10,{jetzt:T+180e3});assert.ok(s.log.every(e=>!e.e));assert.equal(uebung(Ln.ersteAntworten(s),{jetzt:T+864e5}).drohung.n,0);
 // eigener Fehler (BE.2): eigene ids, eigene erste Begegnung
 const e=Bs.loese(A,1,R);Ln.blickLog(s,g,{...e,id:'bf:erf1:3'},8,{jetzt:T+240e3});assert.deepEqual(s.log.slice(-2).map(x=>[x.id,x.e]),[['bs:bf:erf1:3:drohung',1],['bs:bf:erf1:3:sicherheit',1]]);
 assert.deepEqual(Ln.blickLog(s,g,null,5),[]);
 // eigener Fehler, der schon in S.bf steht (alter Stand, Protokoll gekürzt): keine erste Begegnung, die ids gelten danach als gesehen
 Ln.blickLog(s,g,{...e,id:'bf:erf2:5'},8,{jetzt:T,neu:false});assert.deepEqual(s.log.slice(-2).map(x=>[x.id,x.e]),[['bs:bf:erf2:5:drohung',undefined],['bs:bf:erf2:5:sicherheit',undefined]]);
 assert.ok(g.includes('bs:bf:erf2:5:drohung')&&g.includes('bs:bf:erf2:5:sicherheit'));
 // Erstbefüllung aus dem alten Stand: erste Antworten im Protokoll und beide Kompetenzen jeder versuchten Aufgabe
 const alt=Ln.neuerStand();Ln.log(alt,{k:'a',y:'blick',id:'bs:bf:x:1:drohung',o:1,s:5,kp:'drohung',e:1});Ln.log(alt,{k:'a',y:'blick',o:1,s:3});Ln.log(alt,{k:'a',y:'taktik',id:'p1',o:1,s:9,e:1});
 assert.deepEqual(Ln.blickGesehen(alt,[{id:'d01',s:1},{id:'d01',s:2}]),['bs:bf:x:1:drohung','bs:d01:drohung','bs:d01:sicherheit']);
 const lang=Array.from({length:Ln.BLICK.GESEHEN},(_,i)=>'x'+i);Ln.blickLog(s,lang,e,5,{jetzt:T});assert.equal(lang.length,Ln.BLICK.GESEHEN);assert.equal(lang.at(-1),'bs:'+A.id+':sicherheit');
 // die App schreibt beide Formen und die eigenen Fehler über blickLog
 const app=datei('app.js');
 assert.match(app,/function bsMerke\(r,sek\)\{if\(!r\)return;if\(LZ\)Ln\.blickLog\(LZ,bsG\(\),r,sek\);Ln\.blickMerke\(bsL\(\),r\);save\(\)\}/);
 assert.match(app,/function bfMerke\(r,sek,neu\)\{if\(!r\|\|!LZ\)return;Ln\.blickLog\(LZ,bsG\(\),r,sek,\{neu\}\);save\(\)\}/);
 assert.match(app,/const bsG=\(\)=>S\.bse\?\?=Ln\.blickGesehen\(LZ,bsL\(\)\);/);assert.match(app,/const neu=!\(S\.bf\|\|\[\]\)\.includes\(x\.e\.fen\),/);assert.match(app,/merke:\(r,sek\)=>bfMerke\(r,sek,neu\)\}/);
 assert.match(app,/\(x\?\.merke\|\|bsMerke\)\(Bs\.loese\(A,s,ant\)/);assert.match(app,/bsMerke\(r,sek\);if\(!r\.fehler\)/,'Form F');
 assert.doesNotMatch(app,/Bs\.kompetenzAntworten/,'nur blickLog setzt die erste Begegnung')});

// BE.8: say, input und pause aus app.js mit einem kleinen Ersatz für #talk (Höhen je Blase, Rollen wie im Browser begrenzt)
const talkLauf=()=>{const app=datei('app.js'),teil=(von,bis)=>app.slice(app.indexOf(von),app.indexOf(bis,app.indexOf(von)));
 const code=teil('function say(','const ask=')+teil('let ank=null;','const choose=')+teil('async function pause(','\n')+'\n'+app.slice(app.indexOf('async function wrongShow('),app.indexOf('gilt danach weiter'));
 const H=200,kids=[],k={clientHeight:H,s:0,children:kids,append(p){kids.push(p)},get firstChild(){return kids[0]},
  get scrollHeight(){return 12+kids.reduce((a,p)=>a+p.offsetHeight+8,0)},get scrollTop(){return this.s},set scrollTop(v){this.s=Math.min(Math.max(0,v),Math.max(0,this.scrollHeight-H))}};
 const el=()=>{const p={textContent:'',className:'',offsetHeight:60,get offsetTop(){return 12+kids.slice(0,kids.indexOf(p)).reduce((a,q)=>a+q.offsetHeight+8,0)},
  get isConnected(){return kids.includes(p)},remove(){kids.splice(kids.indexOf(p),1)},classList:{remove(c){p.className=p.className.split(' ').filter(x=>x!=c).join(' ')}}};return p};
 const doc={createElement:el,querySelectorAll:()=>kids.filter(p=>p.className.split(' ').includes('now'))},B={set(){},flag(){},arrows(){}};
 const f=new Function('$','document','S','V','B','hush','wait','alive','RED','tick','choose',code+'\nreturn {say,input,pause,wrongShow}')(s=>s=='#talk'?k:null,doc,{vmode:0},{quiet:async()=>{}},B,()=>{},async()=>{},()=>()=>{},'red',()=>{},async()=>'n');
 const unten=()=>Math.max(0,k.scrollHeight-H),zug=async()=>{const r=f.input('w');B.onmove({san:'e4'});await r};
 return {...f,k,kids,unten,zug}};
const jetzt=kids=>kids.filter(p=>p.className.split(' ').includes('now'));

test('BE.8: Nach einem Zug bleibt die erste neue Blase oben im Bild, ohne Zug rollt der Verlauf wie bisher ans Ende',async()=>{
 const t=talkLauf();for(let i=0;i<3;i++)t.say('Vorher '+i);assert.equal(t.k.scrollTop,t.unten(),'ohne Zug: ans Ende');
 await t.zug();t.say('Grund und Gegenzug','trap');const a=t.kids.at(-1);
 for(const s of ['Die Idee: …','Als Nächstes: …','Merksatz','Plan','Ende'])t.say(s,'stat',null);
 assert.ok(t.unten()>a.offsetTop-10,'sechs Blasen passen nicht ins Bild');
 assert.equal(t.k.scrollTop,a.offsetTop-10,'gerollt bis zur ersten neuen Blase, nicht weiter');
 assert.deepEqual(jetzt(t.kids),[a],'die erste neue Blase bleibt hervorgehoben');assert.equal(t.kids.at(-1).className,'stat');
 await t.pause(0);t.say('Nach der Pause');assert.equal(t.k.scrollTop,t.unten(),'nach einer Pause wieder ans Ende');assert.deepEqual(jetzt(t.kids),[t.kids.at(-1)]);
 await t.zug();t.say('Kurz','good');t.say('Auch kurz','stat',null);assert.equal(t.k.scrollTop,t.unten(),'passt alles ins Bild: ans Ende');
 t.input('w');t.say('Neue Frage');assert.equal(t.k.scrollTop,t.unten(),'eine neue Frage löst den Anker');
 await t.zug();t.say('Anker');t.kids.splice(0);t.say('Neu');assert.equal(t.k.scrollTop,0,'Anker entfernt: zurück zur alten Regel');
 for(let i=0;i<20;i++)t.say('x'+i);assert.equal(t.kids.length,14,'höchstens 14 Blasen')});

test('BE.8: Nach einem falschen Zug bleibt der Gegenzug oben, auch nachdem die Widerlegung auf dem Brett lief',async()=>{
 const t=talkLauf();t.say('Frage');await t.zug();t.say('Sb5 ist es nicht. Darauf kommt: a6.','trap');const a=t.kids.at(-1);
 await t.wrongShow({after:'f',to:'b5'},[{from:'a7',to:'a6',after:'g'}],{fen:'f0'});
 for(const s of ['Die Idee der Lektion: …','Gesucht war Sc3.','Noch etwas','Und noch etwas','Ende'])t.say(s,'stat',null);
 assert.equal(t.k.scrollTop,a.offsetTop-10,'Gegenzug bleibt oben im Bild');assert.deepEqual(jetzt(t.kids),[a]);
 await t.zug();t.say('Neue Antwort','good');assert.deepEqual(jetzt(t.kids),[t.kids.at(-1)],'der nächste Zug setzt einen neuen Anker')});


// BE.9 (PLAN.md Abschnitt 15): Widerlegung als Folge. folgeZeig und widerlegt aus app.js mit nachgestellter Engine aus den
// eingefrorenen Werten von tests/widerlegung-faelle.mjs; die Tests rechnen nichts.
import {de} from '../explain.js';import * as Wl from '../widerlegung.js';import * as Fr from '../faustregeln.js';import {KARTE,alle} from '../saetze.js';import {FAELLE} from './widerlegung-faelle.mjs';
const wlLauf=async({werte=FAELLE.pflicht.werte,antworten=['n'],uhr=0,opt,wirft=false}={})=>{const app=datei('app.js');
 const code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],brett=[],gerechnet=[],kurz=[],q=[...antworten];let T=0;
 const B={set(f,o){brett.push(f)},flag(){},arrows(){}};
 const analyse=async(fen,{ms,multi})=>{gerechnet.push({fen,ms,multi});T+=uhr;if(wirft)throw new Error('Stockfish antwortet nicht.');
  return (werte[Wl.epd(fen)]||[]).slice(0,multi).map(([cp,,...pv])=>({cp,pv}))};
 const f=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','de','still','tick','wrongShow','sonst','ank','Date',code+'\nreturn widerlegt')(
  KARTE,Wl,Fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.shift()??'n'},()=>{},(t,c,v)=>log.push([t,c,v]),de,async()=>{},()=>{},
  async(m,ms,back)=>kurz.push([m.san,ms,back.fen]),x=>e=>x,null,{now:()=>T});
 const m={san:'Kf8',to:'f8',after:FAELLE.pflicht.fen};await f(m,{fen:'vorher'},opt);
 return {log,txt:log.map(x=>ohneWer(x[0])),knoepfe,brett,gerechnet,kurz}};
const pflichtFolge=()=>Wl.folge(FAELLE.pflicht.fen,fen=>(FAELLE.pflicht.werte[Wl.epd(fen)]||[]).map(([cp,,...pv])=>({cp,pv})));

test('BE.9: Nach einem falschen Zug stehen Folge, Begründung und Ergebnis da; der Pflichtfall nennt die Umwandlung, nicht „2 Bauern“',async()=>{
 const W=await pflichtFolge(),S=W.schritte;assert.deepEqual(S.map(s=>s.san),['Rg4','Ke7','h7','Nfe6','h8=Q']);
 const {log,txt,knoepfe,brett,gerechnet,kurz}=await wlLauf();assert.deepEqual(kurz,[]);
 assert.equal(txt[0],'Ich rechne die Stellung durch …');
 const saetze=S.map(s=>de(s.satz)),i=saetze.map(s=>txt.indexOf(s));assert.ok(i.every((x,j)=>x>0&&(!j||x>i[j-1])),txt.join(' | '));
 assert.equal(saetze[0],'Tg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Tg5, Tg1, Tg3.');
 assert.ok(saetze.some(s=>/erzwungen|beste Verteidigung/.test(s)),'Züge des Verteidigers mit Grund');
 const e=txt.indexOf(de(W.ergebnis.satz));assert.ok(e>i.at(-1),'Ergebnis nach der Folge');assert.match(txt[e],/^Der Bauer ist zur Dame geworden\./);
 assert.equal(txt[e+1],'Deshalb war Kf8 ein Fehler.');assert.ok(!txt.some(t=>/\b2 Bauern|Darauf kommt/.test(t)),'kein einzelner Zug mit Zahl');
 assert.ok(log.filter(x=>x[0]!=txt[0]).every(x=>x[2]===undefined),'BE.18: Folge und Ergebnis sprechen, wo Clips da sind');
 assert.deepEqual(knoepfe,[...Array(S.length-1).fill(['Weiter']),['Nochmal zeigen','Noch einmal versuchen']],'ein Schritt je „Weiter“');
 assert.equal(brett.at(-1),'vorher','danach wieder die Stellung vor dem Zug');assert.equal(brett[0],FAELLE.pflicht.fen);
 assert.ok(gerechnet.every(g=>g.ms>=1000),'mindestens eine Sekunde je Stellung, nicht 250 ms');
 for(const g of gerechnet){const n=new Chess(g.fen).moves().length;assert.equal(g.multi,new Chess(g.fen).turn()=='w'?4:n,'Verteidiger: eine Zeile je legalem Zug')}});

test('BE.9: „Nochmal zeigen“ spielt die Folge noch einmal; Kontrast und Sicher oder Falle enden mit „Weiter“ auf dem Brett',async()=>{
 const S=(await pflichtFolge()).schritte;let r=await wlLauf({antworten:['z','n']});
 assert.equal(r.txt.filter(t=>t==de(S[0].satz)).length,2);assert.equal(r.knoepfe.filter(k=>k[0]=='Nochmal zeigen').length,2);
 r=await wlLauf({opt:{knopf:'Weiter'}});assert.deepEqual(r.knoepfe.at(-1),['Nochmal zeigen','Weiter']);assert.equal(r.brett.at(-1),S.at(-1).nach,'das Brett bleibt am Ende stehen')});

test('BE.9: Zeit um, Engine aus, Zug nicht schlecht',async()=>{
 // jede Stellung „dauert“ 5 s: nach drei Stellungen ist die Zeit um, die bisherigen Schritte bleiben und die App sagt das
 let r=await wlLauf({uhr:5000});const off=r.txt.find(t=>t.endsWith(Wl.FEST.offen));assert.ok(off,r.txt.join(' | '));
 assert.ok(r.txt.includes('Tg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Tg5, Tg1, Tg3.'));assert.ok(r.gerechnet.length<=4);
 r=await wlLauf({wirft:true});assert.deepEqual(r.kurz,[['Kf8',[],'vorher']],'ohne Engine wie bisher: Zug markieren, neu versuchen');
 r=await wlLauf({wirft:true,opt:{knopf:'Weiter'}});assert.deepEqual(r.kurz,[]);assert.deepEqual(r.knoepfe,[['Weiter']]);
 r=await wlLauf({opt:{stark:1000}});assert.ok(r.txt.includes('Das ist nicht schlecht, aber es gibt etwas deutlich Stärkeres.'));assert.equal(r.kurz.length,1);
 assert.equal(r.gerechnet.length,1,'„nicht schlecht“ nach der ersten Stellung, ohne die ganze Folge zu rechnen');
 r=await wlLauf({opt:{stark:-80}});assert.ok(!r.txt.includes('Das ist nicht schlecht, aber es gibt etwas deutlich Stärkeres.'));assert.ok(r.gerechnet.length>1)});

test('BE.9: Taktik, Zugkarte, eigene Fehler, Sicher oder Falle und Kontrast rufen die Folge auf; widerlegung.js ist offline',()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)));
 assert.match(a,/import \* as Wl from '\.\/widerlegung\.js'/);assert.match(datei('sw.js'),/'widerlegung\.js'/);
 assert.match(fn('async function puzzle(','\nasync function tactics('),/await beurteilt\(a,\{fen:f,last:m\},\{anders:ANDERS,vorab:\[`\$\{de\(a\.san\)\}\. Das ist es nicht\.`\],c:wc\}\)/);
 assert.match(fn('async function mistake(','\nconst faelligeFehler'),/u=await beurteilt\(m,\{fen:x\.fen\},\{c:wc\}\)/);
 assert.match(fn('async function zugKarte(','\n// Sicher oder Falle?'),/wl\?widerlegt\(m,\{fen:k\.fen,last\}/);
 assert.match(fn('async function sicherKarte(','\nconst sicherFrei'),/Das war eine Falle\. Der Zug verliert etwas\.','trap'\);await urteilErklaer\(k\.fen,plan,true\)/,'BE.26: Folge über urteilErklaer');
 assert.match(fn('async function kontrast(','\nasync function weg('),/await urteilErklaer\(p\.fen,new Chess\(p\.fen\)\.move\(p\.zug\),p\.urteil=='fehler'\)/);
 for(const [v,b] of [['async function puzzle(','\nasync function tactics('],['async function mistake(','\nconst faelligeFehler'],['async function zugKarte(','\n// Sicher oder Falle?'],['async function sicherKarte(','\nconst sicherFrei'],['async function kontrast(','\nasync function weg(']])
  assert.doesNotMatch(fn(v,b),/Darauf kommt/,v)});

// BE.10 (PLAN.md Abschnitt 15.1): Begründung des richtigen Zugs. richtigZeig aus app.js mit nachgestellter Engine aus den eingefrorenen
// Werten von tests/widerlegung-faelle.mjs (RICHTIG); die Tests rechnen nichts.
import {RICHTIG} from './widerlegung-faelle.mjs';
const rzLauf=async(fall,{antworten=[],frueher=fall.frueher??null,wirft=false,uhr=0,zug=fall.zug,eintrag=false}={})=>{const app=datei('app.js');
 const code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],brett=[],gerechnet=[],q=[...antworten];let T=0,dann=0;
 const B={set(f){brett.push(f)},flag(){},arrows(){}};
 const analyse=async(fen,{ms,multi})=>{gerechnet.push({fen,ms,multi});T+=uhr;if(wirft)throw new Error('Stockfish antwortet nicht.');
  return (fall.werte[Wl.epd(fen)]||[]).slice(0,multi).map(([cp,,...pv])=>({cp,pv}))};
 const f=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','de','still','tick','wrongShow','sonst','ank','Date',code+'\nreturn richtigZeig')(
  KARTE,Wl,Fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.shift()??'n'},()=>{},(t,c,v)=>log.push([t,c,v,gerechnet.length]),de,async()=>{},()=>{},
  async()=>{},x=>e=>x,null,{now:()=>T});
 const m=Wl.zug(fall.fen,zug),R=await f(fall.fen,m,{frueher,back:{fen:m.after,last:m},dann:()=>{dann++;log.push(['dann'])},eintrag});
 return {R,log,txt:log.map(x=>ohneWer(x[0])),knoepfe,brett,gerechnet,dann}};

test('BE.10: Pflichtfall: Text nennt Tf5+, die gleich guten Züge und keinen Bauerngewinn; Verlockendes erst hinter „Mehr“',async()=>{
 let {R,log,txt,knoepfe,brett}=await rzLauf(RICHTIG.pflicht);assert.equal(R.stufe,3);
 const satz='Dein Turm auf f1 war angegriffen. Tf5+ gibt Schach und bringt den Turm von f1 in Sicherheit. Tf2, Tf4 und Tf7 sind gleich gut.';
 assert.deepEqual(txt,['Ich rechne die Stellung durch …',satz,'dann'],'erst der Absatz, dann die Sätze der Karte');
 assert.equal(log[1][1],'good');assert.equal(log[1][2],undefined,'BE.18: der Absatz spricht, wo Clips da sind');
 assert.ok(!txt.some(t=>/Bauern? gewinnt|gewinnt einen Bauern|Darauf kommt|Tf4 gewinnt/.test(t)),'der alte gain()-Satz entfällt');
 assert.deepEqual(knoepfe,[['Mehr','Weiter']]);assert.deepEqual(brett,[],'ohne „Mehr“ bleibt das Brett, wie es ist');
 ({txt,knoepfe,brett}=await rzLauf(RICHTIG.pflicht,{antworten:['m']}));
 const v=['Ld3+ liegt nahe, kostet aber 1,9 Bauern.','Tc5+ liegt nahe, kostet aber 2,8 Bauern.','Tf6 liegt nahe, verliert aber entscheidend. Diesen Zug hast du hier früher gespielt.'],i=v.map(s=>txt.indexOf(s));
 assert.ok(i.every((x,j)=>x>2&&(!j||x>i[j-1])),txt.join(' | '));
 assert.ok(txt.includes('Lxf1 schlägt den Turm auf f1.'),txt.join(' | '));
 assert.equal(txt[txt.indexOf('Deshalb wäre Ld3+ ein Fehler.')-1],'Schwarz gewinnt einen Läufer.');assert.ok(txt.includes('Deshalb wäre Tc5+ ein Fehler.'));
 assert.equal(txt.at(-1),'Deshalb war Tf6 ein Fehler.','der früher gespielte Zug war ein Fehler, die anderen wären es');
 assert.deepEqual(knoepfe,[['Mehr','Weiter'],['Weiter'],['Widerlegung zeigen','Weiter'],['Weiter'],...Array(3).fill(['Nochmal zeigen','Weiter'])],'Ld3+ Txd3+ cxd3 Lxf1: drei Schritte, BE.19: Pointe vor cxd3');
 assert.ok(txt.indexOf('Hier ist cxd3 richtig, nicht Txd3. Txd3 liegt nahe, kostet aber 1,4 Bauern.')<txt.indexOf('cxd3 schlägt den Turm auf d3 und ist die beste Verteidigung.'),txt.join(' | '));assert.equal(brett.at(-1),Wl.zug(RICHTIG.pflicht.fen,'Rf5+').after,'danach wieder die Stellung nach dem Zug')});

test('BE.10: Einziger Zug: die Folge beginnt vor dem Zug mit dem gespielten Zug und endet ohne „Fehler“',async()=>{
 const F=RICHTIG.einzig,{R,log,txt,knoepfe,brett}=await rzLauf(F,{antworten:['m']});assert.equal(R.stufe,2);
 assert.equal(txt[1],'Hier war Material zu gewinnen. Sxe6 schlägt den Bauern auf e6 und droht Matt mit Dd8#. Jeder andere Zug ist mindestens 4,7 Bauern schlechter.');
 assert.equal(brett[0],F.fen,'die Folge beginnt auf der Stellung vor dem Zug');
 const S=R.folge.schritte;assert.equal(S[0].san,'Nxe6');assert.ok(S.map(s=>de(s.satz)).every((s,j,a)=>txt.indexOf(s)>2&&(!j||txt.indexOf(s)>txt.indexOf(a[j-1]))),txt.join(' | '));
 const e=log.find(x=>x[0]==de(R.folge.ergebnis.satz));assert.equal(e[1],'good');assert.ok(!txt.some(t=>/Fehler/.test(t)),'der richtige Zug ist kein Fehler');
 assert.deepEqual(knoepfe,[['Mehr','Weiter'],...Array(S.length-1).fill(['Weiter']),['Nochmal zeigen','Weiter']])});

test('BE.10: Zeit um, Engine aus, Zug zu weit hinter dem besten: kein falscher Absatz, die Sätze der Karte kommen trotzdem',async()=>{
 let r=await rzLauf(RICHTIG.pflicht,{wirft:true});assert.equal(r.R,null);assert.deepEqual(r.txt,['Ich rechne die Stellung durch …','dann']);assert.deepEqual(r.knoepfe,[]);
 // Rf4 liegt 12 cp hinter Rf2: gleich gut; ein Zug ohne Wert oder mehr als 50 cp dahinter bekommt keine Begründung, und Rf6 ist nach
 // dem Urteil (BE.11) ein Fehler: der stumm bleibt, weil die Karte den Zug schon angenommen hat
 r=await rzLauf(RICHTIG.pflicht,{zug:'Rf6'});assert.equal(r.R,null);assert.deepEqual(r.txt,['Ich rechne die Stellung durch …','dann']);
 // jede Stellung „dauert“ 4 s: Absatz steht, ohne „nicht rechtzeitig fertig“; die abgebrochenen Folgen sagen es selbst
 r=await rzLauf(RICHTIG.d72l2,{uhr:4000,antworten:['m']});assert.ok(r.log[1][3]<=2,String(r.log[1][3]));
 assert.ok(r.gerechnet.length<=6,'„Mehr“ hat eine eigene Zeitgrenze: höchstens vier weitere Stellungen zu je 4 s, '+r.gerechnet.length);
 assert.ok(!r.txt[1].includes(Wl.FEST.offen),r.txt[1]);assert.ok(r.txt.some(t=>t.endsWith(Wl.FEST.offen)),r.txt.join(' | '));
 for(const g of r.gerechnet){assert.ok(g.ms>=1000);if(g.multi>4)assert.equal(g.multi,new Chess(g.fen).moves().length)}
 assert.equal(r.gerechnet[0].multi,new Chess(RICHTIG.d72l2.fen).moves().length,'vor dem Zug eine Zeile je legalem Zug')});

test('BE.10: Taktik, Zugkarte, eigene Fehler und Blickschule begründen den richtigen Zug',()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)));
 const mi=fn('async function mistake(','\nconst faelligeFehler');
 assert.match(mi,/say\(`\$\{de\(m\.san\)\}\. Genau\.`,'good'\);const rz=await richtigZeig\(x\.fen,m,\{frueher:x\.san,/);assert.doesNotMatch(mi,/gain\(/,'kein Satz über den Zug der Engine');
 assert.match(mi,/if\(loss<=50\)\{ask\(''\);sek=\(performance\.now\(\)-t0\)\/1e3;say\(/,'Zeit beim richtigen Zug, ohne Rechnung und „Mehr“ (zählt für die Note)');assert.match(mi,/return\{ok:!wrong,tipp:h>0,fehl:wrong,sek,/);
 const pu=fn('async function puzzle(','\nasync function tactics(');
 assert.match(pu,/\{k1\?\?=\{f,a,m\};von\.push\(f\);c\.move\(a\.san\)/);assert.match(pu,/if\(k1\)\{B\.set\(k1\.f,\{last:k1\.m\}\);B\.arrows\(\[\[k1\.a\.from,k1\.a\.to\]\]\);const ent=entNeu\(von\);await richtigZeig\(k1\.f,k1\.a,/);
 assert.ok(pu.indexOf('richtigZeig(')>pu.indexOf('Sauber gelöst!'),'erst nach der Lösung');
 assert.match(fn('async function zugKarte(','\n// Sicher oder Falle?'),/ok\?\?=true;zug=m\.san;/);assert.match(a,/res=await zugKarte\(k\);lebt\(\);const m=res\.zug&&Wl\.zug\(k\.fen,res\.zug\);if\(m\)await richtigZeig\(k\.fen,m,/);
 assert.match(fn('async function bsGefuehrt(','\n// Schritt 4 und Form F'),/await bsKontrolle\(A,ant\[4\]\.zug\);if\(!w\.fehler\)\{const x=bsZug\(A\.fen,ant\[4\]\.zug\);await richtigZeig\(A\.fen,x,/);
 assert.match(fn('async function bsFrei(','\n// Ergebnis speichern'),/bsMerke\(r,sek\);if\(!r\.fehler\)\{const x=bsZug\(A\.fen,u\);await richtigZeig\(A\.fen,x,/,'erst speichern, dann rechnen')});

test('BE.16: Zugkarte mit Eintrag aus warum.json: kein zweiter Absatz, der allgemeine kommt erst auf „Mehr“ und wird erst dann gerechnet',async()=>{
 const satz='Dein Turm auf f1 war angegriffen. Tf5+ gibt Schach und bringt den Turm von f1 in Sicherheit. Tf2, Tf4 und Tf7 sind gleich gut.';
 let r=await rzLauf(RICHTIG.pflicht,{eintrag:true});assert.equal(r.R,null);
 assert.deepEqual(r.txt,['dann'],'nur die Sätze der Karte, kein „Ich rechne …“');assert.deepEqual(r.knoepfe,[['Mehr','Weiter']]);
 assert.equal(r.gerechnet.length,0,'ohne „Mehr“ keine Rechnung');assert.deepEqual(r.brett,[]);
 r=await rzLauf(RICHTIG.pflicht,{eintrag:true,antworten:['m']});assert.equal(r.R.stufe,3);assert.equal(r.dann,1,'die Sätze der Karte nur einmal');
 assert.deepEqual(r.txt,['dann','Ich rechne die Stellung durch …',satz],'auf „Mehr“ der Absatz');
 assert.deepEqual(r.knoepfe,[['Mehr','Weiter'],['Mehr','Weiter']],'dahinter wie bisher Folge und Verlockendes auf „Mehr“');
 r=await rzLauf(RICHTIG.pflicht,{eintrag:true,antworten:['m','m']});assert.ok(r.txt.includes('Ld3+ liegt nahe, kostet aber 1,9 Bauern.'),r.txt.join(' | '));
 // „Mehr“ bleibt nie leer: Engine aus sagt, dass die Rechnung nicht fertig ist; ein Zug weit hinter dem besten (Rf6 steht für einen
 // Lektionszug hinter Stockfish) bekommt die Lage und den Hinweis auf den Plan der Lektion, kein Lob als gleich gut
 r=await rzLauf(RICHTIG.pflicht,{eintrag:true,antworten:['m'],wirft:true});assert.deepEqual(r.txt,['dann','Ich rechne die Stellung durch …',Wl.FEST.offen]);
 r=await rzLauf(RICHTIG.pflicht,{eintrag:true,antworten:['m'],zug:'Rf6'});assert.equal(r.R,null);
 assert.deepEqual(r.txt,['dann','Ich rechne die Stellung durch …','Dein Turm auf f1 war angegriffen. Stockfish sieht hier einen anderen Zug vorn; die Lektion folgt ihrem Plan.']);
 assert.deepEqual(r.knoepfe,[['Mehr','Weiter']]);
 // ohne Eintrag wie bisher (BE.10): Absatz sofort
 r=await rzLauf(RICHTIG.pflicht);assert.deepEqual(r.txt,['Ich rechne die Stellung durch …',satz,'dann']);
 const a=datei('app.js'),zk=a.slice(a.indexOf('async function zugKarte('),a.indexOf('\n// Sicher oder Falle?'));
 assert.match(zk,/return\{ok,tipp,fehl:falsch,sek,zug,eintrag:!!W&&zug==k\.soll,/,'nur wenn der Eintrag den gespielten Zug erklärt (nicht bei „Auch gut“)');
 assert.match(a,/res=await zugKarte\(k\);lebt\(\);const m=res\.zug&&Wl\.zug\(k\.fen,res\.zug\);if\(m\)await richtigZeig\(k\.fen,m,\{back:\{fen:m\.after,last:m\},urteil:false,eintrag:res\.eintrag,c:res\.idee\.c\}\)/)});

// BE.11 (PLAN.md Abschnitt 15.2): drei Urteile, Absicht, zwei Wege, Partiezug. beurteilt, partieZeig und richtigZeig aus app.js mit
// nachgestellter Engine aus den eingefrorenen Werten URTEIL (Dame c4 und g4, Tiefe 18); die Tests rechnen nichts.
import {URTEIL} from './widerlegung-faelle.mjs';
const u11=async(fall,{antworten=[],wirft=false,langsam=false}={})=>{const app=datei('app.js');
 const code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],brett=[],gerechnet=[],kurz=[],q=[...antworten],rech=[];let doppelt=0;
 const B={set(f){brett.push(f)},flag(){},arrows(){}};
 const analyse=async(fen,{ms,multi})=>{gerechnet.push({fen,ms,multi});if(langsam)await new Promise(r=>setTimeout(r,1));if(wirft)throw new Error('Stockfish antwortet nicht.');
  return (fall.werte[Wl.epd(fen)]||[]).slice(0,multi).map(([cp,,...pv])=>({cp,pv}))};
 const F=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','de','still','tick','wrongShow','sonst','ank','Date',code+'\nreturn {beurteilt,partieZeig,richtigZeig,ANDERS}')(
  KARTE,Wl,Fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.shift()??'n'},()=>{},(t,c,v)=>{log.push([t,c,v,gerechnet.length]);const p={weg:false,remove(){p.weg=true},get isConnected(){return !p.weg}};
   if(t==RECHNEN){rech.push(p);if(rech.filter(r=>!r.weg).length>1)doppelt++}return p},de,async()=>{},()=>{},
  async(m,ms,back)=>kurz.push([m.san,ms,back.fen]),x=>e=>x,null,{now:()=>0});
 return {F,log,txt:()=>log.map(x=>ohneWer(x[0])),knoepfe,brett,gerechnet,kurz,rech,doppelt:()=>doppelt}};
const RECHNEN='Ich rechne die Stellung durch …';
// BE.17: scheitert ein Zug mit erkannter Absicht taktisch, folgt dem Schlusssatz der Satz zur Kontrolle (faustregeln.js)
const KTR=(fen,z)=>Fr.kontrolle(Fr.erkenne(fen,z)[0].id);
// rechnet wie die App: vor dem Zug und beim Verteidiger alle Zeilen, sonst vier
const wie=fall=>(fen,{alle})=>(fall.werte[Wl.epd(fen)]||[]).slice(0,alle?new Chess(fen).moves().length:4).map(([cp,,...pv])=>({cp,pv}));
const urteilVon=(fall,zug,o)=>Wl.urteil(fall.fen,zug,wie(fall),o);
const folgt=(txt,S,ab=0)=>{let i=ab;for(const s of S){const j=txt.indexOf(de(Wl.zeigSatz(s)),i);if(j<0)return -1;i=j+1}return i};

test('BE.11: Fehlerkarte Dd4 (Dame c4 und g4): Text erkennt den Tausch an, zeigt beide Wege und erklärt am Ende Td5',async()=>{
 for(const k of ['c4','g4']){const fall=URTEIL[k],R=await urteilVon(fall,'Qd4'),r=u11(fall,{antworten:['m']});const {F,log,knoepfe,brett,kurz}=await r;
  const m=Wl.zug(fall.fen,'Qd4'),u=await F.beurteilt(m,{fen:fall.fen});assert.equal(u,'geht',k);
  await F.partieZeig(fall.fen,'Rd5');const txt=log.map(x=>ohneWer(x[0]));
  assert.equal(txt[0],'Ich rechne die Stellung durch …');const a=txt[1];
  assert.equal(a,'Dd4 geht, aber es gab mehr. Du bietest den Damentausch an. Mit einem Mehrbauern zu tauschen ist eine gute Faustregel. Besser ist g3.',k);
  assert.ok(log[1][3]<=2,'erster Absatz nach höchstens zwei Rechnungen');assert.deepEqual(knoepfe[0],['Mehr','Weiter'],'Unterschied und Wege erst auf „Mehr“');
  // BE.19: auf „Mehr“ zuerst Gesamtlage und Rangliste, ohne Rechnung
  const G=Wl.gesamtlage(R.w),L=Wl.rangliste(R.w,R.uci),rz=[de(G.satz),de(L.satz),...(L.z.some(x=>x.uci==R.uci)?[]:[de(L.ich.satz)])],j=2+rz.length;
  assert.deepEqual(txt.slice(2,j),rz,k);assert.equal(log[2][3],log[1][3],'Rangliste ohne Rechnung');
  assert.equal(txt[j],'Ich rechne die Stellung durch …');assert.equal(txt[j+1],de(R.unterschied.satz));
  assert.match(txt[j+1],/b4 und d6 schwach/);assert.match(txt[j+1],/Turmendspiel mit einem Mehrbauern/);assert.equal(log[1][2],undefined,'BE.18: Absatz spricht');assert.equal(log[j+1][2],undefined);
  assert.ok(!txt.some(t=>/reicht nicht/.test(t)),'„Das reicht nicht“ gibt es nicht mehr');
  const d=txt.indexOf('Dein Weg:'),b=txt.indexOf('Der beste Weg:');assert.ok(d>1&&b>d,txt.join(' | '));
  const e1=folgt(txt,R.wege.dein.schritte,d);assert.ok(e1>d&&e1<=b,k+': dein Weg vor dem besten');assert.ok(folgt(txt,R.wege.best.schritte,b)>b,k+': bester Weg');
  assert.deepEqual(R.wege.dein.schritte.map(s=>s.san).slice(0,3),['Qd4','Qxd4','Rxd4']);assert.equal(R.wege.best.schritte[0].san,'g3');
  assert.equal(brett[1],fall.fen,'die Wege beginnen vor dem Zug');
  const p=txt.indexOf('In der Partie kam Td5.');assert.ok(p>b,'der Partiezug am Ende');
  const W=await Wl.widerlegung(fall.fen,'Rd5',wie(fall));
  if(k=='c4')assert.deepEqual(W.schritte.map(s=>s.san),['Qa1+','Qf1','Qxa2'],'Grundreihe: …Da1+');assert.ok(folgt(txt,W.schritte,p)>p,txt.join(' | '));
  assert.deepEqual(txt.slice(-2),['Deshalb war Td5 ein Fehler.',KTR(fall.fen,'Rd5')]);assert.deepEqual(knoepfe.at(-1),['Nochmal zeigen','Weiter'],'nach dem Partiezug geht es weiter');
  assert.deepEqual(kurz,[],'„geht“ ist kein neuer Versuch')}});

test('BE.11: Fehler zeigt Urteil und Widerlegung; genau mit „anders“ (Taktik, Zugkarte) sagt, dass ein anderer Zug gesucht ist',async()=>{
 const fall=URTEIL.c4;let {F,txt,kurz,knoepfe}=await u11(fall);let m=Wl.zug(fall.fen,'Rd5');assert.equal(await F.beurteilt(m,{fen:fall.fen}),'fehler');
 let t=txt();assert.match(t[1],/^Td5 ist ein Fehler\./);assert.deepEqual(t.slice(-2),['Deshalb war Td5 ein Fehler.',KTR(fall.fen,'Rd5')]);assert.deepEqual(knoepfe.at(-1),['Nochmal zeigen','Noch einmal versuchen']);
 assert.ok(t.includes(de('Qa1+ gibt Schach')+'.')||t.some(x=>x.startsWith('Da1+')),t.join(' | '));
 ({F,txt,kurz}=await u11(fall));m=Wl.zug(fall.fen,'Qa6');assert.equal(await F.beurteilt(m,{fen:fall.fen},{anders:F.ANDERS}),'genau');
 t=txt();assert.match(t[1],/^Da6 ist genau\./);assert.equal(t[2],'Gesucht ist hier aber ein anderer Zug.');assert.deepEqual(kurz,[['Qa6',[],fall.fen]],'dann neu versuchen');
 ({F,txt,kurz}=await u11(fall));const d4=Wl.zug(fall.fen,'Qd4');assert.equal(await F.beurteilt(d4,{fen:fall.fen},{anders:F.ANDERS}),'geht');
 assert.deepEqual(txt().slice(1),['Dd4 geht, aber es gab mehr. Du bietest den Damentausch an. Mit einem Mehrbauern zu tauschen ist eine gute Faustregel.'],'Taktik, Zugkarte: ohne besten Zug und ohne Wege');
 assert.deepEqual(kurz,[['Qd4',[],fall.fen]],'dann neu versuchen');
 ({F,txt,kurz}=await u11(fall));assert.equal(await F.beurteilt(m,{fen:fall.fen}),'genau');assert.deepEqual(kurz,[],'eigene Fehler: genau löst die Karte');
 ({F,txt,kurz}=await u11(fall,{wirft:true}));assert.equal(await F.beurteilt(Wl.zug(fall.fen,'Qd4'),{fen:fall.fen}),null);assert.deepEqual(kurz,[['Qd4',[],fall.fen]],'ohne Engine wie bisher')});

test('BE.11: Richtiger Zug mehr als 50 cp hinter dem besten: statt Schweigen das Urteil „geht“ mit beiden Wegen',async()=>{
 const fall=URTEIL.c4,m=Wl.zug(fall.fen,'Qd4');let {F,txt,log,knoepfe}=await u11(fall,{antworten:['m']});
 await F.richtigZeig(fall.fen,m,{back:{fen:m.after,last:m}});let t=txt();
 const a=log.find(x=>/^Dd4 geht, aber es gab mehr\./.test(x[0]));assert.ok(a,t.join(' | '));assert.equal(a[3],2,'Urteil ohne neue Rechnung nach der Begründung');assert.deepEqual(knoepfe[0],['Mehr','Weiter']);assert.ok(t.includes('Dein Weg:')&&t.includes('Der beste Weg:'));
 ({F,txt}=await u11(fall));await F.richtigZeig(fall.fen,m,{back:{fen:m.after,last:m},urteil:false});
 assert.ok(!txt().some(x=>/geht, aber/.test(x)),'nach „Genau.“ der Fehlerkarte kein zweites Urteil')});

test('BE.11: Fehlerkarte, Taktik und Zugkarte rufen das Urteil; „Das reicht nicht“ ist weg',()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)));
 assert.doesNotMatch(a,/Das reicht nicht/);const mi=fn('async function mistake(','\nconst faelligeFehler');
 assert.match(mi,/if\(u=='genau'\|\|u=='geht'\)\{ask\(''\);sek=\(t1-t0\)\/1e3;geht=u=='geht';dann\(\);break\}wrong\+\+/);
 assert.match(mi,/if\(!pz\)\{await partieZeig\(x\.fen,x\.san,pv,ent\);lebt\(\)\}/);assert.match(mi,/pv=rz\?\.verlockend\?\.find\(v=>v\.frueher\)\?\?null;if\(pv&&rz\.mehr\)pz=true;break\}/,'unter „Mehr“ schon gezeigt: nicht noch einmal');
 assert.match(a,/if\(m\)await richtigZeig\(k\.fen,m,\{back:\{fen:m\.after,last:m\},urteil:false,/,'Zugkarte: kein Urteil über den Lektionszug');assert.match(mi,/\.\.\.\(geht&&!wrong\?\{note:2\}:\{\}\)/,'„geht“ zählt als gelöst mit Note 2');
 assert.match(fn('async function zugKarte(','\n// Sicher oder Falle?'),/wl\?widerlegt\(m,\{fen:k\.fen,last\},\{urteil:true,vorab:wl,c:wc\}\)/);
 assert.match(a,/async function widerlegt\(m,back,\{stark=null,knopf=null,urteil=false,vorab=null,faust=null,c=new Map\(\)\}=\{\}\)\{const lebt=alive;if\(urteil\)return beurteilt\(m,back,\{knopf,anders:ANDERS,vorab,c\}\)/);
 assert.match(a,/if\(m\)await richtigZeig\(k\.fen,m,\{back:\{fen:m\.after,last:m\},urteil:false,eintrag:res\.eintrag,c:res\.idee\.c\}\)\}/,'BE.22: Zugkarte, Begründung und Idee mit einem Speicher')});

test('BE.11: Partiezug nach dem schnellen „Genau.“: schon unter „Mehr“ gezeigt, sonst erst jetzt gerechnet (BE.12)',async()=>{
 const fall=RICHTIG.pflicht,m=Wl.zug(fall.fen,fall.zug);let {F,txt,gerechnet}=await u11(fall,{antworten:['m']});
 let R=await F.richtigZeig(fall.fen,m,{frueher:'Rf6',back:{fen:m.after,last:m},urteil:false});const v=R.verlockend.find(v=>v.frueher);
 assert.equal(R.mehr,true);assert.equal(v.san,'Rf6');assert.equal(txt().filter(t=>t=='Deshalb war Tf6 ein Fehler.').length,1,'unter „Mehr“ einmal; mistake überspringt dann den Partiezug');
 ({F,txt,gerechnet}=await u11(fall));R=await F.richtigZeig(fall.fen,m,{frueher:'Rf6',back:{fen:m.after,last:m},urteil:false});assert.equal(R.mehr,undefined);
 const n=gerechnet.length;assert.equal(n,2,'ohne „Mehr“ keine Widerlegung im Voraus');assert.equal(R.verlockend.find(v=>v.frueher).widerlegung,undefined);
 await F.partieZeig(fall.fen,'Rf6',R.verlockend.find(v=>v.frueher));const t=txt();
 assert.ok(gerechnet.length>n,'die Widerlegung des Partiezugs wird erst jetzt gerechnet');assert.ok(t.indexOf('In der Partie kam Tf6.')>0);assert.deepEqual(t.slice(-2),['Deshalb war Tf6 ein Fehler.',KTR(fall.fen,'Rf6')]);
 assert.equal(t.filter(x=>x=='Deshalb war Tf6 ein Fehler.').length,1)});

// BE.12: Erklärung ohne Wartezeit (WL.6). Der erste Absatz steht nach höchstens zwei Aufrufen der Engine (alle Züge vor dem Zug und der
// Nullzug); Folge, Widerlegungen und Wege rechnet die App erst auf „Mehr“, mit „Ich rechne …“ davor.
test('BE.12: Nach einem richtigen Zug höchstens zwei Aufrufe der Engine bis zum ersten Absatz, der Rest erst auf „Mehr“',async()=>{
 const rechnen='Ich rechne die Stellung durch …';let n=0;
 for(const [k,fall] of Object.entries(RICHTIG)){if(!fall.zug)continue;
  let r=await rzLauf(fall);const a=r.log.find(x=>x[1]=='good');if(!a)continue;
  assert.ok(a[3]<=2,k+': '+a[3]+' Aufrufe bis zum Absatz');assert.equal(r.gerechnet.length,a[3],k+': mit „Weiter“ nichts weiter gerechnet');
  if(r.R.stufe<2)continue;r=await rzLauf(fall,{antworten:['m']});const i=r.txt.indexOf(rechnen,2);
  assert.ok(i>2,k+': sichtbarer Hinweis nach „Mehr“');assert.equal(r.log[i][3],r.log[1][3],k+': der Hinweis steht vor der Rechnung');assert.ok(r.gerechnet.length>r.log[1][3],k+': „Mehr“ rechnet');n++}
 assert.ok(n>=3,'Fälle mit „Mehr“: '+n);
 // Zug mehr als 50 cp hinter dem besten (Urteil „geht“): das Urteil nimmt die Werte der Begründung, die Wege kommen auf „Mehr“
 const fall=URTEIL.c4,m=Wl.zug(fall.fen,'Qd4');let {F,log,gerechnet,knoepfe}=await u11(fall);
 await F.richtigZeig(fall.fen,m,{back:{fen:m.after,last:m}});assert.equal(gerechnet.length,2);assert.deepEqual(knoepfe,[['Mehr','Weiter']]);
 assert.ok(!log.some(x=>x[0]=='Dein Weg:'))});

test('BE.12: Falscher Zug: Urteil nach zwei Aufrufen, „Fehler“ rechnet die Widerlegung danach mit Hinweis, „geht“ ohne „Mehr“ endet ohne Rechnung',async()=>{
 const fall=URTEIL.c4;let {F,log,gerechnet,brett,knoepfe}=await u11(fall);
 assert.equal(await F.beurteilt(Wl.zug(fall.fen,'Rd5'),{fen:fall.fen}),'fehler');assert.match(log[1][0],/^Td5 ist ein Fehler\./);assert.equal(log[1][3],2);
 assert.equal(log[2][0],'Ich rechne die Stellung durch …');assert.equal(log[2][3],2);assert.ok(gerechnet.length>2);
 ({F,log,gerechnet,brett,knoepfe}=await u11(fall));assert.equal(await F.beurteilt(Wl.zug(fall.fen,'Qd4'),{fen:fall.fen}),'geht');
 assert.equal(gerechnet.length,2);assert.deepEqual(knoepfe,[['Mehr','Weiter']]);assert.equal(brett.at(-1),fall.fen,'danach die Stellung vor dem Zug');
 const a=datei('app.js');assert.doesNotMatch(a,/Wl\.begruendung\(|Wl\.urteil\(/,'die App rechnet nie alles auf einmal')});

// BE.13: ein Urteil statt zwei; die Zeile „Ich rechne …“ geht weg, sobald das Ergebnis da ist, und steht nie doppelt
test('BE.13: Taktik und Zugkarte sagen nur das dreistufige Urteil; ohne Urteil (Engine aus) den alten Satz, einmal',async()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)));
 assert.doesNotMatch(fn('async function puzzle(','\nasync function tactics('),/say\(`\$\{de\(a\.san\)\}\. Das ist es nicht\.`\)/,'Taktik: kein Urteil vor dem Urteil');
 assert.doesNotMatch(fn('async function zugKarte(','\n// Sicher oder Falle?'),/wl=true;say\(/,'Zugkarte: kein Urteil vor dem Urteil');
 const fall=URTEIL.c4,vorab=['Td5. Das ist es nicht.'];
 for(const [zug,t] of [['Rd5','fehler'],['Qd4','geht'],['Qa6','genau']]){const {F,txt,log}=await u11(fall);
  assert.equal(await F.beurteilt(Wl.zug(fall.fen,zug),{fen:fall.fen},{anders:F.ANDERS,vorab}),t);const x=txt();
  assert.ok(!x.includes(vorab[0]),zug+': nur das dreistufige Urteil');
  const u=log.find(l=>/^\S+ (ist ein Fehler|geht, aber|ist genau)/.test(l[0]));assert.equal(u[2],vorab[0],zug+': das Urteil spricht den alten Clip, bis es vertont ist');assert.equal(x.filter(s=>/ist es nicht|^\S+ (ist ein Fehler|geht, aber|ist genau)/.test(s)).length,1,zug+': '+x.join(' | '))}
 const {F,txt,kurz}=await u11(fall,{wirft:true});assert.equal(await F.beurteilt(Wl.zug(fall.fen,'Rd5'),{fen:fall.fen},{anders:F.ANDERS,vorab}),null);
 assert.equal(txt().filter(s=>s==vorab[0]).length,1,'ohne Urteil der alte Satz');assert.deepEqual(kurz,[['Rd5',[],fall.fen]])});

test('BE.13: „Ich rechne …“ verschwindet mit dem Ergebnis und steht nie doppelt, auch wenn nach dem Urteil die Folge gerechnet wird',async()=>{
 const fall=URTEIL.c4;
 for(const [zug,o,ant] of [['Rd5',{},[]],['Qd4',{},['m']],['Rd5',{wirft:true},[]]]){const r=await u11(fall,{...o,antworten:ant});
  await r.F.beurteilt(Wl.zug(fall.fen,zug),{fen:fall.fen});assert.ok(r.rech.length>=1,zug);assert.equal(r.doppelt(),0,zug+': nie zwei Rechenzeilen');
  assert.ok(r.rech.every(p=>p.weg),zug+': keine Rechenzeile bleibt stehen')}
 const m=Wl.zug(RICHTIG.pflicht.fen,RICHTIG.pflicht.zug),r=await u11(RICHTIG.pflicht,{antworten:['m']});
 await r.F.richtigZeig(RICHTIG.pflicht.fen,m,{back:{fen:m.after,last:m}});assert.equal(r.doppelt(),0);assert.ok(r.rech.length>=2&&r.rech.every(p=>p.weg),'auch nach „Mehr“');
 const a=datei('app.js');assert.equal(a.match(/say\('Ich rechne die Stellung durch …','stat'\)/g).length,2,'nur rechnend() und die Fehlerführung (räumt den Verlauf ab) setzen die Zeile');
 assert.match(a,/\$\('#talk'\)\.replaceChildren\(\)/)});

// BE.15: die Widerlegung wartet nicht – jede Stellung „dauert“ (langsam), der erste Schritt steht, bevor die ganze Folge gerechnet ist
test('BE.15: Taktik nach falschem Zug: Urteil nach zwei Aufrufen, die Folge Zug um Zug, sobald der Schritt gerechnet ist',async()=>{
 const fall=URTEIL.c4,W=await Wl.widerlegung(fall.fen,'Rd5',wie(fall));assert.ok(W.schritte.length>=3,'Folge mit mehreren Schritten');
 const r=await u11(fall,{langsam:true});
 assert.equal(await r.F.beurteilt(Wl.zug(fall.fen,'Rd5'),{fen:fall.fen},{anders:r.F.ANDERS}),'fehler');
 assert.match(r.log[1][0],/^Td5 ist ein Fehler\./);assert.ok(r.log[1][3]<=2,'Aufrufe bis zum Urteil: '+r.log[1][3]);
 const x=r.txt(),i=x.indexOf(de(W.schritte[0].satz));assert.ok(i>1,x.join(' | '));
 assert.ok(r.log[i][3]<=r.log[1][3]+3,'erster Schritt nach höchstens drei weiteren Aufrufen: '+r.log[i][3]);
 assert.ok(r.log[i][3]<r.gerechnet.length,'der erste Schritt kommt vor dem Ende der Rechnung');
 assert.ok(folgt(x,W.schritte,i)>0,'alle Schritte in der Reihenfolge der ganzen Folge');assert.ok(x.includes(de(W.ergebnis.satz)),'Ergebnis der ganzen Folge');
 assert.equal(new Set(r.gerechnet.map(g=>g.fen+g.multi)).size,r.gerechnet.length,'keine Stellung doppelt gerechnet');
 assert.equal(r.doppelt(),0);assert.ok(r.rech.every(p=>p.weg),'keine Rechenzeile bleibt stehen');
 const a=datei('app.js'),fz=a.slice(a.indexOf('async function folgeZeig('),a.indexOf('\n// BE.15'));
 assert.ok(fz.indexOf("choose([['Weiter'")<fz.indexOf('rechnend('),'erst „Weiter“, dann (nur falls nötig) warten: die Lesezeit deckt die Rechnung');
 const n=r.gerechnet.length;await new Promise(z=>setTimeout(z,20));assert.equal(r.gerechnet.length,n,'nach der Karte rechnet nichts weiter');
 assert.doesNotMatch(datei('app.js').slice(datei('app.js').indexOf('async function beurteilt(')),/^.*t=='fehler'\)\{const U=await urteilMehr/m,'Fehler rechnet nicht die ganze Widerlegung vorab')});


// BE.14: Chance verpasst ist keine Widerlegung. f3 (370 → 66) verliert auf der eigenen Zeile kein Material (…De5 Dc1 Ta8): Urteil, dann der
// Satz statt einer Folge stiller Züge, keine weitere Rechnung, neu versuchen; die Lösung (g3) bleibt verdeckt. Td5 bleibt eine Widerlegung.
test('BE.14/BE.18: Fehler ohne Gewinn des Gegners: „<Zug> lässt die Chance aus.“ statt Folge, Lösung verdeckt, Sätze sprechen',async()=>{
 const fall=URTEIL.c4,CH='Der Zug verliert nichts sofort, aber die Stellung bot mehr.';
 for(const [zug,o] of [['f3',{anders:true}],['f3',{}],['f4',{anders:true}],['Qf4',{}]]){const r=await u11(fall),m=Wl.zug(fall.fen,zug);
  assert.equal(await r.F.beurteilt(m,{fen:fall.fen},o.anders?{anders:r.F.ANDERS}:{}),'fehler',zug);const x=r.txt();
  assert.match(x[1],new RegExp('^'+de(m.san)+' lässt die Chance aus\\.'),zug);assert.doesNotMatch(x[1],/ist ein Fehler/,zug);assert.equal(x[2],CH,zug+': '+x.join(' | '));
  assert.equal(r.log[1][2],undefined,zug+': Urteil spricht');assert.equal(r.log[2][2],undefined,zug+': Grund spricht');
  assert.equal(r.gerechnet.length,2,zug+': keine Folge gerechnet, auch keine Faustregel (BE.17: vor der Lösung ohne Rechnung)');assert.ok(!x.includes(de('Deshalb war '+m.san+' ein Fehler.')),zug);
  assert.deepEqual(r.kurz,[[m.san,[],fall.fen]],zug+': neu versuchen');
  if(o.anders)assert.ok(!x.some(s=>/\bg3\b/.test(s)),zug+': Lösung verdeckt');assert.equal(r.doppelt(),0);assert.ok(r.rech.every(p=>p.weg))}
 const r=await u11(fall);await r.F.beurteilt(Wl.zug(fall.fen,'Rd5'),{fen:fall.fen});assert.ok(!r.txt().includes(CH),'Td5 gewinnt einen Bauern: Widerlegung');
 assert.deepEqual(r.txt().slice(-2),['Deshalb war Td5 ein Fehler.',KTR(fall.fen,'Rd5')]);
 const p=FAELLE.pflicht,k=await u11(p);assert.equal(await k.F.beurteilt(Wl.zug(p.fen,'Kg3'),{fen:p.fen},{anders:k.F.ANDERS}),'fehler');
 assert.ok(k.txt().includes(CH),'Kg3 statt Tg4: Springerschachs gewinnen nichts');assert.match(k.txt()[1],/^Kg3 lässt die Chance aus\./);assert.ok(!k.txt().some(s=>/Tg4/.test(s)),'Lösung verdeckt');
 // Db5-b4 (−460, RICHTIG.d72l2): auf der Zeile kein Material, aber der Zug verliert klar – dann die Folge, nicht der Satz
 const d=RICHTIG.d72l2,n=await u11(d);assert.equal(await n.F.beurteilt(Wl.zug(d.fen,'b5b4'),{fen:d.fen}),'fehler');
 assert.ok(!n.txt().includes(CH),'verliert klar: keine verpasste Chance');assert.ok(n.gerechnet.length>2,'die Folge wird gerechnet');
 const a=datei('app.js'),bt=a.slice(a.indexOf('async function beurteilt('),a.indexOf('\n// BE.11: Zug aus der Partie'));
 assert.ok(bt.indexOf('verpasst(R,m)')<bt.indexOf('stueckweise('),'erst entscheiden, dann rechnen')});

// BE.18: die festen Sätze der Karten stehen in saetze.js (KARTE) und damit in alle(), aus dem tools/stimme.mjs die Clips macht;
// in app.js steht keiner mehr als Text, und keiner ist mit null stumm geschaltet.
test('BE.18: feste Sätze der Karten in saetze.js, in alle() und ohne null',()=>{const a=datei('app.js'),A=new Set(alle());
 for(const t of Object.values(KARTE)){const f=t.replace('{zug} ','');assert.ok(A.has(f),f);assert.ok(!a.includes(`'${f}'`)&&!a.includes(`'${t}'`),'nicht mehr in app.js: '+t)}
 for(const k of ['KARTE.anders','KARTE.dein','KARTE.best','KARTE.chance','KARTE.chanceGrund','KARTE.lektionPlan','KARTE.ideeZug'])assert.ok(a.includes(k),k);
 assert.doesNotMatch(a,/say\((?:KARTE\.\w+|anders|CHANCE)[^;]{0,12},null\)|ask\(IDEE_ZUG[^;]*null/,'feste Sätze sprechen');assert.match(a,/\[KARTE\.best,R\.wege\.best\]\]\)if\(W\.schritte\.length\)\{ank=0;say\(k,'stat'\);/,'Wege sprechen');assert.ok(!/\bCHANCE\b/.test(a))});

// BE.19 (PLAN.md 16.1): Rangliste und Gesamtlage hinter „Mehr“, Pointe in der Folge, „Eigene Idee prüfen“. Planstellung
// k2r3r/p5pp/PpN2p2/1P1n4/4p3/R1P1P3/6PP/5RK1 b mit den Werten aus tests/widerlegung-rang.mjs (Tiefe 18); die Tests rechnen nichts.
import {RANG} from './widerlegung-rang.mjs';
const u19=({antworten=[],zuege=[],uhr=0}={})=>{let T=0;const app=datei('app.js'),code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],brett=[],gerechnet=[],fragen=[],q=[...antworten],z=[...zuege];
 const B={set(f){brett.push(f)},flag(){},arrows(){}};
 const analyse=async(fen,{multi})=>{gerechnet.push(fen+' '+multi);T+=uhr;return (RANG.werte[Wl.epd(fen)]||[]).slice(0,multi).map(([cp,,...pv])=>({cp,pv}))};
 const F=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','ask','input','de','still','tick','wrongShow','sonst','ank','Date',code+'\nreturn {richtigZeig,beurteilt,mitIdee,ANDERS,IDEE,IDEE_ZUG}')(
  KARTE,Wl,Fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.length?q.shift():(l.find(x=>x[2])||l[0])[1]},()=>{},
  (t,c,v)=>{log.push([t,c,v,gerechnet.length]);return{remove(){},isConnected:false}},(t,c,v)=>{if(t)fragen.push([t,v])},async()=>({m:Wl.zug(RANG.fen,z.shift())}),
  de,async()=>{},()=>{},async()=>{},x=>e=>x,null,{now:()=>T});
 return {F,log,txt:()=>log.map(x=>ohneWer(x[0])),knoepfe,brett,gerechnet,fragen}};
const W19=Wl.lies(RANG.fen,RANG.werte[Wl.epd(RANG.fen)].map(([cp,,...pv])=>({cp,pv})));
const wieRang=(fen,{alle})=>(RANG.werte[Wl.epd(fen)]||[]).slice(0,alle?new Chess(fen).moves().length:4).map(([cp,,...pv])=>({cp,pv}));

test('BE.19: Sxe3 in der Planstellung: „Mehr“ bringt Gesamtlage und Rangliste ohne Rechnung, die Folge hält bei Txd8 gegen Sxf1 an',async()=>{
 const m=Wl.zug(RANG.fen,'Nxe3'),back={fen:m.after,last:m};
 let r=u19();await r.F.richtigZeig(RANG.fen,m,{back});assert.deepEqual(r.knoepfe,[['Mehr','Weiter']],'einziger Zug: „Mehr“ wie bisher');
 assert.ok(!r.txt().some(t=>/^Nach dem besten Zug|^Die besten Züge/.test(t)),'ohne „Mehr“ keine Rangliste');
 r=u19({antworten:['m'],uhr:1000});const R=await r.F.richtigZeig(RANG.fen,m,{back}),t=r.txt();assert.equal(R.stufe,2);assert.ok(R.gleich.einzig,'Sxe3 ist der einzige Zug');
 const G='Nach dem besten Zug Sxe3 stehst du deutlich schlechter (-3,4).',i=t.indexOf(G);assert.ok(i>0,t.join(' | '));
 assert.equal(t[i+1],de(Wl.rangliste(W19).satz));assert.match(t[i+1],/^Die besten Züge: Sxe3 \(-3,4, deutlich schlechter\), Tde8 /);
 assert.ok(!t.some(x=>/steht auf Platz/.test(x)),'der eigene Zug steht schon in der Liste');
 assert.equal(r.log[i][3],r.log[i-1][3],'Gesamtlage und Rangliste rechnen nichts');assert.equal(r.log[i][1],'stat');assert.equal(r.log[i][2],null,'Sätze mit Zahl bleiben stumm');
 const S=R.folge.schritte,P1=t.indexOf('Hier ist Txd8 richtig, nicht Sxf1. Sxf1 liegt nahe, kostet aber 1,7 Bauern.');
 assert.deepEqual(S.slice(0,3).map(s=>s.san),['Nxe3','Nxd8','Rxd8']);
 assert.ok(P1>t.indexOf(de(S[1].satz))&&P1<t.indexOf(de(S[2].satz)),'Pointe nach Sxd8, vor dem Zug Txd8: '+t.join(' | '));
 assert.ok(r.log[P1][3]-r.log[t.indexOf(de(S[1].satz))][3]<=1,'bis zur Pointe höchstens eine Rechnung (die Stellung vor Txd8 mit allen Zügen), ihre Widerlegung erst auf Wunsch');
 assert.ok(t.indexOf('Hier ist f5 richtig, nicht Td1+. Td1+ liegt nahe, kostet aber 3,0 Bauern.')>t.indexOf(de(S[3].satz)),'zweite Pointe vor f5');
 assert.ok(r.knoepfe.some(k=>k.join()=='Widerlegung zeigen,Weiter'));assert.ok(!t.includes('Deshalb wäre Sxf1 ein Fehler.'),'Widerlegung nur auf Wunsch');
 // auf Wunsch die Widerlegung von Sxf1 (Sc6 …), danach steht das Brett wieder vor Txd8 und die Folge geht weiter
 r=u19({antworten:['m','z']});await r.F.richtigZeig(RANG.fen,m,{back});const u=r.txt(),P=(await Wl.pointen(R.folge,wieRang)).p[0];
 const a=u.indexOf(de(P.satz)),e=u.indexOf(de(P.widerlegung.ergebnis.satz),a);assert.equal(P.widerlegung.schritte[0].san,'Nc6');
 // Sxf1 kostet Stellung, kein Material: wie jede Folge ohne Gewinn ohne „Deshalb wäre …“ (der Pointensatz nennt die Kosten)
 assert.equal(P.widerlegung.ergebnis.art,'nichts');assert.ok(!u.includes('Deshalb wäre Sxf1 ein Fehler.'));
 assert.ok(folgt(u,P.widerlegung.schritte,a)>a&&e>a&&e<u.indexOf(de(S[2].satz)),u.join(' | '));
 assert.ok(r.knoepfe.some(k=>k.join()=='Nochmal zeigen,Zurück zur Folge'));assert.ok(r.brett.includes(S[2].fen),'zurück auf die Stellung vor Txd8');
 assert.equal(r.brett.at(-1),back.fen,'am Ende wieder die Stellung der Karte')});

test('BE.19: Eigene Idee …Td6: Urteil, Widerlegung Td1 mit Fesselung als Folge, Platz 6 von 21; zählt nicht und kehrt zu den Knöpfen der Karte zurück',async()=>{
 const r=u19({antworten:['Eigene Idee prüfen'],zuege:['Rd6']}),k=await r.F.mitIdee({fen:RANG.fen},[['Weiter','w',1]]),t=r.txt();
 assert.equal(k,'w');assert.deepEqual(r.fragen,[[r.F.IDEE_ZUG,undefined]],'BE.18: Aufforderung spricht');
 const R=await Wl.urteilKurz(RANG.fen,'Rd6',wieRang),td6=W19.z.find(e=>e.san=='Rd6'),ich=Wl.rangliste(W19,td6.uci).ich;
 assert.equal(R.urteil.t,'fehler');const a=t.indexOf(de(R.text));assert.ok(a>0,t.join(' | '));
 assert.equal(t[a+1],'Dein Zug Td6 steht auf Platz 6 von 21 (-7,1, deutlich schlechter).');assert.equal(t[a+1],de(ich.satz));assert.equal(r.log[a+1][2],null);
 const W=await Wl.widerlegung(RANG.fen,'Rd6',wieRang);assert.equal(W.schritte[0].san,'Rd1');
 const f=t.findIndex(x=>x.startsWith('Td1 fesselt den Springer auf d5 an den Turm'));assert.ok(f>a+1,t.join(' | '));assert.ok(folgt(t,W.schritte,a)>f);
 // Pointe in der Widerlegung, Zug um Zug: der Lernende verteidigt, Tc8 statt Sxe3; die Stellung lag schon mit allen Zügen im Speicher
 const p=t.indexOf('Hier ist Tc8 richtig, nicht Sxe3. Sxe3 liegt nahe, führt aber ins Matt.');assert.ok(p>f&&p<t.indexOf(de(W.schritte[1].satz)),t.join(' | '));
 assert.ok(r.knoepfe.some(x=>x.join()=='Widerlegung zeigen,Weiter'));assert.equal(new Set(r.gerechnet).size,r.gerechnet.length,'keine Stellung doppelt gerechnet');
 assert.deepEqual(t.slice(-2),['Deshalb war Td6 ein Fehler.',KTR(RANG.fen,'Rd6')]);
 assert.deepEqual(r.knoepfe[0],['Eigene Idee prüfen','Weiter']);assert.deepEqual(r.knoepfe.at(-1),['Eigene Idee prüfen','Weiter'],'danach wieder die Knöpfe der Karte');
 assert.ok(r.knoepfe.some(x=>x.join()=='Nochmal zeigen,Weiter'),'kein „Noch einmal versuchen“: die Idee ist kein Versuch');
 assert.equal(r.brett.at(-1),RANG.fen,'das Brett steht wieder auf der Stellung der Karte');
 // ohne Stellung (Karte ohne Idee) nur die Knöpfe der Karte
 const o=u19();assert.equal(await o.F.mitIdee(null,[['Weiter','w',1]]),'w');assert.deepEqual(o.knoepfe,[['Weiter']])});

test('BE.19: Solange die Aufgabe offen ist (anders), nennt das Urteil weder Rangliste noch Gesamtlage noch Platz',async()=>{
 const r=u19();await r.F.beurteilt(Wl.zug(RANG.fen,'Rd6'),{fen:RANG.fen},{anders:r.F.ANDERS,rang:true});
 assert.ok(!r.txt().some(t=>/Nach dem besten Zug|Die besten Züge|steht auf Platz|Hier ist|Sxe3/.test(t)),r.txt().join(' | '))});

test('BE.19: Taktik, eigene Fehler und Zugkarte bieten nach der Karte „Eigene Idee prüfen“; Note und Protokoll bleiben unberührt',()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)));
 assert.match(fn('async function puzzle(','\nasync function tactics('),/return\{ok:!bad,tipp:tp>0,fehl:bad,sek,clean,id,idee:k1&&\{fen:k1\.f,last:k1\.m,c:wc\}\}/);
 assert.match(a,/if\(r\)\{Ln\.antwort\(LZ,K\.karten\.get\('t\|'\+r\.id\),r\);save\(\)\}await mitIdee\(r\?\.idee,\[\['Nächste Aufgabe',1,1\]\]\)/,'erst bewerten, dann die Idee');
 assert.match(fn('async function mistake(','\nconst faelligeFehler'),/idee:\{fen:x\.fen,c:wc\}\}\}$/);
 assert.match(fn('async function zugKarte(','\n// Sicher oder Falle?'),/idee:\{fen:k\.fen,last,c:wc\}\}\}$/);
 const tr=fn('const train=','\n// ---------- Neue Karten');assert.ok(tr.indexOf('mitIdee(res.idee,')>tr.indexOf('await stepItem(it,se)'));
 assert.match(fn('async function eigene(','\n'),/const r=await uebe\(x\);lebt\(\);const k=await mitIdee\(r\.idee,\[\['Weiter',1,1\],\['Fertig','x'\]\]\)/);
 assert.equal((a.match(/await mitIdee\(\w+\.idee,\[\['Weiter',1,1\]\]\)/g)||[]).length,2,'Fehler aus der Partie und aus der Auswertung');
 const id=fn('async function ideeZeig(','\n// ---------- Taktik');assert.doesNotMatch(id,/Ln\.|addMistake|bump|done\(|S\.(r|th|hist)/,'die Idee zählt nicht');
 assert.match(a,/r=await tue\(it\.x\);lebt\(\);se\.zugabe\(\(performance\.now\(\)-t0\)\/1e3\);pruefPlan\(\);return\{idee:r\?\.idee\}\}/,'Fehlerkarte der Kur (tue → uebe)');
 assert.match(id,/beurteilt\(m,\{fen:I\.fen,last:I\.last\},\{knopf:'Weiter',rang:true,c:I\.c\}\)/,'ohne anders: die Aufgabe ist gelöst')});

test('BE.22: Rangliste und „Eigene Idee prüfen“ rechnen die Stellung einmal (Speicher der Karte): derselbe Zug, derselbe Wert',async()=>{
 const m=Wl.zug(RANG.fen,'Nxe3'),z2=W19.z[1],c=new Map(),r=u19({antworten:['m']}),L=Wl.rangliste(W19,z2.uci),alle=RANG.fen+' '+new Chess(RANG.fen).moves().length;
 await r.F.richtigZeig(RANG.fen,m,{back:{fen:m.after,last:m},c});assert.ok(r.txt().includes(de(L.satz)),r.txt().join(' | '));
 assert.equal(r.gerechnet.filter(g=>g==alle).length,1);assert.ok(L.z.some(x=>x.uci==z2.uci&&x.zahl==L.ich.zahl));
 const i=u19({antworten:['Eigene Idee prüfen'],zuege:[z2.san]});assert.equal(await i.F.mitIdee({fen:RANG.fen,c},[['Weiter','w',1]]),'w');
 assert.ok(!i.gerechnet.some(g=>g.startsWith(RANG.fen+' ')),'die Idee rechnet die Stellung der Karte nicht neu: '+i.gerechnet.join(' | '));
 assert.ok(i.txt().includes(de(L.ich.satz)),i.txt().join(' | '))});

test('BE.22: Gesamtlage, Rangliste und Platz jenseits von 9,9 Bauern nur mit dem Wort, Matt als „Matt in n“ (WL.10)',()=>{
 const a=datei('app.js'),code=a.slice(a.indexOf('function rangZeig('),a.indexOf('// „geht“ auf „Mehr“')),log=[];
 const zeig=new Function('Wl','say','de','ank',code+'\nreturn rangZeig')(Wl,(t,c,v)=>log.push([t,c,v]),de,0);
 const roh=RANG.werte[Wl.epd(RANG.fen)],w=cps=>Wl.lies(RANG.fen,roh.map(([,,...pv],i)=>({cp:cps(i),pv}))),td6=W19.z.find(e=>e.san=='Rd6').uci;
 // Befund vom 28.12.: alles verloren, der beste Zug -31,7
 zeig(w(i=>-3170-i),td6);assert.deepEqual(log.map(x=>x[0]),['Nach dem besten Zug Sxe3 ist die Partie für dich verloren.',
  'Die besten Züge: Sxe3 (verloren), Tde8 (verloren), Sc7 (verloren) und Tc8 (verloren).','Dein Zug Td6 steht auf Platz 6 von 21 (verloren).']);
 log.length=0;zeig(w(i=>[9970,3170,120,-340][i]??-3170-i),td6);assert.deepEqual(log.map(x=>x[0]),['Nach dem besten Zug Sxe3 ist die Partie für dich gewonnen (Matt in 3).',
  'Die besten Züge: Sxe3 (Matt in 3, gewonnen), Tde8 (gewonnen), Sc7 (+1,2, leicht besser) und Tc8 (-3,4, deutlich schlechter).','Dein Zug Td6 steht auf Platz 6 von 21 (verloren).']);
 assert.ok(log.every(x=>x[1]=='stat'&&x[2]===null&&!/null|undefined|\d\d,\d/.test(x[0])),'Sätze mit Zahl bleiben stumm, nie eine Zahl über 9,9')});

// BE.17 (PLAN.md Abschnitt 16): Faustregel nach Urteil und Begründung, Werte aus faustregeln-wert.json (eingefroren, Tiefe 22)
const FRW=J('faustregeln-wert.json').anwendung,KONTROLLE_TAUSCH='Der Gedanke war vertretbar, aber vor dem Tausch steht die Kontrolle. Mein Zug: Was ist seine stärkste Antwort? Erst Schachs, dann Schlagzüge, dann Drohungen.';
// vor der Lösung rechnet die Faustregel nichts: anwendung wirft
const FR_NIE={...Fr,anwendung:()=>{throw Error('vor der Lösung keine Anwendung')}};
const u17=(fall,{antworten=[],fr=Fr}={})=>{const app=datei('app.js'),code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],gerechnet=[],geuebt=[],q=[...antworten];
 const B={set(){},flag(){},arrows(){}};
 const analyse=async(fen,{multi})=>{gerechnet.push(fen);return (fall.werte[Wl.epd(fen)]||[]).slice(0,multi).map(([cp,,...pv])=>({cp,pv}))};
 const F=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','de','still','tick','wrongShow','sonst','ank','Date','ENDSPIELE','LESSONS','ending','lesson','$','K','LZ',
  code+'\nreturn {beurteilt,partieZeig,richtigZeig,mitIdee,faustSag,ANDERS,ueben:()=>UEBEN,setze:v=>{UEBEN=v}}')(
  KARTE,Wl,fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.length?q.shift():(l.find(x=>x[2])||l[0])[1]},()=>{},
  (t,c,v,o)=>{log.push([t,c,v,gerechnet.length,o]);return{remove(){},isConnected:false}},de,async()=>{},()=>{},async()=>{},x=>e=>x,null,{now:()=>0},
  ENDSPIELE,LESSONS,async E=>{geuebt.push(E.id);return{ok:true}},async L=>{geuebt.push(L.id)},()=>({replaceChildren(){}}),null,null);
 return {F,log,txt:()=>log.map(x=>ohneWer(x[0])).filter(x=>x!=RECHNEN),knoepfe,gerechnet,geuebt,q}};
import {ENDSPIELE} from '../endspiele.js';import {LESSONS} from '../lessons.js';

test('BE.17: Pflichtfall …Td8 als Partiezug: Widerlegung zuerst, dann nur der Satz zur Kontrolle, kein Knopf, keine zweite Widerlegung',async()=>{
 const fall=FRW.pflicht,{F,txt,knoepfe}=u17(fall);await F.partieZeig(fall.fen,'Rd8');const t=txt();
 const W=await Wl.widerlegung(fall.fen,'Rd8',wie(fall));assert.equal(W.schritte[0].san,'Qg4+');assert.notEqual(W.ergebnis.art,'nichts','der Zug scheitert taktisch');
 assert.equal(t[0],'In der Partie kam Td8.');assert.ok(folgt(t,W.schritte,1)>1,t.join(' | '));
 assert.equal(t.filter(x=>x==de(W.schritte[0].satz)).length,1,'die Widerlegung steht einmal da');
 assert.deepEqual(t.slice(-2),['Deshalb war Td8 ein Fehler.',KONTROLLE_TAUSCH],'erst die Widerlegung, dann der Satz zur Kontrolle (Blickschule, Frage 4)');
 assert.equal(Fr.kontrolle('figuren-tauschen'),KONTROLLE_TAUSCH);assert.ok(!t.some(x=>/^Dein Gedanke|Das gilt, wenn/.test(x)),'bei Vorrang nicht die drei Sätze');
 assert.deepEqual(knoepfe.at(-1),['Nochmal zeigen','Weiter'],'der Satz steht vor den Knöpfen');assert.equal(F.ueben(),null,'mit Vorrang kein „Weiterüben“');
 // derselbe Zug als Versuch (Fehlerkarte, Taktik mit anders): das Urteil nennt die Faustregel zum Tausch, die Kontrolle folgt der Widerlegung
 const A=await Fr.anwendung(fall.fen,'Rd8',wie(fall));assert.ok(A.vorrang,'die Anwendung sieht denselben Vorrang wie die gezeigte Folge');assert.equal(A.kontrolle,KONTROLLE_TAUSCH);
 for(const o of [{},{anders:true}]){const r=u17(fall,{fr:FR_NIE});assert.equal(await r.F.beurteilt(Wl.zug(fall.fen,'Rd8'),{fen:fall.fen},o.anders?{anders:r.F.ANDERS}:{}),'fehler');const x=r.txt();
  assert.match(x[0],/^Td8 ist ein Fehler\..*Mit einem Mehrbauern zu tauschen ist eine gute Faustregel\./);assert.deepEqual(x.slice(-2),['Deshalb war Td8 ein Fehler.',KONTROLLE_TAUSCH]);
  if(o.anders)assert.ok(!x.some(s=>/\bDf3\b/.test(s)),'Lösung verdeckt')}});

test('BE.17/BE.21: Regel gilt (Turm auf die siebte Reihe, Lucena), Zug richtig: auch auf „Mehr“ keine Faustregel; „Weiterüben“ kehrt zurück',async()=>{
 for(const [k,id] of [['tl1','kurze-seite'],['tm1','lucena']]){const fall=FRW[k],m=Wl.zug(fall.fen,fall.zug),A=await Fr.anwendung(fall.fen,fall.zug,wie(fall));
  assert.equal(A.pruefung.gilt,true,k);assert.equal(A.vorrang,null,k);assert.ok(A.text,k);
  for(const antworten of [[],['m']]){const r=u17(fall,{antworten,fr:FR_NIE});await r.F.richtigZeig(fall.fen,m,{back:{fen:m.after,last:m}});const t=r.txt();
   assert.ok(!t.includes(de(A.text))&&!t.some(x=>/^Dein Gedanke|Das gilt, wenn|^Der Gedanke war/.test(x)),k+' '+antworten+': nach einem richtigen Zug nie (BE.21) | '+t.join(' | '));
   assert.equal(r.F.ueben(),null,k)}
  // am Ende der Karte: „Weiterüben“ startet die Übung hier und kehrt zu den Knöpfen der Karte zurück, danach ohne den Knopf
  const E=ENDSPIELE.find(e=>e.id==id),r=u17(fall);r.F.setze({art:'endspiel',id});r.q.push('Weiterüben');
  const k2=await r.F.mitIdee(null,[['Weiter','w',1]]);assert.deepEqual(r.geuebt,[id]);assert.equal(k2,'w');
  assert.deepEqual(r.knoepfe,[[`Weiterüben: ${E.titel}`,'Weiter'],['Weiter']],k);assert.equal(r.F.ueben(),null)}});

test('BE.17: Regel gilt nicht, ohne Taktik (König und Bauer gegen König, Opposition): drei Sätze bei der eigenen Idee, vor der Lösung nichts',async()=>{
 const fall=FRW.kpk3,m=Wl.zug(fall.fen,fall.zug),A=await Fr.anwendung(fall.fen,fall.zug,wie(fall));assert.equal(A.pruefung.gilt,false);assert.equal(A.vorrang,null);
 let r=u17(fall);assert.equal(await r.F.beurteilt(m,{fen:fall.fen},{knopf:'Weiter',rang:true}),'fehler');let t=r.txt();
 const i=t.indexOf(de(A.saetze[0]));assert.deepEqual(t.slice(i,i+3),A.saetze.map(de),t.join(' | '));assert.ok(de(A.saetze[2]).endsWith(' '+Fr.FEST.kpkOpposition),'Grund: der andere König hält den Bauern');assert.deepEqual(r.F.ueben(),A.verweis);
 assert.deepEqual(r.log.filter(x=>x[0]!=RECHNEN).slice(i,i+3).map(x=>x[2]),[de(A.saetze[0]),de(A.saetze[1]),null],'BE.23: Sätze 1 und 2 sprechen, Satz 3 (mit Zügen) bleibt stumm');
 assert.ok(i>0,'nach dem Urteil');assert.ok(ENDSPIELE.some(e=>e.id==A.verweis.id));
 for(const o of [{},{anders:true}]){r=u17(fall,{fr:FR_NIE});assert.equal(await r.F.beurteilt(m,{fen:fall.fen},o.anders?{anders:r.F.ANDERS}:{}),'fehler');t=r.txt();
  assert.ok(!t.some(x=>/^Dein Gedanke|Das gilt, wenn|^Der Gedanke war/.test(x)),'vor der Lösung (Fehlerkarte, Taktik): Satz drei nennt den besten Zug');
  assert.ok(!t.some(x=>x.includes(de(A.best.san))),t.join(' | '));assert.equal(r.F.ueben(),null)}});

// BE.21: meldet faustregeln.js eine Absicht als nicht eindeutig (FR.5, Feld eindeutig), schweigt die Karte zur Regel ganz, auch der Satz zur Kontrolle
test('ZG.5: Satz drei der Faustregel bekommt seine Stellung mit; die Schicht spielt dort genau die Abwicklung bzw. den Zug',async()=>{
 const Zg=await import('../zeigen.js'),arten=new Set,LEER='8/8/8/8/8/8/8/K6k w - - 0 1';
 for(const [k,fall] of Object.entries(FRW)){if(!fall.zug)continue;const m=Wl.zug(fall.fen,fall.zug),A=await Fr.anwendung(fall.fen,fall.zug,wie(fall));if(!A.saetze.length||A.vorrang||!A.fertig)continue;
  const r=u17(fall);r.F.faustSag(A);const L=r.log.slice(-3),s3=de(A.saetze[2]);assert.deepEqual(L.map(x=>x[0]),A.saetze.map(de),k);
  assert.deepEqual(L.slice(0,2).map(x=>x[4]),[undefined,undefined],k+': Sätze 1 und 2 ohne Stellung');const fen=L[2][4]?.fen,ab=A.abwicklung;
  const z=Zg.vorfuehrung(s3,{fen,brett:LEER}).bilder.filter(b=>b.zug!=null).map(b=>b.zug);
  if(Fr.REGEL[A.regel.id].pruefung=='endspiel'){arten.add(ab.schritte.length?'ab':'still');assert.equal(fen,m.after,k);assert.deepEqual(z,ab.schritte.map(s=>s.san),k+' | '+s3)}
  else{arten.add('zug');assert.match(s3,/^Hier (ist|kostet) /,k);assert.equal(fen,fall.fen,k);assert.deepEqual(z,[m.san],k+': nur der eigene Zug, nicht der beste dahinter | '+s3)}}
 assert.deepEqual([...arten].sort(),['ab','still','zug'],'alle Arten von Satz drei');
 const fall=FRW.kpk3,r=u17(fall);await r.F.beurteilt(Wl.zug(fall.fen,fall.zug),{fen:fall.fen},{knopf:'Weiter',rang:true});
 const A=await Fr.anwendung(fall.fen,fall.zug,wie(fall)),x=r.log.find(y=>y[0]==de(A.saetze[2]));assert.equal(x?.[4]?.fen,Wl.zug(fall.fen,fall.zug).after,'auch über beurteilt')});

test('BE.21: Absicht nicht eindeutig: nach der Widerlegung kein Satz zur Faustregel, auch nicht zur Kontrolle',async()=>{
 const fall=FRW.pflicht,zwei=x=>x?.regel?{...x,regel:{...x.regel,eindeutig:false}}:x,
  MEHRDEUTIG={...Fr,erkenne:(f,z)=>Fr.erkenne(f,z).map(r=>({...r,eindeutig:false})),anwendung:async(...a)=>zwei(await Fr.anwendung(...a))};
 let r=u17(fall);await r.F.partieZeig(fall.fen,'Rd8');assert.equal(r.txt().at(-1),KONTROLLE_TAUSCH,'eindeutig (heute): wie BE.17');
 r=u17(fall,{fr:MEHRDEUTIG});await r.F.partieZeig(fall.fen,'Rd8');const t=r.txt();
 assert.equal(t.at(-1),'Deshalb war Td8 ein Fehler.',t.join(' | '));assert.ok(!t.some(x=>/^Dein Gedanke|Das gilt, wenn|^Der Gedanke war/.test(x)));assert.equal(r.F.ueben(),null)});

test('BE.17: Einbau: Fehlerkarte, Taktik, Zugkarte und Partiezug rufen die Faustregel; jede Übung der Regeln gibt es; offline',()=>{
 const a=datei('app.js');assert.match(a,/import \* as Fr from '\.\/faustregeln\.js'/);assert.match(datei('sw.js'),/'faustregeln\.js'/);
 assert.match(a,/nach:\(\)=>faustFolge\(back\.fen,m,F\.W\?\.ergebnis,c,\{voll,ohne1\}\)/,'beurteilt (Fehlerkarte, Taktik, Zugkarte, eigene Idee) nach der Widerlegung');
 assert.match(a,/const voll=!!knopf&&!anders/,'die ganze Anwendung nur, wenn die Aufgabe gelöst ist');
 assert.match(a,/widerlegt\(pm,\{fen\},\{knopf:'Weiter',faust:c\}\)/,'Partiezug');assert.doesNotMatch(a.slice(a.indexOf('async function richtigZeig('),a.indexOf('\nconst IDEE=')),/faust/,'BE.21: richtiger Zug nie');
 assert.doesNotMatch(a,/start\([^)]*ending\(uebung/,'Weiterüben verlässt die Karte nicht');
 for(const r of Fr.KATALOG)if(r.verweis)assert.ok(r.verweis.art=='endspiel'?ENDSPIELE.some(e=>e.id==r.verweis.id):LESSONS.some(l=>l.id==r.verweis.id),r.id);
 for(const id of ['quadrat','schluesselfelder','opposition','randbauer','halten','philidor'])assert.ok(ENDSPIELE.some(e=>e.id==id),id)});

// BE.20 (PLAN.md 16.2): Denkimpuls als erste Stufe des Tipps, Folgeentscheidungen in der Folge, Merksatz am Ende. Planstellung und
// Werte wie BE.19 (tests/widerlegung-rang.mjs, Tiefe 18); input zieht auf der Stellung, die das Brett zuletzt zeigt.
const u20=({antworten=[],zuege=[]}={})=>{const app=datei('app.js'),code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],brett=[],gerechnet=[],fragen=[],q=[...antworten],z=[...zuege];
 const B={set(f){brett.push(f)},flag(){},arrows(){}};
 const analyse=async(fen,{multi})=>{gerechnet.push(fen+' '+multi);return (RANG.werte[Wl.epd(fen)]||[]).slice(0,multi).map(([cp,,...pv])=>({cp,pv}))};
 const F=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','ask','input','de','still','tick','wrongShow','sonst','ank','Date',code+'\nreturn {richtigZeig,tippMitImpuls,merkSag,impulsSatz}')(
  KARTE,Wl,Fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.length?q.shift():(l.find(x=>x[2])||l[0])[1]},()=>{},
  (t,c,v)=>{log.push([t,c,v,gerechnet.length]);return{remove(){},isConnected:false}},(t,c,v)=>{if(t)fragen.push([t,v,brett.at(-1)])},async()=>({m:Wl.zug(brett.at(-1),z.shift())}),
  de,async()=>{},()=>{},async()=>{},x=>e=>x,null,Date);
 return {F,log,txt:()=>log.map(x=>ohneWer(x[0])),knoepfe,brett,gerechnet,fragen}};
const ent20=(gesehen=[])=>{const l=[];return{n:0,pointe:false,gesehen:new Set(gesehen),log:(E,r,sek)=>l.push([E.erwartet.san,r.t,sek>=0]),l}};
const IMPULS='Dein Turm auf d8 ist angegriffen. Musst du ihn wegziehen, oder hast du eine eigene Drohung?';

test('BE.20: Tipp zeigt erst den Denkimpuls (angegriffener Turm, nicht Sxe3), dann die alten Stufen; Urteil und Begründung rechnen ihn nicht neu',async()=>{
 const r=u20(),c=new Map(),st=[],t=r.F.tippMitImpuls(RANG.fen,c,k=>st.push(k));
 await t();assert.deepEqual(r.txt().filter(x=>!x.startsWith('Ich rechne')),[IMPULS]);assert.deepEqual(st,[],'erste Stufe: nur der Impuls');
 const L=r.log.find(x=>x[0]==IMPULS);assert.equal(L[2],null,'Satz mit Feld bleibt stumm');assert.doesNotMatch(IMPULS,/Sxe3|Nxe3|\be3\b/);
 assert.equal(r.gerechnet.length,2,'zwei Rechnungen: alle Züge und Nullzug');
 await t();await t();assert.deepEqual(st,[0,1],'dann die alten Stufen ab 0');assert.equal(r.gerechnet.length,2);
 // derselbe Speicher: die Begründung nach dem richtigen Zug braucht für den ersten Absatz keine neue Rechnung, der Merksatz am Ende auch nicht
 const m=Wl.zug(RANG.fen,'Nxe3');await r.F.richtigZeig(RANG.fen,m,{back:{fen:m.after,last:m},c});assert.equal(r.gerechnet.length,2,r.gerechnet.join(' | '));
 const M=await r.F.merkSag(RANG.fen,c,{pointe:true});assert.equal(r.gerechnet.length,2);
 assert.equal(M.satz,'Wird eine Figur angegriffen, prüfe zuerst den Gegenangriff. Rechne bis zum Ende des Schlagabtauschs.');assert.deepEqual(r.log.at(-1).slice(0,2),[M.satz,'good']);
 assert.equal((await r.F.merkSag(RANG.fen,c)).satz,Wl.FEST.merkGegen,'ohne Pointe ohne den zweiten Satz');assert.equal(r.gerechnet.length,2)});

test('BE.20: Ohne Denkimpuls (Engine aus) beginnt der Tipp mit der alten ersten Stufe; zieht der Lernende während der Rechnung, schweigt er',async()=>{
 const fen='8/8/8/4k3/8/8/3PK3/8 w - - 0 1',r=u20(),st=[],t=r.F.tippMitImpuls(fen,new Map(),k=>st.push(k));await t();assert.deepEqual(st,[0]);await t();assert.deepEqual(st,[0,1]);
 assert.ok(!r.txt().some(x=>/angegriffen|droht/.test(x)));
 const s=u20(),st2=[];let steht=false;const t2=s.F.tippMitImpuls(RANG.fen,new Map(),k=>st2.push(k),()=>steht);await t2();
 assert.ok(!s.txt().includes(IMPULS),'Stellung steht nicht mehr: kein Impuls');assert.deepEqual(st2,[]);steht=true;await t2();assert.deepEqual(st2,[0]);
 assert.equal(s.F.impulsSatz(RANG.fen,null),null)});

test('BE.20: Nach Sxe3 spielt das Brett Sxd8 und wartet auf den Zug; Txd8 ist genau, Td1+ verlockend; höchstens zwei Entscheidungen, beide im Protokoll',async()=>{
 const m=Wl.zug(RANG.fen,'Nxe3'),back={fen:m.after,last:m},ent=ent20(),r=u20({antworten:['m'],zuege:['Rxd8','Rd1+']});
 const R=await r.F.richtigZeig(RANG.fen,m,{back,ent}),S=R.folge.schritte,t=r.txt();
 assert.deepEqual(S.slice(0,5).map(s=>s.san),['Nxe3','Nxd8','Rxd8','Rc1','f5']);
 assert.deepEqual(r.fragen.map(f=>f.slice(0,2)),[['Nach Sxd8 bist du wieder am Zug.',null],['Nach Tc1 bist du wieder am Zug.',null]]);
 assert.equal(r.fragen[0][2],S[2].fen,'das Brett steht nach Sxd8, vor dem Zug des Lernenden');assert.equal(r.fragen[1][2],S[4].fen);
 assert.ok(t.indexOf(de(S[1].satz))<t.findIndex(x=>x.startsWith('Txd8 ist genau.')),'erst spielt das Brett Sxd8');
 const g=r.log.find(x=>x[0].startsWith('Txd8 ist genau.'));assert.ok(g,t.join(' | '));assert.equal(g[0],'Txd8 ist genau. Hier ist Txd8 richtig, nicht Sxf1. Sxf1 liegt nahe, kostet aber 1,7 Bauern.');
 assert.equal(g[1],'good');assert.equal(g[2],null);
 const v=r.log.find(x=>x[0].includes('Hier ist f5 richtig, nicht Td1+'));assert.ok(v,t.join(' | '));assert.equal(v[1],'trap');assert.ok(!v[0].startsWith('Hier ist'),'erst das Urteil über den eigenen Zug');
 assert.ok(t.indexOf(v[0])<t.lastIndexOf(de(S[4].satz)),'danach spielt die Folge den erwarteten Zug');
 assert.deepEqual(ent.l,[['Rxd8','richtig',true],['f5','verlockend',true]]);assert.equal(ent.n,2);assert.equal(ent.pointe,true);
 assert.ok(r.knoepfe.some(k=>k.join()=='Widerlegung zeigen,Weiter'),'verlockend: Widerlegung auf Wunsch');
 assert.ok(!t.includes('Hier ist Txd8 richtig, nicht Sxf1. Sxf1 liegt nahe, kostet aber 1,7 Bauern.'),'keine Erklärung vorab an der gefragten Stelle');
 assert.equal(r.brett.at(-1),back.fen,'am Ende wieder die Stellung der Karte');
 // „Nochmal zeigen“ fragt nicht noch einmal
 const r2=u20({antworten:['m','z'],zuege:['Rxd8','f5']}),e2=ent20();await r2.F.richtigZeig(RANG.fen,m,{back,ent:e2});assert.equal(e2.n,2);assert.equal(r2.fragen.length,2);
 assert.deepEqual(e2.l.map(x=>x[1]),['richtig','richtig'])});

test('BE.20: An Stellungen, an denen der Lernende schon gezogen hat, und nach zwei Entscheidungen erklärt die Folge wie BE.19; ohne ent fragt sie nie',async()=>{
 const m=Wl.zug(RANG.fen,'Nxe3'),back={fen:m.after,last:m};let r=u20({antworten:['m']});const R=await r.F.richtigZeig(RANG.fen,m,{back}),S=R.folge.schritte;
 assert.deepEqual(r.fragen,[]);assert.ok(r.txt().includes('Hier ist Txd8 richtig, nicht Sxf1. Sxf1 liegt nahe, kostet aber 1,7 Bauern.'));
 const e=ent20([S[2].fen]);r=u20({antworten:['m'],zuege:['Rd1']});await r.F.richtigZeig(RANG.fen,m,{back,ent:e});const t=r.txt();
 assert.ok(t.includes('Hier ist Txd8 richtig, nicht Sxf1. Sxf1 liegt nahe, kostet aber 1,7 Bauern.'),'schon gezogen: erklärt');
 assert.deepEqual(r.fragen.map(f=>f[0]),['Nach Tc1 bist du wieder am Zug.']);assert.deepEqual(e.l.map(x=>x[1]),[Wl.entscheide((await Wl.entscheidungen(S.length?R.folge:null,wieRang)).e[1],'Rd1').t]);
 const voll={...ent20(),n:Wl.K.ENTSCHEIDUNG_MAX};r=u20({antworten:['m']});await r.F.richtigZeig(RANG.fen,m,{back,ent:voll});assert.deepEqual(r.fragen,[]);assert.ok(r.txt().some(x=>x.startsWith('Hier ist f5 richtig')))});

test('BE.20: Einbau: Taktik und Fehlerkarte mit Speicher, Tipp, Folgeentscheidung und Merksatz; Blickschule geführt vor Frage 4; Protokoll',()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)));
 const pu=fn('async function puzzle(','\nasync function tactics('),mi=fn('async function mistake(','\nconst faelligeFehler'),bs=fn('async function bsGefuehrt(','\n// Schritt 4 und Form F');
 assert.match(pu,/if\(i==1\)return\(tp1\?\?=tippMitImpuls\(f,wc,st,\(\)=>c\.fen\(\)==f\)\)\(\);st\(h\+\+\)/,'Taktik: Impuls nur beim ersten Zug');
 assert.match(pu,/richtigZeig\(k1\.f,k1\.a,\{back:\{fen:k1\.f,last:k1\.m\},c:wc,ent\}\);lebt\(\);await merkSag\(k1\.f,wc,\{pointe:ent\.pointe,regel:MERK_REGEL\}\)/);
 assert.match(mi,/const tipp=tippMitImpuls\(x\.fen,wc,k=>\{if\(d\?\.tipp&&!k\)say\(d\.tipp\);/);assert.match(mi,/\['Tipp',\(\)=>\{h\+\+;tipp\(\)\}\]/);
 assert.match(mi,/richtigZeig\(x\.fen,m,\{frueher:x\.san,back:\{fen:m\.after,last:m\},dann,urteil:false,c:wc,ent\}\)/);
 assert.match(mi,/if\(!d\?\.merksatz\)\{await merkSag\(x\.fen,wc,\{pointe:ent\.pointe,regel:MERK_REGEL\}\);lebt\(\)\}/,'höchstens ein Merksatz');
 assert.match(bs,/imp=impuls\(A\.fen,new Map\(\)\);/);assert.doesNotMatch(fn('async function bsFrei(','\n// Ergebnis speichern'),/impuls/,'Form F ohne Hilfe');assert.ok(bs.indexOf('impulsSatz(A.fen')>bs.indexOf('if(n==4)')&&bs.indexOf('impulsSatz(A.fen')<bs.indexOf("say('Zieh deinen Zug.')"),'vor dem eigenen Zug, nach Frage 1 bis 3');
 assert.doesNotMatch(fn('async function ideeZeig(','\n// BE.20 (PLAN.md 16.2)'),/ent/,'die eigene Idee fragt nicht und zählt nicht');
 assert.doesNotMatch(fn('async function zugKarte(','\n// Sicher oder Falle?'),/tippMitImpuls|merkSag/,'Zugkarte: Ziel ist der Lektionszug, nicht der beste der Engine');
 // Protokoll: entNeu aus app.js, jede Antwort mit eigener Art, die Note der Karte bleibt
 const src=a.slice(a.indexOf('const entNeu='),a.indexOf('}});',a.indexOf('const entNeu='))+4),LZ=Ln.neuerStand();let n=0;
 const entNeu=new Function('LZ','Ln','Wl','save',src+'\nreturn entNeu')(LZ,Ln,Wl,()=>n++),e=entNeu(['x']);assert.ok(e.gesehen.has('x'));assert.equal(e.n,0);
 const E={fen:RANG.fen,erwartet:{san:'Nxe3',uci:'d5e3'}};e.log(E,{t:'richtig'},4.24);e.log(E,{t:'verlockend'},2);e.log(E,{t:'gleich'},1);
 assert.deepEqual(LZ.log.map(x=>[x.k,x.y,x.id,x.o,x.s]),[['a','folge','fe:'+Wl.epd(RANG.fen)+':d5e3',1,4.2],['a','folge','fe:'+Wl.epd(RANG.fen)+':d5e3',0,2],['a','folge','fe:'+Wl.epd(RANG.fen)+':d5e3',1,1]]);
 assert.equal(n,3);assert.deepEqual(Ln.trefferquote(LZ,{typ:'folge'}).n,3);assert.deepEqual(Ln.minutenJeKompetenz(LZ),{},'keine Kompetenz: zählt nicht als Übungszeit einer Karte')});

// ---------- BE.23 Sprechen, was Ton hat: warum.json (warum, nicht, plan), Gegnerplan und Pläne des Begleiters, Faustregel-Sätze 1 und 2
test('BE.23: Sätze aus warum.json und Begleiter haben Ton und sprechen; Faustregel-Absatz in drei Sätzen',async()=>{
 const {TEXTE}=await import('../tools/stimme.mjs'),{segments,hash}=await import('../voice.js'),{BE}=await import('../saetze.js');
 const h=new Set(Object.values(TEXTE).flatMap(p=>Object.keys(p))),da=k=>h.has(hash(k)),j=f=>JSON.parse(datei(f));let n=0;
 for(const e of Object.values(j('warum.json').e))for(const t of [e.warum,...(e.nicht||[]).map(x=>x.s),e.plan?.s])if(t){n++;assert.ok(segments(de(t),da),'warum.json ohne Ton: '+t)}
 for(const e of Object.values(j('begleiter.json').e))for(const t of [e.gegnerplan,...(e.plaene||[]).map(p=>p.t)])if(t){n++;assert.ok(segments(t,da),'begleiter.json ohne Ton: '+t)}
 assert.ok(n>=300,n+' Sätze');
 const a=datei('app.js');assert.doesNotMatch(a,/say\(de\((W\.warum|n\.s|W\.plan\.s)\),'\w*',null\)/,'Zugkarte: warum.json-Sätze ohne null');assert.doesNotMatch(a,/say\(E\.ende,'stat',null\)/);
 // begleite aus app.js mit dem echten Begleiter: Gegnerplan und Pläne mit Stimme, Sätze mit Zug oder Zahl stumm
 const z=a.slice(a.indexOf('const BGK='),a.indexOf('\n',a.indexOf('const BGK='))),begleite=new Function('Ln','Bg','de','BE',z+'\nreturn begleite')(Ln,Bg,de,BE);
 const s=['d4','Nf6','Bf4','c5'],x=begleite(GB,s,{stufe:0,gesagt:new Set}),e=Bg.eintrag(GB,s);
 assert.ok(x.some(y=>y.t==e.gegnerplan&&y.v==e.gegnerplan),JSON.stringify(x));for(const p of e.plaene)assert.ok(x.some(y=>y.t==p.t&&y.v==p.t),p.t);
 for(const y of x)if(/Im Repertoire folgt|droht|Meist kommt/.test(y.t))assert.equal(y.v,null,y.t);else if(y.v!=null)assert.ok(segments(y.v,da),y.v);
 assert.match(datei('baum.js'),/say\(b\.t,b\.cls,einmal\(b\.v\?\?sprechfassung\(b\.t\)\)\)/);   // ST.2: ohne v die Sprechfassung
 // Faustregel: Sätze 1 und 2 stehen je Regel fest (ohne Zug und Zahl), Satz 3 nicht; app.js gibt sie einzeln aus
 for(const r of Object.values(Fr.REGEL))for(const t of [(r.art=='rat'?Fr.FEST.gedanke:Fr.FEST.faustregel).replace('{regel}',r.regel),Fr.FEST.bedingung.replace('{gilt}',r.gilt).replace('{nicht}',r.nicht)]){
  assert.doesNotMatch(t,/[{}]|…\S/,t);assert.equal(de(t),t)}
 assert.match(a,/S\.forEach\(\(t,i\)=>i<S\.length-1\?say\(de\(t\),'',de\(t\)\):say\(de\(t\),'',null,\{fen:f3\}\)\)/)});

// BE.24: Der Service Worker räumt Tonpakete auf, die der Tonindex nicht mehr nennt (beim Aktivieren und nach neu geladenem
// Index); gültige Pakete bleiben offline. Nachgestellter Cache, Netz und Ereignisse; der echte Tonindex wird nicht gelesen.
import vm from 'node:vm';
test('BE.24: sw.js räumt alte Tonpakete aus sc-ton-b, gültige Pakete bleiben offline',async()=>{
 const O='https://sc.test/app/',TI=['audio','index.json'].join('/'),SW=datei('sw.js'),C=SW.match(/const C='([^']+)'/)[1],AU='sc-ton-b',
  store=new Map(),netz={},L={},bremse={},key=r=>new URL(typeof r=='string'?r:r.url,O+'sw.js').href,
  box=n=>{if(!store.has(n))store.set(n,new Map());return store.get(n)},
  cache=n=>{const m=box(n);return{match:async(r,o)=>{let k=key(r);if(o?.ignoreSearch)k=k.split('?')[0];return m.get(k)?.clone()},put:async(r,v)=>{m.set(key(r),v)},
   keys:async()=>[...m.keys()].map(u=>new Request(u)),delete:async r=>m.delete(key(r)),addAll:async()=>{},add:async()=>{}}},
  caches={open:async n=>cache(n),keys:async()=>[...store.keys()],delete:async n=>store.delete(n)},
  fetch=async r=>{await bremse.p;const b=netz[key(r)];if(b===undefined)throw TypeError('offline');return b===null?new Response('',{status:404}):new Response(b)},
  self={location:new URL(O+'sw.js'),addEventListener:(t,f)=>L[t]=f,clients:{claim:async()=>{},matchAll:async()=>[]},registration:{scope:O},skipWaiting:()=>{}};
 vm.runInNewContext(SW,{self,caches,fetch,URL,Request,Response,setTimeout:(f,ms)=>setTimeout(f,bremse.p&&ms==1500?0:ms),console});
 const pakete=async()=>(await cache(AU).keys()).map(r=>r.url.slice((O+'audio/').length)).sort(),
  index=p=>JSON.stringify({packs:p,clips:{},type:'audio/mp4'}),
  ereignis=async(t,url)=>{const w=[];let a;L[t]({request:url&&new Request(url),waitUntil:p=>w.push(p),respondWith:p=>a=p});const r=await a;await Promise.all(w);return r},
  laden=async n=>(await ereignis('fetch',O+'audio/'+n)).text();
 for(const n of ['coach.aaa11111.bin','coach~2.bbb22222.bin','zuege.ccc33333.bin','zuege.ddd44444.bin'])await cache(AU).put(O+'audio/'+n,new Response(n));
 await cache('sc-1').put(O+'app.js','alt');await cache(C).put(O+TI,new Response(index(['coach.aaa11111.bin','coach~2.bbb22222.bin','zuege.ddd44444.bin'])));
 // Aktivieren: altes Paket weg, alter App-Cache weg, die drei gültigen bleiben
 await ereignis('activate');
 assert.deepEqual(await pakete(),['coach.aaa11111.bin','coach~2.bbb22222.bin','zuege.ddd44444.bin']);
 assert.ok(!store.has('sc-1')&&store.has(AU)&&store.has(C));
 // offline: gültige Pakete kommen aus dem Cache
 assert.equal(await laden('coach~2.bbb22222.bin'),'coach~2.bbb22222.bin');assert.equal(await laden('zuege.ddd44444.bin'),'zuege.ddd44444.bin');
 // Tonindex ohne Netz oder unlesbar: nichts wird gelöscht
 await ereignis('fetch',O+TI);netz[O+TI]='{kaputt';await ereignis('fetch',O+TI);netz[O+TI]=index([]);await ereignis('fetch',O+TI);
 netz[O+TI]=null;await ereignis('fetch',O+TI);
 assert.equal((await pakete()).length,3);
 // langsames Netz: die Seite bekommt nach 1,5 s den alten Index und braucht dessen Pakete weiter; der neue wird gespeichert
 const A=index(['coach.aaa11111.bin','coach~2.bbb22222.bin','zuege.ddd44444.bin']);await cache(C).put(O+TI,new Response(A));let los;bremse.p=new Promise(f=>los=f);
 netz[O+TI]=index(['coach.aaa11111.bin','zuege.eee55555.bin']);const lauf=ereignis('fetch',O+TI);
 const r=await new Promise(f=>setTimeout(f,50)).then(()=>{los();delete bremse.p;return lauf});assert.equal(await r.text(),A);
 assert.equal((await pakete()).length,3);
 // nächstes Laden, gespeicherter und neuer Index stimmen überein: was keiner nennt, fliegt; neue Pakete kommen beim Laden dazu
 assert.ok((await ereignis('fetch',O+TI)).ok);
 assert.deepEqual(await pakete(),['coach.aaa11111.bin']);
 assert.deepEqual(JSON.parse(await (await cache(C).match(O+TI)).text()).packs,['coach.aaa11111.bin','zuege.eee55555.bin']);
 netz[O+'audio/zuege.eee55555.bin']='neu';assert.equal(await laden('zuege.eee55555.bin'),'neu');delete netz[O+'audio/zuege.eee55555.bin'];
 assert.equal(await laden('zuege.eee55555.bin'),'neu');assert.equal(await laden('coach.aaa11111.bin'),'coach.aaa11111.bin');
 assert.deepEqual(await pakete(),['coach.aaa11111.bin','zuege.eee55555.bin'])});

// BE.25: Urteilsfrage in drei kurzen Sätzen (wessen Zug, Frage, Methode) in Partieblick, „Sicher oder Falle?“, Kontrast, „Neue Stellungen“
// und Prüfung; nach der Antwort die stärkste Antwort des Gegners auf dem Brett, außer in der Prüfung (Ergebnis erst am Ende).
test('BE.25: eine klare Urteilsfrage überall, Zug nach „Dein Zug:“, alte Fassung weg',async()=>{const {SATZ,FEST}=await import('../saetze.js'),{segments,norm,moveParts}=await import('../voice.js');
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)+1));
 assert.deepEqual(SATZ.uebung_urteil,['Ist er sicher, oder verliert er etwas? Überlege, was dein Gegner darauf antworten kann.']);
 assert.ok(!alle().some(t=>/Prüf die Antwort|Sicher oder Fehler\?|sicher oder ein Fehler/.test(t)),'alte Fassung aus saetze.js entfernt');
 assert.ok(FEST.includes('Stärkste Antwort deines Gegners:'));
 const zeile=a.match(/\nconst urteilFrage=[^\n]*/)[0],frage=new Function('de','satz',zeile+'\nreturn urteilFrage')(de,k=>SATZ[k][0]);
 assert.equal(frage('Re1'),'Dein Zug: Te1. Ist er sicher, oder verliert er etwas? Überlege, was dein Gegner darauf antworten kann.');
 // Form C („Neue Stellungen“) und Partieblick: judge und urteil; Kontrast und Prüfung: paarFrage; „Sicher oder Falle?“: sicherKarte
 for(const f of ['async function judge(','async function urteil(','async function paarFrage(','async function sicherKarte('])assert.match(fn(f,'\nasync function'),/ask\(urteilFrage\((m|k)\.san\)\)/,f);
 assert.doesNotMatch(a,/will \$\{de\(k\.san\)\} spielen|\['Fehler',(true|'fehler')\]/,'keine zweite Fassung, Knopf passt zur Frage');
 assert.match(a,/if\(a=='kur'&&f=='C'\)return judge\(\);if\(a=='kur'&&f=='D'\)return kontrast\(k\)/);
 const fest=new Set(alle().map(norm));
 for(const san of ['Rae1','O-O','exd5','e8=Q+','Qxf7#']){const z=frage(san),t=moveParts(de(san)).parts.map(norm),seg=segments(z,k=>fest.has(k)||t.includes(k));
  assert.ok(seg,z);assert.deepEqual(seg,['dein zug',...t,norm(SATZ.uebung_urteil[0])],z);
  const w=`Stärkste Antwort deines Gegners: ${de(san)}.`,sw=segments(w,k=>fest.has(k)||t.includes(k));assert.deepEqual(sw,['stärkste antwort deines gegners',...t],w)}});

test('BE.25: nach der Antwort steht die stärkste Antwort des Gegners auf dem Brett, in der Prüfung nicht',async()=>{const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)+1));
 // Fehler: „Darauf kommt“ bzw. Widerlegung zeigen die Antwort schon; sicherer Zug: antwortZeig
 // BE.26: alle vier über urteilErklaer, das beim sicheren Zug mit antwortZeig beginnt (Ablauf im Test zu BE.26)
 for(const f of ['async function judge(','async function urteil('])assert.match(fn(f,'\nasync function'),/await urteilErklaer\((f\+' 0 1'|x\.fen),m,want,\{stat:/,f);
 assert.match(fn('async function sicherKarte(','\nconst sicherFrei'),/await urteilErklaer\(k\.fen,plan,false,\{stat:[^\n]*\}\)\}\n return\{ok,sek,u:v\}\}$/);
 assert.match(fn('async function kontrast(','\nasync function'),/await urteilErklaer\(p\.fen,new Chess\(p\.fen\)\.move\(p\.zug\),p\.urteil=='fehler'\)/);
 assert.match(fn('async function urteilErklaer(','\n// ---------- Taktik'),/else\{const A=await alle\(m\.after\),w=A\?\.w,[^\n]*\n(?:[^\n]*\n){0,4}\s+await antwortZeig\(m\.after,A\?\.r\[0\]\);/,'eine Rechnung für Brett und Text (BE.32: nach Zug und Schlägen)');
 assert.doesNotMatch(fn('async function paarFrage(','\nasync function')+fn('async function pruefung(','\nconst pruefKnoepfe'),/antwortZeig|widerlegt|show\(/,'Prüfung: Ergebnis erst am Ende');
 // antwortZeig mit Attrappen: zeigt den ersten Zug der Rechnung als Zug des Gegners; ohne Antwort (Matt) bleibt es still
 const code=a.match(/\nasync function antwortZeig[^\n]*/)[0];
 // ZG.5: der Satz nennt den Zug, still(ms,p) wartet auf seine Vorführung durch die Schicht (p = sein Pfeil), danach steht er auf dem Brett
 const lauf=async(r,fen)=>{const log=[],brett=[],pf=[];const f=new Function('analyse','alive','Chess','say','still','B','tick','de',code+'\nreturn antwortZeig')(async()=>r?[r]:[],()=>{},Chess,t=>log.push(t),async(ms,p)=>pf.push(p),{set:(f,o)=>{assert.equal(f,o.last.after);brett.push(o.last.san)}},()=>{},de);await f(fen);assert.equal(pf.length,brett.length);return{log,brett,pf}};
 const fen='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
 assert.deepEqual(await lauf({cp:-30,pv:['g8f6','e4e5']},fen),{log:['Stärkste Antwort deines Gegners: Sf6.'],brett:['Nf6'],pf:[[['g8','f6']]]});
 assert.deepEqual(await lauf(null,fen),{log:[],brett:[],pf:[]});
 const matt='r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4',f=new Function('analyse','alive','Chess','say','still','B','tick','de',code+'\nreturn antwortZeig')(async()=>{throw new Error('Stockfish rechnet nach Matt')},()=>{},Chess,()=>assert.fail('say nach Matt'),async()=>assert.fail('still nach Matt'),{set:()=>assert.fail('Brett nach Matt')},()=>{},de);
 await f(matt);
 const pr='8/1P6/8/8/8/8/6k1/K7 w - - 0 1';assert.deepEqual((await lauf({cp:900,pv:['b7b8q']},pr)).brett,['b8=Q'])});

// BE.26: Partieblick und jede Karte „sicher oder Fehler“ erklären mit widerlegung.js; der alte Einzeiler aus gain() entfällt überall.
// urteilErklaer aus app.js mit erfundenen Werten (Stellung → Zeilen); antwortZeig als Attrappe (eigener Test bei BE.25).
const VOR='7k/3q4/2p5/8/B4N2/8/8/6K1 w - - 0 1',FD='4k3/8/8/4p3/8/8/8/3QK3 w - - 0 1';   // Nd5 ist sicher: cxd5 liegt nahe, öffnet aber die Diagonale auf die Dame
const nach26=(fen,...l)=>{const c=new Chess(fen);for(const z of l)c.move(Wl.zug(c.fen(),z));return c.fen()};
const W26={[VOR]:[[60,'f4d5','h8g8'],[0,'g1f2','h8g8']],[nach26(VOR,'f4d5')]:[[0,'h8g8','d5e7'],[-600,'c6d5','a4d7','h8g7']],
 [nach26(VOR,'f4d5','c6d5')]:[[600,'a4d7','h8g7']],[nach26(VOR,'f4d5','c6d5','a4d7')]:[[-600,'h8g7','d7e6']],[nach26(VOR,'f4d5','c6d5','a4d7','h8g7')]:[[600,'d7e6','g7f6']],
 // Fehler: Dd4?? exd4 kostet die Dame
 [nach26(FD,'d1d4')]:[[900,'e5d4','e1e2']],[nach26(FD,'d1d4','e5d4')]:[[-900,'e1e2','d4d3']],[nach26(FD,'d1d4','e5d4','e1e2')]:[[900,'d4d3','e2d3']]};
const ueLauf=async(fen,zug,fehler,{antworten=[],werte=W26,stat='Dein eigener Zug, November 2026.'}={})=>{const app=datei('app.js'),code=app.slice(app.indexOf('// BE.9: Widerlegung als Folge'),app.indexOf('// ---------- Taktik'));
 const log=[],knoepfe=[],brett=[],gerechnet=[],antwort=[],pfeile=[],q=[...antworten];const B={set(f){brett.push(f)},flag(){},arrows(a){pfeile.push(a)}};
 const analyse=async(f,{multi})=>{gerechnet.push(f);return(werte[f]||Object.entries(werte).find(([k])=>Wl.epd(k)==Wl.epd(f))?.[1]||[]).slice(0,multi).map(([cp,...pv])=>({cp,pv}))};
 const F=new Function('KARTE','Wl','Fr','Chess','B','RED','analyse','choose','alive','say','ask','input','de','still','tick','wrongShow','sonst','ank','Date','antwortZeig',code+'\nreturn {urteilErklaer,zeile}')(
  KARTE,Wl,Fr,Chess,B,'red',analyse,async l=>{knoepfe.push(l.map(x=>x[0]));return l.length==1?l[0][1]:q.length?q.shift():(l.find(x=>x[2])||l[0])[1]},()=>{},
  (t,c,v)=>{log.push([t,c,v]);return{remove(){},isConnected:false}},()=>{},async()=>assert.fail('kein Zug erwartet'),de,async()=>{},()=>{},async()=>assert.fail('wrongShow'),x=>e=>x,null,{now:()=>0},
  async(f,r)=>{antwort.push([f,r?.pv[0]??null]);log.push(['«Antwort»'])});
 await F.urteilErklaer(fen,Wl.zug(fen,zug),fehler,{stat});return{F,log,txt:log.map(x=>x[0]).filter(t=>t!='Ich rechne die Stellung durch …'),knoepfe,brett,gerechnet,antwort,pfeile}};

test('BE.26: Fehler im Partieblick: Widerlegung als Folge mit Begründung und Ergebnis, kein Einzeiler, Rangliste und eigene Idee hinter „Mehr“',async()=>{
 const fen=FD;let {txt,knoepfe,antwort}=await ueLauf(fen,'d1d4',true);
 const i=txt.indexOf('Dein Gegner: exd4 schlägt die Dame auf d4.');assert.ok(i>=0,txt.join(' | '));
 assert.deepEqual(txt.slice(i+1),['Schwarz gewinnt die Dame.','Deshalb war Dd4 ein Fehler.','Dein eigener Zug, November 2026.'],'Folge, Ergebnis vom Brett, Schluss, dann der Satz der Karte');
 assert.ok(!txt.some(t=>/Darauf kommt|gewinnt die Dame$|Urteil|ist ein Fehler\./.test(t)),'kein Einzeiler, kein zweites Urteil');
 assert.deepEqual(antwort,[],'die Folge zeigt die Antwort schon');assert.deepEqual(knoepfe.slice(-2),[['Nochmal zeigen','Weiter'],['Mehr','Weiter']]);
 // „Mehr“: Gesamtlage und Rangliste vor dem Zug, dann „Eigene Idee prüfen“ neben „Weiter“
 const W={...W26,[fen]:[[300,'d1d3','e8e7'],[-600,'d1d4','e5d4']]};({txt,knoepfe}=await ueLauf(fen,'d1d4',true,{werte:W,antworten:['n','m']}));
 assert.deepEqual(knoepfe.slice(-2),[['Mehr','Weiter'],['Eigene Idee prüfen','Weiter']]);
 assert.ok(txt.some(t=>/^Rangliste|Dd3/.test(t))&&txt.some(t=>/Dd4/.test(t)),txt.join(' | '))});

// BE.33: Eine verpasste Chance ist kein Zug, der etwas verliert. Fehlerkarten nur mit Wl.verliert; die Erklärung sagt zuerst, was am Ende
// verloren ist (Ergebnis der Zeile, ohne Material die Lage danach), dann den besten Weg mit Grund, dann die Folge; kein Satz zur Chance.
test('BE.33: „Verliert etwas“: zuerst der Verlust, dann der beste Weg mit Grund, dann die Folge; nie „Der Zug verliert nichts sofort“',async()=>{
 const fen='4k3/8/8/4p2r/8/8/8/3QK3 w - - 0 1';
 assert.equal(Wl.verliert(0,Wl.zug(fen,'e1e2').after,['h5h2','e2e3']),false,'Ke2 (0, kein Material auf der Zeile) kommt als Fehler nicht vor');
 assert.equal(Wl.verliert(-100,Wl.zug(FD,'d1d4').after,['e5d4']),true,'Dd4 kostet die Dame');assert.equal(Wl.verliert(-150),true);assert.equal(Wl.verliert(-149),false);
 let {F,txt}=await ueLauf(FD,'d1d4',true,{werte:{...W26,[FD]:[[300,'d1d3','e8e7'],[-600,'d1d4','e5d4']]}});
 assert.deepEqual(txt.slice(0,3),['Schwarz gewinnt die Dame.',KARTE.best,F.zeile(FD,['d1d3','e8e7'])],txt.join(' | '));assert.match(txt[2],/^Dd3\b/);
 const i=txt.indexOf('Dein Gegner: exd4 schlägt die Dame auf d4.');assert.ok(i>2,txt.join(' | '));assert.deepEqual(txt.slice(-2),['Deshalb war Dd4 ein Fehler.','Dein eigener Zug, November 2026.']);
 // klar schlechter ohne Material auf der Zeile (Stellung, nicht Material): die Lage danach, die stärkste Antwort aus derselben Zeile, der beste
 // Weg mit Pfeil vor dem Zug; keine Folge stiller Züge, kein Satz zur verpassten Chance
 const dx='Dxh5+ gibt Schach und schlägt den Turm auf h5. Weiß gewinnt einen Turm.';let r=await ueLauf(fen,'e1e2',true,{werte:{[fen]:[[600,'d1h5','e8d7'],[-200,'e1e2','h5h2','e2e3']]}});
 assert.deepEqual(r.txt,[KARTE['danach deutlich schlechter'],'«Antwort»',KARTE.best,dx,'Dein eigener Zug, November 2026.'],r.txt.join(' | '));
 assert.deepEqual(r.antwort,[[Wl.zug(fen,'e1e2').after,'h5h2']],'Antwort aus der Zeile, ohne neue Rechnung');assert.deepEqual(r.pfeile.at(-1),[['d1','h5']]);assert.equal(r.brett.at(-1),fen);
 assert.ok(!r.knoepfe.some(k=>k[0]=='Nochmal zeigen'),'keine Folge');assert.equal(r.gerechnet.length,1,'eine Rechnung');
 // rechnet das Gerät den Zug nicht schlechter, sagt die Karte keine Lage, die dem Urteil widerspräche
 r=await ueLauf(fen,'e1e2',true,{werte:{[fen]:[[600,'d1h5','e8d7'],[-30,'e1e2','h5h2','e2e3']]}});assert.deepEqual(r.txt.slice(0,3),['«Antwort»',KARTE.best,dx],r.txt.join(' | '));
 assert.ok(!r.txt.some(t=>/^Danach (ist die Stellung ausgeglichen|stehst du \S+ besser)|Der Zug verliert nichts sofort/.test(t)));
 const a=datei('app.js'),u=a.slice(a.indexOf('async function urteilErklaer('),a.indexOf('\n// ---------- Kurze Übungen'));assert.ok(u.length>500);
 assert.ok(!u.includes('chanceGrund')&&!u.includes('verpasst('),'urteilErklaer kennt keine verpasste Chance mehr')});

// BE.33: je Quelle keine Karte, deren Urteil („Verliert etwas“) und erster Satz sich widersprechen: alle Fehlerpaare aus kontrast.json
// (Beleg kontrast-wert.json, Tiefe 20), eine feste Stichprobe aus human.json (tests/karte-stichprobe.json, Tiefe 18), eigene Fehler nach muster.js
test('BE.33: keine Fehlerkarte mit verpasster Chance: kontrast.json ganz, Stichprobe aus human.json, eigene Fehler; ohne Engine',async()=>{
 const {chance}=await import('../tools/kontrast.mjs'),{kandidaten,STICH}=await import('../tools/karte-stichprobe.mjs');
 const SEITE={w:'Weiß',b:'Schwarz'},pruef=(fen,san,cp,pv,wo)=>{const m=Wl.zug(fen,san),E=Wl.vorschau(m.after,pv,Wl.K.FOLGE_MAX);
  assert.ok(Wl.verliert(cp,m.after,pv),wo+': verliert nichts');
  const t=E.art!='nichts'?de(E.satz):KARTE['danach '+Wl.wort(cp)];assert.ok(E.art!='nichts'?t.includes(SEITE[new Chess(m.after).turn()]):/schlechter|verloren/.test(t),wo+': '+t);return t};
 const K=J('kontrast.json'),KW=J('kontrast-wert.json'),key=f=>f.split(' ').slice(0,4).join(' ');
 assert.deepEqual(K.chance,chance(K.paare,KW.positions),'chance in kontrast.json passt zum Beleg');assert.deepEqual(K.chance,['0HI2J-f']);
 let n=0;for(const [id,,fen,san,u] of K.paare){if(u!='fehler'||K.chance.includes(id))continue;const e=KW.positions[key(Wl.zug(fen,san).after)];pruef(fen,san,-e.cp,e.pv,id);n++}assert.equal(n,599);
 const a=datei('app.js');assert.match(a,/ladePaare=n=>J\[n\]\?\?=fetch\(n\)\.then\(r=>r\.json\(\)\)\.then\(j=>j\.paare\.filter\(p=>!j\.chance\?\.includes\(p\[0\]\)\)\.map\(paar\)\)/,'Kontrast ohne die Paare in chance');
 // Statistik: die Stichprobe ist genau jeder STICH-te Kandidat der Auswahl von judge()
 const S=J('tests/karte-stichprobe.json'),H=J('human.json');assert.ok(S.tiefe>=18&&S.l.length>=40);
 assert.deepEqual(S.l.map(x=>x[0]+'|'+x[1]),kandidaten(H).filter((_,i)=>i%STICH==0).map(x=>x[0]+'|'+x[1]));
 for(const [f,san,cp,pv] of S.l)pruef(f+' 0 1',san,cp,pv,f+' '+san);
 assert.match(a,/\(want\?b\[2\]-m\[2\]>=180&&Wl\.verliert\(m\[2\]\):b\[2\]-m\[2\]<=30\)/,'judge(): Fehler nur mit Wl.verliert');
 // die Beispiele aus der Browserprüfung: d4 und g3 mit Wert über -1,5 kommen nicht mehr als Fehler
 for(const [f,z] of [['r1b1kbnr/ppp1pppp/2n3q1/8/8/2N2N2/PPPPBPPP/R1BQK2R w KQkq -','g3'],['rnbqkbnr/ppp1pppp/8/3p4/4PP2/8/PPPP2PP/RNBQKBNR b KQkq -','d4'],['r1b1kbnr/pp3ppp/1qn1p3/2ppP3/3P4/1P2BN2/P1P2PPP/RN1QKB1R b KQkq -','Nge7']]){
  const q=H[f][1].find(m=>m[0]==z);assert.ok(q&&q[2]>-150,z);assert.ok(!kandidaten({[f]:H[f]}).some(x=>x[1]==z),z)}
 // eigene Fehler: nur mit Materialverlust (muster.js) oder Wl.verliert
 const e=a.match(/E=X\.F\.filter\((x=>[^;]*?)\);if\(G\.length>=5/)[1],ok=new Function('Wl','return '+e)(Wl);
 for(const [art,nach,soll] of [['einsteller',-50,true],['drohung',-60,true],['aufgemacht',-80,true],['matt',-40,true],['chance',-20,false],['geschenk',30,false],['stellung',-120,false],['stellung',-200,true],['gut',-400,false]])
  assert.equal(ok({art,nach,lg:'gleich'}),soll,art+' '+nach)});

// BE.33 (c): „ist ein stiller Zug“ sagt nichts. Wl.stillSatz nennt, was der Zug rettet, verhindert, deckt, vorbereitet oder beabsichtigt, sonst null
test('BE.33: stiller Zug: was er verhindert, deckt oder vorbereitet, sonst kein Satz; Folge, Zeile und Karte nehmen ihn',async()=>{
 const S=(f,z,w=null)=>Wl.stillSatz(f,z,w);
 assert.equal(S('rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3','Nc3'),'Nc3 deckt den Bauern auf e4.');
 assert.equal(S('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 4 4','Qe7'),'Qe7 verhindert Qxf7#.');
 assert.equal(S('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','Nf3'),'Nf3. Du entwickelst den Springer.');
 assert.equal(S('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3','h3'),null);
 for(const [f,z] of [['rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3','Nc3'],['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 4 4','Qe7']]){
  const t=S(f,z),b=Wl.bausteine(f,z,null,true);assert.deepEqual(b,[],z);const g=t.match(/verhindert (\S+)\.$/);if(g)assert.ok(Wl.pruefe(f,z,{t:'verhindert',z:g[1]}),z)}
 const s={fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',san:'h3',b:[],gleich:['a3']};s.satz=Wl.satz(s);
 assert.match(s.satz,/ist ein stiller Zug/);assert.equal(Wl.zeigSatz(s),'h3. Ebenso gut: a3.');
 const t={...s,san:'Nc3',fen:'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',gleich:null};assert.equal(Wl.zeigSatz(t),'Nc3 deckt den Bauern auf e4.');
 const x={fen:s.fen,san:'Nxe5',b:[{t:'schlaegt',z:'e5'}],satz:'Nxe5 schlägt den Bauern auf e5.'};assert.equal(Wl.zeigSatz(x),x.satz,'mit Baustein: satz');
 const a=datei('app.js');assert.ok(!/de\(s\.satz\)/.test(a.slice(a.indexOf('async function folgeZeig('),a.indexOf('\n// BE.19: Pointe'))),'folgeZeig zeigt zeigSatz');
 assert.match(a,/function zugSatz\(fen,san,weiter=null\)\{const b=Wl\.bausteine\(fen,san,weiter,true\);return de\(b\.length\?Wl\.satz\(\{fen,san,b\}\):Wl\.stillSatz\(fen,san,weiter\)\?\?san\+'\.'\)\}/);
 assert.match(a,/return\[zugSatz\(fen,m\.san,pv\[2\]\),/,'zeile nimmt zugSatz');
 const {F}=await ueLauf(FD,'d1d4',true,{werte:{...W26,[FD]:[[300,'d1d3','e8e7'],[-600,'d1d4','e5d4']]}});assert.equal(F.zeile(FD,['h2h3']),'');
 assert.equal(F.zeile('rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',['b1c3']),'Sc3 deckt den Bauern auf e4.')});

test('BE.26/BE.32: sicherer Zug: was er leistet, warum die verlockende Antwort nichts einbringt, dann die stärkste Antwort, Lage, nächster Zug',async()=>{
 let {txt,knoepfe,antwort,brett,gerechnet,pfeile}=await ueLauf(VOR,'f4d5',false);
 assert.deepEqual(antwort,[[nach26(VOR,'f4d5'),'h8g8']],'die stärkste Antwort des Gegners auf dem Brett (BE.25), aus derselben Rechnung wie der Grund');
 assert.equal(gerechnet.filter(f=>f==nach26(VOR,'f4d5')).length,1,'keine zweite Rechnung für die Antwort');
 assert.deepEqual(txt,['Dein Zug: Sd5 bereitet Se7 vor.','Dein Gegner: cxd5 liegt nahe, kostet aber 6,0 Bauern.','Dein Zug: Lxd7 schlägt die Dame auf d7.','Weiß gewinnt die Dame.',
  'cxd5 wäre für deinen Gegner ein Fehler.','«Antwort»','Danach ist die Stellung ausgeglichen.','Dein nächster Zug: Se7+ gibt Schach.','Dein eigener Zug, November 2026.'],txt.join(' | '));
 assert.ok(brett.includes(nach26(VOR,'f4d5','c6d5')),'die Widerlegung beginnt nach dem verlockenden Zug');assert.equal(brett.at(-1),nach26(VOR,'f4d5'),'vor der Antwort wieder die Stellung nach dem Zug');
 assert.deepEqual(pfeile.at(-1),[['d5','e7']],'dein nächster Zug als Pfeil');
 assert.deepEqual(knoepfe.slice(-2),[['Nochmal zeigen','Weiter'],['Mehr','Weiter']],'zwischen den Schritten höchstens „Weiter“');
 // ohne Schlag oder Schach des Gegners: das sagt die Karte, dann Antwort, Lage und nächster Zug
 const W={...W26,[nach26(VOR,'f4d5')]:[[0,'h8g8','d5e7']]};({txt,knoepfe}=await ueLauf(VOR,'f4d5',false,{werte:W}));
 assert.deepEqual(txt,['Dein Zug: Sd5 bereitet Se7 vor.',KARTE.keinSchlag,'«Antwort»','Danach ist die Stellung ausgeglichen.','Dein nächster Zug: Se7+ gibt Schach.','Dein eigener Zug, November 2026.'],txt.join(' | '));
 assert.deepEqual(knoepfe,[['Mehr','Weiter']]);
 // Partie nach dem Zug vorbei: nichts zu erklären, keine Rechnung
 const matt='7k/6pp/8/8/8/8/8/R5K1 w - - 0 1',r=await ueLauf(matt,'a1a8',false);
 assert.deepEqual(r.txt,['Dein eigener Zug, November 2026.']);assert.deepEqual(r.gerechnet,[]);assert.deepEqual(r.knoepfe,[])});

test('BE.26: zeile statt gain: erster Zug mit Grund, Ergebnis vom Brett; kein Aufrufer zeigt den alten Einzeiler',async()=>{const a=datei('app.js'),{FEST}=await import('../saetze.js');
 const {F}=await ueLauf('7k/6pp/8/8/8/8/8/R5K1 w - - 0 1','a1a8',false),D=nach26(VOR,'f4d5');
 const g='cxd5 schlägt den Springer auf d5 und greift mit der Dame auf d7 den Läufer auf a4 an.';assert.equal(F.zeile(D,['c6d5','a4d7']),g,'Bilanz −6: kein Gewinn, darum ohne Ergebnissatz');
 assert.equal(F.zeile(D,['c6d5','a4d7'],{nichts:true}),g+' Auf dem Brett ist noch kein Material gewonnen.');
 assert.equal(F.zeile(nach26(VOR,'f4d5','c6d5'),['a4d7','h8g7']),'Lxd7 schlägt die Dame auf d7. Weiß gewinnt die Dame.');
 assert.match(F.zeile('7k/6pp/8/8/8/8/8/R5K1 w - - 0 1',['a1a8']),/^Ta8# [^.]+\. Weiß setzt matt\.$/);
 assert.equal(F.zeile(D,[]),'');
 assert.doesNotMatch(a,/\bgain\b(?!\(\)-Satz|\(\):)/,'gain() weder importiert noch aufgerufen');assert.match(a,/import \{de,principle,/);
 assert.ok(!FEST.includes('Darauf kommt:'),'„Darauf kommt:“ als fester Satz entfällt');
 const fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)+1));
 for(const f of ['async function judge(','async function urteil(','async function kontrast('])assert.match(fn(f,'\nasync function'),/urteilErklaer\(/,f);
 assert.equal((fn('async function sicherKarte(','\nconst sicherFrei').match(/urteilErklaer\(/g)||[]).length,2,'Sicher oder Falle: Falle verkannt und sicher');
 assert.doesNotMatch(fn('async function paarFrage(','\nasync function')+fn('async function pruefung(','\nconst pruefKnoepfe'),/urteilErklaer/,'Prüfung: Ergebnis erst am Ende');
 assert.doesNotMatch(a,/Darauf kommt: \$\{|\$\{g\.text\}|\.text\}\./,'kein Satz aus dem Text von gain()')});

test('BE.30: Fassung in den Einstellungen ist der Cache-Name aus sw.js, Knopf sucht nach neuer Fassung',async()=>{
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)+1)),C=datei('sw.js').match(/const C='([^']+)'/)[1];
 assert.equal(a.match(/const FASSUNG='([^']+)'/)[1],C,'FASSUNG in app.js = C in sw.js');
 assert.match(datei('tools/check.mjs'),/const FASSUNG=.*const C=[\s\S]*a!=c\)\{bad\+\+;console\.log\('FEHLER Fassung/,'check.mjs meldet eine Abweichung als Fehler');
 const neu=new Function(fn('async function neueFassung(','\nfunction setSheet(')+'\nreturn neueFassung')(),reg=(f={})=>({getRegistration:async()=>f.ohne?undefined:{installing:null,waiting:null,update(){if(f.netz)throw new TypeError('offline');if(f.neu)this.installing={};f.n=(f.n||0)+1}}});
 const f={};assert.equal(await neu(reg(f)),'Du hast die neueste Fassung.');assert.equal(f.n,1,'update() wird gerufen');
 assert.equal(await neu(reg({neu:true})),'Neue Fassung wird geladen …');
 assert.equal(await neu(reg({netz:true})),'Gerade keine Verbindung. Versuch es später noch einmal.');
 assert.match(await neu(reg({ohne:true})),/nicht installiert/);
 const s=fn('function setSheet(','\n$(\'#voice\')');
 assert.match(s,/Fassung: \$\{FASSUNG\.replace/);assert.match(s,/swOk='serviceWorker'in navigator&&isSecureContext/);
 assert.match(s,/\$\{swOk\?`[^`]*Nach neuer Fassung suchen/,'ohne Service Worker nur die Fassung');assert.match(s,/role="status"/);
 assert.match(a,/controllerchange[\s\S]{0,120}\$\('#stage'\)\.hidden&&!P\$\.schnell[\s\S]{0,40}location\.reload\(\)/,'Neuladen wie bisher erst ohne laufende Übung')});

// BE.32: Karte „sicher oder Fehler“ nennt, wer zieht, und begründet das Urteil. Pflichtfall aus der Browserprüfung (Zweispringerspiel
// nach 4.d4, Partieblick über Taktik): exd4 ist sicher; e5 die stärkste Antwort, Dxd4 kostet die Dame, Sxd4 holt nur zurück. Werte erfunden.
const P32='r1bqkb1r/pppp1ppp/2n2n2/4p3/2BPP3/5N2/PPP2PPP/RNBQK2R b KQkq - 0 4',M32=nach26(P32,'e5d4'),Q32=nach26(M32,'d1d4');
const W32={[P32]:[[30,'e5d4','e4e5'],[-40,'d7d6','d4e5']],
 [M32]:[[30,'e4e5','d7d5','c4b5','f6e4'],[0,'f3d4','f8c5'],[-80,'e1g1','f6e4'],[-100,'c4f7','e8f7','f3g5','f7g8'],[-690,'d1d4','c6d4','f3d4']],
 [Q32]:[[690,'c6d4','f3d4','f8c5']],[nach26(Q32,'c6d4')]:[[-600,'f3d4','f8c5']],[nach26(Q32,'c6d4','f3d4')]:[[600,'f8c5','c2c3']],[nach26(Q32,'c6d4','f3d4','f8c5')]:[[-600,'c2c3','d8e7']]};
const S32='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',W32s={[nach26(S32,'g1f3')]:[[-20,'d7d5','b1c3','g8f6'],[-30,'g8f6','d2d4']]};
// Züge am Satzanfang (dort steht der Zug, Stimme) gehören dem Gegner, wenn nur er sie in einer der gerechneten Stellungen ziehen kann
const sanVon=(W,farbe)=>new Set(Object.keys(W).filter(f=>new Chess(f).turn()==farbe).flatMap(f=>new Chess(f).moves().map(de)));
const gegnerGenannt=(txt,W,ich)=>{const {sentences}=V32,er=ich=='w'?'b':'w',G=sanVon(W,er),I=sanVon(W,ich),o=[];
 for(const t of txt)for(const x of sentences(t)){const z=x.match(/^(?:0-0(?:-0)?|[SLTDK]?[a-h]?[1-8]?x?[a-h][1-8](?:=[SLTD])?[+#]?)(?=[ .,(])/)?.[0];
  if(z&&G.has(z)&&!I.has(z)&&!/Gegner/.test(t))o.push(t)}
 return o};
let V32;
test('BE.32: Pflichtfall exd4: Spieler genannt, Schläge des Gegners mit Grund, Lage nach seiner stärksten Antwort, dein nächster Zug',async()=>{V32=await import('../voice.js');
 const {txt,antwort,gerechnet,pfeile,knoepfe}=await ueLauf(P32,'e5d4',false,{werte:W32});
 assert.deepEqual(txt,['Dein Zug: exd4 schlägt den Bauern auf d4.',
  'Dein Gegner: Sxd4 holt das Material nur zurück.','Dein Gegner: Lxf7+ gewinnt nichts.','Dein Gegner: Dxd4 liegt nahe, kostet aber 7,2 Bauern.',
  'Dein Zug: Sxd4 schlägt die Dame auf d4 und greift den Springer auf f3 an.','Dein Gegner: Sxd4 schlägt den Springer auf d4 und ist die beste Verteidigung.','Dein Zug: Lc5 greift den Springer auf d4 an.',
  'Schwarz gewinnt die Dame für einen Springer.','Dxd4 wäre für deinen Gegner ein Fehler.',
  '«Antwort»','Danach ist die Stellung ausgeglichen.','Dein nächster Zug: d5 greift den Läufer auf c4 an.','Dein eigener Zug, November 2026.'],txt.join(' | '));
 assert.deepEqual(antwort,[[M32,'e4e5']]);assert.equal(gerechnet.filter(f=>f==M32).length,1,'eine Rechnung nach dem Zug für alles');
 assert.deepEqual(pfeile.at(-1),[['d7','d5']]);assert.deepEqual(knoepfe.at(-1),['Mehr','Weiter']);
 assert.deepEqual(gegnerGenannt(txt,W32,'b'),[]);
 // derselbe Zug Sxd4 einmal für jede Seite: der Vorsatz unterscheidet sie
 assert.ok(!txt.some(t=>/^(Sxd4|Dxd4|e5|Lxf7\+)/.test(t)&&!/Gegner/.test(t)),'kein Zug des Gegners am Anfang ohne Spieler')});

test('BE.32: sicherer Zug ohne Schlag des Gegners (Sf3): Absicht statt „stiller Zug“, das Fehlen der Schläge gesagt; nach falschem Urteil dasselbe',async()=>{V32??=await import('../voice.js');
 const {txt,pfeile}=await ueLauf(S32,'g1f3',false,{werte:W32s});
 assert.deepEqual(txt,['Dein Zug: Sf3. Du entwickelst den Springer.',KARTE.keinSchlag,'«Antwort»','Danach ist die Stellung ausgeglichen.','Dein nächster Zug: Sc3 greift den Bauern auf d5 an.','Dein eigener Zug, November 2026.'],txt.join(' | '));
 assert.deepEqual(pfeile.at(-1),[['b1','c3']]);assert.deepEqual(gegnerGenannt(txt,W32s,'w'),[]);
 // die Erklärung hängt am Zug (fehler aus der Karte), nicht an der Antwort des Lernenden: alle Aufrufer rufen urteilErklaer nach beiden Antworten
 const a=datei('app.js'),fn=(von,bis)=>a.slice(a.indexOf(von),a.indexOf(bis,a.indexOf(von)+1));
 for(const f of ['async function judge(','async function urteil('])assert.match(fn(f,'\nasync function'),/if\(good\)say\([^\n]*\n? await urteilErklaer\(/,f)});

test('BE.32: Fehlerzug Dd4: die Widerlegung nennt deinen Gegner; jeder Schritt jeder Folge nennt den Spieler, nach der Farbe',async()=>{V32??=await import('../voice.js');
 const {txt}=await ueLauf(FD,'d1d4',true);assert.ok(txt.includes('Dein Gegner: exd4 schlägt die Dame auf d4.'),txt.join(' | '));assert.deepEqual(gegnerGenannt(txt,W26,'w'),[]);
 const a=datei('app.js');assert.match(a,/say\(`\$\{wer\(s\.fen,ich\)\} \$\{de\(Wl\.zeigSatz\(s\)\)\}`,''\)/,'folgeZeig: Vorsatz vor jedem Schritt');
 assert.match(a,/ich=m\?\.color\?\?new Chess\(W\.start\)\.turn\(\)/,'Lernender: Farbe des Zugs der Karte, bei den Wegen die Seite am Zug');
 assert.match(a,/folgeAb\(vm,\{schluss:KARTE\.waereGegner\.replace\('\{zug\}',vm\.san\),ich:m\.color\}/,'sicherer Zug: der verlockende Zug ist der des Gegners');
 // Stimme: Vorsatz und Zug bleiben getrennte Sätze, der Zug steht am Satzanfang; „Dein Zug:“ nutzt den Clip von „Dein Zug.“
 const {segments,norm,moveParts}=V32,fest=new Set(alle().map(norm));
 for(const [t,san,rest] of [['Dein Gegner: Sxd4 holt das Material nur zurück.','Nxd4','holt das Material nur zurück.'],['Dein Zug: exd4 gewinnt nichts.','exd4','gewinnt nichts.'],['Dxd4 wäre für deinen Gegner ein Fehler.','Qxd4','wäre für deinen Gegner ein Fehler.']]){
  const m=moveParts(de(san)).parts.map(norm),seg=segments(t,k=>fest.has(k)||m.includes(k));assert.ok(seg,t);assert.deepEqual(seg.slice(-m.length-1),[...m,norm(rest)],t)}
 assert.equal(norm(KARTE.deinZug),norm('Dein Zug.'));
 for(const k of Object.keys(KARTE).filter(k=>k.startsWith('danach ')))assert.ok(['gewonnen','deutlich besser','leicht besser','ausgeglichen','leicht schlechter','deutlich schlechter','verloren'].includes(k.slice(7)),k);
 for(const cp of [-1e4+50,-900,-300,-80,0,80,300,900,1e4-50])assert.ok(KARTE['danach '+Wl.wort(cp)],String(cp))});

test('BE.32: Auswahl der Schläge: der verlockende Zug fällt nie hinter harmlosen Schlägen weg und kommt zuletzt (mit Widerlegung)',async()=>{
 const a=datei('app.js'),code=a.slice(a.indexOf('const WERT='),a.indexOf('async function urteilErklaer('));
 // Stellung nach …h6: Weiß hat drei Schläge (Dxd5+, Dxc5, Dxe5) und das stille Schach Da4+, das verlockt; Stub: alles naheliegend, kein Materialgewinn
 const fen='k7/7p/8/2ppp3/3Q4/8/8/4K3 b - - 0 1',m=Wl.zug(fen,'h7h6'),z=[['d4d5',0],['d4c5',-10],['d4e5',-20],['d4a4',-300]];
 const w={z:z.map(([u,cp])=>({uci:u,san:Wl.zug(m.after,u).san,cp,pv:[u]}))};
 const Ws={...Wl,flach:()=>({}),naheliegend:()=>true,vorschau:()=>({n:0}),verlockende:()=>[{san:'Qa4+',uci:'d4a4',cp:-300,verlust:300}]};
 const S=new Function('Wl',code+'\nreturn schlaege')(Ws)(fen,m,w);
 assert.deepEqual(S.l.map(x=>[x.san,x.t]),[['Qxd5+','nichtsGewinn'],['Qxc5','nichtsGewinn'],['Qa4+','verlockend']]);assert.equal(S.n,4);
 // ohne verlockenden Zug: die drei Schläge nach dem Wert der Figur, Schach zuletzt
 const S2=new Function('Wl',code+'\nreturn schlaege')({...Ws,verlockende:()=>[]})(fen,m,w);assert.deepEqual(S2.l.map(x=>x.san),['Qxd5+','Qxc5','Qxe5'])});

test('BE.32: auch hinter „Mehr“ (Rangliste, eigene Idee) beginnt kein Satz mit einem Zug des Gegners ohne ihn zu nennen',async()=>{V32??=await import('../voice.js');
 const {txt,knoepfe}=await ueLauf(P32,'e5d4',false,{werte:W32,antworten:['n','m']});assert.ok(knoepfe.some(k=>k.includes('Eigene Idee prüfen')),knoepfe.join(' | '));
 assert.ok(txt.some(t=>/^Die besten Züge/.test(t)),txt.join(' | '));assert.deepEqual(gegnerGenannt(txt,W32,'b'),[])});

// BE.35 Vorführung im Takt der Stimme: voice.js meldet je Clip die Zeichenposition (opt.onseg), app.js wechselt den Satz danach.
// Attrappe der Wiedergabe: Audio spielt einen Clip so lange, wie er Bytes hat (ms), geteilt durch das Tempo.
const T35='Der Springer steht gut. Sf3 droht Matt. Danach ist es vorbei.',AN35=[0,24,40];
const stimme35=async(tag,laenge,ohne=-1,extra=[])=>{const V=await import('../voice.js?be35='+tag),groesse={};let n=0;
 const keys=[V.norm('Der Springer steht gut.'),...V.moveParts('Sf3').parts.map(V.norm),V.norm('droht Matt.'),V.norm('Danach ist es vorbei.')],clips={};let off=0;
 keys.forEach((k,i)=>{if(i!=ohne)clips[V.hash(k)]=[0,off,laenge[i]];off+=laenge[i]});for(const[t,l]of extra){clips[V.hash(V.norm(t))]=[0,off,l];off+=l}
 globalThis.fetch=async u=>u=='audio/index.json'?{ok:true,json:async()=>({type:'audio/mp4',packs:['p.m4a'],clips})}:{ok:true,arrayBuffer:async()=>new ArrayBuffer(off)};
 URL.createObjectURL=b=>{const u='blob:'+ ++n;groesse[u]=b.size;return u};URL.revokeObjectURL=()=>{};
 return {V,groesse}};
const attrappe35=()=>{const alt={fetch:globalThis.fetch,Audio:globalThis.Audio,c:URL.createObjectURL,r:URL.revokeObjectURL};
 globalThis.Audio=class{canPlayType(){return'probably'}play(){this._t=setTimeout(()=>this.onended?.(),attrappe35.groesse[this.src]/this.playbackRate);return Promise.resolve()}pause(){clearTimeout(this._t);this.onpause?.()}};
 return ()=>{globalThis.fetch=alt.fetch;globalThis.Audio=alt.Audio;URL.createObjectURL=alt.c;URL.revokeObjectURL=alt.r}};
test('BE.35: segments liefert je Clip die Zeichenposition, Rückgabe unverändert',async()=>{const V=await import('../voice.js');
 const keys=new Set([V.norm('Der Springer steht gut.'),...V.moveParts('Sf3').parts.map(V.norm),V.norm('droht Matt.'),V.norm('Danach ist es vorbei.')]),at=[];
 const seg=V.segments(T35,k=>keys.has(k),at);assert.deepEqual(seg,V.segments(T35,k=>keys.has(k)));assert.deepEqual(at,[0,24,28,40]);
 assert.equal(T35.slice(28,39),'droht Matt.');assert.deepEqual(AN35,(await import('../zeigen.js')).saetze(T35).map(x=>x.von));
 // zusammengefasste Sätze: ein Clip, eine Position; führende Leerzeichen und Doppelpunkt
 const at2=[];assert.deepEqual(V.segments('Dein Zug: Sf3. Gut.',k=>[V.norm('Dein Zug:'),V.norm('Sf3. Gut.')].includes(k)||k==V.norm('Springer nach f3'),at2).length,2);assert.deepEqual(at2,[0,10]);
 const at3=[];V.segments('Eins. Zwei.',k=>k=='eins zwei',at3);assert.deepEqual(at3,[0])});
test('BE.35: voice.js meldet beim Start jedes Clips Text und Position, am Ende die Länge; Tempo teilt die Zeit',async()=>{const zurueck=attrappe35();
 try{for(const r of [1,1.5,2]){const {V,groesse}=await stimme35('v'+r,[120,60,90,100]);attrappe35.groesse=groesse;V.opt.on=true;V.setRate(r);
  const log=[],t0=performance.now();V.opt.onseg=(t,p)=>log.push([t,p,performance.now()-t0]);V.talk(T35);await V.quiet();
  assert.deepEqual(log.map(x=>x[1]),[0,24,28,40,T35.length],'Tempo '+r);assert.ok(log.every(x=>x[0]===T35));
  const soll=[0,120,180,270,370].map(x=>x/r);log.slice(1).forEach((x,i)=>assert.ok(x[2]>=soll[i+1]-5&&x[2]<soll[i+1]+150,`Tempo ${r}, Clip ${i+1}: ${x[2]} statt ${soll[i+1]}`))}
  // fehlt ein Clip, bleibt sie stumm und meldet nur das Ende (die Vorführung fällt auf die Schätzung zurück)
  const {V}=await stimme35('fehlt',[50,50,50,50]),log=[];V.opt.on=true;V.opt.onseg=(t,p)=>log.push(p);V.talk('Unbekannter Satz.');await V.quiet();assert.deepEqual(log,['Unbekannter Satz.'.length])}
 finally{zurueck()}});
// vorfuehren aus app.js mit der Stimme aus voice.js (Attrappe): Bild je Satz, der zweite Satz mit einem Zug
const buehne35=async(tag,{rate=1,on=true,laenge=[200,100,150,180],ohne=-1,extra=[]}={})=>{const {V,groesse}=await stimme35(tag,laenge,ohne,extra);attrappe35.groesse=groesse;
 const app=datei('app.js'),a=app.indexOf('let VF=null'),code=app.slice(a,app.indexOf('\n// Antippen: Satz',a))+'\n'+app.match(/\nV\.opt\.onseg=.*\n/)[0];
 const t0=performance.now(),bilder=[],segs=[],B={game:{fen:()=>'X'},_can:null,zeig(b){if(b)bilder.push([b.satz,b.zug,performance.now()-t0,b.p])}};
 const f=new Function('$','B','S','V','Zg','ank',code+'\nreturn {vorZeig}')(s=>({hidden:true}),B,{zv:'auto',rate},V,await import('../zeigen.js'),null);
 V.opt.on=on;V.setRate(rate);const o=V.opt.onseg;V.opt.onseg=(t,p)=>{segs.push([p,performance.now()-t0,t]);o(t,p)};
 return {V,f,bilder,segs,t0}};
const takt35=async(tag,{ms=[1,10,5000,1],ton=true,...o}={})=>{const {V,f,bilder,segs,t0}=await buehne35(tag,o);
 const P=[{satz:0,ms:ms[0]},{satz:1,ms:ms[1]},{satz:1,zug:'Sf3',ms:ms[2]},{satz:2,ms:ms[3]}];
 if(ton)V.talk(T35);await f.vorZeig({t:T35,v:T35,fen:'X',brett:'X'},{P,ton});return {bilder,segs,ende:performance.now()-t0}};
test('BE.35: Satzwechsel auf dem Brett folgt der Stimme, auch bei Tempo 1,5 und 2',async()=>{const zurueck=attrappe35();
 try{for(const rate of [1,1.5,2]){const {bilder,segs}=await takt35('a'+rate,{rate}),bei=p=>segs.find(x=>x[0]==p)[1];
  assert.deepEqual(bilder.map(x=>x.slice(0,2)),[[0,undefined],[1,undefined],[1,'Sf3'],[2,undefined]],'Tempo '+rate);
  // geschätzt wäre Satz 1 nach 1 ms dran, Satz 2 erst nach 5 s: beides folgt jetzt dem Clip des Satzes
  for(const s of [1,2]){const t=bilder.find(x=>x[0]==s)[2];assert.ok(Math.abs(t-bei(AN35[s]))<=30,`Tempo ${rate}, Satz ${s}: Brett ${t} ms, Stimme ${bei(AN35[s])} ms`)}
  assert.ok(bei(AN35[1])>=200/rate-5&&bei(AN35[1])<200/rate+150,'Tempo '+rate);assert.ok(bei(AN35[2])>=450/rate-5,'Tempo '+rate);
  // der Zug im Satz behält seine Zeit (10 ms nach dem Satzbeginn), nicht erst mit dem nächsten Clip
  const z=bilder.find(x=>x[1]=='Sf3')[2];assert.ok(z-bilder.find(x=>x[0]==1)[2]<80,'Tempo '+rate)}
  // Stimme voraus (Zug im Satz geschätzt länger als ihr Clip): das Brett springt zum Satz, den sie spricht
  const {bilder,segs}=await takt35('voraus',{ms:[1,5000,5000,1]});assert.deepEqual(bilder.map(x=>x[0]),[0,1,2]);
  assert.ok(Math.abs(bilder[2][2]-segs.find(x=>x[0]==AN35[2])[1])<=30)}
 finally{zurueck()}});
test('BE.35: ohne Signal (Ton aus, Stimme aus) bleibt die geschätzte Dauer, Tempo teilt sie',async()=>{const zurueck=attrappe35();
 try{for(const [tag,o] of [['aus',{on:false}],['ohne',{ton:false}]])for(const rate of [1,2]){const {bilder,segs,ende}=await takt35(tag+rate,{...o,rate,ms:[300,100,100,300]});
  assert.equal(segs.length,0);assert.deepEqual(bilder.map(x=>x[0]),[0,1,1,2]);const t=bilder[1][2];assert.ok(t>=300/rate-5&&t<300/rate+150,`${tag} Tempo ${rate}: ${t}`);assert.ok(ende>=800/rate-10)}
  // Clips fehlen: die Stimme meldet nur das Ende, die Vorführung läuft nach der Schätzung weiter
  const {bilder,segs,ende}=await takt35('leer',{ohne:2,ms:[200,50,50,50]});assert.deepEqual(segs.map(x=>x[0]),[T35.length]);assert.deepEqual(bilder.map(x=>x[0]),[0,1,1,2]);assert.ok(bilder[1][2]>=195&&ende>=345,`${bilder[1][2]} ${ende}`)}
 finally{zurueck()}});
test('BE.35: zwei Blasen nacheinander – die erste hängt nicht an der zweiten; erneutes Abspielen beginnt beim ersten Satz',async()=>{const zurueck=attrappe35();
 try{// A: ein Clip für drei Sätze (zusammengefasst), gleich danach B (T35) mit eigener Vorführung
  const A='Erster Satz hier. Zweiter Satz da. Dritter Satz dort.',{V,f,bilder,segs,t0}=await buehne35('zwei',{extra:[[A,200]]});
  const PA=[{satz:0,ms:1,p:'A'},{satz:1,ms:50,p:'A'},{satz:2,ms:50,p:'A'}],PB=[{satz:0,ms:1,p:'B'},{satz:1,ms:10,p:'B'},{satz:1,zug:'Sf3',ms:5000,p:'B'},{satz:2,ms:1,p:'B'}];
  V.talk(A);let endeA=0;const a=f.vorZeig({t:A,v:A,fen:'X',brett:'X'},{P:PA,ton:true}).then(()=>endeA=performance.now()-t0);
  V.talk(T35);const b=f.vorZeig({t:T35,v:T35,fen:'X',brett:'X'},{P:PB,ton:true});await Promise.all([a,b]);
  const bei=(t,p)=>segs.find(x=>x[2]==t&&x[0]==p)[1];
  assert.deepEqual(segs.filter(x=>x[2]==A).map(x=>x[0]),[0,A.length]);
  assert.ok(endeA<bei(T35,T35.length),`A endet ${endeA} ms, B verstummt ${bei(T35,T35.length)} ms`);
  const b1=bilder.find(x=>x[3]=='B'&&x[0]==1)[2],b2=bilder.find(x=>x[3]=='B'&&x[0]==2)[2];
  assert.ok(Math.abs(b1-bei(T35,24))<=30&&Math.abs(b2-bei(T35,40))<=30,`B: ${b1}/${bei(T35,24)} ${b2}/${bei(T35,40)}`)}
 finally{zurueck()}
 const zurueck2=attrappe35();
 try{// mitten im Text verstummt (hush), dann noch einmal: die alte Position gilt nicht
  const {V,f,bilder,segs}=await buehne35('erneut');V.talk(T35);
  while(!segs.some(x=>x[0]==24))await new Promise(r=>setTimeout(r,5));V.hush();const n=segs.length,ab=bilder.length;
  V.talk(T35);await f.vorZeig({t:T35,v:T35,fen:'X',brett:'X'},{P:[{satz:0,ms:1},{satz:1,ms:10},{satz:2,ms:1}],ton:true});
  const neu=bilder.slice(ab);assert.equal(neu[0][0],0,'erstes Bild: Satz 0');const s24=segs.slice(n).find(x=>x[0]==24)[1];
  assert.ok(Math.abs(neu.find(x=>x[0]==1)[2]-s24)<=30,`Satz 1 bei ${neu.find(x=>x[0]==1)[2]} ms, neue Meldung ${s24} ms`)}
 finally{zurueck2()}});
