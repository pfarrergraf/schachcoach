// GL.3: Fertige Lerntexte prüfen; die internen SAN-Daten bleiben unverändert englisch.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {folge} from '../blickschule.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const A=read('blickschule.json').a,W=read('blickschule-wert.json').w,D=read('begleiter.json');
function deutsch(t,ort){
 assert.doesNotMatch(t,/(?<![A-Za-z])[NBRQ][a-h]?[1-8]?x?[a-h][1-8]|\bO-O(?:-O)?\b/,ort+': englische Notation');
 assert.doesNotMatch(t,/\b[a-h][1-8][a-h][1-8][qrbn]?\b|\{\w+\}/,ort+': interne Daten im Text');
 assert.doesNotMatch(t,/\b(?:Sie|Ihnen|Ihr|Ihre|euch|ihr)\b/,ort+': du-Form');
}
test('GL.3: alle ausgegebenen Blickschule-Sätze und Begleitertexte mit deutscher Notation und du-Form',()=>{
 for(const a of A)for(const bild of folge(a,W[a.id]).bilder)for(const s of bild.saetze)deutsch(s.t,a.id+': '+s.b);
 for(const [epd,r] of Object.entries(D.e))for(const t of [r.gegnerplan,...r.plaene.map(p=>p.t)])deutsch(t,epd);
});
