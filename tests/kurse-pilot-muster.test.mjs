// KA.4: Musterkurs m-griechisches-geschenk aus der Liste von mu (kurse/plan/muster.json), Paar london-ja/london-nein.
// Werte aus Stockfish (kurs-pruef --wert); die Stellen geht/gehtNicht tragen die Rechnung der Liste (Tiefe 26).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const ID='m-griechisches-geschenk',K=lies(`kurse/${ID}.json`),W=lies(`kurse/${ID}.wert.json`),buch=lies('book.json'),sprueche=lies('kurse/merksprueche.json');
const P=lies('kurse/plan/muster.json').muster.find(m=>m.id==ID),B=Ku.bilder(K);

test('Musterkurs: Prüfung ohne Fehler, Werte vollständig, nur Hinweise auf noch fehlende Eröffnungskurse',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),[]);
 for(const f of Ku.stellungen(K))assert.ok(Ku.wertVon(W,f)!=null||new Chess(f).isGameOver(),'Wert fehlt für '+f);
 const H=Ku.hinweise(K,{sprueche,stufen:{k:{}},kurse:{[ID]:K}});
 assert.ok(H.every(h=>/^in: Kurs e-[a-z-]+ gibt es nicht$/.test(h)),H.join(' | '));
 const E=lies('kurse/plan/eroeffnungen.json'),ids=[...E.kurse,...E.auswahl.kandidaten].map(k=>k.id);assert.ok(K.in.length>=3&&K.in.every(i=>ids.includes(i)),'in nur mit Kennungen der Eröffnungsliste (Kurse oder Kandidaten)')});

test('Stellen: mindestens drei geht und drei gehtNicht aus mindestens drei Eröffnungen, alle aus der Liste von mu',()=>{
 assert.ok(K.geht.length>=3&&K.gehtNicht.length>=3);
 assert.ok(new Set([...K.geht,...K.gehtNicht].map(S=>S.aus)).size>=3);
 for(const[art,nicht]of[['geht',false],['gehtNicht',true]])for(const S of K[art]){const p=P[art].find(x=>x.fen==S.fen);assert.ok(p,`${art}: ${S.fen} nicht in der Liste`);
  assert.equal(S.m,p.m);assert.deepEqual(S.folge,p.folge.slice(1,1+S.folge.length),`${p.id}: folge wie die Rechnung der Liste`);
  // ehrliche Einordnung: geht hält nach der Rechnung der Liste klar Gewinn, gehtNicht verliert durch das Opfer
  const w=p.rechnung.opferwert.cp;if(nicht){assert.equal(S.fehlt,p.fehlt);assert.equal(S.besser,p.besser);assert.ok(w<0,`${p.id}: ${w}`)}else assert.ok(w>=200,`${p.id}: ${w}`);
  assert.ok(K.bedingungen.some(b=>b.k==S.fehlt)||!nicht)}
 // Paar London: gleiche Stellung bis auf den h-Bauern
 const ja=K.geht.find(S=>S.aus=='e-london'),nein=K.gehtNicht.find(S=>S.aus=='e-london'&&S.fehlt=='g5');
 assert.equal(ja.fen.replace('3P3P/2PB1NB1','X'),nein.fen.replace('3P4/2PB1NBP','X'))});

test('Gegenbeispiel: erst der Zug im Kopf (Sg5+ mit Pfeil), dann Lxg5 mit rotem Pfeil, beide E, danach die Bilanz mit Wert',()=>{
 const T=K.teile.find(T=>T.fen==P.gehtNicht.find(p=>p.id=='london-nein').fen);assert.ok(T,'Teil ab london-nein');
 const z=T.z.filter(Array.isArray),i=z.findIndex(x=>x[0].split(' ').includes('Ng5+'));
 assert.ok(i>=0);assert.match(z[i][2].a,/f3g5/);assert.ok(/^E+$/.test(z[i][2].h));
 assert.equal(z[i+1][0],'Bxg5');assert.match(z[i+1][2].a,/e7g5r/);assert.equal(z[i+1][2].h,'E');
 const j=T.z.indexOf(z[i+1]),bilanz=T.z.slice(j+1).find(x=>typeof x=='string');assert.match(bilanz,/Stockfish/);assert.match(bilanz,/Bauern/);assert.match(bilanz,/Besser ist/);
 // Werte stützen die Bilanz: nach Lxh7+ Kxh7 klar für Schwarz, nach Lxg5 noch deutlicher; vorher fast ausgeglichen
 const b=B.filter(b=>b.teil==K.teile.indexOf(T)&&b.zug),v=s=>Ku.wertVon(W,b.find(x=>x.zug.san==s).zug.after);
 assert.ok(v('Kxh7')<-400&&v('Bxg5')<-700&&Math.abs(Ku.wertVon(W,T.fen))<100,`${v('Kxh7')} ${v('Bxg5')}`)});

test('London-ja: Lxg5 hxg5+ öffnet die h-Linie mit Schach (der Unterschied zu h3) und endet im Matt',()=>{
 const T=K.teile.find(T=>T.art=='abweichung'&&T.z[0][0]=='Bxg5');assert.ok(T);
 const c=new Chess(T.fen);for(const x of T.z)for(const s of x[0].split(' '))c.move(s.replace(/[!?]+$/,''));
 assert.equal(T.z[1][0],'hxg5+');assert.ok(Ku.wertVon(W,c.fen())>=9000,'Weiß setzt matt')});

test('Fragen, Merkspruch, belegte Partie, Vertiefung, gemischte Übung',()=>{
 const fr=B.filter(b=>b.frage);assert.ok(fr.length>=2);assert.ok(fr.every(b=>b.frage.karte));assert.equal(new Set(fr.map(b=>b.frage.q)).size,fr.length);
 assert.ok(fr.every(b=>!/^Was spielst du/.test(b.frage.q)));
 assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(Array.isArray)),'verlockender Fehler mit Widerlegung');
 assert.equal(sprueche[K.merksatz]?.fuer,ID);assert.ok(sprueche[K.merksatz].text.length<=80);
 const q=K.quellen.find(q=>q.art=='partie');assert.equal(q.k,P.quellen[0].k);assert.equal(q.zuege,P.quellen[0].zuege);
 const M=B.filter(b=>b.zug&&b.hk=='M');assert.ok(M.length>=5&&M.every(b=>b.tiefer),'Partiezüge nur in der Vertiefung');
 // Partiezüge stimmen mit der belegten Partie überein (ab dem Musterzug)
 const ab=P.quellen[0].zuege.split(' ').slice(P.quellen[0].musterHalbzug-1);assert.deepEqual(M.map(b=>b.zug.san),ab.slice(0,M.length));
 // gemischte Übung „Geht das hier?“: alle Stellen, nie zweimal hintereinander dieselbe Eröffnung
 let r=1;const X=Ku.mischung(K,undefined,()=>(r=(r*16807)%2147483647)/2147483647);
 assert.equal(X.length,K.geht.length+K.gehtNicht.length);for(let i=1;i<X.length;i++)assert.notEqual(X[i].aus,X[i-1].aus);
 assert.ok(X.filter(x=>!x.geht).every(x=>x.bedingung?.text))});
