// WL.3: docs/widerlegung.md bleibt gleich mit widerlegung.js (K, FEST, ARTEN), mit dem Beispiel des Pflichtfalls und mit
// der Datenlage aus widerlegung-wert.json. Rechnet nichts.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'fs';
import * as Wl from '../widerlegung.js';import {FAELLE,RICHTIG,URTEIL} from './widerlegung-faelle.mjs';

const DOK=fs.readFileSync(new URL('../docs/widerlegung.md',import.meta.url),'utf8');
const abschnitt=(kopf,ebene='## ')=>{const i=DOK.indexOf('\n'+ebene+kopf);assert.ok(i>=0,'Abschnitt fehlt: '+kopf);
 const r=DOK.slice(i+1),j=r.slice(ebene.length).search(new RegExp('\\n#{2,'+(ebene.length-1)+'} '));return j<0?r:r.slice(0,j+ebene.length)};
// Tabellenzeilen „| `name` | …“ eines Abschnitts -> [[name, Spalte 2, …]]
const zeilen=t=>t.split('\n').filter(l=>/^\| `/.test(l)).map(l=>l.split('|').slice(1,-1).map(x=>x.trim()))
 .map(([a,...r])=>[a.replace(/`/g,''),...r]);
// Satz als Muster, das Zeilenumbrüche im Dokument zulässt
const sp=s=>s.replace(/[+.()?*]/g,'\\$&').replace(/ /g,'\\s+');
const echt=F=>fen=>{const L=F.werte[Wl.epd(fen)];return L?L.map(([cp,depth,...pv])=>({cp,depth,pv})):null};

test('Konstanten: jede aus K mit ihrem Wert und einer Begründung, keine andere',()=>{
 const z=zeilen(abschnitt('Konstanten'));
 assert.deepEqual(z.map(r=>r[0]),Object.keys(Wl.K));
 for(const [k,v,warum] of z){assert.equal(v,String(Wl.K[k]),k);assert.ok(warum?.length>20,'Begründung fehlt: '+k)}});

test('Feste Sätze: jeder aus FEST wörtlich und in derselben Reihenfolge, kein anderer',()=>{
 const L=abschnitt('Feste Sätze').split('\n').filter(l=>l.startsWith('- `')).map(l=>l.match(/^- `(\w+)`: (.*)$/));
 assert.ok(L.every(Boolean),'Zeile nicht im Format „- `schlüssel`: Satz“');
 assert.deepEqual(L.map(m=>m[1]),Object.keys(Wl.FEST));
 for(const [,k,s] of L)assert.equal(s,Wl.FEST[k],k)});

test('Bausteine: jede Art aus ARTEN mit Regel, jeder genannte Satz steht in FEST',()=>{
 const z=zeilen(abschnitt('Bausteine (`ARTEN`)'));
 assert.deepEqual(z.map(r=>r[0]),Wl.ARTEN);
 for(const [art,regel,saetze] of z){assert.ok(regel.length>10,art);
  for(const s of saetze.replace(/`/g,'').split(','))assert.ok(s.trim() in Wl.FEST,art+': '+s)}});

test('Erzwungen: alle Regeln in der Reihenfolge des Moduls, jeder Satz in FEST',()=>{
 const z=abschnitt('Erzwungen (Verteidiger)').split('\n').filter(l=>/^\| \d/.test(l)).map(l=>l.split('|').slice(1,-1).map(x=>x.trim().replace(/`/g,'')));
 assert.deepEqual(z.map(r=>r[1]),['einziger','verlustMatt','verlust','drohung','beste']);
 for(const r of z)assert.ok(r[3] in Wl.FEST,r[1]);
 // Reihenfolge verlustMatt vor verlust: jeder andere Zug matt, der gespielte nicht -> verlustMatt, obwohl auch der Abstand reicht
 const fen='6k1/5ppp/8/8/8/8/5PPP/R5K1 b - - 0 1',w=Wl.lies(fen,[{cp:-500,pv:['h6']},{cp:-9990,pv:['g6']},{cp:-9990,pv:['f6']},
  {cp:-9990,pv:['h5']},{cp:-9990,pv:['g5']},{cp:-9990,pv:['f5']},{cp:-9990,pv:['Kf8']},{cp:-9990,pv:['Kh8']}]);
 assert.deepEqual(Wl.erzwungen(fen,w,Wl.zug(fen,'h6')),{t:'verlustMatt'})});

test('Beispiel im Dokument ist die echte Ausgabe des Pflichtfalls',async()=>{
 const F=FAELLE.pflicht,W=await (F.falsch?Wl.widerlegung(F.fen,F.falsch,echt(F)):Wl.folge(F.fen,echt(F)));
 const soll=[...W.schritte.map(s=>s.satz),W.ergebnis.satz].join('\n');
 assert.ok(DOK.includes('```\n'+soll+'\n```'),'Beispiel veraltet:\n'+soll)});

test('Beispiel der Begründung im Dokument ist die echte Ausgabe des Pflichtfalls aus 15.1',async()=>{
 const F=RICHTIG.pflicht,B=await Wl.begruendung(F.fen,F.zug,echt(F));
 assert.ok(DOK.includes('```\n'+B.text+'\n```'),'Beispiel veraltet:\n'+B.text);
 // nach wl-q2: die verlockenden Züge, der erste mit Satz und Widerlegung; mit dem früher gespielten Zug dessen Satz
 const v0=B.verlockend[0];
 assert.match(DOK,new RegExp(sp('Stufe '+B.stufe+': '+B.verlockend.map(v=>v.san).join(' und ')+' geben Schach')));
 assert.match(DOK,new RegExp(sp('(„'+v0.satz+'“ mit der Widerlegung '+v0.widerlegung.schritte.map(s=>s.san).join(' ')+')')));
 const G=await Wl.begruendung(F.fen,F.zug,echt(F),{frueher:F.frueher}),v=G.verlockend.at(-1);assert.ok(v.frueher);
 assert.match(DOK,new RegExp(sp('„'+v.satz.replace(' '+Wl.FEST.frueher,'')+'“ dazu, mit der Widerlegung '+v.widerlegung.schritte.map(s=>s.san).join(' ')+'.')))});

test('Urteil (WL.5): Beispiel ist die echte Ausgabe in beiden Fassungen, Abschnitt nennt jeden Satz aus FEST, Wege und Grenzzahlen stimmen',async()=>{
 const R={};for(const k of ['c4','g4'])R[k]=await Wl.urteil(URTEIL[k].fen,'Qd4',echt(URTEIL[k]),{partie:'Rd5'});
 const kurz=x=>x.text.replace(' '+x.unterschied.satz,'');
 assert.equal(R.c4.text,R.g4.text);assert.ok(DOK.includes('```\n'+kurz(R.c4)+'\n```'),'Beispiel veraltet:\n'+kurz(R.c4));
 const T=abschnitt('Urteil in drei Stufen (WL.5)'),saetze=[...T.matchAll(/\| `(\w+)` \|$/gm)].map(m=>m[1]);
 for(const s of saetze)assert.ok(s in Wl.FEST,s);
 for(const k of Object.keys(Wl.FEST).filter(k=>/^(urt|abs|u[A-Z])/.test(k)))assert.ok(saetze.includes(k)||T.includes('`'+k+'`'),'nicht im Abschnitt: '+k);
 const weg=W=>W.schritte.map(s=>s.san).join(' ');
 assert.match(T,new RegExp(sp('Dein Weg: '+weg(R.c4.wege.dein)+'; bester Weg: '+weg(R.c4.wege.best)+' (Dame g4: '+weg(R.g4.wege.best)+')')));
 assert.equal(weg(R.c4.wege.dein),weg(R.g4.wege.dein));
 assert.match(T,new RegExp(sp('Widerlegung '+weg(R.c4.partie)+', „'+R.c4.partie.ergebnis.satz+'“')));
 const pk=x=>String(x).replace('.',',');
 assert.match(T,new RegExp(sp('verliert Dd4 auf c4 '+pk(R.c4.urteil.abstand)+' Punkte und hält '+R.c4.cp+' cp, auf g4 '+pk(R.g4.urteil.abstand)+' Punkte und '+R.g4.cp+' cp')));
 const X=await Wl.urteil(URTEIL.c4.fen,'Rd5',echt(URTEIL.c4)),Y=await Wl.urteil(URTEIL.g4.fen,'Rd5',echt(URTEIL.g4));
 assert.match(T,new RegExp(sp('Td5 hält nur '+X.cp+' cp (c4) bzw. '+Y.cp+' cp (g4), verliert '+pk(X.urteil.abstand)+' bzw. '+pk(Y.urteil.abstand)+' Punkte')));
 const A=await Wl.urteil(URTEIL.c4.fen,'Qa6',echt(URTEIL.c4));
 assert.match(T,new RegExp(sp('Da6 liegt '+String(A.urteil.abstand).replace('.',',')+' Punkte hinter g3: „'+A.urteil.satz+'“')))});

test('Datenlage: Zahlen aus widerlegung-wert.json neu aufgebaut',async()=>{
 const D=JSON.parse(fs.readFileSync(new URL('../widerlegung-wert.json',import.meta.url),'utf8'));
 const ende={},e={},art={},n=(o,k)=>{o[k]=(o[k]||0)+1};
 for(const c of D.faelle){const W=await Wl.widerlegung(c.fen,c.falsch,echt(c));n(ende,W.ende);n(art,W.ergebnis.art);
  for(const s of W.schritte)if(s.e)n(e,s.e.t)}
 const tab=k=>Object.fromEntries(zeilen(abschnitt(k,'### ')).map(([a,b])=>[a,+b]));
 assert.deepEqual(tab('Ende der Folge'),ende);
 assert.deepEqual(tab('Erzwungen-Angaben'),e);
 assert.deepEqual(tab('Ergebnis'),art);
 assert.ok(!e.drohung&&/`drohung` kommt in den 40 Stellungen nicht vor/.test(DOK));
 assert.ok(DOK.includes(art.nichts+' von '+D.faelle.length+' Folgen enden mit „'+Wl.FEST.nichts+'“'))});

test('Datenlage der Begründung: Lage und verlockende Züge aus bwerte neu aufgebaut',async()=>{
 const D=JSON.parse(fs.readFileSync(new URL('../widerlegung-wert.json',import.meta.url),'utf8'));
 const lage={},verl={},stufe={},n=(o,k)=>{o[k]=(o[k]||0)+1};
 const becht=c=>fen=>{const L=c.bwerte[Wl.epd(fen)];return L?L.map(([cp,depth,...pv])=>({cp,depth,pv})):null};
 const ohne={};
 for(const c of D.faelle){const B=await Wl.begruendung(c.fen,c.loesung,becht(c),{frueher:c.falsch});n(lage,B.lage.t);n(verl,B.verlockend.length);n(stufe,B.stufe);
  // ohne früheren Zug: dieselben Werte vor dem Zug, nur die Auswahl ohne frueher
  const w=Wl.lies(c.fen,becht(c)(c.fen));n(ohne,Wl.stufe(Wl.einzig(c.fen,w,B.uci),Wl.gleichGut(w,B.uci),Wl.verlockende(c.fen,w,B.uci)))}
 const tab=k=>Object.fromEntries(zeilen(abschnitt(k,'#### ')).map(([a,b])=>[a,+b]));
 assert.deepEqual(tab('Lage vor der Lösung'),lage);assert.deepEqual(tab('Verlockende Züge je Stellung'),verl);
 assert.deepEqual(tab('Stufe ohne früheren Zug'),ohne);
 assert.deepEqual(stufe,{3:D.faelle.length},'Text: mit früherem Zug alle Stufe 3');
 assert.ok(DOK.includes('haben alle '+D.faelle.length+' Stufe 3'));
 assert.match(DOK,new RegExp(sp('früheren Zug haben jetzt '+ohne[2]+' der '+D.faelle.length+' Aufgaben Stufe 2 (nur die Folge des einzigen Zugs) und '+ohne[3]+' Stufe 3')))});
