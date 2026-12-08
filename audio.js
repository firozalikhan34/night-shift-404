/* Original procedural horror audio for Night Shift 404. No external audio assets. */
(()=>{'use strict';
const A=window.AudioContext||window.webkitAudioContext;
let ctx=null,master=null,drone=[],noise=null,noiseGain=null,enabled=true,active=false,lastBeat=0,lastCreak=0;
function ensure(){if(!A)return false;try{if(ctx){if(ctx.state==='suspended')ctx.resume();return true}ctx=new A();master=ctx.createGain();master.gain.value=.30;master.connect(ctx.destination);
const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=430;low.connect(master);
for(const [f,v,t] of [[48,.13,'sine'],[49.1,.065,'sine'],[74,.045,'triangle']]){const o=ctx.createOscillator(),g=ctx.createGain();o.type=t;o.frequency.value=f;g.gain.value=0;o.connect(g).connect(low);o.start();drone.push({o,g,target:v})}
const length=Math.floor(ctx.sampleRate*2),buffer=ctx.createBuffer(1,length,ctx.sampleRate),out=buffer.getChannelData(0);let value=0;for(let i=0;i<length;i++){value=(value+(Math.random()*2-1)*.07)*.995;out[i]=value}
noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=460;noiseGain=ctx.createGain();noiseGain.gain.value=0;noise.connect(f).connect(noiseGain).connect(master);noise.start();return true}catch{return false}}
function envelope(freq,d=.3,vol=.08,type='sawtooth',endFreq){if(!enabled||!ensure())return;try{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq||freq*.55),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d+.02)}catch{}}
function play(event){switch(event){
case 'shot':envelope(170,.19,.13,'sawtooth',42);envelope(46,.24,.10,'triangle',24);break;
case 'growl':envelope(66,.65,.09,'sawtooth',34);break;
case 'hurt':envelope(110,.5,.15,'sawtooth',30);break;
case 'collect':envelope(520,.18,.07,'sine',600);envelope(760,.38,.05,'sine',940);break;
case 'step':envelope(63,.085,.018,'triangle',38);break;
case 'reload':envelope(350,.12,.03,'square',180);break;
case 'boss':envelope(72,1.9,.20,'sawtooth',23);envelope(180,1.5,.08,'sine',60);break;
case 'danger':envelope(78,.27,.055,'sine',45);envelope(60,.32,.05,'sine',35);break;
case 'win':envelope(440,.5,.075,'sine',620);envelope(660,.8,.07,'sine',880);break;
case 'fail':envelope(90,1.3,.14,'sawtooth',24);break;
case 'creak':envelope(260,.8,.035,'sawtooth',43);break;
}}
function start(){if(!ensure())return;active=true;for(const x of drone)x.g.gain.setTargetAtTime(x.target,ctx.currentTime,.9);noiseGain.gain.setTargetAtTime(.12,ctx.currentTime,1)}
function stop(){active=false;if(!ctx)return;for(const x of drone)x.g.gain.setTargetAtTime(0,ctx.currentTime,.25);noiseGain.gain.setTargetAtTime(0,ctx.currentTime,.25)}
function update(time,danger){if(!active||!enabled||!ctx)return;try{if(time-lastBeat>(danger?1.05:2.3)){lastBeat=time;if(danger)play('danger');else envelope(47,.15,.016,'sine',38)}if(time-lastCreak>9+((Math.sin(time)*.5+.5)*8)){lastCreak=time;play('creak')}const level=danger?.2:.12;noiseGain.gain.setTargetAtTime(level,ctx.currentTime,.5)}catch{}}
function mute(flag){enabled=!flag;if(master)master.gain.setTargetAtTime(enabled?.3:0,ctx.currentTime,.06)}
function resume(){if(ctx&&(ctx.state==='suspended'||ctx.state==='interrupted'))ctx.resume().catch(()=>{})}
window.NightAudio={start,stop,play,update,mute,resume};
})();