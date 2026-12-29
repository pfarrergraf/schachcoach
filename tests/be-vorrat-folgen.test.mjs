// BE.34: fertige Folgen aus dem Vorrat (vorrat/<system>-folgen.json) in „Zeig mir“ bei ihrer Eröffnung. Ohne Engine, ohne DOM:
// Liste nach Art, Abspielen über Fo.zeige, Titel und Sätze, „Selbst üben“ nur mit Abzweigung, Laden erst beim Öffnen der Eröffnung.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {bilder,texte,zeige} from '../folgen.js';import {LESSONS} from '../lessons.js';
import {FOLGEN_VON,FOLGEN_ART,folgenNachArt} from '../vorrat.js';import {SYSTEME} from '../tools/vorrat.mjs';
import * as Bm from '../baum.js';import * as Co from '../coachpartie.js';
const root=new URL('../',import.meta.url),datei=f=>fs.readFileSync(new URL(f,root),'utf8'),J=f=>JSON.parse(datei(f));
const dateien=fs.readdirSync(new URL('vorrat/',root)).filter(f=>f.endsWith('-folgen.json')),PAKETE=dateien.map(f=>J('vorrat/'+f));
const ALLE=PAKETE.flatMap(P=>P.folgen),app=datei('app.js');

test('jede Eröffnung mit fertigen Folgen hat ihre Gruppe in lessons.js, Zuordnung wie im Erzeuger',()=>{const g=new Set(LESSONS.map(l=>l.group));
 assert.equal(ALLE.length,33);
 for(const P of PAKETE){assert.equal(FOLGEN_VON[P.gruppe],P.id,P.gruppe);assert.equal(SYSTEME[P.id].gruppe,P.gruppe);assert.ok(g.has(P.gruppe),P.gruppe)}
 for(const [g,id] of Object.entries(FOLGEN_VON))assert.equal(SYSTEME[id]?.gruppe,g)});

test('jede Folge steht genau einmal in der Liste ihrer Eröffnung, nach Art: Fallen, Vorteil verwerten, häufige Fehler',()=>{
 for(const P of PAKETE){const G=folgenNachArt(P.folgen),l=G.flatMap(x=>x[1]);
  assert.deepEqual(l.map(f=>f.id).sort(),P.folgen.map(f=>f.id).sort(),P.id);
  const T=FOLGEN_ART.map(a=>a[1]);assert.deepEqual(G.map(x=>x[0]),T.filter(t=>G.some(x=>x[0]==t)),'Reihenfolge der Arten');
  for(const [t,x] of G){assert.ok(x.length);const a=FOLGEN_ART.find(y=>y[1]==t)[0];for(const f of x)assert.equal(f.art,a,f.id)}}
 assert.deepEqual([...new Set(ALLE.map(f=>f.art))].sort(),['falle','fehler','verwerten'])});

test('jede Folge läuft in der App durch (Fo.zeige) und spricht jeden Satz',async()=>{const w=()=>new Promise(r=>setImmediate(r));
 for(const F of ALLE){const ges=[],ctx={B:{set(){},arrows(){},badge(){}},say:(t,c,v)=>{if(v!==null)ges.push(t)},acts(){},bar(){},line(){},tick(){},alive(){},talk:{replaceChildren(){}},hush(){},quiet:()=>Promise.resolve()};
  assert.equal(await zeige(ctx,F,w),'fertig',F.id);assert.deepEqual(ges,bilder(F).filter(b=>b.text).map(b=>b.text),F.id)}});

test('Titel sagen, was man lernt: eindeutig je Eröffnung, ohne Zugschrift und Zeichen; Sätze ohne Leerlauf und ohne Wiederholung',()=>{
 for(const P of PAKETE){const t=P.folgen.map(f=>f.titel);assert.equal(new Set(t).size,t.length,P.id)}
 for(const F of ALLE){assert.doesNotMatch(F.titel,/(?<![\wäöü])(?:[NBQRKSLTD][a-h]?[1-8]?x?[a-h][1-8]|O-O)|[!?]|Vorsicht im|im \d+\. Zug$/,F.titel);
  assert.match(F.titel,/: (Das Schach auf|Der Schlag auf|Der Zug nach|Mit Schach auf|Mit dem Schlag auf|Mit dem Zug nach|Dieser Fehler|Nach dem Fehler|Nach (dem \p{L}+(zug nach|schlag auf) [a-h][1-8]|der Rochade) )/u,F.titel);
  assert.doesNotMatch(F.titel,/\(\d+\)/,F.id+': Titel mit Nummer (BE.36 f)');
  const T=bilder(F).filter(b=>b.text).map(b=>b.text);assert.equal(new Set(T).size,T.length,F.id+': Satz doppelt');
  assert.ok(!T.includes('Schau dir diese Stellung genau an.'),F.id);
  for(const s of T.filter(s=>/gewinnst?|Ergebnis/.test(s)))assert.match(s,/ Danach (stehst du|ist die)/,F.id+': Lage nach der Strafe')}
 // ein Ergebnis, das der Fehler davor schon hatte, steht nicht noch einmal da
 for(const F of ALLE){const E=F.teile.flatMap(t=>t.z).filter(Array.isArray).map(z=>z[1]).filter(s=>/(Du gewinnst|Dein Gegner gewinnt)/.test(s)).map(s=>s.split('. Danach')[0].replace(/^.*?(Du gewinnst|Dein Gegner gewinnt)/,'$1'));
  for(let i=1;i<E.length;i++)assert.notEqual(E[i],E[i-1],F.id)}});

test('„Selbst üben“ nur, wo die Folge eine Abzweigung hat (falleAusFolge mit ab)',()=>{const D=J('repertoire.json'),baum={weiss:Bm.baum(D,'weiss'),schwarz:Bm.baum(D,'schwarz')};
 // BE.36 (e): mit „!“ am ersten Zug der Strafe auch beim Fehler des Gegners; ohne Runde bleibt nur die Folge, deren richtiger Zug nicht im Repertoire steht
 // jede Runde hat mindestens eine Variante (Co.varianten wie in der App)
 const mensch=J('human.json'),ohne=[];for(const F of ALLE){const f=Co.falleAusFolge(F,baum);if(f?.ab!=null){assert.ok(f.ab<=f.pfad.length,F.id);assert.ok(Co.varianten(f,{baum,mensch}).length>=1,F.id)}else ohne.push(F.id)}
 assert.ok(ohne.length<=2,'ohne Runde: '+ohne.join(', '));
 for(const F of ALLE.filter(F=>F.art=='verwerten'))assert.equal(Co.falleAusFolge(F,baum).quelle,'folge',F.id);
 assert.match(app,/if\(vr&&fa===undefined\)\{fa=Co\.falleAusFolge\(F,\{weiss:await baumHol\('weiss'\),schwarz:await baumHol\('schwarz'\)\}\);alive\(\);if\(fa\?\.ab==null\)fa=null\}/);
 assert.match(app,/\(!vr\|\|fa\)&&\['Selbst üben','k',!N\]/,'ohne Abzweigung fehlt der Knopf');
 assert.match(app,/const f=vr\?fa:Co\.falleAusFolge/,'kein Rückfall auf den Koffer für Vorrat-Folgen');
 assert.match(app,/vtKnopf\(\{folge:F\.id,fens:vr\?vrFens\(F\):null\}\)/,'„Möchtest du mehr wissen?“ nur mit Eintrag in vertiefung.json');
 assert.match(app,/const E=Vt\.fuer\(d,q\)\[0\]\?\.\[1\]\|\|q\.fens\?\.map\(f=>Vt\.eintrag\(d,f\)\)\.find\(Boolean\)/,'Vorrat-Folge: Eintrag zur Stellung')});

test('Laden erst beim Öffnen der Eröffnung, danach offline aus sc-vorrat',()=>{const sw=datei('sw.js'),F=eval(sw.match(/F=(\[.*?\]);\n/s)[1]);
 assert.ok(!F.some(f=>f.startsWith('vorrat/')),'nicht vorab');
 const re=new RegExp(sw.match(/if\(\/(\\\/vorrat\\\/\[a-z0-9-\]\+\\\.json\$)\//)[1]);for(const f of dateien)assert.ok(re.test('/vorrat/'+f),f);
 assert.equal(app.match(/-folgen\.json/g).length,2,'nur kapitel und vrHol');assert.match(app,/load\('vorrat\/'\+id\+'-folgen\.json'\)/);
 assert.equal(app.match(/vrZm\(/g).length,1,'ein Aufruf');assert.equal(app.match(/vrHol\(/g).length,1,'nur aus vrZm');
 const og=app.indexOf("if(og&&og!='#fallen'&&g[og])"),auf=app.indexOf('${vrZm(og)}');assert.ok(og>0&&auf>og&&auf<app.indexOf("if(og=='#fallen')"),'nur auf der Seite der Eröffnung');
 assert.ok(auf>app.indexOf('${Fo.von(og).length?'),'hinter den handgeschriebenen');
 assert.match(app,/if\(cur=='lessons'&&og==g&&\$\('#stage'\)\.hidden\)tab\('lessons',0,\$\('main'\)\.scrollTop\)/,'nach dem Laden neu zeichnen, wenn die Seite noch offen ist');
 assert.match(app,/const vr=VRZ\[id\],F=vr\?\.F\|\|Fo\.FOLGEN\.find\(f=>f\.id==id\),l=vr\?\.l\|\|/,'Nächste Folge aus derselben Liste')});
