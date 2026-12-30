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
 assert.match(css,/body:not\(\.kind\):has\(#stage:not\(\[hidden\]\)\) #voice\{display:none\}/);assert.ok(!/header:has\(#zgl/.test(css),'Titel wird nicht mehr verdeckt');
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
 const lauf=(st,sq)=>{const L=[];const f=new Function('st','L',`let {zgN,zgL,zgP,zgTon,zgPl}=st;const alive=st.alive,B={_can:st.can,side:st.side,at:()=>st.sq,game:{get:q=>st.brett[q]}},$=()=>({hidden:false});
   const hush=()=>L.push('hush'),zgWeck=()=>L.push('weck'),zgMeld=()=>{},zgSkip=()=>L.push('skip'),zgPause=()=>{L.push('pause');zgP=false};${zgWeiter};return ${z[1]}`)({...st,sq},L);f({});return L};
 const brett={e2:{color:'w',type:'p'},e7:{color:'b',type:'p'}},S={zgN:1,zgL:null,zgP:false,zgTon:0,can:null,side:'w',brett};
 assert.deepEqual(lauf(S,'e2'),['skip'],'eigene Figur, noch nicht dran: wie Weiterspielen');
 assert.deepEqual(lauf(S,'e7'),[],'fremde Figur');assert.deepEqual(lauf(S,'e4'),[],'leeres Feld');
 assert.deepEqual(lauf({...S,zgN:0},'e2'),[],'keine Erklärung');
 assert.deepEqual(lauf({...S,zgN:0,zgTon:1,can:'w'},'e2'),['hush','weck'],'dran: nur verstummen, die Erklärung nach dem Zug bleibt');
 assert.deepEqual(lauf({...S,zgP:true},'e2'),['pause','skip'],'angehalten: erst fortsetzen');
 assert.deepEqual(lauf({...S,side:'b'},'e7'),['skip'],'mit Schwarz');
 const a=()=>{};assert.deepEqual(lauf({...S,alive:a,zgPl:{a}},'e2'),[],'Zeig mir, Kursfilm: der Tipp hält nur das Bild an (board.js), der Film bleibt laut');
 assert.deepEqual(lauf({...S,alive:a,zgPl:{a:()=>{}}},'e2'),['skip'],'Abspieler eines alten Laufs zählt nicht')});

test('DL.2: Knöpfe, die nicht in die Zeile passen, stehen als volle Reihe darüber; entschieden nach dem Inhalt, der Hauptknopf bleibt unten rechts',()=>{
 const f=app.match(/function zgActs\(\)\{[\s\S]*?\n if\(zgHk!==p\)\{zgHk=p;zgMeld\(\)\}\}/);assert.ok(f,'zgActs');const z=f[0];
 assert.ok(!/zgN|zgL|zgP\b|\[data-zg=s\]/.test(z),'nicht danach, ob „Weiterspielen“ steht: sonst sprängen Knöpfe');
 assert.match(z,/a\.setAttribute\('data-mess',''\)[^\n]*a\.removeAttribute\('data-mess'\);if\(n>frei\+1&&l\.some\(x=>x!==p\)\)a\.setAttribute\('data-voll',''\)/,'natürliche Breite gemessen, dann entschieden; der Hauptknopf allein bricht um (DL.3)');
 assert.match(z,/!a\.classList\.contains\('reihe'\)&&!document\.body\.classList\.contains\('kind'\)/,'Angebote der Coach-Partie rollen bis DL.3; Kinderzugang wie bisher');
 assert.match(css,/#zgl #acts\[data-mess\] button\{flex:none!important;white-space:nowrap!important/);
 assert.match(css,/body:not\(\.kind\) #zgl #acts\[data-voll\]\{order:-1;flex:1 1 100%;flex-wrap:wrap/);
 assert.match(css,/body:not\(\.kind\) #zgl #acts\[data-voll\] button\.hk\{position:absolute;right:max\(14px,env\(safe-area-inset-right\)\);bottom:calc\(3px \+ env\(safe-area-inset-bottom\)\)/,'dieselbe Stelle wie „Weiterspielen“');
 assert.match(app,/addEventListener\('resize',zgActs\)/)});

test('DL.2: Kinderzugang wie vor DL.2: keine Werkzeugzeile, Ton oben, Knopfzeile mit alter Höhe; „Weiter“ nur nach dem Anhalten',()=>{
 assert.match(css,/body\.kind #zgl\{display:contents\}body\.kind #zgl>button:not\(\[data-zg=s\]\),body\.kind #zgm\{display:none\}body\.kind #zgl:not\(\[data-p\]\)>\[data-zg=s\]\{display:none\}/);
 assert.match(css,/body\.kind #acts\{padding:8px [^}]*min-height:calc\(66px \+ env\(safe-area-inset-bottom\)\)\}/);assert.match(app,/e\.toggleAttribute\('data-p',zgP\)/);
 for(const r of ['#zgl #acts{flex:1 1 0','#zgl #acts button{','#zgl #acts:is(.gross'])assert.ok(css.includes('body:not(.kind) '+r),'nur außerhalb des Kinderzugangs: '+r)});

test('DL.2: Ton schaltet unten mit einem Tipp, Einstellungen im Blatt „Mehr“; Mehr schließt bei Tipp daneben und mit Escape',()=>{
 assert.match(app,/function zgTonAn\(\)\{S\.voice=!S\.voice;if\(!S\.voice\)V\.hush\(\);save\(\);vo\(\)\}/);
 assert.match(app,/const t=\$\('#zgl \[data-zg=ton\]'\);t\.toggleAttribute\('data-off',!S\.voice\);t\.ariaPressed=String\(!!S\.voice\)/);
 assert.match(app,/e:tonSheet/);assert.match(app,/closest\?\.\('#zgm,\[data-zg=m\]'\)\)zgMehr\(false\)/);assert.match(app,/v\.key=='Escape'&&!\$\('#zgm'\)\.hidden/);
 assert.match(app,/zgWeck\(\);Md\.aus\(\);zgMehr\(false\);/,'neuer Ablauf schließt Mehr')});
