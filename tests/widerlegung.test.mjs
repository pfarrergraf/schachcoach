// WL.1: Widerlegung als Folge mit Begründung (docs/vision-2500/PLAN.md, Abschnitt 15). Die Rechenfunktion ist nachgestellt:
// entweder eine Tabelle von Hand (Pflichtfall in der Zugfolge aus PLAN.md) oder eingefrorene Werte von nativem Stockfish
// (tests/widerlegung-faelle.mjs). Kein Test rechnet.
import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {de} from '../explain.js';import {NAMEN,PERSON} from '../warum.js';
import * as Wl from '../widerlegung.js';import * as Bg from '../begleiter.js';import {FAELLE,RICHTIG} from './widerlegung-faelle.mjs';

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

// ---------- WL.4: Begründung des richtigen Zugs (PLAN.md 15.1), eingefrorene Werte aus RICHTIG
const lauf4=(F,o={})=>Wl.begruendung(F.fen,o.zug??F.zug,echt(F),{frueher:o.frueher??null,mensch:o.mensch??null});

test('Begründung, Pflichtfall: Turm f1 angegriffen, Tf5+ rettet ihn mit Schach, drei gleich gute Züge, kein Bauerngewinn',async()=>{
 const F=RICHTIG.pflicht,B=await lauf4(F);
 assert.equal(B.zug,'Rf5+');assert.deepEqual(B.lage,{t:'angriff',d:'Bxf1',kosten:1216,z:'f1',satz:'Dein Turm auf f1 war angegriffen.'});
 assert.deepEqual(B.b,[{t:'schach'},{t:'rettet',z:'f1'}]);
 assert.equal(B.text,'Dein Turm auf f1 war angegriffen. Rf5+ gibt Schach und bringt den Turm von f1 in Sicherheit. Rf2, Rf4 und Rf7 sind gleich gut.');
 assert.equal(de(B.text),'Dein Turm auf f1 war angegriffen. Tf5+ gibt Schach und bringt den Turm von f1 in Sicherheit. Tf2, Tf4 und Tf7 sind gleich gut.');
 assert.deepEqual(new Set(B.gleich.z),new Set(['Rf7','Rf4','Rf2']));assert.equal(B.gleich.einzig,undefined);
 assert.doesNotMatch(B.text,/gewinnt|Bauern/);assert.equal(B.folge,null);
 // verlockend nach Antwort wl-q2: Bd3+ (Schach, greift den Läufer e2 an) und Rc5+ (Schach, greift den Springer c6 an);
 // Rxc6 (Turm in einen gedeckten Springer) und a4+ (beliebiges Schach) verlieren auch, gewinnen aber auf den ersten Blick nichts
 for(const z of ['Rxc6','a4+'])assert.ok(!Wl.naheliegend(F.fen,Wl.uci(Wl.zug(F.fen,z))),z);
 assert.deepEqual(B.verlockend.map(v=>v.san),['Bd3+','Rc5+']);assert.equal(B.stufe,3);assert.deepEqual(B.teile,['lage','zug','gleich','verlockend']);
 assert.equal(B.verlockend[0].satz,'Bd3+ liegt nahe, kostet aber 1,9 Bauern.');assert.equal(B.verlockend[0].fehler,'Deshalb wäre Bd3+ ein Fehler.');
 assert.deepEqual(B.verlockend[0].widerlegung.schritte.map(s=>s.san),['Rxd3+','cxd3','Bxf1']);
 assert.equal(B.verlockend[0].widerlegung.ergebnis.satz,'Schwarz gewinnt einen Läufer.');
 assert.ok(B.verlockend.every(v=>v.verlust>=Wl.K.VERLOCKEND_CP&&v.widerlegung.falsch==v.san&&v.widerlegung.fertig));
 assert.ok(B.fertig);assert.equal(B.tiefe,18);assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[])});

test('Begründung: der Satz nennt immer den gespielten Zug, die anderen gleich guten stehen als gleich gut da',async()=>{
 const F=RICHTIG.pflicht;
 for(const z of ['Rf2','Rf4','Rf5+','Rf7']){const B=await lauf4(F,{zug:z});
  assert.ok(B.satz.startsWith(z+' '),B.satz);assert.ok(!B.gleich.z.includes(z),z);
  assert.deepEqual(new Set([...B.gleich.z,z]),new Set(['Rf2','Rf4','Rf5+','Rf7']),z);
  assert.ok(B.b.some(b=>b.t=='rettet'),z+': '+B.satz);assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[],z)}});

test('Begründung: der früher gespielte Zug steht unter den verlockenden, auch ohne ersten Blick',async()=>{
 const F=RICHTIG.pflicht,B=await lauf4(F,{frueher:F.frueher});
 assert.deepEqual(B.verlockend.map(v=>v.san),['Bd3+','Rc5+','Rf6']);assert.equal(B.verlockend[2].frueher,true);
 assert.equal(B.verlockend[2].satz,'Rf6 liegt nahe, kostet aber 11,0 Bauern. '+Wl.FEST.frueher);
 assert.equal(B.verlockend[2].fehler,'Deshalb war Rf6 ein Fehler.');assert.equal(B.stufe,3);assert.ok(!B.verlockend[0].frueher);
 assert.deepEqual(B.verlockend[2].widerlegung.schritte.map(s=>s.san),['gxf6']);assert.ok(B.verlockend.every(v=>v.widerlegung.fertig));
 assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[]);
 // ein früherer Zug, der nicht verliert, ist nicht verlockend
 const G=await lauf4(F,{frueher:'Rf2'});assert.deepEqual(G.verlockend.map(v=>v.san),['Bd3+','Rc5+'])});

// Gebaute Stellung für die Auswahl der verlockenden Züge: zwei ungedeckte Springer (b5, f5) und ein ungedeckter Bauer (d7)
// hängen an der Dame d3; Qh3+ gibt Schach und greift den Springer f5 an; Qd4+ gibt Schach, greift aber nur den Bauern d7 an
const VQ='7k/3p4/8/1n3n2/8/3Q4/8/4K3 w - - 0 1',LQ=z=>Wl.lies(VQ,z.map(([cp,...pv])=>({cp,pv})));
const VW=LQ([[600,'Kd2'],[400,'Qxb5'],[390,'Qxf5'],[380,'Qxd7'],[300,'Qh3+'],[0,'Qd4+'],[-100,'Kf1']]);

test('Verlockend heißt auf den ersten Blick gewinnend (Antwort wl-q2): Abzählen, Schach mit Schlag oder Angriff, flache Rechnung',()=>{
 const nah=(fen,z)=>Wl.naheliegend(fen,Wl.uci(Wl.zug(fen,z)));
 // (a) Schlagzug in eine ungedeckte Figur ja; Turm schlägt gedeckten Springer nein (Pflichtfall Rxc6, b7 deckt)
 assert.ok(nah(VQ,'Qxb5')&&nah(VQ,'Qxd7'));assert.ok(!nah(RICHTIG.pflicht.fen,'Rxc6'));
 // Dame schlägt einen vom Bauern gedeckten Springer (d72l2, Qxc3 bxc3): offensichtlich verlierend, zählt nicht
 assert.ok(!nah(RICHTIG.d72l2.fen,'Qxc3'));
 // (b) Schach, das schlägt (d72l2 Qxg2+) oder eine zweite Figur angreift (Qh3+ greift f5 an, im Pflichtfall Bd3+ den Läufer
 // e2 und Rc5+ den Springer c6, auch gedeckt); beliebiges Schach (a4+) und Schach, das nur einen Bauern angreift (Qd4+), nicht
 assert.ok(nah(RICHTIG.d72l2.fen,'Qxg2+'));assert.ok(nah(VQ,'Qh3+'));assert.ok(!nah(VQ,'Qd4+'));
 assert.ok(!nah(RICHTIG.pflicht.fen,'a4+'));assert.ok(nah(RICHTIG.pflicht.fen,'Bd3+')&&nah(RICHTIG.pflicht.fen,'Rc5+'));
 // (c) flache Rechnung: Umwandlung ohne Schlag und ohne Angriff gewinnt Material und steht unter den besten drei
 const U='7k/P7/8/8/8/8/8/4K3 w - - 0 1';assert.deepEqual(Wl.flach(U).a7a8q,8);assert.ok(nah(U,'a8=Q+')&&nah(U,'a8=R+'));
 // stille Züge gewinnen nichts, auch wenn viele gleichauf liegen; ein Zug, nach dem die Dame fällt, verliert
 assert.equal(Wl.flach(VQ).e1d2,0);assert.equal(Wl.flach(VQ).d3d4,-9);assert.ok(!nah(VQ,'Kd2'));
 assert.ok(!new Chess(VQ).moves().some(m=>!/x|\+/.test(m)&&nah(VQ,m)))});

test('Verlockende Züge: nach Wert der geschlagenen Figur, Gleichstand nach Häufigkeit bei 1200 bis 1499 (human.json), sonst nach Wert',async()=>{
 // Qd4+ verliert, ist aber kein erster Blick; die Schlagzüge vor dem Schach, höchstens drei
 assert.deepEqual(Wl.verlockende(VQ,VW,'e1d2').map(x=>x.san),['Qxb5','Qxf5','Qxd7']);
 // Gleichstand der Springer: mit Statistik der häufigere zuerst
 const m=[['Qxf5',0.3,0],['Qxb5',0.1,0]];assert.deepEqual(Wl.verlockende(VQ,VW,'e1d2',null,m).map(x=>x.san),['Qxf5','Qxb5','Qxd7']);
 // der früher gespielte Zug behält seinen Platz, auch ohne ersten Blick, wenn er mindestens VERLOCKEND_CP verliert
 assert.deepEqual(Wl.verlockende(VQ,VW,'e1d2','Kf1',m).map(x=>[x.san,!!x.frueher]),[['Qxf5',false],['Qxb5',false],['Kf1',true]]);
 assert.deepEqual(Wl.verlockende(VQ,VW,'e1d2','Qd4+').map(x=>x.san),['Qxb5','Qxf5','Qd4+']);
 assert.deepEqual(Wl.verlockende(VQ,VW,'e1d2','Qxb5').map(x=>x.san),['Qxf5','Qxd7','Qxb5']);
 // ohne Schlagzüge: das Gabelschach Qh3+
 assert.deepEqual(Wl.verlockende(VQ,LQ([[600,'Kd2'],[300,'Qh3+'],[0,'Qd4+']]),'e1d2').map(x=>x.san),['Qh3+']);
 // ist der beste ein Matt, ist jeder Zug ohne Matt schlechter; „lässt das Matt aus“
 const mw=LQ([[9990,'Kd2'],[800,'Qxb5'],[9970,'Qh3+']]);assert.deepEqual(Wl.verlockende(VQ,mw,'e1d2').map(x=>x.san),['Qxb5']);
 assert.equal(Wl.verlockendSatz(mw,Wl.verlockende(VQ,mw,'e1d2')[0]),'Qxb5 liegt nahe, lässt aber das Matt aus.');
 assert.equal(Wl.verlockendSatz(VW,{san:'Kf1',cp:-9990,verlust:10590}),'Kf1 liegt nahe, führt aber ins Matt.');
 // menschVon liest die Stellung über die ersten vier Felder der FEN
 const F=RICHTIG.pflicht,k=F.fen.split(' ').slice(0,4).join(' ');
 assert.deepEqual(Wl.menschVon({[k]:[500,[['a4+',0.5,0]]]},F.fen),[['a4+',0.5,0]]);assert.equal(Wl.menschVon({},F.fen),null);
 assert.equal(Wl.menschVon(null,F.fen),null);
 // echter Pflichtfall: Bd3+ und Rc5+ sind beide Schachs; ohne Statistik nach Wert, mit Statistik der häufigere zuerst
 let B=await lauf4(F,{mensch:[['Rc5+',0.2,0],['Bd3+',0.1,0]]});
 assert.deepEqual(B.verlockend.map(v=>v.san),['Rc5+','Bd3+']);assert.deepEqual(B.mensch,[['Rc5+',0.2,0],['Bd3+',0.1,0]]);
 assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[]);
 // die Prüfung rechnet mit derselben Statistik nach: ohne sie passt die Auswahl nicht mehr
 assert.ok(Wl.pruefeBegruendung({...B,mensch:null},wertVon(echt(F))).includes('verlockende Züge passen nicht'));
 // der früher gespielte Zug behält seinen Platz, die Statistik ordnet nur die Schachs davor
 B=await lauf4(F,{frueher:F.frueher,mensch:[['Rc5+',0.2,0]]});assert.deepEqual(B.verlockend.map(v=>v.san),['Rc5+','Bd3+','Rf6']);
 assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[])});

test('Begründung, einziger Zug: Folge ab dem gespielten Zug, Ergebnis auf dem Brett, keine verlockenden Züge',async()=>{
 const F=RICHTIG.einzig,B=await lauf4(F);
 assert.equal(B.zug,'Nxe6');assert.deepEqual(B.gleich,{z:[],einzig:{t:'verlust',cp:466},satz:'Jeder andere Zug ist mindestens 4,7 Bauern schlechter.'});
 assert.equal(B.stufe,2);assert.deepEqual(B.teile,['lage','zug','gleich','folge']);assert.deepEqual(B.verlockend,[]);
 assert.equal(B.folge.start,F.fen);assert.equal(B.folge.angreifer,'w');assert.equal(B.folge.schritte[0].san,'Nxe6');
 assert.ok(B.folge.schritte.length<=Wl.K.FOLGE_RICHTIG);
 assert.deepEqual(B.folge.schritte.map(s=>s.san),['Nxe6','fxe6','Qd8+','Kf7','Qxh8']);
 assert.deepEqual(B.folge.schritte[1].e,{t:'verlust',cp:289});
 assert.equal(B.folge.ergebnis.satz,'Weiß gewinnt einen Turm und einen Bauern für einen Springer.');
 assert.equal(B.satz,'Nxe6 schlägt den Bauern auf e6 und droht Matt mit Qd8#.');
 // Bxc3 nach einem Nullzug: Läufer gegen Springer, c3 doppelt gedeckt, also keine Drohung; die Folge gewinnt Material
 assert.deepEqual(B.lage,{t:'chance',art:'material',satz:'Hier war Material zu gewinnen.'});
 assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[])});

test('Begründung, zwei verlockende Schlagzüge: je mit Widerlegung als Folge (Lichess w3UTG)',async()=>{
 const F=RICHTIG.zwei,B=await lauf4(F);
 assert.equal(B.zug,'Nf5+');assert.deepEqual(B.lage,{t:'angriff',d:'Kxe7',kosten:810,z:'e7',satz:'Dein Turm auf e7 war angegriffen.'});
 assert.deepEqual(B.folge.schritte.map(s=>s.san),['Nf5+','Kc5','Rxe2']);assert.equal(B.folge.ergebnis.satz,'Weiß gewinnt einen Turm.');
 // Rxb7 und Nxg4 nehmen je einen ungedeckten Bauern und verlieren beide: Rxb7 lässt Nd3+ zu, Nxg4 Rxc2+
 assert.deepEqual(B.verlockend.map(v=>v.san),['Rxb7','Nxg4']);assert.ok(B.verlockend.every(v=>Wl.zug(F.fen,v.san).captured));
 assert.deepEqual(B.verlockend.map(v=>v.satz),['Rxb7 liegt nahe, kostet aber 7,6 Bauern.','Nxg4 liegt nahe, kostet aber 15,6 Bauern.']);
 assert.deepEqual(B.verlockend.map(v=>v.widerlegung.schritte[0].san),['Nd3+','Rxc2+']);
 assert.ok(B.verlockend.every(v=>v.widerlegung.fertig&&v.widerlegung.falsch==v.san));
 assert.equal(B.stufe,3);assert.deepEqual(B.teile,['lage','zug','gleich','folge','verlockend']);
 assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[])});

test('Begründung d72l2: von zwei verlustreichen Schlagzügen bleibt nur das Schach mit Schlag (Antwort wl-q2)',async()=>{
 const F=RICHTIG.d72l2,B=await lauf4(F);
 // Bxf6 nach einem Nullzug wäre gleichwertig und gedeckt (Lg7): keine Drohung; die Folge gewinnt einen Läufer
 assert.deepEqual(B.lage,{t:'chance',art:'material',satz:'Hier war Material zu gewinnen.'});
 assert.equal(B.satz,'Nh5 greift die Dame auf g3 an und greift mit dem Läufer auf g7 den Läufer auf e5 an.');
 assert.equal(B.folge.ergebnis.satz,'Schwarz gewinnt einen Läufer.');
 // Qxc3 gibt die Dame für einen vom Bauern gedeckten Springer: offensichtlich verlierend, nicht verlockend
 assert.ok(F.werte[Wl.epd(F.fen)].find(l=>l[2]=='c6c3')[0]<=B.cp-Wl.K.VERLOCKEND_CP);
 assert.deepEqual(B.verlockend.map(v=>v.san),['Qxg2+']);assert.equal(B.verlockend[0].widerlegung.ergebnis.art,'figur');
 assert.equal(B.verlockend[0].satz,'Qxg2+ liegt nahe, kostet aber 13,1 Bauern.');
 assert.equal(B.stufe,3);assert.deepEqual(Wl.pruefeBegruendung(B,wertVon(echt(F))),[])});

test('Begründung: Lage, gleich gut, einziger Zug und Auswahl der verlockenden nach den Regeln',()=>{
 const L=(fen,z)=>Wl.lies(fen,z.map(([cp,...pv])=>({cp,pv})));
 // im Schach gibt es keinen Nullzug
 const s=nach(FAELLE.matt2.fen,'Rcc8','Rxd8+');assert.deepEqual(Wl.lageVon(s,L(s,[[-9990,'Rxd8']]),null),{t:'schach'});
 assert.equal(Wl.lageSatz(s,{t:'schach'}),'Dein König stand im Schach.');
 // Freizug unter DROHT_CP: ruhig; mit gewonnener Folge: Chance
 const r='1r4k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1',n=Bg.nullzug(r),w=L(r,[[0,'h3'],[-9990,'Kf1']]);
 assert.deepEqual(Wl.lageVon(r,w,L(n,[[-149,'Rb2']])),{t:'ruhig'});
 assert.deepEqual(Wl.lageVon(r,w,L(n,[[-149,'Rb2']]),{art:'figur'}),{t:'chance',art:'material'});
 assert.deepEqual(Wl.lageVon(r,w,L(n,[[-149,'Rb2']]),{art:'matt'}),{t:'chance',art:'matt'});
 assert.deepEqual(Wl.lageVon(r,w,L(n,[[9990,'Rb1#']])),{t:'matt',d:'Rb1#',kosten:9990});
 assert.equal(Wl.lageSatz(r,{t:'matt',d:'Rb1#'}),'Es drohte Matt mit Rb1#.');
 // ein stiller Zug nach dem Nullzug ist keine Drohung, auch wenn Passen viel kostet; Schach schon
 assert.deepEqual(Wl.lageVon(r,w,L(n,[[500,'Rb7']])),{t:'ruhig'});assert.deepEqual(Wl.lageVon(r,w,L(n,[[500,'Rb7']]),{art:'bauern'}),{t:'chance',art:'material'});
 const q='4k3/8/8/8/8/8/1b6/R3K3 w - - 0 1',qn=Bg.nullzug(q),qw=L(q,[[0,'Ra8+']]);
 assert.deepEqual(Wl.lageVon(q,qw,L(qn,[[500,'Ba3']])),{t:'ruhig'});
 assert.deepEqual(Wl.lageVon(q,qw,L(qn,[[500,'Bxa1']])),{t:'angriff',d:'Bxa1',kosten:500,z:'a1'});
 assert.deepEqual(Wl.lageVon(q,qw,L(qn,[[500,'Bc3+']])),{t:'drohung',d:'Bc3+',kosten:500});
 assert.deepEqual(Wl.lageVon(q,qw,L(qn,[[149,'Bxa1']])),{t:'ruhig'});
 assert.equal(Wl.lageSatz(q,{t:'angriff',z:'a1'}),'Dein Turm auf a1 war angegriffen.');
 // hängt: gleichwertig und gedeckt nicht, ungedeckt schon
 assert.ok(!Wl.haengt('4k3/8/8/8/8/2b5/1P1N4/4K3 b - - 0 1',Wl.zug('4k3/8/8/8/8/2b5/1P1N4/4K3 b - - 0 1','Bxd2+')));
 assert.ok(Wl.haengt('4k3/8/8/8/8/2b5/3N4/7K b - - 0 1',Wl.zug('4k3/8/8/8/8/2b5/3N4/7K b - - 0 1','Bxd2')));
 // verhindert: nach h3 ist Rb1 kein Matt mehr, nach Kh1 schon; nur mit Drohung im Satz
 assert.ok(Wl.pruefe(r,'h3',{t:'verhindert',z:'Rb1#'}));assert.ok(!Wl.pruefe(r,'Kh1',{t:'verhindert',z:'Rb1#'}));
 assert.deepEqual(Wl.bausteine(r,'h3',null,true,'Rb1#'),[{t:'verhindert',z:'Rb1#'}]);assert.deepEqual(Wl.bausteine(r,'h3'),[]);
 // mit Schach verhindert ein Zug nichts: der Gegner muss ohnehin auf das Schach antworten
 const r2='1r4k1/5ppp/8/8/8/8/3Q1PPP/6K1 w - - 0 1';assert.ok(!new Chess(nach(r2,'Qd8+')).moves().includes('Rb1+'));
 assert.ok(!Wl.pruefe(r2,'Qd8+',{t:'verhindert',z:'Rb1+'}));
 // fällt nur das Schachzeichen weg, ist nichts verhindert: nach Kg1 ist Rxa2 noch möglich, nur ohne Schach
 const r3='r5k1/8/8/8/8/8/R5K1/8 w - - 0 1';assert.ok(new Chess(Bg.nullzug(r3)).moves().includes('Rxa2+'));
 assert.ok(new Chess(nach(r3,'Kg1')).moves().includes('Rxa2'));assert.ok(!Wl.pruefe(r3,'Kg1',{t:'verhindert',z:'Rxa2+'}));
 assert.ok(!Wl.bausteine(r3,'Kg1',null,true,'Rxa2+').some(b=>b.t=='verhindert'));assert.ok(!Wl.bausteine(r2,'Qd8+',null,true,'Rb1+').some(b=>b.t=='verhindert'));
 assert.equal(Wl.satz({fen:r,san:'h3',b:[{t:'verhindert',z:'Rb1#'}]}),'h3 verhindert Rb1#.');
 // rettet: Feld vorher angegriffen, Zielfeld nicht
 const P1=RICHTIG.pflicht.fen;assert.ok(Wl.pruefe(P1,'Rf5+',{t:'rettet',z:'f1'}));assert.ok(!Wl.pruefe(P1,'Rf6',{t:'rettet',z:'f1'}));
 assert.ok(!Wl.pruefe(P1,'Rxc6',{t:'rettet',z:'c3'}));assert.ok(!Wl.pruefe(P1,'Rf5+',{t:'rettet',z:'c3'}));
 // gleich gut: höchstens GLEICH_GUT_CP hinter dem besten; mehr als GLEICH_GUT_MAX: „unter anderem“
 const z=x=>({z:x.map(([san,cp])=>({san,uci:san,cp}))});
 assert.deepEqual(Wl.gleichGut(z([['a',500],['b',450],['c',449]]),'a'),['b']);
 assert.deepEqual(Wl.gleichGut(z([['a',500],['b',450],['c',449]]),'b'),['a']);
 assert.deepEqual(Wl.gleichGut(z([['a',9980],['b',9970],['c',9980]]),'a'),['c']);
 const P2=RICHTIG.pflicht.fen,v=L(P2,[[600,'Rf2'],[590,'Rf4'],[580,'Rf5+'],[570,'Rf7'],[560,'Rf8'],[555,'Rb1']]);
 const B5=Wl.gleichGut(v,'f1f2');assert.equal(B5.length,5);
 // einziger Zug: der beste, alle anderen mindestens ERZWUNGEN_CP schlechter; Matt gegen kein Matt
 assert.deepEqual(Wl.einzig(P2,L(P2,[[600,'Rf2'],[450,'Rf4']]),'f1f2'),{t:'verlust',cp:150});
 assert.equal(Wl.einzig(P2,L(P2,[[600,'Rf2'],[451,'Rf4']]),'f1f2'),null);assert.equal(Wl.einzig(P2,L(P2,[[600,'Rf2'],[450,'Rf4']]),'f1f4'),null);
 assert.deepEqual(Wl.einzig(P2,L(P2,[[9990,'Rf2'],[1500,'Rf4']]),'f1f2'),{t:'matt'});
 assert.equal(Wl.einzig(P2,L(P2,[[9990,'Rf2'],[9970,'Rf4']]),'f1f2'),null);
 assert.deepEqual(Wl.einzig(s,null,'c8d8'),{t:'legal'});
 assert.deepEqual([Wl.stufe(null,['a'],[]),Wl.stufe({t:'matt'},[],[]),Wl.stufe(null,[],[{}])],[1,2,3])});

test('Begründung: Prüfung findet fremde Sätze, Lage, gleich gute und verlockende Züge; Rechnung fehlt',async()=>{
 const F=RICHTIG.pflicht,B=await lauf4(F),w=wertVon(echt(F)),kopie=()=>structuredClone(B);
 let X=kopie();X.satz='Rf5+ gewinnt einen Bauern.';assert.match(Wl.pruefeBegruendung(X,w).join(),/Satz nicht aus den Bausteinen/);
 X=kopie();X.b=[{t:'schach'},{t:'rettet',z:'c3'}];X.satz=Wl.satz({fen:X.fen,san:X.zug,b:X.b});assert.match(Wl.pruefeBegruendung(X,w).join(),/Baustein stimmt nicht/);
 X=kopie();X.lage={t:'ruhig',satz:Wl.FEST.lageRuhig};assert.match(Wl.pruefeBegruendung(X,w).join(),/Lage nicht gedeckt/);
 X=kopie();X.gleich.z=['Rf4'];assert.match(Wl.pruefeBegruendung(X,w).join(),/gleich gute/);
 X=kopie();X.verlockend.push({san:'Rxc6'});assert.match(Wl.pruefeBegruendung(X,w).join(),/verlockende Züge passen nicht/);
 X=kopie();X.stufe=1;assert.match(Wl.pruefeBegruendung(X,w).join(),/Stufe/);
 // Rechnung nicht rechtzeitig: der Zug mit Bausteinen aus dem Brett und der Hinweis
 const O=await Wl.begruendung(F.fen,'Rf5+',()=>{throw new Error('Zeit')});
 assert.equal(O.fertig,false);assert.equal(O.text,'Rf5+ gibt Schach. '+Wl.FEST.offen);assert.deepEqual(O.teile,['zug']);
 await assert.rejects(Wl.begruendung(F.fen,'Rh8',echt(F)),/nicht legal/)});
