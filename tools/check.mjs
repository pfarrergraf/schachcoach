// Prüft Lektionen gegen book.json: Legalität, Seite, Qualität jedes Lernzugs.   node tools/check.mjs [id...]
// Harte Fehler (Exit 1): doppelte Kennung, Seite, illegal, SAN, fehlt in book.json, falsche Widerlegung.
// Nur Hinweis: SCHWACH/ok schwach bis 150 cp, ok-Zug mit klarem Vorteil (ab +2,5), oder an Zügen mit gambit:true.
// w-Zug (gezeigte Widerlegung) muss mindestens 25 cp schlechter sein als der Bestzug.
// Die ganze w-Folge braucht native Tiefe-20-Belege; jeder Bestrafungszug darf höchstens 60 cp verlieren.
// Ab ±4 Bauern zählt der Unterschied nur zu 30 % (W): zwischen +5,5 und +8,6 liegt kein Lernunterschied, und das große Netz (Tiefe 20) bewertet Gewinnstellungen höher als das kleine.
import {Chess} from '../chess.js'; const {LESSONS}=await import(process.env.LF||'../lessons.js'); import fs from 'fs';
import {collect,inspect} from './wider.mjs';
import {inspectPairs} from './kontrast.mjs';
const bk=JSON.parse(fs.readFileSync(process.env.BF||'book.json')),M=x=>typeof x=='string'?x:Array.isArray(x)?x[0]:x.m,only=process.argv.slice(2);let bad=0,warn=0;const W=v=>Math.abs(v)>=9000||Math.abs(v)<=400?v:Math.sign(v)*(400+(Math.abs(v)-400)*.3);const ids=new Set;
for(const L of LESSONS){if(ids.has(L.id)){console.log('DOPPELT',L.id);bad++}ids.add(L.id);if(only.length&&!only.includes(L.id))continue;const e=(...a)=>{bad++;console.log('FEHLER',L.id,...a)},hint=(...a)=>{warn++;console.log('Hinweis',L.id,...a)};
 for(const P of [{line:L.line,at:0},...[].concat(L.alt||[])]){const c=new Chess();try{L.line.slice(0,P.at).forEach(x=>c.move(M(x)))}catch(z){e('ALT',z.message);continue}
  if(P.at&&M(L.line[P.at]||'')==M(P.line[0]))e('ALT weicht nicht ab');
  for(const x of P.line){const u=typeof x=='object'&&!Array.isArray(x);if(u!=(c.turn()==L.side)){e('SEITE',M(x),c.fen());break}
   if(u){const v=bk[c.fen().split(' ').slice(0,4).join(' ')];if(!v){e('nicht in book.json',x.m);}else{const b=Math.max(...Object.values(v).map(q=>q[0]));const top=Object.keys(v).filter(k=>v[k][0]>b-15).slice(0,4),bw=W(b);
     if(!v[x.m])e('ILLEGAL',x.m,c.fen());else if(bw-W(v[x.m][0])>60)(bw-W(v[x.m][0])>150&&!x.gambit?e:hint)('SCHWACH',x.m,v[x.m][0],'best',b,top.join(' '));
     for(const o in x.ok||{})if(!v[o])e('ok illegal',o);else if(bw-W(v[o][0])>70)(bw-W(v[o][0])>150&&v[o][0]<250?e:hint)('ok schwach',o,v[o][0],'best',b);
     for(const [o,w] of Object.entries(x.w||{})){if(!v[o]){e('w illegal',o);continue}if(b-v[o][0]<25)e('w nicht falsch',o,v[o][0],b);const d=new Chess(c.fen());d.move(o);if(w[1]&&w[1]!=o)for(const s of w[1].split(' '))try{if(d.move(s).san!=s)e('SAN',s)}catch{e('w-Folge illegal',o,s);break}}}}
   try{const r=c.move(M(x));if(r.san!=M(x))e('SAN',M(x),'->',r.san)}catch{e('ILLEGAL',M(x),c.fen());break}}}}
// Nebenvarianten: v an Lektionsknoten (Fehler) und varianten.json (veraltete Stellung nur Hinweis, sonst Fehler).
// falle/fehler kosten die Seite, die hineinläuft, mindestens 150 cp; linie höchstens 60 cp schlechter als der beste Zug.
{const {teile,schluessel,vVon,fp,ARTEN}=await import('../varianten.js'),K4=f=>f.split(' ').slice(0,4).join(' '),cap=v=>Math.max(-2000,Math.min(2000,v)),top=v=>Math.max(...Object.values(v).map(q=>q[0]));
 const VF=process.env.VF||(process.env.LF?null:'varianten.json'),VJ=VF&&fs.existsSync(VF)?JSON.parse(fs.readFileSync(VF)):null,frei=new Set(Object.keys(VJ?.k||{}));
 const pruef=(L,fen,x,v,user,e,von)=>{const z=String(v.z||'').split(' ').filter(Boolean),eigen=v.art=='linie'||v.art=='falle';
  if(!ARTEN.includes(v.art))return e('v Art',v.art,von);if(eigen!=user)return e('v Art passt nicht zum Knoten',v.art,von);if(!z.length)return e('v ohne Züge',von);if(von=='v'&&!String(v.t||'').trim())e('v ohne Text',v.z);
  if(z[0]==M(x))e('v weicht nicht ab',v.z,von);const d=new Chess(fen);for(const q of z)try{if(d.move(q).san!=q)e('v SAN',q,von)}catch{e('v illegal',v.z,q,von);return}
  if(user){const b=bk[K4(fen)];if(!b?.[z[0]])return e('v nicht in book.json',z[0],von);const loss=cap(top(b))-cap(b[z[0]][0]);
   if(v.art=='falle'&&loss<150)e('v falle kostet nur',loss,v.z,von);if(v.art=='linie'&&loss>60)e('v linie schwach',loss,v.z,von)}
  else if(v.art=='fehler'){const a=new Chess(fen),m=new Chess(fen);a.move(z[0]);m.move(M(x));const ba=bk[K4(a.fen())],bm=bk[K4(m.fen())];
   if(ba&&bm){const g=cap(top(ba))-cap(top(bm));if(g<150)e('v fehler kostet ihn nur',g,v.z,von)}else if(von=='v')e('v nicht in book.json (npm run precompute)',v.z);else if(v.d<150)e('v fehler d',v.d,v.z,von)}};
 for(const L of LESSONS){if(only.length&&!only.includes(L.id))continue;const e=(...a)=>{bad++;console.log('FEHLER',L.id,...a)},hint=(...a)=>{warn++;console.log('Hinweis',L.id,...a)};
  teile(L).forEach((P,k)=>{const c=new Chess();P.nodes.forEach((x,ply)=>{const fen=c.fen(),user=c.turn()==L.side;
   if(ply>=P.at||!k){for(const v of vVon(x))pruef(L,fen,x,v,user,e,'v');const key=schluessel(L.id,k,ply),j=VJ?.k?.[key];frei.delete(key);
    if(j){if(j.f!=fp(fen))hint('varianten.json veraltet',key,'(tools/varianten.py neu laufen lassen)');else for(const v of j.v){pruef(L,fen,x,v,user,e,key);
     if(v.art=='falle'&&!(v.d<=-150)||v.art=='fehler'&&!(v.d>=150)||v.art=='linie'&&!(v.d>=-60))e('varianten.json d passt nicht zur Art',key,v.art,v.d)}}}
   try{c.move(M(x))}catch{}})})}
 if(!only.length)for(const k of frei){warn++;console.log('Hinweis varianten.json ohne Lektion',k)}}
// Nur lesen, niemals im Gate rechnen. Schwächere Verteidigungen stehen im PW-Bericht,
// damit sie nicht als zusätzliche Hinweise des Gates erscheinen.
try{
 const data=JSON.parse(fs.readFileSync(process.env.WF||'wider-wert.json','utf8'));
 const report=inspect(collect(LESSONS.filter(L=>!only.length||only.includes(L.id))),data);
 for(const error of report.errors){bad++;console.log('FEHLER',error)}
}catch(error){bad++;console.log('FEHLER Widerlegungen',error.message)}
// Isolierte Lektionsfixtures (LF) brauchen keine fachfremden Produktionsdateien.
if(!process.env.LF)try{
 const values=JSON.parse(fs.readFileSync('kontrast-wert.json','utf8'));
 for(const [file,exam] of [['kontrast.json',false],['pruef.json',true]]){
  const data=JSON.parse(fs.readFileSync(file,'utf8'));
  for(const error of inspectPairs(data,values,{exam})){bad++;console.log('FEHLER',file,error)}
 }
}catch(error){bad++;console.log('FEHLER Kontrastbelege',error.message)}
// Fassung in den Einstellungen (FASSUNG in app.js) = Cache-Name C in sw.js, sonst zeigt die App eine falsche Fassung
if(!process.env.LF){const a=fs.readFileSync('app.js','utf8').match(/const FASSUNG='([^']+)'/)?.[1],c=fs.readFileSync('sw.js','utf8').match(/const C='([^']+)'/)?.[1];
 if(!a||a!=c){bad++;console.log('FEHLER Fassung: app.js',a,'sw.js',c,'(FASSUNG in app.js wie C in sw.js setzen)')}}
// ZG.10 Kein Text ohne Brett, nur Hinweis: neue Coach-Texte, die ein Feld, einen Zug oder eine bestimmte Figur nennen und auf dem
// Brett nichts zeigen. Bekannte Fälle stehen in tools/zeigen-ohne.json (neu schreiben: node tools/zeigen-abdeckung.mjs --ohne --schreiben).
if(!process.env.LF&&!only.length)try{const Z=await import('./zeigen-abdeckung.mjs'),N=Z.neu(Z.ohne(await Z.texte()),JSON.parse(fs.readFileSync(Z.OHNE_DATEI,'utf8')));
 warn+=N.length;for(const x of N.slice(0,10))console.log('Hinweis Text ohne Brett:',x.form,x.quelle,'–',x.text);if(N.length>10)console.log('Hinweis Text ohne Brett: …',N.length-10,'weitere')}
catch(error){warn++;console.log('Hinweis Text ohne Brett nicht geprüft:',error.message)}
console.log(bad?bad+' Fehler':'alles in Ordnung',warn?'('+warn+' Hinweise)':'',ids.size,'Lektionen');process.exit(bad?1:0)
