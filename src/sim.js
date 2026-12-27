// Own Goal rules. No rendering, no DOM: bots.js runs this exact file, build.sh inlines it into the page.
const W=390,PX=195,PY=590,LINE=556;
const CFG={v0:640,gain:1.078,cap:15,back0:.72,minBack:.46,perfect:[.12,.055],good:[.3,.15],late:[.22,.095],soft:.52,slip:3,keep:.4,dry:5.5,dead:26,near:210,
  snare:.5,heavy:3,koiPot:40,koiGap:13,blind:2.4,uncaught:.25,grace:1.7};
const RAD={mite:12,grunt:18,heavy:27,snare:22,squid:21,koi:20},LIVES=3;
// Four things to throw. A grade changes what the weapon does; the first line of `does` is the weapon itself.
const WEAPONS={
  boom:{name:'Boomerang',sp:1,R:19,cost:[0,100,420],does:['Out along one side, home along the other','A catch keeps half its speed','Every third strike throws a twin']},
  kite:{name:'Heron feather',sp:.92,R:21,cost:[0,240,520],does:['Slide to steer it the whole way','Stays out half as long again','Every kill keeps it out longer']},
  hook:{name:'Old hook',sp:.86,R:20,cost:[0,280,600],does:['Drags what it hits home. Strike to smash it','A much wider catch','What it drags hooks others']},
  bell:{name:'Cracked bell',sp:.95,R:14,cost:[0,320,680],does:['Bursts at the far end of your loop','A bigger burst','Rings again as it lands, and clears your line']}};
const PLACES=[{name:'Bamboo grove',boss:'heron',gift:'kite'},{name:'The river',boss:'mother',gift:'hook'},{name:'Bell temple',boss:'crab',gift:'bell'}];
const STAGES=[{p:0},{p:0},{p:0,boss:1},{p:1},{p:1},{p:1,boss:1},{p:2},{p:2},{p:2,boss:1},{p:2,home:1}];
const GIANTS={heron:{name:'The Heron',hp:190,loot:120},mother:{name:'Mother of Koi',hp:330,loot:220},crab:{name:'The Bell Hermit',hp:400,loot:320}};
const RIVER=[205,345],TALL=106,STALK=150,WR=62;
const TAUGHT=4;
const lerp=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>v<a?a:v>b?b:v,far=(a,b,c,d)=>Math.hypot(a-c,b-d);
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function inside(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// How a crowd arrives. Each shape rewards a different throw: rows for falling bamboo, files for one side of a loop, a ring for its far end.
const PACKS={
  row:n=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*29,(i%2)*9]),
  file:n=>Array.from({length:n},(_,i)=>[(i%2?9:-9),-i*21]),
  flanks:n=>Array.from({length:n},(_,i)=>[(i%2?1:-1)*95,-(i>>1)*27]),
  ring:n=>Array.from({length:n},(_,i)=>{const a=6.283*i/n;return[Math.cos(a)*58,Math.sin(a)*50-50]}),
  arch:n=>Array.from({length:n},(_,i)=>{const a=Math.PI*(i/(n-1));return[-Math.cos(a)*112,-Math.sin(a)*92]}),
  knot:n=>Array.from({length:n},(_,i)=>{const a=i*2.4,q=13*Math.sqrt(i+.4);return[Math.cos(a)*q,Math.sin(a)*q-40]})};
class Sim{
  constructor(seed,{tut=false,top=0,place=0}={}){Object.assign(this,{r:rng(seed),top,start:place,aim:null,drops:[],side:1,t:0,g:0,lives:LIVES,score:0,coins:0,pot:0,tier:0,best:0,lost:0,banks:0,bigBank:0,par:0,kills:0,chain:0,mended:0,
      en:[],ev:[],taps:[],plan:[],total:0,koi:4,blind:0,frz:0,grace:0,hold:false,gid:0,groups:{},dead:false,won:false,shop:false,tut:tut?0:TAUGHT,skill:0,wins:0,flip:1,stage_:place*3,place,stalks:[],bells:[],whirl:null,cur:1,curT:0,boss:null,anger:0,strikes:0,gift:null});
    this.own={boom:1};this.arm='boom';for(let i=0;i<place;i++)this.own[PLACES[i].gift]=1;
    this.b={s:'held',x:PX,y:PY,hx:0,hy:-1,t:0,due:0,n:0,d:0,i:0,set:null,tr:[]};if(tut)this.stage();else if(place){this.stage_--;this.coins=place*380;this.arm=PLACES[place-1].gift;this.setPlace(place);this.shop=true}else this.begin()}
  // --- derived
  get warm(){return this.tut<TAUGHT}
  get S(){return STAGES[this.stage_]}
  get grade(){return this.own[this.arm]||1}
  get R(){return WEAPONS[this.arm].R+(this.arm==='hook'&&this.grade>1?10:0)}
  get v(){return CFG.v0*WEAPONS[this.arm].sp*CFG.gain**this.tier}
  get vb(){const k=this.warm?.6:CFG.back0;return this.v*Math.min(1,k+this.tier*(1-k)/5)}
  get burst(){return this.grade>1?122:88}
  get air(){return 1.5*(this.grade>1?1.5:1)}
  get left(){return this.plan.length+this.en.filter(e=>e.k!=='koi').length}
  win(k){return lerp(...CFG[k],this.tier/CFG.cap)}
  get eta(){const b=this.b;return b.s==='back'?(b.L-b.d)/b.rv-b.due:b.s==='out'&&b.loop?(b.La-b.d)/b.ov+b.Lr/b.rv:9}
  // --- lesson
  add(k,x,y,v,o){const e={k,x,y,v,r:RAD[k],s:this.r()*9,a:0,stun:0,...o};this.en.push(e);return e}
  // Nobody can get stuck: enough goes, however scrappy, always moves on.
  // Four beats: aim with it in hand; strike it as it lands; do both; catch it. Each waits for you the first time, then slows, then runs true.
  stage(){const y=this.top*.3+200,on=(T,side,ix)=>{const p=this.path(T,side).pts;for(const i of ix)this.add('grunt',p[i][0],p[i][1],0,{q:this.flip})};
    if(this.tut===0){this.en=[];on([262,y],1,[26,48,70])}
    if(this.tut===1&&!this.en.length)for(const[x,h]of[[95,0],[195,-50],[295,0]])this.add('grunt',x,y+h,0);
    if(this.tut===2){this.flip*=-1;on([195+95*this.flip,y],this.flip,[24,38,50,64])}}
  advance(){this.tut++;this.skill=this.wins=0;this.en=[];this.ev.push(['tut',this.tut]);
    if(this.tut===TAUGHT){this.score=this.coins=this.pot=this.kills=this.chain=this.par=this.banks=this.bigBank=this.lost=0;this.taps=[];this.tier=0;this.begin();return}
    if(this.tut===3)this.pot=Math.max(this.pot,24);if(this.tut<2)this.stage()}
  // how fast time runs in the lesson: it stops dead for the one thing being asked, less and less as it is learned
  get rate(){if(!this.warm||this.tut===0||this.b.s!=='back')return 1;const e=this.eta,k=this.skill;
    if(e<.5&&!this.hold&&k<2||this.tut===2&&e<.5&&!this.aim&&k<1||this.tut<3&&e<=.045&&k<1)return 0;return e<.9?[.45,.65,1][k]||1:1}
  // --- places: what the ground does to a throw
  setPlace(p){this.place=p;const r=this.r;this.stalks=p===0?[46,120,195,270,344].map((x,i)=>({x,y:[330,225,295,225,330][i]+r()*30-15,st:'up',t:0,dir:1,h:0})):[];
    this.whirl=p===1?{x:r()<.5?125:265,y:(RIVER[0]+RIVER[1])/2}:null;this.cur=1;this.curT=0;this.bells=p===2?[{x:78,y:300,t:0},{x:312,y:300,t:0},{x:195,y:205,t:0}]:[]}
  bend(y){if(this.place!==1)return 0;const u=(y-RIVER[0]+45)/(RIVER[1]-RIVER[0]+90);return u<=0||u>=1?0:Math.sin(u*Math.PI)**2*52*this.cur}
  // --- one thumb position defines a whole loop: out along one side, round the aimed point, home along the other
  path(T,side){const X=T[0]-PX,Y=T[1]-PY,D=Math.hypot(X,Y)||1,nx=-Y/D*side,ny=X/D*side,w=D*.36,cx=v=>lim(v,17,W-17),pts=[];let L=0,La=0,ia=0,o=null,spun=!this.whirl;
    const A=[[PX,PY],[PX+X*.3+nx*w,PY+Y*.3+ny*w],[T[0]+nx*w*.85,T[1]+ny*w*.85],T],B=[T,[T[0]-nx*w*.85,T[1]-ny*w*.85],[PX+X*.3-nx*w,PY+Y*.3-ny*w],[PX,PY]],put=(x,y)=>{if(o)L+=Math.hypot(x-o[0],y-o[1]);pts.push([x,y,L]);o=[x,y]};
    for(let i=0;i<=96;i++){const c=i<=48?A:B,t=i<=48?i/48:(i-48)/48,u=1-t,q=[0,1].map(j=>u*u*u*c[0][j]+3*u*u*t*c[1][j]+3*u*t*t*c[2][j]+t*t*t*c[3][j]);put(cx(q[0]+this.bend(q[1])),q[1]);
      // the whirlpool catches a throw that comes near and swings it once right round
      if(!spun&&far(q[0]+this.bend(q[1]),q[1],this.whirl.x,this.whirl.y)<44){spun=true;const h=this.whirl,a0=Math.atan2(o[1]-h.y,o[0]-h.x),r0=far(o[0],o[1],h.x,h.y);for(let k=1;k<=22;k++){const f=k/22,rr=lerp(r0,WR,Math.sin(f*Math.PI));put(cx(h.x+Math.cos(a0+side*f*6.283)*rr),h.y+Math.sin(a0+side*f*6.283)*rr)}}
      if(i===48){La=L;ia=pts.length-1}}
    return{pts,L,La,ia,spun:!!this.whirl&&spun}}
  target(){let m=null;for(const e of this.en)if(e.k!=='koi'&&!e.hk&&(e.k!=='heavy'||this.breaks(e))&&(!m||e.y>m.y))m=e;return m||this.en.find(e=>e.k!=='koi'&&!e.hk)}
  auto(){const e=this.target(),g=this.boss&&this.spots()[0];if(e||g){const q=g&&(!e||e.y<330)?g:e;return[lim(q.x,20,W-20),Math.min(PY-CFG.near,q.y+(q.v||0)*.8)]}return[PX+60*this.side,PY-380]}
  breaks(e){return this.tier>=CFG.heavy||e.stun>0||this.frz>0||this.arm==='hook'}
  // Everything this aim would do if released on time. The page draws these marks; the bots choose by them.
  preview(T,wait){const p=this.path(T,this.side),t2=Math.min(CFG.cap,this.tier+1),v=CFG.v0*WEAPONS[this.arm].sp*CFG.gain**t2,en=[],stalks=[],bells=[],giant=[],feet=[],far_=p.pts[p.ia],R=this.R-3,sp=this.spots();let rung=false;
    const at=(e,t)=>e.k==='koi'?[e.x+e.d*88*t,e.y]:[e.x+this.drift(e)*t,e.y+(rung||this.frz>0?0:e.v*t)];
    for(let i=2;i<p.pts.length-1;i+=2){const q=p.pts[i],t=wait+(q[2]<p.La?q[2]/v:p.La/v+(q[2]-p.La)/(v*.85));
      for(const e of this.en)if(!e.hk&&!en.includes(e)){const[x,y]=at(e,t);if(far(x,y,q[0],q[1])<e.r+R&&(rung||t2>=CFG.heavy||e.k!=='heavy'||this.breaks(e)))en.push(e)}
      for(const s of this.stalks)if(s.st==='up'&&!stalks.some(a=>a.s===s)&&Math.abs(q[0]-s.x)<R&&q[1]>s.y-70&&q[1]<s.y+14)this.topple(s,Math.sign(q[0]-p.pts[i-2][0])||1,stalks);
      for(const b of this.bells)if(b.t<=0&&!bells.includes(b)&&far(b.x,b.y,q[0],q[1])<22+R){bells.push(b);rung=true}
      for(const g of sp)if(!giant.includes(g)&&far(g.x,g.y,q[0],q[1])<g.r+R)giant.push(g)}
    if(this.arm==='bell'){for(const e of this.en)if(!en.includes(e)&&far(...at(e,wait+p.La/v),far_[0],far_[1])<this.burst+e.r)en.push(e);for(const g of sp)if(!giant.includes(g)&&far(g.x,g.y,far_[0],far_[1])<this.burst+g.r)giant.push(g)}
    const under=[];for(const{s,dir}of stalks)for(const e of this.en){const[x,y]=at(e,wait+.9);if(!under.includes(e)&&e.k!=='koi'&&this.crushes(s,dir,x,y,e.r))under.push(e)}
    if(this.boss?.k==='heron')for(const f of this.feet())if(inside(p.pts,f[0],f[1]))feet.push(f);
    return{en,under,stalks,bells,giant,feet,far:far_,spun:p.spun}}
  topple(s,dir,got){got.push({s,dir});for(const o of this.stalks)if(o.st==='up'&&!got.some(a=>a.s===o)&&Math.sign(o.x-s.x)===dir&&Math.abs(o.x-s.x)<STALK&&Math.abs(o.y-s.y)<90)this.topple(o,dir,got);return got}
  crushes(s,dir,x,y,r){const u=(x-s.x)*dir;return u>-r&&u<STALK+r*.5&&Math.abs(y-s.y)<27+r}
  picks(T){const p=this.path(T,this.side).pts;return this.drops.filter(d=>p.some(q=>far(q[0],q[1],d.x,d.y)<this.R+18))}
  drift(e){if(this.place!==1||e.y<RIVER[0]||e.y>RIVER[1]||e.k==='koi')return 0;const h=this.whirl;return this.cur*24+lim((h.x-e.x)*.55,-34,34)}
  // --- throwing
  launch(){if(this.tut===2)this.en=this.en.filter(e=>e.q===this.flip);if(this.tut===1)this.stage();if(!this.warm&&!this.boss&&!this.left&&this.b.s!=='held'){this.b.s='held';this.b.tr=[];this.aim=null;return}const b=this.b;this.strikes++;
    Object.assign(b,{s:'out',x:PX,y:PY,hx:0,hy:-1,d:0,i:0,t:0,due:0,n:0,re:false,used:false,set:null,aimed:!!this.aim,tr:[[PX,PY]],tw:null,far:false});this.groups={};
    const T=this.aim||this.auto();this.turn(T[0]);
    if(this.arm==='kite'){const D=far(T[0],T[1],PX,PY)||1;Object.assign(b,{loop:false,fly:this.air,to:[T[0],T[1]],hx:(T[0]-PX)/D,hy:(T[1]-PY)/D});this.aim=null;return}
    const p=this.path(T,this.side),Lr=p.L-p.La,o=p.La/this.v,k=Math.max(CFG.minBack,Lr/this.vb),d=this.arrive(o+k)/(o+k);Object.assign(b,{loop:true,path:p.pts,L:p.L,La:p.La,Lr,ov:p.La/(o*d),rv:Lr/(k*d)});
    if(this.arm==='boom'&&this.grade>2&&this.strikes%3===0){const q=this.path([2*PX-T[0],T[1]],-this.side);b.tw={path:q.pts,L:q.L,i:0,x:PX,y:PY};this.ev.push(['twin'])}
    this.aim=null}
  turn(x){if(Math.abs(x-PX)>16)this.side=x>PX?1:-1}
  // --- one thumb: press, slide to aim, let go to strike. The feather also follows the thumb while it is out.
  press(){this.hold=true;this.aim=null;this.b.set=null}
  slide(dx,dy){if(!this.hold||this.tut===3)return;if(Math.hypot(dx,dy)<CFG.dead){this.aim=null;return}
    const near=this.arm==='kite'?90:CFG.near;let x=lim(PX+dx,20,W-20),y=lim(PY+dy,this.top+24,PY-60);const D=Math.hypot(x-PX,y-PY);
    if(D<near){const k=near/D;x=lim(PX+(x-PX)*k,20,W-20);y=Math.min(y,PY-Math.sqrt(Math.max(0,near**2-(x-PX)**2)))}this.aim=[x,y];this.turn(x)}
  cancel(){this.hold=false;this.aim=null}
  release(lag=0){if(!this.hold||this.dead||this.shop)return;this.hold=false;const b=this.b;
    if(b.s==='held'){if(this.tut===0&&!this.aim){this.ev.push(['nudge']);return}this.launch();this.ev.push(['throw']);return}
    if(this.tut===0){this.aim=null;return}
    if(b.s==='out'&&this.arm==='kite'){this.aim=null;return}
    const e=this.eta-lag,back=b.s==='back';if(back&&e<.8)this.taps.push(e);
    if(this.warm&&(!back||e>this.win('good'))){this.aim=null;if(back&&e<.8)this.ev.push(['early']);return}
    // Early: the loop is set and flies by itself on arrival, at the price of some speed. Never a miss.
    if(!back||e>this.win('good')){if(back&&e<CFG.soft)b.used=true;if(this.aim||back&&e<CFG.soft){b.set={T:this.aim};this.ev.push(['set'])}this.aim=null;return}
    const p=e<=this.win('perfect')&&!b.used;this.par++;this.smash();if(p){this.tier=Math.min(this.warm?2:CFG.cap,this.tier+1);this.best=Math.max(this.best,this.tier)}
    if(this.tut===1&&(++this.wins>4||++this.skill>=3))this.advance();this.home();if(this.shop||this.won)return;this.launch();this.ev.push([p?'perfect':'good'])}
  // what happens at your feet when it lands and you deal with it
  smash(){const h=this.en.filter(e=>e.hk);if(!h.length)return;this.b.n=0;this.b.x=PX;this.b.y=PY;for(const e of h){e.x=PX+(e.x-PX)*.5;e.y=PY-30;this.kill(e,'smash')}this.ev.push(['smash',h.length])}
  home(){this.wrap();if(this.arm==='bell'&&this.grade>2){for(const e of[...this.en])if(e.k!=='koi'&&far(e.x,e.y,PX,PY)<190+e.r)this.kill(e,'bell');this.ev.push(['burst',PX,PY,190])}}
  // A missed return never costs a life: it knocks the pot across the field, to be looped back up before it dries.
  spill(late){const b=this.b;b.s='held';this.tier=0;this.wrap();for(const e of this.en)if(e.hk){e.hk=false;e.x=lim(PX+(this.r()-.5)*230,24,W-24);e.y=400+this.r()*40;e.stun=1.2}
    if(late)this.taps.push(-b.due);this.cancel();if(this.warm){this.wins++;this.skill=Math.max(0,this.skill-1);this.ev.push(['bonk',late]);return}this.scatter(late)}
  scatter(late,by){if(this.boss?.st==='die')return;const n=this.pot,save=Math.floor(n*CFG.keep),k=n<4?0:Math.min(9,4+Math.floor(n/60));this.pot=0;this.lost+=k?n-save:n;
    for(let i=0;i<k;i++){const v=Math.floor(save/k)+(i<save%k?1:0);this.drops.push({x:40+(W-80)*((i+.2+this.r()*.6)/k),y:Math.max(this.top+110,95)+this.r()*270,v,l:CFG.dry+this.r()*1.5})}this.ev.push(['spill',n,k,late,by])}
  back(k=1){const b=this.b,D=far(b.x,b.y,PX,PY),c=(70+D*.22)*k,cx=v=>lim(v,16,W-16);
    const p=[[b.x,b.y],[cx(b.x+b.hx*c),Math.max(this.top+10,Math.min(PY-40,b.y+b.hy*c))],[lerp(PX,b.x,.4),lerp(PY,b.y,.4)],[PX,PY]],pts=[];let L=0,o=null;
    for(let i=0;i<=48;i++){const t=i/48,u=1-t,q=[0,1].map(j=>u*u*u*p[0][j]+3*u*u*t*p[1][j]+3*u*t*t*p[2][j]+t*t*t*p[3][j]);if(o)L+=far(q[0],q[1],o[0],o[1]);pts.push([q[0],q[1],L]);o=q}
    // A known curve means the ring can show the exact arrival time, and never less than minBack of warning.
    Object.assign(b,{s:'back',path:pts,L,d:0,i:0,due:0,loop:false,rv:L/this.arrive(Math.max(CFG.minBack,L/this.vb))});this.ev.push(['turn'])}
  // The page plugs the music clock in here so returns land on the beat (at most half a grid step of nudge).
  arrive(d){return this.sync&&!this.warm?Math.max(CFG.minBack*.9,this.sync(d,this.tier)):d}
  grab(){const b=this.b;this.smash();this.home();if(this.shop||this.won)return;const n=this.pot;b.s='held';b.x=PX;b.y=PY;this.tier=this.arm==='boom'&&this.grade>1?this.tier>>1:0;this.pot=0;this.earn(n);if(n){this.banks++;this.bigBank=Math.max(this.bigBank,n);if(n>=20&&!this.warm){const d=Math.min(110,24+Math.sqrt(n)*4.5);for(const e of this.en)if(e.k!=='koi')e.shove=d;if(this.boss&&this.boss.k!=='mother'&&['walk','shell'].includes(this.boss.st))this.boss.y=Math.max(this.perch-48,this.boss.y-d*.3);this.ev.push(['shove',d])}}this.ev.push(['catch',n]);if(this.tut===3&&n)this.advance()}
  // Banking buys breath as well as coins: the bigger the pot, the further it throws the crowd back.
  // Coins are spent; the score is everything ever earned, so buying never costs you your record.
  earn(n){this.score+=n;this.coins+=n}
  // One life, one breath: whatever got through throws everything else back up the paper.
  hurt(why){if(this.warm||this.grace>0||this.dead)return;this.lives--;this.grace=CFG.grace;let n=0;for(const e of this.en)if(e.k!=='koi'&&!e.hk)e.shove=150;
    if(this.lives<=0){n=this.pot+this.drops.reduce((a,d)=>a+d.v,0);this.lost+=n;this.pot=0;this.drops=[]}
    this.ev.push(['hurt',why,n]);if(this.lives<=0){this.dead=true;this.ev.push(['dead'])}}
  // --- the journey
  begin(){const S=this.S;this.setPlace(S.p);Object.assign(this,{g:0,en:[],drops:[],plan:[],shop:false,gift:null,pot:0,tier:0,koi:4,blind:0,frz:0,grace:0,boss:null,strikes:0,lastly:false});if(!S.boss&&S.p===1&&!STAGES[this.stage_-1]?.p)this.anger=0;this.cancel();Object.assign(this.b,{s:'held',x:PX,y:PY,set:null});
    if(S.boss){this.summon(PLACES[S.p].boss);this.total=0}else{if(S.home)for(let i=0;i<3;i++)this.write(6+i*.4,i*17.5+.4,13.5,2-i);else this.write(this.stage_*1.05,.5,21+S.p*2,S.p);this.total=this.plan.length}
    this.ev.push(['level',this.stage_,S.p,!!S.boss])}
  // Each level is a fixed list, so what is left can be counted: crowds of small ones, with something awkward between them.
  write(d,t0,T,p){const r=this.r,v=32+d*7.8,first=d<1;let t=t0,last='',odd=0;const names=p===0?['row','row','flanks','arch','file']:p===1?['file','row','knot','ring','flanks']:['ring','knot','arch','flanks','file'];
    while(t<t0+T){let s;do s=names[Math.floor(r()*names.length)];while(s===last);last=s;const n=Math.round((s==='row'?7:8)+d*.75),f=PACKS[s](s==='row'?Math.min(12,n):n),id=++this.gid,xs=f.map(q=>q[0]),lo=Math.min(...xs),hi=Math.max(...xs),cx=22-lo+r()*Math.max(0,W-44-(hi-lo)),low=Math.max(...f.map(q=>q[1]));
      for(const[x,y]of f)this.plan.push({t,k:'mite',x:lim(cx+x,16,W-16),y:-24+y-low,v,o:{g:id,gn:f.length},p});
      t+=Math.max(1.5,2.7-d*.14);
      const m=1+(d>3?1:0)+(d>6?1:0);for(let i=0;i<m;i++){const q=r();let k='grunt';if(p===2&&q<.2&&odd!==1){k='squid';odd=1}else if(p>=1&&q<.38&&odd!==2){k='snare';odd=2}else if(!first&&q<.72)k='heavy';this.plan.push({t:t+i*.4,k,x:40+r()*(W-80),y:-28,v:v*({heavy:.68,snare:.8,squid:.6}[k]||1.08),o:k==='squid'?{a:2}:{},p})}
      t+=Math.max(1.2,2.3-d*.13)}
    this.plan.sort((a,b)=>a.t-b.t)}
  // The field is clear and the last throw is home. If it was not caught, the pot pays only a quarter, unless you have just felled a giant.
  finish(){const S=this.S,big=!!S.boss,all=this.pot+this.drops.reduce((a,d)=>a+d.v,0),got=big?all:Math.floor(all*CFG.uncaught),bonus=big?GIANTS[PLACES[S.p].boss].loot:60+12*this.stage_;this.lost+=all-got;Object.assign(this,{pot:0,drops:[],en:[],blind:0,frz:0,tier:0,boss:null});this.cancel();Object.assign(this.b,{s:'held',x:PX,y:PY,set:null});this.earn(got+bonus);
    if(big){this.gift=PLACES[S.p].gift;this.own[this.gift]=this.own[this.gift]||1;this.arm=this.gift}
    if(this.stage_===STAGES.length-1){this.won=true;this.score+=this.lives*250;this.ev.push(['won']);return}this.shop=true;this.ev.push(['clear',this.stage_,all,got,bonus,this.gift])}
  cost(k){return k==='life'?Math.round(170*1.6**this.mended/5)*5:WEAPONS[k].cost[this.own[k]]}
  can(k){return k==='life'?this.lives<LIVES:this.own[k]>0&&this.own[k]<3}
  buy(k){if(!this.shop||!this.can(k)||this.coins<this.cost(k))return false;this.coins-=this.cost(k);if(k==='life'){this.lives++;this.mended++}else this.own[k]++;return true}
  equip(k){if(this.shop&&this.own[k])this.arm=k}
  go(){if(!this.shop)return;this.stage_++;this.begin()}
  // --- hitting things
  kill(e,why){const b=this.b,i=this.en.indexOf(e);if(i<0)return;this.en.splice(i,1);b.n++;this.kills++;this.chain=Math.max(this.chain,b.n);
    // long chains pay, but gently, so a good aim into a crowd beats a lucky one without breaking the bank
    let pts=Math.round((this.tier+1)*({mite:.5,heavy:2,snare:1.5,squid:2}[e.k]||1)*(1+Math.min(b.n-1,20)*.12)*(e.stun>0||this.frz>0||why==='smash'?1.6:1))||1;
    if(e.k==='koi'){pts=Math.max(10*(this.tier+1),Math.round(this.pot*.3));if(this.place===1){this.anger++;this.ev.push(['anger',this.anger])}}this.pot+=pts;this.ev.push(['kill',e.x,e.y,pts,b.n,e.k,b.hx,b.hy,why]);
    if(e.g){const c=this.groups[e.g]=(this.groups[e.g]||0)+1;if(c===e.gn&&c>4){const x=c*(this.tier+2);this.pot+=x;this.ev.push(['sweep',e.x,e.y,x])}}
    if(this.arm==='kite'&&this.grade>2&&b.s==='out')b.fly=Math.min(this.air,b.fly+.09);
    if(this.tut===2&&b.aimed&&b.n===2&&(++this.wins>4||++this.skill>=2))this.advance()}
  fell(s,dir){for(const{s:o,dir:d}of this.topple(s,dir,[])){o.st='fall';o.dir=d;o.t=.34+Math.abs(o.x-s.x)*.0016;o.h=o.t;o.n=0}this.ev.push(['fell',s.x,s.y,dir])}
  ring(q){q.t=7;this.frz=2;if(this.boss?.k==='crab')this.knock(1.5);for(const e of this.en)e.stun=Math.max(e.stun,2);this.ev.push(['ring',q.x,q.y])}
  touch(x,y,w){ // everything one flying edge can meet at a point; returns true if the flight was interrupted
    const b=this.b,R=this.R;
    if(!this.warm){for(const s of this.stalks)if(s.st==='up'&&Math.abs(x-s.x)<R&&y>s.y-70&&y<s.y+14&&b.t>.1)this.fell(s,Math.sign(w.hx||b.hx)||1);
      for(const q of this.bells)if(q.t<=0&&far(q.x,q.y,x,y)<22+R)this.ring(q);
      if(this.boss){for(const g of this.spots())if(far(g.x,g.y,x,y)<g.r+R&&this.strike(g))return true}}
    for(const e of[...this.en]){if(e.hk||far(e.x,e.y,x,y)>R+e.r)continue;
      if(this.arm==='hook'&&e.k!=='koi'&&!this.warm){e.hk=true;e.hx=e.x-x;e.hy=e.y-y;b.n++;this.ev.push(['hooked',e.x,e.y,b.n]);continue}
      if(e.k==='heavy'&&!this.breaks(e)){if(b.s==='out'&&w===b){b.hx*=-1;b.hy*=-1;this.ev.push(['block',b.x,b.y]);this.back(.3);return true}continue}
      if(e.k==='snare'&&w===b&&!(e.stun>0)){b.s='stuck';b.by=e;b.due=CFG.snare;b.x=e.x;b.y=e.y;b.loop=false;e.held=true;this.ev.push(['snare',e.x,e.y]);return true}
      this.kill(e)}}
  along(b,p){const n=p.length;while(b.i<n-2&&p[b.i+1][2]<b.d)b.i++;const A=p[b.i],B=p[b.i+1],l=B[2]-A[2]||1,u=Math.min(1,(b.d-A[2])/l);b.x=lerp(A[0],B[0],u);b.y=lerp(A[1],B[1],u);const m=far(B[0],B[1],A[0],A[1])||1;b.hx=(B[0]-A[0])/m;b.hy=(B[1]-A[1])/m}
  apex(){const b=this.b;b.far=true;if(this.arm!=='bell'||this.warm)return;const q=this.burst;for(const e of[...this.en])if(far(e.x,e.y,b.x,b.y)<q+e.r)this.kill(e,'bell');else if(far(e.x,e.y,b.x,b.y)<q+70)e.stun=1.2;
    for(const s of this.stalks)if(s.st==='up'&&far(s.x,s.y-20,b.x,b.y)<q)this.fell(s,Math.sign(s.x-b.x)||1);if(this.boss)for(const g of this.spots())if(far(g.x,g.y,b.x,b.y)<q+g.r)this.strike(g,1.5);this.ev.push(['burst',b.x,b.y,q])}
  // --- giants. spots() is every part that can be hit right now.
  summon(k){const G=GIANTS[k],o={k,hp:G.hp,max:G.hp,t:0,cd:{},st:'in',w:1.6,falls:0,add:5};this.boss=k==='heron'?{...o,x:PX,y:this.perch,step:0,next:4.5,hx:PX,hy:40}:k==='mother'?{...o,x:-150,y:270,dir:1,a:0,seg:[],sc:Array(6).fill(1),passes:0,mouth:0}:{...o,x:PX,y:this.perch-48,ring:0,next:5,ph:0};if(k==='mother')for(let i=0;i<7;i++)this.boss.seg.push([-150-i*30,270])}
  // shorter screens have less paper, so giants start lower on them
  get perch(){return 228+this.top*.3}
  feet(){const g=this.boss;return g?.k==='heron'&&['walk','aim','peck'].includes(g.st)?[[g.x-42,g.y+Math.max(0,Math.sin(g.step))*-14],[g.x+42,g.y+Math.max(0,-Math.sin(g.step))*-14]]:[]}
  spots(){const g=this.boss;if(!g||g.st==='die'||g.st==='in')return[];
    if(g.k==='heron'){if(g.st==='down')return[{id:'head',x:g.hx,y:g.hy,r:30,x2:1.5},...[.28,.52,.76].map((u,i)=>({id:'n'+i,x:lerp(g.hx,g.x,u),y:lerp(g.hy,g.y-TALL+14,u)-Math.sin(u*3.14)*26,r:19,x2:1}))];return g.st==='aim'||g.st==='peck'?[{id:'head',x:g.hx,y:g.hy,r:30,x2:1}]:[]}
    if(g.k==='mother'){const o=g.seg.slice(1).map(([x,y],i)=>({id:'s'+i,i,x,y,r:i<4?27:19,x2:1}));o.unshift({id:'head',x:g.x,y:g.y,r:33,x2:g.st==='charge'?2:1});return o}
    return g.st==='out'?[{id:'body',x:g.x,y:g.y+44,r:40,x2:2},{id:'shell',x:g.x,y:g.y-62,r:42,x2:1}]:[{id:'bell',x:g.x,y:g.y,r:60,x2:0}]}
  harm(n,x,y,c){const g=this.boss;n=Math.max(1,Math.round(n));g.hp-=n;this.pot+=n;this.ev.push(['harm',x,y,n,c]);if(g.hp<=0&&g.st!=='die'){g.hp=0;g.st='die';g.w=2.2;for(const e of[...this.en])this.kill(e);this.ev.push(['felled',g.k,x,y])}}
  knock(n){const g=this.boss;if(g.st!=='shell'&&g.st!=='toll')return;if(g.st==='toll'){n+=1.5;g.st='shell';g.next=6;this.ev.push(['foiled',g.x,g.y])}g.ring+=n;this.ev.push(['clang',g.x,g.y,g.ring]);if(g.ring>=5){g.ring=0;g.st='out';g.w=4.6;this.ev.push(['out',g.x,g.y])}}
  strike(s,m=1){const g=this.boss,b=this.b;if(!g||(g.cd[s.id]||0)>this.t)return false;g.cd[s.id]=this.t+.28;const p=(this.tier+3)*.8*m*(this.arm==='hook'?1.5:1);
    if(g.k==='heron'){if(g.st==='down')this.harm(p*s.x2,s.x,s.y,s.id==='head');else{this.harm(p*1.5,s.x,s.y,true);g.st='walk';g.next=5;g.y=Math.max(this.perch-10,g.y-45);this.ev.push(['foiled',s.x,s.y])}return false}
    if(g.k==='mother'){if(s.id==='head'){this.harm(p*s.x2,s.x,s.y,g.st==='charge');if(g.st==='charge'){g.mouth++;g.y-=46;if(g.mouth>=2){g.st='flop';g.w=3.4;this.ev.push(['out',g.x,g.y])}else if(b.s==='out'&&!this.warm&&this.arm!=='kite'){b.s='stuck';b.by=null;b.due=.35;b.loop=false;b.x=g.x;b.y=g.y;this.ev.push(['snare',g.x,g.y]);return true}}}
      else if(g.sc[s.i]){g.sc[s.i]=0;this.harm(2,s.x,s.y);this.pot+=2*(this.tier+1);this.ev.push(['scale',s.x,s.y])}else this.harm(p*(g.st==='flop'?1.3:.8),s.x,s.y,g.st==='flop');return false}
    if(s.id==='bell')this.knock((1+this.tier/12)*m);else this.harm(p*s.x2,s.x,s.y,s.id==='body');return false}
  // The loop is home: did it go round anything worth pulling on?
  wrap(){const g=this.boss,b=this.b;if(!b.tr.length)return;const tr=b.tr;b.tr=[];const f=this.feet().filter(q=>inside(tr,q[0],q[1]));if(!f.length)return;g.st='down';g.w=f.length>1?5.4:3.9;g.falls++;const d=g.x>PX?-1:1;g.fx=lim(g.x+d*105,60,W-60);g.fy=Math.min(430,g.y+70);this.ev.push(['trip',g.x,g.y,f.length])}
  giant(dt){const g=this.boss;g.t+=dt;g.w-=dt;const slow=this.frz>0&&g.k!=='crab'?.3:1,down=dt*slow,adds=(n,k='mite')=>{const s=['row','flanks','arch'][Math.floor(this.r()*3)],f=PACKS[s](n),low=Math.max(...f.map(q=>q[1]));for(const[x,y]of f)this.add(k,lim(PX+x,16,W-16),this.top-24+y-low,46+this.stage_*3,{})};
    if(g.st==='die'){if(g.w<=0)this.finish();return}
    if(!['down','out','flop','in'].includes(g.st)&&(g.add-=dt)<=0){g.add=g.k==='mother'?7.5:8;adds(g.k==='heron'?6:g.k==='mother'?7:8);if(g.k==='crab'&&this.r()<.7)this.add('heavy',60+this.r()*270,this.top-28,38)}
    const over=()=>{if(g.y>LINE-18){this.hurt('giant');return true}};
    if(g.k==='heron'){const rest=()=>{g.hx=lerp(g.hx,g.x+Math.sin(g.t*1.3)*20,Math.min(1,dt*5));g.hy=lerp(g.hy,g.y-178,Math.min(1,dt*5))};
      if(g.st==='in'){rest();if(g.w<=0){g.st='walk'}return}
      if(g.st==='walk'){g.step+=down*3.2;g.y+=down*(17+g.falls*4);g.x=PX+Math.sin(g.t*.45)*62;rest();if((g.next-=down)<=0){g.st='aim';g.w=1.15;g.tx=lim(PX+(this.r()-.5)*170,60,W-60);this.ev.push(['warn',g.x,g.y])}if(over()){g.y=this.perch}}
      else if(g.st==='aim'){g.hx=lerp(g.hx,g.tx,dt*5);g.hy=lerp(g.hy,g.y-130,dt*5);if(g.w<=0){g.st='peck';g.w=.75}}
      else if(g.st==='peck'){g.hx=lerp(g.hx,g.tx,dt*8);g.hy=lerp(g.hy,470,dt*7);if(g.w<=0){g.st='walk';g.next=Math.max(3,5.4-g.falls*.6);if(this.pot>=8&&this.grace<=0)this.scatter(true,'heron');else for(let i=0;i<3;i++)this.add('mite',lim(g.tx+(i-1)*34,16,W-16),380,42,{});this.ev.push(['pecked',g.hx,g.hy])}}
      else if(g.st==='down'){g.hx=lerp(g.hx,g.fx,dt*7);g.hy=lerp(g.hy,g.fy,dt*7);if(g.w<=0){g.st='walk';g.next=3.6;g.y=Math.max(this.perch,g.y-95);this.ev.push(['rise'])}}}
    else if(g.k==='mother'){const mad=1+Math.min(.45,this.anger*.045+g.passes*.03),follow=()=>{let px=g.x,py=g.y;g.seg.forEach((q,i)=>{const L=i?29:8,d=far(q[0],q[1],px,py)||1;if(d>L){q[0]=px+(q[0]-px)/d*L;q[1]=py+(q[1]-py)/d*L}px=q[0];py=q[1]})};
      if(g.st==='in'||g.st==='swim'){if(g.st==='in'&&g.w<=0)g.st='swim';g.x+=g.dir*(g.st==='in'?60:92)*mad*down;g.y+=(230+Math.sin(g.t*1.5)*62+g.passes*7-g.y)*down*2.2;g.a=g.dir>0?0:Math.PI;
        if(g.st==='swim'&&(g.x>W+110||g.x<-110)){g.dir*=-1;g.passes++;g.x=g.dir>0?-90:W+90;g.seg.forEach((q,i)=>{q[0]=g.x-g.dir*i*29;q[1]=g.y});if(g.passes%2===0||g.passes===1&&this.anger>4)g.go=1;if(this.r()<.8)this.add('koi',g.dir>0?-60:W+60,170+this.r()*160,0,{d:g.dir})}
        if(g.go&&Math.abs(g.x-PX)<95){g.go=0;g.st='rear';g.w=1.1;g.mouth=0;this.ev.push(['warn',g.x,g.y])}}
      else if(g.st==='rear'){g.y-=30*dt;g.a=lerp(g.a,Math.PI/2,dt*6);if(g.w<=0)g.st='charge'}
      else if(g.st==='charge'){g.a=Math.PI/2;g.y+=(74*mad)*down;g.x+=(PX-g.x)*dt*.6+Math.sin(g.t*4)*40*dt;if(over()){g.st='swim';g.y=300;g.dir=1}}
      else if(g.st==='flop'){g.y+=Math.sin(g.t*20)*14*dt;if(g.w<=0){g.st='swim';g.dir=g.x>PX?1:-1}}
      follow()}
    else{if(g.st==='in'){if(g.w<=0)g.st='shell';return}
      if(g.st==='shell'){g.ph+=down;g.x=PX+Math.sin(g.ph*.8)*105;g.y+=(12+g.falls*3)*down;g.ring=Math.max(0,g.ring-.32*dt);if((g.next-=down)<=0){g.st='toll';g.w=1.35;this.ev.push(['warn',g.x,g.y])}if(over())g.y=this.perch-48}
      else if(g.st==='toll'){if(g.w<=0){g.st='shell';g.next=Math.max(4.2,6.5-g.falls*.7);this.tier=Math.max(0,this.tier-4);for(const e of this.en)if(!e.hk)e.shove=-46;g.y+=16;this.ev.push(['toll',g.x,g.y])}}
      else if(g.st==='out'){g.y-=6*dt;if(g.w<=0){g.st='shell';g.falls++;g.next=4;g.y=Math.max(this.perch-48,g.y-60);this.ev.push(['rise'])}}}}
  // --- one step
  step(dt){if(this.dead||this.shop||this.won)return;this.t+=dt;this.blind-=dt;this.frz-=dt;this.grace-=dt;
    if(!this.warm){this.g+=dt*(this.en.length||this.boss?1:3);
      if(this.boss){this.giant(dt);if(this.shop||this.dead||this.won||!this.boss)return}else if(!this.left){const b=this.b;if(b.s==='held'){this.finish();return}if(!this.lastly){this.lastly=true;if(b.s==='out'&&!b.loop)b.fly=0;if(this.pot)this.ev.push(['last',this.pot])}}
      while(this.plan.length&&this.plan[0].t<=this.g){const p=this.plan.shift();if(p.p!==this.place){this.setPlace(p.p);this.ev.push(['place',p.p])}this.add(p.k,p.x,this.top+p.y,p.v,p.o)}
      if(this.pot>=CFG.koiPot&&this.plan.length){this.koi-=dt;if(this.koi<=0){this.koi=this.place===1?6:CFG.koiGap;const d=this.r()<.5?1:-1;this.add('koi',d>0?-30:W+30,170+this.r()*170,0,{d});this.ev.push(['koi'])}}else this.koi=Math.max(this.koi,2);
      if(this.whirl){this.curT+=dt;const w=Math.floor(this.curT/9)%2?-1:1;this.cur+=lim(w-this.cur,-dt*1.6,dt*1.6)}
      for(const q of this.bells)q.t-=dt;
      for(const s of this.stalks){if(s.st==='up')continue;s.t-=dt;if(s.t>0)continue;if(s.st==='fall'){s.st='down';s.t=6;s.h=6;let n=0;for(const e of[...this.en])if(e.k!=='koi'&&!e.hk&&this.crushes(s,s.dir,e.x,e.y,e.r)){n++;this.kill(e,'bamboo')}this.ev.push(['crash',s.x,s.y,s.dir,n]);
          if(this.boss?.k==='heron'&&this.feet().some(f=>this.crushes(s,s.dir,f[0],f[1],6)))this.harm(4,this.boss.x,this.boss.y-20)}else s.st='up'}}
    for(const e of[...this.en]){if(e.held||e.hk)continue;if(e.k==='koi'){e.x+=e.d*88*dt;if(e.x<-75||e.x>W+75)this.en.splice(this.en.indexOf(e),1);continue}
      if(e.shove){const d=Math.sign(e.shove)*Math.min(Math.abs(e.shove),620*dt);e.shove-=d;e.y=Math.max(this.top-28,e.y-d)}
      if(e.stun>0){e.stun-=dt;continue}
      e.x=lim(e.x+this.drift(e)*dt,14,W-14);e.y+=e.v*dt;if(e.k==='squid'&&e.y>60){e.a-=dt;if(e.a<=0){e.a=5.5;this.blind=CFG.blind;this.ev.push(['spit',e.x,e.y])}}
      if(e.y>LINE){this.en.splice(this.en.indexOf(e),1);this.hurt('line');if(this.dead)return}}
    for(const d of[...this.drops])if((d.l-=dt)<=0){this.drops.splice(this.drops.indexOf(d),1);this.lost+=d.v;this.ev.push(['dry',d.x,d.y])}
    const b=this.b;if(b.s==='held'){if(this.tut===3&&(b.t+=dt)>1)this.launch();return}b.t+=dt;
    if(b.s!=='stuck')for(const d of[...this.drops])if(far(d.x,d.y,b.x,b.y)<this.R+22){this.drops.splice(this.drops.indexOf(d),1);this.pot+=d.v;this.ev.push(['gather',d.x,d.y,d.v,this.drops.length])}
    if(b.s==='stuck'){b.due-=dt;if(b.due<=0){b.due=0;if(b.by&&this.en.includes(b.by))this.kill(b.by);const D=far(PX,PY,b.x,b.y)||1;b.hx=(PX-b.x)/D;b.hy=(PY-b.y)/D;this.ev.push(['fling',b.x,b.y]);this.back(0)}return}
    if(b.s==='out'&&!b.loop)this.fly(dt);
    else if(b.s==='out'){b.d+=b.ov*dt;this.along(b,b.path);if(b.d>=b.La){b.s='back';b.rv=b.Lr/this.arrive(b.Lr/b.rv);this.ev.push(['turn']);this.apex()}}
    else{b.d+=b.rv*dt;if(b.d>=b.L){if(this.tut===0){Object.assign(b,{s:'held',x:PX,y:PY});if(!this.en.length||++this.wins>(this.en.length<3?3:5))this.advance();return}if(b.due===0)b.due=(b.d-b.L)/b.rv;else b.due+=dt;b.d=b.L;b.x=PX;b.y=PY;if(b.set){const T=b.set.T;this.smash();this.home();if(this.shop||this.won)return;this.tier=Math.max(0,this.tier-CFG.slip);this.aim=T;this.launch();this.ev.push(['soft']);return}
        if(this.hold&&!this.aim&&b.due>.05&&(!this.warm||this.tut===3)){this.grab();return}if(b.due>this.win('late'))this.spill(this.hold&&(!!this.aim||this.warm));return}
      this.along(b,b.path)}
    const l=b.tr[b.tr.length-1];if(!l||far(l[0],l[1],b.x,b.y)>7)b.tr.push([b.x,b.y]);
    if(b.tw){const w=b.tw;w.d=b.d/b.L*w.L;this.along(w,w.path);this.touch(w.x,w.y,w)}
    // what the hook has caught trails behind it in a bunch
    let hn=0;for(const e of[...this.en])if(e.hk){const q=b.tr[Math.max(0,b.tr.length-2-(hn>>1))]||[b.x,b.y],a=hn*2.4;e.x=lerp(e.x,q[0]+Math.cos(a)*13,Math.min(1,dt*16));e.y=lerp(e.y,q[1]+Math.sin(a)*13,Math.min(1,dt*16));hn++;
      if(this.grade>2)for(const o of this.en)if(!o.hk&&o.k!=='koi'&&far(o.x,o.y,e.x,e.y)<o.r+e.r){o.hk=true;b.n++;this.ev.push(['hooked',o.x,o.y,b.n])}}
    // lesson: the next ones to aim at step out on the other side as it turns for home
    if(this.tut===2&&!b.re&&b.s==='back'){b.re=true;this.stage()}
    this.touch(b.x,b.y,b)}
  // The feather: leans towards the thumb, never stops, and heads home when its breath runs out.
  fly(dt){const b=this.b;if(this.hold&&this.aim)b.to=[...this.aim];const D=far(b.to[0],b.to[1],b.x,b.y),want=Math.atan2(b.to[1]-b.y,b.to[0]-b.x),a=Math.atan2(b.hy,b.hx);let d=want-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;const m=(D<30?3:8.5)*(1+this.tier*.06)*dt,n=a+lim(d,-m,m),v=this.v*.82;
    b.hx=Math.cos(n);b.hy=Math.sin(n);b.x=lim(b.x+b.hx*v*dt+this.bend(b.y)*dt*1.5,16,W-16);b.y=lim(b.y+b.hy*v*dt,this.top+14,PY-20);b.fly-=dt;if(b.fly<=0)this.back()}
}
if(typeof module!=='undefined')module.exports={Sim,TAUGHT,CFG,WEAPONS,STAGES,PLACES,GIANTS,W,PX,PY,RAD,LINE,LIVES};
