// KG.2 warnung: nur echte grobe Fehler (Figur ungedeckt eingestellt, Dame angegriffen, Matt in einem Zug zugelassen),
// höchstens dreimal je Partie, Grund statt besserem Zug.
import {test} from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {warnung,geschenkt,zug,zufall} from '../kinder/gegner.js';

const nach=z=>{const c=new Chess();for(const m of z.split(' ').filter(Boolean))c.move(m);return c.fen()};
const art=(fen,u)=>warnung(fen,u)?.art??null;

const cpuMs=()=>{const u=process.cpuUsage();return(u.user+u.system)/1000};   // Rechenzeit statt Uhrzeit: hält auch auf einem ausgelasteten Rechner
test('warnt vor den drei groben Fehlern',()=>{
 // 1.d4 e5 2.Lg5?? – der Läufer steht ungedeckt, die Dame d8 nimmt ihn.
 let w=warnung(nach('d4 e5'),'c1g5');assert.equal(w.art,'figur');assert.deepEqual(w.felder,['g5','d8']);assert.match(w.text.k8,/Läufer ist nicht gedeckt/);
 // 1.e4 e5 2.Sf3 Sc6 3.Sxe5?? – Springer gegen Bauer.
 assert.equal(art(nach('e4 e5 Nf3 Nc6'),'f3e5'),'figur');
 // 1.e4 d5 2.Dg4?? – Lc8 nimmt die Dame.
 w=warnung(nach('e4 d5'),'d1g4');assert.equal(w.art,'dame');assert.deepEqual(w.felder,['g4','c8']);
 // Die angegriffene Dame bleibt stehen (1.e4 d5 2.exd5 Dxd5 3.Sc3 Sf6??): der Springer ist die kleinere Figur.
 w=warnung(nach('e4 d5 exd5 Qxd5 Nc3'),'g8f6');assert.equal(w.art,'dame');assert.equal(w.text.k8,'Achtung! Eine kleinere Figur kann deine Dame schlagen.');
 // 1.f3 e5 2.g4?? Dh4#.
 w=warnung(nach('f3 e5'),'g2g4');assert.equal(w.art,'matt');assert.deepEqual(w.felder,['h4','e1'])});

test('schweigt bei guten, gleichen und unvermeidbaren Zügen',()=>{
 assert.equal(art(nach(''),'e2e4'),null);
 assert.equal(art(nach('e4 e5 Qh5 Nc6 Bc4 Nf6'),'h5f7'),null,'eigenes Matt');
 assert.equal(art('4k3/8/8/3q4/8/8/3Q4/4K3 w - - 0 1','d2d5'),null,'Damentausch');
 assert.equal(art('4k3/8/4p3/3pn3/8/8/1B6/3QK3 w - - 0 1','b2e5'),null,'gewinnt einen Springer');
 assert.equal(art(nach('e4 d5'),'a2a3'),null,'nur ein Bauer hängt');
 assert.equal(art('4k3/8/8/8/1Q6/3n4/8/4K3 w - - 0 1','e1d2'),null,'Gabel mit Schach: jeder Zug kostet die Dame');
 assert.equal(art('7r/2k5/2Q5/p3NP2/P7/4B1R1/4KP1P/RN3B2 b - - 4 43','c7b8'),null,'jeder Zug lässt Matt zu');
 assert.equal(art(nach(''),'e2e5'),null,'unmöglicher Zug');assert.equal(art('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1','h8g8'),null)});

test('nur ein Halbzug und nur legale Schläge: keine Gabeln, keine gefesselten Angreifer, keine Fallen',()=>{
 // 10…c5 erlaubt Sc7+ mit Gabel (geschenkt sieht das nach zwei Halbzügen) – keine ungedeckte Figur, also keine Warnung.
 const gabel='rn1qkbnr/1b1ppp1p/pPp5/3N2p1/3P4/1P5N/2PBPPPP/R2QKB1R b KQkq - 1 10';
 assert.equal(geschenkt(gabel,'c6c5'),true);assert.equal(art(gabel,'c6c5'),null);
 // Lc5 wird nur vom gefesselten Springer d7 „angegriffen“.
 assert.equal(art('4k3/3n4/8/1B6/8/8/5B2/4K3 w - - 0 1','f2c5'),null);
 // De6: der Bauer d7 ist gefesselt (Lb5), schlagen kann nur der Turm h6 – der Text nennt den Turm, nicht den Bauern.
 const w=warnung('4k3/3pp3/7r/1B3Q2/8/8/8/4R1K1 w - - 0 1','f5e6');assert.deepEqual(w.felder,['e6','h6']);
 assert.equal(w.text.k8,'Achtung! Ein Turm kann deine Dame schlagen.');
 // Dc6: Txc6 erlaubt Td8# – ein Opfer, kein Fehler.
 assert.equal(art('2r3k1/5ppp/8/8/Q7/8/5PPP/3R2K1 w - - 0 1','a4c6'),null)});

test('höchstens dreimal je Partie, dieselbe Frage zählt nicht neu',()=>{
 const g={},F=[[nach('d4 e5'),'c1g5'],[nach('e4 d5'),'d1g4'],[nach('f3 e5'),'g2g4'],[nach('e4 e5 Nf3 Nc6'),'f3e5']];
 const a=warnung(...F[0],{gedaechtnis:g});assert.equal(warnung(...F[0],{gedaechtnis:g}),a);assert.equal(g.warnungen,1);
 assert.ok(warnung(...F[1],{gedaechtnis:g}));assert.equal(warnung(nach(''),'e2e4',{gedaechtnis:g}),null);assert.ok(warnung(...F[2],{gedaechtnis:g}));
 assert.equal(g.warnungen,3);assert.equal(warnung(...F[3],{gedaechtnis:g}),null);assert.equal(warnung(...F[0],{gedaechtnis:g}),null);
 assert.ok(warnung(...F[3]),'ohne Gedächtnis keine Grenze')});

test('in Kinderpartien: jede Warnung stimmt am Brett, kurzer Text ohne Felder und ohne besseren Zug, schnell',()=>{
 let n=0,max=0;const arten=new Set();
 // Mit Gedächtnis verschenkt der Gegner ab und zu etwas (höchstens eins in vier Zügen) – das gibt Stoff für Warnungen.
 for(let p=0;p<4;p++){const c=new Chess(),rng=zufall(500+p),g={w:{},b:{}};
  while(!c.isGameOver()&&c.history().length<80){const fen=c.fen(),u=zug(fen,{staerke:1+p%3,rng,gedaechtnis:g[c.turn()]}),t=cpuMs(),w=warnung(fen,u);
   max=Math.max(max,cpuMs()-t);c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});if(!w)continue;n++;arten.add(w.art);
   for(const s of Object.values(w.text)){assert.ok(s.split(/\s+/).length<=12,s);assert.doesNotMatch(s,/[a-h][1-8]|besser|zieh/i,s)}
   const antwort=c.moves({verbose:true});
   if(w.art=='matt')assert.ok(antwort.some(m=>{if(m.to!=w.felder[0])return false;c.move(m);const t=c.isCheckmate();c.undo();return t}),fen+' '+u);
   else{for(const a of w.felder.slice(1))assert.ok(antwort.some(m=>m.from==a&&m.to==w.felder[0]),fen+' '+u+' '+a);assert.equal(c.get(w.felder[0]).type=='q',w.art=='dame')}}}
 assert.ok(n>=15,'nur '+n+' Warnungen');assert.ok(arten.has('figur')&&arten.has('dame'),[...arten].join());
 assert.ok(max<300,'langsamste Warnung '+max.toFixed(0)+' ms')});
