// KZ.8 Pilot schließen: echte Lektionen von KL (kinder/stufen/<n>.json) statt Probedaten, vom Ergebnis der Prüfung bis in den ersten
// Schritt der ersten echten Lektion (Stufen 0 bis 3), dazu die Kleinigkeiten aus der Browserprüfung. Nur „Kind A“.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as L from '../kinder/lauf.js';import * as K from '../kinder/ansicht.js';import * as M from '../kinder/stufen.js';import * as Zu from '../zugang.js';
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const lies=n=>JSON.parse(fs.readFileSync(new URL('../'+M.DATEIEN[n],import.meta.url),'utf8'));
const NR=Object.keys(M.DATEIEN).map(Number),ROH=Object.fromEntries(NR.map(n=>[n,lies(n)]));
// Stand nach der Prüfung: Ergebnis mit Stufe n (pruefen() in lauf.js schreibt stufe = e.stufe)
const NACH=n=>JSON.stringify({v:1,einstieg:'ja',pruefung:{z:{},ergebnis:{stufe:n,kann:[],ueben:[],satz:{k8:'Fertig.'}}},stufe:n,fertig:{}});

// Bühne wie in kz4.test.mjs, hier nur bis zum ersten „Weiter“ (dann „Später weiter“)
function buehne({st,S}){const log={ask:[],say:[],fens:[],tab:null,seite:null,start:null};let knoepfe=[];
 const B={el:{addEventListener(){},removeEventListener(){}},set(fen){B.fen=fen;log.fens.push(fen)},arrows(){},hint(){},at:()=>null,draw(){},can:null};
 const c={B,say:t=>log.say.push(t),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{},tab:t=>{log.tab=t},start:(t,fn)=>{log.start=t;return fn()},
  acts:l=>{knoepfe=l.filter(Boolean);const x=knoepfe.find(k=>k[0]===L.KNOPF.spaeter);if(x)setTimeout(x[1],0)},input:()=>new Promise(()=>{}),
  choose:async l=>{const t=l.map(x=>x[0]);if(t.includes(L.KNOPF.weiter))return'x';return l.find(x=>x[2])?.[1]??l[0][1]}};
 return{h:{app:()=>c,S,gruppe:'k8',st,rate:()=>1,jetzt:()=>Date.UTC(2026,11,29,9),rng:()=>0,seite:(f,satz)=>{log.seite=f;log.satz=satz}},log}}

test('KZ.8 ladeStufen: alle Dateien von DATEIEN geladen, die Stufe des Kindes zuerst angefragt, Stufen ohne Datei bleiben Probe (außer Stufe 6, KZ.11)',async()=>{
 const reihe=[],S=await K.ladeStufen(M,async n=>{reihe.push(n);return ROH[n]},2);
 assert.deepEqual(reihe,[2,...NR.filter(n=>n!=2)]);
 for(const n of NR){const l=S.lektionen(n,'k8');assert.equal(l.length,ROH[n].l.length,'Stufe '+n);assert.ok(l.every(x=>!x.probe),'Stufe '+n+' echt')}
 for(const s of S.STUFEN.filter(s=>!(s.id in M.DATEIEN)&&s.id!==K.REGEL_STUFE))assert.ok(S.lektionen(s.id,'k8').every(x=>x.probe),'Stufe '+s.id+' ohne Datei: Probe');
 assert.equal(S.STUFEN,M.STUFEN)});

test('KZ.8 die Lektionsdateien stehen genau einmal im Offline-Speicher (sw.js, F)',()=>{const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
 for(const f of Object.values(M.DATEIEN))assert.equal(sw.split(`'${f}'`).length-1,1,f)});

test('KZ.8 eine Datei, die nicht lädt, betrifft nur ihre Stufe',async()=>{const warn=console.warn;console.warn=()=>{};const D={};
 const m={STUFEN:M.STUFEN,DATEIEN:{0:'a',1:'b'},laden:(n,d)=>{D[n]=d.l},lektionen:n=>D[n]||[]};
 try{const S=await K.ladeStufen(m,async n=>{if(n===1)throw Error('404');return{l:[{id:'x'}]}},1);
  assert.deepEqual(S.lektionen(0,'k8'),[{id:'x'}]);assert.ok(S.lektionen(1,'k8').length&&S.lektionen(1,'k8').every(x=>x.probe))}finally{console.warn=warn}});

for(const n of NR)test(`KZ.8 Stufe ${n}: vom Ergebnis der Prüfung bis in den ersten Schritt der ersten echten Lektion`,async()=>{
 const S=await K.ladeStufen(M,async k=>ROH[k],n),st=speicher({[Zu.sk(K.STAND)]:NACH(n)}),L0=ROH[n].l[0],s0=L0.schritte[0];
 // Startseite nach „Zum Start“: der große Knopf führt in die erste Lektion der Stufe
 const s=K.naechster(K.lesen(st),S,'k8');assert.equal(s.art,'lektion');assert.equal(s.stufe,n);assert.equal(s.id,L0.id);
 assert.ok(!K.startHtml({zugang:{name:'Kind A',zeichen:'mond'},schritt:s}).includes('sehr bald'));
 const b=buehne({st,S});await L.lektion(b.h);
 assert.equal(b.log.seite,null,'keine Seite „kommt sehr bald“');assert.equal(b.log.start,L0.titel.k8);
 const bl=L.zeigTeile(s0,'k8');assert.equal(b.log.say.slice(0,bl.length).join(' '),s0.text.k8,'erster Schritt: Text der echten Lektion');assert.equal(b.log.fens[0],s0.fen);
 assert.equal(K.lesen(st).fertig[L0.id],undefined,'nicht abgehakt nach „Später weiter“')});

// ---------- Kleinigkeiten aus der Browserprüfung
const P=JSON.parse(fs.readFileSync(new URL('../kinder/pruefung.json',import.meta.url),'utf8'));
const roh=id=>{const a=P.a.find(x=>x.id===id),t=P.t[a.thema];return{...a,art:t.art,seite:a.seite||t.seite||a.fen.split(' ')[1],text:a.text||t.text,wahl:a.wahl||t.wahl,warum:a.warum||t.warum,hilfe:a.hilfe||t.hilfe}};
// Bühne für eine einzelne Aufgabe: zeichnet acts mit art auf
function eine(){const log={acts:[],say:[]};const B={el:{addEventListener(t,f){B.tip=f},removeEventListener(){}},set(){},arrows(){},hint(){},at:e=>e.sq,draw(){},can:null};
 return{log,B,c:{B,say:(t,k)=>log.say.push([t,k]),ask(){},alive(){},acts:l=>log.acts.push({k:l.filter(Boolean).map(x=>x[0]),art:l.art||'',fn:l.filter(Boolean)}),input:()=>new Promise(()=>{})}}}

test('KZ.8 (b) Wählen: Antworten zuerst, Tipp und Später danach; die Liste trägt kz-wahl und die Zahl der Antworten',()=>{const b=eine(),a=roh('matt-2');
 L.aufgabe(b.c,a,'k8');const x=b.log.acts.at(-1);assert.deepEqual(x.k,['Matt','Schach, aber kein Matt','Kein Schach',L.KNOPF.tipp,L.KNOPF.spaeter]);assert.equal(x.art,'kz-wahl kz-w3');
 const css=fs.readFileSync(new URL('../kinder/kinder.css',import.meta.url),'utf8');assert.match(css,/#acts\.kz-w3 button:nth-child\(-n\+3\)/);
 const f=eine();L.aufgabe(f.c,roh('ungedeckt-1'),'k8');assert.equal(f.log.acts.at(-1).art,'',"Felder: keine Wahl-Liste")});

test('KZ.8 (c) Felder: „Prüfen“ statt „Fertig“; im kleinen Spiel bleibt „Fertig“',async()=>{const b=eine();const p=L.aufgabe(b.c,roh('ungedeckt-1'),'k8');
 const k=b.log.acts.at(-1);assert.ok(k.k.includes('Prüfen')&&!k.k.includes('Fertig'));b.B.tip({sq:'b4',preventDefault(){}});k.fn.find(x=>x[0]==='Prüfen')[1]();assert.deepEqual((await p).eingabe,['b4']);
 assert.equal(L.KNOPF.fertig,'Fertig')});

test('KZ.8 (d)(e) falsche Antwort ruhig: ohne trap, erst der Grund vom Brett, dann Lösung und Warum',()=>{
 // ungedeckt-2: e6 ist vom Bauern f7 beschützt, c5 steht allein
 let b=eine();const a=roh('ungedeckt-2');L.rueckmeldung(b.c,a,{ok:false,eingabe:['e6']},'k8');const t=b.log.say.map(x=>x[0]).join(' ');
 assert.ok(b.log.say.every(x=>x[1]===''));assert.match(t,/^Nicht ganz\. Den Läufer auf e6 beschützt der Bauer auf f7\. Ganz allein steht der Springer auf c5\.$/);
 b=eine();L.rueckmeldung(b.c,a,{ok:true,eingabe:['c5']},'k8');assert.equal(b.log.say[0][1],'good');
 // Wählen: Grund vor der Lösung
 b=eine();L.rueckmeldung(b.c,{...roh('matt-2'),warum:null},{ok:false,eingabe:0},'k8');assert.equal(b.log.say.map(x=>x[0]).join(' '),'Nicht ganz. Der König kann noch nach h7 fliehen. Richtig ist: Schach, aber kein Matt.');
 // mit Warum der Aufgabe: kein doppelter Grund
 b=eine();L.rueckmeldung(b.c,roh('matt-2'),{ok:false,eingabe:0},'k8');assert.equal(b.log.say.map(x=>x[0]).join(' '),'Nicht ganz. Richtig ist: Schach, aber kein Matt. Zwar steht der König im Schach. Er kann aber nach h7 fliehen.');
 const css=fs.readFileSync(new URL('../kinder/lauf.js',import.meta.url),'utf8');assert.ok(!/SATZ\.(nochmal|falsch)[^;]*'trap'/.test(css),'kein Warnzeichen bei Fehlversuchen')});

test('KZ.8 (e) Gründe je Thema vom Brett',()=>{const g=(id,e)=>L.grund(roh(id),e);
 assert.equal(g('ungedeckt-3',['f7']),'Den Bauern auf f7 beschützt der Turm auf f8.');assert.equal(g('ungedeckt-1',['g1']),'Die Figur auf g1 gehört dir.');assert.equal(g('ungedeckt-1',['d4']),'Auf d4 steht keine Figur.');
 assert.equal(g('schach-1',['h2']),'Der Turm auf h2 greift deinen König nicht an.');
 assert.equal(g('drohung-2',['a1']),'Deinen Turm auf a1 greift keine Figur an.');assert.equal(g('drohung-2',['g5']),'Die Figur auf g5 gehört Schwarz.');
 assert.equal(g('abwehr-1',['d1']),'Auf d1 stünde dein König wieder im Schach.');assert.equal(g('abwehr-3',['f2']),'Auf f2 stünde dein König wieder im Schach.');
 assert.equal(g('matt-1',1),'Schwarz hat keinen erlaubten Zug mehr.');assert.equal(g('matt-1',2),'Der Turm auf d8 greift den König an.');
 assert.equal(L.grund({...roh('matt-1'),fen:'6k1/5ppp/8/8/8/8/8/3R2K1 b - - 0 1'},2),'');assert.equal(g('matt-2',2),'Der Turm auf d8 greift den König an.');
 assert.equal(g('patt-1',0),'Der König steht gar nicht im Schach.');assert.equal(g('patt-3',1),'Der Bauer auf a3 darf noch ziehen.');assert.equal(g('patt-2',2),'Schwarz hat keinen erlaubten Zug mehr.');
 assert.equal(L.grund({art:'zug',fen:roh('matt-1').fen,ziel:['x']},'x'),'')});

test('KZ.8 (e) Lektionen: gesuchte Farbe aus ziel, der König zieht nur ein Feld, kein Grund für einen „gedeckten“ König',()=>{
 // ungedeckt-2-zus (Stufe 2): „Tippe deine Figur, die ungedeckt ist.“
 const st=ROH[2].l.flatMap(L=>L.schritte.map(s=>({...s,thema:L.thema}))),s=id=>({...st.find(x=>x.id===id),art:'felder'});
 assert.equal(L.grund(s('ungedeckt-2-zus'),['e3']),'Den Springer auf e3 beschützt der Läufer auf d4.');assert.equal(L.grund(s('ungedeckt-2-zus'),['e8']),'Die Figur auf e8 gehört Schwarz.');
 assert.equal(L.grund(s('ungedeckt-1-a1'),['e8']),'');
 const ab=ROH[1].l.flatMap(L=>L.schritte.map(x=>({...x,thema:L.thema}))).find(x=>x.id==='abwehr-1-a2');
 assert.equal(L.grund({...ab,art:'felder'},['a5']),'Der König zieht nur ein Feld weit.');assert.equal(L.grund({...ab,art:'felder'},['e1']),'Dort steht dein König gerade.');
 assert.equal(L.grund({...ab,art:'felder'},['f2']),'Auf f2 stünde dein König wieder im Schach.');
 assert.equal(L.grund(roh('schach-1'),['e1']),'Das ist dein eigener König.')});

test('KZ.8 (e) in der Lektion: erster Fehlversuch mit Grund, ruhig',async()=>{const F='5rk1/5p1p/4b1p1/2n5/8/8/8/6K1 w - - 0 1';
 const s={art:'allein',aufgabe:'felder',thema:'ungedeckt',fen:F,seite:'w',text:'Welche?',ziel:['c5']},log=[];let n=0,acts=[];
 const B={el:{addEventListener(t,f){B.tip=f},removeEventListener(){}},set(){},arrows(){},hint(){},at:e=>e.sq,draw(){},can:null};
 const c={B,say:(t,k)=>log.push([t,k]),ask(){},alive(){},input:()=>new Promise(()=>{}),acts:l=>{acts=l.filter(Boolean);const p=acts.find(x=>x[0]==='Prüfen');if(p)setTimeout(()=>{B.tip({sq:n++?'c5':'e6',preventDefault(){}});p[1]()},0)}};
 const r=await L.allein(c,s,'k8');assert.equal(r.fehl,1);assert.deepEqual(log.slice(0,2),[['Nicht ganz. Den Läufer auf e6 beschützt der Bauer auf f7.',undefined],['Versuch es noch einmal.',undefined]]);assert.equal(log[2][1],'good')});

test('KZ.8 (f) kein doppeltes Satzzeichen im nächsten Schritt',async()=>{const S=await K.ladeStufen(M,async k=>ROH[k],2);
 const s=K.naechster(JSON.parse(NACH(2)),S,'k8');assert.equal(s.satz,'Weiter mit: Nichts verschenken. Heute: Was ist eine Figur wert? Tipp auf den großen Knopf.');
 for(const n of NR)for(const L0 of S.lektionen(n,'k8')){const x=K.naechster({...JSON.parse(NACH(n)),fertig:Object.fromEntries(S.lektionen(n,'k8').filter(y=>y!==L0&&S.lektionen(n,'k8').indexOf(y)<S.lektionen(n,'k8').indexOf(L0)).map(y=>[y.id,'2026-12-29']))},S,'k8');
  assert.ok(!/[.!?]\./.test(x.satz),x.satz)}});

test('KZ.8 (g) die Aufgabe zu „ungedeckt“ setzt das Wort nicht voraus',()=>{const t=P.t.ungedeckt;assert.equal(t.text.k8,'Welche schwarze Figur wird von niemandem beschützt?');
 for(const a of P.a.filter(x=>x.thema==='ungedeckt'))for(const s of[t.text,t.hilfe,a.warum])assert.ok(!/ungedeckt/i.test(Object.values(s).join(' ')),a.id)});
