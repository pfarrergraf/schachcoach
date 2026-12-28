// GL.2: Brettbehauptungen aller Textgruppen unabhängig vom Erzeuger prüfen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {auswahl,freizug} from '../tools/begleiter-gegenprobe.mjs';

const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const D=read('begleiter.json'),N=read('tools/begleiter-notizen.json');
const text=r=>JSON.stringify([r.gegnerplan,r.plaene]);
const gruppen=new Map(N.gruppen.map(g=>[text(g),g.id]));
const figur=(c,q,t,color)=>assert.deepEqual(c.get(q)&&{type:c.get(q).type,color:c.get(q).color},{type:t,color},q);
const angriff=(c,from,to,color)=>assert.ok(c.attackers(to,color).includes(from),from+' greift '+to+' an');
const ohneBauer=(c,file,color)=>assert.ok(!c.board().flat().some(p=>p&&p.type=='p'&&p.color==color&&p.square[0]==file));

test('GL.2: Brettbehauptungen jeder Textgruppe stimmen in allen 160 Piloteinträgen',()=>{
 const benutzt=new Set;
 for(const [epd,r] of Object.entries(D.e)){
  const c=new Chess(epd+' 0 1'),id=gruppen.get(text(r));assert.ok(id,epd);benutzt.add(id);
  const plan=r.plaene.map(p=>p.t).join(' ');
  switch(id){
   case 'lxf4':
    figur(c,'f4','b','b');c.move('exf4');angriff(c,'f4','e5','w');break;
   case 'springer-g3':
    figur(c,'g3','n','b');c.move('hxg3');ohneBauer(c,'h','w');figur(c,'h1','r','w');break;
   case 'c4-dame':
    angriff(c,'c4','b3','b');c.move('Qc2');angriff(c,'c2','b2','w');break;
   case 'c4-dc1':
    figur(c,'c4','p','b');figur(c,'f5','b','b');figur(c,'c1','q','w');angriff(c,'c1','b2','w');break;
   case 'dame-c2-lf5':
    angriff(c,'f5','c2','b');c.move('Qxf5');c.move('Qxb2');angriff(c,'b2','a1','b');break;
   case 'c4-kette':
    figur(c,'c4','p','b');figur(c,'d5','p','b');
    assert.match(plan,/Bereite.*vor/,'e4 braucht Vorbereitung, kein sofortiger Zugbefehl');
    for(const [zug,ziel] of [['b3','c4'],['e4','d5']]){const n=new Chess(c.fen());const m=n.move(zug);angriff(n,m.to,ziel,'w')}break;
   case 'damen-b3':
    c.move('Qxb6');c.move('axb6');ohneBauer(c,'a','b');figur(c,'a8','r','b');figur(c,'a2','p','w');break;
   case 'db6-c3-sc6':case 'db6-sh5':case 'db6-c3':case 'db6-sc6':case 'db6-sf3':case 'db6-frueh':
    figur(c,'b2','p','w');angriff(c,'b6','b2','b');
    if(id=='db6-sc6')angriff(c,'c6','d4','b');
    if(id=='db6-c3-sc6'){const n=new Chess(c.fen());n.move('Qb3');n.move('c4');angriff(n,'c4','b3','b')}
    if(id=='db6-sh5')for(const s of ['Rb1','Qc2'])assert.ok(new Chess(c.fen()).move(s));
    if(id=='db6-c3')for(const s of ['Qb3','Qc2'])assert.ok(new Chess(c.fen()).move(s));
    if(id=='db6-sf3'){assert.ok(c.move('dxc5'));assert.doesNotMatch(plan,/Bauern, der die Dame stützt/)}break;
   case 'sh5-c5':
    angriff(c,'h5','f4','b');assert.ok(!c.attackers('c5','b').includes('f8'));c.move('dxc5');break;
   case 'sh5-f4':
    angriff(c,'h5','f4','b');c.move('Bg3');c.move('Nxg3');c.move('hxg3');ohneBauer(c,'h','w');break;
   case 'sh5-g3':
    angriff(c,'h5','g3','b');const n=new Chess(freizug(c.fen()));n.move('Nxg3');n.move('hxg3');
    angriff(n,'g3','f4','w');angriff(n,'g3','h4','w');break;
   case 'sd5-f4':
    angriff(c,'d5','f4','b');c.move('Bg3');angriff(c,'g3','b8','w');break;
   case 'ld6-d4':
    figur(c,'d4','p','b');const a=new Chess(c.fen());a.move('exd4');angriff(a,'d6','f4','b');
    assert.equal(a.attackers('f4','w').length,0);c.move('Bxd6');break;
   case 'ld6-dc7':
    angriff(c,'d6','f4','b');angriff(c,'c7','d6','b');c.move('Bxd6');break;
   case 'ld6-tausch':
    angriff(c,'d6','f4','b');c.move('Bg3');c.move('Bxg3');c.move('hxg3');ohneBauer(c,'h','w');break;
   case 'ld6-fertig':
    angriff(c,'d6','g3','b');assert.match(plan,/erst nach der Entwicklung/);
    break;
   case 'la6-f1':
    angriff(c,'a6','f1','b');c.move('Bxa6');assert.deepEqual(c.moves({verbose:true}).filter(m=>m.to=='a6').map(m=>m.san),['Nxa6']);break;
   case 'la6':
    angriff(c,'a6','d3','b');c.move('Ne5');break;
   case 'zurueck-d4':
    figur(c,'d4','p','b');ohneBauer(c,'c','b');c.move('exd4');ohneBauer(c,'e','w');break;
   case 'lf5-dd7':
    angriff(c,'d7','b7','b');figur(c,'f5','b','b');break;
   case 'lf5-c5':
    figur(c,'f5','b','b');figur(c,'e7','p','b');assert.ok(!c.attackers('c5','b').includes('f8'));c.move('dxc5');break;
   case 'lf5':
    figur(c,'f5','b','b');assert.ok(!c.attackers('b7','b').includes('f5'));
    assert.match(plan,/Nach c3/,'Db3 ist bei Bauer c2 noch illegal');
    if(c.get('c2')?.type=='p')c.move('c3');else c.move('Qb3');
    // Nach c3 ist Schwarz am Zug: nur den freien Weg geometrisch prüfen.
    assert.ok(!c.get('c2'));break;
   case 'lg4':
    angriff(c,'g4','f3','b');assert.doesNotMatch(r.gegnerplan,/fesselt/);
    assert.match(plan,/auf d2/,'bereits entwickelten Springer nicht erneut nach d2 schicken');
    if(c.get('b1')?.type=='n')c.move('Nbd2');
    const tausch=new Chess(c.turn()=='b'?c.fen():freizug(c.fen()));
    tausch.move('Bxf3');tausch.move('Nxf3');
    break;
   case 'lb7':
    angriff(c,'b7','e4','b');angriff(c,'b7','f3','b');ohneBauer(c,'e','w');ohneBauer(c,'c','b');break;
   case 'fianchetto-b6':
    figur(c,'b6','p','b');ohneBauer(c,'e','w');ohneBauer(c,'c','b');break;
   case 'carlsbad':case 'offen-d4':
    ohneBauer(c,'e','w');ohneBauer(c,'c','b');figur(c,'d4','p','w');
    if(id=='carlsbad')figur(c,'d5','p','b');break;
   case 'sc6-d5':
    angriff(c,'c5','d4','b');angriff(c,'c6','d4','b');c.move('d5');angriff(c,'d5','c6','w');break;
   case 'sc6-druck':
    angriff(c,'c5','d4','b');angriff(c,'c6','d4','b');assert.match(plan,/b2 eine eigene Deckung/);break;
   case 'c5-frueh':
    angriff(c,'c5','d4','b');break;
   case 'c5-aufbau':
    figur(c,'c5','p','b');figur(c,'d4','p','w');figur(c,'c3','p','w');figur(c,'f1','b','w');break;
   default:assert.fail('Gruppe noch nicht unabhängig gegengelesen: '+id);
  }
 }
 assert.equal(Object.keys(D.e).length,160);
 assert.deepEqual([...benutzt].sort(),N.gruppen.map(g=>g.id).sort());
});

test('GL.2: 20 frische Gegenrechnungen belegen Freizug und angegebenen Drohzug',()=>{
 const report=read('handoff/lanes/gl-begleiter-pruefung.json');
 assert.equal(report.ergebnisse.length,20);
 assert.deepEqual(report.ergebnisse.map(r=>r.epd),auswahl().map(([k])=>k));
 for(const r of report.ergebnisse){
  assert.deepEqual(r.bestand,D.e[r.epd].droht,'Produktionsdaten seit Gegenprobe verändert');
  const fen=r.epd+' 0 1',nf=freizug(fen),c=new Chess(nf);c.move(r.bestand.z[0]);
  const pruefe=(f,l,depth)=>{
   assert.ok(l.depth>=depth);assert.ok(l.pv.length>0);const n=new Chess(f);
   assert.deepEqual(l.pv.map(u=>n.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}).san),l.san);
  };
  pruefe(fen,r.neu.normal,20);pruefe(nf,r.neu.freizug,20);pruefe(c.fen(),r.neu.drohzug,19);
  let wert=r.neu,best=r.neu.normal;
  if(r.nachpruefung){wert=r.nachpruefung;best=wert.normal[0];assert.equal(wert.multi,8);
   for(const l of wert.normal)pruefe(fen,l,24);
   pruefe(nf,wert.freizug,24);pruefe(c.fen(),wert.drohzug,23);
  }
  assert.equal(wert.kosten,best.cp+wert.freizug.cp);
  assert.equal(wert.angegeben,best.cp-wert.drohzug.cp);
  assert.ok(wert.kosten>=150,r.epd+': Drohung unter Schwelle');
  assert.ok(wert.freizug.san[0]==r.bestand.z[0]||wert.angegeben>=150,'Drohzug muss bester Freizug sein oder separat die Schwelle erreichen');
  assert.equal(r.bestaetigt,true);
 }
});
