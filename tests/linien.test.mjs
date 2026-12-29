import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';
const D=JSON.parse(fs.readFileSync(new URL('../linien.json',import.meta.url)));
const k4=c=>c.fen().split(' ').slice(0,4).join(' ');
const KERN=['london','ital','carovor','slaw','bdrachen'];   // Kernsysteme: Hauptlinie + 10 Varianten (Reihenfolge = Reihenfolge in der App)
const ENDE={w:-20,b:-60};
const alle=D.systeme.flatMap(s=>s.linien.map(l=>({s,l})));

test('Linien: Systeme, Anzahl (Hauptlinie + 10 Varianten in den Kernsystemen), Tiefe 40 Halbzüge, Hauptlinie (Theorie)',()=>{
 assert.equal(D.v,1);assert.equal(D.tiefe,40);
 for(const id of KERN){const s=D.systeme.find(x=>x.id==id);assert.ok(s,id);assert.equal(s.linien.length,11,id+' Linien');assert.equal(s.linien[0].id,id+'-h');assert.ok(!s.linien[0].von)}
 assert.deepEqual(D.systeme.slice(0,5).map(s=>s.id),KERN,'Kernsysteme zuerst');assert.ok(!KERN.includes('kid'),'Königsindisch ist kein Kernsystem mehr');
 for(const s of D.systeme)assert.equal(s.linien[0].n,'Hauptlinie (Theorie)',s.id);
 for(const s of D.systeme){assert.ok(/^[wb]$/.test(s.seite));assert.ok(s.linien.length>=(KERN.includes(s.id)?11:1),s.id);
  assert.ok(s.linien[0].z.split(' ').length>=39||(s.linien[0].x&&s.linien[0].z.split(' ').length>=30),'Hauptlinie bis Halbzug 40 (oder Zugwiederholung ab Halbzug 30): '+s.id)}
 assert.ok(D.systeme.some(s=>s.id=='bdrachen'));assert.ok(!D.systeme.some(s=>s.id=='najdorf'),'andere Sizilianisch-Systeme sind nicht im Baum')});
test('Linien: alle Züge legal (chess.js), Vorspann stimmt, kein Duplikat, keine Zugumstellung auf dieselbe Endstellung',()=>{
 for(const s of D.systeme){const vor=s.vor.split(' '),seen=new Set,ends=new Set;
  for(const l of s.linien){const z=l.z.split(' '),c=new Chess;z.forEach((m,i)=>{const r=c.move(m);assert.equal(r.san,m,`${l.id} Halbzug ${i}`)});
   assert.ok(z.length<=40,l.id);assert.ok(z.length==40||l.x=='w'||l.x=='m'&&c.isGameOver(),l.id+' kürzer als 40 ohne Grund');if(l.x=='w')assert.ok(z.length>=24,l.id+' Wiederholung zu früh');assert.deepEqual(z.slice(0,vor.length),vor,l.id+' Vorspann');
   assert.equal(l.q.length,z.length,l.id+' Quellen');assert.ok(/^[VLPGHS]+$/.test(l.q));assert.ok(l.q.slice(0,vor.length)==='V'.repeat(vor.length));
   assert.ok(!seen.has(l.z),'Duplikat '+l.id);seen.add(l.z);const e=k4(c);assert.ok(!ends.has(e),'gleiche Endstellung '+l.id);ends.add(e);
   assert.ok(l.th>=vor.length&&l.th<=z.length);assert.ok(l.n&&l.n.length>3,l.id+' Name')}}});
test('Linien: Abzweigpunkte (von, ab, az) passen zusammen, Namen eindeutig',()=>{
 for(const s of D.systeme){const by=new Map(s.linien.map(l=>[l.id,l])),names=new Set;
  for(const l of s.linien){assert.ok(!names.has(l.n),'Name doppelt: '+l.n);names.add(l.n);
   if(l.von){const p=by.get(l.von),a=l.z.split(' '),b=p.z.split(' ');assert.ok(p,l.id);assert.ok(l.ab>=s.vor.split(' ').length);
    assert.deepEqual(a.slice(0,l.ab),b.slice(0,l.ab),l.id+' gemeinsamer Vorlauf');assert.notEqual(a[l.ab],b[l.ab],l.id+' weicht ab');assert.ok(p.az.some(x=>x[0]==l.ab&&x[1]==a[l.ab]&&x[2]==l.id),l.id+' fehlt in az des Elternteils');
    assert.ok(l.lab,l.id)}
   for(const [ply,san,id] of l.az||[]){const t=by.get(id);assert.equal(t.von,l.id);assert.equal(t.z.split(' ')[ply],san)}}}});
test('Linien: eigene Züge Stockfish-geprüft (kein eigener Zug über 25 cp schlechter als der beste, Tiefe 18), Bewertung am Ende gesetzt',()=>{
 assert.equal(D.sf.maxVerlust,25);assert.ok(D.sf.tiefe>=18);
 for(const {s,l} of alle){assert.ok(Number.isInteger(l.v)&&l.v>=0&&l.v<=D.sf.maxVerlust,`${l.id}: Verlust ${l.v}`);assert.ok(Number.isInteger(l.e),l.id)}});
test('Linien: Bewertung kippt nicht schleichend (Ende mindestens -20 cp Weiß bzw. -60 cp Schwarz); Ausnahmen nur, wenn die Gegnerzüge es erzwingen',()=>{let aus=[];
 for(const {s,l} of alle){const own=s.seite=='w'?l.e:-l.e;if(own<ENDE[s.seite])aus.push(l.id+' '+l.e)}
 assert.ok(aus.length<=Math.ceil(alle.length*.1),'zu viele Linien unter der Endgrenze: '+aus.join(', '));
 for(const s of D.systeme){const l=s.linien[0],own=s.seite=='w'?l.e:-l.e;assert.ok(own>=ENDE[s.seite],s.id+' Hauptlinie Ende '+l.e)}});
test('Linien: Gegnerzüge stammen aus der Statistik (häufigster Zug), Quellen markiert; Abzweigzüge sind häufig genug',()=>{
 const H=JSON.parse(fs.readFileSync(new URL('../human.json',import.meta.url)));let geprueft=0;
 for(const s of D.systeme)for(const l of s.linien){if(!l.von)continue;const z=l.z.split(' '),c=new Chess;z.slice(0,l.ab).forEach(m=>c.move(m));const h=H[k4(c)];
  if(l.q[l.ab]=='H'){assert.ok(h,l.id);const e=h[1].find(m=>m[0]==z[l.ab]);assert.ok(l.pf||(e&&e[1]>=0.03),l.id+' Abzweigzug unter 3 %');geprueft++}}
 assert.ok(geprueft>10)});
test('Linien: Etappenfragen gültig (3 Antworten, r im Bereich, Erklärung), nur an Zugmarken 5,10,15,20, Abzweigfragen an Varianten',()=>{let n=0,a=0;
 for(const {l} of alle){for(const [z,f] of Object.entries(l.f||{})){assert.ok([5,10,15,20].includes(+z),l.id);assert.ok(l.z.split(' ').length>=2*z);
  assert.ok(f.q.length>10&&f.o.length==3&&new Set(f.o).size==3&&f.r>=0&&f.r<3&&f.w.length>15,l.id+'@'+z);n++}
  if(l.fa){const f=l.fa;assert.ok(l.von,l.id+' Abzweigfrage nur an Varianten');assert.equal(f.z,Math.floor((l.ab+1)/2)+1);assert.ok(f.q.length>10&&f.o.length==3&&new Set(f.o).size==3&&f.r>=0&&f.r<3&&f.w.length>15,l.id+'@a');a++}}
 assert.ok(n>=100&&a>=40,`Fragen: ${n} Etappen, ${a} Abzweig`)});
test('Linien: Warum-Fragen Pflicht bei Zug 5 und 10 (soweit die Linie reicht) und an jedem Abzweigpunkt; ab Zug 15 freiwillig (dort lernt man Stellungen, keine Theorie)',()=>{const fehlt=[];
 for(const {l} of alle){for(const z of [5,10])if(l.z.split(' ').length>=2*z&&!l.f?.[z])fehlt.push(l.id+'@'+z);if(l.von&&!l.fa)fehlt.push(l.id+'@a')}
 assert.deepEqual(fehlt,[])});
test('Linien: Fragenliste hat keine verwaisten Schlüssel',()=>{const F=JSON.parse(fs.readFileSync(new URL('../tools/linien-fragen.json',import.meta.url)));
 for(const k of Object.keys(F)){const [id,z]=k.split('@'),l=alle.find(x=>x.l.id==id)?.l;assert.ok(l,'Linie fehlt: '+k);assert.equal((z=='a'?l.fa:l.f?.[z])?.q,F[k].q,k)}});
