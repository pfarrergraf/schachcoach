// MA.2 Laut mitdenken: Aufnahme mit Fakes für MediaRecorder, indexedDB, AudioContext, navigator (Mikrofon, Wake Lock) und document.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as A from '../mitdenken-lauf.js';
import * as M from '../mitdenken.js';
import {WEBM,ERWACHSEN,KIND,warte,bis,fakeIdb,FakeRec,FakeAC,geraet,fakeDoc,finde,text} from './ma-fakes.mjs';
function aufbau(o={}){const g=geraet(o),doc=fakeDoc(),idb=fakeIdb(),win=fakeDoc(),uhr={T:0},saetze=[];FakeRec.alle=[];FakeAC.alle=[];
 const sp=A.speicher(idb);
 const a=A.aufnahme({nav:g.nav,Rec:'Rec'in o?o.Rec:FakeRec,AC:'AC'in o?o.AC:FakeAC,doc,win,jetzt:()=>uhr.T,datum:()=>new Date('2026-12-29T19:30:00Z'),sp,art:'coach',id:'t1',melde:s=>saetze.push(s)});
 return{g,doc,idb,win,uhr,saetze,sp,a,rec:()=>FakeRec.alle.at(-1)}}

test('MA.2 Angebot: ohne Schlüssel oder im Kinderzugang kein Knopf; Mikrofon erst nach Antippen',async()=>{
 assert.equal(A.darf(null,ERWACHSEN),false);assert.equal(A.darf('PUB',ERWACHSEN),true);
 for(const gruppe of ['k5','k8','k11','k14'])assert.equal(A.darf('PUB',{...KIND,gruppe}),false,gruppe);
 let gefragt=0;const schluessel=async()=>{gefragt++;return 'PUB'};
 assert.equal(await A.angeboten({zugang:KIND,schluessel}),null);assert.equal(gefragt,0,'im Kinderzugang wird mitdenken.pub nicht einmal geladen');
 assert.equal(await A.angeboten({zugang:ERWACHSEN,schluessel:async()=>null}),null,'ohne mitdenken.pub ausgeblendet');
 assert.equal(await A.angeboten({zugang:ERWACHSEN,schluessel}),'PUB');
 const g=geraet(),doc=fakeDoc(),idb=fakeIdb();
 assert.equal(await A.knopf({doc,zugang:KIND,schluessel,nav:g.nav,Rec:FakeRec,AC:FakeAC}),null);
 assert.equal(await A.knopf({doc,zugang:ERWACHSEN,schluessel:async()=>null,nav:g.nav,Rec:FakeRec,AC:FakeAC}),null);
 let gestartet=null;const b=await A.knopf({doc,zugang:ERWACHSEN,schluessel,nav:g.nav,Rec:FakeRec,AC:FakeAC,win:fakeDoc(),sp:A.speicher(idb),gestartet:(a,pub)=>{gestartet={a,pub}},takt:()=>1,halt:()=>{}});
 assert.equal(b.textContent,'Laut mitdenken');assert.equal(g.aufrufe.length,0,'kein Mikrofon vor dem Antippen');
 await b.onclick();assert.equal(g.aufrufe.length,1);assert.equal(gestartet.pub,'PUB');assert.equal(gestartet.a.stand,'laeuft');
 assert.ok(finde(doc.body,'md-an'),'Zeichen „Aufnahme läuft“ steht');await gestartet.a.stopp();
 // Der Kinderteil kennt die Funktion nicht
 for(const f of fs.readdirSync('kinder').filter(f=>f.endsWith('.js')))assert.doesNotMatch(fs.readFileSync('kinder/'+f,'utf8'),/mitdenken/,f)});

test('MA.2 Start: Mono, Echounterdrückung, Opus etwa 24 kbit/s, Stücke höchstens 5 s, Wake Lock, Kopf vor dem ersten Stück',async()=>{
 const{g,a,idb,rec}=aufbau();assert.equal(await a.start(),true);
 assert.equal(g.aufrufe[0].audio.channelCount,1);assert.equal(g.aufrufe[0].audio.echoCancellation,true);
 const r=rec();assert.equal(r.opt.mimeType,WEBM);assert.equal(r.opt.audioBitsPerSecond,24000);assert.ok(r.ts>0&&r.ts<=5000,'timeslice ≤ 5 s');
 assert.deepEqual(r.stream,{ziel:true},'Aufnahme vom eigenen Zielstrom');const ac=FakeAC.alle[0];assert.equal(ac.ziel.channelCount,1);assert.equal(ac.quellen[0],g.streams[0]);
 assert.deepEqual(g.locks,['screen']);await bis(()=>idb.dbs.get('sc-mitdenken')?.stores.get('aufnahmen').data.size===1);
 const m=[...idb.dbs.get('sc-mitdenken').stores.get('aufnahmen').data.values()][0];
 assert.equal(m.stand,'laeuft');assert.equal(m.beginn,'2026-12-29T19:30:00.000Z');assert.equal(m.mime,WEBM);assert.equal(m.art,'coach');await a.stopp()});

test('MA.2 Stücke sofort gesichert, mit Kopf bis hier: nach einem Absturz fehlt höchstens ein Stück',async()=>{
 const{a,idb,uhr,rec}=aufbau();await a.start();a.setze({seite:'b',fen:'8/8/8/8/8/8/8/K6k w - - 0 1'});
 uhr.T=2500;a.zug({ply:1,san:'e4',vor:'x'});uhr.T=3000;rec().gib(5);uhr.T=6000;rec().gib(5);uhr.T=7000;a.zug({ply:2,san:'e5',vor:'y'});uhr.T=9000;rec().gib(5);
 const st=()=>idb.dbs.get('sc-mitdenken')?.stores;await bis(()=>st()?.get('stuecke')?.data.size===3);await a.gesichert();
 // „Absturz“: neue Sitzung liest dieselbe Datenbank
 const neu=A.speicher(idb),[m]=await neu.liste();assert.equal(m.stand,'laeuft');assert.equal(m.stuecke,3);assert.equal(m.dauer,9000);
 assert.deepEqual(m.kopf.zuege.map(z=>[z.san,z.t]),[['e4',2500],['e5',7000]]);assert.equal(m.kopf.seite,'b');assert.deepEqual(M.pruefeKopf(m.kopf),[]);
 assert.deepEqual([...await neu.ton('t1')],Array.from({length:15},(_,i)=>i+1),'Ton in Reihenfolge, bytegleich');await a.stopp()});

test('MA.2 Stopp: letztes Stück vor „fertig“, Mikrofon und Wake Lock frei, Paket packbar',async()=>{
 const{g,a,doc,win,uhr,sp,rec}=aufbau();await a.start();uhr.T=3000;rec().gib();uhr.T=4000;a.coach(true);uhr.T=5000;a.coach(false);uhr.T=5500;
 const fertig=await a.stopp();assert.equal(fertig.stand,'fertig');assert.equal(fertig.stuecke,2,'das Stück aus stop() ist dabei');
 const m=await sp.eine('t1');assert.equal(m.stand,'fertig');assert.equal(m.stuecke,2);assert.deepEqual(m.kopf.coach,[[4000,5000]]);assert.equal(m.kopf.dauer,5500);
 assert.equal((await sp.stuecke('t1')).length,2);assert.ok(g.streams[0].t.stopped,'Mikrofon aus');assert.equal(g.frei,1,'Wake Lock frei');
 assert.ok(FakeAC.alle[0].log.includes('close'));assert.equal((doc.L.visibilitychange||[]).length,0);assert.equal((win.L.pagehide||[]).length,0);
 const p=M.packen(m.kopf,await sp.ton('t1'));assert.equal(M.lesen(p).ton.length,8);assert.equal(a.stand,'fertig');
 await a.stopp();assert.equal(rec().log.filter(x=>x=='stop').length,1,'zweites Stopp ändert nichts');
 await sp.loeschen('t1');assert.deepEqual(await sp.liste(),[]);assert.deepEqual(await sp.stuecke('t1'),[])});

test('MA.2 Pause und Weiter: Tonzeit steht still, Recorder pausiert',async()=>{
 const{a,uhr,rec}=aufbau();await a.start();uhr.T=4000;a.pause();assert.equal(a.stand,'pausiert');assert.equal(rec().state,'paused');
 uhr.T=60000;assert.equal(a.dauer,4000);a.weiter();assert.equal(rec().state,'recording');uhr.T=61000;assert.equal(a.dauer,5000);
 a.zug({ply:1,san:'d4',vor:'x'});assert.equal(a.kopf.zuege[0].t,5000);await a.stopp()});

test('MA.2 Hintergrund: Lücke vermerkt, Stück gesichert, beim Zurückkommen ehrliche Meldung, Wake Lock neu, weiter aufnehmen',async()=>{
 const{g,a,doc,win,uhr,saetze,rec}=aufbau();await a.start();uhr.T=10000;doc.visibilityState='hidden';doc.feuer('visibilitychange');
 assert.ok(rec().log.includes('requestData'),'beim Weggehen wird gesichert');assert.equal(a.luecke,true);
 uhr.T=25000;doc.visibilityState='visible';doc.feuer('visibilitychange');
 assert.equal(saetze.at(-1),'Die App war 15 Sekunden im Hintergrund. In dieser Zeit fehlt der Ton, die Aufnahme läuft weiter.');
 await bis(()=>g.locks.length===2);assert.ok(FakeAC.alle[0].log.includes('resume'));assert.equal(rec().state,'recording');assert.equal(a.luecke,false);
 uhr.T=30000;assert.deepEqual(a.kopf.luecken,[[10000,25000]]);
 const n=rec().log.length;win.feuer('pagehide');assert.equal(rec().log.length,n+1,'pagehide sichert das laufende Stück');await a.stopp()});

test('MA.2 Mikrofon weg: mit AudioContext neu anschließen, eine Datei, Lücke; ohne: gesichert beenden',async()=>{
 const{g,a,uhr,saetze,rec}=aufbau();await a.start();const r=rec();uhr.T=8000;g.streams[0].t.onended();
 assert.equal(saetze[0],A.SAETZE.mikroWeg);uhr.T=8000;await bis(()=>saetze.length===2);
 assert.equal(g.aufrufe.length,2,'neues Mikrofon angefragt');assert.equal(FakeAC.alle[0].quellen[1],g.streams[1]);assert.equal(rec(),r,'derselbe Recorder, eine Datei');
 assert.match(saetze[1],/wieder da/);assert.equal(a.luecke,false);await a.stopp();
 // Ohne AudioContext: Aufnahme bis hier gesichert und beendet
 const b=aufbau({AC:null});await b.a.start();assert.equal(b.rec().stream,b.g.streams[0]);b.uhr.T=4000;b.g.streams[0].t.onended();
 assert.equal(b.saetze[0],A.SAETZE.mikroEnde);await bis(()=>b.a.stand==='fertig');const m=await b.sp.eine('t1');assert.equal(m.stand,'fertig');assert.deepEqual(m.kopf.luecken,[]);
 // stummes Mikrofon (Anruf): Lücke von mute bis unmute
 const c=aufbau();await c.a.start();c.uhr.T=2000;c.g.streams[0].t.onmute();c.uhr.T=5000;c.g.streams[0].t.onunmute();c.uhr.T=6000;assert.deepEqual(c.a.kopf.luecken,[[2000,5000]]);await c.a.stopp()});

test('MA.2 Freigabe verweigert oder keine Aufnahme möglich: ein Satz, kein Fehler, kein Zeichen',async()=>{
 const g=geraet({verweigern:true}),doc=fakeDoc(),saetze=[];
 const b=await A.knopf({doc,zugang:ERWACHSEN,schluessel:async()=>'PUB',nav:g.nav,Rec:FakeRec,AC:FakeAC,sp:A.speicher(fakeIdb()),melde:s=>saetze.push(s)});
 await b.onclick();assert.deepEqual(saetze,[A.SAETZE.verweigert]);assert.equal(finde(doc.body,'md-an'),undefined);assert.equal(b.disabled,false);
 assert.equal(A.SAETZE.verweigert.split(/[.!?](\s|$)/).filter(s=>s&&s.trim()).length,2,'ein Satz zur Freigabe, einer zur Partie');
 const x=aufbau({Rec:null});assert.equal(await x.a.start(),false);assert.deepEqual(x.saetze,[A.SAETZE.fehlt]);
 const y=aufbau({wake:false});assert.equal(await y.a.start(),true,'ohne Wake Lock läuft die Aufnahme trotzdem');await y.a.stopp()});

test('MA.2 Format: gewählter MIME-Typ steht im Kopf; Zeitanzeige',async()=>{
 FakeRec.mimes=new Set(['audio/mp4']);try{assert.equal(A.waehleMime(FakeRec),'audio/mp4');const{a}=aufbau();await a.start();assert.equal(a.kopf.mime,'audio/mp4');await a.stopp()}
 finally{FakeRec.mimes=new Set([WEBM])}
 assert.equal(A.waehleMime(null),'');assert.equal(A.uhrText(0),'0:00');assert.equal(A.uhrText(83500),'1:23');assert.equal(A.uhrText(3723000),'1:02:03');
 assert.equal(A.spanneText(1000),'1 Sekunde');assert.equal(A.spanneText(15000),'15 Sekunden');assert.equal(A.spanneText(130000),'2 Minuten')});

test('MA.2 Zeichen „Aufnahme läuft“: Dauer, Pause, Stopp, Meldung; schwebt, nimmt dem Brett keinen Platz',async()=>{
 const{a,doc,uhr}=aufbau();await a.start();const takte=[];let gestoppt=null;
 const an=A.anzeige(a,{doc,takt:(f,ms)=>{takte.push({f,ms});return takte.length},halt:i=>{takte[i-1].aus=true},beiStopp:r=>{gestoppt=r}});
 const box=finde(doc.body,'md-an');assert.equal(text(box),'Aufnahme läuft0:00');assert.equal(finde(box,'md-lab').attrs.role,'status');assert.equal(finde(box,'md-tx').attrs.role,undefined,'die laufende Zeit wird nicht jede Sekunde vorgelesen');
 uhr.T=75000;takte[0].f();assert.equal(text(finde(box,'md-zeit')),'1:15');
 const p=finde(box,'md-pause');assert.equal(p.attrs['aria-label'],'Pause');p.onclick();assert.equal(a.stand,'pausiert');assert.equal(p.attrs['aria-label'],'Weiter');
 assert.equal(box.dataset.stand,'pausiert');assert.match(text(box),/Aufnahme pausiert/);p.onclick();assert.equal(a.stand,'laeuft');
 an.melde('Hallo.');const m=finde(doc.body,'md-m');assert.equal(m.hidden,false);assert.equal(m.textContent,'Hallo.');for(let i=0;i<8;i++)takte.at(-1).f();assert.equal(m.hidden,true);
 await finde(box,'md-stopp').onclick();assert.equal(gestoppt.stand,'fertig');assert.equal(finde(doc.body,'md-an'),undefined,'Zeichen weg');assert.ok(takte[0].aus,'Takt angehalten');
 const css=fs.readFileSync('style.css','utf8'),regel=css.match(/\.md-an\{[^}]*\}/)?.[0]||'';
 assert.match(regel,/position:fixed/);assert.match(css,/\.md-k\{[^}]*min-width:44px[^}]*height:44px/);assert.match(css,/prefers-reduced-motion:reduce\)\{\.md-punkt\{animation:none/)});

test('MA.2 Randfälle: angehaltener AudioContext, Hintergrund in der Pause, Speicher voll',async()=>{
 FakeAC.klemmt=true;try{const{a,g,rec}=aufbau();assert.equal(await a.start(),true);assert.equal(rec().stream,g.streams[0],'direkt vom Mikrofon statt Stille');
  assert.equal(FakeAC.alle[0].state,'closed');await a.stopp()}finally{FakeAC.klemmt=false}
 const b=aufbau({verweigern:true});assert.equal(await b.a.start(),false);assert.equal(FakeAC.alle[0].state,'closed','Kontext bei verweigerter Freigabe geschlossen');
 const{a,doc,uhr,saetze}=aufbau();await a.start();uhr.T=3000;a.pause();uhr.T=4000;doc.visibilityState='hidden';doc.feuer('visibilitychange');
 uhr.T=20000;doc.visibilityState='visible';doc.feuer('visibilitychange');assert.deepEqual(saetze,[],'pausiert: keine Meldung über fehlenden Ton');
 a.weiter();uhr.T=21000;assert.deepEqual(a.kopf.luecken,[]);await a.stopp();
 const voll={open(){const r={};setTimeout(()=>{r.error=new Error('voll');r.onerror?.()});return r}},z=[];
 const c=A.aufnahme({nav:geraet().nav,Rec:FakeRec,AC:FakeAC,doc:fakeDoc(),win:fakeDoc(),jetzt:()=>0,sp:A.speicher(voll),melde:s=>z.push(s)});
 await c.start();FakeRec.alle.at(-1).gib();FakeRec.alle.at(-1).gib();await c.stopp();assert.deepEqual(z,[A.SAETZE.speicher],'einmal gemeldet')});
