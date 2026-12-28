import test from 'node:test';import assert from 'node:assert/strict';import zlib from 'node:zlib';
import {pruefen,lesen,uebernehmen,hinweis,abschnitt,markdown} from '../profil.js';
const F1='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',F2='rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1';
const demo=()=>({v:1,erstellt:'2026-01-01',stand:{partien:120,zuege:4000,von:'2025-01-01',bis:'2025-12-31',nachZeit:{blitz:120}},
 kennzahlen:{'blitz-alle':{partien:120,punkte:48,fehlerPro100:14.2,einstellerProPartie:0.9,fehlerKlassen:{Einsteller:30,Taktik:20,Sonst:10}}},
 aufgaben:{n:200,q:70,verknuepfung:{fork:{motiv:'Gabel',aufgQuote:85,verpasst:7}}},
 fehler:[{fen:F1,san:'Bc4',best:'Bb5',k:'Taktik',mo:'fork'},{fen:F2,san:'a6',best:'e5',k:'Sonst',mo:null}],
 bilanz:[{o:'Wiener Partie <b>',f:'w',n:30,w:10,d:2,l:18,p:37,pm:{k:F1,s:'Nxe5',n:5,v:20}}],baum:{},
 hinweise:[{k:F1.split(' ').slice(0,4).join(' '),s:'Bc4',n:12,v:15,p:33,b:'Bb5'}],bericht:'## Stärken\n- Du siehst **Gabeln**\n<script>x</script>'});
test('Profil wird geprüft',()=>{assert.ok(pruefen(demo()));assert.throws(()=>pruefen({}));assert.throws(()=>pruefen({...demo(),v:2}));assert.throws(()=>pruefen({...demo(),fehler:[{fen:1}]}))});
test('Datei und Code werden gelesen',async()=>{const o=demo();assert.equal((await lesen(JSON.stringify(o))).stand.partien,120);
 const code='SCP1:'+zlib.gzipSync(JSON.stringify(o)).toString('base64');assert.equal((await lesen(code)).fehler.length,2);
 await assert.rejects(lesen('hallo'));await assert.rejects(lesen('SCP1:@@@'))});
test('Fehlstellungen ohne Doppelte ins Fehlertraining',()=>{const S={mist:[{fen:F1,san:'Bc4',next:0}]};assert.equal(uebernehmen(S,demo()),1);assert.equal(S.mist.length,2);assert.equal(S.mist[1].pf,1);assert.equal(uebernehmen(S,demo()),0)});
test('Hinweis in der Problemstellung',()=>{const t=hinweis(F1,demo());assert.match(t,/In deinen Partien verlierst du hier oft nach Lc4/);assert.match(t,/Lieber Lb5|lieber Lb5/);assert.equal(hinweis(F2,demo()),'');assert.equal(hinweis(F1,null),'')});
test('Anzeige: Zahlen, Bericht, Verknüpfung, kein Einschleusen',()=>{const h=abschnitt(demo());assert.match(h,/Blitz/);assert.match(h,/Gabel: 85 % in Aufgaben gelöst, in Partien aber 7 mal verpasst/);assert.match(h,/<b>Gabeln<\/b>/);assert.ok(!h.includes('<script>'));assert.ok(h.includes('Wiener Partie &#60;b&#62;'));assert.match(h,/id="pfile"/);
 assert.match(abschnitt(null),/id="pcode"/);assert.ok(!markdown('<img src=x onerror=1>').includes('<img'))});
import {karte,denkfehler,gewichte} from '../profil.js';
const demo2=()=>({...demo(),muster:'# Deine Muster\nEs gibt **ein** Muster <i>x</i>\n- Zug 3: a statt b',fehler:[
 {fen:F1,san:'Bc4',best:'Bb5',denkfehler:'Drohung nicht geprüft',motiv:'Gabel',warum:'Weil <b>x</b>.',uebersehen:'Der Springer.',frage:'Was droht?',tipp:'Zähle.',merksatz:'Erst prüfen.',lehrwert:3,schwer:2},
 {fen:F2,san:'a6',best:'e5',denkfehler:'Drohung nicht geprüft',warum:'Zweiter.',frage:'Und hier?',lehrwert:1},
 {fen:'8/8/8/8/8/8/8/K6k w - - 0 1',san:'Kb1',denkfehler:'Endspieltechnik',warum:'Dritter.',frage:'?',lehrwert:2}]});
test('Erklärkarte per Stellung (ohne Zugzähler), Denkfehler-Verteilung',()=>{const o=demo2();assert.equal(karte(F1.replace(' 2 3',' 0 9'),o).frage,'Was droht?');assert.equal(karte('8/8/8/8/8/8/8/7k w - - 0 1',o),null);assert.equal(karte(F1,{fehler:[{fen:F1,san:'x'}]}),null);
 const d=denkfehler(o);assert.equal(d.n,3);assert.deepEqual(d.liste[0],['Drohung nicht geprüft',2]);assert.deepEqual(denkfehler(demo()),{n:0,liste:[]})});
test('Gewichte für den Planer: häufiger Denkfehler und hoher Lehrwert zählen mehr',()=>{const g=gewichte(demo2());assert.equal(g.haeufigster,'Drohung nicht geprüft');
 assert.ok(g.fehler(F1)>g.fehler(F2)&&g.fehler(F2)>0&&g.fehler(F1)<=1);assert.ok(g.fehler(F2)>g.fehler('8/8/8/8/8/8/8/K6k w - -')-.5);assert.equal(g.fehler('x'),0);assert.equal(gewichte(demo()),null)});
test('Fortschritt: Deine Muster und Denkfehler-Balken, sicher maskiert',()=>{const h=abschnitt(demo2());assert.match(h,/Deine Muster/);assert.match(h,/<b>ein<\/b> Muster &#60;i&#62;x&#60;\/i&#62;/);assert.match(h,/<li>Zug 3: a statt b<\/li>/);assert.ok(!h.includes('<i>x</i>'));
 assert.match(h,/Deine Denkfehler/);assert.match(h,/Drohung nicht geprüft<\/span><i style="--v:100\.0%"><\/i><span>67 %/);assert.ok(!abschnitt(demo()).includes('Deine Muster'));assert.ok(!abschnitt(demo()).includes('Deine Denkfehler'))});
import {bisMs} from '../profil.js';
test('Browser-Fehler ergänzen Denkfehler und Gewichte, das PC-Profil hat Vorrang',()=>{const o=demo2(),F3='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',extra=[{fen:F3,denkfehler:'Figur ungedeckt gelassen'},{fen:F1,denkfehler:'Figur ungedeckt gelassen'}];
 const d=denkfehler(o,extra.map(x=>x.denkfehler));assert.equal(d.n,5);assert.deepEqual(d.liste.find(x=>x[0]=='Figur ungedeckt gelassen'),['Figur ungedeckt gelassen',2]);
 const g=gewichte(o,extra);assert.ok(g.fehler(F3)>0&&g.fehler(F3)<g.fehler(F1),'Browser-Stellung zählt weniger als erklärte');assert.equal(g.fehler(F1),gewichte(o).fehler(F1),'Profil-Karte behält ihr Gewicht');
 assert.equal(gewichte(demo(),[]),null);assert.ok(gewichte(demo(),extra).fehler(F3)>0);
 assert.match(abschnitt(o,extra),/davon 2 aus neuen Partien seit dem Profil/);assert.ok(!abschnitt(o).includes('seit dem Profil'));
 assert.equal(bisMs(demo()),Date.parse('2025-12-31')+864e5);assert.equal(bisMs(null),0);assert.equal(bisMs({stand:{}}),0)});
