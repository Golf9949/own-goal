// Own Goal rules. No rendering, no DOM: bots.js runs this exact file, build.sh inlines it into the page.
const W=390,PX=195,PY=590,LINE=556,BR=15;
const CFG={v0:640,gain:1.078,cap:15,back0:.72,minBack:.46,perfect:[.12,.055],good:[.3,.15],late:[.22,.095],soft:.52,slip:3,keep:.5,dry:5.5,dead:26,near:210,loopR:19,
  snare:.5,heavy:3,sp0:1.9,spMin:.55,spT:75,ev0:32,evT:4.2,
  lvG:20,lvT:23,formAt:7,formGap:9.5,heavyLv:2,snareLv:3,squidLv:5,koiPot:40,koiGap:13,blind:2.4,uncaught:.25};
// Bought between levels, kept until the run ends. cost(n) is the price of the next one after owning n.
const SHOP={
  blade:{name:'Long blade',max:3,base:220,up:2,text:n=>'Your loop cuts wider'},
  eye:{name:'Sharp eye',max:3,base:150,up:1.9,text:n=>'More time to let go'},
  pocket:{name:'Deep pocket',max:2,base:100,up:2,text:n=>`Lose ${[50,30,10][n+1]}% when you miss, not ${[50,30,10][n]}%`},
  grip:{name:'Firm grip',max:3,base:150,up:1.9,text:n=>`Keep up to ${2*(n+1)+1}x when you bank`},
  wave:{name:'Shockwave',max:3,base:180,up:1.9,text:n=>n?'Banking shoves enemies further':'Banking shoves enemies back'},
  edge:{name:'Heavy edge',max:2,base:100,up:2,text:n=>`Break heavies at ${3-n}x, not ${4-n}x`},
  greed:{name:'Gold ink',max:3,base:120,up:2.2,text:n=>'Every kill pays 20% more'},
  life:{name:'Extra life',max:99,base:200,up:1.8,text:n=>'Three at most'}};
const LIVES=3;
const RAD={grunt:18,heavy:27,snare:22,squid:21,koi:20};
const lerp=(a,b,t)=>a+(b-a)*t;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SHAPES=[
  n=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*52,(i-(n-1)/2)*34]),                       // slash
  n=>Array.from({length:n},(_,i)=>{const a=Math.PI*(i/(n-1));return[-Math.cos(a)*105,-Math.sin(a)*75]}), // arch
  n=>Array.from({length:n},(_,i)=>{const a=6.283*i/n;return[Math.cos(a)*68,Math.sin(a)*68]}),            // ring
  n=>Array.from({length:n},(_,i)=>[(i%2?1:-1)*46,-(i-(n-1)/2)*48]),                       // zigzag
];
class Sim{
  constructor(seed,{tut=false,top=0}={}){Object.assign(this,{r:rng(seed),top,aim:null,drops:[],side:1,cur:null,t:0,g:0,lives:3,score:0,pot:0,tier:0,best:0,lost:0,banks:0,bigBank:0,par:0,kills:0,chain:0,en:[],ev:[],taps:[],koi:4,level:1,coins:0,up:{},shop:null,plan:[],blind:0,hold:false,gid:0,groups:{},dead:false,tut:tut?0:3});
    this.b={s:'held',x:PX,y:PY,hx:0,hy:-1,p:0,t:0,due:0,n:0,d:0,i:0,set:null};if(tut)this.stage();else this.begin()}
  // --- derived
  get warm(){return this.tut<3}
  get v(){return CFG.v0*CFG.gain**this.tier}
  get vb(){const k=this.warm?.6:CFG.back0;return this.v*Math.min(1,k+this.tier*(1-k)/5)}
  n(k){return this.up[k]||0}
  get R(){return CFG.loopR+5*this.n('blade')}
  get heavy(){return CFG.heavy-this.n('edge')}
  get left(){return this.plan.length+this.en.filter(e=>e.k!=='koi').length}
  win(k){return lerp(...CFG[k],this.tier/CFG.cap)*(1+.22*this.n('eye'))}
  get eta(){const b=this.b;return b.s==='back'?(b.L-b.d)/b.rv-b.due:b.s==='out'&&b.loop?(b.La-b.d)/b.ov+b.Lr/b.rv:9}
  // --- tutorial
  add(k,x,y,v,o){const e={k,x,y,v,r:RAD[k],s:this.r()*9,a:0,...o};this.en.push(e);return e}
  stage(){if(this.tut!==1)this.en=[];if(this.tut===0)for(const[x,y]of[[95,190],[195,130],[295,190]])this.add('grunt',x,y,0);
    if(this.tut===1){const p=this.path([255,this.top*.3+190],1).pts;for(const i of[13,24,48,66,80])if(!this.en.some(e=>e.x===p[i][0]&&e.y===p[i][1]))this.add('grunt',p[i][0],p[i][1],0)}}
  advance(){this.tut++;this.en=[];this.stage();if(this.tut===3){this.score=this.pot=this.kills=this.chain=this.par=this.banks=this.bigBank=0;this.taps=[];this.tier=0;this.begin()}this.ev.push(['tut',this.tut])}
  // --- blade
  target(){let m=null;for(const e of this.en)if(e.k!=='koi'&&(e.k!=='heavy'||this.tier>=this.heavy)&&(!m||e.y>m.y))m=e;return m||this.en.find(e=>e.k!=='koi')}
  // One thumb position defines a whole loop: out along one side, round the aimed point, home along the other.
  path(T,side){const X=T[0]-PX,Y=T[1]-PY,D=Math.hypot(X,Y),nx=-Y/D*side,ny=X/D*side,w=D*.36,cx=v=>Math.max(17,Math.min(W-17,v)),pts=[];let L=0,La=0,o=null;
    const A=[[PX,PY],[PX+X*.3+nx*w,PY+Y*.3+ny*w],[T[0]+nx*w*.85,T[1]+ny*w*.85],T],B=[T,[T[0]-nx*w*.85,T[1]-ny*w*.85],[PX+X*.3-nx*w,PY+Y*.3-ny*w],[PX,PY]];
    for(let i=0;i<=96;i++){const c=i<=48?A:B,t=i<=48?i/48:(i-48)/48,u=1-t,q=[0,1].map(j=>u*u*u*c[0][j]+3*u*u*t*c[1][j]+3*u*t*t*c[2][j]+t*t*t*c[3][j]);q[0]=cx(q[0]);if(o)L+=Math.hypot(q[0]-o[0],q[1]-o[1]);if(i===48)La=L;pts.push([q[0],q[1],L]);o=q}
    return{pts,L,La}}
  auto(){const e=this.target();return e?[Math.max(20,Math.min(W-20,e.x)),Math.min(PY-CFG.near,e.y+e.v*.8)]:[PX+60*this.side,PY-380]}
  // What would this aim hit if released on time? Used for the on-screen marks, and by the bots.
  hits(T,wait){const p=this.path(T,this.side),t2=Math.min(CFG.cap,this.tier+1),v=CFG.v0*CFG.gain**t2,got=[];for(let i=2;i<95;i+=2){const q=p.pts[i],t=wait+(q[2]<p.La?q[2]/v:p.La/v+(q[2]-p.La)/(v*.85));
      for(const e of this.en){if(got.includes(e))continue;const x=e.x+(e.k==='koi'?e.d*88*t:0),y=e.y+(e.k==='koi'?0:e.v*t);if(Math.hypot(x-q[0],y-q[1])<e.r+this.R-3&&(e.k!=='heavy'||t2>=this.heavy))got.push(e)}}return got}
  picks(T){const p=this.path(T,this.side).pts;return this.drops.filter(d=>p.some(q=>Math.hypot(q[0]-d.x,q[1]-d.y)<this.R+18))}
  launch(){if(this.tut<2)(this.tut===1||!this.en.length)&&this.stage();const b=this.b;
    Object.assign(b,{s:'out',x:PX,y:PY,hx:0,hy:-1,d:0,i:0,t:0,due:0,n:0,re:false,used:false,set:null,aimed:!!this.aim});this.groups={};
    const T=this.aim||this.auto();this.turn(T[0]);const p=this.path(T,this.side),Lr=p.L-p.La,o=p.La/this.v,k=Math.max(CFG.minBack,Lr/this.vb),d=this.arrive(o+k)/(o+k);Object.assign(b,{loop:true,path:p.pts,L:p.L,La:p.La,Lr,ov:p.La/(o*d),rv:Lr/(k*d)});
    this.aim=null}
  turn(x){if(Math.abs(x-PX)>16)this.side=x>PX?1:-1}
  // --- one thumb: press, slide to aim, let go to strike
  press(){this.hold=true;this.aim=null;this.b.set=null}
  slide(dx,dy){if(!this.hold)return;if(Math.hypot(dx,dy)<CFG.dead){this.aim=null;return}
    let x=Math.max(20,Math.min(W-20,PX+dx)),y=Math.max(this.top+24,Math.min(PY-60,PY+dy));const D=Math.hypot(x-PX,y-PY);
    if(D<CFG.near){const k=CFG.near/D;x=Math.max(20,Math.min(W-20,PX+(x-PX)*k));y=Math.min(y,PY-Math.sqrt(Math.max(0,CFG.near**2-(x-PX)**2)))}this.aim=[x,y];this.turn(x)}
  cancel(){this.hold=false;this.aim=null}
  release(lag=0){if(!this.hold||this.dead)return;this.hold=false;const b=this.b;
    if(b.s==='held'){this.launch();this.ev.push(['throw']);return}
    const e=this.eta-lag,back=b.s==='back';if(back&&e<.8)this.taps.push(e);
    // Early: the loop is set and flies by itself on arrival, at the price of some speed. Never a miss.
    if(!back||e>this.win('good')){if(back&&e<CFG.soft)b.used=true;if(this.aim||back&&e<CFG.soft){b.set={T:this.aim};this.ev.push(['set'])}this.aim=null;return}
    const p=e<=this.win('perfect')&&!b.used;this.par++;if(p){this.tier=Math.min(CFG.cap,this.tier+1);this.best=Math.max(this.best,this.tier)}
    if(this.tut===0&&this.par>=2)this.advance();this.launch();this.ev.push([p?'perfect':'good'])}
  // A missed return never costs a life: it knocks the pot across the field, to be looped back up before it dries.
  spill(late){const b=this.b;b.s='held';this.tier=0;if(late)this.taps.push(-b.due);this.cancel();if(this.warm){this.ev.push(['bonk',late]);return}
    const n=this.pot,save=Math.floor(n*(CFG.keep+.2*this.n('pocket'))),k=n<4?0:Math.min(9,4+Math.floor(n/60));this.pot=0;this.lost+=k?n-save:n;
    for(let i=0;i<k;i++){const v=Math.floor(save/k)+(i<save%k?1:0);this.drops.push({x:40+(W-80)*((i+.2+this.r()*.6)/k),y:Math.max(this.top+110,95)+this.r()*270,v,l:CFG.dry+this.r()*1.5})}this.ev.push(['spill',n,k,late])}
  back(k=1){const b=this.b,D=Math.hypot(b.x-PX,b.y-PY),c=(70+D*.22)*k,cx=v=>Math.max(16,Math.min(W-16,v));
    const p=[[b.x,b.y],[cx(b.x+b.hx*c),Math.max(this.top+10,Math.min(PY-40,b.y+b.hy*c))],[lerp(PX,b.x,.4),lerp(PY,b.y,.4)],[PX,PY]],pts=[];let L=0,o=null;
    for(let i=0;i<=48;i++){const t=i/48,u=1-t,q=[0,1].map(j=>u*u*u*p[0][j]+3*u*u*t*p[1][j]+3*u*t*t*p[2][j]+t*t*t*p[3][j]);if(o)L+=Math.hypot(q[0]-o[0],q[1]-o[1]);pts.push([q[0],q[1],L]);o=q}
    // A known curve means the ring can show the exact arrival time, and never less than minBack of warning.
    Object.assign(b,{s:'back',path:pts,L,d:0,i:0,due:0,loop:false,rv:L/this.arrive(Math.max(CFG.minBack,L/this.vb))});this.ev.push(['turn'])}
  // The page plugs the music clock in here so returns land on the beat (at most half a grid step of nudge).
  arrive(d){return this.sync?Math.max(CFG.minBack*.9,this.sync(d,this.tier)):d}
  grab(){const b=this.b,n=this.pot;b.s='held';b.x=PX;b.y=PY;this.tier=Math.min(this.tier,n?2*this.n('grip'):0);this.pot=0;this.earn(n);if(n){this.banks++;this.bigBank=Math.max(this.bigBank,n)}this.ev.push(['catch',n]);
    if(n&&this.n('wave')){const d=this.n('wave')*Math.min(75,18+Math.sqrt(n)*2.4);for(const e of this.en)if(e.k!=='koi')e.shove=d;this.ev.push(['shove',d])}
    if(this.tut===2&&n)this.advance()}
  // Coins are spent; the score is everything ever earned, so buying never costs you your record.
  earn(n){this.score+=n;this.coins+=n}
  hurt(why){if(this.warm)return;this.lives--;let n=0;if(this.lives<=0){n=this.pot+this.drops.reduce((a,d)=>a+d.v,0);this.lost+=n;this.pot=0;this.drops=[]}
    this.ev.push(['hurt',why,n]);if(this.lives<=0){this.dead=true;this.ev.push(['dead'])}}
  // --- director
  // Each level is a fixed list of enemies, so what is left can be counted. Levels start harder than the last began, and climb as they go.
  begin(){const r=this.r,L=this.level,g0=(L-1)*CFG.lvG+Math.max(0,L-5)*6;this.g=0;this.en=[];this.drops=[];this.plan=[];this.shop=null;this.pot=0;this.tier=0;this.koi=4;this.blind=0;this.cancel();Object.assign(this.b,{s:'held',x:PX,y:PY,set:null});
    let t=.5,form=CFG.formAt,snare=-9,squid=-9;while(t<CFG.lvT){const g=g0+t*.6,v=CFG.ev0+g/CFG.evT+(g/60)**2*5,y=-28,gap=Math.max(CFG.spMin,CFG.sp0*Math.exp(-g/CFG.spT));
      if(t>form){const n=4+Math.min(2,Math.floor(g/45)),f=SHAPES[Math.floor(r()*SHAPES.length)](n),id=++this.gid,xs=f.map(p=>p[0]),flip=r()<.5?-1:1,w=Math.max(...xs.map(Math.abs)),cx=w+30+r()*(W-2*w-60),low=Math.max(...f.map(p=>p[1]));
        for(const[x,fy]of f)this.plan.push({t,k:'grunt',x:cx+x*flip,y:y+fy-low,v:v*.9,o:{g:id,gn:n}});form=t+CFG.formGap;t+=gap+1.5;continue}
      const q=r();let k='grunt';if(L>=CFG.squidLv&&q<.1&&t-squid>9){k='squid';squid=t}else if(L>=CFG.snareLv&&q<.26&&t-snare>6){k='snare';snare=t}else if(L>=CFG.heavyLv&&q<.4)k='heavy';
      this.plan.push({t,k,x:36+r()*(W-72),y,v:v*({heavy:.68,snare:.8,squid:.6}[k]||1),o:k==='squid'?{a:2}:{}});t+=gap}
    this.ev.push(['level',L])}
  // The field is clear. A pot nobody caught pays only a quarter, so the best catch is just before the last kill.
  finish(){const all=this.pot+this.drops.reduce((a,d)=>a+d.v,0),part=Math.floor(all*CFG.uncaught),bonus=50+10*this.level;this.lost+=all-part;this.pot=0;this.drops=[];this.en=[];this.blind=0;this.cancel();Object.assign(this.b,{s:'held',x:PX,y:PY,set:null});this.tier=0;this.earn(part+bonus);
    const pool=Object.keys(SHOP).filter(k=>k!=='life'&&this.n(k)<SHOP[k].max),pick=[];while(pool.length&&pick.length<3)pick.push(...pool.splice(Math.floor(this.r()*pool.length),1));this.shop=[...pick,'life'];this.ev.push(['clear',this.level,all,part,bonus])}
  // Every purchase also makes everything else a little dearer, so a rich run still has to choose
  cost(k){const own=Object.values(this.up).reduce((a,n)=>a+n,0);return Math.round(SHOP[k].base*SHOP[k].up**this.n(k)*1.13**own/5)*5}
  can(k){return k==='life'?this.lives<LIVES:this.n(k)<SHOP[k].max}
  buy(k){if(!this.shop?.includes(k)||!this.can(k)||this.coins<this.cost(k))return false;this.coins-=this.cost(k);this.up[k]=this.n(k)+1;if(k==='life')this.lives++;return true}
  go(){if(!this.shop)return;this.level++;this.begin()}
  kill(e,why){const b=this.b;this.en.splice(this.en.indexOf(e),1);b.n++;this.kills++;this.chain=Math.max(this.chain,b.n);
    let pts=(this.tier+1)*b.n;pts=Math.round(pts*(1+.2*this.n('greed')));if(e.k==='koi')pts=Math.max(10*(this.tier+1),Math.round(this.pot*.35));this.pot+=pts;this.ev.push(['kill',e.x,e.y,pts,b.n,e.k,b.hx,b.hy]);
    if(e.g){const c=this.groups[e.g]=(this.groups[e.g]||0)+1;if(c===e.gn){const x=c*(this.tier+1)*2;this.pot+=x;this.ev.push(['sweep',e.x,e.y,x])}}
    if(this.tut===1&&b.aimed&&b.n>=3)this.advance()}
  along(){const b=this.b,n=b.path.length;while(b.i<n-2&&b.path[b.i+1][2]<b.d)b.i++;const A=b.path[b.i],B=b.path[b.i+1],l=B[2]-A[2]||1,u=Math.min(1,(b.d-A[2])/l);b.x=lerp(A[0],B[0],u);b.y=lerp(A[1],B[1],u);const m=Math.hypot(B[0]-A[0],B[1]-A[1])||1;b.hx=(B[0]-A[0])/m;b.hy=(B[1]-A[1])/m}
  step(dt){if(this.dead||this.shop)return;this.t+=dt;this.blind-=dt;
    if(!this.warm){if(!this.left){this.finish();return}this.g+=dt*(this.en.length?1:3);while(this.plan.length&&this.plan[0].t<=this.g){const p=this.plan.shift();this.add(p.k,p.x,this.top+p.y,p.v,p.o)}
      if(this.pot>=CFG.koiPot&&this.plan.length){this.koi-=dt;if(this.koi<=0){this.koi=CFG.koiGap;const d=this.r()<.5?1:-1;this.add('koi',d>0?-30:W+30,170+this.r()*170,0,{d});this.ev.push(['koi'])}}else this.koi=Math.max(this.koi,2)}
    for(const e of[...this.en]){if(e.held)continue;if(e.k==='koi'){e.x+=e.d*88*dt;if(e.x<-45||e.x>W+45)this.en.splice(this.en.indexOf(e),1);continue}
      if(e.shove>0){const d=Math.min(e.shove,620*dt);e.shove-=d;e.y=Math.max(this.top-28,e.y-d)}
      e.y+=e.v*dt;if(e.k==='squid'&&e.y>60){e.a-=dt;if(e.a<=0){e.a=5.5;this.blind=CFG.blind;this.ev.push(['spit',e.x,e.y])}}
      if(e.y>LINE){this.en.splice(this.en.indexOf(e),1);this.hurt('line');if(this.dead)return}}
    for(const d of[...this.drops])if((d.l-=dt)<=0){this.drops.splice(this.drops.indexOf(d),1);this.lost+=d.v;this.ev.push(['dry',d.x,d.y])}
    const b=this.b;if(b.s==='held')return;b.t+=dt;
    if(b.s!=='stuck')for(const d of[...this.drops])if(Math.hypot(d.x-b.x,d.y-b.y)<this.R+22){this.drops.splice(this.drops.indexOf(d),1);this.pot+=d.v;this.ev.push(['gather',d.x,d.y,d.v,this.drops.length])}
    if(b.s==='stuck'){b.due-=dt;if(b.due<=0){const e=b.by;b.due=0;this.kill(e);const D=Math.hypot(PX-b.x,PY-b.y)||1;b.hx=(PX-b.x)/D;b.hy=(PY-b.y)/D;this.ev.push(['fling',b.x,b.y]);this.back(0)}return}
    if(b.s==='out'){
      b.d+=b.ov*dt;this.along();if(b.d>=b.La){b.s='back';b.rv=b.Lr/this.arrive(b.Lr/b.rv);this.ev.push(['turn'])}}
    else{b.d+=b.rv*dt;if(b.d>=b.L){if(b.due===0)b.due=(b.d-b.L)/b.rv;else b.due+=dt;b.d=b.L;b.x=PX;b.y=PY;if(b.set){const T=b.set.T;this.tier=Math.max(0,this.tier-CFG.slip);this.aim=T;this.launch();this.ev.push(['soft']);return}
        if(this.hold&&!this.aim&&b.due>.05){this.grab();return}if(b.due>this.win('late'))this.spill(this.hold&&!!this.aim);return}
      this.along()}
    // lesson: targets return in time to be aimed at, and this flight can no longer touch them
    if(this.tut===1){if(!b.re&&b.s==='back'&&this.eta<.95){b.re=true;this.stage()}if(b.re)return}
    for(const e of[...this.en]){if(Math.hypot(e.x-b.x,e.y-b.y)>this.R+e.r)continue;
      if(e.k==='heavy'&&this.tier<this.heavy){if(b.s==='out'){b.hx*=-1;b.hy*=-1;this.ev.push(['block',b.x,b.y]);this.back(.3);return}continue}
      if(e.k==='snare'){b.s='stuck';b.by=e;b.due=CFG.snare;b.x=e.x;b.y=e.y;b.loop=false;e.held=true;this.ev.push(['snare',e.x,e.y]);return}
      this.kill(e)}}
}
if(typeof module!=='undefined')module.exports={Sim,SHOP,LIVES,CFG,W,PX,PY,RAD,BR,LINE};
