// BE.36: erzeugte Folgen (vorrat/<system>-folgen.json, tools/vorrat.mjs) erklären, nicht nur zählen: Grund je Zug, benannter Fehler,
// du und dein Gegner, Lage am Anfang, passender Merksatz oder keiner, Titel ohne Nummer, Coach vor „Linien festigen“. Ohne Engine, ohne DOM.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {bilder} from '../folgen.js';import * as Vt from '../vertiefung.js';import {KARTE} from '../saetze.js';
import {FS,MERK,MERKSAETZE,duSatz,zugSatz,steine,fehlerGrund,strafeSchritte,schnitt,titelVon,nachWort,lageTeil} from '../tools/vorrat.mjs';
const root=new URL('../',import.meta.url),datei=f=>fs.readFileSync(new URL(f,root),'utf8'),J=f=>JSON.parse(datei(f));
const PAKETE=fs.readdirSync(new URL('vorrat/',root)).filter(f=>f.endsWith('-folgen.json')).map(f=>J('vorrat/'+f)),ALLE=PAKETE.flatMap(P=>P.folgen),app=datei('app.js');
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};
const schritte=F=>F.teile.flatMap(t=>t.z.filter(Array.isArray).map(z=>({k:t.k,z})));

test('(b) Ergebnis aus Sicht des Lernenden: du gewinnst, dein Gegner gewinnt, keine Farben in Sätzen und Kurztext',()=>{
 assert.equal(duSatz('Weiß gewinnt einen Läufer für einen Bauern.',true),'Du gewinnst einen Läufer für einen Bauern.');
 assert.equal(duSatz('Schwarz gewinnt die Dame.',false),'Dein Gegner gewinnt die Dame.');
 assert.equal(duSatz('Weiß setzt matt.',true),'Du setzt matt.');
 assert.equal(duSatz('Der Bauer ist zur Dame geworden. Schwarz hat jetzt Material im Wert von 3 Bauern mehr als vor der Folge.',false),'Der Bauer ist zur Dame geworden. Dein Gegner hat jetzt Material im Wert von 3 Bauern mehr als vor der Folge.');
 for(const F of ALLE)for(const t of [F.kurz,...bilder(F).map(b=>b.text)])assert.doesNotMatch(t,/(?<!\p{L})(Weiß|Schwarz)(?!\p{L})/u,F.id+': '+t)});

test('(a) jeder Zug der Strafe hat seinen Grund und nennt, wer zieht; Züge ohne Grund gehen im nächsten Schritt mit',()=>{
 // Englund 8.Sc3?? Dxf4: der Läufer auf f4 stand schon angegriffen und bleibt ungedeckt
 const vor=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+'),st=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Nc3'),{L,erg}=schnitt(st,['Qxf4']);
 assert.deepEqual(fehlerGrund(vor,'Nc3',st,L,erg),{t:'ungedeckt',satz:'Der Läufer auf f4 bleibt ungedeckt stehen.'});
 assert.deepEqual(strafeSchritte(st,L,'w','Ende.'),[['Qxf4','Dein Gegner: Dxf4 schlägt den Läufer auf f4. Ende.',{m:'!'}]]);
 // 8.dxe7?? öffnet die d-Linie: danach ist die Dame auf d1 angegriffen
 const v2=fenNach('d4 e5 dxe5 Bc5 Nf3 d5 exd6 Ne7'),s2=fenNach('d4 e5 dxe5 Bc5 Nf3 d5 exd6 Ne7 dxe7'),r2=schnitt(s2,['Bxf2+','Kxf2','Qxd1']);
 assert.equal(fehlerGrund(v2,'dxe7',s2,r2.L,r2.erg).t,'linie');
 // der Gegner entwickelt (dritte Person, nie „Du entwickelst“), Fesselungen von Bauern sind kein Grund
 assert.equal(zugSatz(fenNach('d4 e5 dxe5 Bc5 Nf3 d5 exd6'),'Ne7','w'),'Dein Gegner: Se7. Dein Gegner entwickelt den Springer.');
 assert.ok(!steine(fenNach('d4 d5 Bf4 Bf5 c4 e6 Nc3 a6 cxd5 exd5'),'Qb3').some(b=>b.t=='fesselt'));
 for(const F of ALLE){const S=schritte(F);
  for(const {k,z} of S.filter(s=>s.k=='So nutzt du den Fehler'||s.k=='Hier darfst du nicht hineintappen'&&!/[?]/.test(s.z[2]?.m||'')))
   assert.match(z[1],/^(Dein Zug: |Dein Gegner: |Das Ergebnis|Du gewinnst|Dein Gegner gewinnt|Du setzt|Dein Gegner setzt)/,F.id+' '+k+': '+z[1]);
  // der Fehler ist benannt: was er übersieht
  for(const {z} of S.filter(s=>/^\?\??$/.test(s.z[2]?.m||'')&&!s.z[1].endsWith(FS.chance)))
   assert.ok(['gMatt','gZiel','gDeckung','gLinie','gUngedeckt','gAngegriffen','gSieht'].some(g=>new RegExp(FS[g].replace(/\{\w+\}/g,'.+?').replace(/[.]$/,'\\.')).test(z[1])),F.id+': '+z[1]);
  // richtiger Zug mit Grund oder wenigstens benannt
  for(const {z} of S.filter(s=>s.k=='So geht es richtig'))assert.ok(z[1].startsWith(KARTE.deinZug),F.id)}});

test('(c) am Anfang die Lage: wie die Stellung entsteht, was der Gegner will, wer am Zug ist',()=>{
 for(const F of ALLE){const T=F.teile[0];assert.equal(T.k,'Die Lage',F.id);assert.equal(T.z.at(-1),F.art=='verwerten'?FS.gegner:FS.du,F.id);
  const l=T.z.find(Array.isArray);assert.ok(l&&/^(Dein Zug: |Dein Gegner: )/.test(l[1]),F.id);
  assert.equal((T.s?T.s+' ':'')+l[0],F.teile[1].s,F.id+': Lage endet an der Stellung des Fehlers')}
 const L=lageTeil('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+'.split(' '),'w',true,'Englund-Gambit');
 assert.deepEqual(L.z,['Das ist das Englund-Gambit.',['Qb4+','Dein Gegner: Db4+ gibt Schach und greift den Läufer auf f4 an.'],FS.du]);
 const D=lageTeil('d4 g6 Nf3 Bg7 e4 d6 c3 Nf6'.split(' '),'w',true,null);assert.ok(D.z.includes('Dein Gegner droht Sxe4.'),JSON.stringify(D.z))});

test('(d) Merksatz passt zur Stellung oder fehlt; die alten allgemeinen Sätze stehen nirgends mehr',()=>{
 const alt=['Prüf vor jedem Zug, was der Gegner danach schlagen kann.','Prüf vor jedem Zug, welche Schachgebote der Gegner danach hat.','Prüf vor jedem Zug, welche Figuren der Gegner danach angreifen kann.','Nach einem Fehler des Gegners such zuerst nach'];
 let ohne=0;for(const F of ALLE){const M=F.teile.filter(t=>t.k=='Merksatz');if(!M.length){ohne++;continue}assert.equal(M.length,1);
  const t=M[0].z[0][1];assert.ok(MERKSAETZE.includes(t),F.id+': '+t);for(const a of alt)assert.ok(!t.startsWith(a),F.id)}
 assert.ok(ohne>=1&&ohne<=8,'ohne Merksatz: '+ohne);
 for(const t of Object.values(MERK))assert.doesNotMatch(t,/(?<![\wäöü])(?:[NBQRSLTD][a-h]?[1-8]?x?[a-h][1-8]|O-O)|(?:^|[.!?:;] )(Er|Ihm|Ihn) /);
 const F=ALLE.find(f=>f.titel=='Englund-Gambit: Der Schlag auf f4 kostet einen Läufer');assert.equal(F.teile.at(-1).z[0][1],MERK.schachUnd,'Schach und Angriff zugleich')});

test('(f) Titel ohne Nummer: gleiche Titel unterscheiden sich durch den Fehlerzug in Worten, sonst durch die Variante',()=>{
 for(const F of ALLE)assert.doesNotMatch(F.titel,/\(\d+\)$/,F.titel);
 assert.equal(nachWort(fenNach('d4 d5 Bf4 Bf5 c4 e6 Nc3'),'a6'),'dem Bauernzug nach a6');
 assert.equal(nachWort(fenNach('e4 e5 Nf3 Nc6 Bc4 Nd4'),'O-O'),'der Rochade');
 const e={satz:'Weiß gewinnt einen Bauern.'};
 assert.equal(titelVon('Damenbauernspiel',false,{mo:'schlaegt',feld:'d5'},e,'dem Bauernzug nach a6'),'Damenbauernspiel: Nach dem Bauernzug nach a6 mit dem Schlag auf d5 einen Bauern gewinnen');
 assert.equal(titelVon('Caro-Kann',true,{mo:'schlaegt',feld:'f7'},{satz:'Weiß gewinnt einen Bauern.'},'dem Springerzug nach f6'),'Caro-Kann: Nach dem Springerzug nach f6 kostet der Schlag auf f7 einen Bauern');
 const t=ALLE.filter(f=>f.id.startsWith('vr-ital')).map(f=>f.titel);assert.ok(t.some(x=>/, Anti-Fried Liver Verteidigung: Nach dem Läuferzug nach c5/.test(x))&&t.some(x=>/, Blackburne-Kostić Gambit: Nach dem Läuferzug nach c5/.test(x)))});

test('(e) „Möchtest du mehr wissen?“: Vorrat-Folgen finden den Eintrag ihrer Stellung (Englund-Gambit)',()=>{const d=J('vertiefung.json');
 const F=ALLE.find(f=>f.titel=='Englund-Gambit: Der Schlag auf f4 kostet einen Läufer'),c=new Chess,o=[c.fen()];for(const m of F.teile.map(t=>t.s||'').reduce((a,b)=>b.length>a.length?b:a,'').split(' ').filter(Boolean)){c.move(m);o.push(c.fen())}
 const E=o.reverse().map(f=>Vt.eintrag(d,f)).find(Boolean);assert.ok(E&&Vt.wege(E).length);assert.equal(E.zuege,'d4 e5 dxe5');
 assert.match(app,/const vrFens=F=>\{const c=new Chess,o=\[c\.fen\(\)\];/)});

test('(g) Übersicht Eröffnungen: unter jedem System zuerst „Mit dem Coach spielen“, darunter „Linien festigen“',()=>{
 assert.match(app,/const gcard=\(o,l\)=>`<div class="list" style="margin-bottom:10px">\$\{grow\(o,l\)\}\$\{LZ\?coB\(o\)\+kk\(o\):''\}<\/div>`;/);
 assert.match(app,/const coB=o=>\{const id=Co\.systemDerGruppe\(o\);return id\?`<button class="les kk" data-cop="\$\{id\}"><span class="tx"><b>Mit dem Coach spielen<\/b>/);
 assert.match(app,/on\('\[data-cop\]',d=>fallen\(d\.cop\)\)/,'derselbe Knopf wie auf der Seite der Eröffnung')});
