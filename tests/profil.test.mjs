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
