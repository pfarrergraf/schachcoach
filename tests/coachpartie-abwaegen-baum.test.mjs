// CO.11 Scheibe 3: die Abwägung auch im Sparring und auf den Musterkarten (baum.js, coachpartie-lauf.js abwaegenUeben) und im Ausspielen
// der Vertiefung (vertiefung-lauf.js über coachLauf). Pilot 4…Lg4 aus der Tafel ABWAEGEN, keine Rechnung.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {deText,KNOPF} from '../coachpartie-lauf.js';
import * as Ln from '../lernen.js';import {de} from '../explain.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const R=lies('repertoire.json'),BW=Bm.baum(R,'weiss');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const PFAD=['e4','e5','Nf3','Nc6','Bc4','d6','c3','Bg4'],F=fen(PFAD.join(' ')),T=Co.ABWAEGEN[epd(F)];
const ABWERTEND=/ungenau|Fehler|nicht unter den|Autopilot|nicht im Repertoire|so gut wie|Gesucht war|Gut, aber/;
const ENGLISCH=/(^|[\s.(…])[NBRQ][a-h1-8]?x?[a-h][1-8]/;
const D=x=>deText(x,de),richtig=D(T.antworten[0]),knopf=k=>D(Co.fuell(Co.WAHL_ABW[k],{plan:T.plan,stark:T.stark}));
// Baum, in dem der Gegner auf dem Weg zur Stellung nur den Zug des Wegs kennt (sonst wählt er nach Anteil); ein eigener Nebenzug (1.e4 neben
// 1.d4, im Sparring mit zweig 'alt') wird zum Hauptzug
function zu(B,pfad){const K={...B.K};let id=B.wurzel;
 for(const san of pfad){const n=K[id],g=(n.g||[]).find(k=>k.m==san);if(g){K[id]={...n,g:[g]};id=g.n}else if(n.e.m==san)id=n.e.n;
  else{const x=(n.a||[]).find(k=>k.m==san);assert.ok(x,san);K[id]={...n,e:{...n.e,m:san,n:x.n,ok:[]},a:[]};id=x.n}}
 return{...B,K,pos:null}}
// Attrappe wie tests/baum.test.mjs, mit echtem de, Knopfart und Stimme; zug(fen) -> SAN des eigenen Zugs, knopf(l, art) -> Wert oder undefined
function attrappe(B,{zug,knopf:kw=()=>undefined}={}){const log=[],listen=[];
 const Brett={fen:new Chess().fen(),can:null,set(f,o){this.fen=f;log.push({art:'set',fen:f,last:o?.last?.san??null})},hint(){},arrows(){}};
 const talk={innerHTML:'',lastElementChild:null,querySelectorAll:()=>[],querySelector:()=>null};
 const ctx={B:Brett,say:(t,c='',v)=>log.push({art:'say',t,c,v}),ask:()=>{},acts:()=>{},talk,de,pause:async()=>{},alive:()=>{},bar:()=>{},stand:Ln.neuerStand(),
  kat:{nach:{zug:[]},karten:new Map},save:()=>{},
  choose:async(l,art)=>{listen.push({l,art});const w=kw(l,art);log.push({art:'choose',k:l.map(x=>x[0])});return w!==undefined?w:l[0][1]},
  input:async side=>{const san=zug(Brett.fen);log.push({art:'input',san});return{m:new Chess(Brett.fen).move(san)}}};
 return{ctx,log,listen,gesagt:()=>log.filter(x=>x.art=='say')}}
const baumZug=B=>f=>{const P=Bm.positionen(B);for(const [id,p] of P)if(epd(p.fen)==epd(f))return B.K[id].e?.m;return null};
const pruefeSaetze=S=>{for(const x of S){assert.doesNotMatch(x.t,ENGLISCH,'englische Notation: '+x.t);assert.doesNotMatch(x.t,ABWERTEND,x.t)}};

test('Sparring: d3 an 4…Lg4 ist richtig, Plan zuerst, beide Züge nebeneinander, Frage in der Reihe, mit d3 weiter',async()=>{
 const B=zu(BW,PFAD),A=attrappe(B,{zug:baumZug(B),knopf:l=>l.some(y=>y[0]==richtig)?l.find(y=>y[0]==richtig)[1]:undefined});
 const r=await Bm.baumSparring(A.ctx,B,{rng:()=>0});const S=A.gesagt(),t=S.map(x=>x.t);pruefeSaetze(S);
 const i=y=>t.indexOf(D(y));
 assert.ok(i(Co.FEST.plan)>=0&&i(Co.FEST.plan)<i(T.mehr)&&i(T.mehr)<i(T.aufbau),t.join('\n'));
 for(const y of [T.aufbau,T.gegner,T.beitrag,T.bringt,T.koennen,Co.FEST.abwFrage,T.grund])assert.equal(t.filter(x=>x==D(y)).length,1,y);
 assert.equal(S.find(x=>x.t==D(T.grund)).c,'good');assert.equal(S.find(x=>x.t==D(T.aufbau)).v,D(T.aufbau),'Stimme der Tafel');
 const Aw=A.listen.find(x=>x.l.some(y=>y[0]==richtig));assert.equal(Aw.art,'reihe');assert.equal(Aw.l.length,3);
 assert.deepEqual(A.listen.find(x=>x.l.some(y=>y[0]==knopf('plan'))).l.map(y=>y[0]),['Mit d3 weiter','Mit Db3 weiter']);
 // richtig gezählt, keine Karte als Fehler, Brett nach d3 und Baum geht weiter
 assert.equal(r.richtig,r.gesamt);assert.ok(r.gesamt>4);assert.deepEqual(r.fehler,[]);
 assert.ok(A.log.some(x=>x.art=='set'&&epd(x.fen)==epd(fen(PFAD.join(' ')+' d3'))))});

test('Sparring: Db3 an 4…Lg4 ist richtig; mit Db3 weiter spielt die Folge selbst, dann zurück, der Baum geht mit d3 weiter',async()=>{
 const B=zu(BW,PFAD),nachDb3=fen(PFAD.join(' ')+' Qb3 Na5'),nachKe7=fen(PFAD.join(' ')+' Qb3 Na5 Bxf7+ Ke7'),nachKf7=fen(PFAD.join(' ')+' Qb3 Na5 Bxf7+ Ke7 Qa3 Kxf7'),bz=baumZug(B);
 const A=attrappe(B,{zug:f=>epd(f)==epd(F)?'Qb3':epd(f)==epd(nachDb3)?'Bxf7+':epd(f)==epd(nachKe7)?'Qa4':epd(f)==epd(nachKf7)?'Qxa5':bz(f),
  knopf:l=>l.some(y=>y[0]==knopf('stark'))?'stark':undefined});
 const r=await Bm.baumSparring(A.ctx,B,{rng:()=>0});const S=A.gesagt(),t=S.map(x=>x.t);
 for(const x of S)assert.doesNotMatch(x.t,ENGLISCH,x.t);
 // Urteil: Plan im ersten Satz, dann was Db3 bringt; nichts doppelt
 const p=t.indexOf(Co.fuell(Co.FEST.planStark,{plan:'d3'}));assert.ok(p>0,t.join('\n'));assert.equal(t[p-1],Co.FEST.bester);assert.equal(t[p+1],D(T.bringt));assert.equal(t.filter(x=>x==D(T.bringt)).length,1);
 // die Folge selbst: Lxf7+ richtig, Da4 statt Da3 -> der Coach zeigt Da3, Dxa5 richtig; dann zurück zur Stelle
 const L=A.log,j=L.findIndex(x=>x.art=='say'&&x.t==Co.FEST.selbst);assert.ok(j>0);
 assert.deepEqual(L.slice(j).filter(x=>x.art=='input').map(x=>x.san).slice(0,3),['Bxf7+','Qa4','Qxa5']);
 assert.ok(t.includes(D(Co.fuell(Co.FEST.zeigen,{best:'Qa3'}))));assert.ok(t.includes(Co.FEST.selbstEnde));
 assert.ok(L.slice(j).some(x=>x.art=='set'&&x.last=='Qxa5'),'Folge bis Dxa5 auf dem Brett');
 assert.ok(L.some(x=>x.art=='choose'&&x.k[0]==KNOPF.stelle&&x.k.length==1));
 // gezählt wie der Repertoire-Zug, kein Fehler; danach steht d3 auf dem Brett (der Baum geht weiter)
 assert.equal(r.richtig,r.gesamt);assert.deepEqual(r.fehler,[]);assert.ok(!t.some(x=>/Gesucht war|Gut, aber/.test(x)));
 // zurück zur Stelle, der Planzug wird genannt, erst dann steht d3 auf dem Brett
 const k=L.findIndex(x=>x.art=='say'&&x.t==Co.FEST.selbstEnde),h=L.findIndex((x,i)=>i>k&&x.art=='say'&&x.t=='Hier spielst du d3.'),
  d3=L.findIndex((x,i)=>i>k&&x.art=='set'&&epd(x.fen)==epd(fen(PFAD.join(' ')+' d3')));
 assert.ok(h>k&&d3>h,'Planzug genannt vor dem Brett nach d3');assert.ok(L.slice(k,h).some(x=>x.art=='set'&&epd(x.fen)==epd(F)),'Brett zurück an der Stelle')});

test('Sparring: s.antworte zählt den zweiten richtigen Zug (auch) wie den Repertoire-Zug',()=>{
 const s=Bm.sparring(zu(BW,PFAD),{rng:()=>0});let x;for(let g=0;g<20;g++){x=s.schritt();if(x.art=='du'&&epd(x.fen)==epd(F))break;if(x.art=='du')s.antworte(x.soll)}
 assert.equal(x.soll,'d3');const r=s.antworte('Qb3',{auch:'Qb3'});assert.equal(r.ok,true);assert.deepEqual(s.fehler,[]);assert.equal(s.zuege.at(-1).ok,true);
 assert.equal(epd(s.fen),epd(fen(PFAD.join(' ')+' d3')))});

test('Musterkarte an 4…Lg4: Db3 ist richtig, Abwägung, mit d3 weiter erklärt die Karte den Planzug',async()=>{
 const B={...BW,muster:[{id:'t-lg4',t:'Titel',x:'Text',pfad:PFAD.join(' '),fz:['d3','h6']}]};
 for(const [z,w] of [['Qb3','plan'],['d3','plan']]){const A=attrappe(B,{zug:()=>z,knopf:l=>l.some(y=>y[0]==knopf('plan'))?w:undefined});
  const r=await Bm.musterLauf(A.ctx,B,{id:'t-lg4',rng:()=>0});assert.equal(r.gefragt,1);assert.equal(r.richtig,1,z);
  const S=A.gesagt(),t=S.map(x=>x.t);pruefeSaetze(S);assert.ok(t.includes(Co.FEST.abwFrage),z);assert.ok(t.includes(D(T.grund)))}
 // mit Db3 weiter: die Folge selbst, zurück, „Hier spielst du d3.“, dann erklärt die Karte den Planzug weiter (Brett nach d3)
 const nach=s=>epd(fen(PFAD.join(' ')+' '+s)),Z={[epd(F)]:'Qb3',[nach('Qb3 Na5')]:'Bxf7+',[nach('Qb3 Na5 Bxf7+ Ke7')]:'Qa3',[nach('Qb3 Na5 Bxf7+ Ke7 Qa3 Kxf7')]:'Qxa5'};
 const A=attrappe(B,{zug:f=>Z[epd(f)],knopf:l=>l.some(y=>y[0]==knopf('stark'))?'stark':undefined});
 const r=await Bm.musterLauf(A.ctx,B,{id:'t-lg4',rng:()=>0});assert.equal(r.richtig,1);const L=A.log,t=A.gesagt().map(x=>x.t);
 assert.deepEqual(L.filter(x=>x.art=='input').map(x=>x.san),['Qb3','Bxf7+','Qa3','Qxa5']);assert.ok(!t.some(x=>x.startsWith('Hier spielst du D')),'alle Züge der Folge richtig');
 const k=L.findIndex(x=>x.art=='say'&&x.t=='Hier spielst du d3.');assert.ok(k>L.findIndex(x=>x.art=='say'&&x.t==Co.FEST.selbstEnde));
 assert.ok(L.slice(k).some(x=>x.art=='set'&&epd(x.fen)==nach('d3')),'die Karte geht mit d3 weiter')});

// Vertiefung „Ausspielen“: coachLauf setzt abwaegen; Notation und Knopfzeilen über den Kontext der Vertiefung (S.fremd: de, „Zur Auswahl“)
import * as Vl from '../vertiefung-lauf.js';
const VD=lies('vertiefung.json'),LON=Object.values(VD.e).find(E=>E.zuege=='d4 d5 Bf4 c5 e3');
const PL='d4 d5 Bf4 Nf6 e3 Bf5 Nf3 e6 c3 c5',TL=Co.ABWAEGEN[epd(fen(PL))];
const BAUM={weiss:BW,schwarz:Bm.baum(R,'schwarz')},MENSCH=lies('human.json'),VL=lies('vorrat/london.json');
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
function vtAttrappe(wahl){const log=[],listen=[];
 const B={fen:new Chess().fen(),can:null,set(f,o){this.fen=f;log.push('brett:'+f)},arrows(){},badge(){},hint(){}};
 const ctx={B,acts:()=>{},say:t=>log.push(t),ask:()=>{},bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),pause:async()=>{},
  choose:async l=>{listen.push(l.map(x=>x[0]));const w=wahl(l);return w!==undefined?w:l[0][1]},
  input:async side=>{const k=Co.knoten(BAUM,B.fen),san=k&&Co.eigenZug(k.B,k.n)?.m||new Chess(B.fen).moves()[0];const m=new Chess(B.fen).move(san);B.set(m.after,{side});return{m}},
  coach:()=>Promise.resolve({baum:BAUM,mensch:MENSCH,rechne:nie,...Co.vorratQuellen([VL])})};
 return{ctx,log,listen}}
const warte=()=>new Promise(r=>setImmediate(r)),knopfL=k=>D(Co.fuell(Co.WAHL_ABW[k],{plan:TL.plan,stark:TL.stark}));

test('Vertiefung, Ausspielen ab London 5…c5: Sbd2, Abwägung mit Lxb8 in deutscher Notation, Antworten mit „Zur Auswahl“',async()=>{
 assert.ok(TL&&LON);const E={...LON,zuege:PL};
 const A=vtAttrappe(l=>l.some(y=>y[0]==KNOPF.weiter)?l.find(y=>y[0]==KNOPF.weiter)[1]:l.some(y=>y[0]==KNOPF.nochEine)?0:undefined);
 const r=await Vl.ausspielen(A.ctx,E,{warte,rng:()=>0,ende:8});assert.equal(r.raus,false);
 const t=A.log.filter(x=>!x.startsWith('brett:'));assert.ok(t.includes(Co.FEST.abwFrage),t.join('\n'));assert.ok(t.includes(D(TL.aufbau)));
 for(const x of t)assert.doesNotMatch(x,ENGLISCH,x);
 const Aw=A.listen.find(l=>l.includes(D(TL.antworten[0])));assert.equal(Aw.length,4);assert.equal(Aw.at(-1),'Zur Auswahl');
 assert.ok(A.listen.some(l=>l.join('|')==['Mit Sbd2 weiter','Mit Lxb8 weiter','Zur Auswahl'].join('|')),A.listen.map(l=>l.join('/')).join('\n'));
 assert.deepEqual(r.fragen,[]);
 // „Zur Auswahl“ mitten in der Frage verlässt den Weg sauber
 const B=vtAttrappe(l=>l.some(y=>y[0]==D(TL.antworten[0]))?l.at(-1)[1]:l.some(y=>y[0]==KNOPF.weiter)?l.find(y=>y[0]==KNOPF.weiter)[1]:l.some(y=>y[0]==KNOPF.nochEine)?0:undefined);
 const s=await Vl.ausspielen(B.ctx,E,{warte,rng:()=>0,ende:8});assert.equal(s.raus,true);assert.ok(!B.listen.some(l=>l[0]==knopfL('plan')),'keine Wahl nach dem Verlassen')});
