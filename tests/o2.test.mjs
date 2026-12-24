import test from 'node:test';import assert from 'node:assert/strict';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';
// Spur O2: Lücken im Repertoire (Italienisch, London, Sizilianisch, Königsindisch).
const M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m;
const play=(L,line=L.line,at=0)=>{const c=new Chess();L.line.slice(0,at).forEach(x=>c.move(M(x)));line.forEach(x=>c.move(M(x)));return c};
const get=id=>{const L=LESSONS.find(l=>l.id==id);assert.ok(L,id);return L};
const mat=(c,s)=>c.board().flat().filter(p=>p&&p.color==s).reduce((a,p)=>a+{p:1,n:3,b:3,r:5,q:9,k:0}[p.type],0);
test('O2.1 Zweispringer 4.d3: Weiß, Italienisch-Gruppe, Hauptlinie und beide Runden spielbar',()=>{const L=get('ital-d3-main');assert.equal(L.side,'w');assert.equal(L.group,'Italienisch und Evans-Gambit (Weiß)');
 const h=play(L).history();assert.equal(h[5],'Nf6');assert.equal(h[6],'d3');assert.equal(h[11],'Bg4');assert.ok(h.length/2>=10,'mindestens 10 Züge');
 for(const a of L.alt)play(L,a.line,a.at);assert.ok(PATH.findIndex(l=>l.id=='ital-d3-main')<PATH.findIndex(l=>l.id=='two-knights-d4-main'),'im Lernweg vor 4.d4')});
test('O2.1 Zweispringer 4.d3: Sg5 nach ...Lc5 wird widerlegt, frühes ...d5 kostet e5',()=>{const L=get('ital-d3-main');const c3=L.line.find(x=>x.m=='c3');assert.ok(c3.w.Ng5);
 const d5=L.alt.find(a=>M(a.line[0])=='d5'),c=play(L,d5.line,d5.at);assert.ok(mat(c,'w')-mat(c,'b')>=1,'Mehrbauer');
 const tausch=L.alt.find(a=>M(a.line[0])=='Bxf3');assert.ok(tausch.line.find(x=>x.m=='Qxf3').w.gxf3)});
test('O2.1 Gebratene Leber: 8.Ld3 statt 8.Le2, La4 und Sf3 als Fehler gezeigt',()=>{const L=get('fried-liver');const a=[].concat(L.alt)[0],c=play(L,a.line,a.at),h=c.history();
 assert.equal(h[14],'Bd3');const z=a.line.find(x=>x.m=='Bd3');assert.ok(z.ok.Be2);assert.ok(z.w.Ba4);assert.ok(a.line.find(x=>x.m=='Ne4').w.Nf3);assert.ok(mat(c,'w')-mat(c,'b')>=1,'Mehrbauer bleibt')});
test('O2.2 Italienisch gegen 3...h6: d4 und e5 gewinnen g7, drei Fallenrunden mit Mehrbauer',()=>{const L=get('ital-h6');assert.equal(L.side,'w');assert.equal(L.group,'Italienisch und Evans-Gambit (Weiß)');
 const h=play(L).history();assert.equal(h[5],'h6');assert.equal(h[6],'d4');assert.equal(h[14],'e5');assert.ok(h.includes('Qxg7'));assert.ok(mat(play(L),'w')-mat(play(L),'b')>=1,'Mehrbauer in der Hauptlinie');assert.ok(h.length/2>=10);
 for(const a of L.alt){const c=play(L,a.line,a.at);assert.ok(mat(c,'w')-mat(c,'b')>=1,'Mehrbauer nach '+M(a.line[0]))}
 assert.ok(L.alt.some(a=>M(a.line[0])=='Bc5'&&a.line.some(x=>x.m=='Qh5+')),'Läuferopfer mit Dh5+ nach ...Lc5')});
test('O2.2 Philidor: Weiß in Gegen Seltenes, lange Rochade, beide Hanham-Fallen gewinnen Material',()=>{const L=get('philidor-main');assert.equal(L.side,'w');assert.equal(L.group,'Gegen Seltenes (Weiß)');
 const c=play(L),h=c.history();assert.equal(h[3],'d6');assert.equal(h[4],'d4');assert.ok(h.includes('O-O-O'));assert.ok(L.line.find(x=>x.m=='Bf4').w.Bg5);
 const han=L.alt.filter(a=>M(a.line[0])=='Nd7');assert.equal(han.length,2);for(const a of han){const d=play(L,a.line,a.at);assert.ok(mat(d,'w')-mat(d,'b')>=1)}
 assert.ok(L.alt.some(a=>M(a.line[0])=='Nc6'))});
test('O2.2 Opernpartie: Db3 als Falle, Morphys Partie endet matt, Runden gewinnen Material',()=>{const L=get('philidor-oper');assert.equal(L.side,'w');assert.equal(L.group,'Gegen Seltenes (Weiß)');
 const c=play(L);assert.ok(c.isCheckmate());assert.match(L.line.find(x=>x.m=='Qb3').q,/Falle/);assert.ok(L.line.find(x=>x.m=='Nc3').ok.Qxb7);
 for(const a of L.alt){const d=play(L,a.line,a.at);assert.ok(mat(d,'w')-mat(d,'b')>=1,'Mehrbauer nach '+M(a.line[0]))}});
test('O2.2 Russisch kurz: Sc3, verschiedene Rochaden, Runde gegen 3...De7',()=>{const L=get('petrov-main');assert.equal(L.side,'w');assert.equal(L.group,'Gegen Seltenes (Weiß)');
 const c=play(L),h=c.history();assert.equal(h[4],'Nxe5');assert.equal(h[8],'Nc3');assert.ok(h.includes('O-O-O')&&h.includes('O-O'));
 const a=[].concat(L.alt)[0];assert.equal(M(a.line[0]),'Qe7');const z=a.line.find(x=>x.m=='Be2');assert.ok(z.w.Qe2);play(L,a.line,a.at)});
