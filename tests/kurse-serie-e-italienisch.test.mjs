// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-italienisch nach der Form von e-london. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke), Zahlen im Sprechtext aus kurse/stufen.json, Häufigkeit der Fallen aus human.json (wie der Plan).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-italienisch.json'),W=lies('kurse/e-italienisch.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-italienisch');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});
const anteil=(r,z)=>r?.[1]?.find(x=>x[0]==z)?.[1]??0;

test('e-italienisch: Prüfung mit Werten und Buch ohne Fehler, nur die erwarteten Hinweise',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),[]);
 // Merkspruch schreibt der Integrator; vier Abzweigungen ab Zug 8 haben keine Zahl (ka-ital7, siehe quellen); den Verweis auf m-f7-f2 bekommt der Kurs erst, wenn der Musterkurs auf main liegt (kb-ital1)
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}).filter(h=>!/^(Merkspruch e-italienisch fehlt|kein Verweis auf ein Muster|Falle „Der Springer nach f4“ ohne haeufig|Falle „Der Springer verlässt f3“ ohne haeufig|Falle „Der Läufer schlägt auf f2“ ohne haeufig|Falle „Mit dem Bauern zurück“ ohne haeufig)/.test(h)),[]);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'w');assert.ok(!JSON.stringify(K).includes('m-f7-f2'))});

test('e-italienisch: Hauptfilm ist die Hauptfolge von ke bis Zug 30, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h;
 const film=haupt.filter(b=>b.zug);assert.deepEqual(film.map(b=>b.zug.san),z);
 // Herkunft je Halbzug wie im Plan: 40 Buch, dann Stockfish
 const her=film.map(b=>b.hk);assert.equal(her.join(''),h);
 assert.ok(+haupt.at(-1).fen.split(' ')[5]>=30)});

test('e-italienisch: Kern mit 6 bis 12 Haltepunkten, mindestens vier Karten, jede Frage nennt die Lage',()=>{
 const kern=fragen.filter(b=>b.haupt);assert.ok(kern.length>=6&&kern.length<=12,`${kern.length} Fragen im Hauptfilm`);
 assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'w');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}});

test('e-italienisch: Sprechtext ohne Notation',()=>{
 assert.ok(T.length>60);
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}});

// kb-ital1: Fehler heißen nur Fehler, wenn sie welche sind. d4 nach dem Läufer auf g4 (Plan: w) ist gut und der häufigste Zug,
// darum steht er unter ok mit Abwägung; der verlockende Fehler dort ist der Springer auf e5 (e5 doppelt gedeckt).
test('e-italienisch: Fragen aus dem Plan (h6: d4 statt c3, d6: Dame nach b3, d4 nur schwächer) mit Fehlzug und Widerlegung',()=>{
 for(const F of plan.fragen){const b=fragen.find(x=>Ku.epd(x.frage.fen)==F.epd);assert.ok(b,`Frage ${F.nr} fehlt`);
  assert.equal(b.frage.m,F.m);assert.equal(b.tiefer,true);
  if(F.w=='d4'&&F.m=='Qb3'){assert.match(b.frage.ok.d4,/gut.*deutlich stärker/);assert.match(b.frage.sonst,/d3 sind spielbar/);assert.deepEqual(Object.keys(b.frage.w),['Nxe5'])}
  else assert.ok(b.frage.w?.[F.w],`Fehlzug ${F.w} fehlt`)}});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-italienisch: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// kb-ital1 (8): Einstieg mit der Stellung aus der Falle (Dame schlägt auf f7, König nach d8) und der Frage, wer besser steht
test('e-italienisch: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],fa=K.teile.find(T=>T.art=='falle'&&T.fuer=='b');
 const c=new Chess();for(const m of T0.s.split(' '))c.move(m);assert.ok(c.inCheck()===false&&c.history().at(-1)=='Kd8');
 assert.ok(T0.s.startsWith(fa.s));assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

// PILOT OK (KAI 30.12. 03:37): höchstens zwei Tafeln, die erste im Film nicht vor Minute zwei, je Tafel ein überraschender Satz aus kurse/stufen.json
test('e-italienisch: zwei Tafeln, jeder Satz folgt aus kurse/stufen.json',()=>{
 const stat=P.filter(b=>b.stat);assert.equal(stat.length,2);for(const b of stat)assert.ok(S.k[b.stat],b.stat);
 // Tafel 1 (Film): nach dem Springer auf f6 kommt d3 mit jeder Stufe öfter, Großmeister fast neun von zehn Mal
 const f6='r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -',t1=stat.find(b=>b.stat==f6);assert.ok(t1&&t1.haupt);
 assert.match(t1.text,/^Je stärker die Spieler, desto öfter kommt hier der ruhige Bauer nach d3\. Großmeister spielen ihn fast neun von zehn Mal\.$/);
 const d3=['1400','1600','1800','2000','2200','2500+','GM'].map(k=>{const r=S.k[f6][k];assert.ok(r[0]>=100,k);return anteil(r,'d3')});
 assert.ok(d3.every((a,i)=>!i||a>d3[i-1]),`d3 nach Stufe: ${d3}`);assert.ok(d3.at(-1)>=0.85&&d3.at(-1)<0.9);
 // Tafel 2 (Vertiefung h6): auf 1400 mehr als jeder Sechste h6, Großmeister fast nur Springer f6 oder Läufer c5
 const kern=plan.kern,t2=stat.find(b=>b.stat==kern);assert.ok(t2&&t2.tiefer);
 const r14=S.k[kern]['1400'],gm=S.k[kern].GM;assert.ok(r14[0]>=100&&anteil(r14,'h6')>1/6&&anteil(r14,'h6')<0.2);
 assert.ok(gm[0]>=100&&anteil(gm,'Nf6')+anteil(gm,'Bc5')>=0.9&&!gm[1].some(x=>x[0]=='h6'));
 assert.match(t2.text,/mehr als jeder sechste Spieler hier den Bauern nach h6.*fast nur den Springer nach f6 oder den Läufer nach c5/);
 // Prozente oder Zählungen im Sprechtext gibt es sonst nicht
 assert.doesNotMatch(T.join(' '),/\d+ (Prozent|Mal)\b/)});

test('e-italienisch: erste Tafel im Film nicht vor Minute zwei, Film höchstens 16 Minuten, Kurzfassung höchstens drei',async()=>{
 const {execFileSync}=await import('node:child_process'),film=new URL('../tools/kurs-film.mjs',import.meta.url).pathname;
 const quer=JSON.parse(execFileSync(process.execPath,[film,'e-italienisch','--plan'],{encoding:'utf8'}));
 const t=quer.zeitleiste.find(z=>z.stat);assert.ok(t&&t.t0>=120,`erste Tafel bei ${t?.t0} s`);assert.ok(quer.sekunden<=960,`${quer.sekunden} s`);
 const hoch=JSON.parse(execFileSync(process.execPath,[film,'e-italienisch','--plan','--format','hoch'],{encoding:'utf8'}));assert.ok(hoch.sekunden<=180,`${hoch.sekunden} s`)});

test('e-italienisch: Fallen aus dem Plan, beide Seiten, Häufigkeit aus human.json, gesund wie gerechnet und gesagt',()=>{
 const H=lies('human.json'),Fa=K.teile.filter(T=>T.art=='falle'&&!T.tiefer);assert.deepEqual(Fa.map(T=>T.fuer).sort(),['b','w']);
 for(const T of Fa){const pf=plan.fallen.find(f=>f.seite==T.fuer);assert.ok(pf,T.k);
  const b=P.find(x=>x.falle?.verteidigung===T.verteidigung&&x.falle.fehlzug);
  assert.equal(b.falle.fehlzug.san,pf.fehler);assert.equal(Ku.epd(b.falle.fehlzug.fen),pf.gestellt.epd);
  assert.equal(T.verteidigung.s.split(' ')[0],pf.verteidigung.z[0]);assert.equal(T.gesund,pf.gesund.erfuellt);
  const h=H[pf.gestellt.epd];assert.equal(T.haeufig.n,h[0]);assert.equal(T.haeufig.n,pf.haeufigkeit.n);assert.equal(T.haeufig.stufe,'1400');
  assert.equal(Math.round(T.haeufig.anteil*100),Math.round(h[1].find(x=>x[0]==pf.fehler)[1]*100));
  const satz=T.z.filter(x=>typeof x=='string').join(' ');assert.match(satz,T.gesund?/Falle ist gesund/:/nicht gesund/,T.k)}
 // die Lehrstelle der Seite, die in die Falle tappt (Weiß), kommt als Frage
 const lehr=fragen.find(b=>b.frage.w?.Qf3);assert.ok(lehr);assert.equal(lehr.frage.m,'d4')});

test('e-italienisch: Abweichungen als Vertiefung, Kern im Video mit beiden Fallen und dem Schluss',()=>{
 const Ab=K.teile.filter(T=>T.art=='abweichung');assert.equal(Ab.length,3);
 for(const T of Ab){assert.equal(T.tiefer,true,T.k);assert.ok(T.stufe>K.stufe,T.k)}
 assert.deepEqual(Ab.map(T=>T.z.find(Array.isArray)[0].split(' ')[0]),plan.abweichungen.map(a=>a.zug));
 const Ke=Ku.kern(K);assert.ok(!Ke.teile.some(T=>T.art=='abweichung'||T.tiefer));
 assert.deepEqual(Ke.teile.filter(T=>T.art=='falle').map(T=>T.fuer).sort(),['b','w']);assert.equal(Ke.teile.at(-1).k,'Was du mitnimmst')});

test('e-italienisch: belegte Partie aus dem Plan, regelgerecht, gleiche Züge wie die Hauptfolge bis zum Abzweig',()=>{
 const q=K.quellen.find(q=>q.art=='partie'),p=plan.partie;
 assert.equal(q.url,p.adresse);assert.equal(q.zuege,p.z);assert.equal(q.ergebnis,p.ergebnis);assert.equal(q.jahr,p.jahr);
 const g=new Chess();for(const z of q.zuege.split(' '))g.move(z);assert.equal(g.history().length,p.halbzuege);
 const zz=g.history(),hz=plan.hauptfolge.z.split(' ');assert.deepEqual(zz.slice(0,p.hauptfolgeGemeinsamBis),hz.slice(0,p.hauptfolgeGemeinsamBis));
 assert.ok(T.some(t=>/Fabiano Caruana im Schnellschach 2023 gegen Magnus Carlsen/.test(t)))});

test('e-italienisch: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});

test('e-italienisch: Übungen ab der Planstellung und nach dem Springer auf g4, beide aus dem Film',()=>{
 const [plan1,falle]=K.ueben,w=u=>W.k[Ku.epd(u.fen)].cp;assert.equal(K.ueben.length,2);
 // ziel 'remis' wie e-london: die Ergebnissätze von 'halten' hat die Stimme noch nicht (tools/stimme.mjs, wiring)
 for(const u of K.ueben){assert.equal(u.ziel,'remis');assert.ok(P.some(b=>Ku.epd(b.fen)==Ku.epd(u.fen)),u.text);assert.doesNotMatch(u.text,/Remis|\b[KQRBN][a-h][1-8]/);assert.ok(w(u)>-50)}
 assert.ok(Math.abs(w(plan1))<60);assert.ok(w(falle)>=150)});

// PILOT OK: kein Personenbezug, kein Satz über Datenlücken (steht in quellen), Schluss mit einem Satz
test('e-italienisch: Regeln aus PILOT OK',()=>{
 const t=T.join(' ');assert.doesNotMatch(t,/nicht erfasst|in den Daten|nur \d+ Mal|in deinen Partien|Beschreibung|Links?\b/);
 assert.ok(K.quellen.find(q=>q.art=='statistik').text.includes('Datenlücken'));
 assert.equal(typeof K.teile.at(-1).z.at(-1),'string')});

// kb-ital1/kb-ital2 (06:11, kb-ital3): d6-Teil zuerst mit der besten Verteidigung Dame d7 (dort b7, nicht f7: Stockfish Tiefe 26 +1,1 gegen -1,6),
// der Springer nach a5 eigener Teil und laut Tiefe 26 gleich gut (-1,22 gegen -1,23), darum nicht 'Fehler'; kein Film-Wort, Bilanzen wie gerechnet
test('e-italienisch: Berichtigungen kb-ital1/kb-ital2 (Dame d7 vor Springer a5, Bilanzen, Wörter)',()=>{
 const d7=fragen.find(b=>b.frage.m=='Qxb7');assert.ok(d7&&d7.tiefer);assert.equal(new Chess(d7.fen).get("d7")?.type,"q");
 assert.deepEqual(Object.keys(d7.frage.w),['Bxf7+']);assert.equal([].concat(d7.frage.w['Bxf7+'])[1],'Qxf7 Qxb7 Kd7 Qxa8 Bxf3');assert.match(d7.frage.w['Bxf7+'][0],/Turm auf a8.*Abseits.*schlägt auf f3/s);assert.doesNotMatch(d7.frage.w['Bxf7+'][0],/nur einen Bauern/);
 const i=K.teile.findIndex(T=>T.k=='Der Bauer auf d6'),a5=K.teile[i+1];assert.equal(a5.k,'Der Springer nach a5');assert.equal(a5.tiefer,true);assert.ok(a5.s.endsWith('Qb3'));
 assert.doesNotMatch(JSON.stringify(a5),/Fehler von Schwarz|häufige Fehler/);
 assert.deepEqual(K.kurzfassung.map(n=>K.teile[n-1].k),['Der schwache Punkt','Der ruhige Weg','Der Springer nach g4']);
 const t=T.join(' ');assert.doesNotMatch(t,/Hauptfilm|trotzdem gehangen|Hier endet das Buch|Plan im Endspiel|den kennst du jetzt|Diesmal findest du/);
 assert.match(t,/eine Figur für zwei Bauern gewonnen/);assert.match(t,/greift deine Dame an und droht auf c2/);
 assert.ok(K.teile.some(T=>T.k=='Die Dame eilt nach f3'&&T.art=='falle'))});

// ka-ital7: Abzweigungen ab Zug 6 als Vertiefung (tiefer), je mit Zahl aus human.json, Warnzeichen, Fehler, Strafe bis zum Materialgewinn und Bilanz
test('e-italienisch: Abzweigungen ab Zug 6 (ka-ital7), Fehler beider Seiten mit Zahl, Strafe und Bilanz',()=>{
 const H=lies('human.json'),Ab=K.teile.filter(T=>T.art=='falle'&&T.tiefer);
 const soll={'Der Bauer eilt nach d4':{fuer:'b',fehler:'d4',strafe:['exd4','cxd4','Bb4+','Nc3','Nxe4'],wv:20,cp:-100},
  'Der Bauer auf a6':{fuer:'w',fehler:'a6',strafe:['d4','Ba7','Nxe5'],wv:20,cp:200},
  'Der Springer am Rand':{fuer:'w',fehler:'Na5',strafe:['b4','Nxc4','bxc5','Na5','Nxe5'],wv:20,cp:120},
  'Der Läufer weicht nach b3':{fuer:'b',fehler:'Bb3',strafe:['dxe4','dxe4','Qxd1','Bxd1','Nxe4'],wv:20,cp:-120},
  'Zu früh nach d5':{fuer:'w',fehler:'d5',strafe:['exd5','Nxd5','Qb3','Be6','Qxb7'],wv:20,cp:200},
  'Der Bauer rückt nach b5':{fuer:'b',fehler:'b5',strafe:['Na5','Bb3','d5','exd5','Nxb3','axb3','Nxd5'],wv:20,cp:-120},
  'Der Springer nach f4':{fuer:'w',fehler:'Nf4',strafe:['Nxe5','Nxe5','Rxe5','Bd6','Bxf4'],wv:20,cp:100,ohneZahl:true},
  'Der Springer verlässt f3':{fuer:'b',fehler:'Nxe5',strafe:['Nxe5','Bxd5','Bg4','Qb3','Nxd3'],wv:20,cp:-300,ohneZahl:true},
  'Der Läufer schlägt auf f2':{fuer:'w',fehler:'Bxf2+',strafe:['Kxf2','Bg4','Kg1'],wv:20,cp:300,ohneZahl:true},
  'Mit dem Bauern zurück':{fuer:'b',fehler:'gxf3',strafe:['Qh4','d4','Rad8','Re4','Qxh3','Qf1','Qxf1+','Kxf1','exd4'],wv:20,cp:-300,ohneZahl:true}};
 assert.deepEqual(Ab.map(T=>T.k),Object.keys(soll));
 const i=K.teile.findIndex(T=>T.k=='Was du mitnimmst');assert.equal(i,K.teile.length-1);
 for(const T of Ab){const o=soll[T.k],wo=T.k;assert.equal(T.fuer,o.fuer,wo);assert.equal(T.gesund,true,wo);assert.ok(T.stufe>K.stufe,wo);
  const b=P.find(x=>x.falle?.verteidigung===T.verteidigung&&x.falle.fehlzug),fz=b.falle.fehlzug;assert.equal(fz.san,o.fehler,wo);
  // Zug 6 oder später
  const c=new Chess(fz.fen);assert.ok(c.moveNumber()>=6,wo);
  // Zahl aus human.json: n = Partien der Stellung, anteil = Anteil des Fehlzugs
  // ohne Zahl nur, wenn human.json den Fehlzug wirklich nicht führt (Stellung fehlt oder Zug unter der Schwelle); quellen nennt den Teil
  const h=H[Ku.epd(fz.fen)];if(o.ohneZahl){assert.equal(T.haeufig,undefined,wo);assert.ok(!h?.[1].some(x=>x[0]==o.fehler),wo);assert.ok(K.quellen.some(q=>q.text.includes(`„${T.k}“`)),wo)}
  else{assert.ok(h,wo);assert.equal(T.haeufig.n,h[0],wo);assert.equal(T.haeufig.stufe,'1400');
  assert.equal(Math.round(T.haeufig.anteil*1000),Math.round(h[1].find(x=>x[0]==o.fehler)[1]*1000),wo)}
  // vor dem Fehler fast ausgeglichen, nach der Strafe deutlich: Werte aus der wert-Datei (Sicht Weiß)
  const ws=e=>{const w=W.k[e];assert.ok(w,e);return w.cp};
  assert.ok(Math.abs(ws(Ku.epd(fz.fen)))<=60,wo);
  const zz=P.filter(x=>x.teil==K.teile.indexOf(T)&&x.zug).map(x=>x.zug.san);const k=zz.indexOf(o.fehler);
  assert.deepEqual(zz.slice(k+1,k+1+o.strafe.length),o.strafe,wo);
  const ende=P.filter(x=>x.teil==K.teile.indexOf(T)).at(-1);const we=ws(Ku.epd(ende.fen));assert.ok(o.cp>0?we>=o.cp:we<=o.cp,`${wo}: ${we}`);
  const satz=T.z.filter(x=>typeof x=='string').join(' ');assert.match(satz,/Die Bilanz: /,wo);assert.match(satz,/Stockfish/,wo);assert.match(satz,/Falle ist gesund/,wo);
  assert.match(JSON.stringify(T.z),/Warnzeichen/,wo)}
 // Fehler von Weiß: der Springer auf c3 ist gefesselt und deckt e4 nicht; am Ende zwei Bauern weniger
 const d4=Ab[0],e=P.filter(x=>x.teil==K.teile.indexOf(d4)).at(-1),g=new Chess(e.fen);
 const n=(f,t)=>g.board().flat().filter(q=>q&&q.color==f&&q.type==t).length;assert.equal(n('b','p')-n('w','p'),2);assert.equal(g.get('c3')?.type,'n');
 // Fehler von Schwarz: die Frage nach d4 mit dem ruhigen Fehlzug Te1, am Ende ein Bauer mehr und der schwarze König auf f8 ohne Rochade
 const q=fragen.find(b=>b.frage.m=='d4'&&b.teil==K.teile.indexOf(Ab[1]));assert.ok(q&&q.tiefer&&q.frage.karte);assert.ok(q.frage.w.Re1);
 const a6=P.filter(x=>x.teil==K.teile.indexOf(Ab[1])).at(-1),h2=new Chess(a6.fen),m=(f)=>h2.board().flat().filter(x=>x&&x.color==f&&x.type=='p').length;
 assert.equal(m('w')-m('b'),1);assert.equal(h2.get('f8')?.type,'k');assert.doesNotMatch(a6.fen.split(' ')[2],/[kq]/);
 // Springer am Rand: b4 greift a5 und c5 zugleich an (Frage mit Fehlzug Lb3), am Ende Material gleich, aber drei schwarze Bauern auf der c-Linie
 const ti=T=>K.teile.findIndex(x=>x.k==T),q3=fragen.find(b=>b.frage.m=='b4'&&b.teil==ti('Der Springer am Rand'));assert.ok(q3&&q3.tiefer&&q3.frage.karte&&q3.frage.w.Bb3);
 const g3=new Chess(q3.fen);g3.move('b4');assert.deepEqual(['a5','c5'].map(f=>g3.get(f)?.type),['n','b']);assert.equal(g3.get('b4')?.type+g3.get('b4')?.color,'pw');
 const e3=new Chess(P.filter(x=>x.teil==ti('Der Springer am Rand')).at(-1).fen),wert=(c,f)=>c.board().flat().filter(x=>x&&x.color==f).reduce((s,x)=>s+({p:1,n:3,b:3,r:5,q:9,k:0})[x.type],0);
 assert.equal(wert(e3,'w'),wert(e3,'b'));assert.deepEqual(['c7','c6','c5'].map(f=>e3.get(f)?.type+e3.get(f)?.color),['pb','pb','pb']);
 // Läufer nach b3: vor dem Fehler deckt nur d3 den Bauern e4, die Damen auf der d-Linie; am Ende ein Bauer weniger ohne Damen
 const w3=P.find(x=>x.teil==ti('Der Läufer weicht nach b3')&&x.zug?.san=='Bb3'),v3=new Chess(w3.zug.before);
 assert.equal(v3.get('d1')?.type,'q');assert.equal(v3.get('d8')?.type,'q');
 const e4=new Chess(P.filter(x=>x.teil==ti('Der Läufer weicht nach b3')).at(-1).fen);assert.equal(wert(e4,'b')-wert(e4,'w'),1);assert.ok(!/q/i.test(e4.fen().split(' ')[0]));
 // Der Hauptweg fragt an derselben Stelle schon nach exd5 mit dem Fehlzug Lb3
 assert.ok(fragen.some(b=>b.frage.m=='exd5'&&b.frage.w?.Bb3&&Ku.epd(b.fen)==Ku.epd(w3.zug.before)));
 // Zuerst die Rochade: Entscheidungsfrage zu W1 direkt nach dessen Teil, an der Stellung vor 6.d4, kein eigener Fallen-Teil
 const r=K.teile[ti('Der Bauer eilt nach d4')+1];assert.equal(r.k,'Zuerst die Rochade');assert.equal(r.tiefer,true);assert.ok(!r.art);
 const qr=fragen.find(b=>b.teil==ti('Zuerst die Rochade'));assert.equal(qr.frage.m,'O-O');assert.ok(qr.frage.karte);
 assert.equal(Ku.epd(qr.fen),Ku.epd(P.find(x=>x.teil==ti('Der Bauer eilt nach d4')&&x.zug?.san=='d4').zug.before));
 assert.equal([].concat(qr.frage.w.d4)[1],'exd4 cxd4 Bb4+ Nc3 Nxe4');
 // Zu früh nach d5: vor dem Fehler deckt nur der König f7 und nur der Läufer c8 den Bauern b7; Frage exd5 mit Fehlzug Lb3, am Ende ein Bauer mehr, Doppelbauer e6/e5
 const s2=P.find(x=>x.teil==ti('Zu früh nach d5')&&x.zug?.san=='d5'),v2=new Chess(s2.zug.before);
 assert.equal(v2.get('e8')?.type,'k');assert.equal(v2.get('c8')?.type,'b');assert.equal(v2.get('f8'),undefined);
 const q2=fragen.find(b=>b.teil==ti('Zu früh nach d5'));assert.equal(q2.frage.m,'exd5');assert.ok(q2.frage.karte);assert.equal([].concat(q2.frage.w.Bb3)[1],'dxe4 dxe4 Qxd1 Bxd1 Nxe4');
 const e5=new Chess(P.filter(x=>x.teil==ti('Zu früh nach d5')).at(-1).fen),bau=f=>e5.board().flat().filter(x=>x&&x.color==f&&x.type=='p').length;
 assert.equal(wert(e5,'w')-wert(e5,'b'),1);assert.equal(bau('w')-bau('b'),1);assert.deepEqual(['e6','e5'].map(f=>e5.get(f)?.type+e5.get(f)?.color),['pb','pb']);
 // die beste Verteidigung 7…Se7 (Stockfish Tiefe 24 vor 7…Sxd5) steht in der Bilanz
 assert.match(K.teile[ti('Zu früh nach d5')].z.filter(x=>typeof x=='string').join(' '),/Springer nach e7.*e5.*Bauern mehr/s);
 // Bauer nach b5: vorher bewacht b4 das Feld a5, danach springt der Springer dorthin; am Ende ein Bauer weniger, Schwarz mit beiden Läufern, Doppelbauer b3/b5
 const w2=P.find(x=>x.teil==ti('Der Bauer rückt nach b5')&&x.zug?.san=='b5'),v5=new Chess(w2.zug.before);
 assert.equal(v5.get('b4')?.type+v5.get('b4')?.color,'pw');assert.equal(v5.get('c6')?.type,'n');assert.equal(v5.get('c4')?.type,'b');
 const e6=new Chess(P.filter(x=>x.teil==ti('Der Bauer rückt nach b5')).at(-1).fen),fig=(f,t)=>e6.board().flat().filter(x=>x&&x.color==f&&x.type==t).length;
 assert.equal(wert(e6,'b')-wert(e6,'w'),1);assert.equal(fig('b','b'),2);assert.equal(fig('w','b'),1);assert.deepEqual(['b3','b5'].map(f=>e6.get(f)?.type+e6.get(f)?.color),['pw','pw']);
 // Erst der Bauer nach a4: Entscheidungsfrage direkt nach dem Teil, an der Stellung vor 7.b5, Fehlzug b5 mit der Folge bis zum Tausch des Läufers
 const r2=K.teile[ti('Der Bauer rückt nach b5')+1];assert.equal(r2.k,'Erst der Bauer nach a4');assert.equal(r2.tiefer,true);assert.ok(!r2.art);
 const qa=fragen.find(b=>b.teil==ti('Erst der Bauer nach a4'));assert.equal(qa.frage.m,'a4');assert.ok(qa.frage.karte);
 assert.equal(Ku.epd(qa.fen),Ku.epd(w2.zug.before));assert.equal([].concat(qa.frage.w.b5)[1],'Na5 Bb3 d5 exd5 Nxb3 axb3 Nxd5');
 // Springer nach f4: vorher greifen Springer f3 und Turm e1 den Bauern e5 an, nur der Springer c6 deckt ihn; nach 10.Txe5 steht der Springer f4 ohne Schutz vor dem Läufer c1
 const s5=P.find(x=>x.teil==ti('Der Springer nach f4')&&x.zug?.san=='Nf4'),v6=new Chess(s5.zug.after);
 assert.deepEqual(v6.attackers('e5','w').sort(),['e1','f3']);assert.deepEqual(v6.attackers('e5','b'),['c6']);assert.deepEqual(v6.attackers('f4','b'),['e5']);
 const r5=P.find(x=>x.teil==ti('Der Springer nach f4')&&x.zug?.san=='Rxe5'),v7=new Chess(r5.fen);assert.deepEqual(v7.attackers('f4','b'),[]);assert.ok(v7.attackers('f4','w').includes('c1'));
 const q5=fragen.find(b=>b.teil==ti('Der Springer nach f4'));assert.equal(q5.frage.m,'Nxe5');assert.ok(q5.frage.karte&&q5.frage.ok.Bxf4&&q5.frage.ok.d4);assert.equal([].concat(q5.frage.w.g3)[1],'Nh3+ Kf1 Nxf2');
 const e7=new Chess(P.filter(x=>x.teil==ti('Der Springer nach f4')).at(-1).fen),bau7=f=>e7.board().flat().filter(x=>x&&x.color==f&&x.type=='p').length;
 assert.equal(wert(e7,'w')-wert(e7,'b'),1);assert.equal(bau7('w')-bau7('b'),1);assert.ok(!/q/i.test(e7.fen().split(' ')[0]));
 // Springer verlässt f3: vorher versperrt er den Weg von g4 zur Dame d1; nach 9.Lxd5 greift der Läufer g4 die Dame an; am Ende Turm gegen Springer
 const w4=P.find(x=>x.teil==ti('Der Springer verlässt f3')&&x.zug?.san=='Nxe5'),v8=new Chess(w4.zug.before);
 assert.equal(v8.get('f3')?.type+v8.get('f3')?.color,'nw');assert.equal(v8.get('d1')?.type,'q');assert.equal(v8.get('e2'),undefined);assert.equal(v8.get('d7'),undefined);assert.equal(v8.get('c8')?.type,'b');
 assert.ok(!fragen.some(b=>b.teil==ti('Der Springer verlässt f3')));
 const g4=P.find(x=>x.teil==ti('Der Springer verlässt f3')&&x.zug?.san=='Bg4'),v9=new Chess(g4.fen);assert.ok(v9.attackers('d1','b').includes('g4'));
 const e8=new Chess(P.filter(x=>x.teil==ti('Der Springer verlässt f3')).at(-1).fen),fig8=(f,t)=>e8.board().flat().filter(x=>x&&x.color==f&&x.type==t).length;
 assert.equal(wert(e8,'b')-wert(e8,'w'),2);assert.equal(fig8('b','r')-fig8('w','r'),1);assert.equal(fig8('w','n')-fig8('b','n'),1);
 // Läufer schlägt auf f2: vorher deckt nur der König f2 und der Springer steht auf d5; Frage Kxf2, weicht der König aus, fällt der Turm e1; am Ende Läufer für Bauer
 const s6=P.find(x=>x.teil==ti('Der Läufer schlägt auf f2')&&x.zug?.san=='Bxf2+'),v10=new Chess(s6.zug.before);
 assert.deepEqual(v10.attackers('f2','w'),['g1']);assert.equal(v10.get('e1')?.type+v10.get('e1')?.color,'rw');assert.equal(v10.get('d5')?.type+v10.get('d5')?.color,'nb');
 const q6=fragen.find(b=>b.teil==ti('Der Läufer schlägt auf f2'));assert.equal(q6.frage.m,'Kxf2');assert.ok(q6.frage.karte);
 assert.equal([].concat(q6.frage.w.Kh1)[1],'Bxe1 Qxe1');assert.equal([].concat(q6.frage.w.Kf1)[1],'Bxe1 Nxe1');
 const e9=new Chess(P.filter(x=>x.teil==ti('Der Läufer schlägt auf f2')).at(-1).fen);assert.equal(wert(e9,'w')-wert(e9,'b'),2);assert.equal(e9.get('g1')?.type,'k');
 // Mit dem Bauern zurück: Köder 9…Lxf3, nach 10.gxf3 fehlt g2 vor dem König; am Ende zwei Bauern weniger ohne Damen
 const w5=P.find(x=>x.teil==ti('Mit dem Bauern zurück')&&x.zug?.san=='gxf3'),v11=new Chess(w5.zug.after);
 assert.equal(v11.get('g2'),undefined);assert.equal(v11.get('h3')?.type+v11.get('h3')?.color,'pw');assert.equal(v11.get('c5')?.type+v11.get('c5')?.color,'bb');
 const e10=new Chess(P.filter(x=>x.teil==ti('Mit dem Bauern zurück')).at(-1).fen),bau10=f=>e10.board().flat().filter(x=>x&&x.color==f&&x.type=='p').length;
 assert.equal(wert(e10,'b')-wert(e10,'w'),2);assert.equal(bau10('b')-bau10('w'),2);assert.ok(!/q/i.test(e10.fen().split(' ')[0]));
 // Mit der Dame zurück: Entscheidungsfrage direkt nach dem Teil, an der Stellung vor 10.gxf3, Fehlzug gxf3 mit der Folge bis zum Bauern h3
 const r3=K.teile[ti('Mit dem Bauern zurück')+1];assert.equal(r3.k,'Mit der Dame zurück');assert.equal(r3.tiefer,true);assert.ok(!r3.art);
 const qd=fragen.find(b=>b.teil==ti('Mit der Dame zurück'));assert.equal(qd.frage.m,'Qxf3');assert.ok(qd.frage.karte);
 assert.equal(Ku.epd(qd.fen),Ku.epd(w5.zug.before));assert.equal([].concat(qd.frage.w.gxf3)[1],'Qh4 d4 Rad8 Re4 Qxh3');
 // Schluss nennt die zehn Abzweigungen
 assert.match(K.teile.at(-1).z.join(' '),/zehn Abzweigungen/);
 // keine zwei Karten mit gleicher Stellung und gleichem Zug
 const ids=Ku.karten(K).map(c=>c.id);assert.equal(new Set(ids).size,ids.length)});

// Ältere Fragen bekommen den verlockenden Fehler samt Widerlegung (Stockfish Tiefe 24, Sicht Weiß):
// Te1-Frage Sxe5 −5,5 (e5 von c6 gedeckt, nach Lxd5 Zwischenzug Lg4), h3-Frage Sxe5 −8,9 (Fesselung, Lxf2+ und Lxd1), a4-Frage d4 −1,6 (Sf3 gefesselt: Sxd4 Lxd1; cxd4 Sxd4), d4-Frage Scxe5 −5,4 (f6 deckt);
// Lc4-Frage Sxe5 −4,0 (c6 deckt), c3-Frage Sg5 −6,4 (Dxg5 über e7/f6), d3-Frage Lxf7+ −5,4 (Kxf7 Sg5+ Kg8 −6,5), c3-Frage nach d3 Sxe5 −4,5 (c6 deckt, Sxe5 greift c4 an)
test('e-italienisch: Fehlzug mit Widerlegung an den Fragen nach Lc4, c3, d3, Te1, h3, a4 und d4',()=>{
 const soll={'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -':['Bc4','Nxe5','Nxe5'],
  'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -':['c3','Ng5','Qxg5'],
  'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -':['d3','Bxf7+','Kxf7 Ng5+ Kg8'],
  'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq -':['c3','Nxe5','Nxe5'],
  'r1bq1rk1/ppp2ppp/2n5/2bnp3/2B5/2PP1N2/PP3PPP/RNBQ1RK1 w - -':['Re1','Nxe5','Nxe5 Bxd5 Bg4 Qb3 Nxd3'],
  'r2q1rk1/ppp2ppp/2n5/2bnp3/2B3b1/2PP1N2/PP3PPP/RNBQR1K1 w - -':['h3','Nxe5','Bxf2+ Kxf2 Bxd1'],
  'r2q1rk1/ppp2ppp/1nn5/2b1p2b/2B5/2PP1N1P/PP1N1PP1/R1BQR1K1 w - -':['a4','d4','exd4 Bb5 dxc3 bxc3'],
  'rn1q1rk1/ppp1b1pp/5p2/1P2p2b/P1N5/2PP1N1P/5PP1/R1BQR1K1 w - -':['d4','Ncxe5','fxe5']};
 for(const[e,[m,fz,fo]]of Object.entries(soll)){const b=fragen.find(x=>Ku.epd(x.fen)==e);assert.ok(b,e);assert.equal(b.frage.m,m);
  assert.deepEqual(Object.keys(b.frage.w||{}),[fz]);const[t,f]=b.frage.w[fz];assert.equal(f,fo);assert.ok(t.split(/\s+/).length>=15,t);
  const c=new Chess(b.fen);c.move(fz);for(const z of fo.split(' '))c.move(z)}
 // Wert nach dem Fehlzug (Sicht Weiß, wert.json): mindestens anderthalb Bauern im Nachteil
 for(const[e,[m,fz]]of Object.entries(soll)){const b=fragen.find(x=>Ku.epd(x.fen)==e),c=new Chess(b.fen);c.move(fz);const v=W.k[Ku.epd(c.fen())];assert.ok(v&&v.cp<=-150,`${fz}: ${JSON.stringify(v)}`)}});
