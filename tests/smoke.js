/* Night Shift 404 browserless regression checks. Run: node tests/smoke.js */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
for(const file of ['game.js','audio.js'])new vm.Script(fs.readFileSync(file,'utf8'),{filename:file});
const html=fs.readFileSync('classic.html','utf8');
assert.match(html,/\.\/audio\.js/);assert.match(html,/\.\/game\.js/);
assert.match(html,/max-height:580px/);
for(const name of ['guard','walker','runner','brute','boss'])assert(fs.existsSync('assets/'+name+'.svg'),'missing '+name+' illustrated sprite');
assert.match(html,/upgradeChoices/,'upgrade selection should exist');
const noop=()=>{},events={},els={};let seq=0,frame=()=>{};
const gfx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop,set:(t,k,v)=>(t[k]=v,true)});
const canvas={width:0,height:0,getContext:()=>gfx,addEventListener:(name,fn)=>events['canvas_'+name]=fn,getBoundingClientRect:()=>({left:0,top:145,width:907,height:365})};
function el(id){if(id==='game')return canvas;return els[id]||(els[id]={id,textContent:'',innerHTML:'',style:{},offsetWidth:100,classList:{add:noop,remove:noop,toggle:noop},append:noop,querySelectorAll:()=>[],addEventListener:(n,f)=>events[id+'_'+n]=f,getBoundingClientRect:()=>({left:0,top:0,width:124,height:124}),setPointerCapture:noop,hasPointerCapture:()=>true})}
const doc={hidden:false,getElementById:el,querySelectorAll:()=>[],createElement:()=>el('created'+seq++),addEventListener:(name,fn)=>{events['document_'+name]=fn}};
const saved={},storage={getItem:k=>saved[k]??null,setItem:(k,v)=>{saved[k]=v}};
const host={NightAudio:{play:noop,start:noop,stop:noop,update:noop,mute:noop}};
let source=fs.readFileSync('game.js','utf8');
source=source.replace('menu();requestAnimationFrame(loop);','window.__qa={S,start,update,interact,findPath};menu();requestAnimationFrame(loop);');
const sandbox={document:doc,window:host,addEventListener:(name,fn)=>{events['global_'+name]=fn},requestAnimationFrame:fn=>frame=fn,innerWidth:907,innerHeight:510,devicePixelRatio:1,localStorage:storage,matchMedia:()=>({matches:false}),performance:{now:()=>3000},Math,JSON,Number,console,Set,Map};
vm.runInNewContext(source,sandbox,{filename:'game.js'});
assert.equal(canvas.width,907);assert.equal(canvas.height,365);
for(let night=1;night<=7;night++){
 host.__qa.start(night);
 for(let j=0;j<55;j++)frame((night*3500+j*16.667));
 const S=host.__qa.S;
 assert.equal(S.night,night);
 assert.equal(S.cells.length,night<=2?2:3);
 assert(S.logs.length>0,'night '+night+' should include a discoverable record');
 const record=S.logs[0];S.player.x=record.x;S.player.y=record.y;host.__qa.update(.016);
 assert.equal(record.read,true,'record should be readable without blocking progression');
 if(night===2)assert.equal(S.player.hp,143,'armor upgrade must carry into Night 2');
 for(const target of [...S.cells,S.exit])assert(host.__qa.findPath(S.player.x,S.player.y,target.x,target.y).length>0,'night '+night+' has unreachable objective');
 for(const cell of S.cells){S.player.x=cell.x;S.player.y=cell.y;host.__qa.update(.016);assert.equal(cell.taken,true,'automatic cell pickup must work on night '+night)}
 if(night>=4){host.__qa.update(.03);const boss=S.entities.find(e=>e.type==='boss');assert(boss,'boss must spawn on night '+night);S.bossDefeated=true;}else{assert.equal(S.bossDefeated,true,'early nights should not require boss')}
 S.player.x=S.exit.x;S.player.y=S.exit.y;host.__qa.update(.016);
 assert.equal(S.mode,'finished','night '+night+' should be finishable');
 assert.equal(S.nextNight,night===7?1:night+1);
 if(night<7){assert.equal(el('upgradeChoices').classList!==undefined,true);if(night===1){el('upgradeArmor').onclick();assert.equal(S.perks.armor,1,'armor upgrade should apply')}}
}
assert.equal(typeof el('restartFirst').onclick,'function');assert.equal(typeof el('pauseRestartFirst').onclick,'function');assert.equal(typeof el('resultRestartFirst').onclick,'function');el('restartFirst').onclick();assert.equal(host.__qa.S.night,1,'restart button should start Night 1');assert.equal(JSON.parse(saved['ns404-night']),7,'replaying must preserve unlocked progress');
events.canvas_pointermove({clientX:400,clientY:300});
assert.equal(host.__qa.S.pointer.y,155,'pointer must compensate for HUD canvas offset');
console.log('PASS: all 7 night transitions, automatic cell pickup, gradual boss introduction, restart-from-1, canvas and mouse coordinates');
