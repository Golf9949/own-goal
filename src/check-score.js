// Proofreads the score: bar lengths, held notes against the harmony, counterpoint clashes and parallels.
const{SONG}=require('./music.js');let bad=0,bars=0,par=0;const say=(...a)=>{bad++;console.log(...a)};
for(const k in SONG){const S=SONG[k],n=S.ch.length;bars+=n;if(S.mel.length!==n||S.ctr.length!==n)say('length',k);let pm,pc;
  S.mel.forEach((b,i)=>{if(b.reduce((a,x)=>a+x[1],0)!==16)say('bar length',k,i+1);let p=0;const at={};for(const[m,l]of b){const c=S.bars[i][p>=8?1:0];if(m&&(l>=6||(p%8===0&&l>=4))&&!c.pcs.includes(m%12))say('held non-chord tone',k,i+1,S.ch[i],m,'len',l);for(let q=p;q<p+l;q++)at[q]=m;p+=l}
    [0,8].forEach((q,h)=>{const c=S.ctr[i][h],ch=S.bars[i][h];if(!ch.pcs.includes(c%12))say('inner voice off chord',k,i+1,S.ch[i],c);const m=at[q];if(m){const iv=Math.abs(m-c)%12;if([1,11].includes(iv)&&Math.abs(m-c)<12)say('semitone clash',k,i+1,h,m,c);if(pm&&m!==pm&&c!==pc&&(m-c)%12===(pm-pc)%12&&[0,7].includes((m-c)%12))par++;pm=m;pc=c}})})}
console.log(`${bars} bars, ${bad} problems, ${par} parallel fifths/octaves on strong beats`);
