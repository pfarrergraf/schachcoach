// KZ.12 Zugang finden und wechseln: Zeichen oben ab zwei Zugängen, Hürde aus dem Kinderzugang, Formular mit „Abbrechen“,
// „Jetzt öffnen?“ nach dem Anlegen, Zugänge ganz oben in den Einstellungen. Nur erfundene Daten („Kind A“).
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as Z from '../zugang.js';
const datei=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const speicher=(o={})=>{const m=new Map(Object.entries(o));return{m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const mitSpeicher=(st,f)=>{const v=Object.getOwnPropertyDescriptor(globalThis,'localStorage');Object.defineProperty(globalThis,'localStorage',{value:st,configurable:true,writable:true});
 try{return f()}finally{v?Object.defineProperty(globalThis,'localStorage',v):delete globalThis.localStorage}};
const element=()=>({hidden:false,innerHTML:'',attr:{},setAttribute(k,v){this.attr[k]=v}});

test('KZ.12 (a) Zeichen oben erst ab zwei Zugängen und nur auf der Startseite; Lesen schreibt nichts',()=>{
 assert.equal(Z.kopfZeigen(1,true),false);assert.equal(Z.kopfZeigen(2,true),true);assert.equal(Z.kopfZeigen(3,false),false);
 const st=speicher({'schachcoach1':'{"r":1400}'}),vor=JSON.stringify([...st.m]);let e=element();
 mitSpeicher(st,()=>Z.kopf(e,true));assert.equal(e.hidden,true,'ein Zugang: kein Zeichen');assert.equal(JSON.stringify([...st.m]),vor,'nichts geschrieben');
 const z=Z.anlegen(st,{name:'Kind A',gruppe:'k5',zeichen:'mond'},()=>.5);const vor2=JSON.stringify([...st.m]);
 e=element();mitSpeicher(st,()=>Z.kopf(e,true));assert.equal(e.hidden,false);assert.match(e.innerHTML,/Erwachsene/,'Name des aktiven Zugangs');assert.match(e.innerHTML,/<svg/,'mit Zeichen');
 assert.match(e.attr['aria-label'],/Erwachsene spielt\. Zugang wechseln/);assert.equal(JSON.stringify([...st.m]),vor2,'Zeigen schreibt nichts');
 e=element();mitSpeicher(st,()=>Z.kopf(e,false));assert.equal(e.hidden,true,'nicht auf anderen Seiten');assert.ok(z.id)});

test('KZ.12 (a) Hürde: aus dem Kinderzugang zu einem Erwachsenen, sonst nicht',()=>{
 const kind={id:'z1',name:'Kind A',gruppe:'k5'},kind2={id:'z2',name:'Kind B',gruppe:'k8'},gross={id:'a',name:'Erwachsene',gruppe:null};
 assert.equal(Z.huerdeNoetig(kind,gross),true);assert.equal(Z.huerdeNoetig(kind,kind2),false);assert.equal(Z.huerdeNoetig(gross,kind),false);
 const z=datei('zugang.js'),k=z.slice(z.indexOf('export function kopf('),z.indexOf('// Wechseln aus den Einstellungen'));
 assert.match(k,/werSpielt\(\{\.\.\.liste\(\),akt:AKT\},\{abbrechbar:true\}\)/,'Antippen öffnet „Wer spielt?“, abbrechbar');
 const w=z.slice(z.indexOf('export function werSpielt('),z.indexOf('// Zeichen des aktiven'));assert.match(w,/huerdeNoetig\(letzt,z\)&&!await frageHuerde/,'Wer spielt? prüft die Hürde');
 const s=z.slice(z.indexOf('export async function wechselZu('),z.indexOf('// Formular'));assert.match(s,/huerdeNoetig\(aktuell\(\),z\)/,'Wechseln aus den Einstellungen prüft die Hürde')});

test('KZ.12 Einbau: Zeichen im Kopf, Fenster räumen am close-Ereignis auf, Formular mit Abbrechen, Jetzt öffnen?',()=>{
 const h=datei('index.html'),kopf=h.slice(h.indexOf('<header'),h.indexOf('</header>'));
 assert.ok(kopf.indexOf('id="zug"')>-1&&kopf.indexOf('id="zug"')<kopf.indexOf('<h1'),'Zeichen oben links im Kopf');assert.match(kopf,/id="zug" aria-haspopup="dialog" hidden/);
 const c=datei('style.css')+datei('kinder/kinder.css');assert.match(c,/body:has\(#stage:not\(\[hidden\]\)\) #zug\{display:none\}/,'auf der Bühne ausgeblendet');assert.ok(!/body\.kind[^{]*#zug/.test(c),'auch im Kinderzugang sichtbar');
 const z=datei('zugang.js'),f=z.slice(z.indexOf('function fenster('),z.indexOf('const knopf='));
 assert.match(f,/addEventListener\('close',\(\)=>\{d\.remove\(\);f\.weg\?\.\(\)\}\)/,'Aufräumen am close-Ereignis');assert.match(f,/addEventListener\('cancel',e=>\{e\.preventDefault\(\);f\.wunsch\(\)\}\)/,'Zurück-Taste wie der Knopf');
 assert.match(f,/e\.target===d\)f\.wunsch\(\)/,'Rand wie der Knopf');
 const fo=z.slice(z.indexOf('function formular('),z.indexOf('// Verwaltung'));
 assert.match(fo,/f\.x\.textContent='Abbrechen';f\.wunsch=fragen/,'Formular: oben Abbrechen, das vorher fragt');assert.match(fo,/if\(!geaendert\(\)\)return f\.zu\(\)/,'ohne Namen ohne Frage');
 assert.match(fo,/nicht anlegen\?/);assert.match(fo,/Weiter bearbeiten/);
 assert.match(fo,/aria-invalid="true" aria-describedby="zg-nh"/,'fehlender Name: Feld markiert');assert.match(fo,/<p class="zg-nh" id="zg-nh"/,'Hinweis direkt unter dem Feld');
 assert.ok(fo.indexOf('id="zg-nh"')-fo.indexOf('id="zg-n"')<200,'Hinweis folgt dem Feld');assert.match(fo,/fehlt=true;malen\(\);return b\.querySelector\('#zg-n'\)\.focus\(\)/,'Tastatur öffnet sich');
 const v=z.slice(z.indexOf('export async function verwalten('),z.indexOf('// ---------- Start'));
 assert.match(v,/ist angelegt\. Jetzt öffnen\?/);assert.match(v,/data-j>Jetzt öffnen</);assert.match(v,/data-n>Später</);assert.match(v,/\$\{WECHSELN\}/,'Hinweis, wo man wechselt');
 assert.match(v,/data-n\]'\)\.onclick=f\.zu/,'Später schließt, der Zugang bleibt');assert.match(v,/hinweis=`\$\{neuZ\.name\} ist angelegt\. \$\{WECHSELN\}`/,'Hinweis für die Startseite beim Schließen, gleich wodurch');
 assert.match(Z.WECHSELN,/oben auf der Startseite das Zeichen mit dem Namen/);
 assert.match(z,/await werSpielt\(o\)/,'Start-Frage bleibt nicht abbrechbar')});

test('KZ.12 (d) Einstellungen: Zugänge ganz oben, Wechseln je Zugang; Startseite zeigt Zeichen und Hinweis',()=>{
 const a=datei('app.js'),s=a.slice(a.indexOf('function setSheet('),a.indexOf('$(\'#voice\').onclick'));
 const i=s.indexOf('<h3 class="sec">Zugänge</h3>'),j=s.indexOf('<h3 class="sec">Tagesziel</h3>'),r=s.indexOf('Mein Repertoire');assert.ok(i>-1&&i<j&&j<r,'Zugänge vor Tagesziel und Repertoire');
 assert.match(s,/data-zw="\$\{z\.id\}"[^>]*>Wechseln<\/button>/,'Wechseln je Zugang');assert.match(s,/'<em>Jetzt<\/em>'/,'der aktive trägt Jetzt');
 assert.match(s,/data-zug="neu">Weiteren Zugang anlegen/);assert.match(s,/Zu\.wechselZu\(b\.dataset\.zw\)/);assert.match(s,/Zu\.verwalten\(\{neu:b\.dataset\.zug=='neu'\}\)\.then\(z=>/,'nach dem Schließen neu malen');
 const t=a.slice(a.indexOf('function tab('),a.indexOf('const on=(s,f)=>document'));assert.match(t,/Zu\.kopf\(\$\('#zug'\),t=='home'\)/);assert.match(t,/Zu\.hinweis\)/);
 assert.ok(!/localStorage[^;]*hinweis|hinweis[^;]*localStorage/.test(datei('zugang.js')),'Hinweis nur für die Sitzung')});
