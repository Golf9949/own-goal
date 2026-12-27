const{Sim}=require('./sim.js');
// Fails the build if a slow newcomer (reacting up to a second late to everything) cannot finish the lesson.
for(const lag of[.25,.5,.7,1]){const s=new Sim(3,{tut:true,top:-100});let t=0,q=[],log=[],asked='';const dt=1/240;const later=(k,f)=>{if(asked===k)return;asked=k;q.push([t+lag,f])};
while(t<240&&s.warm){t+=dt;for(const e of s.ev)if(['tut','bonk','early','perfect','good','catch','nudge','throw'].includes(e[0]))log.push(t.toFixed(0)+e[0]+(e[1]??''));s.ev=[];for(const a of q.filter(a=>a[0]<=t)){a[1]();asked=''}q=q.filter(a=>a[0]>t);
 const b=s.b,r=s.rate;if(r)s.step(dt*r);
 const aim=()=>{const T=s.tut===0?(s.en.length===3?[262,170]:s.en[0]?[s.en[0].x,s.en[0].y]:[200,200]):[195+95*s.flip,170];s.slide(T[0]-195,T[1]-590)};
 if(b.s==='held'){if(s.tut!==3)later('throw',()=>{s.press();if(s.tut===0)aim();s.release()})}
 else if(b.s==='back'&&s.tut>0){if(!s.hold)later('press',()=>s.press());else if(s.tut===2&&!s.aim)later('aim',aim);else if(s.tut<3&&(r===0||s.eta<lag*.9))later('go',()=>s.release())}}
if(s.warm||t>90){console.error('lesson: stuck at beat',s.tut,'when reacting',lag,'s late');process.exitCode=1}}
