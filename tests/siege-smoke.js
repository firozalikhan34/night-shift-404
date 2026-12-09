/* Original Last Barricade regression tests — run node tests/siege-smoke.js */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('siege.js','utf8'),html=fs.readFileSync('barricade.html','utf8');
new vm.Script(source,{filename:'siege.js'});
assert.match(html,/\.\/siege\.js/);assert.match(html,/data-upgrade="damage"/);assert.match(html,/CLASSIC LAB MODE/);
const calls=[],no=()=>{},listeners={};
const gradient=()=>({addColorStop:no});
const graphics=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,setTransform:no,beginPath:no,moveTo:no,lineTo:no,closePath:no,ellipse:no,arc:no,fill:no,stroke:no,fillRect:no,strokeRect:no,save:no,restore:no,translate:no,rotate:no},{get:(o,k)=>o[k]??no,set:(o,k,v)=>(o[k]=v,true)});
const canvas={width:0,height:0,getContext:()=>graphics,getBoundingClientRect:()=>({left:0,top:68,width:907,height:442}),addEventListener:(n,f)=>listeners['canvas_'+n]=f};
const elements={game:canvas};
function el(id){return elements[id]??(elements[id]={id,textContent:'',innerHTML:'',style:{},dataset:{},classList:{add:no,remove:no,toggle:no},addEventListener:(n,f)=>listeners[id+'_'+n]=f,getBoundingClientRect:()=>({left:0,top:0,width:907,height:442})})}
const upgrades=['damage','rate','repair'].map(k=>{const e=el('upgrade'+k);e.dataset.upgrade=k;return e});
const doc={getElementById:el,querySelectorAll:q=>q==='[data-upgrade]'?upgrades:[],addEventListener:(n,f)=>listeners['doc_'+n]=f,hidden:false};
const data={},storage={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};
const win={devicePixelRatio:1,addEventListener:(n,f)=>listeners['win_'+n]=f,NightAudio:{play:no,start:no,stop:no,mute:no,update:no},location:{href:''}};
let raf=no;const ctx={document:doc,window:win,localStorage:storage,requestAnimationFrame:f=>raf=f,Math,console};vm.runInNewContext(source,ctx,{filename:'siege.js'});
const q=win.__siegeQA,S=q.S;
assert(canvas.width===907&&canvas.height===442,'Canvas should fit iframe');
assert.equal(S.mode,'menu');
assert.equal(win.__nightShiftLoaded,true,'the gameplay startup ready signal must be set');
el('playBtn').onclick();
assert.equal(S.mode,'playing');assert.equal(S.wave,1);
assert.equal(S.spawnLeft,6);
for(let i=0;i<210;i++)raf(i*16.67);
assert(S.active.length>0,'zombie wave should spawn');
const target=S.active[0];target.hp=1;S.shotClock=0;
q.shoot();assert(S.kills>=1,'firing must defeat enemy');
assert(S.coins>0,'kills must grant credits');
S.active=[];S.spawnLeft=0;q.update(1);assert.equal(S.mode,'upgrade','completed wave should offer upgrades');
const power=S.damage;upgrades[0].onclick();assert(S.damage>power,'upgrade increases damage');assert.equal(S.mode,'playing');assert.equal(S.wave,2);
for(let wave=2;wave<=5;wave++){S.active=[];S.spawnLeft=0;q.waveClear();if(wave<5){assert.equal(S.mode,'upgrade');upgrades[2].onclick();assert.equal(S.wave,wave+1)}}
assert.equal(S.mode,'finished','completing all 5 waves should finish the game');
assert(data['ns404-siege-best'],'best score should persist');
el('againBtn').onclick();assert.equal(S.wave,1);assert.equal(S.mode,'playing');
q.finish(false);assert.equal(S.mode,'finished');
el('endMenuBtn').onclick();assert.equal(S.mode,'menu');
listeners['canvas_pointerdown']({clientX:400,clientY:240}); // ignores input while menu
console.log('PASS: siege initializes, 5 waves, aiming/shooting, credit drops, upgrades, victory/defeat and restart');
