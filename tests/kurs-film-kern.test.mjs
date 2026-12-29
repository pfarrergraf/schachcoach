// KF.6: Kern im Film, Vertiefungshinweis, Statistiktafel, Falle, Muster, Merkspruch-Schlusstafel, Dauerziel.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bilder} from '../kurse.js';
import {kapitelmarken} from '../tools/kurs-meta.mjs';
import {kursbilder,drehplan,stattafel,dauerHinweis,kursdaten,argumente} from '../tools/kurs-film.mjs';

const lies=n=>JSON.parse(fs.readFileSync(new URL('../kurse/'+n,import.meta.url)));
const K=lies('probe-e.json'),W=lies('probe-e.wert.json'),daten=kursdaten(K);

test('Kern: tiefer-Teil fehlt, an seiner Stelle zwei Sekunden Hinweis ohne eigenes Kapitel, Nummern wie im ganzen Kurs',()=>{
 const meldungen=[],P=kursbilder(K,W,{...daten,meldungen}),plan=drehplan(P);
 const tief=K.teile.findIndex(T=>T.tiefer);assert.ok(tief>0,'Probekurs hat einen tiefer-Teil');
 assert.equal(P.filter(b=>b.teil===tief).length,0);
 const ganz=bilder(K);
 for(const b of P.filter(b=>!b.tafel))assert.ok(ganz.some(g=>g.nr===b.nr&&g.fen===b.fen&&g.text===b.text),'Kernbild mit Nummer des ganzen Kurses');
 const v=plan.szenen.filter(b=>b.tafel==='vertiefung');assert.equal(v.length,1);
 assert.equal(v[0].frames,60);assert.equal(v[0].ton,null);assert.equal(v[0].phase,'vertiefung');
 assert.equal(v[0].text,`Vertiefung für Stufe ${K.teile[tief].stufe}: Link in der Beschreibung`);
 assert.deepEqual(v[0].a,[]);assert.equal(v[0].marke,'');
 const i=plan.szenen.indexOf(v[0]);assert.equal(v[0].k,plan.szenen[i-1].k);assert.equal(v[0].fen,plan.szenen[i-1].fen);
 assert.equal(v[0].vertiefung.nr,ganz.find(b=>b.teil===tief).nr);
 // Kapitelmarken bleiben gültig: keine Tafel wird zu einem zu kurzen eigenen Kapitel.
 const marken=kapitelmarken(plan.zeitleiste);
 assert.deepEqual(marken.map(m=>m.k),K.teile.filter(T=>!T.tiefer).map(T=>T.k));
 assert.ok(plan.zeitleiste.filter(z=>z.falle).length>0);
 assert.ok(!meldungen.some(m=>/Statistik|Merkspruch/.test(m)),meldungen.join('; '));
});

test('Merkspruch als Schlusstafel: genau drei Sekunden, quer und hochkant, ohne Ton und ohne Pfeile',()=>{
 const spruch=lies('probe-merksprueche.json')['probe-e'].text;
 for(const format of ['quer','hoch']){
  const plan=drehplan(kursbilder(K,W,{...daten,format}),{format,dauer:t=>t?4:0}),s=plan.szenen.at(-1);
  assert.equal(s.tafel,'merkspruch');assert.equal(s.phase,'merkspruch');assert.equal(s.text,spruch);
  assert.equal(s.frames,90);assert.equal(s.ton,null);assert.deepEqual(s.a,[]);assert.equal(s.k,plan.szenen.at(-2).k);
  assert.equal(plan.zeitleiste.at(-1).t1-plan.zeitleiste.at(-1).t0,3);
 }
 const meldungen=[],P=kursbilder(K,W,{meldungen});
 assert.ok(!P.some(b=>b.tafel==='merkspruch'));assert.ok(meldungen.some(m=>/Merkspruch fehlt/.test(m)));
});

test('Statistiktafel: Stufen in Dateireihenfolge, deutsche Züge, unter 100 Partien keine Anteile, fehlende Stellung gemeldet',()=>{
 const st={stufen:[{k:'1400'},{k:'2500+'},{k:'GM'}],k:{x:{GM:[40],'1400':[520,[['Nf3',0.314,0.5],['cxd4',0.22,0.5],['h6',0.12,0.5],['a6',0.1,0.5]]],'2500+':[1,[['b6',1,1]]]}}};
 assert.deepEqual(stattafel(st,'x'),[
  {stufe:'1400',partien:'520 Partien',zuege:'Sf3 31 % · cxd4 22 % · h6 12 %'},
  {stufe:'2500+',partien:'1 Partie',zuege:'zu wenige für Anteile'},
  {stufe:'Großmeister',partien:'40 Partien',zuege:'zu wenige für Anteile'}]);
 assert.equal(stattafel(st,'y'),null);assert.equal(stattafel(null,'x'),null);
 const P=kursbilder(K,W,daten),b=P.find(b=>b.stat);
 assert.ok(b.statTafel.length>=2);assert.equal(b.statTafel[0].stufe,'1400');
 const plan=drehplan(P),s=plan.szenen.find(x=>x.stat);
 assert.ok(s.frames>=60+3*45,'Tafel bekommt Lesezeit je Zeile');
 const meldungen=[],ohne=kursbilder(K,W,{...daten,stufen:{k:{}},meldungen});
 assert.equal(ohne.find(b=>b.stat).statTafel,null);assert.ok(meldungen.some(m=>/keine Statistik/.test(m)));
});

test('Falle und Muster: Kennzeichen mit Seite, Musterzeile mit Titel des Musterkurses',()=>{
 const P=kursbilder(K,W,daten),f=P.filter(b=>b.falle);
 assert.ok(f.length);assert.ok(f.every(b=>b.marke==='Falle · Weiß stellt sie'));
 assert.ok(P.filter(b=>!b.falle).every(b=>b.marke===''));
 assert.equal(daten.musterTitel['probe-m'],lies('probe-m.json').titel);
 assert.ok(P.filter(b=>!b.tafel).every(b=>b.musterZeile==='Muster: '+lies('probe-m.json').titel));
 // Ohne Musterdatei: Kennung ohne Vorsilbe, nie leer.
 assert.equal(kursbilder({...K,muster:['m-griechisches-geschenk']},W)[0].musterZeile,'Muster: griechisches geschenk');
});

test('Dauer: Kern quer unter 8 oder über 15 Minuten wird gemeldet, hochkant nicht; --plan ohne Ton',()=>{
 assert.match(dauerHinweis(479),/kürzer als 8 Minuten/);assert.equal(dauerHinweis(479.6),'Kern dauert 7:59 min, kürzer als 8 Minuten');assert.equal(dauerHinweis(480),null);assert.equal(dauerHinweis(900),null);
 assert.match(dauerHinweis(901),/länger als 15 Minuten/);assert.equal(dauerHinweis(100,'hoch'),null);
 assert.match(drehplan(kursbilder(K,W,daten)).meldungen[0],/kürzer als 8 Minuten/);
 assert.equal(argumente(['probe-e','--plan']).plan,true);
});
