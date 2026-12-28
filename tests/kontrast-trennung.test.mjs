import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Chess} from '../chess.js';
import {inspectBalance,inspectSeparation,positions} from '../tools/kontrast.mjs';

const read = file => JSON.parse(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'));
const training=read('kontrast.json'),exam=read('pruef.json'),puzzles=read('puzzles.json'),evidence=read('kontrast-wert.json');
test('Produktionsdaten: Aufgaben, normalisierte Partien und alle Stellungen sind getrennt',()=>{
  assert.deepEqual(inspectSeparation(training,exam,puzzles,evidence),[]);
});
test('Produktionsdaten: Schlagzüge und Schach je Urteil höchstens zehn Prozentpunkte auseinander',()=>{
  assert.deepEqual(inspectBalance(training),[]);
  assert.deepEqual(inspectBalance(exam),[]);
});

function fixture() {
  return structuredClone({training:{paare:training.paare.slice(0,2)},exam:{paare:exam.paare.slice(0,2),aufgaben:exam.aufgaben.slice(0,1)},
    puzzles:puzzles.slice(0,1),evidence:{aufgaben:evidence.aufgaben,bestand:{ids:[puzzles[0][0]],partien:evidence.bestand.partien}}});
}
const inspect = x => inspectSeparation(x.training,x.exam,x.puzzles,x.evidence);
const rejects = (change,pattern) => {const x=fixture();change(x);assert.ok(inspect(x).some(e=>pattern.test(e)),String(pattern));};
test('Regression: gemeinsame Aufgaben zwischen allen drei Dateien werden abgewiesen',()=>{
  assert.deepEqual(inspect(fixture()),[]);
  rejects(x=>{x.exam.aufgaben.push(x.puzzles[0]);},/Aufgabe geteilt \(Prüfung\/Bestand\)/);
  rejects(x=>{x.training.aufgaben=[x.puzzles[0]];},/Aufgabe geteilt \(Training\/Bestand\)/);
  rejects(x=>{x.exam.aufgaben.push([x.training.paare[0][0].slice(0,-2),...x.exam.aufgaben[0].slice(1)]);},/Aufgabe geteilt \(Training\/Prüfung\)/);
});
test('Regression: GameUrl-Präfix, Farbe und Fragment umgehen die Partientrennung nicht',()=>{
  rejects(x=>{x.exam.paare[0][1]='https://lichess.org/game/'+x.training.paare[0][1]+'/black#48';},/Partie geteilt \(Training\/Prüfung\)/);
  rejects(x=>{x.evidence.bestand.partien=['https://lichess.org/'+x.exam.paare[0][1]+'/white#12'];},/Partie geteilt \(Prüfung\/Bestand\)/);
  rejects(x=>{x.evidence.aufgaben[x.exam.paare[0][0].slice(0,-2)].partie=x.training.paare[0][1];},/Partie geteilt/);
  rejects(x=>{x.exam.paare[0][1]='keine-partie';},/Ungültige Lichess-Partie/);
});
test('Regression: Zwischen- und Endstellungen sowie sichere Folgestellungen zählen mit',()=>{
  const checkFen = get => rejects(x=>{
    const fen=get(x).split(' ').slice(0,4).join(' ')+' 77 99';
    x.exam.paare[0][2]=fen;
    const c=new Chess(fen);x.exam.paare[0][3]=c.moves()[0];
  },/Stellung geteilt/);
  checkFen(x=>positions(x.puzzles[0])[0]);
  checkFen(x=>positions(x.puzzles[0])[1]);
  checkFen(x=>positions(x.puzzles[0]).at(-1));
  checkFen(x=>{const r=x.training.paare.find(r=>r[4]==='sicher'),c=new Chess(r[2]);c.move(r[3]);return c.fen();});
  rejects(x=>{const p=x.exam.aufgaben[0];x.puzzles=[p];x.evidence.bestand.ids=[p[0]];},/Stellung geteilt \(Prüfung\/Bestand\)/);
  rejects(x=>{delete x.evidence.aufgaben[x.training.paare[0][0].slice(0,-2)];},/Quellbeleg fehlt/);
  rejects(x=>{x.evidence.bestand.ids=[];},/Bestandsherkunft fehlt/);
});

test('Regression: Merkmalsverschiebungen scheitern, genau zehn Prozentpunkte sind erlaubt',()=>{
  const fen='4k3/8/8/3p4/8/4P3/8/R3K3 w - - 0 1';
  const make = (move,n) => ({paare:[
    ...Array.from({length:10},(_,i)=>['s'+i,'',fen,i<n?move:'Kf2','sicher',null]),
    ...Array.from({length:10},(_,i)=>['f'+i,'',fen,'Kf2','fehler',null])
  ]});
  const captureFen='4k3/8/8/8/3p4/4P3/8/R3K3 w - - 0 1';
  for (const [move,board,feature] of [['exd4',captureFen,'capture'],['Ra8+',fen,'check']]) {
    const data=make(move,1);data.paare.forEach(r=>{r[2]=board;});
    assert.deepEqual(inspectBalance(data),[]);
    data.paare[1][3]=move;
    assert.ok(inspectBalance(data).includes('Merkmalsanteil verschoben: '+feature));
    const reversed={paare:data.paare.map(r=>[...r.slice(0,4),r[4]==='sicher'?'fehler':'sicher',null])};
    assert.ok(inspectBalance(reversed).includes('Merkmalsanteil verschoben: '+feature));
  }
  assert.ok(inspectBalance({paare:[]}).includes('Urteilsklasse fehlt'));
});
