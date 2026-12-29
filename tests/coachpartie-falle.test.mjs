// CO.3 Teil 1: Fallen-Runde als reiner Zustand (coachpartie.js falleAus…, varianten, runde mit start.linie). Keine Rechnung im Test:
// Züge im Baum und auf der Linie brauchen keine, sonst Werte aus tests/coachpartie-faelle.mjs oder von Hand.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';
import {FOLGEN} from '../folgen.js';import {LESSONS} from '../lessons.js';import {WERTE} from './coachpartie-faelle.mjs';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),mensch=lade('human.json'),traps=lade('traps.json');
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
const uci=(f,z)=>{const c=new Chess(f);return z.split(' ').map(s=>{const m=c.move(s);return m.from+m.to+(m.promotion||'')})};
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
const rechne=(f,{alle=false}={})=>{const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt: '+f);return r};
// 6.Lc3?? nach …Dxb2: Werte von Hand, die Widerlegung aus der Lektion (…Lb4, Dd2 Lxc3, Dxc3 Dc1#)
const VOR_LC3='d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2',fv=fen(VOR_LC3),fn=fen(VOR_LC3+' Bc3');
const WH={[epd(fv)]:[{cp:250,pv:uci(fv,'Nc3 Bb4 Rb1')},{cp:120,pv:uci(fv,'e3 Bb4')},{cp:90,pv:uci(fv,'Nd4 Nxd4')}],
 [epd(fn)]:[{cp:600,pv:uci(fn,'Bb4 Qd2 Bxc3 Qxc3 Qc1#')}]};
const wert=f=>WH[epd(f)]??null;
const englund=LESSONS.find(l=>l.id=='englund'),autopilot=FOLGEN.find(f=>f.id=='zeig-london-autopilot');

// Schritt für Schritt: erwartet ist eine Folge von ['gegner', SAN] und ['du', SAN, aktion]; -> {s, S: alle Schritte, A: alle Antworten}
async function zuege(s,plan){const S=[],A=[];
 for(const [art,san,aktion='weiter'] of plan){const x=await s.schritt();S.push(x);assert.equal(x.art,art,`erwartet ${art} ${san}, kam ${JSON.stringify(x).slice(0,200)}`);
  if(art=='gegner'){assert.equal(x.san,san);assert.equal(x.quelle,'falle','der Coach spielt die Linie: '+san);continue}
  for(const t of x.lage)assert.ok(!Co.enthaelt(t,x.soll),'Lage verrät den Zug: '+t);
  const r=await s.antworte(san);A.push(r);assert.equal(r.aktion,aktion,`${san}: ${r.urteil.satz}`)}
 return{S,A}}

test('Quellen: Lektion Englund-Gambit -> Abzweigung nach 6.Sc3, drei Varianten (Läufer, Springer, Dame), jede eine eigene Runde',()=>{
 assert.ok(Co.istFallenLektion(englund));
 const f=Co.falleAusLektion(englund);assert.equal(f.farbe,'weiss');assert.equal(f.ab,11);assert.equal(f.pfad[10],'Nc3');
 const V=Co.varianten(f,{baum,mensch});
 assert.deepEqual(V.map(v=>v.zug),['Bb4','Nb4','Qa3']);assert.equal(V[0].quelle,'lektion');assert.equal(V[1].quelle,'baum');
 assert.deepEqual(V[0].linie.slice(11),['Bb4','Rb1','Qa3','Rb3'],'die Lektion führt ihre Variante selbst weiter');
 assert.deepEqual(V[1].linie.slice(11),['Nb4','Nd4','c5','Rb1'],'Springer nach b4: Sd4 hält c2, dann Tb1');
 assert.equal(V[2].linie.at(-1),'Nb5');
 for(const v of V)assert.deepEqual(v.linie.slice(0,11),f.pfad.slice(0,11))});

test('Quellen: Folge „Zeig mir“ ohne die vorgeführten Fehler, Lektion mit weiteren Pfaden, traps.json im Repertoire',()=>{
 const f=Co.falleAusFolge(autopilot,baum);assert.equal(f.ab,11);
 assert.ok(!f.pfad.includes('Bc3')&&f.pfad[2]=='dxe5','Lf4?? und Lc3?? sind Fehler, kein Pfad');
 // CO.9 (c): bis zur Pointe der Folge, auch hinter dem Baum (Sdb5 mit Angriff auf die Dame, a3), endet mit deinem Zug
 assert.deepEqual(f.pfad.slice(11),['Nb4','Nd4','c5','Rb1','Qa3','Ndb5','Qa5','a3']);
 assert.deepEqual(Co.varianten(f,{baum,mensch}).map(v=>v.zug),['Nb4','Bb4','Qa3'],'CO.7: drei Abzweigungen');
 const n=Co.falleAusLektion(LESSONS.find(l=>l.id=='englund-nebenwege'));assert.equal(n.ab,null);
 assert.deepEqual(Co.varianten(n,{baum}).map(v=>v.linie[3]),['d6','Bc5','f6']);
 const T=Co.trapsImRepertoire(traps,baum);assert.ok(T.length>=1&&T.length<traps.length);
 for(const t of T){const x=Co.falleAusTrap(t),V=Co.varianten(x,{baum,mensch});
  assert.deepEqual(x.pfad.slice(-2),[t.bad,t.punish].map((z,i)=>new Chess(fen(x.pfad.slice(0,-2+i).join(' '))).move(z).san));
  assert.equal(V[0].zug,x.pfad[x.ab]);assert.ok(V.some(v=>v.zug==new Chess(fen(t.line)).move(t.best).san),'der beste Zug des Gegners ist eine Variante')}
 // jede Fallen-Lektion und jede Folge ergibt mindestens eine legale Variante, keine mehr als VARIANTEN_MAX
 for(const L of LESSONS.filter(Co.istFallenLektion)){const V=Co.varianten(Co.falleAusLektion(L),{baum,mensch});assert.ok(V.length>=1&&V.length<=Co.K.VARIANTEN_MAX,L.id)}
 for(const F of FOLGEN){const V=Co.varianten(Co.falleAusFolge(F,baum),{baum,mensch});assert.ok(V.length>=1&&V.length<=Co.K.VARIANTEN_MAX,F.id)}});

test('Pflichtfall Englund, Läufer nach b4: Autopilot 2.Lf4, dann dxe5, die Falle mit …De7 und …Db4+, Ld2, Sc3 statt Lc3, Tb1, Tb3',async()=>{
 const f=Co.falleAusLektion(englund),v=Co.varianten(f,{baum,mensch})[0],s=Co.runde(Co.falleStart(f,v),{baum,mensch,wert,rechne},{rng:()=>0});
 let x=await s.schritt();assert.equal(x.art,'du');assert.equal(x.nr,1);assert.equal(x.soll,'d4');
 let r=await s.antworte('d4');assert.equal(r.aktion,'weiter');
 x=await s.schritt();assert.deepEqual([x.art,x.san,x.quelle],['gegner','e5','falle']);
 x=await s.schritt();assert.equal(x.soll,'dxe5');
 r=await s.antworte('Bf4');assert.equal(r.aktion,'nochmal');assert.ok(r.urteil.autopilot,'Autopilot benannt');
 assert.ok(r.urteil.satz.startsWith(Co.FEST.autopilot),r.urteil.satz);
 r=await s.antworte('dxe5');assert.equal(r.aktion,'weiter');assert.equal(r.urteil.stufe,'bester');
 await zuege(s,[['gegner','Nc6'],['du','Nf3'],['gegner','Qe7'],['du','Bf4'],['gegner','Qb4+'],['du','Bd2'],['gegner','Qxb2']]);
 // 6.Lc3?? greift die Dame an, …Lb4 fesselt ihn: Fehler, zurücknehmen; dann 6.Sc3
 x=await s.schritt();assert.equal(x.soll,'Nc3');
 r=await s.antworte('Bc3');assert.equal(r.aktion,'nochmal');assert.equal(r.urteil.stufe,'fehler');assert.equal(r.urteil.bester,'Nc3');
 r=await s.antworte('Nc3');assert.equal(r.aktion,'weiter');assert.equal(r.urteil.quelle,'baum');
 const {A}=await zuege(s,[['gegner','Bb4'],['du','Rb1'],['gegner','Qa3'],['du','Rb3']]);
 // 8.Tb3 ist der Zug der Lektion, der Baum spielt Sd5: Maßstab ist die Übung
 // CO.9 (a): mit dem Grund aus der Lektion
 assert.equal(A.at(-1).urteil.quelle,'linie');assert.equal(A.at(-1).urteil.satz,Co.FEST.linie+' Du gewinnst Zug um Zug Zeit und stehst auf Gewinn.');
 x=await s.schritt();assert.deepEqual([x.art,x.grund,x.text],['ende','falle',Co.FEST.endeFalle]);
 const a=s.abschluss();assert.equal(a.bestanden,true);assert.equal(a.saetze.at(-1),Co.FEST.bestanden);
 assert.deepEqual(a.abweichungen.map(z=>[z.nr,z.zug]),[[2,'Bf4'],[6,'Bc3']]);assert.deepEqual(a.karten.map(k=>k.san),['dxe5','Nc3'])});

test('Pflichtfall Englund, Springer nach b4: Sd4 hält c2, nach …c5 Tb1 – ohne einen Aufruf der Rechnung',async()=>{
 const f=Co.falleAusLektion(englund),v=Co.varianten(f,{baum,mensch}).find(x=>x.zug=='Nb4'),s=Co.runde(Co.falleStart(f,v),{baum,mensch,rechne:nie},{rng:()=>0});
 const {S}=await zuege(s,[['du','d4'],['gegner','e5'],['du','dxe5'],['gegner','Nc6'],['du','Nf3'],['gegner','Qe7'],['du','Bf4'],['gegner','Qb4+'],
  ['du','Bd2'],['gegner','Qxb2'],['du','Nc3'],['gegner','Nb4'],['du','Nd4'],['gegner','c5'],['du','Rb1']]);
 assert.equal(S.find(x=>x.san=='Nb4').anteil,.345,'Kante des Baums mit Anteil');
 const x=await s.schritt();assert.equal(x.grund,'falle');assert.equal(s.abschluss().bestanden,true)});

test('Pflichtfall Englund, Dame nach a3: Fehler des Gegners, du bestrafst mit Sb5',async()=>{
 const f=Co.falleAusLektion(englund),v=Co.varianten(f,{baum,mensch}).find(x=>x.zug=='Qa3'),s=Co.runde(Co.falleStart(f,v),{baum,mensch,rechne:nie},{rng:()=>0});
 const {S}=await zuege(s,[['du','d4'],['gegner','e5'],['du','dxe5'],['gegner','Nc6'],['du','Nf3'],['gegner','Qe7'],['du','Bf4'],['gegner','Qb4+'],
  ['du','Bd2'],['gegner','Qxb2'],['du','Nc3'],['gegner','Qa3']]);
 const x=await s.schritt();assert.ok(x.lage.includes(Co.FEST.lageFehler),x.lage.join(' | '));
 assert.equal((await s.antworte('Nb5')).aktion,'weiter');assert.equal((await s.schritt()).grund,'falle');assert.equal(s.abschluss().bestanden,true)});

test('Nicht bestanden: zeigt der Coach den Zug, kommt dieselbe Variante noch einmal',async()=>{
 const f=Co.falleAusLektion(englund),v=Co.varianten(f,{baum,mensch})[0],s=Co.runde(Co.falleStart(f,v),{baum,mensch,wert,rechne:nie},{rng:()=>0});
 await zuege(s,[['du','d4'],['gegner','e5'],['du','dxe5'],['gegner','Nc6'],['du','Nf3'],['gegner','Qe7'],['du','Bf4'],['gegner','Qb4+'],['du','Bd2'],['gegner','Qxb2']]);
 await s.schritt();assert.equal((await s.antworte('Bc3')).aktion,'nochmal');
 const r=await s.antworte('Bc3');assert.equal(r.aktion,'zeigen');assert.equal(r.zug,'Nc3');
 await zuege(s,[['gegner','Bb4'],['du','Rb1'],['gegner','Qa3'],['du','Rb3']]);assert.equal((await s.schritt()).grund,'falle');
 const a=s.abschluss();assert.equal(a.bestanden,false);assert.equal(a.saetze.at(-1),Co.FEST.nichtBestanden)});

test('Wahl: ein gleich guter Zug neben der Linie (4.Sc3) – „Zurück zur Falle“ spielt die Linie weiter, „meine“ verlässt sie',async()=>{
 const f=Co.falleAusLektion(englund),v=Co.varianten(f,{baum,mensch})[0];
 const bis=async s=>{await zuege(s,[['du','d4'],['gegner','e5'],['du','dxe5'],['gegner','Nc6'],['du','Nf3'],['gegner','Qe7']]);await s.schritt();
  const r=await s.antworte('Nc3');assert.equal(r.aktion,'wahl');assert.equal(r.falle,true);assert.equal(r.zug,'Bf4');assert.equal(r.urteil.stufe,'gleich');return r};
 let s=Co.runde(Co.falleStart(f,v),{baum,mensch,rechne:nie},{rng:()=>0});await bis(s);
 assert.equal(s.waehle('haupt').zug,'Bf4');let x=await s.schritt();assert.deepEqual([x.san,x.quelle],['Qb4+','falle']);
 s=Co.runde(Co.falleStart(f,v),{baum,mensch,rechne:nie},{rng:()=>0});await bis(s);
 assert.equal(s.waehle('meine').zug,'Nc3');assert.equal(s.aufLinie,false);x=await s.schritt();assert.equal(x.art,'gegner');assert.notEqual(x.quelle,'falle');
 s.beende();const a=s.abschluss();assert.equal(a.bestanden,null);assert.equal(a.saetze.at(-1),Co.FEST.umgangen)});

test('Ohne Werte zählt ein anderer Zug nie als bestanden: Lc3 ohne Rechnung verlässt die Linie',async()=>{
 const f=Co.falleAusLektion(englund),v=Co.varianten(f,{baum,mensch})[0],s=Co.runde(Co.falleStart(f,v),{baum,mensch},{rng:()=>0});
 await zuege(s,[['du','d4'],['gegner','e5'],['du','dxe5'],['gegner','Nc6'],['du','Nf3'],['gegner','Qe7'],['du','Bf4'],['gegner','Qb4+'],['du','Bd2'],['gegner','Qxb2']]);
 await s.schritt();const r=await s.antworte('Bc3');assert.equal(r.urteil.stufe,null);assert.equal(s.aufLinie,false);
 s.beende();assert.equal(s.abschluss().bestanden,false)});

// TASKS CO.3 nennt „Er kann auch anders angreifen. Nächste Variante?“; kein Satz nennt eine Person, darum „Der Gegner“
test('Feste Sätze der Fallen-Runde: der Satz aus TASKS CO.3 ohne „Er“, ohne Platzhalter aufnehmbar',()=>{
 assert.equal(Co.FEST.naechste,'Der Gegner kann auch anders angreifen. Nächste Variante?');
 const feste=Object.values(Co.FEST).filter(t=>!t.includes('{'));assert.equal(new Set(feste).size,feste.length,'jeder feste Satz einmal');
 for(const k of ['linie','endeFalle','bestanden','nichtBestanden','umgangen','naechste'])assert.ok(feste.includes(Co.FEST[k]),k);
 assert.equal(Co.KNOPF_FALLE.naechste,'Nächste Variante');assert.equal(Co.WAHL.falle,'Zurück zur Falle');
 assert.throws(()=>Co.runde({farbe:'weiss',linie:['d4','e5'],pfad:['e4']},{baum}),/weicht/)});

// Jede Variante jeder Quelle lässt sich mit den Zügen der Linie zu Ende spielen, ohne Rechnung: endet die Linie mit deinem
// Zug, ist sie bestanden; endet sie mit dem Gegner, wartet die Runde auf deine Antwort (die der Baum oder die Rechnung misst)
test('Alle Varianten aller Fallen: mit den Zügen der Linie bis zum Ende, ohne Rechnung und ohne Satz zum Repertoire',async()=>{
 const F=[...LESSONS.filter(Co.istFallenLektion).map(Co.falleAusLektion),...FOLGEN.map(x=>Co.falleAusFolge(x,baum)),...Co.trapsImRepertoire(traps,baum).map(Co.falleAusTrap)];
 let n=0,offen=0;const aussen=[];
 for(const f of F)for(const v of Co.varianten(f,{baum,mensch})){n++;const s=Co.runde(Co.falleStart(f,v),{baum,mensch,rechne:nie},{rng:()=>0}),eigen=s.seite;
  let x;for(let i=0;i<80;i++){x=await s.schritt();if(x.art=='ende'||x.art=='aus')break;if(x.art!='du')continue;
   if(x.lage.includes(Co.FEST.lageAussen)||x.lage.includes(Co.FEST.lageZurueck))aussen.push(f.id+' '+x.nr);if(!x.soll||s.vor.length+s.hist.length>=v.linie.length)break;
   const r=await s.antworte(v.linie[s.vor.length+s.hist.length]);assert.equal(r.aktion,'weiter',f.id+' '+v.linie.join(' '))}
  const endetEigen=new Chess(fen(v.linie.slice(0,-1).join(' '))).turn()==eigen;
  if(endetEigen){assert.ok(['falle','matt'].includes(x.grund),f.id+' '+x.grund+' '+v.linie.join(' '));assert.equal(s.abschluss().bestanden,true,f.id)}
  else{offen++;assert.equal(x.art,'du',f.id);assert.equal(s.vor.length+s.hist.length,v.linie.length);assert.equal(s.aufLinie,true)}}
 assert.ok(n>100&&offen>0,`${n} Varianten, ${offen} enden mit dem Gegner`);
 // Antwort co-co9ok: „steht nicht mehr in deinem Repertoire“ verwirrt mitten in einer Falle – auf der Linie kein Satz zum Repertoire
 assert.deepEqual(aussen,[])});

test('Linie endet mit dem Gegner (traps.json, Skandinavisch …Da5 statt …De6): die Antwort zählt – gut bestanden, gezeigt nicht',async()=>{
 const t=traps.find(x=>x.name.includes('Mieses')),f=Co.falleAusTrap(t),v=Co.varianten(f,{baum,mensch}).find(x=>x.zug=='Qa5');
 assert.equal(v.linie.at(-1),'Qa5');const fa=fen(v.linie.join(' ')),fb=fen(v.linie.join(' ')+' a3');
 const W={[epd(fa)]:[{cp:160,pv:uci(fa,'d4 Nf6')},{cp:120,pv:uci(fa,'O-O Nf6')},{cp:100,pv:uci(fa,'Bc4 Nf6')}],[epd(fb)]:[{cp:150,pv:uci(fb,'Nf6')}]};
 const q={baum,mensch,wert:x=>W[epd(x)]??null,rechne:nie},bis=async s=>{for(;;){const x=await s.schritt();if(x.art!='du')continue;if(s.hist.length>=v.linie.length)return x;await s.antworte(v.linie[s.hist.length])}};
 let s=Co.runde(Co.falleStart(f,v),q,{rng:()=>0});let x=await bis(s);assert.equal(x.soll,null,'kein Zug der Linie mehr: nichts verraten');
 assert.equal((await s.antworte('d4')).aktion,'weiter');x=await s.schritt();assert.equal(x.grund,'falle');assert.equal(s.abschluss().bestanden,true);
 s=Co.runde(Co.falleStart(f,v),q,{rng:()=>0});await bis(s);
 assert.equal((await s.antworte('a3')).aktion,'nochmal');const r=await s.antworte('a3');assert.equal(r.aktion,'zeigen');assert.equal(r.zug,'d4');
 x=await s.schritt();assert.equal(x.grund,'falle');assert.equal(s.abschluss().bestanden,false);
 // ohne Werte zählt die Antwort nicht
 s=Co.runde(Co.falleStart(f,v),{baum,mensch},{rng:()=>0});await bis(s);await s.antworte('d4');x=await s.schritt();assert.equal(x.grund,'falle');assert.equal(s.abschluss().bestanden,false)});
