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
