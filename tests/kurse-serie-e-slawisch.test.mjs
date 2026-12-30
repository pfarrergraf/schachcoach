// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-slawisch nach der Form von e-beschleunigter-drache, aus Sicht von Schwarz. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke). Der Kurs entsteht in Runden (Plan im Statusbericht lanes/status/kb.md, „KB.5 Schritt 5“):
// solange er nicht ganz ist, sind nur die Meldungen in UNFERTIG erlaubt; mit dem letzten Teil wird die Liste leer.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-slawisch.json'),W=lies('kurse/e-slawisch.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-slawisch');
const ABZ=['Der Läufer wird gejagt','Der Läufer auf d6','Der Läufer nach g5','Die Dame schlägt auf c4','Die Dame schlägt auf d6','Der Springer schlägt auf h7'];
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});
const nach=(fen,z)=>{const c=new Chess(fen);for(const m of z.split(' '))c.move(m);return c};

// R8: Hauptweg ganz (Teile 1 bis 11) mit beiden Fallen, Vertiefungen A bis D, zwei Tafeln und allen sechs Abzweigungen S1 bis S3, W1 bis W3; es fehlen Übungen.
// Die Falle auf c4 bleibt ohne haeufig: ab dem Bauern nach b5 gibt es keine Stellung mehr in human.json (wiring).
const UNFERTIG={fehler:[],
 hinweise:['Merkspruch e-slawisch fehlt in kurse/merksprueche.json','kein Verweis auf ein Muster','Falle „Der Läufer schlägt auf c4“ ohne haeufig']};

test('e-slawisch: Prüfung mit Werten und Buch, nur die Meldungen des unfertigen Kurses',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),UNFERTIG.fehler);
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}),UNFERTIG.hinweise);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'b');assert.equal(K.gruppe,'Slawisch (Schwarz)');assert.equal(K.merksatz,'e-slawisch');assert.equal(K.rang,plan.rang)});

test('e-slawisch: Hauptfilm folgt der Hauptfolge von ke, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h,film=haupt.filter(b=>b.zug);
 assert.ok(film.length>=8);assert.deepEqual(film.map(b=>b.zug.san),z.slice(0,film.length));
 assert.equal(film.map(b=>b.hk).join(''),h.slice(0,film.length));
 // der Kern (nach dem Bauern nach c6) liegt im Hauptfilm
 assert.ok(haupt.some(b=>b.zug&&Ku.epd(b.fen)==plan.kern))});

test('e-slawisch: jede Frage aus Sicht von Schwarz, nennt die Lage, Fehlzüge mit Widerlegung',()=>{
 assert.ok(fragen.length>=3);assert.ok(fragen.filter(b=>b.frage.karte).length>=3);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'b');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}
 // Kernideen: c6 deckt d5, erst der Springer, auf c4 schlagen, b5 hält den Bauern, Läufer nach b4 und b7, Springer nach d5
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(0,7).map(b=>b.frage.m),['c6','Nf6','dxc4','b5','Bb4','Bb7','Nd5']);
 // ok-Züge sind laut Stockfish gleich gut (höchstens 0,3 Bauern schlechter als der Kurszug)
 for(const b of fragen){const gut=W.k[Ku.epd(nach(b.fen,b.frage.m).fen())].cp;
  for(const s of Object.keys(b.frage.ok||{}))assert.ok(W.k[Ku.epd(nach(b.fen,s).fen())].cp-gut<=30,`${b.frage.m}: ok ${s}`)}
 // der Läufer zu früh heraus: nach f5 fehlt die Deckung von b7, nach dem Tausch auf d5 greift die Dame b7 und d5 an
 const nf6=fragen.find(b=>b.haupt&&b.frage.m=='Nf6');assert.deepEqual(Object.keys(nf6.frage.w),['Bf5']);
 const c=nach(nf6.fen,'Bf5 '+nf6.frage.w.Bf5[1]);
 for(const f of['b7','d5'])assert.ok(c.attackers(f,'w').some(x=>c.get(x).type=='q'),'Dame greift '+f+' an');
 assert.ok(!c.isAttacked('b7','b'),'b7 ungedeckt');
 assert.ok(W.k[Ku.epd(nach(nf6.fen,'Bf5').fen())].cp>=60,'Läufer nach f5: Weiß besser');
 // nach dem Springer nach c3: beide Läuferzüge kosten Zeit oder b7, verlieren aber kein Material (darum kein ?? in den Texten)
 const dx=fragen.find(b=>b.haupt&&b.frage.m=='dxc4');assert.deepEqual(Object.keys(dx.frage.w).sort(),['Bf5','Bg4']);
 assert.ok(nach(dx.fen,'Bg4 Ne5').attackers('g4','w').includes('e5'),'Springer greift den Läufer an');
 for(const s of['Bg4','Bf5']){const v=W.k[Ku.epd(nach(dx.fen,s).fen())].cp;assert.ok(v>=30&&v<200,s)}});

test('e-slawisch: Sprechtext ohne Notation und ohne Wörter über Film, App oder Buch',()=>{
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}
 assert.doesNotMatch(T.join(' '),/Film|\bApp\b|\bBuch\b|Hier endet|Video|\d+ (Prozent|Mal)\b/)});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-slawisch: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// Einstieg: die Stellung aus der Falle, die Schwarz im Hauptweg stellt (Bauer nach b5 als Köder, der Läufer schlägt auf c4, der Bauer schlägt zurück, die Dame kommt nach a4).
// Nicht plan.fallen: dort ist die schwarze Falle laut Plan nicht gesund (Abweichung, wiring). Ab R3 muss die Falle stellen in genau dieser Stellung enden.
// Die Dame auf a4 gibt kein Schach (der Bauer c6 sperrt die Diagonale), sie greift c4 und c6 an.
test('e-slawisch: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],c=new Chess();for(const m of T0.s.split(' '))c.move(m);
 assert.deepEqual(c.history().slice(-3),['Bxc4','bxc4','Qa4']);assert.equal(c.turn(),'b');assert.equal(c.inCheck(),false);
 assert.ok(T0.s.startsWith(plan.hauptfolge.z.split(' ').slice(0,10).join(' ')+' Bxc4'),'Hauptweg bis zum Bauern nach b5');
 assert.ok(W.k[Ku.epd(c.fen())].cp<=-300,'Schwarz steht klar besser');
 for(const f of['c4','c6'])assert.ok(c.attackers(f,'w').includes('a4'),'Dame greift '+f+' an');
 // Material: Schwarz hat einen Läufer mehr, die Bauern sind gleich viele
 const zahl=(t,f)=>c.board().flat().filter(x=>x&&x.type==t&&x.color==f).length;
 assert.equal(zahl('b','b')-zahl('b','w'),1);assert.equal(zahl('p','b'),zahl('p','w'));
 assert.doesNotMatch(T0.z.map(z=>z[1]).join(' '),/Schach/);
 assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz, also du\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

test('e-slawisch: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});

// Falle stellen (fuer:'b'): Köder b5, Fehler Läufer schlägt auf c4, der Bauer schlägt zurück, die Dame kommt nach a4; endet in der Stellung des Einstiegs. Nicht plan.fallen (siehe oben).
test('e-slawisch: Falle auf c4 im Film, gesund, endet in der Stellung des Einstiegs',()=>{
 const T=K.teile.find(T=>T.art=='falle'&&T.fuer=='b');assert.ok(T&&!T.tiefer);assert.equal(T.gesund,true);assert.equal(T.haeufig,undefined);
 const fb=P.filter(b=>b.falle?.fuer=='b'),fz=fb.find(b=>b.falle.fehlzug).falle.fehlzug;
 assert.equal(fz.san,'Bxc4');assert.equal(T.verteidigung.s,'Be2');
 assert.equal(T.s,plan.hauptfolge.z.split(' ').slice(0,9).join(' '));
 assert.deepEqual(fb.filter(b=>b.zug).map(b=>[b.zug.san,b.m]),[['b5',''],['Bxc4','??'],['bxc4',''],['Qa4','']]);
 const ein=P.find(b=>b.teil==0);assert.equal(Ku.epd(fb.at(-1).fen),Ku.epd(ein.fen));
 // richtig verteidigt ist es ausgeglichen, nach dem Fehler steht Schwarz klar besser; auch der Springer auf b5 verliert eine Figur
 const c=new Chess(fz.fen);c.move('Be2');assert.ok(Math.abs(W.k[Ku.epd(c.fen())].cp)<60);assert.ok(W.k[Ku.epd(fb.at(-1).fen)].cp<=-300);
 const sb=new Chess(fz.fen);sb.move('Nxb5');sb.move('cxb5');assert.ok(sb.board().flat().filter(x=>x?.type=='n'&&x.color=='w').length==1);
 // nur c4 kann fallen: c6 deckt der Springer
 const e=new Chess(ein.fen);assert.ok(e.isAttacked('c6','b')&&!e.isAttacked('c4','b'));
 const satz=T.z.filter(x=>typeof x=='string').join(' ');assert.match(satz,/Falle ist gesund/);assert.doesNotMatch(satz,/[Vv]iele/);
 assert.match(satz,/einen Läufer für einen Bauern/)});

// R3: b5 hält c4; Läufer nach b4 gegen den Verteidiger von e4 (nach d6 gabelt e5); Läufer nach b7 auf die lange Diagonale; Springer nach d5 gegen e5
test('e-slawisch: Fragen von b5 bis zum Springer nach d5, Fehlzüge mit Werten, Ende mit gleich vielen Bauern',()=>{
 const q=m=>fragen.find(b=>b.haupt&&b.frage.m==m),v=(b,z)=>W.k[Ku.epd(nach(b.fen,z).fen())].cp;
 const b5=q('b5');assert.deepEqual(Object.keys(b5.frage.w).sort(),['Bg4','e6']);
 for(const s of['Bg4','e6'])assert.ok(v(b5,s)>=80,s);assert.ok(nach(b5.fen,'b5').isAttacked('c4','b'));
 const bb4=q('Bb4');assert.ok(nach(bb4.fen,'Bb4').attackers('c3','b').length>=1);assert.ok(new Chess(bb4.fen).attackers('e4','w').includes('c3'));
 const g=nach(bb4.fen,'Bd6 e5');for(const f of['d6','f6'])assert.ok(g.attackers(f,'w').includes('e5'),'Gabel '+f);assert.ok(v(bb4,'Bd6')>=300);
 const bb7=q('Bb7'),d=nach(bb7.fen,'Bb7 axb5 cxb5');assert.ok(d.attackers('e4','b').includes('b7'),'lange Diagonale');
 const nd5=q('Nd5');assert.deepEqual(Object.keys(nd5.frage.w).sort(),['Ne4','Ng8','O-O']);
 assert.ok(v(nd5,'O-O')>=300&&v(nd5,'Ne4')>=300&&v(nd5,'Ng8')>=150);
 const e4=nach(nd5.fen,'Ne4');assert.equal(e4.attackers('e4','w').length,2);assert.equal(e4.attackers('e4','b').length,1);
 const n=nach(nd5.fen,'Nd5');assert.ok(n.attackers('d5','b').includes('e6'));
 // nach dem Springer auf b5 hängt c4 (Läufer und Dame), der Springer nach b6 deckt; Ende ausgeglichen mit gleich vielen Bauern
 const sb=nach(nd5.fen,'Nd5 Nxb5');assert.deepEqual(sb.attackers('c4','w').sort(),['c2','e2']);assert.ok(!sb.isAttacked('c4','b'));
 const ende=haupt.find(b=>b.zug?.san=='N7b6'),brett=ende.fen.split(' ')[0],z=ch=>[...brett].filter(x=>x==ch).length;
 assert.equal(ende.zug.san,'N7b6');assert.equal(z('P'),z('p'));assert.ok(Math.abs(W.k[Ku.epd(ende.fen)].cp)<60);assert.ok(new Chess(ende.fen).isAttacked('c4','b'))});

// R4: der Bauer nach c3 (sonst fällt ein Springer), Springer nach f6 gegen das Matt auf h7, h6 vor dem Schlagen auf d7 (der Turm f8 hängt am Läufer a3);
// Ende mit einem Bauern weniger, aber ausgeglichen, und der Hauptfilm erreicht Zug 30
test('e-slawisch: Fragen von c3 bis h6, Matt auf h7 widerlegt, Ende mit offener Bilanz',()=>{
 const q=m=>fragen.findLast(b=>b.haupt&&b.frage.m==m),v=(b,z)=>W.k[Ku.epd(nach(b.fen,z).fen())];
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(7).map(b=>b.frage.m),['c3','Nf6','h6']);
 const c3=q('c3'),n=nach(c3.fen,'c3');for(const f of['b4','d5'])assert.ok(n.attackers('c3','b').includes(f),'deckt c3: '+f);
 // nach der Rochade fällt c4 (der Läufer e2 deckt das Feld), Weiß hat einen Bauern mehr und steht klar besser
 assert.ok(v(c3,'O-O').cp>=300,'Rochade');const ro=nach(c3.fen,'O-O bxc4');assert.ok(ro.attackers('c4','w').includes('e2')&&ro.attackers('d5','w').includes('c4'));
 const roz=nach(c3.fen,'O-O '+c3.frage.w['O-O'][1]).fen().split(' ')[0],rz=ch=>[...roz].filter(x=>x==ch).length;assert.equal(rz('P')-rz('p'),1);for(const[a,b]of[['N','n'],['B','b'],['R','r']])assert.equal(rz(a),rz(b));
 const nf6=q('Nf6'),h7=new Chess(nf6.fen);assert.deepEqual(h7.attackers('h7','w').sort(),['c2','g5']);
 assert.deepEqual(Object.keys(nf6.frage.w).sort(),['Qxd6','Qxg5','g6','h6']);
 for(const s of['Qxd6','h6'])assert.ok(nach(nf6.fen,s+' '+nf6.frage.w[s][1]).isCheckmate(),s+' erlaubt Matt');
 assert.ok(v(nf6,'Qxg5').cp>=500);assert.ok(nach(nf6.fen,'g6 Ne4').attackers('f6','w').includes('e4'));// g6 hält h7, ist aber schlechter (Tiefe 24: +0,71 gegen +0,17; wert.json mit 3 s nur knapp), kein Materialverlust
 const g6=v(nf6,'g6').cp-v(nf6,'Nf6').cp;assert.ok(g6>0&&g6<100,'g6 etwas schlechter');
 assert.ok(nach(nf6.fen,'Nf6').attackers('h7','b').includes('f6'));
 const h6=q('h6'),d7=new Chess(h6.fen);assert.ok(d7.attackers('f8','w').includes('a3'),'Läufer greift f8 an');
 assert.deepEqual(Object.keys(h6.frage.w).sort(),['Nbxd7','Qxd7']);for(const s of['Nbxd7','Qxd7'])assert.ok(v(h6,s).cp>=120,s);
 assert.ok(nach(h6.fen,'h6').attackers('g5','b').includes('h6'));
 // nimmt Weiß den Turm, schlägt Schwarz den Springer und holt d7: Turm für Springer und Bauer (Tiefe 24 nach Bc5 Nbd5 Bc4 Qxd7: 0,00)
 const tz=nach(h6.fen,'h6 Bxf8 hxg5 Bc5 Nbd5 Bc4 Qxd7').fen().split(' ')[0],t=(ch,f=tz)=>[...f].filter(x=>x==ch).length-[...h6.fen.split(' ')[0]].filter(x=>x==ch).length;
 assert.deepEqual(['r','N','P','p','n','R'].map(ch=>t(ch)),[-1,-1,-1,0,0,0],'Turm gegen Springer und den Bauern d7');
 // nach dem Bauern d7: Weiß einen Bauern mehr, Figuren gleich, Stockfish ausgeglichen; der Film endet nach Zug 30
 const film=haupt.filter(b=>b.zug),d7f=film.find(b=>b.zug.san=='Qxd7'),zahl=(fen,ch)=>[...fen.split(' ')[0]].filter(x=>x==ch).length;
 assert.equal(zahl(d7f.fen,'P')-zahl(d7f.fen,'p'),1);for(const[a,b]of[['Q','q'],['R','r'],['B','b'],['N','n']])assert.equal(zahl(d7f.fen,a),zahl(d7f.fen,b));
 assert.ok(Math.abs(W.k[Ku.epd(d7f.fen)].cp)<60);assert.equal(film.length,plan.hauptfolge.z.split(' ').length);
 const ende=film.at(-1);assert.equal(ende.zug.san,'Rd8');assert.ok(Math.abs(W.k[Ku.epd(ende.fen)].cp)<60);
 const e=new Chess(ende.fen);assert.ok(e.attackers('f5','b').includes('d6')&&!e.isAttacked('f5','w'),'Springer nach f5');
 const f5=new Chess(ende.fen.replace(' w ',' b '));f5.move('Nf5');assert.deepEqual(f5.attackers('d4','b').sort(),['d8','f5']);
 const letzt=K.teile.at(-1);assert.equal(letzt.k,'Was du mitnimmst');assert.ok(letzt.z.every(z=>typeof z=='string'))});

// R5: Vertiefungen aus plan.abweichungen (A Springer nach c3 zuerst, B Tausch auf d5, C Bauer nach e3) und D Bauer nach a4 (linien.json slaw-h).
// Werte Tiefe 24 im Statusbericht „KB.5 Schritt 5“; hier nur gegen e-slawisch.wert.json.
const material=fen=>{const v={p:1,n:3,b:3,r:5,q:9,k:0};let s=0;for(const ch of fen.split(' ')[0])if(v[ch.toLowerCase()]!=null)s+=ch==ch.toUpperCase()?v[ch.toLowerCase()]:-v[ch];return s};
const weg=T=>{const c=new Chess();for(const m of [...T.s.split(' '),...T.z.flatMap(x=>Array.isArray(x)?x[0].split(' '):Ku.istFrage(x)?[x.m]:[])].filter(Boolean))c.move(m);return c};
const satz=T=>T.z.filter(x=>typeof x=='string').join(' ');
test('e-slawisch: Vertiefungen A bis D, Zugumstellung, Folgen aus dem Plan, Partie Carlsen gegen Firouzja',()=>{
 const V=K.teile.filter(T=>T.tiefer&&!ABZ.includes(T.k));assert.deepEqual(V.map(T=>T.k),['Weiß tauscht auf d5','Weiß spielt e3','Der Springer nach c3 zuerst','Weiß spielt a4']);
 for(const T of V){assert.equal(T.art,'abweichung');assert.ok(T.stufe>K.stufe)}
 const L=x=>Array.isArray(x)?x:x.split(' '),T=k=>K.teile.find(T=>T.k==k),ab=z=>plan.abweichungen.find(a=>a.zug==z),ende=k=>W.k[Ku.epd(P.filter(b=>b.k==k).at(-1).fen)].cp;
 // B: genau die Folge des Plans
 const b=ab('cxd5');assert.equal(weg(T('Weiß tauscht auf d5')).history().join(' '),[...L(b.knoten.z),b.zug,...L(b.folge.z)].join(' '));
 // C: die Folge des Plans; die Frage nach dem Läufer kommt nach dem Springer nach f3
 const c=ab('e3');assert.equal(weg(T('Weiß spielt e3')).history().join(' '),[...L(c.knoten.z),c.zug,...L(c.folge.z)].join(' '));
 // A: nach dem Springer nach f3 und dem Schlagen auf c4 dieselbe Stellung wie im Hauptweg
 const a=ab('Nc3'),A=weg(T('Der Springer nach c3 zuerst'));assert.equal(A.history().join(' '),[...L(a.knoten.z),a.zug,...L(a.folge.z).slice(0,3)].join(' '));
 const dx=haupt.find(x=>x.zug?.san=='dxc4');assert.equal(Ku.epd(A.fen()),Ku.epd(dx.fen));assert.match(satz(T('Der Springer nach c3 zuerst'))+P.filter(x=>x.k=='Der Springer nach c3 zuerst').map(x=>x.text).join(' '),/genau die Stellung, die du schon kennst/);
 // D: Bauer nach a4, Läufer nach f5, Springer holt c4 zurück; Material gleich
 assert.equal(weg(T('Weiß spielt a4')).history().join(' '),plan.hauptfolge.z.split(' ').slice(0,8).join(' ')+' a4 Bf5 Ne5 e6 f3 Bb4 Nxc4 O-O');
 assert.equal(material(weg(T('Weiß spielt a4')).fen()),0);
 for(const k of['Weiß tauscht auf d5','Weiß spielt e3','Weiß spielt a4'])assert.ok(Math.abs(ende(k))<60,k);
 // Partie: Carlsen spielte e3, Firouzja Springer nach f6 und Bauer nach e6 (nicht der Läufer nach f5) und gewann
 const q=K.quellen.find(q=>q.art=='partie');assert.equal(q.url,plan.partie.adresse);assert.equal(q.zuege,plan.partie.z);assert.equal(q.ergebnis,plan.partie.ergebnis);assert.equal(q.jahr,plan.partie.jahr);
 assert.ok(q.zuege.startsWith('d4 d5 c4 c6 e3 Nf6 Nc3 e6'));assert.ok(!q.zuege.split(' ').slice(0,20).includes('Bf5'));
 assert.match(satz(T('Weiß spielt e3')),/Carlsen.*Toronto.*Firouzja.*anderen guten Aufbau.*gewann mit Schwarz/);assert.doesNotMatch(satz(T('Weiß spielt e3')),/Playoff|Stichkampf/)});

test('e-slawisch: Fragen der Vertiefungen, Fehlzüge mit Widerlegung',()=>{
 const q=(k,m)=>fragen.find(b=>b.k==k&&b.frage.m==m),v=(b,z)=>W.k[Ku.epd(nach(b.fen,z).fen())].cp;
 // B: die Dame schlägt zurück, der Springer greift sie an; der Läufer nach f5 lässt b7 und d5 der Dame
 const cx=q('Weiß tauscht auf d5','cxd5');assert.deepEqual(Object.keys(cx.frage.w),['Qxd5']);assert.ok(nach(cx.fen,'Qxd5 Nc3').attackers('d5','w').includes('c3'));assert.ok(v(cx,'Qxd5')-v(cx,'cxd5')>=80);
 const bn=q('Weiß tauscht auf d5','Nf6'),bq=nach(bn.fen,'Bf5 Qb3');for(const f of['b7','d5'])assert.ok(bq.attackers(f,'w').includes('b3'),f);assert.ok(!bq.isAttacked('b7','b'));
 // C: der Läufer nach f5 ist hier gut; gegen die Dame auf b3 decken die Dame nach b6 und nach c7 den Bauern b7; das Schlagen auf c4 holt der Läufer f1 zurück
 const cf=q('Weiß spielt e3','Bf5');assert.ok(v(cf,'Bf5')<60);for(const d of['Qb6','Qc7'])assert.ok(nach(cf.fen,'Bf5 Qb3 '+d).attackers('b7','b').includes(d.slice(1)),d);
 assert.ok(new Chess(cf.fen).attackers('c4','w').includes('f1'));assert.ok(v(cf,'dxc4')>v(cf,'Bf5'));assert.ok(cf.frage.q.includes('c1'));
 // A: Lehrstelle zur Falle: der Läufer nach f5 lässt b7 hängen
 const an=q('Der Springer nach c3 zuerst','Nf6');assert.ok(an.tiefer);assert.deepEqual(an.frage.w.Bf5[1],'Qb3');assert.ok(!nach(an.fen,'Bf5 Qb3').isAttacked('b7','b'));
 // D: der Bauer auf c4 überwacht b3, darum ist b7 nach dem Läufer nach f5 sicher; der Bauer nach b5 kostet den Bauern c4 und a7 kommt unter Druck
 const df=q('Weiß spielt a4','Bf5'),d=nach(df.fen,'Bf5');assert.ok(d.attackers('b3','b').includes('c4'));
 assert.deepEqual(Object.keys(df.frage.w),['b5']);const b5=nach(df.fen,'b5 '+df.frage.w.b5[1]);assert.ok(b5.attackers('a7','w').includes('a1'));assert.equal(material(b5.fen()),1,'Weiß einen Bauern mehr');assert.ok(v(df,'b5')>=100);
 assert.match(df.frage.w.b5[0],/halboffene a-Linie/);
 // A: kein falscher Name für den Bauern nach e6 nach dem Springer nach c3
 assert.doesNotMatch(an.frage.ok.e6,/Halbslawisch/)});

// Falle meiden (fuer:'w', wie plan.fallen meiden): der Läufer nach f5 lässt b7 ohne Deckung, die Dame kommt nach b3; Häufigkeit aus human.json (wie e-italienisch)
test('e-slawisch: Falle Dame gegen b7 aus dem Plan, im Film, gesund, Weiß gewinnt einen Bauern',()=>{
 const H=lies('human.json'),T=K.teile.find(T=>T.art=='falle'&&T.fuer=='w'),pf=plan.fallen.find(f=>f.art=='meiden');
 assert.ok(T&&!T.tiefer);assert.equal(T.k,'Die Dame greift b7 an');
 const b=P.find(x=>x.falle?.verteidigung===T.verteidigung&&x.falle.fehlzug);assert.equal(b.falle.fehlzug.san,pf.fehler);assert.equal(Ku.epd(b.falle.fehlzug.fen),pf.gestellt.epd);
 assert.equal(T.verteidigung.s,plan.abweichungen.find(a=>a.zug=='Nc3').antwort.zug);assert.equal(T.gesund,pf.gesund.erfuellt);
 const h=H[pf.gestellt.epd];assert.equal(T.haeufig.n,h[0]);assert.equal(T.haeufig.stufe,'1400');assert.equal(Math.round(T.haeufig.anteil*100),Math.round(h[1].find(x=>x[0]=='Bf5')[1]*100));
 const fb=P.filter(x=>x.k==T.k&&x.zug);
 assert.deepEqual(fb.map(x=>[x.zug.san,x.m]),[['Bf5','?'],['Qb3',''],['Qb6',''],['Qxb6',''],['axb6',''],['cxd5',''],['Nf6',''],['dxc6',''],['bxc6','']]);
 // nach dem Tausch auf d5 kann Schwarz nicht zurückschlagen (Springer c3); am Ende hat Weiß einen Bauern mehr, ebenso nach dem Springer nach f6 und dem Schlagen auf b7
 assert.ok(new Chess(fb.find(x=>x.zug.san=='cxd5').fen).attackers('d5','w').includes('c3'));
 assert.equal(material(fb.at(-1).fen),1);assert.ok(W.k[Ku.epd(fb.at(-1).fen)].cp>=100);
 const n=new Chess(b.falle.fehlzug.fen);for(const m of'Bf5 Qb3 Nf6 Qxb7'.split(' '))n.move(m);assert.equal(material(n.fen()),1);
 // die Dame nach b3 sofort: wenige (human.json, n ≥ 100, unter zehn Prozent)
 const bf=new Chess(b.falle.fehlzug.fen);bf.move('Bf5');const hb=H[Ku.epd(bf.fen())];assert.ok(hb[0]>=100);assert.ok(hb[1].find(x=>x[0]=='Qb3')[1]<0.1);
 const s=satz(T);assert.match(s,/Nur wenige.*nach deinem Läufer nach f5.*Dame nach b3/);assert.match(s,/Springer nach f6/);assert.doesNotMatch(s,/Zurückschlagen kannst du nicht/);assert.match(s,/Falle ist gesund/);assert.match(s,/Weiß hat einen Bauern mehr/);assert.doesNotMatch(s,/beste Verteidigung/)});

// Zwei Tafeln: am Kern (Vertiefung A, nicht im Film) und nach dem Springer nach c3 (Falle, im Film nicht vor Minute zwei)
test('e-slawisch: zwei Tafeln aus kurse/stufen.json, im Film eine, nicht vor Minute zwei',async()=>{
 const stat=P.filter(b=>b.stat),an=(r,m)=>r[1].find(x=>x[0]==m)?.[1]??0;assert.equal(stat.length,2);
 const [t1,t2]=stat;assert.equal(t1.stat,plan.kern);assert.ok(t1.tiefer);assert.equal(t1.k,'Der Springer nach c3 zuerst');assert.deepEqual(t1.statStufen,['1400','2500+']);
 const r1=S.k[t1.stat];assert.ok(an(r1['1400'],'Nc3')>=0.5&&an(r1['1400'],'Nc3')<0.55,'jeder Zweite');assert.equal(r1['2500+'][1][0][0],'Nf3');assert.ok(an(r1['2500+'],'Nc3')>0.25&&an(r1['2500+'],'Nc3')<1/3,'knapp ein Drittel');
 assert.equal(t2.k,'Die Dame greift b7 an');assert.equal(t2.stat,plan.fallen.find(f=>f.art=='meiden').gestellt.epd);
 const r2=S.k[t2.stat];assert.ok(an(r2['1400'],'Bf5')>0.17&&an(r2['1400'],'Bf5')<0.2,'fast jeder Fünfte');assert.ok(an(r2['2500+'],'Nf6')>0.85&&an(r2['2500+'],'Nf6')<0.9,'fast neun von zehn');
 const {execFileSync}=await import('node:child_process'),film=new URL('../tools/kurs-film.mjs',import.meta.url).pathname;
 const quer=JSON.parse(execFileSync(process.execPath,[film,'e-slawisch','--plan'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}));
 const st=quer.zeitleiste.filter(z=>z.stat);assert.equal(new Set(st.map(z=>z.nr)).size,1);assert.ok(st[0].t0>=120,`erste Tafel bei ${st[0].t0} s`);assert.ok(quer.sekunden<=960,`${quer.sekunden} s`)});

// R6: Abzweigungen S1 (Läufer nach g4, mit Daten) und S2 (Läufer nach d6, ohne Daten), je hinter dem Teil mit der Frage, in deren Stellung sie abzweigen
const H=lies('human.json'),anteilH=(fen,m)=>H[Ku.epd(fen)][1].find(x=>x[0]==m)?.[1]??0;
test('e-slawisch: Abzweigung S1 Läufer gejagt: nach g4 und h5 jagen die Bauern den Läufer, Weiß klar besser bei gleichem Material',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Läufer wird gejagt'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Du schlägst auf c4');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung der Frage nach dem Schlagen auf c4 (Hauptfilm), deren Fehlzug Läufer nach g4 ist
 const dx=fragen.find(b=>b.haupt&&b.frage.m=='dxc4');assert.equal(Ku.epd(B[0].fen),Ku.epd(dx.fen));assert.ok(dx.frage.w.Bg4);assert.ok(B.every(b=>!b.frage));
 // Daten: Läufer nach g4 fast jeder Dritte, Springer nach e5 jeder Achte (n ≥ 100, Herkunft S); danach keine Daten, Herkunft E
 for(const[s,lo,hi,re]of[['Bg4',0.28,1/3,/^Fast jeder Dritte auf Stufe 1400/],['Ne5',0.12,0.13,/^Nur jeder Achte/]]){const b=B.find(b=>b.zug?.san==s);assert.ok(H[Ku.epd(b.zug.before)][0]>=100);
  const a=anteilH(b.zug.before,s);assert.ok(a>lo&&a<hi,`${s} ${a}`);assert.equal(b.hk,'S');assert.match(b.text,re)}
 const ne=B.find(b=>b.zug?.san=='Ne5');assert.equal(H[Ku.epd(ne.fen)],undefined);assert.ok(B.filter(b=>b.zug).slice(2).every(b=>b.hk=='E'));
 assert.ok(!new Chess(B.find(b=>b.zug?.san=='Bg4').fen).isAttacked('b7','b'));
 // der Fehler nach h5 kostet über anderthalb Bauern
 const bh=B.find(b=>b.zug?.san=='Bh5');assert.equal(bh.m,'?');assert.ok(W.k[Ku.epd(bh.fen)].cp-W.k[Ku.epd(bh.zug.before)].cp>=150);
 // nach dem Bauern nach h4 droht h5: zieht Schwarz etwas anderes, hat der Läufer auf g6 nach h5 kein sicheres Feld
 const h4=B.find(b=>b.zug?.san=='h4');assert.equal(h4.m,'!');const c=nach(h4.fen,'a6 h5');assert.equal(c.get('g6')?.type,'b');assert.ok(c.isAttacked('g6','w'));
 for(const m of c.moves({verbose:true}).filter(m=>m.from=='g6'))assert.ok(c.isAttacked(m.to,'w'),m.san);
 // beste Verteidigung: nach dem Tausch auf c3 ist e4 frei, der Läufer flüchtet über e4 und d5 nach e6
 const qd=B.find(b=>b.zug?.san=='Qxd7');assert.ok(!new Chess(qd.fen).isAttacked('e4','w'));
 const zs=B.filter(b=>b.zug).map(b=>b.zug.san);assert.deepEqual(zs.filter((s,k)=>/^B/.test(s)&&B.filter(b=>b.zug)[k].zug.color=='b'),['Bg4','Bh5','Bg6','Be4','Bd5','Be6']);
 // Ende: Material gleich, Weiß klar besser (mindestens zwei Bauern)
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Be6');assert.equal(material(z.fen),0);assert.ok(W.k[Ku.epd(z.fen)].cp>=200,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-3).text,/^Die Bilanz: Material ist gleich\. Aber dein Läufer hat sechs Züge gemacht.*klar besser\.$/);
 // Satz: nach f5 statt h5 tauscht Weiß auf d5, und der Bauer nach e4 greift den Läufer an, gleich wie Schwarz zurückschlägt
 for(const r of['Nxd5','cxd5']){const f5=nach(bh.zug.before,`Bf5 cxd5 ${r} e4`);assert.ok(f5.attackers('f5','w').includes('e4'),r)}
 assert.match(B.at(-2).text,/^Auch nach f5 statt h5/);assert.match(B.at(-1).text,/^Richtig ist nach dem Springer auf e5 der Rückzug nach c8.*schlag auf c4\.$/)});

test('e-slawisch: Abzweigung S2 Läufer auf d6: der Bauer nach e5 greift Läufer und Springer an, Weiß behält eine Figur für einen Bauern',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Läufer auf d6'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Läufer nach b4');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung der Frage Läufer nach b4 (Hauptfilm), Fehlzug derselbe Weg wie dort
 const bb=fragen.find(b=>b.haupt&&b.frage.m=='Bb4');assert.equal(Ku.epd(B[0].fen),Ku.epd(bb.fen));assert.ok(B.every(b=>!b.frage));
 const zs=B.filter(b=>b.zug).map(b=>b.zug.san).join(' ');assert.ok(zs.startsWith(['Bd6',bb.frage.w.Bd6[1]].join(' ')));
 // keine Daten: keine Zahl, Herkunft E
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 const bd=B.find(b=>b.zug?.san=='Bd6'),e5=B.find(b=>b.zug?.san=='e5');assert.equal(bd.m,'??');assert.equal(e5.m,'!');
 assert.ok(W.k[Ku.epd(bd.fen)].cp-W.k[Ku.epd(bd.zug.before)].cp>=300);
 // der Bauer auf e5 greift Läufer d6 und Springer f6 an; zieht der Springer zuerst weg, schlägt er den Läufer
 const c=new Chess(e5.fen);for(const q of['d6','f6'])assert.ok(c.attackers(q,'w').includes('e5'),q);
 assert.equal(nach(e5.fen,'Nd5 exd6').get('d6')?.color,'w');assert.match(B.find(b=>!b.zug&&/^Zuerst den Springer/.test(b.text)).text,/schlägt der Bauer deinen Läufer/);
 // Ende: nach dem Tausch auf b5 hängt c4, Weiß eine Figur für einen Bauern und klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Nxb5');assert.equal(material(z.fen),2);assert.ok(W.k[Ku.epd(z.fen)].cp>=500,`${W.k[Ku.epd(z.fen)].cp}`);
 const d=new Chess(z.fen);assert.ok(d.isAttacked('c4','w'));assert.ok(!d.isAttacked('c4','b'));
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat eine Figur für einen Bauern.*klar vorn\.$/);assert.match(B.at(-1).text,/^Richtig ist der Läufer nach b4 oder nach e7/)});

test('e-slawisch: Abzweigung S3 Dame auf d6: der Bauer lockt, Dame und Springer setzen auf h7 matt',()=>{
 const i=K.teile.findIndex(T=>T.k=='Die Dame schlägt auf d6'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Wer deckt h7?');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung der Frage Springer nach f6 (Hauptfilm), deren Fehlzug die Dame auf d6 ist
 const nf=fragen.find(b=>b.haupt&&b.frage.m=='Nf6'&&b.frage.w?.Qxd6);assert.equal(Ku.epd(B[0].fen),Ku.epd(nf.fen));assert.ok(nf.frage.w.Qxd6);assert.ok(B.every(b=>!b.frage));
 // keine Daten: keine Zahl, Herkunft E
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 // Warnsignal: d6 ohne Schutz, auf h7 zielen Dame und Springer, nur der König deckt
 const c=new Chess(nf.fen);assert.deepEqual(c.attackers('d6','w'),[]);assert.deepEqual(c.attackers('h7','w').sort(),['c2','g5']);assert.deepEqual(c.attackers('h7','b'),['g8']);
 const qd=B.find(b=>b.zug?.san=='Qxd6');assert.equal(qd.m,'??');assert.equal(W.k[Ku.epd(qd.fen)].matt,1);
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Qxh7#');assert.ok(new Chess(z.fen).isCheckmate());
 // richtig: nach dem Springer nach f6 deckt er h7
 assert.ok(nach(nf.fen,'Nf6').attackers('h7','b').includes('f6'));
 assert.match(B.at(-2).text,/^Das Warnsignal war da: Dame und Springer/);assert.match(B.at(-1).text,/^Richtig ist der Springer von d5 nach f6\. Er deckt h7/)});

test('e-slawisch: Abzweigung W1 Läufer nach g5: dein Läufer nimmt e4 den Verteidiger, nach dem Damentausch zwei Bauern mehr',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Läufer nach g5'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Bauer kommt nach e5');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt im Hauptfilm vor dem weißen Bauern nach e5; statt dessen der Läufer nach g5
 const e5=haupt.find(b=>b.zug?.san=='e5');assert.equal(Ku.epd(B[0].fen),Ku.epd(e5.zug.before));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 const bg=B.find(b=>b.zug?.san=='Bg5');assert.equal(bg.m,'??');assert.ok(W.k[Ku.epd(bg.zug.before)].cp-W.k[Ku.epd(bg.fen)].cp>=250);
 // Warnsignal: e4 hängt an Springer c3 und Dame c2, angegriffen von Springer f6 und Läufer b7
 const c=new Chess(bg.fen);assert.deepEqual(c.attackers('e4','w').sort(),['c2','c3']);assert.deepEqual(c.attackers('e4','b').sort(),['b7','f6']);
 // die Frage aus Sicht von Schwarz, Fehlzüge mit Werten (nach dem Zug, aus Sicht von Weiß)
 const q=B.find(b=>b.frage);assert.equal(q.frage.m,'Bxc3');assert.equal(q.frage.seite,'b');assert.ok(q.frage.karte);
 const w=s=>W.k[Ku.epd(nach(q.fen,s).fen())].cp;assert.ok(w('Nxe4')>=500);assert.ok(w('O-O')>=100);assert.ok(Math.abs(w('h6'))<=50);
 assert.equal(nach(q.fen,'Nxe4 Bxd8').get('d8')?.color,'w');
 // nach dem Zurückschlagen der Dame deckt niemand e4; der Springer greift Dame und Läufer an, der Läufer die Dame
 const qx=B.find(b=>b.zug?.san=='Qxc3');assert.equal(qx.m,'?');assert.deepEqual(new Chess(qx.fen).attackers('e4','w'),[]);
 const nx=new Chess(B.find(b=>b.zug?.san=='Nxe4').fen);for(const f of['c3','g5'])assert.ok(nx.attackers(f,'b').includes('e4'),f);assert.ok(nx.attackers('d8','w').includes('g5'));
 // Ende: Damen getauscht, Schwarz zwei Bauern mehr, klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Kxd8');assert.equal(material(z.fen),-2);assert.ok(W.k[Ku.epd(z.fen)].cp<=-400,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.ok(!/q/i.test(z.fen.split(' ')[0]));
 // Satz: besser 12.e5 Lb4 13.exf6 gxf6, jede Seite verliert einen Springer, auch dann hat Schwarz zwei Bauern mehr
 const bx=B.find(b=>b.zug?.san=='Bxc3');assert.equal(material(nach(bx.fen,'e5 Bb4 exf6 gxf6').fen()),-2);
 assert.match(B.at(-3).text,/^Die Bilanz: Die Damen sind getauscht, und du hast zwei Bauern mehr\..*klar vorn\.$/);
 assert.match(B.at(-2).text,/^Besser für Weiß ist nach dem Schlagen auf c3 der Bauer nach e5/);assert.match(B.at(-1).text,/^Richtig ist für Weiß der Bauer nach e5/)});

test('e-slawisch: Abzweigung W2 Dame schlägt auf c4: der Springer auf b6 deckt, Weiß gibt die Dame für Springer und Bauer',()=>{
 const i=K.teile.findIndex(T=>T.k=='Die Dame schlägt auf c4'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Bauer geht nach c3');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt im Hauptfilm vor dem weißen Bauern nach b3; statt dessen schlägt die Dame auf c4
 const b3=haupt.find(b=>b.zug?.san=='b3');assert.equal(Ku.epd(B[0].fen),Ku.epd(b3.zug.before));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 // Warnsignal: c4 angegriffen von Läufer e2 und Dame c2, gedeckt vom Springer b6
 const c=new Chess(b3.zug.before);assert.deepEqual(c.attackers('c4','w').sort(),['c2','e2']);assert.deepEqual(c.attackers('c4','b'),['b6']);assert.equal(material(b3.zug.before),0);
 const qc=B.find(b=>b.zug?.san=='Qxc4');assert.equal(qc.m,'??');assert.ok(W.k[Ku.epd(qc.zug.before)].cp-W.k[Ku.epd(qc.fen)].cp>=500);
 // die Frage aus Sicht von Schwarz; Läufer retten oder Rochade lässt die Dame entkommen, Weiß behält den Bauern
 const q=B.find(b=>b.frage);assert.equal(q.frage.m,'Nxc4');assert.equal(q.frage.seite,'b');assert.ok(q.frage.karte);assert.ok(new Chess(q.fen).attackers('b4','w').includes('c4'));
 const w=s=>W.k[Ku.epd(nach(q.fen,s).fen())].cp;assert.ok(w('Be7')>=30&&w('Be7')<100);assert.ok(w('O-O')>=30&&w('O-O')<100);
 assert.equal(material(nach(q.fen,'Be7 Qb3').fen()),1);assert.equal(material(nach(q.fen,'O-O Qd3').fen()),1);
 // Ende: Weiß hat die Dame für Springer und Bauer gegeben
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Bxc4');assert.equal(material(z.fen),-5);assert.ok(W.k[Ku.epd(z.fen)].cp<=-500,`${W.k[Ku.epd(z.fen)].cp}`);
 // Satz: zuerst der Läufer, dann die Dame, Weiß einen Bauern mehr
 assert.equal(material(nach(b3.zug.before,'Bxc4 Nxc4 Qxc4').fen()),1);
 assert.match(B.at(-3).text,/^Die Bilanz: Weiß hat seine Dame für einen Springer und einen Bauern gegeben\..*klar vorn\.$/);
 assert.match(B.at(-2).text,/^Richtig ist für Weiß der Bauer nach b3 wie im Hauptweg\..*ausgeglichen\.$/);assert.match(B.at(-1).text,/^Merk dir, wie bei der Falle auf c4/)});

test('e-slawisch: Abzweigung W3 Springer schlägt auf h7: nach dem Springer auf f6 ist h7 zweimal gedeckt, Weiß gibt eine Figur für zwei Bauern',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Springer schlägt auf h7'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Die Dame schlägt auf d6');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt im Hauptfilm nach dem Springer nach f6; statt des Läufers nach a3 schlägt der Springer auf h7
 const nf=fragen.find(b=>b.haupt&&b.frage.m=='Nf6'&&b.frage.w?.Qxd6),st=nach(nf.fen,'Nf6');assert.equal(Ku.epd(B[0].fen),Ku.epd(st.fen()));
 assert.ok(haupt.some(b=>b.zug?.san=='Ba3'&&Ku.epd(b.zug.before)==Ku.epd(st.fen())));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 // Warnsignal: zwei Angreifer (Springer g5, Dame c2), zwei Verteidiger (Springer f6, König)
 assert.deepEqual(st.attackers('h7','w').sort(),['c2','g5']);assert.deepEqual(st.attackers('h7','b').sort(),['f6','g8']);assert.equal(material(st.fen()),0);
 const nx=B.find(b=>b.zug?.san=='Nxh7'&&b.zug.color=='w');assert.equal(nx.m,'??');assert.ok(W.k[Ku.epd(nx.zug.before)].cp-W.k[Ku.epd(nx.fen)].cp>=300);
 // die Frage: der Springer schlägt zurück; der König darf nicht (die Dame deckt h7); die Dame auf d6 kostet den Turm
 const q=B.find(b=>b.frage);assert.equal(q.frage.m,'Nxh7');assert.equal(q.frage.seite,'b');assert.ok(q.frage.karte);
 const cq=new Chess(q.fen);assert.ok(!cq.moves().includes('Kxh7'));assert.ok(cq.attackers('f8','w').includes('h7'));
 assert.ok(W.k[Ku.epd(nach(q.fen,'Qxd6').fen())].cp>=300);assert.equal(nach(q.fen,'Qxd6 Nxf8').get('f8')?.color,'w');
 // Ende: Weiß holt c3, Schwarz eine Figur für zwei Bauern, klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Qxc3');assert.equal(material(z.fen),-1);assert.ok(W.k[Ku.epd(z.fen)].cp<=-300,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat einen Springer für den Bauern auf h7 gegeben\..*eine Figur für zwei Bauern.*klar vorn\.$/);
 assert.match(B.at(-1).text,/^Richtig ist für Weiß der Läufer nach a3 wie im Hauptweg\./)});
