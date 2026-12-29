// MA.5 Rückweg: Feld `denken` aus dem Profil – prüfen, Stelle finden, Ursachen zählen, Übung speisen, Anzeige unter „Ich“;
// Haken in app.js als Quelltextprüfung. Probedaten nach TASKS.md „Schnittstelle Laut mitdenken“ (erfundene Stellungen), Züge wie
// tools/mitdenken.py sie schreibt: deutsche Kurzschrift (Sf3, Lxe5), dazu einmal UCI und einmal englisch.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as M from '../mitdenken.js';import {pruefen,lesen} from '../profil.js';import * as Ln from '../lernen.js';import {Chess} from '../chess.js';import {kompetenzKarte} from '../kompetenz.js';

const lies=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const F1='r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3',   // Dame und Läufer zielen auf f7
 F2='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
 F3='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
 F4='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
 F5='rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';
const DENKEN={v:1,partien:2,
 ursachen:[{art:'falsch_gerechnet',n:3,satz:'Nach dem Schlagen blieb die Antwort des Gegners ungerechnet.'},{art:'nicht_gesehen',n:5,satz:'Drohungen auf f7 kamen nicht vor.'},{art:'richtig_gedacht',n:9,satz:''},{art:'ohne_plan',n:1,satz:''}],
 stellen:[
  {fen:F1,zug:'Sd4',besser:'Sf6',ursache:'nicht_gesehen',gesagt:'Ich greife mit dem Springer die Dame an.',satz:'Das Matt auf f7 kam in den Gedanken nicht vor.',tag:'2026-12-29'},
  {fen:F2,zug:'La6',besser:'f1b5',ursache:'falsch_gerechnet',gesagt:'Nach bxa6 hole ich mir den Bauern zurück.',satz:'',tag:'2026-12-29'},
  {fen:F3,zug:'a4',besser:'e4',ursache:'ohne_plan',gesagt:'',satz:'',tag:'2026-12-28'},
  {fen:F4,zug:'Dh5',besser:'Sf3',ursache:'richtig_gedacht',gesagt:'Ich will den Springer nach f3 bringen.',satz:'',tag:'2026-12-28'},
  {fen:F5,zug:'f6',besser:'Nc6',ursache:'falsch_bewertet',gesagt:'Der Bauer auf e5 ist gedeckt, das hält.',satz:'',tag:'2026-12-28'},
  {fen:'',zug:'e4',ursache:'nicht_gesehen'},{fen:F3,zug:'e4',ursache:'quatsch'},{fen:F3,zug:'Sf6',besser:'e4',ursache:'ohne_plan'},null]};
const profil=(denken)=>({v:1,stand:{partien:12,bis:'2026-12-29'},fehler:[{fen:F2,san:'Ba6'}],kennzahlen:{},...(denken!==undefined?{denken}:{})});

test('MA.5 denken(): fehlt das Feld oder stimmt die Fassung nicht, gibt es nichts; Unbrauchbares fällt weg',()=>{
 assert.equal(M.denken(profil()),null);assert.equal(M.denken(null),null);
 assert.equal(M.denken(profil({...DENKEN,v:2})),null);assert.equal(M.denken(profil('kaputt')),null);assert.equal(M.denken(profil({v:1})),null);
 const d=M.denken(profil(DENKEN));assert.equal(d.partien,2);assert.equal(d.stellen.length,5,'leere Stellung, unbekannte Ursache und unmöglicher Zug fallen weg');
 assert.deepEqual(d.stellen[0],{...DENKEN.stellen[0],zug:'Nd4',besser:'Nf6'},'deutsche Kurzschrift → englische SAN');
 assert.deepEqual(d.stellen.map(s=>[s.zug,s.besser]),[['Nd4','Nf6'],['Ba6','Bb5'],['a4','e4'],['Qh5','Nf3'],['f6','Nc6']],'auch UCI und englisch');assert.equal(d.ursachen.length,4);
 // Ohne `ursachen` zählt die App selbst aus den Stellen
 const z=M.denken(profil({v:1,stellen:DENKEN.stellen}));assert.deepEqual(z.ursachen.map(u=>[u.art,u.n]).sort(),[['falsch_bewertet',1],['falsch_gerechnet',1],['nicht_gesehen',1],['ohne_plan',1],['richtig_gedacht',1]]);
 assert.equal(z.partien,0);
});

test('MA.5 sanVon: deutsche Kurzschrift, englisch und UCI werden SAN wie in chess.js; Unmögliches bleibt leer',()=>{
 const P='8/4P1k1/8/8/8/8/8/4K3 w - - 0 1';
 assert.equal(M.sanVon(P,'e8=D'),'e8=Q');assert.equal(M.sanVon(P,'e7e8q'),'e8=Q');assert.equal(M.sanVon(P,'Kd2'),'Kd2');
 assert.equal(M.sanVon(F2,'Lb5'),'Bb5');assert.equal(M.sanVon(F2,'Txh1'),'');assert.equal(M.sanVon(F2,''),'');assert.equal(M.sanVon(F2,null),'');
 assert.equal(M.sanVon(F1,'Dh4'),'Qh4');assert.equal(M.sanVon(F1,'Sf6'),'Nf6');
});

test('MA.5 Jede Ursache der Schnittstelle hat Namen, Satz und Übung; jeder Probe-Zug und bessere Zug geht in seiner Stellung',()=>{
 assert.deepEqual(Object.keys(M.URSACHEN).sort(),['falsch_bewertet','falsch_gerechnet','nicht_gesehen','nicht_getraut','ohne_plan','richtig_gedacht']);
 assert.deepEqual(Object.keys(M.UEBUNGEN),['drohung','rechnen','bewerten','plan']);
 for(const [k,u] of Object.entries(M.URSACHEN)){assert.ok(u.name&&u.satz,k);if(k=='richtig_gedacht')assert.equal(u.uebung,null);else{assert.ok(M.UEBUNGEN[u.uebung],k);assert.ok(u.auftrag.length>20,k)}
  assert.doesNotMatch(u.satz+u.auftrag,/Benjamin/)}
 for(const s of M.denken(profil(DENKEN)).stellen){assert.ok(new Chess(s.fen).move(s.zug),s.zug);assert.ok(new Chess(s.fen).move(s.besser),s.besser)}
 assert.equal(M.URSACHEN.nicht_gesehen.art,'drohung');assert.equal(M.URSACHEN.ohne_plan.art,'stellung');assert.equal(M.URSACHEN.falsch_gerechnet.art,undefined);
 assert.doesNotMatch(M.URSACHEN.richtig_gedacht.satz,/nicht|falsch/,'richtig gedacht gilt auch bei einem guten Zug');
});

test('MA.5 Stelle: gefunden ohne Zugzähler; häufigste Ursachen ohne „richtig gedacht“; Übungen nach Ursache',()=>{
 const d=M.denken(profil(DENKEN));
 assert.equal(M.stelle(d,F1.replace(' 3 3',' 0 9')).zug,'Nd4');assert.equal(M.stelle(d,'8/8/8/8/8/8/8/K6k w - - 0 1'),null);assert.equal(M.stelle(null,F1),null);
 assert.deepEqual(M.haeufigste(d).map(u=>u.art),['nicht_gesehen','falsch_gerechnet','ohne_plan']);
 assert.deepEqual(M.uebStellen(d,'drohung').map(s=>s.zug),['Nd4']);assert.deepEqual(M.uebStellen(d,'rechnen').map(s=>s.zug),['Ba6']);
 assert.deepEqual(M.uebStellen(d,'bewerten').map(s=>s.zug),['f6']);assert.deepEqual(M.uebStellen(d,'plan').map(s=>s.zug),['a4']);
 assert.deepEqual(M.uebStellen(d).map(s=>s.zug),['Nd4','Ba6','a4','f6'],'richtig gedacht speist keine Übung');
 assert.equal(M.URSACHEN.nicht_getraut.uebung,'rechnen');assert.deepEqual(M.uebStellen(null),[]);
});

test('MA.5 Sätze: „Das hast du gedacht: …“, Ursache in einem Satz; Schweigen heißt nichts gesagt, nie „nicht gesehen“',()=>{
 const d=M.denken(profil(DENKEN)),[a,b,c]=d.stellen;
 assert.equal(M.gedacht(a),'Das hast du gedacht: „Ich greife mit dem Springer die Dame an.“');
 assert.equal(M.ursacheSatz(a),'Das Matt auf f7 kam in den Gedanken nicht vor.','Satz vom PC hat Vorrang');
 assert.equal(M.ursacheSatz(b),M.URSACHEN.falsch_gerechnet.satz,'ohne Satz der feste');
 assert.equal(M.gedacht(c),'Zu dieser Stelle ist nichts gesagt.');assert.doesNotMatch(M.gedacht(c),/gesehen/);
 for(const u of Object.values(M.URSACHEN))assert.equal(u.satz.split(/[.!?](\s|$)/).filter(x=>x?.trim()).length,1,u.satz);
});

test('MA.5 Unter „Ich“: häufigste Ursachen mit Anteil und Satz, je Übung ein Knopf mit Zahl der Stellungen; ohne Feld nichts',()=>{
 assert.equal(M.ursachenHtml(null),'');assert.equal(M.ursachenHtml(M.denken(profil({v:1,ursachen:[{art:'richtig_gedacht',n:4}],stellen:[]}))),'');
 const h=M.ursachenHtml(M.denken(profil(DENKEN)));
 assert.match(h,/Beim lauten Denken/);assert.ok(h.indexOf('Nicht gesehen')<h.indexOf('Falsch gerechnet'),'häufigste zuerst');
 assert.match(h,/56 %/);assert.match(h,/33 %/);assert.match(h,/11 %/);assert.doesNotMatch(h,/Richtig gedacht/);
 assert.match(h,/Drohungen auf f7 kamen nicht vor\./);assert.match(h,/Der Zug folgte keinem Plan\./,'ohne Satz der feste');
 assert.match(h,/9 Fehlstellungen aus 2 Partien mit Aufnahme/);
 for(const u of ['drohung','rechnen','bewerten','plan'])assert.match(h,new RegExp(`data-dk="${u}"`));
 assert.match(h,/data-dk="rechnen"><span class="tx"><b>Rechnen<\/b>.*?<em>1<\/em>/);
 const x=M.ursachenHtml(M.denken(profil({v:1,ursachen:[{art:'ohne_plan',n:2,satz:'<img src=x>'}],stellen:[]})));
 assert.doesNotMatch(x,/<img/);assert.doesNotMatch(x,/data-dk/,'ohne Stellen kein Knopf');
});

test('MA.5 Profil lässt `denken` durch (Datei und Speicherweg); ein kaputtes Feld bricht das Profil nicht',async()=>{
 const o=profil(DENKEN);assert.equal(pruefen(o).denken,DENKEN);assert.deepEqual((await lesen(JSON.stringify(o))).denken,JSON.parse(JSON.stringify(DENKEN)));
 const k=await lesen(JSON.stringify(profil({v:1,stellen:'kaputt'})));assert.equal(M.denken(k),null);
 assert.doesNotThrow(()=>pruefen(profil()));
});

test('MA.5 Fehlerstellen mit Ursache werden Fehlerkarten (Kompetenz nach Ursache); vorhandene Karten bleiben, doppelt gibt es keine',()=>{
 const st=Ln.neuerStand(),d=M.denken(profil(DENKEN));Ln.profilAbgleich(st,profil(DENKEN));
 let n=0;for(const s of M.uebStellen(d))if(Ln.fehlerHinzu(st,s.fen,s.zug,{art:M.URSACHEN[s.ursache].art}).neu)n++;
 const kp=fen=>kompetenzKarte({typ:'fehler',art:Object.values(st.karten).find(c=>c.fen==fen).art});
 assert.equal(kp(F1),'drohung');assert.equal(kp(F3),'plan');assert.equal(kp(F5),'sicherheit');assert.equal(Object.values(st.karten).find(c=>c.fen==F1).san,'Nd4');
 assert.equal(n,3,'F2 kam schon aus profil.fehler');const ids=Object.keys(st.karten).filter(k=>st.karten[k].typ=='fehler');assert.equal(ids.length,4);
 assert.ok(!Object.values(st.karten).some(c=>c.fen==F4),'richtig gedacht: keine Karte');
});

test('MA.5 Haken in app.js: Fehlstellung, Partieblick, Übung nach Ursache, „Ich“, Fehlerkarten beim Profil',()=>{
 const s=lies('app.js');
 assert.match(s,/import \* as Mk from '\.\/mitdenken\.js'/);
 const zeig=s.match(/async function gedachtZeig\(g\)\{.*\n/)[0];
 assert.match(zeig,/Mk\.gedacht\(g\)/);assert.match(zeig,/Mk\.ursacheSatz\(g\)/);assert.match(zeig,/Besser war/);assert.match(zeig,/still\(\d+,\[\[m\.from,m\.to\]\]\)/,'besserer Zug als Pfeil');
 const mis=s.slice(s.indexOf('async function mistake('),s.indexOf('const faelligeFehler'));
 assert.match(mis,/Mk\.stelle\(Mk\.denken\(Pr\.profil\(\)\),x\.fen\)\]\.find\(g=>g\?\.zug==x\.san\)/);assert.match(mis,/URSACHEN\[dg\.ursache\]\.auftrag/);assert.match(mis,/if\(dg\)\{await gedachtZeig\(dg\)/);
 const urt=s.slice(s.indexOf('async function urteil('),s.indexOf('// Verspielte Gewinnstellung'));assert.match(urt,/dg\.zug==x\.san\)\{await gedachtZeig\(dg\)/);
 assert.match(s,/if\(a=='denken'\)\{const l=Mk\.uebStellen\(Mk\.denken\(Pr\.profil\(\)\),k\)/);assert.match(s,/fkarte\(Ln\.fehlerHinzu\(LZ,s\.fen,s\.zug,\{art:Mk\.URSACHEN\[s\.ursache\]\.art\}\)\);save\(\);return uebe\(x\)/);
 assert.match(s,/on\('\[data-dk\]',d=>ueb\(\['denken',d\.dk\],Mk\.UEBUNGEN\[d\.dk\]\)\)/);assert.match(s,/\$\{Mk\.ursachenHtml\(Mk\.denken\(Pr\.profil\(\)\)\)\}/);
 assert.match(s.match(/function profilKarten\(alt\)\{.*\n/)[0],/Mk\.uebStellen\(Mk\.denken\(Pr\.profil\(\)\)\)\)if\(Ln\.fehlerHinzu\(LZ,s\.fen,s\.zug,\{art:Mk\.URSACHEN\[s\.ursache\]\.art\}\)\.neu\)n\+\+/);
});
