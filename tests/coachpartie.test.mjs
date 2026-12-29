// CO.1: Urteil über den eigenen Zug (coachpartie.js). Werte aus tests/coachpartie-faelle.mjs (Stockfish nativ, Tiefe 16,
// aufgenommen mit tests/coachpartie-aufnahme.mjs); fehlt eine Stellung, bricht der Test ab statt still anders zu rechnen.
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import * as Wa from '../warum.js';
import {WERTE} from './coachpartie-faelle.mjs';
const D=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url)));
const baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const epd=f=>f.split(' ').slice(0,4).join(' ');
const fen=s=>{const c=new Chess;for(const x of s.split(' ').filter(Boolean))c.move(x);return c.fen()};
let rufe=0;
const rechne=(f,{alle=false}={})=>{rufe++;const r=WERTE[epd(f)+'|'+(alle?'a':'')];if(!r)throw new Error('Wert fehlt (tests/coachpartie-aufnahme.mjs neu laufen lassen): '+f);return r};
const nie=()=>{throw new Error('Baum zuerst: hier darf nicht gerechnet werden')};
const urteil=async(pfad,zug,q)=>{rufe=0;return Co.urteil(fen(pfad),zug,q)};

test('Pflichtfall 1.d4 e5: dxe5 ist der Zug des Repertoires, ohne Rechnung',async()=>{
 const r=await urteil('d4 e5','dxe5',{baum,rechne:nie});
 assert.equal(r.stufe,'bester');assert.equal(r.quelle,'baum');assert.equal(r.rang,1);assert.equal(r.abstand,0);
 assert.equal(r.autopilot,null);assert.equal(r.folge,null);
 // CO.9 (a): auch der richtige Zug bekommt einen Grund, hier aus dem Brett (zugSatz)
 assert.equal(r.satz,Co.FEST.haupt+' dxe5 schlägt den Bauern auf e5.');assert.deepEqual(r.gruende.map(g=>g.art),['zug'])});

test('Pflichtfall 1.d4 e5: Lf4 ist Autopilot, Fehler, mit Folge …exf4',async()=>{
 const r=await urteil('d4 e5','Bf4',{baum,rechne});
 assert.equal(r.stufe,'fehler');assert.equal(r.bester,'dxe5');assert.equal(r.haupt,'dxe5');assert.equal(r.quelle,'rechnung');
 assert.ok(r.abstand>=Co.K.FEHLER_CP,'Abstand '+r.abstand);assert.equal(r.rang,null);
 assert.equal(r.autopilot.zug,'Bf4');for(const g of ['d5','Nf6','e6'])assert.ok(r.autopilot.gegen.includes(g),g);
 assert.equal(r.folge.schritte[0].san,'exf4');assert.equal(r.folge.ergebnis.art,'figur');assert.ok(r.folge.fertig);
 assert.ok(r.gruende.some(g=>g.art=='folge'&&g.text=='Schwarz gewinnt einen Läufer.'));
 assert.ok(r.satz.startsWith(Co.FEST.autopilot+' Gegen …d5, …Nf6 und …e6 ist Bf4 dein Zug, hier nicht.'),r.satz);
 assert.ok(r.satz.includes('Bf4 ist ein Fehler. Richtig ist dxe5.'),r.satz)});

test('Kurzfassung: höchstens zwei Rechnungen, keine Folge; der Läufer fehlt schon entlang der Zeile',async()=>{
 rufe=0;const k=await Co.urteilKurz(fen('d4 e5'),'Bf4',{baum,rechne});
 assert.ok(rufe<=2,'Aufrufe '+rufe);assert.equal(k.folge,null);assert.equal(k.mehr,true);assert.equal(k.stufe,'fehler');assert.equal(k.autopilot.zug,'Bf4');
 assert.ok(k.gruende.some(g=>g.art=='folge'&&g.quelle=='weg'&&g.text=='Schwarz gewinnt einen Läufer.'),JSON.stringify(k.gruende));
 assert.ok(!/einfachen Grund/.test(k.satz),k.satz);
 rufe=0;const m=await Co.urteilMehr(k,{baum,rechne});assert.ok(rufe>0);assert.equal(m.mehr,false);assert.equal(m.folge.schritte[0].san,'exf4');
 assert.equal(m.stufe,k.stufe);assert.ok(m.gruende.some(g=>g.art=='folge'&&!g.quelle));
 // ein zweites urteilMehr rechnet nichts mehr
 rufe=0;assert.equal(await Co.urteilMehr(m,{baum,rechne}),m);assert.equal(rufe,0)});

test('Kurzfassung ohne Grund: der ehrliche Satz kommt erst mit der Folge',async()=>{
 rufe=0;const k=await Co.urteilKurz(fen('e4 e5'),'Qh5',{rechne});assert.ok(rufe<=2,'Aufrufe '+rufe);
 assert.equal(k.stufe,'ungenau');assert.equal(k.mehr,true);assert.equal(k.weg,null);assert.equal(k.satz,'Qh5 ist ungenau. Besser ist Nf3.');
 const m=await Co.urteilMehr(k,{rechne});assert.ok(m.gruende.some(g=>g.art=='abstand'))});

test('Trägt die Folge nicht, bleibt der Grund der Kurzfassung; urteilMehr nennt nur Neues',async()=>{
 // von Hand: 1.e4 d5 2.Dg4?: die Zeile zeigt …Lxg4 und Weiß schlägt nicht zurück; danach fehlen Werte, die Folge endet offen
 const L={[epd(fen('e4 d5'))]:[{cp:30,pv:['e4d5','d8d5']},{cp:25,pv:['b1c3','g8f6']},{cp:20,pv:['g1f3','g8f6']}],
  [epd(fen('e4 d5 Qg4'))]:[{cp:900,pv:['c8g4','g1f3']}]};
 const q={wert:f=>L[epd(f)]??null},k=await Co.urteilKurz(fen('e4 d5'),'Qg4',q);
 assert.equal(k.stufe,'fehler');assert.equal(k.weg.art,'dame');assert.equal(k.mehr,true);
 const m=await Co.urteilMehr(k,q);assert.notEqual(m.folge.ende,'gewinn');assert.equal(m.fertig,false);
 assert.ok(m.gruende.some(g=>g.quelle=='weg'&&g.text=='Schwarz gewinnt die Dame.'));
 assert.ok(!/einfachen Grund/.test(m.satz),m.satz);assert.ok(!m.neu.some(g=>g.quelle=='weg'))});

test('Kurzfassung: Baum und spielbar brauchen kein urteilMehr',async()=>{
 rufe=0;const b=await Co.urteilKurz(fen('d4 e5'),'dxe5',{baum,rechne:nie});assert.equal(b.mehr,false);
 const s=await Co.urteilKurz(fen('e4 e5 Nf3 Nc6'),'d4',{rechne});assert.equal(s.mehr,false);assert.ok(rufe<=1,'Aufrufe '+rufe);
 // ohne Rechnung (nur Baum) gibt es nichts nachzurechnen
 const w=f=>WERTE[epd(f)+'|']??null,o=await Co.urteilKurz(fen('e4 e5 Nf3 Nc6'),'a3',{wert:w});assert.equal(o.mehr,true)});

test('Weg entlang der Zeile: Matt und Gewinn zählen, Abbruch mitten im Tausch nicht',()=>{
 // 1.f3 e5 2.g4: …Dh4# entlang der Zeile
 assert.equal(Co.weg(fen('f3 e5 g4'),['d8h4']).art,'matt');
 // Schlagzug, den die Zeile sofort zurückschlägt: kein Gewinn (1.e4 d5, Weiß am Zug: exd5 Dxd5)
 assert.equal(Co.weg(fen('e4 d5'),['e4d5','d8d5']),null);
 // illegale Zeile: kein Grund
 assert.equal(Co.weg(fen('e4 d5'),['d5e4']),null);
 // 1.e4 d5 2.Dg4: …Lxg4, die Zeile schlägt nicht zurück -> Dame; endet die Zeile direkt nach dem Gewinn, bleibt es offen
 const d=Co.weg(fen('e4 d5 Qg4'),['c8g4','g1f3']);assert.equal(d.art,'dame');assert.equal(d.satz,'Schwarz gewinnt die Dame.');
 assert.equal(Co.weg(fen('e4 d5 Qg4'),['c8g4']),null)});

test('System des Baums: nach 1.d4 ist Lf4 der Zug gegen …d5, …Sf6, …e6',()=>{
 const B=baum.weiss,s=Co.systemZug(B,Bm.finde(B,['d4','e5']));assert.equal(s.zug,'Bf4');assert.ok(s.gegen.length>=Co.K.AUTOPILOT_MIN);
 assert.equal(Co.systemZug(B,B.wurzel),null)});

test('gleichwertige Alternative im Baum (ok) heißt gleich, ohne Rechnung',async()=>{
 const r=await urteil('d4 d5','Nf3',{baum,rechne:nie});
 assert.equal(r.stufe,'gleich');assert.equal(r.quelle,'baum');assert.equal(r.bester,'Bf4');
 assert.equal(r.satz,'Nf3 ist so gut wie der Zug deines Repertoires, Bf4. Nf3. Du entwickelst den Springer.')});

test('Baum der Seite am Zug: Schwarz nach 1.e4 spielt …c6',async()=>{
 const r=await urteil('e4','c6',{baum,rechne:nie});assert.equal(r.stufe,'bester');assert.equal(r.quelle,'baum')});

test('spielbar: drittbeste Möglichkeit, Satz mit Rang, besserem Zug und „geht auch“',async()=>{
 const r=await urteil('e4 e5 Nf3 Nc6','d4',{rechne});
 assert.equal(r.stufe,'spielbar');assert.equal(r.rang,3);assert.equal(r.bester,'Bb5');
 assert.ok(r.abstand>Co.K.GLEICH_CP&&r.abstand<=Co.K.SPIELBAR_CP);
 assert.ok(r.satz.startsWith(Co.FEST.rang3+' Stockfish zieht Bb5 vor'),r.satz);assert.ok(r.satz.endsWith(Co.FEST.gehtAuch));
 // kein einfacher Grund: der Satz sagt es ehrlich mit dem Abstand, der den besseren Zug schon nennt – „Noch besser ist …“ fehlt (CO.7)
 assert.ok(r.gruende.some(g=>g.art=='abstand'&&g.text.includes('der Unterschied ist klein')));assert.ok(!r.satz.includes(Co.fuell(Co.FEST.nochBesser,{best:'Bb5'})),r.satz);assert.equal(r.folge,null)});

test('vorgerechnete Werte gehen vor der Rechnung',async()=>{
 const wert=f=>WERTE[epd(f)+'|']??null;
 const r=await urteil('e4 e5 Nf3 Nc6','d4',{wert,rechne:nie});assert.equal(r.stufe,'spielbar');assert.equal(r.quelle,'wert')});

test('Vergleich nur mit dem gemessenen Zug: Repertoirezug Lf4 schwächer als der beste',async()=>{
 // von Hand: nach 1.d4 d5 zieht die Rechnung c4 vor, der gespielte Zug Sc3 ist zweitbester, Lf4 (Baum) nur dritter
 const L={[epd(fen('d4 d5'))]:[{cp:40,pv:['c2c4','e7e6']},{cp:20,pv:['b1c3','g8f6']},{cp:15,pv:['c1f4','g8f6']}]};
 const r=await urteil('d4 d5','Nc3',{baum,wert:f=>L[epd(f)]??null,rechne:nie});
 assert.equal(r.stufe,'spielbar');assert.equal(r.rang,2);assert.equal(r.bester,'c4');assert.equal(r.haupt,'Bf4');assert.equal(r.abstand,20);
 assert.ok(!/Noch besser ist Bf4|zieht Bf4/.test(r.satz),r.satz);
 // der Abstand nennt c4 schon, „Noch besser ist c4.“ fehlt darum (CO.7)
 assert.ok(r.satz.includes('Dein Repertoire spielt hier Bf4. Stockfish zieht c4 vor, um 0,2 Bauern'),r.satz);assert.equal(r.satz.split('c4').length-1,1,r.satz)});

test('gleich: höchstens zehn Hundertstel hinter dem besten',async()=>{
 const r=await urteil('e4 c5','Nc3',{rechne});assert.equal(r.stufe,'gleich');assert.ok(r.abstand<=Co.K.GLEICH_CP);
 assert.equal(r.satz,'Nc3 ist so gut wie Nf3. Nc3. Du entwickelst den Springer.');
 assert.equal(Co.satz(r,new Set(r.gruende.map(g=>g.text))),'Nc3 ist so gut wie Nf3.','bei Wiederholung nur der Kopf')});

test('ungenau außerhalb der drei Varianten: Wert aus der Stellung danach, ehrlicher Satz ohne Grund',async()=>{
 const r=await urteil('e4 e5','Qh5',{rechne});
 assert.equal(r.stufe,'ungenau');assert.equal(r.rang,null);assert.ok(r.abstand>Co.K.SPIELBAR_CP&&r.abstand<Co.K.FEHLER_CP);
 assert.ok(r.satz.startsWith('Qh5 ist ungenau. Besser ist Nf3.'),r.satz);
 assert.ok(r.gruende.some(g=>g.art=='abstand'&&g.text.includes('einen einfachen Grund dafür gibt es hier nicht')))});

test('eine abgebrochene Folge (stiller Zug, mitten im Tausch) ist kein Grund',async()=>{
 const r=await urteil('e4 e5 Nf3 Nc6','a3',{rechne});assert.equal(r.stufe,'ungenau');
 assert.equal(r.folge.ende,'max');assert.ok(!r.gruende.some(g=>g.art=='folge'));assert.ok(!/gewinnt/.test(r.satz),r.satz)});

test('ohne Baum und ohne Werte: ehrlich offen',async()=>{
 const r=await urteil('e4 e5','Qh5',{});assert.equal(r.stufe,null);assert.equal(r.fertig,false);assert.equal(r.satz,Co.FEST.offen)});

test('illegaler Zug wirft',async()=>{await assert.rejects(Co.urteil(fen('e4'),'e4',{}),/nicht legal/)});

test('Schwellen der Stufen',()=>{
 const s=Co.stufeVon;
 assert.equal(s(1,0,0),'bester');assert.equal(s(2,10,0),'gleich');assert.equal(s(null,10,-1),'gleich');
 assert.equal(s(2,11,0),'spielbar');assert.equal(s(3,40,null),'spielbar');assert.equal(s(null,40,0),'spielbar');
 assert.equal(s(2,40,-1),'ungenau');assert.equal(s(2,41,0),'ungenau');assert.equal(s(null,149,0),'ungenau');
 assert.equal(s(2,150,0),'fehler');assert.equal(s(null,1000,0),'fehler')});

test('feste Sätze nennen keine Person',()=>{
 for(const [k,t] of Object.entries(Co.FEST)){assert.ok(!Wa.NAMEN.test(t),k);assert.ok(!Wa.PERSON.test(t),k)}
 assert.ok(!Wa.PERSON.test('Gegen …d5, …Nf6 und …e6 ist Bf4 dein Zug, hier nicht.'))});
