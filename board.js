// Brett: Tippen oder Ziehen, Pfeile, Markierungen, Umwandlung.
import {Chess} from './chess.js';
const NS='http://www.w3.org/2000/svg',NAMES={p:'Bauer',n:'Springer',b:'Läufer',r:'Turm',q:'Dame',k:'König'};
export class Board{
 constructor(el){this.el=el;this.side='w';this.pcs={};this.game=new Chess();this.can=null;this.marks={};this.sel=null;
  el.addEventListener('pointerdown',e=>this.down(e));el.addEventListener('pointermove',e=>this.move(e));el.addEventListener('pointerup',e=>this.up(e));el.addEventListener('pointercancel',()=>this.drop());
  this.live=document.createElement('div');this.live.className='vh';this.live.setAttribute('aria-live','assertive');el.after(this.live);
  el.addEventListener('keydown',e=>this.key(e));el.addEventListener('focus',()=>{this.kb=el.matches(':focus-visible');if(this.kb){this.cur??=this.side=='w'?'e2':'e7';this.say(this.where(this.cur))}this.draw()});el.addEventListener('blur',()=>{this.kb=false;this.draw()});}
 say(t){this.live.textContent='';setTimeout(()=>this.live.textContent=t,30)}
 where(s){const p=this.game.get(s);return s+', '+(p?(p.color=='w'?'weiß':'schwarz')+' '+NAMES[p.type]:'leer')+(this.sel==s?', ausgewählt':'')}
 key(e){const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!d&&!/^(Enter| |Escape)$/.test(e.key))return;e.preventDefault();if(this.vf){this.halt();if(!this.can)return}this.kb=true;this.cur??=this.side=='w'?'e2':'e7';const s=this.cur;
  if(d){const[x,y]=this.xy(s),X=Math.max(0,Math.min(7,x+d[0])),Y=Math.max(0,Math.min(7,y+d[1]));this.cur=this.side=='w'?String.fromCharCode(97+X)+(8-Y):String.fromCharCode(104-X)+(Y+1);this.draw();return this.say(this.where(this.cur))}
  if(e.key=='Escape'){this.sel=null;this.draw();return this.say('Auswahl aufgehoben')}
  if(!this.can)return this.say('Du bist gerade nicht am Zug.');
  if(this.sel&&s!=this.sel&&this.legal(this.sel,s)){const a=this.sel;this.say(`${a} nach ${s}`);return this.try(a,s)}
  this.sel=this.sel==s?null:this.mine(s)?s:null;this.draw();this.say(this.sel?this.where(s)+`, ${this.game.moves({square:s}).length} Züge möglich`:'Keine Auswahl')}
 xy(s){const f=s.charCodeAt(0)-97,r=8-s[1];return this.side=='w'?[f,r]:[7-f,7-r]}
 at(e){const b=this.el.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)/b.width*8),y=Math.floor((e.clientY-b.top)/b.height*8);if(x<0||y<0||x>7||y>7)return null;return this.side=='w'?String.fromCharCode(97+x)+(8-y):String.fromCharCode(104-x)+(y+1)}
 put(d,s){const[x,y]=this.xy(s);d.style.transform=`translate(${x*100}%,${y*100}%)`}
 set(fen,{side=this.side,last=null}={}){
  if(side!=this.side){this.side=side;this.el.querySelectorAll('.co').forEach(n=>n.remove());this.coords=0;this.el.classList.add('nt');requestAnimationFrame(()=>requestAnimationFrame(()=>this.el.classList.remove('nt')))}
  const g=new Chess(fen);if(this.vf&&g.fen()!=this.game.fen())this.halt();
  this.game=g;this.el.setAttribute('aria-label',`Schachbrett, ${this.game.turn()=='w'?'Weiß':'Schwarz'} am Zug`);this.sel=null;
  this.last=last;this.pf=[];this.bd=null;this.hints=[];this.bads=[];if(!this.vf)this.bild()}
 // zeichnet den echten Stand oder, während einer Vorführung, deren Bild
 bild(){const v=this.vf;this.stell(v?new Chess(v.fen):this.game,v?v.last:this.last);this.pfeile(v?v.pfeile||[]:this.pf);this.zeichen(v?null:this.bd);this.draw()}
 stell(g,last){const want={};
  for(const row of g.board())for(const p of row)if(p)want[p.square]=p.color+p.type.toUpperCase();
  const old=this.pcs,neu={};
  for(const s in want)if(old[s]?.t==want[s]){neu[s]=old[s];delete old[s];delete want[s]}
  for(const s in want){let k=(last&&last.to==s&&old[last.from]?.t==want[s])?last.from:Object.keys(old).find(q=>old[q].t==want[s]);
   if(k){neu[s]=old[k];delete old[k]}else{const d=document.createElement('div');d.className='pc';d.setAttribute('aria-hidden','true');d.style.backgroundImage=`url(pieces/${want[s]}.svg)`;this.el.append(d);neu[s]={t:want[s],d}}}
  for(const s in old)old[s].d.remove();this.pcs=neu;for(const s in neu)this.put(neu[s].d,s);
  if(!this.coords){this.coords=1;for(let i=0;i<8;i++){const f=this.side=='w'?i:7-i;this.co(String.fromCharCode(97+f)+(this.side=='w'?1:8),String.fromCharCode(97+f),'f');this.co((this.side=='w'?'a':'h')+(f+1),f+1,'')}}}
 co(s,t,c){const d=document.createElement('div');d.className='co '+c;d.setAttribute('aria-hidden','true');d.textContent=t;this.el.prepend(d);this.put(d,s)}
 mark(s,c){const d=document.createElement('div');d.className='mk '+c;d.setAttribute('aria-hidden','true');this.el.prepend(d);this.put(d,s)}
 draw(){this.el.querySelectorAll('.mk').forEach(n=>n.remove());const v=this.vf;
  if(v){for(const s of v.felder||[])this.mark(s,'zf');for(const s of v.figuren||[])this.mark(s,'zp');for(const s of v.letzt||[])this.mark(s,'last');if(v.last){this.mark(v.last.from,'last');this.mark(v.last.to,'last')}return}
  if(this.kb&&this.cur)this.mark(this.cur,'cur');
  if(this.sel)for(const m of this.game.moves({square:this.sel,verbose:true}))this.mark(m.to,m.captured?'cap':'dot');
  for(const s of this.hints||[])this.mark(s,'hint');for(const s of this.bads||[])this.mark(s,'bad');if(this.sel)this.mark(this.sel,'sel');
  if(this.game.isCheck()){const k=this.game.findPiece({type:'k',color:this.game.turn()})[0];this.mark(k,'check')}
  if(this.last){this.mark(this.last.from,'last');this.mark(this.last.to,'last')}}
 hint(sq){this.hints=[].concat(sq);if(this.vf&&this.hints.length)this.halt();this.draw()}
 flag(sq){this.bads=[].concat(sq);this.draw();this.say(`Falscher Zug, ${sq} ist rot markiert`)}
 arrows(list){this.pf=list;if(this.vf&&list.length)this.halt();if(!this.vf)this.pfeile(list)}
 pfeile(list){this.el.querySelector('svg')?.remove();if(!list.length)return;const v=document.createElementNS(NS,'svg');v.setAttribute('aria-hidden','true');v.setAttribute('viewBox','0 0 8 8');
  for(const[a,b,c='#15781b']of list){const[x,y]=this.xy(a),[X,Y]=this.xy(b),l=Math.hypot(X-x,Y-y),ux=(X-x)/l,uy=(Y-y)/l,ex=X+.5-ux*.12,ey=Y+.5-uy*.12,bx=ex-ux*.42,by=ey-uy*.42;
   const p=document.createElementNS(NS,'path');p.setAttribute('d',`M${x+.5+ux*.3-uy*.09} ${y+.5+uy*.3+ux*.09}L${bx-uy*.09} ${by+ux*.09}L${bx-uy*.25} ${by+ux*.25}L${ex} ${ey}L${bx+uy*.25} ${by-ux*.25}L${bx+uy*.09} ${by-ux*.09}L${x+.5+ux*.3+uy*.09} ${y+.5+uy*.3-ux*.09}Z`);p.setAttribute('fill',c);p.setAttribute('opacity','.85');v.append(p)}
  this.el.append(v)}
 // Zeichen am Zielfeld wie „!!“ oder „?“; ohne Angabe: entfernen
 badge(s,t,c){this.bd=t?[s,t,c]:null;if(this.vf&&t)this.halt();if(!this.vf)this.zeichen(this.bd)}
 zeichen(b){this.el.querySelector('.bdg')?.remove();if(!b)return;const[s,t,c]=b,d=document.createElement('div');d.className='bdg '+c;d.setAttribute('aria-hidden','true');d.dataset.t=t;this.el.append(d);this.put(d,s)}
 // ZG.2 Vorführung: b = {fen, last, felder, figuren, letzt, pfeile:[[von,nach,farbe]], variante} zeigen, null beendet sie und zeigt wieder den echten Stand.
 // Solange sie läuft, ist das Brett für Eingaben gesperrt. Sie endet (onstop) durch Antippen, eine Taste, einen neuen Stand (set mit anderer
 // Stellung), einen erwarteten Zug (can) und eigene Zeichen der Übung (nicht leere arrows, badge, hint) – die Übung hat dann das Brett.
 zeig(b){this.vf=b||null;this.el.classList.toggle('vf',!!b);this.el.classList.toggle('zv',!!b?.variante);this.bild()}
 halt(){this.onstop?.();if(this.vf)this.zeig(null)}
 // ZG.10: ein Bild nur mit Marken in der echten Stellung (kein Zug) sperrt nicht – wer einen Zug erwartet, sieht ihn weiter erwartet
 get can(){return this.vf&&!this.offen()?null:this._can}
 offen(){const v=this.vf,l=f=>f.split(' ').slice(0,3).join(' ');return!!v&&v.zug==null&&l(v.fen)==l(this.game.fen())}
 // ZG.3: wird ein Zug erwartet, endet eine laufende Vorführung (das Brett ist dann nie gesperrt, Zeitmessungen zählen sie nicht)
 set can(v){this._can=v;if(v&&this.vf)this.halt();if(v)this.onwarte?.()}
 mine(s){const p=s&&this.game.get(s);return this.can&&p&&p.color==this.game.turn()&&p.color==this.can}
 // ZG-Befund: steht ein Zug aus, beendet der erste Tipp (oder die erste Taste) die Vorführung und gilt zugleich als Eingabe (Figur wählen, ziehen)
 down(e){this.kb=false;if(this.vf){this.halt();if(!this.can){e.preventDefault();return}}const s=this.at(e);if(!s||!this.can)return;e.preventDefault();
  if(this.sel&&s!=this.sel&&this.legal(this.sel,s))return this.try(this.sel,s);
  if(this.mine(s)){this.was=this.sel==s;this.sel=s;this.drag={s,x:e.clientX,y:e.clientY,d:this.pcs[s].d};try{this.el.setPointerCapture(e.pointerId)}catch{}}else this.sel=null;this.draw()}
 move(e){const g=this.drag;if(!g||(!g.on&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<6))return;g.on=1;g.d.classList.add('drag');const b=this.el.getBoundingClientRect(),q=b.width/8;g.d.style.transform=`translate(${e.clientX-b.left-q/2}px,${e.clientY-b.top-q*.75}px) scale(1.25)`}
 drop(){const g=this.drag;this.drag=null;if(g){g.d.classList.remove('drag');this.put(g.d,g.s)}}
 up(e){const g=this.drag;if(!g)return;const s=this.at(e);this.drop();if(!g.on){if(this.was){this.sel=null;this.draw()}return}if(s&&s!=g.s&&this.legal(g.s,s))this.try(g.s,s)}
 legal(a,b){return this.game.moves({square:a,verbose:true}).find(m=>m.to==b)}
 async try(a,b){let promotion;if(this.legal(a,b).promotion){promotion=await this.promo();if(!promotion)return this.el.focus({preventScroll:true})}this.sel=null;const g=new Chess(this.game.fen()),m=g.move({from:a,to:b,promotion});this.set(g.fen(),{last:m});this.can=null;tick();this.onmove?.(m)}
 promo(){return new Promise(r=>{const d=document.createElement('dialog');d.id='promo';d.setAttribute('aria-labelledby','promo-title');const sh=document.createElement('div'),h=document.createElement('p'),row=document.createElement('div'),x=document.createElement('button');sh.className='sheet';row.className='pcs';h.id='promo-title';h.textContent='Umwandeln in';x.className='cancel';x.textContent='Abbrechen';
  const end=v=>{d.close();d.remove();r(v)};
  for(const p of 'QRBN'){const b=document.createElement('button');b.style.backgroundImage=`url(pieces/${this.game.turn()+p}.svg)`;b.ariaLabel={Q:'Dame',R:'Turm',B:'Läufer',N:'Springer'}[p];b.onclick=()=>end(p.toLowerCase());row.append(b)}
  x.onclick=()=>end(null);d.addEventListener('cancel',e=>{e.preventDefault();end(null)});d.onclick=e=>{if(e.target==d)end(null)};sh.append(h,row,x);d.append(sh);document.body.append(d);d.showModal();row.firstChild.focus()})}
}
export const opt={tick:true};
let ac;export function tick(){if(!opt.tick)return;try{ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(110,t+.05);g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.09)}catch{}}
