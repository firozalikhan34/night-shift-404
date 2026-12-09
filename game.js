(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d',{alpha:false});
const TILE=48,COLS=34,ROWS=24,LEVELS=7,MAX_TIME=240;
const missionLimit=()=>S.night<=2?300:S.night===3?275:MAX_TIME;
const difficulty=()=>({initial:[1,1,2,3,3,4,5][S.night-1],maxEnemies:[2,3,4,5,6,7,8][S.night-1],spawnInterval:[33,30,23,19,16,14,12][S.night-1],damage:[5,7,9,11,13,15,17][S.night-1],speedScale:[.56,.62,.69,.76,.83,.90,.98][S.night-1],boss:S.night>=4,ventCount:[0,0,1,2,3,4,4][S.night-1]});
const THEMES=[{name:'QUARANTINE WING',floor:'#16282b',alt:'#132327',wall:'#2d4243',trim:'#708b82',accent:'#6cddbc'},{name:'SURGICAL BLOCK',floor:'#25302f',alt:'#202b2b',wall:'#44514d',trim:'#8a9b91',accent:'#8acdc4'},{name:'POWER STATION',floor:'#292923',alt:'#25251f',wall:'#4c4538',trim:'#ae9769',accent:'#f3b963'},{name:'RESEARCH ARCHIVE',floor:'#242432',alt:'#20202b',wall:'#38374e',trim:'#8880ac',accent:'#a99afa'},{name:'BIOHAZARD SECTOR',floor:'#292b20',alt:'#22271d',wall:'#414936',trim:'#a4ad68',accent:'#cbda74'},{name:'CRYO VAULT',floor:'#192b36',alt:'#16232d',wall:'#355161',trim:'#8bc2d9',accent:'#75dcf4'},{name:'CONTAINMENT CORE',floor:'#2b2028',alt:'#221b23',wall:'#533341',trim:'#b77484',accent:'#ff647b'}];
const hash=(x,y,salt=0)=>{let n=(x*73856093^y*19349663^salt*83492791)>>>0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967295};
const S={mode:'menu',night:1,player:null,entities:[],bullets:[],particles:[],pickups:[],cells:[],walls:[],map:[],keys:{},pointer:{x:0,y:0,active:false},joy:{x:0,y:0},firing:false,score:0,kills:0,elapsed:0,spawn:0,notice:0,message:'',flash:0,shake:0,muted:false,view:{x:0,y:0},exit:{x:31.5*TILE,y:21.5*TILE},audio:null,prev:0,brightness:0,nearThreat:false,footstep:0,threatChime:0,guide:{target:null,path:[],cooldown:0},missionsDone:0,accuracyHits:0,shotsFired:0,logs:[],perks:storeGet('ns404-run-upgrades',{armor:0,power:0,speed:0}),upgradeSelected:null,movePhase:0};
let W=1000,H=650,dpr=1;const rand=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function resize(){dpr=Math.min(2,devicePixelRatio||1);const bounds=canvas.getBoundingClientRect();W=Math.max(1,Math.round(bounds.width*dpr));H=Math.max(1,Math.round(bounds.height*dpr));canvas.width=W;canvas.height=H}addEventListener('resize',resize);resize();
function storeGet(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}function storeSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function tone(f=180,d=.1,type='triangle',gain=.035){if(S.muted)return;try{const A=window.AudioContext||window.webkitAudioContext;S.audio=S.audio||new A();if(S.audio.state==='suspended')S.audio.resume();const o=S.audio.createOscillator(),g=S.audio.createGain();o.type=type;o.frequency.setValueAtTime(f,S.audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(35,f*.55),S.audio.currentTime+d);g.gain.setValueAtTime(gain,S.audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,S.audio.currentTime+d);o.connect(g).connect(S.audio.destination);o.start();o.stop(S.audio.currentTime+d)}catch{}}
function panel(id){document.querySelectorAll('.panel').forEach(n=>n.classList.toggle('show',n.id===id))}
function reward(text){const el=$('scoreToast');el.textContent=text;el.classList.remove('active');void el.offsetWidth;el.classList.add('active')}
function sound(event){if(window.NightAudio)window.NightAudio.play(event)}
function message(s,time=2.5){S.message=s;S.notice=time;$('notice').textContent=s;$('notice').classList.add('show')}
function setMode(mode){S.mode=mode;if(window.NightAudio){if(mode==='playing')window.NightAudio.start();else window.NightAudio.stop()};$('missionProgress').classList.toggle('hidden',mode!=='playing');const playing=mode==='playing';$('objective').classList.toggle('hidden',!playing);$('pause').classList.toggle('hidden',!playing);$('mobile').classList.toggle('hidden',!playing);panel(mode==='menu'?'startScreen':mode==='paused'?'pauseScreen':mode==='finished'?'resultScreen':'')}
function menu(){setMode('menu');$('record').textContent='BEST SCORE: '+storeGet('ns404-best',0)+' • NIGHTS UNLOCKED: '+storeGet('ns404-night',1)+'/7';$('start').textContent=storeGet('ns404-night',1)>1?'CONTINUE NIGHT '+storeGet('ns404-night',1):'ENTER THE LAB'}
function mapBuild(){const map=Array.from({length:ROWS},()=>Array(COLS).fill(0));for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){if(x===0||y===0||x===COLS-1||y===ROWS-1)map[y][x]=1}
function wallV(x,y1,y2,gaps){for(let y=y1;y<=y2;y++)if(!gaps.includes(y))map[y][x]=1}
function wallH(y,x1,x2,gaps){for(let x=x1;x<=x2;x++)if(!gaps.includes(x))map[y][x]=1}
const variation=(S.night-1)%7;
const shift=(v,amount,min,max)=>clamp(v+amount,min,max);
const a=variation%3-1,b=Math.floor(variation/3)-1;
wallV(11,1,22,[shift(4,a,2,6),shift(5,a,3,7),shift(12,b,10,14),shift(13,b,11,15),19,20]);
wallV(22,1,22,[3,4,shift(10,a,8,12),shift(11,a,9,13),17,18]);
wallH(8,1,32,[6,7,shift(15,b,13,17),shift(16,b,14,18),25,26]);
wallH(16,1,32,[4,5,shift(14,a,12,16),shift(15,a,13,17),28,29]);
// Each night changes the corridor arrangement while retaining multiple cross-wing entrances.
if(variation%2===1)wallH(3,13,20,[16,17]);
if(variation>=2)wallH(20,12,21,[15,16]);
if(variation===4||variation===6)wallV(28,9,14,[11,12]);
for(let y=2;y<22;y+=5)for(let x=3;x<32;x+=8){if(map[y][x]===0&&!(x<5&&y<5))map[y][x]=2}
S.map=map;S.theme=THEMES[(S.night-1)%THEMES.length];S.roomLabel=S.theme.name;
 const start=[3,3],critical=S.night<=2?[[5,4],[7,10],[8,13]]:S.night===3?[[5,4],[7,10],[17,12],[19,13]]:[[7,5],[17,12],[27,19],[31,21]];
 // Guarantee a navigable floor route to every objective, regardless of the night layout.
 const connected=()=>{const seen=new Set([start[1]*COLS+start[0]]),q=[start],dx=[1,-1,0,0],dy=[0,0,1,-1];for(let i=0;i<q.length;i++){const [x,y]=q[i];for(let j=0;j<4;j++){const nx=x+dx[j],ny=y+dy[j],id=ny*COLS+nx;if(nx<1||ny<1||nx>=COLS-1||ny>=ROWS-1||map[ny][nx]!==0||seen.has(id))continue;seen.add(id);q.push([nx,ny])}}return seen};
 for(const [tx,ty] of critical){map[ty][tx]=0;let seen=connected();if(seen.has(ty*COLS+tx))continue;let x=tx,y=ty;for(let steps=0;steps<60&&!seen.has(y*COLS+x);steps++){const options=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([nx,ny])=>nx>0&&nx<COLS-1&&ny>0&&ny<ROWS-1).sort((a,b)=>Math.abs(a[0]-start[0])+Math.abs(a[1]-start[1])-(Math.abs(b[0]-start[0])+Math.abs(b[1]-start[1])));[x,y]=options[0];map[y][x]=0;seen=connected()}}
}
function blocked(x,y,r=13){const pts=[[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]];return pts.some(([xx,yy])=>{const gx=Math.floor(xx/TILE),gy=Math.floor(yy/TILE);return gy<0||gy>=ROWS||gx<0||gx>=COLS||S.map[gy][gx]!==0})}
function move(obj,dx,dy,r){if(!blocked(obj.x+dx,obj.y,r))obj.x+=dx;if(!blocked(obj.x,obj.y+dy,r))obj.y+=dy}
function spawnPoint(minDist=320){for(let i=0;i<80;i++){const x=(1+Math.floor(rand(0,COLS-2))+.5)*TILE,y=(1+Math.floor(rand(0,ROWS-2))+.5)*TILE,p={x,y};if(!blocked(x,y,19)&&dist(p,S.player)>minDist&&dist(p,S.exit)>90)return p}return {x:20.5*TILE,y:19.5*TILE}}
function start(night=1){S.night=night;S.score=0;S.kills=0;S.elapsed=0;S.spawn=difficulty().spawnInterval;S.bossSpawned=false;S.bossDefeated=!difficulty().boss;S.combo=0;S.comboTimer=0;S.hazards=[];S.levelTip=0;S.flash=0;S.shake=0;S.entities=[];S.bullets=[];S.particles=[];S.pickups=[];S.cells=[];S.logs=[];S.firing=false;S.joy={x:0,y:0};S.keys={};S.footstep=0;S.flashShot=0;S.nearThreat=false;S.threatChime=0;S.guide={target:null,path:[],cooldown:0};S.missionsDone=0;S.accuracyHits=0;S.shotsFired=0;S.movePhase=0;mapBuild();S.player={x:3.5*TILE,y:3.5*TILE,r:13,hp:(S.night===1?140:S.night===2?125:110)+S.perks.armor*18,ammo:12,reserve:S.night===1?90:S.night===2?72:60,aim:0,reload:0,fire:0,invuln:0,speed:172+S.perks.speed*12,dash:0,dashCooldown:0,stamina:100};S.exit=S.night<=2?{x:8.5*TILE,y:13.5*TILE}:S.night===3?{x:19.5*TILE,y:13.5*TILE}:{x:31.5*TILE,y:21.5*TILE};const positions=S.night<=2?[[5.5,4.5],[7.5,10.5]]:S.night===3?[[5.5,4.5],[7.5,10.5],[17.5,12.5]]:[[7.5,5.5],[17.5,12.5],[27.5,19.5]];for(const [x,y] of positions)S.cells.push({x:x*TILE,y:y*TILE,taken:false});
const records=[
 'SECURITY LOG: The night shift reported movement beneath the quarantine floors.',
 'RESEARCH LOG: The containment samples react to electrical surges.',
 'EVACUATION LOG: The Warden was never meant to leave the lower wing.'
];
for(let i=0;i<Math.min(3,Math.ceil(S.night/3));i++){
 const cell=S.cells[Math.min(S.cells.length-1,i)];
 let pos=null;
 for(const [dx,dy] of [[TILE,0],[0,TILE],[-TILE,0],[0,-TILE],[TILE,TILE]]){
  const x=cell.x+dx,y=cell.y+dy;
  if(!blocked(x,y,16)&&findPath(S.player.x,S.player.y,x,y).length){pos={x,y};break}
 }
 if(pos)S.logs.push({...pos,read:false,body:records[i]})
}for(const [x,y,type] of [[9.5,4.5,'ammo'],[17.5,5.5,'med'],[25.5,13.5,'ammo'],[6.5,20.5,'med'],[29.5,20.5,'ammo']])S.pickups.push({x:x*TILE,y:y*TILE,type,taken:false});for(const [x,y] of [[19.5,6.5],[26.5,15.5],[15.5,21.5],[29.5,10.5]].slice(0,difficulty().ventCount))S.hazards.push({x:x*TILE,y:y*TILE,r:22,phase:rand(0,6),cooldown:0});for(let i=0;i<difficulty().initial;i++)spawnZombie(S.night<=2?'walker':undefined);setMode('playing');S.pointer={x:W*.7,y:H*.5,active:false};message(S.night<=2?'FOLLOW THE GREEN ARROW: COLLECT 2 CELLS AND REACH THE EXIT.':'NIGHT '+S.night+' / '+S.roomLabel+' — CONTAINMENT BREACH',5);tone(450,.2);hud()}
function spawnZombie(kind){const p=spawnPoint(250);const type=S.night<=2?'walker':kind||((S.night>=5&&S.elapsed>30&&Math.random()<.15)?'brute':(S.night>=4&&Math.random()<.18?'runner':'walker'));const hp=type==='boss'?300+S.night*60:type==='brute'?125+S.night*24:type==='runner'?28+S.night*6:45+S.night*12;const baseSpeed=type==='boss'?42:type==='brute'?39:type==='runner'?91:58;const speed=baseSpeed*difficulty().speedScale+rand(0,4);S.entities.push({x:p.x,y:p.y,type,hp,maxHp:hp,speed,attack:0,path:[],pathWait:rand(0,.4),blink:0,phase:rand(0,7)});if(type==='boss')message('CONTAINMENT FAILURE — THE WARDEN HAS AWAKENED',5),sound('boss')}
function dash(){const p=S.player;if(S.mode!=='playing'||p.dashCooldown>0||p.stamina<35)return;p.dash=.19;p.dashCooldown=2.1;p.stamina-=35;p.invuln=Math.max(p.invuln,.26);S.shake=3;tone(310,.12)}

function hud(){const p=S.player;if(!p)return;$('night').textContent='NIGHT '+String(S.night).padStart(2,'0');$('hp').innerHTML='HP <strong style="color:'+(p.hp<35?'#ff6464':'#96f7b9')+'">'+Math.ceil(p.hp)+'</strong>';$('ammo').innerHTML='AMMO <strong>'+p.ammo+' / '+p.reserve+'</strong>';$('score').innerHTML='SCORE <strong>'+S.score+'</strong>';const found=S.cells.filter(c=>c.taken).length,required=S.cells.length;const tracker=$('missionProgress');tracker.classList.remove('hidden');tracker.innerHTML=S.cells.map(c=>'<span class="'+(c.taken?'done':'')+'"></span>').join('');$('objective').innerHTML='<b>OBJECTIVE:</b> '+(found<required?'Collect power cells ('+found+'/'+required+')':!S.bossDefeated?'DEFEAT THE WARDEN TO UNLOCK EXIT':'LIFT UNLOCKED — ESCAPE NOW')+'<br>TIME: '+Math.max(0,Math.ceil(missionLimit()-S.elapsed))+'s &nbsp; • &nbsp; INFECTED: '+S.entities.length+' &nbsp; • &nbsp; KILLS: '+S.kills+'<br>STAMINA: '+Math.ceil(p.stamina)+'% &nbsp; • &nbsp; '+(S.combo>1?'COMBO x'+S.combo:'SHIFT TO DASH')}
function findPath(x1,y1,x2,y2){const sx=clamp(Math.floor(x1/TILE),0,COLS-1),sy=clamp(Math.floor(y1/TILE),0,ROWS-1),tx=clamp(Math.floor(x2/TILE),0,COLS-1),ty=clamp(Math.floor(y2/TILE),0,ROWS-1);const q=[[sx,sy]],seen=new Set([sy*COLS+sx]),prev=new Map();let at=0,found=false;while(at<q.length&&at<800){const [x,y]=q[at++];if(x===tx&&y===ty){found=true;break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,id=ny*COLS+nx;if(nx<0||ny<0||nx>=COLS||ny>=ROWS||S.map[ny][nx]!==0||seen.has(id))continue;seen.add(id);prev.set(id,[x,y]);q.push([nx,ny])}}if(!found)return[];let cur=[tx,ty],path=[];while((cur[0]!==sx||cur[1]!==sy)&&path.length<160){path.push({x:(cur[0]+.5)*TILE,y:(cur[1]+.5)*TILE});cur=prev.get(cur[1]*COLS+cur[0]);if(!cur)break}return path.reverse()}
function collectCell(cell){if(S.mode!=='playing'||cell.taken)return false;cell.taken=true;S.score+=150;S.missionsDone++;S.guide.cooldown=0;S.player.invuln=Math.max(S.player.invuln,1.8);S.flash=.13;tone(720,.3);sound('collect');reward('+150 • POWER CELL');message('POWER CELL RECOVERED — '+S.cells.filter(c=>c.taken).length+'/'+S.cells.length,2);hud();return true}
function interact(){if(S.mode!=='playing')return;const p=S.player;const cell=S.cells.find(c=>!c.taken&&dist(c,p)<95);if(cell){collectCell(cell);return}if(dist(p,S.exit)<90){if(S.cells.every(c=>c.taken)&&S.bossDefeated)finish(true);else message(S.cells.every(c=>c.taken)?'DEFEAT THE WARDEN TO UNLOCK EXIT':'EVACUATION LIFT LOCKED: COLLECT POWER CELLS')}else message('FOLLOW THE ARROW TO THE NEXT POWER CELL',1.2);hud()}
function reload(){const p=S.player;if(S.mode!=='playing'||!p||p.reload>0||p.ammo===12||p.reserve<=0)return;p.reload=1.25;message('RELOADING...',1);tone(360,.1);sound('reload')}
function shoot(){const p=S.player;if(S.mode!=='playing'||p.reload>0||p.fire>0)return;if(p.ammo<=0){reload();return}p.ammo--;S.shotsFired++;p.fire=.17;p.aim=aimAngle();S.bullets.push({x:p.x+Math.cos(p.aim)*18,y:p.y+Math.sin(p.aim)*18,vx:Math.cos(p.aim)*650,vy:Math.sin(p.aim)*650,life:.65});S.shake=2;S.flashShot=.09;sound('shot');for(let i=0;i<4;i++)S.particles.push({x:p.x,y:p.y,vx:Math.cos(p.aim)*rand(30,100)+rand(-35,35),vy:Math.sin(p.aim)*rand(30,100)+rand(-35,35),life:.16,color:'#ffc875'});hud()}
function aimAngle(){const p=S.player;if(matchMedia('(pointer:coarse)').matches){let best=null,bestDist=450;for(const z of S.entities){const d=dist(z,p);if(d<bestDist){bestDist=d;best=z}}if(best)return Math.atan2(best.y-p.y,best.x-p.x);return p.aim}return Math.atan2(S.pointer.y-(p.y-S.view.y),S.pointer.x-(p.x-S.view.x))}
function finish(win){if(S.mode!=='playing')return;const p=S.player;const accuracy=S.shotsFired?Math.round(100*S.accuracyHits/S.shotsFired):0;const timeLeft=Math.max(0,Math.round(missionLimit()-S.elapsed));const starCount=win?(p.hp>70&&timeLeft>80?3:p.hp>35?2:1):0;const bonus=win?starCount*300+timeLeft*2:0;S.score+=bonus;S.mode='finished';S.upgradeSelected=null;const best=storeGet('ns404-best',0);if(S.score>best)storeSet('ns404-best',S.score);if(win)storeSet('ns404-night',Math.max(storeGet('ns404-night',1),Math.min(LEVELS,S.night+1)));$('resultTag').textContent=win?'EVACUATION COMPLETE':'SECURITY REPORT / TERMINATED';$('resultTitle').textContent=win?'YOU ESCAPED':'YOU DID NOT SURVIVE';$('resultText').textContent=(win?'★'.repeat(starCount)+' ☆'.repeat(3-starCount)+'  |  ESCAPE BONUS +'+bonus+'\n':'')+'NIGHT '+S.night+' • '+S.kills+' INFECTED ELIMINATED • '+accuracy+'% ACCURACY • '+timeLeft+'s REMAINING • SCORE '+S.score+'. '+(win?(S.night===LEVELS?'Facility cleared. All seven nights survived.':'Next night unlocked — the outbreak is spreading.'):'Collect supplies, keep moving, and try again.');$('again').textContent=win?(S.night===LEVELS?'RESTART FROM NIGHT 1':'NEXT NIGHT'):'RETRY NIGHT';S.nextNight=win?(S.night===LEVELS?1:S.night+1):S.night;const showUpgrades=win&&S.night<LEVELS;$('upgradeChoices').classList.toggle('hidden',!showUpgrades);for(const b of $('upgradeChoices').querySelectorAll('button'))b.disabled=false;setMode('finished');sound(win?'win':'fail');tone(win?700:75,.7)}
function update(dt){if(S.mode!=='playing')return;const p=S.player;S.elapsed+=dt;S.comboTimer=Math.max(0,S.comboTimer-dt);if(S.comboTimer===0)S.combo=0;S.guide.cooldown=Math.max(0,S.guide.cooldown-dt);p.dashCooldown=Math.max(0,p.dashCooldown-dt);p.dash=Math.max(0,p.dash-dt);p.stamina=Math.min(100,p.stamina+dt*11);S.flash=Math.max(0,S.flash-dt);S.flashShot=Math.max(0,(S.flashShot||0)-dt);S.shake=Math.max(0,S.shake-dt*12);S.notice-=dt;if(S.notice<=0)$('notice').classList.remove('show');p.invuln=Math.max(0,p.invuln-dt);p.fire=Math.max(0,p.fire-dt);if(p.reload>0){p.reload-=dt;if(p.reload<=0){const n=Math.min(12-p.ammo,p.reserve);p.ammo+=n;p.reserve-=n;tone(550,.08);message('RELOADED',.7)}}let mx=Number(!!(S.keys.KeyD||S.keys.ArrowRight))-Number(!!(S.keys.KeyA||S.keys.ArrowLeft))+S.joy.x;let my=Number(!!(S.keys.KeyS||S.keys.ArrowDown))-Number(!!(S.keys.KeyW||S.keys.ArrowUp))+S.joy.y;const len=Math.hypot(mx,my)||1;mx/=Math.max(1,len);my/=Math.max(1,len);move(p,mx*p.speed*(p.dash>0?3.4:1)*dt,my*p.speed*(p.dash>0?3.4:1)*dt,p.r);if(Math.abs(mx)+Math.abs(my)>.15)S.movePhase+=dt*12; p.aim=aimAngle();if(Math.abs(mx)+Math.abs(my)>.15){S.footstep-=dt;if(S.footstep<=0){sound('step');S.footstep=p.dash>0?.12:.34}}for(const log of S.logs)if(!log.read&&dist(p,log)<36){
 log.read=true;S.score+=100;reward('+100 • SECURITY RECORD');message(log.body,5);sound('collect')
}
S.spawn-=dt;if(S.spawn<=0&&S.entities.length<difficulty().maxEnemies&&!(S.bossSpawned&&!S.bossDefeated)){spawnZombie();S.spawn=difficulty().spawnInterval}if(S.firing&&p.fire<=0)shoot();const near=S.entities.some(e=>dist(e,p)<180);if(near&&!S.nearThreat&&S.elapsed>3){sound('growl');message('WARNING: INFECTED NEARBY',1.3)}S.nearThreat=near;if(window.NightAudio)window.NightAudio.update(S.elapsed,near);
for(let i=S.bullets.length-1;i>=0;i--){const b=S.bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let hit=blocked(b.x,b.y,2);for(const z of S.entities)if(!hit&&dist(z,b)<(z.type==='boss'?40:z.type==='brute'?25:z.type==='runner'?17:20)){z.hp-=32+S.perks.power*9;z.blink=.13;hit=true;S.accuracyHits++;S.score+=10;for(let j=0;j<7;j++)S.particles.push({x:z.x,y:z.y,vx:rand(-90,90),vy:rand(-90,90),life:rand(.2,.55),color:'#8d3037'});if(z.hp<=0){S.combo=Math.min(8,S.combo+1);S.comboTimer=5;S.score+=Math.floor((z.type==='boss'?1500:z.type==='brute'?250:100)*(1+S.combo*.15));S.kills++;reward(S.combo>1?'COMBO x'+S.combo+' • +SCORE':'INFECTED ELIMINATED');S.entities.splice(S.entities.indexOf(z),1);if(z.type==='boss'){S.bossDefeated=true;reward('WARDEN DEFEATED +1500');message('WARDEN NEUTRALIZED — EVACUATION LIFT UNLOCKED',5);tone(880,.4)}else if(Math.random()<.23)S.pickups.push({x:z.x,y:z.y,type:Math.random()<.2?'med':'ammo',taken:false})}break}if(hit||b.life<=0)S.bullets.splice(i,1)}
if(difficulty().boss&&S.cells.every(c=>c.taken)&&!S.bossSpawned){S.bossSpawned=true;S.entities=S.entities.filter(e=>e.type==='boss');S.player.hp=Math.min(110,S.player.hp+30);message('WARDEN APPROACHING — +30 HEALTH, DEFEAT THE BOSS',5);spawnZombie('boss')}for(const hazard of S.hazards){hazard.phase+=dt;hazard.cooldown=Math.max(0,hazard.cooldown-dt);if(Math.sin(hazard.phase*2.6)>.62&&dist(p,hazard)<hazard.r+13&&hazard.cooldown===0&&p.invuln<=0){p.hp-=9;p.invuln=.6;hazard.cooldown=1;S.flash=.19;message('ELECTRICAL DISCHARGE — AVOID THE FLOOR VENT',1.4);tone(100,.19);if(p.hp<=0){p.hp=0;finish(false);return}}}for(const z of S.entities){z.attack-=dt;z.blink=Math.max(0,z.blink-dt);z.pathWait-=dt;z.phase+=dt*5;if(z.pathWait<=0){z.path=findPath(z.x,z.y,p.x,p.y);z.pathWait=rand(.6,1.1)}const target=z.path[0]||p;if(target){const dx=target.x-z.x,dy=target.y-z.y,d=Math.hypot(dx,dy);if(d<9&&z.path.length)z.path.shift();else if(d>1)move(z,dx/d*z.speed*dt,dy/d*z.speed*dt,15)}if(dist(z,p)<(z.type==='boss'?53:31)&&z.attack<=0&&p.invuln<=0){p.hp-=z.type==='boss'?difficulty().damage+9:z.type==='brute'?difficulty().damage+4:difficulty().damage;p.invuln=.7;z.attack=.85;S.flash=.3;S.shake=8;sound('hurt');message('INJURED — KEEP MOVING!',1.1);if(p.hp<=0){p.hp=0;finish(false);return}}}
for(const item of S.pickups)if(!item.taken&&dist(item,p)<31){item.taken=true;if(item.type==='ammo'){p.reserve+=16;message('+16 AMMUNITION',1.2);reward('+16 AMMO')}else{p.hp=Math.min(S.night===1?140:S.night===2?125:110,p.hp+35);message('+35 HEALTH',1.2);reward('+35 HEALTH')}tone(630,.18);sound('collect')}
S.pickups=S.pickups.filter(x=>!x.taken);
for(let i=S.particles.length-1;i>=0;i--){const x=S.particles[i];x.x+=x.vx*dt;x.y+=x.vy*dt;x.life-=dt;if(x.life<=0)S.particles.splice(i,1)}
if(S.mode==='playing'){for(const cell of S.cells)if(!cell.taken&&dist(p,cell)<53){collectCell(cell);break}if(S.mode==='playing'&&S.cells.every(c=>c.taken)&&S.bossDefeated&&dist(p,S.exit)<60){finish(true);return}}if(S.elapsed>=missionLimit()){finish(false);$('resultText').textContent='Life support failed before evacuation. '+S.kills+' infected eliminated • '+S.score+' points.';return}hud()}
function tileDraw(x,y,t){
 const xx=x*TILE,yy=y*TILE,theme=S.theme||THEMES[0],n=hash(x,y,S.night),p=hash(x,y,37);
 const base=(x+y)%2?theme.floor:theme.alt;
 if(t===1){
  ctx.fillStyle='#080f12';ctx.fillRect(xx,yy,TILE,TILE);
  ctx.fillStyle=theme.wall;ctx.fillRect(xx+2,yy+1,44,43);
  ctx.fillStyle='#070b10';ctx.fillRect(xx+4,yy+38,40,7);
  ctx.fillStyle=theme.trim;ctx.globalAlpha=.30;ctx.fillRect(xx+3,yy+3,42,3);ctx.globalAlpha=1;
  ctx.strokeStyle='#0b1719';ctx.lineWidth=2;ctx.strokeRect(xx+4,yy+7,40,29);
  ctx.fillStyle='#a8bfad';ctx.globalAlpha=.35;for(const [dx,dy] of [[7,10],[39,10],[7,31],[39,31]])ctx.fillRect(xx+dx,yy+dy,2,2);ctx.globalAlpha=1;
  if(n>.82){ctx.fillStyle=theme.accent;ctx.globalAlpha=.25;ctx.fillRect(xx+18,yy+15,12,10);ctx.globalAlpha=1}
  if(p>.9){ctx.strokeStyle='#8caca25b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx+7,yy+16);ctx.lineTo(xx+34,yy+16);ctx.stroke()}
  return
 }
 ctx.fillStyle=base;ctx.fillRect(xx,yy,TILE,TILE);
 ctx.fillStyle='#0512151c';ctx.fillRect(xx+1,yy+1,46,46);
 ctx.strokeStyle='#72948b25';ctx.lineWidth=1;ctx.strokeRect(xx+.5,yy+.5,47,47);
 if(n>.87){ctx.strokeStyle='#c1cbbb35';ctx.beginPath();ctx.moveTo(xx+8,yy+11);ctx.lineTo(xx+23,yy+17);ctx.lineTo(xx+33,yy+9);ctx.moveTo(xx+29,yy+17);ctx.lineTo(xx+36,yy+29);ctx.stroke()}
 if(n<.075){ctx.fillStyle='#8e2f425a';ctx.beginPath();ctx.ellipse(xx+22,yy+24,16,7,n*12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ba51551a';ctx.fillRect(xx+8,yy+19,4,4)}
 if(n>.69&&n<.75){ctx.strokeStyle='#d0d5a333';ctx.beginPath();ctx.arc(xx+24,yy+24,12,Math.PI*.2,Math.PI*1.5);ctx.stroke()}
 if(n>.94){ctx.fillStyle=theme.accent;ctx.globalAlpha=.13;ctx.fillRect(xx+5,yy+5,38,3);ctx.globalAlpha=1}
 if(p>.984){ctx.strokeStyle='#d4b75b66';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<3;i++){ctx.moveTo(xx+8+i*12,yy+35);ctx.lineTo(xx+15+i*12,yy+25)}ctx.stroke()}
 if(t===2){
  ctx.fillStyle='#081114';ctx.fillRect(xx+5,yy+6,38,37);
  ctx.fillStyle=theme.wall;ctx.fillRect(xx+7,yy+8,34,32);
  ctx.fillStyle='#02090b';ctx.fillRect(xx+10,yy+13,28,20);
  ctx.fillStyle=theme.accent;ctx.globalAlpha=.32+Math.sin(S.elapsed*3+n*8)*.22;
  ctx.fillRect(xx+13,yy+16,22,3);ctx.fillRect(xx+13,yy+23,14,2);ctx.globalAlpha=1;
  ctx.fillStyle='#c3d1bf';ctx.fillRect(xx+30,yy+36,6,3);
  ctx.strokeStyle='#0b1014';ctx.lineWidth=2;ctx.strokeRect(xx+7,yy+8,34,32);
 }
}
const actorSprites={};
if(typeof Image!=='undefined')for(const name of ['guard','walker','runner','brute','boss']){
 const sprite=new Image();sprite.decoding='async';sprite.src='./assets/'+name+'.svg';actorSprites[name]=sprite
}
function drawActor(x,y,angle,kind,phase=0,hit=false){
 const sprite=actorSprites[kind==='player'?'guard':kind];
 if(sprite&&sprite.complete&&sprite.naturalWidth){
  const size=kind==='boss'?130:kind==='brute'?92:kind==='runner'?62:kind==='player'?76:72;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  const bob=Math.sin(phase*2)*(kind==='player'?1.4:1.7);
  ctx.globalAlpha=hit?.72:1;
  ctx.drawImage(sprite,-size/2,-size/2+bob,size,size);
  ctx.restore();return
 }
 const boss=kind==='boss',brute=kind==='brute',runner=kind==='runner',player=kind==='player';
 const scale=boss?1.9:brute?1.35:runner?.84:1;
 const suit=player?'#2c5771':boss?'#742c43':brute?'#687550':runner?'#8c8a48':'#537660';
 const skin=player?'#cbb49a':boss?'#a5878b':'#91a88c';
 const gait=Math.sin(phase*2)*5;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 // Contact shadow and independently animated boots
 ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(-2,6,27,18,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#111719';ctx.fillRect(-19,-16+gait,13,9);ctx.fillRect(-19,7-gait,13,9);
 ctx.fillStyle=player?'#273b49':'#30332f';
 ctx.beginPath();ctx.ellipse(-8,-10+gait/3,12,8,0,0,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.ellipse(-8,10-gait/3,12,8,0,0,Math.PI*2);ctx.fill();
 // Arms under torso
 ctx.strokeStyle=player?'#384b57':skin;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(-6,-11);ctx.lineTo(12,-18+gait*.45);ctx.moveTo(-6,11);ctx.lineTo(12,18-gait*.45);ctx.stroke();
 // Torso with harness / hazard highlights
 ctx.fillStyle=hit?'#e8ffff':suit;ctx.beginPath();ctx.ellipse(0,0,17,14,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=player?'#7194a0':'#263c35';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,-9);ctx.lineTo(9,9);ctx.moveTo(-9,9);ctx.lineTo(9,-9);ctx.stroke();
 ctx.fillStyle=player?'#8ca5a8':'#403e32';ctx.fillRect(-10,-5,6,10);
 // Head: pale infected with emissive eyes; security guard's teal helmet
 ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(14,0,10,9,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=player?'#0c222c':boss?'#f36277':'#fa534a';ctx.fillRect(19,-6,3,4);ctx.fillRect(19,3,3,4);
 if(player){
  ctx.fillStyle='#1d3647';ctx.beginPath();ctx.arc(12,0,10,Math.PI*.68,Math.PI*1.4);ctx.fill();
  ctx.fillStyle='#081116';ctx.fillRect(4,-6,15,4);
  ctx.fillStyle='#c8eaf3';ctx.fillRect(18,-4,12,8);
  ctx.fillStyle='#48677d';ctx.fillRect(-12,-10,6,20);
 }else{
  ctx.fillStyle='#27332d';ctx.fillRect(8,-9,8,3);
  if(brute||boss){ctx.strokeStyle=boss?'#bd5267':'#76835d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-10,-14);ctx.lineTo(-24,-24);ctx.moveTo(-10,14);ctx.lineTo(-24,24);ctx.stroke()}
  if(runner){ctx.fillStyle='#c0bc67';ctx.fillRect(-12,-4,8,8)}
 }
 ctx.restore()
}
function drawWorld(){ctx.fillStyle='#060f13';ctx.fillRect(0,0,W,H);const p=S.player||{x:3.5*TILE,y:3.5*TILE,aim:0};S.view.x=clamp(p.x-W/2,0,Math.max(0,COLS*TILE-W));S.view.y=clamp(p.y-H/2,0,Math.max(0,ROWS*TILE-H));ctx.save();if(S.shake>0)ctx.translate(rand(-S.shake,S.shake),rand(-S.shake,S.shake));ctx.translate(-S.view.x,-S.view.y);const left=clamp(Math.floor(S.view.x/TILE)-1,0,COLS-1),top=clamp(Math.floor(S.view.y/TILE)-1,0,ROWS-1),right=clamp(Math.ceil((S.view.x+W)/TILE)+1,0,COLS),bottom=clamp(Math.ceil((S.view.y+H)/TILE)+1,0,ROWS);for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)tileDraw(x,y,S.map[y][x]);
const active=S.cells.every(c=>c.taken)&&S.bossDefeated;const beacon=.7+.3*Math.sin(S.elapsed*5);ctx.save();ctx.globalAlpha=beacon;ctx.shadowColor=active?'#4dceff':'#3c6073';ctx.shadowBlur=active?24:5;ctx.fillStyle=active?'#209bc2':'#235368';ctx.fillRect(S.exit.x-29,S.exit.y-36,58,72);ctx.fillStyle=active?'#9beaff':'#69949e';ctx.fillRect(S.exit.x-19,S.exit.y-29,38,54);ctx.fillStyle='#0b1c29';ctx.fillRect(S.exit.x-14,S.exit.y-24,28,44);ctx.fillStyle=active?'#73ecf9':'#324850';ctx.fillRect(S.exit.x-25,S.exit.y-30,4,60);ctx.fillRect(S.exit.x+21,S.exit.y-30,4,60);ctx.textAlign='center';ctx.font='11px monospace';ctx.fillStyle='#fff';ctx.fillText('EXIT',S.exit.x,S.exit.y-43);ctx.restore();
for(const trap of S.hazards){const hot=Math.sin(trap.phase*2.6)>.62;ctx.fillStyle=hot?'#b95839':'#513e29';ctx.beginPath();ctx.arc(trap.x,trap.y,trap.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle=hot?'#ffc670':'#73624e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(trap.x,trap.y,trap.r-6,0,Math.PI*2);ctx.stroke();if(hot){ctx.shadowColor='#ff8b45';ctx.shadowBlur=20;ctx.fillStyle='#ffd76d';ctx.fillRect(trap.x-4,trap.y-4,8,8);ctx.shadowBlur=0}}for(const c of S.cells)if(!c.taken){const r=13+Math.sin(performance.now()/250)*2;ctx.shadowColor='#5aff9b';ctx.shadowBlur=22;ctx.fillStyle='#4aff94';ctx.fillRect(c.x-r/2,c.y-r/2,r,r);ctx.shadowBlur=0;ctx.strokeStyle='#baffd3';ctx.strokeRect(c.x-13,c.y-13,26,26);ctx.shadowColor='#8effa6';ctx.shadowBlur=0;ctx.fillStyle='#a8ffce';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('CELL',c.x,c.y-22)}
for(const log of S.logs)if(!log.read){
 ctx.save();ctx.translate(log.x,log.y);
 ctx.shadowColor='#73c2fd';ctx.shadowBlur=12;
 ctx.fillStyle='#234963';ctx.fillRect(-13,-15,26,30);
 ctx.shadowBlur=0;ctx.strokeStyle='#92dffc';ctx.lineWidth=2;ctx.strokeRect(-13,-15,26,30);
 ctx.fillStyle='#9fe9ff';ctx.fillRect(-8,-8,16,3);ctx.fillRect(-8,-1,12,2);ctx.fillRect(-8,6,15,2);
 ctx.restore()
}
for(const a of S.pickups){const isMed=a.type==='med',pulse=Math.sin(S.elapsed*4+a.x)*2;ctx.save();ctx.translate(a.x,a.y+pulse);ctx.shadowColor=isMed?'#f16c7d':'#dfc36b';ctx.shadowBlur=13;ctx.fillStyle=isMed?'#a94757':'#a89042';ctx.fillRect(-13,-11,26,22);ctx.shadowBlur=0;ctx.strokeStyle=isMed?'#ffcad0':'#f8eab1';ctx.lineWidth=2;ctx.strokeRect(-13,-11,26,22);ctx.fillStyle='#182a2b';ctx.fillRect(-9,-7,18,14);ctx.fillStyle=isMed?'#ffbec5':'#ffeda4';if(isMed){ctx.fillRect(-2,-6,4,12);ctx.fillRect(-6,-2,12,4)}else{ctx.fillRect(-6,-3,12,6)}ctx.restore()}
for(const z of S.entities){drawActor(z.x,z.y,Math.atan2(p.y-z.y,p.x-z.x),z.type,z.phase,z.blink>0);if(z.type==='boss'){ctx.textAlign='center';ctx.fillStyle='#14070c';ctx.fillRect(z.x-39,z.y-69,78,8);ctx.fillStyle='#ef6b80';ctx.fillRect(z.x-39,z.y-69,78*Math.max(0,z.hp/z.maxHp),8);ctx.font='bold 11px monospace';ctx.fillStyle='#ffd0d4';ctx.fillText('WARDEN',z.x,z.y-75)}}
for(const b of S.bullets){ctx.strokeStyle='#ffbc68';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x-b.vx*.018,b.y-b.vy*.018);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.fillStyle='#fff4bc';ctx.beginPath();ctx.arc(b.x,b.y,3.2,0,Math.PI*2);ctx.fill()}
for(const a of S.particles){ctx.globalAlpha=Math.min(1,a.life*3);ctx.fillStyle=a.color;ctx.fillRect(a.x,a.y,4,4)}ctx.globalAlpha=1;
drawActor(p.x,p.y,p.aim,'player',S.movePhase,p.invuln>0&&Math.floor(performance.now()/100)%2===0);
if(S.flashShot>0){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.aim);ctx.fillStyle='rgba(255,237,168,'+Math.min(1,S.flashShot*13)+')';ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(51,-12);ctx.lineTo(44,0);ctx.lineTo(53,11);ctx.closePath();ctx.fill();ctx.restore()}
ctx.restore();
if(S.mode==='playing'){ctx.save();const px=p.x-S.view.x,py=p.y-S.view.y;const levels=[.38,.55,.69],alpha=levels[S.brightness];const glow=ctx.createRadialGradient(px,py,50*dpr,px,py,(S.night===1?670:570)*dpr);glow.addColorStop(0,'rgba(0,0,0,.01)');glow.addColorStop(.40,'rgba(0,0,0,.09)');glow.addColorStop(1,'rgba(0,0,0,'+alpha+')');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);ctx.restore();
ctx.fillStyle='#ffffff';ctx.globalAlpha=.025;for(let i=0;i<40;i++)ctx.fillRect(rand(0,W),rand(0,H),rand(1,12),1);ctx.globalAlpha=1;drawAtmosphere();drawNavigation();drawMap();if(S.flash>0){ctx.fillStyle='rgba(220,40,45,'+Math.min(.25,S.flash*.7)+')';ctx.fillRect(0,0,W,H)}}}
function drawAtmosphere(){
 const t=S.elapsed,theme=S.theme||THEMES[0];
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<9;i++){const ax=((i*337+Math.sin(t*.12+i)*90)*dpr)%Math.max(1,W),ay=((i*127+Math.cos(t*.10+i)*100)*dpr)%Math.max(1,H);const r=(110+i*13)*dpr;const fog=ctx.createRadialGradient(ax,ay,1,ax,ay,r);fog.addColorStop(0,'#839b9510');fog.addColorStop(1,'#839b9500');ctx.fillStyle=fog;ctx.fillRect(ax-r,ay-r,r*2,r*2)}
 ctx.restore();
 const pulse=Math.sin(t*1.8+S.night)*.5+.5;
 if(pulse>.94){ctx.fillStyle='rgba(169,32,48,'+(pulse-.94)*.3+')';ctx.fillRect(0,0,W,H)}
 ctx.save();ctx.textAlign='left';ctx.font=(11*dpr)+'px monospace';ctx.fillStyle=theme.accent;ctx.globalAlpha=.8;ctx.fillText(theme.name+' / CONTAINMENT STATUS: RED',14*dpr,H-18*dpr);ctx.restore();
}
function drawNavigation(){
 if(S.mode!=='playing')return;
 const p=S.player,target=S.cells.find(c=>!c.taken)||(!S.bossDefeated?S.entities.find(e=>e.type==='boss'):S.exit);
 if(!target)return;
 if(S.guide.target!==target||S.guide.cooldown<=0){S.guide.target=target;S.guide.path=findPath(p.x,p.y,target.x,target.y);S.guide.cooldown=.7}
 const path=S.guide.path,next=path.find(point=>dist(point,p)>TILE*.55)||target;
 const angle=Math.atan2(next.y-p.y,next.x-p.x),meters=Math.round(dist(target,p)/TILE);
 const px=p.x-S.view.x,py=p.y-S.view.y,r=57*dpr;
 ctx.save();ctx.translate(px+Math.cos(angle)*r,py+Math.sin(angle)*r);ctx.rotate(angle);
 ctx.shadowColor='#79f5b8';ctx.shadowBlur=11*dpr;ctx.fillStyle=S.cells.includes(target)?'#adffca':'#78deff';
 ctx.beginPath();ctx.moveTo(14*dpr,0);ctx.lineTo(-8*dpr,-8*dpr);ctx.lineTo(-8*dpr,8*dpr);ctx.closePath();ctx.fill();ctx.restore();
 // Navigation ribbon marks the next walkable corridor rather than pointing through walls.
 ctx.save();ctx.globalAlpha=.33;ctx.strokeStyle=S.cells.includes(target)?'#7cf0ab':'#6dc9fc';ctx.lineWidth=2*dpr;ctx.setLineDash([4*dpr,9*dpr]);
 ctx.beginPath();ctx.moveTo(px,py);for(const point of path.slice(0,9))ctx.lineTo(point.x-S.view.x,point.y-S.view.y);ctx.stroke();ctx.setLineDash([]);ctx.restore();
 const isBoss=!S.cells.includes(target)&&target!==S.exit;
 ctx.fillStyle='#d2f4df';ctx.font=(12*dpr)+'px monospace';ctx.textAlign='left';
 ctx.fillText((S.cells.includes(target)?'CELL':isBoss?'BOSS':'EXIT')+' • '+meters+' tiles',15*dpr,Math.min(H-34*dpr,114*dpr));
}
function drawMap(){const mw=140*dpr,mh=99*dpr,x=W-mw-12*dpr,y=H-mh-92*dpr,sx=mw/(COLS*TILE),sy=mh/(ROWS*TILE);ctx.fillStyle='#000b';ctx.fillRect(x-4,y-4,mw+8,mh+8);for(let gy=0;gy<ROWS;gy++)for(let gx=0;gx<COLS;gx++)if(S.map[gy][gx]===1){ctx.fillStyle='#617470';ctx.fillRect(x+gx*TILE*sx,y+gy*TILE*sy,TILE*sx,TILE*sy)}const dot=(a,c,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+a.x*sx,y+a.y*sy,r*dpr,0,Math.PI*2);ctx.fill()};for(const c of S.cells)if(!c.taken)dot(c,'#77ff9e',2);dot(S.exit,'#53d8ff',3);for(const z of S.entities)if(z.type==='boss')dot(z,'#ff5164',4);dot(S.player,'#ffffff',3)}
function render(){if(S.mode==='menu'){ctx.fillStyle='#061114';ctx.fillRect(0,0,W,H);const grad=ctx.createRadialGradient(W*.6,H*.5,40,W*.6,H*.5,W*.9);grad.addColorStop(0,'#203b38');grad.addColorStop(1,'#03070b');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.fillStyle='#3c6863';ctx.font=Math.max(40,90*dpr)+'px monospace';ctx.textAlign='center';ctx.fillText('404',W*.74,H*.60)}else drawWorld()}
function loop(t){const dt=Math.min(.05,(t-(S.prev||t))/1000);S.prev=t;update(dt);render();requestAnimationFrame(loop)}
$('start').onclick=()=>start(storeGet('ns404-night',1));const restartFromFirst=()=>{S.perks={armor:0,power:0,speed:0};storeSet('ns404-run-upgrades',S.perks);start(1);message('NEW RUN — NIGHT 1. YOUR UNLOCKED LEVELS ARE PRESERVED.',4)};for(const id of ['restartFirst','pauseRestartFirst','resultRestartFirst'])$(id).onclick=restartFromFirst;$('help').onclick=()=>panel('helpScreen');$('helpBack').onclick=menu;$('pause').onclick=()=>{if(S.mode==='playing')setMode('paused')};$('resume').onclick=()=>setMode('playing');$('quit').onclick=menu;$('resultMenu').onclick=menu;$('again').onclick=()=>{if(S.mode==='finished'&&S.night===LEVELS&&S.nextNight===1){S.perks={armor:0,power:0,speed:0};storeSet('ns404-run-upgrades',S.perks)}start(S.nextNight||S.night)};
for(const [id,key] of [['upgradeArmor','armor'],['upgradePower','power'],['upgradeSpeed','speed']]){
 $(id).onclick=()=>{if(S.mode!=='finished'||S.upgradeSelected)return;S.perks[key]=Math.min(5,(S.perks[key]||0)+1);storeSet('ns404-run-upgrades',S.perks);S.upgradeSelected=key;
 for(const b of $('upgradeChoices').querySelectorAll('button'))b.disabled=true;
 $(id).textContent='SELECTED ✓';reward('UPGRADE ACQUIRED');message('PERMANENT FOR THIS RUN: '+key.toUpperCase(),3)};
}$('audio').onclick=()=>{S.muted=!S.muted;$('audio').textContent=S.muted?'SOUND OFF':'SOUND ON';if(window.NightAudio)window.NightAudio.mute(S.muted)};
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();S.keys[e.code]=true;if(e.repeat)return;if(S.mode==='playing'){if(e.code==='KeyE')interact();if(e.code==='KeyR')reload();if(e.code==='ShiftLeft'||e.code==='ShiftRight')dash();if(e.code==='Space')shoot();if(e.code==='Escape')setMode('paused')}else if(S.mode==='paused'&&e.code==='Escape')setMode('playing')});addEventListener('keyup',e=>{S.keys[e.code]=false});addEventListener('blur',()=>{S.keys={};S.firing=false;if(S.mode==='playing')setMode('paused')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.mode==='playing'){S.keys={};S.firing=false;setMode('paused')}});
document.addEventListener('touchend',()=>{if(window.NightAudio&&window.NightAudio.resume)window.NightAudio.resume()},{passive:true});
canvas.addEventListener('pointermove',e=>{const bounds=canvas.getBoundingClientRect();S.pointer.x=(e.clientX-bounds.left)*dpr;S.pointer.y=(e.clientY-bounds.top)*dpr;S.pointer.active=true});canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&S.mode==='playing'){const bounds=canvas.getBoundingClientRect();S.pointer.x=(e.clientX-bounds.left)*dpr;S.pointer.y=(e.clientY-bounds.top)*dpr;S.firing=true;shoot()}});addEventListener('pointerup',()=>S.firing=false);
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();S.firing=true;shoot()});for(const ev of ['pointerup','pointercancel','pointerleave'])$('fire').addEventListener(ev,()=>S.firing=false);$('interact').onclick=interact;$('reload').onclick=reload;const dashBtn=$('dash');if(dashBtn)dashBtn.onclick=dash;
const pad=$('pad'),stick=$('stick');function joy(e){const r=pad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.max(1,Math.hypot(dx,dy)),max=43,k=Math.min(max,len)/len;S.joy={x:dx/Math.max(43,len),y:dy/Math.max(43,len)};stick.style.transform='translate('+(dx*k)+'px,'+(dy*k)+'px)'}function joyOff(){S.joy={x:0,y:0};stick.style.transform='translate(0,0)'}pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);joy(e)});pad.addEventListener('pointermove',e=>{if(pad.hasPointerCapture(e.pointerId))joy(e)});pad.addEventListener('pointerup',joyOff);pad.addEventListener('pointercancel',joyOff);
$('brightness').onclick=()=>{S.brightness=(S.brightness+1)%3;storeSet('ns404-brightness',S.brightness);refreshBrightness()};function refreshBrightness(){$('brightness').textContent=['LIGHT: BRIGHT','LIGHT: NORMAL','LIGHT: DARK'][S.brightness]}S.brightness=storeGet('ns404-brightness',0);refreshBrightness();menu();requestAnimationFrame(loop);
})();