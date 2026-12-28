import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess} from '../chess.js';
import {LESSONS} from '../lessons.js';
import {collect,inspect,validPosition,nativeExecutable,key,DEPTH,MAX_LOSS} from '../tools/wider.mjs';

const lesson = {id:'probe',line:[{m:'e4',w:{d4:['Beispiel','d5 c4 e6 Nc3']}}]};
function fixture(collected) {
  return {v:1,engine:{kind:'native',depth:DEPTH},positions:Object.fromEntries(
    [...collected.positions].map(([epd,fen]) => [epd,{depth:DEPTH,
      moves:Object.fromEntries(new Chess(fen).moves().map(san => [san,0]))}]))};
}
function lower(data,step,loss) { data.positions[key(step.fen)].moves[step.san] = -loss; }

test('PW: alle 170 Widerlegungen einschließlich Endstellungen und Nebenrunden sammeln',() => {
  const c = collect(LESSONS);
  assert.equal(c.lines.length,170);
  assert.ok(c.positions.size > 170);
  for (const line of c.lines) {
    assert.ok(c.positions.has(key(line.end)),line.label);
    for (const [ply,step] of line.steps.entries()) {
      assert.equal(step.punisher,ply%2 === 0);
      const b = new Chess(step.fen); assert.equal(b.move(step.san).san,step.san);
      if (ply+1 < line.steps.length) assert.equal(b.fen(),line.steps[ply+1].fen);
      else assert.equal(b.fen(),line.end);
    }
  }
});

test('PW: alternativer Einstieg und historischer Fehlzug-Platzhalter',() => {
  const c = collect([{id:'alt',line:['e4','e5',{m:'Nf3',w:{Bc4:['','Bc4']}}],
    alt:[{at:2,line:[{m:'Nc3',w:{d4:['','exd4 Qxd4']}}]}]}]);
  assert.equal(c.lines.length,2);
  assert.equal(c.lines[0].steps.length,0);
  assert.equal(c.lines[1].label,'alt~1:2:d4');
  assert.equal(c.lines[1].steps[0].san,'exd4');
  assert.match(c.lines[1].steps[0].fen,/ b /);
  assert.deepEqual(inspect(c,fixture(c)),{errors:[],defenders:[]});
  assert.throws(() => collect([{id:'illegal',line:[{m:'e4',w:{d4:['','Qh4']}}]}]));
});

test('PW: auch ein später Bestrafungszug über 60 cp ist ein harter Fehler',() => {
  const c = collect([lesson]), data = fixture(c), step = c.lines[0].steps[2];
  lower(data,step,MAX_LOSS);
  assert.equal(inspect(c,data).errors.length,0);
  lower(data,step,MAX_LOSS+1);
  assert.match(inspect(c,data).errors.join('\n'),/wider schwach probe~0:0:d4: e6 61 cp/);
  // Keine Dämpfung in Gewinnstellungen: die Grenze sind unveränderte cp.
  for (const san in data.positions[key(step.fen)].moves) data.positions[key(step.fen)].moves[san] += 800;
  assert.equal(inspect(c,data).errors.length,1);
});

test('PW: schwächere Verteidigung wird separat mit bestem Zug gemeldet',() => {
  const c = collect([lesson]), data = fixture(c), step = c.lines[0].steps[1];
  lower(data,step,200);
  const report = inspect(c,data);
  assert.deepEqual(report.errors,[]);
  assert.equal(report.defenders.length,1);
  assert.equal(report.defenders[0].loss,200);
  assert.equal(report.defenders[0].san,'c4');
  assert.ok(!report.defenders[0].alternatives.includes('c4'));
});

test('PW: fehlende Werte, Tiefe und unvollständiges MultiPV ablehnen',() => {
  const c = collect([lesson]);
  for (const damage of [
    d => { delete d.positions[key(c.lines[0].end)]; },
    d => { d.positions[key(c.lines[0].steps[0].fen)].depth = DEPTH-1; },
    d => { delete d.positions[key(c.lines[0].steps[0].fen)].moves.d5; },
    d => { d.positions[key(c.lines[0].steps[0].fen)].moves.d5 = null; },
    d => { d.engine.kind = 'npm'; },
    d => { d.v = 2; },
  ]) {
    const data = fixture(c); damage(data);
    assert.ok(inspect(c,data).errors.length > 0);
  }
  assert.ok(inspect(c,null).errors.length > 0);
});

test('PW: Matt-Endstellung braucht keine erfundenen Zugwerte',() => {
  const c = collect([{id:'matt',line:['f3','e5',{m:'g3',w:{g4:['','Qh4#']}}]}]);
  const end = c.lines[0].end;
  assert.ok(new Chess(end).isCheckmate());
  assert.ok(validPosition(end,{depth:DEPTH,moves:{}}));
  assert.deepEqual(inspect(c,fixture(c)).errors,[]);
});

test('PW: ohne explizite native Engine kein automatischer Zugriff auf .cache',() => {
  for (const exe of [undefined,'stockfish','/tmp/engine.js']) {
    assert.throws(() => nativeExecutable(exe),/Native Engine fehlt/);
  }
  for (const exe of ['/tmp/.cache/stockfish','/tmp/audio/stockfish','/tmp/.env.local/stockfish']) {
    assert.throws(() => nativeExecutable(exe),/Tabu-Pfad/);
  }
});
