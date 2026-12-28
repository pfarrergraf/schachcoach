// WL.1: Widerlegung als Folge mit Begründung (docs/vision-2500/PLAN.md, Abschnitt 15). Die Rechenfunktion ist nachgestellt:
// entweder eine Tabelle von Hand (Pflichtfall in der Zugfolge aus PLAN.md) oder eingefrorene Werte von nativem Stockfish
// (tests/widerlegung-faelle.mjs). Kein Test rechnet.
import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {de} from '../explain.js';import {NAMEN,PERSON} from '../warum.js';
import * as Wl from '../widerlegung.js';import {FAELLE} from './widerlegung-faelle.mjs';

const nach=(fen,...z)=>{const c=new Chess(fen);for(const m of z)c.move(m);return c.fen()};
// Eingefrorene Werte: Zeilen [cp, Tiefe, ...pv]
const echt=F=>fen=>{const L=F.werte[Wl.epd(fen)];return L?L.map(([cp,depth,...pv])=>({cp,depth,pv})):null};
const wertVon=r=>fen=>{const x=r(fen);return x?Wl.lies(fen,x):null};
const lauf=F=>F.falsch?Wl.widerlegung(F.fen,F.falsch,echt(F)):Wl.folge(F.fen,echt(F));
// Zeilen für jeden legalen Zug: gesetzt = {san:[cp, ...pv nach dem Zug]}, sonst rest(san)
// (eine Fortsetzung, die nach dem Zug nicht legal ist, fällt weg)
const alle=(fen,gesetzt,rest)=>new Chess(fen).moves().map(m=>{const g=gesetzt[m]??rest(m),pv=[m,...g.slice(1)];
 try{const c=new Chess(fen);pv.forEach(x=>c.move(/^[a-h][1-8][a-h][1-8]/.test(x)?{from:x.slice(0,2),to:x.slice(2,4),promotion:x[4]}:x))}catch{pv.length=1}
 return{cp:g[0],pv,depth:20}});
const z=(...L)=>L.map(([cp,...pv])=>({cp,pv,depth:20}));

// Pflichtfall aus PLAN.md: Stellung nach dem falschen Zug, Folge Tg4 Kf7, h7 Sg6+, Txg6 Kxg6, h8D
const P0='5k2/6R1/1p1p3P/p1n5/5n1K/P1P5/8/8 w - - 0 1',LINIE=['Rg4','Kf7','h7','Ng6+','Rxg6','Kxg6','h8=Q'];
const P=[P0];for(const m of LINIE)P.push(nach(P.at(-1),m));
const PFLICHT={
 [Wl.epd(P[0])]:z([911,'Rg4','Kf7'],[909,'Rg5'],[890,'Rg3'],[850,'Rg1'],[527,'c4']),
 // beste Verteidigung: Ke7 ist fast gleich gut, nach Sg6+ folgt Txg6 statt h7
 [Wl.epd(P[1])]:alle(P[1],{Kf7:[-926,'h7'],Ke7:[-927,'h7'],'Ng6+':[-961,'Rxg6']},()=>[-1000]),
 [Wl.epd(P[2])]:z([950,'h7','Ng6+'],[600,'Rf4']),
 // erzwungen durch Verlust: jeder andere Zug kostet mindestens 3,4 Bauern mehr
 [Wl.epd(P[3])]:alle(P[3],{'Ng6+':[-960,'Rxg6']},()=>[-1300]),
 [Wl.epd(P[4])]:z([970,'Rxg6','Kxg6'],[400,'Kg5']),
 // unparierbare Drohung: nach jeder Antwort kommt h8D
 [Wl.epd(P[5])]:alle(P[5],{Kxg6:[-980,'h7h8q']},m=>[-990,'h7h8q']),
 [Wl.epd(P[6])]:z([990,'h7h8q','c5e6'],[-50,'a4']),
 [Wl.epd(P[7])]:z([-995,'c5e6'],[-1100,'b5']),
};
const pflicht=T=>fen=>T[Wl.epd(fen)]??null;

test('Konstanten aus PLAN.md, Abschnitt 15',()=>{
 assert.equal(Wl.K.ERZWUNGEN_CP,150);assert.equal(Wl.K.TIEFE_MIN,14);assert.ok(Wl.K.FOLGE_MAX>=LINIE.length,'Pflichtfall passt nicht in die Folge');
 assert.ok(Wl.K.FOLGE_MAX<=7);assert.equal(Wl.K.MATT_CP,9000);assert.ok(Wl.K.GLEICH_CP>0&&Wl.K.GLEICH_CP<Wl.K.ERZWUNGEN_CP)});

test('Pflichtfall: Folge bis zur Umwandlung, Satz je Zug, Erzwungen-Angaben, Ergebnis nennt die Dame, nicht „2 Bauern“',async()=>{
 const W=await Wl.folge(P0,pflicht(PFLICHT));
 assert.deepEqual(W.schritte.map(s=>s.san),LINIE);assert.equal(W.fertig,true);assert.equal(W.ende,'gewinn');assert.equal(W.angreifer,'w');
 const S=W.schritte.map(s=>s.satz);
 assert.equal(S[0],'Rg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Rg5, Rg3.');
 assert.equal(de(S[0]),'Tg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Tg5, Tg3.');
 assert.equal(S[1],'Kf7 ist die beste Verteidigung.');
 assert.equal(S[2],'h7 droht die Umwandlung mit h8=Q.');
 assert.equal(S[3],'Ng6+ gibt Schach und ist erzwungen: Jeder andere Zug kostet mindestens 3,4 Bauern mehr.');
 assert.equal(S[4],'Rxg6 schlägt den Springer auf g6 und droht die Umwandlung mit h8=Q.');
 assert.equal(S[5],'Kxg6 schlägt den Turm auf g6 und ist erzwungen: Gegen h8=Q hilft kein Zug.');
 assert.equal(S[6],'h8=Q wandelt den Bauern in eine Dame um.');
 assert.equal(de(S[6]),'h8=D wandelt den Bauern in eine Dame um.');
 assert.deepEqual(W.schritte.filter(s=>s.seite=='v').map(s=>s.e),[{t:'beste'},{t:'verlust',cp:340},{t:'drohung',z:'h8=Q'}]);
 assert.ok(W.schritte.filter(s=>s.seite=='a').every(s=>!s.e));
 // Txg6 schlägt einen Springer, Kxg6 schlägt zurück: dort endet die Folge nicht
 assert.equal(W.ergebnis.art,'umwandlung');assert.equal(W.ergebnis.n,6);
 assert.equal(W.ergebnis.satz,'Der Bauer ist zur Dame geworden. Weiß hat jetzt Material im Wert von 6 Bauern mehr als vor der Folge.');
 assert.doesNotMatch(W.ergebnis.satz,/\b2 Bauern/);assert.equal(W.tiefe,20);
 assert.deepEqual(Wl.pruefeFolge(W,wertVon(pflicht(PFLICHT))),[])});

test('Pflichtfall mit echten Werten: gleich gute Turmzüge, Umwandlung',async()=>{
 const F=FAELLE.pflicht,W=await lauf(F);
 assert.deepEqual(W.schritte.map(s=>s.san),['Rg4','Ke7','h7','Nfe6','h8=Q']);
 assert.equal(W.schritte[0].satz,'Rg4 sperrt die g-Linie und greift den Springer auf f4 an. Ebenso gut: Rg5, Rg1, Rg3.');
 assert.equal(W.ergebnis.art,'umwandlung');assert.match(W.ergebnis.satz,/^Der Bauer ist zur Dame geworden\./);
 assert.equal(W.tiefe,18);assert.deepEqual(Wl.pruefeFolge(W,wertVon(echt(F))),[])});

test('Figurgewinn durch Gabel, unparierbare Drohung: jeder Königszug, dann Sxa8',async()=>{
 const F=FAELLE.gabel,W=await lauf(F);
 assert.equal(W.falsch,'Ke8');assert.deepEqual(W.schritte.map(s=>s.san),['Nc7+','Kd7','Nxa8']);
 assert.equal(W.schritte[0].satz,'Nc7+ gibt Schach und greift den Turm auf a8 an.');
 assert.deepEqual(W.schritte[1].e,{t:'drohung',z:'Nxa8'});
 assert.equal(W.schritte[1].satz,'Kd7 greift den Springer auf c7 an und ist erzwungen: Gegen Nxa8 hilft kein Zug.');
 assert.equal(W.schritte[2].satz,'Nxa8 schlägt den Turm auf a8.');
 assert.deepEqual(W.ergebnis,{art:'turm',n:5,satz:'Weiß gewinnt einen Turm.'});assert.equal(W.fehler,'Deshalb war Ke8 ein Fehler.');
 assert.deepEqual(Wl.pruefeFolge(W,wertVon(echt(F))),[])});

test('Fesselung: Te1 fesselt die Dame, beste Verteidigung, Dame für Turm',async()=>{
 const F=FAELLE.fessel,W=await lauf(F);
 assert.deepEqual(W.schritte.map(s=>s.san),['Re1','Qxe1+','Kxe1']);
 assert.equal(W.schritte[0].satz,'Re1 fesselt die Dame auf e5 an den König.');
 assert.deepEqual(W.schritte[0].b,[{t:'fesselt',f:'e1',z:'e5',h:'e8'}]);
 // Qe7 und Qe6 geben die Dame ebenso für den Turm: nicht erzwungen
 assert.deepEqual(W.schritte[1].e,{t:'beste'});assert.equal(W.schritte[1].satz,'Qxe1+ gibt Schach, schlägt den Turm auf e1 und ist die beste Verteidigung.');
 assert.deepEqual(W.ergebnis,{art:'dame',n:4,satz:'Weiß gewinnt die Dame für einen Turm.'});
 assert.deepEqual(Wl.pruefeFolge(W,wertVon(echt(F))),[])});

test('Matt in zwei, einziger legaler Zug',async()=>{
 const F=FAELLE.matt2,W=await lauf(F);
 assert.deepEqual(W.schritte.map(s=>s.san),['Rxd8+','Rxd8','Rxd8#']);assert.equal(W.ende,'matt');
 assert.deepEqual(W.schritte[1].e,{t:'einziger'});assert.match(W.schritte[1].satz,/^Rxd8 schlägt den Turm auf d8, .* und ist der einzige legale Zug\.$/);
 assert.equal(W.schritte[2].satz,'Rxd8# setzt matt und schlägt den Turm auf d8.');
 assert.deepEqual(W.ergebnis,{art:'matt',n:null,satz:'Weiß setzt matt.'});
 assert.deepEqual(Wl.pruefeFolge(W,wertVon(echt(F))),[])});

test('Erzwungen: Reihenfolge der drei Regeln, Matts, fehlende Züge',()=>{
 const fen=nach(P0,'Rg4'),m=Wl.zug(fen,'Kf7'),Z=(f,g)=>Wl.lies(fen,alle(fen,f,g));
 assert.deepEqual(Wl.erzwungen(fen,Z({Kf7:[-900]},()=>[-1050]),m),{t:'verlust',cp:150});
 assert.deepEqual(Wl.erzwungen(fen,Z({Kf7:[-900]},()=>[-1049]),m),{t:'beste'});
 assert.deepEqual(Wl.erzwungen(fen,Z({Kf7:[-900]},()=>[-9990]),m),{t:'verlustMatt'});
 // führt der Zug selbst ins Matt, sind Abstände zwischen Matts keine Bauern
 assert.deepEqual(Wl.erzwungen(fen,Z({Kf7:[-9950]},()=>[-9990]),m),{t:'beste'});
 // Drohung: nur, wenn nach jeder Antwort derselbe Zug kommt (nach Sg6+ ist h7 nicht möglich)
 assert.deepEqual(Wl.erzwungen(fen,Z({Kf7:[-900,'h7']},()=>[-950,'h7']),m),{t:'beste'});
 const f5=P[5],m5=Wl.zug(f5,'Kxg6'),Z5=(f,g)=>Wl.lies(f5,alle(f5,f,g));
 assert.deepEqual(Wl.erzwungen(f5,Z5({Kxg6:[-980,'h7h8q']},()=>[-990,'h7h8q']),m5),{t:'drohung',z:'h8=Q'});
 assert.deepEqual(Wl.erzwungen(f5,Z5({Kxg6:[-980,'h7h8q'],Ke7:[-990,'Rg7+']},()=>[-990,'h7h8q']),m5),{t:'beste'});
 // ein stiller Zug nach jeder Antwort ist keine Drohung
 assert.deepEqual(Wl.erzwungen(f5,Z5({},()=>[-990,'c4']),Wl.zug(f5,'Ke7'),'c3c4'),{t:'beste'});
 // die Referenz ist der nächste Zug der Folge, nicht die Hauptzeile des gespielten Zugs
 assert.deepEqual(Wl.erzwungen(f5,Z5({Kxg6:[-980,'h7h8q']},()=>[-990,'h7h8q']),m5,'h7h8n'),{t:'beste'});
 // fehlt ein legaler Zug in den Werten, gelten weder Verlust noch Drohung
 const teil=Wl.lies(fen,alle(fen,{Kf7:[-900,'h7']},()=>[-1200,'h7']).filter(l=>l.pv[0]!='b5'));
 assert.deepEqual(Wl.erzwungen(fen,teil,m),{t:'beste'});
 // einziger legaler Zug geht vor
 const e=nach(FAELLE.matt2.fen,'Rcc8','Rxd8+');assert.deepEqual(Wl.erzwungen(e,null,Wl.zug(e,'Rxd8')),{t:'einziger'})});

test('Gleich gute Züge: Abstand höchstens GLEICH_CP, bei Matt nur gleich schnelles Matt',()=>{
 const w=x=>({z:x.map(([san,cp])=>({san,cp}))});
 assert.deepEqual(Wl.gleich(w([['a',500],['b',470],['c',469]])),['b']);
 assert.deepEqual(Wl.gleich(w([['a',9980],['b',9970],['c',9980]])),['c'])});

test('Bausteine stimmen auf dem Brett, falsche nicht',()=>{
 assert.ok(Wl.pruefe(P0,'Rg4',{t:'sperrt',l:'g'}));assert.ok(!Wl.pruefe(P0,'Rg4',{t:'sperrt',l:'4'}));assert.ok(!Wl.pruefe(P0,'Rg4',{t:'sperrt',l:'f'}));
 assert.ok(Wl.pruefe(P0,'Rg4',{t:'greift',f:'g4',z:'f4'}));assert.ok(!Wl.pruefe(P0,'Rg4',{t:'greift',f:'g4',z:'c5'}));
 // Schach ist kein Sperren
 assert.ok(!Wl.pruefe(P0,'Rf7+',{t:'sperrt',l:'7'}));
 const f=nach(FAELLE.fessel.fen,'Qe5');assert.ok(Wl.pruefe(f,'Re1',{t:'fesselt',f:'e1',z:'e5',h:'e8'}));
 assert.ok(!Wl.pruefe(f,'Rd1',{t:'fesselt',f:'d1',z:'e5',h:'e8'}));
 assert.ok(Wl.pruefe(P[2],'h7',{t:'drohtUmwandlung',z:'h8=Q'}));
 // eine Drohung, die schon vor dem Zug bestand, ist nicht neu
 const u='8/4k2P/8/8/8/8/8/R5K1 w - - 0 1';assert.ok(!Wl.pruefe(u,'Ra2',{t:'drohtUmwandlung',z:'h8=Q'}));assert.ok(!Wl.bausteine(u,'Ra2').some(b=>b.t=='drohtUmwandlung'));assert.ok(!Wl.pruefe(P[1],'Kf7',{t:'drohtUmwandlung',z:'h8=Q'}));
 // droht Matt: Grundreihe
 const g='6k1/5ppp/8/8/8/1P6/1R3PPP/6K1 w - - 0 1';assert.ok(Wl.pruefe(g,'Ra2',{t:'drohtMatt',z:'Ra8#'}));
 assert.ok(!Wl.pruefe('6k1/5pp1/7p/8/8/1P6/1R3PPP/6K1 w - - 0 1','Ra2',{t:'drohtMatt',z:'Ra8#'}));
 // schon vorher Matt: keine neue Drohung
 const g0='6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1';assert.ok(!Wl.pruefe(g0,'Kf1',{t:'drohtMatt',z:'Ra8#'}));assert.ok(!Wl.pruefe(g0,'Ra7',{t:'drohtMatt',z:'Ra8#'}));
 const g2='6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';assert.ok(Wl.pruefe(g2,'Rd7',{t:'greift',f:'d7',z:'f7'}));
 const g3='6k1/5ppp/8/8/8/4P3/4QPPP/6K1 w - - 0 1';assert.ok(Wl.pruefe(g3,'Qb5',{t:'drohtMatt',z:'Qe8#'}));
 // mehrere Matts: der nächste eigene Zug der Folge, sonst der erste nach dem Alphabet
 assert.deepEqual(Wl.bausteine(g3,'Qb5','b5e8').slice(0,1),[{t:'drohtMatt',z:'Qe8#'}]);assert.deepEqual(Wl.bausteine(g3,'Qb5').slice(0,1),[{t:'drohtMatt',z:'Qb8#'}]);
 assert.ok(Wl.pruefe(P[6],'h8=Q',{t:'umwandlung'}));assert.ok(Wl.pruefe(P[4],'Rxg6',{t:'schlaegt',z:'g6'}));assert.ok(!Wl.pruefe(P[4],'Rxg6',{t:'schlaegt',z:'g7'}));
 assert.ok(!Wl.pruefe(P0,'Rg4',{t:'gibtsnicht'}))});

test('Ergebnis nur aus dem Material: Qualität, Figur gegen Bauer, Bauern, nichts',()=>{
 assert.deepEqual(Wl.ergebnis('4k3/8/8/8/8/8/8/2N1K2r w - - 0 1','4k3/8/8/8/8/8/8/4K3 b - - 0 1','w'),{art:'qualitaet',n:2,satz:'Weiß gewinnt die Qualität.'});
 assert.deepEqual(Wl.ergebnis('4k3/pp6/8/8/8/8/P7/1n2K3 w - - 0 1','4k3/pp6/8/8/8/8/8/4K3 b - - 0 1','w'),{art:'figur',n:2,satz:'Weiß gewinnt einen Springer für einen Bauern.'});
 assert.deepEqual(Wl.ergebnis('4k3/ppp5/8/8/8/8/8/4K3 b - - 0 1','4k3/p7/8/8/8/8/8/4K3 w - - 0 1','b').art,'nichts');
 assert.deepEqual(Wl.ergebnis('4k3/ppp5/8/8/8/8/PPP5/4K3 w - - 0 1','4k3/p7/8/8/8/8/PPP5/4K3 b - - 0 1','w'),{art:'bauern',n:2,satz:'Weiß gewinnt zwei Bauern.'});
 assert.equal(Wl.ergebnis('4k3/ppp5/8/8/8/8/PPP5/4K3 w - - 0 1','4k3/pp6/8/8/8/8/PPP5/4K3 b - - 0 1','w').satz,'Weiß gewinnt einen Bauern.')});

test('rechne erfährt, ob alle Züge gebraucht werden: nur in Stellungen des Verteidigers',async()=>{
 const A=[];await Wl.folge(P0,(fen,o)=>{A.push([new Chess(fen).turn(),o.alle]);return PFLICHT[Wl.epd(fen)]});
 assert.ok(A.length==8&&A.every(([t,alle])=>alle==(t=='b')),JSON.stringify(A))});

test('Rechnung nicht rechtzeitig fertig: bisherige Schritte und der Hinweis; falscher Stub fällt auf',async()=>{
 const T={...PFLICHT};delete T[Wl.epd(P[4])];const W=await Wl.folge(P0,pflicht(T));
 assert.equal(W.fertig,false);assert.equal(W.ende,'offen');assert.deepEqual(W.schritte.map(s=>s.san),LINIE.slice(0,4));
 assert.ok(W.ergebnis.satz.endsWith(Wl.FEST.offen));assert.deepEqual(Wl.pruefeFolge(W,wertVon(pflicht(T))),[]);
 const X=await Wl.folge(P0,fen=>{if(fen!=P0)throw new Error('Zeit');return PFLICHT[Wl.epd(fen)]});assert.equal(X.fertig,false);assert.equal(X.schritte.length,1);
 await assert.rejects(Wl.folge(P0,()=>z([0,'e2e4'])),/nicht legal/);
 await assert.rejects(Wl.widerlegung(P0,'Rh8'),/nicht legal/)});

test('Prüfung findet geänderte Sätze, Erzwungen-Angaben und Ergebnisse',async()=>{
 const W=await Wl.folge(P0,pflicht(PFLICHT)),w=wertVon(pflicht(PFLICHT)),kopie=()=>structuredClone(W);
 let X=kopie();X.schritte[0].satz='Rg4 gewinnt Material im Wert von etwa 2 Bauern.';assert.match(Wl.pruefeFolge(X,w).join(),/Satz nicht aus den Bausteinen/);
 X=kopie();X.schritte[1].e={t:'verlust',cp:150};X.schritte[1].satz=Wl.satz(X.schritte[1]);assert.match(Wl.pruefeFolge(X,w).join(),/nicht gedeckt/);
 X=kopie();X.schritte[0].b=[{t:'fesselt',f:'g4',z:'f4',h:'c5'}];X.schritte[0].satz=Wl.satz(X.schritte[0]);assert.match(Wl.pruefeFolge(X,w).join(),/Baustein stimmt nicht/);
 X=kopie();X.ergebnis={art:'bauern',n:2,satz:'Weiß gewinnt zwei Bauern.'};assert.match(Wl.pruefeFolge(X,w).join(),/Ergebnis passt nicht/);
 X=kopie();X.schritte[0].gleich=[];X.schritte[0].satz=Wl.satz(X.schritte[0]);assert.match(Wl.pruefeFolge(X,w).join(),/gleich gute/)});

test('Feste Sätze: keine Namen, keine dritte Person, jeder Zug im Satz ist auf dem Brett möglich',async()=>{
 for(const t of Object.values(Wl.FEST)){assert.doesNotMatch(t,NAMEN,t);assert.doesNotMatch(t,PERSON,t)}
 const ZUG=/(?<![\p{L}\d])(O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?)[+#]?(?![\p{L}\d-])/gu;
 for(const W of [await Wl.folge(P0,pflicht(PFLICHT)),...await Promise.all(Object.values(FAELLE).map(lauf))])
  for(const [i,s] of W.schritte.entries()){assert.doesNotMatch(s.satz,NAMEN);assert.doesNotMatch(s.satz,PERSON);assert.doesNotMatch(s.satz,/\{\w+\}/);
   // Stellungen, in denen ein genannter Zug spielbar sein muss: vor dem Zug, nach ihm (Nullzug: Drohung), nach der nächsten Antwort
   const F=[s.fen,s.nach,W.schritte[i+1]?.nach].filter(Boolean),N=F.flatMap(f=>{const n=f.split(' ');n[1]=n[1]=='w'?'b':'w';n[3]='-';return[f,n.join(' ')]});
   const geht=t=>N.some(f=>Wl.zug(f,t.replace(/[+#]$/,'')));
   for(const a of s.satz.matchAll(ZUG))if(/[KQRBNx=]/.test(a[1])||/^[a-h][1-8]$/.test(a[1])&&a.index==0)assert.ok(geht(a[1]),s.satz+': '+a[1])}});
