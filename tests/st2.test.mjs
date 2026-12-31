// ST.2 Coach-Runde: jede Meldung hat eine Sprechfassung (Satz, wie er dasteht; lange Zugfolgen gekürzt), „Dein Zug?“ höchstens einmal je
// Runde und ohne Zugnummer. Geprüft mit einem gedachten Clip-Index wie tests/st1.test.mjs.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {coachLauf,deText,KNOPF} from '../coachpartie-lauf.js';
import {segments,norm,moveParts,sprechfassung as roh,KURZ_UMSTELLUNG} from '../voice.js';import {de} from '../explain.js';
const sprechfassung=t=>roh(Co.sprich(t)); // SG.3: Sätze des Coachs mit zwei Zügen oder einer Zahl spricht der Lauf in der Fassung von coachpartie.js sprich
const D=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url))),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};

// Schein-Kontext: say und ask mit Stimme ins Protokoll; zuege: SAN oder null (= „Runde beenden“); runden: so oft „Noch eine Runde“
function schein(zuege,runden=0){const log=[],Q=[...zuege];let jetzt=[],n=runden;
 const ctx={log,B:{can:null,set(){},hint(){}},say:(t,c='',v=t)=>log.push({art:'say',t,c,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},
  bar(){},pause:async()=>{},alive:()=>true,de,acts:l=>{jetzt=l},
  input:()=>{const z=Q.shift();if(!z){const b=jetzt.find(x=>x[0]==KNOPF.beenden);setTimeout(()=>b[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{const k=l.map(x=>x[0]);if(k.includes(KNOPF.nochEine)){log.push({art:'runde'});return n-->0?1:0}return k.includes(KNOPF.weiter)?'weiter':l.at(-1)[1]}};
 return ctx}
const runden=log=>{const R=[[]];for(const x of log)if(x.art=='runde')R.push([]);else R.at(-1).push(x);return R.slice(0,-1)};
// Nachprüfung ST.2: dieselbe Sprechfassung höchstens einmal je Runde; beim ersten Mal so, wie sie dasteht (fest(t): eigene Stimme statt
// sprechfassung), wiederholt stumm. -> Zahl der stummen Wiederholungen
// Satzweise: ein fester Satz (Co.FEST ohne {…}) in einer längeren Fassung spricht nur beim ersten Mal, danach die Fassung ohne ihn
const FS=Object.values(Co.FEST).filter(t=>!t.includes('{'));
const saetze=w=>{const a=[];let r=' '+w+' ';for(const f of [...FS].sort((x,y)=>y.length-x.length))if(r.includes(' '+f+' ')){a.push(f);r=r.split(' '+f+' ').join('  ')}
 return{feste:a,rest:r.replace(/\s+/g,' ').trim()}};
const ohneFeste=w=>w==null?null:saetze(w).rest;
const einmalJeRunde=(r,fest=()=>null)=>{const schon=new Set;let stumm=0;
 for(const x of r.filter(y=>y.art=='say')){let w=fest(x.t)??sprechfassung(x.t);
  if(!schon.has(w)&&!FS.includes(w)&&fest(x.t)==null){const {feste}=saetze(w);for(const f of feste)if(schon.has(f))w=(' '+w+' ').split(' '+f+' ').join(' ').trim();else schon.add(f);w=w||null}
  if(w==null||schon.has(w)){assert.equal(x.v,null,'zweimal gesprochen: '+w);stumm++}else{assert.equal(x.v,w,'stumm ohne Grund: '+x.t);schon.add(w)}}
 return stumm};

test('ST.2: in der Coach-Runde hat jede Meldung eine Stimme – der Satz, wie er dasteht',async()=>{
 const ctx=schein(['d4','Bf4','Nf3','d4','Bf4','Nf3'],1);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:4});
 const S=ctx.log.filter(x=>x.art=='say');assert.ok(S.length>4,JSON.stringify(S));
 for(const r of runden(ctx.log))einmalJeRunde(r);
 assert.ok(S.some(x=>x.t.startsWith('Der Gegner spielt ')),S.map(x=>x.t).join('\n'))});

test('ST.2: „Dein Zug?“ spricht einmal je Runde, die Zugnummer steht nur in der Schrift',async()=>{
 const ctx=schein(['d4','Bf4','Nf3','d4','Bf4','Nf3'],1);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:4});
 const R=runden(ctx.log);assert.equal(R.length,2);
 for(const r of R){const A=r.filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?'));assert.ok(A.length>1,JSON.stringify(A));
  assert.match(A[0].t,/^Dein Zug\? \(Zug \d+\)$/);assert.deepEqual(A.map(x=>x.v),['Dein Zug?',...A.slice(1).map(()=>null)])}});

// gedachter Index: feste Satzteile, Eröffnungsnamen der Runde, Zugansagen
test('ST.2: Eröffnung und Gegnerzug lassen sich aus Bausteinen sprechen',async()=>{
 const ctx=schein(['d4','Bf4','Nf3']);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:4});
 const S=ctx.log.filter(x=>x.art=='say'),lage=S.filter(x=>/^(Der Gegner spielt|Eröffnung:) /.test(x.t));assert.ok(lage.length>=2,S.map(x=>x.t).join('\n'));
 const H=new Set(['Der Gegner spielt','Eröffnung'].map(norm));
 for(const x of lage){const m=x.t.match(/^Eröffnung: (.+)\.$/);if(m)H.add(norm(m[1]));else{const z=moveParts(x.t.slice(18));for(const p of z.parts)H.add(norm(p))}}
 for(const x of lage)assert.ok(segments(x.v,k=>H.has(k)),'nicht zusammensetzbar: '+x.v);
 // fehlt die Zugansage, bleibt der Satz stumm
 const zug=lage.find(x=>x.t.startsWith('Der Gegner'));assert.equal(segments(zug.v,k=>H.has(k)&&!k.includes(' nach ')&&!k.includes(' schlägt ')),null)});

test('ST.2: Zugumstellung gesprochen gekürzt, wenn mehr als vier Halbzüge',()=>{
 const satz=(f,n)=>{const B=baum[f];for(const [id,k] of Object.entries(B.K))if(k.tr?.length){const h=Bm.hinweise(B,id).find(x=>x.art=='umstellung');
  const z=h.text.split(/\s+/).filter(w=>moveParts(w.replace(/^\d+\./,''))).length;if(n(z))return deText(h.text,de)}};
 const vier=satz('weiss',z=>z==4),lang=satz('schwarz',z=>z>4);assert.ok(vier&&lang);
 assert.equal(sprechfassung(vier),vier,'vier Halbzüge bleiben');assert.equal(sprechfassung(lang),KURZ_UMSTELLUNG);
 // nur der Satz mit der Folge wird ersetzt, die anderen bleiben
 assert.equal(sprechfassung('Der Gegner spielt Sc3. '+lang+' Dein Zug?'),'Der Gegner spielt Sc3. '+KURZ_UMSTELLUNG+' Dein Zug?');
 // die Zugumstellung der Coach-Runde läuft durch dieselbe Sprechfassung (Lage aus coachpartie.js)
 const t=Co.lage({zug:'Nc3',zusatz:[lang]},de);assert.ok(t.includes(lang))});

test('ST.2: Züge von Schwarz mit „…“ sind Zugansagen (deText schreibt …exf4)',()=>{
 const H=new Set(['übersieht','Läufer nach f4','Bauer schlägt f4','Der Gegner spielt','Springer nach f6'].map(norm)),has=k=>H.has(k);
 assert.deepEqual(segments('Lf4 übersieht …exf4.',has),[norm('Läufer nach f4'),'übersieht',norm('Bauer schlägt f4')]);
 assert.deepEqual(segments('Der Gegner spielt …Sf6.',has),[norm('Der Gegner spielt'),norm('Springer nach f6')]);
 assert.deepEqual(segments('…Sf6',has),[norm('Springer nach f6')])});

// ST.2 Sparring (baum.js baumSparring): Attrappe wie tests/coachpartie-abwaegen-baum.test.mjs, say und ask mit Stimme wie app.js (v = t)
const {Chess}=await import('../chess.js');const Ln=await import('../lernen.js');
const epd=f=>f.split(' ').slice(0,4).join(' ');
function sparSchein(B,falsch=new Set,begleite){const log=[];let n=0;
 const Brett={fen:new Chess().fen(),can:null,set(f){this.fen=f},hint(){},arrows(){}},P=Bm.positionen(B);
 const zug=f=>{n++;if(falsch.has(n)){const c=new Chess(f),soll=[...P.values()].find(p=>epd(p.fen)==epd(f));
   return c.moves().find(m=>m!=B.K[[...P].find(([,p])=>p===soll)[0]].e?.m)}for(const [id,p] of P)if(epd(p.fen)==epd(f))return B.K[id].e?.m;return null};
 const ctx={B:Brett,de,say:(t,c='',v=t)=>log.push({art:'say',t,c,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},acts:()=>{},
  talk:{innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null},pause:async()=>{},alive:()=>{},bar:()=>{},stand:Ln.neuerStand(),
  kat:{nach:{zug:[]},karten:new Map},save:()=>{},choose:async l=>l.find(x=>x[0]=='Weiter')?.[1]??l[0][1],
  input:async()=>{const san=zug(Brett.fen);return{m:new Chess(Brett.fen).move(san)}},begleite};
 return{ctx,log}}

test('ST.2 Sparring: jede Meldung spricht, nur Statistik und Buchende-Zeile (über die Aufgabe gesprochen) bleiben stumm',async()=>{
 for(const f of ['weiss','schwarz']){const B=baum[f],{ctx,log}=sparSchein(B,new Set([2]));const r=await Bm.baumSparring(ctx,B,{rng:()=>0});
  const S=log.filter(x=>x.art=='say'),stat=S.at(-1);assert.equal(stat.t,r.text);assert.equal(stat.v,null,'Statistik stumm');
  // dieselbe Sprechfassung höchstens einmal je Lauf (wiederholt: stumm)
  const schon=new Set;for(const x of S.slice(0,-1)){if(x.t.startsWith('Buch endet')){assert.equal(x.v,null);continue}
   const sf=x.t.startsWith('Gesucht war')?x.t.replace(/^Gesucht war (.+) \(Zug \d+\)\.$/,'Gesucht war: $1.'):sprechfassung(x.t);
   if(schon.has(sf))assert.equal(x.v,null,'doppelt: '+x.t);else{assert.equal(x.v,sf,x.t);schon.add(sf)}}
  // falscher Zug: gesprochen ohne Zugnummer
  const g=S.find(x=>x.t.startsWith('Gesucht war'));assert.ok(g,S.map(x=>x.t).join('\n'));assert.match(g.t,/ \(Zug \d+\)\.$/);
  assert.equal(g.v,g.t.replace(/^Gesucht war (.+) \(Zug \d+\)\.$/,'Gesucht war: $1.'),'wie kette.js und app.js');
  // „Richtig.“ höchstens einmal gesprochen
  const R=S.filter(x=>x.t=='Richtig.');assert.ok(R.length>1);assert.deepEqual(R.map(x=>x.v),['Richtig.',...R.slice(1).map(()=>null)]);
  // Hinweise: Zugumstellung über dieselbe Sprechfassung (lang: gekürzt)
  const U=S.filter(x=>x.t.startsWith('Diese Stellung kennst du auch über')).map(x=>x.v).filter(Boolean);assert.equal(new Set(U).size,U.length);
  if(f=='weiss')assert.deepEqual(U.filter(v=>v==KURZ_UMSTELLUNG),[KURZ_UMSTELLUNG],'zwei lange Zugumstellungen, gesprochen nur einmal')}});

test('ST.2 Sparring: „Dein Zug?“ spricht einmal je Lauf, die Zugnummer nie; das Buchende über die Aufgabenzeile',async()=>{
 const B=baum.weiss,{ctx,log}=sparSchein(B);await Bm.baumSparring(ctx,B,{rng:()=>0});
 const A=log.filter(x=>x.art=='ask');assert.ok(A.length>2,JSON.stringify(A));
 const be=A.filter(x=>x.v&&x.v!='Dein Zug?');for(const x of be)assert.match(x.v,/^Bis Zug \d+ ist das Theorie\./);
 const dz=A.filter(x=>!be.includes(x));assert.match(dz[0].t,/^Dein Zug.*\(Zug \d+\)$/);
 assert.deepEqual(dz.map(x=>x.v),['Dein Zug?',...dz.slice(1).map(()=>null)])});

test('ST.2 Sparring: Begleiter ohne Stimme (v null) sprechen die Sprechfassung, mit Stimme ihr v, jede Fassung einmal je Lauf',async()=>{
 const B=baum.weiss,{ctx,log}=sparSchein(B,new Set,()=>[{t:'Meist kommt jetzt Sf6.',cls:'',v:null},{t:'Der Gegner will e5.',cls:'',v:'Gegnerplan e5'}]);
 await Bm.baumSparring(ctx,B,{rng:()=>0});const S=log.filter(x=>x.art=='say');
 const a=S.filter(x=>x.t=='Meist kommt jetzt Sf6.'),b=S.filter(x=>x.t=='Der Gegner will e5.');assert.ok(a.length>1&&b.length>1,S.map(x=>x.t).join('\n'));
 assert.deepEqual(a.map(x=>x.v),[sprechfassung(a[0].t),...a.slice(1).map(()=>null)]);assert.deepEqual(b.map(x=>x.v),['Gegnerplan e5',...b.slice(1).map(()=>null)])});

// ST.2 Kofferpacken (kette.js kettenLauf): Attrappe wie tests/kette.test.mjs, zwei Fehler am selben Zug, Erklärung zum gesuchten Zug
const K=await import('../kette.js'),{LESSONS,PATH}=await import('../lessons.js');
test('ST.2 Kofferpacken: jede Meldung spricht, dieselbe Sprechfassung einmal je Lauf, Zugnummern der Warum-Frage und von „Gesucht war“ nur in der Schrift',async()=>{
 const L=JSON.parse(fs.readFileSync(new URL('../linien.json',import.meta.url))),idx=K.index(L),id='ital-h',a=K.auf(idx,id),st=Ln.neuerStand(),k=Ln.katalog({lessons:LESSONS,pfad:PATH});
 K.registriere(k,idx,{systeme:['ital']});let cur=null,fehler=0,weiter=0;const log=[];
 const ctx={B:{set:f=>{cur=f},hint(){},can:null},say:(t,c='',v=t)=>log.push({art:'say',t,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},
  acts:()=>{},pause:async()=>{},alive:()=>{},bar:()=>{},line:()=>{},de,talk:{innerHTML:'',querySelectorAll:()=>[]},stand:st,kat:k,idx,save:()=>{},
  erklaere:()=>({t:'Der Läufer zielt auf f7.'}),
  choose:async l=>{const n=l.map(x=>x[0]);if(n.includes('Prüfung'))return weiter++<1?l[0][1]:-1;if(l.length==3&&typeof l[0][1]=='number')return 0;return l[0][1]},
  input:async()=>{const i=a.fen.findIndex(f=>f==cur);if(i==4&&fehler<2){fehler++;return{m:{san:'a3'}}}return{m:{san:a.zuege[i]}}}};
 await K.kettenLauf(ctx,id,{block:4});assert.equal(fehler,2);
 const V=log.map(x=>x.v).filter(Boolean);assert.equal(new Set(V).size,V.length,'doppelt gesprochen: '+V.join(' | '));
 for(const x of log)if(x.v==null)assert.ok(log.some(y=>y!==x&&y.v&&log.indexOf(y)<log.indexOf(x)&&(y.t==x.t||y.art==x.art&&/^(Noch einmal )?Zug \d+ bis \d+\./.test(x.t)&&/^(Noch einmal )?Zug \d+ bis \d+\./.test(y.t)||/^Gesucht war/.test(x.t)&&/^Gesucht war/.test(y.t))),'stumm ohne Grund: '+x.t);
 // Gesucht war: gesprochen ohne Zugnummer, beim zweiten Fehler am selben Zug stumm
 const g=log.filter(x=>x.t.startsWith('Gesucht war'));assert.equal(g.length,2);assert.match(g[0].t,/ \(Zug \d+\)\.$/);
 assert.equal(g[0].v,g[0].t.replace(/^Gesucht war (.+) \(Zug \d+\)\.$/,'Gesucht war: $1.'));assert.equal(g[1].v,null);
 // „Wie viele Züge weiter?“ steht nach jedem Block, gesprochen einmal
 const w=log.filter(x=>x.t=='Wie viele Züge weiter?');assert.ok(w.length>1);assert.deepEqual(w.map(x=>x.v),['Wie viele Züge weiter?',...w.slice(1).map(()=>null)]);
 // Warum-Frage: „Zug N: …“ in der Schrift, gesprochen nur die Frage
 const q=log.filter(x=>/^Zug \d+: /.test(x.t));assert.ok(q.length,log.map(x=>x.t).join('\n'));for(const x of q)assert.equal(x.v,x.t.replace(/^Zug \d+: /,''));
 assert.ok(!V.some(v=>/\(Zug \d+\)|^Zug \d+:/.test(v)),V.join(' | '))});

// ST.2 Fallen (coachpartie-lauf.js fallenLauf): dasselbe sag und spiele wie die Coach-Runde. Englund wie tests/coachpartie-fallenlauf.test.mjs,
// erste Variante mit 6.Lc3?? zweimal (Folge, Zurück, der Coach zeigt Sc3), dann noch einmal und alle drei bestanden
const {fallenLauf}=await import('../coachpartie-lauf.js'),{LESSONS:LEK}=await import('../lessons.js');
test('ST.2 Fallen: jede Meldung spricht, „Dein Zug?“ einmal je Variante ohne Zugnummer',async()=>{
 const mensch=JSON.parse(fs.readFileSync(new URL('../human.json',import.meta.url))),fen=s=>{const c=new Chess;for(const x of s.split(' '))c.move(x);return c.fen()};
 const uci=(f,z)=>{const c=new Chess(f);return z.split(' ').map(s=>{const m=c.move(s);return m.from+m.to+(m.promotion||'')})};
 const VOR='d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2',fv=fen(VOR),fn=fen(VOR+' Bc3');
 const WH={[epd(fv)]:[{cp:250,pv:uci(fv,'Nc3 Bb4 Rb1')},{cp:120,pv:uci(fv,'e3 Bb4')},{cp:90,pv:uci(fv,'Nd4 Nxd4')}],[epd(fn)]:[{cp:600,pv:uci(fn,'Bb4 Qd2 Bxc3 Qxc3 Qc1#')}]};
 const q={baum,mensch,wert:f=>WH[epd(f)]??null,rechne:nie},englund=Co.falleAusLektion(LEK.find(l=>l.id=='englund')),V=Co.varianten(englund,{baum,mensch});
 const eigene=v=>v.linie.filter((_,i)=>i%2==0),z=eigene(V[0]),i=z.indexOf('Nc3');
 const Z=[...z.slice(0,i),'Bc3','Bc3',...z.slice(i+1),...V.flatMap(eigene)],F=Co.KNOPF_FALLE,K=[KNOPF.zurueck,F.nochmal,F.naechste,F.naechste,KNOPF.fertig];
 const log=[],ctx={talk:{innerHTML:''},B:{can:null,set(){}},say:(t,c='',v=t)=>log.push({art:'say',t,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},
  bar(){},pause:async()=>{},alive:()=>true,de,acts(){},input:()=>Promise.resolve({m:{san:Z.shift()}}),
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift();log.push({art:'runde'});return l.find(y=>y[0]==k)[1]}};
 const e=await fallenLauf(ctx,englund,q,{rng:()=>0});assert.deepEqual(e.bestanden,[true,true,true]);assert.equal(Z.length,0);
 const S=log.filter(x=>x.art=='say');assert.ok(S.some(x=>x.t=='Hier spielst du Sc3.')&&S.some(x=>x.t==Co.FEST.naechste),S.map(x=>x.t).join('\n'));
 for(const x of S)if(x.v!=null){assert.ok(x.v==x.t||ohneFeste(x.v)==ohneFeste(sprechfassung(x.t)),x.t);assert.doesNotMatch(x.v,/\(Zug \d+\)/)}
 // Runden: je Variante ein Abschnitt bis zur Wahl nach dem Abschluss (Zurück in der ersten Variante liegt mitten in der Runde; DL.3: kein „Weiter“)
 const R=[[]];for(const x of log)if(x.art=='runde'){if(R.at(-1).some(y=>y.art=='say'&&[Co.FEST.bestanden,Co.FEST.nichtBestanden].includes(y.t)))R.push([])}else R.at(-1).push(x);
 assert.equal(R.length,5,'vier Runden und der Rest');
 for(const r of R)einmalJeRunde(r,t=>t==Co.FEST.naechste?t:/^Hier spielst du /.test(t)?sprechfassung(t):null);   // Nachprüfung: einmal je Variante
 for(const r of R.slice(0,4)){const A=r.filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?'));assert.ok(A.length>1,JSON.stringify(A));
  assert.match(A[0].t,/^Dein Zug\? \(Zug \d+\)$/);assert.deepEqual(A.map(x=>x.v),['Dein Zug?',...A.slice(1).map(()=>null)])}});

// Nachprüfung 3: in „Selbst üben“ begann jede Antwort auf einen eigenen Zug mit „Das ist der Zug deines Repertoires.“ (bzw. „… dieser
// Übung.“); die Sperre verglich nur ganze Fassungen. Jetzt spricht der feste Satz einmal je Variante, danach die Fassung ohne ihn.
test('ST.2 Fallen: der feste Satz zum eigenen Zug spricht einmal je Variante, die Schrift behält ihn',async()=>{
 const mensch=JSON.parse(fs.readFileSync(new URL('../human.json',import.meta.url)));
 const q={baum,mensch,wert:()=>null,rechne:nie},englund=Co.falleAusLektion(LEK.find(l=>l.id=='englund')),V=Co.varianten(englund,{baum,mensch});
 const eigene=v=>v.linie.filter((_,i)=>i%2==0),Z=V.flatMap(eigene),F=Co.KNOPF_FALLE,K=[...V.slice(1).map(()=>F.naechste),KNOPF.fertig];
 const log=[],ctx={talk:{innerHTML:''},B:{can:null,set(){}},say:(t,c='',v=t)=>log.push({art:'say',t,v}),ask(){},
  bar(){},pause:async()=>{},alive:()=>true,de,acts(){},input:()=>Promise.resolve({m:{san:Z.shift()}}),
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn))return'weiter';log.push({art:'runde'});const k=K.shift();return l.find(y=>y[0]==k)[1]}};
 const e=await fallenLauf(ctx,englund,q,{rng:()=>0});assert.ok(e.bestanden.every(Boolean));assert.equal(Z.length,0);
 const R=runden(log);assert.equal(R.length,V.length);
 const fest=[Co.FEST.haupt,Co.FEST.linie],hat=(w,f)=>w!=null&&(' '+w+' ').includes(' '+f+' ');let mehrmals=0;
 for(const r of R){const S=r.filter(x=>x.art=='say');
  for(const f of fest){const T=S.filter(x=>hat(x.t,f));if(T.length>1)mehrmals++;
   assert.ok(S.filter(x=>hat(x.v,f)).length<=1,f+' mehrmals im Ton:\n'+S.map(x=>x.v).join('\n'));
   if(T.length)assert.ok(hat(T[0].v,f),'beim ersten Mal stumm: '+T[0].t);
   for(const x of T.slice(1))assert.ok(x.v==null||x.v==(' '+sprechfassung(x.t)+' ').split(' '+f+' ').join(' ').trim(),x.t+' || '+x.v)}
  einmalJeRunde(r,t=>t==Co.FEST.naechste?t:/^Hier spielst du /.test(t)?sprechfassung(t):null)}
 assert.ok(mehrmals>0,'kein fester Satz zweimal in einer Variante: '+log.map(x=>x.t).join('\n'))});

// ST.2 Lektion (app.js lässt sich nicht importieren: Quelltext wie tests/be.test.mjs)
test('ST.2 Lektion: „Dein Zug?“ höchstens einmal je Lauf, auch über die Stolperer; keine Zugnummer im Ton; Ziehen bricht den Ton ab',()=>{
 const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),L=a.slice(a.indexOf('async function lesson('),a.indexOf('// Abschlussseite einer Lektion')),
  U=a.slice(a.indexOf('async function userMove('),a.indexOf('// Fehlzug: rotes Feld'));
 // frisches Gesagtes je Lauf (nicht an L gebunden: der nächste Lauf derselben Lektion spricht wieder), an beide Aufrufe weitergereicht
 assert.match(L,/gs=new Set[,;]/);const A=[...L.matchAll(/userMove\(([^;]*?)\)\)?[.;]/g)].map(x=>x[1]);assert.equal(A.length,2,L);for(const x of A)assert.match(x,/,gs\)?$/,x);
 assert.match(U,/^async function userMove\(c,x,L,quiz,again,gs=new Set\)/);
 assert.match(U,/'Dein Zug\?',trap\?'trap':'',x\.q&&\(!quiz\|\|trap\)\?x\.q:gs\.has\('Dein Zug\?'\)\?null:\(gs\.add\('Dein Zug\?'\),'Dein Zug\?'\)\)/);
 // Sprechfassung ohne Zugnummer: keine Stimme der Lektion nennt „(Zug n)“
 for(const s of [L,U])assert.doesNotMatch(s,/\(Zug \$\{/);
 // Statistik stumm, sonst spricht jede Meldung (kein null außer bei 'stat')
 for(const m of U.matchAll(/say\(([^;]*?),null\)/g))assert.match(m[1],/,'stat'$/,m[0]);
 // der Lernende darf jederzeit ziehen: der Zug beendet den Ton
 assert.match(a,/const hush=\(\)=>\{V\.hush\(\);/);assert.match(a,/function input\(side\)\{[^}]*B\.onmove=m=>\{hush\(\);/)});

// Browserprüfung 29.12.: nach „Selbst spielen“ sprach der Coach „Dein Zug?“ noch einmal, direkt nach „Spiel von hier aus selbst weiter.“
const {vertiefen,abwaegenUeben,sprecher}=await import('../coachpartie-lauf.js');
function selbstCtx(zug=f=>new Chess(f).moves()[0],knopf=()=>undefined){const log=[],Brett={fen:new Chess().fen(),can:null,set(f){this.fen=f},hint(){},arrows(){}};
 const ctx={log,B:Brett,de,say:(t,c='',v=t)=>log.push({art:'say',t,v}),ask:(t,c='',v=t)=>{if(t)log.push({art:'ask',t,v})},acts(){},bar(){},pause:async()=>{},alive(){},
  talk:{innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null},
  choose:async l=>{const w=knopf(l);return w!==undefined?w:l.find(x=>x[0]==KNOPF.weiter||x[0]==KNOPF.stelle)?.[1]??l[0][1]},
  input:async()=>({m:new Chess(Brett.fen).move(zug(Brett.fen))})};
 return ctx}
test('ST.2 Coach-Runde: „Selbst spielen“ fordert mit dem festen Satz zum Zug auf, „Dein Zug?“ dort nur in der Schrift',async()=>{
 const c=new Chess;c.move('d4');c.move('d5');const ctx=selbstCtx(f=>{const g=new Chess(f);return['Bf4','e3','Nf3','c3','Nbd2','Bd3','h3'].find(z=>{try{return new Chess(f).move(z)}catch{return false}})||g.moves()[0]});
 await vertiefen(ctx,{fen:c.fen(),zug:'Bf4',farbe:'weiss',system:'london',gegner:null,vorLetzter:null,mass:null,soll:null},{baum,rechne:nie},{zuerst:'selbst',rng:()=>0});
 const j=ctx.log.findIndex(x=>x.art=='say'&&x.t==Co.FEST.selbst),A=ctx.log.slice(j).filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?'));
 assert.ok(j>=0&&A.length>0,JSON.stringify(ctx.log));assert.deepEqual(A.map(x=>x.v),A.map(()=>null))});
test('ST.2 Abwägung: in „Selbst spielen“ der Folge spricht „Dein Zug?“ nicht, der feste Satz davor schon',async()=>{
 const P='e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4'.split(' '),c=new Chess;P.forEach(z=>c.move(z));const T=Co.ABWAEGEN[c.fen().split(' ').slice(0,4).join(' ')],A=Co.abwaegung(c.fen(),{},T?.plan);assert.ok(A?.stark,'Abwägung fehlt');
 const ctx=selbstCtx(f=>{const g=new Chess(f),z=A.folge.find(s=>{try{return new Chess(f).move(s)}catch{return false}});return z||g.moves()[0]},l=>l.find(x=>x[1]=='stark')?'stark':undefined);
 const r=await abwaegenUeben(ctx,A,A.stark,{rng:()=>0});assert.equal(r.wahl,'stark');assert.ok(r.gefragt>0);
 assert.ok(ctx.log.some(x=>x.art=='say'&&x.t==Co.FEST.selbst));
 const D=ctx.log.filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?'));assert.equal(D.length,r.gefragt);assert.deepEqual(D.map(x=>x.v),D.map(()=>null))});

// Nachprüfung ST.2 (Browser 29.12.: in einer Runde „Die Rechnung ist hier noch nicht fertig.“ 4×, „Spiel von hier aus selbst weiter.“ 3×,
// dasselbe Urteil 3×): dieselbe Sprechfassung höchstens einmal je Runde, in der nächsten Runde wieder
test('ST.2 Coach-Runde: dieselbe Sprechfassung höchstens einmal je Runde, die Schrift bleibt; die nächste Runde spricht wieder',async()=>{
 const Z='d4 Bf4 e3 Nf3 c3'.split(' '),ctx=schein([...Z,...Z],1);await coachLauf(ctx,{system:'london'},{baum,rechne:nie},{rng:()=>0,ende:6});
 const R=runden(ctx.log);assert.equal(R.length,2);
 for(const r of R){assert.ok(einmalJeRunde(r)>0,'keine Wiederholung in der Runde: '+r.map(x=>x.t).join('\n'));
  const G=r.filter(x=>x.art=='say'&&x.t=='Das ist der Zug deines Repertoires.');assert.ok(G.length>1);assert.deepEqual(G.map(x=>x.v),[G[0].t,...G.slice(1).map(()=>null)])}
 // erste Runde (die zweite nimmt eine andere Variante): die gekürzte Zugumstellung zweimal in der Schrift, einmal im Ton
 const U=R[0].filter(x=>x.art=='say'&&x.t.startsWith('Diese Stellung kennst du auch über '));assert.equal(U.length,2,R[0].map(x=>x.t).join('\n'));
 assert.deepEqual(U.map(x=>x.v),[KURZ_UMSTELLUNG,null])});
// DL.3: jede Frage aus dem Blatt ist ein eigener Aufruf von vertiefen (zuerst), mit dem Sprecher der Runde (sag, ton aus spiele)
test('ST.2 Coach-Runde: zweimal „Selbst spielen“ – der feste Satz spricht einmal, beim zweiten Mal spricht stattdessen „Dein Zug?“',async()=>{
 const c=new Chess;c.move('d4');c.move('d5');
 const ctx=selbstCtx(f=>{const g=new Chess(f);return['Bf4','e3','Nf3','c3','Nbd2','Bd3','h3'].find(z=>{try{return new Chess(f).move(z)}catch{return false}})||g.moves()[0]});
 const st={fen:c.fen(),zug:'Bf4',farbe:'weiss',system:'london',gegner:null,vorLetzter:null,mass:null,soll:null},R={sag:sprecher(ctx),ton:new Map,zuerst:'selbst',rng:()=>0};
 for(let i=0;i<2;i++)await vertiefen(ctx,st,{baum,rechne:nie},R);
 const J=ctx.log.flatMap((x,i)=>x.art=='say'&&x.t==Co.FEST.selbst?[i]:[]);assert.equal(J.length,2,JSON.stringify(ctx.log));
 assert.deepEqual(J.map(i=>ctx.log[i].v),[Co.FEST.selbst,null]);
 const A=j=>ctx.log.slice(j+1).filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?'));
 assert.ok(A(J[0]).slice(0,A(J[0]).length-A(J[1]).length).every(x=>x.v==null),'nach dem gesprochenen Satz nur Schrift');
 assert.deepEqual(A(J[1]).map(x=>x.v),['Dein Zug?',...A(J[1]).slice(1).map(()=>null)]);
 // „Genug probiert. Zurück zur Stelle.“ ebenso nur einmal im Ton
 const E=ctx.log.filter(x=>x.art=='say'&&x.t==Co.FEST.selbstEnde);if(E.length>1)assert.deepEqual(E.map(x=>x.v),[E[0].v,...E.slice(1).map(()=>null)])});

// Nachprüfung 2 (Browser, Lektion ital-main): wer in den ersten Millisekunden eines Clips zieht, bekam die Absage des alten play()
// (AbortError) erst, als der neue Clip schon lief; sie löschte dessen onended, der Ton hing, pause() wartete ~40 s mit leerem #acts.
// Attrappe wie im Browser: play() startet erst nach 5 ms (vorher abgesagt -> AbortError, asynchron); pause meldet sich asynchron beim dann gesetzten onpause.
test('ST.2: Zug mitten im Clipstart – neuer Satz spricht zu Ende, jeder Clip hat Beginn und Ende',async()=>{
 const alt={fetch:globalThis.fetch,Audio:globalThis.Audio,c:URL.createObjectURL,r:URL.revokeObjectURL};
 globalThis.Audio=class{canPlayType(){return'probably'}
  set src(u){this._src=u;this._los?.(Object.assign(new Error('abgesagt'),{name:'AbortError'}));this._los=null;clearTimeout(this._t)}get src(){return this._src}
  play(){return new Promise((ok,no)=>{this._los=no;setTimeout(()=>{if(this._los!==no)return;this._los=null;ok();this._t=setTimeout(()=>this.onended?.(),40)},5)})}
  pause(){this._los&&setTimeout(this._los,0,Object.assign(new Error('abgesagt'),{name:'AbortError'}));this._los=null;clearTimeout(this._t);setTimeout(()=>this.onpause?.(),0)}};
 const V=await import('../voice.js?st2abbruch');
 globalThis.fetch=async u=>u=='audio/index.json'?{ok:true,json:async()=>({type:'audio/mp4',packs:['p.m4a'],clips:new Proxy({},{has:()=>true,get:()=>[0,0,1]})})}:{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
 URL.createObjectURL=()=>'blob:x';URL.revokeObjectURL=()=>{};
 try{const an=[];V.opt.on=true;V.opt.spricht=x=>an.push(x);const zz=ms=>new Promise(r=>setTimeout(r,ms));
  for(const d of [0,1,3,8,20]){an.length=0;const fertig=[];V.opt.onseg=(t,p)=>{if(p==t.length)fertig.push(t)};
   V.talk('Welcher Bauer ist schwach?');for(let i=0;i<200&&!an.length;i++)await zz(1);await zz(d);
   V.hush();V.talk('Das ist die Italienische Partie.');
   const q=await Promise.race([V.quiet().then(()=>'still'),zz(1500).then(()=>'haengt')]);
   assert.equal(q,'still',`Zug ${d} ms nach Clipstart: Ton hängt`);assert.deepEqual(fertig,['Das ist die Italienische Partie.'],`${d} ms`);
   await zz(20);assert.equal(an.filter(x=>x).length,an.filter(x=>!x).length,`${d} ms: Beginn und Ende je Clip ${an}`);assert.equal(an.at(-1),false)}}
 finally{V.opt.spricht=V.opt.onseg=null;V.opt.on=false;globalThis.fetch=alt.fetch;globalThis.Audio=alt.Audio;URL.createObjectURL=alt.c;URL.revokeObjectURL=alt.r}});

// Nachprüfung ST.2: abwaegenUeben baute je Aufruf einen eigenen Sprecher; zwei Abwägungen in einem Lauf sprachen FEST.selbst, selbstEnde
// und abwFrage zweimal. Mit den heutigen Tafeldaten kommen im Sparring keine zwei Abwägungen in einem Lauf vor (die Tafelstellungen liegen
// auf getrennten Wegen); geprüft ist darum abwaegenUeben mit dem Sprecher des Laufs und, im Quelltext, dass baumSparring ihn weitergibt.
test('ST.2 Abwägung: zwei Abwägungen mit dem Sprecher eines Laufs sprechen die festen Sätze einmal; „Dein Zug?“ über das Gedächtnis des Laufs',async()=>{
 const {sprecher}=await import('../coachpartie-lauf.js');
 const P='e4 e5 Nf3 Nc6 Bc4 d6 c3 Bg4'.split(' '),c=new Chess;P.forEach(z=>c.move(z));const T=Co.ABWAEGEN[c.fen().split(' ').slice(0,4).join(' ')],A=Co.abwaegung(c.fen(),{},T?.plan);assert.ok(A?.stark,'Abwägung fehlt');
 const ctx=selbstCtx(f=>{const g=new Chess(f),z=A.folge.find(s=>{try{return new Chess(f).move(s)}catch{return false}});return z||g.moves()[0]},l=>l.find(x=>x[1]=='stark')?'stark':undefined);
 const sag=sprecher(ctx),gesprochen=new Set,einmal=v=>v&&!gesprochen.has(v)?(gesprochen.add(v),v):null;
 for(let i=0;i<2;i++){const r=await abwaegenUeben(ctx,A,A.stark,{rng:()=>0,sag,einmal});assert.equal(r.wahl,'stark');assert.ok(r.gefragt>0)}
 for(const f of [Co.FEST.selbst,Co.FEST.selbstEnde,Co.FEST.abwFrage]){const S=ctx.log.filter(x=>x.art=='say'&&x.t==f);
  assert.equal(S.length,2,f);assert.deepEqual(S.map(x=>x.v),[f,null],f)}
 // erste Abwägung: FEST.selbst fordert zum Zug auf; zweite: FEST.selbst stumm, „Dein Zug?“ spricht einmal (Gedächtnis des Laufs)
 const D=ctx.log.filter(x=>x.art=='ask'&&x.t.startsWith('Dein Zug?')).map(x=>x.v);assert.deepEqual(D.filter(Boolean),['Dein Zug?']);
 // ohne Sprecher des Laufs bleibt es wie bisher: jede Abwägung für sich
 const c2=selbstCtx(f=>{const g=new Chess(f),z=A.folge.find(s=>{try{return new Chess(f).move(s)}catch{return false}});return z||g.moves()[0]},l=>l.find(x=>x[1]=='stark')?'stark':undefined);
 for(let i=0;i<2;i++)await abwaegenUeben(c2,A,A.stark,{rng:()=>0});
 assert.deepEqual(c2.log.filter(x=>x.art=='say'&&x.t==Co.FEST.selbst).map(x=>x.v),[Co.FEST.selbst,Co.FEST.selbst]);
 // Sparring: ein Sprecher je Lauf, „Dein Zug?“ über dessen einmal
 const B=fs.readFileSync(new URL('../baum.js',import.meta.url),'utf8');
 assert.match(B,/abwSag\?\?=L\.sprecher\(ctx\);await L\.abwaegenUeben\(ctx,A,m\.san,\{[^}]*sag:abwSag,einmal\}\)/)});
