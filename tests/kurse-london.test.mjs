// Pilot-Hauptfilm e-london (Spur kb, TASKS.md Abschnitt KB): Eigenschaften des Kurses, keine Hashes fremder Dateien.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Ku from '../kurse.js';import {spiele} from '../kurse-lauf.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const K=lies('kurse/e-london.json'),W=lies('kurse/e-london.wert.json'),buch=lies('book.json');
const P=Ku.bilder(K),fragen=P.filter(b=>b.frage),haupt=P.filter(b=>b.haupt);
const partie=K.quellen.find(q=>q.art=='partie');

test('e-london: Prüfung mit Werten und Buch ohne Fehler',()=>{assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),[])});

test('e-london: Hauptfilm endet im Matt, die Partie läuft bis zum letzten Zug von Weiß',()=>{
 assert.ok(new Chess(haupt.at(-1).fen).isCheckmate());
 // Drohung gehört zum Hauptfilm: ein Matt, das Weiß setzt, vor dem Matt der besten Verteidigung
 assert.ok(haupt.slice(0,-1).some(b=>b.zug?.color=='w'&&new Chess(b.fen).isCheckmate()),'Drohung nicht im Hauptfilm');
 // Partie mit Zugumstellung: nach dem Buch (14 Halbzüge) dieselbe Stellung, danach dieselben Züge bis zur Aufgabe
 const g=new Chess();for(const z of partie.zuege.split(' '))g.move(z);const zz=g.history();
 const film=new Chess();for(const z of zz.slice(0,14))film.move(z);
 const nachBuch=haupt.find(b=>b.zug&&b.h.length==14);assert.equal(Ku.epd(nachBuch.fen),Ku.epd(film.fen()));
 const gespielt=haupt.filter(b=>b.zug&&b.hk=='M').map(b=>b.zug.san);assert.deepEqual(gespielt,zz.slice(14));
 assert.equal(partie.ergebnis,'1-0');assert.equal(zz.at(-1),'Qf7')});

test('e-london: Kern für 1400 mit 6 bis 12 Haltepunkten, mindestens vier Karten, jede Frage nennt die Lage',()=>{
 const kern=fragen.filter(b=>b.haupt);assert.ok(kern.length>=6&&kern.length<=12,`${kern.length} Fragen im Hauptfilm`);
 assert.ok(fragen.filter(b=>b.frage.karte).length>=4);
 for(const b of fragen){const q=b.frage.q;assert.ok(q.split(/\s+/).length>=8,q);assert.doesNotMatch(q,/^(Was spielst du( jetzt)?\?)$/);
  assert.equal(b.frage.seite,'w');
  for(const[s,w]of Object.entries(b.frage.w||{})){const [t,fo]=[].concat(w);assert.ok(t&&fo,`Fehlzug ${s} ohne Widerlegung`)}}});

test('e-london: Sprechtext ohne Notation',()=>{
 const T=Ku.texte(K,{sprueche:{}});assert.ok(T.length>30);
 for(const t of T){assert.doesNotMatch(t,/\b[KQRBN]x?[a-h]?[1-8]?x?[a-h][1-8]\b|\bO-O\b|\b\d+\.\s?[a-hKQRBNO]/,t)}});

test('e-london: Stufen-Zahlen im Text stammen aus kurse/stufen.json',()=>{
 const S=lies('kurse/stufen.json'),T=Ku.texte(K,{sprueche:{}}).join(' ');
 const nachLaeufer=S.k['rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -']['1400'];
 assert.equal(nachLaeufer[0],1020);assert.ok(T.includes('1020 Mal'));
 assert.equal(Math.round(nachLaeufer[1].find(z=>z[0]=='g6')[1]*100),28);assert.equal(Math.round(nachLaeufer[1].find(z=>z[0]=='d5')[1]*100),24);
 const nachE3=S.k['rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq -']['1400'];
 assert.equal(nachE3[0],737);assert.ok(T.includes('737 Mal'));assert.equal(Math.round(nachE3[1].find(z=>z[0]=='c5')[1]*100),8);
 for(const b of P.filter(b=>b.stat))assert.ok(S.k[b.stat],b.stat)});

// KB.3 (kb-stat1): Jeder Statistik-Schritt sagt in einem Satz, was aus der Tafel folgt; die Aussage gilt für alle Stufen mit n ≥ 100
test('e-london: der Satz jedes Statistik-Schritts folgt aus kurse/stufen.json',()=>{
 const S=lies('kurse/stufen.json'),stat=P.filter(b=>b.stat),satz=e=>stat.find(b=>b.stat==e)?.text;assert.equal(stat.length,2);
 const reihen=e=>Object.entries(S.k[e]).filter(([k,r])=>k!='GM'&&r[0]>=100),anteil=(r,z)=>r[1]?.find(x=>x[0]==z)?.[1]??0;
 const laeufer='rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -';
 assert.match(satz(laeufer),/^Online kommen auf jeder Stufe drei Antworten fast gleich oft: der Bauer nach g6, nach d5 und nach e6/);assert.equal(reihen(laeufer).length,6);
 for(const[k,r]of reihen(laeufer)){const a=['g6','d5','e6'].map(z=>anteil(r,z));
  assert.deepEqual(r[1].slice(0,3).map(x=>x[0]).sort(),['d5','e6','g6'],k);assert.ok(Math.max(...a)-Math.min(...a)<=0.1,`${k}: ${a}`)}
 // Großmeister am Brett (n ≥ 100): d5 fast doppelt so oft wie g6
 const gm=S.k[laeufer].GM;assert.ok(gm[0]>=100);const q=anteil(gm,'d5')/anteil(gm,'g6');assert.ok(q>=1.7&&q<2,`d5/g6 = ${q}`);
 assert.ok(Ku.texte(K,{sprueche:{}}).includes('Am Brett ziehen Großmeister den Bauern fast doppelt so oft nach d5 wie nach g6.'));
 const e3='rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq -',c5=reihen(e3).map(([,r])=>anteil(r,'c5'));
 assert.match(satz(e3),/Je stärker die Spieler, desto öfter kommt jetzt der Bauer nach c5/);assert.equal(c5.length,6);
 assert.ok(c5.every((a,i)=>!i||a>c5[i-1]),`c5 nach Stufe: ${c5}`);
});

test('e-london: mit allen richtigen Antworten läuft der Film bis zum Ende',async()=>{
 let fen=null;const zuege=fragen.map(b=>b.frage.m.replace(/[!?]+$/,''));
 const ctx={B:{set(f){fen=f},arrows(){},badge(){},hint(){},can:null},say(){},acts(){},bar(){},line(){},wert(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve(),
  input:()=>{const s=zuege.shift();if(s==null)return new Promise(()=>{});return Promise.resolve({m:new Chess(fen).move(s)})},frage(){},stelle(){}};
 const r=await spiele(ctx,K,{warte:()=>new Promise(r=>setImmediate(r))});
 assert.equal(r.fertig,true);assert.ok(r.fragen.every(f=>f.erst&&f.geloest))});

// KB.2 Nachtrag: Fallen, Muster, Abweichungen, Vertiefung, Merkspruch, Kurzfassung, Übungen
test('e-london: Nachtrag vollständig, beide Fallen mit Häufigkeit aus kurse/stufen.json, kein Hinweis',()=>{
 const S=lies('kurse/stufen.json'),sprueche=lies('kurse/merksprueche.json');
 assert.deepEqual(Ku.hinweise(K,{sprueche,stufen:S}),[]);assert.deepEqual(Ku.pruefe(K),[]);
 assert.equal(sprueche['e-london'].fuer,'e-london');assert.equal(Ku.merkspruch(K,sprueche),sprueche['e-london'].text);
 const Fa=K.teile.filter(T=>T.art=='falle');assert.deepEqual(Fa.map(T=>T.fuer).sort(),['b','w']);
 for(const T of Fa){assert.equal(typeof T.gesund,'boolean');assert.ok(T.verteidigung?.s&&T.verteidigung?.t)}
 // Häufigkeit nur aus kurse/stufen.json; fehlt die Stellung dort, fehlt haeufig, und der Text sagt „nicht erfasst“
 for(const T of Fa){const b=P.find(x=>x.falle?.verteidigung===T.verteidigung&&x.falle.fehlzug);const e=S.k[Ku.epd(b.falle.fehlzug.fen)];
  const satz=T.z.filter(x=>typeof x=='string').join(' ');
  assert.ok(T.haeufig,T.k);assert.equal(e?.[T.haeufig.stufe]?.[0],T.haeufig.n);
  // gesund ausdrücklich gesagt (Eigentümer, kb-gegen2 4), passend zum Feld
  assert.match(satz,T.gesund?/(Falle ist|ist die Falle) gesund/:/nicht gesund/,T.k)}
 const Ab=K.teile.filter(T=>T.art=='abweichung');assert.ok(Ab.length>=2&&Ab.length<=3,`${Ab.length} Abweichungen`);
 // KAI 30.12. 02:27 (kb-q1): Abweichungen laufen als Vertiefung (App auf Wunsch, im Video per Link), Hauptfilm und beide Fallen bleiben im Video
 for(const T of Ab){assert.equal(T.tiefer,true,T.k);assert.ok(T.stufe>K.stufe,T.k)}
 const Ti=K.teile.filter(T=>T.tiefer&&T.art!='abweichung');assert.ok(Ti.length>=1&&Ti.length<=2);for(const T of Ti)assert.ok(T.stufe>=1800);
 const Ke=Ku.kern(K);assert.ok(!Ke.teile.some(T=>T.art=='abweichung'||T.tiefer));assert.deepEqual(Ke.teile.filter(T=>T.art=='falle').map(T=>T.fuer).sort(),['b','w']);
 assert.equal(P.filter(b=>b.stat).length>=2,true);
 assert.equal(K.ueben.length,2);assert.ok(K.kurzfassung.length>=1)});

test('e-london: griechisches Geschenk einmal mit Erfolg, einmal zu früh (zuerst Sg5+, dann Lxg5)',()=>{
 const M='m-griechisches-geschenk';const mit=K.teile.filter(T=>T.muster?.includes(M));assert.ok(mit.length>=2);
 const geht=P.filter(b=>b.falle?.fuer=='w'&&b.zug?.san=='Bxh7+');assert.equal(geht.length,1);
 assert.ok(new Chess(geht[0].zug.before).get('h4')?.type=='p','Bauer auf h4 beim Opfer, das geht');
 const nicht=P.filter(b=>!b.haupt&&!b.falle&&b.zug).map(b=>b.zug.san);const i=nicht.indexOf('Bxh7+');
 assert.ok(i>=0);assert.deepEqual(nicht.slice(i,i+4),['Bxh7+','Kxh7','Ng5+','Bxg5'])});

test('e-london: Zahlen der Nebenteile gegen kurse/stufen.json',()=>{
 const S=lies('kurse/stufen.json');
 const nachLaeufer=S.k['rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq -']['1400'];
 assert.equal(nachLaeufer[1][0][0],'g6','g6 ist auf 1400 die häufigste Antwort');
 const T=K.teile.find(T=>T.k=='Gegen den Bauern auf g6');assert.match(JSON.stringify(T.z),/häufigste Antwort/)});

test('e-london: Kurzfassung hochkant höchstens drei Minuten (kurs-film --plan)',async()=>{
 const {execFileSync}=await import('node:child_process');
 const r=JSON.parse(execFileSync(process.execPath,[new URL('../tools/kurs-film.mjs',import.meta.url).pathname,'e-london','--plan','--format','hoch'],{encoding:'utf8'}));
 assert.ok(r.sekunden<=180,`${r.sekunden} s`)});

test('e-london: Übungen ab der Planstellung (ausgeglichen) und ab der Gewinnstellung (Matt in höchstens zuege)',()=>{
 const [plan,gewinn]=K.ueben;const w=u=>W.k[Ku.epd(u.fen)];
 assert.equal(plan.ziel,'remis');assert.ok(Math.abs(w(plan).cp)<50);
 assert.ok(haupt.some(b=>Ku.epd(b.fen)==Ku.epd(plan.fen)),'Planstellung aus dem Film');
 assert.equal(gewinn.ziel,'matt');assert.ok(w(gewinn).matt>0&&w(gewinn).matt<=gewinn.zuege);
 assert.ok(haupt.some(b=>Ku.epd(b.fen)==Ku.epd(gewinn.fen)),'Gewinnstellung aus der Partie')});

test('e-london: geht und geht nicht sind die Stellungen london-ja und london-nein aus kurse/plan/muster.json',()=>{
 const M=lies('kurse/plan/muster.json'),stellen=[];const such=o=>{if(Array.isArray(o))o.forEach(such);else if(o&&typeof o=='object'){if(['london-ja','london-nein'].includes(o.id)&&o.fen)stellen[o.id]=Ku.epd(o.fen);Object.values(o).forEach(such)}};such(M);
 const vor=P.filter(b=>b.zug?.san=='Bxh7+').map(b=>[Ku.epd(b.zug.before),!!b.falle]);
 assert.deepEqual(vor,[[stellen['london-nein'],false],[stellen['london-ja'],true]])});

// KB.5 / PILOT OK (KAI 30.12. 03:37 und 03:48): höchstens zwei Tafeln, die erste nicht im Hauptfilm vor der Pyramide,
// kein Satz über fehlende Daten (steht in quellen), kein Personenbezug, Schluss mit einem Satz statt mit einem Zug
test('e-london: Regeln aus PILOT OK',()=>{
 const stat=P.filter(b=>b.stat);assert.ok(stat.length<=2);
 const imFilm=stat.filter(b=>!b.tiefer);assert.equal(imFilm.length,1);assert.equal(K.teile[imFilm[0].teil].k,'Die Pyramide');
 const T=Ku.texte(K,{sprueche:{}}).join(' ');
 assert.doesNotMatch(T,/nicht erfasst|in den Daten|selten|nur \d+ Mal|in deinen Partien|Beschreibung|Links?\b/);
 assert.ok(K.quellen.find(q=>q.art=='statistik').text.includes('Datenlücken'));
 assert.ok(K.quellen.filter(q=>q.art=='partie').length>=3);
 assert.equal(typeof K.teile.at(-1).z.at(-1),'string');assert.equal(Ku.kern(K).teile.at(-1).k,'Was du mitnimmst');});
