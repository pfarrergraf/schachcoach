// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-caro-kann nach der Form von e-italienisch, aus Sicht von Schwarz. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke); Plan im Statusbericht lanes/status/kb.md, „KB.5 Schritt 3“.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-caro-kann.json'),W=lies('kurse/e-caro-kann.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-caro-kann');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});

test('e-caro-kann: Prüfung mit Werten und Buch ohne Fehler, nur die erwarteten Hinweise',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),[]);
 // den Merkspruch trägt nur der Integrator ein
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}).filter(h=>!/^Merkspruch e-caro-kann fehlt/.test(h)),[]);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'b');assert.equal(K.gruppe,'Caro-Kann (Schwarz)');assert.equal(K.merksatz,'e-caro-kann');
 // Verweis auf den Musterkurs m-f7-f2 bei der Falle auf f7 (es gibt ihn); m-opfer-e6-f7 gibt es nicht
 assert.ok(fs.existsSync(new URL('../kurse/m-f7-f2.json',import.meta.url)));assert.ok(!/m-opfer/.test(JSON.stringify(K)));
 const vw=P.filter(b=>b.muster.length);assert.deepEqual(vw.map(b=>[b.zug?.san,b.muster]),[['Nxf7',['m-f7-f2']]]);assert.equal(vw[0].falle.fuer,'b')});

test('e-caro-kann: Hauptfilm folgt der Hauptfolge von ke, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h,film=haupt.filter(b=>b.zug);
 assert.ok(film.length>=11);assert.deepEqual(film.map(b=>b.zug.san),z.slice(0,film.length));
 assert.equal(film.map(b=>b.hk).join(''),h.slice(0,film.length))});

test('e-caro-kann: jede Frage aus Sicht von Schwarz, nennt die Lage, Fehlzüge mit Widerlegung',()=>{
 assert.ok(fragen.length>=4);assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'b');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}
 // Kernideen: c6, d5, der Läufer nach f5 vor e6, der Tausch auf d3, der Hebel c5, Bauer zurück mit dem Springer, h5 gegen h4, der Springer schlägt auf c3
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(0,8).map(b=>b.frage.m),['c6','d5','Bf5','Bxd3','c5','Nxc5','h5','Nxc3']);
 // Plan-Frage 2 (Rückschlag auf e4, Fehlzug Dame nach b6) bewusst nur als Schritt: Pflicht-Rückschlag, keine verlockende Fehlantwort
 const p2=plan.fragen.find(f=>f.nr==2);assert.ok(!fragen.some(b=>Ku.epd(b.fen)==p2.epd));assert.ok(haupt.some(b=>b.zug?.san==p2.m&&Ku.epd(b.zug.before)==p2.epd));
 // Bauer zurück: der Läufer schlägt falsch, der Bauer nach b4 gabelt Dame und Läufer
 // Etappe ab Zug 21: der Turm dringt nach c3 ein; nach c5 gabelt der Springer auf b7, das Schach auf c1 kostet den Turm
 const fr=fragen.find(b=>b.frage.m=='Rc3');assert.equal(fr.frage.hk,'E');assert.deepEqual(Object.keys(fr.frage.w).sort(),['Rc1+','Rc5']);
 for(const s of['Rc5','Rc1+']){const c=new Chess(fr.fen);c.move(s);assert.ok(W.k[Ku.epd(c.fen())].cp>=300,s+' verliert Material')}
 const film=haupt.filter(b=>b.zug);assert.equal(film.at(-1).zug.san,'b6');assert.equal(film.length,60);
 const fc5=fragen.find(b=>b.frage.m=='Nxc5');assert.deepEqual(Object.keys(fc5.frage.w),['Bxc5']);const nb=new Chess(fc5.fen);nb.move('Bxc5');assert.ok(W.k[Ku.epd(nb.fen())].cp>=300,'Weiß gewinnt eine Figur')});

test('e-caro-kann: Sprechtext ohne Notation und ohne Wörter über Film, App oder Buch',()=>{
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}
 assert.doesNotMatch(T.join(' '),/Film|\bApp\b|\bBuch\b|Hier endet|Video|\d+ (Prozent|Mal)\b/)});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-caro-kann: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// Einstieg wie bei e-italienisch: die Stellung aus der Falle (Springer schlägt auf f7, König schlägt zurück), Frage 'Wer steht besser?', dann die Grundstellung
test('e-caro-kann: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],c=new Chess();for(const m of T0.s.split(' '))c.move(m);
 assert.equal(c.history().at(-1),'Kxf7');assert.equal(c.history().at(-2),'Nxf7');assert.equal(c.turn(),'w');
 // Falle aus dem Plan: Weiß schlägt nach dem Bauern h6 auf f7
 const pf=plan.fallen.find(f=>f.seite=='b');assert.equal(pf.fehler,'Nxf7');assert.ok(T0.s.startsWith(pf.z.join(' ')+' h6 Nxf7'));
 assert.ok(W.k[Ku.epd(c.fen())].cp<=-150,'Schwarz steht klar besser');
 assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz, also du\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

test('e-caro-kann: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});

test('e-caro-kann: Fallen aus dem Plan, beide Seiten, Häufigkeit aus human.json, gesund wie gerechnet und gesagt',()=>{
 const H=lies('human.json'),Fa=K.teile.filter(T=>T.art=='falle');assert.deepEqual(Fa.map(T=>T.fuer).sort(),['b','w']);
 for(const T of Fa){const pf=plan.fallen.find(f=>f.seite==T.fuer);assert.ok(pf,T.k);assert.ok(!T.tiefer,T.k+' gehört in den Film');
  const b=P.find(x=>x.falle?.verteidigung===T.verteidigung&&x.falle.fehlzug);
  assert.equal(b.falle.fehlzug.san,pf.fehler);assert.equal(Ku.epd(b.falle.fehlzug.fen),pf.gestellt.epd);
  assert.equal(T.verteidigung.s.split(' ')[0],pf.verteidigung.z[0]);assert.equal(T.gesund,pf.gesund.erfuellt);
  const h=H[pf.gestellt.epd];assert.equal(T.haeufig.n,h[0]);assert.equal(T.haeufig.n,pf.haeufigkeit.n);assert.equal(T.haeufig.stufe,'1400');
  assert.equal(Math.round(T.haeufig.anteil*100),Math.round(h[1].find(x=>x[0]==pf.fehler)[1]*100));
  const satz=T.z.filter(x=>typeof x=='string').join(' ');assert.match(satz,T.gesund?/Falle ist gesund/:/nicht gesund/,T.k)}
 // Falle auf f7 endet in der Stellung des Einstiegs; nach dem Läufer auf h5 steht Weiß klar besser
 const f7=P.filter(b=>b.falle?.fuer=='b').at(-1),ein=P.find(b=>b.teil==0);assert.equal(Ku.epd(f7.fen),Ku.epd(ein.fen));
 const h5=P.find(b=>b.falle?.fuer=='w'&&b.zug?.san=='Bh5');assert.ok(W.k[Ku.epd(h5.fen)].cp>=100,'Läufer nach h5 kostet');
 // Lehrstelle für die Seite, die beim Abtausch in die Falle tappen kann: die Frage nach dem Tausch auf f3 (Plan-Frage 1)
 const p1=plan.fragen.find(f=>f.nr==1),lehr=fragen.find(b=>Ku.epd(b.fen)==p1.epd);assert.ok(lehr&&lehr.tiefer);
 assert.equal(lehr.frage.m,'Bxf3');assert.deepEqual(Object.keys(lehr.frage.w),['Bh5']);assert.deepEqual(Object.keys(lehr.frage.ok).sort(),['Bd7','Bf5'])});

test('e-caro-kann: Vertiefungen Abtausch, Springer nach f3 und Läufer nach c4 aus dem Plan; Partie aus dem Plan',()=>{
 const V=K.teile.filter(T=>T.tiefer);assert.deepEqual(V.map(T=>T.k),['Nach dem Springer auf f7','Der Abtausch auf d5','Der Läufer nach f4','Der Springer nach f3','Der Läufer nach c4','Der Bauer sofort nach c5','Die Dame nach c7','Der Springer verlässt d4','Der Springer holt sich a2']);
 for(const T of V){assert.equal(T.art,'abweichung');assert.ok(T.stufe>K.stufe)}
 // Weg eines Teils: s, dann Züge der Schritte und richtige Antworten der Fragen
 const weg=T=>{const c=new Chess();for(const m of [...T.s.split(' '),...T.z.flatMap(x=>Array.isArray(x)?x[0].split(' '):Ku.istFrage(x)?[x.m]:[])].filter(Boolean))c.move(m);return c.history()};
 for(const a of plan.abweichungen){const T=V.find(T=>weg(T).slice(0,a.z.length).join(' ')==a.z.join(' '));assert.ok(T,a.z.join(' '));
  assert.deepEqual(weg(T).slice(a.z.length,a.z.length+a.folge.z.length),a.folge.z,T.k)}
 // Läufer nach c4: Weiß hat rochiert, darum ist der Läufer nach h5 hier richtig
 const c4=fragen.find(b=>b.k=='Der Läufer nach c4');assert.equal(c4.frage.m,'Bh5');assert.ok(c4.frage.ok.Bxf3);
 const q=K.quellen.find(q=>q.art=='partie');assert.equal(q.url,plan.partie.adresse);assert.equal(q.zuege,plan.partie.z);assert.equal(q.ergebnis,plan.partie.ergebnis);
 assert.match(T.join(' '),/Carlsen.*Rapport/)});

test('e-caro-kann: Tafeln aus kurse/stufen.json; im Film höchstens eine, nicht vor Minute zwei',async()=>{
 const stat=P.filter(b=>b.stat),anteil=(r,m)=>r[1].find(x=>x[0]==m)?.[1]??0;assert.equal(stat.length,2);
 // Film: nach 2...d5 rückt auf 1400 fast jeder Zweite nach e5 vor, fast jeder Vierte schlägt; Großmeister öfter e5
 const d5=stat.find(b=>b.haupt),r=S.k[d5.stat];assert.equal(d5.stat,Ku.epd(haupt.find(b=>b.zug?.san=='e5').zug.before));
 assert.ok(anteil(r['1400'],'e5')<0.5&&anteil(r['1400'],'e5')>0.45);assert.ok(anteil(r['1400'],'exd5')<0.25&&anteil(r['1400'],'exd5')>0.2);
 assert.ok(r.GM[0]>=100&&anteil(r.GM,'e5')>anteil(r['1400'],'e5'));
 // Vertiefung Springer nach f3: auf 1400 fast jeder Dritte Springer nach f3; d4 mit jeder Stufe öfter
 const k=stat.find(b=>b.tiefer),rk=S.k[k.stat];assert.equal(k.stat,plan.kern);const n=anteil(rk['1400'],'Nf3');assert.ok(n<1/3&&n>0.3);
 const d4=['1400','1600','1800','2000','2200','2500+','GM'].map(s=>anteil(rk[s],'d4'));assert.ok(d4.every((a,i)=>!i||a>d4[i-1]),`d4: ${d4}`);
 const {execFileSync}=await import('node:child_process'),film=new URL('../tools/kurs-film.mjs',import.meta.url).pathname;
 const quer=JSON.parse(execFileSync(process.execPath,[film,'e-caro-kann','--plan'],{encoding:'utf8'}));
 const t=quer.zeitleiste.find(z=>z.stat);assert.ok(t&&t.t0>=120,`erste Tafel bei ${t?.t0} s`);assert.ok(quer.sekunden<=960,`${quer.sekunden} s`)});

// kb-ital1 (9), für alle Eröffnungen ohne durchgehende Meisterpartie: Schluss mit Verwertung. Erst die beste Verteidigung (ruhig, König nach f1),
// dann der Fehler (Dame nach h6, Stockfish Tiefe 26: nach dem Schach auf e2 und der Dame nach d4 rund −2,3), Frage für Schwarz, Bilanz.
test('e-caro-kann: So gewinnst du daraus, nach dem Hauptweg und vor dem Schluss',()=>{
 const i=K.teile.findIndex(T=>T.k=='So gewinnst du daraus'),T0=K.teile[i];assert.equal(K.teile[i+1].k,'Was du mitnimmst');assert.equal(i+2,K.teile.length);
 assert.equal(T0.art,'abweichung');assert.ok(!T0.tiefer);assert.ok(Ku.kern(K).teile.some(T=>T.k==T0.k));
 const ende=haupt.filter(b=>b.zug).at(-1);assert.equal(Ku.epd(T0.fen),Ku.epd(ende.fen));
 const B=P.filter(b=>b.teil==i),cp=b=>W.k[Ku.epd(b.fen)].cp;
 assert.match(B[0].text,/König nach f1/);assert.ok(Math.abs(W.k[Ku.epd(ende.fen)].cp)<60,'vor dem Fehler ausgeglichen');
 const qh6=B.find(b=>b.zug?.san=='Qh6');assert.equal(qh6.m,'?');assert.match(qh6.text,/Das ist ein Fehler\.$/);
 const fr=B.find(b=>b.frage);assert.equal(fr.frage.m,'Ne2+');assert.equal(fr.frage.seite,'b');assert.ok(fr.frage.karte);
 assert.deepEqual(Object.keys(fr.frage.w),['Qxb3']);const c=new Chess(fr.fen);c.move('Qxb3');assert.ok(Math.abs(W.k[Ku.epd(c.fen())].cp)<60,'nach dem Bauern b3 wieder ausgeglichen');
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Qxe5');assert.ok(cp(z)<=-100,`Schwarz deutlich vorn: ${cp(z)}`);
 assert.match(B.at(-2).text,/einen Bauern mehr.*gut einem Bauern für dich/)});

test('e-caro-kann: Übungen ab der Planstellung und nach dem Springer auf f7, beide aus dem Kurs',()=>{
 const [plan1,falle]=K.ueben,w=u=>-W.k[Ku.epd(u.fen)].cp;assert.equal(K.ueben.length,2);
 // ziel 'remis' wie e-london und e-italienisch: die Ergebnissätze von 'halten' hat die Stimme noch nicht (tools/stimme.mjs, wiring)
 for(const u of K.ueben){assert.equal(u.ziel,'remis');assert.equal(u.seite,'b');assert.ok(P.some(b=>Ku.epd(b.fen)==Ku.epd(u.fen)),u.text);assert.doesNotMatch(u.text,/Remis|\b[KQRBN][a-h][1-8]/);assert.ok(w(u)>-50)}
 assert.equal(plan1.zuege,15);assert.ok(Math.abs(w(plan1))<60);
 assert.ok(haupt.some(b=>b.zug?.san=='a4'&&Ku.epd(b.fen)==Ku.epd(plan1.fen)));
 assert.ok(w(falle)>=150);assert.ok(P.some(b=>b.zug?.san=='Nxf7'&&Ku.epd(b.fen)==Ku.epd(falle.fen)))});

test('e-caro-kann: Kurzfassung höchstens drei Teile, hochkant höchstens drei Minuten',async()=>{
 assert.ok(K.kurzfassung.length>=1&&K.kurzfassung.length<=3);for(const n of K.kurzfassung)assert.ok(K.teile[n-1]&&!K.teile[n-1].tiefer,n);
 const {execFileSync}=await import('node:child_process'),film=new URL('../tools/kurs-film.mjs',import.meta.url).pathname;
 const hoch=JSON.parse(execFileSync(process.execPath,[film,'e-caro-kann','--plan','--format','hoch'],{encoding:'utf8'}));assert.ok(hoch.sekunden<=180,`${hoch.sekunden} s`)});

// kb-varianten8 (Eigentümer 30.12.): Abzweigungen ab Zug 7, je Seite, überspringbar, Stockfish Tiefe 24 (Plan „Abzweigungen R6“ im Statusbericht).
// Material in Bauerneinheiten aus Sicht von Weiß
const material=fen=>{const v={p:1,n:3,b:3,r:5,q:9,k:0};let s=0;for(const ch of fen.split(' ')[0])if(v[ch.toLowerCase()]!=null)s+=ch==ch.toUpperCase()?v[ch.toLowerCase()]:-v[ch];return s};
const H=lies('human.json'),anteilH=(fen,m)=>H[Ku.epd(fen)][1].find(x=>x[0]==m)?.[1]??0;

test('e-caro-kann: Abzweigung S1 nach dem Springer auf f7: der Läufer nach g4 kostet die Figur, der Bauer nach c5 behält sie',()=>{
 const i=K.teile.findIndex(T=>T.k=='Nach dem Springer auf f7'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Springer schlägt auf f7');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung nach dem Rückschlag des Königs (Ende der Falle, Einstieg)
 assert.equal(T0.s,K.teile[0].s);
 const fr=B.find(b=>b.frage);assert.equal(fr.frage.m,'c5');assert.equal(fr.frage.seite,'b');assert.ok(fr.frage.karte);
 // Daten: n 184, Läufer nach g4 jeder Vierte, c5 kommt vor (Herkunft S)
 const h=H[Ku.epd(fr.fen)];assert.ok(h[0]>=100);const g4=anteilH(fr.fen,'Bg4');assert.ok(g4>=0.22&&g4<0.3,`Bg4 ${g4}`);assert.ok(anteilH(fr.fen,'c5')>0);assert.equal(fr.frage.hk,'S');
 assert.deepEqual(Object.keys(fr.frage.w),['Bg4']);assert.match(fr.frage.w.Bg4[0],/^Jeder vierte Spieler/);
 // Widerlegung: Schach auf e5, der Springer holt die Figur zurück; Weiß hat danach einen Bauern mehr (Stockfish Tiefe 24: +5,90)
 const c=new Chess(fr.fen);c.move('Bg4');assert.equal(material(c.fen()),-2);for(const m of fr.frage.w.Bg4[1].split(' '))c.move(m);
 assert.equal(c.history()[1],'Ne5+');assert.equal(c.history().at(-1),'Nxg4');assert.equal(material(c.fen()),1);
 // richtige Antwort: die Figur bleibt, Schwarz klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(material(z.fen),-2);assert.ok(W.k[Ku.epd(z.fen)].cp<=-150,`${W.k[Ku.epd(z.fen)].cp}`);
 for(const s of Object.keys(fr.frage.ok)){const d=new Chess(fr.fen);d.move(s);assert.ok(W.k[Ku.epd(d.fen())].cp<=-150,s)}
 assert.match(B.at(-2).text,/^Die Bilanz: .*klar vorn\.$/)});

test('e-caro-kann: Abzweigung W1 Läufer nach f4: der Bauer nach h3 ist ungenau, nach dem Tausch auf f3 fällt d4',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Läufer nach f4'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Abtausch auf d5');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // erreichbar: jeder schwarze Zug vor der Abzweigung steht im Abtausch
 const ab=K.teile[i-1].s+' '+K.teile[i-1].z.filter(Array.isArray).map(x=>x[0]).join(' ');assert.ok(ab.startsWith(T0.s.split(' ').slice(0,5).join(' ')));
 for(const m of T0.s.split(' ').filter((_,j)=>j%2))assert.ok(ab.split(' ').includes(m),m);
 const f4=B.find(b=>b.zug?.san=='Bf4');assert.ok(H[Ku.epd(f4.zug.before)][0]>=100&&anteilH(f4.zug.before,'Bf4')>0);
 // fast jeder Dritte zieht h3 (n ≥ 100); Verlust passt zu ?!
 const h3=B.find(b=>b.zug?.san=='h3');assert.equal(h3.m,'?!');assert.ok(H[Ku.epd(h3.zug.before)][0]>=100);
 const a=anteilH(h3.zug.before,'h3');assert.ok(a>0.28&&a<1/3,`h3 ${a}`);assert.match(h3.text,/^Fast jeder dritte Spieler/);
 assert.ok(W.k[Ku.epd(h3.fen)].cp-W.k[Ku.epd(h3.zug.before)].cp<=-60);
 const fr=B.filter(b=>b.frage);assert.deepEqual(fr.map(b=>b.frage.m),['Bxf3','Nxd4']);
 // der Läufer nach h5 (in „Der Läufer nach c4“ richtig) ist hier falsch: der Bauer auf d4 stützt den Springer auf e5
 assert.deepEqual(Object.keys(fr[0].frage.w),['Bh5']);assert.match(fr[0].frage.w.Bh5[0],/Bauer auf d4/);assert.match(fr[0].frage.w.Bh5[1],/Ne5/);assert.ok(fr.every(b=>b.frage.karte&&b.frage.seite=='b'));
 // beide Rückschläge kosten Weiß etwa gleich viel (der Satz sagt 'ebenso viel')
 const q=B.find(b=>b.zug?.san=='Qxf3');
 assert.ok(Math.abs(W.k[Ku.epd(q.fen)].cp-W.k[Ku.epd(q.zug.before)].cp)<=40);
 // Ende: Schwarz rochiert, hat einen Bauern mehr und steht über einen Bauern vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'O-O');assert.equal(material(z.fen),-1);assert.ok(W.k[Ku.epd(z.fen)].cp<=-100);
 assert.match(B.at(-2).text,/^Die Bilanz: Du hast einen Bauern mehr/);assert.match(B.at(-1).text,/Läufer nach e2/)});

test('e-caro-kann: Abzweigung W2 Bauer sofort nach c5: h3 ist ungenau, nach der Rochade fällt d4, die Damen gehen vom Brett',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Bauer sofort nach c5'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Läufer kommt vor e6 heraus');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // erreichbar: der Bauer nach c5 ist eine ok-Antwort der Frage im Teil davor
 const q0=fragen.find(b=>b.teil==i-1);assert.ok(q0.frage.ok.c5);assert.equal(T0.s,'e4 c6 d4 d5 e5 c5');
 // Daten: jeder weiße Zug vor h3 ist häufig (n ≥ 100, mindestens 30 %); h3 spielt jeder Vierte, Verlust passt zu ?!
 const h3=B.find(b=>b.zug?.san=='h3');
 for(const b of B.slice(0,B.indexOf(h3)).filter(b=>b.zug?.color=='w')){assert.ok(H[Ku.epd(b.zug.before)][0]>=100,b.zug.san);assert.ok(anteilH(b.zug.before,b.zug.san)>=0.3,b.zug.san)}assert.equal(h3.m,'?!');const a=anteilH(h3.zug.before,'h3');assert.ok(a>=0.22&&a<0.28,`h3 ${a}`);assert.match(h3.text,/^Jeder vierte Spieler/);
 const fr=B.filter(b=>b.frage);assert.deepEqual(fr.map(b=>b.frage.m),['Bxf3','Qb6','Qxd4']);assert.ok(fr.every(b=>b.frage.karte&&b.frage.seite=='b'));
 // die Rochade ist der eigentliche Fehler (?), Le3 hält fast das Gleichgewicht (Satz davor)
 const oo=B.find(b=>b.zug?.san=='O-O');assert.equal(oo.m,'?');assert.ok(W.k[Ku.epd(oo.fen)].cp-W.k[Ku.epd(oo.zug.before)].cp<=-100);assert.match(B[B.indexOf(oo)-1].text,/Läufer nach e3/);
 // Springer statt Dame: Weiß opfert auf d5 und gleicht aus (Stockfish Tiefe 24: 0,00)
 assert.deepEqual(Object.keys(fr[2].frage.w),['Nxd4']);assert.match(fr[2].frage.w.Nxd4[1],/^Bxd5 exd5 Be3/);
 const c=new Chess(fr[2].fen);c.move('Nxd4');assert.ok(W.k[Ku.epd(c.fen())].cp>=-60);
 // Ende: Damen getauscht, Schwarz einen Bauern mehr und klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(material(z.fen),-1);assert.ok(!/q/i.test(z.fen.split(' ')[0]));assert.ok(W.k[Ku.epd(z.fen)].cp<=-150,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Du hast einen Bauern mehr/)});

test('e-caro-kann: Abzweigung S2 Dame nach c7: der Bauer nach b4 hält c5, Weiß bleibt einen Bauern vorn',()=>{
 const i=K.teile.findIndex(T=>T.k=='Die Dame nach c7'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Den Bauern zurückholen');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung der Frage nach dem Rückschlag auf c5 (Hauptfolge)
 const q0=fragen.find(b=>b.teil==i-1&&b.frage.m=='Nxc5');assert.equal(Ku.epd(B[0].fen),Ku.epd(q0.fen));
 const qc7=B.find(b=>b.zug?.san=='Qc7');assert.equal(qc7.m,'?');const b4=B.find(b=>b.zug?.san=='b4');assert.equal(b4.m,'!');
 assert.ok(W.k[Ku.epd(qc7.fen)].cp>=200);assert.ok(B.every(b=>!b.frage));
 // Ende: Weiß einen Bauern mehr (c5, gedeckt von b4), Wert mindestens drei Bauern
 const z=B.filter(b=>b.zug).at(-1);assert.equal(material(z.fen),1);assert.ok(W.k[Ku.epd(z.fen)].cp>=300,`${W.k[Ku.epd(z.fen)].cp}`);
 const c=new Chess(z.fen);assert.equal(c.get('c5')?.type,'p');assert.equal(c.get('b4')?.color,'w');
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat einen Bauern mehr/);assert.match(B.at(-1).text,/Springer/)});

test('e-caro-kann: Abzweigung W3 Springer verlässt d4: nach a6 muss er zurück, der Bauer auf c3 fällt',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Springer verlässt d4'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Die Dame nach c7');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // zweigt in der Hauptfolge nach 14...Se4 ab (statt 15.h4); keine Daten, darum keine Zahl und Herkunft E
 const z=plan.hauptfolge.z.split(' ');assert.equal(T0.s,z.slice(0,28).join(' '));assert.equal(z[28],'h4');
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 const nb5=B.find(b=>b.zug?.san=='Nb5');assert.equal(nb5.m,'?');assert.ok(W.k[Ku.epd(nb5.fen)].cp-W.k[Ku.epd(nb5.zug.before)].cp<=-150);
 const fr=B.filter(b=>b.frage);assert.deepEqual(fr.map(b=>b.frage.m),['a6','Qxc3']);assert.ok(fr.every(b=>b.frage.karte&&b.frage.seite=='b'));
 // sofort mit der Dame auf c3: der Springer auf b5 deckt den Bauern, die Dame geht verloren
 const c=new Chess(fr[0].fen);c.move('Qxc3');for(const m of fr[0].frage.w.Qxc3[1].split(' '))c.move(m);assert.ok(material(c.fen())>=5);
 // sofort mit dem Springer: Stockfish ausgeglichen (Tiefe 24: 0,00)
 const d=new Chess(fr[0].fen);d.move('Nxc3');assert.ok(Math.abs(W.k[Ku.epd(d.fen())].cp)<=60,`${W.k[Ku.epd(d.fen())].cp}`);
 // der Springer muss zurück; danach schlägt die Dame, das Feld b5 deckt der Bauer auf a6
 assert.equal(B.find(b=>b.zug?.san=='Nbd4').zug.color,'w');const e=new Chess(fr[1].fen);assert.equal(e.get('a6')?.type,'p');
 // Ende: Schwarz rochiert, einen Bauern mehr, mindestens einen Bauern vorn
 const zz=B.filter(b=>b.zug).at(-1);assert.equal(material(zz.fen),-1);assert.ok(W.k[Ku.epd(zz.fen)].cp<=-100,`${W.k[Ku.epd(zz.fen)].cp}`);
 assert.equal(new Chess(zz.fen).get('g8')?.type,'k');
 assert.match(B.at(-2).text,/^Die Bilanz: Du hast einen Bauern mehr/);assert.match(B.at(-1).text,/Bauer nach h4/)});

test('e-caro-kann: Abzweigung S3 Springer holt sich a2: zweimal angegriffen, einmal gedeckt, Weiß gewinnt die Figur',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Springer holt sich a2'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Das Feld e4');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // zweigt in der Hauptfolge nach 17.Dc2 ab (statt 17...Se4); keine Daten, darum keine Zahl und Herkunft E
 const z=plan.hauptfolge.z.split(' ');assert.equal(T0.s,z.slice(0,33).join(' '));assert.equal(z[33],'Ne4');
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));assert.ok(B.every(b=>!b.frage));
 const na2=B.find(b=>b.zug?.san=='Nxa2');assert.equal(na2.m,'??');assert.ok(W.k[Ku.epd(na2.fen)].cp-W.k[Ku.epd(na2.zug.before)].cp>=300);
 // auf a2 greifen Turm a1 und Dame c2 an, gedeckt nur von der Dame a5
 const c=new Chess(na2.fen);assert.deepEqual(c.attackers('a2','w').sort(),['a1','c2']);assert.deepEqual(c.attackers('a2','b'),['a5']);
 // Ende: Weiß eine Figur für zwei Bauern, Wert mindestens drei Bauern
 const zz=B.filter(b=>b.zug).at(-1);assert.equal(zz.zug.san,'Rxa2');assert.equal(material(zz.fen),1);assert.ok(W.k[Ku.epd(zz.fen)].cp>=300,`${W.k[Ku.epd(zz.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat eine Figur für zwei Bauern/);assert.match(B.at(-1).text,/^Richtig ist der Springer nach e4/);
 // Springer auf e4 sperrt die Diagonale c2-g6; nach Sb5 schlägt der Springer von d4 auf e6, nach fxe6 die Dame auf g6 mit Schach
 const e=new Chess(na2.zug.before);e.move('Nb5');e.move('Ndxe6');e.move('fxe6');assert.equal(e.move('Qxg6+').san,'Qxg6+');
 // Fehlantwort Sxc3 bei der Frage nach dem Bauern auf h5: De1 fesselt den Springer an die Dame
 const qh5=fragen.find(b=>b.frage.m=='h5');assert.deepEqual(qh5.frage.w.Nxc3[1],'Qe1 Qc7 Be3');
 const d=new Chess(qh5.fen);d.move('Nxc3');assert.ok(W.k[Ku.epd(d.fen())].cp>=200);d.move('Qe1');assert.equal(d.get('a5')?.type,'q');assert.equal(d.get('c3')?.type,'n')});
