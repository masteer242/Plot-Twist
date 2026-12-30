/* ---------- Sound: everything is synthesised in the browser ---------- */
let AC=null,mute=false,muzak=0;const AU={};
function startAudio(){if(AC){AC.resume&&AC.resume();return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const G=(v,to)=>{const g=AC.createGain();g.gain.value=v;g.connect(to);return g;},LP=(f,to)=>{const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=.4;b.connect(to);return b;};
  const lim=AC.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.connect(AC.destination);AU.master=G(1,lim);AU.sfx=G(SET.sfx,AU.master);AU.amb=G(SET.amb,AU.master);AU.music=G(SET.music,AU.master);
  // big-hall echo
  const n=AC.sampleRate*1.7|0,ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=((Math.random()*2-1)-l)*(.75-.6*t);d[i]=l*Math.pow(1-t,2.6);}}AU.rev=AC.createConvolver();AU.rev.buffer=ir;AU.wet=G(.3,AU.master);AU.rev.connect(AU.wet);AU.send=G(.25,AU.rev);AU.sfx.connect(AU.send);
  nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
  const loop=(buf,to,rate=1)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,Math.random()*buf.duration);return s;};
  AU.crowdG=G(0,AU.amb);AU.crowdF=LP(2600,AU.crowdG);const cs=G(.35,AU.rev);AU.crowdF.connect(cs);loop(babble(),AU.crowdF);
  AU.windG=G(0,AU.amb);loop(nb,LP(420,AU.windG),.5);AU.humG=G(0,AU.amb);{const o=AC.createOscillator(),p=AC.createOscillator();o.frequency.value=100;p.frequency.value=200.6;const q=G(.25,AU.humG);o.connect(AU.humG);p.connect(q);o.start();p.start();}
  // spray can: hiss plus a low rush of gas
  AU.spG=G(0,AU.sfx);{const h=AC.createBiquadFilter();h.type='highpass';h.frequency.value=3800;const pk=AC.createBiquadFilter();pk.type='peaking';pk.frequency.value=6800;pk.gain.value=9;h.connect(pk).connect(AU.spG);loop(nb,h);const lo=G(.35,AU.spG);loop(nb,LP(900,lo),.8);AU.spF=pk;}
  AU.enG=G(0,AU.sfx);AU.enF=LP(420,AU.enG);AU.en=[1,2.01,.5].map((k,i)=>{const o=AC.createOscillator();o.type=i===2?'square':'sawtooth';o.frequency.value=50*k;const g=G([.5,.22,.35][i],AU.enF);o.connect(g);o.start();return [o,k];});
  AU.lounge=G(1,AU.music);AU.loF=LP(3000,AU.lounge);AU.loF.connect(G(.4,AU.rev));AU.chase=G(0,AU.music);AU.chF=LP(900,AU.chase);AU.nextT=AC.currentTime+.1;AU.st=0;}
function babble(){ // a room full of people: a dozen synthetic voices with moving vowels
  const R=22050,L=R*7,X=R*.6|0,o=new Float32Array(L+X);for(let v=0;v<13;v++){const f0=95+Math.random()*135,amp=.35+Math.random()*.65;let ph=0,a=0,ta=0,left=0,y1=0,y2=0,z1=0,z2=0,F1=500,F2=1400,t1=500,t2=1400,pit=1;
    for(let i=0;i<o.length;i++){if(--left<0){left=R*(.09+Math.random()*.17);ta=Math.random()<.24?0:.4+Math.random()*.6;t1=280+Math.random()*560;t2=850+Math.random()*1500;pit=.88+Math.random()*.3;if(Math.random()<.06){ta=0;left=R*(.4+Math.random()*1.1);}}
      a+=(ta-a)*.0011;F1+=(t1-F1)*.0014;F2+=(t2-F2)*.0014;ph+=f0*pit/R;if(ph>1)ph-=1;const s=(1-2*ph)*.55+(Math.random()-.5)*.5,r=.965,c1=2*r*Math.cos(6.283*F1/R),c2=2*r*Math.cos(6.283*F2/R),y=s+c1*y1-r*r*y2,z=s+c2*z1-r*r*z2;y2=y1;y1=y;z2=z1;z1=z;o[i]+=(y*.05+z*.028)*a*amp;}}
  for(let i=0;i<X;i++){const k=i/X;o[i]=o[i]*k+o[L+i]*(1-k);}let m=0;for(let i=0;i<L;i++)m=Math.max(m,Math.abs(o[i]));const b=AC.createBuffer(1,L,R),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=o[i]/m*.8;return b;}
const env=(g,t,v,d,a=.004)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);};
function tone(f,d,type,v,to,at,out){const o=AC.createOscillator(),g=AC.createGain(),t=at||AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,v,d);o.connect(g).connect(out||AU.sfx);o.start(t);o.stop(t+d+.05);}
function beep(f,d=.08,type='sine',v=.12,to){if(!AC||mute)return;tone(f,d,type,v,to);}
let nb;function burstN(d,v,f,q=1,at,out,type='bandpass'){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),t=at||AC.currentTime;s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=q;env(g,t,v,d,.002);s.connect(b).connect(g).connect(out||AU.sfx);s.start(t,Math.random()*1.4,d+.1);}
function hiss(d=.12,v=.05,f=5000){if(!AC||mute)return;burstN(d,v,f);}
const pan=(x,z,near=16)=>{const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz);if(d>near)return null;const p=AC.createStereoPanner?AC.createStereoPanner():null,g=AC.createGain(),b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=lineFree(opaque,me.x,me.z,x,z)?9000/(1+d*.18):480;g.gain.value=(1-d/near)**2;if(p){p.pan.value=clamp((dx*Math.cos(me.yaw)-dz*Math.sin(me.yaw))/Math.max(d,1),-1,1)*.8;b.connect(g).connect(p).connect(AU.sfx);}else b.connect(g).connect(AU.sfx);return b;};
// till: drawer thud, bell and coins, layered
const cash=()=>{if(!AC||mute)return;const t=AC.currentTime;burstN(.05,.16,2600,2,t);burstN(.16,.22,260,1,t+.06);[1,2.76,5.4,8.93].forEach((k,i)=>tone(1240*k,.75-i*.14,'sine',.075/(i+1),0,t+.07));for(let i=0;i<5;i++){const f=3100+Math.random()*2600;tone(f,.09+Math.random()*.08,'triangle',.022,0,t+.13+i*.035+Math.random()*.02);}};
const scanSnd=()=>{if(!AC||mute)return;const t=AC.currentTime;tone(1975,.085,'square',.035,0,t);tone(1975,.085,'sine',.06,0,t);burstN(.04,.05,900,1,t+.02);};
const keySnd=()=>{if(!AC||mute)return;const t=AC.currentTime;burstN(.018,.14,3300,3,t);burstN(.03,.08,700,2,t+.012);tone(1320,.045,'sine',.03,0,t);};
const coinSnd=v=>{if(!AC||mute)return;const t=AC.currentTime;if(v>=500){burstN(.13,.09,4200,.8,t);burstN(.09,.06,2300,1,t+.07);}else{const f=4300-Math.log(v+2)*330;tone(f,.16,'sine',.06,0,t);tone(f*1.51,.11,'sine',.035,0,t);tone(f*1.02,.1,'sine',.03,0,t+.055);}};
const cardSnd=()=>{if(!AC||mute)return;const t=AC.currentTime;tone(1568,.1,'sine',.1,0,t);tone(2093,.2,'sine',.1,0,t+.12);};
const whistle=()=>{if(!AC||mute)return;const t=AC.currentTime;for(let i=0;i<2;i++){const s=t+i*.34,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.type='triangle';o.frequency.value=2520;l.frequency.value=34;lg.gain.value=130;l.connect(lg).connect(o.frequency);env(g,s,.13,.26,.015);o.connect(g).connect(AU.sfx);o.start(s);l.start(s);o.stop(s+.32);l.stop(s+.32);burstN(.24,.05,2600,4,s);}};
const canShake=()=>{if(!AC||mute)return;const t=AC.currentTime;for(let i=0;i<7;i++){const s=t+i*.075+Math.random()*.012;tone(2300+Math.random()*900,.045,'triangle',.05,0,s);burstN(.02,.07,3800,5,s);}};
let sprayHold=0;const spraySnd=()=>{sprayHold=.13;};
/* footsteps depend on what you walk on */
function ground(x,z){if(me.jail)return'stone';if(x>-36.2){const i=plotAt(x,z);if(i<0)return'hall';const v=claims[i]&&claims[i].v;return Math.abs(z)>FRONT+D?'stone':v&&COLK[v.floor]===KIND.wood?'wood':'tile';}if(x<-56&&x>-106&&z>1&&z<49)return z>13&&z<35&&x>-96&&x<-65?'grass':XMAS?'snow':'grass';return XMAS&&x<-56?'snow':'road';}
function foot(kind,run,out,v=1){const t=AC.currentTime,k=v*(run?1.35:1)*(.85+Math.random()*.3),p=.92+Math.random()*.16;
  if(kind==='hall'||kind==='tile'){tone(150*p,.05,'sine',.13*k,70,t,out);burstN(.028,.16*k,1900*p,1.4,t,out);burstN(.05,.07*k,520*p,1,t+.035,out);}
  else if(kind==='wood'){tone(118*p,.09,'sine',.2*k,62,t,out);burstN(.05,.13*k,430*p,1.6,t,out);burstN(.03,.05*k,1500*p,1,t+.05,out);}
  else if(kind==='grass'){burstN(.11,.09*k,1100*p,.6,t,out);burstN(.07,.05*k,3400*p,.7,t+.05,out);}
  else if(kind==='snow'){for(let i=0;i<4;i++)burstN(.045,.1*k,(1500+i*420)*p,1.5,t+i*.028,out);tone(90,.07,'sine',.07*k,55,t,out);}
  else{burstN(.055,.13*k,820*p,.8,t,out);burstN(.05,.06*k,2700*p,.9,t+.03,out);tone(105*p,.05,'sine',.09*k,60,t,out);}}
const footstep=run=>{if(AC&&!mute)foot(ground(me.x,me.z),run);};
let npcT=0;function npcSteps(dt){npcT-=dt;if(npcT>0)return;npcT=.24+Math.random()*.1;let n=null,bd=7;for(const o of [...npcs,...staff,...cops,...crooks]){if(!o.path&&o.mode!=='patrol')continue;const d=Math.hypot(o.x-me.x,o.z-me.z);if(d<bd&&Math.random()<.7){bd=d;n=o;}}if(n){const p=pan(n.x,n.z,8);p&&foot(ground(n.x,n.z),n.mode==='chase',p,.55);}}
/* music: lounge in the mall; a fast minor groove takes over while security is after you */
const CH=[[57,60,64,67,71],[62,65,69,72,76],[55,59,62,65,69],[60,64,67,71,74]], hz=n=>440*2**((n-69)/12);
const ep=(n,t,d,v)=>{const o=hz(n);tone(o,d,'sine',v,0,t,AU.loF);tone(o*2,d*.45,'sine',v*.28,0,t,AU.loF);tone(o*7,.06,'sine',v*.1,0,t,AU.loF);};
function musicStep(t,chase){const s=AU.st++;
  if(!chase){const i=s%16,c=CH[(s>>4)%4];if(i===0||i===10)c.slice(0,4).forEach((n,k)=>ep(n,t+k*.012,i?1:2.2,.042));if([0,6,10].includes(i))tone(hz(c[0]-24+(i===6?7:0)),.5,'triangle',.12,0,t,AU.loF);if(i%4===2)burstN(.05,.022,7000,1,t,AU.loF);if(i%8===4)burstN(.09,.03,2300,.7,t,AU.loF);if([3,7,8,12,14].includes(i)&&Math.random()<.62)ep(pick(c)+12,t,.55,.036);return .163;}
  const i=s%16,bar=(s>>4)%4,root=[45,45,41,43][bar],seq=[0,0,12,0,0,10,0,7,0,0,12,0,3,0,7,10];tone(hz(root+seq[i]-12),.13,'sawtooth',.13,0,t,AU.chF);tone(hz(root-12+seq[i]),.11,'square',.05,0,t,AU.chF);if(i%4===0){tone(130,.14,'sine',.42,42,t,AU.chase);burstN(.015,.08,3000,1,t,AU.chase);}if(i%8===4){burstN(.13,.16,1900,.8,t,AU.chase);tone(210,.07,'triangle',.1,120,t,AU.chase);}burstN(i%4===2?.07:.025,i%2?.022:.04,8600,1,t,AU.chase);
  if(i===0||i===6||i===12)[0,3,7].forEach(k=>tone(hz(root+24+k),.16,'sawtooth',.03,0,t,AU.chase));if(bar===3&&i>=8)tone(hz(69+(i-8)),.09,'square',.028,0,t,AU.chase);return .101;}
function zone(){if(me.jail)return'jail';if(drive)return'car';if(me.x<-36.6)return'out';const i=plotAt(me.x,me.z);return i<0?'mall':Math.abs(me.z)>FRONT+D?'store':'shop';}
// [crowd volume, crowd filter, music filter, echo, wind]
const ZONES={mall:[.5,2700,3400,.42,0],shop:[.2,560,1000,.12,0],store:[.2,230,380,.07,0],jail:[.17,260,300,.5,0],out:[.05,170,170,.05,.32],car:[.02,150,140,.02,.12]};
let auT=0;function stepAudio(dt){if(!AC||!AU.master)return;sprayHold-=dt;const t=AC.currentTime,on=!mute&&playing&&!document.hidden,to=(p,v,k=.12)=>p.setTargetAtTime(v,t,k);
  to(AU.spG.gain,sprayHold>0&&on?.085:0,sprayHold>0?.012:.035);if(sprayHold>0)to(AU.spF.frequency,6300+Math.sin(tt*31)*500+Math.random()*500,.02);
  const run=drive?Math.abs(car.v):0;to(AU.enG.gain,drive&&on?.05+run*.0022:0,.08);if(drive){const g=1+Math.floor(run/7),f=38+(run%7)*7+g*5;AU.en.forEach(([o,k])=>to(o.frequency,f*k,.05));to(AU.enF.frequency,260+run*34,.08);}
  auT-=dt;if(auT<=0){auT=.12;const z=ZONES[zone()],busy=npcs.reduce((a,n)=>a+(Math.hypot(n.x-me.x,n.z-me.z)<22?1:0),0),lvl=.45+Math.min(1,busy/12)*.75;to(AU.master.gain,on?1:0,.05);to(AU.crowdG.gain,z[0]*lvl*(GFX.power<1?.5:1)*(ev&&ev.k==='rush'?1.35:1),.3);to(AU.crowdF.frequency,z[1],.18);to(AU.loF.frequency,z[2],.18);to(AU.wet.gain,z[3],.2);to(AU.windG.gain,z[4],.4);to(AU.humG.gain,zone()==='store'||zone()==='shop'?.007:0,.3);
    const w=wanted&&!me.jail,c=cops.filter(c=>c.mode==='chase').reduce((m,c)=>Math.min(m,Math.hypot(c.x-me.x,c.z-me.z)),30);AU.isChase=!!w;to(AU.chase.gain,w?.85:0,w?.05:.5);to(AU.lounge.gain,w||!GFX.power||GFX.power<1?0:.9,w?.08:1.2);to(AU.chF.frequency,w?700+(30-c)*110:500,.25);}
  if(on){while(AU.nextT<t+.16){if(AU.nextT<t-.3)AU.nextT=t+.05;if(AU.was!==AU.isChase){AU.was=AU.isChase;AU.st=0;if(!AU.isChase&&AU.st===0)[57,64,69,73].forEach((n,i)=>ep(n,AU.nextT+i*.05,2.4,.05));}AU.nextT+=musicStep(AU.nextT,AU.isChase);}npcSteps(dt);}else AU.nextT=t+.1;}
const setVol=()=>{if(!AC||!AU.master)return;for(const k of ['sfx','amb','music'])AU[k].gain.setTargetAtTime(SET[k],AC.currentTime,.05);};
