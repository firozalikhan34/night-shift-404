/* Outbreak Survival vertical-slice regression checks. Run: node tests/outbreak-smoke.js */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('outbreak.js','utf8'),html=fs.readFileSync('index.html','utf8');
new vm.Script(src);assert.match(html,/outbreak\.js/);
const noop=()=>{},listeners={},els={};let frame=()=>{};
const grad=()=>({addColorStop:noop});const gfx=new Proxy({createRadialGradient:grad,createLinearGradient:grad,setTransform:noop},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
const canvas={width:0,height:0,getContext:()=>gfx,addEventListener:(e,fn)=>listeners['canvas_'+e]=fn,getBoundingClientRect:()=>({left:0,top:92,width:907,height:510})};
function el(id){if(id==='game')return canvas;return els[id]||(els[id]={id,textContent:'',style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:(n,f)=>listeners[id+'_'+n]=f,getBoundingClientRect:()=>({left:25,top:400,width:120,height:120}),setPointerCapture:noop})}
const doc={getElementById:el,hidden:false,addEventListener:(n,fn)=>listeners['doc_'+n]=fn};
const win={devicePixelRatio:1,NightAudio:{play:noop,start:noop,stop:noop,update:noop},location:{href:''},addEventListener:(n,fn)=>listeners['win_'+n]=fn};
const sandbox={document:doc,window:win,requestAnimationFrame:fn=>frame=fn,Math,console,Image:undefined};
vm.runInNewContext(src,sandbox,{filename:'outbreak.js'});
assert.equal(win.__outbreakReady,true);
const q=win.__outbreakQA,S=q.state;
assert.equal(S.mode,'menu');
el('start').onclick();assert.equal(S.mode,'playing');assert.equal(S.zombies.length,3);
for(let n=0;n<20;n++)frame(n*16.67);
assert.equal(S.stage,0);
assert.equal(q.door.open,false);
const waypoint=q.pathStep({x:610,y:300},{x:180,y:470},16);assert(Number.isFinite(waypoint.x)&&Number.isFinite(waypoint.y),'route planning must return valid coordinates');
assert.equal(S.player.hp,100);
// Shooting: position player beside one zombie, allow reload and cooldown to pass
const z=S.zombies[0];S.player.x=z.x-65;S.player.y=z.y;S.aimPoint={x:z.x,y:z.y};
q.shoot();assert.equal(S.player.ammo,11);
assert.equal(S.bullets.length,1);
for(let j=0;j<8;j++)q.update(.04);
assert(z.hp<z.max,'shooting should damage enemy');
S.zombies=[];S.kills=3;
S.player.x=q.key.x;S.player.y=q.key.y;q.update(.016);assert.equal(q.key.taken,true,'keycard auto pickup');
S.player.x=q.door.x-55;S.player.y=q.door.y;q.interact();
assert.equal(q.door.open,true);assert.equal(S.zombies.length,3,'second encounter should start after unlocking');
S.zombies=[];S.player.x=1460;S.player.y=470;q.update(.016);assert.equal(S.mode,'finished','extraction should complete mission');
el('again').onclick();assert.equal(S.mode,'playing');assert.equal(S.kills,0);
el('pause').onclick();assert.equal(S.mode,'paused');el('resume').onclick();assert.equal(S.mode,'playing');
q.finish(false);assert.equal(S.mode,'finished');el('resultMenu').onclick();assert.equal(S.mode,'menu');
el('barricade').onclick();assert.equal(win.location.href,'./barricade.html');
console.log('PASS: load, canvas, shoot & hit, keycard, door, second wave, exit, pause, restart, navigation');
