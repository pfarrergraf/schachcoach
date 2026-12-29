// CO.6 Lernstand und Abwechslung (coachpartie.js stand.co, coachpartie-lauf.js coachLauf/fallenLauf mit ctx.stand): Varianten je
// System, gesehen und bestanden, Ungesehenes zuerst über Runden hinweg, Verfehltes als Karte, Übersicht, Baustein „Heute“.
// Die Schwellen sind an einem Schein-Vorrat festgemacht (vorrat/*.json rechnet Spur vr neu), am echten Baum nur grob.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Ln from '../lernen.js';
import {coachLauf,fallenLauf,coachKnopf,KNOPF} from '../coachpartie-lauf.js';import {de} from '../explain.js';import {LESSONS} from '../lessons.js';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const JETZT=Date.UTC(2026,11,29,12),TAG=864e5,heute=Ln.tag(JETZT);

// Schein-Vorrat für Weiß: eigene Züge über wert (der erste Zug der Zeile), Gegnerzüge mit Anteil über vorrat
const EIGEN={'':'d4','d4 Nf6':'Bf4','d4 d5':'Bf4','d4 Nf6 Bf4 g6':'e3','d4 d5 Bf4 c5':'e3','d4 d5 Bf4 Nf6':'e3'};
const GEGNER={'d4':[['Nf6',.6],['d5',.35],['f5',.03]],'d4 d5 Bf4':[['c5',.5],['Nf6',.5]],'d4 Nf6 Bf4':[['g6',1]],'d4 Nf6 Bf4 g6 e3':[['d6',.96],['Bg7',.04]]};
const nachEpd=T=>Object.fromEntries(Object.entries(T).map(([k,v])=>[epd(fen(k)),v]));
const E=nachEpd(EIGEN),G=nachEpd(GEGNER);
const schein={wert:f=>E[epd(f)]?[{cp:20,pv:[E[epd(f)]]}]:null,vorrat:f=>G[epd(f)]?.map(([m,a])=>({m,a}))??null};

test('Varianten: Gegnerzüge mit Wahl ab 5 von 100 Partien des Systems; erzwungene und seltene zählen nicht',()=>{
 const L=Co.systemVarianten('london',schein,{farbe:'weiss'}),k=L.map(x=>x.fen==fen('d4')?x.san:x.san+'@'+x.ply);
 assert.deepEqual(k,['Nf6','d6@5','d5','c5@3','Nf6@3']);
 const a=Object.fromEntries(L.map(x=>[x.schluessel,x.anteil]));
 assert.ok(Math.abs(a[Co.schluessel(fen('d4 d5 Bf4'),'c5')]-.35/.98*.5)<1e-9,'Anteile entlang des Wegs malgenommen, je Stelle auf 1 gebracht');
 assert.ok(!L.some(x=>x.san=='f5'||x.san=='g6'||x.san=='Bg7'),'f5 und Bg7 unter 5 %, g6 ohne Wahl')});

test('Varianten am echten Baum: Londoner System und Caro-Kann in der Größenordnung „14 Varianten“, ohne den erzwungenen ersten Zug',()=>{
 for(const [id,f] of [['london','weiss'],['caro','schwarz'],['slav','schwarz'],['ital','weiss']]){const L=Co.systemVarianten(id,{baum,mensch});
  assert.ok(L.length>=5&&L.length<=40,`${id}: ${L.length} Varianten`);assert.ok(L.every(x=>x.anteil>=Co.K.VAR_MIN),id);
  assert.equal(new Set(L.map(x=>x.schluessel)).size,L.length,id);
  if(f=='schwarz')assert.ok(!L.some(x=>x.ply==0),id+': der erste Zug von Weiß ist im System erzwungen')}});

const V=(...z)=>z.map(x=>typeof x=='string'?{wer:'gegner',schluessel:x}:{wer:'ich',ok:x});
test('Verbuchen: Abschnitt bis zur nächsten Variante, gesehen ohne eigenen Zug, Antwort y coach im Protokoll, sicher nach zwei Runden',()=>{
 const st=Ln.neuerStand(),liste=[{schluessel:'A'},{schluessel:'B'},{schluessel:'C'}];
 let r=Co.verbuchen(st,{verlauf:V('A',true,'x',false,'B',true,null,'C')},{liste,jetzt:JETZT,sek:30});
 assert.deepEqual(r,[{schluessel:'A',ok:false},{schluessel:'B',ok:true},{schluessel:'C',ok:null}]);
 assert.deepEqual(st.co.g.x,[1,0,heute,-1],'jeder Gegnerzug gilt als gesehen');assert.deepEqual(st.co.g.A,[1,0,heute,0]);assert.deepEqual(st.co.g.C,[1,0,heute,-1]);
 const a=st.log.filter(e=>e.y=='coach');assert.deepEqual(a.map(e=>[e.id,e.o,e.e,e.kp,e.s]),[['co|A',0,1,'eroeffnung',15],['co|B',1,1,'eroeffnung',15]]);
 assert.deepEqual([...Co.gesehenAus(st)].sort(),['B','C','x'],'verfehlt kommt wie ungesehen wieder');
 assert.deepEqual(Co.uebersicht(st,liste),{zahl:3,gesehen:3,sicher:0,offen:1});
 r=Co.verbuchen(st,{verlauf:V('B',true,'A',true)},{liste,jetzt:JETZT+TAG});
 assert.equal(st.log.filter(e=>e.y=='coach').at(-1).e,undefined,'zweite Begegnung');
 assert.deepEqual(Co.uebersicht(st,liste),{zahl:3,gesehen:3,sicher:1,offen:0});assert.deepEqual(st.co.g.B,[2,2,heute+1,1]);
 assert.equal(Co.uebersichtSatz('Londoner System',Co.uebersicht(st,liste)),'Londoner System: 3 von 3 Varianten gesehen, 1 sicher.');
 // ohne Liste (Fallen-Runde): jeder Gegnerzug mit der Antwort darauf
 const s2=Ln.neuerStand();assert.deepEqual(Co.verbuchen(s2,{verlauf:V('A',true,'x',false)},{jetzt:JETZT}),[{schluessel:'A',ok:true},{schluessel:'x',ok:false}])});

test('Lernstand gedeckelt: die zuletzt gesehenen Gegnerzüge bleiben',()=>{
 const st=Ln.neuerStand(),C=Co.costand(st);for(let i=0;i<Co.K.CO_MAX;i++)C.g['alt'+i]=[1,0,heute-10,-1];
 Co.verbuchen(st,{verlauf:V('neu',true)},{jetzt:JETZT});assert.equal(Object.keys(C.g).length,Co.K.CO_MAX);assert.ok(C.g.neu)});

test('Übersicht: nach der Runde gemerkt, „Mein Repertoire“ liest sie ohne Baum und Vorrat',()=>{
 const st=Ln.neuerStand();assert.equal(Co.uebersichtVon(st,'london'),null);
 assert.ok(!coachKnopf('Londoner System (Weiß)','',st).includes('Varianten gesehen'));
 Co.systemVerbuchen(st,'london',{zahl:14,gesehen:8,sicher:5,offen:2},{jetzt:JETZT});
 assert.deepEqual(st.co.s.london,{l:heute,n:1,u:[14,8,5],o:2});
 assert.ok(coachKnopf('Londoner System (Weiß)','',st).includes('8 von 14 Varianten gesehen, 5 sicher.'));
 assert.ok(!coachKnopf('Londoner System (Weiß)','').includes('Varianten gesehen'),'ohne Lernstand wie bisher')});

test('Verfehltes als Karte: Zugkarte des Katalogs fällig am nächsten Tag, sonst Fehlerkarte mit dem besten Zug',()=>{
 const st=Ln.neuerStand(),f1=fen('d4 e5'),f2=fen('d4 d5 Bf4 c5'),id1='z|'+epd(f1)+'|dxe5';
 const kat={karten:new Map([[id1,{id:id1,typ:'zug',fen:f1,epd:epd(f1),soll:'dxe5',seite:'w'}]])};
 const n=Co.kartenVerbuchen(st,kat,{karten:[{id:id1,fen:f1,san:'dxe5',zug:'Bf4'},{id:'z|'+epd(f2)+'|e3',fen:f2,san:'e3',zug:'dxc5'}]},{jetzt:JETZT});
 assert.deepEqual(n,{zug:1,fehler:1});assert.equal(st.karten[id1].f,heute+1);
 const fk=st.karten['f|'+epd(f2)];assert.equal(fk.typ,'fehler');assert.equal(fk.best,'e3');assert.equal(fk.san,'dxc5');assert.equal(fk.f,heute);
 assert.equal(st.log.filter(e=>e.y=='zug'&&e.o==0).length,1)});

test('Heute: fällig aus dem eigenen Lernstand (Pause, verfehlte Variante), ohne Coach-Partie wie bisher über die Linien',()=>{
 const kette=[{typ:'kette',gruppe:'Londoner System (Weiß)'},{typ:'kette',gruppe:'Caro-Kann (Schwarz)'},{typ:'kette',gruppe:'Caro-Kann (Schwarz)'}];
 assert.deepEqual(Co.heuteItems(kette,{max:3}).map(x=>x.system),['caro','london'],'ohne Lernstand wie CO.4');
 const st=Ln.neuerStand(),C=Co.costand(st);C.s.london={l:heute-1,n:3,u:[14,8,5],o:0};
 assert.deepEqual(Co.heuteItems(kette,{max:3,stand:st,jetzt:JETZT}).map(x=>x.system),['caro'],'London gestern gespielt, nichts verfehlt: nicht fällig');
 C.s.london.o=1;assert.deepEqual(Co.heuteItems([],{max:3,stand:st,jetzt:JETZT}).map(x=>x.system),['london'],'verfehlte Variante: am nächsten Tag');
 C.s.london={l:heute-Co.K.HEUTE_ABSTAND,n:3,u:[14,8,5],o:0};C.s.slav={l:heute-5,n:1,u:[10,2,0],o:0};
 const h=Co.heuteItems([],{max:3,stand:st,jetzt:JETZT});assert.deepEqual(h.map(x=>x.system),['slav','london']);
 assert.deepEqual(h[0],{id:'co|slav',typ:'coach',art:'partie',system:'slav',seite:'b',n:0,sek:Co.K.HEUTE_SEK});
 assert.deepEqual(Co.heuteItems([],{max:3,stand:st,jetzt:JETZT,imRep:g=>g.startsWith('Londoner')}).map(x=>x.system),['london'],'nur Systeme im Repertoire')});

test('Fallen-Runde: ungesehene Varianten zuerst, dann nie bestandene, dann bestandene',()=>{
 const st=Ln.neuerStand(),f={id:'lektion:x'},V3=[{zug:'a'},{zug:'b'},{zug:'c'}];
 assert.deepEqual(Co.falleReihenfolge(st,f,V3).map(v=>v.zug),['a','b','c']);
 Co.falleVerbuchen(st,f,V3[0],true);Co.falleVerbuchen(st,f,V3[1],false);
 assert.deepEqual(Co.falleReihenfolge(st,f,V3).map(v=>v.zug),['c','b','a']);
 Co.falleVerbuchen(st,f,V3[0],false);assert.deepEqual(st.co.f['lektion:x|a'],[2,1,0],'einmal bestanden bleibt bestanden');
 assert.deepEqual(Co.falleReihenfolge(Ln.neuerStand(),f,V3),V3)});

// Schein-Kontext wie tests/coachpartie-lauf.test.mjs, Züge aus einer Funktion (immer der Zug des Repertoires)
function ctxMit(stand,zug){const log=[],ctx={log,stand,kat:{karten:new Map},gespeichert:0,save(){ctx.gespeichert++},
 B:{can:null,set(){},hint(){}},say:t=>{log.push(t)},ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,acts:()=>{},
 input:side=>Promise.resolve({m:{san:zug()}}),choose:async l=>l.some(y=>y[0]==KNOPF.wenn)?'weiter':l.find(y=>y[0]==KNOPF.fertig||y[0]=='Fertig')?.[1]??0};
 return ctx}

test('coachLauf mit Lernstand: Runde verbucht, Übersicht als Satz und gemerkt, gespeichert; nächste Runde meidet Gesehenes',async()=>{
 const st=Ln.neuerStand(),q={baum,mensch,rechne:nie};let s0=null;
 // der Zug des Repertoires an der Stelle (die Runde fragt nur dort, wo der Baum einen hat)
 const zug=()=>{const k=Co.knoten(baum,s0.fen);return Co.eigenZug(k.B,k.n,'london').m};
 const ctx=ctxMit(st,()=>zug());
 // die Stellung vor dem eigenen Zug kommt vom Brett (die Runde setzt sie, bevor sie fragt)
 ctx.B.set=f=>{s0={fen:f}};
 const e=await coachLauf(ctx,{system:'london'},q,{rng:()=>0,ende:3});
 const L=Co.systemVarianten('london',q),u=e.uebersicht;
 assert.ok(u&&u.zahl==L.length&&u.gesehen>=1,JSON.stringify(u));
 assert.ok(ctx.log.includes(Co.uebersichtSatz('Londoner System',u)),ctx.log.slice(-4).join(' | '));
 assert.deepEqual(st.co.s.london.u,[u.zahl,u.gesehen,u.sicher]);assert.equal(ctx.gespeichert,1);
 const erste=e.alle[0].verlauf.find(x=>x.wer=='gegner').schluessel;assert.ok(st.co.g[erste],'erster Gegnerzug gemerkt');
 assert.ok(st.log.some(x=>x.y=='coach'&&x.o==1),'bestandene Variante im Protokoll');
 // nächste Runde (neuer Lauf, gleicher Lernstand, gleicher Zufall): der erste Gegnerzug ist ein anderer
 const ctx2=ctxMit(st,()=>zug());ctx2.B.set=f=>{s0={fen:f}};
 const e2=await coachLauf(ctx2,{system:'london'},q,{rng:()=>0,ende:3});
 assert.notEqual(e2.alle[0].verlauf.find(x=>x.wer=='gegner').schluessel,erste,'Ungesehenes zuerst über Läufe hinweg');
 assert.equal(st.co.s.london.n,2)});

test('fallenLauf mit Lernstand: Ergebnis je Variante gemerkt, beim nächsten Mal die nicht bestandenen zuerst',async()=>{
 const englund=LESSONS.find(l=>l.id=='englund'),f=Co.falleAusLektion(englund),q={baum,mensch,rechne:nie},V3=Co.varianten(f,q);
 const st=Ln.neuerStand();Co.falleVerbuchen(st,f,V3[0],true);
 let lauf=null;const ctx=ctxMit(st,()=>lauf.linie[lauf.i++]);
 // Variante 2 zuerst (ungesehen), Zug für Zug ihre Linie; danach „Fertig“
 const v=Co.falleReihenfolge(st,f,V3)[0];assert.equal(v.zug,V3[1].zug);
 // die Runde beginnt mit dem ersten Zug, du spielst Weiß: die Züge der Linie mit geradem Index
 lauf={linie:v.linie.filter((_,i)=>i%2==0),i:0};
 const e=await fallenLauf(ctx,f,q,{rng:()=>0});
 assert.equal(e.reihenfolge[0],V3[1].zug);assert.equal(e.bestanden[0],true);
 assert.deepEqual(st.co.f[`${f.id}|${V3[1].zug}`],[1,1,1]);assert.equal(ctx.gespeichert,1)});
