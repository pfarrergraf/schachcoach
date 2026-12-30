// tools/stimme-export.mjs: Clips eines Kurses samt index.json für den Film, außerhalb des Repos (hier mit erfundenen Clips).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {bilder} from '../kurse.js';import {hash,norm,segments} from '../voice.js';import {exportiere} from '../tools/stimme-export.mjs';

const K=JSON.parse(fs.readFileSync(new URL('../kurse/probe-n.json',import.meta.url))),TEXTE=[...new Set(bilder(K).flatMap(b=>[b.text,b.frage?.q]).filter(Boolean))];
const tmp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'stimme-'));
function quelle(texte){const d=tmp(),teile=[],clips={};let n=0;for(const t of texte){const b=Buffer.from('clip:'+norm(t));teile.push(b);clips[hash(norm(t))]=[0,n,b.length];n+=b.length}
 fs.writeFileSync(path.join(d,'a.bin'),Buffer.concat(teile));fs.writeFileSync(path.join(d,'index.json'),JSON.stringify({type:'audio/mp4',packs:['a.bin'],clips}));return d}

test('Export: jeder Szenentext ist mit den exportierten Clips sprechbar, Ausschnitte stimmen',()=>{const ziel=tmp(),r=exportiere('probe-n',{audio:quelle(TEXTE),ziel});
 const A=JSON.parse(fs.readFileSync(path.join(r.ordner,'index.json'))),bin=fs.readFileSync(path.join(r.ordner,A.packs[0]));
 assert.equal(A.stimme,'B');assert.equal(A.type,'audio/mp4');
 for(const t of TEXTE){const S=segments(t,k=>Object.hasOwn(A.clips,hash(k)));assert.ok(S,t);for(const k of S){const[,o,l]=A.clips[hash(k)];assert.equal(bin.subarray(o,o+l).toString(),'clip:'+norm(k))}}});

test('Export: liest Kursordner, feste Sätze und Hauptindex zusammen',()=>{const d=quelle(TEXTE.slice(0,1)),k=path.join(d,'kurse','probe-n');fs.mkdirSync(k,{recursive:true});fs.cpSync(quelle(TEXTE.slice(1)),k,{recursive:true});
 const r=exportiere('probe-n',{audio:d,ziel:tmp()}),A=JSON.parse(fs.readFileSync(path.join(r.ordner,'index.json')));for(const s of TEXTE)assert.ok(segments(s,x=>Object.hasOwn(A.clips,hash(x))),s)});

test('Export: fehlt ein Clip, entsteht nichts; im Repository wird nie geschrieben',()=>{const ziel=tmp();
 assert.throws(()=>exportiere('probe-n',{audio:quelle(TEXTE.slice(1)),ziel}),/ohne Clip/);assert.equal(fs.existsSync(path.join(ziel,'probe-n')),false);
 assert.throws(()=>exportiere('probe-n',{audio:quelle(TEXTE),ziel:'audio'}),/außerhalb/)});
