'use strict';
// Come si vede la nota da suonare. Handpan, tamburi, flauti e campane dicono solo quale nota arriva e quanto manca (k: 1 appena compare, 0 adesso):
// come farla vedere si sceglie in Profilo, Aspetto e animazioni. S.gd è l'animazione, S.gi l'intensità, da 0 a 3. Con «Cerchio» e intensità 1 tutto è com'era prima che si potesse scegliere.
// n: il nome; d: la spiegazione nelle impostazioni; t e q: gli stessi concetti dentro le frasi di Note e segni
const GUIDE={
 cerchio:{n:'Cerchio',d:'Un cerchio si stringe sulla nota: quando la tocca, suona.',t:'Il cerchio si stringe',q:'tocca la nota'},
 pieno:{n:'Si riempie',d:'Il colore cresce dal centro della nota: quando è piena, suona.',t:'La nota si riempie',q:'è piena'},
 luce:{n:'Si accende',d:'La nota si illumina a poco a poco, senza muoversi: quando è accesa del tutto, suona.',t:'La nota si accende',q:'è accesa del tutto'},
 giro:{n:'Giro',d:'Un bordo fa il giro della nota: quando si chiude, suona.',t:'Il bordo fa il giro',q:'si chiude'},
 palla:{n:'Pallina',d:'Una pallina salta da una nota all\'altra: quando atterra, suona.',t:'La pallina salta',q:'atterra sulla nota'},
 faro:{n:'Faro',d:'Lo strumento si scurisce e la luce cade sulla nota: quando è accesa del tutto, suona.',t:'La luce cade sulla nota',q:'è accesa del tutto'}};
const FORZE=[['0','Leggera'],['1','Normale'],['2','Forte'],['3','Massima']];
// lo stile e l'intensità di uno strumento: quelli scelti, se non ne ha di suoi (i riquadri delle impostazioni)
const stileG=P=>P&&P.gd||(GUIDE[S.gd]?S.gd:'cerchio'),forzaG=P=>P&&P.gi!==undefined?P.gi:S.gi>=0&&S.gi<4?S.gi|0:1;
// il lampo di quando la nota suona: quanto è forte, quanto è largo l'alone, quanto sono spesse e visibili le onde
const FLG=[.66,1,1.04,1.04],ALG=[.45,1,1.05,1.05],OSG=[.7,1,1.7,2.4],OOG=[.65,1,1.4,1.7];
const lampoG=(P,h)=>forzaG(P)>1?glo(h)==='N'?'#ffd977':col(h):`url(#h${glo(h)})`;

// ---- i pezzi: copie della forma della nota (ellisse, cerchio, striscia o foglia) messe sotto al suo bordo e colorate
const poniG=(e,a)=>{for(const k in a)e.setAttribute(k,a[k]);return e};
const formaG=(f,a)=>{const e=f.sh.cloneNode();for(const k of['opacity','stroke','stroke-width','fill','transform'])e.removeAttribute(k);f.rg.before(poniG(e,{opacity:0,'pointer-events':'none',...a}));return e},
 parteG=(f,k,fa)=>f.gu[k]||(f.gu[k]=fa()),zoomG=(f,z)=>f.cg?`translate(${(f.cg-f.cg*z).toFixed(1)} 0) scale(${z.toFixed(3)})`:`scale(${z.toFixed(3)})`;
// allarga la forma: d è quanto il bordo sta lontano dalla nota
function largaG(f,e,d){const t=f.sh.tagName;if(t==='ellipse')poniG(e,{rx:(f.rx+d).toFixed(1),ry:(f.ry+d).toFixed(1)});else if(t==='circle')e.setAttribute('r',(f.rx+(f.id&&f.id[0]==='x'?d*.5:d)).toFixed(1));else e.setAttribute('transform',zoomG(f,1+d/92))}
// la pelle dei tamburi è chiara: lì i colori sono un poco più carichi
const tintaG=(f,h)=>f.fi&&f.pelle?h==='L'?'#2ba4ee':h==='R'?'#fb5b3a':'#fff':col(h);
// quanto riempie il tratto: più sottile sui tak e dentro le strisce del flauto, che sono strette
const trG=f=>f.id&&f.id[0]==='x'?f.fi?.6:1:f.sh.tagName==='rect'?Math.max(.4,Math.min(.7,f.cw/78)):1;
// il bordo colorato; quando è forte, o sulla pelle chiara, ha intorno un filo scuro che lo stacca dal fondo
function bordoG(f,d,w,o,h,l){const p=trG(f);if(f.fi){const c=parteG(f,'cs',()=>formaG(f,{fill:'none',stroke:'#070b0d'}));largaG(f,c,d);poniG(c,{'stroke-width':((w+[1.6,2.2,4,6][l])*p).toFixed(1),opacity:(o*(l>1?.6:.42)).toFixed(2)})}
 largaG(f,f.rg,d);poniG(f.rg,{stroke:tintaG(f,h),'stroke-width':(w*p).toFixed(1),opacity:o.toFixed(2)})}
// il colore dentro la nota, grande z
function pienoG(f,z,h,o,l){const e=parteG(f,'pi',()=>formaG(f,{}));if(f.pf!==h+l){f.pf=h+l;e.setAttribute('fill',l>1?tintaG(f,h):`url(#h${glo(h)})`)}poniG(e,{transform:zoomG(f,z),opacity:o.toFixed(2)});if(l>1&&o>.7&&z>.62)f.cop=1}
// l'alone intorno: k è il colore, 'W' la luce bianca del faro
function aloneG(f,k,o,z=1){if(!f.bl)return;const e=parteG(f,'al',()=>{const c=f.bl.cloneNode();f.bl.before(poniG(c,{opacity:0,'pointer-events':'none'}));return c});if(f.af!==k){f.af=k;e.setAttribute('fill',`url(#b${k})`)}if(z!==1&&!f.cg)e.setAttribute('transform',`scale(${z})`);e.setAttribute('opacity',o.toFixed(2))}
// il contorno come un solo tratto che parte dall'alto e gira verso destra, qualunque sia l'inclinazione della nota
function trattoG(f,d){const t=f.sh.tagName;if(t==='path')return f.sh.getAttribute('d');
 if(t==='rect'){const w=f.cw/2+d,h=f.ch/2+d,r=Math.min(+f.sh.getAttribute('rx')+d,w,h),q=(x,y)=>`A${r} ${r} 0 0 1 ${x} ${y}`;return`M0 ${-h}H${w-r}${q(w,r-h)}V${h-r}${q(w-r,h)}H${r-w}${q(-w,h-r)}V${r-h}${q(r-w,-h)}Z`}
 const a=f.rx+d,b=(t==='circle'?f.rx:f.ry)+d,i=(f.rot||0)*Math.PI/180,x=-Math.sin(i),y=-Math.cos(i),m=Math.hypot(x/a,y/b),X=(x/m).toFixed(2),Y=(y/m).toFixed(2);return`M${X} ${Y}A${a} ${b} 0 0 1 ${-X} ${-Y}A${a} ${b} 0 0 1 ${X} ${Y}`}

// ---- le sei animazioni. k va da 1 a 0, h è la mano, l l'intensità
const STILI={
 cerchio(P,f,k,h,l){const fermo=!S.gd&&!P.gd&&still(),t=f.sh.tagName,c=t==='rect'||t==='path';bordoG(f,fermo?5:3+k*k*[40,46,50,54][l]*(t==='circle'?.957:t==='path'?.840:1),c?[2.6,4,6.5,10][l]/trG(f):[2.2+1.8*(1-k),3+3*(1-k),5.5+4.5*(1-k),9+7*(1-k)][l],[.7*(1-k*.8),1-k*.8,1-k*.5,1-k*.3][l],h,l);if(l>1)pienoG(f,1,h,Math.max(0,1-k/.45)*(l>2?.65:.4),l)},
 pieno(P,f,k,h,l){bordoG(f,1,[1.6,2.4,4,6][l],[.4,.6,.85,1][l],h,l);pienoG(f,Math.max(.02,1-k),h,[.5,.78,.95,1][l],l)},
 luce(P,f,k,h,l){const q=1-k,o=[.04,.06,.14,.22][l]+[.96,.94,.86,.78][l]*q**[1.9,1.7,1.35,1.1][l];pienoG(f,1,h,o*[.6,.86,1,1][l],l);aloneG(f,glo(h),o*[.3,.6,.9,1][l]);if(l>1)bordoG(f,1,l>2?7:4,o,h,l)},
 giro(P,f,k,h,l){const w=[3.2,5,8.5,13][l],p=trG(f);if(!f.gu.ar||f.gw!==l){f.gw=l;f.gc='';for(const n of['tn','tr','ar'])if(f.gu[n]){f.gu[n].remove();delete f.gu[n]}
   const d=trattoG(f,f.sh.tagName==='rect'?-w*p*.5-.5:w*p*.5+2),nu=(n,a)=>{const e=el('path',{d,fill:'none','stroke-linecap':'round','pointer-events':'none',opacity:0,...a});f.rg.before(e);return f.gu[n]=e};
   nu('tn',{stroke:'#070b0d','stroke-width':(w+(f.fi?[1.6,2.2,4,6][l]:0))*p});nu('tr',{'stroke-width':w*p});const a=nu('ar',{'stroke-width':w*p});f.gl=a.getTotalLength();a.setAttribute('stroke-dasharray',f.gl.toFixed(1)+' '+(f.gl+20).toFixed(1))}
  const c=tintaG(f,h),g=f.gu;g.tn.setAttribute('opacity',[.25,.4,.6,.7][l]);if(f.gc!==c){f.gc=c;g.tr.setAttribute('stroke',c);g.ar.setAttribute('stroke',c)}g.tr.setAttribute('opacity',[.16,.24,.3,.34][l]);poniG(g.ar,{'stroke-dashoffset':(f.gl*k).toFixed(1),opacity:[.8,1,1,1][l]})},
 palla(P,f,k,h,l){bordoG(f,2,[1.6,2.4,3.8,5.5][l],(.3+.6*(1-k))*[.6,.85,1,1][l],h,l)},
 faro(P,f,k,h,l){const q=1-k;aloneG(f,'W',(.3+.7*q)*[.35,.5,.72,.92][l],1.18);pienoG(f,1,h,(.12+.88*q*q)*[.62,.85,1,1][l],l);bordoG(f,1,[1.6,2.4,4,6][l],(.35+.65*q)*[.7,1,1,1][l],h,l)}};
const spegniG=f=>{f.rg.setAttribute('opacity',0);for(const k in f.gu)f.gu[k].setAttribute('opacity',0)};
const scritteG=f=>f.tx||(f.tx=[...(f.rg.closest('.pad')||f.rg.parentNode).querySelectorAll('.pn')]);
// nei flauti le note sono accostate: quella che arriva passa davanti alle vicine, se no il suo bordo finirebbe sotto
const davantiG=(P,f)=>{const g=f.rg.closest('g.pad'),z=P.rip&&P.rip[0]&&P.rip[0].c.parentNode;if(g&&z&&g.nextSibling!==z&&!g.contains(document.activeElement))z.before(g)};
// una nota, a ogni fotogramma. n: [quanto manca, mano] se sta per suonare
function guida(P,f,n,T){const l=forzaG(P),s=stileG(P);if(!f.sh){f.sh=f.rg.cloneNode();f.gu={};f.pelle=P.pelle||P instanceof Drum}if(f.gk!==s+l){f.gk=s+l;f.fi=l>1||f.pelle&&s!=='cerchio';f.pf='';if(f.on||f.pop){spegniG(f);f.on=f.pop=0}}
 f.cop=0;if(n){if(!f.on&&(f.cw||f.cg))davantiG(P,f);STILI[s](P,f,Math.max(0,Math.min(1,n[0])),n[1],l);f.on=1}else if(f.on){spegniG(f);f.on=0}
 // con le due intensità più alte l'attimo giusto ha anche un bordo bianco, che respira se l'app sta aspettando quella nota
 if(l>1){const d=T-f.t0,v=f.hold?.65+.35*Math.sin(T/230):d>=0&&d<260?1-d/260:0;if(v>0){const e=parteG(f,'po',()=>formaG(f,{fill:'none',stroke:'#fff'}));largaG(f,e,f.hold?3:2+(1-v)*12);poniG(e,{'stroke-width':((l>2?8:5)*(f.hold?.7:v)+1).toFixed(1),opacity:v.toFixed(2)});f.pop=1}else if(f.pop){f.gu.po.setAttribute('opacity',0);f.pop=0}}
 // sul colore pieno la scritta diventa scura
 const sc=l>1&&(f.cop||f.a>.62)?1:0;if(sc!==(f.sc||0)){f.sc=sc;for(const t of scritteG(f))t.style.fill=sc?'#0d1518':''}}

// ---- quello che riguarda lo strumento intero: la pallina e il buio intorno al faro
function guidaFine(P,nxt,T){const s=stileG(P);if(s==='palla')pallaG(P,nxt,T,forzaG(P));else if(P.pl)viaPalla(P);if(s==='faro')buioG(P,nxt,T,forzaG(P));else if(P.vl)viaBuio(P)}
const viaPalla=P=>{for(const m in P.pl)P.pl[m].g.remove();P.pl=null};
// dove atterra: nella parte alta della nota, così il nome si continua a leggere
const postoG=f=>{const t=f.sh.tagName;return t==='path'?[f.x+(f.x<0?56:-56),f.y-4]:[f.x,f.y-(t==='rect'?f.ch*.33:f.id&&f.id[0]==='x'?0:f.ry*.58)]};
// una pallina per mano; i flauti hanno un soffio solo, quindi una sola. Salta dalla nota appena suonata a quella dopo, e arriva in tempo
function pallaG(P,nxt,T,l){const uno=P.uno||P instanceof Vento&&!(P instanceof Campane),u=P.svg.viewBox.baseVal.width/(P.lar||524);if(P.pl&&Object.values(P.pl).some(b=>!b.g.isConnected))P.pl=null;if(!P.pl)P.pl={};
 for(const m of uno?['V']:['L','R']){let b=P.pl[m],k=null,n=2,h='';for(const q in nxt||{}){const z=nxt[q];if(P.F[q]&&(uno||z[1]===m)&&z[0]<n){n=z[0];k=q;h=z[1]}}
  // se l'app aspetta, la pallina va sulla nota accesa e lì saltella
  let att=0;if(!k&&P===PP&&waiting)for(const q in P.F)if(P.F[q].hold&&(uno||P.F[q].hh===m)){k=q;h=P.F[q].hh;att=1}
  if(!k&&!b)continue;if(!b){const g=el('g',{'pointer-events':'none',class:'palla'},P.svg);b=P.pl[m]={g,x:0,y:0,o:0,c:[]};for(let i=0;i<4;i++)b.c.push(el('circle',{r:1,opacity:0},g));b.f=el('circle',{r:1,fill:'#070b0d',opacity:0},g)}
  const R=[9,12.5,17,23][l]*u;let q=0;
  if(k){const[X,Y]=postoG(P.F[k]);if(b.k!==k||!att&&n>b.n+.05||att!==b.att){b.da=b.o>.05?[b.x,b.y]:[X,Y-140*u];b.cade=b.o<=.05;b.k=k;b.n0=att?1:Math.max(.02,n);b.att=att;b.t0=T}if(!att)b.n=n;
   q=att?Math.min(1,(T-b.t0)/300):1-Math.min(1,n/b.n0);const D=Math.hypot(X-b.da[0],Y-b.da[1]),H=b.cade?0:(26*u+Math.min(D,260*u)*.24)*Math.min(1,b.n0*1.7+.2),dove=q=>{q=Math.max(0,q);return[b.da[0]+(X-b.da[0])*q,b.da[1]+(Y-b.da[1])*(b.cade?q*q:q)-4*H*q*(1-q)]};
   [b.x,b.y]=dove(q);if(att&&q===1)b.y-=Math.abs(Math.sin((T-b.t0-300)/210))*15*u;b.o=1;b.T=T;
   // la scia, solo quando è forte
   b.c.forEach((c,i)=>{if(!i)return;const j=3-i,[x,y]=dove(q-.055*(j+1));poniG(c,{cx:x.toFixed(1),cy:y.toFixed(1),r:(R*(1-.17*(j+1))).toFixed(1),opacity:l>1&&q>0&&q<1&&!P.fisso?(.42-.12*j).toFixed(2):0})})}
  else{b.o=Math.max(0,1-Math.max(0,T-b.T-260)/420);b.k=null;for(let i=1;i<4;i++)b.c[i].setAttribute('opacity',0)}
  const c=b.c[0];if(b.g.lastChild!==c)b.g.append(b.f,c);// la pallina sta sopra la sua scia, con un filo scuro intorno
  const tn=h&&(k?tintaG(P.F[k],h):col(h));if(tn&&b.h!==tn){b.h=tn;for(const e of b.c)e.setAttribute('fill',tn);poniG(c,{stroke:'#fff'})}
  poniG(b.f,{cx:b.x.toFixed(1),cy:(b.y+R*.1).toFixed(1),r:(R*1.24).toFixed(1),opacity:(b.o*.38).toFixed(2)});poniG(c,{cx:b.x.toFixed(1),cy:b.y.toFixed(1),r:R.toFixed(1),'stroke-width':([2,2.6,3.6,5][l]*u).toFixed(1),opacity:(b.o*[.85,1,1,1][l]).toFixed(2)})}}
// il buio: un velo sulle figure e i nomi più deboli, tranne la nota che arriva. Resta finché si suona
function buioG(P,nxt,T,l){if(P.vl&&P.vl.k!==P.F){P.vl=null}if(!P.vl){const o=[],c={fill:'#04070a',class:'velo','pointer-events':'none'};P.svg.querySelectorAll('.skin').forEach(i=>{const e=el('circle',{...c,r:(i.getAttribute('width')*.4618).toFixed(1)});i.after(e);o.push(e)});if(P.F.D3){const e=el('circle',{...c,r:240});P.svg.querySelector('.pad').before(e);o.push(e)}o.k=P.F;P.vl=o;P.vo=-1;P.svg.classList.add('faro')}
 let c=0;for(const k in nxt||{}){c=1;break}if(!c)for(const k in P.F)if(P.F[k].hold){c=1;break}if(c||P.tN===undefined)P.tN=c?T:-9e9;
 const fr=T-P.tN<1500,su=P.fisso||(P===PP&&!LUV?(playing||waiting)&&!S.blind&&!L.jam/* negli accordi la luce ce l'hanno già le note da scegliere */&&(fr||!L.buio):fr),o=su?[.36,.52,.68,.82][l]:0;if(o!==P.vo){P.vo=o;for(const v of P.vl)v.style.opacity=o}
 for(const k in P.F){const f=P.F[k];if(f.pd===undefined){const g=f.rg.closest('g.pad');f.pd=g&&!g.classList.contains('om')?g:null}if(!f.pd)continue;const s=!su||nxt&&nxt[k]||f.a>.05||f.hold?0:P.F.D3?.55:o*.86;if(s!==f.ps){f.ps=s;f.pd.style.opacity=s?(1-s).toFixed(2):''}}}
function viaBuio(P){for(const v of P.vl)v.remove();P.vl=null;P.svg.classList.remove('faro');for(const k in P.F){const f=P.F[k];if(f.pd)f.pd.style.opacity='';f.ps=undefined}}
