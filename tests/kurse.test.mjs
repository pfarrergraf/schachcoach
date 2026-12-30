// KU.1: Kursformat, Prüfung, Bilder, Link und Kurzfassung (kurse.js, docs/meisterkurse/format.md)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const buch=lies('book.json'),E=lies('kurse/probe-e.json'),N=lies('kurse/probe-n.json'),WE=lies('kurse/probe-e.wert.json'),WN=lies('kurse/probe-n.wert.json');
const kopie=x=>structuredClone(x),pe=(K,W=WE)=>Ku.pruefe(K,{wert:W,buch}),hat=(F,re)=>assert.ok(F.some(f=>re.test(f)),'erwartet '+re+' in '+JSON.stringify(F));

test('Probekurse bestehen die Prüfung mit Werten und Buch',()=>{assert.deepEqual(pe(E),[]);assert.deepEqual(pe(N,WN),[]);
 for(const K of[E,N]){assert.equal(K.probe,true);assert.match(K.id,/^probe-/);assert.equal(Ku.bilder(K).filter(b=>b.frage).length,2)}});

test('Prüfung: Form',()=>{let K=kopie(E);delete K.probe;hat(pe(K),/^id probe-e/);
 K=kopie(E);K.id='n-london';K.probe=false;hat(pe(K),/passt nicht zu art/);
 K=kopie(E);K.v=2;K.rang=0;delete K.merksatz;K.seite='x';const F=pe(K);hat(F,/^v muss 1/);hat(F,/^rang/);hat(F,/^merksatz fehlt/);hat(F,/^seite/);
 K=kopie(N);delete K.fen;hat(pe(K,WN),/Endspiel ohne fen/);
 K=kopie(E);K.teile[0].z[1][2].h='BB';hat(pe(K),/Herkunft h=BB braucht 3/);
 K=kopie(E);K.teile[0].z[1][2].m='?!!';hat(pe(K),/Zeichen \?!!/);
 K=kopie(E);K.teile[0].z[1][2].a='c1f9';hat(pe(K),/Pfeile c1f9/);
 K=kopie(E);delete K.teile[1].z[2].sonst;hat(pe(K),/sonst fehlt/);
 K=kopie(E);K.kurzfassung=[9];hat(pe(K),/kurzfassung/);
 K=kopie(E);K.quellen[0].art='blog';hat(pe(K),/Quelle buch: art blog/)});

test('Prüfung: Legalität von Folgen, Fragen und Widerlegungen',()=>{let K=kopie(E);K.teile[0].z[2][0]='Nf6 e3 e6 Nf3 Bd5';hat(pe(K),/Bd5 ist hier nicht regelgerecht/);
 K=kopie(E);K.teile[2].z[0].m='Bxh7';hat(pe(K),/schreibe Bxh7\+ statt Bxh7/);
 K=kopie(E);K.teile[1].z[2].w={'Bxh7+':['Zu früh.','Kxh7 Qh5+']};hat(pe(K),/Widerlegung zu Bxh7\+ nicht regelgerecht/);
 K=kopie(E);K.teile[1].z[2].ok={'Ne5':'auch'};hat(pe(K),/ok Ne5 ist der gesuchte Zug/);
 K=kopie(E);K.teile[1].z[2].ok={'Qe7':'auch'};hat(pe(K),/ok Qe7 nicht regelgerecht/);
 K=kopie(E);K.teile[1].z[2].m='Nb5';hat(pe(K),/Nb5 ist als Antwort der Frage nicht regelgerecht/);
 K=kopie(E);K.teile[3].s='d4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O Bd3 Bxg4';hat(pe(K),/Vorlauf Bxg4/);
 // Frage, bei der der Gegner am Zug ist
 K=kopie(N);K.teile[0].z[2]={q:'Was spielt Schwarz?',m:'Kf8',t:'x',sonst:'y',hk:'E'};hat(pe(K,WN),/nicht die Seite des Kurses/)});

test('Prüfung: Herkunft je Zug nach dem Buch',()=>{let K=kopie(E);delete K.teile[1].z[1][2].h;hat(pe(K),/Schritt 7: c5 ohne Herkunft/);
 K=kopie(N);delete K.teile[0].z[1].hk;hat(pe(K,WN),/Schritt 2: Ra7 ohne Herkunft/);
 // im Buch braucht ein Zug kein h, ohne Buch schon
 assert.ok(!pe(E).some(f=>/d4 ohne Herkunft/.test(f)));hat(Ku.pruefe(E,{wert:WE}),/d4 ohne Herkunft/);
 K=kopie(E);K.teile[2].z[1][2].h='ME';hat(pe(K),/Herkunft M ohne Partie/);
 K=kopie(N);K.teile[0].z[2][2].h='T';hat(pe(K,WN),/Herkunft T ohne Tablebase/)});

test('Prüfung: Zugzeichen gegen die Werte',()=>{let K=kopie(E);delete K.teile[1].z[1][2].m;hat(pe(K),/b6 verliert 36\.\d \(braucht ein Zeichen/);
 K=kopie(E);K.teile[1].z[1][2].m='?!';hat(pe(K),/b6\?! verliert .*Zeichen passt nicht/);
 K=kopie(E);K.teile[1].z[2].m='Ne5?';hat(pe(K),/Ne5\? verliert .*Zeichen passt nicht/);
 // „stärker wäre“ im Text erlaubt einen ungekennzeichneten Verlust
 K=kopie(E);delete K.teile[1].z[1][2].m;K.teile[1].z[1][1]+=' Stärker wäre Bb7.';assert.ok(!pe(K).some(f=>/b6 verliert/.test(f)));
 // fehlender Wert
 const W=kopie(WE),k=Object.keys(W.k)[3];delete W.k[k];hat(pe(E,W),new RegExp('ohne Bewertung: '+k.replace(/[/\-]/g,'\\$&')));
 // ok-Zug, der viel schlechter ist, ist nicht gleich gut
 K=kopie(N);K.teile[0].z[1].ok={'Ra8+':'auch'};const W2=kopie(WN);W2.k['R3k3/8/8/8/8/8/8/4K2R b - -']={cp:0,t:1};hat(pe(K,W2),/ok Ra8\+ verliert/)});

test('Prüfung: Aussagen gegen die Stellung',()=>{const f0=new Chess();['d4','d5','Bf4'].forEach(m=>f0.move(m));const p=f0.fen();
 assert.deepEqual(Ku.aussagen('Der Läufer auf f4 greift c7 an.',null,p),[]);
 assert.equal(Ku.aussagen('Der Läufer auf f4 greift b8 an.',null,p).length,1);
 assert.equal(Ku.aussagen('Der Läufer f4 deckt e5.',null,p).length,0);assert.equal(Ku.aussagen('Der Läufer f4 fesselt den Bauern c7.',null,p).length,0,'Bauer vor dem Springer b8');assert.equal(Ku.aussagen('Der Läufer f4 greift den Bauern e5 an.',null,p).length,1);
 assert.deepEqual(Ku.aussagen('Der Läufer auf f4 greift b8 nicht an.',null,p),[],'verneint');assert.deepEqual(Ku.aussagen('Sonst greift der Läufer auf f4 b8 an.',null,p),[],'Bedingung');
 hat(Ku.aussagen('Das ist matt.',null,p),/nicht matt/);assert.deepEqual(Ku.aussagen('Damit droht Matt in zwei Zügen.',null,p),[]);assert.deepEqual(Ku.aussagen('Wenn er nicht aufpasst, ist er matt.',null,p),[]);
 hat(Ku.aussagen('Schach! Der König muss weg.',null,p),/kein Schach/);
 let K=kopie(E);K.teile[0].z[1][1]='Der Läufer auf f4 greift b8 an.';hat(pe(K),/Schritt 2: .*f4 greift b8 stimmt nicht/);
 K=kopie(E);K.teile[2].z[1][1]='Die Dame kommt dazu. Das ist matt.';hat(pe(K),/Schritt 11: .*nicht matt/);
 K=kopie(N);K.teile[0].z[1].w['Ra8+'][0]='Das ist matt.';hat(pe(K,WN),/Frage 2, Ra8\+: .*nicht matt/)});

test('Prüfung: Ende des Hauptfilms',()=>{let K=kopie(E);K.teile[2].z.pop();hat(pe(K),/Hauptfilm endet vor Zug 30 ohne Matt/);
 // die Abweichung zählt nicht zum Hauptfilm
 K=kopie(E);K.teile.push(K.teile.splice(2,1)[0]);assert.ok(!pe(K).some(f=>/Hauptfilm/.test(f)));
 K=kopie(N);K.teile[0].z.pop();hat(pe(K,WN),/endet nicht in Matt, Umwandlung oder Remis/);
 K=kopie(N);K.ziel='remis';hat(pe(K,WN),/ziel remis/);
 K=kopie(N);K.teile.forEach(T=>T.art='abweichung');hat(pe(K,WN),/kein Hauptfilm/)});

test('Prüfung: Übungen',()=>{let K=kopie(N);K.ueben[0].seite='b';hat(pe(K,WN),/Übung 1: seite/);
 K=kopie(N);K.ueben[0].baum['4k3/R7/8/8/8/8/8/4K2R b - -']=['Ke7'];hat(pe(K,WN),/baum .*nicht regelgerecht/);
 K=kopie(N);K.ueben[0].baum={'4k3/8/8/8/8/8/8/R3K2R w - -':['Ra7']};hat(pe(K,WN),/dort zieht der Gegner/);
 K=kopie(N);K.ueben[0].ziel='sieg';hat(pe(K,WN),/ziel sieg/)});

// ku-planziel1: Übung ab einer Planstellung mit ziel halten, zuege und schwelle (Bauern, Sicht der Übungsseite)
test('Übung mit ziel halten: Prüfung, Wert der Startstellung, Sätze in Klartext',()=>{const H=K=>Object.assign(K.ueben[0],{ziel:'halten',zuege:15,schwelle:2})&&K;
 let K=H(kopie(E));assert.deepEqual(pe(K),[]);assert.ok(Ku.stellungen(K).includes(K.ueben[0].fen));assert.ok(!Ku.stellungen(E).includes(E.ueben[0].fen)||Ku.bilder(E).some(b=>b.fen==E.ueben[0].fen));
 K=H(kopie(E));delete K.ueben[0].schwelle;hat(pe(K),/Übung 1: ziel halten braucht schwelle/);
 K=H(kopie(E));K.ueben[0].schwelle='1';hat(pe(K),/braucht schwelle/);
 K=H(kopie(E));delete K.ueben[0].zuege;hat(pe(K),/Übung 1: ziel halten braucht zuege/);
 K=H(kopie(E));K.ueben[0].schwelle=9;hat(pe(K),/Übung 1: startet schon unter der Schwelle \(\+8,1 < \+9,0\)/);
 K=H(kopie(E));K.ueben[0].fen='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';hat(pe(K),/ohne Bewertung: r1bqkbnr\/pppp1ppp\/2n5/);
 // Sätze: ohne Notation, ohne Remis; Ergebnis erst nach zuege eigenen Zügen oder am Ende der Partie
 const u={fen:K.ueben[0].fen,seite:'b',ziel:'halten',zuege:15,schwelle:-.5,text:'x'},T=Ku.zielText(u);
 assert.match(T,/15 Züge/);assert.match(T,/halben Bauern schlechter/);assert.equal(Ku.zielText({...u,ziel:'gewinn'}),null);
 assert.equal(Ku.haltenErgebnis(u,500,14),null);
 const a=Ku.haltenErgebnis(u,40,15),b=Ku.haltenErgebnis(u,60,15),c=Ku.haltenErgebnis(u,1e4,6,true),d=Ku.haltenErgebnis({...u,schwelle:0},-20,15);
 assert.equal(a.bestanden,true);assert.equal(a.v,-.4);assert.equal(b.bestanden,false);assert.equal(c.bestanden,false);assert.match(c.satz,/Nach 6 Zügen ist die Partie zu Ende/);assert.equal(d.bestanden,true);
 for(const t of[T,a.satz,b.satz,c.satz,d.satz,Ku.zielText({...u,schwelle:0}),Ku.zielText({...u,schwelle:1})]){assert.doesNotMatch(t,/remis|unentschieden/i,t);assert.doesNotMatch(t,/\b[KDTLSN]?[a-h][1-8]\b|\d+[.,]\d+\s*$/,t)}
 assert.ok(Ku.texte(H(kopie(E))).includes('Halte die Stellung 15 Züge lang. Danach sollst du noch mindestens 2 Bauern besser stehen.'))});

test('Bilder: Fragen ohne Verrat, Antwort mit Zug, laufende Nummer',()=>{const P=Ku.bilder(E);assert.equal(P[0].fen,Ku.ANFANG);assert.equal(P[0].nr,1);
 assert.equal(Math.max(...P.map(b=>b.nr)),Ku.anzahl(E));for(let i=1;i<P.length;i++)assert.ok(P[i].nr-P[i-1].nr<=1);
 const q=P.findIndex(b=>b.frage),Q=P[q],A=P[q+1];assert.equal(Q.zug,null);assert.deepEqual(Q.a,[]);assert.equal(Q.text,'Was spielst du jetzt?');assert.equal(Q.frage.seite,'w');assert.equal(Q.frage.nr,Q.nr);
 assert.equal(A.nr,Q.nr);assert.equal(A.zug.san,'Ne5');assert.equal(A.m,'!');assert.equal(A.antwort,true);assert.deepEqual(A.a.map(x=>x[0]+x[1]),['d1h5']);assert.equal(A.text,E.teile[1].z[2].t);
 // Pfeile und Felder am Ende des Schritts, Zeichen am letzten Zug
 const b6=P.find(b=>b.zug?.san=='b6');assert.equal(b6.m,'??');assert.equal(b6.a.length,2);assert.equal(b6.a[0][2],'#15781b');assert.equal(P.find(b=>b.zug?.san=='Bd3').felder[0],'h7');
 // Abweichung beginnt mit ihrem Vorlauf, ein Teil ohne fen und s läuft am Hauptfilm weiter
 const ab=P.filter(b=>b.abweichung);assert.ok(ab[0].anfang);assert.equal(ab[0].h.length,12);
 const n=Ku.bilder(N);assert.equal(n[0].fen,N.fen);assert.equal(n.at(-1).zug.san,'Rh8#');assert.ok(new Chess(n.at(-1).fen).isCheckmate())});

test('Schritte, Kapitel, Link, Kurzfassung',()=>{const S=Ku.schritte(E);assert.equal(S.length,Ku.anzahl(E));assert.deepEqual(S.map(s=>s.nr),S.map((_,i)=>i+1));
 assert.equal(S[8].x,E.teile[1].z[3]);assert.equal(S[9].x.m,'Bxh7+!!');
 assert.deepEqual(Ku.kapitel(E),[{k:'Der Aufbau',nr:1},{k:'Der Fehler des Gegners',nr:6},{k:'Der Überraschungszug',nr:10},{k:'Hier darfst du nicht hineintappen',nr:13},{k:'Die Falle mit b6',nr:16,falle:true},{k:'Was ein Meister hier sieht',nr:19,tiefer:true}]);
 assert.equal(Ku.link(E,10),'#kurs=probe-e&zug=10');assert.equal(Ku.link(E,1),'#kurs=probe-e&zug=1');assert.equal(Ku.link(E),'#kurs=probe-e&zug=1');assert.deepEqual(Ku.ausLink('#kurs=probe-e'),{id:'probe-e',nr:1});assert.deepEqual(Ku.ausLink('#kurs=probe-e&zug=10'),{id:'probe-e',nr:10});
 assert.deepEqual(Ku.ausLink(Ku.link(N)),{id:'probe-n',nr:1});assert.equal(Ku.ausLink('#lektion=x'),null);assert.equal(Ku.ausLink('#kurs=../x'),null);assert.deepEqual(Ku.ausLink('kurs=e-x&zug=-3'),{id:'e-x',nr:1});
 const k=Ku.kurz(E);assert.equal(k.teile.length,1);assert.equal(k.kurzfassung,undefined);assert.equal(k.teile[0].fen,Ku.bilder(E).find(b=>b.nr==10).fen);
 assert.deepEqual(pe(k),[]);assert.equal(Ku.kurz(N),N)});

test('Sätze für die Stimme und Wiederholungskarten',()=>{const sprueche=lies('kurse/probe-merksprueche.json'),T=Ku.texte(E,{sprueche});assert.equal(new Set(T).size,T.length);
 for(const t of['Was spielst du jetzt?',E.teile[1].z[2].t,E.teile[1].z[2].h,E.teile[1].z[2].sonst,E.teile[1].z[2].w['Bxh7+'][0],sprueche['probe-e'].text,E.ueben[0].text])assert.ok(T.includes(t),t);
 assert.ok(!Ku.texte(E).includes('probe-e'),'eine Kennung ist kein Satz');
 assert.ok(Ku.texte(N).includes(N.teile[0].z[1].ok.Rh7));
 const C=Ku.karten(E);assert.equal(C.length,1);assert.equal(C[0].san,'Bxh7+');assert.equal(C[0].id,'kurs|probe-e|'+Ku.epd(C[0].fen)+'|Bxh7+');assert.equal(C[0].nr,10);assert.equal(Ku.karten(N)[0].san,'Rh8#')});

test('Werte: Schlüssel als EPD, Matt aus Sicht von Weiß, Stellungen vollständig',()=>{for(const[K,W]of[[E,WE],[N,WN]]){assert.equal(W.v,1);
  for(const[k,e]of Object.entries(W.k)){assert.equal(k.split(' ').length,4,k);assert.ok('cp' in e||'matt' in e||'tb' in e,k)}
  for(const s of Ku.stellungen(K))assert.notEqual(Ku.wertVon(W,s),null,s)}
 assert.equal(Ku.wertVon({k:{'x':1}},'4k3/8/8/8/8/8/8/R3K2R w - - 0 1'),null);assert.equal(Ku.wertVon(WN,N.fen),1e4-20);
 assert.equal(Ku.wertVon({v:1,k:{[Ku.epd(N.fen)]:{tb:'draw'}}},N.fen),0);assert.equal(Ku.wertVon(null,Ku.bilder(N).at(-1).fen),1e4)});

test('Index: jeder Eintrag hat eine gültige Datei',()=>{const p=new URL('../kurse/index.json',import.meta.url);if(!fs.existsSync(p))return;const I=JSON.parse(fs.readFileSync(p,'utf8'));
 for(const e of I){const K=lies(`kurse/${e.id}.json`),wp=new URL(`../kurse/${e.id}.wert.json`,import.meta.url);assert.equal(K.id,e.id);assert.ok(['plan','entwurf','geprueft'].includes(e.stand));
  if(e.stand=='geprueft'){assert.deepEqual(Ku.pruefe(K,{wert:JSON.parse(fs.readFileSync(wp,'utf8')),buch}),[],e.id);
   // geprüft heißt auch: keine Hinweise des Nachtrags (Merkspruch, Fallen, Muster, Statistik, Partie)
   const kann=f=>fs.existsSync(new URL('../kurse/'+f,import.meta.url))?lies('kurse/'+f):undefined,kurse=Object.fromEntries(I.map(x=>[x.id,lies(`kurse/${x.id}.json`)]));
   assert.deepEqual(Ku.hinweise(K,{sprueche:kann('merksprueche.json'),stufen:kann('stufen.json'),kurse,eroeffnungen:Ku.eroeffnungen(kann('plan/eroeffnungen.json'),lies('linien.json'))}),[],e.id)}
  // stufe und merkspruch (seit 30.12.) wie im Kurs; ältere Indexe ohne die Felder gehen weiter
  if('stufe' in e)assert.equal(e.stufe,K.stufe,e.id);if('merkspruch' in e)assert.equal(e.merkspruch,Ku.merkspruch(K,lies('kurse/merksprueche.json')),e.id)}});

// KU.3: Liste „Meisterkurse“ aus kurse/index.json, alte Endspiele aus endspiele.js ohne Doppel
test('Liste: Gruppen nach Art und Rang, ersetzte Endspiele fallen weg',()=>{const E=[{id:'a',titel:'A',text:'a'},{id:'b',titel:'B',text:'b'},{id:'c',titel:'C',text:'c'}];
 const I=[{id:'n-y',art:'endspiel',rang:5,titel:'Y',vorhanden:'b'},{id:'n-x',art:'endspiel',rang:2,titel:'X'},{id:'e-z',art:'eroeffnung',rang:1,titel:'Z'},{id:'m-q',art:'muster',rang:3,titel:'Q'},{id:'k-w',art:'kinder',rang:1,titel:'W'}];
 const L=Ku.liste(I,E),g=a=>L.find(x=>x.art==a);
 assert.deepEqual(L.map(x=>x.art),['eroeffnung','endspiel','muster','kinder'],'feste Reihenfolge, unbekannte Art geht nicht verloren');
 assert.deepEqual(g('endspiel').eintraege.map(e=>e.id??e.alt),['n-x','n-y',0,2],'Kurse nach Rang, dann die Endspiele ohne Kurs');
 for(const x of E.filter(x=>x.id!='b'))assert.equal(L.flatMap(g=>g.eintraege).filter(e=>e.titel==x.titel).length,1,'jedes Endspiel genau einmal');
 assert.equal(g('endspiel').eintraege.find(e=>e.alt===0).kurz,'a');
 const leer=Ku.liste([],E);assert.deepEqual(leer.map(x=>x.art),['endspiel']);assert.equal(leer[0].eintraege.length,E.length,'leerer Index: nur Endspiele');
 assert.deepEqual(Ku.liste(null,[]),[]);assert.deepEqual(Ku.liste([{titel:'ohne id'}],[]),[])});

test('Index-Eintrag: Schritte und ersetzte Übung',()=>{const e=Ku.eintrag(N,'entwurf',{},'turm');assert.equal(e.schritte,Ku.anzahl(N));assert.equal(e.vorhanden,'turm');
 assert.equal('vorhanden' in Ku.eintrag(N,'entwurf',{}),false);
 // jede Kennung in vorhanden gibt es in endspiele.js
 const p=new URL('../kurse/plan/endspiele.json',import.meta.url);if(!fs.existsSync(p))return;
 return import('../endspiele.js').then(({ENDSPIELE})=>{const ids=new Set(ENDSPIELE.map(e=>e.id));for(const k of JSON.parse(fs.readFileSync(p,'utf8')))if(k.vorhanden)assert.ok(ids.has(k.vorhanden),k.id+' → '+k.vorhanden)})});

test('Prüfung: englische Figur in einem deutschen Satz ist ein Fehler, Zugfelder und deutsche Notation nicht (KAI ku-ton1)',()=>{const eng=F=>F.filter(f=>/^englische Figur/.test(f));
 let K=kopie(N);K.teile[0].z[1].t+=' Danach Nxe5, Rad1 und e8=Q.';const F=eng(pe(K,WN));assert.equal(F.length,1);assert.match(F[0],/: Nxe5, Rad1, e8=Q \(deutsch/);
 K=kopie(N);K.teile[0].z[1].t+=' Der Turm schlägt (Txa7), dann Lxg5 und e8=D.';K.teile[0].z[1].sonst='Ra7?!';assert.deepEqual(eng(pe(K,WN)),[]);
 assert.deepEqual(Ku.englisch('Qh5??'),[]);assert.deepEqual(Ku.englisch('Nach Bxh7+ kommt Qh5.'),['Bxh7','Qh5']);assert.deepEqual(Ku.englisch('Bauer b5, Nebenfeld a4.'),[])});
