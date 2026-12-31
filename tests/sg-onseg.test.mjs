// SG.2/BE.35: Deckt ein ganzer Clip mehrere Sätze, meldet onseg jeden weiteren Satzanfang anteilig zur Dauer (Länge der Sprechfassung),
// damit „Zeig es mir“ die Bilder des zweiten Satzes nicht erst nach dem Clip zeigt
import {test} from 'node:test';import assert from 'node:assert/strict';
import {satzZeiten} from '../voice.js';import {speak} from '../explain.js';import {saetze} from '../zeigen.js';
const T='Der Springer greift an. Nach 12. Sd6# ist es Matt. Gut so.';
test('satzZeiten: jeder weitere Satzanfang im Clip mit Anteil nach Sprechlänge',()=>{
 const z=satzZeiten(T,0,T.length);assert.deepEqual(z.map(x=>x.pos),saetze(T).slice(1).map(x=>x.von));
 const g=speak(T).length;for(const{pos,anteil}of z)assert.equal(anteil,speak(T.slice(0,pos)).length/g);
 assert.ok(z[0].anteil>0&&z[0].anteil<z[1].anteil&&z[1].anteil<1);
 // nur Sätze innerhalb des Clips, der Anfang des Clips selbst nicht
 assert.deepEqual(satzZeiten(T,0,24),[]);assert.deepEqual(satzZeiten(T,24,T.length).map(x=>x.pos),[51]);assert.deepEqual(satzZeiten(T,5,5),[]);
 // jeder Satzanfang von zeigen.js (danach richtet sich app.js satzSt) ist dabei, auch nach „…“ und Zeilenumbruch
 for(const t of ['Er zögert … Dann schlägt Sxe5 zu.','Erster Absatz\nZweiter Absatz: Le2 hält.','Nach 10…Se7 gewinnt Txe5 die Figur. Gut.']){const a=satzZeiten(t,0,t.length).map(x=>x.pos);
  for(const x of saetze(t).slice(1))assert.ok(a.includes(x.von),`${t}: Satz ab ${x.von} fehlt (${a})`)}});
// Attrappe: ein Clip für den ganzen Text, Dauer 10 s, timeupdate alle 0,5 s
test('pump: ein Clip über drei Sätze meldet die Satzanfänge während des Clips, in Reihenfolge, dann das Ende',async()=>{
 const alt={fetch:globalThis.fetch,Audio:globalThis.Audio,c:URL.createObjectURL,r:URL.revokeObjectURL},log=[];let el;
 globalThis.Audio=class{constructor(){el=this;this.duration=NaN;this.currentTime=0}canPlayType(){return'probably'}
  play(){this.currentTime=0;this.duration=NaN;const lauf=()=>{this.duration=10;this.currentTime+=0.5;log.push(['t',this.currentTime]);this.ontimeupdate?.();
   if(this.currentTime>=10)this.onended?.();else this._t=setTimeout(lauf,0)};this._t=setTimeout(lauf,0);return Promise.resolve()}
  pause(){clearTimeout(this._t);this.onpause?.()}};
 const V=await import('../voice.js?sgonseg');
 globalThis.fetch=async u=>u=='audio/index.json'?{ok:true,json:async()=>({type:'audio/mp4',packs:['p.m4a'],clips:new Proxy({},{has:()=>true,get:()=>[0,0,1]})})}:{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
 URL.createObjectURL=()=>'blob:x';URL.revokeObjectURL=()=>{};
 try{V.opt.on=true;V.opt.onseg=(t,p)=>log.push(['s',p,el.currentTime]);V.talk(T);await V.quiet();
  const s=log.filter(x=>x[0]=='s'),z=satzZeiten(T,0,T.length);
  assert.deepEqual(s.map(x=>x[1]),[0,24,51,T.length]);
  for(const[j,{anteil}]of z.entries()){const zeit=s[j+1][2];assert.ok(zeit>=anteil*10&&zeit<anteil*10+0.5,`Satz ${j+2} bei ${zeit} s, erwartet ab ${anteil*10} s`)}
  assert.ok(s[2][2]<10,'letzter Satzanfang vor dem Clipende');const n=log.length;el.currentTime=3;el.ontimeupdate?.();assert.equal(log.length,n,'ein spätes timeupdate nach dem Clip meldet nichts mehr')}
 finally{V.hush();V.opt.onseg=null;V.opt.on=false;globalThis.fetch=alt.fetch;globalThis.Audio=alt.Audio;URL.createObjectURL=alt.c;URL.revokeObjectURL=alt.r}});
