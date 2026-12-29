// Sammelt alle festen Coach-Texte -> texte.json {paket:{hash:gesprochener Text}}.  node tools/stimme.mjs <ausgabe.json> [roh.json = Hash -> Originaltext, für tools/tts/serie.py]
import fs from 'fs';import {PATH as LESSONS} from '../lessons.js';import {THEME,speak,de} from '../explain.js';import {hash,norm,sentences} from '../voice.js';
import * as KI from '../kinder/lauf.js';import * as KA from '../kinder/ansicht.js';import * as KP from '../kinder/pruefung.js';import * as KS from '../kinder/stufen.js';
import * as F from '../saetze.js';import {vVon} from '../varianten.js';import {FOLGEN,texte as folgenTexte,bilder} from '../folgen.js';
import {texte as vtTexte,namenTexte,lektionFens} from '../vertiefung.js';import {FEST as CO} from '../coachpartie.js';import * as Ur from '../unterschied.js';import {baum} from '../baum.js';import {RU9_SAETZE,RU11_NAMEN} from '../kette.js';
import {FOLGEN as BS_FOLGEN,folge as bsFolge} from '../blickschule.js';import {FEST as WL} from '../widerlegung.js';import {FEST as WA} from '../warum.js';import {KATALOG,kontrolle,FEST as FA} from '../faustregeln.js';import {texte as kapitelTexte} from '../kapitel.js';
const json=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const P={coach:{},zuege:{}},R={},seen={};const add=(p,t)=>{if(!t)return;const s=speak(t),k=hash(norm(t));if(!norm(t))return;if(seen[k]&&seen[k]!=p){if(seen[k]!='zuege'){delete P[seen[k]][k];p='coach'}else p='zuege'}seen[k]=p;(P[p]??={})[k]=s;R[k]=t.replace(/(^|[^\p{L}\d])\d*…(?=[SLTDKa-h0][a-h1-8x-])/gu,'$1')};
const FIG={S:'Springer',L:'Läufer',T:'Turm',D:'Dame',K:'König'};
for(const n of [...Object.values(FIG),'Bauer'])for(const a of 'abcdefgh')for(let r=1;r<9;r++)for(const v of ['nach','schlägt'])add('zuege',`${n} ${v} ${a}${r}.`);
for(const t of ['Kurze Rochade.','Lange Rochade.','Schach!','Matt!','und wird Dame.','und wird Turm.','und wird Läufer.','und wird Springer.'])add('zuege',t);
for(const L of LESSONS){const a=t=>add(L.id,t);a(L.title.replace(/\.$/,'')+'.');a(L.idea);for(const Q of [L,...[].concat(L.alt||[])]){a(Q.intro);a(Q.end);for(const x of Q.line){if(Array.isArray(x))a(x[1]);else if(x.m){a(x.q);a(x.h);a(x.t);Object.values(x.ok||{}).forEach(a);Object.values(x.w||{}).forEach(w=>a(w[0]))}}}}
for(const [n,t] of Object.values(THEME)){add('coach',n+'.');add('coach',t)}
for(const t of F.alle())add('coach',t);
// Kofferpacken: Warum-Fragen und Erklärungen je System; Nebenvarianten: Texte beim Paket ihrer Lektion
for(const s of json('linien.json').systeme)for(const l of s.linien)for(const f of [...Object.values(l.f||{}),l.fa])if(f){add('kette-'+s.id,f.q);add('kette-'+s.id,f.w)}
for(const L of LESSONS)for(const Q of [L,...[].concat(L.alt||[])])for(const x of Q.line)for(const v of vVon(x))add(L.id,v.t);
for(const[k,e]of Object.entries(json('varianten.json').k))for(const v of e.v)add(k.split(/[~:]/)[0],v.t);
for(const F of FOLGEN)for(const t of folgenTexte(F))add(F.id,t);
// Kapitel (kapitel/*.js): Texte und Folgen, auch die aus den Drehbüchern übernommenen
for(const id of ['vorstoss']){const{KAPITEL}=await import('../kapitel/'+id+'.js');for(const t of kapitelTexte(KAPITEL))add('kap-'+id,t);for(const F of [...KAPITEL.folgen,...json('kapitel/'+id+'-folgen.json').folgen])for(const t of [F.titel+'.',...folgenTexte(F)])add('kap-'+id,t)}
// Feste Sätze aus Daten und Modulen, die die App zum Teil erst später spricht. Schon Gesammeltes bleibt in seinem Paket.
const neu=(p,t)=>{if(t&&!seen[hash(norm(t))])add(p,t)};
for(const e of Object.values(json('warum.json').e))for(const t of [e.warum,...(e.nicht||[]).map(n=>n.s),e.plan?.s])neu('warum',t&&de(t));
for(const e of Object.values(json('begleiter.json').e))for(const t of [e.gegnerplan,...(e.plaene||[]).map(p=>p.t)])neu('begleiter',t);
// Blickschule: die zwölf Zuschau-Folgen (Sätze stehen durch Aufgabe und Wert fest)
const bsA=json('blickschule.json').a,bsW=json('blickschule-wert.json').w;
for(const id of Object.values(BS_FOLGEN).flat())for(const b of bsFolge(bsA.find(a=>a.id==id),bsW[id]).bilder)for(const x of b.saetze)neu('blickschule',x.t);
// Widerlegung und Warum: ganze Sätze aus FEST (auch mit endlich vielen Werten) und Satzreste, die segments() an eine Zugansage hängt
const fuell=(t,k,l)=>l.map(x=>t.replace('{'+k+'}',x)),ohneZug=t=>t.replace(/^\{(zug|z)\} /,''),figur=['den Springer','den Läufer','den Turm','die Dame'];
for(const t of [...['lageSchach','lageChanceMatt','lageChance','lageRuhig','einzigMatt','einzigLegal','frueher','nichts','offen','absBauer','absRochade','absLuft','faustBauer','faustMehr'].map(k=>WL[k]),
 ...fuell(WL.absEntwickelt,'art',figur),...fuell(WL.absTausch,'was',['den Damentausch','den Turmtausch','einen Figurentausch']),
 ...fuell(WL.ergMatt,'seite',['Weiß','Schwarz']),...fuell(WL.qualitaet,'seite',['Weiß','Schwarz']),...fuell(WL.ergUmwandlung,'art',['Dame','Turm','Läufer','Springer']),
 WA.bester,
 ...['urtGenau','urtGeht','urtFehler','verlockendMatt','verlockendMattGegen','gleichEins'].map(k=>ohneZug(WL[k])),
 ...['spielbar','mattAus','mattEbenso','mattAbwehr','mattZu'].map(k=>ohneZug(WA[k])),
 ...['matt','schach','still','einziger','beste','verlustMatt'].map(k=>WL[k]+'.')])neu('wl',t);
// Kontrollsatz je Faustregel und die festen Sätze von Denkimpuls und Wiedererkennung; was Feld oder Zug enthält, bleibt stumm
for(const t of new Set(KATALOG.map(r=>kontrolle(r.id))))neu('wl',t);
for(const[k,t]of Object.entries(WL))if(/^(impuls|merk)/.test(k)&&!t.includes('{'))neu('wl',t);
// Blickschule, geführte Form: auch die Sätze der übrigen Aufgaben stehen durch Aufgabe und Wert fest
for(const a of bsA)if(bsW[a.id])for(const b of bsFolge(a,bsW[a.id]).bilder)for(const x of b.saetze)neu('blickschule',x.t);
// Faustregel-Absatz: Gedanke (bzw. Faustregel) und Bedingung stehen je Regel fest; der dritte Satz enthält Züge
for(const r of KATALOG)for(const t of [(r.art=='rat'?FA.gedanke:FA.faustregel).replace('{regel}',r.regel),FA.bedingung.replace('{gilt}',r.gilt).replace('{nicht}',r.nicht)])neu('wl',de(t));
// Vertiefung (Sätze je Eintrag) und Namen der Eröffnungen an allen Lektions- und Folgenstellungen
for(const t of vtTexte(json('vertiefung.json')))neu('vertiefung',t);
for(const t of namenTexte(json('openings.json'),[...LESSONS.flatMap(lektionFens),...FOLGEN.flatMap(F=>bilder(F).map(b=>b.fen))]))neu('vertiefung',t);
// Coach-Partie, Unterschiede üben (RU.4, RU.5), Kofferpacken (RU.9); Vorlagen mit Platzhalter bleiben stumm
for(const t of Object.values(CO))if(!t.includes('{'))neu('co',t);
// Unterschiede (RU.6): je Eröffnungssystem ein Paket, darin nach Stellung – was nacheinander kommt, liegt im selben Teil
const UD=json('unterschied.json'),UR=json('repertoire.json'),ru6=new Set(Ur.RU6_SAETZE(UD,UR)),slug=t=>String(t||'rest').toLowerCase().replace(/[^a-z0-9äöüß]+/g,'-').replace(/^-|-$/g,'');
for(const farbe of ['weiss','schwarz']){const B=baum(UR,farbe),S=Ur.stellungen(B),weg=x=>x.pfad.join(' ');
 for(const x of [...S.liste].sort((a,b)=>a.sys-b.sys||weg(a).localeCompare(weg(b)))){const g=Ur.gruende(UD,B,x.id);if(!g)continue;
  const L=[g.merkmal,...(g.jetzt||[])];
  for(const v of g.verwandte){const d=S.ix.get(v.id);for(const [a,b] of [[x,d],[d,x]])for(const max of [1,3])L.push(...Ur.unterschied(a,b,{seite:B.seite,max}).map(u=>u.text));L.push(...(v.dortHier?.saetze||[]).slice(0,1),v.dortHier?.ergebnis)}
  for(const t of L)if(t)for(const c of Ur.bausteineVon(de(t)))if(ru6.has(c))neu('ur-'+slug(B.systeme[x.sys]?.id),c)}}
for(const t of ru6)neu('ur',t);
for(const t of RU9_SAETZE)neu('ru',t);
// Kofferpacken (RU.11): Namen der Linien
for(const t of RU11_NAMEN(json('linien.json')))neu('ru',t);
// Vorrat-Folgen (vorrat/<system>-folgen.json, Format wie folgen.js)
for(const f of fs.readdirSync(new URL('../vorrat/',import.meta.url)).filter(f=>f.endsWith('-folgen.json')).sort())for(const F of json('vorrat/'+f).folgen)for(const t of folgenTexte(F))neu(F.id,t);
// Coach-Partie (CO.12): was der Gegner will (absicht.json)
for(const e of Object.values(json('absicht.json')))neu('co',e.t&&de(e.t));
// Kinderzugang: eigene Pakete (kinder = feste Sätze, kinder-k8/k5/k11/k14 = Lektionen und Aufgaben je Altersgruppe), damit die Erwachsenen
// sie nicht laden. Je Satz ein Clip (voice.js setzt zusammengesetzte Meldungen daraus zusammen). grund() in lauf.js nennt Felder: Gerätestimme.
const kind=(p,t)=>{for(const x of sentences(String(t??'')))neu(p,x)},alle=o=>typeof o=='string'?[o]:Object.values(o||{}).flatMap(alle);
const GRUPPEN=['k8','k5','k11','k14'],txt=(t,g)=>t==null?null:typeof t=='string'?t:t[g];
alle([KI.SATZ,KI.PSATZ,KA.BALD,'Das ist dein Weg.','So schnell spreche ich jetzt.','Was kannst du schon?']).forEach(t=>kind('kinder',t));
for(const z of ['jetzt','fertig'])kind('kinder',KA.wegHtml({weg:[{zustand:z,titel:''}]}).match(/id="kz-satz">([^<]*)</)[1]);
// Warnungen aus kinder/gegner.js (warnText ist nicht exportiert: aus der Quelle gelesen; fehlt sie, bricht das Sammeln ab)
const Q=fs.readFileSync(new URL('../kinder/gegner.js',import.meta.url),'utf8').replace(/\r/g,''),warnText=new Function(Q.match(/^const NAME=\{n:\['Dein[\s\S]*?(?=^const zieh=)/m)[0]+';return warnText')();
const warn=[warnText('matt'),...['n','b','r','q'].flatMap(y=>[warnText('',y,'ungedeckt'),warnText('',y,'unsicher'),...[1,3,5].filter(v=>v<{n:3,b:3,r:5,q:9}[y]).map(v=>warnText('',y,'billiger',v))])];
for(const w of warn)kind('kinder',w.k8);for(const w of warn)kind('kinder',w.k5);
// Lektionen je Gruppe, in der Reihenfolge des Wegs: nächster Schritt, Texte der Schritte, Abschlusssatz
const S=await KA.ladeStufen(KS,n=>json(KS.DATEIEN[n])),PJ=json('kinder/pruefung.json');
for(const g of GRUPPEN){const p='kinder-'+g;
 if(g=='k8')for(const st of [{},{einstieg:'ja',pruefung:{z:{}}},{einstieg:'ja',fertig:Object.fromEntries(S.STUFEN.flatMap(s=>S.lektionen(s.id,g).map(l=>[l.id,'x'])))}])kind(p,KA.naechster({fertig:{},...st},S,g).satz);
 for(const s of S.STUFEN){const L=S.lektionen(s.id,g).filter(l=>!l.probe),fertig=Object.fromEntries(S.STUFEN.filter(x=>x.id<s.id).flatMap(x=>S.lektionen(x.id,g).map(l=>[l.id,'x'])));
  for(const l of L){kind(p,KA.naechster({einstieg:'ja',stufe:s.id,fertig:{...fertig}},S,g).satz);fertig[l.id]='x';
   for(const x of l.schritte){for(const f of ['text','hilfe','warum'])kind(p,txt(x[f],g));for(const w of x.wahl||[])if(txt(w,g))kind(p,txt(w,g)+'.')}
   const z=txt(l.ziel,g);if(z)kind(p,z.replace(/[.!]$/,'')+'.')}}
 // Einstiegsprüfung
 for(const x of [...Object.values(PJ.t),...PJ.a]){for(const f of ['text','hilfe','warum'])kind(p,txt(x[f],g));for(const w of x.wahl||[])if(txt(w,g))kind(p,txt(w,g)+'.')}}
// Ergebnis der Prüfung: ergebnis().satz für jede Zweier-Aufzählung der Prüfungsthemen und jede Stufe
const th=Object.keys(PJ.t),erg=(v,ent={})=>KP.ergebnis({verlauf:v,ent,fertig:true,s:0}).satz.k8,ok=t=>({thema:t,ok:true});
for(let n=0;n<8;n++)kind('kinder',erg([],n?{[n-1]:'ja'}:{0:'nein'}));
for(const a of th){kind('kinder',erg([ok(a)]));for(const b of th)if(a!=b)kind('kinder',erg([ok(a),ok(b)]))}
export const TEXTE=P;
if(process.argv[1]?.endsWith('stimme.mjs')){fs.writeFileSync(process.argv[2],JSON.stringify(P));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(R));const v=Object.values(P).flatMap(Object.values);console.log(v.length,'Clips',v.join('').length,'Zeichen')}
