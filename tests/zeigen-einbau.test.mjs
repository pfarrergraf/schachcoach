// ZG.3: Einbau an einer Stelle – jeder Text aus say() bekommt die Vorführung (zeigen.js: vorfuehrung, verdeckt).
// Regeln: Tipps verraten nichts (ausstehende Eingabe: keine Züge dieser Seite aus der echten Stellung), Stellung vom Aufrufer
// ohne den letzten Zug des Bretts; Einbau nur in say(), keine Vorführung von selbst bei laufender Uhr, bei ausstehendem Zug nur reine Marken.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {vorfuehrung,verdeckt,schritte} from '../zeigen.js';
const nach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const START=nach(''),IT=nach('e4 e5 Nf3 Nc6'),E4=new Chess().move('e4');
const kurz=r=>r.bilder.map(b=>[b.satz,b.zug,b.felder.join(),b.figuren.join(),b.pfeile.length]);

test('ZG.3 Tipps verraten nichts: Marken und Pfeile ja, Züge der Seite am Zug aus der echten Stellung nein',()=>{
 const T='Der Springer f3 greift e5 an. Spiel Lc4.',ein={fen:IT,seite:'w'};
 assert.deepEqual(kurz(vorfuehrung(T,{fen:IT,seite:'w'})),[[0,null,'e5','f3',1],[1,null,'','',0],[1,'Bc4','','',0]]);
 assert.deepEqual(kurz(vorfuehrung(T,{fen:IT,seite:'w',eingabe:ein})),[[0,null,'e5','f3',1],[1,null,'','',0]]);
 // was auf dem verdeckten Zug aufbaut, entfällt ebenfalls (sonst verrät das Bild die Lösung)
 const U='Spiel Lc4. Dann zielt der Läufer c4 auf f7.';
 assert.equal(vorfuehrung(U,{fen:IT,seite:'w'}).bilder.length,3);assert.deepEqual(vorfuehrung(U,{fen:IT,seite:'w',eingabe:ein}).bilder,[]);
 // Züge aus einer anderen Stellung (früherer Text, Variante) und Züge der anderen Seite bleiben
 assert.equal(vorfuehrung(U,{fen:IT,seite:'w',eingabe:{fen:START,seite:'w'}}).bilder.length,3);
 assert.equal(vorfuehrung(U,{fen:IT,seite:'w',eingabe:{fen:IT,seite:'b'}}).bilder.length,3);
 // Marken vor dem verdeckten Zug bleiben, Marken danach nicht
 const S=schritte('Nach 3.Lc4 greift der Läufer f7 an.',IT,{seite:'w'}),V=verdeckt(S,IT,'w');
 assert.equal(S[0].zuege.length,1);assert.equal(V[0].zuege.length,0);assert.deepEqual(V[0].pfeile,[]);assert.ok(S[0].pfeile.length+S[0].felder.length>0)});

test('ZG.3 Stellung vom Aufrufer: letzter Zug des Bretts gehört nicht dazu',()=>{
 const T='Nach 1.e4 steht der Bauer e4 in der Mitte.';
 // Text zur Stellung des Bretts: e4 steht schon, wird nicht noch einmal gespielt, letzter Zug sichtbar
 const a=vorfuehrung('Nach e4 steht der Bauer e4 in der Mitte.',{fen:E4.after,seite:'w',last:E4});
 assert.deepEqual(a.bilder.map(b=>b.zug),[null]);assert.deepEqual(a.bilder[0].last,{from:'e2',to:'e4'});
 // Text zu einer anderen Stellung: e4 wird gespielt, kein letzter Zug des Bretts im ersten Bild
 const b=vorfuehrung(T,{fen:START,brett:E4.after,seite:'w',last:E4});
 assert.deepEqual(b.bilder.map(x=>x.zug),[null,'e4']);assert.equal(b.bilder[0].last,null);
 // gleiche Stellung mit anderen Zugzählern gilt als dieselbe
 const c=vorfuehrung('Der Bauer e4 steht in der Mitte.',{fen:E4.after.replace(/ 0 1$/,' 0 7'),brett:E4.after,seite:'w',last:E4});
 assert.deepEqual(c.bilder[0].last,{from:'e2',to:'e4'})});

// Einbau: genau eine Stelle in app.js
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const n=re=>(app.match(re)||[]).length;
test('ZG.3 Einbau nur in say(): keine Vorführung je Karte, Bedingungen für „von selbst“',()=>{
 assert.equal(n(/\bzgText\(/g),2,'definiert und einmal aufgerufen');assert.match(app.slice(app.indexOf('function say('),app.indexOf('return p}',app.indexOf('function say('))),/zgText\(/);
 assert.equal(n(/\bvorfuehren\(/g),2,'definiert und nur aus der Reihe vorZeig gestartet');assert.match(app,/n==vfN&&vorfuehren\(d,o\)/);
 assert.equal(n(/\bvorZeig\(/g),n(/vorZeig\(d,/g),'vorZeig nur mit festgehaltenem Bezug eines Texts');
 for(const f of ['koffer','sparring','mistake','zeigMir','lesson'])assert.ok(!new RegExp(`function ${f}\\b[^]*?\\n}`).exec(app)?.[0]?.includes('vorZeig'),f);
 // von selbst nur: Einstellung, kein ausstehender Zug (sonst nur reine Marken, ZG.10), keine Uhr; die Stimme gibt den Takt nur, wenn say() spricht
 assert.match(app,/if\(auto&&R\.bilder\.length&&zgFrei\(d,R\.bilder\)\)vorZeig\(d,\{sp,ton,P:R\.bilder,auto\}\)/);
 assert.match(app,/const zgFrei=\(d,P\)=>S\.zv!='tippen'&&\(!B\._can\|\|Zg\.nurMarken\(P,B\.game\.fen\(\)\)\)&&!zgUhr\(\)&&!zgEigen\(\)&&B\.game\.fen\(\)==d\.brett;/);
 assert.match(app,/if\(auto&&B\._can\)P=zgBilder\(d,ton\)\.bilder;if\(auto&&!zgFrei\(d,P\)\)return;/,'beim Start mit ausstehendem Zug neu berechnet (verdeckt)');
 assert.match(app,/const zgEigen=\(\)=>!!\(B\.pf\?\.length\|\|B\.bd\|\|B\.hints\?\.length\);/);
 assert.match(app,/const zgUhr=\(\)=>!\$\('#timer'\)\.hidden\|\|!\$\('#clocks'\)\.hidden;/);
 assert.match(app,/const ton=!!\(v&&S\.voice&&\(tk\|\|zgSpr!==alive&&\(S\.vmode\?\?2\)>=/);assert.match(app,/if\(ton\)\{V\.talk\(v\);/);
 // ein erwarteter Zug (board.js, set can) beendet die Vorführung (Zeitmessungen beginnen dort), pause() wartet auf sie, still() nicht
 assert.match(fs.readFileSync(new URL('../board.js',import.meta.url),'utf8'),/set can\(v\)\{this\._can=v;if\(v&&this\.vf\)this\.halt\(\);if\(v\)this\.onwarte\?\.\(\)\}/);assert.match(app,/await Promise\.all\(\[zgWarte\(ms\),V\.quiet\(\),VQ\]\)/);
 assert.doesNotMatch(app.slice(app.indexOf('async function still('),app.indexOf('\n',app.indexOf('async function still('))),/VQ/);
 // Einstellung „Erklärungen vorführen“
 assert.match(app,/sw\(S\.zv!='tippen','data-zv','Erklärungen vorführen'/);assert.match(app,/\[data-zv\]'\)\.onclick=\(\)=>\{S\.zv=S\.zv=='tippen'\?'auto':'tippen'/)});

// Je Übungsform ein echter Text aus den Daten mit seiner Stellung – derselbe Weg wie say(): vorfuehrung(text, {fen, …})
import {de} from '../explain.js';import {LESSONS} from '../lessons.js';import * as Ln from '../lernen.js';import * as Kt from '../kette.js';
import * as Bm from '../baum.js';import * as Bg from '../begleiter.js';import * as Bs from '../blickschule.js';import * as Wl from '../widerlegung.js';
import {beziehung} from '../zeigen.js';
const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const formen=async()=>{const F={},R=J('repertoire.json'),B=Bm.baum(R,'weiss'),P=Bm.positionen(B);
 {const k=Ln.zugKarten(LESSONS).find(k=>k.ziel[0].l=='london-main'&&k.soll=='Bf4');F.Lektion=[k.ziel[0].t,k.fen]}
 {const a=Kt.auf(Kt.index(J('linien.json')),'london-h'),p=Kt.eigenPly(a,5);F.Kofferpacken=[a.L.f['5'].w,a.fen[p+1]]}
 F.Sparring=[Bm.hinweise(B,'1',{plan:true})[0].text,P.get('1').fen];
 {const m=Bm.musterKarte(B,B.muster[0]);F.Musterkarten=[m.x,m.fen]}
 const c=J('widerlegung-wert.json').faelle[0],W=await Wl.widerlegung(c.fen,c.falsch,async f=>c.werte[Wl.epd(f)]?.map(([cp,depth,...pv])=>({cp,depth,pv}))??null);
 F.Fehlerkarte=[de(Wl.FEST.partie.replace('{zug}',c.falsch)),c.fen];F['Taktik-Folge']=[de(W.schritte[1].satz),W.schritte[1].fen];
 {const H=J('human.json'),k='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',q=H[k][1][0];F.Partieblick=[`${Math.round(q[1]*100)} % spielen ${de(q[0])}, gezählt in ${H[k][0].toLocaleString('de')} Partien.`,k+' 0 1']}
 {const a=J('blickschule.json').a[0],G=Bs.folge(a,J('blickschule-wert.json').w[a.id]);F.Blickschule=[G.bilder[1].saetze[1].t,G.bilder[1].fen]}
 {const e=Bg.eintrag(Bg.begleiter(B,J('begleiter.json')),['d4','d5','Bf4','c5']);F.Begleiter=[e.plaene[0].t,e.fen]}
 return F};
test('ZG.3 je Übungsform: echter Text zeigt etwas, jeder Zug regelgerecht, jeder Pfeil stimmt; Tipp ohne Zug der Seite am Zug',async()=>{
 const F=await formen();assert.deepEqual(Object.keys(F),['Lektion','Kofferpacken','Sparring','Musterkarten','Fehlerkarte','Taktik-Folge','Partieblick','Blickschule','Begleiter']);
 for(const [n,[t,fen]] of Object.entries(F)){const seite=new Chess(fen).turn(),r=vorfuehrung(t,{fen,seite});
  assert.ok(r.bilder.length,n+': Vorführung');assert.ok(r.bilder.some(b=>b.zug||b.felder.length||b.figuren.length||b.pfeile.length),n+': zeigt etwas');
  for(const R of r.schritte){for(const z of R.zuege){const m=new Chess(z.fenVor).move(z.san);assert.equal(m.after,z.fenNach,n+' '+z.san)}
   for(const p of R.pfeile){const pos=p.z?R.zuege[p.z-1].fenNach:R.fen;assert.ok(beziehung(pos,p.von,p.nach,p.art),`${n}: ${p.von}-${p.nach} ${p.art}`)}}
  const v=vorfuehrung(t,{fen,seite,eingabe:{fen,seite}});
  for(const R of v.schritte.length?verdeckt(v.schritte,fen,seite):[])for(const z of R.zuege)assert.ok(!(z.fenVor.split(' ').slice(0,4).join()==fen.split(' ').slice(0,4).join()&&z.fenVor.split(' ')[1]==seite),n+': Tipp verrät '+z.san);
  assert.ok(v.bilder.length<=r.bilder.length,n)}});

// Befund zg-tipp/zg-sicht: die neueste Blase und der laufende Satz stehen ganz im Bild, auch nach späteren Höhenänderungen;
// Entscheidung zg-q1: Was Brett oder Stimme gerade zeigt, geht vor; läuft nichts mehr, gilt BE.8 (nach einem Zug höchstens bis zur
// ersten neuen Blase). zgRoll aus app.js mit einem Ersatz für #talk.
test('Sichtbarkeit: neueste Blase und laufender Satz ganz im Bild; BE.8, sobald nichts mehr läuft (zg-q1)',()=>{
 const a=app.indexOf('let zgSicht=null;function zgRoll('),code=app.slice(a,app.indexOf('\nif(typeof ResizeObserver',a));
 const lauf=(ank=null,zgL=null,zgTon=0)=>{const k={clientHeight:300,scrollTop:90},el=(offsetTop,offsetHeight,offsetParent=k)=>({offsetTop,offsetHeight,offsetParent,isConnected:true,closest:s=>s=='#talk'?k:null});
  return {k,el,roll:new Function('$','ank','zgL','zgTon',code+'\nreturn zgRoll')(s=>s=='#talk'?k:null,ank,zgL,zgTon)}};
 let {k,el,roll}=lauf();roll(el(100,60));assert.equal(k.scrollTop,90,'passt schon: Position bleibt');
 roll(el(500,80));assert.equal(k.scrollTop,288,'unten abgeschnitten: Ende samt Rand sichtbar');
 roll(el(500,400));assert.equal(k.scrollTop,492,'höher als der Bereich: der Anfang steht oben');
 roll(el(40,40));assert.equal(k.scrollTop,32,'oben abgeschnitten: hochrollen');
 // laufender Satz in einer Blase: Lage über offsetParent bis #talk aufaddiert
 const p=el(500,120);roll(el(70,30,p));assert.equal(k.scrollTop,308,'Satz 570–600 ganz sichtbar');
 // ohne Argument (Höhenänderung): wieder das zuletzt gezeigte; kleiner gewordener Bereich rollt nach
 k.clientHeight=200;roll();assert.equal(k.scrollTop,408);
 // nicht in #talk (Aufgabenkasten), getrennt oder Bereich unsichtbar: nichts tun
 roll({...el(900,50),closest:()=>null});assert.equal(k.scrollTop,408);roll({...el(900,50),isConnected:false});assert.equal(k.scrollTop,408);
 k.clientHeight=0;roll(el(900,50));assert.equal(k.scrollTop,408);
 // ZG.10: ein Satz im Aufgabenkasten ersetzt das Ziel nicht – das bisherige rollt weiter, auch bei späteren Höhenänderungen
 k.clientHeight=200;roll({...el(70,30,p),closest:()=>null});assert.equal(k.scrollTop,758,'Kasten-Satz: bisheriges Ziel rollt');
 k.clientHeight=150;roll();assert.equal(k.scrollTop,808,'danach ohne Argument weiter das Ziel in #talk');
 // BE.8: Anker nach einem Zug – nie weiter als bis zu ihm
 ({k,el,roll}=lauf({isConnected:true,offsetTop:210}));roll(el(500,80));assert.equal(k.scrollTop,200,'höchstens bis zur ersten neuen Blase');
 // zg-q1: läuft eine Vorführung oder spricht die Stimme, ist der laufende Satz ganz sichtbar, auch über den Anker hinaus
 const A={isConnected:true,offsetTop:210};({k,el,roll}=lauf(A,{}));roll(el(500,80));assert.equal(k.scrollTop,288,'Vorführung: Satz ganz sichtbar');
 ({k,el,roll}=lauf(A,null,1));roll(el(500,80));assert.equal(k.scrollTop,288,'Stimme: Satz ganz sichtbar');
 ({k,el,roll}=lauf({isConnected:false,offsetTop:210}));roll(el(500,80));assert.equal(k.scrollTop,288,'Anker entfernt: alte Regel');
 // nach dem Ende rollt app.js erneut: Vorführung (ende) und Stimme (V.quiet, nur der letzte Aufruf setzt zurück)
 assert.match(app,/weck\(\);zgMeld\(\);zgRoll\(\$\('#talk'\)\.lastElementChild\)\};/,'Ende der Vorführung: zur neuesten Blase');
 assert.match(app,/if\(ton\)\{V\.talk\(v\);const n=\+\+zgTon;V\.quiet\(\)\.then\(\(\)=>\{if\(n==zgTon\)\{zgTon=0;zgRoll\(\)\}\}\)\}/,'Stimme verstummt: erneut rollen');
 // Einbau: nach jeder Blase (nach dem Knopf „Zeig es mir“), je Satz der Vorführung und bei jeder Höhenänderung von #talk
 const say=app.slice(app.indexOf('function say('),app.indexOf('return p}',app.indexOf('function say('))+9);
 assert.ok(say.indexOf('zgRoll(p)')>say.indexOf('zgText('),'erst der Knopf, dann rollen');
 assert.match(app,/x\.classList\.toggle\('an',j==b\.satz\)\);zgRoll\(sp\[b\.satz\]\)/);
 assert.match(app,/new ResizeObserver\(\(\)=>zgRoll\(\)\)\.observe\(\$\('#talk'\)\)/)});

// Befund zg-tipp, Ursache: say() reiht die Vorführung ein (VQ), input() setzt B.can gleich danach – die wartende Vorführung startete
// trotzdem und sperrte das Brett, der erste Tipp ging verloren. Von selbst startet sie nur, wenn die Bedingungen beim Start noch gelten.
test('Vorführung von selbst: startet nicht, wenn vor ihrem Start ein Zug erwartet wird oder das Brett sich ändert',async()=>{
 const a=app.indexOf('let VF=null'),code=app.slice(a,app.indexOf('\n// Antippen: Satz',a));
 const lauf=()=>{const B={game:{fen:()=>B.f},f:'X',_can:null,gezeigt:[],zeig(b){if(b)B.gezeigt.push(b)}},$=s=>({hidden:true});
  const f=new Function('$','B','S','V','Zg','ank',code+'\nreturn {vorZeig}')($,B,{zv:'auto'},{quiet:async()=>{}},{},null);
  const d={t:'Der Springer c6 hält e5.',fen:'X',brett:'X'},P=[{satz:0,ms:1}];return {B,go:o=>f.vorZeig(d,{P,auto:true,...o})}};
 let {B,go}=lauf();await go();assert.equal(B.gezeigt.length,1,'ohne Änderung läuft sie');
 ({B,go}=lauf());let r=go();B._can='w';await r;assert.equal(B.gezeigt.length,0,'input() direkt nach say(): keine Vorführung');
 ({B,go}=lauf());r=go();B.f='Y';await r;assert.equal(B.gezeigt.length,0,'neuer Stand direkt nach say(): keine Vorführung');
 ({B,go}=lauf());r=go();B.pf=[['g1','f3']];await r;assert.equal(B.gezeigt.length,0,'eigene Pfeile der Übung: keine Vorführung');
 // auf Tippen (auto nicht gesetzt) läuft sie auch bei ausstehendem Zug – dann ohne verratende Züge (verdeckt)
 ({B,go}=lauf());r=go({auto:false});B._can='w';await r;assert.equal(B.gezeigt.length,1)});

// ZG.10: Fragen und Tipps zeigen, was sie nennen, auch während ein Zug aussteht – aber nur reine Marken in der echten Stellung.
// Die Bilder werden beim Start mit der ausstehenden Eingabe neu berechnet (verdeckt): ein Lösungszug fällt heraus, Marken bleiben.
// Der erste Tipp aufs Brett beendet sie und zählt als Eingabe (tests/zeigen-ablauf.test.mjs).
test('ZG.10 Vorführung von selbst bei ausstehendem Zug: nur reine Marken, Züge nie',async()=>{
 const Zg=await import('../zeigen.js'),a=app.indexOf('let VF=null'),code=app.slice(a,app.indexOf('\n// Antippen: Satz',a));
 const lauf=(t,f=IT)=>{const B={game:{fen:()=>B.f},f,side:'w',_can:null,gezeigt:[],zeig(b){if(b)B.gezeigt.push(b)}},$=s=>({hidden:true});
  const g=new Function('$','B','S','V','Zg','ank',code+'\nreturn {vorZeig,zgFrei}')($,B,{zv:'auto'},{quiet:async()=>{}},Zg,null);
  const d={t,fen:f,brett:f,seite:'w',last:null},P=Zg.vorfuehrung(t,d).bilder;return {B,P,g,go:()=>g.vorZeig(d,{P,auto:true})}};
 let {B,P,go}=lauf('Der Springer c6 greift e5 an.');assert.ok(P.length&&Zg.nurMarken(P,IT));let r=go();B._can='w';await r;
 assert.equal(B.gezeigt.length,P.length,'Marken erscheinen trotz ausstehendem Zug');assert.deepEqual(B.gezeigt[0].figuren,['c6']);
 // ein Lösungszug der Seite am Zug fällt beim Start heraus, was bleibt, sind Marken
 ({B,P,go}=lauf('Der Springer f3 greift e5 an. Spiel Lc4.'));assert.ok(P.some(b=>b.zug),'beim Erscheinen noch mit Zug');r=go();B._can='w';await r;
 assert.ok(B.gezeigt.length&&B.gezeigt.every(b=>b.zug==null&&b.fen==IT),'Marken ja, kein Zug');assert.deepEqual(B.gezeigt[0].figuren,['f3']);
 ({B,go}=lauf('Spiel Lc4 und greif f7 an.'));r=go();B._can='w';await r;assert.equal(B.gezeigt.length,0,'bleibt nach dem Verdecken nichts, nichts');
 // ein Zug des Gegners (Drohung) bleibt beim Verdecken stehen und ist kein reines Markenbild: dann nichts von selbst
 ({B,P,go}=lauf('Schwarz droht ...Sd4.'));assert.ok(P.some(b=>b.zug));r=go();B._can='w';await r;assert.equal(B.gezeigt.length,0,'Züge nie bei ausstehendem Zug');
 ({B,go}=lauf('Schwarz droht ...Sd4.'));await go();assert.equal(B.gezeigt.length,2,'ohne ausstehenden Zug wie bisher mit Zug');
 // Uhr, eigene Zeichen, anderer Stand bleiben Sperren
 ({B,go}=lauf('Der Springer c6 greift e5 an.'));r=go();B._can='w';B.f=START;await r;assert.equal(B.gezeigt.length,0);
 assert.ok(!Zg.nurMarken([],IT));assert.ok(!Zg.nurMarken(lauf('Der Springer c6 greift e5 an.').P,START))});

// ZG.10 (Browser, Lektion Evans-Gambit): die Frage im Aufgabenkasten zeigte ihre Marken nie von selbst (auto war dort aus). Jetzt
// läuft der Kasten mit auto 'k': nur wenn beim Start ein Zug aussteht und nur reine Marken bleiben; ohne ausstehenden Zug nichts.
test('ZG.10 Aufgabenkasten: Frage zeigt Marken von selbst, nur bei ausstehendem Zug',async()=>{
 assert.match(app,/zgText\(tk\?\$\('#task'\):p,t,fen,\{ton,v,ziel,auto:zgSpr!==alive&&!\/\\bstat\\b\/\.test\(c\)&&\(tk\?'k':true\)\}\)/);
 assert.match(app,/if\(auto&&!zgFrei\(d,P\)\)return;if\(auto=='k'&&!B\._can\)return;/);
 const Zg=await import('../zeigen.js'),a=app.indexOf('let VF=null'),code=app.slice(a,app.indexOf('\n// Antippen: Satz',a));
 const lauf=t=>{const B={game:{fen:()=>B.f},f:IT,side:'w',_can:null,gezeigt:[],zeig(b){if(b)B.gezeigt.push(b)}},$=s=>({hidden:true});
  const g=new Function('$','B','S','V','Zg','ank',code+'\nreturn {vorZeig}')($,B,{zv:'auto'},{quiet:async()=>{}},Zg,null);
  const d={t,fen:IT,brett:IT,seite:'w',last:null};return {B,go:()=>g.vorZeig(d,{P:Zg.vorfuehrung(t,d).bilder,auto:'k'})}};
 let {B,go}=lauf('Welche Figur greift e5 an?');let r=go();B._can='w';await r;assert.ok(B.gezeigt.length,'Zug steht aus: Marken laufen');
 assert.ok(B.gezeigt.every(b=>b.zug==null&&b.fen==IT));
 ({B,go}=lauf('Welche Figur greift e5 an?'));await go();assert.equal(B.gezeigt.length,0,'kein Zug steht aus: Kasten bleibt still');
 ({B,go}=lauf('Schwarz droht ...Sd4. Was tust du?'));r=go();B._can='w';await r;assert.equal(B.gezeigt.length,0,'bleibt ein Zug, nichts von selbst')});

test('ZG.10 Tipp-Verdrahtung: nach falschem Zug erst nach der Widerlegung in der echten Stellung, „Ausführlich“ behält das Ziel',()=>{
 const um=app.slice(app.indexOf('async function userMove('),app.indexOf('// Fehlzug: rotes Feld'));
 // vor wrongShow stünde das Brett noch auf der Stellung nach dem Fehlzug: falscher Bezug, und die Widerlegung bräche die Vorführung ab
 assert.doesNotMatch(um.slice(0,um.indexOf('await wrongShow(')),/say\(x\.h\)/);
 assert.match(um,/await wrongShow\(m,ms,\{fen,last:[^\n]*?\}\);alive\(\);if\(!w&&x\.h\)say\(x\.h,'',x\.h,\{ziel:x\.m\}\)\}\}/);
 // jede Ausgabe des Tipps bekommt den gesuchten Zug, wie zeigen-abdeckung ihn misst
 for(const m of um.matchAll(/say\(x\.h\b[^;]*/g))assert.match(m[0],/ziel:x\.m/,m[0]);
 assert.match(app,/function zgAusf\(p,t,c,v,fen,ziel\)\{/);assert.match(app,/say\(t,c,v,\{fen,voll:true,ziel\}\)/);assert.match(app,/if\(kz\)zgAusf\(p,t0,c,v0,fen,ziel\);/)});

test('ZG.5 Plan-Satz der Zugkarte: Stellung nach Lektionszug und erster Antwort (plan.f[0]), die Schicht spielt den Plan',async()=>{
 const {kat,Ln,LESSONS}=await import('./lernen-daten.mjs'),{de,gain}=await import('../explain.js');
 const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),code=a.slice(a.indexOf('async function zugKarte('),a.indexOf('\n// Sicher oder Falle?'));
 const WJ=JSON.parse(fs.readFileSync(new URL('../warum.json',import.meta.url),'utf8'));
 const ks=kat.nach.zug.filter(k=>WJ.e[k.id]?.plan?.s).slice(0,6);assert.ok(ks.length>=3,'Zugkarten mit Plan-Satz');let gezeigt=0;
 for(const k of ks){const log=[],e=WJ.e[k.id],q=[k.soll];
  const f=new Function('B','pause','tick','ask','say','acts','input','alive','de','wrongShow','Chess','Ln','D','LESSONS','performance','analyse','gain','sonst','widerlegt',code+'\nreturn zugKarte')(
   {set(){},hint(){},arrows(){}},async()=>{},()=>{},()=>{},(t,c,v,o)=>log.push([t,o]),()=>{},async()=>({m:new Chess(k.fen).move(q.shift())}),()=>{},de,async()=>{},
   Chess,Ln,{book:{},warum:WJ},LESSONS,performance,async()=>[],gain,x=>()=>x,async()=>{});
  await f(k);const p=log.find(x=>x[0]==de(e.plan.s));assert.ok(p,'Plan-Satz gesagt: '+k.id);
  const c=new Chess(k.fen);c.move(k.soll);if(e.plan.f?.[0])c.move(e.plan.f[0]);assert.equal(p[1]?.fen,c.fen(),'Stellung nach plan.f[0]: '+k.id);
  if(schritte(p[0],p[1].fen,{seite:k.seite}).some(s=>s.zuege.length))gezeigt++}
 assert.ok(gezeigt>=ks.length/2,`Plan-Züge spielbar (${gezeigt}/${ks.length})`)});
