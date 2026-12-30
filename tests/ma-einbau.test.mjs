// MA.3 Laut mitdenken im Spiel: an/zug/aus aus mitdenken-lauf.js mit Attrappen, Coach-Partie und Sparring mit einem Schein-md,
// die Haken in app.js, voice.js und sw.js als Quelltextprüfung.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';import {de} from '../explain.js';
import * as A from '../mitdenken-lauf.js';import * as M from '../mitdenken.js';
import * as Ln from '../lernen.js';import * as Bm from '../baum.js';import {coachLauf,KNOPF} from '../coachpartie-lauf.js';
import {WERTE} from './coachpartie-faelle.mjs';
import {ERWACHSEN,KIND,warte,bis,fakeIdb,FakeRec,FakeAC,geraet,fakeDoc,finde} from './ma-fakes.mjs';

const START=new Chess().fen(),fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const lies=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const speicherLS=(an)=>{const m=new Map(an==null?[]:[['sc-mitdenken-an',an?'1':'0']]);return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),m}};
function aufbau(o={}){const g=geraet(o),doc=fakeDoc(),idb=fakeIdb(),uhr={T:0},gesagt=[],gemeldet=[];FakeRec.alle=[];FakeAC.alle=[];
 const sp=A.speicher(idb),ls=o.ls??speicherLS(true);
 const opt={nav:g.nav,Rec:FakeRec,AC:FakeAC,doc,win:fakeDoc(),jetzt:()=>uhr.T,datum:()=>new Date('2026-12-29T19:30:00Z'),sp,ls,zugang:o.zugang??ERWACHSEN,
  takt:()=>1,halt:()=>{},sage:t=>gesagt.push(t),melde:t=>gemeldet.push(t)};
 return{g,doc,idb,uhr,gesagt,gemeldet,sp,ls,opt,meta:()=>[...idb.dbs.get('sc-mitdenken')?.stores.get('aufnahmen').data.values()||[]]}}
const mitSchluessel=()=>A.vorab({zugang:ERWACHSEN,schluessel:async()=>'PUB'});

test('MA.3 Halbzug aus der FEN vor dem Zug: 1. e4 = 1, 1… e5 = 2, auch ab einer Stellung',()=>{
 assert.equal(A.plyVon(START),1);assert.equal(A.plyVon(fen('e4')),2);assert.equal(A.plyVon(fen('e4 e5 Nf3')),4);assert.equal(A.plyVon(fen('d4 d5 Bf4 c5 e3')),6)});

test('MA.3 Schalter: gemerkt je Profil, ohne Wahl aus; ohne Schlüssel oder im Kinderzugang weder Schalter noch Mikrofon',async()=>{
 const ls=speicherLS(null);assert.equal(A.gewaehlt(ls),false,'ohne Wahl aus');A.merke(true,ls);assert.equal(A.gewaehlt(ls),true);A.merke(false,ls);assert.equal(A.gewaehlt(ls),false);
 assert.equal(A.gewaehlt({getItem(){throw new Error('gesperrt')}}),false,'ohne Speicher aus');
 await A.vorab({zugang:ERWACHSEN,schluessel:async()=>null});
 assert.equal(A.bietet(ERWACHSEN),false);assert.match(A.schalter(ls),/^<div data-mdl hidden>/);assert.match(A.schalterZeile(ls),/data-md hidden>/);
 let x=aufbau();assert.equal(await A.an({art:'spiel',seite:'w'},x.opt),false);assert.equal(x.g.aufrufe.length,0,'ohne Schlüssel kein Mikrofon');
 await mitSchluessel();assert.equal(A.bietet(ERWACHSEN),true);assert.equal(A.bietet(KIND),false);
 assert.match(A.schalter(speicherLS(true)),/^<div data-mdl><h3 class="sec">Laut mitdenken<\/h3><div class="list"><button class="row sw" role="switch" aria-checked="true" data-md>/);
 x=aufbau({zugang:KIND});assert.equal(await A.an({art:'spiel',seite:'w'},x.opt),false);assert.equal(x.g.aufrufe.length,0,'Kinderzugang');
 x=aufbau({ls:speicherLS(false)});assert.equal(await A.an({art:'spiel',seite:'w'},x.opt),false);assert.equal(x.g.aufrufe.length,0,'Schalter aus');
 assert.equal(A.lauf(),null)});

test('MA.3 Partie: Einladung einmal, Zug vor der Freigabe bei 0, Zeitmarken je Zug, Zeiten des Coachs, Ergebnis, Anzeige weg',async()=>{
 await mitSchluessel();const x=aufbau(),f1=fen('e4'),f2=fen('e4 e5');
 const p=A.an({art:'spiel',seite:'b',fen:START},x.opt);assert.equal(x.g.aufrufe.length,1,'Mikrofon sofort, noch im Antippen');
 A.zug({san:'e4',vor:START});   // Gegner zieht, während die Freigabe noch offen ist
 assert.equal(await p,true);assert.deepEqual(x.gesagt,[A.SAETZE.einladung]);assert.ok(finde(x.doc.body,'md-an'),'Zeichen „Aufnahme läuft“');
 x.uhr.T=4000;A.zug({san:'e5',vor:f1});x.uhr.T=5000;A.coach(true);x.uhr.T=7000;A.coach(false);x.uhr.T=9000;A.zug({san:'Nf3',vor:f2});
 x.uhr.T=9500;A.zug({san:'Nc3',vor:f2});   // Rücknahme: ersetzt Nf3
 x.uhr.T=12000;const s=await A.aus('0-1');
 assert.equal(A.lauf(),null);assert.equal(finde(x.doc.body,'md-an'),undefined,'Anzeige weg');assert.equal(x.gesagt.length,1,'keine Rückmeldung danach');
 const k=s.kopf;assert.deepEqual(M.pruefeKopf(k),[]);assert.equal(k.art,'spiel');assert.equal(k.seite,'b');assert.equal(k.fen,START);assert.equal(k.ergebnis,'0-1');
 assert.deepEqual(k.zuege.map(z=>[z.ply,z.san,z.t]),[[1,'e4',0],[2,'e5',4000],[3,'Nc3',9500]]);assert.equal(k.zuege[2].vor,f2);
 assert.deepEqual(k.coach,[[5000,7000]]);
 await bis(()=>x.meta().some(m=>m.stand=='fertig'));assert.equal(x.meta()[0].kopf.ergebnis,'0-1','Ergebnis gesichert');
 A.zug({san:'Bc4',vor:START});assert.equal(await A.aus(),null,'nach dem Ende tut aus nichts')});

test('MA.6 Meldungen der laufenden Aufnahme gehen in die Coach-Zeile, keine Tafel über dem Brett',async()=>{
 await mitSchluessel();const x=aufbau();assert.equal(await A.an({art:'spiel',seite:'w',fen:START},x.opt),true);
 x.uhr.T=2000;x.doc.visibilityState='hidden';x.doc.feuer('visibilitychange');x.uhr.T=5000;x.doc.visibilityState='visible';x.doc.feuer('visibilitychange');
 assert.equal(x.gemeldet.length,1);assert.match(x.gemeldet[0],/im Hintergrund/);
 const m=finde(x.doc.body,'md-m');assert.ok(!m||m.hidden,'Tafel bleibt zu');assert.ok(finde(x.doc.body,'md-an'),'Zeichen bleibt');await A.aus()});

test('MA.3 Vorstart im Antippen wird von der Runde übernommen; die nächste Runde ist eine neue Aufnahme',async()=>{
 await mitSchluessel();const x=aufbau(),F=fen('d4 e5');
 const p0=A.an({art:'coach'},x.opt);assert.equal(await p0,true);assert.deepEqual(x.gesagt,[],'Einladung wartet auf die Runde');const L0=A.lauf();
 const p1=A.an({art:'coach',seite:'w',fen:F},x.opt);assert.deepEqual(x.gesagt,[A.SAETZE.einladung],'nach dem Kopf der Runde');
 assert.equal(A.lauf(),L0,'dieselbe Aufnahme');assert.equal(x.g.aufrufe.length,1);assert.equal(await p1,true);
 const a=A.lauf().a;assert.equal(a.kopf.seite,'w');assert.equal(a.kopf.fen,F);assert.equal(a.kopf.art,'coach');
 x.uhr.T=3000;A.zug({san:'Bf4',vor:F});const s1=await A.aus();assert.equal(s1.kopf.zuege.length,1);
 assert.equal(await A.an({art:'coach',seite:'w',fen:F},x.opt),true);assert.equal(x.g.aufrufe.length,2,'neue Runde, neue Aufnahme');
 assert.notEqual(A.lauf().a.id,s1.id);assert.deepEqual(A.lauf().a.kopf.zuege,[],'keine Züge der vorigen Runde');
 assert.equal(x.gesagt.length,2,'die Einladung je Aufnahme einmal');
 // eine andere Partie beendet die laufende
 const vorher=A.lauf(),p=A.an({art:'spiel',seite:'w'},x.opt);assert.notEqual(A.lauf(),vorher);assert.equal(await p,true);await A.aus();
 await bis(()=>x.meta().filter(m=>m.stand=='fertig').length==3)});

test('MA.3 Vorstart verweigert: die Runde fragt nicht noch einmal, genau ein Satz nach ihrem Kopf',async()=>{
 await mitSchluessel();const x=aufbau({verweigern:true});assert.equal(await A.an({art:'sparring'},x.opt),false);
 assert.deepEqual(x.gemeldet,[],'Satz wartet');assert.ok(A.lauf(),'der gescheiterte Vorstart bleibt stehen');
 assert.equal(await A.an({art:'sparring',seite:'b',fen:START},x.opt),false);assert.deepEqual(x.gemeldet,[A.SAETZE.verweigert]);
 assert.equal(x.g.aufrufe.length,1,'kein zweites Fragen');assert.equal(A.lauf(),null);assert.deepEqual(x.gesagt,[])});

test('MA.3 Abbruch, während die Freigabe offen ist: keine Aufnahme bleibt liegen, kein Zeichen',async()=>{
 await mitSchluessel();const x=aufbau();const p=A.an({art:'spiel',seite:'w'},x.opt);
 assert.equal(await A.aus(),null);assert.equal(await p,false);assert.equal(A.lauf(),null);
 await bis(()=>x.meta().length==0&&FakeRec.alle[0]?.state=='inactive');assert.equal(finde(x.doc.body,'md-an'),undefined);assert.deepEqual(x.gesagt,[])});

test('MA.3 Freigabe verweigert: ein Satz, keine Aufnahme, die Partie läuft weiter',async()=>{
 await mitSchluessel();const x=aufbau({verweigern:true});assert.equal(await A.an({art:'spiel',seite:'w'},x.opt),false);
 assert.deepEqual(x.gemeldet,[A.SAETZE.verweigert]);assert.equal(A.lauf(),null);assert.deepEqual(x.gesagt,[]);A.zug({san:'e4',vor:START});assert.equal(await A.aus('1-0'),null)});

test('MA.3 Stopp im Zeichen beendet den Lauf; danach zählt kein Zug mehr',async()=>{
 await mitSchluessel();const x=aufbau();assert.equal(await A.an({art:'spiel',seite:'w'},x.opt),true);
 await finde(x.doc.body,'md-stopp').onclick();assert.equal(A.lauf(),null);assert.equal(finde(x.doc.body,'md-an'),undefined);
 A.zug({san:'e4',vor:START});assert.equal(await A.aus('1-0'),null)});

// Schein-md wie Md.einbau: zeichnet je Aufnahme Art, Seite, Stellung, Züge und Ende auf
const scheinMd=(bietet=true)=>{const r=[],w={an:false};return{r,w,an:o=>{r.push({...o,zuege:[],aus:0});return Promise.resolve(true)},zug:z=>r.at(-1).zuege.push(z),
 aus:e=>{r.at(-1).aus++;r.at(-1).ergebnis=e;return Promise.resolve(null)},bietet:()=>bietet,gewaehlt:()=>w.an,merke:x=>{w.an=x}}};
const legal=z=>{try{return!!new Chess(z.vor).move(z.san)}catch{return false}};

function schein(zuege,knoepfe,md){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[];
 const ctx={log,md,B:{can:null,set(f,o={}){log.push({art:'set',fen:f,last:o.last?.san??null})},hint(){}},
  say:(t)=>log.push({art:'say',t}),ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,acts:l=>{jetzt=l},
  input:()=>{const z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');if(z===null){const b=jetzt.find(x=>x[0]==KNOPF.beenden);setTimeout(()=>b[1](),0);return new Promise(()=>{})}
   return Promise.resolve({m:{san:z}})},
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift();const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));return x[1]}};
 return ctx}
const lade=f=>JSON.parse(lies(f)),D=lade('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' '),rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};

test('MA.3 Coach-Partie: eine Aufnahme je Runde mit Seite und Stellung; die Folge auf dem Brett zählt nicht als Zug',async()=>{
 const md=scheinMd(),ctx=schein(['Bf4','Bf4'],[KNOPF.zurueck,KNOPF.weiter,KNOPF.nochEine,KNOPF.fertig],md);ctx.input0=ctx.input;
 // zweite Runde: sofort „Runde beenden“
 ctx.input=s=>md.r.length>1?(setTimeout(()=>ctx.acts0?.find(x=>x[0]==KNOPF.beenden)?.[1](),0),new Promise(()=>{})):ctx.input0(s);
 const acts=ctx.acts;ctx.acts=l=>{ctx.acts0=l;acts(l)};
 await coachLauf(ctx,{system:'london',pfad:['d4','e5']},{baum,rechne},{rng:()=>0,ende:2});
 assert.equal(md.r.length,2,'zwei Runden, zwei Aufnahmen');for(const r of md.r){assert.equal(r.art,'coach');assert.equal(r.seite,'w');assert.equal(r.aus,1,'jede Runde endet ihre Aufnahme')}
 const F=fen('d4 e5'),z=md.r[0].zuege;assert.equal(md.r[0].fen,F);
 assert.deepEqual(z.filter(x=>x.vor==F).map(x=>x.san),['Bf4','Bf4'],'beide Versuche am selben Halbzug');assert.ok(z.every(legal),JSON.stringify(z));
 const auf=ctx.log.filter(x=>x.art=='set').map(x=>x.last);assert.ok(auf.includes('exf4'),'Folge auf dem Brett');assert.ok(!z.some(x=>x.san=='exf4'),'die Folge ist kein Zug der Partie');
 assert.deepEqual(md.r[1].zuege,[])});

function attrappe(B,{wahl=()=>null,md}={}){const log=[];let talkHtml='',acts=[],els={};
 const el=(attr,val)=>({dataset:{[attr]:val},onclick:null});
 const talk={set innerHTML(h){talkHtml=h;els={}},get innerHTML(){return talkHtml},
  querySelectorAll(sel){const a=sel.match(/\[data-(\w+)\]/)[1];if(!els[a]){els[a]=[];for(const m of talkHtml.matchAll(new RegExp(`data-${a}="([^"]*)"`,'g')))els[a].push(el(a,m[1]))}return els[a]},
  querySelector(sel){return this.querySelectorAll(sel)[0]||null}};
 const Brett={fen:new Chess().fen(),can:null,set(f,o){this.fen=f},hint(){}};
 const ctx={md,B:Brett,say:t=>log.push('say:'+t),ask:()=>{},acts:l=>{acts=l},talk,de:s=>s,pause:async()=>{},alive:()=>{},bar:()=>{},stand:Ln.neuerStand(),kat:Ln.katalog({lessons:LESSONS,pfad:PATH}),save:()=>{},
  choose:async l=>wahl('choose',l,ctx)??l[0][1],input:async side=>{Brett.can=side;return{m:{san:wahl('input',null,ctx)}}}};
 return{ctx,log,html:()=>talkHtml}}
const knoten=(B,f)=>{for(const [id,p] of Bm.positionen(B))if(epd(p.fen)==epd(f))return id};

test('MA.3 Sparring: Aufnahme mit Seite und Anfangsstellung, jeder Zug beider Seiten der Reihe nach, am Ende aus',async()=>{
 const BS=baum.schwarz,md=scheinMd();
 const X=attrappe(BS,{md,wahl:(art,l,ctx)=>{if(art=='input')return BS.K[knoten(BS,ctx.B.fen)].e.m;if(l?.[0]?.[0]=='Falle zeigen')return 0;return null}});
 const r=await Bm.baumSparring(X.ctx,BS,{rng:(n=>()=>((n=(n*9301+49297)%233280)/233280))(9)});assert.ok(r.gesamt>=3);
 assert.equal(md.r.length,1);const a=md.r[0];assert.equal(a.art,'sparring');assert.equal(a.seite,'b');assert.equal(a.fen,START);assert.equal(a.aus,1);
 assert.ok(a.zuege.length>=2*r.gesamt-1,JSON.stringify(a.zuege));assert.ok(a.zuege.every(legal));
 assert.deepEqual(a.zuege.map(z=>A.plyVon(z.vor)),a.zuege.map((z,i)=>i+1),'Halbzüge lückenlos ab 1');
 // ohne md läuft das Sparring wie bisher
 const Y=attrappe(BS,{wahl:(art,l,ctx)=>{if(art=='input')return BS.K[knoten(BS,ctx.B.fen)].e.m;if(l?.[0]?.[0]=='Falle zeigen')return 0;return null}});
 assert.equal((await Bm.baumSparring(Y.ctx,BS,{rng:(n=>()=>((n=(n*9301+49297)%233280)/233280))(9)})).gesamt,r.gesamt)});

test('MA.3 Sparring-Menü: Schalter „Laut mitdenken“ nur mit Angebot, gemerkt über ctx.md',async()=>{
 const BS=baum.schwarz;for(const bietet of [false,true]){const md=scheinMd(bietet),X=attrappe(BS,{md});const p=Bm.baumWahl(X.ctx,BS);await new Promise(r=>setImmediate(r));
  if(!bietet){assert.doesNotMatch(X.html(),/Laut mitdenken/);X.ctx.talk.querySelectorAll('[data-m]').find(x=>x.dataset.m=='ansehen').onclick();await p;continue}
  assert.match(X.html(),/<button data-o="md" class="" aria-pressed="false">Laut mitdenken<\/button>/);
  X.ctx.talk.querySelectorAll('[data-o]').find(x=>x.dataset.o=='md').onclick();assert.equal(md.w.an,true);
  assert.match(X.html(),/data-o="md" class="on" aria-pressed="true"/);X.ctx.talk.querySelectorAll('[data-m]').find(x=>x.dataset.m=='sparring').onclick();
  const w=await p;assert.equal(w.modus,'sparring');assert.equal('md'in w,false,'keine Sparring-Option')}});

test('MA.3 Haken in app.js: Start im Antippen vor dem ersten await, Züge, Ergebnis, Ende bei jedem Wechsel; Schalter auf den Seiten',()=>{
 const s=lies('app.js');
 assert.match(s,/import \* as Md from '\.\/mitdenken-lauf\.js';/);
 assert.match(s,/async function game\(\{side,fen,lvl=S\.lvl,ernst\}\)\{const lebt=alive;if\(ernst\)return ernstGame\(\{side,ernst,lvl\}\);const md=Md\.an\(\{art:'spiel',seite:side,fen\},MDO\);vtAn\(\);await lernen\(\);/,'Partie: Start vor dem ersten await');
 assert.match(s,/partie_start'\)\);await md;lebt\(\);\n while\(!c\.isGameOver\(\)&&!quit\)/,'erster Zug erst nach der Freigabe');
 assert.match(s,/const m=mv\(c,u\);Md\.zug\(\{san:m\.san,vor:m\.before\}\);/,'Gegnerzug');assert.match(s,/if\(a\.undo\)\{B\.set\(c\.fen\(\),\{last:last\(\)\}\);continue\}Md\.zug\(\{san:a\.m\.san,vor:f\}\);/,'eigener Zug gleich nach der Eingabe');
 assert.match(s,/Md\.aus\(quit\|\|c\.isCheckmate\(\)\?/,'Ergebnis am Partieende');
 // Ernstfall mit Uhr: gleiche Haken, Ergebnis aus erg (auch Zeit)
 assert.match(s,/async function ernstGame\(\{side,ernst:name,lvl=S\.lvl\}\)\{const lebt=alive;const md=Md\.an\(\{art:'spiel',seite:side\},MDO\);await lernen\(\);/);
 assert.match(s,/Keine Hinweise, keine Rücknahme\.`,'',null\);await md;lebt\(\);\n/);
 assert.match(s,/const m=mv\(c,uci\),z=Ln\.uhrZug\(u,Date\.now\(\)\);Md\.zug\(\{san:m\.san,vor:f\}\);/);assert.match(s,/const m=a\.m,z=Ln\.uhrZug\(u,Date\.now\(\)\);Md\.zug\(\{san:m\.san,vor:f\}\);c\.move/);
 assert.match(s,/erg=loser\?\(loser=='w'\?'0-1':'1-0'\):'1\/2-1\/2'[^\n]*\n[^\n]*\n const mdr=Md\.aus\(erg\);done\('game'\);/);
 assert.match(s,/function start\(title,fn\)\{[^\n]*zgWeck\(\);Md\.aus\(\);/,'start beendet die vorige Aufnahme');
 assert.match(s,/function tab\(t,f=1,keep=0\)\{[^\n]*hush\(\);Md\.aus\(\);/,'tab beendet die Aufnahme');
 assert.match(s,/function fallen\(f\)\{start\([^,]+,async\(\)=>\{const lebt=alive;Md\.an\(\{art:'coach'\},MDO\);await coLauf\(f\)/,'Coach-Partie: Vorstart im Antippen');
 assert.match(s,/save\(\);if\(w\.modus=='sparring'\)Md\.an\(\{art:'sparring'\},MDO\);\n  fin\(false\);[^\n]*else if\(w\.modus=='sparring'\)\{await ruHol\(\)/,'Sparring: Vorstart im Antippen, vor dem Laden');
 assert.match(s,/const ctxB=\(\)=>\{[^\n]*md:Md\.einbau\(MDO\)/);assert.match(s,/V\.opt\.spricht=Md\.coach;Md\.vorab\(\)/);
 assert.match(s,/\$\{Md\.schalter\(\)\}<h3 class="sec">Neue Partie<\/h3>/);assert.match(s,/\$\{coachKnopf\(og,LZ\?kk\(og\):'',LZ\)\}\$\{Co\.systemDerGruppe\(og\)\?Md\.schalter\(\):''\}/);
 assert.match(s,/on\('\[data-md\]',\(d,b\)=>\{Md\.merke\(!Md\.gewaehlt\(\)\);b\.setAttribute\('aria-checked',Md\.gewaehlt\(\)\)\}\)/)});

test('MA.3 Ergebnis wie PGN: Matt, Remis, Aufgeben',()=>{
 // derselbe Ausdruck wie in app.js, hier mit allen Fällen
 const s=lies('app.js'),e=s.match(/Md\.aus\((quit\|\|c\.isCheckmate\(\)\?.*?)\)\.then\(r=>Md\.nachher/)[1];
 const f=new Function('quit','c','won','side',`return ${e}`),C=(mat)=>({isCheckmate:()=>mat});
 assert.equal(f(false,C(true),true,'w'),'1-0');assert.equal(f(false,C(true),true,'b'),'0-1');assert.equal(f(false,C(true),false,'w'),'0-1');assert.equal(f(false,C(true),false,'b'),'1-0');
 assert.equal(f(false,C(false),false,'w'),'1/2-1/2');assert.equal(f(true,C(false),false,'w'),'0-1');assert.equal(f(true,C(false),false,'b'),'1-0')});

test('MA.3 Stimme meldet Beginn und Ende jedes Clips, auch beim Abbruch; sw.js lädt die Module, nicht den Schlüssel',()=>{
 const v=lies('voice.js');assert.match(v,/const end=\(\)=>\{el\.onended=el\.onerror=el\.onpause=null;opt\.spricht\?\.\(false\);r\(\)\}/);
 assert.match(v,/el\.onpause=\(\)=>\{if\(g!=gen\)end\(\);else if\(!el\.ended\)opt\.halt\?\.\(\)\};opt\.spricht\?\.\(true\);el\.play\(\)/);assert.match(v,/export function hush\(\)\{gen\+\+;q=\[\];busy=false;el\?\.pause\(\)/,'hush hält an: onpause endet den Clip');
 const w=lies('sw.js'),F=w.match(/F=\[([^\]]*)\]/)[1];for(const n of ['mitdenken.js','mitdenken-lauf.js'])assert.ok(F.includes(`'${n}'`),n);assert.ok(!F.includes('mitdenken.pub'));
 
 for(const [d,re] of [['coachpartie-lauf.js',/await ctx\.md\?\.an\(\{art:'coach',seite:s\.seite,fen:s\.fen\}\)/g],['baum.js',/await ctx\.md\?\.an\(\{art:'sparring',seite:side,fen:s\.fen\}\)/g]])
  assert.ok(lies(d).match(re)?.length>=1,d)});

// „Selbst spielen“ in der Vertiefung ist eine Nebenpartie: ihre Züge dürfen die Zeitmarken der Partie nicht ersetzen.
// Schein wie in coachpartie-co5.test.mjs (Knöpfe in der Zeile werden angetippt, sobald sie dran sind).
import * as Co from '../coachpartie.js';import * as Vo from '../vorrat.js';
function scheinZeile(zuege,knoepfe,md){const log=[],Q=[...zuege],K=[...knoepfe];let jetzt=[],brett=null;
 const ctx={log,md,talk:{innerHTML:''},B:{can:null,set(f,o={}){brett=f;log.push({art:'set',fen:f,last:o.last?.san??null})},hint(){}},
  say:(t)=>log.push({art:'say',t}),ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,
  acts:l=>{jetzt=l;const b=l.map(y=>y[0]);if(!b.includes(KNOPF.wenn)||b.includes(KNOPF.weiter)||b.includes(KNOPF.beenden))return;const x=l.find(y=>y[0]==K[0]);if(x){K.shift();x[1]()}},
  input:()=>{let z=Q.shift();if(z===undefined)throw new Error('kein Zug mehr');if(typeof z=='function')z=z(brett);if(z===null){setTimeout(()=>jetzt.at(-1)[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift();const x=l.find(y=>y[0]==k);if(!x)throw new Error(`Knopf „${k}“ fehlt: `+l.map(y=>y[0]).join(', '));return x[1]}};
 return ctx}

test('MA.3 Coach-Partie: Züge aus „Selbst spielen“ zählen nicht, der Zug der Partie bleibt an seinem Halbzug',async()=>{
 const L=lade('vorrat/london.json'),q={baum,mensch:lade('human.json'),...Co.vorratQuellen([L]),rechne:()=>{throw new Error('keine Rechnung')}},rep=f=>Vo.folgezug(L,f).m;
 const md=scheinMd(),ctx=scheinZeile(['dxe5','dxe5',rep,rep],[KNOPF.selbst,KNOPF.weiter,KNOPF.fertig],md);
 await coachLauf(ctx,{system:'london',pfad:['d4','e5']},q,{rng:()=>0,ende:2});
 assert.ok(ctx.log.some(x=>x.art=='say'&&x.t==Co.FEST.selbstEnde),'„Selbst spielen“ lief');
 assert.equal(md.r.length,1);const z=md.r[0].zuege;assert.deepEqual(z[0],{san:'dxe5',vor:fen('d4 e5')});
 const p=z.map(x=>A.plyVon(x.vor));assert.ok(p.every((n,i)=>!i||n>p[i-1]),'kein Halbzug ersetzt: '+JSON.stringify(z));assert.ok(z.every(legal));assert.equal(md.r[0].aus,1)});
