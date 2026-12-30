// KA.4: Musterkurs m-griechisches-geschenk aus der Liste von mu (kurse/plan/muster.json), Paar london-ja/london-nein.
// Werte aus Stockfish (kurs-pruef --wert); die Stellen geht/gehtNicht tragen die Rechnung der Liste (Tiefe 26).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Ku from '../kurse.js';import {Chess} from '../chess.js';
const lies=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const ID='m-griechisches-geschenk',K=lies(`kurse/${ID}.json`),W=lies(`kurse/${ID}.wert.json`),buch=lies('book.json'),sprueche=lies('kurse/merksprueche.json');
const P=lies('kurse/plan/muster.json').muster.find(m=>m.id==ID),B=Ku.bilder(K);

test('Musterkurs: Prüfung ohne Fehler, Werte vollständig, nur Hinweise auf noch fehlende Eröffnungskurse',()=>{
 assert.deepEqual(Ku.pruefe(K,{wert:W,buch}),[]);
 for(const f of Ku.stellungen(K))assert.ok(Ku.wertVon(W,f)!=null||new Chess(f).isGameOver(),'Wert fehlt für '+f);
 const H=Ku.hinweise(K,{sprueche,stufen:{k:{}},kurse:{[ID]:K}});
 assert.ok(H.every(h=>/^in: Kurs e-[a-z-]+ gibt es nicht$/.test(h)),H.join(' | '));
 const E=lies('kurse/plan/eroeffnungen.json'),ids=[...E.kurse,...E.auswahl.kandidaten].map(k=>k.id);assert.ok(K.in.length>=3&&K.in.every(i=>ids.includes(i)),'in nur mit Kennungen der Eröffnungsliste (Kurse oder Kandidaten)')});

test('Stellen: mindestens drei geht und drei gehtNicht aus mindestens drei Eröffnungen, alle aus der Liste von mu',()=>{
 assert.ok(K.geht.length>=3&&K.gehtNicht.length>=3);
 assert.ok(new Set([...K.geht,...K.gehtNicht].map(S=>S.aus)).size>=3);
 for(const[art,nicht]of[['geht',false],['gehtNicht',true]])for(const S of K[art]){const p=P[art].find(x=>x.fen==S.fen);assert.ok(p,`${art}: ${S.fen} nicht in der Liste`);
  assert.equal(S.m,p.m);assert.deepEqual(S.folge,p.folge.slice(1,1+S.folge.length),`${p.id}: folge wie die Rechnung der Liste`);
  // ehrliche Einordnung: geht hält nach der Rechnung der Liste klar Gewinn, gehtNicht verliert durch das Opfer
  const w=p.rechnung.opferwert.cp;if(nicht){assert.equal(S.fehlt,p.fehlt);assert.equal(S.besser,p.besser);assert.ok(w<0,`${p.id}: ${w}`)}else assert.ok(w>=200,`${p.id}: ${w}`);
  assert.ok(K.bedingungen.some(b=>b.k==S.fehlt)||!nicht)}
 // Paar London: gleiche Stellung bis auf den h-Bauern
 const ja=K.geht.find(S=>S.aus=='e-london'),nein=K.gehtNicht.find(S=>S.aus=='e-london'&&S.fehlt=='g5');
 assert.equal(ja.fen.replace('3P3P/2PB1NB1','X'),nein.fen.replace('3P4/2PB1NBP','X'))});

test('Gegenbeispiel: erst der Zug im Kopf (Sg5+ mit Pfeil), dann Lxg5 mit rotem Pfeil, beide E, danach die Bilanz mit Wert',()=>{
 const T=K.teile.find(T=>T.fen==P.gehtNicht.find(p=>p.id=='london-nein').fen);assert.ok(T,'Teil ab london-nein');
 const z=T.z.filter(Array.isArray),i=z.findIndex(x=>x[0].split(' ').includes('Ng5+'));
 assert.ok(i>=0);assert.match(z[i][2].a,/f3g5/);assert.ok(/^E+$/.test(z[i][2].h));
 assert.equal(z[i+1][0],'Bxg5');assert.match(z[i+1][2].a,/e7g5r/);assert.equal(z[i+1][2].h,'E');
 const j=T.z.indexOf(z[i+1]),bilanz=T.z.slice(j+1).find(x=>typeof x=='string');assert.match(bilanz,/Stockfish/);assert.match(bilanz,/Bauern/);assert.match(bilanz,/Besser ist/);
 // Werte stützen die Bilanz: nach Lxh7+ Kxh7 klar für Schwarz, nach Lxg5 noch deutlicher; vorher fast ausgeglichen
 const b=B.filter(b=>b.teil==K.teile.indexOf(T)&&b.zug),v=s=>Ku.wertVon(W,b.find(x=>x.zug.san==s).zug.after);
 assert.ok(v('Kxh7')<-400&&v('Bxg5')<-700&&Math.abs(Ku.wertVon(W,T.fen))<100,`${v('Kxh7')} ${v('Bxg5')}`)});

test('London-ja: Lxg5 hxg5+ öffnet die h-Linie mit Schach (der Unterschied zu h3) und endet im Matt',()=>{
 const T=K.teile.find(T=>T.art=='abweichung'&&T.z[0][0]=='Bxg5');assert.ok(T);
 const c=new Chess(T.fen);for(const x of T.z)for(const s of x[0].split(' '))c.move(s.replace(/[!?]+$/,''));
 assert.equal(T.z[1][0],'hxg5+');assert.ok(Ku.wertVon(W,c.fen())>=9000,'Weiß setzt matt')});

test('Fragen, Merkspruch, belegte Partie, Vertiefung, gemischte Übung',()=>{
 const fr=B.filter(b=>b.frage);assert.ok(fr.length>=2);assert.ok(fr.every(b=>b.frage.karte));assert.equal(new Set(fr.map(b=>b.frage.q)).size,fr.length);
 assert.ok(fr.every(b=>!/^Was spielst du/.test(b.frage.q)));
 assert.ok(fr.some(b=>Object.values(b.frage.w||{}).some(Array.isArray)),'verlockender Fehler mit Widerlegung');
 assert.equal(sprueche[K.merksatz]?.fuer,ID);assert.ok(sprueche[K.merksatz].text.length<=80);
 const q=K.quellen.find(q=>q.art=='partie');assert.equal(q.k,P.quellen[0].k);assert.equal(q.zuege,P.quellen[0].zuege);
 const M=B.filter(b=>b.zug&&b.hk=='M');assert.ok(M.length>=5&&M.every(b=>b.tiefer),'Partiezüge nur in der Vertiefung');
 // Partiezüge stimmen mit der belegten Partie überein (ab dem Musterzug)
 const ab=P.quellen[0].zuege.split(' ').slice(P.quellen[0].musterHalbzug-1);assert.deepEqual(M.map(b=>b.zug.san),ab.slice(0,M.length));
 // gemischte Übung „Geht das hier?“: alle Stellen, nie zweimal hintereinander dieselbe Eröffnung
 let r=1;const X=Ku.mischung(K,undefined,()=>(r=(r*16807)%2147483647)/2147483647);
 assert.equal(X.length,K.geht.length+K.gehtNicht.length);for(let i=1;i<X.length;i++)assert.notEqual(X[i].aus,X[i-1].aus);
 assert.ok(X.filter(x=>!x.geht).every(x=>x.bedingung?.text))});

test('Nacharbeit ka-muster2: Einstieg mit Vergil, Bauer nur als Name mit Vornamen, Verteidiger mit h6, Prüfliste am Schluss',()=>{
 // (1) Einstieg: der Name, belegt in quellen
 assert.match(K.teile[0].z[0],/Trojanische Pferd/);assert.match(K.teile[0].z[0],/Ich fürchte die Griechen/);
 assert.ok(K.quellen.some(q=>q.art=='buch'&&/Vergil, Aeneis, Buch II, Vers 49/.test(q.text)));
 assert.ok(!JSON.stringify(K.teile).includes('Greco'),'Greco nicht im Sprechtext (Zuschreibung unbelegt)');
 // ka-quellen1: Troja als Bild, nicht als belegte Herkunft; Zugfolge Lasker–Bauer an zwei weiteren Quellen bestätigt
 assert.match(K.teile[0].z[0],/weiß niemand genau/);assert.doesNotMatch(K.teile[0].z[0],/spielt auf/);
 assert.ok(K.quellen.some(q=>q.k=='name-herkunft'&&/ungeklärt/.test(q.text)&&q.url));
 for(const u of['chessfolio.io','playstockfish.com'])assert.ok(K.quellen.some(q=>q.url?.includes(u)&&/abgerufen 2026-12-30/.test(q.text)),u);
 assert.ok(K.quellen.some(q=>/Zugumstellung 6\.Sf3 Lb7 7\.Sc3/.test(q.text)));
 // (2) „Bauer“ als Name nie allein (gesprochen sonst die Figur)
 const texte=B.map(b=>b.text||'').concat(K.quellen.map(q=>q.text));
 assert.ok(!texte.some(t=>/gegen Bauer|(^|[.:] )Bauer (gab|nahm|spielte|zog)/.test(t)),'Johann Bauer oder Schwarz');
 // (4) Verteidiger: h6 statt Lb7, Weiß behält nur einen kleinen Vorteil statt des Opfers
 const V=K.teile.find(T=>T.art=='abweichung'&&T.z[0][0]=='h6');assert.ok(V);assert.equal(V.z[0][2].h,'E');assert.match(V.z[0][1],/Läufer nach b7/);
 const nachH6=B.find(b=>b.teil==K.teile.indexOf(V)&&b.zug?.san=='h6').zug.after,ja=K.geht.find(S=>S.aus=='e-london').fen;
 assert.ok(Ku.wertVon(W,nachH6)<150&&Ku.wertVon(W,ja)>=300,`${Ku.wertVon(W,nachH6)} ${Ku.wertVon(W,ja)}`);
 assert.ok(new Chess(V.fen).move('Bb7'),'Lb7 ist der Zug der Stelle london-ja');
 // (3) Prüfliste: letzter Teil (die App bietet danach „Geht das hier?“), Hauptteil, höchstens vier Punkte mit Feldern oder Pfeilen
 const P=K.teile.at(-1);assert.equal(P.k,'Die Prüfliste');assert.ok(!P.tiefer&&!P.art);assert.equal(P.fen,ja);
 const pk=P.z.filter(Array.isArray);assert.ok(pk.length<=4&&pk.length>=4);assert.ok(pk.every(x=>x[0]===''&&(x[2].a||x[2].f)));
 for(const[i,s]of[[0,'d3h7'],[1,'f3g5'],[2,'d1h5']])assert.match(pk[i][2].a,new RegExp(s));assert.match(pk[3][2].f,/g5/);assert.match(pk[3][2].f,/f6/);assert.match(pk[3][2].f,/e5/);assert.match(pk[3][1],/e5 hält das Feld f6/);
 // Merkspruch (KAI 30.12. 03:37: Spruch statt Prüfliste, höchstens zwölf Wörter): nennt das Opferfeld und den fehlenden Verteidiger
 const sp=sprueche[K.merksatz].text;for(const f of['h7','f6'])assert.ok(sp.includes(f),sp);assert.ok(sp.split(/\s+/).length<=12,sp)});

test('Nacharbeit ka-gegen2: keine Zugschrift im Sprechtext, ehrliche Herkunft, kein Bauer statt niemand, Kh8 zuerst, f5 gegen h4',()=>{
 // gesprochene Sätze ohne Figurenzüge (Züge zeigt das Brett); Bauernzüge und Felder bleiben
 for(const t of Ku.texte(K,{sprueche}))assert.doesNotMatch(t,/\b[KDTLSNBRQ]x?[a-h][1-8]/,t);
 // „Französisch“ nur bei einer echten Französischen Verteidigung
 for(const S of[...K.geht,...K.gehtNicht])if(/Französisch/.test(S.aus))assert.ok(S.s.startsWith('e4 e6 d4 d5'),S.s);
 // nach Lxh7+ Kxh7 Sg5+ Lxg5: kann eine weiße Figur auf g5 zurückschlagen, heißt es „kein Bauer“, nie „niemand“
 for(const S of K.gehtNicht.filter(S=>S.fehlt=='g5')){const c=new Chess(S.fen);for(const z of['Bxh7+','Kxh7','Ng5+','Bxg5'])c.move(z);
  const zurueck=c.moves({verbose:true}).filter(m=>m.to=='g5');if(zurueck.length)assert.match(S.warum,/kein Bauer/,S.fen);if(zurueck.length)assert.doesNotMatch(S.warum,/niemand/,S.fen)}
 // geht[1]: die Dame kann g5 schlagen, also nicht „niemand schlägt“
 assert.ok(K.geht.every(S=>!/Niemand schlägt den Springer/.test(S.warum)));
 // beste Verteidigung Kh8 zuerst genannt (franz-h4-ja): Ablehnen kostet weniger als Annehmen
 const h4=K.geht.find(S=>S.s?.startsWith('e4 e6 d4 Nf6 Bd3 Nc6 Nf3 Be7 h4'));assert.ok(h4.warum.indexOf('h8')>=0&&h4.warum.indexOf('h8')<h4.warum.indexOf('Nimmt er'));
 // Bedingungen: f6 ohne Widerspruch zum Film, Läufer- und Springerschach als Voraussetzung gekennzeichnet (kein Gegenbeispiel dafür)
 const bed=Object.fromEntries(K.bedingungen.map(b=>[b.k,b.text]));assert.match(bed.f6,/höchstens einer/);
 // Prüfliste und Bedingung sagen dasselbe über f6 (Teil 1 zeigt f5 exf6 Sxf6: ein Springer kommt hin)
 const p4=K.teile.at(-1).z.filter(Array.isArray)[3][1];assert.match(p4,/Höchstens ein Springer/);assert.doesNotMatch(p4,/schlägst du ihn/);
 for(const k of['diagonale','springer']){assert.match(bed[k],/^Voraussetzung/);assert.ok(!K.gehtNicht.some(S=>S.fehlt==k))}
 assert.doesNotMatch(K.kurz,/einziger Bauer/);
 assert.ok(!B.some(b=>/mehr als drei Bauern|nur der Bauer h7/.test(b.text||b.frage?.q||'')));
 // „Erst vorbereiten“: gegen h4 sperrt f5 die Diagonale (Lxh7+ unmöglich), Weiß bleibt nach dem Tausch auf g5 klar vorn
 const V=K.teile.find(T=>T.k=='Erst vorbereiten'),i=K.teile.indexOf(V),c=new Chess(V.fen);c.move('h4');c.move('f5');
 assert.ok(!c.moves().includes('Bxh7+'),'f5 sperrt die Diagonale');assert.equal(V.z.find(x=>Array.isArray(x)&&x[0]=='f5')[2].h,'E');
 const nach=B.filter(b=>b.teil==i&&b.zug).at(-1).zug.after;assert.ok(Ku.wertVon(W,nach)>=200,`${Ku.wertVon(W,nach)}`);
 // Teil 1: das Damenschach von c2 (London-Kurs) gewinnt auch
 assert.match(K.teile[0].z.find(x=>Array.isArray(x)&&x[0]=='Ndf3')[1],/c2/);
 assert.ok(K.quellen.filter(q=>/Bauer, Amsterdam/.test(q.text)).every(q=>/Johann Hermann Bauer/.test(q.text)))});

test('Kurzfassung: Einstieg, Opfer und Gegenbeispiel h3 mit Merkspruch, ohne Vertiefung, hochkant höchstens drei Minuten (kurs-film --plan)',async()=>{
 const kf=K.kurzfassung,bauer=K.teile.findIndex(T=>T.k=='Ein Bauer Unterschied')+1;assert.deepEqual(kf,[1,bauer],'Opfer, das trägt, und das Gegenbeispiel mit h3 (Merkspruch trägt die Prüfliste)');assert.ok(kf.every(n=>K.teile[n-1]&&!K.teile[n-1].tiefer));
 const {execFileSync}=await import('node:child_process');
 const r=JSON.parse(execFileSync(process.execPath,[new URL('../tools/kurs-film.mjs',import.meta.url).pathname,ID,'--plan','--format','hoch'],{encoding:'utf8'}));
 assert.ok(r.sekunden<=180,`${r.sekunden} s`);assert.equal(r.zeitleiste.at(-1).tafel,'merkspruch')});
