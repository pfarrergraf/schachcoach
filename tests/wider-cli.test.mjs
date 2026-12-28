import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
import {collect,inspect,key,DEPTH} from '../tools/wider.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));

test('PW: alle veröffentlichten Widerlegungen haben vollständige native Belege',() => {
  const data = JSON.parse(fs.readFileSync(new URL('../wider-wert.json',import.meta.url),'utf8'));
  assert.deepEqual(inspect(collect(LESSONS),data).errors,[]);
});

// Die Worker-Sandbox liefert bei spawnSync EPERM und bei spawn leere Pipes.
// Direkte Dateiausgabe erlaubt echte Exitcodes UND vollständige Gate-Ausgaben.
function check(env) {
  return new Promise((resolve,reject) => {
    const log = path.join(path.dirname(env.WF),'check.log'),fd = fs.openSync(log,'w');
    const child = spawn(process.execPath,['tools/check.mjs'],{cwd:root,env,stdio:['ignore',fd,fd]});
    let failed = false;
    child.on('error',error => { failed = true; fs.closeSync(fd); reject(error); });
    child.on('close',(code,signal) => {
      if (failed) return;
      fs.closeSync(fd);
      resolve({code,signal,output:fs.readFileSync(log,'utf8')});
    });
  });
}

test('PW: das Gate verwirft fehlende Belege und späte Verluste, Verteidiger bleiben ohne Hinweis',async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'pw-gate-'));
  try {
    const lessons = [{id:'probe',side:'w',line:[{m:'e4',w:{d4:['Probe','d5 c4 e6']}}]}];
    const c = collect(lessons),steps = c.lines[0].steps;
    const data = {v:1,engine:{kind:'native',depth:DEPTH},positions:Object.fromEntries(
      [...c.positions].map(([epd,fen]) => [epd,{depth:DEPTH,
        moves:Object.fromEntries(new Chess(fen).moves().map(san => [san,0]))}]))};
    const lf = path.join(dir,'lessons.mjs'),bf = path.join(dir,'book.json'),wf = path.join(dir,'wider.json');
    fs.writeFileSync(lf,`export const LESSONS = ${JSON.stringify(lessons)};`);
    fs.writeFileSync(bf,JSON.stringify({[key(new Chess().fen())]:Object.fromEntries(
      new Chess().moves().map(san => [san,[san === 'd4' ? -200 : 0,'']]))}));
    const env = {...process.env,LF:pathToFileURL(lf).href,BF:bf,WF:wf,VF:''};
    const run = async proof => {
      fs.writeFileSync(wf,JSON.stringify(proof));
      const result = await check(env);
      assert.equal(result.signal,null,result.output);
      return result;
    };

    // Exakt 60 cp sind erlaubt, auch am zweiten Zug des Bestrafenden.
    data.positions[key(steps[2].fen)].moves.e6 = -60;
    let result = await run(data);
    assert.equal(result.code,0,result.output);

    data.positions[key(steps[2].fen)].moves.e6 = -61;
    result = await run(data);
    assert.equal(result.code,1,result.output);
    assert.match(result.output,/wider schwach probe~0:0:d4: e6 61 cp/);

    data.positions[key(steps[2].fen)].moves.e6 = 0;
    data.positions[key(steps[1].fen)].moves.c4 = -200;
    result = await run(data);
    assert.equal(result.code,0,result.output);
    assert.doesNotMatch(result.output,/Hinweis|Verteidig/);

    const missing = structuredClone(data);
    delete missing.positions[key(c.lines[0].end)];
    result = await run(missing);
    assert.equal(result.code,1,result.output);
    assert.match(result.output,/wider-Wert fehlt\/ungültig/);

    fs.unlinkSync(wf);
    result = await check(env);
    assert.equal(result.code,1,result.output);
    assert.match(result.output,/FEHLER Widerlegungen/);
  } finally {
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
