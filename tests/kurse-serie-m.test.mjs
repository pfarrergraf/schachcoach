// KA.6: Serie Musterkurse. Jeder vorhandene Kurs der Liste wird gegen die Liste von mu geprüft (kurse/plan/muster.json):
// Stellen, Züge, Folgen und Einordnung wie die Rechnung der Liste; Paar „geht / geht nicht“ mit genau einem Unterschied, Prüfliste am Schluss,
// Verteidiger nimmt das Muster vorher weg, gemischte Übung, Merkspruch, Sprache ohne Zugschrift. Maßstab: m-griechisches-geschenk.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const LISTE=['m-gabel','m-grundreihe','m-zugzwang','m-ueberlastung'];
const IDS=LISTE.filter(id=>fs.existsSync(new URL(`../kurse/${id}.json`,import.meta.url)));
const buch=lies('book.json'),sprueche=lies('kurse/merksprueche.json'),plan=lies('kurse/plan/muster.json').muster,linien=lies('linien.json'),eroeff=lies('kurse/plan/eroeffnungen.json');
const K=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.json`)])),W=Object.fromEntries(IDS.map(id=>[id,lies(`kurse/${id}.wert.json`)]));
const P=id=>plan.find(m=>m.id==id),brett=f=>{const c=new Chess(f),o={};for(const r of c.board())for(const q of r)if(q)o[q.square]=q.color+q.type;return o};
const unterschied=(a,b)=>{const A=brett(a),B=brett(b);return[...new Set([...Object.keys(A),...Object.keys(B)])].filter(q=>A[q]!=B[q]).sort()};

test('Serie M: Prüfung ohne Fehler, Werte vollständig, nur Hinweise auf noch fehlende Eröffnungskurse, keine Lesehinweise',()=>{
 assert.ok(IDS.length>=1);
 const ids=[...eroeff.kurse,...eroeff.auswahl.kandidaten].map(k=>k.id);
 for(const id of IDS){const k=K[id];assert.deepEqual(Ku.pruefe(k,{wert:W[id],buch}),[],id);
  for(const f of Ku.stellungen(k))assert.ok(Ku.wertVon(W[id],f)!=null||new Chess(f).isGameOver(),`${id}: Wert fehlt für ${f}`);
  const H=Ku.hinweise(k,{sprueche,stufen:{k:{}},kurse:{...K}});assert.ok(H.every(h=>/^in: Kurs e-[a-z-]+ gibt es nicht$/.test(h)),id+': '+H.join(' | '));
  assert.deepEqual(Ku.regeln(k,{plan:eroeff,linien}),[],id);
  assert.ok(k.in.length>=3&&k.in.every(i=>ids.includes(i)),id+': in nur mit Kennungen der Eröffnungsliste');
  assert.equal(k.art,'muster');assert.equal(k.merksatz,id);assert.equal(sprueche[id]?.fuer,id);
  for(const f of['stufe','rang'])assert.equal(k[f],P(id)[f],`${id}: ${f} wie die Liste`)}});

test('Serie M: Stellen aus der Liste von mu, Folge wie die Rechnung, ehrliche Einordnung, jede Bedingung mit Feldern und Gegenbeispiel',()=>{
 for(const id of IDS){const k=K[id],p=P(id);
  assert.ok(new Set([...k.geht,...k.gehtNicht].map(S=>S.aus)).size>=3,id+': Stellen aus mindestens drei Eröffnungen');
  for(const[art,nicht]of[['geht',false],['gehtNicht',true]])for(const S of k[art]){const q=p[art].find(x=>x.fen==S.fen);assert.ok(q,`${id} ${art}: ${S.fen} nicht in der Liste`);
   assert.equal(S.m,q.m);assert.equal(S.s,q.s);assert.deepEqual(S.folge,q.folge.slice(1,1+S.folge.length),`${q.id}: folge wie die Liste`);
   const w=q.rechnung.zugwert.cp;if(nicht){assert.equal(S.fehlt,q.fehlt);assert.equal(S.besser,q.besser);assert.ok(w<0,`${q.id}: ${w}`)}else assert.ok(w>=200,`${q.id}: ${w}`);
   assert.ok(!/Französisch/.test(S.aus)||S.s.startsWith('e4 e6 d4 d5'),S.s)}
  for(const b of k.bedingungen){assert.ok(b.f||b.a,`${id}: Bedingung ${b.k} ohne Felder`);assert.ok(k.gehtNicht.some(S=>S.fehlt==b.k)||/^Voraussetzung/.test(b.text),`${id}: Bedingung ${b.k} ohne Gegenbeispiel`)}}});

test('Serie M: Paar mit genau einem Unterschied als eigener Teil, erst der Zug im Kopf, dann die Widerlegung mit rotem Pfeil und Bilanz',()=>{
 for(const id of IDS){const k=K[id],p=P(id);
  const paare=k.gehtNicht.map(S=>{const n=p.gehtNicht.find(x=>x.fen==S.fen),j=k.geht.find(G=>p.geht.find(x=>x.fen==G.fen)?.paar==n.paar);return j&&{ja:j,nein:S}}).filter(Boolean);
  // ein Stein steht woanders (zwei Felder unterscheiden sich, derselbe Stein)
  const rein=paare.filter(({ja,nein})=>{const d=unterschied(ja.fen,nein.fen),A=brett(ja.fen),B=brett(nein.fen);return d.length==2&&d.map(q=>A[q]||B[q]).every((x,_,L)=>x==L[0])});
  assert.ok(rein.length>=1,id+': kein Paar mit genau einem Unterschied');
  const T=k.teile.find(T=>rein.some(r=>r.nein.fen==T.fen)&&!T.art&&!T.tiefer);assert.ok(T,id+': Teil ab dem Gegenbeispiel im Hauptfilm');
  const z=T.z.filter(Array.isArray),i=z.findIndex(x=>x[0].replace(/[!?]+/g,'').split(' ')[0]==k.gehtNicht.find(S=>S.fen==T.fen).m);assert.ok(i>=0,id+': gedachter Zug');
  assert.match(z[i+1][2].a||'',/r\b/,id+': Widerlegung mit rotem Pfeil');
  const bilanz=T.z.slice(T.z.indexOf(z[i+1])+1).find(x=>typeof x=='string');assert.match(bilanz,/Stockfish/);assert.match(bilanz,/Besser/)}});

test('Serie M: Fragen, Verteidiger, Prüfliste am Schluss, gemischte Übung, Schlusssatz, keine Zugschrift',()=>{
 for(const id of IDS){const k=K[id],B=Ku.bilder(k);
  const fr=B.filter(b=>b.frage);assert.ok(fr.length>=2);assert.ok(fr.every(b=>b.frage.karte));assert.equal(new Set(fr.map(b=>b.frage.q)).size,fr.length);
  assert.ok(fr.every(b=>!/^Was spielst du/.test(b.frage.q)));assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(Array.isArray)),id+': verlockender Fehler mit Widerlegung');
  // wie der Verteidiger das Muster vorher wegnimmt: ein Nebenteil, in dem die andere Seite zuerst zieht
  assert.ok(k.teile.some(T=>T.art=='abweichung'&&T.fen.split(' ')[1]!=k.seite),id+': Verteidiger');
  const L=k.teile.at(-1),pk=L.z.filter(Array.isArray);assert.equal(L.k,'Die Prüfliste');assert.ok(!L.tiefer&&!L.art);
  assert.ok(pk.length>=2&&pk.length<=4&&pk.every(x=>x[0]===''&&(x[2].a||x[2].f)),id+': höchstens vier Punkte mit Feldern');assert.equal(typeof L.z.at(-1),'string');
  let r=7;const X=Ku.mischung(k,undefined,()=>(r=(r*16807)%2147483647)/2147483647);
  assert.equal(X.length,k.geht.length+k.gehtNicht.length);for(let i=1;i<X.length;i++)assert.notEqual(X[i].aus,X[i-1].aus);
  assert.ok(X.filter(x=>!x.geht).every(x=>x.bedingung?.text));
  for(const t of Ku.texte(k,{sprueche}))assert.deepEqual(Ku.deutsch(t),[],t);
  for(const t of Ku.texte(k,{sprueche}))assert.doesNotMatch(t,/[a-h][1-8]–[a-h][1-8]/,t);
  assert.ok(!B.some(b=>/(deinen|deiner) Partien/.test(b.text||'')),'kein Personenbezug')}});

test('Serie M: Kurzfassung ohne Vertiefung, hochkant höchstens drei Minuten, endet mit dem Merkspruch',async()=>{
 const {execFileSync}=await import('node:child_process');
 for(const id of IDS){const k=K[id];assert.ok(k.kurzfassung.length&&k.kurzfassung.every(n=>k.teile[n-1]&&!k.teile[n-1].tiefer&&!k.teile[n-1].art));
  const r=JSON.parse(execFileSync(process.execPath,[new URL('../tools/kurs-film.mjs',import.meta.url).pathname,id,'--plan','--format','hoch'],{encoding:'utf8'}));
  assert.ok(r.sekunden<=180,`${id}: ${r.sekunden} s`);assert.equal(r.zeitleiste.at(-1).tafel,'merkspruch')}});

test('m-gabel: London-Paar d5/d6, Italienisch nennt den Springerfehler, Lxg5 statt h6, Damenschach ohne zweites Ziel',{skip:!K['m-gabel']},()=>{
 const k=K['m-gabel'],w=W['m-gabel'],B=Ku.bilder(k);
 const ja=k.geht.find(S=>S.aus=='e-london'),nein=k.gehtNicht.find(S=>S.fehlt=='sicherheit');assert.deepEqual(unterschied(ja.fen,nein.fen),['d5','d6']);
 // Läufer f4 deckt c7 nur mit dem Bauern auf d5
 const deckt=f=>{const b=brett(f);return b.f4=='wb'&&!b.e5&&!b.d6};assert.ok(deckt(ja.fen));assert.ok(!deckt(nein.fen));
 // Italienisch: Sg5 war ein Fehler (Lxg5 gewinnt eine Figur), der Kurs sagt es und zeigt Lxg5 als Verteidigung
 const I=k.teile.find(T=>T.fen==k.geht.find(S=>S.aus=='e-italienisch').fen);assert.ok(I.z.some(x=>typeof x=='string'&&/Fehler/.test(x)&&/g5/.test(x)));
 const V=k.teile.find(T=>T.art=='abweichung');assert.equal(V.z[0][0],'Bxg5');const nachV=B.find(b=>b.teil==k.teile.indexOf(V)&&b.zug).zug.after;
 assert.ok(Ku.wertVon(w,V.fen)<-300&&Ku.wertVon(w,nachV)<-300,'vor h6 steht Schwarz nach Lxg5 klar besser');
 // Damengambit d4: das Damenschach trifft den Springer nicht, die Dame schlägt ihn direkt; Text sagt nie „nur den König“
 const D=k.gehtNicht.find(S=>S.fehlt=='ziele'),c=new Chess(D.fen);c.move('Qa4+');assert.ok(!c.moves({verbose:true}).length||!new Chess(c.fen().replace(' b ',' w ')).moves({verbose:true}).some(m=>m.from=='a4'&&m.to=='d4'));
 assert.ok(new Chess(D.fen).moves().includes('Qxd4'));assert.ok(!JSON.stringify(k).includes('nur den König'));assert.match(D.warum,/nur Bauern/);assert.doesNotMatch(D.warum,/einem Ziel|bleibt bei/);
 // Marken der Bedingungen passen auf die Gegenbeispiele, auf denen „Geht das hier?“ sie zeigt (Pfeile dort immer grün): keine Pfeile, Felder mit Stein oder Sperre
 for(const S of k.gehtNicht){const bd=k.bedingungen.find(b=>b.k==S.fehlt),A=brett(S.fen);assert.ok(!bd.a,bd.k);assert.ok(bd.f.split(' ').some(q=>A[q]),bd.k)}
 // 1.d4 d5 2.c4 dxc4: angenommenes Damengambit, so heißt es auch in aus
 for(const S of[k.geht.find(S=>S.m=='Qa4+'),D]){assert.ok(S.s.startsWith('d4 d5 c4 dxc4'));assert.equal(S.aus,'Angenommenes Damengambit')}});
