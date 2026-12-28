// WA.3: Prüfung aller Einträge des Piloten. Jeder Baustein und jede genannte Figur stimmt auf dem Brett, jede Folge und jeder
// genannte Zug ist spielbar, kein „bester Zug“ bei mehr als 30 cp Abstand, kein Widerspruch zur Lektion, keine Person.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {LESSONS} from '../lessons.js';import * as Wa from '../warum.js';
const lies=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const H=lies('human.json'),D=lies('warum.json'),W=lies('warum-wert.json');
const P=Wa.PILOT.map(id=>LESSONS.find(l=>l.id==id)),KA=Wa.karten(P);
const texte=e=>[e.warum,e.plan.s,...e.nicht.map(n=>n.s)];
const kopie=x=>JSON.parse(JSON.stringify(x));

test('Figur mit Feld und Züge werden aus dem freien Satz gelesen',()=>{
 assert.deepEqual(Wa.figurFelder('Der Läufer f5 und die Dame auf f7, dann die Bauern c6 und c5; Springers d4.').map(x=>x.t+x.f),['bf5','pc6','nd4']);
 assert.deepEqual(Wa.satzZuege('Nach ...d5 und Nxe5, dann O-O-O oder O-O; e4 ist ein Feld, …Qb6, exd5, Qxf7+ und Ng6#. Die h-Linie.'),
  ['d5','Nxe5','O-O-O','O-O','Qb6','exd5','Qxf7','Ng6']);
 assert.deepEqual(Wa.satzZuege('Nach Bauern d4 kommt nichts.'),[])});

test('Person: Namen und der Gegner in der dritten Person fallen auf, „er“ für eine Figur nicht',()=>{
 for(const t of ['Sein König steht offen.','Du öffnest die Mitte, solange sein König noch dort steht.','Doppelte Drohung. Er muss tauschen.','Das ist Caro-Kann.','Wie bei Evans.','Nimmt er auf g3, schlägst du zurück.','Der König muss weg. Also nimmt er.'])
  assert.ok(Wa.PERSON.test(t)||Wa.NAMEN.test(t),t);
 for(const t of ['Der Springer schaut auf e5, wo er später steht.','f4 stützt ihn.','Kann Schwarz nehmen? Nein.','Seine Wirkung bleibt.'])
  assert.ok(!Wa.PERSON.test(t)&&!Wa.NAMEN.test(t),t)});

// Gegenproben am echten Eintrag zu 1.e4 (evans-main)
const K0=KA[0],E0=Wa.eintrag(D,K0.fen,K0.soll);
test('Gegenproben: falsche Figur, unmöglicher Zug, Person, Widerspruch zur Lektion',()=>{
 assert.deepEqual(Wa.pruefeText(E0,{fen:K0.fen,soll:K0.soll}),[]);
 const t=s=>{const e=kopie(E0);e.warum+=' '+s;return Wa.pruefeText(e,{fen:K0.fen,soll:K0.soll})};
 assert.match(t('Der Springer e5 steht gut.').join(),/Springer e5“ steht nicht/);
 assert.match(t('Der Läufer f1 steht noch zu Hause.').join(),/^$/);
 assert.match(t('Danach droht Nxf7.').join(),/Zug Nxf7 passt zu keiner Stellung/);
 assert.match(t('Danach kommt Bc4.').join(),/^$/);
 assert.match(t('Sein König bleibt in der Mitte.').join(),/dritte Person/);
 assert.match(t('Das spielte schon Morphy.').join(),/Name/);
 // Urteil der Lektion: unter ok gilt der Zug, „kostet“ widerspricht; unter w ist er falsch, „spielbar“ widerspricht
 const e=kopie(E0),n=e.nicht[0];n.s=n.m+' kostet etwa 0,6 Bauern.';
 assert.match(Wa.pruefeText(e,{fen:K0.fen,soll:K0.soll,ok:{[n.m]:'Auch gut.'}}).join(),/lässt den Zug gelten/);
 n.s=n.m+' ist spielbar.';assert.match(Wa.pruefeText(e,{fen:K0.fen,soll:K0.soll,w:{[n.m]:'Falsch.'}}).join(),/als falsch/);
 assert.deepEqual(Wa.pruefeText(e,{fen:K0.fen,soll:K0.soll,ok:{[n.m]:'Auch gut.'}}),[])});

test('alle Einträge: freie Sätze stimmen mit Brett, Zügen und Lektion überein, keine Person',()=>{
 let z=0,f=0;for(const k of KA){const e=Wa.eintrag(D,k.fen,k.soll);
  assert.deepEqual(Wa.pruefeText(e,{fen:k.fen,soll:k.soll,ok:k.ok,w:k.w}),[],k.id);
  for(const t of texte(e)){z+=Wa.satzZuege(t).length;f+=Wa.figurFelder(t).length}}
 // die Prüfung greift wirklich: genug genannte Züge und Figuren im Piloten
 assert.ok(z>=300,'Züge im Text: '+z);assert.ok(f>=50,'Figuren mit Feld: '+f)});

test('alle Einträge: Bausteine stimmen auf dem Brett, Folgen spielbar, „bester Zug“ nur bis 30 cp Abstand',()=>{
 for(const k of KA){const e=Wa.eintrag(D,k.fen,k.soll),w=W.e[k.epd];
  for(const b of e.b)assert.ok(Wa.pruefe(k.fen,k.soll,b),k.id+' '+JSON.stringify(b));
  const nach=Wa.spielbar(k.fen,[k.soll]);assert.ok(nach,k.id);
  for(const n of e.nicht){assert.ok(Wa.spielbar(k.fen,[n.m,...n.f]),k.id+' '+n.m);assert.ok(n.cp>=0,k.id+' '+n.m)}
  assert.ok(Wa.spielbar(k.fen,[k.soll,...e.plan.f]),k.id+' plan');
  for(const t of texte(e))if(/\bbeste[rn]?\s+Zug/i.test(t))assert.ok(Wa.verlust(w,k.soll)<=Wa.K.BESTER_CP,k.id+': '+t)}});
