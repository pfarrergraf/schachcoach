// ZG.9: Kurzfassung für Bekanntes – nach drei vollen Anzeigen und seither richtig gelöst nur der erste Satz mit „Ausführlich“,
// nach einem Fehler wieder vollständig. Der Zähler liegt im Lernstand (lernen.js), keine zweite Buchführung.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Zg from '../zeigen.js';import * as Ln from '../lernen.js';
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const teil=(von,bis)=>{const a=app.indexOf(von);assert.ok(a>=0,von);return app.slice(a,app.indexOf(bis,a))};
const PF='r2q1rk1/1p3ppp/p1nbpn2/1B1p1b2/P2P4/2P2NB1/1P1N1PPP/R2QK2R w KQ - 0 11';
const T='Der Springer c6 hält e5 und d4. Nimmt der Läufer ihn, wird e5 ein guter Platz für deinen Springer.';

test('ZG.9 Kennung: Stellung und Wortlaut, Zugzähler zählen nicht',()=>{
 const k=Zg.kennung(T,PF);assert.equal(k,Zg.kennung(T,PF.replace(/0 11$/,'3 20')));
 assert.notEqual(k,Zg.kennung(T+' ',PF));assert.notEqual(k,Zg.kennung(T,PF.replace(' w ',' b ')));
 assert.equal(Zg.erster(T),'Der Springer c6 hält e5 und d4.');assert.equal(Zg.erster('Nach 10...a6 tauschst du. Dann Le2.'),'Nach 10...a6 tauschst du.');
 assert.equal(Zg.erster('Ein Satz'),'Ein Satz')});

test('ZG.9 Regel: dreimal voll gezeigt und seither richtig → kurz; Fehler → wieder voll; volle Anzeige wartet erneut',()=>{
 const zg={},k='x';const zeige=()=>{const kurz=Zg.kurz(zg[k]);Zg.gezeigt(zg,k,{voll:!kurz,tag:1});return kurz};
 for(let i=0;i<3;i++){assert.equal(zeige(),false,`Anzeige ${i+1} voll`);Zg.verbuche(zg,[k],true)}
 assert.equal(zg[k].n,3);assert.equal(zeige(),true,'vierte: kurz');assert.equal(zg[k].n,3,'kurze Anzeige zählt nicht');
 Zg.verbuche(zg,[k],true);assert.equal(zeige(),true,'bleibt kurz');
 Zg.verbuche(zg,[k],false);assert.equal(zeige(),false,'nach Fehler voll');assert.equal(zg[k].o,undefined,'wartet auf das nächste Ergebnis');
 assert.equal(zeige(),false,'ohne neues Ergebnis weiter voll');Zg.verbuche(zg,[k],true);assert.equal(zeige(),true,'richtig gelöst: wieder kurz');
 // dreimal gezeigt, aber noch kein Ergebnis danach: voll
 const z2={};for(let i=0;i<3;i++)Zg.gezeigt(z2,'y',{tag:1});assert.equal(Zg.kurz(z2.y),false);
 Zg.verbuche(z2,['y','fehlt'],true);assert.equal(Zg.kurz(z2.y),true);assert.equal(z2.fehlt,undefined,'nur vorhandene Einträge')});

test('ZG.9 Umfang: höchstens ZG_MAX Einträge, die ältesten gehen, der aktuelle bleibt',()=>{
 const zg={};for(let i=0;i<Zg.ZG_MAX;i++)zg['k'+i]={n:1,t:i};zg.k0.t=1e6;Zg.gezeigt(zg,'neu',{tag:0});
 assert.ok(Object.keys(zg).length<=Zg.ZG_MAX*.8+1);assert.ok(zg.neu,'aktueller Eintrag bleibt trotz ältestem Tag');assert.ok(zg.k0,'zuletzt benutzt bleibt');assert.equal(zg.k1,undefined)});

test('ZG.9 Antworten aus dem Protokoll des Lernstands: nur neue seit der Marke, Lektion ohne Fehler zählt als richtig',()=>{
 const log=[{k:'a',o:1}];let r=Zg.neueAntworten(log,undefined);assert.deepEqual(r.oks,[],'erster Aufruf: nur Marke');
 log.push({k:'a',o:0},{k:'b'},{k:'l',e:0},{k:'l',e:2},{k:'p'});r=Zg.neueAntworten(log,r.marke);assert.deepEqual(r.oks,[false,true,false]);
 assert.deepEqual(Zg.neueAntworten(log,r.marke).oks,[],'nichts Neues');
 // speichern() kürzt das Protokoll, die Einträge bleiben dieselben; ein Import ersetzt sie: dann nur neue Marke
 const kurz=log.slice(-2);kurz.push({k:'a',o:1});assert.deepEqual(Zg.neueAntworten(kurz,r.marke).oks,[true]);
 assert.deepEqual(Zg.neueAntworten(JSON.parse(JSON.stringify(log)),r.marke).oks,[]);
 assert.deepEqual(Zg.neueAntworten([{k:'a',o:1}],null).oks,[true],'leeres Protokoll als Marke: alles ist neu')});

test('ZG.9 Zähler wandert mit dem Lernstand (speichern, laden, Export/Import)',()=>{
 const s=Ln.neuerStand();s.zg={};Zg.gezeigt(s.zg,Zg.kennung(T,PF),{tag:3});const m=new Map,st={setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)};
 Ln.speichern(s,st);assert.deepEqual(Ln.laden(st).zg,s.zg);assert.deepEqual(Ln.hebe(JSON.parse(JSON.stringify(s))).zg,s.zg)});

// say() aus app.js mit kleinem Ersatz für #talk, Stimme und Brett (Vorführung hier ohne zeigen.js-Bilder)
// Uhr nur auf Abruf (Zeit 0 sofort), damit eine wartende pause() den Test nicht aufhält
function lauf(){const code=teil('function say(','const ask=')+teil('async function pause(','\n')+'\n'+teil('function zgSkip(','\n');
 const uhr=[],gesp=[],zeit=(f,ms)=>{const x={f,an:true};if(ms===0)queueMicrotask(()=>x.an&&f());else uhr.push(x);return x};
 const kids=[],mk=tag=>{const e={tag,textContent:'',className:'',kids:[],append(...x){e.kids.push(...x)},get isConnected(){return kids.includes(e)},remove(){kids.splice(kids.indexOf(e),1)},
  replaceWith(q){const i=kids.indexOf(q);if(i>=0)kids.splice(i,1);kids[kids.indexOf(e)]=q},classList:{remove(){},toggle(){}}};return e};
 const k={clientHeight:0,scrollTop:0,children:kids,append(p){kids.push(p)},get firstChild(){return kids[0]},get lastElementChild(){return kids.at(-1)}};
 const doc={createElement:mk,querySelectorAll:()=>[]},B={game:{fen:()=>PF},last:null,side:'w'},V={said:[],talk(v){V.said.push(v)},hush(){},quiet:async()=>{}};
 const LZ=Ln.neuerStand(),S={voice:true,vmode:2,zv:'auto'},Zg2={...Zg,vorfuehrung(){throw new Error('ohne Bilder')}};
 const f=new Function('$','document','S','V','B','Zg','Ln','LZ','hush','setTimeout','clearTimeout','save','let ank=null,alive=()=>{};'+code+'\nreturn {say,pause,zgSkip,zgKann,neu:()=>{alive=()=>{}},zust:()=>({spr:zgSpr===alive,zgBis,zgJ})}')(s=>s=='#talk'?k:{hidden:true},doc,S,V,B,Zg2,Ln,LZ,()=>{},zeit,x=>{if(x)x.an=false},()=>gesp.push(1));
 const knopf=p=>p.kids.find(x=>x?.textContent=='Ausführlich');
 return {...f,kids,V,LZ,knopf,gesp,antwort:o=>LZ.log.push({k:'a',t:Date.now(),o})}}

test('ZG.9 Einbau in say(): kurz nach drei Anzeigen mit richtiger Lösung, Stimme nur der erste Satz, „Ausführlich“ zeigt alles',()=>{
 const L=lauf();
 for(let i=0;i<3;i++){const p=L.say(T);assert.equal(p.textContent,T,`Anzeige ${i+1} voll`);assert.equal(L.knopf(p),undefined);L.antwort(1)}
 const p=L.say(T);assert.equal(p.textContent,Zg.erster(T),'nur der erste Satz');assert.equal(L.V.said.at(-1),Zg.erster(T),'Stimme: erster Satz');
 const b=L.knopf(p);assert.ok(b,'Knopf „Ausführlich“');let gestoppt=false;b.onclick({stopPropagation(){gestoppt=true}});
 assert.ok(gestoppt);assert.equal(L.kids.includes(p),false,'kurze Blase ersetzt');const q=L.kids.at(-1);assert.equal(q.textContent,T,'ganzer Text an ihrer Stelle');
 assert.equal(L.V.said.at(-1),T,'ganz gesprochen');assert.equal(L.knopf(q),undefined);
 // „Ausführlich“ zählt als volle Anzeige: bis zur nächsten richtigen Lösung wieder voll
 assert.equal(L.say(T).textContent,T);L.antwort(1);assert.equal(L.say(T).textContent,Zg.erster(T));
 // Fehler: wieder vollständig
 L.antwort(0);assert.equal(L.say(T).textContent,T,'nach Fehler voll');L.antwort(1);assert.equal(L.say(T).textContent,Zg.erster(T));
 // nur Erklärungen mit mehreren Sätzen, nicht Statistik oder Aufgabenkasten; der Zähler liegt im Lernstand
 const E='Gut gemacht.';for(let i=0;i<5;i++){L.say(E);L.antwort(1)}assert.equal(L.say(E).textContent,E);
 const G='Lxc6. Genau.';for(let i=0;i<5;i++){L.say(G,'good');L.antwort(1)}assert.equal(L.say(G,'good').textContent,G,'kurzer Rest: nie nur der Zug');
 for(let i=0;i<5;i++){L.say(T+' ','stat',null);L.antwort(1)}assert.equal(L.say(T+' ','stat',null).textContent,T+' ');
 assert.deepEqual(Object.keys(L.LZ.zg),[Zg.kennung(T,PF)])});

test('ZG.9 Einbau: say() ohne Lernstand oder bei Fehlern der Zählung unverändert; Code nur an dieser Stelle',()=>{
 const code=teil('function say(','const ask=');
 const f=new Function('$','document','S','V','B','Zg','Ln','LZ','hush','alive',code+'\nreturn {zgKurz}');
 assert.equal(f(()=>null,{},{},{},{},Zg,Ln,null,()=>{},()=>{}).zgKurz(T,T,''),null,'Lernstand noch nicht geladen');
 assert.equal(f(()=>null,{},{},{},{},{...Zg,kennung(){throw 0}},Ln,Ln.neuerStand(),()=>{},()=>{}).zgKurz(T,T,'',PF),null);
 assert.equal((app.match(/\bzgKurz\(/g)||[]).length,2,'definiert und nur in say() gerufen');
 assert.match(teil('function say(','return p}'),/const t0=t,v0=v,kz=!tk&&zgKurz\(t,v,c,fen,voll\);if\(kz\)\[t,v\]=kz;/)});

const TA=T,TB='Der Läufer b5 fesselt den Springer c6. Darum kann der Springer nicht ziehen, ohne den König zu entblößen.';
const bekannt=L=>{for(let i=0;i<3;i++){L.antwort(1);L.say(TA);L.antwort(1);L.say(TB)}L.antwort(1);
 assert.equal(L.say(TA).textContent,Zg.erster(TA));L.antwort(1);assert.equal(L.say(TB).textContent,Zg.erster(TB))};
test('ZG.9 Fehler macht voll, auch wenn die Erklärung erst nach der Antwort erscheint (Idee nach der Taktikaufgabe)',()=>{
 // je Karte: Antwort im Protokoll, danach ihre Erklärung – sie bekommt so das Ergebnis der nächsten Karte
 const L=lauf();bekannt(L);L.antwort(0);assert.equal(L.say(TA).textContent,TA,'nach Fehler voll');
 assert.equal(L.say(TB).textContent,TB,'bis zur nächsten richtigen Antwort alles voll');
 L.antwort(1);assert.equal(L.say(TA).textContent,Zg.erster(TA),'seit der vollen Anzeige richtig gelöst: wieder kurz')});
test('ZG.9 der Fehler-Merker endet mit der Übung; die Erklärung vor dem Fehler bekommt ihn trotzdem',()=>{
 const L=lauf();bekannt(L);L.antwort(0);L.neu();
 assert.equal(L.say(TA).textContent,Zg.erster(TA),'neue Übung: kein Fehler-Merker mehr');
 assert.equal(L.say(TB).textContent,TB,'die vor dem Fehler gezeigte Erklärung ist wieder voll')});

// „Das kann ich schon“: die laufende Erklärung gilt als bekannt, dann weiter bis zur nächsten Erklärung, die noch nicht sitzt
const ruhe=()=>new Promise(r=>setImmediate(r));
const fertig=async p=>{let ok=false;p.then(()=>ok=true);for(let i=0;i<5;i++)await ruhe();return ok};
test('ZG.9 „Das kann ich schon“: bekannt markieren, Bekanntes überspringen, bei der nächsten neuen Erklärung halten',async()=>{
 const L=lauf(),kA=Zg.kennung(TA,PF),kB=Zg.kennung(TB,PF);L.antwort(1);
 assert.equal(L.say(TA).textContent,TA,'erstes Mal voll');assert.equal(L.zust().zgJ.k,kA,'laufende Erklärung gemerkt');
 const stand=JSON.stringify({log:L.LZ.log,karten:L.LZ.karten});
 L.zgKann();assert.deepEqual(L.LZ.zg[kA],{n:3,o:1,t:Ln.tag()},'gilt als dreimal gezeigt und richtig gelöst');assert.equal(L.gesp.length,1,'gespeichert');
 assert.equal(JSON.stringify({log:L.LZ.log,karten:L.LZ.karten}),stand,'keine Antwort, keine Karte gebucht');
 assert.equal(L.zust().spr,true);assert.equal(await fertig(L.pause(60000)),true,'der Ablauf wartet nicht');
 const n=L.V.said.length;assert.equal(L.say(TA).textContent,Zg.erster(TA),'bekannt: kurz');assert.equal(L.V.said.length,n,'und still übersprungen');
 assert.equal(await fertig(L.pause(60000)),true);
 assert.equal(L.say(TB).textContent,TB,'neue Erklärung voll');assert.equal(L.V.said.at(-1),TB,'und gesprochen');
 assert.deepEqual([L.zust().spr,L.zust().zgBis],[false,false],'Überspringen endet hier');assert.equal(await fertig(L.pause(60000)),false,'hier wird wieder gewartet');
 assert.deepEqual(L.LZ.zg[kB],{n:1,t:Ln.tag()},'die neue Erklärung ist nicht als bekannt gebucht');
 // ein Fehler danach macht auch die als bekannt markierte wieder vollständig
 L.antwort(0);assert.equal(L.say(TA).textContent,TA,'nach Fehler voll')});
test('ZG.9 „Das kann ich schon“ nur in derselben Übung; „Überspringen“ hält nicht bei neuen Erklärungen',async()=>{
 const L=lauf();L.antwort(1);L.say(TA);L.neu();L.zgKann();assert.equal(L.zust().spr,false,'neue Übung: nichts zu überspringen');
 assert.equal(L.LZ.zg[Zg.kennung(TA,PF)].o,undefined,'nichts markiert');assert.equal(L.gesp.length,0);
 L.say(TA);L.zgSkip();assert.equal(L.say(TB).textContent,TB);assert.equal(L.zust().spr,true,'Überspringen läuft bis zum Schritt des Lernenden');
 assert.equal(await fertig(L.pause(60000)),true);
 L.zgKann();L.zgSkip();assert.equal(L.zust().zgBis,false,'Überspringen hebt das Halten bei Neuem auf');
 // Knopf in der ZG.8-Leiste (seit DL.2 unten unter „Mehr“; „Überspringen“ heißt dort „Weiterspielen“), sichtbar nur mit einer Erklärung dieser Übung; der Zug des Lernenden beendet ihn
 assert.match(fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),/data-zg="k" hidden>Das kann ich schon</);assert.match(app,/k:zgKann/);assert.match(app,/else zgSkip\(\)\}/);
 assert.match(app,/querySelector\('\[data-zg=k\]'\)\.hidden=!\(zgJ&&zgJ\.a===alive\)/);assert.match(app,/B\.onwarte=\(\)=>\{zgSpr=null;zgJ=null;zgMeld\(\)\}/)});
test('ZG.9 bekannt(): mindestens drei, Ergebnis richtig, vorhandene Zahl bleibt',()=>{
 const zg={a:{n:5,t:1}};Zg.bekannt(zg,'a',4);Zg.bekannt(zg,'b',4);assert.deepEqual(zg,{a:{n:5,o:1,t:4},b:{n:3,o:1,t:4}});
 assert.equal(Zg.kurz(zg.a),true);Zg.verbuche(zg,['a'],false);assert.equal(Zg.kurz(zg.a),false)});
