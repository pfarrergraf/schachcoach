import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {ENDSPIELE} from '../endspiele.js';
// Spur E2. Urteile mit der Lichess-Tablebase geprüft (Belege in lanes/status/e2.md); hier nur, was ohne Netz geht.
test('Endspiele: eindeutige Kennungen, Pflichtfelder, Ziel',()=>{const ids=ENDSPIELE.map(e=>e.id);assert.equal(new Set(ids).size,ids.length);
 for(const e of ENDSPIELE){assert.match(e.id,/^[a-z0-9-]+$/);assert.match(e.ziel,/^(gewinn|remis)$/,e.id);assert.ok(e.titel&&e.text,e.id);assert.ok(e.tipps.length>=1&&e.tipps.every(t=>t),e.id)}});
test('Endspiele: jede Stellung gültig und nicht beendet',()=>{for(const e of ENDSPIELE){const c=new Chess(e.fen);assert.ok(!c.isGameOver(),e.id);
 const f=e.fen.split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';assert.ok(!new Chess(f.join(' ')).isCheck(),e.id+': Seite nicht am Zug steht im Schach')}});
// Schlüsselzüge laut Tablebase: gut = gewinnt bzw. hält, schlecht = verdirbt das Ergebnis.
const E2={schluesselfelder:{ziel:'gewinn',gut:['Kf2','Kg2'],schlecht:['e4','Ke1']},randbauer:{ziel:'remis',gut:['Kc2'],schlecht:['Kd2','Kd1']},
 trebuchet:{ziel:'gewinn',gut:['Ke6'],schlecht:['Ke5','Kf4']},dreieck:{ziel:'gewinn',gut:['Ke5','Kd4'],schlecht:['c6+']}};
test('E2.1 Bauernendspiele II vorhanden, Schlüsselzüge legal',()=>{for(const [id,x] of Object.entries(E2)){const e=ENDSPIELE.find(e=>e.id==id);assert.ok(e,id);assert.equal(e.ziel,x.ziel,id);
 for(const m of [...x.gut,...x.schlecht])assert.equal(new Chess(e.fen).move(m).san,m,id+' '+m)}
 const i=ENDSPIELE.findIndex(e=>e.id=='schluesselfelder');assert.equal(i,12,'neue Stellungen hinten anhängen, alte Reihenfolge bleibt')});
test('Trébuchet: gegenseitiger Zugzwang nach Ke6 Kc4 Ke5',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='trebuchet').fen);for(const m of ['Ke6','Kc4','Ke5'])c.move(m);
 assert.equal(c.turn(),'b');assert.ok(c.moves().every(m=>m.startsWith('K')),'Schwarz hat nur Königszüge');assert.ok(!c.moves().includes('Kxd4'))});
test('Randbauer: nach Kc2 Ka1 Kc1 a2 Kc2 ist Patt',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='randbauer').fen);for(const m of ['Kc2','Ka1','Kc1','a2','Kc2'])c.move(m);assert.ok(c.isStalemate())});
// E2.2 Turmendspiele I, Schlüsselzüge laut Tablebase.
const E22={'kurze-seite':{ziel:'remis',gut:['Kf8','Rb6+'],schlecht:['Kd8','Rb7']},'passiv-springerbauer':{ziel:'remis',gut:['Rc8','Kh8','Ra6+'],schlecht:['Kf8','Ra1']},
 'passiv-laeuferbauer':{ziel:'gewinn',gut:['f6','Rc7'],schlecht:['Kg5','Rf7']},vancura:{ziel:'remis',gut:['Kh7','Rb6'],schlecht:['Kf7','Rxa6']},'turm-bauer':{ziel:'gewinn',gut:['Rf5'],schlecht:['Rb1','Kg7']}};
test('E2.2 Turmendspiele I vorhanden, Schlüsselzüge legal, hinten angehängt',()=>{for(const [id,x] of Object.entries(E22)){const e=ENDSPIELE.find(e=>e.id==id);assert.ok(e,id);assert.equal(e.ziel,x.ziel,id);
 for(const m of [...x.gut,...x.schlecht])assert.equal(new Chess(e.fen).move(m).san,m,id+' '+m)}
 assert.equal(ENDSPIELE.findIndex(e=>e.id=='kurze-seite'),16)});
test('Turm gegen Bauer: nach Rf5 kommt der König nicht über die fünfte Reihe',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='turm-bauer').fen);c.move('Rf5');
 const k=c.moves({verbose:true}).filter(m=>m.piece=='k');assert.ok(k.length>0);assert.ok(k.every(m=>+m.to[1]>=6),k.map(m=>m.san).join(' '))});
// E2.3 Falscher Läufer, ungleichfarbige Läufer, Festungen, Schlüsselzüge laut Tablebase.
const E23={'falscher-laeufer':{ziel:'remis',gut:['Ke6','Ke7','Ke8'],schlecht:['Kd6','Kc7']},'ungleiche-laeufer':{ziel:'remis',gut:['Bf3','Kc2'],schlecht:['Bc6','Ka4']},
 'dame-laeuferbauer':{ziel:'remis',gut:['Ka1'],schlecht:['Kc1']},'turm-laeufer':{ziel:'remis',gut:['Bd5','Bg8'],schlecht:['Bb5','Bf7+']}};
test('E2.3 Läufer und Festungen vorhanden, Schlüsselzüge legal, hinten angehängt',()=>{for(const [id,x] of Object.entries(E23)){const e=ENDSPIELE.find(e=>e.id==id);assert.ok(e,id);assert.equal(e.ziel,x.ziel,id);
 for(const m of [...x.gut,...x.schlecht])assert.equal(new Chess(e.fen).move(m).san,m,id+' '+m)}
 assert.equal(ENDSPIELE.findIndex(e=>e.id=='falscher-laeufer'),21)});
test('Dame gegen Läuferbauer: nach Ka1 ist Qxc2 Patt',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='dame-laeuferbauer').fen);c.move('Ka1');c.move('Qxc2');assert.ok(c.isStalemate())});
test('Turm gegen Läufer: nach Bb5 setzt Ra8+ Be8+ Rxe8 matt',()=>{const c=new Chess(ENDSPIELE.find(e=>e.id=='turm-laeufer').fen);for(const m of ['Bb5','Ra8+'])c.move(m);
 assert.deepEqual(c.moves(),['Be8+']);c.move('Be8+');c.move('Rxe8#');assert.ok(c.isCheckmate())});
// E2.4 Pläne London (Lehrplan M1): jede Lektion läuft durch die Stellung aus dem Lehrplan.
import {LESSONS as PL} from '../lessons/plaene-london.js';import {LESSONS as ALLE,REP} from '../lessons.js';
const M1={'plaene-london-e5':'r2q1rk1/pb3ppp/1pnbpn2/2ppN3/3P1P2/2PBP1B1/PP1N2PP/R2QK2R b KQ -','plaene-london-hlinie':'r1b2rk1/pp2qppp/2n1pn2/2pp4/3P4/2PBPNP1/PP1N1PP1/R2QK2R w KQ -',
 'plaene-london-carlsbad':'r4rk1/pp3ppp/2nqpn2/3p1b2/3P4/2P2N2/PP1NBPPP/R2Q1RK1 w - -','plaene-london-c4':'r1b1kb1r/pp2pppp/1qn2n2/3p4/2pP1B2/2P1P3/PPQN1PPP/R3KBNR b KQkq -',
 'plaene-london-kid':'r1b1qrk1/pppn1pbp/3p1np1/4p3/2PP4/4PN1P/PP2BPPB/RN1Q1RK1 b - -'};
const Mv=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,epd=c=>c.fen().split(' ').slice(0,4).join(' ');
test('E2.4 Pläne London: fünf Lektionen, Weiß, eigene Gruppe im Repertoire',()=>{assert.deepEqual(PL.map(l=>l.id).sort(),Object.keys(M1).sort());
 for(const L of PL){assert.equal(L.side,'w');assert.equal(L.group,'Londoner System: Pläne (Weiß)');assert.ok(ALLE.includes(L),L.id)}assert.ok(REP.includes('Londoner System: Pläne (Weiß)'))});
test('E2.4 Pläne London: Linie führt durch die Lehrplanstellung, Fragen erst ab dem Zug in die Stellung',()=>{for(const L of PL){const c=new Chess();let i=-1;
 L.line.forEach((x,k)=>{if(epd(c)==M1[L.id])i=k;c.move(Mv(x))});assert.ok(i>0,L.id+' erreicht die Stellung nicht');
 L.line.slice(0,i-1).forEach(x=>{if(typeof x=='object'&&!Array.isArray(x))assert.ok(!x.q,L.id+' Frage vor der Planstellung: '+x.m)});assert.ok(L.line.slice(i).filter(x=>x.q).length>=2,L.id)}});
test('E2.4 h-Linie: ...Sd7 verliert nach Lxh7+, ...Kxh7 geht nicht',()=>{const L=PL.find(l=>l.id=='plaene-london-hlinie'),c=new Chess();L.line.slice(0,L.alt[0].at).forEach(x=>c.move(Mv(x)));
 const d=new Chess(c.fen());L.alt[0].line.forEach(x=>d.move(Mv(x)));assert.ok(d.isCheckmate());
 c.move('Nd7');c.move('Bxh7+');assert.ok(!c.moves().includes('Kxh7'),'Turm h1 deckt h7');assert.deepEqual(c.moves(),['Kh8'])});
// E2.5 Pläne Italienisch (Lehrplan M2): jede Lektion läuft durch die Stellung aus dem Lehrplan.
import {LESSONS as PI} from '../lessons/plaene-italienisch.js';
const M2={'plaene-ital-manoever':'r2qr1k1/bpp2pp1/p1npbn1p/4p3/4P3/1BPP1N1P/PP3PP1/R1BQRNK1 w - -','plaene-ital-d4':'3rr1k1/bppq1pp1/p1npbn1p/4p3/4P3/2PP1NNP/PPB2PP1/R1BQR1K1 w - -',
 'plaene-ital-d5':'r2qr1k1/bpp2pp1/p1n2n1p/3bp3/8/2PP1NNP/PPB2PP1/R1BQR1K1 b - -','plaene-ital-lg5':'r1bqk2r/ppp2pp1/2np1n1p/2b1p3/2B1P2B/2NP1N2/PPP2PPP/R2QK2R b KQkq -',
 'plaene-ital-spiegel':'r1bq1rk1/bpp2ppp/p1np1n2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 b - -'};
test('E2.5 Pläne Italienisch: fünf Lektionen, Weiß, eigene Gruppe im Repertoire',()=>{assert.deepEqual(PI.map(l=>l.id).sort(),Object.keys(M2).sort());
 for(const L of PI){assert.equal(L.side,'w');assert.equal(L.group,'Italienisch: Pläne (Weiß)');assert.ok(ALLE.includes(L),L.id)}assert.ok(REP.includes('Italienisch: Pläne (Weiß)'))});
test('E2.5 Pläne Italienisch: Linie führt durch die Lehrplanstellung, Fragen erst ab dem Zug in die Stellung, Runden spielbar',()=>{for(const L of PI){const c=new Chess();let i=-1;
 L.line.forEach((x,k)=>{if(epd(c)==M2[L.id])i=k;c.move(Mv(x))});assert.ok(i>0,L.id+' erreicht die Stellung nicht');
 L.line.slice(0,i-1).forEach(x=>{if(typeof x=='object'&&!Array.isArray(x))assert.ok(!x.q,L.id+' Frage vor der Planstellung: '+x.m)});assert.ok(L.line.slice(i).filter(x=>x.q).length>=2,L.id);
 for(const a of [].concat(L.alt||[])){assert.ok(a.at>=i,L.id+' Runde vor der Planstellung');const d=new Chess();L.line.slice(0,a.at).forEach(x=>d.move(Mv(x)));a.line.forEach(x=>d.move(Mv(x)))}}});
test('E2.5 Lg5: Sxg5 ist als Fehler mit Widerlegung markiert, h4 greift g5 an',()=>{const L=PI.find(l=>l.id=='plaene-ital-lg5'),k=L.line.findIndex(x=>x.m=='Bg3'),c=new Chess();
 assert.ok(L.line[k].w.Nxg5);L.line.slice(0,k).forEach(x=>c.move(Mv(x)));c.move('Nxg5');L.line[k].w.Nxg5[1].split(' ').forEach(m=>c.move(m));
 const d=new Chess();L.line.forEach(x=>d.move(Mv(x)));assert.ok(d.history().includes('h4'))});
test('E2.5 d4-Runde: ...d5 kostet nach dxe5 einen Bauern',()=>{const L=PI.find(l=>l.id=='plaene-ital-d4'),c=new Chess();L.line.slice(0,L.alt[0].at).forEach(x=>c.move(Mv(x)));
 const W={p:1,n:3,b:3,r:5,q:9,k:0},n=f=>[...f.split(' ')[0]].reduce((s,z)=>s+(W[z.toLowerCase()]??0)*(z==z.toUpperCase()?1:-1),0);
 const vor=n(c.fen());L.alt[0].line.forEach(x=>c.move(Mv(x)));assert.equal(n(c.fen()),vor+1)});
// E2.5 Pläne Drachen und Maroczy (Lehrplan M5, Stellungen 1, 2, 4, 5, 6) mit Schwarz.
import {LESSONS as PD} from '../lessons/plaene-drachen.js';
const M5={'plaene-maroczy-tausch':'r2q1rk1/1p1nppbp/2bp2p1/p7/2PBP3/1PN2P2/P2QB1PP/R4RK1 w - -','plaene-maroczy-hebel':'r2q1rk1/1p2ppbp/2bp2p1/p1n5/2P1P3/1PN1BP2/P2QB1PP/1R3RK1 b - -',
 'plaene-drachen-d5':'r1bq1rk1/pp1pppbp/2n2np1/8/3NP3/2N1BP2/PPPQ2PP/R3KB1R b KQ -','plaene-drachen-txc3':'2rq1rk1/pp1bpp2/3p1npQ/4n2p/3NP2P/1BN2P2/PPP3P1/2KR3R b - -',
 'plaene-drachen-h5':'2rq1rk1/pp1bppbp/3p1np1/4n3/3NP2P/1BN1BP2/PPPQ2P1/2KR3R b - -'};
const Wt={p:1,n:3,b:3,r:5,q:9,k:0},mat=c=>[...c.fen().split(' ')[0]].reduce((s,z)=>s+(Wt[z.toLowerCase()]??0)*(z==z.toUpperCase()?1:-1),0);
const bis=(L,k)=>{const c=new Chess();L.line.slice(0,k).forEach(x=>c.move(Mv(x)));return c};
test('E2.5 Pläne Drachen und Maroczy: fünf Lektionen, Schwarz, eigene Gruppe im Repertoire',()=>{assert.deepEqual(PD.map(l=>l.id).sort(),Object.keys(M5).sort());
 for(const L of PD){assert.equal(L.side,'b');assert.equal(L.group,'Sizilianisch: Pläne (Schwarz)');assert.ok(ALLE.includes(L),L.id)}assert.ok(REP.includes('Sizilianisch: Pläne (Schwarz)'))});
test('E2.5 Pläne Drachen und Maroczy: Linie führt durch die Lehrplanstellung, Fragen erst ab dem Zug in die Stellung, Runden spielbar',()=>{for(const L of PD){const c=new Chess();let i=-1;
 L.line.forEach((x,k)=>{if(epd(c)==M5[L.id])i=k;c.move(Mv(x))});assert.ok(i>0,L.id+' erreicht die Stellung nicht');
 L.line.slice(0,i-1).forEach(x=>{if(typeof x=='object'&&!Array.isArray(x))assert.ok(!x.q,L.id+' Frage vor der Planstellung: '+x.m)});assert.ok(L.line.slice(i).filter(x=>x.q).length>=2,L.id);
 for(const a of [].concat(L.alt||[])){assert.ok(a.at>=i,L.id+' Runde vor der Planstellung');const d=bis(L,a.at);a.line.forEach(x=>d.move(Mv(x)))}}});
test('E2.5 Maroczy-Hebel: ...b5 zu früh kostet nach cxb5 einen Bauern',()=>{const L=PD.find(l=>l.id=='plaene-maroczy-hebel'),k=L.line.findIndex(x=>x.m=='Be5'),c=bis(L,k);
 for(const h of ['b5','a4'])assert.ok(L.line[k].w[h],h);const vor=mat(c);c.move('b5');c.move('cxb5');assert.equal(mat(c),vor+1)});
test('E2.5 Maroczy-Tausch: nach Lxg7 nimmt nur der König, die Runde tauscht Läufer und Damen',()=>{const L=PD.find(l=>l.id=='plaene-maroczy-tausch'),c=bis(L,27);
 assert.deepEqual(c.moves().filter(m=>m.includes('xg7')),['Kxg7']);const d=bis(L,L.alt[0].at);L.alt[0].line.forEach(x=>d.move(Mv(x)));const p=d.fen().split(' ')[0];assert.ok(!/[Qq]/.test(p),'Damen getauscht');assert.equal(p.match(/[Bb]/g).length,2,'nur die hellen Läufer bleiben')});
test('E2.5 Drachen ...d5: in der Rundenfalle verliert Sxe4 die Dame durch ...Lxd4',()=>{const L=PD.find(l=>l.id=='plaene-drachen-d5'),a=L.alt[0],c=bis(L,a.at);
 a.line.slice(0,4).forEach(x=>c.move(Mv(x)));assert.equal(c.history().at(-1),'Nxe4');c.move('Nxe4');assert.equal(c.move('Bxd4').captured,'q')});
test('E2.5 Drachen ...Txc3: Turm gegen Springer gegeben',()=>{const L=PD.find(l=>l.id=='plaene-drachen-txc3'),k=L.line.findIndex(x=>x.m=='Rxc3'),c=bis(L,k);
 const vor=mat(c);c.move('Rxc3');c.move('bxc3');assert.equal(mat(c),vor+2,'Turm gegen Springer');assert.equal(mat(bis(L,L.line.length)),vor+2)});
// E2.5 Pläne Königsindisch mit Schwarz (Mar del Plata, Petrosian, Sämisch). Die Stellungen sind selbst gewählt, Züge mit Stockfish belegt.
import {LESSONS as PK} from '../lessons/plaene-koenigsindisch.js';
const KI={'plaene-kid-sturm':'r1bq1rk1/pppnn1bp/3p2p1/3Ppp2/2P1P3/2N1BP2/PP2B1PP/R2QNRK1 b - -','plaene-kid-petrosian':'rnbq1rk1/ppp2pbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQK2R b KQ -',
 'plaene-kid-saemisch':'rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N1BP2/PP4PP/R2QKBNR b KQ -'};
const greift=(c,von,nach)=>{const f=c.fen().split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';return new Chess(f.join(' ')).moves({verbose:true}).some(m=>m.from==von&&m.to==nach)};
const zug=(L,m)=>{const k=L.line.findIndex(x=>Mv(x)==m);assert.ok(k>=0,L.id+' '+m);return k};
test('E2.5 Pläne Königsindisch: drei Lektionen, Schwarz, eigene Gruppe (nicht in der Repertoire-Voreinstellung)',()=>{assert.deepEqual(PK.map(l=>l.id).sort(),Object.keys(KI).sort());
 for(const L of PK){assert.equal(L.side,'b');assert.equal(L.group,'Königsindisch: Pläne (Schwarz)');assert.ok(ALLE.includes(L),L.id)}assert.ok(!REP.includes('Königsindisch: Pläne (Schwarz)'),'Königsindisch ist kein Kernsystem mehr (Voreinstellung Caro-Kann/Slawisch, Benjamin 25.12.)')});
test('E2.5 Pläne Königsindisch: Linie führt durch die Planstellung, Fragen erst ab dort, Runden spielbar',()=>{for(const L of PK){const c=new Chess();let i=-1;
 L.line.forEach((x,k)=>{if(epd(c)==KI[L.id])i=k;c.move(Mv(x))});assert.ok(i>0,L.id+' erreicht die Stellung nicht');
 L.line.slice(0,i).forEach(x=>{if(typeof x=='object'&&!Array.isArray(x))assert.ok(!x.q,L.id+' Frage vor der Planstellung: '+x.m)});assert.ok(L.line.slice(i).filter(x=>x.q).length>=2,L.id);
 for(const a of L.alt){assert.ok(a.at>=i,L.id+' Runde vor der Planstellung');const d=bis(L,a.at);a.line.forEach(x=>d.move(Mv(x)))}}});
test('E2.5 Mar del Plata: ...Tf7 deckt c7, ...g4 holt e4, in der Runde ist ...fxg3 en passant',()=>{const L=PK.find(l=>l.id=='plaene-kid-sturm');
 const c=bis(L,zug(L,'Rf7')+1);assert.ok(['d7','e7'].every(f=>!c.get(f)),'Weg von f7 nach c7 frei');
 const d=bis(L,zug(L,'Nxe4')),vor=mat(d);d.move('Nxe4');assert.equal(mat(d),vor-1,'Bauer zurück');assert.ok(greift(d,'e4','f2'),'Springer greift f2 an');
 const a=L.alt[0],e=bis(L,a.at);e.move('g4');assert.ok(e.move('fxg3').flags.includes('e'))});
test('E2.5 Petrosian: ...De8 löst die Fesselung und deckt e5, der Springer c5 greift e4 an',()=>{const L=PK.find(l=>l.id=='plaene-kid-petrosian');
 const c=bis(L,zug(L,'Qe8')+1);assert.ok(['e7','e6'].every(f=>!c.get(f)),'e8 sieht e5');assert.ok(greift(bis(L,zug(L,'Nc5')+1),'c5','e4'))});
test('E2.5 Sämisch: nach ...bxc4 sieht Tb8 bis b2, der Springer d4 ist von keinem Bauern angreifbar',()=>{const L=PK.find(l=>l.id=='plaene-kid-saemisch');
 const c=bis(L,zug(L,'bxc4')+1);assert.ok(['b7','b6','b5','b4','b3'].every(f=>!c.get(f)));assert.equal(c.get('b2')?.type,'p');
 const d=bis(L,L.line.length),p=d.board().flat().filter(x=>x&&x.type=='p'&&x.color=='w').map(x=>x.square);assert.ok(!p.some(f=>f[0]=='c'),'kein weißer c-Bauer');assert.ok(!['c3','e3','c2','e2'].some(f=>p.includes(f)),p.join())});
// E2.6 Mattbilder: tools/puzzles.py lässt die benannten Matt-Themen durch und stockt dünne Motive auf (Bestand bleibt, Karten hängen an der ID)
import fs from 'fs';
const PZ=JSON.parse(fs.readFileSync(new URL('../puzzles.json',import.meta.url))),MATT='backRankMate smotheredMate anastasiaMate arabianMate bodenMate hookMate dovetailMate doubleBishopMate operaMate pillsburysMate epauletteMate cornerMate swallowstailMate triangleMate morphysMate blindSwineMate killBoxMate vukovicMate balestraMate'.split(' ');
test('E2.6 Mattbilder: jedes Motiv genug oft, Bestand an seinem Platz, IDs eindeutig',()=>{const n={};for(const p of PZ)for(const t of p[4].split(' '))n[t]=(n[t]||0)+1;
 for(const t of MATT)assert.ok(n[t]>=(t=='backRankMate'||t=='smotheredMate'?150:30),t+' '+n[t]);
 assert.ok(PZ.length>=7680);assert.equal(new Set(PZ.map(p=>p[0])).size,PZ.length);assert.equal(PZ[0][0],'eP6UU');assert.equal(PZ[3840][0],'q0JEz');assert.equal(PZ[7679][0],'Q7Qu8');
 assert.ok(PZ.every(p=>p[3]>=900&&p[3]<2500&&/^[A-Za-z0-9]{5}$/.test(p[0])))});
test('E2.6 Mattbilder: jede Matt-Aufgabe mit chess.js nachspielbar, Lösung endet im Matt',()=>{let k=0;for(const p of PZ){const th=p[4].split(' ');if(!th.some(t=>MATT.includes(t)||/^mateIn/.test(t)))continue;
 const c=new Chess(p[1]);for(const u of p[2].split(' '))c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});assert.ok(c.isCheckmate(),p[0]+' '+p[4]);k++}
 assert.ok(k>1500,'Matt-Aufgaben '+k)});
