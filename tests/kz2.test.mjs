// KZ.2 Kinderansicht: nächster Schritt, Weg, Startseite, ruhige Gestaltung. Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as K from '../kinder/ansicht.js';import * as Z from '../zugang.js';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const S=K.PROBE,KIND={id:'zabc',name:'Kind A',gruppe:'k8',zeichen:'mond'};
const text=h=>h.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]*>/g,' ');
const stand=o=>({...K.lesen(speicher()),...o});
const alleVon=id=>Object.fromEntries(S.lektionen(id,'k8').map(l=>[l.id,'2026-12-29']));

test('KZ.2 Text je Altersgruppe, sonst k8',()=>{assert.equal(K.tx({k8:'acht',k5:'fünf'},'k5'),'fünf');assert.equal(K.tx({k8:'acht'},'k11'),'acht');assert.equal(K.tx('alle','k14'),'alle');assert.equal(K.tx(null,'k8'),'')});

test('KZ.2 Probedaten in der Form der Schnittstelle (stufen.js von KL)',()=>{assert.ok(S.STUFEN.length>=3);
 const THEMEN=new Set(datei('TASKS.md').match(/Themen \(gemeinsame Kennungen\): `([^`]+)`/)[1].split(/\s+/));
 for(const s of S.STUFEN){assert.ok(s.id!=null&&s.titel?.k8&&s.themen.length);for(const th of s.themen)assert.ok(THEMEN.has(th),'Thema '+th);
  for(const l of S.lektionen(s.id,'k8')){assert.equal(l.stufe,s.id);assert.ok(l.titel.k8&&l.schritte.length);for(const x of l.schritte)assert.ok(['zeig','zusammen','allein','spiel'].includes(x.art))}}});

test('KZ.2 Stand: eigener Schlüssel je Zugang, kaputt oder fehlend = leer',()=>{assert.equal(Z.sk(K.STAND),'sc-kinder');
 assert.deepEqual(K.lesen(speicher()),{v:1,einstieg:null,pruefung:null,stufe:null,fertig:{}});assert.equal(K.lesen(speicher({'sc-kinder':'{kaputt'})).einstieg,null);
 assert.equal(K.lesen(speicher({'sc-kinder':'{"v":1,"einstieg":"ja","fertig":null}'})).einstieg,'ja');assert.deepEqual(K.lesen(speicher({'sc-kinder':'{"v":1,"fertig":null}'})).fertig,{})});

test('KZ.2 nächster Schritt: Einstieg, angefangene Prüfung, Lektion, am Ende Spielen',()=>{
 assert.equal(K.naechster(stand({}),S,'k8').art,'einstieg');
 assert.equal(K.naechster(stand({einstieg:'ja',pruefung:{z:{}}}),S,'k8').art,'pruefung');
 let n=K.naechster(stand({einstieg:'nein'}),S,'k8');assert.equal(n.art,'lektion');assert.equal(n.stufe,0);assert.equal(n.id,'0-turm');assert.match(n.satz,/Weiter mit: So ziehen die Figuren/);
 assert.equal(K.naechster(stand({einstieg:'nein'}),S,'k5').titel,'Die Figuren','Titel für die Jüngsten');
 n=K.naechster(stand({einstieg:'ja',pruefung:{ergebnis:{stufe:2}},stufe:2}),S,'k8');assert.equal(n.stufe,2);assert.equal(n.titel,'Nichts verschenken');assert.equal(n.klein,'Weiter mit');
 n=K.naechster(stand({einstieg:'nein',stufe:0,fertig:{...alleVon(0),'1-schach':'x'}}),S,'k8');assert.equal(n.stufe,1);assert.equal(n.id,'1-abwehr');
 const alles=Object.assign({},...S.STUFEN.map(s=>alleVon(s.id)));assert.equal(K.naechster(stand({einstieg:'ja',fertig:alles}),S,'k8').art,'spielen')});

test('KZ.2 Weg: vor der aktuellen Stufe fertig, dann jetzt, dann später; keine Zahlen',()=>{
 const w=K.weg(stand({einstieg:'ja',stufe:2}),S,'k8');assert.deepEqual(w.map(x=>x.zustand),['fertig','fertig','jetzt','spaeter','spaeter','spaeter','spaeter']);
 assert.ok(K.weg(stand({}),S,'k8')[0].zustand==='jetzt');
 const h=K.wegHtml({weg:w});assert.equal((h.match(/aria-current="step"/g)||[]).length,1);assert.doesNotMatch(text(h),/\d/)});

test('KZ.2 Startseite: großer nächster Schritt, darunter Weg, Spielen, Aufgaben, Für Eltern; Nochmal hören und Tempo',()=>{
 const h=K.startHtml({zugang:KIND,schritt:K.naechster(stand({einstieg:'nein'}),S,'k8'),rate:1}),ohne=text(h);
 assert.match(h,/class="lt[ "]/,'tab() fokussiert .lt');assert.match(h,/Hallo, Kind A/);
 const los=h.indexOf('data-kz="los"');assert.ok(los>0);let vor=los;for(const k of ['weg','spielen','aufgaben','eltern']){const i=h.indexOf(`data-kz="${k}"`);assert.ok(i>vor,k+' nach dem Schritt');vor=i}
 assert.match(h,/Weiter mit<\/small><b>So ziehen die Figuren<\/b>/);assert.match(h,/data-kz="nochmal"/);assert.match(h,/data-kz="tempo"[^>]*>.*Tempo: normal/);
 assert.doesNotMatch(ohne,/\d/,'keine Zahl auf der Startseite');assert.doesNotMatch(ohne,/Punkt|Serie|in Folge|Rang|besser als|Sterne|Pokal/i,'keine Punktejagd, keine Serie, kein Vergleich');
 assert.match(K.startHtml({zugang:{...KIND,name:'<b>A'},schritt:K.naechster(stand({}),S,'k8')}),/Hallo, &#60;b&#62;A/,'Name maskiert')});

test('KZ.2 Seiten für noch nicht fertige Abläufe: ruhiger Satz mit Zurück',()=>{for(const k of ['los','pruefung','lektion','spielen','aufgaben']){assert.ok(K.BALD[k]);assert.doesNotMatch(K.BALD[k],/Fehler|nicht verfügbar/)}
 const h=K.baldHtml({titel:'Spielen',satz:K.BALD.spielen});assert.match(h,/data-kz="heim"/);assert.match(h,/class="lt" tabindex="-1"/);assert.match(h,/data-kz="nochmal"/)});

test('KZ.2 Gestaltung: Tippflächen mindestens 56 px, nur Farben der App, eigenes Brett nur hochkant',()=>{const c=datei('kinder/kinder.css'),kz=c.slice(c.indexOf('/* KZ.2'));
 for(const m of kz.matchAll(/min-height:(\d+)px/g))assert.ok(+m[1]>=56,'min-height '+m[1]);assert.match(kz,/\.kd button\{min-height:56px/);
 assert.doesNotMatch(kz.replace(/#fff\b/g,''),/#[0-9a-f]{3,8}\b/i,'keine neuen Farben');assert.match(kz,/body\.kind #nav,body\.kind #set\{display:none\}/,'kein Menü und keine Einstellungen der Erwachsenen');
 assert.match(kz,/@media\(max-width:859px\) and \(orientation:portrait\)\{body\.kind #board/,'breites Layout bleibt wie es ist')});

test('KZ.2 Einbau: app.js nur für Kinderzugänge, Datei im Offline-Speicher, kein Modul von KL vorweggenommen',()=>{const a=datei('app.js');
 assert.match(a,/^import \* as Ki from '\.\/kinder\/ansicht\.js';$/m,'eigene Importzeile');
 assert.match(a,/\nif\(Zu\.istKind\(Zu\.aktuell\(\)\)\)\{[^\n]*PAGES\.home=Ki\.einrichten\(\{S,save,vo,V,app:\(\)=>\(\{[^}]*\}\)\}\)\}\n/);assert.equal(Z.istKind(Z.aktuell()),false,'erster Zugang: Heute wie bisher');
 assert.match(datei('sw.js'),/'kinder\/ansicht\.js'/);assert.ok(!fs.existsSync(new URL('../kinder/stufen.js',import.meta.url))||!datei('kinder/stufen.js').includes('PROBE'));
 assert.doesNotMatch(datei('kinder/ansicht.js'),/localStorage\.setItem/,'die Ansicht schreibt keinen Stand')});

test('KZ.2 stufen(): ohne kinder/stufen.js die Probedaten',async()=>{const x=await K.stufen();assert.ok(x.STUFEN.length&&typeof x.lektionen=='function')});

test('KZ.3 echte Stufen von KL: Kennungen sind Zahlen, Stufen ohne Lektionen gelten nicht als geschafft',async()=>{const R=K.mitProbe(await import('../kinder/stufen.js'));
 assert.deepEqual(R.STUFEN.map(s=>s.id),[0,1,2,3,4,5,6]);let n=K.naechster(stand({einstieg:'ja',stufe:2}),R,'k8');assert.equal(n.art,'lektion');assert.equal(n.stufe,2);assert.equal(n.titel,'Nichts verschenken');
 n=K.naechster(stand({einstieg:'nein',stufe:0}),R,'k8');assert.equal(n.art,'lektion');assert.equal(n.stufe,0,'Stufe 0 ist nicht „leer“');
 assert.deepEqual(K.weg(stand({einstieg:'ja',stufe:2}),R,'k8').map(x=>x.zustand),['fertig','fertig','jetzt','spaeter','spaeter','spaeter','spaeter']);
 const x=await K.stufen();assert.equal(x.STUFEN[0].id,0,'stufen() nimmt die echten')});
