// ZG.2: Ablauf der Vorführung (zeigen.js) und Vorführung auf dem Brett (board.js, mit einem kleinen Ersatz-DOM).
import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {schritte,ablauf,ZFARBE} from '../zeigen.js';

const PF='r2q1rk1/1p3ppp/p1nbpn2/1B1p1b2/P2P4/2P2NB1/1P1N1PPP/R2QK2R w KQ - 0 11',START=new Chess().fen();
const T='Der Springer c6 hält e5 und d4. Nimmt der Läufer ihn, wird e5 ein guter Platz für deinen Springer. Nach 10...a6 tauschst du erst auf d6 (11.Lxd6 Dxd6) und ziehst den Läufer nach e2 zurück.';

test('Ablauf Pflichtfall: Marken je Satz, Variante, Zugfolge Zug um Zug',()=>{
 const S=schritte(T,PF,{seite:'w'}),A=ablauf(S,{last:{from:'a7',to:'a6'}});
 assert.deepEqual(A.map(b=>[b.satz,b.zug]),[[0,null],[1,null],[1,'Bxc6'],[2,null],[2,'Bxd6'],[2,'Qxd6'],[2,'Be2']]);
 assert.deepEqual(A[0].figuren,['c6']);assert.deepEqual(A[0].pfeile,[['c6','e5',ZFARBE['hält']],['c6','d4',ZFARBE['hält']]]);
 assert.ok(!A[0].felder.includes('c6'),'Figur nicht zugleich als Feld');assert.deepEqual(A[0].last,{from:'a7',to:'a6'});
 // Variante: Kennzeichen an beiden Bildern; der nächste Satz beginnt wieder bei der echten Stellung
 assert.ok(A[1].variante&&A[2].variante);assert.deepEqual(A[2].last,{from:'b5',to:'c6'});assert.equal(A[3].fen,PF);assert.equal(A[3].variante,false);
 assert.deepEqual(A[3].letzt,['a6'],'der Zug, der schon steht, ist als letzter Zug markiert');
 // Zug um Zug: jedes Bild ist die Stellung nach seinem Zug, sichtbarer letzter Zug, etwa 1,2 s
 const z=S[2].zuege;for(let k=0;k<3;k++){const b=A[4+k];assert.equal(b.fen,z[k].fenNach);assert.deepEqual(b.last,{from:z[k].von,to:z[k].nach});assert.equal(b.ms,1200)}
 assert.equal(A[1].fen,PF,'die Variante startet bei der Stellung zu Satzbeginn')});

test('Ablauf: Marken erscheinen ab ihrem Zug und bleiben im Satz stehen',()=>{
 const A=ablauf(schritte('Nach 1.e4 e5 2.Sf3 greift der Springer e5 an.',START));
 assert.deepEqual(A.map(b=>b.zug),[null,'e4','e5','Nf3']);
 assert.deepEqual(A.map(b=>b.felder.includes('e5')),[false,false,false,true]);
 const S=schritte(T,PF,{seite:'w'}),B=ablauf(S);
 for(let i=1;i<B.length;i++)if(B[i].satz==B[i-1].satz)for(const k of ['felder','figuren','letzt'])for(const x of B[i-1][k])assert.ok(B[i][k].includes(x),k+' '+x)});

test('Ablauf: Zeit je Satz nach Länge, Züge mit fester Dauer; Text ohne Brettbezug ergibt nichts',()=>{
 const S=schritte(T,PF,{seite:'w'}),A=ablauf(S),dauer=i=>A.filter(b=>b.satz==i).reduce((s,b)=>s+b.ms,0);
 for(let i=0;i<3;i++)assert.ok(dauer(i)>=Math.max(1800,S[i].text.length*62)-1,'Satz '+i);
 const L=ablauf(S,{msZeichen:124});assert.ok(L[0].ms>A[0].ms,'langsamere Stimme, längere Sätze');assert.equal(L[4].ms,1200);
 assert.deepEqual(ablauf(schritte('Gut gemacht. Weiter so!',START)),[]);
 assert.equal(ablauf(schritte('Gut gemacht. Der Springer c6 hält e5.',PF)).length,2,'auch der leere Satz bekommt seine Zeit')});

// --- Brett mit Ersatz-DOM ---
class N{constructor(t){this.tagName=t;this.children=[];this.style={};this.dataset={};this.attrs={};this.className='';this.parent=null;this.ls={}}
 has(c){return this.className.split(/\s+/).includes(c)}
 get classList(){const n=this,add=c=>{if(!n.has(c))n.className=(n.className+' '+c).trim()},rm=c=>{n.className=n.className.split(/\s+/).filter(x=>x&&x!=c).join(' ')};
  return{add,remove:rm,toggle:(c,on)=>(on??!n.has(c))?add(c):rm(c),contains:c=>n.has(c)}}
 getBoundingClientRect(){return{left:0,top:0,width:800,height:800}}setPointerCapture(){}setAttribute(k,v){this.attrs[k]=v}addEventListener(t,f){(this.ls[t]??=[]).push(f)}after(){}focus(){}matches(){return false}
 append(...c){for(const x of c){x.parent=this;this.children.push(x)}}prepend(...c){for(const x of c){x.parent=this;this.children.unshift(x)}}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null}
 querySelectorAll(s){return this.children.filter(c=>s[0]=='.'?c.has(s.slice(1)):c.tagName==s)}querySelector(s){return this.querySelectorAll(s)[0]||null}}
globalThis.document={createElement:t=>new N(t),createElementNS:(n,t)=>new N(t)};globalThis.requestAnimationFrame=()=>0;
const {Board}=await import('../board.js');
const brett=()=>new Board(new N('div'));
const figuren=B=>Object.keys(B.pcs).sort().join(),soll=f=>{const o=[];for(const r of new Chess(f).board())for(const p of r)if(p)o.push(p.square);return o.sort().join()};
const marken=(B,c)=>B.el.querySelectorAll('.mk').filter(m=>m.has(c)).length;

test('Brett ohne Vorführung: Stellung, Pfeile, Zeichen wie bisher',()=>{
 const B=brett();B.set(START);assert.equal(figuren(B),soll(START));B.arrows([['e2','e4']]);assert.equal(B.el.querySelector('svg').children.length,1);
 B.badge('e4','!','good');assert.equal(B.el.querySelector('.bdg').dataset.t,'!');B.set(PF);assert.equal(B.el.querySelector('svg'),null);assert.equal(B.el.querySelector('.bdg'),null);assert.equal(figuren(B),soll(PF))});

test('Vorführung: zeigt fremde Bilder, der echte Stand bleibt; Aufrufe von außen gelten danach',()=>{
 const B=brett(),m=new Chess(START).move('e4');B.set(m.after,{last:m});B.can='b';B.arrows([['d7','d5']]);B.badge('e4','!','good');B.hint('g8');
 const A=ablauf(schritte(T,PF,{seite:'w'}));B.zeig(A[0]);
 assert.equal(B.can,null,'Eingaben gesperrt');assert.equal(B.game.fen(),m.after,'Stand der Übung unverändert');assert.ok(B.el.has('vf'));
 assert.equal(figuren(B),soll(PF));assert.equal(B.el.querySelector('svg').children.length,2);assert.equal(B.el.querySelector('.bdg'),null);
 assert.equal(marken(B,'zp'),1);assert.equal(marken(B,'zf'),2);assert.equal(marken(B,'hint'),0);
 B.zeig(A[2]);assert.ok(B.el.has('zv'),'Kennzeichen Variante');B.zeig(A[3]);assert.ok(!B.el.has('zv'));assert.equal(marken(B,'last'),1);B.zeig(A[4]);assert.equal(marken(B,'last'),3);
 // ZG.3: leere Pfeile, Zeichen und Hinweise ändern nur den echten Stand; eigene Zeichen der Übung beenden die Vorführung
 let halt=0;B.onstop=()=>{halt++;B.zeig(null)};B.arrows([]);B.badge('e4');B.hint([]);assert.equal(halt,0);assert.equal(figuren(B),soll(A[4].fen));assert.equal(B.el.querySelector('.bdg'),null);
 B.arrows([['g1','f3']]);assert.equal(halt,1);assert.equal(B.el.querySelector('svg').children.length,1);B.zeig(A[4]);B.badge('c5','?!','trap');assert.equal(halt,2);assert.equal(B.el.querySelector('.bdg').dataset.t,'?!');
 B.zeig(A[4]);B.hint('g8');assert.equal(halt,3);assert.equal(marken(B,'hint'),1);B.hint([]);B.badge('e4');B.zeig(A[4]);
 // ZG.3: Zieht die Übung weiter (neue Stellung), endet die Vorführung und das Brett zeigt den neuen Stand
 B.set(B.game.fen(),{last:m});assert.equal(halt,3,'gleiche Stellung beendet nichts');B.zeig(A[4]);
 const r=new Chess(m.after).move('c5');B.set(r.after,{last:r});assert.equal(halt,4,'neue Stellung beendet die Vorführung');B.badge('c5','?!','trap');B.arrows([['g1','f3']]);
 assert.equal(B.game.fen(),r.after);assert.equal(B.can,'b');assert.ok(!B.el.has('vf'));assert.equal(figuren(B),soll(r.after));
 assert.equal(B.el.querySelector('svg').children.length,1);assert.equal(B.el.querySelector('.bdg').dataset.t,'?!');assert.equal(marken(B,'zf')+marken(B,'zp'),0);assert.equal(marken(B,'last'),2)});

test('Vorführung: Antippen ohne ausstehenden Zug oder eine Taste beendet sie, ohne zu ziehen oder auszuwählen',()=>{
 const B=brett();B.set(START);B.can='w';let n=0;B.onstop=()=>{n++;B.zeig(null)};const A=ablauf(schritte(T,PF,{seite:'w'}));
 B.zeig(A[0]);B.down({preventDefault(){}});assert.equal(n,1);assert.equal(B.sel,null);assert.equal(B.vf,null);
 B.zeig(A[0]);B.key({key:'Enter',preventDefault(){}});assert.equal(n,2);assert.equal(B.vf,null);
 B.onstop=null;B.zeig(A[0]);B.down({preventDefault(){}});assert.equal(B.vf,null,'ohne onstop endet sie selbst');assert.equal(B.can,'w')
 // ZG.3: wird ein Zug erwartet (can gesetzt), endet sie; can=null beendet nichts
 B.zeig(A[0]);B.can=null;assert.ok(B.vf);B.can='b';assert.equal(B.vf,null);assert.equal(B.can,'b')});

// Befund aus der Fallen-Runde (d4 e5, dann Lf4): läuft eine Vorführung, während ein Zug aussteht (z. B. nach Antippen eines Satzes),
// beendet der erste Tipp sie UND wählt die Figur; der zweite Tipp zieht. Kein Zug geht verloren.
const tipp=(B,sq)=>{const x=sq.charCodeAt(0)-97,y=8-+sq[1];B.down({clientX:x*100+50,clientY:y*100+50,pointerId:1,preventDefault(){}});B.up({clientX:x*100+50,clientY:y*100+50})};
test('Vorführung: steht ein Zug aus, beendet der erste Tipp sie und wählt die Figur',()=>{
 const g=new Chess();g.move('d4');g.move('e5');const B=brett();B.set(g.fen());B.can='w';let n=0,zug=null;B.onstop=()=>{n++;B.zeig(null)};B.onmove=m=>zug=m.san;
 const A=ablauf(schritte(T,PF,{seite:'w'}));B.zeig(A[0]);assert.ok(B.vf);
 tipp(B,'c1');assert.equal(n,1);assert.equal(B.vf,null,'Vorführung beendet');assert.equal(B.sel,'c1','Figur gewählt');
 tipp(B,'f4');assert.equal(zug,'Bf4','der Zug kommt beim ersten Versuch an');
 // ohne onstop (oder wenn onstop die Vorführung nicht selbst beendet) endet sie trotzdem und der Tipp zählt
 const C=brett();C.set(g.fen());C.can='w';C.onstop=()=>{};C.zeig(A[0]);tipp(C,'c1');assert.equal(C.vf,null);assert.equal(C.sel,'c1');
 // ohne ausstehenden Zug wählt der Tipp nichts
 const D=brett();D.set(g.fen());D.zeig(A[0]);tipp(D,'c1');assert.equal(D.vf,null);assert.equal(D.sel,null);
 // ebenso die Tastatur: die erste Taste beendet sie und wirkt (Feld e2 vorgewählt), ohne ausstehenden Zug wählt sie nichts
 const E=brett();E.set(g.fen());E.can='w';E.zeig(A[0]);E.key({key:'Enter',preventDefault(){}});assert.equal(E.vf,null);assert.equal(E.sel,'e2');
 const F=brett();F.set(g.fen());F.zeig(A[0]);F.key({key:'Enter',preventDefault(){}});assert.equal(F.vf,null);assert.equal(F.sel,null);
 // ZG.10: ein Bild nur mit Marken in der echten Stellung sperrt nicht (Leser von B.can sehen den ausstehenden Zug weiter), ein Zug-Bild schon
 const R=ablauf(schritte('Der Läufer c1 greift nichts an, e5 ist schwach. Spiel Lf4.',g.fen(),{seite:'w'}));assert.ok(R[0].zug==null&&R.at(-1).zug);
 const G=brett();let gz=null;G.onmove=m=>gz=m.san;G.set(g.fen());G.can='w';G.zeig(R[0]);assert.ok(G.vf);assert.equal(G.can,'w','reine Marken: Zug weiter erwartet');
 G.zeig(R.at(-1));assert.equal(G.can,null,'Zug-Bild sperrt');G.zeig(A[0]);assert.equal(G.can,null,'fremde Stellung sperrt');
 G.zeig(R[0]);tipp(G,'c1');assert.equal(G.vf,null);assert.equal(G.sel,'c1');tipp(G,'f4');assert.equal(gz,'Bf4')});

// ZG.10 (Browser, Evans-Gambit): eine Frage ist Variante im Text, spielt aber keinen Zug – am Brett dann kein Kennzeichen „Variante“,
// das Bild ist die echte Stellung. Auch wenn verdeckt() den Lösungszug herausnimmt, bleibt nur die Marke ohne Kennzeichen.
test('Kennzeichen Variante am Brett nur bei Sätzen mit Zug',async()=>{
 const {vorfuehrung,nurMarken}=await import('../zeigen.js'),EV='r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
 const t='Hier kannst du das Evans-Gambit spielen. Welcher Bauer lockt den Läufer c5 weg?',S=schritte(t,EV,{seite:'w'});assert.ok(S[1].variante,'im Text Variante');
 const P=vorfuehrung(t,{fen:EV,seite:'w',eingabe:{seite:'w',fen:EV}}).bilder;assert.ok(nurMarken(P,EV));assert.ok(P.some(b=>b.figuren.includes('c5')));
 assert.ok(P.every(b=>!b.variante));
 const Q=vorfuehrung('Kannst du jetzt 4.b4 spielen?',{fen:EV,seite:'w',eingabe:{seite:'w',fen:EV}}).bilder;assert.ok(Q.every(b=>b.zug==null&&!b.variante));
 const V=vorfuehrung('Kannst du jetzt 4.b4 spielen?',{fen:EV,seite:'w'}).bilder;assert.ok(V.length==2&&V[0].variante&&V[1].variante&&V[1].zug=='b4','mit Zug weiter Variante')});
