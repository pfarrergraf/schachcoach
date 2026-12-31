// SG.1: tools/ton-ganz.mjs ordnet jede Blase ein (ganz, Sätze, Stücke, stumm, bewusst stumm) – gegen einen gedachten Index, ohne tools/stimme.mjs
import {test} from 'node:test';import assert from 'node:assert/strict';
import {norm} from '../voice.js';import {blase,zaehle,bericht,geschnitten,fall,grenzen,kurse} from '../tools/ton-ganz.mjs';
const idx=L=>{const H=new Set(L.map(norm));return k=>H.has(k)};
const U2=idx(['Besser ist dieser Zug.','Bauer schlägt f6']);
const has=idx(['Der Gegner spielt g6.','Der Gegner spielt','Bauer nach g6','Dame nach h5','Schach!','Gut gemacht.','Jetzt bist du dran.','Hier kannst du ihn bestrafen']);

test('SG.1: ganze Blase ein Clip, mehrere ganze Sätze, Stücke im Satz, stumm, bewusst stumm',()=>{
 assert.equal(blase('Der Gegner spielt g6.',has).art,'ganz');
 assert.equal(blase('Gut gemacht. Jetzt bist du dran.',has).art,'saetze');
 assert.equal(blase('Der Gegner spielt: g6.',idx(['Der Gegner spielt','Bauer nach g6'])).art,'doppelpunkt','KAI 31.12.: zwei ganze Teile am Doppelpunkt eigens gezählt');
 assert.equal(blase('Der Gegner spielt: g6. Gut gemacht.',idx(['Der Gegner spielt','Bauer nach g6','Gut gemacht.'])).art,'doppelpunkt','Doppelpunkt und Punkt: die schwächere Art');
 assert.equal(blase('Der Gegner spielt g6.',idx(['Der Gegner spielt','Bauer nach g6'])).art,'stuecke','Zug mitten im Satz');
 assert.equal(blase('Besser ist dieser Zug. exf6.',U2,'Besser ist exf6.').art,'umgeformt','gesprochen zwei ganze Sätze, angezeigt ein Satz: nicht „an Satzgrenzen“');
 assert.equal(blase('Besser ist dieser Zug. exf6.',U2).art,'saetze','ohne angezeigten Text wie bisher');
 assert.equal(blase('Gut gemacht. Jetzt bist du dran.',has,'Gut gemacht. Jetzt bist du dran!').art,'saetze','anders geschrieben, aber nicht mehr Clips als angezeigte Sätze');
 assert.equal(blase('Dh5+.',has).art,'stuecke','Zug und „Schach!“ an derselben Stelle');
 assert.equal(blase('Das kennt niemand.',has).art,'stumm');
 assert.equal(blase(null,has).art,'bewusst');assert.equal(blase('',has).art,'bewusst')});

test('SG.1: Satzanfänge und Schnitte',()=>{
 assert.deepEqual([...grenzen('Gut gemacht. Jetzt bist du dran.')],[0,13]);assert.deepEqual([...grenzen('Gesucht war: exf4. Gut.')],[0,13,19]);
 const r=blase('Hier kannst du ihn bestrafen: Dh5+.',has);assert.equal(r.art,'stuecke');
 assert.equal(geschnitten('Hier kannst du ihn bestrafen: Dh5+.',r.at),'Hier kannst du ihn bestrafen: | Dh5+. [2 Clips]');
 assert.equal(fall('Der Gegner spielt 5.Sf3 und hat 1,5 Bauern auf e4.'),'Der Gegner spielt ‹Zug› und hat ‹Zahl› Bauern auf ‹Zug›.')});

test('SG.1: Zählen je Übungsform; was nur nicht aufgenommen ist, steht getrennt',()=>{
 const B=[{form:'A',t:'x',v:'Der Gegner spielt g6.'},{form:'A',t:'Gut gemacht. Jetzt bist du dran.',v:'Gut gemacht. Jetzt bist du dran.'},{form:'A',t:'Dh5+',v:null},{form:'B',t:'y',v:'Das kennt niemand.'},{form:'B',t:'',v:'leer'}];
 const rec=idx(['Der Gegner spielt','Bauer nach g6','Gut gemacht.','Jetzt bist du dran.']),je=zaehle(B,has,rec);
 assert.deepEqual([je.A.n,je.A.ganz,je.A.saetze,je.A.bewusst,je.A.fehlt],[3,1,1,1,1],'„Der Gegner spielt g6.“ ist nur als Stücke aufgenommen');
 assert.deepEqual([je.B.n,je.B.stumm],[1,1],'leere Blase zählt nicht');
 assert.equal(je.B.faelle.stumm.get('Das kennt niemand.').n,1);
 const D=zaehle([1,2,3].map(i=>`Der Gegner spielt: ${['g6','Dh5','g6'][i-1]}.`).map(v=>({form:'C',t:v,v})),idx(['Der Gegner spielt','Bauer nach g6','Dame nach h5'])).C;
 assert.deepEqual([D.doppelpunkt,D.faelle.doppelpunkt.get('Der Gegner spielt: | ‹Zug›.').n,D.faelle.doppelpunkt.get('Der Gegner spielt: | ‹Zug›.').alle.size],[3,3,2],'zwei verschiedene Züge');
 assert.match(bericht({C:D}),/am Doppelpunkt \(3×, 2 verschieden\)/);
 const W=zaehle([{form:'U',t:'Besser ist exf6.',v:'Besser ist dieser Zug. exf6.'}],U2).U;
 assert.deepEqual([W.umgeformt,W.saetze,W.faelle.umgeformt.get('Besser ist dieser Zug. | ‹Zug›.').n],[1,0,1]);
 assert.match(bericht({U:W}),/\| U \|  \| 1 \| 0 % \| 0 % \| 0 % \| 100 % \| 0 % \| 0 % \| 0 \|/);assert.match(bericht({U:W}),/umgeformt \(1×, 1 verschieden\)/);
 const T=bericht(je,{rec:true});assert.match(T,/\| A \|  \| 3 \| 50 % \| 50 % \| 0 % \| 0 % \| 0 % \| 0 % \| 1 \| 1 \|/);assert.match(T,/nur nicht aufgenommen/)});

test('SG.1: Meisterkurs mit gedachtem Lernenden läuft durch und meldet jede Blase',async()=>{
 const B=await kurse(['probe-n.json'],7);assert.ok(B.length>3);assert.ok(B.every(b=>b.form=='Meisterkurs Endspiel'&&'v' in b));
 assert.ok(B.some(b=>b.t=='Richtig.'||/Lösung/.test(b.t)),'die Fragen werden beantwortet')});
