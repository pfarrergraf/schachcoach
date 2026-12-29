// ZG.1: zeigen.js zerlegt Erklärungen in Sätze und liefert, was das Brett je Satz zeigt (PLAN.md, Abschnitt 18).
// Je Regel zwei Beispiele, die greifen, und zwei, die nicht greifen dürfen.
import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {schritte,saetze,istVariante,beziehung,verdeckt,vorfuehrung} from '../zeigen.js';
const nach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const PF='r2q1rk1/1p3ppp/p1nbpn2/1B1p1b2/P2P4/2P2NB1/1P1N1PPP/R2QK2R w KQ - 0 11';
const START=nach(''),E4E5=nach('e4 e5'),NF3=nach('e4 e5 Nf3'),ITAL=nach('e4 e5 Nf3 Nc6 Bc4 Bc5'),SPAN=nach('e4 e5 Nf3 Nc6 Bb5'),
 SPAN6=nach('e4 e5 Nf3 Nc6 Bb5 a6'),FESSEL=nach('e4 e5 Nf3 Nc6 Bb5 d6'),DAME=nach('d4 d5 c4 e6 Nc3 Nf6 Bg5'),
 SKAND=nach('e4 d5 exd5 Nf6 Nc3'),VOR_A6=nach('e4 e5 Nf3 Nc6 Bb5'),LON=nach('d4 d5 Nf3 Nf6 e3 e6');
// Kurzform je Satz
const kurz=(t,f,o)=>schritte(t,f,o).map(s=>({v:s.variante,f:s.felder.map(x=>x.feld),fi:s.figuren.map(x=>x.feld),
 p:s.pfeile.map(p=>p.von+p.nach),z:s.zuege.map(z=>z.san),l:s.felder.filter(x=>x.letzter).map(x=>x.feld)}));
const zuege=(t,f,o)=>kurz(t,f,o).flatMap(s=>s.z),pfeile=(t,f,o)=>kurz(t,f,o).flatMap(s=>s.p),figuren=(t,f,o)=>kurz(t,f,o).flatMap(s=>s.fi);

test('Pflichtfall aus PLAN 18 (Kofferpacken)',()=>{
 const T='Der Springer c6 hält e5 und d4. Nimmt der Läufer ihn, wird e5 ein guter Platz für deinen Springer. Nach 10...a6 tauschst du erst auf d6 (11.Lxd6 Dxd6) und ziehst den Läufer nach e2 zurück.';
 const S=schritte(T,PF,{seite:'w'});assert.equal(S.length,3);
 assert.deepEqual(S[0].figuren.map(x=>x.feld),['c6']);assert.deepEqual(S[0].pfeile.map(p=>[p.von,p.nach]),[['c6','e5'],['c6','d4']]);assert.deepEqual(S[0].zuege,[]);
 assert.equal(S[1].variante,true);assert.deepEqual(S[1].zuege.map(z=>[z.san,z.variante]),[['Bxc6',true]]);assert.ok(S[1].felder.some(x=>x.feld=='e5'));
 assert.deepEqual(S[2].zuege.map(z=>z.san),['Bxd6','Qxd6','Be2']);assert.equal(S[2].variante,false);
 // Satz 3 baut auf der echten Stellung auf, nicht auf der Variante aus Satz 2; 10...a6 steht schon auf dem Brett
 assert.equal(S[2].zuege[0].fenVor,PF);assert.deepEqual(S[2].felder.find(x=>x.feld=='a6').letzter,true);
 assert.equal(S[2].zuege[2].fenVor,S[2].zuege[1].fenNach);
 // Zeichenpositionen: Sätze und Marken lassen sich im Text wiederfinden
 for(const s of S)assert.equal(T.slice(s.von,s.bis),s.text);
 assert.equal(T.slice(...S[0].figuren[0].at),'Springer c6');assert.equal(T.slice(...S[2].zuege[1].at),'Dxd6');assert.equal(T.slice(...S[0].felder[1].at),'d4')});

test('Sätze: Zugnummern, „...“, Klammern und Abkürzungen beenden keinen Satz',()=>{
 const t=s=>saetze(s).map(x=>x.text);
 assert.deepEqual(t('Bc4 bereitet O-O vor. f7 ist schwach.'),['Bc4 bereitet O-O vor.','f7 ist schwach.']);
 assert.deepEqual(t('Nach 10...a6 tauschst du (11.Lxd6 Dxd6). Dann kommt 1. e4 c5 2. Sf3 d6.'),['Nach 10...a6 tauschst du (11.Lxd6 Dxd6).','Dann kommt 1. e4 c5 2. Sf3 d6.']);
 assert.deepEqual(t('Der Springer geht nach e5. Dort steht er gut! Was nun?'),['Der Springer geht nach e5.','Dort steht er gut!','Was nun?']);
 assert.deepEqual(t('Nach 11.Lxd6? folgt Dxd6. Gut.'),['Nach 11.Lxd6? folgt Dxd6.','Gut.']);
 assert.deepEqual(t('Spiel z. B. Sf3. Erst dann d4.'),['Spiel z. B. Sf3.','Erst dann d4.']);
 const a=saetze('1.e4.\n1.d4.');assert.equal(a.length,2);assert.equal(a[0].absatz,true)});

const REGELN={
 'Notation mit und ohne Zugnummer, deutsch und englisch':{
  greift:[[()=>zuege('1.e4 e5 2.Sf3',START),['e4','e5','Nf3']],[()=>zuege('Nach 2...Nc6 3.Bb5 a6 ist alles normal.',NF3),['Nc6','Bb5','a6']]],
  nicht:[[()=>zuege('5.Sf3 kommt später.',START),[]],[()=>zuege('Hier wäre Sf6 schön.',START),[]]]},
 'Notation mit „...“ und in Klammern':{
  greift:[[()=>zuege('Schwarz antwortet ...Sc6.',NF3),['Nc6']],[()=>zuege('Weiß entwickelt sich (2.Sf3 Sc6).',E4E5),['Nf3','Nc6']]],
  nicht:[[()=>zuege('Schwarz antwortet ...Sc6.',E4E5),[]],[()=>zuege('Das zeigt (7.Lg5 h3) später.',START),[]]]},
 'Rochade, Schach- und Mattzeichen':{
  greift:[[()=>zuege('Weiß spielt 4.0-0 und dann Lxf7+.',ITAL),['O-O','Bxf7+']],[()=>zuege('Jetzt kommt Lxf7+.',ITAL),['Bxf7+']]],
  nicht:[[()=>zuege('Weiß spielt 0-0.',START),[]],[()=>zuege('Später kommt 0-0-0.',ITAL),[]]]},
 'Matt':{
  greift:[[()=>zuege('4.Dxf7# ist matt.',nach('e4 e5 Bc4 Nc6 Qh5 Nf6')),['Qxf7#']],[()=>zuege('Dxf7#',nach('e4 e5 Bc4 Nc6 Qh5 Nf6')),['Qxf7#']]],
  nicht:[[()=>zuege('4.Dxf7# ist matt.',nach('e4 e5 Bc4 Nc6 Qh5')),[]],[()=>zuege('Dxf7#',START),[]]]},
 'Nacktes Feld ist kein Zug':{
  greift:[[()=>zuege('1.d4 d5 2.c4',START),['d4','d5','c4']],[()=>zuege('Nach 1.e4 e5 kommt Sf3.',START),['e4','e5','Nf3']]],
  nicht:[[()=>zuege('e4 besetzt das Zentrum.',START),[]],[()=>zuege('Der Springer c6 hält e5 und d4.',PF),[]]]},
 'Figur mit Feld':{
  greift:[[()=>figuren('Der Läufer f1 und die Dame auf d1 warten.',START),['f1','d1']],[()=>figuren('Der Springer c6 hält e5.',PF),['c6']]],
  nicht:[[()=>figuren('Der Springer e4 fehlt.',START),[]],[()=>figuren('Der Läufer soll nach c4.',START),[]]]},
 'hält / kontrolliert':{
  greift:[[()=>pfeile('Der Springer g1 hält f3 und h3.',START),['g1f3','g1h3']],[()=>pfeile('Der Bauer e4 kontrolliert d5 und f5.',nach('e4')),['e4d5','e4f5']]],
  nicht:[[()=>pfeile('Der Läufer c1 hält h6.',START),[]],[()=>pfeile('Der Bauer e4 kontrolliert e5.',nach('e4')),[]]]},
 'deckt / schützt':{
  greift:[[()=>pfeile('Der Springer g1 deckt e2.',START),['g1e2']],[()=>pfeile('Der Läufer c4 schützt d5.',ITAL),['c4d5']]],
  nicht:[[()=>pfeile('Der Springer f3 deckt e5.',ITAL),[]],[()=>pfeile('Die Dame d1 schützt d3.',START),[]]]},
 'greift an / bedroht':{
  greift:[[()=>pfeile('Der Springer f3 greift den Bauern auf e5 an.',ITAL),['f3e5']],[()=>pfeile('Der Läufer c4 bedroht f7.',ITAL),['c4f7']]],
  nicht:[[()=>pfeile('Der Springer f3 greift e4 an.',ITAL),[]],[()=>pfeile('Der Läufer c4 bedroht a6.',ITAL),[]]]},
 'fesselt':{
  greift:[[()=>pfeile('Der Läufer b5 fesselt den Springer c6.',FESSEL),['b5c6']],[()=>pfeile('Der Läufer g5 fesselt den Springer f6.',DAME),['g5f6']]],
  nicht:[[()=>pfeile('Der Läufer b5 fesselt den Springer c6.',SPAN),[]],[()=>pfeile('Der Springer f3 fesselt e5.',ITAL),[]]]},
 'zielt auf':{
  greift:[[()=>pfeile('Der Läufer c4 zielt auf f7.',ITAL),['c4f7']],[()=>pfeile('Der Läufer c5 zielt auf f2.',ITAL),['c5f2']]],
  nicht:[[()=>pfeile('Der Läufer f1 zielt auf c4.',START),[]],[()=>pfeile('Der Läufer c4 zielt auf f8.',ITAL),[]]]},
 'Subjekt als Zug, Pronomen oder Gattung':{
  greift:[[()=>pfeile('Lc4 greift f7 an.',nach('e4 e5 Nf3 Nc6')),['c4f7']],[()=>pfeile('Der Springer g1 ist stark. Er hält f3.',START),['g1f3']],
   [()=>pfeile('Qb3 greift den Bauern auf b7 an und deckt den Läufer auf c4.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6')),['b3b7','b3c4']]],
  nicht:[[()=>pfeile('Er hält f3.',START),[]],[()=>pfeile('Der Läufer greift f7 an.',START),[]]]},
 'nimmt / schlägt':{
  greift:[[()=>zuege('Der Springer f3 nimmt den Bauern e5.',ITAL),['Nxe5']],[()=>zuege('Schwarz schlägt auf e4.',nach('e4 d5 Nc3')),['dxe4']]],
  nicht:[[()=>zuege('Schwarz nimmt auf d5.',SKAND),[]],[()=>zuege('Der Springer f3 nimmt den Bauern d4.',ITAL),[]]]},
 // ZG.5 (Satz zum Zug aus Wl.satz): „Txf7 schlägt den Springer auf f7.“ beschreibt den genannten Zug, kein Zurückschlag Lxf7 dazu
 'schlägt nach einem genannten Zug desselben Teilsatzes':{
  greift:[[()=>zuege('Lxc6 und der Bauer d7 schlägt zurück.',SPAN6),['Bxc6','dxc6']],[()=>zuege('Nach Lxc6 schlägt der Bauer d7 auf c6.',SPAN6),['Bxc6','dxc6']]],
  nicht:[[()=>zuege('Txf7 schlägt den Springer auf f7.',nach('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 Ng5 O-O Nxf7')),['Rxf7']],
   [()=>kurz('Dxd5 schlägt den Bauern auf d5 und greift den Springer auf e4 an.',nach('d4 d5 Bf4 Nc6 Nc3 Nf6 Nb5 e5 dxe5 Ne4')).map(s=>[s.z,s.p])[0],[['Qxd5'],['d5e4']]]]},
 'Pronomen nach „nimmt“':{
  greift:[[()=>zuege('Der Springer c6 steht gut. Nimmt der Läufer ihn, bleibt e5 frei.',PF),['Bxc6']],[()=>zuege('Der Springer c6 hängt. Der Läufer nimmt ihn.',SPAN6),['Bxc6']]],
  nicht:[[()=>zuege('Nimmt der Läufer ihn, ist alles klar.',START),[]],[()=>zuege('Der Springer g1 steht gut. Nimmt der Läufer ihn, …',START),[]]]},
 'tauscht auf':{
  greift:[[()=>zuege('Du tauschst auf c6.',SPAN6),['Bxc6']],[()=>zuege('Nach 10...a6 tauschst du erst auf d6.',PF),['Bxd6']]],
  nicht:[[()=>zuege('Du tauschst auf d5.',DAME.replace(' b ',' w ')).length,0],[()=>zuege('Du tauschst auf e6.',SPAN6),[]]]},
 'zieht nach … zurück':{
  greift:[[()=>zuege('Der Läufer zieht nach b3 zurück.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6')),['Bb3']],[()=>zuege('Du ziehst den Springer nach e2.',E4E5),['Ne2']]],
  nicht:[[()=>zuege('Du ziehst den Springer nach d2.',LON),[]],[()=>zuege('Der Läufer zieht nach d5 zurück.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6')),[]]]},
 'rochiert':{
  greift:[[()=>zuege('Weiß rochiert.',ITAL),['O-O']],[()=>zuege('Du rochierst kurz.',ITAL),['O-O']]],
  nicht:[[()=>zuege('Weiß rochiert.',START),[]],[()=>zuege('Weiß rochiert lang.',ITAL),[]]]},
 'genannter Zug steht schon auf dem Brett':{
  greift:[[()=>kurz('Nach 10...a6 ist e5 frei.',PF)[0].l,['a6']],[()=>kurz('Nach ...a6 zieht der Läufer nach a4 zurück.',SPAN6).map(s=>[s.l,s.z])[0],[['a6'],['Ba4']]]],
  nicht:[[()=>kurz('Nach 3...a6 kommt Lxc6.',VOR_A6).map(s=>[s.l,s.z])[0],[[],['a6','Bxc6']]],[()=>kurz('Nach 10...h6 ist e5 frei.',PF)[0].l,[]]]},
 'Zugfolge baut auf Satz und Absatz auf':{
  greift:[[()=>zuege('Weiß spielt 1.e4. Schwarz antwortet 1...e5.',START),['e4','e5']],[()=>zuege('2.Sf3 greift e5 an. Dann folgt 2...Sc6.',E4E5),['Nf3','Nc6']]],
  nicht:[[()=>zuege('Weiß spielt 1.e4.\nSchwarz antwortet 1...e5.',START),['e4']],[()=>zuege('Nimmt der Springer f3 den Bauern e5, wird es scharf. Dann folgt Sxe5.',ITAL),['Nxe5','Nxe5']]]},
 'Varianten':{
  greift:[[()=>[istVariante('Nimmt der Läufer ihn, wird e5 frei.'),istVariante('Nach 3...a6?'),istVariante('Würde Schwarz a6 spielen, folgt Lxc6.')],[true,true,true]],
   [()=>kurz('Nach 3...a6? kommt Lxc6.',VOR_A6)[0].v,true]],
  nicht:[[()=>[istVariante('Nach 10...a6 tauschst du auf d6.'),istVariante('Jetzt tauscht Weiß, dann kommt Sf3.')],[false,false]],[()=>istVariante('Der Springer c6 hält e5 und d4.'),false]]},
 // ZG.4: Regeln aus der Liste der nicht aufgelösten Wendungen (tools/zeigen-abdeckung.mjs, docs/zeigen.md)
 'Pronomen nach einem Zug auf dem Brett':{
  greift:[[()=>pfeile('Sf6. Er greift e4 an.',SF6,{seite:'w',letzter:'Nf6'}),['f6e4']],
   // Blickschule (bs-162kpe1): zwei Ziele mit Besitzwort, das zweite nach „und“
   [()=>pfeile('Sein Springer auf c6 greift deinen Bauern auf a7 und deine Dame auf d8 an.','r1bq1rk1/ppp2ppp/2N5/1BbpP3/4n3/4B3/PPP2PPP/RN1QK2R b KQ - 0 1',{seite:'b',letzter:'Nxc6'}),['c6a7','c6d8']],[()=>pfeile('Mit ...c5 greift Schwarz sofort deinen Bauern d4 an.',nach('d4 d5 Bf4 c5'),{seite:'w'}),['c5d4']]],
  nicht:[[()=>pfeile('Er greift e4 an.',SF6,{seite:'w'}),[]],[()=>pfeile('Der Läufer e2 deckt f1, und deine Dame auf d1 deckt e1.',nach('e4 e5 Be2 Nc6')),['e2f1','d1e1']],[()=>pfeile('Sf6. Er greift d4 an.',SF6,{seite:'w',letzter:'Nf6'}),[]]]},
 'Satz beginnt mit der Beziehung':{
  greift:[[()=>pfeile('Deckt e5.',NC6,{letzter:'Nc6'}),['c6e5']],[()=>pfeile('Der Springer f3 ist gut entwickelt. Greift e5 an.',NC6),['f3e5']]],
  nicht:[[()=>pfeile('Wer deckt e5?',NC6,{letzter:'Nc6'}),[]],[()=>pfeile('Deckt e5.',NC6),[]]]},
 'Verneinte Beziehung ohne Pfeil':{
  greift:[[()=>[pfeile('Der Springer c6 deckt e5 nicht mehr.',NC6),pfeile('Der Springer c6 deckt e5.',NC6)],[[],['c6e5']]],[()=>schritte('Kein Läufer deckt b2.',nach('d4 d5 Bf4 c5'))[0].verneint.length,1]],
  nicht:[[()=>pfeile('Der Springer c6 deckt e5, nicht aber d5.',NC6),['c6e5']],[()=>pfeile('Der Springer f3 greift e5 an, und Schwarz kann nichts tun.',NC6),['f3e5']]]},
 'Plan einer Seite (die andere setzt aus)':{
  greift:[[()=>zuege('Danach folgen Sf3, Lc4 und 0-0.',E4E5),['Nf3','Bc4','O-O']],[()=>schritte('Danach folgen Sf3, Lc4 und 0-0.',E4E5)[0].zuege.map(z=>!!z.plan&&z.variante),[false,true,true]]],
  nicht:[[()=>zuege('Danach folgen Sf3 oder Lc4.',E4E5),['Nf3']],[()=>zuege('Lg5 fesselt, und dann kommt ...h6, ...g5.',nach('d4 d5 c4 e6 Nc3 Nf6')),['Bg5','h6']]]},
 'Drohung und Plan des Gegners':{
  greift:[[()=>zuege('Jetzt droht ...a6.',nach('e4 e5 Nf3 Nc6 Bb5 Nf6')),['a6']],[()=>zuege('Gegen ...Db6 brauchst du einen Plan.',nach('d4 d5 Bf4 c5 e3 Nc6')),['Qb6']]],
  nicht:[[()=>zuege('Nach ...c5 hat Schwarz d5 geschwächt.',nach('d4 d5 Bf4 Nf6 e3 e6')),[]],[()=>zuege('Jetzt droht ...a6.',SPAN6),[]]]},
 'Figur in Kurzform („den Sc6“)':{
  greift:[[()=>[pfeile('Der Läufer b5 greift den Sc6 an.',SPAN),figuren('Der Läufer b5 greift den Sc6 an.',SPAN)],[['b5c6'],['b5','c6']]],[()=>pfeile('Der Läufer g5 greift den Sf6 an.',nach('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7')),['g5f6']]],
  nicht:[[()=>zuege('Den Lc4 spielst du jetzt.',NC6),['Bc4']],[()=>[figuren('Der Läufer b5 greift den Sd5 an.',SPAN),zuege('Der Läufer b5 greift den Sd5 an.',SPAN)],[['b5'],[]]]]},
 'Ziel als Gattung („greift die Dame an“)':{
  greift:[[()=>pfeile('g6. Er greift die Dame an.','rnbqkbnr/pppp3p/6p1/4p2Q/4P3/8/PPPP1PPP/RNB1KB1R w KQkq - 0 5',{letzter:'g6'}),['g6h5']],[()=>pfeile('Der Läufer b5 greift den Springer an.',SPAN),['b5c6']]],
  nicht:[[()=>pfeile('Der Springer f3 greift den Läufer an.',ITAL),[]],[()=>pfeile('Der Springer f3 deckt den Bauern.',ITAL),[]]]},
 // ZG.10: Farbe aus dem Text, aus dem eigenen letzten Zug oder (Satz nur aus der Figur) die eigene; sonst nur die einzige ihrer Art
 'Bestimmte Figur ohne Feld („Der Turm.“, „Sein König“)':{
  greift:[[()=>figuren('Der Turm.',TURM,{seite:'w'}),['a1']],[()=>figuren('Der a-Bauer.',START,{seite:'w'}),['a2']],
   [()=>figuren('Sein König steht in der Mitte.',START,{seite:'w'}),['e8']],[()=>figuren('Auch gut. Der Springer ist am Ziel.',NF3,{seite:'w',letzter:'Nf3'}),['f3']],
   [()=>figuren('Achtung: Was greift seine Dame an?',DAME,{seite:'b'}),['d1']],
   // Farbe aus dem Verb (ZG.10 vierter Teil): „Greif … an“ meint die gegnerische Figur
   [()=>figuren('Greif den Springer an.','4k3/8/2n5/8/8/8/PPP5/4K3 w - - 0 1',{seite:'w'}),['c6']]],
  // ohne Farbe nichts, auch wenn es nur eine Figur der Art gibt; ebenso nicht, wenn der Satz sagt, dass sie weg ist
  nicht:[[()=>figuren('Der Turm.',START,{seite:'w'}),[]],
   [()=>figuren('Schwarz gewinnt die Dame.','4k3/8/8/8/8/8/8/3qK3 w - - 0 1',{seite:'b'}),[]],[()=>figuren('Dein Springer ist weg.',TURM.replace('R3K3','R3K1N1'),{seite:'w'}),[]],
   [()=>figuren('Die Türme gehören zusammen.',TURM,{seite:'w'}),[]],[()=>figuren('Der zweite Springer.','4k3/8/2n5/8/8/8/PPP5/4K3 w - - 0 1',{seite:'w'}),[]],
   // im Tipp ist der letzte Zug der des Gegners: „Der Springer“ meint dann nicht ihn
   [()=>figuren('Der Springer geht über den Rand.',nach('e4 Nf6'),{seite:'w',letzter:'Nf6'}),[]],
   [()=>figuren('Schwarz wartet, und sein König steht sicher.',START,{seite:'w'}),[]]]},
 // ZG.10 Tipp mit gesuchtem Zug (ziel): die ziehende Figur unter gleichen – Nominativ, bloßer Name, dein…, „mit dem …“, Akkusativ nach
 // Bring/Entwickle/Zieh; nie nach Greif (gegnerische Figur), nicht nach Verneinung oder im Nebensatz, Linie und Art müssen passen
 'Tipp: Figur des gesuchten Zugs („Der Springer geht über den Rand.“)':{
  greift:[[()=>figuren('Der Springer geht über den Rand.',nach('e4 Nf6'),{seite:'w',letzter:'Nf6',ziel:'Na3'}),['b1']],
   [()=>figuren('Der andere Läufer.',START,{seite:'w',ziel:'e3'}),[]],[()=>figuren('Der andere Läufer.',nach('e4 e5'),{seite:'w',ziel:'Bc4'}),['f1']],
   [()=>figuren('f-Bauer.',START,{seite:'w',ziel:'f4'}),['f2']],[()=>figuren('Vorwärts mit dem e-Bauern.',START,{seite:'w',ziel:'e4'}),['e2']],
   [()=>figuren('Mit der Dame.',nach('e4 d5 exd5'),{seite:'b',ziel:'Qxd5'}),['d8']],[()=>figuren('Erst der König.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5'),{seite:'w',ziel:'O-O'}),['e1']],
   [()=>figuren('Entwickle den Springer.',START,{seite:'w',ziel:'Nf3'}),['g1']],[()=>figuren('Die Dame steht ungedeckt, dein Springer hilft.',START,{seite:'w',ziel:'Nc3'}),['b1']],
   // der Satz umschreibt den Zug selbst: im Tipp verdeckt, die Figur bleibt markiert
   [()=>{const F='4k3/8/8/3n4/4P3/8/8/4K3 w - - 0 1',S=schritte('Der Bauer schlägt den Springer.',F,{seite:'w',ziel:'exd5'});return[S[0].zuege.map(z=>z.san),verdeckt(S,F,'w')[0].figuren.map(x=>x.feld)]},[['exd5'],['e4']]],
   // Nimm/Schlag/Hol dir im Tipp: die Figur, die der gesuchte Zug schlägt (auch wenn der Satz den Zug umschreibt; en passant neben dem Ziel)
   [()=>{const F='4k3/8/5n2/4P3/8/2n5/8/4K3 w - - 0 1',S=schritte('Nimm den Springer.',F,{seite:'w',ziel:'exf6'});return verdeckt(S,F,'w')[0].figuren.map(x=>[x.feld,x.farbe])},[['f6','b']]],
   [()=>figuren('Nimm seinen Bauern.','4k3/pp6/8/3p4/4P3/8/8/4K3 w - - 0 1',{seite:'w',ziel:'exd5'}),['d5']],
   [()=>figuren('Schlag den Bauern.','4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',{seite:'w',ziel:'exd6'}),['d5']],
   // Tausch im Tipp: die Figur, die der gesuchte Zug schlägt (sweschnikow-main, caro-zweispringer); Fessle: die, die er angreift
   [()=>figuren('Tausche den Springer.','4k3/8/4b3/3N4/8/2N5/8/4K3 b - - 0 1',{seite:'b',ziel:'Bxd5'}),['d5']],
   [()=>figuren('Tausch den Springer, bevor er springt.','4k3/8/5n2/8/4N3/2N5/8/4K3 b - - 0 1',{seite:'b',ziel:'Nxe4'}),['e4']],
   [()=>figuren('Fessle den Springer.',nach('e4 e5 Nf3 d6 d4'),{seite:'b',ziel:'Bg4'}),['f3']]],
  nicht:[[()=>figuren('Der Springer geht über den Rand.',nach('e4 Nf6'),{seite:'w',letzter:'Nf6'}),[]],
   // nach Greif nie die eigene Figur des Zugs; die gegnerische Dame d8 markiert bestimmt() aus dem Verb, nicht die eigene h5
   [()=>figuren('Greif den Springer an.',nach('e4 e5 Nf3 Nc6'),{seite:'w',ziel:'Nc3'}),[]],[()=>figuren('Greif die Dame an.',nach('e4 e5 Qh5 Nc6'),{seite:'w',ziel:'Qf3'}),['d8']],
   [()=>figuren('Nicht mit der Dame, sonst nimmt der Läufer sie.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5'),{seite:'w',ziel:'Bb5'}),[]],
   [()=>figuren('Vorwärts mit dem e-Bauern.',START,{seite:'w',ziel:'d4'}),[]],[()=>figuren('Der Springer.',START,{seite:'w',ziel:'Nh3x'}),[]],
   [()=>figuren('Tausche erst die Damen.','3qk3/8/8/8/8/8/8/3QK3 w - - 0 1',{seite:'w',ziel:'Qxd8+'}),[]],
   [()=>figuren('Der schwarze Springer steht schlecht.',START,{seite:'w',ziel:'Nf3'}),[]],
   // nicht der Lernende („Sonst nimmt er …“) oder eine andere Art als die geschlagene: keine Marke
   [()=>{const F='4k3/8/5n2/4P3/8/2n5/8/4K3 w - - 0 1',S=schritte('Sonst nimmt er den Springer.',F,{seite:'w',ziel:'exf6'});return verdeckt(S,F,'w')[0].figuren.map(x=>x.feld)},[]],
   [()=>figuren('Nimm den Läufer.','4k3/8/5n2/4P3/8/b7/8/4K3 w - - 0 1',{seite:'w',ziel:'exf6'}),[]],
   // Tausch ohne gesuchten Zug (eigene oder gegnerische?), „gegen“ zwischen Verb und Figur, Mehrzahl; Fessle ohne Zug unter zwei Springern
   [()=>figuren('Tausche den Springer.','4k3/8/4b3/3N4/8/8/8/4K3 b - - 0 1',{seite:'b'}),[]],
   [()=>figuren('Tausche den Läufer gegen den Springer.','4k3/8/4b3/3N4/8/2N5/8/4K3 b - - 0 1',{seite:'b',ziel:'Bxd5'}),[]],
   [()=>figuren('Tausche die Springer.','4k3/8/5n2/4N3/8/2N5/8/4K3 b - - 0 1',{seite:'b',ziel:'Nxe5'}),[]],
   [()=>figuren('Fessle den Springer.',nach('e4 e5 Nf3 d6 d4'),{seite:'b'}),[]]]},
 // ZG.10 vierter Teil: Figur ohne Farbe – das Verb, mit dem der Lernende auf sie wirkt (bring → eigen, greif/jag → gegnerisch,
 // nimm/hol dir → die gegnerische, die man schlagen kann; „mit dem …“ eigen, „gegen die …“ gegnerisch), im Nominativ die Beziehung
 // im Satz (angegriffen, gibt Schach); unter zwei gleichen nur eine Beziehung, die am Brett stimmt
 'Figur ohne Farbe: Verb und Beziehung („Wie bringst du den König in Sicherheit?“)':{
  greift:[[()=>figuren('Wie bringst du den König in Sicherheit?',nach('e4 e5 Nf3 Nc6 Bc4 Bc5'),{seite:'w'}),['e1']],
   [()=>figuren('Wie greifst du die Dame mit dem Springer an?','4k3/8/3q4/8/8/8/8/1N1QK3 w - - 0 1',{seite:'w'}),['d6','b1']],
   [()=>figuren('Bring die nächste Figur mit Tempo gegen die Dame.',nach('e4 e5 Qh5 Nc6'),{seite:'w'}),['d8']],
   [()=>figuren('Der Läufer ist angegriffen. Wohin?',nach('e4 e5 Nf3 Nc6 Bb5 a6'),{seite:'w'}),['b5']],
   [()=>figuren('Der Läufer gibt Schach. Wie nimmst du?','4k3/5B2/8/8/8/8/8/2B1K3 b - - 0 1',{seite:'b'}),['f7']],
   [()=>figuren('Hol dir den Bauern.',nach('e4 d5'),{seite:'w'}),['d5']],[()=>figuren('Wie holst du den Bauern zurück?',nach('d4 d5 c4 dxc4 e3 b5'),{seite:'w'}),['c4']],
   [()=>figuren('Entwickle den Springer nach f3.',START,{seite:'w'}),['g1']]],
  nicht:[[()=>figuren('Wohin mit dem Läufer?',START,{seite:'w'}),[]],[()=>figuren('Der König ist noch in der Mitte.',START,{seite:'w'}),[]],
   // Er oder Schwarz handelt, nicht der Lernende („Holt Schwarz“, „Schlägt er“ sind keine Befehle)
   [()=>figuren('Holt Schwarz den Bauern mit der Dame zurück, steht sie gut.',nach('e4 e5'),{seite:'w'}),[]],
   [()=>figuren('Schlägt er mit dem Läufer zurück, ist alles gut.',nach('e4 e5'),{seite:'w'}),[]],
   // direkt nach dem eigenen Schlagzug beschreibt „Du nimmst den Läufer.“ ihn: der andere Läufer e6 ist nicht gemeint
   [()=>figuren('Du nimmst den Läufer.','8/5k2/4B3/8/8/8/8/4K3 w - - 0 2',{seite:'b',letzter:'Kxf7'}),[]],
   // Tausch „gegen“, ein Ziel, das die Figur nicht erreicht, Zwischenwörter zwischen Verb und Figur
   [()=>figuren('Du tauschst den Läufer gegen den Springer.','4k3/8/8/8/8/8/8/1N2K3 b - - 0 1',{seite:'b'}),[]],
   [()=>figuren('Zieh den Springer nach b8 zurück.','4k3/8/8/5n2/8/8/8/4K3 b - - 0 1',{seite:'b'}),[]],
   [()=>figuren('Du nimmst und gibst den Bauern nicht zurück.',nach('e4 d5'),{seite:'w'}),[]],
   [()=>figuren('Hol die Dame aus der Ecke.',nach('e4 e5 Qh5 Nc6'),{seite:'w'}),[]]]},
 // ZG.10: Angriff durch den Zug – im Tipp der gesuchte (ziel), nach dem eigenen Zug dieser (letzter): die gegnerische Figur der Art,
 // die er angreift, auch unter zwei gleichen (Lektionen evans-main, blackburne, london-c5); nur wenn es genau eine ist
 'Angriff durch den Zug („Greif den Läufer an.“, „Du vertreibst den Springer.“)':{
  greift:[[()=>figuren('Greif den Läufer an.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4'),{seite:'w',letzter:'Bxb4',ziel:'c3'}),['b4']],
   [()=>figuren('Auch gut: Du vertreibst den Springer.',nach('e4 e5 Nf3 Nc6 Bc4 Nd4 c3'),{seite:'w',letzter:'c3'}),['d4']],
   [()=>figuren('Der Springer wird vertrieben.',nach('e4 Nf6 e5'),{seite:'w',letzter:'e5'}),['f6']],
   [()=>figuren('Auch gut: Du stellst den Läufer gleich zur Rede.',nach('d4 d5 Nf3 Nf6 Bf4 Bg4 h3'),{seite:'w',letzter:'h3'}),['g4']]],
  // ohne gesuchten Zug (Frage), nach dem Zug des Gegners, und wenn der Zug zwei Figuren der Art angreift: nichts
  nicht:[[()=>figuren('Greif den Läufer an.',nach('e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4'),{seite:'w',letzter:'Bxb4'}),[]],
   [()=>figuren('Der Springer wird vertrieben.',nach('e4 Nf6 e5'),{seite:'b',letzter:'e5'}),[]],
   [()=>figuren('Du vertreibst den Springer.','4k3/8/3n1n2/4P3/8/8/8/4K3 b - - 0 1',{seite:'w',letzter:'e5'}),[]]]},
 // ZG.10: Drohung oder Plan des Gegners mit ausgesetztem Zug und ein verworfener Zug („war nicht gut“, „Statt Lc5“) gelten nur
 // im Satz: der nächste beginnt wieder in der Stellung davor (Zieltext im Kofferpacken, Frage der Fehlerkarte)
 'Gedachter oder verworfener Zug: der nächste Satz beginnt in der Stellung davor':{
  greift:[[()=>{const f=nach('d4 d5'),S=schritte('Gegen ...c5 und ...Db6: der Angriff auf b2. Wer deckt b2?',f,{seite:'w'});return[S[0].zuege.map(z=>z.san),S[1].fen==f,S[1].felder.map(x=>x.feld)]},[['c5','Qb6'],true,['b2']]],
   [()=>{const S=schritte('Sg5 war nicht gut. Was greift der Springer f6 an?',SF6,{seite:'w'});return[S[0].variante,S[0].zuege.map(z=>z.san),S[1].fen==SF6,S[1].figuren.map(x=>x.feld)]},[true,['Ng5'],true,['f6']]],
   [()=>{const f=nach('e4 e5 Nf3 Nc6 Bc4'),S=schritte('Statt Lc5 spielst du jetzt etwas Aktives. Welche Figur greift den Bauern e4 an?',f,{seite:'b'});return[S[0].variante,S[1].fen==f]},[true,true]],
   [()=>{const f=nach('d4 d5'),S=schritte('Gegen ...Sc6: die häufigste Antwort. Wer deckt d4?',f,{seite:'w'});return S[1].fen==f},true]],
  // Plan einer Seite nach echtem Zug läuft weiter; nennt der nächste Satz eine Figur, die nur in der gedachten Stellung dort steht, ebenso
  nicht:[[()=>kurz('Statt zu nehmen, entwickelst du den Läufer.',ITAL,{seite:'w'})[0].v,false],
   [()=>pfeile('Danach folgen Sf3 und Lc4. Der Läufer c4 greift f7 an.',E4E5),['c4f7']],
   [()=>kurz('Gegen ...Sc6: die häufigste Antwort. Der Springer c6 steht seinem eigenen c-Bauern im Weg.',nach('d4 d5'),{seite:'w'})[1].fi,['c6']]]},
 // ZG.10: Konditional nach einem Vorspann mit Doppelpunkt und ein Zug, der „nicht geht“, sind Varianten; die Frage danach
 // spricht von der Stellung davor und behält bei ausstehendem Zug ihre Figur (Lektionen stafford, sizi-bdrachen-maroczy)
 'Konditional nach Vorspann und verneinter Zug: Variante, die Frage danach bleibt sichtbar':{
  greift:[[()=>{const f='r1bqk2r/ppp2pp1/2p2n2/2b4p/4P3/3P4/PPP1BPPP/RNBQK2R w KQkq - 0 7',S=schritte('Noch eine Falle: Rochierst du jetzt, stürmt er über die h-Linie. Wie vertreibst du stattdessen den Läufer c5?',f,{seite:'w'});
    return[S[0].variante,S[0].zuege.map(z=>z.san),S[1].fen==f,verdeckt(S,f,'w')[1].figuren.map(x=>x.feld)]},[true,['O-O'],true,['c5']]],
   [()=>{const f='r1bq1rk1/pp1pppbp/2n2np1/8/2PNP3/2N1B3/PP2BPPP/R2QK2R b KQ - 6 8',S=schritte('...d5 geht vorerst nicht. Wie entwickelst du deinen Läufer c8?',f,{seite:'b',letzter:'Be2'});
    return[S[0].variante,S[0].zuege.map(z=>z.san),S[1].fen==f,verdeckt(S,f,'b')[1].figuren.map(x=>x.feld)]},[true,['d5'],true,['c8']]]],
  // Vorspann mit Füllwort statt Verb, „geht nicht“ ohne Zug am Satzanfang: kein Konditional, die Züge gelten weiter
  nicht:[[()=>kurz('Merke: Jetzt tauscht Weiß, dann kommt Sf3.',E4E5,{seite:'w'}).map(x=>[x.v,x.z]),[[false,['Nf3']]]],
   [()=>kurz('Nach 4.c3 geht ...d5 nicht mehr.',ITAL,{seite:'w'}).map(x=>[x.v,x.z[0]]),[[false,'c3']]]]},
 'Ziele anderer Lektionen („In anderen Lektionen ist hier …“: nur Zielfelder, Stellung der Karte)':{
  greift:[[()=>{const S=schritte('Ziel: Zweispringer mit 4.d3: der ruhige Weg (Hauptvariante). In anderen Lektionen ist hier Ng5 oder d4 das Ziel.',SF6,{seite:'w'});return[S[0].zuege.map(z=>z.san),S[1].fen==SF6,S[1].zuege.length,S[1].felder.map(x=>x.feld)]},[['d3'],true,0,['g5','d4']]],
   [()=>kurz('In anderen Lektionen ist hier 0-0 das Ziel.',ITAL,{seite:'w'}).map(x=>[x.z,x.f]),[[[],['g1']]]]],
  nicht:[[()=>zuege('In dieser Lektion folgt 4.c3.',ITAL,{seite:'w'}),['c3']],
   [()=>zuege('Nach 4.c3 Sf6 spielst du in anderen Lektionen 5.d4.',ITAL,{seite:'w'}),['c3','Nf6','d4']]]},
 'Aufzählung von Eröffnungen mit „gegen“ (Zug mit Nummer ist eine Wahl)':{
  greift:[[()=>kurz('Gegen 1.e4 spielst du Caro-Kann, gegen 1.d4 Slawisch, gegen alles andere ...d5 und ...c6.',START,{seite:'b'}).map(x=>[x.z,x.f]),[[[],['e4','d4','d5','c6']]]],
   [()=>kurz('Gegen 1.d4 und gegen 1.c4 spielst du ...d5.',START,{seite:'b'}).map(x=>[x.z,x.f]),[[[],['d4','c4','d5']]]]],
  nicht:[[()=>zuege('Gegen 1.e4 spielst du Caro-Kann: 1...c6.',START,{seite:'b'}),['e4','c6']],
   [()=>zuege('Gegen 3.Sd2 spielst du 3...c5.',nach('e4 e6 d4 d5'),{seite:'b'}),['Nd2','c5']]]},
};
const TURM='4k2r/8/8/8/8/8/8/R3K3 w - - 0 1';
const SF6=nach('e4 e5 Nf3 Nc6 Bc4 Nf6'),NC6=nach('e4 e5 Nf3 Nc6');
for(const[name,{greift,nicht}]of Object.entries(REGELN))test('Regel: '+name,()=>{
 assert.ok(greift.length>=2&&nicht.length>=2);
 greift.forEach(([f,soll],i)=>assert.deepEqual(f(),soll,`greift ${i+1}`));nicht.forEach(([f,soll],i)=>assert.deepEqual(f(),soll,`nicht ${i+1}`))});

test('Variante: Züge gelten nur im Satz, danach wieder die echte Stellung',()=>{
 const S=schritte('Nimmt der Springer f3 den Bauern e5, wird es scharf. Dann folgt Sxe5.',ITAL);
 assert.equal(S[0].zuege[0].variante,true);assert.equal(S[1].zuege[0].variante,false);assert.equal(S[1].zuege[0].fenVor,ITAL)});

test('Fehlerkarte bei ausstehendem Zug: der verworfene Zug verdeckt die Frage nicht (ZG.10)',()=>{
 const P=vorfuehrung('Aus deiner Partie: Sg5 war nicht gut. Was greift der Springer f6 an?',{fen:SF6,seite:'w',eingabe:{fen:SF6,seite:'w'}}).bilder;
 assert.ok(P.every(b=>b.zug==null&&b.fen==SF6));assert.deepEqual(P.at(-1).figuren,['f6'])});

test('Nichts Falsches zeigen: jeder Zug regelgerecht, jeder Pfeil stimmt am Brett',()=>{
 const T=['Der Springer c6 hält e5 und d4. Nimmt der Läufer ihn, wird e5 ein guter Platz für deinen Springer. Nach 10...a6 tauschst du erst auf d6 (11.Lxd6 Dxd6) und ziehst den Läufer nach e2 zurück.',
  'Der Läufer c4 zielt auf f7, der Springer f3 greift e5 an und der Läufer c5 hält f2.','1.e4 e5 2.Sf3 Sc6 3.Lb5 a6 4.La4 Sf6 5.0-0',
  '2.Sf3 greift e5 an. Er hält auch d4.','Nimmt der Springer f3 den Bauern e5, greift er f7 an. Der Springer f3 hält d4.'];
 for(const[t,f]of[[T[0],PF],[T[1],ITAL],[T[2],START],[T[3],E4E5],[T[4],ITAL]])for(const s of schritte(t,f)){
  for(const z of s.zuege){const c=new Chess(z.fenVor);assert.equal(c.move(z.san).after,z.fenNach)}
  // Marken gelten in genau der Stellung: Satzbeginn plus die ersten z Züge des Satzes
  const bei=n=>n?s.zuege[n-1].fenNach:s.fen;if(s.zuege.length)assert.equal(s.zuege[0].fenVor,s.fen);
  for(const p of s.pfeile)assert.ok(beziehung(bei(p.z),p.von,p.nach,p.art),p.von+p.nach);
  for(const x of s.figuren){const g=new Chess(bei(x.z)).get(x.feld);assert.ok(g&&g.type==x.figur&&g.color==x.farbe,x.feld)}}
 assert.deepEqual(pfeile(T[1],ITAL),['c4f7','f3e5','c5f2']);
 // Satz 2 hat keine eigenen Züge: sein Pfeil gilt erst nach 2.Sf3 aus Satz 1, also ab s.fen
 const S=schritte(T[3],E4E5);assert.deepEqual(S[1].pfeile.map(p=>[p.von+p.nach,p.z]),[['f3d4',0]]);assert.equal(S[1].fen,S[0].zuege[0].fenNach);
 const V=schritte(T[4],ITAL);assert.deepEqual(V[0].pfeile.map(p=>[p.von+p.nach,p.z]),[['e5f7',1]]);assert.equal(V[1].fen,ITAL);assert.deepEqual(V[1].pfeile.map(p=>p.von+p.nach),['f3d4']);assert.deepEqual(zuege(T[2],START),['e4','e5','Nf3','Nc6','Bb5','a6','Ba4','Nf6','O-O'])});

test('EPD ohne Zugnummern und zugNr',()=>{const epd=PF.split(' ').slice(0,4).join(' ');
 assert.deepEqual(zuege('Nach 10...a6 tauschst du erst auf d6.',epd),['Bxd6']);
 assert.deepEqual(kurz('Nach 10...a6 ist e5 frei.',epd,{zugNr:11})[0].l,['a6']);assert.deepEqual(kurz('Nach 10...a6 ist e5 frei.',epd,{zugNr:12})[0].l,[])});

test('Zug steht schon auf dem Brett: „Se5“ wird nicht als Schlag des Gegners gedeutet',()=>{
 const text='Se5 greift den Springer auf c6 an, deckt den Läufer auf d3 und bereitet f4 vor.';
 const nach='r1b2rk1/pp2qppp/2nbpn2/2ppN3/3P4/2PBP1B1/PP1N1PPP/R2QK2R b KQ - 7 9',vor='r1b2rk1/pp2qppp/2nbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQ - 6 9';
 for(const opt of [{seite:'w'},{seite:'w',letzter:'Ne5'}]){const [r]=schritte(text,nach,opt);assert.deepEqual(r.zuege,[]);assert.deepEqual(r.pfeile.map(p=>p.von+p.nach).sort(),['e5c6','e5d3'])}
 assert.deepEqual(schritte(text,vor,{seite:'w'})[0].zuege.map(z=>z.san),['Ne5'],'vor dem Zug wird er gespielt');
 assert.deepEqual(schritte('Sxe5 schlägt den Springer.',nach,{seite:'b'})[0].zuege.map(z=>z.san),['Nxe5'],'mit x bleibt es der Schlagzug')});
