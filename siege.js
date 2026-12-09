'use strict';
/* NIGHT SHIFT 404: LAST BARRICADE — original lightweight 2.5D Canvas game.
   No SDK, external requests or proprietary assets. Time-step capped for consistency. */
(()=> {
const $=id=>document.getElementById(id),canvas=$('game'),c=canvas.getContext('2d');
const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}};
const waveCounts=[6,9,13,17,22];
const colors={walker:'#a4af83',runner:'#bac773',brute:'#a58a74',boss:'#bc6970'};
let W=907,H=442,dpr=1,frame=0,last=0,activePointer=null;
const S={mode:'menu',night:1,wave:1,spawnLeft:0,spawnClock:0,active:[],sparks:[],tracers:[],coins:0,kills:0,health:100,damage:26,interval:.38,playerX:0,aimX:0,shooting:false,shotClock:0,sound:true,shake:0,flash:0,waveDelay:0,elapsed:0,bossSpawned:false,upgradeCount:0,keys:{},best:load('ns404-siege-best',0)};
function fit(){const rect=canvas.getBoundingClientRect();dpr=Math.min(1.6,window.devicePixelRatio||1);W=Math.max(1,rect.width);H=Math.max(1,rect.height);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
function panel(id){for(const key of ['menu','pauseScreen','upgradeScreen','endScreen'])$(key).classList.toggle('hidden',id!==key)}
function audio(ev){if(!S.sound||!window.NightAudio)return;window.NightAudio.play(ev)}
function soundState(){if(!window.NightAudio)return;if(S.sound&&S.mode==='playing')window.NightAudio.start();else window.NightAudio.stop();window.NightAudio.mute(!S.sound)}
function banner(text,time=2){const b=$('banner');b.textContent=text;b.classList.add('show');S.bannerTime=time}
function hud(){$('waveText').textContent='WAVE '+S.wave+' / 5';$('kills').textContent=S.kills;$('coins').textContent=S.coins;$('hpFill').style.width=clamp(S.health,0,100)+'%';$('hpFill').style.background=S.health<30?'#f25160':'linear-gradient(90deg,#2fcb78,#a2f9ad)'}
function start(fresh=true){if(fresh){S.night=1;S.damage=26;S.interval=.38;S.coins=0;S.kills=0;S.upgradeCount=0}S.health=100;S.wave=1;S.playerX=0;S.aimX=0;S.elapsed=0;S.active=[];S.sparks=[];S.tracers=[];S.shotClock=0;S.keys={};S.shooting=false;S.flash=0;S.shake=0;S.mode='playing';panel(null);soundState();nextWave(1);hud()}
function nextWave(number){S.wave=number;S.spawnLeft=waveCounts[number-1];S.spawnClock=1.4;S.bossSpawned=false;S.waveDelay=0;banner(number===1?'DEFEND THE LAST BARRICADE':'INCOMING — WAVE '+number,2.5);hud()}
function spawn(){const type=S.wave===5&&!S.bossSpawned&&S.spawnLeft===1?'boss':S.wave>=3&&Math.random()<.16?'brute':S.wave>=2&&Math.random()<.23?'runner':'walker';if(type==='boss')S.bossSpawned=true;const hp=(type==='boss'?390:type==='brute'?95:type==='runner'?33:55)*(1+(S.wave-1)*.13);
 S.active.push({x:rand(-.75,.75),z:.06,type,hp,maxHp:hp,speed:type==='runner'?.115:type==='boss'?.047:type==='brute'?.045:.065,phase:rand(0,7),hit:0,attacking:false,attackClock:0,stagger:0});}
function project(x,z){const horizon=H*.08,depth=H*.89;const zz=clamp(z,0,1);return {x:W/2+x*(W*.24+W*.33*zz),y:horizon+zz*depth,scale:.37+zz*1.22}}
function target(){if(!S.active.length)return null;let best=null,score=Infinity;
 for(const e of S.active){const p=project(e.x,e.z);const aim=activePointer;const s=aim?Math.hypot(p.x-aim.x,p.y-aim.y)*(e.z>.12?1:.9):Math.abs(p.x-(W/2+S.playerX*W*.28))*.3-e.z*140;
 if(s<score){score=s;best=e}}return best}
function burst(x,y,col,n=7){for(let i=0;i<n;i++)S.sparks.push({x,y,vx:rand(-115,115),vy:rand(-155,65),life:rand(.2,.55),max:.55,color:col,size:rand(1.7,4)})}
function shoot(){if(S.mode!=='playing'||S.shotClock>0)return;const z=target();if(!z)return;const p=project(z.x,z.z),from={x:W/2+S.playerX*W*.28+10,y:H*.85};
 S.tracers.push({x1:from.x,y1:from.y,x2:p.x,y2:p.y,life:.12});S.shotClock=S.interval;S.flash=.09;audio('shot');
 const dmg=S.damage*(z.type==='brute'?.85:1);z.hp-=dmg;z.hit=.16;z.stagger=.07;
 burst(p.x,p.y-H*.05*p.scale,'#79dcfc',5);
 if(z.hp<=0){S.active.splice(S.active.indexOf(z),1);S.kills++;const reward=z.type==='boss'?35:z.type==='brute'?7:z.type==='runner'?4:3;S.coins+=reward;burst(p.x,p.y,'#f7d389',11);audio('collect');if(z.type==='boss')banner('WARDEN DOWN — +35 CREDITS',2)}
 hud()}
function waveClear(){if(S.mode!=='playing')return;if(S.wave===5){finish(true);return}S.mode='upgrade';S.upgradeCount++;$('upgradeInfo').textContent='WAVE '+S.wave+' COMPLETE • '+S.coins+' CREDITS • CHOOSE A SUPPLY UPGRADE';panel('upgradeScreen');soundState();audio('win')}
function upgrade(k){if(S.mode!=='upgrade')return;if(k==='damage')S.damage=Math.round(S.damage*1.3);else if(k==='rate')S.interval=Math.max(.14,S.interval*.82);else S.health=Math.min(100,S.health+30);S.mode='playing';panel(null);soundState();nextWave(S.wave+1)}
function finish(win){if(S.mode!=='playing')return;S.mode='finished';soundState();const score=S.kills*15+S.coins*3+(win?400:0);if(score>S.best){S.best=score;save('ns404-siege-best',score)}
 $('endTitle').textContent=win?'EVACUATION SECURED':'THE LINE HAS FALLEN';$('endInfo').textContent='WAVES: '+(win?5:S.wave)+'/5 • ZOMBIES DEFEATED: '+S.kills+' • CREDITS: '+S.coins+' • SCORE: '+score+' • BEST: '+S.best;panel('endScreen');audio(win?'win':'fail')}
function togglePause(){if(S.mode==='playing'){S.mode='paused';panel('pauseScreen')}else if(S.mode==='paused'){S.mode='playing';panel(null)}soundState()}
function update(dt){if(S.mode!=='playing')return;S.elapsed+=dt;S.bannerTime=Math.max(0,(S.bannerTime||0)-dt);if(S.bannerTime===0)$('banner').classList.remove('show');
 let dir=Number(!!(S.keys.ArrowRight||S.keys.KeyD))-Number(!!(S.keys.ArrowLeft||S.keys.KeyA));if(dir)S.playerX=clamp(S.playerX+dir*dt*1.3,-.85,.85);
 S.spawnClock-=dt;if(S.spawnLeft>0&&S.spawnClock<=0){spawn();S.spawnLeft--;S.spawnClock=clamp(1.05-S.wave*.06,.56,.98)}
 S.shotClock=Math.max(0,S.shotClock-dt);S.flash=Math.max(0,S.flash-dt);S.shake=Math.max(0,S.shake-dt*13);
 if(S.shotClock<=0&&S.active.length)shoot();
 for(const e of S.active){e.phase+=dt*(e.type==='runner'?13:8);e.hit=Math.max(0,e.hit-dt);e.stagger=Math.max(0,e.stagger-dt);
 if(e.z<.84){if(e.stagger<=0)e.z+=dt*e.speed*(1+(S.wave-1)*.035)}
 else{e.attacking=true;e.attackClock-=dt;if(e.attackClock<=0){e.attackClock=e.type==='boss'?1.3:2.2;S.health=Math.max(0,S.health-(e.type==='boss'?9:e.type==='brute'?7:4));S.shake=5;S.damageFlash=.25;audio('hurt');hud();if(S.health<=0){finish(false);break}}}}
 for(const p of S.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*180;p.life-=dt}S.sparks=S.sparks.filter(p=>p.life>0);
 for(const t of S.tracers)t.life-=dt;S.tracers=S.tracers.filter(t=>t.life>0);
 S.damageFlash=Math.max(0,(S.damageFlash||0)-dt);$('damage').style.opacity=String(Math.min(.16,(S.damageFlash||0)*.5));
 if(S.spawnLeft===0&&S.active.length===0){S.waveDelay+=dt;if(S.waveDelay>.7)waveClear()}
 if(window.NightAudio&&S.sound)window.NightAudio.update(S.elapsed,S.active.some(e=>e.z>.65));
}
function path(points,fill,stroke,width=1){c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);c.fillStyle=color;c.fill()}
function background(){const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#1b3035');sky.addColorStop(.48,'#43504b');sky.addColorStop(1,'#263334');c.fillStyle=sky;c.fillRect(0,0,W,H);
 // Distant industrial lab with emergency backlighting
 rect(0,H*.01,W,H*.13,'#223439');for(let i=0;i<14;i++){const x=i*W/13;rect(x,H*.015,8,H*.12,'#14252c');if(i%3===0)rect(x+14,H*.03,24,4,'#ef765e')}
 const L=z=>project(-1.12,z),R=z=>project(1.12,z),A=L(.01),B=R(.01),C=R(1),D=L(1);
 path([[A.x,A.y],[B.x,B.y],[C.x,C.y],[D.x,D.y]],'#3a4141','#63706a',3);
 // Perspective asphalt and center markers
 for(let i=0;i<14;i++){const z=i/14,p=project(0,z);const width=2+z*4;rect(p.x-width/2,p.y,width,7+z*16,'#cfc8a687')}
 for(const side of [-1,1]){const p0=project(side*1.12,0),p1=project(side*1.12,1);c.strokeStyle='#c0ac7d';c.lineWidth=4;c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);c.stroke()}
 // Procedural sidewalk stones and vegetation, anchored to perspective
 for(let i=0;i<13;i++){const z=i/13,next=(i+1)/13;for(const side of [-1,1]){
 const a=project(side*1.13,z),b=project(side*2.45,z),a2=project(side*1.13,next),b2=project(side*2.45,next);
 path([[a.x,a.y],[b.x,b.y],[b2.x,b2.y],[a2.x,a2.y]],(i%2?'#6e756e':'#767e74'),'#374943',1);
 for(let j=0;j<3;j++){const x=a.x+(b.x-a.x)*(j+.3)/3,y=a.y+3+Math.abs(i%3)*2;path([[x,y],[x+2,y+6],[x-5,y+5]],'#62734e')}
 }}
 // Environment prop drains and warning barriers
 for(let i=0;i<4;i++){const z=.19+i*.19,p=project(i%2?1.7:-1.75,z),w=10+p.scale*10;rect(p.x-w/2,p.y-w/3,w,w*.48,'#253232');rect(p.x-w/3,p.y-w/5,w*.67,2,'#8f9b88')}
 // Street lights along the road
 for(const side of [-1,1])for(const z of [.12,.42,.72]){const p=project(side*1.5,z),h=20+30*z;rect(p.x-2,p.y-h,3,h,'#252e33');ellipse(p.x,p.y-h,5+z*3,3,'#f4b874');const glow=c.createRadialGradient(p.x,p.y-h,2,p.x,p.y-h,40);glow.addColorStop(0,'#ffa85d45');glow.addColorStop(1,'#ffa85d00');rect(p.x-40,p.y-h-40,80,80,glow)}
}
function zombie(e){const p=project(e.x,e.z),s=p.scale*(e.type==='boss'?1.68:e.type==='brute'?1.23:e.type==='runner'?.83:1);
 const h=52*s,w=17*s,base=p.y;ellipse(p.x+4*s,base+3*s,15*s,5*s,'#0008');
 c.save();c.translate(p.x,base);const gait=Math.sin(e.phase)*5*s;
 // 3D-look extruded body with directional shadows
 c.strokeStyle='#26302a';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(-5*s,-h*.35);c.lineTo(-8*s+gait,0);c.moveTo(5*s,-h*.35);c.lineTo(7*s-gait,0);c.stroke();
 c.strokeStyle=e.type==='boss'?'#8b4d52':'#82947d';c.lineWidth=5*s;c.beginPath();c.moveTo(-w*.55,-h*.72);c.lineTo(-w*.9+gait,-h*.43);c.moveTo(w*.55,-h*.72);c.lineTo(w*1.05-gait,-h*.38);c.stroke();
 const body=c.createLinearGradient(-w,-h,w,0);body.addColorStop(0,'#d6cf9b');body.addColorStop(.32,e.hit>0?'#eaffff':colors[e.type]);body.addColorStop(1,'#374c45');
 path([[-w*.8,-h*.72],[w*.7,-h*.72],[w*.87,-h*.3],[-w*.9,-h*.3]],body,'#293733',2*s);
 ellipse(0,-h*.86,11*s,11*s,e.hit>0?'#f6ffff':'#9f9b7e');
 ellipse(-4*s,-h*.87,2.1*s,2.3*s,'#ff6364');ellipse(4*s,-h*.87,2.1*s,2.3*s,'#ff6364');
 if(e.type==='brute'||e.type==='boss'){ellipse(0,-h*.6,21*s,8*s,'#6b625b66');rect(-11*s,-h*.52,22*s,5*s,'#36463b')}
 if(e.type==='boss'){c.fillStyle='#28151e';c.fillRect(-23*s,-h-10*s,46*s,5*s);c.fillStyle='#ff6471';c.fillRect(-23*s,-h-10*s,46*s*(e.hp/e.maxHp),5*s)}
 else if(e.hp<e.maxHp){rect(-12*s,-h-6*s,24*s,3*s,'#2d1717');rect(-12*s,-h-6*s,24*s*clamp(e.hp/e.maxHp,0,1),3*s,'#fa8067')}
 c.restore()}
function guard(){const x=W/2+S.playerX*W*.28,y=H*.86;ellipse(x+4,y+3,26,9,'#0009');
 c.save();c.translate(x,y);const bob=Math.sin(S.elapsed*8)*.8;
 // 2.5D guard with shaded jacket, gun, flashlight, feet
 rect(-16,-8,10,17,'#17262b');rect(6,-8,10,17,'#17262b');rect(-17,-3,11,6,'#3f5361');rect(7,-3,11,6,'#3f5361');
 path([[-19,-41+bob],[18,-41+bob],[20,-11],[-20,-11]],'#254b63','#102530',3);rect(-11,-39,22,4,'#739bae');
 ellipse(0,-47+bob,14,14,'#bca087');path([[-15,-51+bob],[-12,-63+bob],[13,-63+bob],[16,-52+bob]],'#203b51','#18262e',2);
 rect(-16,-31,11,11,'#405b65');rect(6,-31,11,11,'#405b65');
 rect(12,-34,30,8,'#19242b');rect(40,-32,15,4,'#788d95');rect(14,-37,14,4,'#a9bec3');
 if(S.flash>0){const g=c.createRadialGradient(50,-30,1,50,-30,37);g.addColorStop(0,'#fff9be');g.addColorStop(.3,'#ffe277a0');g.addColorStop(1,'#ffe27700');rect(13,-65,75,70,g);path([[50,-32],[80,-43],[67,-30],[81,-19]],'#ffefb0')}
 c.restore()}
function barricade(){const y=H*.79;rect(0,y+7,W,H*.035,'#16202399');
 for(let i=0;i<15;i++){const x=i*W/14-12,w=W/13.5;ellipse(x+w*.5,y+8,w*.56,14,'#382d25');path([[x,y],[x+4,y-13],[x+w-4,y-14],[x+w,y],[x+w-4,y+8],[x+3,y+8]],i%2?'#92785a':'#a78a63','#5a4533',2)}
 rect(0,y+20,W,4,'#3f3428');for(let i=0;i<7;i++){const x=i*W/6;rect(x,y+19,4,14,'#544834')}
 const hp=clamp(S.health/100,0,1);rect(W*.17,H*.93,W*.66,7,'#1a3236');rect(W*.17,H*.93,W*.66*hp,7,hp<.3?'#e65c6b':'#6bf6a8');c.strokeStyle='#96a59a';c.strokeRect(W*.17,H*.93,W*.66,7)}
function effects(){for(const t of S.tracers){c.strokeStyle='rgba(247,224,142,'+clamp(t.life*9,0,1)+')';c.lineWidth=3;c.beginPath();c.moveTo(t.x1,t.y1);c.lineTo(t.x2,t.y2);c.stroke()}
 for(const p of S.sparks){c.globalAlpha=clamp(p.life/p.max,0,1);rect(p.x,p.y,p.size,p.size,p.color)}c.globalAlpha=1}
function draw(){if(W<2||H<2)return;c.save();if(S.shake)c.translate(rand(-S.shake,S.shake),rand(-S.shake,S.shake));
 background();const sorted=[...S.active].sort((a,b)=>a.z-b.z);for(const e of sorted)zombie(e);barricade();guard();effects();c.restore();
 // subtle film grain and corner vignette, never obscure player
 const g=c.createRadialGradient(W/2,H*.5,H*.25,W/2,H*.5,W*.78);g.addColorStop(0,'#00000000');g.addColorStop(1,'#03121c88');rect(0,0,W,H,g);
}
function loop(ts){if(!last)last=ts;const dt=clamp((ts-last)/1000,0,.035);last=ts;frame++;update(dt);draw();requestAnimationFrame(loop)}
function pointer(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function pointerDown(e){const p=pointer(e);activePointer=p;if(S.mode==='playing'){S.playerX=clamp((p.x-W/2)/(W*.28),-.85,.85);S.shooting=true;shoot()}}
canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch'){const p=pointer(e);activePointer=p;if(S.mode==='playing')S.playerX=clamp((p.x-W/2)/(W*.28),-.85,.85)}else if(e.pointerType==='mouse')activePointer=pointer(e)});canvas.addEventListener('pointerup',()=>S.shooting=false);canvas.addEventListener('pointerleave',()=>{S.shooting=false;activePointer=null});
window.addEventListener('keydown',e=>{if(['Space','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();S.keys[e.code]=true;if(!e.repeat){if(e.code==='Space')shoot();if(e.code==='Escape')togglePause()}});
window.addEventListener('keyup',e=>{S.keys[e.code]=false});
window.addEventListener('blur',()=>{S.keys={};if(S.mode==='playing')togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.mode==='playing')togglePause()});
$('shootBtn').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});
$('playBtn').onclick=()=>start(true);$('resetBtn').onclick=()=>start(true);$('classicBtn').onclick=()=>{window.location.href='./classic.html'};
$('pauseBtn').onclick=togglePause;$('resumeBtn').onclick=togglePause;$('restartPause').onclick=()=>start(true);$('menuPause').onclick=()=>{S.mode='menu';panel('menu');soundState()};
$('againBtn').onclick=()=>start(true);$('endMenuBtn').onclick=()=>{S.mode='menu';panel('menu');soundState()};
$('mute').onclick=()=>{S.sound=!S.sound;$('mute').textContent=S.sound?'SOUND ON':'SOUND OFF';soundState()};
for(const btn of document.querySelectorAll('[data-upgrade]'))btn.onclick=()=>upgrade(btn.dataset.upgrade);
$('best').textContent='PERSONAL BEST: '+S.best+' • FIVE-WAVE SURVIVAL CHALLENGE';
fit();window.addEventListener('resize',fit);hud();requestAnimationFrame(loop);
window.__nightShiftLoaded=true;
window.__siegeQA={S,start,nextWave,spawn,shoot,update,upgrade,waveClear,finish,project,fit};
})();
