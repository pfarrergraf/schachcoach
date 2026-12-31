// SG.3: segments() nimmt den ganzen Clip zuerst, schneidet an Satzgrenzen und mitten im Satz nur, wenn sonst Stille wäre (gedachter Index)
import {test} from 'node:test';import assert from 'node:assert/strict';
import {segments,norm,sprechfassung} from '../voice.js';import {blase} from '../tools/ton-ganz.mjs';import {de} from '../explain.js';import * as Vt from '../vertiefung.js';
const idx=L=>{const H=new Set(L.map(norm));return k=>H.has(k)};

test('SG.3: drei ganze Sätze vor Zug + Rest über zwei Sätze (zwei Clips, aber ein Schnitt im Satz)',()=>{
 const t='Sf3 greift an. Danach fällt der Turm. Weiß steht besser.',has=idx(['Springer nach f3','greift an. Danach fällt der Turm. Weiß steht besser.','Sf3 greift an.','Danach fällt der Turm.','Weiß steht besser.']),at=[];
 assert.deepEqual(segments(t,has,at),['Sf3 greift an.','Danach fällt der Turm.','Weiß steht besser.'].map(norm));
 assert.deepEqual(at,[0,15,38]);assert.equal(blase(t,has).art,'saetze')});

test('SG.3: der Doppelpunkt schneidet wie ein Satzende (gleiche Clips wie mit Punkt), gezählt eigens; ganz bleibt vorn',()=>{
 const t='Gesucht war: exf4. Das gewinnt.',has=idx(['Gesucht war','Bauer schlägt f4','Das gewinnt.']),at=[];
 assert.deepEqual(segments(t,has,at),['Gesucht war','Bauer schlägt f4','Das gewinnt.'].map(norm));assert.deepEqual(at,[0,13,19]);assert.equal(blase(t,has).art,'doppelpunkt');
 assert.equal(blase('Gesucht war. exf4. Das gewinnt.',has).art,'saetze','dieselben Clips mit Punkt');
 assert.deepEqual(segments(t,idx(['Gesucht war','Bauer schlägt f4','Das gewinnt.','Gesucht war: exf4.'])),['Gesucht war: exf4.','Das gewinnt.'].map(norm),'weniger Clips');
 assert.equal(blase('Zug 3: Sf3 ist gut.',idx(['Zug','3','Springer nach f3','ist gut'])).art,'stuecke','Zahl und Zug im Satz bleiben Schnitte im Satz')});

test('SG.3: Sprechfassung – ein Urteil über den eben genannten Zug sagt „Das“',()=>{
 assert.equal(sprechfassung('Fast immer spielt Schwarz: Dxb2. Dxb2 ist ungenau.'),'Fast immer spielt Schwarz: Dxb2. Das ist ungenau.');
 assert.equal(sprechfassung('In sechs von hundert Partien spielt Schwarz: Lxf2+. Lxf2+ ist ein Fehler.'),'In sechs von hundert Partien spielt Schwarz: Lxf2+. Das ist ein Fehler.');
 const t=de(Vt.satzFehler({zug:'Qxb2',anteil:0.99,k:'u'},'w'));assert.equal(sprechfassung(t),'Fast immer spielt Schwarz: Dxb2. Das ist ungenau.');
 for(const u of ['Schwarz spielt: Dxb2. Lxf2 ist ein Fehler.','Lxf2 ist ein Fehler.','Gesucht war: Sf3. Sf3 deckt den Bauern auf e5.'])assert.equal(sprechfassung(u),u,'anderer Zug, kein Vorsatz, anderes Urteil');
 const has=idx(['Fast immer spielt Schwarz','Dame schlägt b2','Das ist ungenau.']);assert.equal(blase(sprechfassung(t),has).art,'doppelpunkt')});

test('SG.3: zwei Sätze in einem Clip vor zwei Clips an Satzgrenzen, ganz vor allem',()=>{
 const S=['Das ist ein Fehler.','Der Turm hängt.','Das ist ein Fehler. Der Turm hängt.'];
 assert.deepEqual(segments(S[2],idx(S)),[norm(S[2])]);
 assert.deepEqual(segments(S[2]+' Schade.',idx([...S,'Schade.','Das ist ein Fehler.','Der Turm hängt. Schade.'])).length,2)});

test('SG.3: mitten im Satz nur gegen Stille, dann mit den wenigsten Schnitten',()=>{
 const t='Deshalb war Lxd5 ein Fehler.',at=[];
 assert.deepEqual(segments(t,idx(['Deshalb war','Läufer schlägt d5','ein Fehler']),at),['Deshalb war','Läufer schlägt d5','ein Fehler'].map(norm));assert.deepEqual(at,[0,12,17]);
 assert.equal(segments(t,idx(['Deshalb war','Läufer schlägt d5','ein Fehler',t])).length,1);
 assert.equal(segments(t,idx(['Deshalb war','ein Fehler'])),null);
 // Satz ganz, der nächste nur in Stücken: der Schnitt im Satz bleibt im zweiten Satz
 const u='Das war knapp. Besser ist Sf3.',has=idx(['Das war knapp.','Besser ist','Springer nach f3']),bu=blase(u,has);
 assert.deepEqual(bu.k,['Das war knapp.','Besser ist','Springer nach f3'].map(norm));assert.equal(bu.art,'stuecke')});

// KAI 31.12. zu sg-q1: Satzvorlagen mit Zug nach Häufigkeit, je mit Zahl der Züge und Größe ganzer Aufnahmen (tools/ton-ganz.mjs --vorlagen)
import {vorlage,vorlagenVon,vorlagen,vorlagenBericht} from '../tools/ton-ganz.mjs';
test('SG.3: Vorlagen – Plätze, Zählen im angezeigten Text, gleiche Gründe einmal, ganze Aufnahmen als Produkt',()=>{
 const v=vorlage('x.js','abw','Zug {nr}: {zug} war ungenau, richtig war {best}.');
 assert.deepEqual(v.P.map(p=>[p.n,p.art,p.max]),[['nr','zahl',40],['zug','zug',768],['best','zug',768]]);
 assert.deepEqual(vorlage('w.js','g','greift {art} auf {z} an').P.map(p=>p.art),['wort','feld'],'{z} nach „auf“ ist ein Feld');
 assert.equal(vorlage('w.js','v','bereitet {z} vor').P[0].art,'zug');
 const Q={'coachpartie.js':{abw:v.t,fest:'Gut gemacht.'},'widerlegung.js':{greift:'greift {art} auf {z} an',still:'ist ein stiller Zug'},'warum.js':{greift:'greift {art} auf {z} an'}};
 const V=vorlagenVon(Q);assert.equal(V.length,3,'ohne Zug kein Eintrag, außer Gründen; gleicher Wortlaut einmal');
 assert.deepEqual(V.find(x=>x.k=='greift').quellen,['widerlegung.js.greift','warum.js.greift']);
 const B=[{form:'Coach-Partie',t:'Zug 6: Da5 war ungenau, richtig war exf6.',v:'x'},{form:'Coach-Partie',t:'Zug 7: Sf3 war ungenau, richtig war exf6.',v:'x'},
  {form:'Widerlegung',t:'Ld6 greift den Bauern auf h2 an und ist ein stiller Zug.',v:'ganz'},{form:'Lektion',t:'Sf3 greift den Bauern auf e5 an.',v:'y'}];
 const o=vorlagen(B,V,k=>k==norm('ganz')),x=o.get(V[0]);
 assert.equal(x.n,2);assert.deepEqual(x.Z.map(s=>s.size),[2,2,1],'Zugnummer, Zug, bester Zug je verschieden');
 const g=o.get(V.find(x=>x.k=='greift'));assert.equal(g.n,1,'Lektion gehört zu keiner der Dateien');assert.equal(g.ganz,1,'Blase heute schon ein Clip');
 const {L,text}=vorlagenBericht(o,{daten:{zug:{'coachpartie.js.abw.best':10},ganz:{}},sprich:new Set(['abw'])});
 const r=k=>L.find(x=>x.v.k==k);
 assert.equal(r('abw').ganz,40*768*10);assert.ok(r('abw').obergrenze,'Zug des Lernenden: Obergrenze');assert.equal(r('abw').heute,'umgeformt (sprich)');
 assert.equal(r('greift').ganz,5*64);assert.ok(!r('greift').obergrenze);assert.equal(r('still').ganz,1);
 assert.match(text,/\| „greift \{art\} auf \{z\} an“ \| `widerlegung\.js\.greift, warum\.js\.greift` \| 1 \| 1 \|/);
 assert.match(text,/≤ 307 200 \|.*\| so lassen \|/)});
test('SG.3: Vorlagen – Wortplätze nur aus ihrer Liste, Zugfolge unbegrenzt, unbekannte Menge offen',()=>{
 const V=vorlagenVon({'widerlegung.js':{greift:'greift {art} auf {z} an',abzug:'greift mit {mit} auf {f} {art} auf {z} an'},'coachpartie.js':{kFolge:'So geht es nach {zug} weiter: {folge}.',wo:'Gegen {gegen} ist {zug} dein Zug, hier nicht.'}});
 const o=vorlagen([{form:'Widerlegung',t:'Lc4 greift mit dem Läufer auf c4 den Bauern auf f7 an.'},{form:'Coach-Partie',t:'So geht es nach Sf3 weiter: Sc6 Lb5 a6.'}],V),n=k=>o.get(V.find(v=>v.k==k)).n;
 assert.equal(n('greift'),0,'Abzug zählt nicht als „greift“');assert.equal(n('abzug'),1);assert.equal(n('kFolge'),1);
 const {L,text}=vorlagenBericht(o,{}),r=k=>L.find(x=>x.v.k==k);
 for(const x of L)for(const p of x.Pz)if(p.max!=null)assert.ok(p.gem<=p.max,x.v.k+'.'+p.n+': gemessen höchstens Grenze');
 assert.equal(r('kFolge').ganz,Infinity);assert.ok(r('wo').offen);assert.match(text,/„Gegen \{gegen\}.*\| offen \| offen \|.*\| Größe offen \|/)});

test('SG.3: Gründe als eigener Satz – Wortlaut wie in den Quellen, nur bekannte Teile, ganz Aufgenommenes bleibt, doppelter Zug fällt weg',async()=>{
 const Co=await import('../coachpartie.js'),Wl=await import('../widerlegung.js'),Wa=await import('../warum.js');
 const F=[Wl.FEST,Wa.FEST,Vt.FEST].flatMap(Object.values);for(const [k,g] of Object.entries(Co.GRUND))assert.ok(F.includes(g.t),k+': '+g.t);
 const S=Co.grundSaetze(),ganz=t=>S.includes(String(t));
 assert.ok(S.includes('Das greift den Bauern auf h2 an.')&&S.includes('Das fesselt den Springer auf f6 an die Dame.')&&S.includes('Das bereitet diesen Zug vor.'));
 assert.ok(!S.includes('Das greift den König auf e8 an.')&&!S.includes('Das schlägt den Bauern auf e8.')&&!S.includes('Das fesselt die Dame auf d8 an den Turm.'),'nie König als Ziel, Bauer nie auf Reihe 8, Fesselung nur vor Wertvollerem');
 const g=t=>Co.grundSprich(t,ganz);
 assert.equal(g('Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.'),'Ld6. Das greift den Bauern auf h2 an. Das ist die beste Verteidigung.');
 assert.equal(g('Sf3 deckt den Bauern auf e5, entwickelt eine Figur und bereitet 0-0 vor.'),'Sf3. Das deckt den Bauern auf e5. Das entwickelt eine Figur. Das bereitet diesen Zug vor. 0-0.');
 assert.equal(g('Deine Antwort: hxg3. hxg3 schlägt den Läufer auf g3.'),'Deine Antwort: hxg3. Das schlägt den Läufer auf g3.','Zug schon als Satz davor');
 assert.equal(g('Das erlaubt Schwarz: gxf4 schlägt den Läufer auf f4.'),'Das erlaubt Schwarz: gxf4. Das schlägt den Läufer auf f4.');
 for(const t of ['Lc4 greift mit dem Läufer auf c4 den Bauern auf f7 an.','c3 gibt die Dame auf d1 frei und nimmt dem Läufer auf e7 das Feld b4.',
  'Tg4 sperrt die 4. Reihe.','Der Gegner spielt exf6.','e5 droht exf6.','Sf3 ist ein guter Zug.','Lb5 greift den Springer auf c6 an und fesselt ihn.'])
  assert.equal(g(t),t,'bleibt: '+t);
 const t='Ld6 greift den Bauern auf h2 an.';
 assert.equal(Co.grundSprich(t,x=>ganz(x)||x==t),t,'ganz aufgenommen: bleibt');
 assert.equal(Co.grundSprich('Gut. '+t,x=>ganz(x)||x=='Gut. '+t),'Gut. '+t,'ganze Blase aufgenommen: bleibt');
 assert.equal(Co.grundSprich(t,x=>x!='Das greift den Bauern auf h2 an.'&&ganz(x)),t,'neuer Satz noch nicht aufgenommen: bleibt (vor der Aufnahme wie bisher)');
 assert.equal(Co.grundSprich(null,ganz),null);
 const V=await import('../voice.js');assert.equal(V.ganz(t),false,'ohne Index nie ganz: die Läufe sprechen wie bisher');
 assert.equal(Co.sprich(t),t,'die Anzeige und sprich bleiben')});

test('SG.3: Gegenprobe Blase für Blase (tools/ton-ganz.mjs vergleich): Wechsel, schlechter, mehr Clips; andere Blasen werfen',async()=>{
 const {vergleich}=await import('../tools/ton-ganz.mjs'),b=(t,art,n)=>({form:'Coach-Partie',t,v:t,art,n});
 const r=vergleich([b('a','stuecke',3),b('b','ganz',1),b('c','saetze',2)],[b('a','saetze',2),b('b','umgeformt',2),b('c','saetze',3)]);
 assert.deepEqual(r.wechsel,{'Coach-Partie: stuecke → saetze':1,'Coach-Partie: ganz → umgeformt':1});assert.equal(r.schlechter.length,1);assert.equal(r.mehr,1);
 assert.throws(()=>vergleich([b('a','ganz',1)],[b('x','ganz',1)]))});
