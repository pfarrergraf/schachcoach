// Spur BE: Einbau von Blickschule und Begleiter (docs/vision-2500/PLAN.md, Abschnitt 13.3). Liest nur die Dateien des
// Repositorys; Zufall nur mit festem Startwert.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Bs from '../blickschule.js';
import * as Ln from '../lernen.js';
const root=new URL('../',import.meta.url),datei=f=>fs.readFileSync(new URL(f,root),'utf8'),J=f=>JSON.parse(datei(f));
const AUF=J('blickschule.json').a,W=J('blickschule-wert.json').w;
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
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
