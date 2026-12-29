import test from 'node:test';
import assert from 'node:assert/strict';
import {kurseAusIndex,videoAdresse} from '../kurse-seite.js';

const kurs={id:'e-test',art:'eroeffnung',rang:2,titel:'Ein Plan',kurz:'Du entwickelst die Figuren.',stand:'geprueft'};
test('Kursübersicht: dokumentierter Index, Reihenfolge, keine Probekurse, keine Mutation',()=>{
 const daten=[kurs,{...kurs,id:'n-test',art:'endspiel',rang:1},{id:'probe-e',probe:true}];
 assert.deepEqual(kurseAusIndex(daten).map(k=>k.id),['n-test','e-test']);
 assert.equal(daten[0],kurs);assert.notEqual(kurseAusIndex(daten)[1],kurs);
 assert.deepEqual(kurseAusIndex([]),[]);
 for(const d of [{},null,[kurs,kurs],[{...kurs,id:'../kurs'}],[{...kurs,id:'n-test'}],
  [{...kurs,art:'__proto__'}],[{...kurs,titel:''}],[{...kurs,kurz:3}],[{...kurs,rang:0}]])assert.throws(()=>kurseAusIndex(d));
});
test('Video: nur lokale Mediendateien, keine fremden Player oder aktiven URLs',()=>{
 const basis='https://example.org/schach/kurse.html?k=e-test';
 assert.equal(videoAdresse('filme/e-test.mp4',basis),'https://example.org/schach/filme/e-test.mp4');
 assert.equal(videoAdresse('/kurse/test.webm',basis),'https://example.org/kurse/test.webm');
 for(const u of [null,{},'', 'https://fremd.invalid/film.mp4','//fremd.invalid/film.mp4','https://user@example.org/film.mp4',
  'javascript:alert(1)','data:video/mp4,AA','blob:https://example.org/test','file:///film.mp4','film.html','film.mp4/seite',
  'https://example.org:8443/film.mp4'])assert.equal(videoAdresse(u,basis),null,String(u));
});
test('KF.6: Musterkurse, Stufe und Merkspruch im Index; Stufenfilter aus der Adresse',async()=>{
 const {stufeAusAdresse,passtZuStufe}=await import('../kurse-seite.js');
 const m={id:'m-geschenk',art:'muster',rang:1,titel:'Ein Muster',kurz:'Du erkennst das Opfer.',stufe:1600,merkspruch:'Erst alle drei, dann h7.'};
 assert.deepEqual(kurseAusIndex([m,{...kurs,stufe:1400}]).map(k=>k.id),['m-geschenk','e-test']);
 for(const d of [[{...m,id:'e-geschenk'}],[{...m,art:'eroeffnung'}],[{...m,stufe:1500}],[{...m,stufe:'1600'}],[{...m,merkspruch:3}]])assert.throws(()=>kurseAusIndex(d));
 assert.equal(stufeAusAdresse('https://example.org/kurse.html?stufe=1800'),1800);
 for(const s of ['','?stufe=1500','?stufe=abc','?stufe=1400.0x'])assert.equal(stufeAusAdresse('https://example.org/kurse.html'+s),null,s);
 assert.equal(passtZuStufe(m,1400),false);assert.equal(passtZuStufe(m,1600),true);assert.equal(passtZuStufe(m,null),true);
 assert.equal(passtZuStufe(kurs,1400),true,'ohne Stufe: für alle');
});
