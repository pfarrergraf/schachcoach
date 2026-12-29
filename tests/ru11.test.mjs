// RU.11 Linien heißen nach dem, was der Gegner tut (kette.js Abschnitt 3a): Name aus dem Zug, mit dem sich die Linie von den anderen
// Linien ihres Systems trennt, am Brett gelesen; eindeutig je System, höchstens 40 Zeichen, keine Person. linien.json bleibt unverändert.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {Chess} from '../chess.js';import {LESSONS,PATH} from '../lessons.js';import * as Ln from '../lernen.js';import * as K from '../kette.js';
const ROH=fs.readFileSync(new URL('../linien.json',import.meta.url),'utf8'),D=JSON.parse(ROH),idx=K.index(D);
const lcp=(x,y)=>{let i=0;while(i<x.length&&i<y.length&&x[i]==y[i])i++;return i};
const nm=id=>K.linienName(idx,id).name;
// Wortschatz der Namen: alles andere (etwa ein Eigenname aus dem Eröffnungsnamen) fällt durch
const WORT=new Set('Er entwickelt stellt zieht schlägt tauscht greift gibt rochiert früh den die dem der mit nach auf an Schach kurz lang Kurze Lange Rochade Früh: Bauer Bauern Springer Läufer Turm Türme Dame Damen König Könige schlägt Springertausch Läufertausch Turmtausch Damentausch'.split(' '));
const wortOk=w=>WORT.has(w)||/^\(?(nach|über)$/.test(w)||/^[a-h][1-8]\)?$/.test(w)||/^\(?\d+(\.|…)(O-O(-O)?|[KDTLS]?[a-h]?[1-8]?x?[a-h][1-8](=[DTLS])?)[+#]?\)?$/.test(w);

test('Alle Systeme beider Farben: jede Linie hat einen Namen, höchstens 40 Zeichen, eindeutig je System, ohne Person',()=>{
 assert.ok(D.systeme.some(s=>s.seite=='w')&&D.systeme.some(s=>s.seite=='b'));
 for(const S of D.systeme){const m=K.linienNamen(idx,S.id),namen=S.linien.map(L=>m.get(L.id).name);
  assert.equal(new Set(namen).size,namen.length,`${S.id}: ${namen.join(' | ')}`);
  for(const [i,L] of S.linien.entries()){const x=m.get(L.id),t=x.name;
   assert.ok(t.length>=8&&t.length<=K.NAME_MAX,`${L.id}: ${t}`);
   for(const w of t.split(' '))assert.ok(wortOk(w),`${L.id}: Wort „${w}“ in „${t}“`);
   for(const w of L.n.split(/[\s,:–-]+/).filter(w=>/^[A-ZÄÖÜ][a-zäöüß']{2,}/.test(w)&&!WORT.has(w)))assert.ok(!t.includes(w),`${L.id}: ${w}`);
   assert.match(x.abzweig,/^ab \d+(\.|…)/);assert.ok(!namen.slice(i+1).includes(t))}}});

test('Abzweigzug: trennt die Linie von allen anderen des Systems, und die Figur steht nach dem Zug wirklich dort',()=>{
 for(const S of D.systeme)for(const L of S.linien){const x=K.linienName(idx,L.id),z=L.z.split(' ');
  assert.equal(x.san,z[x.ply]);assert.equal(x.fen,K.auf(idx,L.id).fen[x.ply]);
  for(const M of S.linien)if(M!==L)assert.ok(lcp(z,M.z.split(' '))<=x.ply,`${L.id} gegen ${M.id}`);
  const c=new Chess(x.fen),mv=c.move(x.san);assert.equal(c.get(x.nach)?.type,x.figur);assert.equal(c.get(x.nach)?.color,mv.color);
  assert.equal(x.abzweig,'ab '+K.zugMarke(x.ply,x.san));
  // Startzüge des Systems (vor) gehören allen Linien: der Abzweig liegt nie darin
  assert.ok(L.z==S.vor||L.z.startsWith(S.vor+' '),L.id);assert.ok(x.ply>=S.vor.split(' ').length-1,L.id);
  // Gegnerzug bevorzugt: in den heutigen Daten trennt sich jede Linie mit einem Gegnerzug, und der Name spricht vom Gegner
  assert.equal(x.eigen,false,L.id);assert.equal(x.eigen,(x.ply%2==0)==(S.seite=='w'));
  // Das genannte Feld ist das Zielfeld (bei Rochade keins, beim Angriff das angegriffene Feld, Prüfung im nächsten Test)
  assert.ok(x.name.includes(x.nach)||/Rochade|rochiert|greift/.test(x.name),`${L.id}: ${x.name} / ${x.nach}`)}});

test('Was der Name behauptet, stimmt am Brett (Angriff, Schlag, Schach, Entwicklung)',()=>{
 for(const S of D.systeme)for(const L of S.linien){const x=K.linienName(idx,L.id),c=new Chess(x.fen),m=c.move(x.san),t=x.name.replace(/ \(.*\)$/,'');
  const g=m.color=='w'?'b':'w',an=t.match(/greift (?:mit \S+ \S+ )?(?:(?:den|die) \S+ )?([a-h][1-8]) an$|(\S+) greift ([a-h][1-8]) an$/);
  if(an){const q=an[1]||an[3];assert.equal(c.get(q)?.color,g,`${L.id}: ${t}`);assert.ok(c.attackers(q,m.color).includes(m.to),`${L.id}: ${t}`)}
  assert.equal(/schlägt|tausch/.test(t),!!m.captured,`${L.id}: ${t}`);assert.equal(/Schach/.test(t),c.inCheck(),`${L.id}: ${t}`);
  if(/entwickelt/.test(t))assert.ok('nb'.includes(m.piece)&&m.from[1]==(m.color=='w'?'1':'8'),`${L.id}: ${t}`)}});

test('Beispiele aus der Browserprüfung: Londoner Linien unterscheiden sich, Dame b2, Läufer f5, früh',()=>{
 assert.match(nm('london-v2'),/greift mit der Dame b2 an/);assert.match(nm('london-v3'),/b2 an/);
 assert.match(nm('london-v6'),/^Er entwickelt früh den Läufer nach f5$/);assert.match(nm('london-v4'),/Läufer nach f5 \(über 2…Sc6\)/);
 assert.match(nm('london-v8'),/Bauern nach g6/);assert.match(nm('london-v10'),/Bauern nach e6/);
 assert.equal(K.linienName(idx,'london-v6').abzweig,'ab 2…Lf5');assert.equal(K.linienName(idx,'london-v2').abzweig,'ab 3…Db6');
 // Paare, die nur nach dem Abzweigzug gleich hießen
 for(const [x,y] of [['london-v2','london-v3'],['london-v5','london-v10'],['london-h','london-v4'],['carovor-v4','carovor-v5'],['carovor-v1','carovor-v6'],
  ['bdrachen-v3','bdrachen-v7'],['caroabt-v5','caroabt-v6'],['slaw-v8','slaw-v10'],['rossolimo-v3','rossolimo-v4'],['alapin-v1','alapin-v3'],['ital-v2','ital-v7'],['kid-h','kid-v1']])
  assert.notEqual(nm(x),nm(y),`${x} / ${y}`);
 assert.equal(nm('carofant-h'),'Er zieht den Bauern nach f3');assert.equal(K.linienName(idx,'carofant-h').abzweig,'ab 3.f3');
 assert.match(nm('bdrachen-v4'),/Dame den Turm h8/);assert.match(nm('rossolimo-v1'),/schlägt mit dem Läufer auf c6/);assert.equal(nm('ital-v3'),'Er rochiert kurz')});

test('zugSaetze: Rochade, Tausch, Schlag, Schach, Angriff, Entwicklung, Bauer, eigener Zug ohne „Er“',()=>{
 const s=(z,san,o)=>{const c=new Chess;for(const m of z.split(' ').filter(Boolean))c.move(m);return K.zugSaetze(c.fen(),san,o).saetze};
 assert.equal(s('e4 e5 Nf3 Nc6 Bc4 Nf6 d3','Be7')[0],'Er entwickelt den Läufer nach e7');
 assert.equal(s('e4 e5 Nf3 Nf6','Nxe5')[0],'Er schlägt mit dem Springer auf e5');
 assert.equal(s('e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Bc5 Nxe5','Nxe5')[0],'Er tauscht die Springer auf e5');
 assert.equal(s('e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3','O-O')[0],'Er rochiert kurz');
 assert.equal(s('e4 e5 Nf3 d6','Bb5+')[0],'Er gibt mit dem Läufer auf b5 Schach');
 assert.equal(s('d4 d5 Bf4 c5 e3','Qb6')[0],'Er greift mit der Dame b2 an');
 assert.equal(s('d4 d5','e3')[0],'Er zieht den Bauern nach e3');assert.equal(s('e4 e5','f4')[0],'Er greift mit dem Bauern e5 an');
 assert.equal(s('d4 d5','Nf3',{frueh:true})[0],'Er entwickelt früh den Springer nach f3');
 const e=s('','e4',{eigen:true});assert.ok(e.length&&e.every(t=>!/^Er /.test(t)),e.join(' | '))});

test('Eigener Zug als einziger Unterschied: Kurzform ohne „Er“, Name eindeutig',()=>{
 const daten={v:1,systeme:[{id:'t',name:'Test',seite:'w',linien:[{id:'t-h',n:'A',z:'e4 e5 Nf3 Nc6'},{id:'t-v1',n:'B',z:'e4 e5 Bc4 Nc6'}]}]},i=K.index(daten),m=K.linienNamen(i,'t');
 assert.equal(m.get('t-h').eigen,true);assert.equal(m.get('t-h').name,'Springer greift e5 an');assert.equal(m.get('t-v1').name,'Läufer nach c4');assert.equal(m.get('t-h').abzweig,'ab 2.Sf3')});

test('linien.json bleibt unverändert; Liste für tools/stimme.mjs ohne Doppel',()=>{
 const l=K.RU11_NAMEN(D);assert.equal(new Set(l).size,l.length);assert.ok(l.length>=40);for(const t of l)assert.match(t,/^[A-ZÄÖÜ].*\.$/);
 assert.equal(JSON.stringify(D),JSON.stringify(JSON.parse(ROH)));assert.equal(fs.readFileSync(new URL('../linien.json',import.meta.url),'utf8'),ROH)});

// ---------- Oberfläche (Attrappen wie tests/kette.test.mjs): Auswahl zeigt Name und Abzweig, die Übung oben den Namen
const talkLog=()=>{const h=[];return{h,t:{get innerHTML(){return h.at(-1)||''},set innerHTML(v){h.push(v)},querySelectorAll:()=>[]}}};
test('kettenWahl: Titel ist der Name, darunter klein der Abzweigzug; der Eröffnungsname steht nicht mehr in der Zeile',async()=>{
 const {h,t}=talkLog();let zur=null;const ctx={talk:t,stand:Ln.neuerStand(),idx,acts:l=>{zur=l.find(x=>x[0]=='Zurück')[1]}};
 const p=K.kettenWahl(ctx,{systeme:['london','carovor']});zur();assert.equal(await p,null);const html=h.at(-1);
 for(const id of ['london-v4','london-v5','carovor-v4']){const x=K.linienName(idx,id);assert.ok(html.includes(`<b>${x.name}</b><small>${x.abzweig} · `),id)}
 assert.doesNotMatch(html,/beschleunigt London-System|Damenbauernspiel|Van der Wiel|Tal Variante/);assert.match(html,/Londoner System/)});

test('Übung: oben steht der Name der Linie, darunter System und Abzweigzug (Prüfung)',async()=>{
 const id='london-v6',a=K.auf(idx,id),{h,t}=talkLog();let cur=null;
 const ctx={B:{set:f=>{cur=f},hint(){},can:null},say(){},ask(){},acts(){},pause:async()=>{},alive(){},bar(){},line(){},de:s=>s,talk:t,stand:Ln.neuerStand(),
  kat:Ln.katalog({lessons:LESSONS,pfad:PATH}),idx,save(){},choose:async l=>l[0][1],input:async()=>{const i=a.fen.findIndex(f=>f==cur);return{m:{san:a.zuege[i]}}}};
 await K.pruefen(ctx,id);const x=K.linienName(idx,id);
 assert.ok(h.length>=2);for(const v of h.filter(v=>v.includes('class="kh"')))assert.ok(v.includes(x.name)&&v.includes(`<div class="kab">Londoner System · ${x.abzweig}</div>`),v.slice(0,200));
 assert.ok(h[0].includes(`<div class="kh">Prüfung: ${x.name}</div>`))});
