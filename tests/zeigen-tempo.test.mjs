// ZG.8: Tempo und Vorspulen – Zurück, Pause, Vor, „Überspringen“, Tempo 1×/1,5×/2× in allen geführten Abläufen.
// Die Steuerung sitzt an einer Stelle (pause()/still() in app.js, Vorführung aus say()); jeder geführte Ablauf wartet nur über sie.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Zg from '../zeigen.js';
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const teil=(von,bis)=>{const a=app.indexOf(von);assert.ok(a>=0,von);return app.slice(a,app.indexOf(bis,a))};

test('ZG.8 Tempo: 1× → 1,5× → 2× → 1×, alte Werte gehen in die Reihe über; die Einstellung bietet genau diese drei',()=>{
 assert.deepEqual(Zg.TEMPI,[1,1.5,2]);
 assert.deepEqual([1,1.5,2,undefined,.8,1.25,1.4,3].map(Zg.naechstesTempo),[1.5,2,1,1.5,1.5,1.5,2,1]);
 assert.match(app,/const vo=\(\)=>\{V\.opt\.on=S\.voice;S\.rate=Zg\.TEMPI\.reduce\(/,'gespeicherte alte Werte beim Laden auf die Reihe gerundet');
 assert.match(app,/TEMPO=Zg\.TEMPI\.map\(r=>\[String\(r\)\.replace\('\.',','\)\+'×',r\]\)/);
 // dieselbe Abspielrate für die Stimme (voice.js unverändert, setRate) – der Schalter speichert und setzt sie über vo()
 assert.match(app,/function zgTempo\(\)\{S\.rate=Zg\.naechstesTempo\(S\.rate\);save\(\);vo\(\);zgMeld\(\)\}/);assert.match(app,/V\.setRate\(S\.rate\)/)});

test('ZG.8 Schritte: Vor zum nächsten Satz, Zurück zum Anfang des Satzes bzw. zum vorigen (Pflichtfall)',()=>{
 const PF='r2q1rk1/1p3ppp/p1nbpn2/1B1p1b2/P2P4/2P2NB1/1P1N1PPP/R2QK2R w KQ - 0 11';
 const T='Der Springer c6 hält e5 und d4. Nimmt der Läufer ihn, wird e5 ein guter Platz für deinen Springer. Nach 10...a6 tauschst du erst auf d6 (11.Lxd6 Dxd6) und ziehst den Läufer nach e2 zurück.';
 const P=Zg.ablauf(Zg.schritte(T,PF,{seite:'w'}));assert.deepEqual(P.map(b=>b.satz),[0,1,1,2,2,2,2]);
 assert.deepEqual([0,1,2,3,5,6].map(k=>Zg.sprung(P,k,1)),[1,3,3,7,7,7],'Vor; 7 = zu Ende');
 assert.deepEqual([0,1,2,3,5,6].map(k=>Zg.sprung(P,k,-1)),[0,0,1,1,3,3],'Zurück');
 assert.equal(Zg.sprung([{satz:0}],0,1),1)});

// Steuerung aus app.js mit Ersatz für Brett, Stimme und Uhr: Zeiten werden nur auf Abruf abgelaufen (tick), Zeit 0 sofort
function lauf({rate=1,talk=null,ank=null}={}){
 const code=teil('let VF=null','\n// Antippen: Satz')+teil('async function pause(','\n')+'\n'+teil('async function still(','\n')+'\n'+teil('async function zgStill(','\n//')+'\n'
  +teil('let pend;function input(','\n')+'\n'+teil('function zgSchritt(','let zgZu;');
 const uhr=[],T={set:(f,ms)=>{const x={f,ms,an:true};if(ms===0)queueMicrotask(()=>x.an&&f());else uhr.push(x);return x},clear:x=>{if(x)x.an=false}};
 const B={game:{fen:()=>'X'},_can:null,bilder:[],zeig(b){B.bilder.push(b&&b.n)},arrows(p){B.pf=p},set can(v){B._can=v;if(v)B.onwarte?.()}},V={hush(){V.still++;V.spricht=false;V.r?.()},still:0,spricht:false,quiet:()=>V.spricht?new Promise(r=>V.r=r):Promise.resolve(),talk(){}};
 const S={zv:'auto',rate},log=[];
 const f=new Function('$','B','S','V','Zg','ank','hush','setTimeout','clearTimeout','save','vo',
  'let alive=()=>true;'+code+'\nreturn {neu:()=>{alive=()=>true},satz:d=>{zgD=d},frei:zgFrei,pause,still,input,vorZeig,vfAus,zgSkip,zgPause,zgSchritt,zgTempo,zust:()=>({zgP,zgSpr,zgN,zgL})}')(
  s=>talk&&s=='#talk'?talk:{hidden:true},B,S,V,Zg,ank,()=>{V.hush();f.vfAus()},T.set,T.clear,()=>log.push('save'),()=>log.push('vo'));
 return {f,B,V,S,uhr,log,tick:()=>{const l=uhr.splice(0);for(const x of l)if(x.an)x.f()}}}
const ruhe=()=>new Promise(r=>setImmediate(r));
const fertig=async p=>{let ok=false;p.then(()=>ok=true);for(let i=0;i<5;i++)await ruhe();return ok};

test('ZG.8 Tempo teilt Wartezeiten und Bilder der Vorführung',async()=>{
 const {f,uhr}=lauf({rate:2});f.pause(1000);await ruhe();assert.ok(uhr.some(x=>x.ms==500),'pause(1000) bei 2×');
 const u=lauf({rate:1.5});u.f.vorZeig({t:'',brett:'X'},{P:[{satz:0,ms:1200,n:0}]});await ruhe();assert.ok(u.uhr.some(x=>x.ms==800),'Bild 1200 ms bei 1,5×')});

test('ZG.8 Überspringen: Wartezeiten und Vorführung enden sofort, der Ablauf geht zum nächsten Schritt, der Stand bleibt',async()=>{
 const {f,B,V}=lauf(),st={schritt:0,stand:'r1b'};V.spricht=true;
 const P=[0,1,2].map(n=>({satz:n,ms:5000,n}));f.vorZeig({t:'',brett:'X'},{P,ton:true});
 const ablauf=(async()=>{await f.pause(60000);st.schritt++;await f.pause(60000);st.schritt++;await f.still(60000);st.schritt++})();
 await ruhe();assert.equal(st.schritt,0);assert.deepEqual(B.bilder,[0],'Vorführung läuft, Ablauf wartet');
 f.zgSkip();assert.equal(await fertig(ablauf),true,'Ablauf läuft ohne Warten bis zum nächsten Schritt');
 assert.equal(st.schritt,3);assert.equal(st.stand,'r1b');assert.equal(B.bilder.at(-1),null,'echte Stellung wieder gezeigt');assert.ok(V.still>0,'Stimme verstummt');
 assert.equal(f.zust().zgL,null);
 // erst der nächste Schritt des Lernenden (input) beendet das Überspringen
 f.input('w');assert.equal(f.zust().zgSpr,null);assert.equal(await fertig(f.pause(60000)),false,'danach wird wieder gewartet');
 // auch ein Ablauf, der ohne input() auf einen Zug wartet (Blickschule: B.can direkt), beendet es (board.js: onwarte)
 f.zgSkip();assert.equal(await fertig(f.pause(60000)),true);B.can='w';assert.equal(await fertig(f.pause(60000)),false)});

test('ZG.8 Überspringen gilt nur in derselben Übung; Pause hält Ablauf und Vorführung an',async()=>{
 const L=lauf();L.f.zgSkip();assert.equal(await fertig(L.f.pause(60000)),true);L.f.neu();assert.equal(await fertig(L.f.pause(60000)),false,'neue Übung (start): wieder warten');
 // Pause: pause() endet nicht, bis wieder Weiter; die Vorführung bleibt auf ihrem Bild
 const {f,B,tick}=lauf();f.vorZeig({t:'',brett:'X'},{P:[0,1].map(n=>({satz:n,ms:10,n}))});await ruhe();
 f.zgPause();assert.equal(f.zust().zgP,true);const p=f.pause(10);tick();tick();assert.equal(await fertig(p),false,'angehalten');
 assert.deepEqual(B.bilder.filter(x=>x!=null),[0,0],'kein Weiterschalten während der Pause');
 f.zgPause();await ruhe();tick();await ruhe();assert.deepEqual(B.bilder.filter(x=>x!=null),[0,0,0,1],'weiter (Bild 0 bleibt, dann 1)');assert.equal(await fertig(p),false,'pause() wartet auf die Vorführung');
 tick();assert.equal(await fertig(p),true);assert.equal(B.bilder.at(-1),null)});

test('ZG.8 Zurück und Vor springen satzweise in der laufenden Vorführung, ohne Vorführung beendet Vor die Wartezeit',async()=>{
 const {f,B}=lauf();f.vorZeig({t:'',brett:'X'},{P:[[0,0],[1,1],[1,2],[2,3]].map(([satz,n])=>({satz,ms:5000,n}))});await ruhe();
 f.zgSchritt(1);await ruhe();f.zgSchritt(1);await ruhe();f.zgSchritt(-1);await ruhe();f.zgSchritt(-1);await ruhe();
 assert.deepEqual(B.bilder,[0,1,3,1,0]);f.zgSchritt(1);f.zgSchritt(1);f.zgSchritt(1);await ruhe();assert.equal(B.bilder.at(-1),null,'Vor am Ende beendet sie');
 const p=f.pause(60000);await ruhe();f.zgSchritt(1);assert.equal(await fertig(p),true)});

// Je geführtem Ablauf: er wartet nur über pause/still (oder auf den Lernenden), nie mit eigener Uhr – so wirken Überspringen, Pause
// und Tempo überall. Module mit eigenem Ablauf (Sparring und Musterkarten in baum.js, Kette, Coach-Partie) bekommen pause aus app.js.
test('ZG.8 alle geführten Abläufe warten über die zentrale Steuerung',()=>{
 const fn=n=>{const m=new RegExp(`(?:async )?function ${n}\\([^]*?\\n(?=(?:async )?function |const |let |//)`).exec(app);assert.ok(m,n);return m[0]};
 const A={Lektion:'lesson','Zeig mir':'zeigMir',Kofferpacken:'koffer',Fehlerkarte:'mistake','Taktik-Folge':'folgeZeig',Widerlegung:'wrongShow',
  Taktik:'puzzle','Blickschule zuschauen':'bsZuschauen','Blickschule geführt':'bsGefuehrt','Blickschule Aufgabe':'bsAuf'};
 for(const [k,n] of Object.entries(A)){const b=fn(n);assert.doesNotMatch(b,/[^\w.]wait\(|setTimeout\(/,k);assert.match(b,/\b(pause|still|show|choose|input|folgeZeig|wrongShow)\(/,k)}
 for(const c of ['ctxK','ctxB'])assert.match(teil(`const ${c}=`,'\n'),/,pause,/,c);
 for(const m of ['baum.js','kette.js'])assert.doesNotMatch(fs.readFileSync(new URL('../'+m,import.meta.url),'utf8'),/[^\w.]wait\(|setTimeout\(\(\)=>res/,m);
 // die Steuerung selbst ändert nichts an Stand oder Wertung: kein Speichern, kein Brettstand, keine Wertung
 for(const n of ['zgSkip','zgPause','zgSchritt']){const b=teil(`function ${n}(`,'\n');assert.doesNotMatch(b,/save\(|B\.set\(|S\.\w+=|wert\(|done\(/,n)}
 assert.match(app,/function acts\(l\)\{if\(l\.some\(Boolean\)\)zgSpr=null;/);assert.match(app,/function input\(side\)\{ank=null;zgSpr=null;/);
 assert.match(app,/V\.hush\(\);vfAus\(\);zgP=false;zgWeck\(\);/,'neue Übung: keine Pause mehr')});

// Befund co (CO.9 f) und zg-q1: Die Vorführung einer älteren Blase rollt zu ihrem Satz; an ihrem Ende steht wieder die neueste Blase
// im Bild (sonst blieb der letzte Satz unter den Knöpfen). Mit Anker (BE.8) höchstens bis zu ihm.
test('Sichtbarkeit: nach der Vorführung einer älteren Blase wieder die neueste im Bild, BE.8 bleibt',async()=>{
 const run=async ank=>{const k={clientHeight:200,scrollTop:368},blase=(offsetTop)=>({offsetTop,offsetHeight:60,offsetParent:k,isConnected:true,closest:s=>s=='#talk'?k:null});
  const alt=blase(12),neu=blase(500);k.lastElementChild=neu;if(ank)ank=alt;
  const satz={offsetTop:0,offsetHeight:30,offsetParent:alt,isConnected:true,closest:s=>s=='#talk'?k:null,classList:{toggle(){},remove(){}}};
  const {f,tick}=lauf({talk:k,ank});f.vorZeig({t:'',brett:'X'},{sp:[satz],P:[{satz:0,ms:10,n:0}]});await ruhe();
  const waehrend=k.scrollTop;tick();await ruhe();return [waehrend,k.scrollTop]};
 assert.deepEqual(await run(false),[4,368],'während: der vorgeführte Satz; danach: die neueste Blase ganz');
 assert.deepEqual(await run(true),[4,2],'mit Anker: danach höchstens bis zur ersten neuen Blase')});

// ZG.5: Folgen aus Daten (folgeZeig: Widerlegung, Taktik-Folge, Wege) laufen über die Vorführung. Der Satz zum Zug erscheint über say();
// still(ms,p) wartet, bis die Schicht ihn vorgeführt hat, wenn sie dabei genau diesen Zug spielt; sonst zeigt das Brett den Pfeil wie bisher.
const S0=new Chess().fen(),E4=(()=>{const c=new Chess();c.move('e4');return c.fen()})(),D4=(()=>{const c=new Chess();c.move('d4');return c.fen()})();
test('ZG.5 spieltZug: der Ablauf spielt genau diesen Zug aus dieser Stellung',()=>{
 const P=Zg.vorfuehrung('1.e4 besetzt das Zentrum.',{fen:S0}).bilder;
 assert.equal(Zg.spieltZug(P,S0,'e2','e4'),true);assert.equal(Zg.spieltZug(P,S0,'d2','d4'),false);assert.equal(Zg.spieltZug(P,S0,'e2','e5'),false,'kein regelgerechter Zug');
 assert.equal(Zg.spieltZug(Zg.vorfuehrung('Das Zentrum ist wichtig.',{fen:S0}).bilder,S0,'e2','e4'),false)});

test('ZG.5 still(ms,p): wartet auf die Vorführung des Satzes zum Zug, sonst Pfeil wie bisher',async()=>{
 const zug={satz:0,fen:E4,last:{from:'e2',to:'e4'},zug:'e4',ms:1200,n:1};
 // Schicht spielt den Zug: kein eigener Pfeil, die Folge geht erst nach dem letzten Bild weiter
 let {f,B,tick}=lauf();B.game.fen=()=>S0;let d={t:'e4.',brett:S0};f.satz(d);f.vorZeig(d,{P:[{satz:0,fen:S0,zug:null,ms:900,n:0},zug]});
 let w=f.still(700,[['e2','e4']]);await ruhe();assert.deepEqual(B.bilder,[0]);assert.equal(await fertig(w),false,'wartet auf die Vorführung');
 tick();await ruhe();tick();assert.equal(await fertig(w),true);assert.deepEqual(B.bilder,[0,1,null],'Zug vorgeführt, danach echte Stellung');assert.equal(B.pf,undefined,'kein zweiter Pfeil');
 // Satz ohne Vorführung (nur auf Tippen, kein lesbarer Zug): Pfeil, dann ms warten
 ({f,B,tick}=lauf());B.game.fen=()=>S0;f.satz(null);w=f.still(700,[['e2','e4','red']]);await ruhe();assert.deepEqual(B.pf,[['e2','e4','red']]);
 assert.equal(await fertig(w),false);tick();assert.equal(await fertig(w),true);
 // Vorführung spielt einen anderen Zug oder gehört zu einem anderen Satz: Pfeil wie bisher
 for(const [P,eigen] of [[[{...zug,fen:D4,last:{from:'d2',to:'d4'},zug:'d4'}],true],[[zug],false]]){({f,B,tick}=lauf());B.game.fen=()=>S0;d={t:'x',brett:S0};
  f.satz(eigen?d:{t:'y',brett:S0});f.vorZeig(d,{P});w=f.still(700,[['e2','e4']]);await ruhe();tick();await ruhe();assert.deepEqual(B.pf,[['e2','e4']]);tick();assert.equal(await fertig(w),true)}
 assert.match(app,/B\.arrows\(\[\]\);ank=0;say\(`\$\{wer\(s\.fen,ich\)\} \$\{de\(Wl\.zeigSatz\(s\)\)\}`,''\);await still\(700,p\);B\.set\(z\.after,\{last:z\}\)/,'folgeZeig: Satz zum Zug über say, der Pfeil des vorigen Schritts ist weg');
 // sonst gehörte das Brett der Übung (zgEigen) und ab dem zweiten Schritt liefe nichts von selbst
 ({f,B}=lauf());B.game.fen=()=>S0;const P1=[{satz:0,fen:S0,zug:null},zug];B.pf=[['e2','e4']];assert.equal(f.frei({brett:S0},P1),false);B.pf=[];assert.equal(f.frei({brett:S0},P1),true);
 assert.doesNotMatch(teil('async function folgeZeig(','\n// BE.19'),/B\.arrows\(p\);ank=0;say/)});

test('ZG.5 Widerlegung aus den Daten: der Satz zum Zug führt den Zug selbst vor (Pflichtfall), Bauernzug ohne Figur bleibt Pfeil',async()=>{
 const Wl=await import('../widerlegung.js'),{de}=await import('../explain.js'),{KARTE}=await import('../saetze.js'),{FAELLE}=await import('./widerlegung-faelle.mjs'),F=FAELLE.pflicht;
 const W=await Wl.folge(F.fen,fen=>(F.werte[Wl.epd(fen)]||[]).map(([cp,,...pv])=>({cp,pv})));
 const r=W.schritte.map(s=>Zg.spieltZug(Zg.vorfuehrung(`${KARTE.gegner} ${de(Wl.zeigSatz(s))}`,{fen:s.fen}).bilder,s.fen,s.uci.slice(0,2),s.uci.slice(2,4)));
 assert.ok(r.length>=4,String(r.length));assert.equal(r.filter(Boolean).length,r.length-1,r.join());assert.equal(W.schritte[r.indexOf(false)].uci,'h6h7')});

// ZG.5: Folgen aus einer Zeile (Verwerten, Endspiel, Chance „Stark!“) laufen wie folgeZeig über die Vorführung: je Zug ein Satz mit
// Grund (zugSatz), den die Schicht vorführt; den ersten Zug erklärt meist schon der Satz davor (zeile), dann kein zweiter Satz.
test('ZG.5 zeigZeile: je Zug ein Satz über say, still(700,p) wartet auf die Vorführung, dann der Stand nach dem Zug',async()=>{
 const Wl=await import('../widerlegung.js'),{de}=await import('../explain.js'),{KARTE}=await import('../saetze.js');
 const {zugSatz,zeile}=new Function('Wl','de',teil('function zugSatz(','\n')+'\n'+teil('function zeile(','\n//')+'\nreturn {zugSatz,zeile}')(Wl,de);
 const wer=(fen,ich)=>new Chess(fen).turn()==ich?KARTE.deinZug:KARTE.gegner;
 const F='r3k2r/ppp2ppp/2n5/3q4/3P4/2N5/PPP2PPP/R2QKB1R w KQkq - 0 1',pv=['c3d5','a8d8','f1b5','e8g8'];
 const run=async(n,o)=>{const log=[],B={set:(f,{last})=>log.push(['set',last.san]),arrows:p=>log.push(['pf',p.length])};
  await new Function('Wl','B','say','still','tick','wer','zugSatz','let ank=null;'+teil('async function zeigZeile(','\nasync function threat(')+'\nreturn zeigZeile')(
   Wl,B,(t,c)=>log.push(['say',t,c]),async(ms,p)=>log.push(['still',ms,p.flat().join('')]),()=>{},wer,zugSatz)(F,pv,n,'w',o);return log};
 assert.deepEqual(await run(3),[['still',700,'c3d5'],['set','Nxd5'],['pf',0],['say','Dein Gegner: Td8 greift den Springer auf d5 an.',''],['still',700,'a8d8'],['set','Rd8'],
  ['pf',0],['say','Dein Zug: Lb5 fesselt den Springer auf c6 an den König.',''],['still',700,'f1b5'],['set','Bb5']],'erster Zug aus dem Satz davor, dann je Zug ein Satz');
 assert.deepEqual((await run(1,{erklaert:false})).map(x=>x[0]),['pf','say','still','set'],'Satz davor nennt keinen Zug (Endspiel daneben)');
 assert.deepEqual(await run(5,{}),await run(4,{}),'höchstens so viele Züge, wie die Zeile hat');
 // die Schicht liest die Sätze: Figurenzüge spielt sie selbst (Bauernzug als nacktes Feld bleibt Pfeil, still)
 const S0=new Chess().fen(),M=['e2e4','e7e5','d1h5','b8c6','f1c4','g8f6','h5f7'];let fen=S0;const r=[];
 for(let i=0;i<M.length;i++){const z=Wl.zug(fen,M[i]);r.push(Zg.spieltZug(Zg.vorfuehrung(`${wer(fen,'w')} ${zugSatz(fen,z.san,M[i+2])}`,{fen}).bilder,fen,z.from,z.to));fen=z.after}
 assert.deepEqual(r,[false,false,true,true,true,true,true]);
 // Satz davor (Chance „Stark!“, Verwerten nach dem eigenen …Dd5, der schon auf dem Brett steht) spielt den ersten Zug aus der Stellung, in der er erscheint
 for(const t of [`Stark! ${zeile(F,pv)}`,`${de('Qd5')}. Damit gibst du den Vorteil her. ${zeile(F,pv)}`])assert.equal(Zg.spieltZug(Zg.vorfuehrung(t,{fen:F}).bilder,F,'c3','d5'),true,t);
 // Einbau: antwortZeig spielt den Zug, den sein Satz nennt, nicht noch einmal (ZG.5: still mit seinem Pfeil, dann B.set; show gibt es nicht mehr);
 // Chance stellt das Brett vor dem Satz zurück, sonst läse die Schicht ihn in der falschen Stellung
 assert.doesNotMatch(app,/[^\w.]show\(/);assert.match(teil('async function antwortZeig(','\n'),/say\(`Stärkste Antwort deines Gegners: \$\{de\(m\.san\)\}\.`\);await still\(850,\[\[m\.from,m\.to\]\]\);B\.set\(m\.after,\{last:m\}\)/);
 {const f='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';assert.equal(Zg.spieltZug(Zg.vorfuehrung(`Stärkste Antwort deines Gegners: ${de('Nf6')}.`,{fen:f}).bilder,f,'g8','f6'),true)}
 assert.match(app,/say\('','task'\);B\.set\(f\);say\(`Stark! \$\{zeile\(f,pv\)\}`,'good'\);await zeigZeile\(f,pv,6,side\);break/);
 assert.match(app,/Damit gibst du den Vorteil her\. \$\{zeile\(m\.after,r\.pv\)\}`,'trap'\);await zeigZeile\(m\.after,r\.pv,1,side\);/);
 assert.match(app,/await zeigZeile\(m\.after,r\.pv,1,side,\{erklaert:false\}\)\}await pause\(1200\)/)});
