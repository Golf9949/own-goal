const cv=document.getElementById('c'),g=cv.getContext('2d',{alpha:false,desynchronized:true});
let PAPER='#eef0ea';const INK='#14161c',RED='#d8301c',WASH='#c6ccc6',BRUSH='"Kaushan Script","Brush Script MT",cursive',SANS='"Zen Kaku Gothic New",system-ui,sans-serif';
const GAIN=2.1,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=6.2832,rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const store={get(k,d=0){try{const v=localStorage.getItem('owngoal7.'+k);return v===null?d:+v}catch{return d}},set(k,v){try{localStorage.setItem('owngoal7.'+k,v)}catch{}}};
// ---------- layout: the bottom is anchored, taller phones see further up
let painted=0,cap=2.5,slowF=0,S=1,ox=0,oy=0,dpr=1,TOP=0,VW=W,L0=0,paper,stain,sg;
const layer=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;return c};
function size(){const old=stain;dpr=Math.min(cap,devicePixelRatio||1);const w=innerWidth,h=innerHeight;cv.width=w*dpr;cv.height=h*dpr;S=Math.min(w/W,h/690);ox=(w-W*S)/2;TOP=-clamp((h-690*S)/S,0,190);oy=h-690*S;VW=w/S;L0=-ox/S;
  paper=layer();scene(paper.getContext('2d'));stain=layer();sg=stain.getContext('2d');if(old&&old.width===stain.width&&old.height===stain.height)sg.drawImage(old,0,0);sg.setTransform(dpr*S,0,0,dpr*S,ox*dpr,oy*dpr)}
function scene(c){const s=9;let q=s;const R=()=>(q=(q*16807)%2147483647)/2147483647;c.fillStyle=PAPER;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(dpr*S,0,0,dpr*S,ox*dpr,oy*dpr);
  // paper fibres
  for(let i=0;i<420;i++){const x=L0+R()*VW,y=TOP-40+R()*900,a=R()*TAU,l=4+R()*16;c.strokeStyle=R()<.5?'rgba(90,100,95,.07)':'rgba(255,255,255,.5)';c.lineWidth=.5+R()*.7;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.6)*l*1.7,y+Math.sin(a+.6)*l*1.7);c.stroke()}
  // three washes of mountains, paler with distance, each darkest along its ridge
  [[250,70,.16,.013],[330,58,.24,.019],[415,40,.36,.028]].forEach(([y0,am,al,fr],k)=>{const f=x=>y0+Math.sin(x*fr+k*2.1)*am*.6+Math.sin(x*fr*2.3+k)*am*.32+Math.sin(x*fr*6.1+k*3)*am*.09;const gr=c.createLinearGradient(0,y0-am,0,y0+150);gr.addColorStop(0,`rgba(88,102,104,${al})`);gr.addColorStop(1,'rgba(88,102,104,0)');c.fillStyle=gr;c.beginPath();c.moveTo(L0-5,y0+160);for(let x=L0-5;x<=L0+VW+5;x+=5)c.lineTo(x,f(x));c.lineTo(L0+VW+5,y0+160);c.fill()});
  // the line you defend: one dry brush stroke
  for(let i=0;i<26;i++){c.strokeStyle=`rgba(20,22,28,${.05+R()*.16})`;c.lineWidth=.6+R()*2.2;const y=LINE+8+R()*11,x0=L0+R()*30-10,x1=L0+VW-R()*70;c.beginPath();c.moveTo(x0,y);c.bezierCurveTo(x0+120,y-5+R()*4,x1-120,y+3,x1,y-2+R()*4);c.stroke()}
  scenery(c,painted,R);
  c.setTransform(1,0,0,1,0,0)}
addEventListener('resize',()=>{size();if(sim)sim.top=TOP});
// ---------- state
let sim,mode='title',paused=false,fin=null,seen=0,runs=0,best=0,misses=0,reached=0,wins=0,gift=null,clr=null,note=null,fresh=false,nextHint=null,shopAt=0,endAt=0,muted=store.get('muted'),deadAt=0,newBest=false;
let P=[],pops=[],rings=[],slashes=[],trail=[],oldLines=[],sun={r:0,p:0},stop=0,thr=0,trauma=0,punch=0,kick=[0,0],ringFx=0,bump=0,potBump=0,potShow=0,scoreShow=0,lean=0,swing=0,slow=1,flashR=0,hold=0,tapped=0,T=0,beat=0,heat=0,scared=0,lostFx=null,seal=null,drawHint=0;
const load=()=>{seen=store.get('loop.seen');runs=store.get('loop.runs');best=store.get('best');misses=store.get('misses');reached=store.get('reached');wins=store.get('wins')};size();load();sim=new Sim(1,{top:TOP});
// ---------- sound
let ac=null,mu=null;
function wake(){try{if(!ac){ac=new(window.AudioContext||webkitAudioContext)({latencyHint:'interactive'});mu=new Music(ac);mu.vol.gain.value=muted?0:1;mu.start();
    for(let i=60;i<99;i++)setTimeout(()=>mu.pluck(i),(i-60)*12)}if(ac.state!=='running')ac.resume()}catch(e){mu=null}}
const snd=(k,...a)=>{if(mu&&ac.state==='running')try{mu[k](...a)}catch(e){console.error('sound',k,e)}};
const buzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function newRun(tut=!seen,place=0){load();gift=clr=note=hint=nextHint=null;fresh=false;hpShow=1;sim=new Sim(Date.now(),{tut,top:TOP,place});sim.sync=(d,t)=>mu&&ac.state==='running'?mu.snap(d,t):d;mode=sim.shop?'shop':'play';if(sim.shop)shopAt=performance.now()-SHOPIN;enter(sim.place);P=[];pops=[];rings=[];slashes=[];trail=[];oldLines=[];potShow=scoreShow=0;stop=0;slow=1;fin=null;lostFx=seal=null;newBest=false;heat=0;sg.save();sg.globalCompositeOperation='destination-out';sg.globalAlpha=.7;sg.fillRect(L0,TOP-60,VW,900);sg.restore();snd('swish',0,.4,300,2600,.5);scoreShow=sim.coins;flush()}
// ---------- effects
const shake=n=>{if(!calm)trauma=Math.min(1,trauma+n)},push=(x,y,n)=>{if(!calm){kick[0]+=x*n;kick[1]+=y*n}};
const freeze=s=>{const a=Math.min(s,.12-thr);if(a>0){stop=Math.max(stop,a);thr+=a}};
const pop=(s,x,y,z=20,c=INK,f=BRUSH,l=.85)=>pops.push({s,x:clamp(x,40,W-40),y:Math.max(y,TOP+90),z,c,f,l,m:l});
function drops(x,y,c,n,sp=260,dx=0,dy=0){for(let i=0;i<n&&P.length<320;i++){const a=rnd(TAU),s=rnd(sp,sp*.15);P.push({x,y,vx:Math.cos(a)*s+dx*sp*rnd(1.3,.3),vy:Math.sin(a)*s+dy*sp*rnd(1.3,.3),r:rnd(5,1.2),l:rnd(.75,.3),m:.75,c,g:520})}}
function homing(x,y,n,c,to){for(let i=0;i<n&&P.length<340;i++){const a=rnd(TAU),s=rnd(300,90);P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(5,2.4),l:1,m:1,c,to,t:0,d:rnd(.3,0)+i*.012,x0:0,y0:0})}}
function splat(x,y,r,c,dx=0,dy=0,a=.5){sg.fillStyle=c;sg.globalAlpha=a;sg.beginPath();for(let i=0;i<=22;i++){const t=i/22*TAU,q=r*(.78+.3*Math.sin(t*3+x)+.18*Math.sin(t*7+y)*rnd(1.3,.5));sg.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}sg.fill();
  for(let i=0;i<11;i++){const t=dx||dy?Math.atan2(dy,dx)+rnd(.75,-.75):rnd(TAU),d=r*rnd(3.4,1),q=rnd(r*.24,.7);sg.beginPath();sg.ellipse(x+Math.cos(t)*d,y+Math.sin(t)*d,q*(1+d/r*.5),q,t,0,TAU);sg.fill()}sg.globalAlpha=1}
const wave=(x,y,c,r=90,w=6,l=.4)=>rings.push({x,y,c,r,w,l,m:l});
const inkPath=()=>{const b=sim.b;if(b.loop)oldLines.push({p:b.path.filter((_,i)=>i%2===0),l:.7})};
const SFX={
  throw(){snd('parry',0,false);swing=1;inkPath()},
  perfect(){const n=sim.tier;inkPath();snd('parry',n,true);freeze(.035+n*.0025);shake(.16+n*.018);punch=.03+n*.003;push(-sim.b.hx,-sim.b.hy,7);ringFx=1;swing=1;wave(PX,PY,RED,70+n*7,5+n*.4);wave(PX,PY,INK,45+n*4,2,.3);drops(PX,PY-8,RED,8+n,240+n*20,sim.b.hx,sim.b.hy);slashes.push({x:PX,y:PY,a:Math.atan2(sim.b.hy,sim.b.hx),l:.26,r:46+n*2,c:RED});pop(n===3&&sim.stage_&&sim.arm!=='hook'?'Heavies break now':['Clean','Sharp','Keen','Swift','Fierce','Wild','Savage','Unreal'][Math.min(7,n>>1)],PX,PY-64,18+n,RED,BRUSH,.6);buzz(12+n)},
  good(){inkPath();snd('parry',sim.tier,false);swing=1;shake(.08);slashes.push({x:PX,y:PY,a:Math.atan2(sim.b.hy,sim.b.hx),l:.2,r:42,c:INK});pop('Early, no speed',PX,PY-62,17,INK,SANS,.6)},
  turn(){},
  set(){snd('latch')},
  soft(){inkPath();snd('parry',sim.tier,false);swing=.7;pop('Early, lost speed',PX,PY-62,17,INK,SANS,.7);buzz(5)},
  // your own shot: loud, and all about the pot
  spill(n,k,late,by){if(!by){misses++;store.set('misses',misses)}snd('spill',n);freeze(k?.12:.05);shake(k?.7:.35);wave(PX,PY,k?RED:INK,k?210:90,k?12:5,.5);drops(PX,PY,k?RED:INK,k?30:10,k?430:240);trail=[];swing=.5;
    if(!k){pop(n?'Dropped '+n:late?'Held too long':'Dropped it',PX,PY-66,22,INK);return}
    const[px,py]=potAt();splat(px,py,46,RED,0,0,.42);drops(px,py,RED,Math.min(46,16+n/12|0),380);wave(px,py,RED,170,10,.5);for(const d of sim.drops){d.sx=px;d.sy=py;d.f=0}seal={s:'Own goal',n:'-'+n,l:1.1,red:1};if(by==='heron')pop('It pecked your pot open',PX,PY-66,20,INK,SANS,1.6);if(misses<4)pop('Go through the ink to win it back',PX,430,17,INK,SANS,2.6);buzz([50,30,70])},
  gather(x,y,v,left){snd('gather',left);homing(x,y,6,RED,'pot');pop('+'+v,x,y-12,22,RED);wave(x,y,RED,60,5,.3);freeze(.015);shake(.08);buzz(10);if(!left&&!sim.warm)pop('Got it back',PX,250,28,RED,BRUSH,.9)},
  dry(x,y){splat(x,y,13,INK,0,0,.3)},
  block(x,y){snd('block');freeze(.05);shake(.25);wave(x,y,INK,50,4,.25);drops(x,y,INK,8,200);pop('Too slow, need 4x',x,y-26,17,INK,SANS)},
  snare(x,y){snd('snare',CFG.snare);freeze(.04);shake(.2);wave(x,y,INK,60,8,.3)},
  fling(x,y){snd('fling');shake(.3);wave(x,y,RED,80,6,.3)},
  spit(x,y){snd('spit');shake(.2);for(let i=0;i<16;i++)P.push({x,y,vx:0,vy:0,r:rnd(9,4),l:1,m:1,c:INK,to:[PX+rnd(40,-40),PY+rnd(30,-40)],t:0,d:i*.012});setTimeout(()=>{splat(PX,PY-6,34,INK,0,1,.35);shake(.15)},330);pop('Ink in your eyes',PX,PY-90,19)},
  koi(){snd('koi')},
  kill(x,y,pts,n,k,dx,dy,why){if(k==='mite'){snd('kill',Math.min(n,14),x,k);freeze(.008+Math.min(n,12)*.0022);shake(.05+Math.min(n,14)*.013);punch=Math.min(.05,punch+.006);splat(x,y,8+Math.min(n,10)*.6,INK,dx,dy,.3);drops(x,y,INK,n>14?3:6,250,dx,dy);if(P.length<220)homing(x,y,n>10?1:2,RED,'pot');if(why!=='smash'||n%2)pop('+'+pts,x,y-10,15+Math.min(n,18)*1.1,n>6?RED:INK,BRUSH,.55);if(n%5===0){wave(x,y,RED,60+n*4,4,.35);buzz(8)}return}snd('kill',n,x,k);const big=k==='heavy'||k==='koi',c=k==='koi'?RED:INK;freeze(big?.07:.018+n*.007);shake(big?.42:.1+n*.045);push(dx,dy,big?12:4+n);punch=Math.min(.07,punch+(big?.035:.008+n*.004));
    splat(x,y,big?25:12+Math.min(n,6)*1.6,c,dx,dy,big?.5:.36);drops(x,y,c,big?26:11+n,big?420:300,dx,dy);slashes.push({x,y,a:Math.atan2(dy,dx),l:.22,r:big?80:48+n*4,c:PAPER,k:1});homing(x,y,Math.min(9,2+n),RED,'pot');pop('+'+pts,x,y-14,18+Math.min(n,8)*3.2+(big?10:0),n>2||big?RED:INK);if(n>=4)wave(x,y,RED,50+n*9,3+n*.4,.35);buzz(8)},
  sweep(x,y,n){snd('sweep');freeze(.08);shake(.4);punch=.07;wave(x,y,RED,190,14,.6);wave(x,y,INK,130,6,.5);homing(x,y,14,RED,'pot');seal={s:'Clean sweep',n:'+'+n,l:1.15};buzz([15,30,25])},
  catch(n){if(n){snd('bank',n);freeze(.05);bump=1;shake(.12+Math.min(.3,n/900));const [px,py]=potAt();homing(px,py,Math.min(46,10+n/8|0),RED,'score');wave(PX,PY,RED,120+Math.min(120,n/3),9,.55);seal={s:'Banked',n:'+'+n,l:1.3,red:1};if(!newBest&&best&&sim.score>best&&!sim.warm){newBest=true;setTimeout(()=>{pop('New best',PX,250,40,RED,BRUSH,1.6);snd('sweep')},650)}buzz([10,20,30])}else pop('Caught',PX,PY-62,18)},
  hurt(why,n){snd('hurt',n);freeze(.12);shake(.85);flashR=1;trail=[];const y=LINE;splat(PX+rnd(20,-20),y,30,RED,0,-1,.5);drops(PX,PY,RED,34,430);wave(PX,PY,RED,220,14,.6);if(n){const[px,py]=potAt();lostFx={n,l:1.3,x:px,y:py};drops(px,py,RED,Math.min(50,14+n/12|0),320)}pop('One got through',PX,PY-90,30,RED,BRUSH,1.1);buzz([60,40,60])},
  nudge(){snd('whiff');pop('Slide up first',PX,PY-66,20,INK,SANS,1)},
  early(){snd('whiff');pop('Too soon',PX+92,PY-24,18,INK,SANS,.8)},
  bonk(late){snd('block');shake(.3);wave(PX,PY,INK,60,4);pop(late?'Let go a little sooner':'Press, then let go as it lands',PX,PY-66,18,INK,SANS,1.3)},
  tut(n){snd('sweep');if(n===TAUGHT){seen=1;store.set('loop.seen',1);pops=[];fresh=true}else{pop('Good',PX,300,44,RED,BRUSH,1);wave(PX,290,RED,120,9,.5)}},
  dead(){snd('dead');slow=.22;deadAt=performance.now();mode='dying';runs++;store.set('loop.runs',runs);keepBest()},
  level(n,p,boss){enter(p);if(p>reached)store.set('reached',reached=p);hpShow=1;const S=STAGES[n];seal={s:S.home?'The way home':boss?GIANTS[PLACES[p].boss].name:PLACES[p].name,n:'',l:1.5,red:1};snd('fling');if(boss)setTimeout(()=>snd('cry',PLACES[p].boss),500);
    const h=[['Cut the bamboo','It falls on whatever is beside it.'],['Break the heavies','They crack once you reach 4x.'],['Loop right round its legs','Trip it, then go for the neck.'],
      ['Mind the current','It bends every throw, and the whirlpool swings you round.'],['Snares grab your throw','Then they fling it home.'],['Knock off her scales','When she charges, hit her in the mouth, twice.'],
      ['Ring a bell first','Everything stuns, and stunned ones pay more.'],['Squid spit ink','Go by the beat when you cannot see.'],['Ring it until it comes out','Ring it as it rears up, and it cannot toll.'],['One long walk','Temple, river, grove. No bench on the way.']][n];nextHint=null;if(fresh&&!n){fresh=false;tell('Keep them off your line','Each one that crosses costs a life.',6);nextHint=[...h,6]}else tell(h[0],h[1],boss?7:5.5)},
  place(p){enter(p);snd('sweep');seal={s:['Back through the grove','Back across the river','The temple'][p],n:'',l:1.3,red:1}},
  twin(){pop('Twin',PX,PY-90,24,RED)},
  fell(x,y){snd('crack');freeze(.03);shake(.15);drops(x,y-10,GREEN,10,240);slashes.push({x,y:y-12,a:-.3,l:.22,r:44,c:PAPER,k:1})},
  crash(x,y,d,n){snd('crash_',n);shake(.22+n*.04);freeze(n?.03+Math.min(.05,n*.008):0);for(let i=0;i<6;i++){const q=x+d*(20+i*24);drops(q,y+4,i%2?GREEN:INK,3,170)}splat(x+d*75,y+8,13,GREEN,d,0,.2);if(n>=4){pop(`${n} crushed`,x+d*75,y-34,20+n,RED);wave(x+d*75,y,RED,120,9,.45)}},
  ring(x,y){snd('toll',x);freeze(.04);shake(.22);for(let i=0;i<3;i++)wave(x,y,i%2?INK:BRONZE,170+i*110,8-i*2,.6+i*.16)},
  burst(x,y,q){snd('burst',q>100);freeze(.05);shake(.4);wave(x,y,RED,q,18,.5);wave(x,y,BRONZE,q*1.35,7,.6);splat(x,y,30,BRONZE,0,0,.24);drops(x,y,BRONZE,18,420)},
  hooked(x,y,n){snd('hooked',n);shake(.06);drops(x,y,INK,3,160);if(n%4===0)pop(`${n} hooked`,x,y-22,17+n,RED)},
  smash(n){snd('smash',n);freeze(.06);shake(.25+n*.03);wave(PX,PY-20,RED,90+n*9,12,.5);if(n>3)pop(`${n} smashed`,PX,PY-100,24+n,RED,BRUSH,1)},
  anger(n){pop(['She felt that','She is watching','She is getting angry','She is furious'][Math.min(3,n>>1)],PX,TOP+150,18,RED,SANS,1.1)},
  warn(x,y){const k=sim.boss?.k;snd('cry',k);shake(.15);pop({heron:'Hit its head',mother:'She charges: hit her mouth',crab:'Ring it now'}[k],PX,k==='heron'?PY-120:Math.max(TOP+150,y-90),22,RED,BRUSH,1.2)},
  harm(x,y,n,hard){hitT=T;snd('harm',hard);freeze(hard?.05:.03);shake(hard?.4:.22);splat(x,y,hard?24:15,INK,sim.b.hx,sim.b.hy,.4);drops(x,y,hard?RED:INK,hard?18:9,340,sim.b.hx,sim.b.hy);slashes.push({x,y,a:Math.atan2(sim.b.hy,sim.b.hx),l:.22,r:hard?86:58,c:PAPER,k:1});homing(x,y,5,RED,'pot');pop('-'+n,x,y-20,hard?36:25,RED);buzz(12)},
  scale(x,y){drops(x,y,INK,9,280);pop('Scale',x,y-24,17)},
  foiled(x,y){snd('sweep');freeze(.09);shake(.45);wave(x,y,RED,150,14,.5);pop('Stopped it',x,y-52,32,RED,BRUSH,1);buzz([20,20,30])},
  trip(x,y,n){snd('trip');freeze(.1);shake(.7);wave(x,y,INK,230,14,.6);splat(x,y+10,34,INK,0,0,.3);seal={s:n>1?'Both legs':'Timber',n:'',l:1.1};tell('Now the neck','It is down for a few seconds.',2.6);buzz([30,20,50])},
  out(x,y){snd('trip');freeze(.08);shake(.55);wave(x,y,RED,210,14,.6);tell(sim.boss?.k==='crab'?'Out of its shell':'Belly up','Hit it while you can.',2.6)},
  clang(x,y,n){hitT=T;snd('toll',x,true);freeze(.03);shake(.25);wave(x,y,BRONZE,120+n*18,8,.5);pop(n>=5?'':`${Math.floor(n)} of 5`,x,y-86,22,RED)},
  toll(x,y){snd('toll',x,true);snd('toll',x);shake(.6);for(let i=0;i<3;i++)wave(x,y,INK,260+i*120,14-i*3,.7+i*.15);pop('It tolled, you slowed',PX,PY-100,20,INK,SANS,1.3)},
  pecked(x,y){snd('block');shake(.5);splat(x,y+40,20,INK,0,0,.35)},
  rise(){snd('cry',sim.boss?.k)},
  felled(k,x,y){hitT=T;snd('felled');slow=.3;freeze(.12);shake(1);flashR=.6;wave(x,y,RED,420,26,.9);wave(x,y,INK,300,14,.8);seal={s:`${GIANTS[k].name} falls`,n:'',l:2,red:1};for(let i=0;i<5;i++)setTimeout(()=>{const o=sim.boss;if(!o)return;const q=[o.x+rnd(80,-80),o.y+rnd(20,-120)];splat(q[0],q[1],34,i%2?RED:INK,0,0,.4);drops(q[0],q[1],i%2?RED:INK,24,430);shake(.4)},i*230);buzz([60,40,60,40,120])},
  clear(n,all,got,bonus,gf){clr={n,all,got,bonus,big:STAGES[n].boss?GIANTS[PLACES[STAGES[n].p].boss].name:''};gift=gf;shopAt=performance.now();mode='shop';note=hint=null;trail=[];fin=null;if(!gf){snd('sweep');freeze(.08);shake(.3);seal={s:'Clear',n:'',l:1.15,red:1}}wave(PX,PY,RED,260,14,.7);homing(PX,300,Math.min(30,8+got/10|0),RED,'score');buzz([15,30,25])},
  won(){snd('felled');mode='ending';endAt=performance.now();fin=null;trail=[];hint=null;store.set('wins',++wins);runs++;store.set('loop.runs',runs);keepBest();seal={s:'Home',n:'',l:1.6,red:1};for(let i=0;i<9;i++)setTimeout(()=>{const x=rnd(W-40,40),y=rnd(420,TOP+120);wave(x,y,i%2?RED:INK,150,11,.7);drops(x,y,i%2?RED:INK,20,380);splat(x,y,20,i%2?RED:INK,0,0,.3)},i*170)},
  shove(d){wave(PX,PY,INK,200+d*3,14,.6);wave(PX,PY,PAPER,170+d*3,9,.55);shake(.2)},
  last(n){tell('Now catch it','Keep still and the whole pot is yours.',3)},
  line(){}
};
const keepBest=()=>{if(sim.score>best){newBest=best>0;best=sim.score;store.set('best',best)}};
const flush=()=>{const e=sim.ev;sim.ev=[];for(const[k,...a]of e)SFX[k]?.(...a)};
const potAt=()=>[PX,(TOP+300)/2+130];
// ---------- input: tap anywhere; swipe from wherever the thumb lands and the pen mirrors it from the player
const loc=e=>[(e.clientX-ox)/S,(e.clientY-oy)/S];let last=0;
cv.addEventListener('pointerdown',e=>{e.preventDefault();wake();const[x,y]=loc(e),now=performance.now();
  if(paused){paused=false;last=0;return}
  if(mode==='shop'){shopTap(x,y,now);return}
  if(mode!=='play'){if(mode==='dying'||mode==='ending'||(mode==='over'||mode==='won')&&now-(mode==='won'?endAt+1700:deadAt)<1100)return;if(x>W-90&&y<TOP+80){muted=muted?0:1;store.set('muted',muted);if(mu)mu.vol.gain.value=muted?0:1;return}
    if(mode==='title'){if(seen&&y>646){newRun(true);return}if(reached&&y>598){const i=Math.floor((x-24)/114);if(i>=0&&i<=reached)newRun(false,i);return}newRun();return}
    if(mode==='over'&&y>622&&sim.place&&!STAGES[sim.stage_].home){newRun(false,sim.place);return}if(mode==='over'&&y<540)return;newRun(false);return}
  if(x>W-(sim.warm?120:64)&&y>TOP+(sim.warm?16:68)&&y<TOP+(sim.warm?66:122)){if(sim.warm){while(sim.warm)sim.advance();sim.cancel();flush()}else paused=true;return}
  if(fin)return;try{cv.setPointerCapture(e.pointerId)}catch{}fin={id:e.pointerId,x,y};thr=0;sim.press()});
cv.addEventListener('pointermove',e=>{if(fin?.id!==e.pointerId)return;const[x,y]=loc(e);sim.slide((x-fin.x)*GAIN,(y-fin.y)*GAIN)});
cv.addEventListener('pointerup',e=>{wake();if(fin?.id!==e.pointerId)return;fin=null;if(mode!=='play'||paused){sim.cancel();return}thr=0;sim.release(stop>0?0:clamp((e.timeStamp-last)/1000,0,.02));flush()});
cv.addEventListener('pointercancel',e=>{if(fin?.id===e.pointerId){fin=null;sim.cancel()}});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')paused=true;ac?.suspend()}else{last=0;ac?.resume()}});
// ---------- drawing helpers
const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()},circ=(x,y,r,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.stroke()};
const text=(s,x,y,z,c=INK,a='center',f=SANS,w=500)=>{g.fillStyle=c;g.font=`${f===BRUSH?400:w} ${z}px ${f}`;g.textAlign=a;g.fillText(s,x,y)};
function ribbon(p,wf,c,al=1){if(p.length<2)return;const A=[],B=[],n=p.length;for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,w=wf(i/(n-1),i);A.push([p[i][0]-dy/m*w,p[i][1]+dx/m*w]);B.push([p[i][0]+dy/m*w,p[i][1]-dx/m*w])}g.globalAlpha=al;g.fillStyle=c;g.beginPath();A.forEach(q=>g.lineTo(q[0],q[1]));B.reverse().forEach(q=>g.lineTo(q[0],q[1]));g.fill();g.globalAlpha=1}
function blob(r,s,wob=.07,n=18){g.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,q=r*(1+wob*Math.sin(a*3+s+T*5)+wob*.6*Math.sin(a*5-s*2-T*3.4));g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.fill()}
// An enso: one brush circle, thick where the brush lands and dry where it lifts
function enso(x,y,r,w,c,al,rot=0,end=.94){for(let k=0;k<3;k++){const p=[];for(let i=0;i<=40;i++){const a=rot+i/40*TAU*end,q=r+(k-1)*w*.3+Math.sin(i*.4+k)*w*.08;p.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}ribbon(p,t=>w*(k===1?.5:.22)*(1-t*.72)*(.85+.15*Math.sin(t*30+k*2)),c,al*(k===1?1:.6))}}
function boomerang(x,y,a,z,c,edge=PAPER){g.save();g.translate(x,y);g.rotate(a);g.scale(z,z);g.translate(-3,0);g.beginPath();g.moveTo(14,0);g.bezierCurveTo(13,-8,-6,-23,-17,-24);g.bezierCurveTo(-23,-24,-23,-16,-18,-14);g.bezierCurveTo(-8,-9,0,-4,1,0);g.bezierCurveTo(0,4,-8,9,-18,14);g.bezierCurveTo(-23,16,-23,24,-17,24);g.bezierCurveTo(-6,23,13,8,14,0);g.closePath();g.lineWidth=3.5;g.strokeStyle=edge;g.stroke();g.fillStyle=c;g.fill();
  g.strokeStyle=edge;g.lineWidth=1.9;for(const s of[-1,1]){g.beginPath();g.moveTo(-15,s*13.5);g.lineTo(-11,s*21.5);g.moveTo(-10.5,s*11);g.lineTo(-6,s*18.5);g.stroke()}disc(6.5,0,2.2,edge);g.restore()}
function eyes(e,r,sp,wide){const b=sim.b,a=Math.atan2(b.y-e.y,b.x-e.x),z=r*(wide?1.3:1);for(const s of[-1,1]){disc(s*sp,-1,z,PAPER);disc(s*sp+Math.cos(a)*z*.38,-1+Math.sin(a)*z*.38,z*(wide?.34:.52),INK)}}
function foe(e){if(e.k==='mite'){mite(e);return}const b=sim.b,d=Math.hypot(e.x-b.x,e.y-b.y),near=b.s!=='held'&&d<115,s=e.s,hop=beat*.09;g.save();g.translate(e.x+(near?Math.sin(T*70+s)*1.3:0),e.y);
  if(e.k!=='koi'){g.globalAlpha=.1;g.fillStyle=INK;g.beginPath();g.ellipse(4,e.r+6,e.r*.9,4.5,0,0,TAU);g.fill();g.globalAlpha=1}
  g.scale(1+hop,1-hop+Math.sin(T*3+s)*.025);
  if(e.k==='grunt'){g.fillStyle=INK;for(const q of[-1,1]){g.beginPath();g.moveTo(q*14,-7);g.quadraticCurveTo(q*17,-19,q*(12+Math.sin(T*4+s)),-25);g.quadraticCurveTo(q*8,-18,q*4,-14);g.fill()}blob(18,s);
    const w=Math.sin(T*9+s)*3;g.beginPath();g.ellipse(-7,17+w*.5,5,4,0,0,TAU);g.ellipse(7,17-w*.5,5,4,0,0,TAU);g.fill();eyes(e,4.6,6.6,near);if(e.g){g.strokeStyle=RED;g.lineWidth=2.6;g.beginPath();g.moveTo(-14,-11);g.quadraticCurveTo(0,-16,14,-11);g.stroke()}}
  if(e.k==='heavy'){const ok=sim.tier>=CFG.heavy;g.fillStyle=INK;blob(28,s,.035);g.strokeStyle=ok?RED:'#7d8587';g.lineWidth=ok?4+beat*2:3;g.beginPath();g.arc(0,0,20.5,.5,5.9);g.stroke();if(ok){g.lineWidth=1.8;g.beginPath();g.moveTo(-6,-20);g.lineTo(-1,-10);g.lineTo(-8,-3);g.moveTo(11,13);g.lineTo(5,7);g.stroke()}g.save();g.translate(0,-3);eyes(e,4.4,7.5,near&&ok);g.restore();text('4x',0,14,11.5,ok?RED:'#aeb6b6','center',SANS,700)}
  if(e.k==='snare'){const h=e.held,q=h?.72+.1*Math.sin(T*50):1+Math.sin(T*3+s)*.05;g.scale(q,q);enso(0,0,19,14,INK,1,T*(h?16:1.3)+s,.9);if(!h){for(let i=0;i<6;i++){const a=i/6*TAU-T*1.3;g.fillStyle=INK;g.beginPath();g.moveTo(Math.cos(a-.2)*15,Math.sin(a-.2)*15);g.lineTo(Math.cos(a)*7,Math.sin(a)*7);g.lineTo(Math.cos(a+.2)*15,Math.sin(a+.2)*15);g.fill()}}}
  if(e.k==='squid'){const pr=e.a<.7?1+.2*Math.sin(T*40):1;g.scale(1/pr,pr);for(let i=-2;i<=2;i++){const p=[];for(let j=0;j<=7;j++)p.push([i*6+Math.sin(T*6+j*.7+i+s)*j*.9,8+j*4.3]);ribbon(p,t=>3.4*(1-t)+.6,INK)}g.fillStyle=INK;g.beginPath();g.moveTo(0,-31);g.bezierCurveTo(27,-15,17,6,13,14);g.lineTo(-13,14);g.bezierCurveTo(-17,6,-27,-15,0,-31);g.fill();g.save();g.translate(0,3);eyes(e,5,6.5,near||e.a<.7);g.restore()}
  if(e.k==='koi'){g.scale(e.d,1);g.rotate(Math.sin(T*4)*.1);const w=i=>Math.sin(T*9-i*.55)*i*.9,p=[];for(let i=0;i<=12;i++)p.push([22-i*4.4,w(i)]);ribbon(p,t=>t<.12?10+t*50:12.5*(1-t)**.8+5,PAPER);ribbon(p,t=>t<.12?6+t*50:12.5*(1-t)**.8+1,RED);g.fillStyle=RED;const y=w(12);g.beginPath();g.moveTo(-28,y);g.quadraticCurveTo(-43,y-15,-49,y-11);g.quadraticCurveTo(-42,y,-49,y+12);g.quadraticCurveTo(-41,y+13,-28,y);g.fill();g.beginPath();g.moveTo(8,8);g.quadraticCurveTo(-2,21,-10,17+w(3));g.quadraticCurveTo(-4,11,-2,7);g.fill();disc(5,w(3)-3,5,PAPER);g.beginPath();g.ellipse(-9,w(7)+1,5.5,3.4,0,0,TAU);g.fill();disc(17,-3,1.8,INK)}
  g.restore()}
function hero(x,y,z=1){const arm=mode==='title'?'boom':sim.arm;const held=sim.b.s==='held'||mode==='title',bob=beat*1.6;g.save();g.translate(x,y+bob);g.scale(z,z);g.globalAlpha=.13;g.fillStyle=INK;g.beginPath();g.ellipse(4,25,25,5,0,0,TAU);g.fill();g.globalAlpha=1;g.rotate(lean*.32);const s=swing;g.scale(1+s*.12,1-s*.1);
  g.fillStyle=INK;g.beginPath();g.moveTo(-8,-12);g.bezierCurveTo(-18,2,-22,17,-20,24);g.quadraticCurveTo(-8,20,0,25);g.quadraticCurveTo(10,20,21,24);g.bezierCurveTo(21,12,15,-2,8,-12);g.fill();
  const sc=[];for(let i=0;i<=8;i++)sc.push([-6-i*4,-5+Math.sin(T*6-i*.7)*i*.7+i*.8]);ribbon(sc,t=>3.6*(1-t*.6),RED);g.strokeStyle=RED;g.lineWidth=3.4;g.beginPath();g.moveTo(-10,5);g.quadraticCurveTo(0,9,12,5);g.stroke();
  g.strokeStyle=INK;g.lineWidth=5.5;g.lineCap='round';const a=-.5-s*1.9;g.beginPath();g.moveTo(9,-3);g.lineTo(9+Math.cos(a)*15,-3+Math.sin(a)*15);g.stroke();g.lineCap='butt';
  disc(-3.5,-13,2,PAPER);disc(4.5,-13,2,PAPER);g.fillStyle=INK;g.beginPath();g.moveTo(-26,-15);g.quadraticCurveTo(-9,-22,0,-35);g.quadraticCurveTo(9,-22,26,-15);g.quadraticCurveTo(0,-9,-26,-15);g.fill();g.strokeStyle=PAPER;g.lineWidth=1;g.globalAlpha=.4;for(const q of[-12,0,12]){g.beginPath();g.moveTo(0,-33);g.lineTo(q,-14);g.stroke()}g.globalAlpha=1;
  if(held)thing(arm,24,-10,-.7+Math.sin(T*2)*.08,.72,RED);g.restore()}
// ---------- frame
function draw(dt){const b=sim.b,inPlay=mode==='play'||mode==='dying'||mode==='ending'||mode==='shop'&&performance.now()-shopAt<SHOPIN&&!!clr,tier=inPlay?sim.tier:0;
  g.setTransform(1,0,0,1,0,0);g.drawImage(paper,0,0);if(fadeP>0&&old){g.globalAlpha=Math.min(1,fadeP);g.drawImage(old,0,0);g.globalAlpha=1}
  const sh=trauma*trauma*15,z=1+punch,cx=kick[0]+Math.sin(T*83)*sh+Math.sin(T*57)*sh*.5,cy=kick[1]+Math.cos(T*71)*sh+Math.sin(T*47+2)*sh*.5,rot=Math.sin(T*61)*trauma*trauma*.022;
  const cam=(k=1)=>{g.setTransform(dpr*S,0,0,dpr*S,ox*dpr,oy*dpr);g.translate(PX+cx*k,340+cy*k);g.rotate(rot*k);g.scale(1+(z-1)*k,1+(z-1)*k);g.translate(-PX,-340)};
  // sun: grows and burns with your speed, beats with the drum
  cam(.45);const sr=62+heat*66+beat*(3+heat*9);g.globalAlpha=.16+heat*.62;disc(PX+58*(1-heat),TOP*.4+190,sr,RED);g.globalAlpha=1;if(heat>.35&&!calm){g.strokeStyle=RED;g.globalAlpha=(heat-.35)*.35;g.lineWidth=3;for(let i=0;i<20;i++){const a=i/20*TAU+T*.12,q=sr+16+beat*12;g.beginPath();g.moveTo(PX+58*(1-heat)+Math.cos(a)*q,TOP*.4+190+Math.sin(a)*q);g.lineTo(PX+58*(1-heat)+Math.cos(a)*(q+16+heat*70+(i%2)*18),TOP*.4+190+Math.sin(a)*(q+16+heat*70+(i%2)*18));g.stroke()}g.globalAlpha=1}
  g.setTransform(1,0,0,1,cx*S*dpr,cy*S*dpr);g.drawImage(stain,0,0);cam();
  let tip='';
  // the pot: large, behind the action, trembling as it gets worth losing
  if(inPlay&&potShow>.5&&(!sim.warm||sim.tut===3)){const n=Math.round(potShow),[px,py]=potAt(),zz=Math.min(168,70+Math.sqrt(n)*4.6,[999,999,200,150,118,96][String(n).length]||80)*(1+potBump*.16+beat*.02),j=calm?0:Math.min(3.5,n/170);g.globalAlpha=heat>.4?.95:.8;text(n,px+Math.sin(T*49)*j,py+zz*.34+Math.cos(T*43)*j,zz,heat>.5?'#7e1a10':RED,'center',BRUSH);g.globalAlpha=1;if(sim.warm)text('in your pot',px,py+zz*.34+28,17);
    if(!sim.warm&&!sim.banks&&n>=25&&runs<4)tip='Keep still as it lands to bank your pot'}
  if(lostFx){const f=1-lostFx.l/1.3;g.globalAlpha=Math.max(0,1-f)*.9;text(lostFx.n,lostFx.x,lostFx.y+40+f*f*170,110*(1-f*.2),INK,'center',BRUSH);g.globalAlpha=1}
  // speed lines
  if(heat>.45&&b.s!=='held'&&!calm){g.strokeStyle=INK;g.lineWidth=1.4;for(let i=0;i<9;i++){const q=(i*97+T*900*(1+heat))%820,x=L0+((i*151)%VW);g.globalAlpha=(heat-.45)*.3;g.beginPath();g.moveTo(x,TOP-60+q);g.lineTo(x,TOP-60+q+50+heat*70);g.stroke()}g.globalAlpha=1}
  // drawn path
  for(const o of oldLines)ribbon(o.p,t=>7*(1-t*.6)*(.8+.2*Math.sin(t*40)),INK,o.l*.5);
  const m=mode==='play'?aimView():null,marks=m?[...new Set([...m.en,...m.under])]:[];if(inPlay){ground(m);ink();giant(m);if(b.s!=='held'&&sim.en.some(e=>e.hk)){const h=sim.en.filter(e=>e.hk);g.strokeStyle=INK;g.lineWidth=1.8;g.globalAlpha=.6;for(const e of h){g.beginPath();g.moveTo(b.x,b.y);g.lineTo(e.x,e.y);g.stroke()}g.globalAlpha=1}
    for(const e of sim.en){foe(e);if((e.stun>0||sim.frz>0)&&e.k!=='koi'&&!e.hk)dazed(e)}}
  marks.forEach((e,i)=>{if(e.k==='mite')circ(e.x,e.y,e.r+6+beat*1.5,RED,2.6);else enso(e.x,e.y,e.r+11+beat*2,6,RED,.95,i*1.7+T*.6,.9)});if(marks.length>1&&sim.aim)pill(marks.length,sim.aim[0],sim.aim[1]-34);
  if(b.s==='out'&&!b.loop&&mode==='play'){g.strokeStyle=RED;g.lineWidth=3.5;g.beginPath();g.arc(b.x,b.y,31,-1.57,-1.57+TAU*clamp(b.fly/sim.air,0,1));g.stroke();if(sim.hold&&sim.aim){const[x,y]=sim.aim;g.globalAlpha=.45;g.setLineDash([3,8]);g.beginPath();g.moveTo(b.x,b.y);g.lineTo(x,y);g.stroke();g.setLineDash([]);g.globalAlpha=1;circ(x,y,13+beat*3,RED,3);disc(x,y,3,RED)}}
  for(const r of rings){const f=1-r.l/r.m;circ(r.x,r.y,18+(r.r-18)*(1-(1-f)**3),r.c,r.w*(1-f)+.2)}
  if(inPlay||mode==='title'&&0)hero(PX,PY);
  if(mode==='play'&&sim.hold&&sim.aim)cue(sim.aim[0],sim.aim[1],17);
  // timing: outer ring meets the red band exactly when the boomerang lands
  if(mode==='play'){const e=sim.eta,w=sim.win('perfect')*150;if(b.s==='back'||b.s==='stuck'||b.loop){const bl=clamp(sim.blind,0,1);g.globalAlpha=(1-bl)*(b.s==='stuck'?.3:.34);circ(PX,PY,31+w/2,RED,w);g.globalAlpha=1-bl;if(e<1.1){const ok=e<=sim.win('perfect'),R=31+Math.max(0,e)*150;circ(PX,PY,R,ok?RED:INK,ok?8:e<=sim.win('good')?5:2.6);}
      g.globalAlpha=1;if(sim.hold&&!sim.aim&&b.s!=='out'&&(!sim.warm||sim.tut===3)){enso(PX,PY,42,11,INK,.9,T*3,.8)}}
    if(sim.blind>0){g.fillStyle=INK;g.globalAlpha=clamp(sim.blind*1.4,0,.93);g.save();g.translate(PX,PY+2);blob(60,2,.09,26);g.restore();for(let i=0;i<7;i++)disc(PX+Math.cos(i*1.7)*78,PY+Math.sin(i*2.3)*56,4+i%3*4,INK);g.globalAlpha=1;disc(PX-5,PY-4,2.4,PAPER);disc(PX+5,PY-4,2.4,PAPER)}
  }
  // the boomerang and its wake
  if(b.s!=='held'){const hot=b.s==='back',c=hot?RED:INK;if(trail.length>2)ribbon(trail,t=>1+t*t*(9+heat*6),c,.42+heat*.2);if(heat>.3)for(let i=1;i<4;i++){const q=trail[trail.length-1-i*2];if(q&&sim.arm==='boom'){g.globalAlpha=.24-i*.05;boomerang(q[0],q[1],T*(16+tier*2)-i*.7,.95,c,'rgba(0,0,0,0)');g.globalAlpha=1}}
    if(b.tw)boomerang(b.tw.x,b.tw.y,-T*(16+tier*2.2),.95,c);
    thing(sim.arm,b.x+(b.s==='stuck'?Math.sin(T*80)*2.5:0),b.y,b.s==='stuck'?T*50:sim.arm==='kite'?Math.atan2(b.hy,b.hx):sim.arm==='bell'?T*22:T*(16+tier*2.2),1+heat*.22+(b.s==='stuck'?.1:0),c)}
  for(const s of slashes){const f=1-s.l/(s.k?.22:.26),p=[];if(s.k){const q=s.r*(.5+f*.7);for(let i=0;i<=10;i++){const u=i/10*2-1;p.push([s.x+Math.cos(s.a+.35)*u*q,s.y+Math.sin(s.a+.35)*u*q])}ribbon(p,t=>5.5*Math.sin(t*3.14)*(1-f),s.c)}else{for(let i=0;i<=16;i++){const a=s.a-1.5+i/16*3*Math.min(1,f*2.4);p.push([s.x+Math.cos(a)*s.r*(1+f*.35),s.y+Math.sin(a)*s.r*(1+f*.35)])}ribbon(p,t=>11*Math.sin(t*3.14)*(1-f),s.c,.95)}}
  for(const p of P){g.globalAlpha=p.to?1:clamp(p.l/p.m*1.6,0,1);const v=Math.hypot(p.vx,p.vy);if(!p.to&&v>130){g.fillStyle=p.c;g.beginPath();g.ellipse(p.x,p.y,p.r*(1+v/420),p.r*.75,Math.atan2(p.vy,p.vx),0,TAU);g.fill()}else disc(p.x,p.y,p.r,p.c)}g.globalAlpha=1;
  for(const p of pops){const f=1-p.l/p.m,k=f<.14?1.5-f/.14*.5:1;g.globalAlpha=clamp(p.l*3.4,0,1);g.lineWidth=5;g.strokeStyle=PAPER;g.font=`${p.f===BRUSH?400:700} ${p.z*k}px ${p.f}`;g.textAlign='center';g.lineJoin='round';g.strokeText(p.s,p.x,p.y-f*30);g.fillStyle=p.c;g.fillText(p.s,p.x,p.y-f*30)}g.globalAlpha=1;
  g.setTransform(dpr*S,0,0,dpr*S,ox*dpr,oy*dpr);
  if(flashR>0){const gr=g.createRadialGradient(PX,330,150,PX,330,560);gr.addColorStop(0,'rgba(216,48,28,0)');gr.addColorStop(1,`rgba(216,48,28,${flashR*.6})`);g.fillStyle=gr;g.fillRect(L0,TOP-60,VW,900)}
  if(inPlay&&scared>.45){const gr=g.createLinearGradient(0,690,0,520);gr.addColorStop(0,`rgba(216,48,28,${(scared-.45)*.45*(.6+.4*beat)})`);gr.addColorStop(1,'rgba(216,48,28,0)');g.fillStyle=gr;g.fillRect(L0,520,VW,180)}
  if(seal){const f=1-seal.l/(seal.red?1.3:1.15),k=f<.1?2.1-f*11:1,y=potAt()[1]-120;g.save();g.translate(PX,y);g.rotate(-.05);g.scale(k,k);g.globalAlpha=clamp(seal.l*3,0,1);const w=seal.n?240:270;g.fillStyle=seal.red?RED:INK;g.beginPath();g.moveTo(-w/2,-34);g.quadraticCurveTo(0,-41,w/2+5,-33);g.lineTo(w/2-3,34);g.quadraticCurveTo(0,40,-w/2-4,32);g.fill();if(seal.n){text(seal.s,-w/2+14,8,24,PAPER,'left',BRUSH);text(seal.n,w/2-12,12,34,PAPER,'right',BRUSH)}else text(seal.s,0,11,32,PAPER,'center',BRUSH);g.restore();g.globalAlpha=1}
  if(inPlay){const gr=g.createLinearGradient(0,TOP-60,0,TOP+112),q=PAPER;gr.addColorStop(0,q);gr.addColorStop(.66,q);gr.addColorStop(1,q+'00');g.globalAlpha=.9;g.fillStyle=gr;g.fillRect(L0,TOP-60,VW,172);g.globalAlpha=1;hud();if(tip)text(tip,PX,652,15.5)}if(mode==='play'){if(sim.warm)teach();else if(hint&&nextHint){g.globalAlpha=.55*(.5+.5*Math.sin(T*5));g.fillStyle=RED;g.fillRect(L0,LINE+9,VW,8);g.globalAlpha=1}if(!sim.warm&&hint&&(!seal||hint.l<hint.m-1.2)){g.globalAlpha=clamp(hint.l*2,0,1);const y=TOP+(sim.boss?136:122);for(const q of[1,0]){g.lineJoin='round';g.strokeStyle=PAPER;g.lineWidth=6;if(q){g.textAlign='center';g.font=`400 25px ${BRUSH}`;g.strokeText(hint.a,PX,y);g.font=`500 15.5px ${SANS}`;g.strokeText(hint.c,PX,y+25)}else{text(hint.a,PX,y,25,INK,'center',BRUSH);text(hint.c,PX,y+25,15.5)}}g.globalAlpha=1}}
  if(mode==='title')title();if(mode==='over')over();if(mode==='won')won();if(mode==='shop')shopView();
  if(paused){veil(.86);text('Paused',PX,300,54,INK,'center',BRUSH);text('Tap to carry on',PX,350,18)}}
function hud(){const y=TOP+52;if(sim.warm){for(let i=0;i<TAUGHT;i++){const x=30+i*20;if(i<sim.tut)disc(x,y-9,6,RED);else circ(x,y-9,5.5,i===sim.tut?RED:INK,i===sim.tut?2.6:1.3)}text(seen?'Skip':'Skip lesson',W-18,y-3,16,INK,'right');return}coin(28,y-11,10+bump*3);text(Math.round(scoreShow),45,y,31+bump*13,bump>.05?RED:INK,'left',BRUSH);if(!sim.warm){if(sim.boss)health();else if(mode==='play'){const p=[],w=150,f=1-sim.left/Math.max(1,sim.total);for(let i=0;i<=12;i++)p.push([PX-w/2+w*i/12,y+20+Math.sin(i)*.8]);ribbon(p,()=>2.4,INK,.16);if(f>.02)ribbon(p.map((q,i)=>[PX-w/2+w*f*i/12,q[1]]),()=>2.8,RED,.9)}}const t=sim.tier+1;text(t+'x',W-18,y,30+heat*12+ringFx*9,sim.tier>=CFG.heavy?RED:INK,'right',BRUSH);
  for(let i=0;i<3;i++){const on=i<sim.lives;g.globalAlpha=on?1:.18;boomerang(PX-32+i*32,y-9,-1.57+(on&&sim.lives===1?Math.sin(T*14)*.2:0),.52*(on&&sim.lives===1?1+beat*.3:1),INK,'rgba(0,0,0,0)');g.globalAlpha=1}
  {g.globalAlpha=.4;g.fillStyle=INK;g.fillRect(W-31,TOP+84,4.5,16);g.fillRect(W-22.5,TOP+84,4.5,16);g.globalAlpha=1}}
// The same timing cue, wherever you are looking
function cue(x,y,r0){const e=sim.eta,w=sim.win('perfect')*110;if(e>1.1||sim.b.s==='held')return;const ok=e<=sim.win('perfect');g.globalAlpha=.4;circ(x,y,r0+w/2,RED,w);g.globalAlpha=1;circ(x,y,r0+Math.max(0,e)*110,ok?RED:INK,ok?7:e<=sim.win('good')?4:2.4)}
const pill=(n,x,y)=>{y=Math.max(TOP+96,y);disc(x,y,15+beat*2,RED);text(n,x,y+8,22,PAPER,'center',BRUSH)};
function aimView(){const b=sim.b,A=sim.hold?sim.aim:b.set?.T;if(!A||b.s==='held'&&!sim.hold||sim.arm==='kite'&&b.s==='out')return null;const wait=b.s==='held'?0:Math.min(3,sim.eta),ok=sim.hold&&wait<=sim.win('perfect'),late=sim.hold&&b.s==='back'&&sim.eta<.02,c=ok?RED:INK;
  const label=()=>{if(sim.warm)return;if(sim.hold&&ok&&b.s==='back')tag('Let go',A);else if(!sim.hold)tag('Set',A)};
  if(sim.arm==='kite'){g.strokeStyle=c;g.globalAlpha=.4;g.lineWidth=4;g.setLineDash([4,10]);g.lineDashOffset=-T*60;g.beginPath();g.moveTo(PX,PY-30);g.lineTo(A[0],A[1]);g.stroke();g.setLineDash([]);g.globalAlpha=1;thing('kite',A[0],A[1],Math.atan2(A[1]-PY,A[0]-PX),.8,RED);label();return null}
  const p=sim.path(A,sim.side),far_=p.pts[p.ia];ribbon(p.pts,t=>9*(1-Math.abs(t-.5)*.5)+(late?Math.sin(T*90)*2:0),c,late?.5:.16);const n=p.pts.length;for(let i=0;i<14;i++){const q=p.pts[Math.floor(((i/14+T*.35)%1)*(n-1))];disc(q[0],q[1],3.6,c)}
  if(sim.arm==='bell'&&!sim.warm){g.globalAlpha=.12+beat*.05;disc(far_[0],far_[1],sim.burst,RED);g.globalAlpha=.8;circ(far_[0],far_[1],sim.burst,RED,2.4);g.globalAlpha=1}thing(sim.arm,far_[0],far_[1],sim.arm==='boom'?T*5:0,.8,RED);label();
  for(const d of sim.picks(A))circ(d.x,d.y,21+beat*3,RED,3);return sim.preview(A,wait)}
const tag=(s,p)=>{g.font=`400 24px ${BRUSH}`;g.textAlign='center';g.lineJoin='round';g.lineWidth=5;g.strokeStyle=PAPER;const y=p[1]+44;g.strokeText(s,p[0],y);g.fillStyle=RED;g.fillText(s,p[0],y)};
function ink(){for(const d of sim.drops){d.f=Math.min(1,(d.f??1)+.055);const u=1-(1-d.f)**3,x=d.sx===undefined?d.x:d.sx+(d.x-d.sx)*u,y=(d.sy===undefined?d.y:d.sy+(d.y-d.sy)*u)-Math.sin(u*3.14)*60,life=d.l/CFG.dry,z=9+Math.min(9,Math.sqrt(d.v)*1.1);g.save();g.translate(x,y);if(life<.35&&Math.sin(T*22)>0)g.globalAlpha=.4;g.fillStyle=PAPER;blob(z+3.5,d.x,.1);g.fillStyle=RED;blob(z*(1+beat*.12),d.x,.1);disc(-z*.3,-z*.35,z*.2,PAPER);g.restore();g.globalAlpha=.85;g.strokeStyle=RED;g.lineWidth=2.5;g.beginPath();g.arc(x,y,z+8,-1.57,-1.57+TAU*clamp(life,0,1));g.stroke();g.globalAlpha=1}}
// The lesson: one line of what, one of how, and at the moment it matters a single word by your thumb.
const GHOST=[300,636],say=(t,x,y,z,c,f=BRUSH)=>{g.textAlign='center';g.lineJoin='round';g.lineWidth=6;g.strokeStyle=PAPER;g.font=`${f===BRUSH?400:500} ${z}px ${f}`;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)};
function thumb(x,y,down,al=1){g.save();g.translate(x,y);if(down){g.globalAlpha=al*(.55-.4*((T*1.4)%1));circ(0,0,24+((T*1.4)%1)*24,RED,3)}g.globalAlpha=al;const k=down?.92:1.08;g.scale(k,k);g.rotate(-.28);g.fillStyle=PAPER;g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();g.moveTo(-17,62);g.lineTo(-17,4);g.bezierCurveTo(-17,-23,17,-23,17,4);g.lineTo(19,62);g.fill();g.stroke();g.lineWidth=1.8;g.beginPath();g.moveTo(-9,3);g.bezierCurveTo(-9,-15,9,-15,9,3);g.stroke();g.restore();g.globalAlpha=1}
// a hand that shows the whole gesture, with the loop it would draw
function demo(A){const u=(T%3)/3,al=clamp(Math.min(u*12,(1-u)*9),0,1),k=clamp((u-.16)/.36,0,1),e=k*k*(3-2*k),lift=u>.76,ax=lerp(PX,A[0],e),ay=lerp(PY-150,A[1],e),side=A[0]>PX?1:-1;
  if(k>0){const p=sim.path([ax,ay],side);ribbon(p.pts,()=>5,RED,al*.24);boomerang(ax,ay,T*5,.7,RED)}thumb(GHOST[0]+(A[0]-PX)/GAIN*e*.8,GHOST[1]+(A[1]-PY)/GAIN*e,!lift,al)}
function teach(){const b=sim.b,h=sim.hold,n=sim.tut,stopped=!sim.rate,inHand=b.s==='held',home=b.s==='back'&&sim.eta<.9;let a='',c='',now='';
  const line=al=>{g.globalAlpha=al*(.5+.5*Math.sin(T*5));g.fillStyle=RED;g.fillRect(L0,LINE+9,VW,8);g.globalAlpha=1};
  if(n===0){a='They want to cross your line';line(.55);c=!inHand&&!h?'Your boomerang always comes back':h?sim.aim?'Loop through them, then let go':'Slide up to aim':'Press, slide up to aim, then let go';
    const e=sim.en.length?sim.en.reduce((m,e)=>e.y<m.y?e:m):null;if(inHand&&!h&&e)demo(sim.en.length===3?[262,TOP*.3+200]:[clamp(e.x,30,W-30),e.y])}
  if(n===1){a='Send it straight back';c=inHand?'Tap to throw':sim.skill?'On time, it comes back faster and pays more':'Let go when the ring closes on you';if(home)now=!h?'Press and hold':stopped?'Let go!':sim.skill<2?'Hold on...':'';if(home&&!h||inHand&&!h)thumb(...GHOST,home||T%1<.5)}
  if(n===2){a='Aim it while it flies';c=inHand?'Tap to throw':'Hold, slide to aim, let go as it lands';if(home)now=!h?'Press and hold':!sim.aim?'Slide to aim':stopped?'Let go!':'';if(home&&!h)thumb(...GHOST,true);if(home&&h&&!sim.aim&&stopped)demo([195+95*sim.flip,TOP*.3+200])}
  if(n===3){a='Catch it to keep your coins';c='Hold and keep still. No sliding, no letting go.';if(home)now=h?'Keep still':'Press and hold';if(home&&!h)thumb(...GHOST,true)}
  say(a,PX,TOP+92,27,INK);say(c,PX,TOP+118,15.5,INK,SANS);if(now)say(now,PX,PY-72,(stopped?34:27)+beat*2,stopped?RED:INK)}
const veil=a=>{g.globalAlpha=a;g.fillStyle=PAPER;g.fillRect(L0,TOP-60,VW,900);g.globalAlpha=1};
const speaker=()=>{text(muted?'Sound off':'Sound on',W-18,TOP+50,15,INK,'right')};
function title(){const y=TOP*.35;enso(PX,y+262,122,36,INK,.94,-2.2+Math.sin(T*.3)*.05,.95);hero(PX,y+274,2.35);const a=T*.9,ex=PX+Math.cos(a)*150,ey=y+262+Math.sin(a)*150;const p=[];for(let i=0;i<=14;i++){const q=a-.7+i*.05;p.push([PX+Math.cos(q)*150,y+262+Math.sin(q)*150])}ribbon(p,t=>1+t*6,RED,.5);boomerang(ex,ey,T*13,1.35,RED);
  text('Own Goal',PX,476,62,INK,'center',BRUSH);text('It always comes back.',PX,506,18);text('Tap to begin',PX,566+beat*2,28,RED,'center',BRUSH);if(reached)['Grove','River','Temple'].forEach((n,i)=>{const on=i<=reached,x=81+i*114;g.globalAlpha=on?.1:.04;g.fillStyle=INK;g.beginPath();g.moveTo(x-52,603);g.lineTo(x+53,601);g.lineTo(x+51,637);g.lineTo(x-53,638);g.fill();g.globalAlpha=on?1:.35;text(n,x,627,21,INK,'center',BRUSH);g.globalAlpha=1});if(best)text(`Best ${best}${wins?`, home ${wins===1?'once':wins+' times'}`:''}`,18,TOP+50,17,INK,'left',SANS,700);if(seen)text('Replay lesson',PX,672,15.5);speaker()}
function tally(y){[['Biggest bank',sim.bigBank],['Lost for good',sim.lost],['Longest chain',sim.chain],['Top speed',sim.best+1+'x'],['Best score',best]].forEach(([k,v],i)=>{text(k,86,y+i*25,16.5,INK,'left');text(v,W-86,y+i*25,18,k==='Lost for good'&&v?RED:INK,'right',SANS,700)})}
function over(){const f=clamp((performance.now()-deadAt-750)/250,0,1);veil(.92*f);if(f<1)return;speaker();const S=STAGES[sim.stage_],hot=newBest;text(S.home?'So close to home':sim.boss?`${GIANTS[sim.boss.k].name} got through`:'One got through',PX,112,36,hot?RED:INK,'center',BRUSH);trail_(150,sim.stage_-1);enso(PX,270,84,20,hot?RED:INK,.9,-2,.95);text(sim.score,PX,290,sim.score>9999?50:62,INK,'center',BRUSH);text(hot?'new best':'coins earned',PX,315,15,hot?RED:INK);tally(396);
  const q=[...sim.taps].sort((a,b)=>a-b),m=q.length>4?Math.round(q[q.length>>1]*1000):null;if(m!==null)text(`You let go ${Math.abs(m)} ms ${m<0?'late':'early'} on average`,PX,532,14.5);
  if(performance.now()-deadAt>1100){button('Start again',580);if(sim.place&&!S.home)text(`Or carry on from ${['','the river','the temple'][sim.place]}`,PX,654,17,RED,'center',SANS,700)}}
function won(){const a=(performance.now()-endAt-1700)/1000,f=clamp(a*3,0,1);veil(.93*f);if(f<1)return;speaker();enso(PX,214,104,30,RED,.92,-2.2+Math.sin(T*.3)*.05,.95);hero(PX,222,2.1);text('You walked home',PX,388,46,INK,'center',BRUSH);text(`${sim.score} coins${newBest?', a new best':''}, in ${Math.floor(sim.t/60)}:${String(Math.floor(sim.t%60)).padStart(2,'0')}`,PX,418,17,newBest?RED:INK);tally(462);if(a>1.1)button('Walk it again',618,124)}
const DT=1/240;let acc=0,fadeT=0;
function frame(n){if(mode==='ending'&&n-endAt>1700)mode='won';requestAnimationFrame(frame);const raw=last?Math.min(.05,(n-last)/1000):0;last=n;if(paused){if(mu&&ac.state==='running'){mu.air(false);mu.tick()}draw(0);return}const dt=raw;T+=dt;
  slowF=clamp(slowF+(raw>.023?1:-.5),0,90);if(slowF>=90&&cap>1.25){cap=cap>1.75?1.75:1.25;slowF=0;size()} // sharpness gives way before smoothness does
  const b=sim.b,play=mode==='play';if(mode==='dying'){slow=Math.min(1,slow+dt*.3);if(performance.now()-deadAt>700)mode='over'}
  if(play){if(stop>0){stop-=dt;if(b.s==='back'&&sim.eta>.25&&sim.sync)b.rv=(b.L-b.d)/Math.max(.1,sim.eta-dt)} // time lost to impact freezes is won back, so arrivals stay on the beat
    else{if(slow<1&&mode==='play')slow=Math.min(1,slow+dt*.45);acc+=dt*(mode==='play'?slow:1)*sim.rate;while(acc>=DT){acc-=DT;sim.step(DT);if(sim.ev.length){flush();if(stop>0||mode!=='play')break}if(!sim.rate){acc=0;break}}}}
  if(b.s==='held')trail=[];else if(b.s!=='stuck'){trail.push([b.x,b.y]);if(trail.length>10+heat*12)trail.shift()}
  let m=0;for(const e of sim.en)if(e.k!=='koi')m=Math.max(m,(e.y-330)/(LINE-330));if(sim.boss&&sim.boss.k)m=Math.max(m,(sim.boss.y-330)/(LINE-330));scared+=((play?clamp(m,0,1):0)-scared)*Math.min(1,dt*6);
  if(mu&&ac.state==='running'){mu.set({place:sim.place,giant:!!sim.boss,mode:mode==='play'?'play':mode==='title'?'title':'over',tier:sim.tier,danger:scared,lives:sim.lives,pot:sim.pot});mu.tick();beat=mu.pulse();mu.air(play&&b.s!=='held',b.s==='back'?b.rv:sim.v,b.x,b.s==='back'?clamp(1-sim.eta/.7,0,1):0)}else beat=Math.exp(-(T*1.9%1)*5);
  const ez=(v,k)=>v*Math.exp(-k*dt);heat+=((mode==='play'?sim.tier/CFG.cap:0)-heat)*Math.min(1,dt*5);trauma=Math.max(0,trauma-dt*1.9);punch=ez(punch,9);kick[0]=ez(kick[0],13);kick[1]=ez(kick[1],13);bump=ez(bump,5);potBump=ez(potBump,9);ringFx=ez(ringFx,6);swing=ez(swing,9);flashR=Math.max(0,flashR-dt*2);
  lean+=(clamp((b.x-PX)/200,-1,1)*(b.s==='held'?0:1)-lean)*Math.min(1,dt*9);
  if(sim.pot<potShow)potShow=sim.pot;else potShow+=(sim.pot-potShow)*Math.min(1,dt*9);scoreShow+=(sim.coins-scoreShow)*Math.min(1,dt*6);
  const ft=dt*(mode==='dying'?.35:1);for(const p of P){if(p.to){p.d-=ft;if(p.d>0){p.x+=p.vx*ft;p.y+=p.vy*ft;p.vx=ez(p.vx,5);p.vy=ez(p.vy,5);p.x0=p.x;p.y0=p.y}else{if(!p.x0){p.x0=p.x;p.y0=p.y}p.t+=ft*2.6;const q=p.to==='pot'?potAt():p.to==='score'?[40,TOP+42]:p.to,u=Math.min(1,p.t)**2.2;p.x=p.x0+(q[0]-p.x0)*u;p.y=p.y0+(q[1]-p.y0)*u;if(p.t>=1){p.l=0;if(p.to==='pot')potBump=Math.min(1,potBump+.3);if(p.to==='score')bump=1}}}
    else{p.vy+=p.g*ft;p.vx=ez(p.vx,1.6);p.x+=p.vx*ft;p.y+=p.vy*ft;p.l-=ft;if(p.l<=0&&p.r>3.2&&Math.random()<.4){sg.fillStyle=p.c;sg.globalAlpha=.22;sg.beginPath();sg.arc(p.x,p.y,p.r,0,TAU);sg.fill();sg.globalAlpha=1}}}
  const age=(a)=>a.filter(o=>(o.l-=ft)>0);P=P.filter(p=>p.l>0);pops=age(pops);rings=age(rings);slashes=age(slashes);oldLines=age(oldLines);if(seal&&(seal.l-=dt)<=0)seal=null;if(note&&(note.l-=dt)<=0)note=null;if(hint&&(hint.l-=dt)<=0){hint=null;if(nextHint){tell(...nextHint);nextHint=null}}if(fadeP>0&&(fadeP-=dt*1.6)<=0)old=null;if(lostFx&&(lostFx.l-=dt)<=0)lostFx=null;
  if((fadeT+=dt)>.6){fadeT=0;sg.save();sg.globalCompositeOperation='destination-out';sg.globalAlpha=.035;sg.fillRect(L0,TOP-60,VW,900);sg.restore()} // the paper slowly drinks the ink
  draw(dt)}
setInterval(()=>{if(mu&&ac.state==='running'&&!document.hidden)mu.tick()},60);
requestAnimationFrame(frame);
window.__og={tell,store,get sim(){return sim},get mode(){return mode},get mu(){return mu},newRun,get n(){return P.length}};

