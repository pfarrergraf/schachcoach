// KU.7a: Nachtrag des Eigentümers in kurse.js – Stufen, Vertiefung, Musterkurse, Fallen, Statistik-Schritt, belegte Partien, Merksprüche,
// mischung, kern, hinweise und quer (docs/meisterkurse/format.md)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const buch=lies('book.json'),E=lies('kurse/probe-e.json'),N=lies('kurse/probe-n.json'),M=lies('kurse/probe-m.json');
const W={'probe-e':lies('kurse/probe-e.wert.json'),'probe-n':lies('kurse/probe-n.wert.json'),'probe-m':lies('kurse/probe-m.wert.json')};
const sprueche=lies('kurse/probe-merksprueche.json'),stufen=lies('kurse/probe-stufen.json'),kurse={'probe-e':E,'probe-n':N,'probe-m':M};
const kopie=x=>structuredClone(x),pe=(K,w=W[K.id]||W['probe-e'])=>Ku.pruefe(K,{wert:w,buch}),hat=(F,re)=>assert.ok(F.some(f=>re.test(f)),'erwartet '+re+' in '+JSON.stringify(F));
const hw=K=>Ku.hinweise(K,{sprueche,stufen,kurse});
// gleichmäßiger Zufall mit festem Startwert
const zufall=s=>()=>(s=(s*1103515245+12345)%2147483648)/2147483648;

test('Probekurse: keine Fehler, nur die Hinweise, die Probedaten nicht erfüllen können',()=>{for(const K of[E,N,M])assert.deepEqual(pe(K),[],K.id);
 assert.deepEqual(hw(E),['keine Falle, in die die Seite des Kurses tappen kann','keine belegte Partie in quellen']);assert.deepEqual(hw(N),[]);assert.deepEqual(hw(M),['in: weniger als drei Kurse']);
 assert.equal(M.art,'muster');assert.ok(M.geht.length>=2&&M.gehtNicht.length>=2);assert.equal(new Set([...M.geht,...M.gehtNicht].map(S=>S.aus)).size,3);
 assert.equal(stufen.probe,true);for(const K of[E,N,M])assert.equal(sprueche[K.merksatz].fuer,K.id)});

test('Bilder: Hauptfilm ohne Falle und Vertiefung, Stufe, Statistik, Verweise',()=>{const P=Ku.bilder(E),T=i=>P.filter(b=>b.teil==i);
 assert.ok(T(0).every(b=>b.haupt&&b.stufe==1400&&!b.tiefer&&!b.falle));assert.ok(T(3).every(b=>!b.haupt&&b.abweichung));
 assert.ok(T(4).every(b=>!b.haupt&&!b.abweichung&&b.falle.fuer=='w'&&b.falle.gesund===true&&b.falle.verteidigung.s=='h6'));
 assert.ok(T(5).every(b=>!b.haupt&&b.tiefer&&b.stufe==2000));
 // Hauptfilm endet weiter mit Ng6#
 assert.equal(P.filter(b=>b.haupt).at(-1).zug.san,'Ng6#');
 const st=P.find(b=>b.stat);assert.equal(st.teil,4);assert.equal(st.zug,null);assert.equal(st.stat,Ku.epd(st.vor));assert.equal(st.fen,st.vor);assert.ok(stufen.k[st.stat]);assert.equal(st.text,E.teile[4].z[0].text);
 const q=P.findIndex(b=>b.frage?.m=='Bxh7+!!');assert.deepEqual(P[q].muster,[],'die Frage verrät nichts');assert.deepEqual(P[q+1].muster,['probe-m']);
 // Statistik mit EPD statt true
 const K=kopie(E);K.teile[4].z[0]={stat:st.stat};assert.equal(Ku.bilder(K).find(b=>b.stat).stat,st.stat);assert.deepEqual(pe(K),[])});

test('kern: ohne tiefer-Teile, Startstellungen bleiben, kurzfassung zeigt auf die neuen Nummern',()=>{const k=Ku.kern(E);assert.equal(k.teile.length,5);assert.ok(k.teile.every(T=>!T.tiefer));
 assert.deepEqual(k.kurzfassung,[3]);assert.deepEqual(pe(k),[]);assert.equal(Ku.kern(N),N);assert.deepEqual(Ku.kurz(Ku.kern(E)),Ku.kern(Ku.kurz(E)));
 // Vertiefung mitten im Kurs: der nächste Teil läuft am letzten Hauptteil weiter und behält im Kern seine Stellung
 const K=kopie(E);K.teile.splice(1,0,kopie(E.teile[5]));K.kurzfassung=[4];assert.deepEqual(pe(K),[]);
 const k2=Ku.kern(K),P=Ku.bilder(E);assert.deepEqual(k2.kurzfassung,[3]);assert.equal(k2.teile[1].fen,P.find(b=>b.teil==1).vor);assert.deepEqual(pe(k2),[]);
 assert.deepEqual(Ku.bilder(k2).filter(b=>b.haupt).map(b=>b.fen),P.filter(b=>b.haupt).map(b=>b.fen));
 // nur die Vertiefung in der Kurzfassung: im Kern keine Kurzfassung mehr
 K.kurzfassung=[2];assert.equal(Ku.kern(K).kurzfassung,undefined)});

test('Prüfung: Stufe, Vertiefung, Verweise, Statistik-Schritt',()=>{let K=kopie(E);K.stufe=1500;hat(pe(K),/^stufe 1500/);
 K=kopie(E);K.teile[5].stufe=1400;hat(pe(K),/tiefer braucht eine stufe über der des Kurses/);
 K=kopie(E);delete K.teile[5].stufe;hat(pe(K),/tiefer braucht/);K=kopie(E);K.teile[5].tiefer='ja';hat(pe(K),/tiefer true oder false/);
 K=kopie(E);K.muster=['e-london'];hat(pe(K),/Kurs: muster braucht/);K=kopie(E);K.teile[2].z[0].muster='probe-m';hat(pe(K),/Frage in .*muster braucht/);
 K=kopie(E);K.teile[0].z[1][2].muster=['m-isolani'];assert.deepEqual(pe(K),[]);
 K=kopie(E);K.teile[4].z[0]={stat:'8/8/8 w - -'};hat(pe(K),/stat braucht true oder eine EPD/);
 K=kopie(E);K.teile[4].z[0].q='?';hat(pe(K),/unbekannt q im Statistik-Schritt/);
 K=kopie(E);K.teile[0].fuer='w';hat(pe(K),/fuer nur bei art falle/)});

test('Prüfung: Falle',()=>{let K=kopie(E);delete K.teile[4].fuer;delete K.teile[4].gesund;let F=pe(K);hat(F,/fuer w oder b/);hat(F,/gesund true oder false/);
 K=kopie(E);K.teile[4].haeufig={n:80,anteil:.2,stufe:1400};hat(pe(K),/anteil erst ab n = 100/);
 K=kopie(E);K.teile[4].haeufig={n:240,anteil:1.5,stufe:1400};hat(pe(K),/anteil zwischen 0 und 1/);
 K=kopie(E);K.teile[4].haeufig={n:240,stufe:1450};hat(pe(K),/haeufig \{n, anteil, stufe\}/);
 K=kopie(E);K.teile[4].haeufig={n:80,stufe:1400};assert.deepEqual(pe(K),[]);
 K=kopie(E);delete K.teile[4].verteidigung;hat(pe(K),/verteidigung .* fehlt/);
 K=kopie(E);K.teile[4].verteidigung.s='h6 Ne5 Qc7';assert.deepEqual(pe(K),[]);K.teile[4].verteidigung.s='Ke3';hat(pe(K),/verteidigung Ke3 nicht regelgerecht/);
 K=kopie(E);K.teile[4].verteidigung.s='b6';hat(pe(K),/verteidigung beginnt mit dem Fehlzug b6/);
 // der Köder der stellenden Seite darf vor dem Fehlzug stehen; die Verteidigung beginnt vor dem Fehlzug
 K=kopie(E);K.teile[4].s=K.teile[4].s.replace(/ Nbd2$/,'');K.teile[4].z.splice(1,0,['Nbd2','Weiß entwickelt ruhig und lädt zum Fehler ein.',{h:'B'}]);assert.deepEqual(pe(K),[]);
 const fz=Ku.bilder(K).find(b=>b.teil==4).falle.fehlzug;assert.equal(fz.san,'b6');assert.equal(fz.fen,Ku.bilder(E).find(b=>b.stat).vor);assert.equal(fz.nr,18);
 K=kopie(E);K.teile[4].fuer='b';hat(pe(K),/verteidigung h6 nicht regelgerecht/);
 K=kopie(E);K.teile[4].z=[K.teile[4].z[0]];hat(pe(K),/kein Zug dessen, der hineintappt/);
 K=kopie(E);K.teile[4].haeufig={n:240,anteil:.1,stufe:'2500+'};assert.deepEqual(pe(K),[]);
 K=kopie(E);K.teile[4].verteidigung.t='Das ist matt.';hat(pe(K),/Verteidigung: .*nicht matt/);
 // ohne haeufig nur ein Hinweis
 K=kopie(E);delete K.teile[4].haeufig;assert.deepEqual(pe(K),[]);hat(hw(K),/ohne haeufig/)});

test('Statistik-Schritt: stufen (höchstens drei) als statStufen in bilder (KU.9e)',()=>{const st=K=>Ku.bilder(K).find(b=>b.stat),stF=F=>F.filter(f=>/stat stufen/.test(f)),stH=H=>H.filter(h=>/stat-Stufe/.test(h));
 assert.equal(st(E).statStufen,null,'ohne stufen wählt der Film selbst');
 let K=kopie(E);K.teile[4].z[0].stufen=['1400',2000,'GM'];assert.deepEqual(stF(pe(K)),[]);assert.deepEqual(st(K).statStufen,['1400','2000','GM']);assert.deepEqual(stH(hw(K)),[]);
 K.teile[4].z[0].stufen=[2500];assert.deepEqual(st(K).statStufen,['2500+'],'Kursstufe 2500 heißt in stufen.json 2500+');assert.deepEqual(stH(hw(K)),[]);
 // Gegenbeispiele: vier Stufen, doppelt (auch 2000 und '2000'), leer, keine Liste, unbekannte Stufe
 for(const x of[['1400','1600','2000','GM'],[2000,'2000'],[],'GM',[null]]){K.teile[4].z[0].stufen=x;assert.equal(stF(pe(K)).length,1,JSON.stringify(x))}
 K.teile[4].z[0].stufen=['1400','3000'];assert.deepEqual(stF(pe(K)),[]);assert.deepEqual(stH(hw(K)),['Schritt 16: stat-Stufe 3000 fehlt in kurse/stufen.json']);
 assert.deepEqual(stH(Ku.hinweise(K,{sprueche,kurse})),[],'ohne stufen.json kein Urteil')});

test('Hinweise KU.9f: Statistik im Hauptfilm, Tafel unter n = 100, Datenwörter, Merkspruch',()=>{const nur=(re,K,o)=>(o?Ku.hinweise(K,o):hw(K)).filter(h=>re.test(h));
 // höchstens zwei {stat} im Hauptfilm; die Tafel in der Falle (Nebenteil) zählt nicht
 let K=kopie(E);K.teile[0].z.push({stat:true},{stat:true});assert.deepEqual(nur(/Hauptfilm/,K),[]);
 K.teile[0].z.push({stat:true});assert.deepEqual(nur(/Hauptfilm/,K),['Hauptfilm: 3 Statistik-Schritte (höchstens zwei)']);
 // Tafel: gewählte Stufen alle unter 100 (1600 n 64, GM n 40) → Hinweis; eine Stufe darüber genügt; ohne Wahl zählen alle Stufen
 const tf=/Tafel ohne Stufe/;K=kopie(E);assert.deepEqual(nur(tf,K),[]);
 K.teile[4].z[0].stufen=['1600','GM'];assert.deepEqual(nur(tf,K),['Schritt 16: Tafel ohne Stufe mit mindestens 100 Partien']);
 K.teile[4].z[0].stufen=['1600','1400'];assert.deepEqual(nur(tf,K),[]);
 K=kopie(E);const ep=Ku.bilder(K).find(b=>b.stat).stat,S=kopie(stufen);for(const k in S.k[ep])S.k[ep][k]=[99];assert.deepEqual(nur(tf,K,{sprueche,stufen:S,kurse}),['Schritt 16: Tafel ohne Stufe mit mindestens 100 Partien']);
 assert.deepEqual(nur(tf,K,{sprueche,kurse}),[],'ohne stufen.json kein Urteil');
 // Wörter über fehlende oder eigene Daten in gesprochenen Feldern (Satz, Statistik-Text, Frage), Groß/klein egal; Quellen sind nicht gesprochen
 const dw=/\(gesprochen\)/;K=kopie(E);K.teile[0].z.push('Das kommt in deinen Partien oft vor.');K.teile[4].z[0].text='Zu wenig  Partien für eine Zahl.';
 const fr=K.teile[1].z.find(Ku.istFrage);fr.h='Dieser Zug ist nicht erfasst.';K.quellen.push({k:'x',art:'buch',text:'nicht erfasst'});
 const D=nur(dw,K);assert.equal(D.length,3,JSON.stringify(D));hat(D,/^„in deinen Partien“/);hat(D,/^„Zu wenig {2}Partien“/);hat(D,/^„nicht erfasst“ in „Dieser Zug/);
 K=kopie(E);K.teile[0].z.push('In deiner Partie zählt nur der Plan.');assert.deepEqual(nur(dw,K),[]);
 // Merkspruch: höchstens zwölf Wörter, Gedankenstrich zählt nicht
 const mk=/Merkspruch mit/,sp=t=>({...sprueche,'probe-e':{text:t,fuer:'probe-e'}});K=kopie(E);
 assert.deepEqual(nur(mk,K,{sprueche:sp('eins zwei drei vier fünf sechs sieben acht neun zehn elf – zwölf.')}),[]);
 assert.deepEqual(nur(mk,K,{sprueche:sp('eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn.')}),['Merkspruch mit 13 Wörtern (höchstens zwölf)']);
 K.merksatz='Ein alter Satz im Kurs mit viel zu vielen Wörtern für einen kurzen Merkspruch.';hat(nur(mk,K),/Merkspruch mit 14 Wörtern/)});

test('Falle: anteil ab n = 100 optional, wenn kurse/stufen.json den Fehlzug nicht ausweist (KU.9d)',()=>{const ohne=x=>x.filter(t=>/haeufig ohne anteil/.test(t));
 // 2000: n 180, b6 steht nicht in der Liste (unter der Zählschwelle) → kein Fehler, kein Hinweis
 let K=kopie(E);K.teile[4].haeufig={n:180,stufe:2000};assert.deepEqual(pe(K),[]);assert.deepEqual(ohne(hw(K)),[]);
 // Gegenbeispiel 1400: stufen.json führt b6 mit 31 % → Hinweis mit Zahl, ohne stufen kein Urteil
 K=kopie(E);K.teile[4].haeufig={n:520,stufe:1400};assert.deepEqual(pe(K),[]);assert.deepEqual(ohne(hw(K)),['Falle „Die Falle mit b6“: haeufig ohne anteil, kurse/stufen.json führt b6 bei 1400 mit 31 %']);
 assert.deepEqual(ohne(Ku.hinweise(K,{sprueche,kurse})),[]);
 // 2500 als Kursstufe liest den Schlüssel 2500+ (b6 mit 7 %)
 K=kopie(E);K.teile[4].haeufig={n:2410,stufe:2500};hat(ohne(hw(K)),/b6 bei 2500\+ mit 7 %/);
 // mit anteil still; anteil 0 oder Text bleibt ein Fehler
 K=kopie(E);K.teile[4].haeufig={n:520,anteil:.31,stufe:1400};assert.deepEqual(ohne(hw(K)),[]);
 for(const a of[0,'31 %',null]){K=kopie(E);K.teile[4].haeufig={n:520,anteil:a,stufe:1400};if(a===null)assert.deepEqual(pe(K),[]);else hat(pe(K),/anteil zwischen 0 und 1/)}});

test('Prüfung: belegte Partie',()=>{const oper='e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#';
 const q={k:'oper',art:'partie',text:'Opernpartie',weiss:'Paul Morphy',schwarz:'Herzog Karl von Braunschweig und Graf Isouard',ort:'Paris',jahr:1858,ergebnis:'1-0',url:'https://www.chessgames.com/perl/chessgame?gid=1233404',zuege:oper};
 let K=kopie(E);K.quellen.push(q);assert.deepEqual(pe(K),[]);assert.ok(!hw(K).some(h=>/belegte Partie/.test(h)));
 K=kopie(E);K.quellen.push({...q,zuege:oper.replace('Qb8+','Qb7+')});hat(pe(K),/oper: zuege nicht regelgerecht/);
 K=kopie(E);K.quellen.push({...q,jahr:'1858',ergebnis:'1:0',ort:''});const F=pe(K);hat(F,/oper: jahr/);hat(F,/oper: ergebnis/);hat(F,/oper: ort fehlt/);
 K=kopie(E);K.quellen.push({...q,legende:'ja'});hat(pe(K),/legende true oder false/);
 K=kopie(E);const{weiss,...ohne}=q;K.quellen.push(ohne);hat(pe(K),/oper: weiss fehlt/)});

test('Prüfung: Musterkurs',()=>{let K=kopie(M);K.id='m-laeuferopfer';delete K.probe;assert.deepEqual(pe(K,W['probe-m']),[]);K.art='eroeffnung';hat(pe(K,W['probe-m']),/passt nicht zu art/);
 const p=f=>{const K=kopie(M);f(K);return pe(K)};
 hat(p(K=>K.gehtNicht[0].fehlt='turm'),/gehtNicht 1: fehlt turm ist keine Bedingung/);hat(p(K=>K.geht[0].fehlt='springer'),/geht 1: fehlt und besser nur bei gehtNicht/);
 hat(p(K=>K.geht[1].s='e4 e6'),/geht 2: s führt nicht zur fen/);hat(p(K=>K.geht[1].s='e4 e5 Ke3'),/geht 2: s nicht regelgerecht/);
 hat(p(K=>K.geht[0].m='Bxh7'),/geht 1: schreibe Bxh7\+ statt Bxh7/);hat(p(K=>K.geht[0].m='Bxa7'),/geht 1: m Bxa7 nicht regelgerecht/);
 hat(p(K=>K.geht[0].folge=['Kxh7']),/geht 1: folge nicht regelgerecht/);hat(p(K=>K.gehtNicht[0].besser='Bxh7+'),/besser ist der Schlüsselzug/);hat(p(K=>K.gehtNicht[1].besser='Nd2'),/besser Nd2 nicht regelgerecht/);
 hat(p(K=>delete K.zeichen),/zeichen: Liste/);hat(p(K=>K.in=['m-x']),/in: Liste von Kennungen/);hat(p(K=>K.bedingungen.push({k:'dame',text:'x'})),/Bedingung ohne eindeutiges k/);
 hat(p(K=>K.bedingungen[0].a='d3h9'),/Bedingung laeufer: Pfeile/);hat(p(K=>delete K.gehtNicht),/gehtNicht fehlt/);hat(p(K=>delete K.geht[0].aus),/geht 1: aus fehlt/);
 // Hinweise eines Musterkurses
 K=kopie(M);K.geht.pop();K.gehtNicht.forEach(S=>S.aus='probe-e');const H=hw(K);hat(H,/weniger als zwei geht/);hat(H,/weniger als drei Eröffnungen/);
 K=kopie(M);K.in=['probe-e','e-london','e-caro'];hat(hw(K),/in: Kurs e-london gibt es nicht/)});

test('in: geplante Eröffnung ohne Kurs ist kein Hinweis, unbekannte Kennung bleibt einer; Index-Eintrag mit stufe und merkspruch',()=>{
 const plan={kurse:[{id:'e-a'}],auswahl:{kandidaten:[{id:'e-b'}]}},linien={systeme:[{id:'c'}]},er=Ku.eroeffnungen(plan,linien);
 assert.deepEqual([...er].sort(),['e-a','e-b','e-c']);assert.equal(Ku.eroeffnungen(null,null).size,0);
 const K=kopie(M);K.in=['probe-e','e-a','e-b','e-c'];const H=Ku.hinweise(K,{sprueche,stufen,kurse,eroeffnungen:er});
 assert.ok(!H.some(h=>/^in:/.test(h)),JSON.stringify(H));
 K.in.push('e-x');const H2=Ku.hinweise(K,{sprueche,stufen,kurse,eroeffnungen:er});assert.deepEqual(H2.filter(h=>/^in:/.test(h)),['in: e-x gibt es weder als Kurs noch in kurse/plan/eroeffnungen.json oder linien.json']);
 // ohne Liste wie bisher: jede Kennung ohne Kurs ist ein Hinweis
 assert.equal(Ku.hinweise(K,{sprueche,stufen,kurse}).filter(h=>/^in: Kurs/.test(h)).length,4);
 assert.deepEqual(Ku.inKurse(K,kurse).map(r=>r.kurs),[true,false,false,false,false]);assert.deepEqual(Ku.inKurse({},kurse),[]);
 for(const X of[E,N,M]){const e=Ku.eintrag(X,'entwurf',sprueche);assert.equal(e.id,X.id);assert.equal(e.stand,'entwurf');assert.equal(e.stufe,X.stufe);
  assert.equal(e.merkspruch,Ku.merkspruch(X,sprueche)??undefined);assert.ok(Object.keys(e).at(-1)=='stand')}
 const Y=kopie(E);delete Y.stufe;Y.merksatz='probe-x';const e=Ku.eintrag(Y,'geprueft',sprueche);assert.ok(!('stufe' in e)&&!('merkspruch' in e))});

test('Stand im Index (ku-ton8): neu = entwurf, geprueft nur sauber und schon geprueft oder freigegeben',()=>{
 assert.equal(Ku.standNeu(true,null,false),'entwurf');assert.equal(Ku.standNeu(true,'entwurf',false),'entwurf');
 assert.equal(Ku.standNeu(true,null,true),'geprueft');assert.equal(Ku.standNeu(true,'geprueft',false),'geprueft');
 for(const v of[null,'entwurf','geprueft'])for(const f of[false,true])assert.equal(Ku.standNeu(false,v,f),'entwurf',`${v} ${f}`);
 const w=fs.readFileSync(new URL('../tools/kurs-pruef.mjs',import.meta.url),'utf8');assert.match(w,/Ku\.standNeu\(/);assert.doesNotMatch(w,/'entwurf':'geprueft'/);
 const vor=fs.readFileSync(new URL('../kurse/index.json',import.meta.url),'utf8');let rc=0,aus='';
 try{execFileSync(process.execPath,[new URL('../tools/kurs-pruef.mjs',import.meta.url).pathname,'probe-n','--index'],{encoding:'utf8'})}catch(e){rc=e.status;aus=e.stdout}
 assert.equal(rc,1);assert.match(aus,/alle --index/);assert.equal(fs.readFileSync(new URL('../kurse/index.json',import.meta.url),'utf8'),vor,'Index unverändert')});

test('Hinweise: Merkspruch, Verweise, Statistik, Eröffnung ohne Falle, Fragen vor dem ersten Zug',()=>{let K=kopie(E);K.merksatz='Ein Satz statt einer Kennung.';hat(hw(K),/merksatz ist keine Kennung/);
 assert.equal(Ku.merkspruch(K),'Ein Satz statt einer Kennung.');assert.ok(Ku.texte(K).includes(K.merksatz),'alter Satz bleibt ein Satz für die Stimme');assert.equal(Ku.merkspruch(E,sprueche),sprueche['probe-e'].text);assert.equal(Ku.merkspruch(E),null);
 K=kopie(E);K.merksatz='probe-x';hat(hw(K),/Merkspruch probe-x fehlt/);K.merksatz='probe-n';hat(hw(K),/Merkspruch probe-n gehört zu probe-n/);
 K=kopie(E);K.muster=['probe-n'];hat(hw(K),/muster-Verweis probe-n: kein Musterkurs/);assert.ok(!Ku.hinweise(K,{sprueche,stufen}).some(h=>/muster-Verweis/.test(h)),'ohne Kursliste kein Urteil');
 K=kopie(E);delete K.muster;delete K.teile[2].z[0].muster;hat(hw(K),/kein Verweis auf ein Muster/);
 hat(Ku.hinweise(E,{sprueche,kurse}),/Schritt 16: stat .* ohne Eintrag in kurse\/stufen\.json/);
 K=kopie(E);K.teile=K.teile.filter(T=>T.art!='falle');let H=hw(K);hat(H,/kein Statistik-Schritt/);hat(H,/keine Falle, die die Seite des Kurses stellt/);
 K=kopie(E);K.teile[4].fuer='b';K.teile[4].s+=' b6';K.teile[4].z.splice(1,1);assert.ok(!hw(K).some(h=>/tappen/.test(h)));
 K=kopie(E);delete K.stufe;hat(hw(K),/^stufe fehlt/);
 K=kopie(N);K.teile.unshift({k:'Zwei Fragen',fen:N.fen,z:['Schau genau hin.',kopie(N.teile[0].z[1]),{q:'Und jetzt?',m:'Rh8#',t:'Matt.',sonst:'Nein.',hk:'E'}]});
 hat(hw(K),/Kapitel „Zwei Fragen“: 2 Fragen vor dem ersten Zug/)});

test('quer: Merkspruch doppelt, gleicher Text',()=>{const Q=Ku.quer([E,N,M],{sprueche});assert.deepEqual(Q,{'probe-e':[],'probe-n':[],'probe-m':[]});
 const n2={...kopie(N),id:'probe-n2'};let q=Ku.quer([E,N,n2],{sprueche});hat(q['probe-n'],/Merkspruch probe-n doppelt: probe-n, probe-n2/);assert.deepEqual(q['probe-e'],[]);
 const s2={...sprueche,'probe-x':{text:sprueche['probe-n'].text.toUpperCase(),fuer:'probe-x'}},x={...kopie(N),id:'probe-x',merksatz:'probe-x'};
 q=Ku.quer([N,x],{sprueche:s2});hat(q['probe-x'],/gleichem Text unter probe-n, probe-x/);
 const satz=i=>({...kopie(N),id:'probe-s'+i,merksatz:'probe-s'+i,teile:[{...kopie(N.teile[0]),z:['Zwei Türme gegen den König, hier ganz neu '+i+'.',...N.teile[0].z.slice(1)]}]});
 q=Ku.quer([1,2,3,4,5,6].map(satz));assert.ok(!Object.values(q).flat().some(h=>/Satzanfang/.test(h)),'Satzanfang ist keine Meldung von quer mehr')});

// ku-index1: gleiche Satzanfänge sind Info (anfaenge), erst ab mehr als einem Drittel der Kurse und mindestens 5, oder mehr als dreimal in einem Kurs
test('anfaenge: Schwelle Drittel und mindestens 5 Kurse, mehr als dreimal im selben Kurs',()=>{
 const satz=(i,z=['Zwei Türme gegen den König, hier ganz neu '+i+'.'])=>({...kopie(N),id:'probe-s'+i,merksatz:'probe-s'+i,teile:[{...kopie(N.teile[0]),z:[...z,...N.teile[0].z.slice(1)]}]});
 const anderer=i=>satz(i,['Ganz anderer Satz Nummer '+i+' hier.']),info=A=>Object.values(A).flat().filter(h=>/Satzanfang „zwei türme gegen den“/.test(h));
 assert.deepEqual(Ku.anfaenge([E,N,M],{sprueche}),{'probe-e':[],'probe-n':[],'probe-m':[]});
 assert.deepEqual(info(Ku.anfaenge([1,2,3,4].map(i=>satz(i)))),[],'4 von 4: unter 5 Kursen');
 let A=Ku.anfaenge([1,2,3,4,5].map(i=>satz(i)));hat(A['probe-s5'],/Satzanfang „zwei türme gegen den“ in 5 von 5 Kursen/);assert.equal(info(A).length,5);
 const viele=[...[1,2,3,4,5].map(i=>satz(i)),...[6,7,8,9,10,11,12,13,14,15].map(anderer)];
 assert.deepEqual(info(Ku.anfaenge(viele)),[],'5 von 15 ist ein Drittel, nicht mehr');
 A=Ku.anfaenge([...viele.slice(0,5),satz(16),...viele.slice(5)]);assert.equal(info(A).length,6,'6 von 16');
 const oft=n=>satz(1,Array.from({length:n},(_,i)=>'Zwei Türme gegen den König, Fall '+i+'.'));
 assert.deepEqual(Ku.anfaenge([oft(3),anderer(2)])['probe-s1'],[]);
 hat(Ku.anfaenge([oft(4),anderer(2)])['probe-s1'],/Satzanfang „zwei türme gegen den“ 4-mal in diesem Kurs/);
 assert.deepEqual(Ku.anfaenge([oft(4),anderer(2)])['probe-s2'],[])});

test('mischung: „Geht das hier?“ nie zweimal hintereinander dieselbe Eröffnung, stabile Kennungen',()=>{const alle=new Set;
 for(let s=1;s<60;s++){const L=Ku.mischung(M,4,zufall(s));assert.equal(L.length,4);for(let i=1;i<L.length;i++)assert.notEqual(L[i].aus,L[i-1].aus,`Startwert ${s}`);alle.add(L.map(x=>x.id).join());
  assert.equal(new Set(L.map(x=>x.id)).size,4)}
 assert.ok(alle.size>3,'die Reihenfolge wechselt');assert.deepEqual(Ku.mischung(M,4,zufall(7)),Ku.mischung(M,4,zufall(7)));
 const L=Ku.mischung(M,undefined,zufall(3)),g=L.find(x=>x.id=='probe-m|nicht|1');assert.equal(L.length,4);assert.equal(g.geht,false);assert.equal(g.bedingung.k,'springer');assert.equal(g.besser,'Ne5');
 assert.equal(g.muster,'probe-m');assert.equal(g.seite,'w');assert.equal(L.find(x=>x.id=='probe-m|geht|1').geht,true);assert.equal(Ku.mischung(M,2,zufall(1)).length,2);assert.equal(Ku.mischung(M,9).length,4);
 for(const x of L){const c=new Chess(x.fen);assert.ok(c.move(x.m))}
 // geht es nicht anders, kommt trotzdem jede Stelle einmal
 const K=kopie(M);[...K.geht,...K.gehtNicht].forEach(S=>S.aus='probe-e');assert.equal(Ku.mischung(K,4,zufall(5)).length,4)});

test('Sätze und Karten: Statistik, Verteidigung, Musterkurs, Merkspruch',()=>{const T=Ku.texte(E,{sprueche});
 for(const t of[E.teile[4].z[0].text,E.teile[4].verteidigung.t,E.teile[5].z[0]])assert.ok(T.includes(t),t);
 const TM=Ku.texte(M,{sprueche});for(const t of[...M.zeichen,M.bedingungen[0].text,M.geht[0].warum,M.gehtNicht[1].warum,sprueche['probe-m'].text])assert.ok(TM.includes(t),t);
 assert.equal(Ku.karten(E)[0].merk,'probe-e');assert.equal(Ku.karten(M)[0].san,'Bxh7+')});

// je Probekurs einzeln: fremde Kurse unter kurse/ (Entwürfe anderer Spuren) dürfen diesen Test nicht berühren
test('Werkzeug: Probekurse ohne Fehler, Hinweise sichtbar',()=>{const lauf=id=>execFileSync(process.execPath,[new URL('../tools/kurs-pruef.mjs',import.meta.url).pathname,id],{encoding:'utf8'});
 const e=lauf('probe-e');assert.match(e,/^probe-e: gut .*2 Hinweise$/m);assert.match(e,/Hinweis: keine belegte Partie/);
 assert.match(lauf('probe-m'),/^probe-m: gut .*1 Hinweise$/m);assert.match(lauf('probe-n'),/^probe-n: gut \(4 Schritte, 2 Fragen\)$/m)});

test('mischung: vorn (zuletzt falsch) kommt zuerst, die Regel gegen Wiederholung bleibt',()=>{
 for(let s=1;s<30;s++){const L=Ku.mischung(M,4,zufall(s),['probe-m|nicht|2']);assert.equal(L[0].id,'probe-m|nicht|2');for(let i=1;i<L.length;i++)assert.notEqual(L[i].aus,L[i-1].aus);
  assert.ok(Ku.mischung(M,2,zufall(s),['probe-m|geht|2']).some(x=>x.id=='probe-m|geht|2'),'bei kleinem n dabei');
  const D=Ku.mischung(M,4,zufall(s),['probe-m|geht|1','probe-m|nicht|1']);assert.ok(['probe-m|geht|1','probe-m|nicht|1'].includes(D[0].id));for(let i=1;i<D.length;i++)assert.notEqual(D[i].aus,D[i-1].aus)}
 assert.deepEqual(Ku.mischung(M,4,zufall(7),[]),Ku.mischung(M,4,zufall(7)))});

// ku-regeln1 (Integrator 30.12. 03:20): Regeln aus der Gegenlesung, nur Hinweise (regeln), nie Fehler
const zk=(fen,z)=>({teile:[{k:'x',fen,z}]}),rg=(K,o)=>Ku.regeln(K,o);
test('Regel a: deutsche Kurznotation in Sätzen mit Fundstelle, Zugfelder und Bauernfelder nicht',()=>{const K=kopie(N);
 K.teile[0].z[0]='Erst Ke2, dann Dc2+ und Txh8. Der Bauer auf d5 bleibt.';K.teile[0].z[2][1]='Kf8';const H=rg(K).filter(h=>/^Notation/.test(h));
 assert.deepEqual(H.map(h=>h.split(' ')[1]),['Ke2','Dc2+','Txh8']);assert.ok(H[0].includes('„Erst Ke2, dann'),H[0]);
 assert.deepEqual(Ku.deutsch('Lxg5'),[]);assert.deepEqual(Ku.deutsch('Der Läufer schlägt auf g5.'),[]);assert.deepEqual(Ku.deutsch('Nach e8=D gewinnt Weiß.'),['e8=D']);
 assert.deepEqual(Ku.pruefe(K,{wert:W['probe-n'],buch}).filter(f=>/Ke2|Dc2/.test(f)),[],'kein harter Fehler')});
test('Regel b: Bedingung, die in keinem gehtNicht fehlt',()=>{const K=kopie(M);assert.deepEqual(rg(K).filter(h=>/^Bedingung/.test(h)),['Bedingung laeufer: in keinem gehtNicht als fehlt']);
 K.gehtNicht[0].fehlt='laeufer';assert.deepEqual(rg(K).filter(h=>/^Bedingung/.test(h)),['Bedingung springer: in keinem gehtNicht als fehlt'])});
test('Regel c: aus gegen s über die Kernstellung, Zugumstellung zählt, Unbekanntes still',()=>{
 const plan={kurse:[{id:'e-colle',name:'Colle-System',kern:'rnbqkb1r/ppp1pppp/5n2/3p4/3P4/4PN2/PPP2PPP/RNBQKB1R b KQkq -'}],auswahl:{kandidaten:[{id:'e-alapin',name:'Alapin-Variante',z:'e4 c5 c3'}]}},
  linien={systeme:[{id:'ital',name:'Italienisch',vor:'e4 e5 Nf3 Nc6 Bc4'}]},o={plan,linien},c=K=>rg(K,o).filter(h=>/ aus /.test(h)),K=kopie(M);
 assert.deepEqual(c(K),[],'Colle-System passt, Französisch und probe-e sind unbekannt');assert.deepEqual(rg(K).filter(h=>/ aus /.test(h)),[],'ohne Daten still');
 K.gehtNicht[1].s='d4 Nf6 Nf3 d5 e3 e6';assert.deepEqual(c(K),[],'Zugumstellung');
 K.gehtNicht[1].aus='e-alapin';assert.deepEqual(c(K),['gehtNicht 2: aus e-alapin passt nicht zu s']);
 K.gehtNicht[1].aus='Italienisch';assert.deepEqual(c(K),['gehtNicht 2: aus Italienisch passt nicht zu s']);
 K.geht[1].aus='Alapin-Variante';assert.equal(c(K).length,2)});
test('Regel d: ungedeckt gegen Deckung, niemand schlägt gegen Schlagzüge vor und nach dem Schritt',()=>{
 assert.deepEqual(rg(zk('4k3/8/8/8/8/8/3R4/3RK3 w - - 0 1',[['Rd7','Der Turm auf d7 ist ungedeckt.']])),['Schritt 1: „Der Turm auf d7 ist ungedeckt.“: d7 ist gedeckt']);
 assert.deepEqual(rg(zk('4k3/8/8/8/8/8/8/R3K3 w - - 0 1',[['Ra7','Der Turm auf a7 ist ungedeckt.']])),[]);
 assert.deepEqual(rg(zk('8/8/4k3/3p4/8/8/8/3RK3 w - - 0 1',[['Rxd5','Der Turm schlägt auf d5, und niemand schlägt zurück.']])),['Schritt 1: „Der Turm schlägt auf d5, und niemand schlägt zurück.“: auf d5 geht ein Schlagzug (Kxd5)']);
 assert.deepEqual(rg(zk('8/8/8/3p4/8/8/8/3RK2k w - - 0 1',[['Rxd5','Der Turm schlägt auf d5, und niemand schlägt zurück.']])),[]);
 assert.equal(rg(zk('8/8/4k3/3p4/8/8/8/3RK3 w - - 0 1',[['Rxd5','Schwarz kann den Turm auf d5 nicht schlagen.']])).length,1)});
test('Regel e: dieselbe Frage mehr als zweimal',()=>{const K=kopie(N);K.teile[0].z[1].q='Und jetzt?';assert.deepEqual(rg(K).filter(h=>/^Frage/.test(h)),[]);
 K.teile.push({k:'b',z:[{q:' Und  jetzt?',m:'Kd1'}]});assert.deepEqual(rg(K).filter(h=>/^Frage/.test(h)),['Frage „Und jetzt?“ 3-mal'])});
test('Regel f (ku-strich1): zwei Felder mit Strich in gesprochenen Sätzen, zeichen und quellen nicht',()=>{const K=kopie(N),st=K=>rg(K).filter(h=>/^Strich/.test(h));
 assert.deepEqual(st(K),[]);K.teile[0].z[0]='Der König geht e3–e4, der Läufer bleibt auf b1-h7, e4 – d5 ist ein Gedankenstrich.';K.teile[0].z[1].t='Zieh e2-e4.';
 assert.deepEqual(st(K).map(h=>h.split(' ').slice(0,2).join(' ')),['Strich e3–e4','Strich b1-h7','Strich e2-e4']);assert.ok(st(K)[0].endsWith('(sagen: von e3 nach e4)'),st(K)[0]);
 assert.deepEqual(Ku.strich('von e3 nach e4, Felder e3 und e4, Le3-e4, a1–z9, e3–e4x'),[]);assert.deepEqual(Ku.strich('Diagonale b1—h7.'),[{s:'b1—h7',von:'b1',nach:'h7'}]);
 const Mk=kopie(M);Mk.zeichen=['Der Läufer zielt über die Diagonale b1–h7.'];Mk.quellen=[...Mk.quellen||[],{k:'x',art:'buch',titel:'Felder a1–h8'}];
 assert.deepEqual(st(Mk),[],'zeichen und quellen gelten nicht');Mk.geht[0].warum='Die Diagonale b1–h7 ist offen.';assert.equal(st(Mk).length,1);
 assert.deepEqual(Ku.pruefe(K,{wert:W['probe-n'],buch}).filter(f=>/e3–e4|Strich/.test(f)),[],'kein harter Fehler')});
test('Regeln über alle Kurse: nur Texte, kein Wurf, nie in pruefe',()=>{const D=new URL('../kurse/',import.meta.url),plan=lies('kurse/plan/eroeffnungen.json'),linien=lies('linien.json');
 for(const f of fs.readdirSync(D).filter(f=>/^(?:[enm]|probe)-[a-z0-9-]+\.json$/.test(f)&&!f.endsWith('.wert.json')&&!/^probe-(merksprueche|stufen)/.test(f))){
  const H=Ku.regeln(lies('kurse/'+f),{plan,linien});assert.ok(Array.isArray(H)&&H.every(h=>typeof h=='string'&&h.length),f)}
 assert.deepEqual(Ku.regeln(null),[]);assert.deepEqual(Ku.regeln({teile:[{k:'x',z:[['Qz9','kaputt']]}]}),[])});
// KU.6: jeder Satz aus texte(K) lässt sich in voice.js mit den Clips von tools/stimme.mjs zerlegen (Satz für Satz, Züge aus dem Paket zuege)
test('KU.6 stimmLuecken: Probekurse ganz zerlegbar, „…“ mitten im Satz vor einem Zug nicht',()=>{
 for(const K of[E,N,M])assert.deepEqual(Ku.stimmLuecken(K,{sprueche}),[],K.id);
 const K=t=>({teile:[{k:'x',z:[t]}]});
 assert.deepEqual(Ku.stimmLuecken(K('Warte … Jetzt kommt Sf3.')),['Warte … Jetzt kommt Sf3.']);
 for(const t of['Sf3! Der Springer deckt e5.','Die Antwort: Lb5, und Schwarz steht schlecht.','Erst der König, dann 12. Tc1.','Gut. Danach Lb5.'])assert.deepEqual(Ku.stimmLuecken(K(t)),[],t);
 const F=kopie(E);F.teile[0].z.push('Warte … Jetzt kommt Sf3.');assert.equal(Ku.stimmLuecken(F,{sprueche}).length,1);assert.equal(pe(F).filter(f=>/Warte/.test(f)).length,0,'kein harter Fehler');
 assert.deepEqual(Ku.stimmLuecken(null),[]);assert.deepEqual(Ku.stimmLuecken({}),[])});
