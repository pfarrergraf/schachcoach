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
 const F=[...[Wl.FEST,Wa.FEST,Vt.FEST].flatMap(Object.values),Co.FEST.droht.replace('{zug} ','').replace(/\.$/,'')];for(const [k,g] of Object.entries(Co.GRUND))assert.ok(F.includes(g.t),k+': '+g.t);
 const S=Co.grundSaetze(),ganz=t=>S.includes(String(t));
 assert.ok(S.includes('Das greift den Bauern auf h2 an.')&&S.includes('Das fesselt den Springer auf f6 an die Dame.')&&S.includes('Das bereitet diesen Zug vor.'));
 assert.ok(!S.includes('Das greift den König auf e8 an.')&&!S.includes('Das schlägt den Bauern auf e8.')&&!S.includes('Das fesselt die Dame auf d8 an den Turm.'),'nie König als Ziel, Bauer nie auf Reihe 8, Fesselung nur vor Wertvollerem');
 const g=t=>Co.grundSprich(t,ganz);
 assert.equal(g('Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.'),'Ld6. Das greift den Bauern auf h2 an. Das ist die beste Verteidigung.');
 assert.equal(g('Sf3 deckt den Bauern auf e5, entwickelt eine Figur und bereitet 0-0 vor.'),'Sf3. Das deckt den Bauern auf e5. Das entwickelt eine Figur. Das bereitet diesen Zug vor. 0-0.');
 assert.equal(g('Deine Antwort: hxg3. hxg3 schlägt den Läufer auf g3.'),'Deine Antwort: hxg3. Das schlägt den Läufer auf g3.','Zug schon als Satz davor');
 assert.equal(g('Das erlaubt Schwarz: gxf4 schlägt den Läufer auf f4.'),'Das erlaubt Schwarz: gxf4. Das schlägt den Läufer auf f4.');
 for(const t of ['Lc4 greift mit dem Läufer auf c4 den Bauern auf f7 an.','c3 gibt die Dame auf d1 frei und nimmt dem Läufer auf e7 das Feld b4.',
  'Tg4 sperrt die 4. Reihe.','Der Gegner spielt exf6.','Sf3 ist ein guter Zug.','Lb5 greift den Springer auf c6 an und fesselt ihn.'])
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

test('SG.3 (d): Grund als eigener Satz in eigener Blase – angezeigt wie gesprochen, sonst eine Blase wie bisher; die Läufe sagen jede Blase',async()=>{
 const Co=await import('../coachpartie.js'),S=Co.grundSaetze(),ganz=t=>S.includes(String(t)),b=(t,w=t)=>Co.grundBlasen(t,w,ganz);
 assert.deepEqual(b('exf6 schlägt den Springer auf f6.'),[['exf6.','exf6.'],['Das schlägt den Springer auf f6.','Das schlägt den Springer auf f6.']]);
 assert.deepEqual(b('Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung. Weiß steht besser.'),
  [['Ld6.','Ld6.'],['Das greift den Bauern auf h2 an.','Das greift den Bauern auf h2 an.'],['Das ist die beste Verteidigung.','Das ist die beste Verteidigung.'],['Weiß steht besser.','Weiß steht besser.']]);
 assert.deepEqual(b('Sf3 bereitet 0-0 vor.'),[['Sf3.','Sf3.'],['Das bereitet diesen Zug vor. 0-0.','Das bereitet diesen Zug vor. 0-0.']],'Zug nach dem festen Satz bleibt in dessen Blase');
 assert.deepEqual(b('Deine Antwort: hxg3. hxg3 schlägt den Läufer auf g3.'),[['Deine Antwort: hxg3.','Deine Antwort: hxg3.'],['Das schlägt den Läufer auf g3.','Das schlägt den Läufer auf g3.']]);
 // gesprochen anders als angezeigt (sprich, schon Gesagtes fällt weg): Blase für Blase gepaart
 assert.deepEqual(b('Das ist der beste Zug. d4 greift den Springer auf c3 an.','d4 greift den Springer auf c3 an.'),[['Das ist der beste Zug. d4.','d4.'],['Das greift den Springer auf c3 an.','Das greift den Springer auf c3 an.']]);
 // bleibt eine Blase: nichts umgeformt, nicht aufgenommen, stumm, Anzeige passt nicht Grund für Grund
 for(const t of ['Der Gegner spielt exf6.','Lb5 greift den Springer auf c6 an und fesselt ihn.'])assert.deepEqual(b(t),[[t,t]]);
 assert.deepEqual(Co.grundBlasen('exf6 schlägt den Springer auf f6.','exf6 schlägt den Springer auf f6.',()=>false),[['exf6 schlägt den Springer auf f6.','exf6 schlägt den Springer auf f6.']],'vor der Aufnahme wie bisher');
 assert.deepEqual(b('exf6 schlägt den Springer auf f6.',null),[['exf6 schlägt den Springer auf f6.',null]],'bewusst stumm bleibt stumm');
 assert.deepEqual(b('Gut gespielt.','exf6 schlägt den Springer auf f6.'),[['Gut gespielt.','exf6. Das schlägt den Springer auf f6.']]);
 for(const t of ['exf6 schlägt den Springer auf f6.','Ld6 greift den Bauern auf h2 an und ist die beste Verteidigung.','Gut. Sf3 bereitet 0-0 vor. Danach e4.'])
  assert.equal(b(t).map(x=>x[1]).join(' '),Co.grundSprich(t,ganz),'gesprochen zusammen wie grundSprich: '+t);
 // ohne Index (voice.js ganz) teilen die Läufe nichts
 const {grund}=await import('../coachpartie-lauf.js');assert.deepEqual(grund('exf6 schlägt den Springer auf f6.','exf6 schlägt den Springer auf f6.'),[['exf6 schlägt den Springer auf f6.','exf6 schlägt den Springer auf f6.']]);
 // Coach-Partie und Vertiefung sagen jede Blase einzeln (ctx.grund ersetzt grund im Messlauf)
 const fs=await import('node:fs'),q=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
 assert.match(q('coachpartie-lauf.js'),/const L=\(ctx\.grund\?\?grund\)\(d,w,vor\);for\(const \[a,b\] of L\)ctx\.say\(a,cls,b\)/);
 assert.match(q('vertiefung-lauf.js'),/for\(const \[a,b\] of \(ctx\.grund\?\?grund\)\(d,einmal\(sprechfassung\(Co\.sprich\(d\)\)\)\)\)ctx\.say\(a,c,b\)/)});

test('SG.3 (d): Messung teilt wie die App (mitGrund), Gegenprobe zählt geteilte Blasen als eine',async()=>{
 const {mitGrund,vergleich}=await import('../tools/ton-ganz.mjs'),Co=await import('../coachpartie.js'),{norm,hash}=await import('../voice.js');
 const H=new Set(Co.grundSaetze().map(t=>hash(norm(t)))),has=k=>H.has(hash(k)),t='exf6 schlägt den Springer auf f6.';
 const B=mitGrund([{form:'Coach-Partie',t,v:t,g:true},{form:'Coach-Partie',t:'Gut.',v:'Gut.'}],has,Co.grundBlasen);
 assert.deepEqual(B.map(b=>[b.t,b.v,b.von,b.teil]),[['exf6.','exf6.',t,0],['Das schlägt den Springer auf f6.','Das schlägt den Springer auf f6.',t,1],['Gut.','Gut.',undefined,undefined]]);
 const x=(t,art,n,von,teil)=>({form:'Coach-Partie',t,v:t,art,n,...(von?{von,teil}:{})});
 const r=vergleich([x(t,'umgeformt',3),x(t,'umgeformt',3),x('Gut.','ganz',1)],[x('exf6.','ganz',1,t,0),x('Das …','ganz',1,t,1),x('exf6.','saetze',1,t,0),x('Das …','ganz',1,t,1),x('Gut.','ganz',1)]);
 assert.deepEqual(r.wechsel,{'Coach-Partie: umgeformt → ganz':1,'Coach-Partie: umgeformt → saetze':1});assert.equal(r.schlechter.length,0);
 assert.throws(()=>vergleich([x(t,'ganz',1)],[x('exf6.','ganz',1,t,0),x('Gut.','ganz',1,'Gut.',0)]))});

test('SG.3 (d): durchgespielt mit gedachtem Index – Coach-Partie und Vertiefung laufen durch, Gründe stehen in eigenen Blasen, keine leere',async()=>{
 const Co=await import('../coachpartie.js'),{laufe}=await import('./st4-lauf.mjs'),S=new Set(Co.grundSaetze());let geteilt=0;
 const log=await laufe({saat:7,grund:(t,w)=>{const L=Co.grundBlasen(t,w,x=>S.has(String(x)));if(L.length>1)geteilt++;return L}});
 const B=log.filter(x=>x.art=='say'&&/^(coach|vertiefung)/.test(x.wo));assert.ok(geteilt>=5,'geteilt: '+geteilt);
 assert.ok(B.every(x=>x.t==null||String(x.t).trim()),'keine leere Blase');
 const G=B.filter(x=>S.has(x.t));assert.ok(G.length>=geteilt&&G.every(x=>x.v===x.t),'Grund-Blasen angezeigt wie gesprochen');
 assert.ok(B.some(x=>x.wo.startsWith('vertiefung')&&S.has(x.t)),'auch in der Vertiefung')});

test('SG.3 (a): Gegnerzug und Drohung außerhalb des Baums – fester Satz und Zug als eigener Satz, im Baum ganz Gesammeltes bleibt, der Zug kommt nicht doppelt',async()=>{
 const Co=await import('../coachpartie.js'),S=new Set([...Co.grundSaetze(),Co.LAGE_SPRICH]),ganz=t=>S.has(String(t)),b=(t,vor)=>Co.grundBlasen(t,t,ganz,vor);
 assert.ok(S.has('Das droht diesen Zug.')&&Co.LAGE_SPRICH=='Der Gegner spielt diesen Zug.');
 assert.deepEqual(b('Der Gegner spielt exf6.'),[['Der Gegner spielt diesen Zug. exf6.','Der Gegner spielt diesen Zug. exf6.']]);
 assert.deepEqual(b('Der Gegner spielt 0-0-0.'),[['Der Gegner spielt diesen Zug. 0-0-0.','Der Gegner spielt diesen Zug. 0-0-0.']]);
 assert.deepEqual(b('Dg3 droht Dxg7.'),[['Dg3.','Dg3.'],['Das droht diesen Zug. Dxg7.','Das droht diesen Zug. Dxg7.']]);
 assert.deepEqual(b('Sf6 droht …Sxe4.'),[['Sf6.','Sf6.'],['Das droht diesen Zug. …Sxe4.','Das droht diesen Zug. …Sxe4.']],'Drohung von Schwarz');
 assert.deepEqual(b('Dg3 droht Matt mit Dxg7#.'),[['Dg3.','Dg3.'],['Das droht Matt mit diesem Zug. Dxg7#.','Das droht Matt mit diesem Zug. Dxg7#.']],'Matt bleibt drohtMatt');
 // der Satz davor endet mit dem Zug: er fällt am Anfang weg (gesprochen wie angezeigt), sonst nicht
 assert.deepEqual(b('Dg3 droht Dxg7.','Der Gegner spielt diesen Zug. Dg3.'),[['Das droht diesen Zug. Dxg7.','Das droht diesen Zug. Dxg7.']]);
 assert.deepEqual(b('Dg3 droht Dxg7.','Der Gegner spielt Dg3.'),[['Das droht diesen Zug. Dxg7.','Das droht diesen Zug. Dxg7.']],'auch nach dem ganz aufgenommenen Satz');
 assert.deepEqual(b('Dg3 droht Dxg7.','Der Gegner spielt Sg3.')[0],['Dg3.','Dg3.']);
 assert.equal(Co.grundSprich('Dg3 droht Dxg7.',ganz,'Der Gegner spielt Dg3.'),'Das droht diesen Zug. Dxg7.');
 // im Baum ganz gesammelt: bleibt; vor der Aufnahme des festen Satzes: bleibt; „… und droht.“ ohne Zug: bleibt
 for(const t of ['Der Gegner spielt g6.','Lb5 droht Lxc6.'])assert.deepEqual(Co.grundBlasen(t,t,x=>ganz(x)||x==t),[[t,t]],'ganz: '+t);
 assert.deepEqual(Co.grundBlasen('Der Gegner spielt exf6.','Der Gegner spielt exf6.',x=>x!=Co.LAGE_SPRICH&&ganz(x)),[['Der Gegner spielt exf6.','Der Gegner spielt exf6.']]);
 assert.deepEqual(Co.grundBlasen('Dg3 droht Dxg7.','Dg3 droht Dxg7.',x=>x!='Das droht diesen Zug.'&&ganz(x)),[['Dg3 droht Dxg7.','Dg3 droht Dxg7.']]);
 for(const t of ['Der Gegner spielt Sf6 und droht.','Der Gegner spielt diesen Zug.'])assert.deepEqual(b(t),[[t,t]]);
 // die Sammlung führt beide festen Sätze, gegnerSatz liefert die Form, die umgeformt wird
 const {TEXTE}=await import('../tools/stimme.mjs'),{norm,hash}=await import('../voice.js');for(const t of [Co.LAGE_SPRICH,'Das droht diesen Zug.'])assert.ok(hash(norm(t)) in TEXTE.co,t);
 assert.match(Co.gegnerSatz('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3','Bc4')??'',/^Bc4 /);
 // die Läufe merken sich, was zuletzt gesprochen wurde (vor), und vergessen es mit der Runde
 const {laufe}=await import('./st4-lauf.mjs');let mitVor=0;
 await laufe({saat:7,grund:(t,w,vor)=>{if(vor)mitVor++;return[[t,w]]}});assert.ok(mitVor>0,'vor kommt an')});

test('SG.3 (b): Zugfolge und Rangliste aus „Warum?“ – je Zug ein Satz, angezeigt wie gesprochen, nur mit den festen Sätzen und nicht ganz Aufgenommenes',async()=>{
 const Co=await import('../coachpartie.js'),F=Co.FOLGE_SPRICH,S=new Set([...Object.values(F),'Der Unterschied beträgt 0,3 Bauern.']),ganz=t=>S.has(String(t)),b=t=>Co.grundBlasen(t,t,ganz);
 const de=await import('../coachpartie-lauf.js'),satz=(k,o)=>Co.FEST[k].replace(/\{(\w+)\}/g,(_,n)=>o[n]);
 const f=satz('kFolge',{zug:'Sf3',folge:'Sc6 Lb5 a6'}),d=satz('kDanach',{liste:'Sc6, Lb5 (0,3 Bauern dahinter) und a6'}),d1=satz('kDanach',{liste:'Sc6'});
 assert.equal(f,'So geht es nach Sf3 weiter: Sc6 Lb5 a6.');
 assert.deepEqual(b(f),[['Sf3. So geht es weiter. Sc6. Lb5. a6.','Sf3. So geht es weiter. Sc6. Lb5. a6.']]);
 assert.deepEqual(b('So geht es nach 0-0 weiter: …Sxe4 Te1+ d5 Lxc6 bxc6 Lxe4#.')[0][1],'0-0. So geht es weiter. …Sxe4. Te1+. d5. Lxc6. bxc6. Lxe4#.');
 assert.deepEqual(b(d),[['Danach kommen diese Züge. Sc6. Lb5. Der Unterschied beträgt 0,3 Bauern. a6.','Danach kommen diese Züge. Sc6. Lb5. Der Unterschied beträgt 0,3 Bauern. a6.']]);
 assert.deepEqual(b(d1),[['Danach kommt dieser Zug. Sc6.','Danach kommt dieser Zug. Sc6.']]);
 assert.equal(Co.grundSprich(f,ganz),'Sf3. So geht es weiter. Sc6. Lb5. a6.');
 // bleibt: ganz aufgenommen, fester Satz oder Satz mit der Zahl fehlt, Liste ohne Züge (Fließtext der Fallen)
 assert.deepEqual(Co.grundBlasen(f,f,x=>ganz(x)||x==f),[[f,f]]);
 assert.deepEqual(Co.grundBlasen(f,f,x=>x!=F.folge&&ganz(x)),[[f,f]]);
 assert.deepEqual(Co.grundBlasen(d,d,x=>x!='Der Unterschied beträgt 0,3 Bauern.'&&ganz(x)),[[d,d]]);
 assert.deepEqual(Co.grundBlasen(d1,d1,x=>x!=F.danach1&&ganz(x)),[[d1,d1]]);
 for(const t of ['Danach kommen Le3, die Türme nach c1 und e1 und der Springer nach d5.','So geht es nach Sf3 weiter: mit Druck auf e5.'])assert.deepEqual(b(t),[[t,t]],t);
 // der Lauf sagt die Sätze von kette so (ohne Index wie bisher), die Sammlung führt die festen Sätze, der Satz mit der Zahl ist je Wert gesammelt
 const {TEXTE}=await import('../tools/stimme.mjs'),{norm,hash}=await import('../voice.js'),H=new Set(Object.values(TEXTE).flatMap(Object.keys));
 for(const t of Object.values(F))assert.ok(H.has(hash(norm(t))),t);
 const W=await import('../widerlegung.js');for(const cp of [5,30,400,2*Co.K.KAPPE_CP])assert.ok(H.has(hash(norm(`Der Unterschied beträgt ${W.bauern(cp)} Bauern.`))),String(cp));
 assert.deepEqual(de.grund(f,f),[[f,f]],'ohne Index bleibt alles')});

test('SG.3 (b): „Warum?“ aus dem Vorrat durch den Sprecher des Laufs – Folge und Rangliste je Zug ein Satz, angezeigt wie gesprochen',async()=>{
 const fs=await import('node:fs'),{Chess}=await import('../chess.js'),Bm=await import('../baum.js'),Co=await import('../coachpartie.js'),W=await import('../widerlegung.js');
 const {sprecher}=await import('../coachpartie-lauf.js'),{de}=await import('../explain.js'),lade=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
 const D=lade('repertoire.json'),q={baum:{weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')},mensch:lade('human.json'),...Co.vorratQuellen([lade('vorrat/london.json')]),rechne:()=>{throw new Error('nicht rechnen')}};
 const c=new Chess;c.move('d4');c.move('e5');const k=await Co.kette(c.fen(),'dxe5',q);assert.ok(k.saetze[0].startsWith('So geht es nach dxe5'),k.saetze.join('\n'));
 const S=new Set([...Object.values(Co.FOLGE_SPRICH),...Array.from({length:2*Co.K.KAPPE_CP/10+1},(_,i)=>`Der Unterschied beträgt ${W.bauern(i*10)} Bauern.`)]),log=[];
 const sag=sprecher({de,say:(t,c,v)=>log.push([t,v]),grund:(d,w,vor)=>Co.grundBlasen(d,w,t=>S.has(String(t)),vor)});for(const t of k.saetze)sag(t);
 assert.ok(log[0][0].startsWith('dxe5. So geht es weiter. ')&&log[0][0]===log[0][1],JSON.stringify(log[0]));
 assert.ok(log[0][0].split(' ').slice(5).every(x=>x.endsWith('.')),'jeder Zug der Folge ein Satz');
 const d=log.find(([t])=>t.startsWith('Danach'));assert.ok(d,'Rangliste');assert.ok(/^Danach (kommt dieser Zug|kommen diese Züge)\. /.test(d[0])&&d[0]===d[1],JSON.stringify(d))});

test('SG.3 (c): Züge des Gegners aus den verwandten Stellungen (systemWo, autopilotWo) – je Zug ein Satz, angezeigt wie gesprochen, nur mit den festen Sätzen',async()=>{
 const fs=await import('node:fs'),Bm=await import('../baum.js'),Co=await import('../coachpartie.js'),{Chess}=await import('../chess.js'),{de:de0}=await import('../explain.js'),{deText}=await import('../coachpartie-lauf.js'),de=x=>deText(x,de0),F=Co.WO_SPRICH,R='Dein Repertoire spielt hier einen anderen Zug.';
 const S=new Set([...Object.values(F),R]),ganz=t=>S.has(String(t)),b=t=>Co.grundBlasen(t,Co.sprich(t),ganz);
 // echter Zug des Systems aus dem Repertoire (wie tests/coachpartie.test.mjs): nach 1.d4 e5 ist Lf4 dein Zug gegen andere Antworten (Satz englisch, angezeigt deutsch wie im Lauf)
 const D=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url))),B=Bm.baum(D,'weiss'),s=Co.systemZug(B,Bm.finde(B,['d4','e5']));
 const c=new Chess;c.move('d4');c.move('e5');const fen=c.fen(),o={fen,zug:'Bf4',haupt:'dxe5',bester:'dxe5',abstand:40,plan:s,stufe:'spielbar',rang:2,gruende:[],fertig:true};
 const t=de(Co.satz(o)),G=s.gegen.slice(0,Co.K.AUTOPILOT_NENNEN).map(x=>de(x)+'.');assert.ok(t.startsWith('Gegen …'),t);
 const x=b(t);assert.equal(x[0][0],x[0][1]);
 assert.equal(x[0][0],'Lf4. '+(G.length>1?F.gegen:F.gegen1)+' '+G.map(g=>'…'+g).join(' ')+' '+R,'nennt der nächste Satz dxe5 zuerst, steht er hier nicht');
 assert.equal(x[1][1],'dxe5. Dieser Zug ist hier stärker. Der Unterschied beträgt 0,4 Bauern.');
 // anderer bester Zug: der Zug des Repertoires steht als eigener Satz
 const t2=de(Co.satz({...o,bester:'Nf3'}));assert.equal(b(t2)[0][0],'Lf4. '+(G.length>1?F.gegen:F.gegen1)+' '+G.map(g=>'…'+g).join(' ')+' '+R+' dxe5.');
 // Autopilot: ein Gegnerzug, Satz „Hier aber nicht.“
 const a=de(Co.satz({...o,plan:null,autopilot:{gegen:['c5']},stufe:'fehler'}));assert.ok(a.includes('Gegen …c5 ist Lf4 dein Zug, hier nicht.'),a);
 assert.deepEqual(b(a).map(([d,w])=>[d==w,w]).slice(0,2),[[true,Co.FEST.autopilot],[true,'Lf4. '+F.gegen1+' …c5. '+F.nicht]]);
 assert.equal(Co.grundSprich('Gegen e4 und d4 ist …Sf6 dein Zug, hier nicht.',ganz),'…Sf6. '+F.gegen+' e4. d4. '+F.nicht);
 // bleibt: ganz aufgenommen, fester Satz fehlt, ohne Index
 const w='Gegen …c5 ist Lf4 dein Zug, hier nicht.';
 assert.deepEqual(Co.grundBlasen(w,w,x=>ganz(x)||x==w),[[w,w]]);
 assert.deepEqual(Co.grundBlasen(w,w,x=>x!=F.nicht&&ganz(x)),[[w,w]]);
 assert.deepEqual(Co.grundBlasen(t,t,x=>x!=R&&ganz(x)),[[t,t]]);
 assert.deepEqual(Co.grundBlasen(w,w,()=>false),[[w,w]]);
 // die Sammlung führt die festen Sätze
 const {TEXTE}=await import('../tools/stimme.mjs'),{norm,hash}=await import('../voice.js'),H=new Set(Object.values(TEXTE).flatMap(Object.keys));
 for(const y of [...Object.values(F),R])assert.ok(H.has(hash(norm(y))),y)});
