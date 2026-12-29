// ZG.10 Kein Text ohne Brett: Erkennen, Ausnahmen, Liste und neue Fälle (tools/zeigen-abdeckung.mjs, Hinweis in tools/check.mjs)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {nenntBrett,ausnahme,zeigtEtwas,ohne,liste,neu,ohneBericht,OHNE_DATEI} from '../tools/zeigen-abdeckung.mjs';

const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const t=(text,o={})=>({form:'Lektion',quelle:'x 0.1 t',text,fen:START,seite:'w',...o});

test('nennt: Feld, Zug, Rochade und bestimmte Figur; unbestimmte Figur, Wortteil und Linie nicht',()=>{
 for(const s of ['Spiel e4.','Sf3 entwickelt.','Dann 0-0.','Stell den Turm hinter deinen e-Bauern.','Sein König steht in der Mitte.',
  'Der a-Bauer.','Die Dame schlägt.','Erst der zweite Springer.','Deine Türme gehören zusammen.'])assert.ok(nenntBrett(s),s);
 for(const s of ['Schwarz gewinnt einen Springer.','Danach stehst du etwa 5 Bauern schlechter.','Nach dem Damentausch ist es ruhig.',
  'Du gibst das Läuferpaar her.','Du öffnest die h-Linie.','Entwicklung vor Material.','Eine Figur hängt.'])assert.ok(!nenntBrett(s),s)});

test('zeigt etwas: Feld, Zug, eindeutige Figur ohne Feld; vor dem eigenen Zug wie in der App verdeckt',()=>{
 assert.ok(zeigtEtwas(t('Spiel e4.')));
 assert.ok(!zeigtEtwas(t('Der Turm.')));assert.ok(zeigtEtwas(t('Der a-Bauer.')));
 assert.ok(!zeigtEtwas(t('Entwicklung vor Material.')));
 // Frage und Tipp einer Lektion warten auf den eigenen Zug: dessen Bild nimmt verdeckt() weg, wie in der App
 assert.ok(zeigtEtwas(t('Spiel Sf3.')));assert.ok(!zeigtEtwas(t('Spiel Sf3.',{quelle:'x 0.1 h'})));assert.ok(!zeigtEtwas(t('Spiel Sf3.',{quelle:'x 0.1 q'})))});

test('Ausnahmen: Materialbilanz am Ende der Widerlegung; Frage einer Lektion, die nur doppelte Figuren nennt – Tipp und andere Fragen nicht',()=>{
 // ZG.10 vierter Teil: jede Farbe hat zwei Läufer, nur der Zug sagt, welcher gemeint ist
 assert.equal(ausnahme(t('Welche Drohung kannst du gegen den Läufer aufstellen?',{quelle:'x 0.3 q'})),'Frage nennt eine von zwei gleichen Figuren');
 assert.equal(ausnahme(t('Wohin mit dem Springer?',{quelle:'x 0.3 q'})),'Frage nennt eine von zwei gleichen Figuren');
 // derselbe Text als Tipp, eine Figur, die in einer Farbe nur einmal steht, ein Feld, eine Linie: keine Ausnahme
 assert.equal(ausnahme(t('Wohin mit dem Springer?',{quelle:'x 0.3 h'})),null);
 assert.equal(ausnahme(t('Wohin mit dem Läufer?',{quelle:'x 0.3 q',fen:'rn1qkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'})),null);
 assert.equal(ausnahme(t('Welcher Läufer deckt e4?',{quelle:'x 0.3 q'})),null);assert.equal(ausnahme(t('Wohin mit dem e-Bauern?',{quelle:'x 0.3 q'})),null);
 assert.equal(ausnahme(t('Wohin mit dem Springer?',{form:'Kofferpacken',quelle:'k 4 q'})),null);
 assert.equal(ausnahme(t('Wo steht deine Dame?',{quelle:'x 0.3 h'})),null);
 assert.equal(ausnahme(t('Bring den König weg.',{quelle:'x 0.3 q'})),null);
 assert.equal(ausnahme(t('Warum steht die Dame dort?',{form:'Kofferpacken',quelle:'k 4 q'})),null);
 assert.equal(ausnahme(t('Schwarz gewinnt die Dame.',{form:'Widerlegung',quelle:'Sf3 ergebnis'})),'Materialbilanz nach der Folge');
 assert.equal(ausnahme(t('Du gewinnst den Springer, weil er nicht mehr weg kann.',{form:'Kofferpacken',quelle:'k 4 w'})),null);
 // Antwortknöpfe der Mehrfachwahl (o0, o1, …) zeigt die App nie am Brett; Frage q und Erklärung w bleiben ohne Ausnahme
 for(const q of ['k 4 o0','k 4 o1','k 12 o2'])assert.equal(ausnahme(t('Die Dame verhindert die Rochade.',{form:'Kofferpacken',quelle:q})),'Antwortknopf der Mehrfachwahl',q);
 for(const q of ['k 4 q','k 4 w'])assert.equal(ausnahme(t('Die Dame verhindert die Rochade.',{form:'Kofferpacken',quelle:q})),null,q);
 assert.equal(ausnahme(t('Die Dame verhindert die Rochade.',{quelle:'x 0.1 o1'})),null)});

test('ohne, liste, neu: nur, was nennt und nichts zeigt; bekannte Fälle melden nicht, neue schon',()=>{
 const T=[t('Spiel e4.'),t('Der Turm.'),t('Der Turm.',{quelle:'y 1.2 h'}),t('Entwicklung vor Material.'),
  t('Welche Figur greift den Läufer an?',{quelle:'x 0.3 q'}),t('Die Dame verhindert die Rochade.',{form:'Kofferpacken',quelle:'k 3 w'})];
 const O=ohne(T);
 assert.deepEqual(O.map(x=>[x.form,x.text,x.grund||'']),[['Lektion','Der Turm.',''],['Lektion','Der Turm.',''],
  ['Lektion','Welche Figur greift den Läufer an?','Frage nennt eine von zwei gleichen Figuren'],['Kofferpacken','Die Dame verhindert die Rochade.','']]);
 const L=liste(O);assert.deepEqual(L.Lektion,['Der Turm.']);assert.deepEqual(L.Kofferpacken,['Die Dame verhindert die Rochade.']);assert.deepEqual(L.Blickschule,[]);
 assert.deepEqual(neu(O,L),[]);
 assert.deepEqual(neu(O,{Lektion:[]}).map(x=>x.text),['Der Turm.','Der Turm.','Die Dame verhindert die Rochade.']);
 const B=ohneBericht(O);assert.match(B,/3 offene Texte, 1 bewusst nicht gezeigt/);assert.match(B,/\| Lektion \| 2 \| 1 \|/);assert.match(B,/\| Kofferpacken \| 1 \| 0 \|/)});

test('Liste tools/zeigen-ohne.json: je Übungsform sortiert und ohne Doppel; Stand in docs/zeigen.md; check meldet nur Hinweis',()=>{
 const L=JSON.parse(fs.readFileSync(OHNE_DATEI,'utf8'));
 for(const [f,a] of Object.entries(L)){assert.deepEqual(a,[...new Set(a)].sort(),f);for(const s of a)assert.ok(nenntBrett(s),s)}
 const d=fs.readFileSync(new URL('../docs/zeigen.md',import.meta.url),'utf8');
 assert.match(d,/## Kein Text ohne Brett \(ZG\.10\)/);assert.match(d,/<!-- ohne:anfang -->\nStand .*offene Texte/);
 const c=fs.readFileSync(new URL('../tools/check.mjs',import.meta.url),'utf8'),z=c.slice(c.indexOf('ZG.10'));
 assert.match(z,/warn\+=N\.length/);assert.doesNotMatch(z.slice(0,z.indexOf("console.log(bad?")),/bad\+\+|bad\+=/)});

// ZG.10 Tipp: der gesuchte Zug geht mit jedem gezeigten Tipp (x.h) an say() und bis in vorfuehrung(); Fragen (x.q) nie –
// bei „Und jetzt der Springer?“ verriete die Marke die Wahl. Das Werkzeug gibt ihn ebenso mit (texte(): ziel nur bei h).
test('Tipp gibt den gesuchten Zug mit, Frage nicht',()=>{const a=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.match(a,/function say\(t,c='',v=t,\{fen,voll,ziel\}=\{\}\)/);assert.match(a,/const zgBezug=\(t,fen,ziel\)=>\(\{t,ziel,/);
 assert.match(a,/const ask=\(t,c='',v=t,o\)=>say\(t,'task '\+c,v,o\);/);
 assert.match(a,/ask\(x\.h\|\|`Dein Zug: \$\{de\(x\.m\)\}\.`,'',x\.h\|\|`Und jetzt du\. \$\{de\(x\.m\)\}\.`,\{ziel:x\.h&&x\.m\}\)/);
 assert.match(a,/\['Tipp',\(\)=>\{T\+\+;if\(!h&&x\.h\)say\(x\.h,'',x\.h,\{ziel:x\.m\}\)/);
 assert.match(a,/if\(tip==1\)say\(x\.h\|\|satz\('eroeffnung_stufe1'\),'',undefined,\{ziel:x\.h&&x\.m\}\)/);
 assert.doesNotMatch(a,/ask\(x\.q[^;]*ziel/,'Frage ohne Ziel');
 const z=fs.readFileSync(new URL('../tools/zeigen-abdeckung.mjs',import.meta.url),'utf8');
 assert.match(z,/add\('Lektion',q\+' h',x\.h,f0,L\.side,vor,M\(x\)\)/);assert.doesNotMatch(z,/add\('Lektion',q\+' q',[^;]*M\(x\)/)});
