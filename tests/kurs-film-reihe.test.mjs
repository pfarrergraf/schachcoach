import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {reihenplan} from '../tools/kurs-film.mjs';

const sha='a'.repeat(64);
const kurs=(id,rang)=>({id,rang,titel:id,art:'endspiel',gruppe:'Bauernendspiele',stand:'geprueft'});
function quelle(sekunden=20.25){
 return {film:{sekunden,sha256:sha},ansage:{sekunden:1.75,sha256:sha,stimme:'B'},kennung:sha,
  bericht:{kennung:sha,blobs:{'kurse/test.json':'blob',ton:'tonblob'},ergebnis:{sekunden},pruefung:{ok:true,tonspur:true,bild:sekunden,ton:sekunden}},
  zeit:[{nr:1,k:'Frage',phase:'frage',t0:0,t1:5,ton:0},{nr:1,k:'Antwort',phase:'antwort',t0:5,t1:sekunden,ton:3}]};
}
test('Reihe: Rangfolge, Kapitel ab Ansage und Szenen um tatsächliche Segmentdauer verschieben',()=>{
 const index=[kurs('b',2),kurs('a',1),{...kurs('matt',0),gruppe:'Grundmatts'},{...kurs('offen',3),stand:'entwurf'}];
 const quellen={a:quelle(60.25),b:quelle(20.5)},vorher=JSON.stringify({index,quellen});
 const p=reihenplan(index,quellen);
 assert.deepEqual(p.segmente.map(s=>[s.id,s.art]),[['a','ansage'],['a','film'],['b','ansage'],['b','film']]);
 assert.equal(p.sekunden,84.25);
 assert.deepEqual(p.kapitel.map(k=>[k.t0,k.marke]),[[0,'0:00'],[62,'1:02']]);
 assert.equal(p.kapitel[1].url,'https://pfarrergraf.github.io/schachcoach/#kurs=b');
 assert.deepEqual(p.zeitleiste.map(z=>[z.t0,z.t1]),[[0,1.75],[1.75,6.75],[6.75,62],[62,63.75],[63.75,68.75],[68.75,84.25]]);
 assert.equal(p.zeitleiste[4].phase,'frage');assert.equal(p.zeitleiste[4].ton,0);
 assert.equal(p.segmente[1].blobs.ton,'tonblob');assert.equal(p.segmente[0].sha256,sha);
 assert.equal(JSON.stringify({index,quellen}),vorher);
});
test('Reihe: echte Indexauswahl enthält genau die sieben geplanten Bauernendspiele',()=>{
 const index=JSON.parse(fs.readFileSync(new URL('../kurse/index.json',import.meta.url)));
 const quellen=Object.fromEntries(index.map(k=>[k.id,quelle()]));
 assert.deepEqual(reihenplan(index,quellen).kapitel.map(k=>k.id),[
  'n-opposition','n-schluesselfelder','n-quadrat','n-sechste','n-halten','n-fern','n-reserve-tempo']);
});
test('Reihe: fehlende, stumme, veraltete oder widersprüchliche Quellen zurückweisen',()=>{
 const falsch=[
  q=>{delete q.film},q=>{delete q.ansage},q=>{q.ansage.stimme='A'},q=>{q.film.sha256='leer'},
  q=>{q.ansage.sekunden=NaN},q=>{q.film.sekunden=-1},q=>{q.kennung='b'.repeat(64)},
  q=>{delete q.bericht},q=>{q.bericht.blobs.ton=null},q=>{q.bericht.pruefung.ok=false},
  q=>{q.bericht.pruefung.tonspur=false},q=>{q.bericht.pruefung.ton=0},
  q=>{q.bericht.pruefung.bild+=1},q=>{q.bericht.pruefung.ton+=1},q=>{q.bericht.ergebnis.sekunden+=1},
  q=>{q.zeit=[]},q=>{q.zeit[0].t0=.1},q=>{q.zeit[1].t0=6},q=>{q.zeit[1].t0=4},
  q=>{q.zeit[1].t1=NaN},q=>{q.zeit[1].t1-=1}
 ];
 assert.throws(()=>reihenplan([kurs('a',1)],{}),/a: Quelle fehlt/);
 for(const aendern of falsch){const q=quelle();aendern(q);assert.throws(()=>reihenplan([kurs('a',1)],{a:q}),/a:/)}
});
test('Reihe: keine mehrdeutige Auswahl und keine zu kurzen YouTube-Kapitel',()=>{
 assert.throws(()=>reihenplan([],{}),/Keine geprüften/);
 for(const index of [[kurs('a',1),kurs('a',2)],[kurs('a',1),kurs('b',1)],[kurs('../a',1)],[kurs('a',NaN)]]){
  assert.throws(()=>reihenplan(index,{}),/Kurskennung\/Rang/);
 }
 const q=quelle(6);q.ansage.sekunden=1;
 assert.throws(()=>reihenplan([kurs('a',1)],{a:q}),/Letztes Kapitel/);
 assert.throws(()=>reihenplan([kurs('a',1),kurs('b',2)],{a:q,b:quelle()}),/zehn Sekunden/);
});
