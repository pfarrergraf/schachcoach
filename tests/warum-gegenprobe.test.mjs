// GL.4: Gegenlese-Belege und Regressionen für Behauptungen, die reine Zuglegalität nicht entdeckt.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
import * as Wa from '../warum.js';
import {brett,angriffe} from '../begleiter.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=read('warum.json'),A=read('handoff/lanes/gl-warum-pruefung.json');
const P=Wa.PILOT.map(id=>LESSONS.find(l=>l.id===id)),KA=Wa.karten(P);
const karte=(l,r,m)=>KA.find(k=>{const p=Wa.plan(P,k.id);return p.l===l&&p.runde===r&&k.soll===m});
const nach=k=>{const c=new Chess(k.fen);c.move(k.soll);return c};

test('GL.4: alle 59 Einträge gegengelesen, 20 unabhängige Folgen aus allen drei Lektionen',()=>{
 assert.deepEqual(A.gegenlesen.map(x=>x.id).sort(),KA.map(k=>k.id).sort());
 assert.equal(A.proben.length,20);
 assert.equal(new Set(A.proben.map(p=>p.id+'|'+p.m)).size,20);
 assert.deepEqual([...new Set(A.proben.map(p=>p.lektion))].sort(),[...Wa.PILOT].sort());
 for(const p of A.proben){
  const k=KA.find(k=>k.id===p.id),n=D.e[p.id].nicht.find(n=>n.m===p.m);
  assert.deepEqual(p.f,n.f,p.id);
  const c=new Chess(k.fen);c.move(p.m);assert.equal(c.fen(),p.start);
  for(const z of p.f)c.move(z);assert.equal(c.fen(),p.ende);
  for(const [fen,r] of [[p.start,p.rechnung],[p.ende,p.endrechnung]]){
   assert.ok(r.tiefe>=20);assert.ok(Wa.spielbar(fen,r.f));assert.ok(Number.isInteger(r.cp));
  }
  // Mehr als ein halber Bauer Abweichung entlang der gespeicherten Folge braucht erneutes Gegenlesen.
  assert.ok(Math.abs(p.endrechnung.cp-p.rechnung.cp)<=50,p.id+': Wertdrift');
 }
});

test('Evans: Läufer c1 ist nach Nxc3 noch unentwickelt; Dame b3 greift nicht durch Läufer c4',()=>{
 const rochade=karte('evans-main','haupt','O-O');
 // Die Materialzählung erfolgt direkt mit dem Brett, unabhängig von den Texten.
 const c0=new Chess(rochade.fen),zaehle=farbe=>c0.board().flat().filter(p=>p?.type==='p'&&p.color===farbe).length;
 assert.equal(zaehle('b')-zaehle('w'),2);assert.match(D.e[rochade.id].warum,/zwei Bauern weniger/);
 const k=karte('evans-main','haupt','e5');
 const c=nach(k);c.move('Qg6');c.move('Nxc3');assert.equal(c.get('c1').type,'b');
 assert.match(D.e[k.id].plan.s,/Läufer c1 wartet/);
 const q=karte('evans-main','haupt','Qb3'),B=brett(nach(q).fen());
 assert.ok(!angriffe(B,'b3').includes('f7'));
 delete B.c4;assert.ok(angriffe(B,'b3').includes('f7'));
 assert.match(D.e[q.id].warum,/hinter dem Läufer c4/);
});

test('Evans: Wege des Läufers hängen von d6, Springer c3 und der erfolgten Rochade ab',()=>{
 const k=karte('evans-main','alt2','Nc3'),B=brett(nach(k).fen()),text=D.e[k.id].plan.s;
 B.a3=B.c1;delete B.c1;
 assert.ok(!angriffe(B,'a3').includes('f8'));
 delete B.d6;assert.ok(angriffe(B,'a3').includes('f8'));
 assert.match(text,/Bauer d6/);assert.match(text,/Wegzug des Springers c3/);
 const rochade=karte('evans-main','alt1','O-O');
 assert.equal(new Chess(rochade.fen).get('g8').type,'k');
 assert.match(D.e[rochade.id].plan.s,/bereits rochiert/);
});

test('London: Springer e5 greift c6 an, aber nicht c5',()=>{
 const k=karte('london-main','alt1','Nxc6'),c=nach(k);
 for(const m of ['bxc6','O-O','Qd8','Ne5'])c.move(m);
 const a=angriffe(brett(c.fen()),'e5');assert.ok(a.includes('c6'));assert.ok(!a.includes('c5'));
 assert.match(D.e[k.id].plan.s,/Bauern c6/);
 assert.doesNotMatch(D.e[k.id].plan.s,/Bauern c6 und c5/);
});

test('Caro-Kann: halboffene c-Linie und durch e7 blockierter Läufer werden ehrlich erklärt',()=>{
 const k=karte('caro-vorstoss-schwarz','haupt','cxd4'),c=nach(k);
 assert.equal(c.get('c2').type,'p');assert.match(D.e[k.id].warum,/halboffen/);
 const n=karte('caro-vorstoss-schwarz','alt3','Nge7'),B=brett(nach(n).fen());
 assert.ok(!angriffe(B,'f8').includes('d6'));assert.ok(!angriffe(B,'f8').includes('b4'));
 delete B.e7;assert.ok(angriffe(B,'f8').includes('d6'));assert.ok(angriffe(B,'f8').includes('b4'));
 assert.match(D.e[n.id].plan.s,/Springer e7 weitergezogen/);
});
