// ZG.7: docs/zeigen.md hat Regeln, Vorführung, bewusst nicht Gezeigtes, Hinweise für neue Texte; die Tabelle der Pfeile passt zu ZFARBE.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {ZFARBE} from '../zeigen.js';
const d=fs.readFileSync(new URL('../docs/zeigen.md',import.meta.url),'utf8');

test('docs/zeigen.md: Abschnitte aus ZG.7 und Marken der Werkzeuge',()=>{
 for(const h of['## Regeln (ZG.1)','## Vorführung und Einbau (ZG.2, ZG.3)','## Bewusst nicht gezeigt','## Neue Texte schreiben','## Kein Text ohne Brett (ZG.10)','## Abdeckung (ZG.4)'])
  assert.ok(d.includes('\n'+h),h);
 for(const m of['ohne','abdeckung'])assert.equal(d.split(`<!-- ${m}:anfang -->`).length,2,m)});

test('docs/zeigen.md: Tabelle der Pfeile nennt jede Art aus ZFARBE mit ihrer Farbe',()=>{
 const farbe={'#1f6fd6':'blau','#15781b':'grün','#d62b1f':'rot','#8a3ffc':'violett','#e8a800':'gelb'},
  verb={'hält':'hält','deckt':'deckt','greift':'greift an','fesselt':'fesselt','zielt':'zielt auf'};
 for(const[art,hex]of Object.entries(ZFARBE)){assert.ok(farbe[hex],hex);
  assert.match(d,new RegExp(`^\\| [^|]*${verb[art]}[^|]* \\| ${farbe[hex]} \\|`,'m'),art)}});
