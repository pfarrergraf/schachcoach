// KV.3: Göring im selben Einstieg wie London – „Varianten abfragen“ (Äste) und „Fallen vermeiden“ (Fallen) aus kapitel/goering-stand.js, Verhalten sonst gleich.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Gs from '../kapitel/goering-stand.js';import {inhalt,ABFRAGEN} from '../kurse-lauf.js';

const lies=n=>JSON.parse(fs.readFileSync(new URL('../'+n,import.meta.url),'utf8'));
const K=lies('kurse/e-goering.json'),G=Gs.baue(Gs.auspacken(lies('kapitel/goering-plan.json')),K),app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const zufall=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;

test('KV.3 Inhalt: Göring hat dieselben Einstiege wie London',()=>{assert.deepEqual(inhalt(K).abfragen,ABFRAGEN);assert.deepEqual(inhalt(K).abfragen.map(v=>v.art),['antwort','falle'])});

test('KV.3 naechstes: art filtert Äste bzw. Fallen, ohne art wie bisher',()=>{for(const tag of[0,3]){const st={};
 const a=Gs.naechstes(G,st,tag,zufall(),{art:'antwort'}),f=Gs.naechstes(G,st,tag,zufall(),{art:'falle'}),o=Gs.naechstes(G,st,tag,zufall()),o2=Gs.naechstes(G,st,tag,zufall(),{});
 assert.equal(a.z.art,'ast');assert.equal(f.z.art,'falle');assert.equal(o.z.id,o2.z.id,'ohne art unverändert');
 assert.ok(Gs.weit(a.z,a.punkt.e)!=null&&Gs.weit(f.z,f.punkt.e)!=null,'Übungspunkt erreicht das Ziel')}});

test('KV.3 Karte: „Als Nächstes“ nennt das Ziel, das der Einstieg als Nächstes bringt',()=>{const st={};
 assert.match(Gs.bericht(G,st,1,{art:'falle'}).naechstes,/^Als Nächstes: die Falle „/);assert.match(Gs.bericht(G,st,1,{art:'antwort'}).naechstes,/^Als Nächstes: der Ast 4\.c3/);
 const n=Gs.naechstes(G,st,1,zufall(),{art:'falle'});assert.ok(Gs.bericht(G,st,1,{art:'falle'}).naechstes.includes(`„${n.z.falle.titel}“`));
 assert.equal(Gs.bericht(G,st,1).naechstes,Gs.bericht(G,st,1,{art:null}).naechstes,'ohne art wie bisher')});

test('KV.3 Fallen heute zweimal falsch: „Fallen vermeiden“ hat nichts mehr, „Varianten abfragen“ schon',()=>{const st={},g=Gs.gstand(st),tag=4;
 for(const z of G.fallen)(g.f[z.falle.id]??={})[z.a]={n:2,ok:0,r:0,w:[],z:0,t:tag,ft:2,ftag:tag,l:tag};
 assert.equal(Gs.naechstes(G,st,tag,zufall(),{art:'falle'}),null);assert.equal(Gs.naechstes(G,st,tag,zufall(),{art:'antwort'}).z.art,'ast');
 assert.doesNotMatch(Gs.bericht(G,st,tag,{art:'falle'}).naechstes,/^Als Nächstes/)});

test('KV.3 Oberfläche: kvAb nimmt für Göring den Übungsbaum (GU, gUeb), art als Filter, Karte mit bericht(…,{art})',()=>{
 assert.match(app,/const kvAb=async art=>\{[^\n]*const g=await\(GU\|\|kvV\(\)\);a\(\);/);
 assert.match(app,/if\(GU\)\{for\(;;\)\{const n=g\.m\.naechstes\(g\.G,gst\(\),Ln\.tag\(\),Math\.random,\{art\}\);if\(n\)await gUeb\(g,n\.punkt,\{ziel:n\.z\.id\}\);/);
 assert.match(app,/karte\(g\.m\.bericht\(g\.G,gst\(\),Ln\.tag\(\),\{art\}\)\)/);
 assert.match(app,/choose\(\[zn&&\['Nächste','n',1\],\['Zum Inhalt','i',!zn\],\['Fertig','x'\]\]\.filter\(Boolean\)\)/,'ohne fälliges Ziel kein „Nächste“');
 assert.match(app,/const GU=id=='e-goering'\?import\('\.\/kapitel\/goering-stand\.js'\)/,'Göring-Daten wie bisher beim Öffnen des Kurses')});
