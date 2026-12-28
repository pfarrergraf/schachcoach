// Jedes ausgelieferte Modul muss sich als ES-Modul lesen lassen. Die übrigen Tests laden app.js nicht;
// ein doppelt vergebener Name dort ließ am 28.12. die ganze App nicht mehr starten, während das Gate grün war.
import {test} from 'node:test';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dateien=[...fs.readdirSync(ROOT).filter(f=>f.endsWith('.js')),...fs.readdirSync(path.join(ROOT,'lessons')).filter(f=>f.endsWith('.js')).map(f=>'lessons/'+f),
 ...fs.readdirSync(path.join(ROOT,'kapitel')).filter(f=>f.endsWith('.js')).map(f=>'kapitel/'+f)];
test('alle Module der App sind gültige ES-Module',()=>{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sc-syntax-'));const fehler=[];
 try{for(const f of dateien){const ziel=path.join(tmp,f.replace(/[\\/]/g,'_').replace(/\.js$/,'.mjs'));fs.copyFileSync(path.join(ROOT,f),ziel);
   const r=spawnSync(process.execPath,['--check',ziel],{encoding:'utf8'});if(r.error)throw r.error;if(r.status!==0)fehler.push(f+': '+(r.stderr.match(/SyntaxError: .*/)||[r.stderr.slice(0,200)])[0])}}
 finally{fs.rmSync(tmp,{recursive:true,force:true})}
 assert.ok(dateien.includes('app.js')&&dateien.length>20);assert.deepEqual(fehler,[])});
