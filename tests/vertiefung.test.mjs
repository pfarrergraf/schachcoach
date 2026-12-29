// VT.1: Format und reines Modul der Vertiefung (vertiefung.js). Pilotfall Englund-Gambit nach 1.d4 e5 2.dxe5 mit den echten
// Anteilen aus human.json; Bewertungen erfindet der Test nicht (die rechnet tools/vertiefung.mjs, VT.2).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Vt from '../vertiefung.js';import {LESSONS} from '../lessons.js';import {FOLGEN,bilder} from '../folgen.js';
import {NAMEN,PERSON} from '../warum.js';import {de} from '../explain.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const Q={openings:json('openings.json'),human:json('human.json'),traps:json('traps.json'),lektionen:LESSONS,folgen:FOLGEN,person:[NAMEN,PERSON]};
const WEG='d4 e5 dxe5',S0=Vt.start({zuege:WEG}),KEY=Vt.epd(S0),H=Q.human[KEY];
const an=(zug,antwort,b,folge)=>{const h=H[1].find(x=>x[0]==zug);return{zug,anteil:h[1],partien:Math.round(H[0]*h[1]),antwort,b,folge}};
const englund=()=>({zuege:WEG,seite:'w',quellen:{lektionen:['englund','englund-nebenwege'],folgen:['zeig-london-autopilot']},
 name:{eco:'A40',eroeffnung:'Englund-Gambit'},versuch:{t:'zurueck',z:'e5'},n:H[0],
 antworten:[an('Nc6','Nf3',[{t:'deckt',z:'e5'},{t:'entwickelt'}],'Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3'),an('d6','Nf3',[{t:'deckt',z:'e5'}],'Nc6 Bg5'),
  an('Bc5','Nf3',[{t:'entwickelt'}],'d6 exd6'),an('f6','exf6',[{t:'schlaegt',z:'f6'}],'Nxf6 Nf3'),an('Qe7','Nf3',[{t:'deckt',z:'e5'}],'')],
 verwertung:{schritte:'Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Nc3 Bb4 Rb1 Qa3 Rb3'.split(' ').map(zug=>({zug}))},
 matts:[{titel:'Matt auf c1 nach Bc3',seite:'b',art:'matt',ab:'Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2',folge:'Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#'}]});
const D=()=>({v:Vt.V,e:{[KEY]:englund()}});

test('VT.1 Englund: der Pilotfall besteht alle Prüfungen gegen Brett und Daten',()=>{
 assert.equal(KEY,'rnbqkbnr/pppp1ppp/8/4P3/8/8/PPP1PPPP/RNBQKBNR b KQkq -');
 assert.ok(H&&H[0]>1000,'human.json hat die Stellung');
 assert.deepEqual(Vt.pruefe(englund(),KEY,Q),[])});

test('VT.1 Namen: nur aus openings.json (nächste benannte Stellung), Fallen aus traps.json oder dem Lektionstitel',()=>{
 assert.deepEqual(Vt.nameVon(Q.openings,WEG),{eco:'A40',eroeffnung:'Englund-Gambit',ply:2});
 assert.deepEqual(Vt.nameVon(Q.openings,'d4 e5 dxe5 Nc6 Nf3 Qe7'),{eco:'A40',eroeffnung:'Englund-Gambit',variante:'Hauptvariante',ply:6});
 assert.equal(Vt.nameVon(Q.openings,'d4 e5 Ke2x'),null);
 assert.equal(Vt.satzName({eroeffnung:'Englund-Gambit'}),'Das ist das Englund-Gambit.');
 assert.equal(Vt.satzName({eroeffnung:'Englund-Gambit',variante:'Hauptvariante'}),'Das ist das Englund-Gambit, Hauptvariante.');
 assert.equal(Vt.artikel('Caro-Kann'),'');assert.equal(Vt.artikel('Londoner System'),'das ');assert.equal(Vt.artikel('Skandinavische Verteidigung'),'die ');
 const T=Q.traps[0],w=T.line.split(' ').slice(0,-1).join(' ');assert.ok(Vt.fallenVon(Q.traps,w).some(t=>t.name==T.name));
 assert.deepEqual(Vt.fallenVon(Q.traps,WEG),[],'traps.json kennt keine Englund-Falle: Lücke, kein Name aus dem Gedächtnis');
 const E=englund();E.name.falle=LESSONS.find(L=>L.id=='englund').title;assert.deepEqual(Vt.pruefe(E,KEY,Q),[]);
 E.name.falle='Die berühmte Damenfalle';assert.match(Vt.pruefe(E,KEY,Q).join(),/Falle ohne Quelle/);
 const E2=englund();E2.name.variante='Hauptvariante';assert.match(Vt.pruefe(E2,KEY,Q).join(),/Variante nicht wie openings/);
 const E3=englund();E3.name.motiv='Gabel';assert.deepEqual(Vt.pruefe(E3,KEY,Q),[]);E3.name.motiv='Damenjagd';assert.match(Vt.pruefe(E3,KEY,Q).join(),/Motiv ohne Quelle/)});

test('VT.1 Häufigkeit: Anteil und Zahl der Partien aus human.json, sonst keine Angabe',()=>{
 const E=englund();
 for(const a of E.antworten){const h=H[1].find(x=>x[0]==a.zug);assert.equal(a.anteil,h[1]);assert.equal(a.partien,Math.round(H[0]*h[1]))}
 assert.equal(Vt.anteilText(0.3982),'In vier von zehn Partien');assert.equal(Vt.anteilText(0.0454),'In fünf von hundert Partien');
 assert.equal(Vt.anteilText(0.104),'In einer von zehn Partien');assert.equal(Vt.anteilText(0.003),null);assert.equal(Vt.anteilText(undefined),null);
 assert.equal(Vt.satzAnteil(E.antworten[0],'w'),'In vier von zehn Partien spielt Schwarz: Nc6.');
 assert.equal(Vt.belegZeile(20908),'Grundlage: 20.908 Partien auf dieser Spielstärke.');
 const F=englund();F.antworten[1].anteil=0.3;assert.match(Vt.pruefe(F,KEY,Q).join(),/Anteil nicht wie human.json: d6/);
 const G=englund();G.antworten[0].partien+=1;assert.match(Vt.pruefe(G,KEY,Q).join(),/Zahl der Partien falsch: Nc6/);
 const I=englund();I.antworten.push({zug:'Nf6',anteil:0.01,partien:209,antwort:'Nc3',folge:''});
 const fe=Vt.pruefe(I,KEY,Q).join();assert.match(fe,/Anteil ohne Daten: Nf6/);assert.match(fe,/Mehr als 5 Antworten/);assert.match(fe,/unter 3 % und nicht die beste: Nf6/);
 const J=englund();J.antworten.reverse();assert.match(Vt.pruefe(J,KEY,Q).join(),/nicht nach Anteil geordnet/);
 const L=englund();L.n=1;assert.match(Vt.pruefe(L,KEY,Q).join(),/Zahl der Partien n/)});

test('VT.1 Beste Verteidigung: auch selten dabei, höchstens einmal, die Verwertung beginnt mit ihr',()=>{
 const E=englund();E.antworten.splice(4,1,{zug:'d5',anteil:0.023,partien:Math.round(H[0]*0.023),beste:true,antwort:'exd6',b:[{t:'schlaegt',z:'d6'}],folge:''});
 const fe=Vt.pruefe(E,KEY,Q).join();assert.match(fe,/Verwertung beginnt nicht mit der besten Verteidigung/);assert.doesNotMatch(fe,/unter 3 %/);
 assert.equal(Vt.satzAnteil({zug:'d5',beste:true},'w'),'Die beste Verteidigung: d5.');
 assert.equal(Vt.satzAnteil({zug:'d5',anteil:0.002,beste:true},'w'),'Selten gespielt, aber die beste Verteidigung: d5.');
 E.antworten[0].beste=true;assert.match(Vt.pruefe(E,KEY,Q).join(),/Mehr als eine beste Verteidigung/)});

test('VT.1 Gründe: jeder Baustein stimmt auf dem Brett, ohne gespeicherten Grund spricht das Brett',()=>{
 const f1=new Chess(S0);f1.move('Nc6');const n=f1.fen();
 assert.ok(Vt.pruefeBaustein(n,'Nf3',{t:'deckt',z:'e5'}));assert.ok(Vt.pruefeBaustein(n,'Nf3',{t:'entwickelt'}));
 assert.ok(!Vt.pruefeBaustein(n,'Nc3',{t:'deckt',z:'e5'}));assert.ok(!Vt.pruefeBaustein(n,'e3',{t:'entwickelt'}));
 assert.ok(!Vt.pruefeBaustein(S0,'Nf6',{t:'deckt',z:'e7'}),'nicht angegriffen: nichts zu decken');
 assert.equal(Vt.satzZug(n,'Nf3',[{t:'deckt',z:'e5'},{t:'entwickelt'}]),'Nf3 deckt den Bauern auf e5 und entwickelt eine Figur.');
 assert.deepEqual(Vt.bausteine(n,'Nf3'),[{t:'deckt',z:'e5'},{t:'entwickelt'}]);
 const c=new Chess(S0);'Nc6 Nf3 Qe7 Bf4'.split(' ').forEach(m=>c.move(m));assert.match(Vt.satzZug(c.fen(),'Qb4+'),/^Qb4\+ gibt Schach/);
 for(const B of [{t:'greift',f:'f3',z:'e5'},{t:'schlaegt',z:'e5'},{t:'unbekannt'}])assert.ok(!Vt.pruefeBaustein(n,'Nf3',B),JSON.stringify(B));
 const E=englund();E.antworten[2].b=[{t:'deckt',z:'e5'}];assert.match(Vt.pruefe(E,KEY,Q).join(),/Grund stimmt nicht: Nf3/);
 const E2=englund();E2.verwertung.schritte[1].b=[{t:'schlaegt',z:'e5'}];assert.match(Vt.pruefe(E2,KEY,Q).join(),/Grund stimmt nicht: Nf3/)});

test('VT.1 Folgen spielbar und in der Schreibweise von chess.js; Schlüssel passt zum Weg',()=>{
 const fe=E=>Vt.pruefe(E,KEY,Q).join();
 let E=englund();E.antworten[0].zug='Nc5';assert.match(fe(E),/Antwort nicht legal: Nc5/);
 E=englund();E.antworten[0].antwort='Nh3';assert.doesNotMatch(fe(E),/nicht legal/);E.antworten[0].antwort='Nf5';assert.match(fe(E),/Eigene Antwort nicht legal/);
 E=englund();E.antworten[0].folge='Qe7 Bf4 Qb4 Bd2';assert.match(fe(E),/Folge nicht spielbar/,'Qb4 ohne + ist nicht die Schreibweise von chess.js');
 E=englund();E.verwertung.schritte.splice(3,1);assert.match(fe(E),/Schritt nicht legal/);
 E=englund();E.verwertung.schritte.push({zug:'Qa4'});assert.match(fe(E),/länger als 12/);
 assert.match(Vt.pruefe(englund(),Vt.epd(new Chess().fen()),Q).join(),/Schlüssel passt nicht/);
 E=englund();E.zuege='d4 e5';assert.match(Vt.pruefe(E,null,Q).join(),/nicht der Gegner am Zug/);
 E=englund();E.zuege='d4 e5 dxe6';assert.deepEqual(Vt.pruefe(E,KEY,Q),['Weg nicht spielbar'])});

test('VT.1 Ergebnis vom Brett gezählt: Material, Damentausch, Matt',()=>{
 const E=englund(),g=Vt.spiele(E.verwertung.schritte.map(x=>x.zug),S0);
 assert.equal(Vt.ergebnis(g.fen,'w',S0).satz,'Am Ende ist das Material gleich.');
 const z=Vt.ergebnis('4k3/pp6/8/8/8/8/PPPP4/4K3 w - - 0 1','w','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
 assert.equal(z.satz,'Am Ende hast du zwei Bauern mehr. Die Damen sind getauscht.');assert.equal(z.n,2);assert.ok(z.damen);
 assert.equal(Vt.ergebnis('4k3/pppp4/8/8/8/8/PP2N3/4K3 b - - 0 1','w').satz,'Am Ende hast du einen Springer mehr, dafür hat Schwarz zwei Bauern mehr.');
 assert.equal(Vt.ergebnis('4k3/pppp4/8/8/8/8/PP6/4K3 b - - 0 1','w').satz,'Am Ende hat Schwarz zwei Bauern mehr.');
 const m=Vt.spiele('f3 e5 g4 Qh4#');assert.deepEqual([Vt.ergebnis(m.fen,'b').matt,Vt.ergebnis(m.fen,'b').satz],['b','Am Ende steht Matt.'])});

test('VT.1 Wörter nach Bewertung gestaffelt, nie stärker als die Rechnung',()=>{
 assert.equal(Vt.wortVon(Vt.K.GEWONNEN_CP),'gewonnen');assert.equal(Vt.wortVon(Vt.K.GEWONNEN_CP-1),'klar');
 assert.equal(Vt.wortVon(Vt.K.KLAR_CP-1),'bequem');assert.equal(Vt.wortVon(Vt.K.BEQUEM_CP-1),'ausgeglichen');assert.equal(Vt.wortVon(0),'ausgeglichen');
 assert.equal(Vt.wortVon(-Vt.K.BEQUEM_CP),null);assert.equal(Vt.wortVon(null),null);
 for(let cp=-1200;cp<=1200;cp+=7){const s=Vt.satzLage(cp);if(cp<Vt.K.GEWONNEN_CP)assert.doesNotMatch(s??'',/gewonnen/,String(cp))}
 assert.equal(Vt.satzLage(9990),'Das ist gewonnen.');
 const E=englund();E.antworten[0].cp=Vt.K.GEWONNEN_CP-1;assert.ok(Vt.saetze(E).every(x=>!/gewonnen/.test(x.t)));
 E.matts[0].titel='Schwarz hat gewonnen';assert.match(Vt.pruefe(E,KEY,Q).join(),/„gewonnen“ außerhalb der Lage/)});

test('VT.1 Fallen und Matts: kurze Folgen, Matt durch die genannte Seite in höchstens fünf Zügen',()=>{
 const fe=E=>Vt.pruefe(E,KEY,Q).join();
 let E=englund();E.matts[0].seite='w';assert.match(fe(E),/Endet nicht im Matt durch Weiß/);
 E=englund();E.matts[0].folge='Bc3 Bb4 Qd2 Bxc3';assert.match(fe(E),/Endet nicht im Matt/);
 E=englund();E.matts.push({titel:'Läufer gefesselt',seite:'b',art:'falle',ab:E.matts[0].ab,folge:'Bc3 Bb4'});assert.deepEqual(Vt.pruefe(E,KEY,Q),[]);
 E.matts[1].folge='Bc3';assert.match(fe(E),/Falle endet nicht mit dem Zug von Schwarz/);
 // VT.8 e: abwehr nur an der Falle des Gegners, legal, Zug des Lernenden, nicht der Zug in die Falle
 for(const [x,ok] of [['Nc3',1],['Bc3',0],['Nd5',0],['Qxb2',0]]){E=englund();E.matts[0].abwehr=x;assert.equal(!fe(E).includes('Abwehr passt nicht'),!!ok,x)}
 E=englund();E.matts.push({titel:'Eigen',seite:'w',art:'falle',ab:E.matts[0].ab,folge:'Nc3 Bb4',abwehr:'Nc3'});assert.match(fe(E),/Abwehr passt nicht: Eigen/);
 E=englund();E.versuch={t:'falle',titel:'Matt auf c1 nach Bc3'};assert.deepEqual(Vt.pruefe(E,KEY,Q),[]);
 assert.equal(Vt.satzVersuch(E),'Schwarz hofft auf eine Falle: Matt auf c1 nach Bc3.');
 E.versuch.titel='Gibt es nicht';assert.match(fe(E),/Falle, die nicht in matts steht/);
 assert.equal(Vt.satzMatt(englund().matts[0],'w'),'Das Mattbild von Schwarz: Matt auf c1 nach Bc3.');
 assert.equal(Vt.satzMatt({titel:'X',seite:'w',art:'matt'},'w'),'Dein Mattbild: X.');assert.equal(Vt.satzMatt({titel:'X',seite:'w',art:'falle'},'w'),'Deine Falle: X.')});

test('VT.1 Versuch: der genannte Stein gehört dem Lernenden und eine Antwort greift ihn an',()=>{
 assert.equal(Vt.satzVersuch(englund()),'Schwarz will den Bauern auf e5 zurückgewinnen.');
 const E=englund();E.versuch={t:'angriff',z:'a2'};assert.match(Vt.pruefe(E,KEY,Q).join(),/keine Antwort greift a2 an/);
 E.versuch={t:'angriff',z:'f2'};assert.deepEqual(Vt.pruefe(E,KEY,Q),[],'…Lc5 greift f2 an');
 E.versuch={t:'zurueck',z:'e7'};assert.match(Vt.pruefe(E,KEY,Q).join(),/kein eigener Stein/)});

test('VT.1 Keine Person: feste Sätze und Daten; der Name der Eröffnung selbst ist ausgenommen',()=>{
 for(const t of Object.values(Vt.FEST)){assert.doesNotMatch(t,NAMEN,t);assert.doesNotMatch(t,PERSON,t)}
 const E=englund();E.matts[0].titel='Wie bei Morphy';assert.match(Vt.pruefe(E,KEY,Q).join(),/nennt eine Person/);
 const C={zuege:'e4 c6 d4 d5 e5 Bf5 Nf3',seite:'b',name:{eroeffnung:'Caro-Kann',variante:'Vorstoßvariante'}};
 assert.equal(Vt.satzName(C.name),'Das ist Caro-Kann, Vorstoßvariante.');assert.doesNotMatch(Vt.pruefe(C,null,{person:[NAMEN,PERSON]}).join(),/Person/)});

test('VT.1 Abfragen und Sätze: Eintrag je Stellung, je Lektion und Folge; Texte für die Stimme mit de()',()=>{
 const d=D();assert.equal(Vt.eintrag(d,S0).zuege,WEG);assert.equal(Vt.eintrag(d,new Chess().fen()),null);
 assert.deepEqual(Vt.fuer(d,{lektion:'englund'}).map(([k])=>k),[KEY]);assert.deepEqual(Vt.fuer(d,{folge:'zeig-london-autopilot'}).map(([k])=>k),[KEY]);
 assert.deepEqual(Vt.fuer(d,{lektion:'caro-main'}),[]);
 const S=Vt.saetze(englund()),arten=new Set(S.map(x=>x.art));
 for(const a of ['name','versuch','beleg','anteil','frage','antwort','grund','schritt','ergebnis','matt'])assert.ok(arten.has(a),a);
 for(const x of S){assert.doesNotMatch(x.t,/\{\w+\}/,x.t);if(x.fen&&x.zug)assert.ok(new Chess(x.fen).moves().includes(x.zug),x.zug)}
 assert.ok(S.filter(x=>x.stumm).every(x=>x.art=='beleg'));
 const T=Vt.texte(d);assert.ok(T.includes('Deine Antwort: Sf3.'));assert.ok(T.includes('Sf3 deckt den Bauern auf e5 und entwickelt eine Figur.'));
 assert.ok(!T.some(t=>/Partien auf dieser Spielstärke/.test(t)),'Zahlen bleiben stumm');assert.ok(T.every(t=>t==de(t)))});

test('VT.2 Anteil ab 95 %: „Fast immer“ statt einer Zahl, auch bei einer nicht besten Antwort',()=>{
 assert.equal(Vt.anteilText(0.96),null);
 assert.equal(Vt.satzAnteil({zug:'Nxe4',anteil:0.96},'b'),'Fast immer spielt Weiß: Nxe4.');
 assert.equal(Vt.satzAnteil({zug:'Nxe4',anteil:0.96,beste:true},'b'),'Fast immer spielt Weiß: Nxe4.');
 assert.equal(Vt.satzAnteil({zug:'Nc6',anteil:0.949},'w'),'In neun von zehn Partien spielt Schwarz: Nc6.')});

// VT.3: Namen zeigen. Die App fragt nach jedem Zug nameNeu mit der Stellung; die Karte entsteht aus vertiefung.json, openings.json
// und human.json.
const nach=w=>{const c=new Chess();let m=null;for(const z of w.split(' ').filter(Boolean))m=c.move(z);return{fen:c.fen(),last:m}};
// VT.8 f: Innerhalb eines Eintrags bleibt der Name, den der Zugweg ergibt; eine Zugumstellung in eine andere Eröffnung zählt nicht.
test('VT.8 f Name im Eintrag: Pflichtfall Englund, keine Zugumstellung in die Nimzowitsch-Verteidigung',()=>{const O=Q.openings,B='d4 e5 dxe5';
 assert.deepEqual(Vt.nameImEintrag(O,B,'d4 e5 dxe5 Nc6 Bf4'),{eco:'A40',eroeffnung:'Englund-Gambit'});
 assert.deepEqual(Vt.nameImEintrag(O,B,'d4 e5 dxe5 f6'),{eco:'A40',eroeffnung:'Englund-Gambit',variante:'Soller Gambit'},'dieselbe Eröffnung tiefer: ja');
 assert.equal(Vt.nameVon(O,'d4 e5 dxe5 f6 e4 Nc6').eroeffnung,'Nimzowitsch-Verteidigung','ohne Bindung springt der Name');
 assert.deepEqual(Vt.nameImEintrag(O,B,'d4 e5 dxe5 f6 e4 Nc6'),{eco:'A40',eroeffnung:'Englund-Gambit',variante:'Soller Gambit'});
 assert.deepEqual(Vt.nameImEintrag(O,B,'d4 e5 dxe5 Nc6 e4'),{eco:'A40',eroeffnung:'Englund-Gambit'},'Bielefelder/Keres-Stellungen nicht');
 assert.deepEqual(Vt.nameImEintrag(O,B,B),{eco:'A40',eroeffnung:'Englund-Gambit'},'am Weg selbst wie nameVon');
 assert.equal(Vt.nameImEintrag(O,B,'d4 d5 Bf4'),null,'Weg beginnt nicht mit dem Eintrag');
 assert.equal(Vt.nameImEintrag(O,B,'d4 e5 dxe5 Ke7 Ke2'),null,'Weg nicht spielbar');
 assert.equal(Vt.nameImEintrag({},B,B),null)});
test('VT.8 f Name im Eintrag: jede Linie jedes Eintrags in vertiefung.json behält die Eröffnung des Eintrags',()=>{const O=Q.openings,D=json('vertiefung.json');let n=0,roh=0;
 for(const E of Object.values(D.e)){if(!E.name)continue;const L=[],pfad=new Map;
  const weg=(ab,zz)=>{const z=[...ab,...zz];L.push(z);const c=new Chess;for(const [i,x] of z.entries()){try{c.move(x)}catch{break}if(!pfad.has(Vt.epd(c.fen())))pfad.set(Vt.epd(c.fen()),z.slice(0,i+1))}};
  const b=E.zuege.split(' '),sp=s=>s?s.split(' '):[];
  for(const a of E.antworten||[])weg(b,[a.zug,a.antwort,...sp(a.folge)].filter(Boolean));
  if(E.verwertung)weg(b,E.verwertung.schritte.map(s=>s.zug));
  for(const M of E.matts||[])weg(b,[...sp(M.ab),...sp(M.folge)]);
  for(const [k,v] of Object.entries(E.moegl||{})){const p=pfad.get(k);if(p)for(const [s,,f] of v.z)L.push([...p,s,...sp(f)])}
  for(const z of L){for(let i=b.length;i<=z.length;i++){const w=z.slice(0,i).join(' '),N=Vt.nameImEintrag(O,E.zuege,w);if(!N)continue;n++;
   assert.equal(N.eroeffnung,E.name.eroeffnung,w);if(Vt.nameVon(O,w)?.eroeffnung!=E.name.eroeffnung)roh++}}}
 assert.ok(n>100,'genug Stellungen geprüft: '+n);assert.ok(roh>0,'ohne Bindung gäbe es Sprünge (sonst prüft der Test nichts)')});
test('VT.8 f Namenszeile in app.js steht im Lauf von „Mehr wissen“ still (sonst „Hammer Gambit“ nach f6 e4 Sc6 in „Was Schwarz versuchen kann“)',()=>{
 assert.match(fs.readFileSync(new URL('../app.js',import.meta.url),'utf8'),/if\(VTL\)return;const N=Vt\.nameNeu\(/)});
test('VT.3 Namen: beim ersten Erreichen, nie zweimal hintereinander, nur an der benannten Stellung selbst',()=>{
 const O=Q.openings,schon=new Set,sag=w=>{const N=Vt.nameNeu(O,nach(w).fen,schon);if(!N)return null;schon.add(Vt.nameText(N));return Vt.satzName(N)};
 assert.equal(sag('d4'),'Das ist das Damenbauernspiel.');
 assert.equal(sag('d4 e5'),'Das ist das Englund-Gambit.');
 assert.equal(sag('d4 e5 dxe5'),null,'openings.json hat dort keinen Schlüssel: kein Name');
 assert.equal(sag('d4 e5'),null,'derselbe Lauf: kein zweites Mal');
 assert.equal(Vt.nameNeu(O,nach('d4 d5').fen,'Damenbauernspiel'),null,'gleicher Name wie zuletzt: nicht noch einmal');
 assert.deepEqual(Vt.nameNeu(O,nach('d4 d5').fen,'Englund-Gambit'),{eco:'D00',eroeffnung:'Damenbauernspiel'});
 assert.equal(Vt.satzName(Vt.nameNeu(O,nach('d4 d5 Bf4').fen,'Damenbauernspiel')),'Das ist das Damenbauernspiel, beschleunigtes London-System.');
 assert.equal(Vt.nameNeu(O,new Chess().fen()),null);assert.equal(Vt.nameNeu(null,nach('d4').fen),null);
 assert.deepEqual(Vt.nameVon(O,'d4 e5 dxe5'),{eco:'A40',eroeffnung:'Englund-Gambit',ply:2},'nameVon bleibt beim Namen des Wegs')});

test('VT.3 Karte: was es ist, wie oft, was der Gegner will, wie es steht – jede Angabe aus den Dateien',()=>{
 const VJ=json('vertiefung.json'),{fen,last}=nach('d4 e5'),k=Vt.karte(VJ,Q.openings,Q.human,fen,{last,seite:'w'});
 assert.equal(k.name,'Das ist das Englund-Gambit.');assert.equal(k.titel,'Englund-Gambit');
 const z=Object.fromEntries(k.zeilen.map(x=>[x.art,x]));
 assert.equal(z.zug.t,'Es entsteht durch den Zug von Schwarz: e5.');
 const h=Q.human[Vt.epd(last.before)][1].find(x=>x[0]=='e5');assert.equal(z.anteil.t,Vt.anteilText(h[1])+' spielt Schwarz: e5.');
 assert.equal(z.oft.t,`Auf dieser Spielstärke kam die Stellung in ${Q.human[Vt.epd(fen)][0].toLocaleString('de-DE')} Partien vor.`);assert.ok(z.oft.stumm);
 assert.equal(z.versuch.t,'Schwarz will den Bauern auf e5 zurückgewinnen.');
 const E=VJ.e[KEY];assert.equal(z.lage.t,Vt.satzLage(E.antworten.find(a=>a.beste).cp));
 assert.deepEqual(Vt.eintragZu(VJ,fen,'w')?.[0],KEY);assert.deepEqual(Vt.eintragZu(VJ,S0,'w')?.[0],KEY,'auch an der Stellung selbst');
 const s=Vt.karte(VJ,Q.openings,Q.human,fen,{last,seite:'b'});assert.ok(!s.zeilen.some(x=>['versuch','lage'].includes(x.art)),'andere Seite: kein „du“-Satz');
 const o=Vt.karte(null,Q.openings,{},fen);assert.deepEqual(o.zeilen,[],'ohne Daten und ohne Zug: nur der Name');
 assert.equal(Vt.karte(VJ,Q.openings,Q.human,S0,{seite:'w'}),null,'keine benannte Stellung: keine Karte');
 const c=nach('e4 c6 d4 d5 e5'),kc=Vt.karte(VJ,Q.openings,Q.human,c.fen,{last:c.last,seite:'b'});
 assert.equal(kc.name,'Das ist Caro-Kann, Vorstoßvariante.');assert.ok(kc.zeilen.some(x=>x.art=='lage'),'Caro-Kann: Eintrag einen eigenen Zug weiter');
 for(const x of [...k.zeilen,...kc.zeilen])assert.doesNotMatch(x.t,/\{\w+\}/)});

test('VT.3 Stimme: Namenssätze der Stellungen aus Lektionen, ohne Wiederholung',()=>{
 const L=LESSONS.find(l=>l.id=='englund'),F=Vt.lektionFens(L);
 assert.ok(F.includes(nach('d4 e5').fen));
 const T=Vt.namenTexte(Q.openings,F);assert.ok(T.includes('Das ist das Englund-Gambit.'));assert.equal(new Set(T).size,T.length);
 const alle=Vt.namenTexte(Q.openings,LESSONS.flatMap(Vt.lektionFens));assert.ok(alle.length>T.length);
 for(const t of alle)assert.doesNotMatch(t,/\{\w+\}/)});

// VT.8 (b): Kein Satz sagt nur, dass ein Zug still ist. Er nennt, was der Zug freigibt, angreift, rettet, vorbereitet (mit dem
// nächsten eigenen Zug der Folge) oder dem Gegner nimmt; gibt das Brett nichts her, entfällt der Satz.
import * as Wl from '../widerlegung.js';import * as Vl from '../vertiefung-lauf.js';
const zg=(weg,fen)=>{const c=new Chess(fen);weg.split(' ').forEach(m=>c.move(m));return c.fen()};
test('VT.8 (b) stille Züge: der Zweck statt „ist ein stiller Zug“',()=>{
 // Pflichtfälle aus dem Englund-Gambit (vertiefung.json): e4 nach ...f6, ...d5, ...f6 mit g5 danach, Bg3 nach ...g5
 assert.equal(Vt.satzZug(zg('f6',S0),'e4'),'e4 gibt den Läufer auf f1 frei.');
 const v=zg('Nc6 Nf3',S0);assert.equal(Vt.satzZug(v,'d5'),'d5 gibt den Läufer auf c8 frei.');
 const f=zg('d5 Bf4',v);assert.equal(Vt.satzZug(f,'f6',null,'g5'),'f6 greift den Bauern auf e5 an und bereitet g5 vor.');
 assert.equal(Vt.satzZug(f,'f6'),'f6 greift den Bauern auf e5 an und nimmt dem Springer auf f3 das Feld g5.','ohne nächsten Zug kein „bereitet vor“');
 const g=zg('f6 Nc3 g5',f);assert.equal(Vt.satzZug(g,'Bg3'),'Bg3 bringt den Läufer von f4 in Sicherheit.');
 // Londoner System: c4 greift d5 an; Caro-Kann: a6 nimmt dem Springer auf d4 das Feld b5
 const L=Vt.start({zuege:'d4 d5 Bf4 Nf6 e3 e6 Nf3 Nc6'});assert.match(Vt.satzZug(L,'c4'),/^c4 greift den Bauern auf d5 an/);
 const C=Vt.start({zuege:'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 cxd4 Nxd4 Ne7 c4 Nbc6 Qa4'});
 assert.equal(Vt.satzZug(C,'a6'),'a6 nimmt dem Springer auf d4 das Feld b5.');
 // c5 greift d4 an; „bereitet cxd4 vor“ wäre doppelt
 const C2=Vt.start({zuege:'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2'});assert.equal(Vt.satzZug(C2,'c5',null,'cxd4'),'c5 greift den Bauern auf d4 an.');
 // Jeder Baustein des Zwecks hält der Prüfung am Brett stand; höchstens ZWECK_MAX
 for(const [fen,z,w] of [[zg('f6',S0),'e4'],[f,'f6','g5'],[g,'Bg3'],[C,'a6'],[L,'c4']]){const B=Vt.zweck(fen,z,w);
  assert.ok(B.length>=1&&B.length<=Vt.ZWECK_MAX);for(const b of B)assert.ok(Vt.pruefeBaustein(fen,z,b),z+' '+JSON.stringify(b))}
 // Gegenproben: falsche Bausteine stimmen nicht
 assert.ok(!Vt.pruefeBaustein(zg('f6',S0),'e4',{t:'frei',f:'c1'}));assert.ok(!Vt.pruefeBaustein(f,'f6',{t:'zielt',z:'f4'}));
 assert.ok(!Vt.pruefeBaustein(C,'a6',{t:'nimmt',f:'a4',z:'a5'}));assert.ok(!Vt.pruefeBaustein(C,'Nf5',{t:'nimmt',f:'d4',z:'b5'}),'nur Bauern nehmen Felder');
 // Nichts zu sagen: 1.h3 gibt nichts frei, greift nichts an, nimmt nichts -> kein Satz
 const G=new Chess().fen();assert.deepEqual(Vt.bausteine(G,'h3'),[]);assert.equal(Vt.satzZug(G,'h3'),null);
 // Schon begründete Züge behalten ihren Grund (der Zweck ist nur Rückfall)
 assert.deepEqual(Vt.bausteine(zg('Nc6',S0),'Nf3','Qe7'),[{t:'deckt',z:'e5'},{t:'entwickelt'}])});

test('VT.8 (b) Pilot: kein Satz und keine Folge sagt „stiller Zug“, entfallene Sätze lassen den Zug stehen',()=>{
 const P=JSON.parse(fs.readFileSync(new URL('../vertiefung.json',import.meta.url)));let n=0;
 for(const E of Object.values(P.e)){const S=Vt.saetze(E);n+=S.filter(x=>x.art=='grund'||x.art=='schritt').length;
  for(const x of S)assert.ok(!x.t.includes(Wl.FEST.still),x.t);
  for(const F of [Vl.folgeVersuch(E),Vl.folgeVerwertung(E),Vl.folgeMatts(E)].filter(Boolean))assert.ok(!JSON.stringify(F).includes(Wl.FEST.still),E.zuege)}
 assert.ok(n>=60,'Sätze zu Gründen und Schritten: '+n);
 for(const t of Vt.texte(P))assert.ok(!t.includes(Wl.FEST.still),t);
 // Ein Schritt ohne Zweck: kein Satz in saetze, in der Folge steht der Zug mit leerem Text
 const E=englund();E.verwertung={schritte:'Nc6 h3'.split(' ').map(zug=>({zug}))};
 assert.ok(!Vt.saetze(E).some(x=>x.art=='schritt'&&x.zug=='h3'));assert.deepEqual(Vl.folgeVerwertung(E).teile[0].z[1],['h3',''])});

// VT.8 (c): zweite Ebene aus dem Vorrat der Spur vr (vorrat/<system>.json)
const VR={};const vorrat=id=>VR[id]??=json('vorrat/'+id+'.json');
const zn=(fen,...z)=>{const c=new Chess(fen);for(const m of z)c.move(m);return c.fen()};
test('VT.8 c: jeder Eintrag findet sein Paket des Vorrats, und das Paket kennt die Startstellung',()=>{
 for(const E of Object.values(json('vertiefung.json').e)){const id=Vt.vorratVon(E);assert.ok(id,E.zuege);assert.equal(vorrat(id).seite,E.seite);
  assert.ok(vorrat(id).k[Vt.epd(Vt.start(E))],E.zuege+': Startstellung im Paket '+id)}
 assert.equal(Vt.vorratVon({seite:'b',zuege:'d4 d5 c4 c6'}),'slaw');assert.equal(Vt.vorratVon({seite:'w',zuege:'e4 e5 Nf3 Nc6 Bc4'}),'ital');
 assert.equal(Vt.vorratVon({seite:'w',zuege:'e4 c5'}),null);assert.equal(Vt.vorratVon({seite:'b',zuege:'d4 e5'}),null)});
test('VT.8 c Englund 2...Sc6 3.Sf3: die drei häufigsten Züge von Schwarz und die beste Verteidigung, je mit eigener Antwort aus dem Vorrat',()=>{
 const P=vorrat('london'),fen=zn(S0,'Nc6','Nf3'),L=Vt.ebene(P,fen,'w');
 assert.deepEqual(L.zweige.map(z=>z.zug),['Qe7','d6','Bc5','d5']);assert.deepEqual(L.zweige.map(z=>z.antwort),['Bf4','Bg5','Bf4','Bf4']);
 assert.deepEqual(L.zweige.map(z=>!!z.beste),[false,false,false,true]);assert.equal(L.ende,null);assert.equal(L.cp,P.k[Vt.epd(fen)].e[0]);
 for(const z of L.zweige){assert.equal(z.fen,zn(fen,z.zug,z.antwort));assert.equal(z.cp,P.k[Vt.epd(z.fen)].e[0]);
  assert.ok(z.beste||z.anteil>=Vt.K.ANTEIL_MIN,z.zug);assert.ok(!z.grund||z.grund.startsWith(z.antwort+' '),z.grund);assert.ok(!/still/.test(z.grund||''))}
 assert.match(L.zweige[1].grund,/^Bg5 greift die Dame auf d8 an/);
 // Der Vorrat kennt die Stellung nach der eigenen Antwort nicht (anderer Zug als im Repertoire) oder die Seite passt nicht: null
 assert.equal(Vt.ebene(P,zn(S0,'Bc5','Nc3'),'w'),null);assert.equal(Vt.ebene(P,fen,'b'),null);assert.equal(Vt.ebene(P,zn(S0,'Nc6'),'w'),null)});
test('VT.8 c: tiefer bis Zug 10 oder bis der Vorteil greifbar ist, nie darüber hinaus',()=>{
 const P=vorrat('london');let n=0,ende=0;
 const lauf=(fen,d)=>{const L=Vt.ebene(P,fen,'w');if(!L)return;for(const z of L.zweige){n++;const nr=+z.fen.split(' ')[5];assert.ok(nr<=Vt.K.EBENE_BIS_ZUG,z.fen);
  if(nr>=Vt.K.EBENE_BIS_ZUG)assert.ok(z.ende,z.fen+': Zug 10 ist Schluss');if(z.ende){ende++;continue}if(d<2)lauf(z.fen,d+1)}};
 lauf(zn(S0,'Nc6','Nf3'),0);assert.ok(n>20,n+' Zweige');
 // immer weiter: Es gibt einen Weg bis Zug 10, und dort ist Schluss. Kein fester Weg: Beim Kürzen des Pakets endet ein Zweig auch
 // vorher (die Stellung nach dem Gegnerzug fehlt, ebene gibt null; der Ablauf bietet dann nur „Weiter“)
 const bisZehn=(fen,i=0)=>{if(i>20)return null;for(const z of Vt.ebene(P,fen,'w')?.zweige||[]){if(z.ende){if(z.ende=='zug')return z;continue}const y=bisZehn(z.fen,i+1);if(y)return y}return null};
 const z=bisZehn(zn(S0,'Nc6','Nf3'));assert.ok(z,'kein Weg bis Zug 10');assert.equal(+z.fen.split(' ')[5],Vt.K.EBENE_BIS_ZUG);
 // greifbar: Matt; ab GEWONNEN_CP; Figur mehr ab KLAR_CP, aber nicht, wenn der Gegner gleich zurückschlägt
 assert.equal(Vt.greifbar('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',null,'b'),true);
 const ein='rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1';
 assert.equal(Vt.greifbar(ein,Vt.K.GEWONNEN_CP,'w'),true);assert.equal(Vt.greifbar(ein,Vt.K.KLAR_CP,'w'),true);assert.equal(Vt.greifbar(ein,Vt.K.KLAR_CP-1,'w'),false);
 assert.equal(Vt.greifbar(S0,Vt.K.KLAR_CP,'w'),false);const haengt='rnbqkb1r/ppp1pppp/8/3p4/4N3/8/PPPPPPPP/R1BQKBNR b KQkq - 0 1';assert.equal(Vt.greifbar(haengt,Vt.K.KLAR_CP,'w'),true);assert.equal(Vt.greifbar(haengt,Vt.K.KLAR_CP,'w','dxe4'),false)});
test('VT.8 c: Caro-Kann (Schwarz) hat an jeder Antwort eine zweite Ebene; Zahl im Statusbericht',()=>{let mit=0,alle=0;
 for(const E of Object.values(json('vertiefung.json').e)){const P=vorrat(Vt.vorratVon(E)),W=Vt.daten(E);
  for(const a of W.antworten){alle++;const L=Vt.ebene(P,zn(W.start,a.zug,a.antwort),E.seite);if(L)mit++;else assert.notEqual(E.seite,'b',a.zug)}}
 assert.ok(mit==20&&alle==20,'vt-q1: mit dem Repertoirezug als Antwort überall: '+mit+' von '+alle)});

test('vt-q1: Repertoirezug des Vorrats nur bis „spielbar“; stärkerer Zug in Worten, geprüft gegen Brett und Schwelle',()=>{
 const f1=zg('Bc5',S0),k=Vt.epd(f1),P=z=>({seite:'w',k:{[k]:{e:[150,20],z}}});
 assert.equal(Vt.repertoire(P([{m:'Nc3',k:'b',d:0},{m:'Nf3',k:'s',d:33,rep:1}]),f1).m,'Nf3');
 assert.equal(Vt.repertoire(P([{m:'Nc3',k:'b',d:0},{m:'Nf3',k:'u',d:80,rep:1}]),f1),null,'ungenau: dann der beste Zug');
 assert.equal(Vt.repertoire(P([{m:'Nc3',k:'b',d:0}]),f1),null);assert.equal(Vt.repertoire({seite:'b',k:P([]).k},f1),null,'nicht die eigene Stellung');
 const a={zug:'Bc5',antwort:'Nf3',rep:1,folge:'',staerker:{zug:'Nc3',d:30,b:[{t:'entwickelt'}]}};
 assert.equal(Vt.satzStaerker(f1,a),'Noch etwas stärker: Nc3, um drei Zehntel Bauern.');
 assert.equal(de(Vt.staerkerZeile(f1,a)),'Noch etwas stärker: Sc3, um drei Zehntel Bauern. Sc3 entwickelt eine Figur.');
 assert.equal(Vt.satzStaerker(f1,{...a,staerker:{zug:'Nc3',d:11}}),'Noch etwas stärker: Nc3, um ein Zehntel Bauern.');
 assert.equal(Vt.satzStaerker(f1,{...a,staerker:null}),null);
 const E=englund(),i=E.antworten.findIndex(x=>x.zug=='Bc5'),mit=x=>{const e=englund();e.antworten[i]={...e.antworten[i],...x};return Vt.pruefe(e,KEY,Q)};
 if(i>=0){assert.deepEqual(mit({antwort:'Nf3',b:undefined,folge:'',rep:1,staerker:{zug:'Nc3',d:30}}),[]);
  assert.ok(mit({antwort:'Nf3',b:undefined,folge:'',staerker:{zug:'Nc3',d:30}}).some(t=>/ohne Repertoirezug/.test(t)));
  assert.ok(mit({antwort:'Nf3',b:undefined,folge:'',rep:1,staerker:{zug:'Nc3',d:8}}).some(t=>/unter der Schwelle/.test(t)));
  assert.ok(mit({antwort:'Nf3',b:undefined,folge:'',rep:1,staerker:{zug:'Nf3',d:30}}).some(t=>/nicht legal/.test(t)))}
 assert.ok(i>=0,'Englund-Attrappe hat 2...Lc5')});

// VT.8 (d): häufige Fehler des Gegners neben der besten Verteidigung (Vorrat)
import * as Vr from '../vorrat.js';
test('VT.8 d: häufige Fehler des Gegners aus dem Vorrat, je mit Weg, eigener Antwort des Baums und Folge bis zum Gewinn auf dem Brett',()=>{
 const D=json('vertiefung.json'),zahl={};
 for(const E of Object.values(D.e)){const P=vorrat(Vt.vorratVon(E)),s0=Vt.start(E),L=Vt.fehler(P,E);zahl[E.zuege]=L.length;
  assert.ok(L.length<=Vt.K.FEHLER_MAX,E.zuege+': '+L.length);
  for(const [i,f] of L.entries()){const w=E.zuege+' | '+f.ab.join(' ')+' '+f.zug;
   if(i)assert.ok(L[i-1].gewicht>=f.gewicht,'häufigste zuerst');assert.ok(f.gewicht>=Vt.K.FEHLER_MIN,w);
   // Weg: Gegnerzüge mit Anteil im Vorrat, eigene Züge die des Baums; das Gewicht ist das Produkt der Anteile
   let fen=s0,g=1;for(const z of f.ab){const S=Vr.stellung(P,fen);if(S.eigen)assert.equal(z,Vr.folgezug(P,fen).m,w);
    else{const x=S.z.find(y=>y.m==z);assert.ok(x.a>=Vt.K.ANTEIL_MIN&&!'uf'.includes(x.k),w);g*=x.a}fen=zn(fen,z)}
   assert.equal(fen,f.fen);const x=Vr.stellung(P,fen).z.find(y=>y.m==f.zug);assert.ok('uf'.includes(x.k)&&x.k==f.k&&x.a==f.anteil&&x.a>=Vt.K.ANTEIL_MIN,w);
   assert.ok(Math.abs(g*x.a-f.gewicht)<1e-12,w);
   if(!f.ab.length)assert.ok(!E.antworten.some(a=>a.zug==f.zug),'Fehler im ersten Zug zeigt schon „Was … versuchen kann“');
   // Folge: eigene Antwort = Zug des Baums (Repertoire), spielbar, endet nach einem eigenen Zug, höchstens VERWERTUNG_MAX
   // (aus E.fehler, sf:1: kennt der Vorrat die Stellung nach dem Fehler nicht, beginnt die Folge mit der Folge des Zugs im Vorrat)
   const f1=zn(fen,f.zug);assert.equal(f.folge[0],Vr.folgezug(P,f1)?.m??Vr.folge(x.f)[0],w);assert.equal(f.folge.length%2,1,w);assert.ok(f.folge.length<=Vt.K.FEHLER_FOLGE_MAX);
   if(f.sf)assert.ok(E.fehler.some(y=>y.ab==f.ab.join(' ')&&y.zug==f.zug&&y.folge==f.folge.join(' ')&&y.cp==f.cp),w);
   assert.equal(zn(f1,...f.folge),f.ende);assert.deepEqual(f.ergebnis,Vt.ergebnis(f.ende,E.seite,fen));
   if(f.greifbar)assert.ok(Vt.greifbar(f.ende,f.cp,E.seite,null),w);
   // Gewinn auf dem Brett gegenüber der Stellung vor dem Fehler, an einer ruhigen Stelle (kein Zurückschlagen offen)
   assert.ok(f.gewinn>0||f.ergebnis.matt==E.seite,w+': kein Gewinn');assert.equal(f.gewinn,f.ergebnis.n-Vt.ergebnis(fen,E.seite).n);
   assert.ok(Number.isFinite(f.cp)&&Vt.wortVon(f.cp),w+': Lage aus Sicht des Lernenden');assert.ok(!f.grund||f.grund.startsWith(f.folge[0]+' ')&&!/still/.test(f.grund),f.grund)}}
 // Stand im Statusbericht: Englund und beide London-Einträge haben Fehler (die Zahl hängt an der Rechenstufe des Pakets, nicht fest);
 // Caro-Kann keiner (Satz fehlerKeine im Ablauf)
 assert.deepEqual(Object.keys(zahl).sort(),['d4 d5 Bf4 Nf6 e3 e6 Nf3','d4 d5 Bf4 c5 e3','d4 e5 dxe5','e4 c6 d4 d5 e5 Bf5']);
 for(const k of ['d4 e5 dxe5','d4 d5 Bf4 c5 e3','d4 d5 Bf4 Nf6 e3 e6 Nf3'])assert.ok(zahl[k]>=1,k+': '+zahl[k]);assert.equal(zahl['e4 c6 d4 d5 e5 Bf5'],0);
 // Englund 2...Lc5 3.Sf3 Lxf2+ 4.Kxf2: ein Läufer mehr, greifbar; Eröffnungsungenauigkeiten ohne Gewinn (Dxb2 nach De7) fehlen
 const P=vorrat('london'),E=Object.values(D.e).find(e=>e.zuege=='d4 e5 dxe5'),L=Vt.fehler(P,E),F=L.find(f=>f.zug=='Bxf2+');
 assert.deepEqual([F.ab.join(' '),F.zug,F.k,F.folge.join(' '),F.greifbar,F.gewinn],['Bc5 Nf3','Bxf2+','f','Kxf2',true,2],'Läufer gegen Bauern');
 assert.equal(F.ergebnis.satz,'Am Ende hast du einen Läufer mehr.');assert.ok(!L.some(f=>f.zug=='Qxb2'));
 assert.equal(Vt.satzFehler(F,'w'),'In sechs von hundert Partien spielt Schwarz: Bxf2+. Bxf2+ ist ein Fehler.');
 assert.equal(Vt.satzFehler({zug:'Qxb2',anteil:0.99,k:'u'},'w'),'Fast immer spielt Schwarz: Qxb2. Qxb2 ist ungenau.');
 // Englund 4...Sxe5: Der Baum des Vorrats endet nach 5.Sxe5 (fxe5 offen); Stockfish rechnet weiter bis zum Turm (E.fehler). Die
 // Stellung kommt über zwei Wege vor (2...Sc6 und 2...f6), gezeigt wird nur der häufigere
 const N=L.filter(f=>f.zug=='Nxe5');assert.equal(N.length,1);
 assert.deepEqual([N[0].ab.join(' '),N[0].folge.join(' '),N[0].sf,N[0].gewinn,N[0].greifbar],['f6 Nf3 Nc6 e4','Nxe5 fxe5 Qh5+ g6 Qxe5+ Qe7 Qxh8',1,5,true]);
 assert.equal(N[0].ergebnis.satz,'Am Ende hast du einen Turm und einen Bauern mehr.','der Bauer aus dem Gambit zählt mit');
 // ohne E.fehler fehlt der Fehler und steht in offen (das rechnet das Werkzeug); der Vorrat bleibt erste Quelle
 const offen=[],ohne=Vt.fehler(P,{...E,fehler:undefined},{offen});assert.ok(!ohne.some(f=>f.zug=='Nxe5'));
 assert.deepEqual(offen.filter(o=>o.k=='f').map(o=>o.ab.join(' ')+' '+o.zug).sort(),['Nc6 Nf3 f6 e4 Nxe5','f6 Nf3 Nc6 e4 Nxe5']);
 assert.ok(!Vt.fehler(P,E).some(f=>f.sf&&f.zug!='Nxe5'),'Fehler mit Gewinn im Vorrat kommen aus dem Vorrat');
 // London 2...c5 3.e3 Sc6 4.Sf3 Db6: ein Bauer mehr am Ende einer langen Folge, ganz aus dem Vorrat (Weg der Folge hängt an der Rechenstufe)
 const C=Object.values(D.e).find(e=>e.zuege=='d4 d5 Bf4 c5 e3'),[B]=Vt.fehler(P,C);
 assert.deepEqual([B.ab.join(' '),B.zug,B.sf],['Nc6 Nf3','Qb6',undefined]);assert.ok(B.gewinn>=1&&B.folge.length>=9,B.folge.join(' '));
 // pruefe: falsche Einträge in E.fehler fallen auf
 const S=E.fehler[0],mit=x=>Vt.pruefe({...E,fehler:[{...S,...x}]},null,{vorrat:P});assert.deepEqual(mit({}),[]);
 assert.ok(mit({zug:'Nxd4'}).some(t=>/nicht legal/.test(t)));assert.ok(mit({folge:'Nxe5 fxe5'}).some(t=>/endet nicht mit dem eigenen Zug/.test(t)));
 assert.ok(mit({folge:'Nxe5',gegen:'fxe5'}).some(t=>/ruhigen Stelle/.test(t)));assert.ok(mit({folge:'Nd4',gegen:'d6'}).some(t=>/ohne Gewinn|wie der Vorrat/.test(t)));
 assert.ok(mit({cp:null}).some(t=>/ohne Bewertung/.test(t)));
 // ohne Paket, falsche Seite: nichts
 assert.deepEqual(Vt.fehler(null,E),[]);assert.deepEqual(Vt.fehler({...P,seite:'b'},E),[])});
test('VT.8 d: Ende der Folge, sobald der Vorteil greifbar ist; Fehler unter FEHLER_MIN und Gewinne, die der Gegner gleich zurückholt, fehlen',()=>{
 // Attrappe: 2...Sc6 3.Lc4 Dg5?? 4.Sxg5 – die Folge endet nach dem Gewinn der Dame, nicht erst nach Sf6 d3
 const E={zuege:'e4 e5 Nf3',seite:'w',antworten:[]},s0=Vt.start(E),a1=zn(s0,'Nc6'),a2=zn(a1,'Bc4');
 const P={seite:'w',k:{[Vt.epd(s0)]:{e:[40,20],z:[{m:'Nc6',k:'b',d:0,a:0.5}]},[Vt.epd(a1)]:{e:[40,20],z:[{m:'Bc4',k:'b',d:0,rep:1}]},
  [Vt.epd(a2)]:{e:[40,20],z:[{m:'Qg5',k:'f',d:900,a:0.1,f:'Nxg5 Nf6 d3'},{m:'Qh4',k:'f',d:300,a:0.009,f:'Nxh4'},{m:'Nd4',k:'u',d:60,a:0.2,f:'Nxd4'}]}}};
 // Dh4 kommt nur in 0,45 % der Partien vor; nach Sd4 Sxd4 schlägt Schwarz exd4 zurück: kein Gewinn, kein Eintrag
 const L=Vt.fehler(P,E);assert.equal(L.length,1,L.map(f=>f.zug).join());
 assert.deepEqual([L[0].ab.join(' '),L[0].zug,L[0].k,L[0].folge.join(' ')],['Nc6 Bc4','Qg5','f','Nxg5']);
 assert.ok(Math.abs(L[0].gewicht-0.05)<1e-12);assert.equal(L[0].cp,940,'Wert vor dem Fehler plus Abstand');assert.equal(L[0].greifbar,true);
 assert.equal(L[0].ergebnis.satz,'Am Ende hast du eine Dame mehr.')});

// VT.9: Eröffnungsnamen in richtigem Deutsch – über alle Namen, die die App ansagen kann (dieselben Stellungen wie tools/stimme.mjs)
test('VT.9 Namen: deutsch, gebeugt, Artikel passt, Ansage kurz, Karte voll',()=>{
 const N=s=>{const m=s.match(/^([A-E]\d\d) ([^:]+?)(?:: (.+))?$/);return{eco:m[1],eroeffnung:m[2],...(m[3]?{variante:m[3]}:{})}};
 for(const [roh,satz,voll] of [['A40 Englund-Gambit','Das ist das Englund-Gambit.','Englund-Gambit'],
  ['D35 Abgelehntes Damengambit: Abtauschvariante','Das ist das abgelehnte Damengambit, Abtauschvariante.','Abgelehntes Damengambit, Abtauschvariante'],
  ['B90 Sizilianisch: Najdorf Variante, English Angriff','Das ist Sizilianisch, Najdorf-Variante.','Sizilianisch, Najdorf-Variante, Englischer Angriff'],
  ['C57 Italienische Partie: Zweispringerspiel, Knight Angriff, normal Variante','Das ist das Zweispringerspiel im Nachzug, Springerangriff.','Zweispringerspiel im Nachzug, Springerangriff, Normalvariante'],
  ['C51 Italienische Partie: Evans-Gambit angenommen','Das ist das angenommene Evans-Gambit.','Angenommenes Evans-Gambit'],
  ['C70 Spanische Partie: Noah\'s Ark Falle','Das ist die Spanische Partie, Noahs Arche.','Spanische Partie, Noahs Arche'],
  ['B13 Caro-Kann: Panov Angriff','Das ist Caro-Kann, Panow-Angriff.','Caro-Kann, Panow-Angriff'],
  ['B20 Sizilianisch: Rare Defenses','Das ist Sizilianisch, seltene Verteidigungen.','Sizilianisch, seltene Verteidigungen'],
  ['C44 Königsbauernspiel: Wayward Queen Angriff','Das ist das Königsbauernspiel, früher Damenausfall.','Königsbauernspiel, früher Damenausfall'],
  ['B32 Sizilianisch: Beschleunigter Drache, modern Variante','Das ist Sizilianisch, beschleunigter Drache.','Sizilianisch, beschleunigter Drache, moderne Variante'],
  ['D02 London-System, mit Le2','Das ist das London-System mit Le2.','London-System mit Le2']]){
  assert.equal(Vt.satzName(N(roh)),satz,roh);assert.equal(Vt.nameVoll(N(roh)),voll,roh)}
 assert.equal(Vt.nameText(N('D35 Abgelehntes Damengambit: Abtauschvariante')),'Abgelehntes Damengambit, Abtauschvariante','Namenszeile groß, ohne Artikel');
 const O=Q.openings,F=[...LESSONS.flatMap(Vt.lektionFens),...FOLGEN.flatMap(f=>bilder(f).map(b=>b.fen))];
 const roh=[...new Set(F.map(f=>O[f.split(' ').slice(0,3).join(' ')]).filter(Boolean))];assert.ok(roh.length>300,'alle ansagbaren Namen: '+roh.length);
 const ENGLISCH=/\b(Variation|Variations|Defen[cs]es?|Attack|Line|Old|Modern|Traditional|Yugoslav|English|French|Italian|Dutch|Knight|Knight's|Queen|Queen's|King's|Bishop|Retreat|Check|Sacrifice|Counterattack|Compromised|Wayward|Fishing|Pole|Three|Rare|Early|Deviations|Development|Central|Center|Double|Hedgehog|Quiet|Positional|Long|Siberian|Valencian|Czech|Carlsbad|Bind|Fried|Liver|Ark|Noah's|Accepted|Declined|Opening|Game|Gambit Accepted|normal|Standard|Trap|Formation Line|Variante Variante)\b/;
 const ADJ=/\b(modern|klassisch|beschleunigt|normal|orthodox|offen|geschlossen|abgelehnt|angenommen|symmetrisch|traditionell|flexibel|neo-?orthodox|neo-?klassisch)\s/i;
 const GEB=/\b(Abgelehnt|Angenommen|Beschleunigt|Klassisch|Offen|Geschlossen|Symmetrisch)e[sr]?\b/;
 const KOPF={der:/(angriff|drache|abtausch|aufbau|ausfall)$/,die:/(variante|verteidigung|partie|eröffnung|linie|falle|formation|leber|arche|varianten|verteidigungen|abweichungen)$/,das:/(gambit|system|spiel|spiel im nachzug)$/};
 for(const r of roh){const n=N(r),s=Vt.satzName(n),v=Vt.nameVoll(n),t=Vt.nameText(n);
  for(const x of [s,v,t]){assert.doesNotMatch(x,ENGLISCH,r+' -> '+x);assert.doesNotMatch(x,ADJ,r+' -> '+x)}
  assert.doesNotMatch(s,/\b(das|die|der) \S+(es|er)\b(?! Gambit| Partie| Verteidigung)/,'nach dem Artikel schwach gebeugt: '+s);
  assert.doesNotMatch(s.replace(/^Das ist /,''),GEB,'groß gebeugtes Adjektiv mit Artikel: '+s);
  const m=s.match(/^Das ist (der|die|das) ([^,.]+)/);if(m)assert.match(m[2].toLowerCase().replace(/ (im nachzug|mit .*)$/,''),KOPF[m[1]],'Artikel passt: '+s);
  assert.ok(s.split(',').length<=2,'Ansage höchstens Eröffnung und eine Variante: '+s);
  assert.ok(v.startsWith(t),'Karte enthält die Namenszeile: '+v)}});

// Namen der nächsten Fassung: über alle Namen in openings.json (Karte, Titel), nicht nur die ansagbaren
test('VT Namen: King’s/Queen’s/Bishop’s, Pawns, Double übersetzt, gebeugte Adjektive ohne Bindestrich, kein v:',()=>{
 const N=s=>{const m=s.match(/^([A-E]\d\d) ([^:]+?)(?:: (.+))?$/);return m&&{eco:m[1],eroeffnung:m[2],...(m[3]?{variante:m[3]}:{})}};
 for(const [roh,satz,voll] of [['A00 Polnische Eröffnung','Das ist die Polnische Eröffnung.','Polnische Eröffnung'],
  ['C40 Lettisches Gambit','Das ist das Lettische Gambit.','Lettisches Gambit'],
  ['A07 Königsindischer Angriff: Double Fianchetto','Das ist der Königsindische Angriff, Doppelfianchetto.','Königsindischer Angriff, Doppelfianchetto'],
  ['A00 Polnische Eröffnung: King\'s Indian Variante','Das ist die Polnische Eröffnung, königsindische Variante.','Polnische Eröffnung, königsindische Variante'],
  ['C33 Königsgambit angenommen: Bishop\'s Gambit','Das ist das angenommene Königsgambit, Läufergambit.','Angenommenes Königsgambit, Läufergambit'],
  ['C00 Französisch: Queen\'s Knight','Das ist Französisch, Damenspringervariante.','Französisch, Damenspringervariante'],
  ['B03 Aljechin-Verteidigung: Vier Pawns Angriff','Das ist die Aljechin-Verteidigung, Vierbauernangriff.','Aljechin-Verteidigung, Vierbauernangriff'],
  ['A15 Englische Eröffnung: Anglo-Indische Verteidigung, King\'s Knight Variante','Das ist die Englische Eröffnung, Anglo-Indische Verteidigung.','Englische Eröffnung, Anglo-Indische Verteidigung, Königsspringervariante'],
  ['A61 Königsindisch','Das ist Königsindisch.','Königsindisch'],
  // Herkunft, Flügel, verzögert, umgekehrt: Eröffnungsname groß wie in den Daten, Varianten klein; nachgestelltes Deferred/umgekehrt wie angenommen
  ['A00 Hungarian Eröffnung: umgekehrt Brooklyn Verteidigung, Brooklyn Wolga-Gambit','Das ist die Ungarische Eröffnung, umgekehrte Brooklyn-Verteidigung.','Ungarische Eröffnung, umgekehrte Brooklyn-Verteidigung, Brooklyn-Wolga-Gambit'],
  ['B07 Pirc-Verteidigung: Austrian Angriff, Dragon Formation','Das ist die Pirc-Verteidigung, österreichischer Angriff.','Pirc-Verteidigung, österreichischer Angriff, Drachenformation'],
  ['C30 Spanische Partie: Morphy-Verteidigung, klassisch Verteidigung Deferred','Das ist die Spanische Partie, Morphy-Verteidigung.','Spanische Partie, Morphy-Verteidigung, verzögerte klassische Verteidigung'],
  ['B40 Sizilianisch: Wing Gambit Deferred','Das ist Sizilianisch, verzögertes Flügelgambit.','Sizilianisch, verzögertes Flügelgambit'],
  ['B22 Sizilianisch: Delayed Alapin Variante, mit e6','Das ist Sizilianisch, verzögerte Alapin-Variante.','Sizilianisch, verzögerte Alapin-Variante mit e6'],
  ['A21 Englische Eröffnung: King\'s English Variante, umgekehrt Sicilian','Das ist die Englische Eröffnung, Königsbauernvariante.','Englische Eröffnung, Königsbauernvariante, umgekehrtes Sizilianisch'],
  ['A22 Englische Eröffnung: King\'s English Variante, Zwei Springer Variante, umgekehrt Dragon','Das ist die Englische Eröffnung, Königsbauernvariante.','Englische Eröffnung, Königsbauernvariante, Zweispringervariante, umgekehrter Drache'],
  ['D08 Albin-Gegengambit: Königsgambit umgekehrt','Das ist das Albin-Gegengambit, umgekehrtes Königsgambit.','Albin-Gegengambit, umgekehrtes Königsgambit'],
  ['A04 Zukertort-Eröffnung: Sicilian Invitation','Das ist die Zukertort-Eröffnung, sizilianische Einladung.','Zukertort-Eröffnung, sizilianische Einladung'],
  ['D32 Tarrasch-Verteidigung: Swedish Variante, Central Break','Das ist die Tarrasch-Verteidigung, schwedische Variante.','Tarrasch-Verteidigung, schwedische Variante, zentrale Durchbruchsvariante'],
  ['B06 Pterodactyl Verteidigung: Eastern, Benoni','Das ist die Pterodactyl-Verteidigung, östliche Variante.','Pterodactyl-Verteidigung, östliche Variante, Benoni'],
  ['B53 Sizilianisch: Moscow Variante','Das ist Sizilianisch, Moskauer Variante.','Sizilianisch, Moskauer Variante'],
  // Städte und Herkunft, Bindestrich-Formen, Fachwörter; Eröffnungsname groß („Baskische Eröffnung“)
  ['D33 Tarrasch-Verteidigung: Prague Variante','Das ist die Tarrasch-Verteidigung, Prager Variante.','Tarrasch-Verteidigung, Prager Variante'],
  ['A45 Basque Eröffnung','Das ist die Baskische Eröffnung.','Baskische Eröffnung'],
  ['A10 Englische Eröffnung: Anglo-Lithuanian Variante','Das ist die Englische Eröffnung, anglo-litauische Variante.','Englische Eröffnung, anglo-litauische Variante'],
  ['B01 Skandinavisch: Portuguese Gambit, Correspondence Refutation','Das ist Skandinavisch, portugiesisches Gambit.','Skandinavisch, portugiesisches Gambit, Fernschach-Widerlegung'],
  ['B10 Caro-Kann: Endgame Offer','Das ist Caro-Kann, Endspielangebot.','Caro-Kann, Endspielangebot'],
  ['B40 Sizilianisch: Pin Variante, Koch Variante','Das ist Sizilianisch, Fesselungsvariante.','Sizilianisch, Fesselungsvariante, Koch-Variante'],
  ['C95 Spanische Partie: geschlossen, Breyer Verteidigung, Zaitsev Hybrid','Das ist die Spanische Partie, geschlossene Variante.','Spanische Partie, geschlossene Variante, Breyer-Verteidigung, Zaitsev-Mischform'],
  ['D86 Grünfeld-Indisch: Abtauschvariante, Simagin\'s Improved Variante','Das ist Grünfeld-Indisch, Abtauschvariante.','Grünfeld-Indisch, Abtauschvariante, verbesserte Simagin-Variante'],
  // Indian/Italian nach einem Personennamen, Ultra-, Defensive, Storming, Small Center
  ['E10 Indische Verteidigung: Döry Indian','Das ist die Indische Verteidigung, Döry-Indisch.','Indische Verteidigung, Döry-Indisch'],
  ['C54 Italienische Partie: Klassische Variante, Greco Gambit, Dubov Italian','Das ist die Italienische Partie, klassische Variante.','Italienische Partie, klassische Variante, Greco-Gambit, Dubow-Italienisch'],
  ['A36 Englische Eröffnung: Symmetrische Variante, Ultra-Symmetrische Variante','Das ist die Englische Eröffnung, symmetrische Variante.','Englische Eröffnung, symmetrische Variante, ultrasymmetrische Variante'],
  ['A12 Réti-Eröffnung: Anglo-Slav Variante, London Defensive System','Das ist die Réti-Eröffnung, anglo-slawische Variante.','Réti-Eröffnung, anglo-slawische Variante, London-Verteidigungssystem'],
  ['A58 Wolga-Gambit angenommen: Central Storming Variante','Das ist das angenommene Wolga-Gambit, zentrale Sturmvariante.','Angenommenes Wolga-Gambit, zentrale Sturmvariante'],
  ['C00 Rat Verteidigung: Small Center Verteidigung','Das ist die Rat-Verteidigung, Verteidigung mit kleinem Zentrum.','Rat-Verteidigung, Verteidigung mit kleinem Zentrum'],
  // Légals Matt in der Schottischen Partie heißt deutsch Seekadettenmatt
  ['C44 Schottische Partie: Sea-Cadet Mate','Das ist die Schottische Partie, Seekadettenmatt.','Schottische Partie, Seekadettenmatt']]){
  assert.equal(Vt.satzName(N(roh)),satz,roh);assert.equal(Vt.nameVoll(N(roh)),voll,roh)}
 const alle=[...new Set(Object.values(Q.openings))].map(N).filter(Boolean);assert.ok(alle.length>3000,'alle Namen: '+alle.length);
 for(const n of alle)for(const x of [Vt.satzName(n),Vt.nameVoll(n),Vt.nameText(n)]){
  assert.doesNotMatch(x,/\b[avk]:|\b(King|King's|Queen|Queen's|Bishop|Bishop's|Knight's|Pawns|Double)\b/,n.eroeffnung+': '+(n.variante||'')+' -> '+x);
  assert.doesNotMatch(x,/\b(Polnische|Lettisches|Königsindischer|Indische|Symmetrische|Klassische)-/,n.eroeffnung+': '+(n.variante||'')+' -> '+x);
  assert.doesNotMatch(x,/\b(Hungarian|Swedish|German|Austrian|Romanian|Norwegian|Mexican|Eastern|Western|Deferred|Delayed|Kingside|Queenside|Break|Invitation|Dragon|Sicilian|Spanish|Scandinavian|Russian|Polish|Portuguese|Slav|Catalan|Scotch|Vienna|Moscow|Chinese|Hyperaccelerated|Castling|Storm|Wing|Prague|Warsaw|Zurich|Cologne|Copenhagen|Lisbon|Cracow|Brussels|Belgrade|Goteborg|Viennese|Florentine|Swiss|Venice|American|Lithuanian|Australian|Ukrainian|Argentine|Argentinian|Icelandic|Irish|Finnish|Danish|Bulgarian|Armenian|Bavarian|Kazakh|Basque|Westphalian|Baltic|Netherlands|Mediterranean|Symmetric|Sharp|Improved|Immediate|Forgotten|First|Second|Slow|Dynamic|Wild|Primitive|Original|Inverted|Forcing|Endgame|Pin|Bayonet|Edge|Flank|Battery|Blockade|Development|Push|Return|Grab|Beginner|Transpositional|Counterthrust|Hybrid|Transfer|Unpin|Extension|Correspondence|Refutation|Sideline|Fully|Move|Indian|Italian|Ultra|Defensive|Storming|Small|Mate|Cadet)\b|umgekehrt[- ]\p{Lu}|umgekehrt$/u,n.eroeffnung+': '+(n.variante||'')+' -> '+x)}});
