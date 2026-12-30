// DL.2 Leiste unten im Daumenbereich: eine feste Zeile in #side (links Ton, Tempo, Mehr; dann #acts; rechts der Hauptknopf), Kopfzeile nur
// Zurück, Titel, Fortschritt. Weiterspielen wirkt wie das frühere „Überspringen“, Pause nur über zgPause/zgAnhalten, Tipp auf eine eigene
// Figur beendet die Erklärung. Browserprobe: tests/dl-leiste-sicht.mjs (nicht im Gate).
import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const html=datei('index.html'),css=datei('style.css'),app=datei('app.js');

test('DL.2: die Leiste steht unten in #side, #acts liegt in ihr zwischen Mehr und Hauptknopf; die Kopfzeile hat keine Leiste',()=>{
 const side=html.slice(html.indexOf('<div id="side">'),html.indexOf('</main>'));const top=html.slice(html.indexOf('<header'),html.indexOf('</header>'));
 assert.ok(side.includes('<div id="zgl">'),'#zgl in #side');assert.ok(!top.includes('zgl'),'nicht in der Kopfzeile');
 const zgl=side.slice(side.indexOf('<div id="zgl">'));const pos=k=>zgl.indexOf(k);
 for(const k of ['ton','t','m','z','p','v','k','e','s'])assert.ok(pos(`data-zg="${k}"`)>0,'Knopf '+k);
 assert.ok(pos('data-zg="ton"')<pos('data-zg="t"')&&pos('data-zg="t"')<pos('data-zg="m"'),'links Ton, Tempo, Mehr');
 assert.ok(pos('data-zg="m"')<pos('id="acts"')&&pos('id="acts"')<pos('data-zg="s"'),'#acts zwischen Mehr und Hauptknopf');
 assert.equal((html.match(/id="acts"/g)||[]).length,1);assert.match(zgl,/id="zgm"[^>]*hidden/,'Mehr ist zu');
 assert.match(zgl,/data-zg="m" aria-expanded="false" aria-controls="zgm"/,'Mehr für die Vorlesehilfe');
 assert.ok(!app.includes("$('#top').append(e)"),'zgMeld hängt nichts mehr an die Kopfzeile')});

test('DL.2: Maße: Knöpfe der Leiste mindestens 48 px, der Hauptknopf 60 px hoch und rechts; Ton nicht mehr oben auf der Bühne',()=>{
 assert.match(css,/#zgl>button\{[^}]*min-width:48px;min-height:48px/);assert.match(css,/#zgm button\{[^}]*min-width:48px;min-height:48px/);
 assert.match(css,/body:not\(\.kind\) #zgl #acts button\{[^}]*min-height:48px/);
 assert.match(css,/#zgl>\[data-zg=s\],body:not\(\.kind\) #zgl #acts button\.hk\{min-height:60px;height:60px/);
 assert.match(css,/#zgl>\[data-zg=s\]\{margin-left:auto\}/);assert.match(css,/#zgl #acts button\.hk\{order:9;margin-left:auto;position:sticky;right:0/);
 assert.match(css,/body:has\(#stage:not\(\[hidden\]\)\) #voice\{display:none\}/);assert.ok(!/header:has\(#zgl/.test(css),'Titel wird nicht mehr verdeckt');
 assert.match(css,/#zgl\{[^}]*min-height:calc\(66px \+ env\(safe-area-inset-bottom\)\)/,'so hoch wie die alte Knopfzeile: der Verlauf verliert nichts')});

test('DL.2: Hauptknopf: Ablauf-Hauptknopf (.hk) vor „Weiterspielen“; eine gemeinsame Pause; keine eigene Halte-Logik',()=>{
 assert.match(app,/s:\(\)=>zgP\?zgPause\(\):zgWeiter\(\)/);assert.match(app,/function zgWeiter\(\)\{if\(zgP\)zgPause\(\);if\(B\._can\)\{hush\(\);zgWeck\(\);zgMeld\(\)\}else zgSkip\(\)\}/);
 assert.match(app,/if\(zgHk\)s\.hidden=true;else if\(zgN\|\|zgL\|\|zgP\)s\.hidden=false/,'eine gesprochene Frage ist keine Erklärung');
 assert.equal((app.match(/zgP=!zgP/g)||[]).length,1,'umgeschaltet wird nur in zgPause');assert.match(app,/p:zgPause/);
 assert.match(app,/document\.addEventListener\('visibilitychange'[^\n]*zgAnhalten\(\)/,'App verlassen hält wie bisher an');
 assert.match(app,/querySelector\('\[data-zg=k\]'\)\.hidden=!\(zgJ&&zgJ\.a===alive\)/,'„Das kann ich schon“ wie ZG.9')});

test('DL.2: Tipp auf eine eigene Figur während der Erklärung beendet sie, fremde Figuren und leere Felder nicht',()=>{
 const z=app.match(/B\.el\.addEventListener\('pointerdown',(v=>\{[^\n]*\}),true\);/);assert.ok(z,'Handler im Fang-Durchlauf');
 const zgWeiter=app.match(/function zgWeiter\(\)\{[^\n]*/)[0];
 const lauf=(st,sq)=>{const L=[];const f=new Function('st','L',`let {zgN,zgL,zgP,zgTon}=st;const B={_can:st.can,side:st.side,at:()=>st.sq,game:{get:q=>st.brett[q]}},$=()=>({hidden:false});
   const hush=()=>L.push('hush'),zgWeck=()=>L.push('weck'),zgMeld=()=>{},zgSkip=()=>L.push('skip'),zgPause=()=>{L.push('pause');zgP=false};${zgWeiter};return ${z[1]}`)({...st,sq},L);f({});return L};
 const brett={e2:{color:'w',type:'p'},e7:{color:'b',type:'p'}},S={zgN:1,zgL:null,zgP:false,zgTon:0,can:null,side:'w',brett};
 assert.deepEqual(lauf(S,'e2'),['skip'],'eigene Figur, noch nicht dran: wie Weiterspielen');
 assert.deepEqual(lauf(S,'e7'),[],'fremde Figur');assert.deepEqual(lauf(S,'e4'),[],'leeres Feld');
 assert.deepEqual(lauf({...S,zgN:0},'e2'),[],'keine Erklärung');
 assert.deepEqual(lauf({...S,zgN:0,zgTon:1,can:'w'},'e2'),['hush','weck'],'dran: nur verstummen, die Erklärung nach dem Zug bleibt');
 assert.deepEqual(lauf({...S,zgP:true},'e2'),['pause','skip'],'angehalten: erst fortsetzen');
 assert.deepEqual(lauf({...S,side:'b'},'e7'),['skip'],'mit Schwarz')});

test('DL.2: Ton schaltet unten mit einem Tipp, Einstellungen im Blatt „Mehr“; Mehr schließt bei Tipp daneben und mit Escape',()=>{
 assert.match(app,/function zgTonAn\(\)\{S\.voice=!S\.voice;if\(!S\.voice\)V\.hush\(\);save\(\);vo\(\)\}/);
 assert.match(app,/const t=\$\('#zgl \[data-zg=ton\]'\);t\.toggleAttribute\('data-off',!S\.voice\);t\.ariaPressed=String\(!!S\.voice\)/);
 assert.match(app,/e:tonSheet/);assert.match(app,/closest\?\.\('#zgm,\[data-zg=m\]'\)\)zgMehr\(false\)/);assert.match(app,/v\.key=='Escape'&&!\$\('#zgm'\)\.hidden/);
 assert.match(app,/zgWeck\(\);Md\.aus\(\);zgMehr\(false\);/,'neuer Ablauf schließt Mehr')});
