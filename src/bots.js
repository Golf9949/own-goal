// Usage: node bots.js [runs] [shard 0-3]. Bots now need time to look, think and slide before they can aim.
const{Sim,CFG,W,PX,PY}=require('./sim.js');const N=+process.argv[2]||24,K=process.argv[3];
const gs=s=>s*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)];
function choose(s,b,wait){const low=s.en.filter(e=>e.k!='koi').sort((a,c)=>c.y-a.y)[0];if(!low)return null;
  let best=null,bv=-1;for(let i=0;i<b.look;i++){const c=i<3?[low.x+gs(25),low.y+low.v*wait-10+gs(20)]:[25+Math.random()*(W-50),s.top+40+Math.random()*(PY-CFG.near-s.top-40)];const T=[Math.max(20,Math.min(W-20,c[0])),Math.max(s.top+24,Math.min(PY-CFG.near,c[1]))];const sd=s.side;s.turn(T[0]);const v=s.hits(T,wait).reduce((a,e)=>a+(e.k=='koi'?3:1)+Math.max(0,e.y-150)/170,0)+s.picks(T).length*1.3;s.side=sd;if(v>bv){bv=v;best=T}}return best}
function play(b){const s=new Sim(Math.random()*1e9|0);s.sync=(d,t)=>{const u=t<7?.242:.117;return Math.max(1,Math.round((s.t+d)/u)-s.t/u)*u};
  const A={miss:0,soft:0,line:0,back:0};let ready=.6,aimed=false,go=null,hits=0,thr=0;const dt=1/120;
  while(!s.dead&&s.t<420){s.step(dt);for(const e of s.ev){if(e[0]=='gather')A.back+=e[3];if(e[0]=='soft'){A.soft++;ready=s.t+b.think;aimed=false;go=null}if(e[0]=='hurt')A.line++;if(e[0]=='spill'){A.miss++;ready=s.t+.5;aimed=false;go=null}if(e[0]=='kill')hits++;if(e[0]=='catch'){ready=s.t+.4;aimed=false;go=null}}s.ev=[];
    if(b.mash){if((ready-=dt)<0){if(s.hold)s.release();else s.press();ready=b.mash/2}continue}
    const w=s.b.s,eta=s.eta,next=()=>{thr++;ready=s.t+b.think*(.8+Math.random()*.5);aimed=false;go=null};
    if(w=='held'){if(s.t>ready){s.press();aim(0);s.release();next()}continue}
    const bank=s.pot>=(b.bank??1e9);if(!s.hold&&!s.b.set&&(s.t>ready||eta<.35))s.press();
    if(w=='back'||s.b.loop){if(!bank&&!aimed&&s.hold&&s.t>ready&&eta<8){aim(eta);aimed=true}if(bank){if(s.b.set)s.press();s.aim=null;continue}
      if(b.coast&&s.tier>=b.coast&&aimed&&s.hold){s.release();continue}
      if(go==null&&eta<.4&&w=='back')go=s.t+eta+gs(b.tn*(s.blind>0?1.7:1))+b.lag;if(go!=null&&s.t>=go&&w=='back'){if(s.hold)s.release();if(s.b.s=='out')next();else go=1e9}}}
  function aim(wait){if(b.tapOnly)return;const c=choose(s,b,wait);if(c)s.slide(c[0]-PX+gs(b.an),c[1]-PY+gs(b.an))}
  return{t:s.t,score:s.score,top:s.best+1,chain:s.chain,per:hits/Math.max(1,thr),...A}}
// release timing assumed a little sloppier than tapping
const P={first:{tn:.12,lag:.06,an:32,look:3,max:1,think:.75},casual:{tn:.08,lag:.045,an:20,look:8,max:3,think:.55},good:{tn:.05,lag:.025,an:12,look:20,max:5,think:.4},strong:{tn:.035,lag:.01,an:7,look:45,max:8,think:.28}};
const B={mash:{mash:.2},'first bank 30':{...P.first,bank:30}};for(const k of['casual','good','strong']){for(const bank of[0,40,120,300,900,undefined])B[`${k} bank ${bank??'never'}`]={...P[k],bank};B[`${k} NEVER AIMS bank 120`]={...P[k],tapOnly:1,bank:120};B[`${k} COASTS early from 6x, bank 300`]={...P[k],coast:5,bank:300}}
Object.entries(B).filter((_,i)=>K===undefined||i%4==K).forEach(([n,b])=>{const r=Array.from({length:N},()=>play(b)),m=k=>q(r.map(x=>x[k]),.5),a=k=>(r.reduce((s,x)=>s+x[k],0)/N).toFixed(1);
  console.log(n.padEnd(36),`sec ${m('t').toFixed(0)} (${q(r.map(x=>x.t),.1).toFixed(0)}-${q(r.map(x=>x.t),.9).toFixed(0)})`.padEnd(19),`score ${m('score')}`.padEnd(13),`top ${m('top')}x`.padEnd(9),`chain ${m('chain')}`.padEnd(9),`kills/throw ${a('per')}  misses ${a('miss')} early ${a('soft')} won back ${a('back')}`)});
