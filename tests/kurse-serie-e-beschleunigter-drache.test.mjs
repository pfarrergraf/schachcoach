// Serie Eröffnungen (Spur kb, TASKS.md KB.5): e-beschleunigter-drache nach der Form von e-caro-kann, aus Sicht von Schwarz. Eigenschaften, keine Hashes fremder Dateien.
// Alle Züge aus kurse/plan/eroeffnungen.json (ke). Der Kurs entsteht in Runden (Plan im Statusbericht lanes/status/kb.md, „KB.5 Schritt 4“):
// solange er nicht ganz ist, sind nur die Meldungen in UNFERTIG erlaubt; mit dem letzten Teil wird die Liste leer.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-beschleunigter-drache.json'),W=lies('kurse/e-beschleunigter-drache.wert.json'),buch=lies('book.json'),S=lies('kurse/stufen.json');
const plan=lies('kurse/plan/eroeffnungen.json').kurse.find(k=>k.id=='e-beschleunigter-drache');
const ABZ=['Der Tausch auf d4','Der Springer am Rand','Erst zählen, dann schlagen','Der Bauer auf e5 ohne Schutz','Die Dame greift zweimal an','Zwei Bauern für den Läufer'];
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt),T=Ku.texte(K,{sprueche:{}});

// R9: Hauptfilm, Vertiefungen, beide Fallen, Tafel, Partie, alle sechs Abzweigungen (S1, S2, S3, W1, W2, W3), zwei Übungen und die Kurzfassung liegen.
// Die Falle auf g3 bleibt ohne haeufig: ab dem Bauern nach e5 gibt es keine Stellung mehr in human.json (wiring).
const UNFERTIG={fehler:[],
 hinweise:['Merkspruch e-beschleunigter-drache fehlt in kurse/merksprueche.json','kein Verweis auf ein Muster','Falle „Der Läufer auf g3“ ohne haeufig']};

test('e-beschleunigter-drache: Prüfung mit Werten und Buch, nur die Meldungen des unfertigen Kurses',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),UNFERTIG.fehler);
 assert.deepEqual(Ku.hinweise(K,{sprueche:lies('kurse/merksprueche.json'),stufen:S}),UNFERTIG.hinweise);
 assert.equal(K.stand,'entwurf');assert.equal(K.seite,'b');assert.equal(K.gruppe,'Sizilianisch (Schwarz)');assert.equal(K.merksatz,'e-beschleunigter-drache')});

test('e-beschleunigter-drache: Hauptfilm folgt der Hauptfolge von ke, mit ihrer Herkunft',()=>{
 const z=plan.hauptfolge.z.split(' '),h=plan.hauptfolge.h,film=haupt.filter(b=>b.zug);
 assert.ok(film.length>=16);assert.deepEqual(film.map(b=>b.zug.san),z.slice(0,film.length));
 assert.equal(film.map(b=>b.hk).join(''),h.slice(0,film.length));
 // der Kern (nach dem Bauern nach g6) liegt im Hauptfilm
 assert.ok(haupt.some(b=>b.zug&&Ku.epd(b.fen)==plan.kern))});

test('e-beschleunigter-drache: jede Frage aus Sicht von Schwarz, nennt die Lage, Fehlzüge mit Widerlegung',()=>{
 assert.ok(fragen.length>=4);assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'b');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}
 // Kernideen der ersten Teile: c5, g6 vor dem Bauern nach c4, zur Mitte zurückschlagen, der Springer zurück nach g8
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(0,4).map(b=>b.frage.m),['c5','g6','bxc6','Ng8']);
 // Springer angegriffen: nach g4 oder e4 hängt er, nach h5 wird er eingesperrt (Stockfish Tiefe 24 je über +3,8)
 const ng8=fragen.find(b=>b.frage.m=='Ng8');assert.deepEqual(Object.keys(ng8.frage.w).sort(),['Ne4','Ng4','Nh5']);assert.deepEqual(Object.keys(ng8.frage.ok),['Nd5']);
 for(const s of['Ng4','Ne4','Nh5']){const c=new Chess(ng8.fen);c.move(s);assert.ok(W.k[Ku.epd(c.fen())].cp>=300,s+' verliert den Springer')}
 // Rückschlag mit dem d-Bauern: fast ausgeglichen (Stockfish Tiefe 24 +0,26 gegen +0,07), darum ok und kein Fehler
 const bx=fragen.find(b=>b.frage.m=='bxc6'),c=new Chess(bx.fen);c.move('dxc6');assert.ok(Math.abs(W.k[Ku.epd(c.fen())].cp)<60)});

test('e-beschleunigter-drache: Sprechtext ohne Notation und ohne Wörter über Film, App oder Buch',()=>{
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t);assert.deepEqual(Ku.deutsch(t),[],t)}
 assert.doesNotMatch(T.join(' '),/Film|\bApp\b|\bBuch\b|Hier endet|Video|\d+ (Prozent|Mal)\b/)});

// kb-ital1 (6): kein ok- oder sonst-Text ohne Warum, keiner wörtlich doppelt, nicht jede Antwort mit 'Auch gut'
test('e-beschleunigter-drache: ok- und sonst-Texte begründen, keiner doppelt, kaum ein Auch gut',()=>{
 const ts=fragen.flatMap(b=>[b.frage.sonst,...Object.values(b.frage.ok||{})]);
 assert.equal(new Set(ts).size,ts.length);assert.ok(ts.filter(t=>/^Auch gut/.test(t)).length<=2);
 for(const b of fragen)for(const t of Object.values(b.frage.ok||{}))assert.ok(t.split(/\s+/).length>=8,t);
 const hs=fragen.map(b=>b.frage.h).filter(Boolean);assert.equal(new Set(hs).size,hs.length)});

// Einstieg: die Stellung aus der Falle, die Schwarz im Hauptweg stellt (Bauer nach g5 als Köder, der Läufer zieht nach g3, der Bauer nach h4 sperrt ihn ein).
// Nicht plan.fallen: dort ist die schwarze Falle laut Plan nicht gesund (Abweichung, wiring). Die Falle stellen endet in genau dieser Stellung (Test unten).
test('e-beschleunigter-drache: Einstieg mit Schockmoment aus der Falle, danach die Grundstellung',()=>{
 const T0=K.teile[0],T1=K.teile[1],c=new Chess();for(const m of T0.s.split(' '))c.move(m);
 assert.deepEqual(c.history().slice(-3),['g5','Bg3','h4']);assert.equal(c.turn(),'w');
 assert.ok(T0.s.startsWith(plan.hauptfolge.z.split(' ').slice(0,22).join(' ')+' Bg3'),'Hauptweg bis zum Bauern nach g5');
 assert.ok(W.k[Ku.epd(c.fen())].cp<=-300,'Schwarz steht klar besser');
 // kein Feld für den Läufer: f4 deckt der Bauer g5, f2 und h2 sind eigene Bauern
 for(const m of c.moves({verbose:true}).filter(m=>m.from=='g3'))assert.ok(m.to=='h4'||m.to=='f4',m.san);
 assert.match(T0.z[0][1],/Wer steht besser\?$/);assert.match(T0.z[1][1],/^Schwarz, also du\..*zeige ich dir\.$/);
 assert.equal(T1.s,'');assert.ok(!P.filter(b=>b.teil==0).some(b=>b.zug))});

test('e-beschleunigter-drache: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});

// R3: Plan gegen e5 – die Dame als zweiter Angreifer, erst h5, dann g5; wer zuerst auf e5 schlägt, verliert (Stockfish Tiefe 24: +6,7 und +8,3)
test('e-beschleunigter-drache: Fragen gegen den Bauern auf e5, Schlagen zu früh kostet',()=>{
 assert.deepEqual(fragen.filter(b=>b.haupt).slice(4,7).map(b=>b.frage.m),['Qc7','h5','g5']);
 const q=s=>fragen.find(b=>b.haupt&&b.frage.m==s),nach=(b,s)=>{const c=new Chess(b.fen);c.move(s);return W.k[Ku.epd(c.fen())].cp};
 for(const s of['Qc7','h5'])assert.ok(nach(q(s),'Bxe5')>=300,'Läufer auf e5 geht verloren ('+s+')');
 // der Bauer sofort nach g5 lässt den Läufer nach g3 ausweichen: schwächer, darum Fehlzug mit Widerlegung und nicht ok
 assert.deepEqual(q('h5').frage.w.g5[1],'Bg3');assert.ok(nach(q('h5'),'g5')>nach(q('h5'),'h5')+50);
 // nach dem Damentausch ist es ausgeglichen
 const tausch=haupt.find(b=>b.zug&&b.zug.san=='Bxe2');assert.ok(Math.abs(W.k[Ku.epd(tausch.fen)].cp)<60)});

// R4: ohne Damen bis Zug 30 (Hauptfolge ganz, ab Halbzug 41 Stockfish); Ende ausgeglichen mit gleich vielen Bauern (kb-varianten8: ausgeglichenes Ende erlaubt)
test('e-beschleunigter-drache: Hauptfilm bis Zug 30, Ende ausgeglichen bei gleichem Material',()=>{
 const z=plan.hauptfolge.z.split(' '),film=haupt.filter(b=>b.zug);
 assert.equal(film.length,z.length);assert.equal(film.at(-1).zug.san,'Nd6');assert.equal(film.at(-1).fen.split(' ')[5],'31');
 for(const b of film.slice(29))assert.ok(Math.abs(W.k[Ku.epd(b.fen)].cp)<60,b.zug.san+' bleibt ausgeglichen');
 const brett=film.at(-1).fen.split(' ')[0],n=ch=>[...brett].filter(x=>x==ch).length;
 assert.equal(n('P'),4);assert.equal(n('p'),4);for(const f of'RNBQ')assert.equal(n(f),n(f.toLowerCase()),f);
 const schluss=K.teile.at(-1);assert.equal(schluss.k,'Was du mitnimmst');assert.ok(schluss.z.every(t=>typeof t=='string'));
 assert.match(schluss.z.join(' '),/g7.*e5.*h5.*g5.*d6/s)});

// Falle stellen (fuer:'b'): Köder g5, Fehler Läufer nach g3, der Bauer nach h4 sperrt ihn ein; endet in der Stellung des Einstiegs. Nicht plan.fallen (siehe oben).
test('e-beschleunigter-drache: Falle auf g3 im Film, gesund, endet in der Stellung des Einstiegs',()=>{
 const T=K.teile.find(T=>T.art=='falle'&&T.fuer=='b');assert.ok(T&&!T.tiefer);assert.equal(T.gesund,true);assert.equal(T.haeufig,undefined);
 const fb=P.filter(b=>b.falle?.fuer=='b'),fz=fb.find(b=>b.falle.fehlzug).falle.fehlzug;
 assert.equal(fz.san,'Bg3');assert.equal(T.verteidigung.s,'Bxg5');
 assert.ok(T.s.startsWith(plan.hauptfolge.z.split(' ').slice(0,21).join(' ')));
 assert.deepEqual(fb.filter(b=>b.zug).map(b=>[b.zug.san,b.m]),[['g5',''],['Bg3','??'],['h4','']]);
 const ein=P.find(b=>b.teil==0);assert.equal(Ku.epd(fb.at(-1).fen),Ku.epd(ein.fen));
 // richtig verteidigt ist es ausgeglichen, nach dem Fehler steht Schwarz klar besser
 const c=new Chess(fz.fen);c.move('Bxg5');assert.ok(Math.abs(W.k[Ku.epd(c.fen())].cp)<60);assert.ok(W.k[Ku.epd(fb.at(-1).fen)].cp<=-300);
 const satz=T.z.filter(x=>typeof x=='string').join(' ');assert.match(satz,/Falle ist gesund/);assert.doesNotMatch(satz,/[Vv]iele/)});

// R5: Vertiefungen aus plan.abweichungen (Springer nach c3, Läufer nach c4; der Läufer nach e3 zuerst ist eine Zugumstellung) und der Bauer nach c4 (Stockfish-Bester, Partie)
test('e-beschleunigter-drache: Vertiefungen aus dem Plan, Zugumstellung, Partie Firouzja gegen Abdusattorov',()=>{
 const V=K.teile.filter(T=>T.tiefer&&!ABZ.includes(T.k));assert.deepEqual(V.map(T=>T.k),['Der Bauer nach c4','Der Springer nach c3','Der Läufer nach c4']);
 for(const T of V){assert.equal(T.art,'abweichung');assert.ok(T.stufe>K.stufe)}
 const weg=T=>{const c=new Chess();for(const m of [...T.s.split(' '),...T.z.flatMap(x=>Array.isArray(x)?x[0].split(' '):Ku.istFrage(x)?[x.m]:[])].filter(Boolean))c.move(m);return c};
 for(const a of plan.abweichungen.filter(a=>a.zug!='Be3')){const T=V.find(T=>weg(T).history().slice(0,a.z.length).join(' ')==a.z.join(' '));assert.ok(T,a.z.join(' '));
  assert.deepEqual(weg(T).history().slice(a.z.length,a.z.length+a.folge.z.length),a.folge.z,T.k)}
 // Läufer zuerst nach e3: nach dem Springer nach f6 dieselbe Stellung wie in der Vertiefung Springer nach c3; das sagt der Teil
 const be3=plan.abweichungen.find(a=>a.zug=='Be3'),c=new Chess();for(const m of [...be3.z,...be3.folge.z.slice(0,3)])c.move(m);
 const nc3=fragen.find(b=>b.k=='Der Springer nach c3'),n=new Chess(nc3.fen);n.move(nc3.frage.m);assert.equal(Ku.epd(c.fen()),Ku.epd(n.fen()));
 assert.ok(K.teile.find(T=>T.k=='Der Springer nach c3').z.some(x=>typeof x=='string'&&/Dieselbe Stellung.*zuerst den Läufer nach e3/.test(x)));
 // Bauer nach c4: Weiß leicht vorn, aber nicht deutlich; Springer nach c3 ausgeglichen
 const ende=T=>W.k[Ku.epd(P.filter(b=>b.k==T).at(-1).fen)].cp;assert.ok(ende('Der Bauer nach c4')>0&&ende('Der Bauer nach c4')<60);assert.ok(Math.abs(ende('Der Springer nach c3'))<60);
 const q=K.quellen.find(q=>q.art=='partie');assert.equal(q.url,plan.partie.adresse);assert.equal(q.zuege,plan.partie.z);assert.equal(q.ergebnis,'0-1');
 assert.ok(q.zuege.startsWith('e4 c5 Nf3 g6 d4 cxd4 Nxd4 Nc6 c4 Bg7 Be3 Qb6 Nb5 Qa5+'),'Läufer nach g7, Dame über b6 nach a5');
 assert.match(K.teile.find(T=>T.k=='Der Bauer nach c4').z.filter(x=>typeof x=='string').join(' '),/Firouzja.*Abdusattorov.*über b6 nach a5.*gewann mit Schwarz/)});

// Läufer nach c4: der Springer nach d7 greift e5 an; nach d5 holt der Läufer einen Bauern und greift a8 an. Ende: ein Bauer weniger, ausgeglichen.
test('e-beschleunigter-drache: Läufer nach c4, Springer nach d7, Ende mit einem Bauern weniger ausgeglichen',()=>{
 const q=fragen.find(b=>b.k=='Der Läufer nach c4');assert.equal(q.frage.m,'Nd7');assert.deepEqual(Object.keys(q.frage.ok),['dxe5']);assert.deepEqual(Object.keys(q.frage.w),['Nd5']);
 const c=new Chess(q.fen);for(const m of ['Nd5',...q.frage.w.Nd5[1].split(' ')])c.move(m);assert.ok(c.get('a8')?.type=='r'&&c.get('d5')?.type=='b'&&c.isAttacked('a8','w'),'Läufer greift den Turm an');
 const e=P.filter(b=>b.k=='Der Läufer nach c4').at(-1),brett=e.fen.split(' ')[0],z=ch=>[...brett].filter(x=>x==ch).length;
 assert.equal(z('P'),z('p')+1);assert.ok(Math.abs(W.k[Ku.epd(e.fen)].cp)<60);assert.match(e.text,/einen Bauern weniger.*ausgeglichen/)});

// Falle meiden (fuer:'w', wie plan.fallen meiden): Bauer nach e6, der Springer springt über b5 nach d6; Häufigkeit aus human.json
test('e-beschleunigter-drache: Falle Loch auf d6 aus dem Plan, im Film, gesund, Häufigkeit aus human.json',()=>{
 const H=lies('human.json'),T=K.teile.find(T=>T.art=='falle'&&T.fuer=='w'),pf=plan.fallen.find(f=>f.art=='meiden');
 assert.ok(T&&!T.tiefer);assert.equal(T.k,'Das Loch auf d6');
 const b=P.find(x=>x.falle?.verteidigung===T.verteidigung&&x.falle.fehlzug);assert.equal(b.falle.fehlzug.san,pf.fehler);assert.equal(Ku.epd(b.falle.fehlzug.fen),pf.gestellt.epd);
 assert.equal(T.verteidigung.s,pf.verteidigung.z[0]);assert.equal(T.gesund,pf.gesund.erfuellt);
 const h=H[pf.gestellt.epd];assert.equal(T.haeufig.n,h[0]);assert.equal(T.haeufig.stufe,'1400');assert.equal(Math.round(T.haeufig.anteil*100),Math.round(h[1].find(x=>x[0]=='e6')[1]*100));
 const fb=P.filter(x=>x.k==T.k&&x.zug);assert.deepEqual(fb.map(x=>[x.zug.san,x.m]),[['e6','??'],['Ndb5',''],['Kf8',''],['Nd6','']]);assert.ok(W.k[Ku.epd(fb.at(-1).fen)].cp>=250);
 // Satz zur Dame nach d2: mehr als jeder vierte (human.json, n ≥ 100), danach Weiß weiter besser
 const nach=new Chess(b.falle.fehlzug.fen);nach.move('e6');const d2=H[Ku.epd(nach.fen())];assert.ok(d2[0]>=100);const a=d2[1].find(x=>x[0]=='Qd2')[1];assert.ok(a>0.25&&a<1/3);
 const satz=T.z.filter(x=>typeof x=='string').join(' ');assert.match(satz,/Mehr als jeder vierte.*Dame nach d2/);assert.match(satz,/Falle ist gesund/);
 // Lehrstelle in der Vertiefung Springer nach c3: q Springer nach f6, Fehlzug e6 mit dem Sprung nach d6
 const lehr=fragen.find(x=>Ku.epd(x.fen)==pf.gestellt.epd);assert.ok(lehr&&lehr.tiefer);assert.equal(lehr.frage.m,'Nf6');assert.deepEqual(lehr.frage.w.e6[1],'Ndb5 Kf8 Nd6')});

// Tafel am Kern: im Film läge sie vor Minute zwei, darum am Anfang der Vertiefung Bauer nach c4
test('e-beschleunigter-drache: eine Tafel am Kern, in der Vertiefung, Zahlen aus kurse/stufen.json',async()=>{
 const stat=P.filter(b=>b.stat),anteil=(r,m)=>r[1].find(x=>x[0]==m)?.[1]??0;assert.equal(stat.length,1);
 const t=stat[0],r=S.k[t.stat];assert.equal(t.stat,plan.kern);assert.ok(t.tiefer);assert.equal(t.k,'Der Bauer nach c4');assert.deepEqual(t.statStufen,['1400','2500+']);
 assert.ok(anteil(r['1400'],'Nc3')>0.3&&anteil(r['1400'],'Nc3')<1/3);assert.ok(anteil(r['1400'],'Nxc6')>0.3);
 assert.equal(r['2500+'][1][0][0],'c4');assert.ok(r['2500+'][0]>=100);
 const {execFileSync}=await import('node:child_process'),film=new URL('../tools/kurs-film.mjs',import.meta.url).pathname;
 const quer=JSON.parse(execFileSync(process.execPath,[film,'e-beschleunigter-drache','--plan'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}));
 // Kernstellung nach 4…g6: letzter Schritt von „Die Antwort auf e4“ ohne Tafelhinweis
 const kern=quer.zeitleiste.filter(z=>z.k=='Die Antwort auf e4'&&!z.tafel).at(-1);assert.ok(kern.t0<120,'Kern vor Minute zwei: '+kern.t0);assert.ok(!quer.zeitleiste.some(z=>z.stat))});

// R6 (kb-varianten8, kb-q-var1): Abzweigungen, je mit Warnsignal, Plan, Durchführung und Widerlegung; Stockfish Tiefe 24 (lanes/status/kb.md „KB.5 Schritt 4“).
// Material in Bauerneinheiten aus Sicht von Weiß
const material=fen=>{const v={p:1,n:3,b:3,r:5,q:9,k:0};let s=0;for(const ch of fen.split(' ')[0])if(v[ch.toLowerCase()]!=null)s+=ch==ch.toUpperCase()?v[ch.toLowerCase()]:-v[ch];return s};
const H=lies('human.json'),anteilH=(fen,m)=>H[Ku.epd(fen)][1].find(x=>x[0]==m)?.[1]??0;

test('e-beschleunigter-drache: Abzweigung S1 Tausch auf d4: die Dame kommt mit Tempo in die Mitte, der Springer ins Loch auf d6, b7 fällt',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Tausch auf d4'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Das Loch auf d6');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // zweigt am Kern ab (Hauptfilm), statt des Tauschs auf c6 der Läufer nach c4
 assert.equal(Ku.epd(B[0].zug.before),plan.kern);assert.equal(B[0].zug.san,'Bc4');
 // Daten: beide Züge etwa jeder zwanzigste (n ≥ 100), Herkunft S; danach keine Daten, Herkunft E
 for(const[s,re]of[['Bc4',/^Etwa jeder zwanzigste/],['Nxd4',/^Ebenso selten/]]){const b=B.find(b=>b.zug?.san==s);assert.ok(H[Ku.epd(b.zug.before)][0]>=100);
  const a=anteilH(b.zug.before,s);assert.ok(a>0.045&&a<0.06,`${s} ${a}`);assert.equal(b.hk,'S');assert.match(b.text,re)}
 const nx=B.find(b=>b.zug?.san=='Nxd4');assert.equal(nx.m,'??');assert.equal(H[Ku.epd(nx.fen)],undefined);
 assert.ok(B.filter(b=>b.zug).slice(2).every(b=>b.hk=='E'));
 // nach dem Rückschlag greift die Dame den Turm auf h8 an; Weiß klar vorn
 const qx=B.find(b=>b.zug?.san=='Qxd4'),c=new Chess(qx.fen);assert.ok(c.isAttacked('h8','w')&&c.get('h8')?.type=='r');assert.ok(W.k[Ku.epd(qx.fen)].cp>=200);
 // Frage: nur die Dame nach e7 hält c7; Schlagen auf c4, Läufer nach d7 und Springer nach e7 verlieren Material
 const fr=B.filter(b=>b.frage);assert.equal(fr.length,1);assert.equal(fr[0].frage.m,'Qe7');assert.ok(fr[0].frage.karte&&fr[0].frage.seite=='b');
 assert.deepEqual(Object.keys(fr[0].frage.w).sort(),['Bd7','Ne7','dxc4']);
 for(const[s,[,fo]]of Object.entries(fr[0].frage.w)){const d=new Chess(fr[0].fen);d.move(s);assert.ok(W.k[Ku.epd(d.fen())].cp>=500,s);
  assert.ok(fo.startsWith('Nc7+'),s);for(const m of fo.split(' '))d.move(m);assert.ok(material(d.fen())>=3,s)}
 const e7=new Chess(fr[0].fen);e7.move('Qe7');assert.ok(e7.isAttacked('c5','b')&&e7.isAttacked('c7','b'));
 // nach der langen Rochade hängt der Läufer auf c4 noch, doch nach dem Schlagen holt sich der Springer den Läufer auf c8 (Satz im Schritt)
 const oo=B.find(b=>b.zug?.san=='O-O-O'),f=new Chess(oo.fen);assert.ok(f.isAttacked('c4','b'));f.move('dxc4');assert.equal(f.move('Nxc8').san,'Nxc8');assert.match(oo.text,/Läufer auf c8/);
 // der König hat nach dem Schach auf d6 die Rochade verloren
 assert.doesNotMatch(B.find(b=>b.zug?.san=='Kf8').fen.split(' ')[2],/[kq]/);
 // Ende: Damen getauscht, Weiß einen Bauern mehr und mindestens drei Bauern vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Nxc5');assert.equal(material(z.fen),1);assert.ok(!/q/i.test(z.fen.split(' ')[0]));
 assert.ok(W.k[Ku.epd(z.fen)].cp>=300,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat einen Bauern mehr.*klar vorn\.$/);assert.match(B.at(-1).text,/^Richtig ist der Läufer nach g7/)});

test('e-beschleunigter-drache: Abzweigung S2 Springer am Rand: nach dem Bauern nach g4 hat er kein Feld, Weiß behält die Figur für einen Bauern',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Springer am Rand'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Bauer kommt nach e5');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung der Frage Springer zurück nach g8 (Hauptfilm)
 const ng8=fragen.find(b=>b.haupt&&b.frage.m=='Ng8');assert.equal(Ku.epd(B[0].fen),Ku.epd(ng8.fen));assert.ok(B.every(b=>!b.frage));
 // keine Daten ab dem Bauern nach e5: keine Zahl, Herkunft E
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 const nh=B.find(b=>b.zug?.san=='Nh5'),g4=B.find(b=>b.zug?.san=='g4');assert.equal(nh.m,'??');assert.equal(g4.m,'!');
 assert.ok(W.k[Ku.epd(nh.fen)].cp-W.k[Ku.epd(nh.zug.before)].cp>=300);
 // nach dem Bauern nach g4: jedes Feld des Springers ist besetzt oder von Weiß gedeckt
 const c=new Chess(g4.fen);assert.ok(c.isAttacked('h5','w'));for(const m of c.moves({verbose:true}).filter(m=>m.from=='h5'))assert.ok(c.isAttacked(m.to,'w'),m.san);
 assert.equal(c.get('g7')?.type,'b');
 // derselbe Weg wie im Fehlzug der Frage
 const zs=B.filter(b=>b.zug).map(b=>b.zug.san).join(' ');assert.ok(zs.includes(['g4',ng8.frage.w.Nh5[1].split(' ').slice(1)].flat().join(' ')));
 // Ende: Weiß eine Figur für einen Bauern, mindestens drei Bauern vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Bc3');assert.equal(material(z.fen),2);assert.ok(W.k[Ku.epd(z.fen)].cp>=300,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat eine Figur für einen Bauern/);assert.match(B.at(-1).text,/^Richtig ist der Rückzug nach g8/)});

// R7: S3 (Fehler von Schwarz, hängt am Ratesatz vor der Frage h5) und W1 (Fehler von Weiß nach dem Rückzug nach g8, Frage aus Sicht von Schwarz)
test('e-beschleunigter-drache: Abzweigung S3 Erst zählen: zwei gegen zwei, wer zuerst auf e5 schlägt, verliert Läufer und Turm',()=>{
 const i=K.teile.findIndex(T=>T.k=='Erst zählen, dann schlagen'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Wer deckt e5?');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt in der Stellung der Frage Bauer nach h5 (Hauptfilm), ohne eigene Frage, ohne Zahl, Herkunft E
 const h5=fragen.find(b=>b.haupt&&b.frage.m=='h5');assert.equal(Ku.epd(B[0].fen),Ku.epd(h5.fen));assert.ok(B.every(b=>!b.frage));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 // Warnsignal: zwei greifen e5 an, zwei decken
 const c=new Chess(h5.fen);assert.equal(c.attackers('e5','b').length,2);assert.equal(c.attackers('e5','w').length,2);
 const bx=B.filter(b=>b.zug?.san=='Bxe5');assert.equal(bx.length,2);assert.equal(bx[0].m,'??');assert.ok(W.k[Ku.epd(bx[0].fen)].cp-W.k[Ku.epd(bx[0].zug.before)].cp>=300);
 // der Rückschlag greift Dame und Turm an; die Dame kann nicht zurückschlagen, weil die weiße Dame den Läufer deckt
 const d=new Chess(bx[1].fen);assert.ok(d.isAttacked('c7','w')&&d.get('c7')?.type=='q'&&d.isAttacked('h8','w')&&d.get('h8')?.type=='r');assert.ok(d.attackers('e5','w').some(q=>d.get(q).type=='q'));
 // derselbe Weg wie im Fehlzug der Frage h5
 const zs=B.filter(b=>b.zug).map(b=>b.zug.san).join(' ');assert.ok(zs.includes(['Bxe5',h5.frage.w.Bxe5[1]].join(' ')));
 // Ende: Weiß Läufer und Turm für einen Bauern, klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Bxh8');assert.equal(material(z.fen),7);assert.ok(W.k[Ku.epd(z.fen)].cp>=300,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Du hast einen Bauern geholt, Weiß einen Läufer und einen Turm/);assert.match(B.at(-1).text,/^Richtig ist der Bauer nach h5/)});

test('e-beschleunigter-drache: Abzweigung W1 Bauer auf e5 ohne Schutz: der Läufer nach c4 lässt e5 hängen, Schwarz behält einen Mehrbauern',()=>{
 const i=K.teile.findIndex(T=>T.k=='Der Bauer auf e5 ohne Schutz'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der Springer am Rand');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt nach dem Rückzug nach g8 (Hauptfilm), statt der Dame nach e2 der Läufer nach c4; keine Zahl, Herkunft E
 const ng8=fragen.find(b=>b.haupt&&b.frage.m=='Ng8'),n=new Chess(ng8.fen);n.move('Ng8');assert.equal(Ku.epd(B[0].fen),Ku.epd(n.fen()));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 const bc=B.find(b=>b.zug?.san=='Bc4');assert.equal(bc.m,'?');assert.ok(W.k[Ku.epd(bc.fen)].cp-W.k[Ku.epd(bc.zug.before)].cp<=-100);
 // Warnsignal: e5 angegriffen, nicht gedeckt
 const c=new Chess(bc.fen);assert.ok(c.isAttacked('e5','b'));assert.ok(!c.isAttacked('e5','w'));
 // Frage aus Sicht von Schwarz: Läufer schlägt auf e5; der Bauer nach d5 wird im Vorbeigehen geschlagen, danach ausgeglichen
 const fr=B.filter(b=>b.frage);assert.equal(fr.length,1);assert.equal(fr[0].frage.m,'Bxe5');assert.ok(fr[0].frage.karte&&fr[0].frage.seite=='b');
 assert.deepEqual(Object.keys(fr[0].frage.w),['d5']);const e=new Chess(fr[0].fen);e.move('d5');assert.equal(e.move(fr[0].frage.w.d5[1]).flags.includes('e'),true);
 const d5=new Chess(fr[0].fen);d5.move('d5');assert.ok(Math.abs(W.k[Ku.epd(d5.fen())].cp)<60);
 // nach dem Turm nach e1 hängt der Läufer auf c4 noch, doch nach dem Schlagen nimmt der Turm den Läufer auf e5 (Satz im Schritt; Tiefe 24 +1,49)
 const re=B.find(b=>b.zug?.san=='Re1'),g=new Chess(re.fen);assert.ok(g.isAttacked('c4','b')&&g.get('c4')?.type=='b');g.move('dxc4');assert.equal(g.move('Rxe5').san,'Rxe5');
 assert.match(B.find(b=>b.zug?.san=='Bg7').text,/Läufer auf c4 nimmst du nicht: Dann schlägt der Turm deinen Läufer auf e5/);
 // Läuferopfer auf f7: der König schlägt (Satz), Stockfish Tiefe 24 −5,70
 assert.ok(B.some(b=>/Läufer auf f7 mit Schach, schlägst du mit dem König/.test(b.text)));
 // Ende: Schwarz einen Bauern mehr, mindestens einen Bauern vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Nf6');assert.equal(material(z.fen),-1);assert.ok(W.k[Ku.epd(z.fen)].cp<=-100,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Du hast einen Bauern mehr/);assert.match(B.at(-1).text,/^Richtig spielt Weiß hier die Dame nach e2/)});

// R8: W2 und W3 (Fehler von Weiß nach Zug 8, Frage aus Sicht von Schwarz). W3 statt 14.Dd3? Sg4 aus dem Plan: dort hält 15.Le2 (Tiefe 24 −2,00) ohne Materialverlust.
test('e-beschleunigter-drache: Abzweigung W2 Dame greift zweimal an: die Dame nach f3 lässt den Läufer auf g5 hängen, Schwarz schlägt mit Schach',()=>{
 const i=K.teile.findIndex(T=>T.k=='Die Dame greift zweimal an'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Die Dame auf e5');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt, wo die Dame den Bauern auf e5 geholt hat (Hauptfilm, vor dem Läufer nach e3); keine Zahl, Herkunft E
 const ab=haupt.find(b=>b.zug?.san=='Qxe5');assert.equal(Ku.epd(B[0].fen),Ku.epd(ab.fen));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 const qf=B.find(b=>b.zug?.san=='Qf3');assert.equal(qf.m,'??');assert.ok(W.k[Ku.epd(qf.fen)].cp-W.k[Ku.epd(qf.zug.before)].cp<=-300);
 // Warnsignal: der Läufer auf g5 ist ungedeckt, die Dame greift ihn an, dahinter der König auf c1; c6 ist vom Bauern d7 gedeckt
 const c=new Chess(qf.fen);assert.ok(c.isAttacked('g5','b')&&!c.isAttacked('g5','w'));assert.equal(c.get('c1')?.type,'k');assert.ok(c.isAttacked('c6','w')&&c.attackers('c6','b').includes('d7'));
 const fr=B.filter(b=>b.frage);assert.equal(fr.length,1);assert.equal(fr[0].frage.m,'Qxg5+');assert.ok(fr[0].frage.karte&&fr[0].frage.seite=='b');
 // der naheliegende Schutz für c6 lässt den Läufer entkommen: danach ausgeglichen
 assert.deepEqual(Object.keys(fr[0].frage.w),['d5']);const d=new Chess(fr[0].fen);d.move('d5');assert.ok(Math.abs(W.k[Ku.epd(d.fen())].cp)<60);
 assert.ok(d.move(fr[0].frage.w.d5[1]).san=='Bf4'&&d.isAttacked('e5','w'));
 // auch die Dame nach d3 deckt den Läufer nicht (Satz; Stockfish Tiefe 24 −7,48)
 const e=new Chess(qf.zug.before);e.move('Qd3');assert.ok(!e.isAttacked('g5','w'));assert.ok(B.some(b=>/Dame nach d3/.test(b.text||'')));
 // Ende: Schwarz einen Läufer mehr, klar vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Kb1');assert.equal(material(z.fen),-3);assert.ok(W.k[Ku.epd(z.fen)].cp<=-300,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Du hast einen Läufer mehr/);assert.match(B.at(-1).text,/^Richtig ist der Läufer nach e3/)});

test('e-beschleunigter-drache: Abzweigung W3 Zwei Bauern für den Läufer: zwei Angreifer gegen einen Verteidiger, und doch verliert Weiß den Läufer',()=>{
 const i=K.teile.findIndex(T=>T.k=='Zwei Bauern für den Läufer'),T0=K.teile[i],B=P.filter(b=>b.teil==i);
 assert.equal(K.teile[i-1].k,'Der König geht in die Mitte');assert.equal(T0.art,'abweichung');assert.ok(T0.tiefer&&T0.stufe>K.stufe);
 // beginnt nach dem Bauern nach e5 im Endspiel (Hauptweg, vor dem Läufer nach e3); keine Zahl, Herkunft E
 const c=new Chess(B[0].fen);assert.equal(c.history().length,0);assert.equal(c.get('e5')?.color,'b');assert.equal(c.get('d4')?.type,'b');assert.equal(c.turn(),'w');
 const e5=haupt.filter(b=>b.zug?.san=='e5').at(-1);assert.equal(Ku.epd(B[0].fen),Ku.epd(e5.fen));
 assert.ok(!/jeder|viele|Prozent/i.test(B.map(b=>b.text||'').join(' ')));assert.ok(B.filter(b=>b.zug).every(b=>b.hk=='E'));
 // Warnsignal: zwei weiße Angreifer gegen einen schwarzen Verteidiger
 assert.equal(c.attackers('e5','w').length,2);assert.deepEqual(c.attackers('e5','b'),['d6']);
 const bx=B.find(b=>b.zug?.san=='Bxe5');assert.equal(bx.m,'??');assert.ok(W.k[Ku.epd(bx.fen)].cp-W.k[Ku.epd(bx.zug.before)].cp<=-200);
 // Frage aus Sicht von Schwarz nach dem Turmschach: nur der König nach f8 hält den Läufer auf d7 als Deckung von c6
 const fr=B.filter(b=>b.frage);assert.equal(fr.length,1);assert.equal(fr[0].frage.m,'Kf8');assert.ok(fr[0].frage.karte&&fr[0].frage.seite=='b');
 assert.ok(new Chess(fr[0].fen).inCheck());assert.deepEqual(Object.keys(fr[0].frage.w).sort(),['Be6','Kd8']);
 for(const s of['Be6','Kd8']){const g=new Chess(fr[0].fen);g.move(s);assert.ok(W.k[Ku.epd(g.fen())].cp>=50,s);const f=fr[0].frage.w[s][1].split(' ');for(const m of f)g.move(m);assert.equal(g.history().length,f.length+1)}
 const k=new Chess(fr[0].fen);k.move('Kd8');assert.ok(k.isAttacked('d7','w'));k.move('Bxc6');assert.ok(k.isAttacked('a8','w'));
 // Ende: Läufer gegen zwei Bauern, Schwarz mindestens zwei Bauern vorn
 const z=B.filter(b=>b.zug).at(-1);assert.equal(z.zug.san,'Kf8');assert.equal(material(z.fen),-1);assert.ok(W.k[Ku.epd(z.fen)].cp<=-200,`${W.k[Ku.epd(z.fen)].cp}`);
 assert.match(B.at(-2).text,/^Die Bilanz: Weiß hat zwei Bauern für den Läufer/);assert.match(B.at(-1).text,/^Richtig zieht Weiß den Läufer nach e3 zurück/)});

test('e-beschleunigter-drache: Übungen nach dem Schlagen auf g5 und nach dem Läufer auf g3, beide aus dem Kurs',()=>{
 const [plan1,falle]=K.ueben,w=u=>-W.k[Ku.epd(u.fen)].cp;assert.equal(K.ueben.length,2);
 // ziel 'remis' wie e-caro-kann: die Ergebnissätze von 'halten' hat die Stimme noch nicht (tools/stimme.mjs, wiring)
 for(const u of K.ueben){assert.equal(u.ziel,'remis');assert.equal(u.seite,'b');assert.ok(P.some(b=>Ku.epd(b.fen)==Ku.epd(u.fen)),u.text);assert.doesNotMatch(u.text,/Remis|\b[KQRBN][a-h][1-8]/);assert.ok(w(u)>-50)}
 assert.equal(plan1.zuege,15);assert.ok(Math.abs(w(plan1))<60);
 assert.ok(haupt.some(b=>b.zug?.san=='Bxg5'&&Ku.epd(b.fen)==Ku.epd(plan1.fen)));assert.ok(haupt.some(b=>b.zug?.san=='Qxe5'&&b.zug.before==new Chess(plan1.fen).fen()));
 // nach dem Läufer auf g3 gewinnt der Bauer nach h4 eine Figur: der Läufer hat kein Feld mehr
 assert.equal(falle.zuege,10);assert.ok(w(falle)>=150);assert.ok(P.some(b=>b.zug?.san=='Bg3'&&!b.haupt&&Ku.epd(b.fen)==Ku.epd(falle.fen)));
 const c=new Chess(falle.fen);c.move('h4');assert.ok(c.moves({square:'g3'}).every(m=>{const g=new Chess(c.fen());g.move(m);return g.isAttacked(g.history({verbose:true})[0].to,'b')}))});

test('e-beschleunigter-drache: Kurzfassung höchstens drei Teile, hochkant höchstens drei Minuten',async()=>{
 assert.ok(K.kurzfassung.length>=1&&K.kurzfassung.length<=3);for(const n of K.kurzfassung)assert.ok(K.teile[n-1]&&!K.teile[n-1].tiefer,n);
 assert.deepEqual(K.kurzfassung.map(n=>K.teile[n-1].k),['Wer deckt e5?','Erst h5, dann g5','Die Dame auf e5']);
 const {execFileSync}=await import('node:child_process'),film=new URL('../tools/kurs-film.mjs',import.meta.url).pathname;
 const hoch=JSON.parse(execFileSync(process.execPath,[film,'e-beschleunigter-drache','--plan','--format','hoch'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}));assert.ok(hoch.sekunden<=180,`${hoch.sekunden} s`)});
