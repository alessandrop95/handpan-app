'use strict';
// Orecchio: trova i colpi nel suono del microfono e capisce quali note sono, conoscendo le frequenze vere dello strumento.
// Un colpo è un salto improvviso di energia; la nota si ricava confrontando quanto è cresciuta ogni frequenza rispetto a un attimo prima.
class Ear{
 constructor(sr,f0,tpl){this.sr=sr;this.D=Math.max(1,Math.round(sr/6000));this.ds=sr/this.D;
  this.n=1024;this.hop=512;this.win=Float32Array.from({length:this.n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/this.n));
  const L=this.n;this.cos=Float32Array.from({length:L/2},(_,i)=>Math.cos(2*Math.PI*i/L));this.sin=Float32Array.from({length:L/2},(_,i)=>-Math.sin(2*Math.PI*i/L));
  this.fir=Float32Array.from({length:8*this.D+1},(_,i)=>{const m=4*this.D,x=(i-m)/this.D,h=.5+.5*Math.cos(Math.PI*(i-m)/(m+1));return(x===0?1:Math.sin(Math.PI*x*.8)/(Math.PI*x*.8))*h});{let s=0;for(const v of this.fir)s+=v;this.fir=this.fir.map(v=>v/s)}
  this.raw=new Float32Array(sr*2|0);this.low=new Float32Array(this.ds*2|0);this.setNotes(f0,tpl);this.reset()}
 reset(){this.N=0;this.nl=0;this.prev=null;this.flux=[];this.last=-9;this.pend=[];this.lastHit=null}
 // f0: {nota: Hz}; tpl: {nota: quanto cresce ogni frequenza quando la si colpisce}, misurato con la taratura
 setNotes(f0,tpl){this.f0=f0;this.ids=Object.keys(f0);const B=[];const add=f=>{let i=B.findIndex(b=>Math.abs(b/f-1)<.022);if(i<0){B.push(f);i=B.length-1}return i};
  for(const k of this.ids)add(f0[k]);this.map={};for(const k of this.ids)this.map[k]=[add(f0[k]),add(2*f0[k]),add(3*f0[k])];this.B=B;
  this.T={};for(const k of this.ids){const v=new Float32Array(B.length);if(tpl&&tpl[k]&&tpl[k].length===B.length)v.set(tpl[k]);else(k==='D3'?[1,.55,.3]:[1,.3,.12]).forEach((x,i)=>v[this.map[k][i]]+=x);let s=0;for(const x of v)s+=x*x;s=Math.sqrt(s);this.T[k]=v.map(x=>x/s)}
  this.M=Math.round(.115*this.ds);this.P=this.pinv(B,this.M)}
 // matrice che, dato un pezzo di suono, restituisce l'ampiezza di ciascuna frequenza nota
 pinv(B,M){const K=B.length*2,A=[];const w=i=>Math.sqrt(.5-.5*Math.cos(2*Math.PI*(i+.5)/M));for(const f of B){const c=new Float64Array(M),s=new Float64Array(M);for(let i=0;i<M;i++){const p=2*Math.PI*f*i/this.ds;c[i]=Math.cos(p)*w(i);s[i]=Math.sin(p)*w(i)}A.push(c,s)}
  const G=A.map((a,i)=>A.map((b,j)=>{let s=0;for(let k=0;k<M;k++)s+=a[k]*b[k];return s+(i===j?M*.004:0)})),I=G.map((_,i)=>G.map((_,j)=>i===j?1:0));
  for(let i=0;i<K;i++){const d=G[i][i];for(let j=0;j<K;j++){G[i][j]/=d;I[i][j]/=d}for(let r=0;r<K;r++)if(r!==i){const q=G[r][i];if(q)for(let j=0;j<K;j++){G[r][j]-=q*G[i][j];I[r][j]-=q*I[i][j]}}}
  return I.map(r=>{const o=new Float32Array(M);for(let k=0;k<M;k++){let s=0;for(let j=0;j<K;j++)s+=r[j]*A[j][k];o[k]=s*w(k)}return o})}
 amps(at){const o=new Float32Array(this.B.length),s=Math.round(at*this.ds),L=this.low.length;if(s<0||s+this.M>this.nl||s<this.nl-L)return o;return this.fit(this.low,s,L)}
 fit(a,s,L){const o=new Float32Array(this.B.length);for(let b=0;b<o.length;b++){let c=0,q=0;const p=this.P[2*b],r=this.P[2*b+1];for(let k=0;k<this.M;k++){const x=a[(s+k)%L];c+=p[k]*x;q+=r[k]*x}o[b]=Math.hypot(c,q)}return o}
 // per la taratura: conserva il suono attorno a un colpo e misura quanto cresce ogni frequenza
 slice(t){const h=Math.round(.14*this.ds),c=Math.round(t*this.ds),L=this.low.length,o=new Float32Array(2*h);for(let i=0;i<2*h;i++){const j=c-h+i;o[i]=j>=0&&j<this.nl?this.low[j%L]:0}return o}
 growth(z){const h=z.length/2,g=Math.round(.008*this.ds),a=this.fit(z,h+g,z.length),b=this.fit(z,h-g-this.M,z.length),d=a.map((v,i)=>Math.max(0,v-b[i]*.93)),m=Math.max(...d,1e-9);return Array.from(d,v=>+(v/m).toFixed(3))}
 // frequenza precisa vicino a f, sul pezzo [a,b] in secondi
 freq(f,a,b,w=.03){const s=Math.max(Math.round(a*this.ds),this.nl-this.low.length),e=Math.min(this.nl,Math.round(b*this.ds)),n=e-s,L=this.low.length;if(n<200)return[f,0];const mag=q=>{let c=0,z=0;const W=2*Math.PI*q/this.ds;for(let k=0;k<n;k++){const x=this.low[(s+k)%L]*(.5-.5*Math.cos(2*Math.PI*k/n));c+=x*Math.cos(W*k);z+=x*Math.sin(W*k)}return Math.hypot(c,z)/n*4};
  let bf=f,bm=0;for(let q=f*(1-w);q<=f*(1+w);q+=f*.004){const m=mag(q);if(m>bm){bm=m;bf=q}}for(let st=f*.002;st>f*.0001;st/=2)for(const q of[bf-st,bf+st]){const m=mag(q);if(m>bm){bm=m;bf=q}}return[bf,bm]}
 fft(re,im){const n=this.n;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t}}for(let l=2;l<=n;l<<=1){const h=l>>1,st=n/l;for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const c=this.cos[k*st],s=this.sin[k*st],a=i+k,b=a+h,x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
 // riceve campioni, restituisce i colpi riconosciuti: [{t, notes:[…], lv}]
 push(x){const R=this.raw.length,out=[],F=this.fir.length;for(let i=0;i<x.length;i++){this.raw[this.N%R]=x[i];this.N++;
   if(this.N%this.D===0&&this.N>=F){let s=0;for(let k=0;k<F;k++)s+=this.fir[k]*this.raw[(this.N-F+k)%R];this.low[this.nl%this.low.length]=s;this.nl++;if(this.nl===1)this.t0=(this.N-F/2)/this.sr}
   if(this.N%this.hop===0&&this.N>=this.n)this.frame()}
  const now=this.nl/this.ds;while(this.pend.length&&now>=this.pend[0]+.128){const r=this.judge(this.pend.shift());if(!r)continue;const z=this.lastHit;if(z&&r.t-z.t<.13&&r.lv<.8*z.lv)continue;this.lastHit=r;out.push(r)}return out}
 frame(){const R=this.raw.length,re=new Float32Array(this.n),im=new Float32Array(this.n);for(let i=0;i<this.n;i++)re[i]=this.raw[(this.N-this.n+i)%R]*this.win[i];this.fft(re,im);
  const H=Math.min(this.n/2,Math.round(9000/this.sr*this.n)),m=new Float32Array(H);for(let k=2;k<H;k++)m[k]=Math.log1p(60*Math.hypot(re[k],im[k]));let f=0;if(this.prev)for(let k=2;k<H;k++){const d=m[k]-this.prev[k];if(d>0)f+=d}f/=H;this.prev=m;const q=this.flux;q.push(f);if(q.length>96)q.shift();const n=q.length;if(n<12)return;
  const a=q[n-2],med=[...q].sort((x,y)=>x-y)[n>>1],t=(this.N-this.n/2-this.hop)/this.sr;if(a>=q[n-1]&&a>q[n-3]&&a>med*1.55+.035&&t-this.last>.075){this.last=t;this.pend.push(t-(this.t0||0))}}
 judge(t){const post=this.amps(t+.008),pre=this.amps(t-.008-this.M/this.ds),d=post.map((v,i)=>Math.max(0,v-pre[i]*.93));let mx=0,tot=0;for(const v of d){mx=Math.max(mx,v);tot+=v*v}tot=Math.sqrt(tot);if(mx<.0012)return null;
  // scomposizione nelle note: quanto di ciascuna serve per spiegare la crescita
  const c={};for(const k of this.ids)c[k]=0;const r=Float32Array.from(d);for(let it=0;it<60;it++)for(const k of this.ids){const T=this.T[k];let g=0;for(let i=0;i<r.length;i++)g+=T[i]*r[i];const nv=Math.max(0,c[k]+g),dl=nv-c[k];if(dl){c[k]=nv;for(let i=0;i<r.length;i++)r[i]-=dl*T[i]}}
  let e=0;for(const v of r)e+=v*v;const s=this.ids.map(k=>[k,c[k]]).sort((a,b)=>b[1]-a[1]);const fit=Math.sqrt(e)/tot;if(s[0][1]<.5*tot||mx<.004&&fit>.2||mx<.012&&fit>.32)return null;
  return{t:t+(this.t0||0),lt:t,notes:s.filter((x,i)=>i===0||x[1]>.42*s[0][1]).slice(0,2).map(x=>x[0]),c:s.slice(0,3).map(x=>[x[0],+(x[1]/s[0][1]).toFixed(2)]),fit,lv:mx,d}}
}
if(typeof module!=='undefined')module.exports=Ear;
