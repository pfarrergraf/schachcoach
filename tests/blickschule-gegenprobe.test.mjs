// Die gespeicherte GL-Gegenrechnung bleibt im Gate ohne Engine und ohne Netz prüfbar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {FOLGEN} from '../blickschule.js';
import {auswahl,einordnen} from '../tools/blickschule-gegenprobe.mjs';

const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const report=read('handoff/lanes/gl-blickschule-pruefung.json');
const values=read('blickschule-wert.json').w;
const sorted=w=>Object.entries(w.z).sort((a,b)=>b[1][0]-a[1][0]).slice(0,3);
const pass=fen=>{const p=fen.split(' ');p[1]=p[1]=='w'?'b':'w';p[3]='-';return p.join(' ')};

test('GL: 20 frische Gegenrechnungen je Klasse, darunter alle zwölf Folgen',()=>{
 const rows=report.ergebnisse;
 assert.equal(report.tiefe,20);assert.equal(report.multi,3);
 assert.equal(rows.length,60);assert.equal(new Set(rows.map(r=>r.id)).size,60);
 assert.deepEqual(rows.map(r=>r.id),auswahl().map(a=>a.id));
 for(const [k,ids] of Object.entries(FOLGEN)){
  assert.equal(rows.filter(r=>r.klasse==k).length,20);
  for(const id of ids)assert.ok(rows.some(r=>r.id==id&&r.folge),id);
 }
});

test('GL: Belege passen zum Datenstand, legale Rechenlinien mit Tiefe 20 bestätigen die Klassen',()=>{
 for(const a of auswahl()){
  const row=report.ergebnisse.find(r=>r.id==a.id),w=values[a.id],n=row.neu;
  const fen=new Chess(a.fen).move(a.zug).after;
  assert.equal(row.fen,fen,a.id+': Stellung geändert');
  assert.equal(row.klasse,a.k,a.id);
  assert.deepEqual(row.bestand,{e:w.e,fz:w.fz,st:w.st??null,beste:sorted(w)},a.id+': Werte geändert, Gegenprobe erneuern');
  assert.equal(n.linien.length,3,a.id);
  for(const [position,lines] of [[fen,n.linien],[pass(fen),n.freizug]])for(const line of lines){
   assert.ok(line.depth>=20,a.id+': Tiefe');assert.ok(Number.isFinite(line.cp),a.id);
   assert.ok(line.pv.length>0,a.id);
   const c=new Chess(position);
   for(const u of line.pv)assert.ok(c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),a.id+': '+u);
  }
  if(new Chess(fen).isCheck()){assert.equal(n.fz,null);assert.deepEqual(n.freizug,[])}
  else{assert.equal(n.freizug.length,3,a.id);assert.equal(n.fz,n.linien[0].cp+n.freizug[0].cp,a.id)}
  assert.equal(einordnen(fen,n.linien,n.fz,n.st),a.k,a.id+': unabhängige Klasse');
  assert.equal(n.klasse,a.k,a.id);assert.equal(row.bestaetigt,true,a.id);
 }
});
