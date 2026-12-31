// GE.5/GE.6: Nach jeder Antwort die Folge am Brett, je Ort eigene Sätze, „Besser als … ist für …“, Leiste mit Werten, Bilanz in Worten.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {Chess} from '../chess.js';
import * as Kp from '../kapitel.js';import {KAPITEL as G} from '../kapitel/goering.js';import {KAPITEL as V} from '../kapitel/vorstoss.js';
const json=n=>JSON.parse(fs.readFileSync(new URL('../kapitel/'+n,import.meta.url)));
// Beide Kapitel: Göring und Caro-Kann-Vorstoß (alle Orte und freien Züge, GE.5 Test)
const KAP=[G,V].map(K=>{const T=Kp.lade(K,json(K.id+'.json'));return{K,T,W:json(K.id+'-folgen.json').wert,ORTE:[...T.orte,...T.frei]}});
const [{T,W,ORTE}]=KAP,arten=o=>o.frei?['f']:['f','b'];
// Stellungen einer Folge: Startstellung und nach jedem Halbzug, dazu die gezogenen Züge
function lauf(F){const t=F.teile[0],c=new Chess;for(const m of t.s.split(' ').filter(Boolean))c.move(m);const P=[c.fen()],Z=[];for(const{san}of Kp.halbzuege(t.z)){Z.push(c.move(san));P.push(c.fen())}return{P,Z,c}}
const FIG={Bauer:'p',Bauern:'p',Springer:'n',Läufer:'b',Turm:'r',Dame:'q',König:'k'},NOT={S:'n',L:'b',T:'r',D:'q',K:'k'};
// Jede Nennung „Figur (auf|nach|von) Feld“ oder „Sd8“ stimmt in einer Stellung; jedes nackte Feld ist besetzt, Start oder Ziel eines Zuges oder Ziel eines Pfeils
// ziele: Felder, auf die in diesem oder einem späteren Schritt eine Figur zieht („Der Springer geht nach g4“), sonst muss die Figur schon dort stehen
function pruefe(text,P,Z,pfeile,wo,ziele=null){const auf=(t,f)=>P.some(p=>{const c=new Chess(p),x=c.get(f);return x&&x.type==t});
 for(const[,n,pr,f]of text.matchAll(/\b(Bauer|Bauern|Springer|Läufer|Turm|Dame|König)\s+(auf |nach |von )?([a-h][1-8])\b/g))assert.ok(auf(FIG[n],f)||pr=='nach '&&ziele?.has(FIG[n]+f),`${wo}: „${n} ${f}“ stimmt in keiner Stellung bis hierher: ${text}`);
 for(const[,n,f]of text.matchAll(/\b([SLTDK])x?([a-h][1-8])/g))assert.ok(auf(NOT[n],f),`${wo}: „${n}${f}“ stimmt in keiner Stellung der Folge: ${text}`);
 const felder=new Set([...Z.flatMap(m=>[m.from,m.to]),...pfeile]);
 for(const[,f]of text.matchAll(/(?:^|[\s(])([a-h][1-8])(?=[\s.,)]|$)/g))assert.ok(felder.has(f)||P.some(p=>new Chess(p).get(f)),`${wo}: Feld ${f} kommt in der Folge nicht vor: ${text}`)}

for(const{K,T,ORTE}of KAP)test(`Jeder Ort und jeder freie Zug im Kapitel ${K.id} hat eine eigene Folge: legal, zwei bis vier Züge je Seite (außer Matt), Sätze mit Grund`,()=>{
 assert.equal(new Set(ORTE.flatMap(o=>arten(o).map(a=>Kp.ortFolge(T,o,a).id))).size,ORTE.reduce((n,o)=>n+arten(o).length,0),'jede Folge hat eine eigene ID (Ort und Zug)');
 for(const o of ORTE){assert.ok(o.zeig?.f?.length,`${o.falle.id} ${o.weg}: Folge f fehlt`);if(!o.frei)assert.ok(o.zeig.b?.length,`${o.falle.id} ${o.weg}: besserer Zug b fehlt`);
  for(const a of arten(o)){const F=Kp.ortFolge(T,o,a),{Z,c}=lauf(F);assert.ok(Z.length>=4&&Z.length<=9||c.isCheckmate(),`${o.falle.id} ${o.weg}|${o.zug} ${a}: ${Z.length} Halbzüge, nötig zwei bis vier Züge je Seite (außer Matt)`);
   for(const x of o.zeig[a])if(typeof x!='string')assert.ok(x[1]&&/^[A-ZÄÖÜ].*[.!?]$/.test(x[1]),`${o.falle.id} ${a}: jeder Schritt hat einen ganzen Satz: ${x[1]}`)}}});

test('„Am besten ist:“ steht nie allein: der bessere Zug nennt Seite, ersetzten Zug und Zugnummer, das Brett steht dafür auf der Stellung davor',()=>{
 assert.equal(Kp.SATZ.besser,undefined);assert.ok(!Kp.texte(G).some(t=>/^Am besten ist:?$/.test(t)));
 for(const{K,T}of KAP)for(const o of T.orte){const b=o.zeig.b[0],F=Kp.ortFolge(T,o,'b');assert.equal(F.teile[0].s,(K.start+' '+o.weg).trim(),'Brett auf der Stellung vor dem Köder');
  assert.ok(b[1].startsWith(Kp.besserSatz(Kp.stellung(T,o.weg),o.zug,b[0].split(' ')[0])),`${o.falle.id}: ${b[1]}`)}
 assert.equal(Kp.besserSatz(Kp.stellung(T,'dxc3 Nxc3 d6 Bc4 Bg4 Qb3'),'Bxf3','Qd7'),'Besser als 7… Lxf3 ist für Schwarz 7… Dd7.','Antwort ge-bestens1');
 assert.equal(Kp.besserSatz(Kp.stellung(T,'Nf6 e5 Nd5 cxd4 Bb4+'),'Nc3','Bd2'),'Besser als 7. Sc3 ist für Weiß 7. Ld2.')});

for(const{K,T,ORTE}of KAP)test(`Texte zu einer Falle nennen nur Figuren und Felder, die in dieser Stellung oder ihrer Folge stimmen (${K.id}: alle Orte und freien Züge)`,()=>{
 for(const o of ORTE){const L=arten(o).map(a=>{const F=Kp.ortFolge(T,o,a);return{a,...lauf(F),F}}),alle={P:L.flatMap(l=>l.P),Z:L.flatMap(l=>l.Z)};
  const pf=x=>(x[2]?.a||'').split(' ').filter(Boolean).flatMap(p=>[p.slice(0,2),p.slice(2,4)]);
  pruefe(o.text,[Kp.stellung(T,o.weg).fen(),...alle.P],alle.Z,[],`${o.falle.id} ${o.weg}|${o.zug} Text`);
  for(const l of L)for(const x of o.zeig[l.a]){if(typeof x=='string')continue;
   // GE.5 (a), Zeitform: ein Satz spricht über die Stellung nach seinem Schritt und davor; was erst später geschieht, nur als Ziel („nach g4“).
   // Stellungen vor und nach dem Köder (der ersetzte Zug) und dieser Folge bis zum Ende des Schritts, Felder aus Zügen und Pfeilen
   {const bis=Kp.halbzuege(o.zeig[l.a].slice(0,o.zeig[l.a].indexOf(x)+1)).length,ziele=new Set(l.Z.slice(bis-x[0].split(' ').filter(Boolean).length).map(m=>m.piece+m.to));
    pruefe(x[1],[Kp.stellung(T,o.weg).fen(),Kp.stellung(T,o.weg+' '+o.zug).fen(),...l.P.slice(0,bis+1)],l.Z,pf(x),`${o.falle.id} ${l.a} „${x[0]}“`,ziele)}}}});

test('Beispiele des Eigentümers stimmen: Dame b3 bis zum Matt, 7.e5 mit Sg4 und Dd5+, Sg5 gegen f7 mit +3,5',()=>{
 const ort=(weg,zug)=>ORTE.find(o=>o.weg==weg&&o.zug==zug),z=(o,a)=>Kp.halbzuege(o.zeig[a]).map(h=>h.san).join(' ');
 const db3=ort('dxc3 Nxc3 d6 Bc4 Bg4 Qb3','Bxf3');assert.equal(z(db3,'f'),'Bxf7+ Ke7 Qe6#','8…Ke7 9.De6 matt wirklich zeigen');assert.ok(lauf(Kp.ortFolge(T,db3,'f')).c.isCheckmate());
 assert.ok(!Kp.texte(G).some(t=>/oft geht eine Figur verloren/.test(t)),'kein allgemeiner Strafe-Text mehr');
 const e5=ort('dxc3 Nxc3 Bc5 Bc4','Nf6');assert.equal(z(e5,'f'),'e5 Ng4 Bxf7+ Kxf7 Qd5+ Kf8 Qxc5+');
 const t=Kp.halbzuege(e5.zeig.f);assert.match(t[1].t,/greift er f2 an/,'Drohung des Gegners vor dem eigenen Zug');assert.match(t[0].t,/^Der Bauer greift den Springer f6 an/,'Gegenwart: erst e5 steht auf dem Brett');
 const g5=ort('dxc3 Bc4 cxb2 Bxb2 d6 O-O','Nf6');assert.equal(z(g5,'f'),'Ng5 Be6 Nxe6 fxe6 Bxe6');
 const F=Kp.ortFolge(T,g5,'f'),w=Kp.folgeWerte(T,F,W),{c}=lauf(F);assert.ok(w[c.fen()]>=300,'nach Lxe6 steht Weiß um mehr als drei Bauern besser');
 assert.equal(Kp.materialSatz(Kp.stellung(T,g5.weg).fen(),'w'),'Beim Material hat Weiß zwei Bauern weniger.');
 assert.deepEqual(Kp.bilanz(0,350,Kp.stellung(T,g5.weg).fen()),['Vorher stand es ausgeglichen.','Jetzt steht Weiß um dreieinhalb Bauern besser.','Beim Material hat Weiß zwei Bauern weniger.'])});

test('Leiste: jede Stellung jeder Folge hat einen Wert (Tiefe 24 aus kapitel/<id>-folgen.json, sonst Baum), Matt auf dem Brett als Matt',()=>{
 for(const{T,W,ORTE}of KAP)for(const o of ORTE)for(const a of arten(o)){const F=Kp.ortFolge(T,o,a),w=Kp.folgeWerte(T,F,W),{P}=lauf(F);for(const p of P)assert.ok(Number.isFinite(w[p]),`${o.falle.id} ${a}: kein Wert für ${p}`)}
 const db3=T.orte.find(o=>o.zug=='Bxf3'),F=Kp.ortFolge(T,db3,'f'),w=Kp.folgeWerte(T,F,W);assert.equal(w[lauf(F).c.fen()],1e4);
 assert.deepEqual(Kp.bilanz(100,1e4,lauf(F).c.fen()),['Vorher stand Weiß um einen Bauern besser.','Schwarz ist matt.'])});

test('Bilanz in Worten: endlich viele ganze Sätze, alle in texte() (Aufnahme als ganze Clips)',()=>{
 assert.equal(Kp.wertSatz(20),'Jetzt ist es ausgeglichen.');assert.equal(Kp.wertSatz(-160,false),'Vorher stand Schwarz um anderthalb Bauern besser.');assert.equal(Kp.wertSatz(900),'Jetzt steht Weiß um mehr als fünf Bauern besser.');
 assert.equal(Kp.materialSatz('4k3/8/8/8/8/8/8/R3K3 w - - 0 1','w'),'Beim Material hat Weiß einen Turm mehr.');assert.equal(Kp.materialSatz('rn2k3/pp6/8/8/8/8/8/R3K3 w - - 0 1','b'),'Beim Material hat Schwarz eine Figur und zwei Bauern mehr.');
 assert.equal(Kp.materialSatz('4k3/8/8/8/8/8/PP6/1N2K3 w - - 0 1','w'),'Beim Material hat Weiß eine Figur und zwei Bauern mehr.');
 for(const{K,T,W,ORTE}of KAP){const X=new Set(Kp.texte(K));for(const t of Kp.wertSaetze())assert.ok(X.has(t),t);
 for(const o of ORTE)for(const a of arten(o)){const F=Kp.ortFolge(T,o,a),w=Kp.folgeWerte(T,F,W),{c}=lauf(F),v0=Kp.folgeWerte(T,Kp.ortFolge(T,{...o,zeig:{b:[]}},'b'),W)[Kp.stellung(T,o.weg).fen()];
  for(const t of Kp.bilanz(v0,w[c.fen()],c.fen()))assert.ok(X.has(t),`${o.falle.id} ${a}: „${t}“ fehlt in texte()`);for(const x of o.zeig[a])assert.ok(X.has(typeof x=='string'?x:x[1]))}}});

// Fallen-Blick mit gestelltem Abspieler: nach jeder Antwort die Folge, bei einer Falle Strafe und besserer Zug, Leiste leer bis zur Antwort
test('Fallen-Blick: nach jeder Antwort, richtig oder falsch, Falle oder guter Zug, spielt das Brett die Folge; erst danach „Weiter“',async()=>{
 for(const sagt of['g','f']){const log=[],gezeigt=[],werte=[];let fen=null,frage=0;const B={game:new Chess(),set(f){fen=f;this.game=new Chess(f)},arrows(){},badge(){},hint(){}};
  const ctx={B,say:t=>log.push(t),ask(){},acts(){},bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},still:async()=>{},pause:async()=>{},wert:w=>werte.push(w),W,
   zeig:async(F,w)=>{gezeigt.push(F.id);assert.ok(Object.keys(w).length>1,'Werte für die Leiste');werte.push(w[F.teile[0].s])},
   choose:async l=>{if(l.some(x=>x[1]=='f')){frage++;assert.equal(werte.at(-1),null,'Leiste leer vor der Antwort');return sagt}assert.equal(l[0][0],'Weiter');assert.ok(l.some(x=>x[0]==Kp.NOCHMAL));return 1},
   input:async()=>{const s=T.orte.find(o=>Kp.stellung(T,o.weg+' '+o.zug).fen()==fen);return{m:new Chess(fen).move(Kp.halbzuege(s.zeig.f)[0].san)}},analyse:async()=>{throw new Error('kein Stockfish')}};
  const r=await Kp.blick(ctx,T,G.fallen,{n:12});assert.equal(frage,r.von);
  const f=gezeigt.filter(i=>i.endsWith(':f')).length,b=gezeigt.filter(i=>i.endsWith(':b')).length;assert.equal(f,r.von,'jede Antwort zeigt eine Folge');assert.ok(b>=1&&b<f,'bei Fallen zusätzlich der bessere Zug');
  assert.ok(log.some(t=>/^(Vorher|Jetzt)/.test(t)),'Bilanz in Worten');assert.ok(!log.includes('Am besten ist:'))}});

test('Ohne Abspieler (ctx.zeig fehlt) und ohne Daten (anderes Kapitel): die Folge kommt aus dem Baum, der bessere Zug als ganzer Satz',()=>{
 const o={...T.orte[0],zeig:undefined},F=Kp.ortFolge(T,o,'f'),B=Kp.ortFolge(T,o,'b');assert.deepEqual(Kp.halbzuege(F.teile[0].z).map(h=>h.san),Kp.folge(T,Kp.kante(T,o.n,o.zug)[4],4));
 assert.equal(B.teile[0].z[0][1],Kp.besserSatz(Kp.stellung(T,o.weg),o.zug,T.k[o.n][0][0]))});

// GE.5 in der Partie: Nach der Strafe spielt der Coach die gezeigte Folge weiter, und sein Satz (etwa eine Drohung) kommt, bevor der Lernende zieht
test('Partie: nach dem Köder sagt der Coach je Zug den Satz des Ortes, seine eigenen vor dem nächsten Zug des Lernenden; kein allgemeiner Strafe-Text',async()=>{
 const zufall=Math.random;Math.random=()=>0;try{const E=[];let fen=new Chess().fen();const B={game:new Chess(),set(f){fen=f;this.game=new Chess(f)},arrows(){},hint(){}};
  const o=T.orte.find(x=>x.falle.id=='lxf7-sg5'&&x.weg=='dxc3 Nxc3 Bb4 Bc4 Nf6 e5'),S=Kp.halbzuege(o.zeig.f);
  const ctx={B,kap:{f:{},s:{}},tag:100,say:t=>E.push(['say',t]),zeig:async F=>{E.push(['zeig',F.id,F.side])},ask(){},acts(){},line(){},tick(){},alive(){},save(){},talk:{replaceChildren(){}},still:async()=>{},pause:async()=>{},sprungEnde(){},wert(){},W,
   choose:async()=>1,analyse:async()=>{throw new Error('kein Stockfish nötig')},brich(){},
   input:async()=>{E.push(['zug',fen]);
    const alle=(G.start+' '+o.weg+' '+o.zug+' '+S.map(x=>x.san).join(' ')).split(' '),z=new Chess();let i=0;for(const m of alle){if(z.fen()==fen)break;z.move(m);i++}
    return i<alle.length&&z.fen()==fen?{m:new Chess(fen).move(alle[i])}:{aus:true}}};
  await Kp.spiel(ctx,T,{ich:'w',fallen:[o.falle]});
  const sagt=E.filter(e=>e[0]=='say').map(e=>e[1]);assert.ok(sagt.includes(Kp.SATZ.bestraft),'Strafe gefunden');assert.ok(!sagt.includes(o.falle.strafe),'kein allgemeiner Strafe-Text');
  for(const x of S.filter(x=>x.t))assert.ok(sagt.includes(x.t),'Satz fehlt: '+x.t);
  const b=E.findIndex(e=>e[1]==Kp.SATZ.bestraft),z=E.findIndex(e=>e[0]=='zeig');assert.ok(b>0&&z>b&&E[z][1].endsWith(':f')&&E[z][2]=='w','erst die Strafe ansehen, aus der eigenen Sicht');
  assert.ok(E.findIndex(e=>e[1]==Kp.SATZ.selbst)>z,'danach selbst weiterspielen');
  const coach=S.find(x=>x.san=='Kxf7'),i=E.findIndex(e=>e[1]==coach.t);assert.ok(i>z&&E[i+1]?.[0]=='zug','Satz des Coachs vor dem nächsten Zug des Lernenden');
 }finally{Math.random=zufall}});

// Dasselbe mit Schwarz im Vorstoß: der Coach (Weiß) tappt in eine Falle von Schwarz, der Lernende bestraft sie, sieht die Folge aus seiner Sicht und spielt sie weiter
test('Partie mit Schwarz (Vorstoß, Falle von Schwarz): Strafe aus der eigenen Sicht ansehen, dann selbst weiterspielen; Sätze des Coachs vor dem nächsten eigenen Zug',async()=>{
 const zufall=Math.random;Math.random=()=>0;try{const[,{K,T,W}]=KAP,falle=K.fallen.find(f=>f.id=='geschenk'),E=[];let fen=new Chess().fen();const B={game:new Chess(),set(f){fen=f;this.game=new Chess(f)},arrows(){},hint(){}};
  const linie=o=>(K.start+' '+o.weg+' '+o.zug+' '+Kp.halbzuege(o.zeig.f).map(x=>x.san).join(' ')).split(' ');
  const ctx={B,kap:{f:{},s:{}},tag:100,say:t=>E.push(['say',t]),zeig:async F=>{E.push(['zeig',F.id,F.side])},ask(){},acts(){},line(){},tick(){},alive(){},save(){},talk:{replaceChildren(){}},still:async()=>{},pause:async()=>{},sprungEnde(){},wert(){},W,
   choose:async()=>1,analyse:async()=>{throw new Error('kein Stockfish nötig')},brich(){},
   input:async()=>{E.push(['zug',fen]);for(const o of T.orte.filter(x=>x.falle==falle)){const z=new Chess();for(const m of linie(o)){if(z.fen()==fen)return{m:new Chess(fen).move(m)};z.move(m)}}return{aus:true}}};
  await Kp.spiel(ctx,T,{ich:'b',fallen:[falle]});
  const o=T.orte.find(x=>x.falle==falle&&E.some(e=>e[0]=='zeig'&&e[1]==Kp.ortFolge(T,x,'f').id));assert.ok(o,'eine Falle von Schwarz erreicht und bestraft');
  const sagt=E.filter(e=>e[0]=='say').map(e=>e[1]),S=Kp.halbzuege(o.zeig.f);assert.ok(sagt.includes(Kp.SATZ.bestraft));assert.ok(!sagt.includes(falle.strafe),'kein allgemeiner Strafe-Text');
  const b=E.findIndex(e=>e[1]==Kp.SATZ.bestraft),z=E.findIndex(e=>e[0]=='zeig');assert.ok(b>0&&z>b&&E[z][2]=='b','erst die Strafe ansehen, aus der Sicht von Schwarz');
  assert.ok(E.findIndex(e=>e[1]==Kp.SATZ.selbst)>z,'danach selbst weiterspielen');
  // Halbzüge der Folge: gerade Stellen zieht Schwarz (der Lernende), ungerade der Coach
  const coach=S.filter((x,i)=>i%2&&x.t);assert.ok(coach.length,'der Coach hat in dieser Folge einen eigenen Satz');
  for(const x of S.filter(x=>x.t))assert.ok(sagt.includes(x.t),'Satz fehlt: '+x.t);
  for(const x of coach){const i=E.findIndex((e,j)=>j>z&&e[1]==x.t);assert.ok(i>z&&E[i+1]?.[0]=='zug',`Satz des Coachs vor dem nächsten Zug des Lernenden: ${x.t}`)}
 }finally{Math.random=zufall}});
