// Verdichtet die Auswertung aller Partien zu einem Spielprofil. Reine Funktionen.
import {ART} from './muster.js';
const slow=x=>!/bullet/i.test(x.sp);
export function profil(K,F,letzte=100){const g=K.filter(x=>slow(x)&&x.n!=null&&x.v=='standard').slice(0,letzte),ids=new Set(g.map(x=>x.id)),e=F.filter(x=>x.art!='gut'&&ids.has(x.id)),n=g.length;if(!n)return null;
 const zahl=(f,l=e)=>l.filter(f).length,arten=Object.keys(ART).map(k=>({k,n:zahl(x=>x.art==k)})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
 const mitZeit=e.filter(x=>x.dauer!=null),v=g.filter(x=>x.mx>=300),op={};
 for(const x of g){const k=(x.me=='w'?'Weiß: ':'Schwarz: ')+(x.op||'').split(/[:,]/)[0],o=op[k]??={k,n:0,p:0,f:0};o.n++;o.p+=x.win==x.me?1:x.win?0:.5;o.f+=e.filter(y=>y.id==x.id&&y.ph=='auf').length}
 return{n,fehler:e.length,arten,phase:{auf:zahl(x=>x.ph=='auf'),mitte:zahl(x=>x.ph=='mitte'),end:zahl(x=>x.ph=='end')},
  hastig:[mitZeit.filter(x=>x.dauer<=5&&x.rest>=60).length,mitZeit.length],zeitnot:[mitZeit.filter(x=>x.rest<30).length,mitZeit.length],
  verspielt:[v.filter(x=>x.win!=x.me).length,v.length],zeit:[g.filter(x=>x.win&&x.win!=x.me&&x.st=='outoftime').length,g.filter(x=>x.win&&x.win!=x.me).length],
  oeff:Object.values(op).filter(o=>o.n>=5).sort((a,b)=>a.p/a.n-b.p/b.n)}}
// Fehler einer Art je Partie in den letzten n langsamen Partien seit t
export function quote(K,F,art,seit,n=10){const g=K.filter(x=>slow(x)&&x.n!=null&&x.v=='standard'&&x.at>=seit).slice(0,n),s=new Set(g.map(x=>x.id));return{n:g.length,q:g.length?F.filter(x=>s.has(x.id)&&x.art!='gut'&&(!art||x.art==art)).length/g.length:null}}
