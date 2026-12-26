// "Out and Back": adaptive score for Own Goal. Everything is synthesised, nothing is sampled.
// D minor, three 8-bar sections (A calm, B drive, C climax). The theme is a boomerang: it leaps away and falls home.
// All layers share one transport; the game only moves faders, picks sections, and plays notes from the current chord.
const mtof=m=>440*2**((m-69)/12);
// Chords are parsed from names so harmony can be written like a lead sheet. ^ = major 7th family, h = half-diminished.
const PC={C:0,Db:1,D:2,Eb:3,E:4,F:5,Gb:6,G:7,Ab:8,A:9,Bb:10,B:11},QU={'':[0,4,7],m:[0,3,7],m7:[0,3,7,10],m9:[0,3,7,10,14],m6:[0,3,7,9],'^7':[0,4,7,11],'^9':[0,4,7,11,14],7:[0,4,7,10],'7b9':[0,4,7,10,13],h7:[0,3,6,10],sus:[0,5,7,10]};
const CH={};
function chord(n){if(CH[n])return CH[n];const[,r,q,b]=n.match(/^([A-G]b?)([^/]*)(?:\/(.+))?$/),pcs=QU[q].map(x=>(x+PC[r])%12),core=pcs.slice(0,4),p=[],a=[];
  for(let m=57;p.length<4&&m<76;m++)if(core.includes(m%12))p.push(m);const arp=pcs.length>4?[pcs[0],pcs[1],pcs[2],pcs[4]]:core;for(let m=60;a.length<7;m++)if(arp.includes(m%12))a.push(m);
  let root=24+PC[b||r];while(root<33)root+=12;return CH[n]={r:root,f:root+((QU[q][2]+PC[r]-PC[b||r]+24)%12),p,a,pcs}}
// Sections. ch: one or two chords per bar. mel: [midi (0 = rest), 16ths]. ctr: the inner voice, two notes per bar, written against the tune.
const SONG={
  // A, the theme. Leaps a fifth, falls home; then a sixth; then an octave. Circle of fifths underneath.
  A:{ch:['Dm9','Dm/C','Bb^7','Eh7 A7','Dm9','Gm7 C7','F^7 Bb^7','Eh7 A7','Dm9','Dm/C','Bb^7','Eh7 A7','Bb^7 C7','Dm9','Gm7 A7','Dm'],
    mel:[[[62,2],[69,6],[67,2],[65,2],[64,4]],[[65,2],[64,2],[62,8],[69,4]],[[62,2],[70,6],[69,2],[67,2],[65,4]],[[67,6],[65,2],[64,4],[61,4]],
      [[62,2],[74,6],[72,2],[69,2],[65,4]],[[70,4],[74,4],[72,6],[70,2]],[[69,4],[72,4],[70,2],[74,6]],[[76,4],[74,2],[70,2],[73,4],[69,4]],
      [[62,2],[69,4],[70,1],[69,1],[67,2],[65,2],[64,4]],[[65,2],[67,2],[69,8],[74,4]],[[74,2],[77,6],[76,2],[74,2],[72,4]],[[70,6],[67,2],[69,4],[73,4]],
      [[74,6],[72,2],[76,6],[74,2]],[[77,4],[76,2],[74,2],[69,8]],[[70,4],[69,2],[67,2],[64,2],[67,2],[73,4]],[[74,12],[0,4]]],
    ctr:[[60,64],[62,60],[58,62],[62,61],[60,62],[67,64],[65,62],[62,64],[60,57],[60,62],[65,62],[64,67],[65,64],[62,64],[62,61],[57,57]]},
  // B, the chase. Looks toward F major, climbs by sequence, and is pulled back by the Neapolitan (Eb).
  B:{ch:['Bb^7','C7','Am7','Dm7','Gm7','C7','F^7 F7','Bb^7 A7','Bb^7','C7','A7','Dm7 D7','Gm7','Eb^7','Asus','A7b9'],
    mel:[[[74,6],[72,2],[74,2],[77,6]],[[76,6],[74,2],[72,4],[67,4]],[[69,2],[76,6],[74,2],[72,2],[67,4]],[[69,2],[77,6],[76,2],[74,2],[69,4]],
      [[70,4],[74,4],[77,4],[79,4]],[[76,6],[77,2],[79,4],[82,4]],[[81,8],[79,2],[77,2],[75,4]],[[74,6],[77,2],[76,4],[73,4]],
      [[77,6],[74,2],[77,2],[81,6]],[[79,6],[76,2],[72,4],[76,4]],[[81,6],[79,2],[76,4],[73,4]],[[77,4],[81,4],[78,4],[74,4]],
      [[79,6],[81,2],[82,4],[79,4]],[[79,6],[77,2],[75,4],[74,4]],[[74,8],[76,4],[79,4]],[[73,4],[76,4],[79,4],[82,4]]],
    ctr:[[65,65],[64,67],[67,64],[65,60],[62,58],[60,58],[60,63],[65,64],[62,62],[60,64],[64,61],[62,60],[62,65],[67,70],[69,67],[67,64]]},
  // C, the summit. The theme an octave up in harmony, then the floor lifts a minor third into F minor and it soars again.
  C:{ch:['Dm9','Bb^7','Gm7','A7','Dm9','Bb^7 C7','F^7 C7','C7b9','Fm9','Db^7','Bbm7','Eb7','Ab^7','Db^7','Eh7','A7b9'],
    mel:[[[74,2],[81,6],[79,2],[77,2],[76,4]],[[74,2],[82,6],[81,2],[79,2],[77,4]],[[79,4],[81,2],[82,6],[81,2],[79,2]],[[81,6],[79,2],[76,4],[73,4]],
      [[74,2],[86,6],[84,2],[81,2],[77,4]],[[86,6],[82,2],[84,4],[79,4]],[[81,8],[79,4],[82,4]],[[76,4],[79,4],[82,4],[84,4]],
      [[77,2],[84,6],[82,2],[80,2],[79,4]],[[77,2],[85,6],[84,2],[82,2],[80,4]],[[82,4],[84,2],[85,6],[84,2],[82,2]],[[79,6],[82,2],[85,4],[82,4]],
      [[84,6],[82,2],[80,4],[75,4]],[[77,4],[80,4],[84,8]],[[82,6],[79,2],[76,4],[74,4]],[[73,4],[76,4],[79,4],[81,4]]],
    ctr:[[65,64],[65,62],[65,62],[64,67],[69,65],[65,67],[69,70],[67,64],[68,67],[68,65],[65,68],[70,67],[68,72],[68,65],[67,70],[69,70]]},
  // H, home. The same tune in D major, heard only when you bank a pot worth having. Bar 6 borrows a minor iv for the lump in the throat.
  H:{ch:['D^9','Bm7','G^7','A7','D^9 D7','G^7 Gm6','D/A A7','D'],
    mel:[[[74,2],[81,6],[79,2],[78,2],[76,4]],[[78,2],[76,2],[74,8],[69,4]],[[74,2],[83,6],[81,2],[79,2],[78,4]],[[76,6],[78,2],[79,4],[73,4]],
      [[74,2],[86,6],[84,4],[81,4]],[[83,6],[81,2],[82,4],[79,4]],[[78,6],[81,2],[79,4],[76,4]],[[74,12],[0,4]]],
    ctr:[[66,69],[71,69],[67,66],[69,67],[66,62],[66,67],[69,67],[66,69]]}};
for(const k in SONG){SONG[k].bars=SONG[k].ch.map(x=>{const[a,b]=x.split(' ').map(chord);return[a,b||a]})}
// Percussion, two-bar patterns. The 3-3-4-2-4 accent runs through drums, koto and strings and holds the groove together.
const ACC=[1,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0];
const TAIKO=[1,0,0,.35,0,0,.75,0,0,0,.6,0,.9,0,0,0, 1,0,0,.35,0,0,.75,0,.4,0,.7,0,.9,0,.5,.7];
const KI=[0,0,.7,0,0,.5,0,0,0,.4,0,.7,0,0,.8,0, 0,0,.7,0,0,.5,0,.4,0,.4,0,.7,0,.6,.8,.5];
const ARP=[0,2,3,1,4,3,5,2,6,4,3,5,2,3,1,2], ARP2=[6,4,3,5,2,3,1,2,0,2,3,1,4,3,5,4];
//            low tier..: fader opens between [from, to] tiers
const FADE={taiko:[-1,0],pad:[-1,0],bass:[0,1.5],koto:[-1,1],shime:[1,3],mel:[0,3],ki:[2,4],clap:[5,7],strings:[6,8],ctr:[4,6],shake:[9,11],high:[10,12]};
const TINT=[{ki:[1.2,.45],koto:[1,.7]},{shake:[1,.6],pad:[1.2,1],koto:[1.1,.9],taiko:[.8,.5]},{ctr:[1.2,.6],strings:[1.1,0],taiko:[1.1,.8],clap:[1,.25]}],GIANT={taiko:1,bass:1,shime:.9,strings:.75,ctr:.9,ki:.6};
const MIX={taiko:.95,pad:.2,bass:.5,koto:.52,shime:.3,mel:.46,ki:.24,clap:.34,strings:.17,ctr:.15,shake:.13,high:.22,danger:.22};
class Music{
  constructor(ctx,dest=ctx.destination){this.c=ctx;const c=ctx,G=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g};this.G=G;
    this.out=G(.5);const lim=c.createDynamicsCompressor();Object.assign(lim.threshold,{value:-9});lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.16;const sat=c.createWaveShaper(),cu=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i/1024-1)*2;cu[i]=Math.tanh(x*1.15)*.93}sat.curve=cu;sat.oversample='2x';
    this.vol=G(1,dest);const pre=G(.5);const sh=(ty,f,g)=>{const q=c.createBiquadFilter();q.type=ty;q.frequency.value=f;q.gain.value=g;return q},lo=sh('lowshelf',130,-6),mi=sh('peaking',1100,3),hi=sh('highshelf',2800,4.5); // most play is through a phone speaker
    this.out.connect(lo).connect(mi).connect(hi).connect(lim).connect(pre).connect(sat).connect(G(1.02,this.vol));
    this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.Q.value=.8;this.mus=G(.8,this.out);this.lp.connect(this.mus);this.sfx=G(.95,this.out);
    const ir=c.createBuffer(2,c.sampleRate*2.1|0,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){const t=i/c.sampleRate;l+=((Math.random()*2-1)-l)*(.75*Math.exp(-t*1.6)+.08);d[i]=l*Math.exp(-t*3.1)*(t<.012?0:1)}}
    const cv=c.createConvolver();cv.buffer=ir;this.rev=G(1);this.rev.connect(cv);cv.connect(G(.9,this.lp));this.rs=G(.28);this.rs.connect(cv);this.sfx.connect(this.rs);
    this.dl=c.createDelay(1);this.dl.delayTime.value=.36;const fb=G(.36);this.dl.connect(fb).connect(this.dl);const dg=G(.32,this.lp);this.dl.connect(dg);dg.connect(this.rev);
    this.bus={};for(const k in MIX){this.bus[k]=G(0,this.lp);const w={pad:.5,mel:.55,koto:.3,strings:.35,ctr:.5,high:.4,taiko:.16,ki:.35,shime:.14,clap:.3}[k];if(w)this.bus[k].connect(G(w,this.rev))}
    this.bus.koto.connect(G(.5,this.dl));this.bus.high.connect(G(.5,this.dl));
    this.padf=c.createBiquadFilter();this.padf.type='lowpass';this.padf.frequency.value=700;this.padf.connect(this.bus.pad);
    this.st={mode:'title',tier:0,danger:0,lives:3,pot:0};this.bpm=112;this.step=0;this.sec='A';this.bar=0;this.next=0;this.lv={};this.pl={};this.beatAt=0;this.count=0;this.make();
    // the boomerang itself: chopped noise that follows its speed and position
    const n=c.createBufferSource();n.buffer=this.noise;n.loop=true;this.wf=c.createBiquadFilter();this.wf.type='bandpass';this.wf.Q.value=1.6;this.wf.frequency.value=600;this.chop=G(.5);this.lfo=c.createOscillator();this.lfo.type='sine';this.lfo.frequency.value=9;this.lfo.connect(G(.5,this.chop.gain));this.wg=G(0);this.wp=c.createStereoPanner();n.connect(this.wf).connect(this.chop).connect(this.wg).connect(this.wp).connect(this.sfx);n.start();this.lfo.start()}
  buf(sec,f){const c=this.c,b=c.createBuffer(1,sec*c.sampleRate|0,c.sampleRate),d=b.getChannelData(0);f(d,c.sampleRate);return b}
  make(){const N=()=>Math.random()*2-1;this.noise=this.buf(1.5,d=>{for(let i=0;i<d.length;i++)d[i]=N()});
    const drum=(sec,f0,f1,k,dec,nz,nd)=>this.buf(sec,(d,s)=>{let p=0,l=0;for(let i=0;i<d.length;i++){const t=i/s,f=f1+(f0-f1)*Math.exp(-t*k);p+=6.2832*f/s;l+=(N()-l)*.35;d[i]=Math.tanh((Math.sin(p)+.35*Math.sin(p*1.59+.5)*Math.exp(-t*dec*2.2))*Math.exp(-t*dec)*1.4+l*nz*Math.exp(-t*nd))*.8}});
    this.D={taiko:drum(.9,150,58,34,5.2,1.1,60),boom:drum(1.8,120,34,9,2.4,1.2,30),shime:drum(.22,520,330,50,26,1.4,45),tom:drum(.5,240,110,24,9,.9,55),
      ki:this.buf(.12,(d,s)=>{for(let i=0;i<d.length;i++){const t=i/s;d[i]=(Math.sin(6.2832*1180*t)+.6*Math.sin(6.2832*2710*t))*Math.exp(-t*62)*.6}}),
      clap:this.buf(.3,(d,s)=>{let a=0,b=0;for(let i=0;i<d.length;i++){const t=i/s,e=Math.exp(-t*20)+[0,.011,.023].reduce((m,o)=>m+(t>o?Math.exp(-(t-o)*190):0),0)*.6;const x=N();a+=(x-a)*.55;b+=(a-b)*.12;d[i]=(a-b)*e*.8}}),
      shake:this.buf(.09,(d,s)=>{let l=0;for(let i=0;i<d.length;i++){const t=i/s,x=N(),h=x-l;l=x;d[i]=h*.4*Math.min(1,t*180)*Math.exp(-t*46)}})}}
  // Karplus-Strong string, cached per pitch: the koto
  pluck(m){if(this.pl[m])return this.pl[m];return this.pl[m]=this.buf(1.5,(d,s)=>{const f=mtof(m),P=s/f-1.38,n=Math.floor(P),fr=P-n,r=new Float32Array(n+2);let l=0;for(let i=0;i<=n+1;i++){l+=((Math.random()*2-1)-l)*.62;r[i]=l-(i>n*.18?0:0)}
      const L=n+2;let w=n+1,mx=0;const dc=.9965-.0000045*f,D=new Float32Array(d.length);for(let i=0;i<d.length;i++){const a=(w-n+L)%L,b=(a-1+L)%L,c0=(b-1+L)%L,y1=r[a]*(1-fr)+r[b]*fr,y2=r[b]*(1-fr)+r[c0]*fr,y=(y1*.62+y2*.38)*dc;w=(w+1)%L;r[w]=y;D[i]=y}
      let h=0;for(let i=0;i<d.length;i++){h+=(D[i]-h)*.004;d[i]=(D[i]-h)*Math.min(1,(d.length-i)/2500);mx=Math.max(mx,Math.abs(d[i]))}for(let i=0;i<d.length;i++)d[i]*=.8/mx})}
  play(b,t,v,to,rate=1,pan=0){const s=this.c.createBufferSource(),g=this.G(v);s.buffer=b;s.playbackRate.value=rate;s.connect(g);if(pan){const p=this.c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p).connect(to)}else g.connect(to);s.start(Math.max(t,this.c.currentTime));return g}
  osc(type,f,t,d,v,to,{a=.008,r=.06,det=0,to2=0}={}){t=Math.max(t,this.c.currentTime);const o=this.c.createOscillator(),g=this.G(0,to);o.type=type;o.frequency.setValueAtTime(f,t);if(to2)o.frequency.exponentialRampToValueAtTime(to2,t+d);o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,Math.max(t+a,t+d-r));g.gain.linearRampToValueAtTime(0,t+d+.01);o.connect(g);o.start(t);o.stop(t+d+.05);return o}
  // Breathy bamboo flute: scoop into the note, late vibrato, air noise at pitch
  flute(m,t,d,v,to){const c=this.c,f=mtof(m),g=this.G(0,to),lf=c.createOscillator(),lg=this.G(0);t=Math.max(t,c.currentTime);lf.frequency.value=5.1;lf.connect(lg);lg.gain.setValueAtTime(0,t+.14);lg.gain.linearRampToValueAtTime(d>.35?17:5,t+Math.min(.5,d));
    for(const[ty,h,a]of[['sine',1,.75],['triangle',1,.32],['sine',2,.16],['sine',3,.05]]){const o=c.createOscillator(),x=this.G(a,g);o.type=ty;o.frequency.value=f*h;o.detune.setValueAtTime(-70,t);o.detune.linearRampToValueAtTime(0,t+.065);lg.connect(o.detune);o.connect(x);o.start(t);o.stop(t+d+.16)}
    const n=c.createBufferSource(),b=c.createBiquadFilter(),ng=this.G(0,g);n.buffer=this.noise;n.loop=true;b.type='bandpass';b.frequency.value=f*2;b.Q.value=2.5;ng.gain.setValueAtTime(.75,t);ng.gain.exponentialRampToValueAtTime(.13,t+.11);n.connect(b).connect(ng);n.start(t,Math.random());n.stop(t+d+.16);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.035);g.gain.linearRampToValueAtTime(v*.82,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d+.12);lf.start(t);lf.stop(t+d+.16)}
  bow(m,t,d,v,to,cut,at=.02){const c=this.c,f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;f.Q.value=.6;f.connect(to);for(const x of[-9,0,8])this.osc('sawtooth',mtof(m),t,d,v/2,f,{a:at,r:Math.min(d*.5,.15),det:x})}
  bassn(m,t,d,v){const c=this.c,f=c.createBiquadFilter();f.type='lowpass';f.Q.value=5;t=Math.max(t,c.currentTime);const top=500+this.st.tier*90;f.frequency.setValueAtTime(top*1.9,t);f.frequency.exponentialRampToValueAtTime(170,t+.2);f.connect(this.bus.bass);this.osc('sawtooth',mtof(m),t,d,.42,f,{a:.004,det:4});this.osc('square',mtof(m),t,d,.22,f,{a:.004,det:-5});this.osc('sine',mtof(m<34?m+12:m),t,d,.5*v,this.bus.bass,{a:.005})}
  start(){this.next=this.c.currentTime+.08;this.beatAt=this.next}
  get s16(){return 15/this.bpm}
  get chord(){return SONG[this.sec].bars[this.bar][this.step>=8?1:0]}
  nextRoot(i){const S=SONG[this.sec].bars;return i<8?S[this.bar][1].r:S[(this.bar+1)%S.length][0].r}
  // --- mixing desk, called every frame: this is what makes the arrangement follow play instantly
  set(o){Object.assign(this.st,o);const s=this.st,t=this.c.currentTime,P=s.mode==='play';for(const k in FADE){const[a,b]=FADE[k];let v=P?Math.max(0,Math.min(1,(s.tier-a)/(b-a))):s.mode==='title'?({pad:.9,koto:.8,mel:.75}[k]||0):({pad:1,mel:.7,koto:.3}[k]||0);
      if(P&&k==='taiko')v=.62+.38*Math.min(1,s.tier/4);if(P&&k==='mel')v=.6+.4*v;if(P&&this.sec==='H')v=Math.max(v,{mel:1,koto:.9,ctr:.8,bass:.8,shime:.5}[k]||0);if(P){const c=(TINT[s.place||0]||{})[k];if(c)v=Math.min(1.25,Math.max(v*c[0],c[1]));if(s.giant)v=Math.max(v,GIANT[k]||0)}this.fade(k,v*MIX[k])}
    this.fade('danger',P?MIX.danger*Math.max(s.danger,s.lives===1?.35:0):0);
    const open=P?500+Math.min(1,s.tier/12)*2600+Math.min(1,s.pot/400)*900:620;if(Math.abs(open-(this._o||0))>40){this._o=open;this.padf.frequency.setTargetAtTime(open,t,.25)}}
  fade(k,v){if(Math.abs((this.lv[k]??-1)-v)<.004)return;const up=v>(this.lv[k]||0);this.lv[k]=v;this.bus[k].gain.setTargetAtTime(v,this.c.currentTime,up?.05:.16)}
  tick(){const t=this.c.currentTime;if(this.next<t-.3){const n=Math.ceil((t-this.next)/this.s16);this.next+=n*this.s16;for(let i=0;i<n;i++)this.adv()}while(this.next<t+.12){this.sched(this.next,this.step);this.next+=this.s16;this.adv()}}
  adv(){this.count++;this.step++;
    if(this.home&&this.step%4===0){this.home=false;this.sec='H';this.bar=0;this.step=0;this.up=true;return} // a big bank cuts straight to the major on the next beat
    if(this.step<16)return;this.step=0;this.bar++;const N=SONG[this.sec].ch.length;if(this.bar%4)return;
    // Every four bars the score reconsiders which section the run deserves.
    const s=this.st,w=s.mode!=='play'?'A':s.tier>=9?'C':s.tier>=4||s.giant?'B':'A';if(this.sec==='H'&&this.bar<N&&s.tier<6&&s.mode==='play')return;
    if(w!==this.sec){this.up=w>this.sec&&this.sec!=='H';this.sec=w;this.bar=0}else this.bar%=N}
  sched(t,i){const s=this.st,b=this.bus,S=SONG[this.sec],ch=S.bars[this.bar][i>=8?1:0],two2=S.bars[this.bar][0]!==S.bars[this.bar][1],sx=this.s16,on=k=>(this.lv[k]||0)>.012,two=i+(this.bar%2)*16,hum=()=>(Math.random()-.5)*.008,P=s.mode==='play',last=this.bar%4===3;
    if(i%4===0){this.beatAt=t;const want=P?112+Math.min(15,s.tier)*2.1:s.mode==='title'?92:80;this.bpm+=(want-this.bpm)*(P?.3:.5);this.dl.delayTime.setTargetAtTime(this.s16*3,t,.1)}
    if(i===0||i===8&&two2){const d=sx*(two2?8:16);ch.p.forEach((m,k)=>{for(const x of[-7,7])this.osc('sawtooth',mtof(m),t,d*1.04,.2,this.padf,{a:.18,r:.3,det:x+k})});this.osc('triangle',mtof(ch.r+12),t,d,.4,this.padf,{a:.1,r:.2});
      if(this.up){this.up=false;this.play(this.D.boom,t,.7,b.taiko);this.crash(t,.22)}}
    // drums
    const fill=last&&i>=12&&P;
    if(on('taiko')&&P){const v=TAIKO[two];if(v)this.play(this.D.taiko,t+hum(),v*.8,b.taiko,1+(v<.5?.12:0),(v<.8?.25:0));if(fill&&s.tier>=2)for(let k=0;k<(s.tier>8?2:1);k++)this.play(this.D.tom,t+k*sx/2,.45+.12*(i-12),b.taiko,1.5-.14*(i-12),.6-(i-12)*.4)}
    if(on('shime')){this.play(this.D.shime,t+hum(),ACC[i]?.8:.2+.1*Math.random(),b.shime,ACC[i]?1:1.06,-.35);if(fill)this.play(this.D.shime,t+sx/2,.5,b.shime,1.1,-.35)}
    if(on('ki')&&KI[two])this.play(this.D.ki,t+hum(),KI[two],b.ki,two%5?1:1.12,.5);
    if(on('clap')&&i%8===4)this.play(this.D.clap,t,.9,b.clap);
    if(on('shake'))this.play(this.D.shake,t,i%4===2?1:.45,b.shake,1,-.5);
    // bass: root, push, octave, fifth, then a step into the next chord
    if(on('bass')){const r=ch.r,f=ch.f>r+7?ch.f-12:ch.f,nx=this.nextRoot(i),ap=nx+(nx>r?-1:nx<r?1:-5),N=two2?{0:r,3:r+12,6:ap,8:r,10:f,12:r+12,14:ap}:{0:r,3:r,6:r+12,8:f,10:r+12,12:f,14:ap};if(s.tier>=9)Object.assign(N,{2:r,5:r+12,11:r});if(N[i])this.bassn(N[i],t,sx*(i===0?2.4:1.5),i?.8:1)}
    // koto: arpeggio goes out one bar and comes back the next; 8ths when calm, 16ths when fast
    if(on('koto')){const A=this.bar%2?ARP2:ARP,calm=!P||s.tier<3;if(calm?(i%4===0||i===6||i===14||(this.bar%2&&i===10)):(s.tier>=7||i%2===0||ACC[i]))this.play(this.pluck(ch.a[A[i]]),t+hum(),(ACC[i]?.75:.42)*(calm?.85:1),b.koto,1,(A[i]-3)*.13)}
    if(on('high')&&(ACC[i]||i%4===2))this.play(this.pluck(ch.a[ARP2[(i*3)%16]]+12),t,.5,b.high,1,i%8<4?-.5:.5);
    if(on('strings')&&(ACC[i]||(s.tier>=11&&i%2===0))){this.bow(ch.a[1],t,sx*.85,ACC[i]?.8:.5,b.strings,2600,.006);this.bow(ch.a[3],t,sx*.85,ACC[i]?.8:.5,b.strings,3000,.006)}
    if(on('ctr')&&i%8===0){const m=S.ctr[this.bar][i/8];this.bow(m,t,sx*8,.8,b.ctr,2100,.07);if(s.tier>=8)this.bow(m-12,t,sx*8,.4,b.ctr,1300,.07)}
    if(on('mel')){let p=0;for(const[m,l]of S.mel[this.bar]){if(p===i&&m){this.flute(m,t+.004,l*sx*.93,.75,b.mel);
        // the summit gets a second voice in the nearest chord tone below, and a brassier edge; the chase is doubled by koto
        if(P&&this.sec==='C'){let h=m-3;while(!ch.pcs.includes(h%12))h--;this.flute(h,t+.004,l*sx*.93,.4,b.mel);this.bow(m,t,l*sx*.9,.34,b.mel,3400,.02)}if(P&&this.sec!=='A')this.play(this.pluck(m),t,.4,b.koto,1,.2)}
      // answer: whenever the tune holds a note, the koto throws a small phrase out and catches it
      if(l>=6&&m&&P&&s.tier>=3&&i>=p+2&&i<Math.min(p+l,p+8)){const u=i-p-2;this.play(this.pluck(ch.a[[2,4,6,5,3,1][u]]+12),t,.34,b.koto,1,.6-u*.2)}p+=l}}
    if(on('danger')){if(ACC[i]||i%4===2)this.bow((ACC[i]?ch.r:ch.f)+12,t,sx*.8,ACC[i]?.8:.5,b.danger,500+900*s.danger,.01);if(s.lives===1&&(i===0||i===3))this.play(this.D.boom,t,i?.5:.8,b.danger,1.25)}}
  // --- transport queries for the game
  get lat(){return Math.min(.12,(this.c.outputLatency||this.c.baseLatency||0))}
  get now(){return this.c.currentTime-this.lat}
  pulse(){const b=60/this.bpm,p=((this.now-this.beatAt)/b%1+1)%1;return Math.exp(-p*5)}
  snap(d,tier){const u=this.s16*(tier<7?2:1),base=this.next,t=this.now+d;let x=base+Math.round((t-base)/u)*u;if(x-this.now<.4)x+=u;return x-this.now}
  // --- played by the player: always notes of the sounding chord, never late
  nt(i){const a=this.chord.a,o=Math.floor(i/7);return a[((i%7)+7)%7]+12*o}
  crash(t,v){const s=this.c.createBufferSource(),f=this.c.createBiquadFilter(),g=this.G(v,this.sfx);t=Math.max(t,this.c.currentTime);s.buffer=this.noise;f.type='highpass';f.frequency.value=4200;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+1.3);s.connect(f).connect(g);s.start(t);g.connect(this.rev)}
  swish(t,d,f0,f1,v,pan=0){const c=this.c,s=c.createBufferSource(),f=c.createBiquadFilter(),g=this.G(0),p=c.createStereoPanner();t=Math.max(t,c.currentTime);s.buffer=this.noise;s.loop=true;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.linearRampToValueAtTime(0,t+d);p.pan.value=pan;s.connect(f).connect(g).connect(p).connect(this.sfx);s.start(t,Math.random());s.stop(t+d+.02)}
  parry(tier,perfect){const t=this.c.currentTime,x=this.sfx,n=Math.min(6,Math.floor(tier/2));this.play(this.D.shime,t,.7,x,.8);this.swish(t,.16,900,4200,.5);
    this.play(this.pluck(this.nt(n)),t,perfect?.85:.5,x);if(perfect){this.play(this.pluck(this.nt(n+2)+12),t+.012,.5,x);this.osc('sine',mtof(this.nt(n)+24),t,.5,.13,x,{r:.48});this.osc('sine',mtof(this.nt(n)+24)*2.76,t,.22,.05,x,{r:.2});this.play(this.D.taiko,t,.55+tier*.025,x,1.15);if(tier>=9)this.crash(t,.1)}}
  kill(n,x,k){const t=this.c.currentTime,p=(x-195)/260;this.play(this.D.tom,t,.5,this.sfx,1+n*.05,p);this.swish(t,.12,2600,500,.4,p);this.play(this.pluck(this.nt(1+n)),t,.6,this.sfx,1,p);if(n>=3)this.play(this.pluck(this.nt(n+3)),t+.03,.4,this.sfx,1,-p);if(k==='heavy')this.play(this.D.boom,t,.8,this.sfx,1.3)}
  run(notes,v=.55,gap=.5){const t0=Math.max(this.c.currentTime,this.next-this.s16*.5);notes.forEach((m,i)=>this.play(this.pluck(m),t0+i*this.s16*gap,v*(.7+.3*i/notes.length),this.sfx,1,(i/notes.length-.5)*.9))}
  sweep(){this.run([0,2,4,6,8,10].map(i=>this.nt(i)),.55,.5);this.crash(this.c.currentTime,.14)}
  // Banking is a cadence: the filter dips, a D major run (a Picardy third) lifts out of the minor key, bigger pots run further
  bank(n){const t=this.c.currentTime,big=n>=40,l=Math.min(16,5+Math.floor(Math.sqrt(n)/1.6)),sc=big?[62,66,69,74,78,81,86,90]:this.chord.a.concat(this.chord.a[0]+24);if(big)this.home=true;
    this.run(Array.from({length:l},(_,i)=>sc[i%8]+(i>=8?12:0)).filter(m=>m<=98),.6,.42);this.play(this.D.boom,t,.5+Math.min(.45,n/500),this.sfx);
    if(big)[50,57,62,66,69].forEach((m,i)=>this.osc(i<2?'triangle':'sine',mtof(m),t+.02,1.5+Math.min(1,n/300),.1,this.sfx,{a:.05,r:1.2}));this.duck(1100,.12,.6)}
  duck(f,hold,rise){const p=this.lp.frequency,t=this.c.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(Math.max(200,Math.min(18000,p.value)),t);p.exponentialRampToValueAtTime(f,t+.04);p.setValueAtTime(f,t+.04+hold);p.exponentialRampToValueAtTime(18000,t+.04+hold+rise)}
  hurt(lost){const t=this.c.currentTime;this.play(this.D.boom,t,1,this.sfx,.8);this.swish(t,.5,1800,120,.7);this.osc('sawtooth',110,t,.7,.2,this.sfx,{to2:36,r:.5});this.duck(260,.35,1.6);if(lost)this.run([86,82,81,77,74,70,69,65,62,57].slice(0,4+Math.min(6,lost/30|0)),.5,.6)}
  snare(d){const t=this.c.currentTime;this.duck(380,d-.05,.1);this.osc('triangle',330,t,d,.16,this.sfx,{to2:150,r:.1});this.play(this.D.ki,t,.8,this.sfx,.6)}
  fling(){const t=this.c.currentTime;this.play(this.D.taiko,t,.9,this.sfx,1.3);this.swish(t,.25,400,3800,.7)}
  block(){const t=this.c.currentTime;this.play(this.D.ki,t,1,this.sfx,.8);this.play(this.D.boom,t,.45,this.sfx,1.8);this.osc('square',mtof(this.nt(0)-12),t,.12,.09,this.sfx)}
  spit(){const t=this.c.currentTime;this.swish(t,.4,700,160,.8);this.osc('sine',260,t,.35,.22,this.sfx,{to2:70});this.duck(1100,1.5,.9)}
  koi(){[9,8,10,9,11].forEach((n,i)=>this.osc('sine',mtof(this.nt(n)),this.next+i*this.s16,.5,.09,this.sfx,{r:.45}))}
  latch(){const t=this.c.currentTime;this.play(this.D.ki,t,.45,this.sfx,1.3);this.play(this.pluck(this.nt(3)),t,.25,this.sfx)}
  // the pot bursts: the tune drops underwater and its notes tumble out, then each blob you win back climbs the chord again
  spill(n){const t=this.c.currentTime;this.play(this.D.boom,t,n?.9:.4,this.sfx,1.1);this.swish(t,.35,2400,200,.6);if(n){this.duck(420,.3,1.4);this.run([10,8,9,6,7,4,5,2,3,0].slice(0,4+Math.min(6,n/40|0)).map(i=>this.nt(i)),.5,.5)}}
  gather(left){this.play(this.pluck(this.nt(Math.max(1,10-left))),this.c.currentTime,.6,this.sfx);this.osc('sine',mtof(this.nt(Math.max(1,10-left))+12),this.c.currentTime,.3,.09,this.sfx,{r:.28})}
  // the places and their giants
  toll(x,big){const t=this.c.currentTime,f=mtof(this.chord.r+(big?12:24)),p=(x-195)/300;[[1,.3,2.6],[2.01,.2,1.9],[2.42,.15,1.4],[3.02,.1,1],[4.6,.07,.5]].forEach(([k,v,d])=>this.osc('sine',f*k,t,.05,v*(big?1.2:.8),this.sfx,{a:.003,r:d}));this.play(this.D.ki,t,.8,this.sfx,big?.5:.9,p)}
  crack(){const t=this.c.currentTime;this.play(this.D.ki,t,1,this.sfx,1.5);this.play(this.D.ki,t+.03,.8,this.sfx,.9);this.swish(t+.05,.4,300,1500,.35)}
  crash_(n){const t=this.c.currentTime;for(let i=0;i<4;i++)this.play(this.D.ki,t+i*.028,.9-i*.15,this.sfx,.7+i*.16,(i-1.5)*.3);this.play(this.D.boom,t,.4+Math.min(.5,n*.06),this.sfx,1.5);this.swish(t,.3,2600,300,.6)}
  burst(big){const t=this.c.currentTime;this.toll(195,true);this.play(this.D.boom,t,.9,this.sfx,1.1);this.swish(t,.45,300,3600,.7);if(big)this.crash(t,.14)}
  hooked(n){const t=this.c.currentTime;this.play(this.D.ki,t,.55,this.sfx,.7+Math.min(n,10)*.06);this.play(this.pluck(this.nt(Math.min(12,n))),t,.4,this.sfx)}
  smash(n){const t=this.c.currentTime;this.play(this.D.boom,t,.9,this.sfx,1.2);this.play(this.D.taiko,t,1,this.sfx,.8);this.run(Array.from({length:Math.min(9,2+n)},(_,i)=>this.nt(i+2)),.5,.35)}
  harm(hard){const t=this.c.currentTime;this.play(this.D.taiko,t,hard?1:.7,this.sfx,hard?.9:1.25);this.swish(t,.18,2200,380,.55);this.play(this.pluck(this.nt(hard?6:3)),t,.5,this.sfx)}
  cry(k){const t=this.c.currentTime,f={heron:520,mother:92,crab:130}[k]||200;this.osc('sawtooth',f*1.5,t,.5,.13,this.sfx,{to2:f*.7,r:.35,a:.03});this.osc('triangle',f,t+.05,.6,.2,this.sfx,{to2:f*.55,r:.4});this.swish(t,.6,k==='mother'?240:1400,k==='mother'?900:500,.5)}
  trip(){const t=this.c.currentTime;this.play(this.D.boom,t+.16,1,this.sfx,.75);this.play(this.D.taiko,t,1,this.sfx,.7);this.osc('sine',300,t,.3,.25,this.sfx,{to2:60,r:.1});this.crash(t+.16,.16)}
  felled(){const t=this.c.currentTime;for(let i=0;i<5;i++)this.play(this.D.boom,t+i*.17,1-i*.12,this.sfx,.7+i*.06);this.crash(t,.24);this.home=true;this.run([0,2,4,6,8,10,12,14].map(i=>this.nt(i)),.6,.9)}
  whiff(){const t=this.c.currentTime;this.play(this.D.ki,t,.5,this.sfx,.45);this.swish(t,.14,500,250,.3)}
  dead(){this.duck(200,.9,2.6)}
  // live boomerang voice
  air(on,sp,x,near){const t=this.c.currentTime,T=(p,v,k=.03)=>p.setTargetAtTime(v,t,k);T(this.wg.gain,on?.1+.16*near:0,on?.02:.05);if(on){T(this.wf.frequency,350+sp*.75+near*900);T(this.lfo.frequency,7+sp/95);T(this.wp.pan,Math.max(-.8,Math.min(.8,(x-195)/200)))}}
}
if(typeof module!=='undefined')module.exports={SONG,chord};
