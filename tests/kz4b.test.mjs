// Rückfall auf die Sprachausgabe des Geräts im Kinderzugang (Antwort kz-q1): Text aufbereiten, Stimme wählen, Sprechen mit gespielter
// Sprachausgabe, Schalter je Zugang. Der Aufruf aus voice.js ist Verdrahtung (Beiblatt); hier zählt, was kinder/ansicht.js liefert.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as K from '../kinder/ansicht.js';import * as Zu from '../zugang.js';
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))}};
const V=(name,lang,localService=true,dflt=false)=>({name,lang,localService,default:dflt});

test('vorlesbar: Feldnamen getrennt, Züge in Worten',()=>{
 assert.equal(K.vorlesbar('Zieh den Turm nach a4.'),'Zieh den Turm nach a 4.');
 assert.equal(K.vorlesbar('Der Bauer auf c5 ist ungedeckt.'),'Der Bauer auf c 5 ist ungedeckt.');
 assert.equal(K.vorlesbar('Richtig: Ta4.'),'Richtig: Turm nach a 4.');
 assert.equal(K.vorlesbar('Sxe5'),'Springer schlägt e 5');
 assert.equal(K.vorlesbar('Rd1'),'Turm nach d 1');
 assert.equal(K.vorlesbar('exd5'),'Bauer schlägt d 5');
 assert.equal(K.vorlesbar('Dh5+'),'Dame nach h 5, Schach');
 assert.equal(K.vorlesbar('Te8#'),'Turm nach e 8, Matt');
 assert.equal(K.vorlesbar('0-0 und 0-0-0'),'kurze Rochade und lange Rochade');
 // Wörter bleiben, wie sie sind
 assert.equal(K.vorlesbar('Die Dame deckt den König.'),'Die Dame deckt den König.');
 assert.equal(K.vorlesbar(null),'')});

test('stimme: nur lokale deutsche Stimmen, de-DE und Standard zuerst, sonst keine',()=>{
 assert.equal(K.stimme([]),null);assert.equal(K.stimme(undefined),null);
 assert.equal(K.stimme([V('Netz','de-DE',false),V('Englisch','en-US'),V('Deutsch? nein','den')]),null,'Netzstimme und fremde Sprache zählen nicht');
 assert.equal(K.stimme([V('Schweiz','de-CH'),V('Android','de_DE')]).name,'Android');
 assert.equal(K.stimme([V('A','de-DE'),V('B','de-DE',true,true)]).name,'B');
 assert.equal(K.stimme([V('Österreich','de-AT')]).name,'Österreich');
 assert.equal(K.stimme([V('nur de','de')]).name,'nur de')});

// Gespielte Sprachausgabe: spricht nichts, meldet auf Wunsch Ende oder Fehler
function synth({stimmen=[V('Lokal','de-DE')],ende='end'}={}){const log={gesprochen:[],abgebrochen:0};let u0=null;
 class U{constructor(t){this.text=t}}
 const sy={getVoices:()=>stimmen,speak(u){log.gesprochen.push(u);u0=u;if(ende==='end')queueMicrotask(()=>u.onend?.());else if(ende==='error')queueMicrotask(()=>u.onerror?.())},
  cancel(){log.abgebrochen++;const u=u0;u0=null;if(ende==='cancel')queueMicrotask(()=>u?.onerror?.())}};
 return{sy,U,log}}

test('geraetStimme: spricht mit der lokalen deutschen Stimme im eingestellten Tempo',async()=>{const{sy,U,log}=synth();let rate=1.5;
 const G=K.geraetStimme({sy,U,rate:()=>rate});
 assert.equal(await G.sprich('Zieh den Turm nach a4.'),true);
 const u=log.gesprochen[0];assert.equal(u.text,'Zieh den Turm nach a 4.');assert.equal(u.voice.name,'Lokal');assert.equal(u.lang,'de-DE');assert.equal(u.rate,1.5);
 rate=2;await G.sprich('Weiter.');assert.equal(log.gesprochen[1].rate,2,'Tempo wird beim Sprechen gelesen')});

test('geraetStimme: ohne lokale deutsche Stimme, ohne Text oder abgeschaltet spricht sie nicht',async()=>{
 let s=synth({stimmen:[V('Netz','de-DE',false),V('Englisch','en-GB')]});
 assert.equal(await K.geraetStimme({sy:s.sy,U:s.U}).sprich('Hallo.'),false);assert.equal(s.log.gesprochen.length,0);
 s=synth();assert.equal(await K.geraetStimme({sy:s.sy,U:s.U,an:()=>false}).sprich('Hallo.'),false);assert.equal(s.log.gesprochen.length,0);
 assert.equal(await K.geraetStimme({sy:s.sy,U:s.U}).sprich(''),false);assert.equal(s.log.gesprochen.length,0);
 // Stimmen kommen oft erst später (voiceschanged): gewählt wird bei jedem Satz
 s=synth({stimmen:[]});const G=K.geraetStimme({sy:s.sy,U:s.U});assert.equal(await G.sprich('Eins.'),false);s.sy.getVoices=()=>[V('Spät','de-DE')];
 assert.equal(await G.sprich('Zwei.'),true);assert.equal(s.log.gesprochen[0].voice.name,'Spät');
 // ohne Sprachausgabe im Browser gibt es keinen Rückfall
 assert.equal(K.geraetStimme({sy:null,U:null}),null)});

test('geraetStimme: endet immer – bei Fehler, bei stopp() und nach der Frist',async()=>{
 let s=synth({ende:'error'});assert.equal(await K.geraetStimme({sy:s.sy,U:s.U}).sprich('A.'),false);
 // Safari meldet beim Abbrechen manchmal nichts: stopp() beendet trotzdem
 s=synth({ende:'nie'});let G=K.geraetStimme({sy:s.sy,U:s.U,frist:()=>60000});const p=G.sprich('Lang.');G.stopp();assert.equal(await p,false);assert.equal(s.log.abgebrochen,1);
 // ein neuer Satz beendet den alten
 const a=G.sprich('Eins.'),b=G.sprich('Zwei.');assert.equal(await a,false);G.stopp();assert.equal(await b,false);
 // meldet der Browser gar nichts, endet sie nach der Frist
 s=synth({ende:'nie'});G=K.geraetStimme({sy:s.sy,U:s.U,frist:()=>5});assert.equal(await G.sprich('Still.'),false);assert.ok(s.log.abgebrochen>=1)});

test('Schalter je Zugang, Standard an; der erste Zugang bleibt ohne Rückfall',()=>{const st=speicher();
 assert.equal(K.geraetAn(st),true);K.geraetSetzen(false,st);assert.equal(K.geraetAn(st),false);assert.equal(st.m.get(Zu.sk(K.GERAET.schluessel)),'aus');
 K.geraetSetzen(true,st);assert.equal(K.geraetAn(st),true);
 // Gerätestimme nur in kinder/: die Dateien des ersten Zugangs bleiben frei davon (tests/voice.test.mjs), der Haken sitzt in einrichten()
 const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');assert.doesNotMatch(app,/speechSynthesis|ersatz/);
 assert.match(app,/Zu\.istKind\(Zu\.aktuell\(\)\)\?`<h3 class="sec">\$\{Ki\.GERAET\.titel\}/,'Schalter nur im Kinderzugang');
 const ans=fs.readFileSync(new URL('../kinder/ansicht.js',import.meta.url),'utf8');assert.match(ans,/export function einrichten[^]*?V\.opt\.ersatz=G\.sprich/)});
