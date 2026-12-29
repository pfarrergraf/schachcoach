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

test('Ausnahme nur die Materialbilanz am Ende der Widerlegung; Frage vor dem eigenen Zug, Tipp und andere Fragen nicht',()=>{
 assert.equal(ausnahme(t('Welche Drohung kannst du gegen den Läufer aufstellen?',{quelle:'x 0.3 q'})),null);
 assert.equal(ausnahme(t('Wo steht deine Dame?',{quelle:'x 0.3 h'})),null);
 assert.equal(ausnahme(t('Bring den König weg.',{quelle:'x 0.3 q'})),null);
 assert.equal(ausnahme(t('Warum steht die Dame dort?',{form:'Kofferpacken',quelle:'k 4 q'})),null);
 assert.equal(ausnahme(t('Schwarz gewinnt die Dame.',{form:'Widerlegung',quelle:'Sf3 ergebnis'})),'Materialbilanz nach der Folge');
 assert.equal(ausnahme(t('Du gewinnst den Springer, weil er nicht mehr weg kann.',{form:'Kofferpacken',quelle:'k 4 w'})),null)});

test('ohne, liste, neu: nur, was nennt und nichts zeigt; bekannte Fälle melden nicht, neue schon',()=>{
 const T=[t('Spiel e4.'),t('Der Turm.'),t('Der Turm.',{quelle:'y 1.2 h'}),t('Entwicklung vor Material.'),
  t('Welche Figur greift den Läufer an?',{quelle:'x 0.3 q'}),t('Die Dame verhindert die Rochade.',{form:'Kofferpacken',quelle:'k 3 w'})];
 const O=ohne(T);
 assert.deepEqual(O.map(x=>[x.form,x.text,x.grund||'']),[['Lektion','Der Turm.',''],['Lektion','Der Turm.',''],
  ['Lektion','Welche Figur greift den Läufer an?',''],['Kofferpacken','Die Dame verhindert die Rochade.','']]);
 const L=liste(O);assert.deepEqual(L.Lektion,['Der Turm.','Welche Figur greift den Läufer an?']);assert.deepEqual(L.Kofferpacken,['Die Dame verhindert die Rochade.']);assert.deepEqual(L.Blickschule,[]);
 assert.deepEqual(neu(O,L),[]);
 assert.deepEqual(neu(O,{Lektion:['Der Turm.']}).map(x=>x.text),['Welche Figur greift den Läufer an?','Die Dame verhindert die Rochade.']);
 const B=ohneBericht(O);assert.match(B,/4 offene Texte, 0 bewusst nicht gezeigt/);assert.match(B,/\| Lektion \| 3 \| 0 \|/);assert.match(B,/\| Kofferpacken \| 1 \| 0 \|/)});

test('Liste tools/zeigen-ohne.json: je Übungsform sortiert und ohne Doppel; Stand in docs/zeigen.md; check meldet nur Hinweis',()=>{
 const L=JSON.parse(fs.readFileSync(OHNE_DATEI,'utf8'));
 for(const [f,a] of Object.entries(L)){assert.deepEqual(a,[...new Set(a)].sort(),f);for(const s of a)assert.ok(nenntBrett(s),s)}
 const d=fs.readFileSync(new URL('../docs/zeigen.md',import.meta.url),'utf8');
 assert.match(d,/## Kein Text ohne Brett \(ZG\.10\)/);assert.match(d,/<!-- ohne:anfang -->\nStand .*offene Texte/);
 const c=fs.readFileSync(new URL('../tools/check.mjs',import.meta.url),'utf8'),z=c.slice(c.indexOf('ZG.10'));
 assert.match(z,/warn\+=N\.length/);assert.doesNotMatch(z.slice(0,z.indexOf("console.log(bad?")),/bad\+\+|bad\+=/)});
