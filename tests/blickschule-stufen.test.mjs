// Stufen, Bestehen und Kompetenzen der Blickschule (BS.4). Liest nur blickschule.json und blickschule-wert.json; Zufall
// nur mit festem Startwert.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import {Chess} from '../chess.js';
import {K,KLASSEN,NICHTS,STUFEN,SCHRITT_KOMPETENZ,aufgabe,kandidat,kontrolle,freiFen,loese,bestehen,stufe,kompetenzAntworten} from '../blickschule.js';
import {IDS,uebung} from '../kompetenz.js';

const J=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const W=J('blickschule-wert.json').w,AUF=J('blickschule.json').a.map(a=>aufgabe(a,W[a.id]));
const U=m=>m.from+m.to+(m.promotion||'');
const zuege=fen=>new Chess(fen).moves({verbose:true});
const bestZug=A=>Object.entries(A.wert.z).sort((a,b)=>b[1][0]-a[1][0])[0][0];
// fester Zufall (mulberry32)
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const wahl=(r,L)=>L[Math.floor(r()*L.length)];
const mische=(r,L)=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// Der eigene Zug in Schritt 4 und Form F ist für alle Typen gleich gewählt: halb der verlockende Fehler aus kandidat(),
// halb der beste Zug. So unterscheiden sich die Typen nur in dem, was sie sagen.
const eigenerZug=(A,r)=>{const k=kandidat(A);return k&&r()<.5?k.uci:bestZug(A)};
const antwortAuf=(A,z)=>zuege(new Chess(A.fen).move({from:z.slice(0,2),to:z.slice(2,4),promotion:z[4]}).after);
const TYPEN={
 // immer „Drohung“: sonst bestmöglich (Schritt 1 richtig, die echte Drohung, wenn es eine gibt), sagt aber nie „nichts“
 drohung:(A,r)=>{const S=A.schritte,z=eigenerZug(A,r),k=kontrolle(A.fen,A.wert,z),L=S[3].liste;
  const zwei=S[2].schach?'schach':A.wert.dz?.[0]||U(zuege(freiFen(A.fen))[0]);
  const drei=S[3].chance?.uci||(L.length?L.map(m=>m.uci).sort((a,b)=>A.wert.z[b][0]-A.wert.z[a][0])[0]:bestZug(A));
  const R=antwortAuf(A,z),vier=k.fehler?k.antwort.uci:U(R.find(m=>m.captured||/[+#]/.test(m.san))||R[0]);
  return{G:{1:S[1].felder,2:zwei,3:drei,4:{zug:z,antwort:vier}},F:{zug:z},sek:10}},
 // immer „nichts“: tippt kein Feld, sagt in Schritt 2 bis 4 immer „nichts“
 nichts:(A,r)=>{const z=eigenerZug(A,r);return{G:{1:[],2:NICHTS,3:NICHTS,4:{zug:z,antwort:NICHTS}},F:{zug:z},sek:10}},
 // rät: zufällige Felder mit Steinen, je zur Hälfte „nichts“ oder ein zufälliger legaler Zug; in Form F ein zufälliger Zug
 rate:(A,r)=>{const z=eigenerZug(A,r),c=new Chess(A.fen),besetzt=c.board().flat().filter(Boolean).map(x=>x.square);
  const felder=mische(r,besetzt).slice(0,Math.floor(r()*4)),oder=L=>r()<.5||!L.length?NICHTS:U(wahl(r,L));
  const zwei=A.schritte[2].schach?(r()<.5?'schach':NICHTS):oder(zuege(freiFen(A.fen)));
  return{G:{1:felder,2:zwei,3:oder(zuege(A.fen)),4:{zug:z,antwort:oder(antwortAuf(A,z))}},F:{zug:U(wahl(r,zuege(A.fen)))},sek:Math.floor(r()*30)}},
 // gut: die erwarteten Antworten aus den Schritten; in Form F der beste Zug in 10 Sekunden
 gut:(A,r)=>{const S=A.schritte,z=eigenerZug(A,r),k=kontrolle(A.fen,A.wert,z);
  return{G:{1:S[1].felder,2:S[2].schach?'schach':S[2].droht?S[2].zuege[0]:NICHTS,3:S[3].chance?.uci||NICHTS,4:{zug:z,antwort:k.fehler?k.antwort.uci:NICHTS}},F:{zug:bestZug(A)},sek:10}}
};

// Ein Lernender geht Stufe um Stufe durch alle Aufgaben in fester zufälliger Reihenfolge; je Stufe jede Aufgabe einmal.
function simuliere(typ,start){const r=zufall(start),E=[];let st=stufe(E);
 while(!st.fertig){const s=st.stufe,frisch=mische(r,AUF).filter(A=>!E.some(e=>e.s==s&&e.id==A.id));let auf=false;
  for(const A of frisch){const a=TYPEN[typ](A,r),e=loese(A,s,STUFEN[s-1].form=='F'?a.F:a.G,a.sek);assert.ok(e,typ+' '+A.id+' nicht wertbar');E.push(e);
   st=stufe(E);if(st.fertig||st.stufe!=s){auf=true;break}}
  if(!auf)break}
 return{stufe:st.stufe,fertig:st.fertig,E}}
// Ein Typ bekommt alle Aufgaben einer Stufe, ohne vorher aufzusteigen: hält auch diese Stufe allein?
const nurStufe=(typ,s,start)=>{const r=zufall(start);return bestehen(mische(r,AUF).map(A=>{const a=TYPEN[typ](A,r);return loese(A,s,STUFEN[s-1].form=='F'?a.F:a.G,a.sek)}))};

test('drei Stufen wie im Plan: G mit allen Fragen, G mit Schritt 2 und 4, F mit Uhr von 15 Sekunden',()=>{
 assert.deepEqual(STUFEN.map(s=>[s.n,s.form,s.schritte]),[[1,'G',[1,2,3,4]],[2,'G',[2,4]],[3,'F',[]]]);
 assert.equal(STUFEN[2].uhr,15);assert.equal(K.UHR_S,15);assert.equal(K.AUFSTIEG,.8);assert.equal(K.MIN_JE_KLASSE,8)});

test('Bestehen: ab 80 % je Klasse bei mindestens acht Aufgaben je Klasse, erster Versuch zählt',()=>{
 const E=(k,n,r,von=0)=>Array.from({length:n},(_,i)=>({id:k+(von+i),k,s:1,richtig:i<r}));
 const alle=(n,r)=>KLASSEN.flatMap(k=>E(k,n,r));
 assert.equal(bestehen(alle(8,7)).bestanden,true,'7 von 8');
 assert.equal(bestehen(alle(7,7)).bestanden,false,'nur sieben je Klasse');
 assert.equal(bestehen(alle(10,8)).bestanden,true,'8 von 10');
 assert.equal(bestehen(alle(10,7)).bestanden,false,'7 von 10');
 assert.equal(bestehen([...E('drohung',10,10),...E('chance',10,10),...E('ruhig',10,7)]).bestanden,false,'eine Klasse schwach');
 // ein späterer Versuch derselben Aufgabe überschreibt den ersten nicht
 const wieder=[...alle(10,7),...KLASSEN.flatMap(k=>E(k,3,3).map(e=>({...e,id:k+(7+e.id.slice(k.length)*1)})))];
 assert.equal(bestehen(wieder).bestanden,false,'Wiederholung zählt nicht');
 // es zählen die letzten zehn ersten Versuche: frühe Fehler verfallen
 const spaet=KLASSEN.flatMap(k=>[...E(k,10,0),...E(k,10,10,10)]);assert.equal(bestehen(spaet).bestanden,true,'frühe Fehler verfallen');
 assert.deepEqual(bestehen(alle(10,8)).je.ruhig,{n:10,richtig:8,quote:.8});
 assert.deepEqual(stufe([]),{stufe:1,fertig:false});
 assert.deepEqual(stufe(alle(8,8)),{stufe:2,fertig:false});
 assert.deepEqual(stufe([...alle(8,8),...alle(8,8).map(e=>({...e,s:2})),...alle(8,8).map(e=>({...e,s:3}))]),{stufe:3,fertig:true})});

test('Wertung je Stufe an einer echten Aufgabe',()=>{
 const A=AUF.find(A=>A.k=='drohung'&&!A.schritte[2].schach&&kandidat(A)),k=kandidat(A),g=TYPEN.gut(A,()=>.9);
 // Stufe 2 fragt nur Schritt 2 und 4; ein falscher Schritt 1 stört dort nicht
 const e2=loese(A,2,{...g.G,1:['a1']});assert.deepEqual(Object.keys(e2.schritte),['2','4']);assert.equal(e2.richtig,true);
 const e1=loese(A,1,{...g.G,1:['a1']});assert.equal(e1.richtig,false);assert.equal(e1.schritte[1],false);
 assert.equal(loese(A,1,{...g.G,2:NICHTS}).richtig,false,'Drohung übersehen');
 // Form F: Fehler, Uhr
 const f1=loese(A,3,{zug:bestZug(A)},12);assert.equal(f1.richtig,true);assert.equal(f1.fehler,false);
 assert.equal(loese(A,3,{zug:bestZug(A)},16).richtig,false,'Uhr überschritten');
 assert.equal(loese(A,3,{zug:bestZug(A)}).richtig,false,'ohne Uhr');
 const f2=loese(A,3,{zug:k.uci},5);assert.equal(f2.richtig,false);assert.equal(f2.fehler,true);assert.ok([1,2,3,4].includes(f2.schritt));
 assert.equal(loese(A,4,g.G),null,'keine Stufe 4');assert.equal(loese(A,1,{...g.G,3:'a1a1'}),null,'unwertbare Antwort')});

test('Zuordnung zu den Kompetenzen aus kompetenz.js; Blickschule zählt im Übungskanal von drohung und sicherheit',()=>{
 assert.deepEqual(Object.keys(SCHRITT_KOMPETENZ),['1','2','3','4']);
 for(const kp of Object.values(SCHRITT_KOMPETENZ))assert.ok(IDS.includes(kp),kp);
 assert.deepEqual([...new Set(Object.values(SCHRITT_KOMPETENZ))].sort(),['drohung','sicherheit']);
 const A=AUF.find(A=>A.k=='drohung'&&!A.schritte[2].schach),g=TYPEN.gut(A,()=>.9),t=Date.UTC(2026,11,28);
 const k1=kompetenzAntworten(loese(A,1,{...g.G,2:NICHTS}),t);
 assert.deepEqual(k1.map(x=>[x.kp,x.o]),[['drohung',0],['sicherheit',1]]);
 assert.deepEqual(k1[0],{t,id:'bs:'+A.id+':drohung',y:'blick',o:0,kp:'drohung'});
 const f=kompetenzAntworten(loese(A,3,{zug:bestZug(A)},20),t);assert.deepEqual(f.map(x=>[x.kp,x.o]),[['drohung',1]],'Uhr zählt nicht für die Kompetenz');
 const R=AUF.find(A=>A.k=='ruhig');assert.deepEqual(kompetenzAntworten(loese(R,3,{zug:bestZug(R)},5),t).map(x=>[x.kp,x.o]),[['sicherheit',1]]);
 assert.deepEqual(kompetenzAntworten(null,t),[]);
 // im Übungskanal: erste Begegnung zählt, Wiederholung derselben Aufgabe nicht
 const L=[...k1,...kompetenzAntworten(loese(A,1,g.G),t+1000)],u=uebung(L,{jetzt:t+2000});
 assert.deepEqual([u.drohung.k,u.drohung.n,u.sicherheit.k,u.sicherheit.n],[0,1,1,1]);
 for(const id of IDS)if(!['drohung','sicherheit'].includes(id))assert.equal(u[id].n,0,id)});

test('Simulation mit festem Startwert: nur der gute Lerner steigt auf',()=>{
 const R={};for(const typ of Object.keys(TYPEN))R[typ]=simuliere(typ,20261228);
 assert.equal(R.gut.fertig,true,'der gute Lerner besteht alle drei Stufen');
 for(const s of [1,2,3])assert.ok(R.gut.E.filter(e=>e.s==s).length>=KLASSEN.length*K.MIN_JE_KLASSE,'Stufe '+s+' mit genug Aufgaben');
 for(const typ of ['drohung','nichts','rate']){const x=R[typ];
  assert.equal(x.stufe,1,typ+' bleibt auf Stufe 1');assert.equal(x.fertig,false,typ);
  assert.equal(x.E.length,AUF.length,typ+' hat alle Aufgaben versucht')}
 // die Schwäche liegt dort, wo die Klassen sie zeigen sollen
 const quote=(typ,k)=>{const L=R[typ].E.filter(e=>e.k==k);return L.filter(e=>e.richtig).length/L.length};
 assert.equal(quote('drohung','chance'),0,'„Drohung“ in chance');assert.equal(quote('drohung','ruhig'),0,'„Drohung“ in ruhig');
 assert.equal(quote('nichts','drohung'),0,'„nichts“ in drohung');assert.equal(quote('nichts','chance'),0,'„nichts“ in chance');
 // jede Form G hält die Typen, die immer dasselbe sagen oder raten, auch allein auf; Form F den, der rät
 for(const typ of ['drohung','nichts','rate'])for(const s of [1,2])assert.equal(nurStufe(typ,s,7).bestanden,false,typ+' Stufe '+s);
 assert.equal(nurStufe('rate',3,7).bestanden,false,'rate Stufe 3');for(const s of [1,2,3])assert.equal(nurStufe('gut',s,7).bestanden,true,'gut Stufe '+s);
 // mehrere Startwerte: das Ergebnis hängt nicht an einem glücklichen Zufall
 for(const start of [1,2,3]){assert.equal(simuliere('gut',start).fertig,true,'gut '+start);for(const typ of ['drohung','nichts','rate'])assert.equal(simuliere(typ,start).stufe,1,typ+' '+start)}});
