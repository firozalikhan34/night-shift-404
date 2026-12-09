'use strict';
/* Night Shift 404 / Outbreak Survival — a self-contained original top-down combat vertical slice */
(()=> {
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const WORLD={w:1640,h:940},door={x:800,y:470,open:false},exit={x:1460,y:470},generator={x:1400,y:265,active:false},key={x:630,y:245,taken:false};
const obstacles=[
{x:265,y:188,w:230,h:42,type:'locker'},{x:250,y:705,w:255,h:45,type:'locker'},
{x:415,y:365,w:132,h:60,type:'table'},{x:495,y:584,w:130,h:55,type:'table'},
{x:1060,y:195,w:222,h:44,type:'locker'},{x:1100,y:715,w:230,h:44,type:'locker'},
{x:1210,y:350,w:112,h:59,type:'table'},{x:1000,y:550,w:100,h:60,type:'table'}];
const stageWalls=[{x:0,y:0,w:1640,h:56},{x:0,y:884,w:1640,h:56},{x:0,y:0,w:56,h:940},{x:1584,y:0,w:56,h:940},{x:774,y:56,w:52,h:341},{x:774,y:543,w:52,h:341}];
const state={mode:'menu',stage:0,player:{x:180,y:470,r:17,hp:100,ammo:12,reserve:60,reload:0,cooldown:0,invuln:0,dash:0,dashCD:0,aim:0,walk:0},zombies:[],bullets:[],effects:[],items:[],kills:0,keys:{},joy:{x:0,y:0},firing:false,aimPoint:null,camera:{x:0,y:0},w:920,h:580,dpr:1,last:0,t:0,messageTime:0,damageTint:0,sound:true,spawnedSecond:false};
const sprite={};if(typeof Image!=='undefined')for(const name of ['guard','walker','runner','brute']){const im=new Image();im.src='./assets/'+name+'.svg';sprite[name]=im}
const panel=id=>{for(const name of ['menu','paused','result'])$(name).classList.toggle('hidden',name!==id)};
function sound(type){if(state.sound&&window.NightAudio)window.NightAudio.play(type)}
function audioState(){if(!window.NightAudio)return;if(state.mode==='playing'&&state.sound)window.NightAudio.start();else window.NightAudio.stop()}
function toast(s,time=2){$('toast').textContent=s;$('toast').classList.add('show');state.messageTime=time}
function fit(){const r=canvas.getBoundingClientRect();state.w=Math.max(1,r.width);state.h=Math.max(1,r.height);state.dpr=Math.min(1.6,window.devicePixelRatio||1);canvas.width=Math.round(state.w*state.dpr);canvas.height=Math.round(state.h*state.dpr);ctx.setTransform(state.dpr,0,0,state.dpr,0,0)}
function walls(){return door.open?stageWalls:stageWalls.concat([{x:774,y:397,w:52,h:146,type:'door'}])}
function blocked(x,y,r=16){for(const rect of [...walls(),...obstacles])if(x+r>rect.x&&x-r<rect.x+rect.w&&y+r>rect.y&&y-r<rect.y+rect.h)return true;return false}
function move(obj,dx,dy,r){if(!blocked(obj.x+dx,obj.y,r))obj.x+=dx;if(!blocked(obj.x,obj.y+dy,r))obj.y+=dy}
// Coarse collision-aware route planning: zombies can round tables and corridors.
function pathStep(from,to,r=16){
 const step=40,cols=Math.ceil(WORLD.w/step),rows=Math.ceil(WORLD.h/step);
 const at=(v,max)=>clamp(Math.floor(v/step),0,max-1);
 const sx=at(from.x,cols),sy=at(from.y,rows),tx=at(to.x,cols),ty=at(to.y,rows);
 const start=sy*cols+sx,end=ty*cols+tx,queue=[start],prev=new Int32Array(cols*rows);
 prev.fill(-1);prev[start]=start;const delta=[[1,0],[-1,0],[0,1],[0,-1]];
 for(let k=0;k<queue.length&&k<cols*rows;k++){
  const id=queue[k];if(id===end)break;
  const x=id%cols,y=(id/cols)|0;
  for(const [dx,dy] of delta){const nx=x+dx,ny=y+dy,nid=ny*cols+nx;
   if(nx<0||ny<0||nx>=cols||ny>=rows||prev[nid]!==-1)continue;
   const cx=nx*step+step/2,cy=ny*step+step/2;
   if(blocked(cx,cy,r))continue;prev[nid]=id;queue.push(nid)
  }
 }
 if(prev[end]===-1)return {x:to.x,y:to.y};
 let id=end;while(prev[id]!==start&&id!==start)id=prev[id];
 return {x:(id%cols)*step+step/2,y:Math.floor(id/cols)*step+step/2}
}
function spawn(x,y,type='walker'){const hp=type==='brute'?95:type==='runner'?45:59;state.zombies.push({x,y,type,r:type==='brute'?22:16,hp,max:hp,speed:type==='runner'?83:type==='brute'?47:60,attack:0,flash:0,stagger:0,walk:rand(0,6),dead:false,pathTimer:0,waypoint:null})}
function reset(){const p=state.player;Object.assign(p,{x:180,y:470,hp:100,ammo:12,reserve:60,reload:0,cooldown:0,invuln:0,dash:0,dashCD:0,aim:0,walk:0});door.open=false;key.taken=false;generator.active=false;state.stage=0;state.spawnedSecond=false;state.kills=0;state.zombies=[];state.bullets=[];state.effects=[];state.items=[{x:355,y:600,type:'ammo',taken:false},{x:1125,y:630,type:'med',taken:false}];state.keys={};state.joy={x:0,y:0};state.firing=false;state.aimPoint=null;state.damageTint=0;state.mode='playing';spawn(465,280);spawn(585,490);spawn(610,660);panel(null);audioState();toast('SECURE THE ENTRANCE • 3 INFECTED',3);hud()}
function getObjective(){if(state.kills<3)return 'Eliminate '+(3-state.kills)+' infected near the entrance';if(!key.taken)return 'Collect the glowing security keycard';if(!door.open)return 'Reach the security door and press E / USE';if(state.zombies.length)return 'Clear the quarantine wing • '+state.zombies.length+' remaining';if(!generator.active)return 'Activate the emergency generator (E / USE)';return 'Reach the blue extraction marker'}
function hud(){$('objective').textContent=getObjective();$('hp').textContent=Math.ceil(state.player.hp);$('ammo').textContent=state.player.ammo+'/'+state.player.reserve;$('kills').textContent=state.kills;$('healthFill').style.width=Math.max(0,state.player.hp)+'%';$('healthFill').style.background=state.player.hp<30?'#f36b76':'#6df5a0'}
function finish(win){if(state.mode!=='playing')return;state.mode='finished';audioState();$('resultTitle').textContent=win?'EVACUATION COMPLETE':'MISSION FAILED';$('resultText').textContent=win?'Blackwell Wing A cleared. '+state.kills+' infected eliminated. Security restored and evacuation successful.':'The infected overran security. Eliminate threats, collect the keycard, unlock the door and escape.';panel('result');sound(win?'win':'fail')}
function near(a,b,r){return dist(a,b)<r}
function interact(){if(state.mode!=='playing')return;const p=state.player;if(state.kills>=3&&!key.taken&&near(p,key,60)){key.taken=true;toast('KEYCARD ACQUIRED • +100',2.3);sound('collect');hud();return}
if(key.taken&&!door.open&&Math.hypot(p.x-door.x,p.y-door.y)<98){door.open=true;state.stage=2;toast('ACCESS GRANTED • QUARANTINE WING',2.7);sound('collect');if(!state.spawnedSecond){state.spawnedSecond=true;spawn(1120,300,'walker');spawn(1300,510,'runner');spawn(1150,690,'brute')}hud();return}
if(door.open&&state.zombies.length===0&&!generator.active&&near(p,generator,85)){generator.active=true;toast('EMERGENCY POWER ONLINE • EXTRACTION UNLOCKED',3);sound('collect');hud();return}
if(door.open&&generator.active&&state.zombies.length===0&&near(p,exit,80)){finish(true);return}
toast('FOLLOW THE OBJECTIVE MARKER',1.3)}
function pickup(){const p=state.player;if(state.kills>=3&&!key.taken&&near(p,key,39))interact();for(const item of state.items)if(!item.taken&&near(p,item,43)){item.taken=true;if(item.type==='ammo'){p.reserve+=30;toast('+30 AMMO')}else{p.hp=Math.min(100,p.hp+35);toast('+35 HP')}sound('collect');hud()}if(door.open&&generator.active&&state.zombies.length===0&&near(p,exit,57))finish(true)}
function dash(){const p=state.player;if(p.dashCD>0||state.mode!=='playing')return;p.dash=.18;p.dashCD=1.7;p.invuln=.26;sound('step')}
function reload(){const p=state.player;if(state.mode!=='playing'||p.reload>0||p.ammo===12||p.reserve<=0)return;p.reload=1;toast('RELOADING...',.8);sound('reload')}
function nearest(){const p=state.player;let best=null,bestD=390;for(const z of state.zombies){const d=dist(z,p);if(d<bestD){bestD=d;best=z}}return best}
function shoot(){if(state.mode!=='playing')return;const p=state.player;if(p.cooldown>0||p.reload>0)return;if(p.ammo<=0){reload();return}
let a=p.aim;if(!state.aimPoint){const z=nearest();if(z)a=Math.atan2(z.y-p.y,z.x-p.x)}
p.aim=a;p.ammo--;p.cooldown=.24;const vx=Math.cos(a),vy=Math.sin(a);state.bullets.push({x:p.x+vx*20,y:p.y+vy*20,vx:vx*880,vy:vy*880,life:.75,angle:a});burst(p.x+vx*29,p.y+vy*29,'#ffe99a',5);sound('shot');hud()}
function burst(x,y,color,n=9){for(let i=0;i<n;i++)state.effects.push({x,y,vx:rand(-140,140),vy:rand(-140,140),life:rand(.16,.48),max:.5,color,size:rand(2,5)})}
function update(dt){if(state.mode!=='playing')return;state.t+=dt;state.messageTime-=dt;if(state.messageTime<=0)$('toast').classList.remove('show');
const p=state.player;p.cooldown=Math.max(0,p.cooldown-dt);p.dash=Math.max(0,p.dash-dt);p.dashCD=Math.max(0,p.dashCD-dt);p.invuln=Math.max(0,p.invuln-dt);state.damageTint=Math.max(0,state.damageTint-dt);
if(p.reload>0){p.reload-=dt;if(p.reload<=0){let add=Math.min(12-p.ammo,p.reserve);p.ammo+=add;p.reserve-=add;sound('reload');hud()}}
let dx=Number(!!(state.keys.KeyD||state.keys.ArrowRight))-Number(!!(state.keys.KeyA||state.keys.ArrowLeft))+state.joy.x;let dy=Number(!!(state.keys.KeyS||state.keys.ArrowDown))-Number(!!(state.keys.KeyW||state.keys.ArrowUp))+state.joy.y;const length=Math.hypot(dx,dy);if(length>1){dx/=length;dy/=length}if(length>.1){move(p,dx*185*(p.dash>0?2.5:1)*dt,dy*185*(p.dash>0?2.5:1)*dt,p.r);p.walk+=dt*12}
if(state.aimPoint)p.aim=Math.atan2(state.aimPoint.y-p.y,state.aimPoint.x-p.x);if(state.firing)shoot();
for(let i=state.bullets.length-1;i>=0;i--){const b=state.bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let hit=blocked(b.x,b.y,2);if(!hit){for(const z of state.zombies)if(near(b,z,z.r+5)){z.hp-=34;z.flash=.15;z.stagger=.15;burst(b.x,b.y,'#67cbe0',10);hit=true;if(z.hp<=0){state.zombies.splice(state.zombies.indexOf(z),1);state.kills++;burst(z.x,z.y,'#eaa477',15);sound('collect');if(state.kills===3)toast('ENTRANCE SECURED • FIND KEYCARD',3)}hud();break}}
if(hit||b.life<=0)state.bullets.splice(i,1)}
for(const z of state.zombies){z.flash=Math.max(0,z.flash-dt);z.stagger=Math.max(0,z.stagger-dt);z.attack-=dt;const d=dist(z,p);if(d<850&&d>z.r+p.r+3&&z.stagger<=0){
 z.pathTimer-=dt;if(z.pathTimer<=0||!z.waypoint||dist(z,z.waypoint)<20){
  z.waypoint=pathStep(z,p,z.r);z.pathTimer=.48+Math.random()*.22
 }
 const toward=z.waypoint||p,dd=Math.max(1,dist(z,toward)),vx=(toward.x-z.x)/dd,vy=(toward.y-z.y)/dd;
 move(z,vx*z.speed*dt,vy*z.speed*dt,z.r);z.walk+=dt*9
}
if(d<z.r+p.r+12&&z.attack<=0){z.attack=1.15;if(p.invuln<=0){p.hp-=z.type==='brute'?16:10;p.invuln=.7;state.damageTint=.22;burst(p.x,p.y,'#f5737d',7);sound('hurt');hud();if(p.hp<=0){finish(false);return}}}}
for(const fx of state.effects){fx.x+=fx.vx*dt;fx.y+=fx.vy*dt;fx.life-=dt}state.effects=state.effects.filter(e=>e.life>0);pickup();
if(state.sound&&window.NightAudio)window.NightAudio.update(state.t,state.zombies.some(z=>dist(z,p)<190))}
function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function polygon(points,color){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fillStyle=color;ctx.fill()}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()}
function environment(){box(0,0,WORLD.w,WORLD.h,'#273c46');for(let y=56;y<884;y+=64)for(let x=56;x<1584;x+=64){const n=((x*71+y*139)%17);box(x+1,y+1,62,62,(Math.floor(x/64+y/64)%2)?'#314954':'#2d454f');ctx.strokeStyle='#46657277';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,64,64);if(n===2){box(x+10,y+11,34,3,'#7a8d8255')}if(n===9){circle(x+27,y+22,13,'#7e42494d')}}
for(const r of walls()){box(r.x+8,r.y+12,r.w,r.h,'#0b1a21a9');box(r.x,r.y,r.w,r.h,'#172b36');box(r.x+3,r.y+3,r.w-6,r.h-9,'#566a70');box(r.x+5,r.y+5,r.w-10,7,'#859ca0');ctx.strokeStyle='#101b27';ctx.lineWidth=3;ctx.strokeRect(r.x,r.y,r.w,r.h)}
// Sector distinction and directional signage
box(120,95,320,34,'#152b34');box(1030,95,350,34,'#172c34');ctx.font='bold 19px monospace';ctx.fillStyle='#9bc7c5';ctx.fillText('WING A / CONTAINMENT',137,118);ctx.fillText('WING B / EVACUATION',1045,118);
for(const r of obstacles){box(r.x+12,r.y+12,r.w,r.h,'#0a151c88');box(r.x,r.y,r.w,r.h,r.type==='locker'?'#687985':'#785c51');box(r.x+2,r.y+2,r.w-4,r.h*.25,'#9aa9ad');if(r.type==='locker'){for(let i=12;i<r.w-10;i+=34){box(r.x+i,r.y+12,2,r.h-19,'#203740');box(r.x+i+12,r.y+19,6,3,'#d9a75e')}}else{box(r.x+10,r.y+8,r.w-20,r.h-16,'#3b5257');box(r.x+18,r.y+14,22,10,'#6fa8a7')}}
if(!door.open){box(773,399,53,141,'#233943');for(let j=0;j<4;j++)box(778,410+j*33,43,24,'#647b7b');box(785,463,28,5,'#ce6e71')}
else{box(765,398,6,145,'#66dcb9');box(829,398,6,145,'#66dcb9')}
const glow=Math.sin(state.t*5)*.25+.75;ctx.save();ctx.globalAlpha=glow;
circle(exit.x,exit.y,46,generator.active?'#53d9fd29':'#49617122');ctx.strokeStyle=generator.active?'#7deafc':'#6e9099';ctx.lineWidth=5;ctx.beginPath();ctx.arc(exit.x,exit.y,40,0,TAU);ctx.stroke();ctx.restore();ctx.textAlign='center';ctx.font='bold 16px monospace';ctx.fillStyle='#bcf7ff';ctx.fillText(generator.active?'EVACUATE':'OFFLINE',exit.x,exit.y-57);ctx.textAlign='left';
// Power console: becomes the last interactive objective before extraction.
ctx.save();ctx.translate(generator.x,generator.y);ctx.shadowColor=generator.active?'#78ffc2':'#eeb76e';ctx.shadowBlur=generator.active?22:14;box(-24,-20,48,40,'#1a2d35');ctx.shadowBlur=0;box(-19,-15,38,26,'#658591');box(-15,-11,30,19,generator.active?'#5df2a8':'#c6a35b');ctx.fillStyle='#102932';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(generator.active?'ONLINE':'POWER',0,2);ctx.restore();
if(state.kills>=3&&!key.taken){ctx.save();ctx.shadowColor='#7cf2ca';ctx.shadowBlur=25;box(key.x-15,key.y-11,30,22,'#43cfaa');box(key.x-10,key.y-7,20,14,'#b6fbe4');ctx.restore()}
for(const item of state.items)if(!item.taken){ctx.save();ctx.shadowColor=item.type==='med'?'#f57879':'#e5c679';ctx.shadowBlur=15;box(item.x-15,item.y-13,30,26,item.type==='med'?'#bd5264':'#b79a50');box(item.x-10,item.y-8,20,16,'#293b3d');ctx.fillStyle='#f3efda';ctx.font='bold 17px monospace';ctx.fillText(item.type==='med'?'+':'A',item.x-5,item.y+6);ctx.restore()}
}
function actor(o,kind){const isPlayer=kind==='guard',isBrute=kind==='brute',radius=isPlayer?19:isBrute?25:19,phase=o.walk||0,angle=isPlayer?o.aim:Math.atan2(state.player.y-o.y,state.player.x-o.x),im=sprite[kind];ctx.save();ctx.translate(o.x,o.y);ctx.rotate(angle);
ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(7,13,radius*1.4,radius*.8,0,0,TAU);ctx.fill();const bob=Math.sin(phase*2)*1.5;
if(im&&im.complete&&im.naturalWidth){const size=isBrute?84:isPlayer?79:72;ctx.drawImage(im,-size/2,-size/2+bob,size,size)}else{
ctx.fillStyle=isPlayer?'#225878':kind==='runner'?'#aa9763':isBrute?'#7e7857':'#66846d';circle(0,bob,radius,ctx.fillStyle);ctx.fillStyle=isPlayer?'#d1b18d':'#a2ae91';circle(12,bob,11,ctx.fillStyle);box(13,-7+bob,4,4,isPlayer?'#aee8f4':'#fd6b5e');box(13,4+bob,4,4,isPlayer?'#aee8f4':'#fd6b5e')}
if(isPlayer){box(15,-6,30,12,'#142b31');box(33,-4,16,8,'#b9eaf3')}if(!isPlayer&&o.flash>0){ctx.fillStyle='#faffff99';ctx.beginPath();ctx.arc(0,0,radius+3,0,TAU);ctx.fill()}
ctx.restore();if(!isPlayer&&o.hp<o.max){box(o.x-23,o.y-44,46,5,'#2a1b22');box(o.x-23,o.y-44,46*Math.max(0,o.hp/o.max),5,'#ec7378')}}
function draw(){const w=state.w,h=state.h;if(w<2||h<2)return;const p=state.player,cam=state.camera;cam.x=clamp(p.x-w/2,0,Math.max(0,WORLD.w-w));cam.y=clamp(p.y-h/2,0,Math.max(0,WORLD.h-h));ctx.save();ctx.setTransform(state.dpr,0,0,state.dpr,0,0);box(0,0,w,h,'#081a23');ctx.translate(-cam.x,-cam.y);environment();
for(const z of state.zombies)actor(z,z.type);actor(p,'guard');
for(const b of state.bullets){ctx.strokeStyle='#ffd58d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(b.x-b.vx*.018,b.y-b.vy*.018);ctx.lineTo(b.x,b.y);ctx.stroke();circle(b.x,b.y,3,'#fff2b9')}
for(const fx of state.effects){ctx.globalAlpha=Math.max(0,fx.life/fx.max);box(fx.x,fx.y,fx.size,fx.size,fx.color)}ctx.globalAlpha=1;
// Directional guide to next objective, not a wall-clipping player arrow
const target=state.kills<3?(nearest()||key):!key.taken?key:!door.open?door:state.zombies.length?(nearest()||exit):!generator.active?generator:exit;
if(target){const a=Math.atan2(target.y-p.y,target.x-p.x);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a);ctx.fillStyle='#99ffd2';ctx.globalAlpha=.87;ctx.beginPath();ctx.moveTo(56,0);ctx.lineTo(37,-9);ctx.lineTo(37,9);ctx.closePath();ctx.fill();ctx.restore()}
ctx.restore();
const fog=ctx.createRadialGradient(w/2,h/2,h*.16,w/2,h/2,Math.max(w,h)*.68);fog.addColorStop(0,'#00000000');fog.addColorStop(1,'#07131b70');box(0,0,w,h,fog);if(state.damageTint>0)box(0,0,w,h,'rgba(205,35,58,'+(state.damageTint*.7)+')')}
function pause(){if(state.mode==='playing'){state.mode='paused';panel('paused')}else if(state.mode==='paused'){state.mode='playing';panel(null)}audioState()}
function loop(t){const dt=Math.min(.035,Math.max(0,(t-(state.last||t))/1000));state.last=t;update(dt);draw();requestAnimationFrame(loop)}
function pointer(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left+state.camera.x,y:e.clientY-r.top+state.camera.y}}
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)state.aimPoint=pointer(e)});canvas.addEventListener('pointerdown',e=>{state.aimPoint=pointer(e);state.firing=true;shoot()});canvas.addEventListener('pointerup',()=>{state.firing=false});canvas.addEventListener('pointerleave',()=>{state.firing=false;state.aimPoint=null});
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();state.keys[e.code]=true;if(e.repeat)return;if(e.code==='Escape')pause();if(e.code==='Space')shoot();if(e.code==='KeyE')interact();if(e.code==='KeyR')reload();if(e.code==='ShiftLeft'||e.code==='ShiftRight')dash()});window.addEventListener('keyup',e=>{state.keys[e.code]=false});window.addEventListener('blur',()=>{state.keys={};if(state.mode==='playing')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.mode==='playing')pause()});
$('start').onclick=reset;$('again').onclick=reset;$('restart').onclick=reset;$('resume').onclick=pause;$('pause').onclick=pause;
$('menuBack').onclick=()=>{state.mode='menu';panel('menu');audioState()};$('resultMenu').onclick=$('menuBack').onclick;
$('barricade').onclick=()=>{window.location.href='./barricade.html'};$('classic').onclick=()=>{window.location.href='./classic.html'};
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();state.aimPoint=null;state.firing=true;shoot()});$('fire').addEventListener('pointerup',()=>state.firing=false);$('reload').onclick=reload;$('use').onclick=interact;$('dash').onclick=dash;
const stick=$('joystick'),knob=$('knob');function stickMove(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy),lim=r.width*.32;if(l>lim){dx*=lim/l;dy*=lim/l}state.joy={x:dx/lim,y:dy/lim};knob.style.transform='translate('+dx+'px,'+dy+'px)'}stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);stickMove(e)});stick.addEventListener('pointermove',e=>{if(e.buttons)stickMove(e)});function resetStick(){state.joy={x:0,y:0};knob.style.transform='translate(0,0)'}stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
fit();window.addEventListener('resize',fit);hud();requestAnimationFrame(loop);window.__outbreakReady=true;window.__outbreakQA={state,reset,spawn,shoot,update,interact,finish,door,key,generator,move,blocked,pathStep,hud};
})();
