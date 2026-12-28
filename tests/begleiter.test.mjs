import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Bg from '../begleiter.js';
const R=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url)));
const BW=Bm.baum(R,'weiss'),P=Bm.positionen(BW);
const z=s=>s.split(' ');
const fenNach=sans=>{const c=new Chess;for(const s of sans)c.move(s);return c.fen()};
const id=s=>Bm.finde(BW,z(s));
// Kleine Einträge als Vorlage (begleiter.json entsteht erst mit tools/begleiter.mjs); ueblich kommt aus dem Baum
const u=(vor,san)=>{const n=BW.K[id(vor)],x=Bg.ueblich(n);return{u:[x.m,x.a],er:[{b:'test',zug:san}]}};
const E={};
E[Bg.epd(fenNach(z('d4 d5 Bf4 c5')))]={zug:'e3',linie:['e3','Nc6','Nf3','Nf6','c3'],gegnerplan:'Schwarz greift d4 an.',plaene:[{t:'Aufbau mit e3 und c3.'}],k:{c5:u('d4 d5 Bf4','c5')}};
E[Bg.epd(fenNach(z('d4 d5 Bf4 Nf6 e3 c5')))]={zug:'c3',linie:['c3','Nc6','Nf3'],gegnerplan:'Schwarz greift d4 an.',plaene:[],
 k:{c5:u('d4 d5 Bf4 Nf6 e3','c5'),Nf6:u('d4 d5 Bf4 c5 e3','Nf6'),d5:u('d4 Nf6 Bf4 c5 e3','d5')}};
E[Bg.epd(fenNach(z('d4 d5 Bf4 c5 e3 Qb6')))]={zug:'Nc3',linie:['Nc3'],droht:{z:['Qxb2'],cp:200,tiefe:18},gegnerplan:'Schwarz greift b2 an.',plaene:[],lu:1,k:{Qb6:u('d4 d5 Bf4 c5 e3','Qb6')}};
const LANG=z('d4 d5 Bf4 c5 e3 Nc6 Nf3 Nf6 c3 e6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7 Ne5 Nd7');
E[Bg.epd(fenNach(LANG))]={zug:'Nxd7',linie:['Nxd7'],gegnerplan:'',plaene:[],k:{}};   // Eintrag nach Halbzug 18: liegt hinter `bis`
const G=Bg.begleiter(BW,{v:1,aufbau:'london-c5',e:E});

test('Konstanten des Piloten und Aufbau London gegen frühes …c5',()=>{
 assert.equal(Bg.KONST.GEGNER_BIS,8);assert.equal(Bg.KONST.BIS,16);assert.equal(Bg.KONST.ANTEIL_MIN,.05);assert.equal(Bg.KONST.DECKUNG_MIN,.9);
 assert.equal(Bg.KONST.MAX_VERLUST,25);assert.equal(Bg.KONST.DROHUNG_MIN,150);assert.ok(Bg.KONST.TIEFE_DROHUNG>=18);assert.ok(Bg.KONST.TIEFE_LUECKE>=20);
 assert.equal(Bg.KONST.GROESSE_MAX,150000);const a=Bg.AUFBAUTEN.find(x=>x.id=='london-c5');assert.equal(a.farbe,'weiss');assert.deepEqual(a.gegner,['c5']);
 assert.throws(()=>Bg.begleiter(Bm.baum(R,'schwarz'),null,'london-c5'),/Farbe/);assert.throws(()=>Bg.begleiter(BW,null,'gibtsnicht'),/Aufbau/)});

test('EPD: en passant nur, wenn der Schlag legal ist; gleiche Stellung über zwei Zugfolgen gleich',()=>{
 assert.equal(Bg.epd('rnbqkbnr/pppp1ppp/8/4p3/8/8/PPPPPPPP/RNBQKBNR w KQkq e6 0 2'),'rnbqkbnr/pppp1ppp/8/4p3/8/8/PPPPPPPP/RNBQKBNR w KQkq -');
 assert.equal(Bg.epd(fenNach(z('d4 c5 d5 e5'))).split(' ')[3],'e6','dxe6 e.p. ist möglich');
 // gefesselter Bauer: Schlag en passant wäre pseudolegal, aber illegal
 assert.equal(Bg.epd('4k3/8/8/K2pP2r/8/8/8/8 w - d6 0 1').split(' ')[3],'-');
 assert.equal(Bg.epd(fenNach(z('d4 d5 Bf4 c5 e3 Nf6'))),Bg.epd(fenNach(z('d4 Nf6 Bf4 c5 e3 d5'))));
 // Zugzähler zählen nicht: Hin- und Herziehen ergibt dieselbe EPD
 assert.equal(Bg.epd(fenNach(z('d4 d5'))),Bg.epd(fenNach(z('d4 d5 Nf3 Nf6 Ng1 Ng8'))))});

test('Region: nur Londoner Knoten mit …c5 bis Halbzug 8, höchstens bis Halbzug 16',()=>{
 const reg=G.region;assert.ok(reg.size>=100,'Region zu klein: '+reg.size);
 for(const r of reg){const p=P.get(r);assert.ok(p.ply<=16,'zu tief '+p.pfad.join(' '));assert.equal(p.pfad[0],'d4')}
 for(const s of ['d4 d5 Bf4 c5','d4 d5 Bf4 Nf6 e3 c5','d4 d5 Bf4 c5 e3 Qb6','d4 Nf6 Bf4 c5 e3','d4 d5 Bf4 Nf6 e3 e6 Nf3 c5','d4 e6 Bf4 c5'])assert.ok(reg.has(id(s)),s);
 for(const s of ['d4 c5 d5','d4 c5 d5 e6 Nc3','d4 e5 dxe5 d5 Nf3 c5','d4 g6 Nf3 Bg7 e4 c5','d4 d5 Bf4','d4 d5 Bf4 Nf6 e3 e6'])assert.ok(!reg.has(id(s)),s);
 // …c5 erst nach Halbzug 8 gehört nicht dazu
 const spaet=[...P.values()].find(p=>p.pfad.includes('Bf4')&&p.pfad.findIndex((s,i)=>i%2==1&&s=='c5')>=8&&!p.pfad.slice(0,8).some((s,i)=>i%2==1&&s=='c5'));
 assert.ok(spaet,'Testfall …c5 nach Halbzug 8 fehlt im Baum');assert.ok(!reg.has(spaet.id),spaet.pfad.join(' '))});

test('Eintrag zur Stellung: Zugumstellungen führen zum selben Eintrag, Deutung je letztem Zug',()=>{
 const a=Bg.eintrag(G,z('d4 d5 Bf4 Nf6 e3 c5')),b=Bg.eintrag(G,z('d4 d5 Bf4 c5 e3 Nf6')),c=Bg.eintrag(G,z('d4 Nf6 Bf4 c5 e3 d5'));
 for(const x of [a,b,c]){assert.ok(x);assert.equal(x.zug,'c3');assert.equal(x.id,id('d4 d5 Bf4 Nf6 e3 c5'));assert.equal(x.ply,6);assert.equal(x.epd,a.epd)}
 assert.deepEqual([a.gespielt,b.gespielt,c.gespielt],['c5','Nf6','d5']);assert.equal(a.erkennen[0].zug,'c5');assert.equal(c.erkennen[0].zug,'d5');
 assert.deepEqual(a.ueblich,Bg.ueblich(BW.K[id('d4 d5 Bf4 Nf6 e3')]));assert.deepEqual(b.ueblich,{m:'Nc6',a:BW.K[id('d4 d5 Bf4 c5 e3')].g[0].a});
 // Zugumstellung, die der Baum nicht als Kante kennt: 1.d4 c5 2.Lf4 (statt 2.d5) d5 3.e3 Sf6 erreicht dieselbe Stellung
 assert.equal(Bm.finde(BW,z('d4 c5 Bf4 d5 e3 Nf6')),null);const d=Bg.eintrag(G,z('d4 c5 Bf4 d5 e3 Nf6'));assert.ok(d);assert.equal(d.zug,'c3');assert.equal(d.gespielt,'Nf6');assert.equal(d.id,a.id);
 // Eintrag mit Linie, Plan und Drohung bleibt unverändert; ohne Drohung fehlt sie
 const e=Bg.eintrag(G,z('d4 d5 Bf4 c5'));assert.deepEqual(e.linie,['e3','Nc6','Nf3','Nf6','c3']);assert.equal(e.droht,null);assert.equal(e.plaene.length,1);assert.equal(e.luecke,false);
 assert.match(e.gegnerplan,/d4/);assert.deepEqual(e.ueblich,{m:'Nc6',a:BW.K[id('d4 d5 Bf4')].g[0].a})});

test('Eintrag: kein Eintrag wird erfunden',()=>{
 assert.equal(Bg.eintrag(G,z('d4 d5 Bf4')),null,'Gegner am Zug');
 assert.equal(Bg.eintrag(G,z('d4 d5 Bf4 Nf6')),null,'eigene Stellung ohne Eintrag');
 assert.equal(Bg.eintrag(G,z('d4 d5 Bf4 c5 Qh5')),null,'Zug außerhalb');assert.equal(Bg.eintrag(G,z('d4 d5 Bf4 Ke7')),null,'illegal');
 assert.ok(G.daten.e[Bg.epd(fenNach(LANG))]);assert.equal(Bg.eintrag(G,LANG),null,'nach Halbzug 16');
 const G0=Bg.begleiter(BW,null);assert.equal(Bg.eintrag(G0,z('d4 d5 Bf4 c5')),null)});

test('Lücke …Db6: Eintrag markiert, Gang nennt die Lücke, Drohung kommt aus den Daten',()=>{
 const e=Bg.eintrag(G,z('d4 d5 Bf4 c5 e3 Qb6'));assert.ok(e.luecke);assert.equal(e.zug,'Nc3');assert.deepEqual(e.droht.z,['Qxb2']);assert.ok(e.droht.cp>=Bg.KONST.DROHUNG_MIN);
 const n=Bg.nachbesprechung(G,z('d4 d5 Bf4 c5 e3 Qb6 Nc3'));assert.ok(n.luecke);const s=n.schritte.find(x=>x.ply==6);assert.equal(s.art,'luecke');assert.equal(s.ueblich.m,'Nc6');assert.equal(s.eintrag.zug,'Nc3');
 assert.deepEqual(n.abzweige.map(a=>[a.ply,a.gespielt,a.art]),[[4,'c5','selten'],[6,'Qb6','luecke']]);
 // auch über Sf6: 1.d4 Sf6 2.Lf4 c5 3.e3 Db6
 assert.equal(Bg.gang(G,z('d4 Nf6 Bf4 c5 e3 Qb6')).schritte.at(-1).art,'luecke');
 // ohne Lücke
 assert.ok(!Bg.nachbesprechung(G,z('d4 d5 Bf4 c5 e3 Nc6 Nf3')).luecke)});

test('Abzweig vom häufigsten Weg: wer immer den häufigsten Zug spielt, hat keinen Abzweig',()=>{
 const sans=[];let n=BW.wurzel;for(let i=0;i<16;i++){const k=BW.K[n];if(k.e){sans.push(k.e.m);n=k.e.n}else if(k.g){const x=[...k.g].sort((a,b)=>b.a-a.a)[0];if(!x.n)break;sans.push(x.m);n=x.n}else break;if(!n)break}
 assert.ok(sans.length>=8);assert.equal(Bg.abzweig(G,sans),null);const g=Bg.gang(G,sans);assert.ok(g.schritte.every(s=>s.art=='repertoire'||s.art=='haeufigst'));
 const a=Bg.abzweig(G,z('d4 d5 Bf4 c5 e3 Nc6 Nf3'));assert.equal(a.ply,4);assert.equal(a.gespielt,'c5');assert.equal(a.ueblich.m,'Nc6');assert.equal(a.art,'selten');assert.ok(a.anteil<a.ueblich.a);
 assert.equal(a.eintrag.zug,'e3');assert.equal(Bg.abzweig(G,z('d4 d5')),null);assert.equal(Bg.abzweig(G,[]),null)});

test('Züge außerhalb des Baums: Gegner und eigener Zug, Kante ohne Ziel, Baumende',()=>{
 // Gegnerzug, den der Baum nicht kennt
 let g=Bg.gang(G,z('d4 d5 Bf4 c5 e3 h5 Nf3'));let s=g.schritte[5];assert.equal(s.ply,6);assert.equal(s.art,'ausserhalb');assert.equal(s.nach,null);assert.deepEqual(g.verlassen,{ply:6,grund:'ausserhalb'});
 s=g.schritte.at(-1);assert.equal(s.ply,7);assert.equal(s.art,'ausserhalb');assert.equal(s.soll,null);assert.deepEqual(g.ende,{ply:7,grund:'partie'});assert.deepEqual(g.zurueck,[]);
 assert.equal(Bg.abzweig(G,z('d4 d5 Bf4 c5 e3 h5')).ply,4);assert.equal(Bg.abzweige(G,z('d4 d5 Bf4 c5 e3 h5'))[1].art,'ausserhalb');
 // Kante mit Anteil, aber ohne Zielknoten (…c4 nach 4.c3)
 assert.ok(BW.K[id('d4 d5 Bf4 Nf6 e3 c5 c3')].g.some(k=>k.m=='c4'&&!k.n));
 g=Bg.gang(G,z('d4 d5 Bf4 Nf6 e3 c5 c3 c4'));s=g.schritte.at(-1);assert.equal(s.art,'selten');assert.ok(s.anteil>0);assert.equal(s.nach,null);assert.deepEqual(g.verlassen,{ply:8,grund:'baumende'},'bekannter Zug ohne Folgeknoten');
 // Baumende (x: Statistik endet): nach 4.Sc3 kennt der Baum keine Gegnerzüge mehr
 assert.ok(!BW.K[id('d4 d5 Bf4 c5 e3 Qb6 Nc3')].g);g=Bg.gang(G,z('d4 d5 Bf4 c5 e3 Qb6 Nc3 Qxb2'));assert.deepEqual(g.verlassen,{ply:8,grund:'baumende'});assert.equal(g.schritte.at(-1).art,'unbekannt');assert.equal(g.schritte.at(-1).ueblich,null);
 assert.equal(Bg.abzweige(G,z('d4 d5 Bf4 c5 e3 Qb6 Nc3 Qxb2')).length,2,'Zug hinter dem Baumende ist kein Abzweig');
 // illegaler Zug und Halbzug 16
 assert.deepEqual(Bg.gang(G,z('d4 d5 Bf4 Ke7')).ende,{ply:3,grund:'illegal'});
 g=Bg.gang(G,LANG);assert.equal(g.schritte.length,16);assert.deepEqual(g.ende,{ply:16,grund:'bis'});assert.equal(g.verlassen,null)});

test('Nachbesprechung: gespielter Zug gegen den Zug des Repertoires, Alternativen, Rückkehr über Zugumstellung',()=>{
 // h3 steht unter den erlaubten Alternativen (e.ok), a4 nicht
 assert.ok(BW.K[id('d4 d5 Bf4 c5 e3 Nc6')].e.ok.includes('h3'));
 let n=Bg.nachbesprechung(G,z('d4 d5 Bf4 c5 e3 Nc6 h3'));assert.equal(n.schritte.at(-1).art,'alternative');assert.equal(n.eigen,null);
 assert.deepEqual(n.verlassen,{ply:7,grund:'baumende'},'erlaubte Alternative ohne Folgeknoten ist kein Zug außerhalb');
 n=Bg.nachbesprechung(G,z('d4 d5 Bf4 c5 e3 Nc6 a4'));assert.deepEqual(n.eigen,{ply:7,gespielt:'a4',soll:'Nf3',art:'abweichung'});assert.equal(n.abzweig.gespielt,'c5');
 assert.deepEqual(n.verlassen,{ply:7,grund:'ausserhalb'});assert.deepEqual(n.ende,{ply:7,grund:'partie'});
 // 1.e4 ist der zweite Zweig des Repertoires und keine Abweichung
 assert.equal(Bg.gang(G,['e4']).schritte[0].art,'alternative');assert.equal(Bg.nachbesprechung(G,['e4']).eigen,null);
 // eigene Abweichung 2.Lf4 statt 2.d5, danach Rückkehr in den Baum über Zugumstellung: der Gang läuft weiter und findet den Eintrag
 n=Bg.nachbesprechung(G,z('d4 c5 Bf4 d5 e3 Nf6 c3'));assert.deepEqual(n.eigen,{ply:3,gespielt:'Bf4',soll:'d5',art:'abweichung'});
 assert.equal(Bg.knotenZu(G,fenNach(z('d4 c5 Bf4'))),null);assert.deepEqual(n.verlassen,{ply:3,grund:'ausserhalb'});assert.deepEqual(n.zurueck,[4],'1.d4 c5 2.Lf4 d5 = 1.d4 d5 2.Lf4 c5');
 assert.equal(n.schritte[3].art,'ausserhalb');assert.deepEqual(n.schritte.slice(4).map(x=>x.art),['repertoire','selten','repertoire']);assert.equal(n.schritte[6].soll,'c3');
 // Eintrag nach Halbzug 4 kommt über …d5 statt über …c5: Stellung bekannt, aber keine Deutung für diesen Zug
 assert.equal(n.eintraege.length,2);assert.equal(n.eintraege[0].gespielt,'d5');assert.equal(n.eintraege[0].ueblich,null);assert.deepEqual(n.eintraege[0].erkennen,[]);
 assert.equal(n.eintraege[1].gespielt,'Nf6');assert.equal(n.eintraege[1].zug,'c3');assert.ok(n.eintraege[1].ueblich);assert.deepEqual(n.ende,{ply:7,grund:'partie'});
 n=Bg.nachbesprechung(G,z('d4 Nf6 Bf4 c5 e3 d5 c3'));assert.equal(n.ende.grund,'partie');assert.equal(n.eintraege.length,1);assert.equal(n.eintraege[0].gespielt,'d5');assert.ok(n.region);
 assert.equal(n.schritte.at(-1).art,'repertoire');assert.equal(n.eigen,null);
 // Partie, die den Baum nie erreicht
 n=Bg.nachbesprechung(G,z('b3 d5'));assert.equal(n.eigen.art,'abweichung');assert.equal(n.region,false);assert.deepEqual(n.eintraege,[])});

test('Ersetzter Baumzug: Soll ist der Zug des Eintrags, der Baumzug gilt als Alternative',()=>{
 const vor='d4 d5 Bf4 c5 e3 Nc6 Nf3 Bf5',G2=Bg.begleiter(BW,{v:1,aufbau:'london-c5',e:{[Bg.epd(fenNach(z(vor)))]:{zug:'Bb5',linie:['Bb5'],gegnerplan:'x',plaene:[],k:{}}}});
 assert.equal(BW.K[id(vor)].e.m,'c3','Baumzug');
 let s=Bg.gang(G2,z(vor+' Bb5')).schritte.at(-1);assert.equal(s.soll,'Bb5');assert.equal(s.art,'repertoire');
 s=Bg.gang(G2,z(vor+' c3')).schritte.at(-1);assert.equal(s.soll,'Bb5');assert.equal(s.art,'alternative');
 assert.equal(Bg.nachbesprechung(G2,z(vor+' c3')).eigen,null);assert.equal(Bg.nachbesprechung(G2,z(vor+' a3')).eigen.soll,'Bb5');
 // ohne Eintrag bleibt der Baumzug das Soll
 assert.equal(Bg.gang(G,z(vor+' c3')).schritte.at(-1).art,'repertoire')});

test('Eintrag mit x: Stellung nach einer Kante ohne Ziel, Soll im Gang, danach Schweigen',()=>{
 const vor='d4 d5 Bf4 Nf6 e3 c5 c3 c4',G3=Bg.begleiter(BW,{v:1,aufbau:'london-c5',e:{[Bg.epd(fenNach(z(vor)))]:
  {ply:8,zug:'b3',linie:['b3','b5','a4'],gegnerplan:'x',plaene:[],x:1,q:'stockfish',k:{c4:u('d4 d5 Bf4 Nf6 e3 c5 c3','c4')}}}});
 assert.equal(Bg.knotenZu(G3,fenNach(z(vor))),null,'kein Knoten im Baum');
 const e=Bg.eintrag(G3,z(vor));assert.equal(e.id,null);assert.equal(e.ausserhalb,true);assert.equal(e.quelle,'stockfish');assert.equal(e.zug,'b3');
 const [m,a]=u('d4 d5 Bf4 Nf6 e3 c5 c3','c4').u;assert.deepEqual(e.ueblich,{m,a});
 assert.equal(Bg.eintrag(G,z(vor)),null,'ohne Eintrag schweigt der Begleiter');
 let g=Bg.gang(G3,z(vor+' b3'));assert.equal(g.schritte[7].eintrag.zug,'b3');let s=g.schritte.at(-1);assert.equal(s.art,'ausserhalb');assert.equal(s.soll,'b3');
 assert.equal(Bg.gang(G,z(vor+' b3')).schritte.at(-1).soll,null);
 g=Bg.gang(G3,z(vor+' b3 b5'));assert.equal(g.schritte.at(-1).eintrag,null,'nach dem Eintrag mit x gibt es keinen weiteren');
 assert.equal(Bg.eintrag(G3,z('d4 d5 Bf4 Nf6 e3 c5 c3 c4 b3 b5')),null)});

test('Fairness: Begleitung nur gegen den Coach und nach der Partie; Modul ohne DOM und Speicher',()=>{
 assert.ok(Bg.darf('coach'));assert.ok(Bg.darf('nachbesprechung'));for(const m of ['mensch','online','live','',undefined])assert.ok(!Bg.darf(m));
 assert.throws(()=>Bg.nachbesprechung(G,z('d4 d5'),{modus:'online'}),/Coach/);
 const src=fs.readFileSync(new URL('../begleiter.js',import.meta.url),'utf8');
 for(const w of ['document','window','localStorage','indexedDB','fetch(','navigator','Math.random'])assert.ok(!src.includes(w),w)});
