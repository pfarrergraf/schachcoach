// CO.4 Einstiege: Brücke Gruppe der Lektionen -> System des Baums, „Selbst üben“ am Ende jeder Lektion, Baustein Coach-Partie für
// „Heute“ und die Verdrahtung in app.js (nur als Text geprüft; im Browser prüft CO.7).
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';import {fallenLauf,coachKnopf,KNOPF} from '../coachpartie-lauf.js';
import {de} from '../explain.js';import {LESSONS} from '../lessons.js';
const lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const D=lade('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const nie=()=>{throw new Error('hier darf nicht gerechnet werden')};
// Plan mit n Kofferpacken-Linien je Gruppe (typ 'kette') und anderem dazwischen
const H=(F,o)=>Co.heuteItems([{typ:'zug',gruppe:'Caro-Kann (Schwarz)'},...F.flatMap(x=>Array.from({length:x.n},()=>({typ:'kette',gruppe:x.gruppe})))],o);

test('Brücke: jede Gruppe gibt es in den Lektionen, jedes System im Baum der passenden Farbe, und eine Runde startet dort',()=>{
 const G=new Set(LESSONS.map(l=>l.group));
 for(const [g,id] of Object.entries(Co.SYSTEM_DER_GRUPPE)){assert.ok(G.has(g),'Gruppe fehlt: '+g);
  const farbe=/\(Weiß\)$/.test(g)?'weiss':'schwarz';assert.ok(baum[farbe].systeme.some(x=>x.id==id),`${id} nicht im Baum ${farbe}`);
  const s=Co.runde({system:id},{baum},{rng:()=>0});assert.equal(s.farbe,farbe);assert.equal(s.system,id)}
 // die Systeme aus dem Kern des Baums haben alle einen Einstieg
 for(const f of ['weiss','schwarz'])for(const x of D[f].systeme.filter(x=>x.kern))assert.ok(Object.values(Co.SYSTEM_DER_GRUPPE).includes(x.id),x.id);
 assert.equal(Co.systemDerGruppe('Caro-Kann (Schwarz)'),'caro');assert.equal(Co.systemDerGruppe('Spanisch (Weiß)'),null);
 assert.equal(Co.systemDerGruppe('Muster: Caro-Kann und Slawisch (Schwarz)'),null)});

test('„Selbst üben“ gibt es am Ende jeder Lektion: jede Zeile ergibt eine Übung, ohne Falle ist die Zeile selbst die erste Variante',()=>{
 for(const L of LESSONS){const f=Co.falleAusLektion(L);assert.ok(f.pfad.length>0,L.id);
  if(f.ab==null){const V=Co.varianten(f,{baum});assert.deepEqual(V[0].linie,f.pfad,L.id)}}
 assert.ok(LESSONS.some(L=>!Co.istFallenLektion(L)&&Co.falleAusLektion(L).ab==null))});

test('Heute: Coach-Partie für das System mit den meisten fälligen Linien, je System einmal, ohne fällige nichts',()=>{
 assert.deepEqual(H([]),[]);assert.deepEqual(H([{gruppe:'Caro-Kann (Schwarz)',n:0}]),[]);
 assert.deepEqual(H([{gruppe:'Spanisch (Weiß)',n:5}]),[]);
 const F=[{gruppe:'Londoner System (Weiß)',n:1},{gruppe:'Caro-Kann (Schwarz)',n:3},{gruppe:'Londoner System: Pläne (Weiß)',n:0},{gruppe:'Slawisch (Schwarz)',n:2}];
 assert.deepEqual(H(F),[{id:'co|caro',typ:'coach',art:'partie',system:'caro',seite:'b',n:3,sek:Co.K.HEUTE_SEK}]);
 assert.deepEqual(H(F,{max:3}).map(x=>[x.system,x.seite]),[['caro','b'],['slav','b'],['london','w']]);
 // zwei Gruppen eines Systems: das System kommt einmal, mit der größeren Zahl
 assert.deepEqual(H([{gruppe:'Italienisch: Pläne (Weiß)',n:1},{gruppe:'Italienisch und Evans-Gambit (Weiß)',n:4}],{max:3}).map(x=>[x.id,x.n]),[['co|ital',4]])});

test('Übung einer Lektion ohne Falle: der Kopf nennt keine Falle, kein „Er kann auch anders angreifen“, sonst wie die Fallen-Runde',async()=>{
 const pfad=['d4','d5','Bf4','Nf6','e3'],f={id:'lektion:t',titel:'Probe',farbe:'weiss',quelle:'lektion',pfad,ab:null,ok:{},alt:[],extra:[]};
 const V=[{linie:pfad,quelle:'lektion',zug:null},{linie:['d4','Nf6','Bf4','d5','e3'],quelle:'lektion',zug:null}];
 const Q=['d4','Bf4','e3','d4','Bf4','e3'],K=[Co.KNOPF_FALLE.naechste,KNOPF.fertig],log=[],koepfe=[];let jetzt=[];
 const ctx={talk:{set innerHTML(h){koepfe.push(h)}},B:{can:null,set(){}},say:t=>log.push(t),ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,
  acts:l=>{jetzt=l},input:()=>Promise.resolve({m:{san:Q.shift()}}),choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';const k=K.shift(),x=l.find(y=>y[0]==k);assert.ok(x,'Knopf fehlt: '+k);return x[1]}};
 const e=await fallenLauf(ctx,f,{baum,rechne:nie},{varianten:V,rng:()=>0});
 assert.deepEqual(e.bestanden,[true,true]);assert.equal(koepfe.length,2);
 assert.ok(koepfe.every(h=>!/Falle/.test(h)&&/der Coach spielt die Züge der Gegenseite/.test(h)),koepfe.join('\n'));
 assert.ok(!log.includes(Co.FEST.naechste));assert.equal(log.filter(t=>t==Co.FEST.bestanden).length,2)});

test('app.js: Coach-Partie als erster Weg der Gruppe, Kofferpacken als „Linien festigen“, „Selbst üben“ nach jeder Lektion, Baustein für „Heute“',()=>{
 assert.match(app,/import \{fallenLauf,coachLauf,coachKnopf,mitVorrat\} from '\.\/coachpartie-lauf\.js'/);
 assert.ok(app.includes("on('[data-cop]',d=>fallen(d.cop))"));assert.match(coachKnopf('Caro-Kann (Schwarz)','<b>Linien festigen</b>'),/Üben.*data-cop="caro".*Mit dem Coach spielen.*Linien festigen/);assert.equal(coachKnopf('Spanisch (Weiß)'),'');assert.match(coachKnopf('Spanisch (Weiß)','K'),/Üben.*K<\/div>$/);
 const i=app.indexOf("${coachKnopf(og,LZ?kk(og):'',LZ)}"),z=app.indexOf('Zeig mir: zuschauen und verstehen');assert.ok(i>0&&i<z,'Üben (Coach, Linien festigen) vor Zeig mir');
 assert.ok(app.includes('<b>Linien festigen</b>')&&!app.includes('Auswendig lernen'));
 assert.ok(app.includes("['Selbst üben','k']]")||app.includes("['Selbst üben','k'],"));assert.ok(!app.includes("Co.istFallenLektion(L)&&['Selbst üben'"));
 assert.ok(app.includes('Co.heuteItems(p.items,{stand:LZ,imRep:inRep})')&&app.includes("it.typ=='coach'")&&app.includes("coach:'Coach-Partie'"));
 // Quellen an einer Stelle für beide Abläufe (coLauf: Fallen-Runde und Coach-Partie)
 assert.equal(app.match(/const coLauf=async f=>/g).length,1);assert.ok(app.includes('fallenLauf(C,f,q)')&&app.includes('coachLauf(C,{system:f},q)'));
 // co-q4: ein Tipp aufs Brett kürzt wie „Überspringen“ ab
 assert.ok(app.includes('const C={...ctxB(),ueberspring:zgSkip}'))});

test('Übung ohne Falle, Nebenzug: Wahl „Zurück zur Hauptvariante“ (nicht „zur Falle“), nach dem Verlassen kein Satz mit „Falle“',async()=>{
 const pfad=['d4','d5','Bf4','Nf6','e3'],f={id:'lektion:t',titel:'Probe',farbe:'weiss',quelle:'lektion',pfad,ab:null,ok:{},alt:[],extra:[]};
 const fv=new Chess;fv.move('d4');fv.move('d5');const F=fv.fen(),uci=z=>{const c=new Chess(F),m=c.move(z);return m.from+m.to};
 const W={[Co.epd(F)]:[{cp:40,pv:[uci('Bf4')]},{cp:10,pv:[uci('Nf3')]},{cp:0,pv:[uci('c4')]}]};
 assert.equal(Co.falleStart(f,{linie:pfad}).uebung,true);
 const Q=['d4','Nf3',null],K=[Co.WAHL.meine,KNOPF.fertig],log=[],knoepfe=[],koepfe=[];let jetzt=[];
 const ctx={talk:{set innerHTML(h){koepfe.push(h)}},B:{can:null,set(){}},say:t=>log.push(t),ask:()=>{},bar:()=>{},pause:async()=>{},alive:()=>true,de,acts:l=>{jetzt=l},
  input:()=>{const z=Q.shift();if(z===null){setTimeout(()=>jetzt.find(x=>x[0]==KNOPF.beenden)[1](),0);return new Promise(()=>{})}return Promise.resolve({m:{san:z}})},
  choose:async l=>{if(l.some(y=>y[0]==KNOPF.wenn)&&!l.some(y=>y[0]==K[0]))return'weiter';knoepfe.push(...l.map(y=>y[0]));const k=K.shift(),x=l.find(y=>y[0]==k);assert.ok(x,'Knopf fehlt: '+k+' in '+l.map(y=>y[0]));return x[1]}};
 const e=await fallenLauf(ctx,f,{baum,wert:p=>W[Co.epd(p)]??null,rechne:nie},{varianten:[{linie:pfad,quelle:'lektion',zug:null}],rng:()=>0});
 assert.ok(knoepfe.includes(Co.WAHL.haupt)&&!knoepfe.includes(Co.WAHL.falle),knoepfe.join(' | '));
 assert.deepEqual(e.bestanden,[null]);assert.ok(log.includes(Co.FEST.linieVerlassen),log.join('\n'));
 assert.ok(![...log,...knoepfe,...koepfe].some(t=>/Falle/.test(t)),[...log,...knoepfe].filter(t=>/Falle/.test(t)).join('\n'))});
