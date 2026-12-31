import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele,uebe,uebung as spieleUebung,uebungEnde,SAETZE,GEWINN,WEITER_MS,falleSaetze,KOMMT_IN} from '../kurse-lauf.js';
const lade=id=>JSON.parse(fs.readFileSync(new URL(`../kurse/${id}.json`,import.meta.url)));
const w=()=>new Promise(r=>setImmediate(r));

// Gedachter ctx: zuege = Züge des Lernenden je Frage der Reihe nach (SAN); jeder Zug wird in der Stellung der Frage gezogen
function ctxFuer(zuege=[],{aktion}={}){const o={ges:[],sets:[],kn:[],ergebnisse:[],stellen:[],inputs:0,arrows:[],hints:[],werte:[],zeilen:[]};let fen=null;
 o.ctx={B:{set(f){fen=f;o.sets.push(f)},arrows(a){o.arrows.push(a)},badge(){},hint(h){o.hints.push(h)},can:null},
  say:(t,c,v)=>{o.ges.push({t,c,v});aktion?.(o)},acts:l=>o.kn=l.filter(Boolean),bar(){},line:(k,c)=>o.zeilen.push({k,h:c?c.history().length:0}),wert:f=>o.werte.push(f),tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{o.inputs++;const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},
  frage:e=>o.ergebnisse.push(e),stelle:nr=>o.stellen.push(nr)};
 o.druck=t=>o.kn.find(k=>k[0]==t)[1]();return o}
const texte=o=>o.ges.map(g=>g.t);

test('Kurslauf: richtige Antworten beim ersten Versuch, Film läuft bis zum Ende',async()=>{const K=lade('probe-n'),o=ctxFuer(['Ra7','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w});assert.equal(r.fertig,true);
 assert.deepEqual(r.fragen.map(f=>[f.nr,f.versuche,f.erst,f.geloest]),[[2,1,true,true],[4,1,true,true]]);
 assert.deepEqual(o.ergebnisse.map(e=>e.nr),[2,4]);
 const T=texte(o);for(const b of Ku.bilder(K).filter(b=>b.text))assert.ok(T.includes(b.text),b.text);
 assert.equal(T.filter(t=>t==SAETZE.richtig).length,2);
 assert.equal(new Chess(o.sets.at(-1)).isCheckmate(),true,'am Ende steht das Matt');
 assert.deepEqual([...new Set(o.stellen)],[1,2,3,4])});

test('Kurslauf: ok-Zug wird erklärt und zählt als richtig, dann kommt der Zug des Kurses',async()=>{const K=lade('probe-n'),o=ctxFuer(['Rh7','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w}),F=K.teile[0].z[1];
 assert.ok(texte(o).includes(F.ok.Rh7));assert.ok(texte(o).includes(F.t));assert.equal(r.fragen[0].erst,true);
 const nachOk=Ku.bilder(K).find(b=>b.antwort&&b.nr==2).fen;assert.ok(o.sets.includes(nachOk),'das Antwortbild zeigt Ra7')});

test('Kurslauf: bekannter Fehler – Grund, Widerlegung vorgespielt, zurück zur Frage',async()=>{const K=lade('probe-n'),o=ctxFuer(['Ra8+','Ra7','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w}),F=K.teile[0].z[1];
 assert.ok(texte(o).includes(F.w['Ra8+'][0]));
 const c=new Chess(K.fen);c.move('Ra8+');c.move('Kd7');assert.ok(o.sets.includes(c.fen()),'Kd7 wird vorgespielt');
 const i=o.sets.indexOf(c.fen());assert.equal(o.sets[i+1],K.fen,'danach wieder die Stellung der Frage');
 assert.deepEqual([r.fragen[0].versuche,r.fragen[0].fehl,r.fragen[0].erst,r.fragen[0].geloest],[2,1,false,true])});

test('Kurslauf: anderer Zug bekommt sonst; nach zwei Fehlversuchen Tipp, nach dem dritten die Lösung',async()=>{const K=lade('probe-n'),F=K.teile[0].z[1],o=ctxFuer(['Kd2','Ra8+','Rb1','Rh8#']);
 const r=await spiele(o.ctx,K,{warte:w}),T=texte(o);
 assert.ok(T.includes(F.sonst));
 const tipp=T.findIndex(t=>t.includes(F.h)),loes=T.indexOf(SAETZE.loesung);
 assert.ok(tipp>0&&loes>tipp,'erst der Tipp, dann die Lösung');
 assert.equal(T.filter(t=>t.includes(F.h)).length,1,'Tipp nur einmal');
 assert.ok(T.indexOf(F.t)>loes,'danach die Erklärung der Antwort');
 assert.deepEqual([r.fragen[0].versuche,r.fragen[0].fehl,r.fragen[0].tipp,r.fragen[0].erst,r.fragen[0].geloest],[3,3,true,false,false]);
 assert.equal(r.fragen[1].erst,true)});

test('Kurslauf: ab = nr startet am Schritt (fester Link), dort zuerst die zweite Frage',async()=>{const K=lade('probe-n'),o=ctxFuer(['Rh8#']);
 const r=await spiele(o.ctx,K,{ab:4,warte:w});assert.deepEqual(r.fragen.map(f=>f.nr),[4]);assert.equal(o.stellen[0],4);
 const b=Ku.bilder(K).find(b=>b.frage?.nr==4);assert.equal(o.sets[0],b.fen);
 const o2=ctxFuer([]);const r2=await spiele(o2.ctx,K,{ab:99,warte:w});assert.equal(o2.stellen[0],4,'zu große Nummer: letzter Schritt');
 assert.equal(r2.fertig,true)});

test('Kurslauf: Lösung-Knopf an der Frage springt zur Antwort, Tipp-Knopf zeigt h',async()=>{const K=lade('probe-n'),F=K.teile[0].z[1];let n=0;
 const o=ctxFuer([],{aktion:o=>{if(o.ges.at(-1).t==F.q&&!n++)setImmediate(()=>{o.druck('Tipp');o.druck('Lösung')})}});
 const zweite=[];o.ctx.input=()=>{o.inputs++;if(o.inputs==1)return new Promise(()=>{});zweite.push(1);return Promise.resolve({m:new Chess(Ku.bilder(K).find(b=>b.frage?.nr==4).fen).move('Rh8#')})};
 const r=await spiele(o.ctx,K,{warte:w}),T=texte(o);
 assert.ok(T.some(t=>t.includes(F.h)));assert.ok(T.includes(F.t));
 assert.deepEqual([r.fragen[0].erst,r.fragen[0].geloest,r.fragen[0].tipp],[false,false,true]);assert.equal(r.fragen[1].erst,true)});

test('Kurslauf: Zurück an der Frage geht einen Schritt zurück, Pause hält den Film an',async()=>{const K=lade('probe-n');let zur=0;
 const F=K.teile[0].z[3];const o=ctxFuer(['Ra7'],{aktion:o=>{if(o.ges.at(-1).t==F.q&&!zur++)setImmediate(()=>o.druck('Zurück'))}});
 o.ctx.input=()=>{o.inputs++;if(o.inputs==2)return new Promise(()=>{});const s=o.inputs==1?'Ra7':'Rh8#';return Promise.resolve({m:new Chess(o.sets.at(-1)).move(s)})};
 const r=await spiele(o.ctx,K,{warte:w});const T=texte(o),kf=K.teile[0].z[2][1];
 assert.equal(T.filter(t=>t==kf).length,2,'der Schritt vor der Frage kommt noch einmal');assert.equal(r.fertig,true);
 // Pause
 const o2=ctxFuer(['Ra7','Rh8#'],{aktion:o=>{if(o.ges.length==1)o.druck('Pause')}});let fertig=false;const q=spiele(o2.ctx,K,{warte:w}).then(()=>fertig=true);
 for(let k=0;k<20;k++)await w();assert.equal(fertig,false);assert.equal(o2.ges.length,1);o2.druck('Weiter');await q;assert.equal(fertig,true)});

test('Kurslauf: probe-e mit Nebenteilen, Statistik und Falle läuft durch',async()=>{const K=lade('probe-e'),P=Ku.bilder(K);
 const M=P.filter(b=>b.frage).map(b=>b.frage.m.replace(/[!?]+$/,''));const o=ctxFuer(M);
 const r=await spiele(o.ctx,K,{warte:w});assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst));
 assert.equal(new Set(o.stellen).size,Ku.anzahl(K),'jeder Schritt kommt dran, auch Nebenteile');
 assert.ok(o.hints.length>0||!P.some(b=>b.felder.length),'Felder werden markiert')});

// KU.7b: Kennzeichen einer Falle – einmal je Teil, vor dem Satz des ersten Bilds, nie an einer Frage
test('Falle: falleSaetze nach Seite des Kurses und gesund',()=>{
 assert.deepEqual(falleSaetze({fuer:'w',gesund:true},'w'),[SAETZE.falleDu,SAETZE.falleGesund]);
 assert.deepEqual(falleSaetze({fuer:'w',gesund:false},'b'),[SAETZE.falleGegner,SAETZE.falleUngesund]);
 assert.deepEqual(falleSaetze({fuer:'b',gesund:true}),[SAETZE.falleS,SAETZE.falleGesund]);assert.deepEqual(falleSaetze({fuer:'w',gesund:false},null)[0],SAETZE.falleW);
 for(const k of['falleDu','falleGegner','falleW','falleS','falleGesund','falleUngesund'])assert.ok(!SAETZE[k].includes('{'),'feste Sätze ohne Platzhalter für den Ton')});

test('Falle im Film: Kennzeichen einmal am ersten Bild des Teils, vor dessen Satz; nicht an einer Frage',async()=>{const K=lade('probe-e'),P=Ku.bilder(K);
 const M=P.filter(b=>b.frage).map(b=>b.frage.m.replace(/[!?]+$/,''));let o=ctxFuer(M);await spiele(o.ctx,K,{warte:w});
 const [wer,gesund]=falleSaetze(P.find(b=>b.falle).falle,K.seite),T=texte(o);assert.equal(wer,SAETZE.falleDu);
 assert.equal(T.filter(t=>t==wer).length,1,'einmal je Teil');assert.equal(T.filter(t=>t==gesund).length,1);
 const erst=P.find(b=>b.falle&&b.text);assert.equal(T.indexOf(gesund)+1,T.indexOf(erst.text),'direkt vor dem Satz des ersten Bilds');
 assert.equal(o.ges.find(g=>g.t==wer).c,'trap');
 // Falle beginnt mit einer Frage: das Kennzeichen kommt erst am Antwortbild, nicht bei offener Frage
 const E=structuredClone(K),F=E.teile.find(t=>t.art=='falle');F.z.shift();F.z[0]={q:'Was spielt Schwarz hier gern?',m:'b6',t:'Der Läufer will nach b7.',h:'Schau auf den Läufer c8.',sonst:'Das ist nicht der Zug, den Schwarz gern spielt.',hk:'S'};
 assert.ok(!Ku.pruefe(E).some(f=>f.includes('Falle mit b6')),Ku.pruefe(E).join());const Q=Ku.bilder(E);{const N=Q.filter(b=>b.frage).map(b=>b.frage.m.replace(/[!?]+$/,''));o=ctxFuer(N);let offen=false;
  o.ctx.input=((inp)=>s=>{offen=true;return inp(s).then(r=>{offen=false;return r})})(o.ctx.input);
  const say=o.ctx.say;o.ctx.say=(t,c,v)=>{if(t==wer)assert.equal(offen,false,'nicht bei offener Frage');say(t,c,v)};
  await spiele(o.ctx,E,{warte:w});assert.equal(texte(o).filter(t=>t==wer).length,1)}});

// Selbst spielen: druckBei(text, knopf) drückt einmal, sobald der Satz gesagt wird
const druckBei=(o,t,k)=>{const n=o.ges.filter(g=>g.t==t).length;if(n==1&&o.ges.at(-1).t==t)setImmediate(()=>o.druck(k))};

test('Kurslauf: Selbst spielen gegen baum bis Matt, dann zurück an dieselbe Stelle',async()=>{const K=lade('probe-n'),erster=Ku.bilder(K)[0];
 const o=ctxFuer(['Ra7','Rh8#','Ra7','Rh8#'],{aktion:o=>{druckBei(o,erster.text,'Selbst spielen');druckBei(o,SAETZE.gewonnen,'Zurück zum Film')}});
 const r=await spiele(o.ctx,K,{warte:w}),T=texte(o);
 assert.ok(T.includes(SAETZE.selbst));assert.ok(T.includes(SAETZE.gewonnen));
 const c=new Chess(K.fen);c.move('Ra7');c.move('Kf8');assert.ok(o.sets.includes(c.fen()),'der Gegner antwortet aus baum');
 assert.equal(T.filter(t=>t==erster.text).length,2,'der Film läuft an derselben Stelle weiter');
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst))});

test('Kurslauf: Selbst spielen, Gegner zieht zuerst (aus baum), Knopf auch an der Frage, erst bleibt unberührt',async()=>{const K=lade('probe-n'),P=Ku.bilder(K),F=K.teile[0].z[1];
 const o=ctxFuer([],{aktion:o=>{druckBei(o,F.q,'Selbst spielen');druckBei(o,SAETZE.selbst,'Zurück zum Film')}});
 let k=0;o.ctx.input=()=>{o.inputs++;k++;if(k==1)return new Promise(()=>{});const f=o.sets.at(-1);return Promise.resolve({m:new Chess(f).move(new Chess(f).turn()=='w'&&f.startsWith('4k3/8')?'Ra7':'Rh8#')})};
 const r=await spiele(o.ctx,K,{warte:w});
 assert.ok(texte(o).includes(SAETZE.selbst));assert.equal(texte(o).filter(t=>t==F.q).length,2,'zurück zur selben Frage');
 assert.deepEqual([r.fragen[0].versuche,r.fragen[0].erst],[1,true]);
 // ab dem Antwortbild (Schwarz am Zug) zieht zuerst der Gegner aus baum, dann wartet das Brett auf den Lernenden
 const ant=P.find(b=>b.antwort&&b.nr==2),o2=ctxFuer([],{aktion:o=>druckBei(o,ant.text,'Selbst spielen')});let n=0,stand=null;
 const bereit=new Promise(fertig=>{o2.ctx.input=()=>{n++;const f=o2.sets.at(-1);if(n==1)return Promise.resolve({m:new Chess(f).move('Ra7')});if(n==2){stand=f;fertig()}return new Promise(()=>{})}});
 spiele(o2.ctx,K,{warte:w});await bereit;const c=new Chess(ant.fen);c.move('Kf8');assert.equal(stand,c.fen(),'Kf8 aus baum, dann zieht der Lernende')});

test('Kurslauf: Selbst spielen mit Engine (UCI), ohne baum und Engine ein Hinweis',async()=>{const K=lade('probe-n'),erster=Ku.bilder(K)[0];
 const o=ctxFuer([],{aktion:o=>druckBei(o,erster.text,'Selbst spielen')}),gefragt=[];let n=0;
 o.ctx.input=()=>{n++;const f=o.sets.at(-1),z={1:'Kd2',3:'Ra7',4:'Rh8#'}[n];if(n==2)setImmediate(()=>o.druck('Zurück zum Film'));return z?Promise.resolve({m:new Chess(f).move(z)}):new Promise(()=>{})};
 o.ctx.engine=async f=>{gefragt.push(f);return 'e8d7'};
 const r=await spiele(o.ctx,K,{warte:w});const c=new Chess(K.fen);c.move('Kd2');assert.deepEqual(gefragt,[c.fen()]);c.move('Kd7');
 assert.ok(o.sets.includes(c.fen()),'Engine-Zug e8d7 steht auf dem Brett');assert.equal(r.fertig,true);
 const o2=ctxFuer(['Kd2','Ra7','Rh8#'],{aktion:o=>{druckBei(o,erster.text,'Selbst spielen');druckBei(o,SAETZE.ohneGegner,'Zurück zum Film')}});
 const r2=await spiele(o2.ctx,K,{warte:w});assert.ok(texte(o2).includes(SAETZE.ohneGegner));assert.equal(r2.fertig,true)});
test('Kurslauf: während einer Frage keine Bewertung und keine Notation, Widerlegung mit Pfeil',async()=>{const K=lade('probe-n'),F=K.teile[0].z[1];
 const o=ctxFuer(['Ra8+','Ra7','Rh8#'],{aktion:o=>{if(o.ges.at(-1).t==F.q)o.wertBeiFrage=o.werte.at(-1)}});
 await spiele(o.ctx,K,{warte:w});assert.equal(o.wertBeiFrage,null,'Leiste aus');
 assert.ok(o.werte.some(f=>f),'sonst mit Bewertung');
 assert.ok(o.zeilen.some(z=>z.h==0),'an der Frage ohne Züge');
 assert.ok(o.arrows.some(a=>a.length==1&&a[0][0]=='e8'&&a[0][1]=='d7'),'Pfeil für Kd7')});

// KU.7b: Statistik-Tafel
const probeStufen=JSON.parse(fs.readFileSync(new URL('../kurse/probe-stufen.json',import.meta.url))),echteStufen=JSON.parse(fs.readFileSync(new URL('../kurse/stufen.json',import.meta.url)));
test('Tafel: Stufen in Dateireihenfolge, alte und neue Zugform, unter 100 zu wenig, fehlende Stufe oder Stellung',()=>{
 const S={stufen:[{k:'1400',art:'online'},{k:'2000',art:'online'},{k:'2500+',art:'online'},{k:'GM',art:'brett'}],
  k:{x:{GM:[40],'1400':[520,[['b6',0.31,0.41],['cxd4',0.22,0.5],['h6',0.12,0.55],['a6',0.1,0.5]]],'2500+':[2410,[['h6',0.52,0.53,1253],['Qc7',0.07,null,60]]]},y:{}}};
 assert.deepEqual(Ku.tafel(S,'x'),[
  {k:'1400',art:'online',n:520,wenig:false,zuege:[{san:'b6',anteil:0.31,punkte:0.41,anzahl:null,von:null,nach:null},{san:'cxd4',anteil:0.22,punkte:0.5,anzahl:null,von:null,nach:null},{san:'h6',anteil:0.12,punkte:0.55,anzahl:null,von:null,nach:null}]},
  {k:'2500+',art:'online',n:2410,wenig:false,zuege:[{san:'h6',anteil:0.52,punkte:0.53,anzahl:1253,von:null,nach:null},{san:'Qc7',anteil:0.07,punkte:null,anzahl:60,von:null,nach:null}]},
  {k:'GM',art:'brett',n:40,wenig:true,zuege:[]}]);
 assert.equal(Ku.tafel(S,'y'),null);assert.equal(Ku.tafel(S,'z'),null);assert.equal(Ku.tafel(null,'x'),null);
 assert.equal(Ku.tafel({k:{x:{GM:[150,[['e4',0.5,0.6]]]}}},'x')[0].art,'brett','ohne Stufenliste: GM ist Brett');
 // Probekurse: echte Stufenliste zuerst, Probestellungen dazu; echte Kurse sehen keine Probedaten
 const ep=Object.keys(probeStufen.k)[0],P=Ku.stufenFuer({probe:true},echteStufen,probeStufen);
 assert.deepEqual(Ku.tafel(P,ep).map(r=>r.k),['1400','1600','1800','2000','2200','2500+','GM']);
 assert.equal(Ku.stufenFuer({},echteStufen,probeStufen),echteStufen);assert.equal(Ku.tafel(Ku.stufenFuer({},echteStufen,probeStufen),ep),null)});

// ku-sicht1: Punkte aus Sicht des Lernenden (seite), Felder für die Pfeile; ohne seite gelten die Punkte für die Seite am Zug
test('Tafel: Punkte für die Seite des Lernenden, von/nach je Zug für die Pfeile',()=>{const ep='rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -';
 const S={stufen:[{k:'1400',art:'online'}],k:{[ep]:{'1400':[500,[['d5',0.5,0.4],['Nf6',0.3,0.62,200],['Qxd4',0.01,null,5]]]}}},z=o=>Ku.tafel(S,ep,o)[0].zuege;
 assert.deepEqual(z().map(m=>m.punkte),[0.4,0.62,null]);assert.deepEqual(z({seite:'b'}).map(m=>m.punkte),[0.4,0.62,null]);
 assert.deepEqual(z({seite:'w'}).map(m=>m.punkte),[0.6,0.38,null],'Weiß lernt: 1 − Punkte von Schwarz');
 assert.deepEqual(z({seite:'w'}).map(m=>[m.von,m.nach]),[['d7','d5'],['g8','f6'],[null,null]],'unmöglicher Zug ohne Pfeil');
 assert.deepEqual(z({seite:'w'}).map(m=>m.anzahl),[null,200,5])});

test('Kurslauf: Statistik-Schritt zeigt die Tafel nach dem Satz; ohne Eintrag nur der Satz',async()=>{const K=lade('probe-e'),st=Ku.bilder(K).find(b=>b.stat);
 const lauf=stufen=>new Promise(fertig=>{const o=ctxFuer([]),T=[];o.ctx.stufen=stufen;o.ctx.tafel=(t,x)=>T.push({t,x,nach:texte(o).at(-1)});
  o.ctx.say=(t,c,v)=>{o.ges.push({t,c,v});if(o.ges.length>1&&t!=st.text)fertig({o,T})};spiele(o.ctx,K,{ab:st.nr,warte:w})});
 const{T}=await lauf(Ku.stufenFuer(K,echteStufen,probeStufen));assert.equal(T.length,1);assert.equal(T[0].nach,st.text,'Tafel unter dem Satz');
 assert.deepEqual(T[0].t,Ku.tafel(Ku.stufenFuer(K,echteStufen,probeStufen),st.stat,{seite:K.seite}));assert.deepEqual(T[0].x,{seite:K.seite,ep:st.stat},'Seite und Stellung für Kopf und Pfeile');assert.ok(T[0].t.some(r=>r.wenig)&&T[0].t.some(r=>r.zuege.some(z=>z.punkte==null)));
 const{o,T:T2}=await lauf({stufen:[],k:{}});assert.equal(T2.length,0);assert.ok(texte(o).includes(st.text))});

// GG.7: nennt der Statistik-Schritt stufen, zeigt die App nur diese Zeilen (wie der Film); fehlen sie in den Daten alle, bleibt die ganze Tafel
test('Kurslauf: Statistik-Schritt mit stufen zeigt nur diese Zeilen (e-goering: kein Großmeister-Block)',async()=>{
 const lauf=(K,stufen)=>{const st=Ku.bilder(K).find(b=>b.stat);return new Promise(fertig=>{const o=ctxFuer([]),T=[];o.ctx.stufen=stufen;o.ctx.tafel=t=>T.push(t);
  o.ctx.say=(t,c,v)=>{o.ges.push({t,c,v});if(o.ges.length>1&&t!=st.text)fertig(T)};spiele(o.ctx,K,{ab:st.nr,warte:w})})};
 const G=lade('e-goering'),[Tg]=await lauf(G,echteStufen);assert.deepEqual(Tg.map(r=>r.k),['1400','1600','2000']);assert.ok(Tg.every(r=>r.art=='online'&&!r.wenig));
 const K=lade('probe-e'),S=Ku.stufenFuer(K,echteStufen,probeStufen),roh=K.teile.flatMap(t=>t.z).find(x=>x&&typeof x=='object'&&!Array.isArray(x)&&x.stat);
 const alle=(await lauf(K,S))[0].map(r=>r.k);roh.stufen=[alle.at(-1)];assert.deepEqual((await lauf(K,S))[0].map(r=>r.k),[alle.at(-1)]);
 roh.stufen=['2200'];const ohne=(await lauf(K,{...S,k:Object.fromEntries(Object.entries(S.k).map(([e,v])=>[e,Object.fromEntries(Object.entries(v).filter(([k])=>k!='2200'))]))}))[0];
 assert.ok(ohne.length>0&&!ohne.some(r=>r.k=='2200'),'gewählte Stufe fehlt: ganze Tafel')});

// KU.7b: Frage vor einer Vertiefung (tiefer-Teil); merk = gemerkte Wahl (ctx.tiefer(nr)), Wert oder {nr: Wahl}; knopf = Antwort auf die Frage, Text oder Liste der Antworten nacheinander
// der Lernende zieht an jeder Frage (auch einer wiederholten) den Zug des Kurses; zurueckAn = Stellung einer Frage, an der er beim ersten Mal statt zu ziehen „Zurück“ drückt
function tieferLauf(K,{merk=null,knopf=null,ab=1,bei,zurueckAn}={}){let zur=0;const P=Ku.bilder(K),Q=new Map(P.filter(b=>b.frage).map(b=>[b.fen,b.frage.m.replace(/[!?]+$/,'')])),gemerkt=[],o=ctxFuer([],{aktion:o=>{
  const t=o.ges.at(-1).t;if(t.startsWith('Jetzt kommt eine Vertiefung')&&knopf){const k=Array.isArray(knopf)?knopf.shift():knopf;if(k)setImmediate(()=>o.druck(k))}bei?.(o,t)}});
 o.ctx.input=()=>{const f=o.sets.at(-1),m=Q.get(f);if(f==zurueckAn&&!zur++){setImmediate(()=>o.druck('Zurück'));return new Promise(()=>{})}return m?Promise.resolve({m:new Chess(f).move(m)}):new Promise(()=>{})};
 o.ctx.tiefer=(nr,v)=>{if(v===undefined)return merk&&typeof merk=='object'?merk[nr]??null:merk;gemerkt.push(v);(o.tnr??=[]).push(nr)};return spiele(o.ctx,K,{ab,warte:w}).then(r=>({r,o,gemerkt,P,T:texte(o),frage:texte(o).filter(t=>t.startsWith('Jetzt kommt eine Vertiefung'))}))}
const tiefNr=P=>[...new Set(P.filter(b=>b.tiefer).map(b=>b.nr))];

test('Vertiefung: Frage mit Stufe und Titel; Ja spielt den Teil und merkt die Wahl',async()=>{const K=lade('probe-e'),{r,o,gemerkt,P,T,frage}=await tieferLauf(K,{knopf:SAETZE.ja});
 const b=P.find(b=>b.tiefer);assert.deepEqual(frage,[SAETZE.tiefer.replace('{stufe}',b.stufe).replace('{k}',b.k)]);assert.match(frage[0],/Stufe 2000/);
 assert.deepEqual(gemerkt,[true]);for(const n of tiefNr(P))assert.ok(o.stellen.includes(n),'Schritt '+n);
 for(const x of P.filter(b=>b.tiefer&&b.text))assert.ok(T.includes(x.text));assert.equal(r.fertig,true)});

test('Vertiefung: Nein überspringt den Teil, meldet ihn als gesehen und beendet den Film',async()=>{const K=lade('probe-e'),{r,o,gemerkt,P,T}=await tieferLauf(K,{knopf:SAETZE.nein});
 const N=tiefNr(P);assert.deepEqual(gemerkt,[false]);for(const x of P.filter(b=>b.tiefer&&b.text))assert.ok(!T.includes(x.text),x.text);
 assert.ok(N.slice(0,-1).every(n=>!o.stellen.includes(n)));assert.equal(o.stellen.at(-1),N.at(-1),'Fortschritt reicht bis ans Ende');assert.equal(r.fertig,true)});

test('Vertiefung: gemerkte Wahl ohne Frage; Link in den Teil spielt ihn; ohne ctx.tiefer keine Frage',async()=>{const K=lade('probe-e'),P=Ku.bilder(K),txt=P.find(b=>b.tiefer&&b.text).text;
 const a=await tieferLauf(K,{merk:false});assert.deepEqual([a.frage.length,a.gemerkt.length,a.T.includes(txt)],[0,0,false]);
 const b=await tieferLauf(K,{merk:true});assert.deepEqual([b.frage.length,b.T.includes(txt)],[0,true]);
 const c=await tieferLauf(K,{merk:false,ab:tiefNr(P)[0]});assert.deepEqual([c.frage.length,c.T.includes(txt)],[0,true]);
 const o=ctxFuer(P.filter(b=>b.frage).map(b=>b.frage.m.replace(/[!?]+$/,'')));await spiele(o.ctx,K,{warte:w});assert.ok(!texte(o).some(t=>t.startsWith('Jetzt kommt eine Vertiefung')))});

test('Vertiefung je Teil (KU.9c): zwei tiefer-Teile, jeder mit eigener Frage und eigener Wahl',async()=>{const E=lade('probe-e'),t=E.teile,K={...E,teile:[t[0],t[1],t[5],t[2],t[3],t[4],{...t[5],k:'Noch ein Blick des Meisters',z:['Noch einmal ganz langsam.',...t[5].z.slice(1)]}]};
 const kap=Ku.kapitel(K).filter(x=>x.tiefer).map(x=>x.nr),P=Ku.bilder(K),txt=n=>P.filter(b=>b.tiefer&&b.teil==n&&b.text).map(b=>b.text);assert.equal(kap.length,2);
 const a=await tieferLauf(K,{knopf:[SAETZE.nein,SAETZE.ja]});assert.equal(a.frage.length,2,'jeder Teil fragt');assert.deepEqual(a.gemerkt,[false,true]);assert.deepEqual(a.o.tnr,kap);
 assert.ok(!a.T.some(s=>s==txt(2)[0]),'erster Teil ausgelassen');assert.ok(a.T.includes(txt(6)[0]),'zweiter Teil gespielt');assert.equal(a.r.fertig,true);
 const b=await tieferLauf(K,{merk:{[kap[0]]:true},knopf:SAETZE.nein});assert.equal(b.frage.length,1,'nur der Teil ohne gemerkte Wahl fragt');assert.deepEqual(b.o.tnr,[kap[1]]);
 assert.ok(b.T.includes(txt(2)[0]));assert.ok(!b.T.includes(txt(6)[0]));assert.equal(b.o.stellen.at(-1),P.at(-1).nr,'Fortschritt bis ans Ende');
 const c=await tieferLauf(K,{merk:{[kap[0]]:false,[kap[1]]:false}});assert.deepEqual([c.frage.length,c.T.includes(txt(2)[0]),c.T.includes(txt(6)[0])],[0,false,false])});

test('Vertiefung in der Mitte: Nein landet dort, wo der Kern weitergeht; Zurück und Vor lassen sie aus',async()=>{const E=lade('probe-e'),t=E.teile,K={...E,teile:[t[0],t[1],t[5],t[2],t[3],t[4]]};
 assert.deepEqual(Ku.pruefe(K),Ku.pruefe(E),'nicht schlechter als probe-e');const P=Ku.bilder(K),N=tiefNr(P),j=P.findIndex(b=>b.tiefer),h=P.findLastIndex(b=>b.tiefer)+1,vorher=P.slice(0,j).filter(b=>b.text).at(-1).text;
 assert.equal(P[h].k,t[2].k);assert.ok(P[h].frage);
 const {r,o,T}=await tieferLauf(K,{knopf:SAETZE.nein,zurueckAn:P[h].fen});
 const nach=o.stellen.slice(o.stellen.indexOf(N.at(-1))+1);assert.equal(nach[0],P[h].nr,'nach Nein der nächste Kernschritt');
 assert.ok(N.slice(0,-1).every(n=>!o.stellen.includes(n)),'Zurück führt nicht in die Vertiefung');assert.equal(T.filter(s=>s==vorher).length,2,'Zurück landet vor der Vertiefung');
 assert.equal(r.fertig,true);
 // Vor vom Schritt davor: im Fluss, also erst die Frage
 const P0=P.slice(0,j).filter(b=>b.text).at(-1);let v=0;const f=await tieferLauf(K,{knopf:SAETZE.ja,ab:P0.nr,bei:(o,s)=>{if(s==P0.text&&!v++)setImmediate(()=>o.druck('Vor'))}});
 assert.equal(f.frage.length,1);assert.ok(N.every(n=>f.o.stellen.includes(n)))});

// KU.7b: „Geht das hier?“ – antworten = je Stelle 'Ja'|'Nein'|'Beenden'; zuege wie bei ctxFuer
async function uebung(ids,antworten,zuege=[]){const M=lade('probe-m'),A=Ku.mischung(M),L=ids.map(i=>A.find(S=>S.id==`probe-m|${i}`)),fr=SAETZE.geht.replace('{name}','Das Läuferopfer auf h7'),G=[];
 const o=ctxFuer(zuege,{aktion:o=>{(o.bei??=[]).push([o.ges.at(-1).t,o.kn.map(k=>k[0])]);if(o.ges.at(-1).t==fr){const a=antworten.shift();setImmediate(()=>o.druck(a))}}});o.ctx.muster=e=>G.push(e);o.knVerlauf=[];const ac=o.ctx.acts;o.ctx.acts=l=>{ac(l);o.knVerlauf.push(o.kn.map(k=>k[0]))};
 const r=await uebe(o.ctx,M,L,{warte:w});return{M,L,o,r,G,T:texte(o),fr}}
const nach=(fen,zuege)=>{const c=new Chess(fen);for(const z of zuege)c.move(z);return c.fen()};

test('Geht das hier?: geht – Ja, dann der Schlüsselzug; die Folge wird gezeigt, ohne Leiste und Notation',async()=>{const{L,o,r,G,T,fr}=await uebung(['geht|1'],['Ja'],['Bxh7+']),S=L[0];
 assert.equal(T[0],fr);assert.ok(T.includes(SAETZE.gehtJa));assert.ok(T.includes(SAETZE.spielZug));assert.ok(T.includes(S.warum));
 assert.ok(o.sets.includes(nach(S.fen,[S.m,...S.folge])),'die ganze Folge steht auf dem Brett');
 assert.deepEqual(r,{fertig:true,stellen:[{id:'probe-m|geht|1',muster:'probe-m',geht:true,jaNein:true,zug:true,erst:true}]});assert.deepEqual(G,r.stellen);
 assert.ok(o.werte.length&&o.werte.every(f=>f==null),'Bewertungsleiste bleibt aus');assert.ok(o.zeilen.every(z=>z.h==0),'keine Notation');
 assert.equal(o.inputs,1,'vor Ja/Nein nimmt das Brett keinen Zug')});

test('Geht das hier?: gehtNicht mit falschem Ja – Bedingung als Überschrift, warum mit seinen Feldern, Widerlegung, „Besser ist“ mit grünem Pfeil, dann Weiter',async()=>{const{L,o,r,T}=await uebung(['nicht|1'],['Ja'],['Ne5']),S=L[0];
 assert.ok(T.includes(SAETZE.nichtDoch));const t='Bedingung: Springer nach e5 oder g5';assert.equal(SAETZE.fehlt.replace('{t}',Ku.bedingungKurz(S.bedingung)),t);assert.ok(T.includes(t),'Überschrift aus kurz');
 assert.ok(!T.some(x=>x.includes(S.bedingung.text)),'der Ja-Satz der Bedingung fällt weg');assert.ok(!o.hints.some(h=>h.join()=='e5,g5'),'keine Felder der Bedingung');assert.ok(o.hints.some(h=>h.join()=='f3,h7'),'Felder aus warum');
 const bs='Besser ist: Der Springer zieht von f3 nach e5.';assert.equal(SAETZE.besser.replace('{z}',Ku.zugWorte(S.fen,S.besser)),bs);assert.ok(T.indexOf(bs)>T.indexOf(SAETZE.stattdessen),'Besser ist nach dem Zug');
 assert.ok(T.indexOf(S.warum)>T.indexOf(t));const wid=nach(S.fen,[S.m,...S.folge]);assert.ok(o.sets.includes(wid),'Widerlegung vorgespielt');assert.ok(o.arrows.some(a=>a[0][2]=='#d62b1f'));
 assert.ok(T.indexOf(SAETZE.stattdessen)>T.indexOf(S.warum));assert.deepEqual(o.bei.find(x=>x[0]==t)[1],[SAETZE.beenden],'nach der Antwort kein Ja/Nein mehr');assert.ok(o.sets.includes(nach(S.fen,['Ne5'])));
 assert.ok(o.arrows.some(a=>a.length==1&&a[0].join()=='f3,e5,#15781b'),'grüner Pfeil für besser');
 assert.ok(o.knVerlauf.some(l=>l.join()==['Weiter',SAETZE.beenden].join()),'nach der Antwort Weiter und Beenden');
 assert.deepEqual(r.stellen[0],{id:'probe-m|nicht|1',muster:'probe-m',geht:false,jaNein:false,zug:true,erst:false})});

test('Geht das hier?: nach der Antwort wartet die Stelle auf Weiter; Beenden dort zählt die Stelle',async()=>{const M=lade('probe-m'),A=Ku.mischung(M),L=['geht|1','nicht|1'].map(i=>A.find(S=>S.id==`probe-m|${i}`));
 const fr=SAETZE.geht.replace('{name}','Das Läuferopfer auf h7'),ww=ms=>ms>=WEITER_MS?new Promise(()=>{}):w();
 const lauf=async knopf=>{let n=0;const o=ctxFuer(['Bxh7+','Ne5'],{aktion:o=>{if(o.ges.at(-1).t==fr)setImmediate(()=>o.druck(n++?'Nein':'Ja'))}}),q=uebe(o.ctx,M,L,{warte:ww});
  for(let k=0;k<400&&o.kn[0]?.[0]!='Weiter';k++)await w();const vor=o.ges.length;for(let k=0;k<30;k++)await w();
  assert.equal(o.ges.length,vor,'ohne Weiter geht es nicht weiter');assert.equal(o.ges.filter(g=>g.t==fr).length,1);o.druck(knopf);
  if(knopf=='Weiter'){for(let k=0;k<800&&o.kn[0]?.[0]!='Weiter'||o.ges.filter(g=>g.t==fr).length<2;k++)await w();o.druck('Weiter')}return[o,await q]};
 const[a,ra]=await lauf('Weiter');assert.equal(ra.fertig,true);assert.equal(ra.stellen.length,2);assert.equal(a.ges.filter(g=>g.t==fr).length,2);
 const[,rb]=await lauf(SAETZE.beenden);assert.equal(rb.fertig,false);assert.deepEqual(rb.stellen.map(e=>e.id),['probe-m|geht|1'])});

test('Kurse: zugWorte, felderIn, bedingungKurz',()=>{const S='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
 assert.equal(Ku.zugWorte(S,'Nf3'),'Der Springer zieht von g1 nach f3');assert.equal(Ku.zugWorte(S,'e4!'),'Der Bauer zieht von e2 nach e4');assert.equal(Ku.zugWorte(S,'Ke2'),null);
 assert.equal(Ku.zugWorte('r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4','O-O'),'die kurze Rochade');
 assert.equal(Ku.zugWorte('r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3','Qxf7#'),'Die Dame schlägt von h5 auf f7, matt');
 assert.equal(Ku.zugWorte('4k3/1P6/8/8/8/8/8/4K3 w - - 0 1','b8=Q+'),'Der Bauer zieht von b7 nach b8 und wird Dame, mit Schach');
 assert.deepEqual(Ku.felderIn('Der Läufer e7 deckt g5, die h-Linie ist zu, e7 und b1-h7.'),['e7','g5']);
 assert.equal(Ku.bedingungKurz({k:'x',text:'Dein Läufer schlägt auf h7.'}),'Dein Läufer schlägt auf h7.');
 assert.equal(Ku.bedingungKurz({k:'x',text:'Lang.',kurz:'Dame zur h-Linie'}),'Dame zur h-Linie');
 const M=lade('probe-m');assert.ok(Ku.pruefe({...M,bedingungen:[{...M.bedingungen[0],kurz:'x'.repeat(41)},...M.bedingungen.slice(1)]}).some(f=>f.includes('kurz')))});

test('Geht das hier?: falscher Zug – sonst, nach zwei Fehlversuchen Tipp mit Startfeld, nach dem dritten die Lösung',async()=>{const{o,r,T}=await uebung(['nicht|2'],['Nein'],['a3','a3','a3']);
 assert.ok(T.includes(SAETZE.nichtJa));assert.equal(T.filter(t=>t==SAETZE.sonst).length,3);const tp=T.findIndex(t=>t.includes(SAETZE.zugTipp.replace('{f}','b1')));
 assert.ok(tp>0&&T.indexOf(SAETZE.loesung)>tp);assert.ok(o.hints.some(h=>h.join()=='b1'));
 assert.deepEqual([r.stellen[0].jaNein,r.stellen[0].zug,r.stellen[0].erst],[true,false,false])});

test('Geht das hier?: geht mit falschem Nein zählt falsch; Beenden hört an der nächsten Stelle auf',async()=>{const{r,T}=await uebung(['geht|2','nicht|1'],['Nein','Beenden'],['Bxh7+']);
 assert.ok(T.includes(SAETZE.gehtDoch));assert.equal(r.fertig,false);assert.equal(r.stellen.length,1);assert.deepEqual([r.stellen[0].jaNein,r.stellen[0].zug,r.stellen[0].erst],[false,true,false])});

// KU.3: „Link zu dieser Stelle“ nur in der Pause und nur mit ctx.link; nennt die Nummer des stehenden Schritts
// KAI ku-ton1: feste Sätze aus SAETZE werden auch gesprochen (ctx.say bekommt nie v===null)
test('Ton: feste Sätze aus SAETZE nie nur als Schrift',async()=>{const fest=Object.values(SAETZE).map(s=>new RegExp('^'+s.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\\?\{\w+\\?\}/g,'.+')+'$'));
 const K=lade('probe-n'),a=ctxFuer(['Kd2','Ra8+','Rb1','Rh8#']);await spiele(a.ctx,K,{warte:w});
 const b=await uebung(['nicht|2'],['Nein'],['a3','a3','a3']),c=await uebung(['geht|1'],['Ja'],['Bxh7+']),d=await tieferLauf(lade('probe-e'),{knopf:SAETZE.nein});
 const ges=[a,b.o,c.o,d.o].flatMap(o=>o.ges).filter(g=>fest.some(r=>r.test(g.t)||r.test(String(g.t).replace(/^Tipp: /,''))));
 for(const s of [SAETZE.richtig,SAETZE.sonst,SAETZE.loesung,SAETZE.nichtJa,SAETZE.gehtJa,SAETZE.spielZug,SAETZE.stattdessen])assert.ok(ges.some(g=>g.t==s),s);
 assert.ok(ges.some(g=>g.t.startsWith('Geht „'))&&ges.some(g=>g.t.startsWith('Jetzt kommt eine Vertiefung'))&&ges.some(g=>g.t.startsWith('Tipp: Die Figur')));
 assert.deepEqual(ges.filter(g=>g.v===null).map(g=>g.t),[])});

test('Kurslauf: Link zu dieser Stelle in der Pause',async()=>{const K=lade('probe-n'),L='Link zu dieser Stelle',links=[];
 const o=ctxFuer(['Ra7','Rh8#'],{aktion:o=>{if(o.ges.length==1){assert.equal(o.kn.some(k=>k[0]==L),false,'im Lauf kein Link');o.druck('Pause')}}});o.ctx.link=nr=>links.push(nr);
 const q=spiele(o.ctx,K,{warte:w});for(let k=0;k<20;k++)await w();
 assert.equal(o.kn.at(-1)[0],L);o.druck(L);assert.deepEqual(links,[o.stellen.at(-1)]);assert.equal(links[0],1);
 o.druck('Weiter');await q;
 const o2=ctxFuer(['Ra7','Rh8#'],{aktion:o=>{if(o.ges.length==1)o.druck('Pause')}}),q2=spiele(o2.ctx,K,{warte:w});for(let k=0;k<20;k++)await w();
 assert.equal(o2.kn.some(k=>k[0]==L),false,'ohne ctx.link kein Knopf');o2.druck('Weiter');await q2});

// Übungen nach dem Film (uebung, uebungEnde)
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const stellung=(fen,...z)=>{const c=new Chess(fen);let m;for(const x of z)m=c.move(x);return{c,m}};
function ctxUeb(zuege,{engine,bewerte}={}){const o=ctxFuer(zuege);o.bew=0;if(engine)o.ctx.engine=engine;if(bewerte)o.ctx.bewerte=f=>{o.bew++;return bewerte(f)};return o}

test('Übung matt (probe-n): Gegner aus baum, Matt vor zuege, ohne Bewertung',async()=>{const u=lade('probe-n').ueben[0],o=ctxUeb(['Ra7','Rh8#'],{bewerte:()=>0});
 const r=await spieleUebung(o.ctx,u);assert.deepEqual(r,{ziel:'matt',bestanden:true,n:2});assert.equal(o.bew,0);
 const T=texte(o);assert.ok(T.includes(u.text));assert.ok(T.includes(SAETZE.hoechstens.replace('{n}',u.zuege)));assert.equal(T.at(-1),SAETZE.ueMatt);
 assert.equal(stellung(u.fen,'Ra7','Kf8').c.fen(),o.sets.at(-2),'Kf8 aus baum');assert.ok(o.werte.every(f=>f==null),'Leiste aus');assert.ok(o.zeilen.every(z=>!z.h),'keine Notation')});

test('Übung matt: Züge um ohne Matt',async()=>{const u={...lade('probe-n').ueben[0],zuege:1},o=ctxUeb(['Ra7']);
 const r=await spieleUebung(o.ctx,u);assert.equal(r.bestanden,false);assert.equal(texte(o).at(-1),SAETZE.ueZuegeUm)});

test('Übung halten (Weiß): zielText vorher, genau eine Bewertung nach zuege eigenen Zügen, Gegner von der Engine',async()=>{
 const u={fen:START,seite:'w',ziel:'halten',zuege:2,schwelle:-.5,text:'Spiel den Plan.'},gef=[],o=ctxUeb(['e4','Nf3'],{engine:f=>{gef.push(f);return new Chess(f).turn()=='b'&&gef.length==1?'e5':'Nc6'},bewerte:()=>-30});
 const r=await spieleUebung(o.ctx,u);assert.equal(o.bew,1);assert.equal(gef.length,1,'nach dem letzten eigenen Zug kein Gegenzug mehr');
 assert.deepEqual(r,{ziel:'halten',bestanden:true,n:2,v:-.3});const T=texte(o);assert.ok(T.includes(Ku.zielText(u)));assert.ok(T.at(-1).startsWith('Geschafft.'))});

test('Übung halten (Schwarz): Vorzeichen aus Sicht der Übungsseite',async()=>{const f=stellung(START,'e4').c.fen(),u={fen:f,seite:'b',ziel:'halten',zuege:1,schwelle:-.5,text:'Halte.'};
 const o=ctxUeb(['e5'],{bewerte:()=>80});const r=await spieleUebung(o.ctx,u);assert.equal(r.bestanden,false);assert.equal(r.v,-.8);assert.ok(texte(o).at(-1).startsWith('Noch nicht.'));
 const o2=ctxUeb(['e5'],{bewerte:()=>-80});assert.equal((await spieleUebung(o2.ctx,u)).bestanden,true)});

test('Übung halten: Matt vor zuege beendet ohne Engine',async()=>{const f=stellung(START,'f3','e5','g4').c.fen(),u={fen:f,seite:'b',ziel:'halten',zuege:15,schwelle:0,text:'Halte.'};
 const o=ctxUeb(['Qh4#'],{bewerte:()=>{throw new Error('nicht rufen')}});const r=await spieleUebung(o.ctx,u);assert.equal(r.bestanden,true);assert.equal(o.bew,0);assert.equal(r.n,1)});

test('Übung: ohne Bewertung bleibt halten offen, ohne Gegner endet sie mit Hinweis',async()=>{const u={fen:START,seite:'w',ziel:'halten',zuege:1,schwelle:0,text:'Halte.'};
 const o=ctxUeb(['e4']);const r=await spieleUebung(o.ctx,u);assert.equal(r.bestanden,null);assert.equal(texte(o).at(-1),SAETZE.ohneWert);
 const o2=ctxUeb(['e4']);const r2=await spieleUebung(o2.ctx,{...u,zuege:3});assert.equal(r2.bestanden,null);assert.equal(texte(o2).at(-1),SAETZE.ohneGegner)});

test('Übung: Beenden und Neu beginnen',async()=>{const u=lade('probe-n').ueben[0],o=ctxUeb([]);const q=spieleUebung(o.ctx,u);for(let k=0;k<5;k++)await w();
 o.druck(SAETZE.beenden);assert.deepEqual(await q,{ziel:'matt',bestanden:null,n:0});
 const o2=ctxUeb(['Ra7']);const q2=spieleUebung(o2.ctx,u);for(let k=0;k<10;k++)await w();const vorher=o2.sets.filter(f=>f==u.fen).length;
 o2.druck(SAETZE.neu);for(let k=0;k<5;k++)await w();assert.equal(o2.sets.filter(f=>f==u.fen).length,vorher+1,'Stellung von vorn');
 o2.druck(SAETZE.beenden);assert.equal((await q2).n,0)});

test('uebungEnde: Ziele',()=>{const ich={seite:'w'};
 let x=stellung('7k/4P3/8/8/8/8/8/K7 w - - 0 1','e8=Q+');assert.equal(uebungEnde({...ich,ziel:'umwandlung'},x.c,1,x.m).bestanden,true);
 x=stellung(START,'f3','e5','g4','Qh4#');assert.deepEqual(uebungEnde({...ich,ziel:'matt'},x.c,2,x.m),{bestanden:false,satz:SAETZE.ueMattGegner});
 assert.deepEqual(uebungEnde({...ich,ziel:'remis'},x.c,2,x.m),{bestanden:false,satz:SAETZE.ueMattGegner});
 x=stellung(START,'e4');const g={...ich,ziel:'gewinn',zuege:1};assert.deepEqual(uebungEnde(g,x.c,1,x.m),{bewerten:true});
 assert.equal(uebungEnde(g,x.c,1,x.m,GEWINN*100).bestanden,true);assert.equal(uebungEnde(g,x.c,1,x.m,100).bestanden,false);assert.equal(uebungEnde(g,x.c,1,x.m,null).bestanden,false);
 assert.equal(uebungEnde({...g,zuege:2},x.c,1,x.m),null,'vor zuege weiter');
 const r={...ich,ziel:'remis'};assert.equal(uebungEnde(r,x.c,11,x.m),null,'remis ohne zuege: 12');assert.equal(uebungEnde(r,x.c,12,x.m,-100).bestanden,true);
 assert.equal(uebungEnde(r,x.c,12,x.m,-300).bestanden,false);assert.equal(uebungEnde(r,x.c,12,x.m,null).bestanden,true);
 x=stellung('k7/8/2Q5/8/8/8/8/K7 w - - 0 1','Qb6');assert.equal(x.c.isStalemate(),true);assert.equal(uebungEnde({...ich,ziel:'matt'},x.c,1,x.m).satz,SAETZE.ueZuEnde);
 assert.equal(uebungEnde({...ich,ziel:'remis'},x.c,1,x.m).bestanden,true)});

// KU.7b: Verweis „Das kennst du aus …“ – Teil-Verweis gilt an jedem Bild des Teils, Schritt-Verweis nur an seinem Bild; Link nur, wenn der Kurs im Index steht
test('Verweis: verweisAm und planNamen',()=>{const K=structuredClone(lade('probe-n'));K.teile[0].muster=['m-x'];
 const P=Ku.bilder(K),ix=[{id:'m-x',titel:'Das X-Muster'}];
 for(const n of P.keys())assert.deepEqual(Ku.verweisAm(K,P,n,ix),[{id:'m-x',titel:'Das X-Muster',kurs:true}],'jedes Bild des Teils');
 assert.deepEqual(Ku.verweisAm(K,P,0,[],{'m-x':'X'}),[{id:'m-x',titel:'X',kurs:false}],'ohne Kurs nur Text mit Planname');
 assert.deepEqual(Ku.verweisAm(K,P,0,null,null),[],'ohne Namen kein Verweis');assert.deepEqual(Ku.verweisAm(K,P,P.length,ix),[]);
 const L=lade('probe-n'),Q=Ku.bilder(L);assert.ok(Q.every((b,n)=>!Ku.verweisAm(L,Q,n,ix).length),'ohne muster nichts');
 assert.deepEqual(Ku.verweisAm(L,[{...Q[0],muster:['m-x','m-x']}],0,ix).length,1,'Schritt-Verweis, doppelt nur einmal');
 assert.deepEqual(Ku.planNamen({kurse:[{id:'e-a',name:'A'}],auswahl:{kandidaten:[{id:'e-b',name:'B'},{id:'e-c'}]}},{muster:[{id:'m-y',name:'Y'}]},null),{'e-a':'A','e-b':'B','m-y':'Y'})});

function ctxVerweis(index,namen,{verweis=true}={}){const o=ctxFuer(['Ra7','Rh8#']),acts=o.ctx.acts;o.alle=[];o.sprung=[];o.ctx.acts=l=>{o.alle.push(...l.filter(Boolean).map(k=>k[0]));acts(l)};
 if(index!==undefined)o.ctx.index=index;if(namen)o.ctx.namen=namen;if(verweis)o.ctx.verweis=(id,nr)=>o.sprung.push([id,nr]);return o}
const mitMuster=()=>{const K=structuredClone(lade('probe-n'));K.teile[0].muster=['m-x'];return K};
const satz=t=>SAETZE.kennst.replace('{t}',t),knopf=t=>SAETZE.zumKurs.replace('{t}',t);

test('Verweis im Film: Satz einmal je Teil, Knopf mit Kurs führt über ctx.verweis(id, nr)',async()=>{const K=mitMuster(),o=ctxVerweis([{id:'m-x',titel:'Das X-Muster'}]);
 let gedrueckt=false;o.ctx.say=((say)=>(t,c,v)=>{say(t,c,v);if(t==satz('Das X-Muster')&&!gedrueckt){gedrueckt=true;assert.ok(o.kn.some(k=>k[0]==knopf('Das X-Muster')),'Knopf steht beim Satz');o.druck(knopf('Das X-Muster'))}})(o.ctx.say);
 const r=await spiele(o.ctx,K,{warte:w});assert.equal(r.fertig,true);
 assert.equal(texte(o).filter(t=>t==satz('Das X-Muster')).length,1,'nur einmal gesprochen');
 assert.deepEqual(o.sprung,[['m-x',1]],'Sprung mit der Nummer des Schritts');
 const P=Ku.bilder(K),erstes=texte(o).indexOf(P.find(b=>b.text).text);assert.ok(texte(o).indexOf(satz('Das X-Muster'))>erstes,'nach dem Satz des Bilds')});

test('Verweis im Film: ohne Kurs nur Text, ohne ctx.verweis kein Knopf, ohne ctx.index nichts',async()=>{
 let o=ctxVerweis([],{'m-x':'X'});await spiele(o.ctx,mitMuster(),{warte:w});assert.ok(texte(o).includes(satz('X')));assert.ok(!o.alle.some(t=>t.startsWith('Zu „')),'ohne Kurs kein Knopf');
 o=ctxVerweis([{id:'m-x',titel:'Das X-Muster'}],null,{verweis:false});await spiele(o.ctx,mitMuster(),{warte:w});assert.ok(texte(o).includes(satz('Das X-Muster')));assert.ok(!o.alle.some(t=>t.startsWith('Zu „')));
 o=ctxVerweis(undefined);await spiele(o.ctx,mitMuster(),{warte:w});assert.ok(!texte(o).some(t=>t.startsWith('Das kennst du')));assert.ok(!o.alle.some(t=>t.startsWith('Zu „')));
 o=ctxVerweis([{id:'m-x',titel:'Das X-Muster'}]);await spiele(o.ctx,lade('probe-n'),{warte:w});assert.ok(!texte(o).some(t=>t.startsWith('Das kennst du')),'Kurs ohne muster')});

// KU.7b (ku-index2): Musterkurs nennt am ersten Bild die Eröffnungen aus in – mit Kurs im Index als Knopf (ctx.verweis), geplante nur im Satz
test('Eröffnungen aus in: inVerweise, aufzaehlen, planNamen mit linien',()=>{const M=lade('probe-m');
 assert.deepEqual(Ku.inVerweise(M,[{id:'probe-e',titel:'Probe E'}]),[{id:'probe-e',titel:'Probe E',kurs:true}]);
 assert.deepEqual(Ku.inVerweise(M,[{id:'probe-e',titel:'Probe E lang'}],{'probe-e':'E'}),[{id:'probe-e',titel:'E',kurs:true}],'kurzer Name vor Titel');
 assert.deepEqual(Ku.inVerweise(M,[],{'probe-e':'E'}),[{id:'probe-e',titel:'E',kurs:false}],'geplant: nur Text');
 assert.deepEqual(Ku.inVerweise(M,[],null),[],'ohne Namen nichts');assert.deepEqual(Ku.inVerweise({...lade('probe-n'),in:['probe-e']},[{id:'probe-e',titel:'E'}]),[],'kein Musterkurs');
 assert.equal(Ku.aufzaehlen(['A']),'„A“');assert.equal(Ku.aufzaehlen(['A','B','C']),'„A“, „B“ und „C“');
 assert.deepEqual(Ku.planNamen({systeme:[{id:'colle',name:'Colle lang'},{id:'x',name:'X'}]},{kurse:[{id:'e-colle',name:'Colle'}]}),{'e-colle':'Colle','e-x':'X'},'Plan gewinnt vor linien')});
const kommt=t=>KOMMT_IN.replace('{t}',t),istKommt=t=>t.startsWith(KOMMT_IN.split('{')[0]);
// Lauf von M mit Index, Namen und ctx.verweis (Sprünge in q.sprung); drueck: Knopftext, der beim Satz satzDa gedrückt wird
async function lauf(M,index,namen,{verweis=true,satzDa,drueck,zuege=['Bxh7+']}={}){const q=ctxFuer(zuege),acts=q.ctx.acts,say=q.ctx.say;q.alle=[];q.sprung=[];q.knopfDa=false;
 q.ctx.acts=l=>{q.alle.push(...l.filter(Boolean).map(k=>k[0]));acts(l)};if(index!==undefined)q.ctx.index=index;if(namen)q.ctx.namen=namen;if(verweis)q.ctx.verweis=(id,nr)=>q.sprung.push([id,nr]);
 q.ctx.say=(t,c,v)=>{say(t,c,v);if(t==satzDa&&!q.knopfDa){q.knopfDa=q.kn.some(k=>k[0]==drueck);if(q.knopfDa)q.druck(drueck)}};q.r=await spiele(q.ctx,M,{warte:w});return q}
test('Eröffnungen aus in im Film: Satz einmal am ersten Bild, Knopf nur mit Kurs, ohne ctx.index nichts',async()=>{const M=lade('probe-m'),erst=Ku.bilder(M).find(b=>!b.frage),S=kommt('„Probe E“');
 let o=await lauf(M,[{id:'probe-e',titel:'Probe E'}],null,{satzDa:S,drueck:knopf('Probe E')});assert.equal(o.r.fertig,true);assert.ok(o.knopfDa,'Knopf steht beim Satz');
 assert.equal(texte(o).filter(t=>t==S).length,1,'einmal gesprochen');assert.ok(!texte(o).some(t=>t.startsWith('Das kennst du')),'kein „Das kennst du aus“ für in');assert.ok(texte(o).indexOf(S)>texte(o).indexOf(erst.text),'nach dem Satz des Bilds');
 assert.deepEqual(o.sprung,[['probe-e',erst.nr]],'Sprung mit der Nummer des ersten Schritts');
 o=await lauf(M,[],{'probe-e':'Colle'});assert.ok(texte(o).includes(kommt('„Colle“')),'geplant: Satz mit Namen');assert.ok(!o.alle.some(t=>t.startsWith('Zu „')),'ohne Kurs kein Knopf');
 o=await lauf(M,[{id:'probe-e',titel:'Probe E'}],null,{verweis:false});assert.ok(texte(o).includes(kommt('„Probe E“')));assert.ok(!o.alle.some(t=>t.startsWith('Zu „')),'ohne ctx.verweis kein Knopf');
 o=await lauf(M,undefined);assert.ok(!texte(o).some(istKommt),'ohne ctx.index nichts');
 o=await lauf({...lade('probe-n'),in:['probe-e']},[{id:'probe-e',titel:'Probe E'}],null,{zuege:['Ra7','Rh8#']});assert.ok(!texte(o).some(istKommt),'kein Musterkurs')});
