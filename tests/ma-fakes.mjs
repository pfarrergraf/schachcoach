// Attrappen für die Tests zu Laut mitdenken (MA.2, MA.3): indexedDB, MediaRecorder, AudioContext, navigator, document.
import assert from 'node:assert/strict';
export const WEBM='audio/webm;codecs=opus',ERWACHSEN={id:'a',name:'Erwachsene',gruppe:null},KIND={id:'z1',name:'Kind',gruppe:'k8'};
export const warte=()=>new Promise(r=>setTimeout(r,5)),bis=async f=>{for(let i=0;i<200&&!f();i++)await warte();assert.ok(f(),'Bedingung erreicht')};

// IndexedDB: Daten liegen sofort nach put in der Map (wie nach einem Absturz lesbar), complete nach den Anfragen
export function fakeIdb(){const dbs=new Map(),key=(kp,v)=>JSON.stringify(Array.isArray(kp)?kp.map(k=>v[k]):v[kp]);
 const anfrage=f=>{const r={};queueMicrotask(()=>{r.result=f();r.onsuccess?.({target:r})});return r};
 const mkDb=()=>{const stores=new Map();return{stores,close(){},objectStoreNames:{contains:n=>stores.has(n)},
  createObjectStore(n,{keyPath}){const s={keyPath,data:new Map(),idx:{}};stores.set(n,s);return{createIndex(i,kp){s.idx[i]=kp}}},
  transaction(names,mode){const t={};setTimeout(()=>t.oncomplete?.(),1);
   t.objectStore=n=>{assert.ok(names.includes(n),'Store in der Transaktion: '+n);const s=stores.get(n),schreib=()=>assert.equal(mode,'readwrite');
    const im=(i,v)=>[...s.data.entries()].filter(([,x])=>x[s.idx[i]]===v);
    return{put(v){schreib();const k=key(s.keyPath,v);s.data.set(k,structuredClone(v));return anfrage(()=>k)},
     get:k=>anfrage(()=>structuredClone(s.data.get(JSON.stringify(k)))),getAll:()=>anfrage(()=>[...s.data.values()].map(x=>structuredClone(x))),
     delete(k){schreib();return anfrage(()=>s.data.delete(typeof k=='string'&&k.startsWith('[')?k:JSON.stringify(k)))},
     index:i=>({getAll:v=>anfrage(()=>im(i,v).map(([,x])=>structuredClone(x))),getAllKeys:v=>anfrage(()=>im(i,v).map(([k])=>k))})}};return t}}};
 return{dbs,open(name){const r={};setTimeout(()=>{let d=dbs.get(name);const neu=!d;if(neu)dbs.set(name,d=mkDb());r.result=d;if(neu)r.onupgradeneeded?.();r.onsuccess?.()});return r}}}

export class FakeRec{static mimes=new Set([WEBM]);static alle=[];
 static isTypeSupported(m){return FakeRec.mimes.has(m)}
 constructor(stream,opt){this.stream=stream;this.opt=opt;this.mimeType=opt.mimeType||'audio/webm';this.state='inactive';this.k=0;this.log=[];FakeRec.alle.push(this)}
 start(ts){this.ts=ts;this.state='recording';this.log.push('start')}pause(){this.state='paused';this.log.push('pause')}resume(){this.state='recording';this.log.push('resume')}
 gib(n=4){const b=Uint8Array.from({length:n},()=>++this.k&255);this.ondataavailable?.({data:new Blob([b])})}
 requestData(){this.log.push('requestData');this.gib()}
 stop(){this.state='inactive';this.log.push('stop');this.gib();setTimeout(()=>this.onstop?.(),0)}}
export class FakeAC{static alle=[];static klemmt=false;constructor(){this.quellen=[];this.log=[];this.state='suspended';FakeAC.alle.push(this)}
 createMediaStreamDestination(){return this.ziel={stream:{ziel:true},channelCount:2}}
 createMediaStreamSource(s){const k={s,connect:d=>{assert.equal(d,this.ziel);this.quellen.push(s)},disconnect:()=>this.log.push('disconnect')};return k}
 async resume(){this.log.push('resume');if(!FakeAC.klemmt)this.state='running'}close(){this.log.push('close');this.state='closed'}}
export function geraet({verweigern=false,wake=true}={}){const g={aufrufe:[],streams:[],locks:[],frei:0};
 g.nav={mediaDevices:{getUserMedia:async c=>{g.aufrufe.push(c);if(verweigern)throw Object.assign(new Error('nein'),{name:'NotAllowedError'});
  const t={stopped:false,stop(){this.stopped=true}},s={t,getAudioTracks:()=>[t],getTracks:()=>[t]};g.streams.push(s);return s}}};
 if(wake)g.nav.wakeLock={request:async a=>{g.locks.push(a);return{release:()=>{g.frei++}}}};return g}
// document und Elemente: nur was das Modul braucht
export function fakeDoc(){const L={};const el=tag=>({tagName:tag,children:[],attrs:{},dataset:{},hidden:false,disabled:false,textContent:'',className:'',
 setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]},append(...c){for(const x of c){x.parent=this;this.children.push(x)}},
 remove(){const p=this.parent;if(p)p.children.splice(p.children.indexOf(this),1);this.parent=null},
 classList:{set:new Set,toggle(c,an){an?this.set.add(c):this.set.delete(c)},contains(c){return this.set.has(c)}}});
 const d={visibilityState:'visible',createElement:t=>{const e=el(t);e.classList={set:new Set,toggle(c,an){an?this.set.add(c):this.set.delete(c)},contains(c){return this.set.has(c)}};return e},
  addEventListener(t,f){(L[t]??=[]).push(f)},removeEventListener(t,f){L[t]=(L[t]||[]).filter(x=>x!==f)},feuer(t){for(const f of L[t]||[])f()},L};
 d.body=d.createElement('body');return d}
export const finde=(e,cls)=>e.className.split(' ').includes(cls)?e:e.children.map(c=>finde(c,cls)).find(Boolean);
export const text=e=>e.textContent+e.children.map(text).join('');
