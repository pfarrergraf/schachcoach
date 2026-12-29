// KZ.4 Lektionsablauf (kinder/lauf.js) mit gespielter Bühne: Brett, Knöpfe und Züge kommen aus dem Test. Nur erfundene Lektionen („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';
import * as L from '../kinder/lauf.js';import * as K from '../kinder/ansicht.js';import * as Ln from '../lernen.js';import * as Zu from '../zugang.js';
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
class Stop extends Error{}
const F='4k3/8/8/8/8/8/8/R3K3 w - - 0 1',T=k8=>({k8});
// Zwei Probelektionen in der Form der Schnittstelle (TASKS.md): zeigen, zusammen, allein (Zug, Felder, wählen), kleines Spiel
const L1={id:'t-1',stufe:0,thema:'turm',titel:T('Der Turm'),ziel:T('Der Turm zieht gerade.'),schritte:[
 {art:'zeig',fen:F,seite:'w',text:T('Der Turm zieht gerade.'),pfeile:[['a1','a8']],zuege:['Ra5']},
 {art:'zusammen',fen:F,seite:'w',text:T('Zieh den Turm nach a4.'),ziel:['Ra4']},
 {art:'allein',fen:F,seite:'w',text:T('Zieh den Turm neben den König.'),ziel:['Rd1'],hilfe:T('Der Turm bleibt unten.'),warum:T('Dort steht er neben dem König.')},
 {art:'allein',fen:F,seite:'w',text:T('Tipp die Felder an, bis zum König.'),aufgabe:'felder',ziel:['b1','c1','d1']},
 {art:'allein',fen:F,seite:'w',text:T('Kann der Turm schräg ziehen?'),wahl:[T('Ja'),T('Nein')],ziel:1},
 {art:'spiel',fen:F,seite:'w',text:T('Jetzt spielen wir ein bisschen.'),zuege:['Kd7','Kc6']}]};
const L2={id:'t-2',stufe:0,thema:'laeufer',titel:T('Der Läufer'),ziel:T('Der Läufer zieht schräg'),schritte:[
 {art:'zeig',fen:'4k3/8/8/8/8/8/8/2B1K3 w - - 0 1',seite:'w',text:T('Der Läufer zieht schräg.')}]};
const S={STUFEN:[{id:0,titel:T('Die Figuren'),themen:['turm','laeufer']},{id:1,titel:T('Schach'),themen:['schach']}],lektionen:s=>s===0?[L1,L2]:[]};
const STAND=fertig=>JSON.stringify({v:1,einstieg:'nein',pruefung:null,stufe:0,fertig});

// Bühne: zuege liefert die Antworten des Kindes der Reihe nach: {san} | {felder} | {wahl} | 'x' (Später weiter) | 'fertig' (im Spiel)
function buehne({st=speicher(),zuege=[],weiter=()=>1,jetzt=()=>Date.UTC(2026,11,29,9),S:S0=S}={}){
 const log={ask:[],say:[],fens:[],arrows:[],hints:[],tab:null,seite:null,satz:null,start:null};let knoepfe=[],zug=null,lebt=true;
 const B={el:{addEventListener:(t,f)=>{B.tip=f},removeEventListener:()=>{B.tip=null}},set(fen,o={}){B.fen=fen;log.fens.push(fen)},arrows:l=>log.arrows.push(l),hint:l=>log.hints.push(l),at:e=>e.sq,draw(){},can:null};
 const druecke=t=>knoepfe.find(x=>x[0]===t)[1]();
 const kind=()=>{const w=zuege.shift();assert.ok(w!==undefined,'keine Antwort mehr vorgesehen: '+log.ask.at(-1));
  if(w==='x')return druecke(L.KNOPF.spaeter);if(w==='fertig')return druecke(L.KNOPF.beenden);
  if(w.san)return zug({m:{san:w.san}});
  if(w.felder){for(const sq of w.felder)B.tip({sq,preventDefault(){}});return druecke(L.KNOPF.pruefen)}
  return knoepfe[w.wahl][1]()};
 const c={B,say:t=>log.say.push(t),ask:t=>t&&log.ask.push(t),pause:async()=>{},alive:()=>{if(!lebt)throw new Stop},tab:t=>{log.tab=t},start:(t,fn)=>{log.start=t;return fn()},
  acts:l=>{knoepfe=l.filter(Boolean);if(knoepfe.some(x=>x[0]===L.KNOPF.spaeter||x[0]===L.KNOPF.beenden))setTimeout(kind,0)},
  input:()=>new Promise(r=>{zug=r}),
  choose:async l=>{const t=l.map(x=>x[0]);if(t.includes(L.KNOPF.weiter))return weiter();return l.find(x=>x[2])?.[1]??l[0][1]}};
 const h={app:()=>c,S:S0,gruppe:'k8',st,rate:()=>1,jetzt,rng:()=>0,seite:(f,satz)=>{log.seite=f;log.satz=satz}};
 return{c,h,log,B,st}}
const ALLES=[{san:'Ra4'},{san:'Rd1'},{felder:['b1','c1','d1']},{wahl:1},{san:'Ra2'},{san:'Ra3'},'fertig'];

test('KZ.4 Lektion ohne Fehler: zeigen, zusammen, allein, Spiel; abgehakt mit Datum, ein Satz, was gelernt wurde',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({})}),b=buehne({st,zuege:[...ALLES]});
 await L.lektion(b.h);const s=K.lesen(st);assert.equal(s.fertig['t-1'],'2026-12-29');assert.equal(b.log.tab,'home');assert.equal(b.log.start,'Der Turm');
 assert.ok(b.log.say.includes('Der Turm zieht gerade.'),'Erklärung über say');
 assert.ok(!b.log.say.includes('Zieh den Turm nach a4.')&&b.log.ask.filter(t=>t==='Zieh den Turm nach a4.').length===1,'zusammen: Satz nur einmal, als Aufgabe (KZ.7)');assert.deepEqual(b.log.arrows[0],[['a1','a8']]);
 assert.ok(b.log.fens.includes('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')&&b.log.fens.some(f=>f.startsWith('4k3/8/8/R7/8/8/8/4K3')),'Zug vorgeführt');
 assert.equal(b.log.say.at(-1),L.SATZ.gelernt+' Der Turm zieht gerade.');assert.ok(b.log.ask.some(t=>t.startsWith('Jetzt spielen wir ein bisschen.\n')),'Spiel: das Ziel im Aufgabenkasten (KZ.9)');
 assert.ok(b.log.fens.some(f=>f.startsWith('8/3k4/')),'im Spiel antwortet der Gegner');
 assert.equal(Object.keys(L.kartenLesen(st).karten).length,0,'ohne Fehler keine Wiederholungskarte');
 assert.equal(K.naechster(s,S,'k8').id,'t-2','danach die nächste Lektion')});

test('KZ.4 Hilfe in Stufen: erst „noch einmal“, nach zwei Fehlversuchen Hilfe mit markierter Figur, Karte für die Wiederholung',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({})});
 const b=buehne({st,zuege:[{san:'Ra4'},{san:'Rb1'},{san:'Rc1'},{san:'Rd1'},{felder:['b1','c1','d1']},{wahl:1},'fertig']});
 await L.lektion(b.h);assert.ok(b.log.say.includes(L.SATZ.falsch)&&b.log.say.includes('Der Turm bleibt unten.'),'erster Fehlversuch: Hinweis (KZ.9)');assert.ok(b.log.say.includes(L.SATZ.hilfe+' Der Turm bleibt unten.'));
 assert.deepEqual(b.log.hints.find(x=>x.length===1&&x[0]==='a1'),['a1'],'die Figur ist markiert');
 const k=L.kartenLesen(st);assert.deepEqual(Object.keys(k.karten),['k|t-1|2']);const kt=k.karten['k|t-1|2'];assert.equal(kt.a.fen,F);assert.equal(kt.a.aufgabe,'zug');
 assert.equal(kt.f,Ln.tag(b.h.jetzt())+1,'morgen wieder');assert.equal(k.log.at(-1).f,2,'zwei Fehlversuche im Protokoll');
 assert.equal(st.getItem(Ln.KEY),null,'der Lernstand der App bleibt unberührt');assert.ok(K.lesen(st).fertig['t-1'])});

test('KZ.4 nach dem dritten Fehlversuch zeigen und am Ende noch einmal',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({})});
 const b=buehne({st,zuege:[{san:'Ra4'},{san:'Rb1'},{san:'Rc1'},{san:'Ra2'},{felder:['b1','c1','d1']},{wahl:1},'fertig',{san:'Rd1'}]});
 await L.lektion(b.h);const z=b.log.say.find(t=>t.startsWith(L.SATZ.zeigen));assert.equal(z,L.SATZ.zeigen+' Dort steht er neben dem König.');
 assert.ok(b.log.arrows.some(a=>a.length===1&&a[0][0]==='a1'&&a[0][1]==='d1'),'Lösung als Pfeil');assert.ok(b.log.say.includes(L.SATZ.gleich));
 assert.equal(b.log.ask.filter(t=>t==='Zieh den Turm neben den König.').length,4,'drei Versuche, dann noch einmal am Ende');
 const kt=L.kartenLesen(st).karten['k|t-1|2'];assert.equal(kt.f,Ln.tag(b.h.jetzt())+1)});

test('KZ.4 Wiederholung: zu Beginn der nächsten Lektion nur die fälligen Stellen, höchstens zwei',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({'t-1':'2026-12-29'})}),k=Ln.neuerStand(),t=Date.UTC(2026,11,29,9);
 for(const i of [2,3,4]){Ln.antwort(k,{id:'k|t-0|'+i,typ:'kind'},{ok:false,jetzt:t});k.karten['k|t-0|'+i].a={...L1.schritte[2],aufgabe:'zug'}}
 st.setItem(Zu.sk(L.KARTEN),JSON.stringify(k));
 // heute noch nicht fällig
 let b=buehne({st,zuege:[],jetzt:()=>t});await L.lektion(b.h);assert.ok(!b.log.say.includes(L.SATZ.frueher));
 st.setItem(Zu.sk(K.STAND),STAND({'t-1':'2026-12-29'}));
 b=buehne({st,zuege:[{san:'Rd1'},{san:'Rd1'}],jetzt:()=>t+2*864e5});await L.lektion(b.h);
 assert.equal(b.log.say[0],L.SATZ.frueher);assert.ok(b.log.say.includes(L.SATZ.neu));assert.equal(b.log.ask.filter(x=>x==='Zieh den Turm neben den König.').length,2,'nur zwei');
 const n=L.kartenLesen(st);assert.ok(n.karten['k|t-0|2'].f>Ln.tag(t+2*864e5)+1,'richtig: später wieder');assert.equal(L.faellige(n,t+2*864e5).length,1,'eine wartet noch')});

test('KZ.4 abbrechen: nichts abgehakt, zurück zum Start, beim nächsten Mal dieselbe Lektion',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({})});
 let b=buehne({st,zuege:['x']});await L.lektion(b.h);assert.deepEqual(K.lesen(st).fertig,{});assert.equal(b.log.tab,'home');assert.ok(b.log.say.includes(L.SATZ.abbruch));
 b=buehne({st,weiter:()=>'x'});await L.lektion(b.h);assert.deepEqual(K.lesen(st).fertig,{},'„Später weiter“ nach dem Zeigen');assert.equal(K.naechster(K.lesen(st),S,'k8').id,'t-1')});

test('KZ.4 nach zehn Minuten kein Spiel mehr',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({})});let t=Date.UTC(2026,11,29,9);
 const b=buehne({st,zuege:ALLES.slice(0,4),jetzt:()=>(t+=6*60e3)});await L.lektion(b.h);assert.ok(!b.log.ask.some(t=>t.startsWith('Jetzt spielen wir ein bisschen.')));assert.ok(K.lesen(st).fertig['t-1'])});

test('KZ.4 Probelektionen (KL liefert die Stufe noch nicht): ruhiger Satz, nichts abgehakt',async()=>{const st=speicher({[Zu.sk(K.STAND)]:STAND({})}),P=K.mitProbe({STUFEN:S.STUFEN,lektionen:()=>[]});
 assert.ok(P.lektionen(0,'k8').every(l=>l.probe));const b=buehne({st,S:P});await L.lektion(b.h);assert.equal(b.log.start,null);assert.equal(b.log.tab,'home');
 assert.equal(b.log.satz,K.BALD.lektion);assert.match(b.log.seite(),/kommt sehr bald/);assert.deepEqual(K.lesen(st).fertig,{})});

test('KZ.4 Art der Eingabe: aufgabe vor Zahl vor Zügen vor Feldern',()=>{const A='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 assert.equal(L.eingabeArt({fen:A,ziel:['e4']}),'zug');assert.equal(L.eingabeArt({fen:A,ziel:['e4'],aufgabe:'felder'}),'felder');
 assert.equal(L.eingabeArt({fen:A,ziel:['e5','d5']}),'felder');assert.equal(L.eingabeArt({fen:A,ziel:0,wahl:['a','b']}),'wahl');assert.equal(L.eingabeArt({fen:A,ziel:['Nf3+']}),'zug');assert.equal(L.eingabeArt({fen:A,ziel:['Nf6']}),'felder')});

test('KZ.4 Karten der Kinder: eigener Schlüssel je Zugang, Kartenart ohne Kompetenz stört nicht',()=>{const k=Ln.neuerStand();
 const r=Ln.antwort(k,{id:'k|x|0',typ:'kind'},{ok:true,tipp:true,jetzt:Date.UTC(2026,11,29)});assert.equal(r.note,2);assert.equal(k.log[0].kp,undefined);
 assert.deepEqual(Ln.minutenJeKompetenz({...k,log:[{...k.log[0],s:30}]}),{});assert.match(Zu.sk(L.KARTEN),/sc-kinder-karten/)});

test('KZ.4 Hilfe auch ohne Hilfesatz: bei Feldern ein Feld, beim Wählen fällt eine falsche Antwort weg, sonst nur „noch einmal“',async()=>{
 const b=buehne({zuege:[{felder:['a1']},{felder:['a1']},{felder:['b1','c1','d1']}]});
 let r=await L.allein(b.c,L1.schritte[3],'k8');assert.equal(r.fehl,2);assert.ok(b.log.say.includes(L.SATZ.hilfe),'Hilfe angekündigt');assert.ok(b.log.hints.some(x=>x.length===1&&x[0]==='b1'),'ein Feld markiert');
 const w={art:'allein',fen:F,seite:'w',text:T('Welche Figur zieht gerade?'),wahl:[T('Läufer'),T('Springer'),T('Turm')],ziel:2};
 const c=buehne({zuege:[{wahl:0},{wahl:1},{wahl:1}]});let knoepfe;const acts=c.c.acts;c.c.acts=l=>{if(l.length)knoepfe=l.filter(Boolean).map(x=>x[0]);acts(l)};
 r=await L.allein(c.c,w,'k8');assert.deepEqual(knoepfe,['Springer','Turm',L.KNOPF.spaeter],'eine falsche Antwort weg');assert.equal(r.fehl,2);assert.equal(r.gezeigt,false);
 const d=buehne({zuege:[{wahl:0},{wahl:0},{wahl:0}]});r=await L.allein(d.c,L1.schritte[4],'k8');assert.ok(!d.log.say.includes(L.SATZ.hilfe),'nichts anzubieten: keine leere Hilfe');assert.equal(r.gezeigt,true);
 assert.ok(d.log.say.at(-1).startsWith(L.SATZ.zeigen+' '+L.SATZ.loesung+' Nein.'))});
