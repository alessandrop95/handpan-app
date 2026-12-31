'use strict';
// Motore: stato, suono, notazione, versioni, handpan disegnato, lettore, microfono.
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const N=window.Native||null;
const TOK={D:'D3',a:'A3',b:'B3',c:'C4',d:'D4',e:'E4',f:'F4',g:'G4',A:'A4',C:'C5',x:'x',r:'r'},INV={};for(const p in DT)[...DT[p]].forEach((c,i)=>TOK[c]=p+'.'+'DdKk'[i]);for(const k in TOK)INV[TOK[k]]=k;
const SC={k9:['A3','B3','C4','D4','E4','F4','G4','A4'],k10:['A3','B3','C4','D4','E4','F4','G4','A4','C5'],am:['A3','C4','D4','E4','F4','G4','A4','C5']};
const SCN={k9:['Kurd, 9 note','Re, La Si♭ Do Re Mi Fa Sol La'],k10:['Kurd, 10 note','Come il 9, più un Do acuto in alto'],am:['Amara o Celtica, 9 note','Re, La Do Re Mi Fa Sol La Do']};
const FB={B3:'D3',C5:'A4'};// note mancanti: sostituzioni. B = si bemolle
const semi={C:0,D:2,E:4,F:5,G:7,A:9,B:10},hz=n=>440*2**((semi[n[0]]+12*(n[1]-4)-9)/12);
const LV=['','Molto facile','Facile','Medio','Difficile','Molto difficile'],LVT=['','Molto facili','Facili','Medi','Difficili','Molto difficili'];
const VN=['Melodia','Con i bassi','Arpeggi','Completa'],VD=['Una nota alla volta','La seconda mano tiene il basso','Le note lunghe si riempiono di accordi','Bassi, arpeggi e tak insieme'];

// ---- stato
const S={scale:'k9',mirror:'r',names:'it',theme:'auto',motion:1,hap:1,goal:15,id:'ode',speed:100,ver:1,loop:0,met:0,up:0,blind:0,mute:0,mode:'a',usemic:0,seq:0,auto:1,seen:0,scr:0,bk:0,bpm:80,cal:null,area:'',tl:0,td:'N',name:'',tc:{},rt:0,cuffie:0,rf:1,rfz:1,vg:1,set:'',bv:1,va:0,pal:0,paf:0,pat:0,ti:'H',ip:'H',gp:'HNS',cmm:0,nl:0,zt:0,shn:8,sha:0,shk:0,gv:0,nov:'',gd:'',gi:1};// shn: il numero dello shinobue di chi suona (8: quello in Do), sha: l'app si accorda a quel flauto, shk: numeri bassi in giapponese. gd e gi: come si vede la nota da suonare (luci.js); gd vuoto finché non si sceglie
const P={fav:{},done:{},path:{},log:{},songs:{},sp:{},imp:{},st:{},pg:{},lz:{}};
let draft={n:[],bar:4,id:'',name:''};
let mosso=null;// account.js: avvisa che qualcosa è cambiato e va salvato anche online
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}if(mosso)mosso(k)};
function restore(s,p){for(const k in S)if(s&&s[k]!==undefined&&typeof s[k]===typeof S[k])S[k]=s[k];for(const k in P)if(p&&p[k]&&typeof p[k]==='object')P[k]=p[k];if(!SC[S.scale])S.scale='k9';if(S.mute)S.mute=S.met=0;if(!S.tc)S.tc={}}
restore(read('hp-s',{}),read('hp-p',{}));{const d=read('hp-d',null);if(d&&Array.isArray(d.n))draft=d}
// "Silenzia le note" vale solo per il brano aperto: non si salva, né si salva il metronomo che accende da sola
let autoMet=0;const unmute=()=>{if(autoMet)S.met=0;S.mute=autoMet=0};
const save=()=>put('hp-s',{...S,mute:0,met:autoMet?0:S.met}),keep=()=>put('hp-p',P);
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const mins=(o=0)=>Math.floor((P.log[day(o)]||0)/60);
const still=()=>!S.motion||matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- suono
let ac,out;
function chain(c){const g=c.createGain();g.gain.value=.5;const k=c.createDynamicsCompressor(),v=c.createConvolver(),vg=c.createGain(),n=c.sampleRate*1.8|0,b=c.createBuffer(2,n,c.sampleRate);
 for(let h=0;h<2;h++){const a=b.getChannelData(h);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3.2}
 v.buffer=b;vg.gain.value=.22;g.connect(k);g.connect(v);v.connect(vg);vg.connect(k);
 // handpan e tamburi si incontrano qui: sotto .85 non cambia niente, sopra si arrotonda invece di gracchiare
 const m=c.createGain(),z=c.createWaveShaper(),q=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i-2048)/1024,y=Math.abs(x);q[i]=y<.85?x:Math.sign(x)*(.85+.13*Math.tanh((y-.85)/.13))}m.gain.value=.5*ALTO;z.curve=q;m.connect(z);z.connect(c.destination);const y=c.createGain();k.connect(y);y.connect(m);g.dyn=y;g.fin=m;return g}
// piano e forte delle sezioni: sta dopo il compressore, che altrimenti li spianerebbe. Senza t vale subito
const dyn=(a,t)=>{if(!out||!out.dyn)return;const g=out.dyn.gain;if(t===undefined){g.cancelScheduledValues(0);g.setTargetAtTime(a,out.context.currentTime,.12)}else g.setTargetAtTime(a,Math.max(0,t-.012),.025)},vol2=x=>typeof x==='number'?[x,x]:/^[\d.]+>[\d.]+$/.test(x||'')?x.split('>').map(Number):0;
// il volume della sezione: l'handpan lo prende dalla sua via, i tamburi dalla forza di ogni colpo
const forza=(e,tam,t)=>{if(!e.a)return 1;if(tam)return e.a**1.1;dyn(e.a,t);return 1};
function audio(){if(ac){if(ac.state!=='running')ac.resume();return ac}ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});out=chain(ac);ac.resume();return ac}
const nz={};
function noise(t,f,g,d){const key=ac.sampleRate+'|'+d;let b=nz[key];if(!b){const n=ac.sampleRate*d|0;b=nz[key]=ac.createBuffer(1,n,ac.sampleRate);const a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**4}
 const s=ac.createBufferSource(),q=ac.createBiquadFilter(),k=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=1.2;k.gain.value=g;s.connect(q);q.connect(k);k.connect(out);s.start(t)}
function osc(f,t,g,d,a=.006){const o=ac.createOscillator(),k=ac.createGain();o.frequency.value=f;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+a);k.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(k);k.connect(out);o.start(t);o.stop(t+d+.05)}
// lu: quante volte più a lungo resta a suonare (serve per l'ultima nota di un brano)
// du: quanti secondi dura la nota, lo usano solo i flauti
// TRS: di quanti semitoni si sposta tutto quello che ha un'intonazione, quando l'app si accorda al flauto di chi suona (fue.js)
let TRS=0;
function hit(n,t,v=1,who,lu=1,du){if(n[1]==='.')return soloV(n[0])?suonaV(n,t,v,du,null,lu):drumHit(n,t,v,who);if(n==='x'){noise(t,1700,.8*v,.06);noise(t,3800,.3*v,.03);osc(330,t,.2*v,.07,.002);osc(212,t,.14*v,.09,.002);return}const f=hz(n)*2**(TRS/12),low=n==='D3'?1.35:1;for(const[m,g,d]of[[1,.42,2.6],[1.003,.1,2.2],[2,.2,1.7],[3,.09,1],[4.02,.025,.4]])osc(f*m,t,g*v*(m>1.5&&v<1?Math.sqrt(v):1)*low,d*low*lu);noise(t,900,.12*v,.03)}
function click(t,hi,v=1){const o=ac.createOscillator(),k=ac.createGain();o.type='square';o.frequency.value=hi?1760:1175;k.gain.setValueAtTime(.09*v,t);k.gain.exponentialRampToValueAtTime(.0004,t+.05);o.connect(k);k.connect(out);o.start(t);o.stop(t+.06)}
const sound=(n,v)=>{audio();if(dz&&!playing)pienoVol();hit(n,ac.currentTime+.004,v)};

// ---- note, accordi, disposizione
const CH={Dm:{n:'Re minore',t:'dfA',b:'D',d:'Casa. Tutto parte e torna qui.'},F:{n:'Fa maggiore',t:'cfA',b:'a',d:'Solare e aperto.'},Bb:{n:'Si♭ maggiore',t:'bdf',b:'b',d:'Caldo, sognante.'},Gm:{n:'Sol minore',t:'bdg',b:'b',d:'Scuro e profondo.'},Am:{n:'La minore',t:'ace',b:'a',d:'Sospeso, chiama il Re minore.'},C:{n:'Do maggiore',t:'ceg',b:'c',d:'Luminoso, in cammino.'},Gs:{n:'Sol sospeso',t:'dg',b:'D'}};
const lab=n=>n[1]==='.'?soloV(n[0])?notaV(n):(n[2]==='K'?'ka':n[0]==='S'?'ten':'don'):n==='x'?'tak':n==='r'?'pausa':S.names==='en'?(n[0]==='B'?'B♭':n[0]):{C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si♭'}[n[0]];
const avail=n=>n[1]==='.'?n:n==='D3'||n==='x'||SC[S.scale].includes(n)?n:FB[n]||n;
const num=n=>SC[S.scale].indexOf(n)+1;
function layout(scale=S.scale,mirror=S.mirror){const A=SC[scale],n=A.length,odd=n%2,sg=mirror==='r'?1:-1,pr=n>>1;
 return A.map((id,i)=>{let a,side;if(odd&&i===n-1){a=180;side=0}else{const k=i>>1,st=180/(odd?pr+.5:pr);a=st*(k+(odd?.45:.5));side=(i%2?-1:1)*sg}
  const q=1-i/n*.24,x=Math.sin(a*Math.PI/180)*168*(side||1),y=Math.cos(a*Math.PI/180)*168;
  return{id,x:+x.toFixed(1),y:+y.toFixed(1),rx:(odd?47:51)*q,ry:(odd?57:60)*q,rot:+(-Math.atan2(x,y)*180/Math.PI).toFixed(1),side:side>0?'R':side<0?'L':0,num:i+1}})}
const DING={id:'D3',x:0,y:0,rx:62,ry:62,rot:0,side:0,num:0};
const col=h=>h==='L'?'#6fd0ff':h==='R'?'#ff8264':'#ffffff';

// ---- handpan disegnato
const PANS=new Set(),el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
// il corpo in acciaio è un'immagine calcolata da acciaio.py: uguale per ogni strumento con lo stesso numero di note
const steel=(scale=S.scale,mirror=S.mirror,w=524)=>`<image href="pan-${SC[scale].length}.webp" x="${-w/2}" y="${-w/2}" width="${w}" height="${w}"${mirror==='l'?' transform="scale(-1 1)"':''}/>`;
const body0=()=>`<ellipse cx="0" cy="20" rx="262" ry="258" fill="url(#gSh)"/><circle class="sh" r="240" fill="#3c464b"/>${steel()}`;
const glo=h=>h==='L'||h==='R'?h:'N';
// risonanza: colpendo una nota vibrano un po' anche quelle a distanza di ottava o dodicesima, come nello strumento vero
const kin=(a,b)=>{const q=hz(b)/hz(a);return[2,3,.5].some(k=>Math.abs(q/k-1)<.01)};
let E=0;// energia: quanta luce c'è intorno all'handpan del lettore
// nomi e numeri sono tracciati già pronti (lettere.js): il testo vero dentro un disegno animato rallenta Safari
const scritta=(g,s,y,k,o=1)=>{const L=LETT[s];if(L)return el('path',{d:L,transform:`translate(0 ${y}) scale(${k/100})`,class:'pn',opacity:o},g);const t=el('text',{y,class:'pn','font-size':k,opacity:o},g);t.textContent=s;return t};
class Pan{
 constructor(svg,o={}){this.svg=svg;this.o=o;this.tx=this.ty=0;this.draw();PANS.add(this)}
 draw(){const s=this.svg;s.setAttribute('viewBox','-262 -262 524 532');s.innerHTML=body0();s.classList.add('pan');this.F={};this.rip=[];
  s.querySelectorAll('circle,image').forEach(c=>c.addEventListener('pointerdown',e=>{e.preventDefault();if(this.o.tak!==0){sound('x');this.o.tap?.('x',this)}}));
  for(const p of[DING,...layout()]){const d=p.id==='D3',g=el('g',{class:'pad',transform:`translate(${p.x} ${p.y})`,tabindex:0,role:'button','aria-label':d?'Ding, '+lab(p.id):`Nota ${p.num}, ${lab(p.id)}`},s),R=el('g',{transform:`rotate(${p.rot})`},g);
   el('ellipse',{rx:p.rx,ry:p.ry,fill:'#0000'},R);
   const bl=el('ellipse',{rx:p.rx*1.55,ry:p.ry*1.55,fill:'url(#bN)',opacity:0,'pointer-events':'none'},R),ol=el('ellipse',{rx:p.rx,ry:p.ry,fill:'#f3cf73',opacity:0},R),fl=el('ellipse',{rx:p.rx,ry:p.ry,opacity:0},R),rg=el('ellipse',{rx:p.rx,ry:p.ry,fill:'none','stroke-width':5,opacity:0,'pointer-events':'none'},R);
   const t=scritta(g,lab(p.id),d?5:3,d?31:26),u=scritta(g,d?'ding':p.num,d?26:23,16,.8);
   this.F[p.id]={...p,hz:hz(p.id),g,fl,rg,ol,bl,t,u,t0:-9e9,s0:-9e9,sv:0,b:0,hold:0,a:0,lit:0};
   const tap=e=>{e.preventDefault();if(this.o.press&&this.o.press(p.id,this)===false)return;sound(p.id);this.hit(p.id,p.side||'R');this.o.tap?.(p.id,this,e)};
   g.addEventListener('pointerdown',tap);g.addEventListener('keydown',e=>{if(e.key==='Enter')tap(e)})}
  for(const h of['L','R']){const x=h==='L'?-91:91,g=el('g',{transform:`translate(${x} 0)`,'pointer-events':'none'},s);this.F['x'+h]={id:'x'+h,x,y:0,rx:15,ry:15,fl:el('circle',{r:15,opacity:0},g),rg:el('circle',{r:15,fill:'none','stroke-width':4,opacity:0},g),t0:-9e9,hold:0,a:0}}
  const rg=el('g',{'pointer-events':'none'},s);for(let i=0;i<10;i++)this.rip.push({c:el('circle',{r:1,fill:'none',opacity:0},rg),t0:-9e9,on:0});this.ri=0}
 ripple(x,y,r,c,big=1){if(still())return;for(let k=0;k<(forzaG(this)?2:1);k++){const q=this.rip[this.ri++%this.rip.length];q.t0=performance.now()+k*130;q.r=r;q.big=big;q.on=1;q.c.setAttribute('cx',x);q.c.setAttribute('cy',y);q.c.setAttribute('stroke',c)}}
 hit(id,h,soft){const f=this.F[id];if(!f)return;const T=f.t0=performance.now(),k=glo(h);if(f.bl){f.fl.setAttribute('fill',lampoG(this,h));f.bl.setAttribute('fill',`url(#b${k})`)}else f.fl.setAttribute('fill',col(h));if(this===PP&&!still())E=Math.min(1,E+(id==='D3'?.6:id[0]==='x'?.14:soft?.18:.38));if(soft)return;if(f.bl&&!still())for(const n in this.F){const o=this.F[n];if(o.bl&&n!==id&&kin(id,n)&&T-o.t0>700){o.s0=T+90;o.sv=hz(n)>f.hz?.34:.2;o.bl.setAttribute('fill','url(#bN)')}}this.ripple(f.x,f.y,Math.max(f.rx,18),col(h),id[0]==='x'?.4:1);if(!still()){this.tx=-f.y/262*5;this.ty=f.x/262*5}}
 hold(id,h){const f=this.F[id];if(f){f.hold=h?1:0;f.hh=h;if(h){f.fl.setAttribute('fill',f.bl?lampoG(this,h):col(h));if(f.bl)f.bl.setAttribute('fill',`url(#b${glo(h)})`)}}}
 lit(ids){for(const k in this.F){const f=this.F[k];if(!f.ol)continue;const on=ids&&ids.includes(k)?1:0;if(on===f.lit)continue;f.lit=on;f.ol.setAttribute('opacity',on);f.t.style.fill=f.u.style.fill=on?'#1d1606':''}}
 clear(){for(const k in this.F){this.F[k].hold=0;this.F[k].t0=this.F[k].s0=-9e9}this.lit()}
 frame(T,nxt){const l=forzaG(this),fl=FLG[l],al=ALG[l];for(const k in this.F){const f=this.F[k],d=T-f.t0,a=f.hold?.94:d<620?.96*fl*(1-d/620)**1.5:0;if(a!==f.a){f.fl.setAttribute('opacity',a.toFixed(2));f.a=a}
   if(f.bl){const z=T-f.s0,b=Math.max(f.hold?.8:d<900?.95*(1-d/900)**2:0,z>0&&z<1500?f.sv*Math.min(1,z/180)*(1-z/1500):0)*al;if(b!==f.b){f.bl.setAttribute('opacity',b.toFixed(2));f.b=b}}
   guida(this,f,nxt&&nxt[k],T)}/* come si vede la nota che arriva: luci.js */
  guidaFine(this,nxt,T);
  for(const q of this.rip)if(q.on){const k=(T-q.t0)/900;if(k<0)continue;if(k>=1){q.on=0;q.c.setAttribute('opacity',0);continue}const e=1-(1-k)**2.2;q.c.setAttribute('r',(q.r+e*150*q.big).toFixed(1));q.c.setAttribute('stroke-width',((5*(1-k)+.5)*OSG[l]).toFixed(1));q.c.setAttribute('opacity',((1-k)*.55*OOG[l]).toFixed(2))}
  if(Math.abs(this.tx)+Math.abs(this.ty)>.04){this.svg.style.transform=`perspective(900px) rotateX(${this.tx.toFixed(2)}deg) rotateY(${this.ty.toFixed(2)}deg)`;this.tx*=.9;this.ty*=.9;this.tl=1}else if(this.tl){this.svg.style.transform='';this.tl=0}}}
function miniPan(ids,o={}){const L=layout(o.scale,o.mirror);return `<svg viewBox="-245 -245 490 490" class="mini" aria-hidden="true">${steel(o.scale,o.mirror,490)}${[DING,...L].map(p=>{const on=ids.includes(p.id);return `<g transform="translate(${p.x} ${p.y})"><ellipse rx="${p.rx}" ry="${p.ry}" transform="rotate(${p.rot})" fill="${on?'#f3cf73':'#0000'}"/>${on&&o.n!==0?`<text y="14" font-size="42" style="fill:#1d1606">${p.num||'D'}</text>`:''}</g>`}).join('')}</svg>`}

// ---- notazione, armonia, versioni
const other=h=>h==='L'?'R':'L';
function parse(str){let def=1;const o=[];for(const k of str.split(/[\s|]+/)){if(!k)continue;if(k[0]==='%'){def=+k.slice(1);continue}
 const m=k.match(/^(\[[^\]]+\]|[A-Za-zα-μа-ц])([<>]?)('?)([\d.]*)(?:\^([\d.]+))?$/);if(!m)continue;o.push({n:[...m[1].replace(/[[\]]/g,'')].map(c=>TOK[c]),h:m[2]==='<'?'L':m[2]==='>'?'R':0,d:m[4]?+m[4]:def,...(m[3]&&{v:.5}),...(m[5]&&{a:+m[5]})})}return o}
function sects(L){if(L.i!=='scala')return L.s;const up=['D3',...SC[S.scale]].map(n=>INV[n]),r=4-up.length%4,p=r<4?' r'+r:' r4';return[['Salita',up.join(' ')+p],['Discesa',[...up].reverse().join(' ')+p]]}
function expand(L){const ev=[],parts=[],seen={},sc=sects(L),dy=sc.some(x=>vol2(x[3]));let t=0;for(const c of L.f){const i=c.charCodeAt(0)-65,s=t,vv=dy&&(vol2(sc[i][3])||[1,1]),n0=ev.length;for(const k of parse(sc[i][1])){if(k.n[0]!=='r')ev.push({t,d:k.d,o:k.n.map(n=>k.v?{n,v:k.v}:{n}),h:k.h,...(k.a&&{a:k.a})});t+=k.d}if(vv)for(let j=n0;j<ev.length;j++)ev[j].a=+(vv[0]+(vv[1]-vv[0])*(ev[j].t-s)/(t-s)).toFixed(3);if(!seen[i]){seen[i]=1;parts.push([sc[i][0],s,t])}}return{ev,parts,len:t}}
const PRI={D:{Dm:.7,C:.2,Bb:.3,Am:.15,F:.2,Gm:.15},C:{C:.7,F:.35,Am:.25,Dm:.2,Gs:.15},F:{F:.7,C:.35,Bb:.3,Dm:.25,Gm:.15}};
function harmony(inb,b,y,last){const root={D:'Dm',C:'C',F:'F'}[y];let best=root,bs=-9;for(const k in PRI[y]){let s=PRI[y][k]*(last&&k===root?5:1);for(const e of inb){const on=e.o.some(q=>q.n==='D3'?CH[k].t.includes('d'):[...CH[k].t].some(c=>TOK[c][0]===q.n[0]));const w=e.d*(e.t===b?1.6:1);s+=on?w:-w*.7}if(s>bs){bs=s;best=k}}return CH[best]}
function arrange({ev,parts,len},L,v){if(v<2||!L.y)return{ev,parts,len};const o=[],bar=L.b,g=[.25,.5,1,2].find(g=>g*60/L.q>=.21&&(L.q>150||g>=.5)&&(L.k!==3||g===1));let i=0,cy=0;
 for(let b=0;b<len-1e-6;b+=bar){const a=[];while(i<ev.length&&ev[i].t<b+bar-1e-6)a.push(ev[i++]);
  if((b===0&&a.length&&a[0].t>=bar/2)||a.some(e=>e.o[0].n==='x')){o.push(...a);continue}
  const c=harmony(a,b,L.y,b+bar>=len-1e-6),bs=avail(TOK[c.b]);let first=a[0]&&a[0].t<=b+1e-6?a[0]:null;
  if(first){if(first.o.length<2&&first.o[0].n!==bs&&first.o[0].n!=='D3')first={...first,o:[{n:bs,v:.75},...first.o]}}else first={t:b,d:bar,o:[{n:bs,v:.75}]};
  const m=[first,...a.filter(e=>e.t>b+1e-6)];o.push(...m);
  if(v>2){const tones=[...new Set([...c.t].map(x=>avail(TOK[x])))].sort((x,y)=>hz(y)-hz(x));
   for(let t=b+g;t<b+bar-1e-6;t+=g){let pv=m[0],nt=b+bar;for(const e of m){if(e.t<=t+1e-6)pv=e;else{nt=e.t;break}}
    if(pv.t>t-g+1e-6||nt-t<g-1e-6||b+bar>=len-1e-6&&t>m[m.length-1].t)continue;const ref=pv.o[pv.o.length-1].n,pos=t-b,pl=pos/L.k;let n;
    if(v===4&&Number.isInteger(pl)&&pl%2===1)n='x';else if(v===4&&pos===bar/2&&bar%2===0)n=bs;
    else{let q=tones.filter(x=>hz(x)<hz(ref)-1);if(q.length<2)q=tones.filter(x=>x!==ref);n=q[cy++%q.length]}
    o.push({t,d:g,o:[{n,v:.5}]})}}}
 return{ev:o.sort((x,y)=>x.t-y.t),parts,len}}
// Le mani dell'handpan. Ogni nota va alla mano dalla sua parte; si incrocia solo se la stessa mano dovrebbe correre troppo, e di preferenza sulle note vicine all'asse.
// La scelta guarda tutto il brano, così una nota non costringe quelle dopo a stare dalla parte sbagliata. Le mani scritte nel brano (> <) restano.
// corsa: quanto pesa suonare due note con la stessa mano a s secondi di distanza; fila: quanto pesa in più la terza, la quarta...
const corsa=s=>s<.13?9:s<.17?5:s<.21?1.9:s<.25?.5:s<.31?.25:s<.4?.05:0,fila=s=>s<.21?3:s<.25?1.1:.5;
function hands(ev,L){if(L.dr)return soloV(L.dr)?maniV(ev):dhands(ev,L);const lato={};layout().forEach(p=>{if(p.side)lato[p.id]=[p.side==='R'?1:0,.1+Math.abs(p.x)/129]});
 // stati: 0 sinistra, 1 destra, 2 e 3 le stesse mani quando hanno appena suonato due note di fila. via: da quale stato si arriva a ognuno
 const via=[];let P=[0,0,9,9],M=[0,0],n0=1,t0=-9;
 for(const e of ev){const s=[];for(const q of e.o){const n=avail(q.n);if(n!==q.n)e.sub=q.n;if(!s.some(z=>z.n===n))s.push({n,v:q.v})}e.o=s;
  const n=s.length,d=(e.t-t0)*60/L.q,due=n>1||n0>1,N=[1e9,1e9,1e9,1e9],X=[0,0],da=[];
  for(const h of[0,1]){// h: la mano della nota più alta; le altre note insieme vanno all'altra. X: quali mani stanno passando dall'altra parte
   let k=e.h&&e.h!=='LR'[h]?50:0;s.forEach((q,i)=>{const m=i===n-1?h:1-h,l=lato[q.n];if(l&&l[0]!==m){k+=l[1];X[h]|=m+1}});
   for(let p=0;p<4;p++){const g=p&1,ug=!due&&g===h,f=ug&&d<.31,z=h+(f?2:0),w=P[p]+k+(due?corsa(d)/2:ug?corsa(d)+.02+(f&&p>1?fila(d):0):0)+(d<.6&&(M[g]|X[h])===3?2.5:0);if(w<N[z]-1e-9){N[z]=w;da[z]=p}}}
  via.push(da);P=N;M=X;n0=n;t0=e.t}
 let z=P.indexOf(Math.min(...P));for(let i=ev.length-1;i>=0;i--){const o=ev[i].o;o.forEach((q,k)=>q.h='LR'[k===o.length-1?z&1:1-(z&1)]);z=via[i][z]}return ev}
// una frase che torna si suona con le mani della prima volta, a meno che arrivando dalla frase prima (o andando in quella dopo) una mano debba correre troppo
function stesse(){const q=p=>all.filter(e=>e.t>=p.k-1e-6&&e.t<p.b-1e-6),su=e=>e.o[e.o.length-1].h,ok=(x,h,y,g)=>!x||!y||x.o.length>1||y.o.length>1||h!==g||(y.t-x.t)*60/L.q>=.21;
 for(const p of phr){if(p.same<0)continue;const a=q(p),b=q(phr[p.same]),n=a.length;if(!n||n!==b.length||a.some((e,i)=>e.h!==b[i].h||e.o.length!==b[i].o.length||e.o.some((x,k)=>x.n!==b[i].o[k].n)))continue;
  const i=all.indexOf(a[0]),x=all[i-1],y=all[i+n];if(ok(x,x&&su(x),a[0],su(b[0]))&&ok(a[n-1],su(b[n-1]),y,y&&su(y)))a.forEach((e,j)=>e.o.forEach((z,k)=>z.h=b[j].o[k].h))}}
const key=q=>q.n==='x'?'x'+q.h:q.n[1]==='.'?soloV(q.n[0])?q.n[0]==='T'?'T0':q.n[0]+q.n[2]:q.n[0]+q.n[2].toUpperCase()+q.h:q.n;
const secs=L=>{const n=L.i==='scala'?24:[...L.f].reduce((a,c)=>a+parse(L.s[c.charCodeAt(0)-65][1]).reduce((x,k)=>x+k.d,0),0);return n*60/L.q};
const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s)%60).padStart(2,'0');
let tmp=null;
const own=()=>Object.entries(P.songs).map(([i,s])=>({i,...s,own:1})),every=()=>[...LES,...own()],byId=i=>tmp&&tmp.i===i?tmp:i&&i[1]===':'?virt(i):every().find(l=>l.i===i)||gemello(i)||(typeof grSolo!=='undefined'?grSolo(i):undefined);

// ---- lettore
let sq=[],ax=[],acc0=[],ev=[],all=[],parts=[],phr=[],sel={u:'f',on:[]},TL=1,FS=[],SG=[[],[]],L=LES[0],px=60,A=0,B=1,pos=0,playing=false,waiting=false,t0=0,b0=0,nx=0,ck=0,lap=0,cur=-1,from=0,queue=[],wi=0,need=new Set,good=0,bad=0,wt=0;
const UI={say(){},state(){},lap(){},end(){},speed(){},minute(){},heard(){},tuned(){},jam(){},seek(){},step(){},miss(){}};// riempito da app.js
let PP=null;// handpan del lettore
// ---- il finale (vedi finali.js). Il tempo rallenta come fa chi si ferma dopo una corsa: all'inizio si sente appena, alla fine molto.
// WF porta i battiti scritti in battiti suonati, WI fa il contrario, cala è il volume. a-b: il tratto che rallenta, b: l'ultima nota
let FI=null,RI=null,dz=0;const FM={};
const curva=(x,k)=>((1+k*x)**(2/3)-1)/(k*2/3),WF=(f,u)=>!f||!f.r||u<=f.a?u:u>=f.b?f.a+f.r*f.m+u-f.b:f.a+f.r*curva((u-f.a)/f.r,f.k),WI=(f,v)=>!f||!f.r||v<=f.a?v:v>=f.a+f.r*f.m?f.b+v-f.a-f.r*f.m:f.a+f.r*((1+f.k*(v-f.a)/f.r*2/3)**1.5-1)/f.k,cala=(f,u)=>!f||f.g>=1||u<=f.va?1:u>=f.b?f.g:1-(1-f.g)*((u-f.va)/(f.b-f.va))**1.2,lunga=(f,u)=>f&&u>=f.b-1e-6?f.l:1;
// si calcola sul brano completo, con tutte le parti: così è lo stesso per chi suona un'altra parte, la versione semplice o un altro telefono della stanza.
// Le versioni di un brano per handpan solo non si suonano in gruppo: ognuna rallenta fino alla propria ultima nota
// prima: com'era fino alla 3.9.2, quando anche i ritmi composti nell'app rallentavano alla fine. Serve solo nella stanza, per restare insieme a chi ha ancora quella versione
function finale(l,prima){if(!l||l===tmp&&!l.boz||l.jam||/[ej]/.test(l.c||''))return null;const tk=l.i.startsWith('k:'),k=tk?l.base:l.z?l.zp:pienoDi(l.i),q=!tk&&!l.z&&l.fz?l.i:k;if(!prima&&!l.own&&!l.boz&&FM[q])return FM[q];
 const r=tk?virt(k+':'+l.all):l.own||l.boz||q!==k?l:songOf(k)||l,p=!tk&&insOf(k),x=[r,...(p?[...p[1]].map(q=>({...r,...under(r,q)})):[])].map(expand),b=Math.max(...x.map(y=>y.ev.length?y.ev[y.ev.length-1].t:0)),T=x[0].len;if(b<=0)return null;
 // i ritmi composti nell'app tengono fino all'ultimo colpo la velocità scelta; i brani scritti per il solo handpan, se durano almeno 25 secondi, si chiudono con un rallentando leggero
 const ai=l.ai||r.ai||r.cz,o=ai?T*60/l.q<16?TIPO.n:TIPO[l.fin||r.fin]||TIPO.c:r.mio&&!prima?TIPO.n:l.own?T*60/l.q<25?TIPO.n:{...TIPO.c,s:2.6,w:.72,g:.7}:{...TIPO[(FIN[k]||{}).t||(tk?'a':'c')],...FIN[k]},n=o.z?[...r.f.slice(-o.z)].reduce((s,c)=>s+parse(sects(r)[c.charCodeAt(0)-65][1]).reduce((a,z)=>a+z.d,0),0):0;let a=Math.max(b*.5,Math.round((b-o.s*l.q/60)/l.k)*l.k);if(o.w>=1||b-a<1)a=b;const c=o.w**3-1;
 const f={a,b,T,r:b-a,k:c,m:b>a?curva(1,c):1,va:o.z?T-n:Math.max(0,a-(b-a)*.4),g:o.g,l:o.l,coda:o.coda};if(!prima&&!l.own&&!l.boz)FM[q]=f;return f}
// vale solo quando si suona il brano fino in fondo: non nelle ripetizioni e non in una frase sola. Nella stanza solo se tutti i telefoni lo conoscono (dalla 3.4), altrimenti andrebbero fuori tempo
const ritma=()=>{const r=room(),q=r&&r.st&&r.st.fi,f=q===1&&L.mio?finale(L,1):FI;RI=f&&!S.loop&&!sel.on.length&&B>=f.T-1e-6&&A<=f.a&&(!r||q)?f:null},pienoVol=()=>{clearTimeout(dz);dz=0;dyn(1)},pronto=()=>{clearTimeout(dz);dz=0;if(!all.some(e=>e.a))dyn(1)};
const songLen=()=>secs(L)*L.q/60,total=()=>TL,whole=()=>!sel.on.length,rate=()=>L.q/60*S.speed/100,lbo=(a,x)=>{let l=0,h=a.length;while(l<h){const m=l+h>>1;a[m].t<x-1e-6?l=m+1:h=m}return l},lb=x=>lbo(ev,x),lbs=x=>lbo(sq,x);
// sq: le mie note più quelle che suona l'app (ax), in ordine di tempo
function seqq(){ev.forEach((e,i)=>{e.ix=i;e.gp=i+1<ev.length?ev[i+1].t-e.t:4});sq=ax.length?[...ev,...ax].sort((a,b)=>a.t-b.t):ev}
// in una stanza, o quando la parte è tua, le tue note non suonano dal telefono
// il tabellone può far tacere tutto (2) o lasciare solo il battito (1)
let TBZ=0;
const room=()=>typeof RM!=='undefined'&&RM&&RM.play?RM:null,libS=()=>{const r=room();return!!r&&r.host&&r.tv&&S.rf&&!r.taken(L.dr||'H')},/* chi comanda fa da schermo: anche la parte aperta sotto, se è libera, la suona lui */tacit=()=>S.mute||TBZ>0||!!room()&&!libS()||S.mode==='v'||S.mode==='w'&&!!(L.dr||L.z),guidata=t=>!!L.gd&&t<L.gd-1e-6&&!S.mute&&whole(),/* negli esercizi di gruppo le prime battute le fa sentire l'app */muto=()=>!!mic&&!S.cuffie,accOn=p=>{const r=room();return r?r.host&&S.rf&&!r.taken(p):!muto()&&!TBZ},metro=()=>TBZ?TBZ===1:S.met;
// ---- frasi. Ogni sezione si taglia in gruppi di battute da circa 5 secondi, preferendo i punti in cui la melodia si ferma;
// se il brano comincia in levare, le note di slancio passano alla frase che introducono. Messe in fila formano il brano completo; same: la prima frase uguale, se c'è.
// in una canzone ogni sezione ha la sua battuta (s[4]). s[5]: 'l' se è stata suonata a tempo libero, e allora si taglia dove c'è più respiro; 's' se è stata suonata su una base, e i colpi possono cadere un filo prima dell'1
function phrases(L){const x=expand(L),cut={},E=1e-6;
 sects(L).forEach((s,i)=>{const bar=s[4]||L.b,mx=bar<3||L.mb&&bar*60/L.q<1.2?8:4;let t=0;const n=[];for(const k of parse(s[1])){if(k.n[0]!=='r')n.push([t,k.n.some(z=>z!=='x')]);t+=k.d}const N=Math.max(1,Math.ceil(t/bar-E)),best=[0],from=[0];
  const cost=(a,b)=>{const u=n.slice(inn(n,a*bar-E),inn(n,b*bar-E)),m=u.filter(e=>e[1]).length,sc=(b-a)*bar/L.q*60,ta=L.dr&&!soloV(L.dr);let c=((sc-(ta?7.6:5))/2.6)**2+(m>(ta?30:14)?((m-(ta?30:14))/5)**2:0)+(m<4?(4-m)*.4:0)+(b-a===3?.5:0);if(u.length&&Math.min(t,b*bar)-u[u.length-1][0]>=.4*bar-E)c-=.7;return c};
  for(let b=1;b<=N;b++){best[b]=1e9;for(let a=Math.max(0,b-mx);a<b;a++){const c=best[a]+cost(a,b);if(c<best[b]-E){best[b]=c;from[b]=a}}}
  const o=[];for(let b=N;b>0;b=from[b])o.unshift([from[b]*bar,Math.min(t,b*bar)]);if(s[5]==='l')for(let j=1;j<o.length;j++){const c=o[j][0],w=[];for(let y=1;y<n.length;y++)if(Math.abs(n[y][0]-c)<bar*.6&&n[y][0]>o[j-1][0]+E)w.push([n[y][0]-n[y-1][0]-Math.abs(n[y][0]-c)*.1,n[y][0]]);if(w.length)o[j-1][1]=o[j][0]=w.sort((a,b)=>b[0]-a[0])[0][1]}cut[i]={o,t}});
 let t=0;const q=[];for(const c of L.f){const i=c.charCodeAt(0)-65;const s5=['s','f'].includes(sects(L)[i][5])?.06*L.q/60:0;for(const[a,b]of cut[i].o){const k=t+a,d=k>s5?s5:0;if(d&&q.length)q[q.length-1].b=k-d;q.push({a:k-d,b:t+b,k,sec:sects(L)[i][0],fz:sects(L)[i][5]==='f'})}t+=cut[i].t}
 // i ritmi brevi di una canzone, quando tornano di fila, si studiano insieme: una frase di un secondo non serve a nessuno
 if(L.zb){const Z=L.zb,di=u=>{let j=0;while(j<Z.length-1&&Z[j+1][0]<=u+E)j++;return Z[j]&&Z[j][2]};for(let j=1;j<q.length;)if(q[j].fz||(q[j].b-q[j-1].a)*60/L.q<=5.6&&di(q[j].k)===di(q[j-1].k)){q[j-1].b=q[j].b;q.splice(j,1)}else j++}
 const e=x.ev,bar=L.b,p0=!L.mb&&e.length&&e[0].t>E?bar-e[0].t%bar:0;
 if(p0&&p0<=bar/2+E)for(let j=1;j<q.length;j++){const B=q[j].k,w=e.filter(z=>z.t>=q[j-1].k-E&&z.t<B-E),u=w.findIndex(z=>Math.abs(z.t-(B-p0))<E);let c=u>=0?u:-1;
  if(c<0){let g=0;for(let i=1;i<w.length;i++)if(w[i].t>B-bar/2-E){const d=w[i].t-w[i-1].t,m=(B-w[i].t)/(w.length-i);if(d>=1.9*m&&d>=.3*bar&&d>g){g=d;c=i}}}
  if(c>=0)q[j-1].b=q[j].a=w[c].t}
 const seen={},o=[];for(const f of q){const n=e.filter(z=>z.t>=f.a-E&&z.t<f.b-E);if(!n.length){if(o.length)o[o.length-1].b=f.b;continue}const c=n.filter(z=>z.t>=f.k-E),k=(c.length?c:n).map(z=>(z.t-f.k).toFixed(2)+z.o.map(y=>y.n)).join();f.n='Frase '+(o.length+1);{let h=5381;for(const c of k)h=(h*33^c.charCodeAt(0))>>>0;f.id=h.toString(36)}f.same=k in seen?seen[k]:-1;if(f.same<0)seen[k]=o.length;o.push(f)}
 return{o,st:o.map(f=>f.a)}}
function build(id,k){stop();L=byId(id)||LES.find(l=>l.i==='ode');S.id=L.i;TRS=accB(L);const x=arrange(expand(L),L,L.y?S.ver:1);all=ev=hands(x.ev,L);acc0=mkAcc(L);FI=finale(L);prime(L);posti(L);parts=x.parts.map(p=>({n:p[0],a:p[1],b:p[2],x:1}));sPi=0;
 {const c=sects(L);let t=0;SG[0]=[...L.f].map(k=>{const q=c[k.charCodeAt(0)-65],r=[t,q[0]];t+=parse(q[1]).reduce((a,z)=>a+z.d,0);return r})}
 if(L.jam){phr=[];SG[1]=[]}else{const f=phrases(L);phr=f.o;SG[1]=f.st;if(!L.dr)stesse()}
 let m=9;for(let i=1;i<ev.length;i++)m=Math.min(m,ev[i].t-ev[i-1].t||9);px=Math.min(200,Math.max(46/Math.max(m,.2),Math.min(L.b>5?46:62,L.mio?15000/L.q:99)));setPick(k?sel.u:'f',k?sel.on:[])}
const missing=()=>[...new Set(all.map(e=>e.sub).filter(Boolean))];
// Cosa si studia: tutto il brano, oppure una o più unità ('p' parti, 'f' frasi) messe in fila su una linea del tempo nuova.
// Ogni pezzo mantiene il suo posto nella battuta, così metronomo e ripetizione restano a tempo.
const units=u=>u==='p'?parts:phr;
function setPick(u,on){stop();const U=units(u),b=L.b,E=1e-6;on=[...new Set(on)].filter(i=>i>=0&&i<U.length).sort((x,y)=>x-y);sel={u,on};BT=L.mb||null;
 if(!on.length){ev=all;ax=acc0;A=0;B=TL=songLen();SM=SG[0];FS=SG[1]}
 else{ev=[];ax=[];SM=[];FS=[];let c=0;const M=[];for(const i of on){const q=U[i],f=q.a%b,s=BT?c:SM.length?c+((f-c%b)%b+b+E)%b-E:f;if(BT)M.push(...pezzoB(q.a,q.b,s));for(const e of all)if(e.t>=q.a-E&&e.t<q.b-E)ev.push({...e,t:e.t-q.a+s,z:e.t});for(const e of acc0)if(e.t>=q.a-E&&e.t<q.b-E)ax.push({...e,t:e.t-q.a+s});SM.push([s,q.n]);FS.push(s);if(SM.length===1)A=s;c=s+q.b-q.a}if(BT){BT=M;B=TL=c}else B=TL=A+Math.ceil((c-A)/b-E)*b}
 seqq();ritma();pos=A;cur=-1;wipe();sLo=1;sHi=0}
// un tratto qualsiasi del brano, uguale per tutti i telefoni della stanza
function setRange(a,b){stop();sel={u:'f',on:[]};BT=L.mb||null;ev=all;ax=acc0;TL=songLen();A=a;B=b;SM=SG[0];FS=SG[1];seqq();ritma();pos=A;cur=-1;wipe();sLo=1;sHi=0}
function wipe(){PP&&PP.clear();queue=[]}
const waitOn=()=>S.mode==='w'&&!L.jam&&!L.dr&&!L.z;
// dove cade un battito: ogni L.k dall'inizio del brano, oppure dove dice L.bt se i battiti non durano tutti uguale (un sette fatto di due, due e tre).
// batte: il primo battito da u in poi. dopoB: quello dopo. restano: quanti ne mancano all'attacco, compreso quello che sta suonando
// Una canzone (canzoni.js) mette in fila ritmi con metri e velocità diversi. L.mb elenca le sue battute: [inizio, durata, dove batte il metronomo]. BT sono quelle del tratto aperto; di solito manca, e le battute durano tutte L.b.
let BT=null;const inn=(n,x)=>{let l=0,h=n.length;while(l<h){const m=l+h>>1;n[m][0]<x?l=m+1:h=m}return l},battN=(u,M=BT)=>Math.max(0,inn(M,u+1e-6)-1),
 // le battute tra a e b, spostate in modo che a cada in s. Se a è a metà di una battuta, ne resta la coda
 pezzoB=(a,b,s)=>{const M=L.mb,z=M[battN(a,M)],o=z[0]<a-1e-6?[[s,z[0]+z[1]-a,z[2].map(y=>y+z[0]-a).filter(y=>y>=-1e-6)]]:[];for(const m of M)if(m[0]>=a-1e-6&&m[0]<b-1e-6)o.push([m[0]-a+s,m[1],m[2]]);return o},
 // come si conta prima di partire da una battuta: quanto dura il giro, dove batte, quanti giri. Dove si è suonato a tempo libero: tre, due, uno
 giroC=(m,q)=>{if(!m[2].length)return[.65*q/60,[0],3];const s=m[1]*60/q;return[m[1],m[2],s<1.501?s<.48?8:Math.max(2,Math.min(4,Math.ceil(1.9/s))):m[2].length>2||s>1.9?1:2]},contaM=(M,p,q)=>{const[d,,n]=giroC(M[battN(p,M)],q);return d*n};
function batteM(u){if(u<from-1e-6){const m=BT[battN(from)],[d,c]=giroC(m,L.q),a=m[2].length?m[0]:from;for(let i=Math.floor((u-a)/d-1e-9);;i++)for(const x of c){const t=a+i*d+x;if(t>=from-1e-6)return batteM(from);if(t>=u-1e-6)return t}}
 const g=B-A,l=S.loop&&u>=B-1e-6?Math.floor((u-A)/g+1e-9):0,x=u-l*g,E=1e-6;for(let i=battN(x);i<BT.length&&BT[i][0]<B-E;i++)for(const y of BT[i][2]){const t=BT[i][0]+y;if(t>=x-E&&t>=A-E&&t<B-E)return t+l*g}
 return S.loop&&BT.some(m=>m[2].some(y=>m[0]+y>=A-E&&m[0]+y<B-E))?batteM(A+(l+1)*g):1e9}
const batte=u=>{if(BT)return batteM(u);if(!L.bt)return Math.ceil(u/L.k-1e-6)*L.k;const a=Math.floor(u/L.b+1e-6)*L.b;for(const x of L.bt)if(a+x>=u-1e-6)return a+x;return a+L.b},dopoB=u=>BT||L.bt?batte(u+.01):u+L.k,
 restano=u=>{let x=batte(b0),n=0;while(dopoB(x)<=u+1e-6)x=dopoB(x);for(;x<from-1e-6;x=dopoB(x))n++;return n};
// quante unità si contano prima di partire. unaB: quelle che conta ogni versione dell'app
const unaB=(l=L)=>l.mb?contaM(l.mb,0,l.q):l.k===3||l.b/l.k>=3?l.b:l.b*2,contaL=(l,p=0)=>l.mb?contaM(l.mb,p,l.q):l.cn||unaB(l),conta0=(p=pos)=>BT?contaM(BT,p,L.q):L.cn||unaB();
// quick: riparte subito, senza i battiti di attesa. Se i suoni del brano stanno ancora arrivando, parte appena ci sono
let quick0=0;
function start(quick){scrub=null;UI.seek(null);audio();const pr=prime(L);if(pr&&!quick0){quick0=1;pr.then(()=>{if(quick0&&!playing&&!waiting)start(quick)});return}quick0=0;clearTimeout(wt);wipe();UI.say('');pronto();if(pos>=B-1e-6)pos=A;good=bad=0;if(waitOn()){waiting=true;wi=lb(pos);UI.state();ask();return}
 playing=true;lap=0;cur=-1;J=null;if(judging())jStart();from=pos;b0=quick?pos:pos-conta0();t0=ac.currentTime+.12;nx=lbs(pos);ck=batte(quick?pos:b0);UI.state();tick()}
// parte a un istante preciso dell'orologio audio, anche già passato: serve alla stanza
function startAt(p0,at,cnt){scrub=null;UI.seek(null);audio();wipe();UI.say('');pronto();J=null;playing=true;waiting=false;cur=-1;b0=p0-cnt;t0=at;from=p0;const l=lin();lap=0;if(l<=p0)nx=lbs(p0);else{if(l>=B&&S.loop)lap=Math.floor((l-A)/(B-A));nx=lbs(wrap(l))}ck=batte(Math.max(l,b0));UI.state();tick()}
function stop(){quick0=0;if(scrub){scrub=null;pos=Math.min(B,Math.max(A,pos));UI.seek(null);UI.state()}const was=playing||waiting;if(playing){playing=false;pos=Math.min(B,Math.max(A,now()));if(pos>=B-1e-6)pos=A}if(waiting){waiting=false;wipe()}if(was){clearTimeout(dz);dz=setTimeout(pienoVol,3600)}clearTimeout(wt);if(was){if(typeof taci!=='undefined')taci();flush();UI.state()}}
// posizione lineare: cresce anche oltre B; ogni giro vale B-A
const durS=(e,u)=>(at(u+e.d)-at(u))*(e.fr?-1:1),/* quanto dura la nota; negativo se dopo c'è silenzio */lin=()=>WI(RI,WF(RI,b0)+(ac.currentTime-t0)*rate()),wrap=u=>u<B?u:S.loop?A+(u-A)%(B-A):B,now=()=>wrap(lin()),at=u=>t0+(WF(RI,u)-WF(RI,b0))/rate(),fineT=()=>RI?Math.max(at(B)+.15,at(RI.b)+RI.coda):at(B)+.4;
const uno=u=>BT?Math.abs(BT[battN(u)][0]-u)<1e-6:Math.abs(u%L.b)<1e-6;// un battito che è anche un 1
let lt=0,ss=0;
function tick(){if(free.on)beat();if(!playing)return;const T=performance.now();if(lt)tally((T-lt)/1000);lt=T;const lim=lin()+(FIATI?.2:.14)*rate();/* un flauto non può arrivare tardi: il buco tra due note legate si sente */
 for(;;){if(nx>=sq.length||sq[nx].t>=B-1e-6){if(!S.loop)break;const u=B+lap*(B-A);if(u>lim)break;lap++;nx=lbs(A);if(S.up&&S.speed<100&&!room()){const tb=at(u);S.speed=Math.min(100,S.speed+5);b0=u;t0=tb;UI.speed()}UI.lap();continue}
  const e=sq[nx],u=e.t+lap*(B-A);if(u>lim)break;const t=Math.max(ac.currentTime,at(u));if(e.p){nx++;if(accOn(e.p)){const g=e.g*forza(e,e.p!=='H',t)*cala(RI,e.t);const du=durS(e,u);e.o.forEach(q=>hit(q.n,t,(q.v||1)*g,e.p,lunga(RI,e.t),du))}continue}
  if(L.jam)[...CH[L.jam[Math.floor(e.t/L.b)%L.jam.length]].t].forEach(c=>{osc(hz(avail(TOK[c]))/2,t,.07,L.b/rate()*1.1,.6);osc(hz(avail(TOK[c])),t,.03,L.b/rate()*1.1,.9)});
  if(!tacit()||guidata(e.t)){const um=forza(e,!!L.dr,t)*cala(RI,e.t)*(L.r&&!L.dr?1+(e.t%L.b<1e-6?.05:0)+(Math.random()-.5)*.13:1);const du=durS(e,u);e.o.forEach(q=>hit(q.n,t,um*(q.v||1)*(q.n==='D3'&&e.o.length>1?.8:1),L.dr,lunga(RI,e.t),du))}else if(J&&!mic&&voto())/* sullo schermo i tak li suona l'app */e.o.forEach(q=>q.n==='x'&&hit('x',t,.8*(q.v||1)));if(J)jAdd(t,e,Math.abs(durS(e,u)));queue.push({t,e});nx++}
 jTick();
 while(ck<=lim){const u=ck,pre=u<from-1e-6;if((room()?S.met||pre&&room().host:!muto()&&(pre||metro()||J&&!L.es&&!L.z)||pre&&voto()/* con il microfono si sentono almeno i battiti di attesa: misurano anche il ritardo */)&&(S.loop||u<B-1e-6)){const t=Math.max(ac.currentTime,at(u));click(t,!pre&&uno(wrap(u)),pre&&muto()?1.6:1);if(J&&pre)J.tic.push({t,v:0})}ck=dopoB(ck)}
 if(!S.loop&&ac.currentTime>=fineT()){const g=good,b=bad;stop();pos=A;wipe();UI.end(whole(),g,b)}}
let tk=setInterval(tick,25);
// in secondo piano tutto si ferma; al ritorno riparte
const sleep=()=>{clearInterval(tk);tk=0;if(ac)ac.suspend()},wake=()=>{if(!tk)tk=setInterval(tick,25);if(ac)ac.resume()};
function tally(s){if(s>1.5)return;ss+=s;if(ss>5)flush(1)}
function flush(k){if(!k)lt=0;if(ss<1)return;const d=day(),was=mins();P.log[d]=Math.round((P.log[d]||0)+ss);ss=0;keep();if(mins()!==was)UI.minute(was)}
function setSpeed(v){v=Math.max(30,Math.min(120,v));if(playing){const u=lin();S.speed=v;b0=u;t0=ac.currentTime}else S.speed=v;UI.speed()}
function setLoop(v){const era=playing&&lin()>=from,p=era?now():0;S.loop=v;ritma();if(era){b0=p;t0=ac.currentTime;lap=0;from=p;nx=lbs(p+1e-5);ck=batte(p)}save()}

// tocca a me
function ask(){if(!waiting)return;if(wi>=ev.length||ev[wi].t>=B-1e-6){if(S.loop){UI.lap();wi=lb(A)}else{const g=good,b=bad;waiting=false;wt=setTimeout(()=>{UI.state();flush();pos=A;wipe();UI.end(whole(),g,b)},whole()?2000:350);return}}// l'ultima nota ha il tempo di spegnersi
 const e=ev[wi];for(const k in PP.F)PP.F[k].hold=0;pos=e.t;cur=wi;need=new Set(e.o.map(q=>q.n));
 e.o.forEach(q=>{if(!S.blind)PP.hold(key(q),q.h)});
 if(need.has('x')){wt=setTimeout(()=>{sound('x');need.delete('x');if(!need.size){UI.step(wi,1);wi++;ask()}},240)}}
function input(id,ear){if(!waiting)return;tally(.8);if(need.has(id)){need.delete(id);good++;if(PP.F[id])PP.F[id].hold=0;UI.say('');if(S.hap&&N)N.haptic();if(!need.size){UI.step(wi);wi++;clearTimeout(wt);wt=setTimeout(ask,70)}}
 else if(id!=='x'){bad++;UI.miss(wi);const n=[...need].filter(x=>x!=='x').map(x=>lab(x)+(num(x)?' '+num(x):', il ding')).join(' e ');if(n)UI.say(ear?`Ho sentito ${lab(id)}${num(id)?' '+num(id):', il ding'}. Serve ${n}`:'Quasi: serve '+n)}}
function show(i){stop();audio();pienoVol();wipe();const e=ev[i];cur=i;pos=e.t;const du=Math.min(1.4,e.d/rate());e.o.forEach(q=>{hit(q.n,ac.currentTime+.01,q.v||1,'',1,du);const k=key(q);PP.hit(k,q.h,0,q.y&&SAY(q));PP.hold(k,q.h)})}
function step(d){stop();const lo=lb(A),hi=lb(B);if(hi<=lo)return;let k=cur;if(k<lo||k>=hi)k=Math.min(hi-1,lb(pos))-(d<0?1:0);else k+=d;show(k<lo?hi-1:k>=hi?lo:k)}

// ---- striscia e fotogrammi
let DL={};// riga della striscia per ogni tamburo, quando se ne suona più di uno
let sLo=1,sHi=0,sPi=0;
function struck(i,pop){$('track').querySelectorAll(`[data-e="${i}"]`).forEach(b=>{b.classList.add('p');if(pop)b.animate([{transform:`scale(${[1.2,1.32,1.45,1.6][forzaG()]})`,opacity:1},{transform:'scale(1)',opacity:.34}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})})}
// il segno di una nota: le classi (mano e forma) e quello che c'è scritto. Li usano la striscia e la pagina Note e segni, così sono sempre uguali
const segnoC=q=>q.h+(soloV(q.n[0])&&q.n[1]==='.'?(eF(q.n)?' fl':' cm')+((q.v||1)<=.5?' q':''):q.y?` d${DL[q.n[0]]||0}${/[Kk]/.test(q.n[2])?' ka':''}${/[dk]/.test(q.n[2])?' sf':''}`:q.n==='x'?' x':(q.v||1)<=.5?' q':''),segnoT=q=>q.y?q.n[0]==='B'&&q.n[1]==='.'?numS(q.n):eF(q.n)?`${q.y}<small>${iV(q.n)+1}</small>`:SAY(q):lab(q.n)+(q.n==='x'?'':`<small>${q.n==='D3'?'ding':num(q.n)}</small>`);
function strip(p){const box=$('strip'),W=box.clientWidth;if(!W)return;const w=W/px;if(p-w*.3<sLo&&sLo>0||p+w>sHi&&sHi<total()+1||sHi<=sLo){sLo=Math.max(0,p-w);sHi=p+w*2.5;let h='';
  const riga=b=>h+=`<i style="left:${(b-sLo)*px-25}px"></i>`;if(BT){for(let i=inn(BT,sLo);i<BT.length&&BT[i][0]<=sHi;i++)riga(BT[i][0])}else for(let b=Math.ceil(sLo/L.b)*L.b;b<=sHi&&b<=total()+.01;b+=L.b)riga(b);
  for(const f of FS)if(f>=sLo&&f<=sHi)h+=`<i class="f" style="left:${(f-sLo)*px-26}px"></i>`;
  for(let i=lb(sLo);i<ev.length&&ev[i].t<=sHi;i++)for(const q of ev[i].o)h+=`<button class="${segnoC(q)}${ev[i].t<p-.02?' p':''}" data-e="${i}" style="left:${(ev[i].t-sLo)*px}px${eF(q.n)?`;width:${Math.max(40,ev[i].d*px-5).toFixed(0)}px`:''}" tabindex="-1">${segnoT(q)}</button>`;
  $('track').innerHTML=h;sPi=lb(p-.02)}
 while(sPi>0&&ev[sPi-1].t>=p-.02)$('track').querySelectorAll(`[data-e="${--sPi}"]`).forEach(b=>b.classList.remove('p'));
 for(let n=0;sPi<ev.length&&ev[sPi].t<p-.02;n++)struck(sPi++,n<2&&(playing||scrub)&&!still());
 $('track').style.transform=`translate3d(${(W*.25-(p-sLo)*px).toFixed(1)}px,0,0)`}
let onFrame=null,LUV=null,E0=-1;// LUV: l'anteprima delle animazioni sullo strumento del lettore (aspetto.js)
function frame(){const T=performance.now();scrubFrame(T);UI.tick&&UI.tick();
 if(typeof TAB!=='undefined'&&TAB){queue.length=0;tabFrame(T);onFrame&&onFrame(T);requestAnimationFrame(frame);return}// con il tabellone aperto il lettore sotto non si disegna
 if(PP){const p=playing?(lin()<from?lin():now()):pos;
  if(document.body.classList.contains('open')){strip(p);UI.progress&&UI.progress(Math.max(0,Math.min(1,(p-A)/(B-A))),playing&&lin()<from?restano(lin()):0)}
  const lat=ac?ac.currentTime-(ac.outputLatency||0):0;while(queue.length&&queue[0].t<=lat){const{e}=queue.shift();if(playing&&!(J&&S.nofx))e.o.forEach(q=>PP.hit(key(q),q.h,(q.v||1)<=.5||q.n[2]==='d'||q.n[2]==='k',q.y&&SAY(q),e.d/rate()))}
  E=E>.004?E*.955:0;if(E!==E0){const a=$('aura').style;a.opacity=(E*.9).toFixed(3);a.transform=`scale(${(.82+E*.3).toFixed(3)})`;E0=E}
  PP.nxt={};if(playing&&!S.blind&&!(L.buio&&S.mode==='w'&&!guidata(p))){const lead=Math.max(.75*rate(),.01),add=(i,o,mx)=>{for(;i<ev.length&&ev[i].t<mx;i++){const d=ev[i].t+o-p;if(d<0)continue;for(const q of ev[i].o){const k=key(q);if(!PP.nxt[k])PP.nxt[k]=[d/lead,q.h]}}};
   add(lb(Math.max(p,A)),0,Math.min(B-1e-6,p+lead));if(S.loop&&p+lead>B)add(lb(A),B-A,A+p+lead-B)}
  if(L.jam){const c=playing&&p>=A?L.jam[Math.floor(p/L.b)%L.jam.length]:'';PP.lit(c?[...CH[c].t].map(x=>avail(TOK[x])).concat(c==='Dm'?['D3']:[]):null);UI.jam(c,p%L.b/L.b)}}
 if(LUV)LUV(T);
 for(const q of PANS){if(!q.svg.isConnected){PANS.delete(q);continue}q.frame(T,q.nxt)}
 if(mic&&UI.level)UI.level();onFrame&&onFrame(T);requestAnimationFrame(frame)}

// ---- trascinamento della striscia: avanti e indietro nel brano, con inerzia. was: cosa faceva il lettore prima ('p' suona, 'w' aspetta te)
let scrub=null,SM=[];
const lastT=()=>{const i=lb(B)-1;return i>=0?Math.max(A,ev[i].t):A};
function scrubOn(x){const o=scrub;let was=o?o.was:'';if(playing){pos=Math.min(B,Math.max(A,now()));playing=false;was='p'}if(waiting){waiting=false;clearTimeout(wt);was='w'}
 audio();wipe();cur=-1;scrub={was,down:1,x0:x,p0:pos,v:0,v0:o&&!o.down?o.v:0,log:[[performance.now(),x]],T:0,snd:0,sec:-1}}
function scrubTo(p){const a=pos,hi=lastT(),q=scrub;pos=p<A?A-Math.min(1.2,(A-p)*.25):p>hi?hi+Math.min(1.2,(p-hi)*.25):p;
 const lo=Math.min(a,pos),up=Math.max(a,pos),T=performance.now();if(up-lo>1e-6&&T-q.snd>55){let i=lb(lo+1e-6);const n=lb(up+1e-6);if(i<n){i=pos>a?n-1:i;q.snd=T;const e=ev[i];e.o.forEach(o=>{if(!S.mute&&!mic)hit(o.n,ac.currentTime+.004,(o.v||1)*.5,'',1,.2);PP.hit(key(o),o.h,1,o.y&&SAY(o))})}}
 let k=0;while(k<SM.length-1&&SM[k+1][0]<=pos+1e-6)k++;if(q.sec>=0&&q.sec!==k&&S.hap&&N)N.haptic();q.sec=k;UI.seek(Math.max(A,Math.min(B,pos))-A,SM[k]?SM[k][1]:'')}
function scrubMove(x){const q=scrub,T=performance.now();if(!q||!q.down)return;q.log.push([T,x]);while(q.log.length>2&&T-q.log[0][0]>90)q.log.shift();scrubTo(q.p0-(x-q.x0)/px)}
function scrubOff(){const q=scrub;if(!q||!q.down)return;q.down=0;const T=performance.now(),[a,b]=[q.log[0],q.log[q.log.length-1]];q.v=T-b[0]<70&&b[0]>a[0]?-(b[1]-a[1])/(b[0]-a[0])*1000/px:0;if(q.v*q.v0>0)q.v+=q.v0;const m=5200/px;q.v=Math.max(-m,Math.min(m,q.v));q.T=T}
function scrubFrame(T){const q=scrub;if(!q||q.down)return;const dt=Math.min(.05,(T-q.T)/1000);q.T=T;const hi=lastT();
 if(q.to===undefined){if(Math.abs(q.v)*px>40&&pos>=A&&pos<=hi){scrubTo(pos+q.v*dt);q.v*=Math.exp(-dt*2.1);return}
  // fermo: si aggancia alla nota più vicina
  const n=lb(B),i=Math.max(lb(A),Math.min(n-1,lb(pos))),j=i>lb(A)&&pos-ev[i-1].t<Math.abs(ev[i].t-pos)?i-1:i;q.i=j;q.to=n>lb(A)?ev[j].t:A}
 const d=q.to-pos;if(Math.abs(d)*px>1&&!still()){pos+=d*(1-Math.exp(-dt*16));return}
 pos=q.to;scrub=null;UI.seek(null);
 if(q.was==='p')start(1);else if(q.was==='w'){waiting=true;wi=q.i;UI.state();ask()}else if(ev[q.i]){cur=q.i;ev[q.i].o.forEach(o=>PP.hold(key(o),o.h))}}

// ---- metronomo libero
const free={on:0,t:0,k:0,q:[]};
function beat(){while(free.t<ac.currentTime+.14){click(free.t,free.k%4===0);free.q.push([free.t,free.k%4===0]);free.k++;free.t+=60/S.bpm}}

// ---- microfono. L'orecchio (ear.js) usa le frequenze misurate con la taratura, altrimenti quelle teoriche
const CAL0={scale:'k9',d:'',f:{D3:149.9,A3:224.2,B3:236.6,C4:265,D4:296,E4:332.3,F4:352.5,G4:394.2,A4:442},T:{"A3":[0.095,1,0.693,0.044,0.065,0.013,0.026,0.046,0.299,0.054,0.091,0.005,0.008,0.002,0.001,0.007,0.001,0.001,0.001,0.002],"B3":[0.05,0,1,0.015,0.033,0.008,0.016,0.008,0,0,0.087,0.035,0.006,0.002,0,0,0,0.001,0,0],"C4":[0.064,0.004,0,1,0.07,0.178,0.047,0.008,0.021,0,0,0,0.304,0.018,0.012,0,0.004,0.001,0,0],"D4":[0.02,0.023,0,0,1,0.01,0.106,0.008,0,0,0,0.002,0,0.001,0.049,0.063,0,0.001,0.001,0],"E4":[0.058,0.055,0,0.091,0.417,1,0.071,0.154,0.029,0.088,0,0,0,0.002,0,0,0.044,0.002,0.002,0.002],"F4":[0.045,0.029,0.095,0.025,0,0.107,1,0.014,0.021,0.002,0.009,0.182,0.006,0.001,0.003,0.001,0.001,0.005,0.001,0.001],"G4":[0.048,0.002,0,0.017,0.009,0.023,0,1,0.079,0.004,0.003,0,0.002,0.009,0,0,0,0,0.018,0.002],"A4":[0.068,0.005,0.042,0.029,0.081,0.067,0.01,0,1,0.002,0.035,0,0.004,0,0.002,0.342,0,0,0.002,0.2],"D3":[1,0.006,0.039,0.013,0.41,0.014,0.027,0.026,0.085,0.003,0.01,0,0.003,0.001,0.006,0,0.002,0.001,0.001,0]}};
const calOf=()=>S.cal&&S.cal.scale===S.scale?S.cal:S.scale==='k9'?CAL0:{f:Object.fromEntries(['D3',...SC[S.scale]].map(n=>[n,hz(n)])),T:null};
let mic=null,onEar=null,okAt=0;
const PUMP='registerProcessor("pump",class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const x=i[0][0];if(x){this.b.set(x,this.n);this.n+=x.length;if(this.n>=1024){this.port.postMessage([this.b.slice(),currentTime+(x.length-1024)/sampleRate]);this.n=0}}return true}})';
async function micOn(dr){if(mic&&mic.dr===(dr||''))return true;micOff();try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});audio();
  const src=ac.createMediaStreamSource(st),m={st,src,lv:0,dr:dr||'',ear:orecchio(dr||'')};
  try{const u=URL.createObjectURL(new Blob([PUMP],{type:'text/javascript'}));await ac.audioWorklet.addModule(u);URL.revokeObjectURL(u);m.node=new AudioWorkletNode(ac,'pump',{numberOfOutputs:0});m.node.port.onmessage=e=>feed(e.data[0],e.data[1]);src.connect(m.node)}
  catch{m.node=ac.createScriptProcessor(1024,1,1);m.node.onaudioprocess=e=>feed(new Float32Array(e.inputBuffer.getChannelData(0)),ac.currentTime-1024/ac.sampleRate);src.connect(m.node);m.node.connect(ac.destination)}
  mic=m;if(N)N.keepOn(true);return true}catch{return false}}
function micOff(){if(!mic)return;mic.st.getTracks().forEach(t=>t.stop());try{mic.src.disconnect();mic.node.disconnect()}catch{}mic=null;if(N&&!playing&&!waiting)N.keepOn(false)}
function feed(x,at){const m=mic;if(!m)return;let r=0;for(const v of x)r+=v*v;r=Math.sqrt(r/x.length);m.lv=Math.max(r,m.lv*.86);if(J&&J.mi&&J.tic.some(c=>!c.v))ticchi(x,at);if(m.dr){const sa=eFp(m.dr)?fiatoSentito:drumHeard;for(const o of m.ear.push(x,at))sa(o);return}
 const z0=at-m.ear.N/m.ear.sr;for(const e of m.ear.push(x)){e.at=z0+e.t;m.tune=e;if(onEar){onEar(e);continue}heard(e)}
 // l'intonazione si misura con calma, quando la nota ha suonato per quasi mezzo secondo
 const e=m.tune;if(e&&m.ear.nl/m.ear.ds>=e.lt+.46){m.tune=null;const n=e.notes[0],[f]=m.ear.freq(m.ear.f0[n],e.lt+.03,e.lt+.45);UI.tuned(n,Math.round(1200*Math.log2(f/hz(n))))}}
function heard(e){if(voto())return cordeSentite(e);const n=e.notes[0];UI.heard(n);if(!waiting)return;const good=e.notes.filter(k=>need.has(k));if(good.length){okAt=performance.now();good.forEach(k=>{PP.hit(k,'');input(k)})}else if(performance.now()-okAt>240){PP.hit(n,'');input(n,1)}}
