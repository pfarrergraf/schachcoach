// GG.7: schlanker Export des Plans für das Üben im Kurs (baue() in kapitel/goering-stand.js), statt kurse/plan/goering.json (893 KB) in der App.
// node tools/goering-export.mjs -> kapitel/goering-plan.json (höchstens 150 KB). Zurück: auspacken() in kapitel/goering-stand.js.
// Knoten als Liste in Breitenfolge der Zugfolge s, je [Elternindex, letzter Zug, Baumzüge, gesunde Züge, pv, Anteile]; den EPD-Schlüssel
// rechnet auspacken() aus dem Elternknoten nach. Anteile nur am Zug von Schwarz und nur aus Quellen ab 100 Partien (wie anteil() in baue()).
import fs from 'fs';
const P=JSON.parse(fs.readFileSync('kurse/plan/goering.json','utf8')),datei='kapitel/goering-plan.json';
const L=Object.values(P.knoten).sort((a,b)=>(a.s?a.s.split(' ').length:0)-(b.s?b.s.split(' ').length:0)),idx=new Map(L.map((k,i)=>[k.s,i]));
const knoten=L.map(k=>{const s=k.s?k.s.split(' '):[],z=(k.z||[]).map(x=>x.san),g=(k.gesund||[]).map(x=>x.san),
 d=k.am=='b'?Object.fromEntries(['human','elite','roh'].filter(w=>k.daten?.[w]?.n>=100).map(w=>[w,[k.daten[w].n,k.daten[w].z.map(x=>x[0]+' '+(w=='roh'?x[2]:x[1])).join(',')]])):{};
 const o=[s.length?idx.get(s.slice(0,-1).join(' ')):-1,s.at(-1)||'',z.join(' '),g.join(' '),k.pv||''];if(Object.keys(d).length)o.push(d);return o});
const X={v:1,id:P.id,name:P.name,z:P.z,kern:P.kern,abwaegung:{vor:{s:P.abwaegung.vor.s},empfehlung:P.abwaegung.empfehlung},plaene:P.plaene.map(p=>({gegen:p.gegen})),fallen:P.fallen,knoten};
const t=JSON.stringify(X);if(t.length>150e3)throw new Error('zu groß: '+t.length);fs.writeFileSync(datei,t);console.log(knoten.length,'Knoten,',t.length/1e3|0,'kB');
