// Plays the real rules with human-like error. Usage: node bots.js [runs] [shard 0-3] [skill,skill] [run|arms|stages]
// Bots need time to look, think and slide before they can aim. They check balance and exploits, never fun.
const{Sim,CFG,STAGES,W,PX,PY}=require('./sim.js');const[,,N_,K,SK,WHAT='run']=process.argv,N=+N_||12;
const gs=s=>s*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random()),q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)];
function worth(s,T,wait){const p=s.preview(T,wait),w=e=>(e.k==='koi'?2:1)+Math.max(0,e.y-150)/170;let v=p.en.reduce((a,e)=>a+w(e),0)+p.under.filter(e=>!p.en.includes(e)).reduce((a,e)=>a+w(e),0)+p.bells.length*(s.en.length>5?3:1)+p.feet.length*9+p.giant.length*(s.boss?.st==='shell'?4:5);return v+s.picks(T).length*1.3}
function choose(s,b,wait){const low=s.en.filter(e=>e.k!=='koi'&&!e.hk).sort((a,c)=>c.y-a.y)[0],g=s.spots()[0],f=s.feet();let best=null,bv=-1;
  for(let i=0;i<b.look;i++){let c;if(i<2&&low)c=[low.x+gs(25),low.y+low.v*wait-10+gs(20)];else if(g&&i%3===0)c=[g.x+gs(20),g.y+gs(25)];else if(f.length&&i%3===1)c=[s.boss.x+gs(30),s.boss.y-70+gs(30)];else c=[25+Math.random()*(W-50),s.top+40+Math.random()*(PY-CFG.near-s.top-40)];
    const T=[Math.max(20,Math.min(W-20,c[0])),Math.max(s.top+24,Math.min(PY-CFG.near,c[1]))],sd=s.side;s.turn(T[0]);const v=worth(s,T,wait);s.side=sd;if(v>bv){bv=v;best=T}}return best}
function bench(s,b){for(let i=0;i<9;i++){const w=b.arm&&s.own[b.arm]?b.arm:s.arm,o=['life',w,'boom'].filter(k=>s.can(k)&&s.coins>=s.cost(k));if(!o.length||b.buy===0)break;s.buy(o[0])}if(b.arm&&s.own[b.arm])s.equip(b.arm)}
function play(b,o={}){const s=new Sim(Math.random()*1e9|0,{place:o.place||0,top:+(process.env.TOP??-110)});if(o.stage!==undefined){s.stage_=o.stage;for(const k in o.own||{})s.own[k]=o.own[k];if(o.arm)s.arm=o.arm;s.begin()}
  s.sync=(d,t)=>{const u=t<7?.242:.117;return Math.max(1,Math.round((s.t+d)/u)-s.t/u)*u};const A={miss:0,line:0,times:[],ot:0,by:{}};let ready=.6,aimed=false,go=null,steer=0,st0=s.stage_;const dt=1/120;
  while(!s.dead&&!s.won&&s.t<900){if(s.shop){A.times.push(s.t-A.ot);A.ot=s.t;if(o.one)break;bench(s,b);s.go();ready=s.t+.6;aimed=false;go=null}
    s.step(dt);for(const e of s.ev){if(e[0]==='hurt'){A.line++;A.by[s.stage_]=(A.by[s.stage_]||0)+1}if(['soft','spill','catch'].includes(e[0])){if(e[0]==='spill'&&!e[4])A.miss++;ready=s.t+(e[0]==='soft'?b.think:.45);aimed=false;go=null}}s.ev=[];if(s.shop||s.dead||s.won)continue;
    if(b.mash){if((ready-=dt)<0){if(s.hold)s.release();else s.press();ready=b.mash/2}continue}
    const w=s.b.s,eta=s.eta,next=()=>{ready=s.t+b.think*(.8+Math.random()*.5);aimed=false;go=null};
    if(w==='held'){if(s.t>ready){s.press();aim(0);s.release();next()}continue}
    const bank=s.pot>=(b.bank??1e9)||!s.boss&&(s.left?s.pot>25&&s.left<=2:true);if(!s.hold&&!s.b.set&&(s.t>ready||eta<.35))s.press();
    if(s.arm==='kite'&&w==='out'){if(s.hold&&s.t>steer){steer=s.t+.12+b.think*.3;let m=null,v=1e9;for(const e of s.en){const d=Math.hypot(e.x-s.b.x,e.y-s.b.y)-e.y*.5;if(d<v){v=d;m=e}}const g=s.spots()[0]||null;if(g&&Math.random()<.7)m=g;if(m&&!b.tapOnly)s.slide(m.x-PX+gs(b.an),m.y-PY+gs(b.an))}continue}
    if(w==='back'||s.b.loop){if(!bank&&!aimed&&s.hold&&s.t>ready&&eta<8){aim(eta);aimed=true}if(bank){if(s.b.set)s.press();s.aim=null;continue}
      if(go==null&&eta<.4&&w==='back')go=s.t+eta+gs(b.tn*(s.blind>0?1.7:1))+b.lag;if(go!=null&&s.t>=go&&w==='back'){if(s.hold)s.release();if(s.b.s==='out')next();else go=1e9}}}
  function aim(wait){if(b.tapOnly)return;const c=choose(s,b,wait);if(c)s.slide(c[0]-PX+gs(b.an),c[1]-PY+gs(b.an))}
  return{t:s.t,score:s.score,stage:s.won?10:s.stage_,won:+s.won,chain:s.chain,...A,lives:s.lives,own:s.own}}
const P={first:{tn:.12,lag:.06,an:32,look:3,think:.75,bank:40},casual:{tn:.08,lag:.045,an:20,look:7,think:.55,bank:150},good:{tn:.05,lag:.025,an:12,look:14,think:.4,bank:300},strong:{tn:.035,lag:.01,an:7,look:26,think:.28,bank:600}};
const B=[],sk=(SK||'first,casual,good,strong').split(','),avg=(r,f)=>(r.reduce((s,x)=>s+f(x),0)/r.length);
if(WHAT==='run')for(const k of sk){B.push([k,P[k]]);if(k!=='first'){B.push([k+' never aims',{...P[k],tapOnly:1}],[k+' never banks',{...P[k],bank:undefined}],[k+' never buys',{...P[k],buy:0}])}else B.push(['mash',{mash:.2}])}
if(WHAT==='arms')for(const k of sk)for(const a of['boom','kite','hook','bell'])for(const g of[1,3])for(const st of[4,7])B.push([`${k} ${a}${g} stage ${st}`,P[k],{stage:st,arm:a,own:{[a]:g},one:1}]);
if(WHAT==='stages')for(const k of sk)for(let st=0;st<10;st++)B.push([`${k} stage ${st}`,P[k],{stage:st,arm:st<3?'boom':st<6?'kite':st<9?'hook':'bell',own:{kite:st>4?2:1,hook:st>7?2:1,bell:1,boom:2},one:1}]);
B.filter((_,i)=>K===undefined||K==='-'||i%4==K).forEach(([n,b,o])=>{const r=Array.from({length:N},()=>play(b,o));
  if(o)console.log(n.padEnd(24),`sec ${avg(r,x=>x.t).toFixed(0)}`.padEnd(9),`lives lost ${avg(r,x=>x.line).toFixed(1)}`.padEnd(16),`died ${avg(r,x=>+(x.lives<=0)).toFixed(2)}`.padEnd(11),`misses ${avg(r,x=>x.miss).toFixed(1)}`.padEnd(12),`score ${q(r.map(x=>x.score),.5)}`);
  else console.log(n.padEnd(20),`stage ${q(r.map(x=>x.stage),.5)} (${q(r.map(x=>x.stage),.1)}-${q(r.map(x=>x.stage),.9)})`.padEnd(16),`won ${avg(r,x=>x.won).toFixed(2)}`.padEnd(10),`sec ${q(r.map(x=>x.t),.5).toFixed(0)}`.padEnd(8),`score ${q(r.map(x=>x.score),.5)}`.padEnd(12),`misses ${avg(r,x=>x.miss).toFixed(1)}`)});
