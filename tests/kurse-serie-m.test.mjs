// KA.6: Serie Musterkurse. Jeder vorhandene Kurs der Liste wird gegen die Liste von mu geprüft (kurse/plan/muster.json):
// Stellen, Züge, Folgen und Einordnung wie die Rechnung der Liste; Paar „geht / geht nicht“ mit genau einem Unterschied, Prüfliste am Schluss,
// Verteidiger nimmt das Muster vorher weg, gemischte Übung, Merkspruch, Sprache ohne Zugschrift. Maßstab: m-griechisches-geschenk.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const LISTE=['m-gabel','m-grundreihe','m-zugzwang','m-f7-f2','m-ueberlastung','m-abzug','m-bauernhebel','m-zwischenzug','m-ablenkung','m-koenig-im-zentrum','m-freibauer','m-spiess','m-springervorposten','m-doppelschach','m-dauerschach','m-fesselung-e-linie','m-turm-siebte'];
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
  // Den Merkspruch schreibt der Integrator; fehlt er noch, ist genau dieser Hinweis erlaubt (Wunsch steht im Beiblatt unter wiring)
  const H=Ku.hinweise(k,{sprueche,stufen:{k:{}},kurse:{...K}}),offen=h=>!sprueche[id]&&h==`Merkspruch ${id} fehlt in kurse/merksprueche.json`;
  assert.ok(H.every(h=>/^in: Kurs e-[a-z-]+ gibt es nicht$/.test(h)||offen(h)),id+': '+H.join(' | '));
  assert.deepEqual(Ku.regeln(k,{plan:eroeff,linien}),[],id);
  assert.ok(k.in.length>=3&&k.in.every(i=>ids.includes(i)),id+': in nur mit Kennungen der Eröffnungsliste');
  assert.equal(k.art,'muster');assert.equal(k.merksatz,id);if(sprueche[id])assert.equal(sprueche[id].fuer,id);
  for(const f of['stufe','rang'])assert.equal(k[f],P(id)[f],`${id}: ${f} wie die Liste`)}});

test('Serie M: Stellen aus der Liste von mu, Folge wie die Rechnung, ehrliche Einordnung, jede Bedingung mit Feldern und Gegenbeispiel',()=>{
 for(const id of IDS){const k=K[id],p=P(id);
  assert.ok(new Set([...k.geht,...k.gehtNicht].map(S=>S.aus)).size>=3,id+': Stellen aus mindestens drei Eröffnungen');
  for(const[art,nicht]of[['geht',false],['gehtNicht',true]])for(const S of k[art]){const q=p[art].find(x=>x.fen==S.fen);assert.ok(q,`${id} ${art}: ${S.fen} nicht in der Liste`);
   assert.equal(S.m,q.m);assert.equal(S.s,q.s);assert.deepEqual(S.folge,q.folge.slice(1,1+S.folge.length),`${q.id}: folge wie die Liste`);
   // Werte der Liste aus Sicht von Weiß (Matt in n = ±(10000-10n)), hier aus Sicht der Seite am Zug
   const cp=v=>v.matt!=null?Math.sign(v.matt)*(1e4-10*Math.abs(v.matt)):v.cp,s=S.fen.split(' ')[1]=='w'?1:-1,w=s*cp(q.rechnung.zugwert);
   // besser: eine der Varianten der Liste, mindestens 150 Punkte über dem Zug (zugzwang-caro-kann-reserve: b4 544 ist dritte Variante hinter Kb7 545, Kd8 0)
   if(nicht){assert.equal(S.fehlt,q.fehlt);assert.equal(S.besser,q.besser);const v=q.rechnung.vorher.varianten.find(v=>v.folge[0]==q.besser);
    assert.ok(v,`${q.id}: ${q.besser} nicht unter den Varianten`);const b=s*cp(v.wert);assert.ok(w<200&&b-w>=150,`${q.id}: ${w} gegen ${b}`)}
   // Rettung (Bedingung notlage, m-dauerschach): Maßstab von mu, der Zug hält remis, und ohne Schach ist die Stellung verloren
   else if(p.bedingungen.some(b=>b.k=='notlage')){assert.ok(Math.abs(w)<=50,`${q.id}: Rettung ${w}`);
    const ruhig=q.rechnung.vorher.varianten.find(v=>{const c=new Chess(S.fen);c.move(v.folge[0]);return!c.inCheck()});assert.ok(ruhig&&s*cp(ruhig.wert)<=-200,`${q.id}: ohne Schach verloren`)}
   else assert.ok(w>=200,`${q.id}: ${w}`);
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
  assert.ok(r.sekunden<=180,`${id}: ${r.sekunden} s`);if(sprueche[id])assert.equal(r.zeitleiste.at(-1).tafel,'merkspruch')}});

test('m-gabel: London-Paar d5/d6, Italienisch nennt den Springerfehler, Lxg5 statt h6, Damenschach ohne zweites Ziel',{skip:!K['m-gabel']},()=>{
 const k=K['m-gabel'],w=W['m-gabel'],B=Ku.bilder(k);
 const ja=k.geht.find(S=>S.m=='Nc7+'),nein=k.gehtNicht.find(S=>S.fehlt=='sicherheit');assert.deepEqual(unterschied(ja.fen,nein.fen),['d5','d6']);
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

test('m-grundreihe: Paare Dame a8/b6 und Bauer g2/g3, zweite Reihe, Verteidiger tauscht, Luftloch zu spät',{skip:!K['m-grundreihe']},()=>{
 const k=K['m-grundreihe'],w=W['m-grundreihe'],G=f=>k.geht.find(S=>S.fen==f),N=x=>k.gehtNicht.find(S=>S.fehlt==x);
 // Slawisch: nur die Dame steht anders, von a8 deckt sie c8
 const za=N('zugang'),ja=k.geht.find(S=>S.aus==za.aus);assert.deepEqual(unterschied(ja.fen,za.fen),['a8','b6']);
 const deckt=(f,von,nach)=>new Chess(f.replace(/ [wb] /,' b ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach);
 const c=new Chess(za.fen);c.move('Rxc8+');assert.ok(c.moves().includes('Qxc8'));assert.ok(!deckt(ja.fen,'b6','c8'));
 // Drache: nur der Bauer g2/g3; mit g3 beherrscht der Turm c2 f2, g2 und h2, mit g2 kommt der König nach h2
 const lu=N('luft'),zw=k.geht.find(S=>unterschied(S.fen,lu.fen).length==2);assert.deepEqual(unterschied(zw.fen,lu.fen),['g2','g3']);
 const turm=f=>new Chess(f).moves({verbose:true}).filter(m=>m.from=='c2').map(m=>m.to);
 assert.ok(['f2','g2','h2'].every(q=>turm(zw.fen).includes(q)));assert.ok(!turm(lu.fen).includes('h2'));
 const d=new Chess(lu.fen);for(const m of['Qd1+','Rxd1','Rxd1+'])d.move(m);assert.ok(d.moves().includes('Kh2'));
 const e=new Chess(zw.fen);for(const m of['Qd1+','Rxd1','Rxd1#'])e.move(m);assert.ok(e.isCheckmate());
 // Verteidiger: Schwarz tauscht vor dem Springerzug die Türme, danach etwa ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung');assert.equal(V.z[0][0],'Rxc1+');const v=new Chess(V.fen);v.move('Rxc1+');assert.ok(Math.abs(Ku.wertVon(w,v.fen()))<100);
 // Luftloch zu spät: nach h3 deckt die Dame d8 die Grundreihe, Weiß hat das Matt aus der Hand gegeben
 const Q=Ku.bilder(k).find(b=>b.frage?.w?.h3);const h=new Chess(Q.fen);h.move('h3');assert.ok(Ku.wertVon(w,h.fen())<300);h.move('Qd8');assert.ok(!h.moves().some(m=>/#/.test(m)));
 assert.ok(G(ja.fen)&&G(zw.fen))});

test('m-zugzwang: Aussetzen hielte (Tablebase der Liste), Paare König e8/f7 und Bauer a5/a6, Gegenzug mit dem Wartezug, Verteidiger zählt die Züge',{skip:!K['m-zugzwang']},()=>{
 const k=K['m-zugzwang'],w=W['m-zugzwang'],p=P('m-zugzwang');
 // jede Stelle, wo es geht: nach dem Zug verliert Schwarz mit jedem Zug, mit gedachtem Aussetzen wäre es remis
 for(const S of k.geht){const q=p.geht.find(x=>x.fen==S.fen),t=q.rechnung.tablebase;assert.equal(t.nullzug.tb,'draw',q.id);assert.equal(t.zug.tb,'loss',q.id);
  assert.ok(t.zug.zuege.every(z=>z.tb=='win'),q.id+': jeder Zug von Schwarz verliert');assert.equal(t.vorher.zuege.find(z=>z.san==S.m).tb,'loss',q.id)}
 // gehtNicht: Schwarz hat nach dem Zug einen Zug, der hält (vollständig: Königszug, tempo: Bauernzug)
 for(const S of k.gehtNicht){const q=p.gehtNicht.find(x=>x.fen==S.fen),t=q.rechnung.tablebase.zug;assert.equal(t.tb,'draw',q.id);const halt=t.zuege.filter(z=>z.tb=='draw').map(z=>z.san);
  assert.deepEqual(halt,S.folge,q.id);assert.equal(/^[a-h]/.test(halt[0]),S.fehlt=='tempo',q.id)}
 const N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=a=>k.geht.find(S=>S.aus==a);
 assert.deepEqual(unterschied(G('e-slawisch').fen,N('vollstaendig').fen),['e8','f7']);assert.deepEqual(unterschied(G('e-caro-kann').fen,N('tempo').fen),['a5','a6']);
 // in der Caro-Kann-Stellung kann kein schwarzer Bauer ziehen, in der Gegenstellung schon
 const bauer=f=>new Chess(f.replace(' w ',' b ')).moves({verbose:true}).some(m=>m.piece=='p');assert.ok(!bauer(G('e-caro-kann').fen));assert.ok(bauer(N('tempo').fen));
 // Verteidiger: dasselbe Bild (König e5 gegen e7) ist mit Schwarz am Zug verloren, mit Weiß am Zug remis
 const V=k.teile.find(T=>T.art=='abweichung'),c=new Chess(V.fen);for(const z of V.z)for(const m of z[0].split(' '))c.move(m);
 assert.equal(c.fen().split(' ')[0],'8/4k3/8/4K3/6P1/8/8/8');assert.equal(c.turn(),'w');assert.ok(Math.abs(Ku.wertVon(w,c.fen()))<100);
 assert.ok(Ku.wertVon(w,c.fen().replace(' w ',' b '))==null||Ku.wertVon(w,c.fen().replace(' w ',' b '))>=200);
 // Fragen: jeder Gewinnzug der Liste ist m oder ok, nie ein Fehlzug
 for(const b of Ku.bilder(k).filter(b=>b.frage)){const F=b.frage,q=[...p.geht,...p.gehtNicht].find(x=>x.fen==b.fen);if(!q)continue;
  const gew=q.rechnung.tablebase.vorher.zuege.filter(z=>z.tb=='loss').map(z=>z.san);assert.deepEqual([F.m.replace(/[!?]+/g,''),...Object.keys(F.ok||{})].sort(),gew.sort(),F.q);
  assert.ok(Object.keys(F.w||{}).every(m=>!gew.includes(m)),F.q)}});

test('m-f7-f2: Paare Springer f6/h6 und Läufer c4/b5, Légal endet matt, Verteidiger sperrt mit d5 die Linie nach f7',{skip:!K['m-f7-f2']},()=>{
 const k=K['m-f7-f2'],w=W['m-f7-f2'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=m=>k.geht.find(S=>S.m==m);
 const greift=(f,von,nach)=>new Chess(f.replace(/ [wb] /,' '+brett(f)[von][0]+' ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach);
 // deckung: nur der Springer steht anders; von h6 deckt er f7, von f6 nicht
 const de=N('deckung'),ja=G('Qxf7#');assert.deepEqual(unterschied(ja.fen,de.fen),['f6','h6']);
 const f7=f=>{const c=new Chess(f.replace(/ [wb] /,' w '));c.remove('f7');c.put({type:'q',color:'w'},'f7');return c.fen().replace(' w ',' b ')};
 assert.ok(greift(f7(de.fen),'h6','f7'));assert.ok(!greift(f7(ja.fen),'f6','f7'));
 const a=new Chess(de.fen);a.move('Qxf7+');assert.ok(a.moves().includes('Nxf7'));const b=new Chess(ja.fen);b.move('Qxf7#');assert.ok(b.isCheckmate());
 // angreifer: nur der Läufer steht anders; von c4 deckt er f7, von b5 nicht, dort schlägt der König zurück
 const an=N('angreifer'),zw=G('Nxf7');assert.deepEqual(unterschied(zw.fen,an.fen),['b5','c4']);
 assert.ok(greift(zw.fen,'c4','f7'));assert.ok(!greift(an.fen,'b5','f7'));
 const c=new Chess(an.fen);c.move('Nxf7');assert.ok(c.moves().includes('Kxf7'));const d=new Chess(zw.fen);d.move('Nxf7');assert.ok(!d.moves().includes('Kxf7'));
 // Légal: nach dem Läuferschach hat der König nur e7, dann matt
 const e=new Chess(G('Bxf7+').fen);e.move('Bxf7+');assert.deepEqual(e.moves(),['Ke7']);e.move('Ke7');e.move('Nd5#');assert.ok(e.isCheckmate());
 // Verteidiger: d5 vor h6 sperrt die Diagonale c4–f7, Stellung etwa ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung');assert.equal(V.z[0][0],'d5');const v=new Chess(V.fen);v.move('d5');
 assert.ok(!v.moves({verbose:true}).some(m=>m.from=='c4'&&['e6','f7'].includes(m.to)));assert.ok(Math.abs(Ku.wertVon(w,v.fen()))<100);
 const z=new Chess();for(const m of zw.s.split(' ').slice(0,7))z.move(m);assert.equal(z.fen(),V.fen,'Abweichung eine Stelle vor h6');
 // Bilanzen mit dem richtigen Vorzeichen: vor dem Fehlschlag kein Verlust für Weiß über einen Bauern, danach Figur oder Dame weg
 for(const S of k.gehtNicht){const x=new Chess(S.fen);x.move(S.m);x.move(S.folge[0]);assert.ok(Ku.wertVon(w,S.fen)>-100&&Ku.wertVon(w,x.fen())<-400,S.m)}});

test('m-ueberlastung: Paare Springer e5/f4 und Turm f1/f5, Bauer d5 mit zwei Aufgaben, Matt auf c8, Zwischenschach, Verteidiger zieht den Turm zurück',{skip:!K['m-ueberlastung']},()=>{
 const k=K['m-ueberlastung'],w=W['m-ueberlastung'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=m=>k.geht.find(S=>S.m==m);
 const greift=(f,von,nach)=>new Chess(f.replace(/ [wb] /,' '+brett(f)[von][0]+' ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach);
 const nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c};
 // aufgaben: nur der Springer steht anders; von e5 greift er den Turm c4 an, von f4 nicht; der Bauer d5 deckt c4 und e4
 const ja=G('Rxe4'),au=N('aufgaben');assert.deepEqual(unterschied(ja.fen,au.fen),['e5','f4']);
 assert.ok(greift(ja.fen,'e5','c4'));assert.ok(!greift(au.fen,'f4','c4'));
 const d5=f=>{const c=new Chess(f.replace(' w ',' b '));return['c4','e4'].every(q=>{const x=new Chess(c.fen());x.remove(q);x.put({type:'n',color:'w'},q);return x.moves({verbose:true}).some(m=>m.from=='d5'&&m.to==q)})};
 assert.ok(d5(ja.fen));assert.ok(greift(ja.fen,'e3','e4'));
 // Slawisch: nimmt der Turm a8 den Läufer, ist der Turm auf c8 ungedeckt und es ist matt
 const sl=G('Bxa5'),m=nach(sl.fen,['Bxa5','Rxa5','Rxc8+']);assert.ok(m.isCheckmate());
 // reihenfolge: nur der weiße Turm steht anders; von f5 schlägt er nach dem Turmtausch zuerst e5 mit Schach
 const ca=G('Rxa5'),re=N('reihenfolge');assert.deepEqual(unterschied(ca.fen,re.fen),['f1','f5']);
 const z=nach(re.fen,['Rxa5','Rxe5+']);assert.ok(z.inCheck());assert.ok(!nach(ca.fen,['Rxa5']).moves().some(x=>x.startsWith('Rxe5')));
 // Verteidiger: eine Stelle vor dem Turmzug nach d8 geht der Turm von c4 nach c7 zurück, danach etwa ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung'),s=new Chess();for(const x of ja.s.split(' ').slice(0,-1))s.move(x);assert.equal(s.fen(),V.fen);
 assert.equal(V.z[0][0],'R4c7');assert.ok(Math.abs(Ku.wertVon(w,nach(V.fen,['R4c7']).fen()))<100);
 // Bilanzen: London vorher ausgeglichen, nach dem Schlag Weiß über vier Bauern zurück; Caro vorher Schwarz klar besser, nach dem Zwischenschach ausgeglichen
 assert.ok(Math.abs(Ku.wertVon(w,au.fen))<100&&Ku.wertVon(w,nach(au.fen,['Rxe4','dxe4']).fen())<-400);
 assert.ok(Ku.wertVon(w,re.fen)<-500&&Math.abs(Ku.wertVon(w,nach(re.fen,['Rxa5',...re.folge]).fen()))<100);
 // ok in der London-Frage: auch der Springerschlag auf c4 gewinnt etwa gleich viel
 const F=Ku.bilder(k).find(b=>b.frage?.m=='Rxe4').frage;assert.ok(F.ok.Nxc4);assert.ok(Ku.wertVon(w,nach(ja.fen,['Nxc4']).fen())>600)});

test('m-abzug: Paare Bauer e4/e3 und Läufer e3/g5, Linie frei nach dem Abzug, abziehender Stein gedeckt, Fehlzüge Nh4 und Rochade, London gegen dich, Verteidiger lässt den Springer auf f6',{skip:!K['m-abzug']},()=>{
 const k=K['m-abzug'],w=W['m-abzug'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=m=>k.geht.find(S=>S.m==m);
 const nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},kann=(f,von,nach)=>new Chess(f.replace(/ [wb] /,' '+brett(f)[von][0]+' ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach);
 // tempo: nur der Bauer steht anders; mit e4 deckt der Läufer c1 den Springer auf g5, mit e3 nicht
 const it=G('Ng5'),te=N('tempo');assert.deepEqual(unterschied(it.fen,te.fen),['e3','e4']);
 const a=nach(it.fen,['Ng5']);assert.ok(kann(a.fen(),'d1','h5'),'Dame greift h5 an');assert.ok(!kann(it.fen,'d1','h5'),'vorher verdeckt');
 assert.ok(nach(it.fen,['Ng5','Qxg5']).moves().includes('Bxg5'));assert.ok(!nach(te.fen,['Ng5','Qxg5']).moves().includes('Bxg5'));
 assert.ok(nach(it.fen,['Ng5','g6','Bxf7+']).moves().join()=='Ke7');
 // Fehlzug Nh4: auch Abzug, aber die Dame schlägt den Springer und deckt h5
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F[0].w.Nh4[1],'Qxh4');const h=nach(it.fen,['Nh4','Qxh4']);assert.ok(Ku.wertVon(w,nach(it.fen,['Nh4']).fen())<-300);
 assert.ok(nach(h.fen(),['Qxh5']).moves().includes('Qxh5'),'Dame h4 deckt h5');
 // linie: nur der Läufer steht anders; von e3 trifft er nach dem Schlag auf f5 den Läufer c5, von g5 nicht, und vorher verdeckt der Springer die Linie
 const ca=G('Nxf5'),li=N('linie');assert.deepEqual(unterschied(ca.fen,li.fen),['e3','g5']);
 assert.ok(!kann(ca.fen,'e3','c5'));assert.ok(kann(nach(ca.fen,['Nxf5']).fen(),'e3','c5'));assert.ok(!kann(nach(li.fen,['Nxf5']).fen(),'g5','c5'));
 assert.ok(Ku.wertVon(w,nach(ca.fen,['Bb5+']).fen())>400,'ok Bb5+');assert.equal(F[1].w['O-O'][1],'Bxd4');assert.ok(Math.abs(Ku.wertVon(w,nach(ca.fen,['O-O']).fen()))<100);
 // London: Schwarz zieht ab, der Läufer auf d3 ist danach ungedeckt
 const lo=G('Nxd2');assert.ok(!kann(lo.fen,'f5','d3'));const l=nach(lo.fen,['Nxd2','Nxd2']);assert.ok(l.moves().includes('Bxd3'));
 l.move('Bxd3');assert.ok(!l.moves({verbose:true}).some(m=>m.to=='d3'),'niemand deckt d3');
 // Verteidiger: eine Stelle vor Sh5 entwickelt Schwarz den Läufer nach e7, etwa ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung'),s=new Chess();for(const x of it.s.split(' ').slice(0,-1))s.move(x);assert.equal(s.fen(),V.fen);
 assert.equal(V.z[0][0],'Be7');assert.ok(Math.abs(Ku.wertVon(w,nach(V.fen,['Be7']).fen()))<100);
 // Bilanzen: e3 vorher leicht besser, nach dem Damenschlag eine Figur zurück; g5 vorher Gewinn, nach dem Damenschlag schlechter
 assert.ok(Ku.wertVon(w,te.fen)>0&&Ku.wertVon(w,te.fen)<150&&Ku.wertVon(w,nach(te.fen,['Ng5','Qxg5']).fen())<-400);
 assert.ok(Ku.wertVon(w,li.fen)>600&&Ku.wertVon(w,nach(li.fen,['Nxf5','Qxg5']).fen())<-100)});

test('m-bauernhebel: Paare Läufer e3/h6 und Springer f6/h6, Diagonale nach c5 erst nach dem Schlag offen, d5 gedeckt, Spanisch gegen dich, zu früher Hebel in Slawisch, Verteidiger entwickelt den Springer',{skip:!K['m-bauernhebel']},()=>{
 const k=K['m-bauernhebel'],w=W['m-bauernhebel'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=m=>k.geht.find(S=>S.m==m);
 const nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},kann=(f,von,nach)=>new Chess(f.replace(/ [wb] /,' '+brett(f)[von][0]+' ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach);
 const mitW=(f,q)=>{const c=new Chess(f.replace(/ [wb] /,' w '));c.remove(q);c.put({type:'n',color:'w'},q);return c.fen()};
 // oeffnung: nur der Läufer steht anders; von e3 sieht er nach dem Schlag bis c5, vorher verdeckt d4; von h6 nicht, dort schlägt g7
 const ca=G('dxc5'),oe=N('oeffnung');assert.deepEqual(unterschied(ca.fen,oe.fen),['e3','h6']);
 assert.ok(!kann(ca.fen,'e3','c5'),'vorher verdeckt d4 die Diagonale');
 const c5=nach(ca.fen,['dxc5']);assert.ok(kann(c5.fen().replace(' b ',' w '),'e3','d4'));assert.ok(c5.moves().includes('Nxc5'));
 const x=nach(ca.fen,['dxc5','Nxc5']);assert.ok(x.moves().includes('Bxc5'),'Läufer schlägt zurück');assert.ok(!kann(c5.fen(),'f8','c5'),'Läufer f8 steht hinter dem Springer');
 assert.ok(nach(oe.fen,['dxc5']).moves().includes('gxh6'));const y=nach(oe.fen,['dxc5','Nxc5']);assert.ok(!y.moves().some(m=>m.endsWith('xc5')),'auf h6 deckt niemand c5');
 // ruecknahme: nur der Springer steht anders; von f6 deckt er d5, von h6 nicht
 const sp=k.geht.find(S=>S.aus=='e-spanisch'),ru=N('ruecknahme');assert.deepEqual(unterschied(sp.fen,ru.fen),['f6','h6']);
 assert.ok(kann(mitW(sp.fen,'d5').replace(' w ',' b '),'f6','d5'));assert.ok(!kann(mitW(ru.fen,'d5').replace(' w ',' b '),'h6','d5'));
 assert.ok(nach(sp.fen,['d5','exd5']).moves().includes('Bxg4'));assert.ok(nach(ru.fen,['d5']).moves().includes('Bxd5'));
 // die Dame deckt d5 in beiden Stellungen, doch nach dem Läuferschlag nähme der Bauer e4 sie
 for(const f of[sp.fen,ru.fen])assert.ok(kann(mitW(nach(f,['d5']).fen(),'d5').replace(' w ',' b '),'d8','d5'));assert.ok(nach(ru.fen,['d5','Bxd5','Qxd5']).moves().includes('exd5'));
 assert.ok(!kann(sp.fen,'c8','g4'),'vor dem Hebel verdeckt d7 die Diagonale');const pin=nach(sp.fen,['d5','exd5','Bxg4']);assert.ok(kann(pin.fen().replace(' w ',' b '),'g4','f3'));
 // Slawisch: nach dem Schlag auf e5 greift der Bauer f6 an; nach Ne4 Qxd5 hängt der Springer, vorher deckten Springer und Dame d5
 const sl=G('dxe5');assert.ok(kann(nach(sl.fen,['dxe5']).fen().replace(' b ',' w '),'e5','f6'));
 const q=nach(sl.fen,['dxe5','Ne4','Qxd5']);assert.ok(kann(q.fen().replace(' b ',' w '),'d5','e4'));assert.ok(!kann(q.fen(),'d8','e4')&&!q.moves({verbose:true}).some(m=>m.to=='e4'&&m.from!='e4'));
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F[0].w.c3[1],'c4');assert.equal(F[1].w.Nxe5[1],'Nc6');
 assert.ok(Ku.wertVon(w,nach(ca.fen,['c3']).fen())<200&&Ku.wertVon(w,nach(sl.fen,['Nxe5']).fen())<200,'Fehlzüge kosten über zwei Bauern');
 // Verteidiger: eine Stelle vor e5 entwickelt Schwarz den Springer nach c6, etwa ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung'),s=new Chess();for(const m of sl.s.split(' ').slice(0,-1))s.move(m);assert.equal(s.fen(),V.fen);
 assert.equal(V.z[0][0],'Nc6');assert.ok(Math.abs(Ku.wertVon(w,nach(V.fen,['Nc6']).fen()))<100);
 // Bilanzen: Spanisch mit h6 vorher Schwarz über drei Bauern besser, nach dem Läuferschlag ausgeglichen; Hauptstellungen klar besser
 assert.ok(Ku.wertVon(w,ru.fen)<-300&&Math.abs(Ku.wertVon(w,nach(ru.fen,['d5','Bxd5']).fen()))<100);
 assert.ok(Ku.wertVon(w,nach(ca.fen,['dxc5','a6','c3']).fen())>300&&Ku.wertVon(w,pin.fen())<-300&&Ku.wertVon(w,q.fen())>300)});

test('m-zwischenzug: Paare König g8/e7 und Läufer d2/e3, nur Nf8 nach dem Schach, Matt auf d1 ohne Schach, Läufer d4 deckt c5, Dame vor dem Läuferschlag, Verteidiger tauscht die Türme',{skip:!K['m-zwischenzug']},()=>{
 const k=K['m-zwischenzug'],w=W['m-zwischenzug'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=m=>k.geht.find(S=>S.m==m);
 const nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},kann=(f,von,nach)=>new Chess(f.replace(/ [wb] /,' '+brett(f)[von][0]+' ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach);
 // deckt: stünde auf q ein gegnerischer Springer, könnte der Stein auf von ihn schlagen
 const deckt=(f,von,q)=>{const x=brett(f)[von][0],c=new Chess(f.replace(/ [wb] /,' '+x+' ').replace(/ [KQkq-]+ [a-h1-8-]+ /,' - - '));c.remove(q);c.put({type:'n',color:x=='w'?'b':'w'},q);return new Chess(c.fen()).moves({verbose:true}).some(m=>m.from==von&&m.to==q)};
 // tempo: nur der König steht anders; mit g8 ist der Turmschlag Schach und Nf8 der einzige Zug, mit e7 setzt die Dame auf d1 matt
 const sl=G('Rxc8+'),te=N('tempo');assert.deepEqual(unterschied(sl.fen,te.fen),['e7','g8']);
 assert.deepEqual(nach(sl.fen,['Rxc8+']).moves(),['Nf8']);assert.ok(nach(sl.fen,['Rxc8+','Nf8']).moves().includes('Qxb3'));
 const t=nach(te.fen,['Rxc8']);assert.ok(!t.inCheck());t.move('Qd1#');assert.ok(t.isCheckmate());
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F[0].w.Qxb3[1],'Rxc1+ Qd1 Rxd1#');assert.ok(nach(sl.fen,['Qxb3','Rxc1+','Qd1','Rxd1#']).isCheckmate());
 assert.ok(Ku.wertVon(w,nach(sl.fen,['axb3']).fen())>500&&Ku.wertVon(w,nach(sl.fen,['axb3']).fen())<Ku.wertVon(w,nach(sl.fen,['Rxc8+']).fen()),'axb3 gewinnt, aber weniger');
 // rueckkehr: nur der Läufer steht anders; mit d2 nimmt der Springer f3 zurück und kein Bauer schlägt mehr auf c5, mit e3 deckt der Läufer von d4 den Turm
 const cv=G('Nxd4+'),ru=N('rueckkehr');assert.deepEqual(unterschied(cv.fen,ru.fen),['d2','e3']);
 assert.ok(!kann(cv.fen,'d2','d4'));const c=nach(cv.fen,['Nxd4+','Nxd4']);assert.ok(c.moves().includes('Nxc5'));assert.ok(!brett(c.fen()).d4?.startsWith('wp'));
 assert.ok(nach(cv.fen,['Nxd4+','Nxd4','Nxc5']).moves().includes('Nxc5'));
 const r=nach(ru.fen,['Nxd4+','Bxd4']);assert.ok(deckt(r.fen(),'d4','c5'),'Läufer d4 deckt c5');
 for(const f of[cv.fen,ru.fen])assert.ok(deckt(f,'d4','c5'),'sonst schlägt der Bauer zurück');
 // Caro-Kann: Schwarz nimmt erst die Dame mit Schach; eine Stelle vorher sperrt der Läufer e3 die Linie, die Dame zieht zuerst
 const ck=G('Rxe2+');assert.ok(nach(ck.fen,['Rxe2+']).inCheck());
 const T=k.teile.find(T=>T.k=='Vor dem Schlag die Dame'),s=new Chess();for(const m of ck.s.split(' ').slice(0,-1))s.move(m);assert.equal(s.fen(),T.fen);
 assert.ok(!kann(T.fen.replace(' w ',' b '),'e4','e2'),'Läufer e3 sperrt');assert.ok(nach(T.fen,['Bxf4']).moves().includes('Rxe2+'));
 assert.equal(F[1].m,'Qf3');assert.equal(F[1].w.Bxf4[1],'Rxe2+ Kxe2 Bxf4');assert.ok(Ku.wertVon(w,nach(T.fen,['Bxf4']).fen())<-500&&Ku.wertVon(w,nach(T.fen,['Qf3']).fen())>-100);
 // Verteidiger: eine Stelle vor dem Damenschlag tauscht Schwarz die Türme, etwa ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung'),v=new Chess();for(const m of sl.s.split(' ').slice(0,-1))v.move(m);assert.equal(v.fen(),V.fen);
 assert.equal(V.z[0][0],'Rxc1+');assert.ok(Math.abs(Ku.wertVon(w,nach(V.fen,['Rxc1+']).fen()))<100);
 // Bilanzen: Turmschlag vorher sofortiger Rückschlag, sonst klarer Gewinn; Caro: sofortiger Rückschlag höchstens leicht besser für Schwarz
 assert.ok(Ku.wertVon(w,te.fen)>600&&Ku.wertVon(w,ru.fen)<-50&&Ku.wertVon(w,ru.fen)>-200&&Ku.wertVon(w,r.fen())>300);
 assert.ok(Ku.wertVon(w,nach(cv.fen,['Nxd4+','Nxd4','Nxc5','Nxc5','Bxc5']).fen())<-300)});

test('m-ablenkung: Paare Springer h6/e3 und Springer b8/e7, nur der Turm nimmt die Dame, ersticktes Matt auf f7, König oder Springer nimmt im Gegenbeispiel, Verteidiger schlägt h6',{skip:!K['m-ablenkung']},()=>{
 const k=K['m-ablenkung'],w=W['m-ablenkung'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c};
 // jede geht-Stellung: nach dem Damenschach nur der Turmschlag, dann Matt auf f7; der Springer sofort nach f7 scheitert am Turm
 for(const S of k.geht){assert.equal(S.m,'Qg8+');assert.deepEqual(nach(S.fen,['Qg8+']).moves(),['Rxg8']);assert.ok(nach(S.fen,['Qg8+','Rxg8','Nf7#']).isCheckmate());
  assert.ok(nach(S.fen,['Nf7+']).moves().includes('Rxf7'))}
 const it=k.geht[0],ze=N('zwang'),er=N('ersatz');
 // zwang: nur der weiße Springer steht anders; von e3 deckt er g8 nicht und erreicht f7 nicht
 assert.deepEqual(unterschied(it.fen,ze.fen),['e3','h6']);assert.ok(nach(ze.fen,['Qg8+']).moves().includes('Kxg8'));
 assert.ok(!new Chess(ze.fen).moves({verbose:true}).some(m=>m.from=='e3'&&m.to=='f7'));
 // ersatz: nur ein schwarzer Springer steht anders; er nimmt die Dame, der Turm bleibt auf f8 und f7 bleibt gedeckt
 assert.deepEqual(unterschied(it.fen,er.fen),['b8','e7']);const e=nach(er.fen,['Qg8+','Nxg8']);assert.equal(brett(e.fen()).f8,'br');
 e.move('Nf7+');assert.ok(!e.isCheckmate()&&e.moves().includes('Rxf7'));
 // Zeichen nach kurs-pruef: Springer e3 verschenkt den Ausgleich (??), mit Springer e7 war Weiß schon klar schlechter (?)
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==ze.fen)),'Qg8+??');assert.equal(zug(k.teile.find(T=>T.fen==er.fen)),'Qg8+?');
 assert.ok(Ku.wertVon(w,ze.fen)>-100&&Ku.wertVon(w,nach(ze.fen,['Qg8+','Kxg8']).fen())<-500);
 assert.ok(Ku.wertVon(w,er.fen)<-300&&Ku.wertVon(w,nach(er.fen,['Qg8+','Nxg8']).fen())<Ku.wertVon(w,er.fen)-300);
 // Fragen: Italienisch und Caro-Kann, verlockender Fehler der Springer sofort nach f7
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,2);assert.ok(F.every(f=>f.m=='Qg8+'&&Array.isArray(f.w['Nf7+'])));
 assert.equal(F[0].w['Nf7+'][1],'Rxf7 Qxf7');nach(it.fen,['Nf7+','Rxf7','Qxf7']);nach(k.geht[2].fen,['Nf7+',...F[1].w['Nf7+'][1].split(' ')]);
 assert.ok(nach(it.fen,['Qxc4']).moves().includes('gxh6'));
 // Verteidiger: eine Stelle vor dem Läuferzug nach d3 schlägt Schwarz den Springer h6, danach kein Matt mehr und Schwarz klar besser
 const V=k.teile.find(T=>T.art=='abweichung'),cv=k.geht[2],v=new Chess();for(const m of cv.s.split(' ').slice(0,-1))v.move(m);assert.equal(v.fen(),V.fen);
 assert.equal(V.z[0][0],'gxh6');const g=nach(V.fen,['gxh6']);assert.ok(!brett(g.fen()).h6?.startsWith('w'));assert.ok(Ku.wertVon(w,g.fen())<-300);
 assert.ok(/stärkere/.test(V.z[0][1]),'ehrlich: Stockfish findet Stärkeres');
 assert.equal(k.geht[1].aus,'London-System mit Springer f6 und d5')});

test('m-koenig-im-zentrum: Paare Turm d1/e2 und Bauer g5/g6, Doppelschach setzt in beiden Fluchten matt, Spanisch gegen dich, Verteidiger tauscht die Damen',{skip:!K['m-koenig-im-zentrum']},()=>{
 const k=K['m-koenig-im-zentrum'],w=W['m-koenig-im-zentrum'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c};
 const ca=k.geht.find(S=>S.aus=='e-caro-kann'),ho=k.geht.find(S=>S.m=='Qh5#'),op=N('opfer'),li=N('linien');
 // Caro-Kann: der König muss die Dame nehmen (der Läufer d2 sperrt den Turm), das Doppelschach setzt nach e8 und nach c7 matt
 assert.deepEqual(nach(ca.fen,['Qd8+']).moves(),['Kxd8']);assert.deepEqual(nach(ca.fen,['Qd8+','Kxd8','Bg5+']).moves().sort(),['Kc7','Ke8']);
 assert.ok(nach(ca.fen,['Qd8+','Kxd8','Bg5+','Ke8','Rd8#']).isCheckmate()&&nach(ca.fen,['Qd8+','Kxd8','Bg5+','Kc7','Bd8#']).isCheckmate());
 // opfer: nur der Turm steht anders; von e2 aus kein Doppelschach, die Dame ist weg, besser nimmt der Turm den Springer
 assert.deepEqual(unterschied(ca.fen,op.fen),['d1','e2']);assert.ok(nach(op.fen,['Qd8+','Kxd8','Bg5+']).moves().length>2);
 assert.ok(Ku.wertVon(w,op.fen)>300&&Ku.wertVon(w,nach(op.fen,['Qd8+','Kxd8']).fen())<-500);
 // Fehlzug der Frage: die Dame nimmt auf e4, die schwarze Dame deckt
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,3);assert.equal(F[0].w.Qxe4[1],'Qxe4');assert.ok(Ku.wertVon(w,nach(ca.fen,['Qxe4']).fen())<-500);
 // linien: nur der g-Bauer steht anders; mit g5 Matt, mit g6 schlägt er die Dame
 assert.deepEqual(unterschied(ho.fen,li.fen),['g5','g6']);assert.ok(nach(ho.fen,['Qh5#']).isCheckmate());
 const g=nach(li.fen,['Qh5']);assert.ok(!g.inCheck()&&g.moves().includes('gxh5'));assert.ok(Ku.wertVon(w,nach(li.fen,['Qh5','gxh5']).fen())<-500);
 // ehrlich: Bxg5 statt Matt bleibt klar besser, aber ohne Matt
 assert.ok(Ku.wertVon(w,nach(ho.fen,['Bxg5']).fen())>300);assert.ok(!nach(ho.fen,['Bxg5','Bg7']).moves().some(m=>/#/.test(m)));
 // Spanisch: der eigene König auf e1; Nxf7 verliert den Springer über das Schach auf e4, Nf3 hält etwa ausgeglichen
 const sp=k.geht.find(S=>S.aus=='e-spanisch'),T=k.teile.find(T=>T.k=='Auch dein König steht in der Mitte'),s=new Chess();for(const m of sp.s.split(' ').slice(0,-1))s.move(m);
 assert.equal(s.fen(),T.fen);assert.equal(F[2].m,'Nf3');assert.ok(nach(T.fen,['Nxf7']).fen()==sp.fen);assert.ok(nach(T.fen,['Nxf7','Qxe4+']).inCheck());
 const L=['Nxf7',...F[2].w.Nxf7[1].split(' ')];nach(T.fen,L);assert.equal(brett(nach(T.fen,L).fen()).f7,'bk');assert.ok(Ku.wertVon(w,nach(T.fen,['Nxf7']).fen())<-500);assert.ok(Math.abs(Ku.wertVon(w,nach(T.fen,['Nf3']).fen()))<100);
 // Verteidiger: eine Stelle vor dem Springerzug nach e4 bietet Schwarz den Damentausch an und bleibt klar auf Gewinn
 const V=k.teile.find(T=>T.art=='abweichung'),v=new Chess();for(const m of ca.s.split(' ').slice(0,-1))v.move(m);assert.equal(v.fen(),V.fen);
 assert.equal(V.z[0][0],'Qd5');const d=nach(V.fen,['Qd5']);assert.ok(d.moves().includes('Qxd5'));assert.ok(Ku.wertVon(w,d.fen())<-300);
 // Zeichen nach kurs-pruef: beide Gegenbeispiele verschenken eine Gewinnstellung (??)
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==op.fen)),'Qd8+??');assert.equal(zug(k.teile.find(T=>T.fen==li.fen)),'Qh5??');
 assert.ok(!k.in.includes('Holländisch: Staunton-Gambit'))});

test('m-freibauer: Paare Bauer h5/h6 und König g2/f2, Vorbeizug nach g5, König deckt h1, Slawisch mit Kd6 nur remis, Verteidiger geht nach f7',{skip:!K['m-freibauer']},()=>{
 const k=K['m-freibauer'],w=W['m-freibauer'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const du=k.geht.find(S=>S.m=='g5'),ca=k.geht.find(S=>S.m=='b7'),sl=k.geht.find(S=>S.m=='g8=Q+'),bl=N('blockade'),re=N('rennen');
 // ehrlich eingeordnet: klassisches Caro-Kann und Slawisch-Abtausch
 assert.ok(du.s.startsWith('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5')&&ca.s.startsWith('e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5')&&du.aus=='e-caro-klassisch'&&ca.aus=='e-caro-kann');
 assert.ok(sl.s.startsWith('d4 d5 c4 c6 cxd5 cxd5')&&sl.aus=='e-slawisch-abtausch');
 // blockade: nur der schwarze Bauer steht anders; von h5 aus erreicht er g5 nicht, von h6 aus schlägt er, dann remis; besser holt der König den Bauern
 assert.deepEqual(unterschied(du.fen,bl.fen),['h5','h6']);assert.ok(!nach(du.fen,['g5']).moves().some(m=>/xg5/.test(m)));
 assert.ok(nach(bl.fen,['g5']).moves().includes('hxg5'));assert.ok(Ku.wertVon(w,bl.fen)>300&&Math.abs(wv(bl.fen,['g5','hxg5']))<100);
 // Frage 1: Schlag auf h5 gewinnt auch, der Königszug nach g3 nur remis
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,3);
 assert.ok(F[0].ok.gxh5&&wv(du.fen,['gxh5'])>300);assert.equal(F[0].w.Kg3[1],'hxg4 Kxg4');assert.ok(Math.abs(wv(du.fen,['Kg3']))<100);
 // rennen: nur der weiße König steht anders; von g2 aus schlägt er die neue Dame, von f2 aus nicht, dann ausgeglichen
 assert.deepEqual(unterschied(ca.fen,re.fen),['f2','g2']);assert.ok(nach(ca.fen,['b7','h1=Q+']).moves().includes('Kxh1'));
 assert.ok(!nach(re.fen,['b7','h1=Q']).moves().includes('Kxh1'));assert.ok(Ku.wertVon(w,re.fen)>300&&Math.abs(wv(re.fen,['b7']))<100);
 // Frage 2: der König nimmt h2 zuerst (auch gut), der Königszug nach f2 verliert
 assert.ok(F[1].ok.Kxh2&&wv(ca.fen,['Kxh2'])>300);assert.ok(F[1].w.Kf2[1].startsWith('h1=Q'));assert.ok(wv(ca.fen,['Kf2'])<-500);
 // Frage 3: Umwandlung mit Schach, die neue Dame ist nicht zu schlagen; Kd6 lässt den König nach f7, remis
 assert.ok(nach(sl.fen,['g8=Q+']).inCheck()&&!nach(sl.fen,['g8=Q+']).moves().includes('Kxg8'));assert.ok(Math.abs(wv(sl.fen,['Kd6']))<100);
 // Verteidiger: eine Stelle vorher geht der König nach f7 und hält remis
 const V=k.teile.find(T=>T.art=='abweichung'),v=new Chess();for(const m of sl.s.split(' ').slice(0,-1))v.move(m);assert.equal(v.fen(),V.fen);
 assert.equal(V.z[0][0],'Kf7');assert.ok(Math.abs(wv(V.fen,['Kf7']))<100);
 // Zeichen nach kurs-pruef: beide Gegenbeispiele verschenken eine Gewinnstellung (??)
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==bl.fen)),'g5??');assert.equal(zug(k.teile.find(T=>T.fen==re.fen)),'b7??')});

test('m-spiess: Paare Läufer a6/c8 und Dame c8/g8, Kxg2 gewinnt ebenso, Txe5+ und Lg5+ verlieren den Vorteil, Caro mit Sh4 als Spieß gegen Weiß, Verteidiger bleibt mit Ke7 im Vorteil',{skip:!K['m-spiess']},()=>{
 const k=K['m-spiess'],w=W['m-spiess'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const sp=k.geht.find(S=>S.m=='Rh8+'),it=k.geht.find(S=>S.m=='Bg5+'),ca=k.geht.find(S=>S.m=='Ra4+'),hi=N('hinten'),zw=N('zwang');
 assert.ok(sp.s.startsWith('e4 e5 Nf3 Nc6 Bb5')&&it.s.startsWith('e4 e5 Nf3 Nc6 Bc4')&&ca.s.startsWith('e4 c6'));
 // hinten: nur der schwarze Läufer steht anders; von c8 aus deckt der Turm a8 ihn, Weiß tauscht nur und Schwarz schiebt Txf2+ ein; besser Kxg2
 assert.deepEqual(unterschied(sp.fen,hi.fen),['a6','c8']);assert.ok(wv(sp.fen,['Rh8+','Kd7','Rxa8'])>500);
 assert.ok(Ku.wertVon(w,hi.fen)>500&&wv(hi.fen,['Rh8+','Ke7','Rxc8','Rxf2+','Kxf2','Rxc8'])<100);assert.equal(hi.besser,'Kxg2');
 // Frage 1: Kxg2 auch gut (Turm g2 ungedeckt), Txe5+ nur ausgeglichen
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,2);
 assert.ok(F[0].ok.Kxg2&&wv(sp.fen,['Kxg2'])>500);assert.equal(F[0].w['Rxe5+'][1],'dxe5 Kxg2 Bb7+');assert.ok(Math.abs(wv(sp.fen,['Rxe5+']))<100);
 // zwang: nur die schwarze Dame steht anders; von g8 aus schlägt sie den Läufer, von c8 aus nicht; Frage 2: Df5+ (Sd2 auch), Lg5+ verliert eine Figur
 assert.deepEqual(unterschied(it.fen,zw.fen),['c8','g8']);assert.ok(!nach(it.fen,['Bg5+']).moves().includes('Qxg5'));assert.ok(nach(zw.fen,['Bg5+']).moves().includes('Qxg5'));
 assert.equal(F[1].m,'Qf5+');assert.equal(zw.besser,'Qf5+');assert.ok(wv(zw.fen,['Qf5+','Kg7','Qxg4+'])>500&&F[1].ok.Nd2&&wv(zw.fen,['Nd2'])>500);
 assert.equal(F[1].w['Bg5+'][1],'Qxg5 Qxg5+ Kxg5');assert.ok(wv(zw.fen,['Bg5+'])<-300);
 // in der Grundstellung deckt die Dame c8 das Feld f5: dort wäre Df5+ falsch
 assert.ok(nach(it.fen,['Qf5+']).moves().includes('Qxf5'));
 // Caro: eine Stelle vorher ausgeglichen, Sh4?? läuft in den Spieß
 const C=k.teile.find(T=>T.k=='Der Spieß trifft dich'),v=new Chess();for(const m of ca.s.split(' ').slice(0,-1))v.move(m);assert.equal(v.fen(),C.fen);
 assert.equal(C.z.filter(Array.isArray)[0][0],'Nh4??');assert.ok(Math.abs(Ku.wertVon(w,C.fen))<100&&wv(C.fen,['Nh4','Ra4+','Kb3','Rxh4'])<-500);
 // Verteidiger: eine Stelle vor dem Läuferzug nach a6 geht der König nach e7; der Läufer b7 deckt a8 und g2, Schwarz bleibt klar besser
 const V=k.teile.find(T=>T.art=='abweichung'),u=new Chess();for(const m of sp.s.split(' ').slice(0,-1))u.move(m);assert.equal(u.fen(),V.fen);
 assert.equal(V.z[0][0],'Ke7');assert.equal(brett(V.fen).b7,'bb');assert.ok(wv(V.fen,['Ke7'])<-300);
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==hi.fen)),'Rh8+??')});
test('m-springervorposten: Loch auf e5 hinter d5/f5, Paare Bauer f5/f6 (halt) und d4/d3 (deckung), Tausch mit Bauernrücknahme, Verteidiger deckt e5 mit Sf7',{skip:!K['m-springervorposten']},()=>{
 const k=K['m-springervorposten'],w=W['m-springervorposten'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const [lo,,ca,ta]=k.geht,ha=N('halt'),de=N('deckung');
 assert.ok(k.geht.every(S=>S.m=='Ne5'&&brett(S.fen).d4=='wp'&&brett(S.fen).d5=='bp'));
 // halt: in den geht-Stellungen kein schwarzer Bauer auf d6/f6 oder dahinter auf d7/f7, der e5 je angreifen könnte
 for(const S of k.geht){const b=brett(S.fen);assert.ok(['d6','d7','f6','f7'].every(q=>b[q]!='bp'),S.fen)}
 assert.deepEqual(unterschied(lo.fen,ha.fen),['f5','f6']);assert.ok(nach(ha.fen,['Ne5']).moves().includes('fxe5'));
 assert.ok(Ku.wertVon(w,ha.fen)>100&&wv(ha.fen,['Ne5','fxe5','dxe5'])<-300);assert.equal(ha.besser,'Bxh6');
 // deckung: nur der weiße Bauer steht anders; ohne d4 schlägt der Läufer d6 den Springer ohne Rücknahme
 assert.deepEqual(unterschied(ta.fen,de.fen),['d3','d4']);assert.ok(wv(ta.fen,['Ne5','Bxe5','dxe5'])>150);
 assert.ok(!nach(de.fen,['Ne5','Bxe5']).moves().some(m=>m.endsWith('xe5')));assert.ok(wv(de.fen,['Ne5'])<-300);assert.equal(de.besser,'d4');
 // Fragen: London Se5 (Lxh6 auch), d3: erst d4 (Lxh6 auch), Se5 verliert eine Figur
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,2);
 assert.equal(F[0].m,'Ne5');assert.equal(F[0].w.Ng5[1],'Bxg5 Bxg5 Qxg5');assert.ok(wv(lo.fen,['Ng5'])<-300);assert.ok(F[0].ok.Bxh6&&wv(lo.fen,['Ne5'])>200&&wv(lo.fen,['Bxh6'])>100);
 assert.equal(F[1].m,'d4');assert.ok(F[1].ok.Bxh6&&wv(de.fen,['d4'])>150&&wv(de.fen,['Bxh6'])>100);assert.equal(F[1].w.Ne5[1],'Bxe5');
 assert.ok(wv(ca.fen,['Ne5'])>200);
 // Verteidiger: eine Stelle vor Tf7 stellt Schwarz den Springer nach f7, der deckt e5; Weiß nur leicht besser
 const V=k.teile.find(T=>T.art=='abweichung'),u=new Chess();for(const m of ca.s.split(' ').slice(0,-1))u.move(m);assert.equal(u.fen(),V.fen);
 assert.equal(V.z[0][0],'Nf7');assert.ok(!new Chess(V.fen).isAttacked('e5','b')&&nach(V.fen,['Nf7']).isAttacked('e5','b'));assert.ok(Math.abs(wv(V.fen,['Nf7']))<100);
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==ha.fen)),'Ne5??')});

test('m-doppelschach: Springer und Linienfigur geben zugleich Schach, nur Königszüge; Paare Läufer f5/e6 (doppelt) und g4/d7 (koenig), Sd6 lässt Kd7, Russisch zwei Matts, Verteidiger sperrt mit Le7',{skip:!K['m-doppelschach']},()=>{
 const k=K['m-doppelschach'],w=W['m-doppelschach'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const [it,sc,sd,ru]=k.geht,dp=N('doppelt'),ko=N('koenig');
 // echtes Doppelschach: nach dem Zug sind nur Königszüge legal, und zwei Steine greifen den König an
 const angreifer=c=>{const K=c.board().flat().find(q=>q&&q.type=='k'&&q.color==c.turn()).square;return c.attackers(K,c.turn()=='w'?'b':'w').length};
 for(const S of k.geht){const c=nach(S.fen,[S.m.replace('#','')]);assert.equal(angreifer(c),2,S.fen);assert.ok(c.moves({verbose:true}).every(m=>m.piece=='k'),S.fen)}
 // doppelt: der Läufer e6 sperrt die Linie, nur ein Angreifer, der Bauer g7 darf schlagen
 assert.deepEqual(unterschied(it.fen,dp.fen),['e6','f5']);const d=nach(dp.fen,['Nf6+']);assert.equal(angreifer(d),1);assert.ok(d.moves().includes('gxf6'));
 assert.ok(Math.abs(Ku.wertVon(w,dp.fen))<100&&wv(dp.fen,['Nf6+','gxf6'])<-500);assert.equal(dp.besser,'Neg5');
 // italienisch: nach Sf6 nur Kd8 und Matt; nach Sd6 (auch Doppelschach) entkommt der König nach d7
 assert.deepEqual(nach(it.fen,['Nf6+']).moves(),['Kd8']);assert.ok(nach(it.fen,['Nf6+','Kd8','Re8#']).isCheckmate());assert.ok(nach(it.fen,['Nd6+']).moves().includes('Kd7'));
 // koenig: Läufer d7 statt g4, nach Sf6 Kd8 deckt er e8; Sxd6 ist ebenfalls Doppelschach und gewinnt die Dame
 assert.deepEqual(unterschied(sd.fen,ko.fen),['d7','g4']);assert.ok(nach(ko.fen,['Nf6+','Kd8']).moves().includes('Re8+'));assert.ok(nach(ko.fen,['Nf6+','Kd8','Re8+']).moves().includes('Bxe8'));
 assert.equal(ko.besser,'Nxd6+');assert.equal(angreifer(nach(ko.fen,['Nxd6+'])),2);assert.ok(wv(ko.fen,['Nf6+'])<200&&wv(ko.fen,['Nxd6+'])>900);
 // russisch: beide Sprünge setzen matt
 for(const m of['Nxd6','Nf6'])assert.ok(nach(ru.fen,[m]).isCheckmate(),m);
 // Fragen: Italienisch Sf6 (Sg5 nur Abzug, Le7 sperrt), Schottisch Sf6 (Sd6 Kd7), Ld7 Sxd6 (Sf6 Kd8), Russisch Sxd6# (Sf6# auch, Sg5 nur Abzug)
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,4);
 assert.equal(F[0].m,'Nf6+');assert.equal(F[0].w['Neg5+'][1],'Be7');assert.ok(wv(it.fen,['Neg5+'])<0);
 assert.equal(F[1].m,'Nf6+');assert.equal(F[1].w['Nd6+'][1],'Kd7');assert.ok(wv(sc.fen,['Nd6+'])<-200);
 assert.equal(F[2].m,'Nxd6+');assert.equal(F[2].w['Nf6+'][1],'Kd8');
 assert.equal(F[3].m,'Nxd6#');assert.ok(F[3].ok['Nf6#']);assert.equal(F[3].w['Ng5+'][1],'Be7');assert.ok(Math.abs(wv(ru.fen,['Ng5+']))<100);
 // Verteidiger: eine Stelle vor Lf5 sperrt Schwarz mit Le7 die Linie, ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung'),u=new Chess();for(const m of it.s.split(' ').slice(0,-1))u.move(m);assert.equal(u.fen(),V.fen);
 assert.equal(V.z[0][0],'Be7');assert.ok(Math.abs(wv(V.fen,['Be7']))<100);
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==dp.fen)),'Nf6+??')});

test('m-dauerschach: nur Königszüge gegen jedes Schach, Paare Dame c5/a4 (notlage) und Dame h6/e3 (schutz), Le5+ endet mit f6, Dxh5+ kostet die Dame, Abzug des Turms g5, Verteidiger deckt g7 mit Lf8',{skip:!K['m-dauerschach']},()=>{
 const k=K['m-dauerschach'],w=W['m-dauerschach'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const G=a=>k.geht.find(S=>S.aus==a),sp=G('e-spanisch'),sc=G('e-schottisch'),wi=G('e-wien'),kg=G('e-koenigsgambit'),no=N('notlage'),sz=N('schutz');
 // Schach um Schach: in jeder Stellung der Folge steht der Verteidiger im Schach, hat nur Königszüge, und der Wert bleibt remis
 for(const S of k.geht){const L=[S.m,...S.folge];for(let i=0;i<L.length;i+=2){const c=nach(S.fen,L.slice(0,i+1));assert.ok(c.inCheck(),S.fen+' '+L[i]);
  assert.ok(c.moves({verbose:true}).every(m=>m.piece=='k'),`${S.aus}: nach ${L[i]} nur Königszüge`);const v=Ku.wertVon(w,c.fen());assert.ok(v!=null&&Math.abs(v)<=50,`${S.aus}: ${v}`)}
  assert.ok(Math.abs(Ku.wertVon(w,S.fen))<=50)}
 // notlage: nur die Dame steht woanders, auf a4 ohne Schutz; Dxa4 gewinnt, das Schach hält nur remis
 assert.deepEqual(unterschied(sp.fen,no.fen),['a4','c5']);assert.equal(new Chess(no.fen).attackers('a4','b').length,0);assert.equal(new Chess(no.fen).move(no.besser).captured,'q');
 assert.ok(Ku.wertVon(w,no.fen)>500&&Math.abs(wv(no.fen,['Qg5+']))<=50);
 // schutz: weiße Dame e3 statt h6 deckt e1, ausgeglichen vor dem Schach, danach gewinnt Weiß
 assert.deepEqual(unterschied(kg.fen,sz.fen),['e3','h6']);assert.ok(new Chess(sz.fen).attackers('e1','w').includes('e3'));assert.ok(nach(sz.fen,['Qe1+']).moves().includes('Qxe1'));
 assert.ok(Math.abs(Ku.wertVon(w,sz.fen))<100&&wv(sz.fen,['Qe1+'])>500);assert.equal(sz.besser,'Ne6');
 // Fehlzüge: Spanisch De5+ f6 sperrt, Schottisch Dxh5+ Dxh5 (h3 deckt h5), Wien Tg8+ Txg8
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,3);
 assert.equal(F[0].m,'Qg5+');assert.equal(F[0].w['Qe5+'][1],'f6');assert.ok(wv(sp.fen,['Qe5+'])<-500);
 assert.equal(F[1].m,'Qh6+');assert.equal(F[1].w['Qxh5+'][1],'Qxh5');assert.ok(new Chess(sc.fen).attackers('h5','b').includes('h3'));assert.ok(wv(sc.fen,['Qxh5+'])<-500);
 assert.equal(F[2].m,'Bg7+');assert.equal(F[2].w['Rg8+'][1],'Rxg8');assert.ok(wv(wi.fen,['Rg8+'])<-500);
 // Wien: auf h6 gibt nicht der Läufer, sondern der Turm g5 Schach (Abzug), und der Läufer bewacht f8
 const h=nach(wi.fen,['Bg7+','Kg8','Bh6+']);assert.deepEqual(h.attackers('g8','w'),['g5']);assert.ok(h.attackers('f8','w').includes('h6'));
 // Verteidiger: in Wien eine Stelle vor dem Bauernzug nach d5 deckt Schwarz mit Lf8 den Springer g7 und bleibt klar im Vorteil
 const V=k.teile.find(T=>T.art=='abweichung'),u=new Chess();for(const m of wi.s.split(' ').slice(0,-7))u.move(m);assert.equal(u.fen(),V.fen);
 assert.equal(V.z[0][0],'Bf8');assert.ok(nach(V.fen,['Bf8']).attackers('g7','b').includes('f8'));assert.ok(wv(V.fen,['Bf8'])<-500);
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==no.fen)),'Qg5+??');assert.equal(zug(k.teile.find(T=>T.fen==sz.fen)),'Qe1+??')});

test('m-fesselung-e-linie: gefesselter Stein ohne Zug, Paare Läufer g4/e6 (bindung) und Bauer f4/f3 (druck), Sxe5 und d3 verschenken den Gewinn, Verteidiger sperrt mit Le7',{skip:!K['m-fesselung-e-linie']},()=>{
 const k=K['m-fesselung-e-linie'],w=W['m-fesselung-e-linie'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const [ru,rd,vs,ph]=k.geht,bi=N('bindung'),dr=N('druck'),zuege=(c,q)=>c.moves({verbose:true,square:q}).length;
 // gefesselt: nach dem Angriff hat der Stein vor dem König keinen legalen Zug
 assert.equal(zuege(nach(ru.fen,['d4']),'e5'),0);assert.equal(zuege(nach(rd.fen,['d5']),'e4'),0);assert.equal(zuege(nach(vs.fen,['Re1']),'e4'),0);
 for(const S of[ru,rd,vs])assert.ok(nach(S.fen,[S.m,...S.folge]).history({verbose:true}).at(-1).captured,S.aus+': die Folge schlägt den gefesselten Stein');
 // bindung: nur der Läufer steht anders, auf e6 sperrt er die Linie, der Springer schlägt mit Schach
 assert.deepEqual(unterschied(ru.fen,bi.fen),['e6','g4']);const b=nach(bi.fen,['d4','Nxf3+']);assert.ok(b.inCheck());
 assert.ok(Ku.wertVon(w,bi.fen)>300&&Math.abs(wv(bi.fen,['d4']))<100);assert.equal(bi.besser,'Ng5');
 // druck: nur der Bauer steht anders, auf f3 deckt er den Läufer e4, die Dame verlässt die Linie
 assert.deepEqual(unterschied(ph.fen,dr.fen),['f3','f4']);assert.ok(new Chess(dr.fen).attackers('e4','w').includes('f3'));assert.ok(!new Chess(ph.fen).attackers('e4','w').includes('f4'));
 assert.ok(Math.abs(Ku.wertVon(w,dr.fen))<100&&wv(dr.fen,['Bf5'])>400);assert.ok(wv(ph.fen,['Bf5','Nd2','d5'])<-200);
 // Fragen: Russisch d4 (Sxe5 tauscht nur), Vierspringer Te1 (De2 ebenso, d3 vor der Fesselung lässt Sc5)
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.equal(F.length,2);
 assert.equal(F[0].m,'d4');assert.equal(F[0].w.Nxe5[1],'dxe5');assert.ok(wv(ru.fen,['Nxe5'])<150);
 assert.equal(F[1].m,'Re1');assert.ok(F[1].ok.Qe2);assert.ok(wv(vs.fen,['Qe2'])>500);assert.equal(F[1].w.d3[1],'Nc5');assert.ok(zuege(new Chess(vs.fen.replace(' w ',' b ')),'e4')>0);assert.ok(wv(vs.fen,['d3'])<150);
 // Verteidiger: eine Stelle vor Dd7 stellt Schwarz den Läufer nach e7, der Springer ist frei, ausgeglichen
 const V=k.teile.find(T=>T.art=='abweichung'),u=new Chess();for(const m of ru.s.split(' ').slice(0,-1))u.move(m);assert.equal(u.fen(),V.fen);
 assert.equal(V.z[0][0],'Be7');assert.ok(zuege(nach(V.fen,['Be7','d4']),'e5')>0);assert.ok(Math.abs(wv(V.fen,['Be7']))<100);
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==bi.fen)),'d4??');assert.equal(zug(k.teile.find(T=>T.fen==dr.fen)),'Bf5??')});

test('m-turm-siebte: Turm dringt über offene Linie ein, Paare Turm d4/e1 (einbruch) und Läufer f3/d3 (aktivitaet), Tc7 und Txc7 stehen ungedeckt, Txf4 gibt den Turm, Verteidiger hält mit f4 die e-Linie zu',{skip:!K['m-turm-siebte']},()=>{
 const k=K['m-turm-siebte'],w=W['m-turm-siebte'],N=x=>k.gehtNicht.find(S=>S.fehlt==x),G=m=>k.geht.find(S=>S.m==m),nach=(f,L)=>{const c=new Chess(f);for(const m of L)c.move(m);return c},wv=(f,L)=>Ku.wertVon(w,nach(f,L).fen());
 const reihe=S=>{const c=nach(S.fen,[S.m]),z=c.history({verbose:true}).at(-1).to;return z[1]==(S.fen.split(' ')[1]=='w'?'7':'2')};
 // jeder Einbruch landet auf der siebten Reihe aus Sicht der ziehenden Seite, der Wert nach dem Zug bleibt klar
 for(const S of k.geht){assert.ok(reihe(S),S.fen);const s=S.fen.split(' ')[1]=='w'?1:-1;assert.ok(s*wv(S.fen,[S.m])>=200,S.fen)}
 const ca=G('Rxb7'),la=G('Re7'),it=G('Rd7+'),sd=G('Ree7'),ei=N('einbruch'),ak=N('aktivitaet');
 // einbruch: nur der zweite Turm steht anders; auf d4 deckt der Turm d3 das Feld d7, auf e1 schlägt der König
 assert.deepEqual(unterschied(it.fen,ei.fen),['d4','e1']);assert.ok(!nach(it.fen,['Rd7+']).moves().includes('Kxd7'));assert.ok(nach(ei.fen,['Rd7+']).moves().includes('Kxd7'));
 assert.ok(Ku.wertVon(w,ei.fen)>100&&wv(ei.fen,['Rd7+','Kxd7'])<-500);assert.equal(ei.besser,'Kh1');
 // aktivitaet: nur der weiße Läufer steht anders; mit d3 gibt Lc6 Schach und öffnet der Dame a7 den Weg nach e7, mit f3 kein Schach
 assert.deepEqual(unterschied(la.fen,ak.fen),['d3','f3']);assert.ok(nach(ak.fen,['Re7','Bc6+']).inCheck());assert.ok(!nach(la.fen,['Re7','Bc6']).inCheck());
 assert.ok(nach(ak.fen,['Re7','Bc6+','Rxc6']).moves().includes('Qxe7'));assert.ok(Math.abs(Ku.wertVon(w,ak.fen))<100&&wv(ak.fen,['Re7','Bc6+'])<-500);assert.equal(ak.besser,'d5');
 // mit dem Läufer f3: zieht der Läufer d7 weg, schlägt der Turm die Dame; am Ende der Folge ein Läufer mehr
 assert.ok(nach(la.fen,['Re7','Bb5']).moves().includes('Rxa7'));const e=nach(la.fen,[la.m,...la.folge]),z=t=>e.board().flat().filter(q=>q&&q.type==t);
 assert.equal(z('q').length,0);assert.equal(z('b').filter(q=>q.color=='w').length,1);assert.equal(z('b').filter(q=>q.color=='b').length,0);
 // Fragen: Caro Txb7 (b-Linie offen), Läufer f3 Te7 (Tc7 steht im Blick der Dame), Italienisch Td7+ (Txf4 Turm gegen Läufer), Spanisch Tee7 (Txc7, der Turm c3 schlägt zurück)
 const F=Ku.bilder(k).filter(b=>b.frage).map(b=>b.frage);assert.deepEqual(F.map(f=>f.m),['Rxb7','Re7','Rd7+','Ree7']);
 assert.equal(F[0].w.Rxh5[1],'gxh5');assert.ok(new Chess(ca.fen).attackers('h5','b').includes('g6')&&wv(ca.fen,['Rxh5'])<-100);assert.equal(F[1].w.Rc7[1],'Qxc7');assert.ok(wv(la.fen,['Rc7'])<-500);assert.ok(new Chess(la.fen).moves().includes('Re7')&&nach(la.fen,['Re7']).attackers('e7','b').length==0);
 assert.equal(F[2].w.Rxf4[1],'Rxf4');assert.ok(Math.abs(wv(it.fen,['Rxf4']))<100);assert.ok(new Chess(it.fen).attackers('d4','b').includes('e5'));
 assert.equal(F[3].w.Rxc7[1],'Rxc7');assert.ok(wv(sd.fen,['Rxc7'])<-500);assert.ok(nach(sd.fen,['Rxc7']).attackers('c7','b').includes('c3'));
 // Schwarz dringt auf der zweiten Reihe ein, a2 ist ohne Schutz
 const sw=k.geht.find(S=>S.fen.split(' ')[1]=='b');assert.equal(new Chess(sw.fen).attackers('a2','w').length,0);assert.ok(nach(sw.fen,['Re2']).attackers('a2','b').includes('e2'));
 // Verteidiger: eine Stelle vor Sg4 deckt Schwarz den Springer e3 mit f4, er sperrt die e-Linie, Te7 ist unmöglich
 const V=k.teile.find(T=>T.art=='abweichung'),u=new Chess();for(const m of la.s.split(' ').slice(0,-1))u.move(m);assert.equal(u.fen(),V.fen);
 assert.equal(V.z[0][0],'f4');const v=nach(V.fen,['f4']);assert.ok(v.attackers('e3','b').includes('f4'));assert.ok(!v.moves().includes('Re7'));assert.ok(wv(V.fen,['f4'])<Ku.wertVon(w,la.fen));
 const zug=T=>T.z.filter(Array.isArray)[0][0];assert.equal(zug(k.teile.find(T=>T.fen==ei.fen)),'Rd7+??');assert.equal(zug(k.teile.find(T=>T.fen==ak.fen)),'Re7??')});
