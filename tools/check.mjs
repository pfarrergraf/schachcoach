// Prüft Lektionen gegen book.json: Legalität, Seite, Qualität jedes Lernzugs.   node tools/check.mjs [id...]
// Harte Fehler (Exit 1): doppelte Kennung, Seite, illegal, SAN, fehlt in book.json, falsche Widerlegung.
// Nur Hinweis: SCHWACH/ok schwach bis 150 cp, ok-Zug mit klarem Vorteil (ab +2,5), oder an Zügen mit gambit:true.
// w-Zug (gezeigte Widerlegung) muss mindestens 25 cp schlechter sein als der Bestzug.
// Ab ±4 Bauern zählt der Unterschied nur zu 30 % (W): zwischen +5,5 und +8,6 liegt kein Lernunterschied, und das große Netz (Tiefe 20) bewertet Gewinnstellungen höher als das kleine.
import {Chess} from '../chess.js'; const {LESSONS}=await import(process.env.LF||'../lessons.js'); import fs from 'fs';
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
console.log(bad?bad+' Fehler':'alles in Ordnung',warn?'('+warn+' Hinweise)':'',ids.size,'Lektionen');process.exit(bad?1:0)
