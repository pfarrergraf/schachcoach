// RU.1: Verwandte im Repertoire finden und den sichtbaren Unterschied in Worten nennen (unterschied.js, docs/unterschied.md)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import * as Bm from '../baum.js';import * as U from '../unterschied.js';
const R=JSON.parse(fs.readFileSync(new URL('../repertoire.json',import.meta.url)));
const PFLICHT='d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 Qe7';
const karteId=(B,t)=>{const m=B.muster.find(x=>x.t==t);assert.ok(m,t);return Bm.finde(B,m.pfad.split(' '))};

test('RU.1 Pflichtfall: Springer e5 und f4 findet Pyramide und Läuferopfer, mit anderem Zug',()=>{const B=Bm.baum(R,'weiss'),id=Bm.finde(B,PFLICHT.split(' '));
 assert.equal(B.K[id].e.m,'Ne5');const v=U.verwandte(B,id);assert.ok(v.length>=1&&v.length<=3);
 const ids=v.map(x=>x.id);assert.ok(ids.includes(karteId(B,'Die Londoner Pyramide')),'Pyramide fehlt');assert.ok(ids.includes(karteId(B,'Das Läuferopfer auf h7')),'Läuferopfer fehlt');
 for(const x of v){assert.notEqual(x.zug,'Ne5');assert.ok(x.naehe>=U.MASS.minNaehe&&x.naehe<=1);assert.ok(x.unterschied.length>=1&&x.unterschied.length<=3)}
 // Läuferopfer: zuerst, was sein letzter Zug hier verändert hat (...De7), dann sein letzter Zug dort (...b6)
 const lx=v.find(x=>x.id==karteId(B,'Das Läuferopfer auf h7'));assert.equal(lx.unterschied[0].text,'Seine Dame steht auf e7 statt auf d8.');assert.equal(lx.unterschied[1].text,'Sein Bauer steht auf b7 statt auf b6.');
 assert.ok(lx.legalHier,'e4 ist hier spielbar, also verwechselbar');
 // Pyramide liegt auf demselben Weg weiter vorn: „schon“, und ein eigener Unterschied ist dabei
 const py=v.find(x=>x.id==karteId(B,'Die Londoner Pyramide'));assert.match(py.unterschied[0].text,/^Seine Dame steht schon auf e7, nicht mehr auf d8\.$/);assert.ok(py.unterschied.some(u=>u.farbe=='w'&&/^Dein /.test(u.text)))});

test('RU.1 Unterschied: jede genannte Figur steht wirklich dort, über den ganzen Baum beider Farben',()=>{let n=0;
 for(const f of['weiss','schwarz']){const B=Bm.baum(R,f),S=U.stellungen(B);
  for(const a of S.liste)for(const v of U.verwandte(B,a.id)){const d=S.ix.get(v.id),H=U.brett(a.fen),D=U.brett(d.fen);assert.notEqual(v.zug,a.zug);assert.ok(a.zt&&d.zt);assert.notEqual(d.zt,a.zt,`${a.id}→${v.id}: gleicher Zug (Von-Nach)`);assert.ok(v.unterschied.length<=3);
   for(const u of v.unterschied){const c=u.farbe+u.figur;n++;
    if(u.hier)assert.equal(H[U.IDX(u.hier)],c,`${a.id}→${v.id}: ${u.text} (hier)`);else assert.notEqual(H[U.IDX(u.dort)],c,u.text);
    if(u.dort)assert.equal(D[U.IDX(u.dort)],c,`${a.id}→${v.id}: ${u.text} (dort)`);
    for(const q of[u.hier,u.dort].filter(Boolean))assert.ok(u.text.includes(q)||u.art=='rochade',u.text);
    assert.ok(u.felder.length>=1&&u.felder.every(q=>/^[a-h][1-8]$/.test(q)));assert.ok(u.text.length<=220);assert.match(u.text,/^(Dein|Deine|Sein|Seine|Du|Er) .*\.$/)}}}
 assert.ok(n>5000,'zu wenige Unterschiede: '+n)});

test('RU.1 Unterschied: Rochade, Schlagen, Reihenfolge nach dem letzten Zug',()=>{
 const st=san=>{const c=new Chess;const p=san.split(' ');for(const s of p)c.move(s);return{fen:c.fen(),pfad:p,ply:p.length}};
 const a=st('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3'),b=st('e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6');
 const u=U.unterschied(a,b,{seite:'w'});assert.equal(u[0].art,'rochade');assert.equal(u[0].text,'Du hast schon kurz rochiert.');assert.equal(u[0].hier,'g1');assert.equal(u[0].dort,'e1');
 assert.equal(U.unterschied(b,a,{seite:'w'})[0].text,'Du hast noch nicht rochiert.');
 const x=st('e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6'),y=st('e4 e5 Nf3 Nc6 Bb5 a6 Ba4');const w=U.unterschied(x,y,{seite:'w',max:5});
 assert.ok(w.some(t=>t.art=='nurDort'&&t.figur=='b'&&t.farbe=='w'&&t.dort=='a4'),'eigener Läufer fehlt hier');assert.ok(w.some(t=>t.art=='nurDort'&&t.figur=='n'&&t.dort=='c6'));
 assert.ok(w[0].felder.some(q=>q=='c6'||q=='d7'),'zuerst der letzte Zug des Gegners (dxc6)');
 // Läufer werden nur auf gleicher Feldfarbe gepaart
 const l1=st('d4 d5 Bf4 Nf6'),l2=st('d4 d5 Bg5 Nf6');assert.equal(U.unterschied(l1,l2,{seite:'w'})[0].text,'Dein Läufer steht auf f4 statt auf g5.')});

test('RU.1 Verwandtschaft ist für beide Farben und alle Systeme berechenbar',()=>{
 for(const f of['weiss','schwarz']){const B=Bm.baum(R,f),S=U.stellungen(B),M=U.alleVerwandte(B),je={};
  for(const s of S.liste){const k=B.systeme[s.sys]?.id;if(!k)continue;je[k]??={n:0,v:0};je[k].n++;if(M.get(s.id).length)je[k].v++}
  for(const sys of B.systeme){assert.ok(je[sys.id]?.n>0,`${f}/${sys.id} ohne Stellungen`);assert.ok(je[sys.id].v/je[sys.id].n>=.5,`${f}/${sys.id}: nur ${je[sys.id].v} von ${je[sys.id].n} mit Verwandten`)}
  // symmetrische Nähe, Werte in [0,1]
  const [a,b]=S.liste.slice(5,7);const x=U.naehe(a,b),y=U.naehe(b,a);assert.ok(Math.abs(x.naehe-y.naehe)<1e-9&&x.naehe>=0&&x.naehe<=1)}});

// Rechenzeit des Prozesses (CPU), nicht Wanduhr, und nur die Arbeit dieses Moduls (stellungen und Verwandte; die Wege der Stellungen
// rechnet baum.js vorher). Auf einer stark belasteten Maschine teilen sich Kerne die Rechenzeit: Ein Überschreiten zählt erst,
// wenn es beim einmaligen Wiederholen erneut auftritt.
test('RU.1 Laufzeit über den ganzen Baum beider Farben unter 5 s',()=>{const lauf=()=>{const Bs=['weiss','schwarz'].map(f=>Bm.baum(R,f));Bs.forEach(B=>Bm.positionen(B));
 const t=process.cpuUsage();for(const B of Bs)U.alleVerwandte(B);const c=process.cpuUsage(t);return(c.user+c.system)/1000};
 let ms=lauf();if(ms>=5000)ms=Math.min(ms,lauf());assert.ok(ms<5000,Math.round(ms)+' ms CPU')});

test('RU.1 Modul ist rein: kein DOM, kein Speicher, keine Engine',()=>{const s=fs.readFileSync(new URL('../unterschied.js',import.meta.url),'utf8');
 assert.doesNotMatch(s,/document\.|window\.|localStorage|indexedDB|Worker\(|fetch\(|engine\.js/);const imp=[...s.matchAll(/from '([^']+)'/g)].map(m=>m[1]).sort();assert.deepEqual(imp,['./baum.js','./begleiter.js','./chess.js','./explain.js','./voice.js','./warum.js','./widerlegung.js']);
 // RU.6: aus explain.js nur de, aus voice.js nur die reinen Zerleger sentences und moveParts (die Satzliste zerlegt wie die Stimme)
 assert.match(s,/import \{de\} from '\.\/explain\.js'/);assert.match(s,/import \{sentences,moveParts\} from '\.\/voice\.js'/)});

test('RU.1 docs/unterschied.md beschreibt das Maß mit den Konstanten aus dem Modul',()=>{const d=fs.readFileSync(new URL('../docs/unterschied.md',import.meta.url),'utf8');
 for(const [k,v] of Object.entries(U.MASS))assert.ok(d.includes(`\`${k}\``)&&d.includes(String(v).replace(/^0/,'')),`${k}=${v} fehlt in docs/unterschied.md`)});
