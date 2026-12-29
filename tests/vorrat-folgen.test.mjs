// VR.4 Fertige Folgen: ohne Rechnung prüfen, dass jede Datei vorrat/<system>-folgen.json zum Paket passt (Quelle, Fehlerzeichen,
// Folge des Baums, Ergebnis am Brett), keine Person nennt, spielbar ist und sich aus Paket und vorhandenen Folgen genau so
// neu erzeugen lässt (ändert sich das Paket oder kommt eine Folge in folgen.js dazu: node tools/vorrat.mjs folgen <system>).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {bilder} from '../folgen.js';import {LESSONS} from '../lessons.js';
import {folgenPaket,pruefeFolgen,vorhandeneFolgen,zeichen,haeufig,HAEUFIG,schnitt,motiv,FS,MERKSAETZE,SYSTEME} from '../tools/vorrat.mjs';
const ordner=new URL('../vorrat/',import.meta.url),J=f=>JSON.parse(fs.readFileSync(new URL(f,ordner),'utf8'));
const dateien=fs.existsSync(ordner)?fs.readdirSync(ordner).filter(f=>f.endsWith('-folgen.json')):[];
const vorhanden=await vorhandeneFolgen(),namen=JSON.parse(fs.readFileSync(new URL('../openings.json',import.meta.url),'utf8'));
const gruppen=new Set(LESSONS.map(l=>l.group));
const fenNach=s=>{const c=new Chess;for(const m of s.split(' ').filter(Boolean))c.move(m);return c.fen()};

test('es gibt fertige Folgen für London',()=>assert.ok(dateien.includes('london-folgen.json')));
for(const f of dateien)test(f+': passt zum Paket, spielbar, neu erzeugt gleich',()=>{const F=J(f),P=J(F.id+'.json');
 assert.equal(F.id+'-folgen.json',f);assert.ok(SYSTEME[F.id]);assert.ok(gruppen.has(F.gruppe),F.gruppe);
 assert.deepEqual(pruefeFolgen(F,P),[]);
 assert.deepEqual(folgenPaket(P,vorhanden,namen).F,F,'veraltet: node tools/vorrat.mjs folgen '+F.id);
 assert.equal(new Set(F.folgen.map(x=>x.id)).size,F.folgen.length);
 for(const x of F.folgen){assert.equal(x.gruppe,F.gruppe);assert.equal(x.side,P.seite);const B=bilder(x);
  assert.ok(B.filter(b=>b.k=='Merksatz').length<=1,x.id);assert.ok(B.some(b=>b.k=='Hier darfst du nicht hineintappen'||b.k=='So nutzt du den Fehler'),x.id);
  for(const b of B)for(const[a,z]of b.a){assert.match(a+z,/^([a-h][1-8]){2}$/);assert.notEqual(a,z)}
  // kein Fehlerzug, den eine vorhandene Folge schon zeigt
  for(const y of x.q.z)assert.ok(!vorhanden.has(x.q.e+' '+y.m),x.id+' doppelt: '+y.m)}});

test('Wächter schlägt an: Zeichen, Quelle, Satz, Person, Zugschrift, Zug, Prüfsumme',()=>{const F0=J('london-folgen.json'),P=J('london.json'),neu=()=>structuredClone(F0);
 const schritt=(F,i=0)=>F.folgen[i].teile.flatMap(t=>t.z).find(v=>Array.isArray(v)&&v[0]==F.folgen[i].q.z[0].m);
 let F=neu();const s=schritt(F);s[2].m=s[2].m=='??'?'?':'??';assert.ok(pruefeFolgen(F,P).some(x=>/Fehlerzeichen/.test(x)));
 F=neu();F.folgen[0].q.z[0].d+=1;assert.ok(pruefeFolgen(F,P).some(x=>/Quelle/.test(x)));
 F=neu();schritt(F)[1]='Das ist ein Fehler.';assert.ok(pruefeFolgen(F,P).some(x=>/Satz zum Fehlerzug|Fehlerzeichen/.test(x)));
 F=neu();F.folgen[0].teile[0].z.unshift('Er denkt, dass nichts passiert.');assert.ok(pruefeFolgen(F,P).some(x=>/Person/.test(x)));
 F=neu();F.folgen[0].teile[0].z.unshift('Danach kommt Nf3.');assert.ok(pruefeFolgen(F,P).some(x=>/Zugschrift/.test(x)));
 F=neu();const T=F.folgen[0].teile.at(-1);T.z.push(['Ke2 Ke7 Kd3','x']);assert.ok(pruefeFolgen(F,P).some(x=>/nicht spielbar/.test(x)));
 F=neu();F.paket='0'.repeat(16);assert.ok(pruefeFolgen(F,P).some(x=>/Prüfsumme/.test(x)))});

test('Fehlerzeichen aus der Gewinnaussicht, Häufigkeit als fester Satz',()=>{
 assert.equal(zeichen(0,40),'');assert.equal(zeichen(0,80),'?!');assert.equal(zeichen(0,120),'?');assert.equal(zeichen(0,200),'??');
 assert.equal(zeichen(700,200),'?!','bei +7 sind zwei Bauern nur ungenau');assert.equal(zeichen(9990,800),'');
 assert.equal(haeufig(.25),'Etwa jeder vierte Spieler auf deiner Stufe zieht hier so.');assert.equal(haeufig(.6),FS.halb);
 assert.equal(haeufig(.02),HAEUFIG.at(-1));assert.equal(haeufig(.0636),'Etwa jeder fünfzehnte Spieler auf deiner Stufe zieht hier so.');
 for(const a of [.02,.03,.07,.11,.2,.33,.49,.5,.9])assert.ok(HAEUFIG.includes(haeufig(a)))});

test('Schnitt: nach dem größten Gewinn, solange geschlagen wird; Matt beendet; ohne Gewinn nichts',()=>{
 // Englund: 8.Dd2?? Dxb2 9.c3 Dxa1 – erst der Turm, dann ein stiller Zug
 const a=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Qd2'),r=schnitt(a,['Qxb2','c3','Qxa1','Qc2','Ba3','e4']);
 assert.deepEqual(r.L,['Qxb2','c3','Qxa1']);assert.equal(r.erg.art,'turm');assert.equal(r.erg.satz,'Schwarz gewinnt einen Turm und einen Bauern.');
 // zurückgeschlagen: kein Gewinn
 const b=fenNach('e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5'),t=schnitt(b,['Nxd5','Nxf7']);assert.equal(t.erg.art,'nichts');
 // Matt beendet sofort, Merksatz-Art 'matt'
 const c=fenNach('d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2'),m=schnitt(c,['Bxc3','Qxc3','Qc1#','Kd2']);
 assert.deepEqual(m.L,['Bxc3','Qxc3','Qc1#']);assert.equal(m.erg.art,'matt');assert.equal(motiv(c,'Bxc3',m.erg),'matt');
 assert.equal(motiv(a,'Qxb2',r.erg),'schlaegt')});

test('Schnitt: am Rand des Fensters wird ein angefangener Abtausch zu Ende gespielt',()=>{
 // Italienisch: 6.Le3?? – nach sieben Halbzügen steht Lxe3, fxe3 schlägt zurück: kein Gewinn
 const a=fenNach('e4 e5 Nf3 Nc6 Bc4 h6 d4 exd4 Nxd4 Bc5 Be3'),r=schnitt(a,['Qf6','c3','Nge7','O-O','O-O','Nc2','Bxe3','fxe3']);
 assert.equal(r.erg.art,'nichts');
 // Caro-Kann Vorstoß: 5.g4?? Dh4+ … Dxf3 Dxf3 Lxf3 – der Springer ist erst nach dem Abtausch der Damen gewonnen
 const b=fenNach('e4 c6 d4 d5 e5 Bf5 f4 e6 g4'),t=schnitt(b,['Qh4+','Kd2','Be4','Nf3','Qf2+','Qe2','Qxf3','Qxf3','Bxf3']);
 assert.deepEqual(t.L.slice(-3),['Qxf3','Qxf3','Bxf3']);assert.equal(t.erg.satz,'Schwarz gewinnt einen Springer.');
 // Caro-Kann: 5.d3?? Da5+ … dxc3 Sxc3 e6 – stiller Zug am Rand, Lxc6+ bxc6 danach nicht anhängen
 const c=fenNach('e4 c6 Bc4 d5 exd5 cxd5 Bb5+ Nc6 d3'),u=schnitt(c,['Qa5+','Nc3','d4','Ne2','dxc3','Nxc3','e6','Bxc6+','bxc6']);
 assert.equal(u.L.length,7);assert.equal(u.erg.satz,'Schwarz gewinnt einen Springer für einen Bauern.')});

test('Wächter: dieselbe Zugschrift ohne Zeichen vor dem Fehlerzug stört nicht',()=>{const F0=J('london-folgen.json'),P=J('london.json');
 for(const [i,f0] of F0.folgen.entries()){const F=structuredClone(F0),f=F.folgen[i],m=f.q.z[0].m;
  const j=f.teile.findIndex(t=>{const v=t.z.find(Array.isArray);return v&&v[0]==m&&v[2]?.m});assert.ok(j>=0,f.id);if(f.teile[j].s==null)continue;
  f.teile.splice(j,0,{k:'Die Lage',s:f.teile[j].s,z:[[m,'Hier steht derselbe Zug noch ohne Zeichen.']]});
  assert.deepEqual(pruefeFolgen(F,P),[],f.id)}});

test('feste Sätze ohne Person und ohne Zugschrift',()=>{const alle=[...Object.values(FS).flatMap(x=>typeof x=='string'?x:Object.values(x)),...HAEUFIG,...MERKSAETZE];
 for(const t of alle){assert.ok(!/(?<![\wäöü])(?:[NBQR][a-h]?[1-8]?x?[a-h][1-8]|O-O)/.test(t),t);assert.ok(!/(?:^|[.!?:;] )(Er|Ihm|Ihn) /.test(t),t)}});

test('Wächter: richtiger Zug muss bester oder gleich gut sein, ausgelassene Chance belegt',()=>{const F0=J('london-folgen.json'),P=J('london.json');
 const F=structuredClone(F0),f=F.folgen.find(x=>x.teile.some(t=>t.k=='So geht es richtig')),t=f.teile.find(t=>t.k=='So geht es richtig'),x=P.k[f.q.e];
 const schwach=x.z.find(z=>!'bg'.includes(z.k)&&z.m!=f.q.z[0].m);t.z[0][0]=schwach.m;assert.ok(pruefeFolgen(F,P).some(b=>/richtiger Zug/.test(b)));
 const G=structuredClone(F0),g=G.folgen.find(x=>x.teile.some(t=>t.k=='So nutzt du den Fehler'));g.teile.push({k:'Hier darfst du nicht hineintappen',s:g.teile.at(-1).s,z:[['a3',FS['?']+' '+FS.chance,{m:'?'}]]});
 assert.ok(pruefeFolgen(G,P).some(b=>/Chance nicht belegt/.test(b)))});
