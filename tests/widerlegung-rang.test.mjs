// WL.7: Rangliste, Gesamtlage, Pointe in der Folge (docs/vision-2500/PLAN.md, Abschnitt 16.1). Werte aus
// tests/widerlegung-rang.mjs (tools/widerlegung.mjs --rang), die Tests rechnen nichts neu.
import test from 'node:test';import assert from 'node:assert/strict';
import * as Wl from '../widerlegung.js';import {RANG} from './widerlegung-rang.mjs';

const echt=(werte,aendern=null)=>fen=>{const k=Wl.epd(fen),L=werte[k];if(!L)return null;
 const z=L.map(([cp,depth,...pv])=>({cp,depth,pv}));return aendern?aendern(k,z):z};
const r=echt(RANG.werte),wert=f=>{const x=r(f);return x?Wl.lies(f,x):null},W0=wert(RANG.fen);

test('Wort und Zahl: Grenzen der Skala, Vorzeichen, Matt',()=>{
 const T=[[0,'ausgeglichen','0,0'],[4,'ausgeglichen','0,0'],[-4,'ausgeglichen','0,0'],[5,'ausgeglichen','+0,1'],[-5,'ausgeglichen','-0,1'],[49,'ausgeglichen','+0,5'],[-49,'ausgeglichen','-0,5'],[50,'leicht besser','+0,5'],[-50,'leicht schlechter','-0,5'],
  [149,'leicht besser','+1,5'],[150,'deutlich besser','+1,5'],[-150,'deutlich schlechter','-1,5'],[994,'deutlich besser','+9,9'],[-994,'deutlich schlechter','-9,9'],
  // WL.10: jenseits von 9,9 Bauern keine Zahl, nur das Wort
  [995,'gewonnen',null],[-995,'verloren',null],[996,'gewonnen',null],[999,'gewonnen',null],[1000,'gewonnen',null],[-1000,'verloren',null],[-3170,'verloren',null],[9970,'gewonnen','Matt in 3'],[-9990,'verloren','Matt gegen dich in 1']];
 for(const [cp,w,z] of T){assert.equal(Wl.wort(cp),w,String(cp));assert.equal(Wl.zahl(cp),z,String(cp))}});

test('Rangliste der Planstellung: Sxe3 vor Tde8, alle in Worten und Zahl, auch wenn alle schlecht sind',()=>{
 const R=Wl.rangliste(W0);
 assert.equal(R.z.length,Wl.K.RANG_MAX);assert.deepEqual(R.z.slice(0,2).map(x=>[x.platz,x.san]),[[1,'Nxe3'],[2,'Rde8']]);
 for(const x of R.z){assert.ok(x.cp<-Wl.K.LAGE_DEUTLICH_CP);assert.equal(x.wort,'deutlich schlechter');assert.equal(x.zahl,Wl.zahl(x.cp));
  assert.equal(x.satz,x.san+' ('+x.zahl+', deutlich schlechter)')}
 assert.equal(R.ich,null);
 assert.ok(R.satz.startsWith('Die besten Züge: Nxe3 ('+R.z[0].zahl+', deutlich schlechter), Rde8 ('));assert.ok(R.satz.endsWith(' und '+R.z.at(-1).satz+'.'))});

test('Rangliste mit eigenem Zug: Platz unter allen legalen Zügen, gleiche Werte teilen den Platz',()=>{
 const td6=W0.z.find(e=>e.san=='Rd6'),R=Wl.rangliste(W0,td6.uci);
 assert.equal(R.ich.platz,1+W0.z.filter(e=>e.cp>td6.cp).length);assert.ok(R.ich.platz>Wl.K.RANG_MAX);assert.equal(R.ich.n,W0.z.length);
 assert.equal(R.ich.satz,'Dein Zug Rd6 steht auf Platz '+R.ich.platz+' von '+W0.z.length+' ('+Wl.zahl(td6.cp)+', '+Wl.wort(td6.cp)+').');
 assert.equal(Wl.rangliste(W0,W0.z[0].uci).ich.platz,1);
 const fen='6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',w=Wl.lies(fen,[{cp:900,pv:['Ra8#']},{cp:20,pv:['h3']},{cp:20,pv:['g3']},{cp:10,pv:['f3']}]);
 assert.deepEqual(Wl.rangliste(w).z.map(x=>x.platz),[1,2,2,4])});

test('Gesamtlage nach dem besten Zug: „deutlich schlechter“ in der Planstellung, Sätze der übrigen Stufen',()=>{
 const G=Wl.gesamtlage(W0);
 assert.deepEqual([G.t,G.san,G.cp],['deutlich schlechter','Nxe3',W0.z[0].cp]);
 assert.equal(G.satz,'Nach dem besten Zug Nxe3 stehst du deutlich schlechter ('+Wl.zahl(W0.z[0].cp)+').');
 const fen='6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',g=cp=>Wl.gesamtlage(Wl.lies(fen,[{cp,pv:['h3']}])).satz;
 assert.equal(g(10),'Nach dem besten Zug h3 ist die Stellung ausgeglichen (+0,1).');
 assert.equal(g(-60),'Nach dem besten Zug h3 stehst du leicht schlechter (-0,6).');
 assert.equal(g(9990),'Nach dem besten Zug h3 ist die Partie für dich gewonnen (Matt in 1).');
 assert.equal(g(-9990),'Nach dem besten Zug h3 ist die Partie für dich verloren (Matt gegen dich in 1).');
 assert.equal(g(-1200),'Nach dem besten Zug h3 ist die Partie für dich verloren.');assert.equal(g(995),'Nach dem besten Zug h3 ist die Partie für dich gewonnen.');
 assert.equal(g(994),'Nach dem besten Zug h3 stehst du deutlich besser (+9,9).')});

test('WL.10: Rangliste und Platz des eigenen Zugs jenseits von 9,9 Bauern nur mit Wort, Matt bleibt Matt in n',()=>{
 const fen='6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',w=Wl.lies(fen,[{cp:9990,pv:['Ra8#']},{cp:1200,pv:['h3']},{cp:994,pv:['h4']},{cp:-3170,pv:['Ra2']}]);
 const R=Wl.rangliste(w,'a1a2');
 assert.deepEqual(R.z.map(x=>x.satz),['Ra8# (Matt in 1, gewonnen)','h3 (gewonnen)','h4 (+9,9, deutlich besser)','Ra2 (verloren)']);
 assert.deepEqual(R.z.map(x=>x.zahl),['Matt in 1',null,'+9,9',null]);
 assert.equal(R.ich.satz,'Dein Zug Ra2 steht auf Platz 4 von 4 (verloren).');
 assert.ok(!/null|\{/.test(R.satz+R.ich.satz),R.satz)});

test('Überblick der Planstellung: Folge des besten Zugs, Pointe bei Txd8 gegen Sxf1, alles gegen Brett und Werte geprüft',async()=>{
 const U=await Wl.ueberblick(RANG.fen,r,{gespielt:'Nxe3'});
 assert.ok(U.fertig);assert.equal(U.tiefe,18);
 assert.deepEqual(U.folge.schritte.slice(0,3).map(s=>s.san),['Nxe3','Nxd8','Rxd8']);
 const P=U.pointen.find(p=>p.san=='Rxd8');assert.ok(P,'keine Pointe bei Txd8');
 assert.equal(P.i,2);assert.equal(P.nicht.san,'Nxf1');assert.ok(P.nicht.verlust>=Wl.K.POINTE_CP);
 assert.equal(P.satz,'Hier ist Rxd8 richtig, nicht Nxf1. Nxf1 liegt nahe, kostet aber '+Wl.bauern(P.nicht.verlust)+' Bauern.');
 assert.equal(P.fehler,'Deshalb wäre Nxf1 ein Fehler.');
 assert.equal(P.widerlegung.falsch,'Nxf1');assert.equal(P.widerlegung.schritte[0].san,'Nc6');
 assert.ok(U.pointen.every(p=>p.i>0&&p.i%2==0),'Pointe nur an Schritten des Lernenden, nicht am ersten Zug');
 assert.equal(U.text,[U.gesamtlage.satz,U.rangliste.satz,U.rangliste.ich.satz].join(' '));
 assert.deepEqual(Wl.pruefeUeberblick(U,wert),[]);
 // Prüfung findet eine fehlende Pointe und eine veränderte Rangliste
 assert.ok(Wl.pruefeUeberblick({...U,pointen:U.pointen.filter(p=>p!==P)},wert).some(f=>f.startsWith('Pointen an den falschen Schritten')));
 assert.ok(Wl.pruefeUeberblick({...U,rangliste:{...U.rangliste,z:U.rangliste.z.slice(1)}},wert).includes('Rangliste nicht gedeckt'))});

test('Pointe: Grenze POINTE_CP am Schritt Txd8 (99 cp hinter dem besten: keine, 100: Pointe)',async()=>{
 const U=await Wl.ueberblick(RANG.fen,r),s=U.folge.schritte[2],k=Wl.epd(s.fen),nxf1=Wl.zug(s.fen,'Nxf1');
 const mit=d=>echt(RANG.werte,(kk,z)=>kk!=k?z:z.map(l=>Wl.zug(s.fen,l.pv[0])?.san==nxf1.san?{...l,cp:z[0].cp-d}:l));
 const P=async d=>(await Wl.pointen(U.folge,mit(d))).p.find(p=>p.i==2);
 assert.equal(await P(Wl.K.POINTE_CP-1),undefined);
 const p=await P(Wl.K.POINTE_CP);assert.equal(p.nicht.san,'Nxf1');assert.equal(p.nicht.verlust,Wl.K.POINTE_CP);
 // die Begründung bleibt bei ihrer eigenen Schwelle: verlockende ohne grenze nimmt 100 cp nicht
 const w=Wl.lies(s.fen,mit(Wl.K.POINTE_CP)(s.fen));
 assert.ok(!Wl.verlockende(s.fen,w,s.uci).some(v=>v.san=='Nxf1'));assert.ok(Wl.verlockende(s.fen,w,s.uci,null,null,Wl.K.POINTE_CP).some(v=>v.san=='Nxf1'))});

test('Pointe in einer Widerlegung: der Lernende ist der Verteidiger; …Td6 wird mit Td1 und Fesselung widerlegt',async()=>{
 const W=await Wl.widerlegung(RANG.fen,'Rd6',r),s=W.schritte[0];
 assert.equal(s.san,'Rd1');assert.deepEqual(s.b.find(b=>b.t=='fesselt'),{t:'fesselt',f:'d1',z:'d5',h:'d6'});
 assert.ok(s.satz.startsWith('Rd1 fesselt den Springer auf d5 an den Turm'));
 assert.deepEqual(Wl.pruefeFolge(W,wert),[]);
 const P=await Wl.pointen(W,r);assert.ok(P.p.every(p=>W.schritte[p.i].seite=='v'));
 // ausdrücklich die andere Seite: nur Schritte des Angreifers ab dem zweiten
 const Q=await Wl.pointen(W,r,{lernender:'w'});assert.ok(Q.p.every(p=>p.i>0&&W.schritte[p.i].seite=='a'))});

test('Bestehende Aufrufe bleiben unverändert: Begründung und Urteil liefern keine neuen Felder',async()=>{
 const B=await Wl.begruendung(RANG.fen,'Nxe3',r),R=await Wl.urteil(RANG.fen,'Rd6',r);
 for(const k of ['rangliste','gesamtlage','pointen'])assert.ok(!(k in B)&&!(k in R),k);
 assert.ok(!B.folge||!('pointen' in B.folge))});

test('Dokument: Beispiel des Überblicks ist die echte Ausgabe, Abschnitte WL.7 und BE.19 vorhanden',async()=>{
 const fs=await import('fs'),DOK=fs.readFileSync(new URL('../docs/widerlegung.md',import.meta.url),'utf8');
 const U=await Wl.ueberblick(RANG.fen,r,{gespielt:'Rd6'});
 assert.ok(DOK.includes('```\n'+U.text+'\n```'),'Beispiel veraltet:\n'+U.text);
 assert.ok(DOK.includes('Folge des besten Zugs: '+U.folge.schritte.map(s=>s.san).join(' ')+'.'));
 const P=U.pointen[0];assert.ok(DOK.replace(/\s+/g,' ').includes('„'+P.satz+'“ mit der Widerlegung '+P.widerlegung.schritte.map(s=>s.san).join(' ')));
 for(const k of ['## Rangliste, Gesamtlage, Pointe (WL.7)','## Aufruf für den Einbau (BE.19)'])assert.ok(DOK.includes('\n'+k+'\n'),k)});

test('WL.10: Differenzen jenseits von 9,9 Bauern „entscheidend“ statt Zahl, bis 9,9 wie bisher',()=>{
 assert.equal(Wl.erzTeil({t:'verlust',cp:994}),'ist erzwungen: Jeder andere Zug kostet mindestens 9,9 Bauern mehr');
 assert.equal(Wl.erzTeil({t:'verlust',cp:995}),Wl.FEST.verlustEntscheidend);
 assert.equal(Wl.unterschiedSatz([],994),'Der beste Weg ist um 9,9 Bauern besser.');assert.equal(Wl.unterschiedSatz([],3170),Wl.FEST.uKeinerEntscheidend);
 const fen='6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',w=Wl.lies(fen,[{cp:200,pv:['h3']}]);
 assert.equal(Wl.verlockendSatz(w,{san:'Ra7',cp:-794,verlust:994}),'Ra7 liegt nahe, kostet aber 9,9 Bauern.');
 assert.equal(Wl.verlockendSatz(w,{san:'Ra7',cp:-2970,verlust:3170}),'Ra7 liegt nahe, verliert aber entscheidend.')});
