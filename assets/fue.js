'use strict';
// Lo shinobue: i numeri, le dita, il flauto disegnato, la sua pagina e «Il mio shinobue».
// Ogni flauto ha un numero (hon): dice quanto è alto, un semitono alla volta. Le note si leggono con i numeri da 1 a 7, che dicono quali fori chiudere:
// sullo stesso numero ogni flauto dà una nota diversa, quindi i numeri scritti nei brani dipendono dal flauto di chi suona.

// ---- il numero del flauto. Con tutti i fori chiusi tranne l'ultimo (l'uno) l'1 dà Fa, il 6 Si♭, l'8 Do, il 12 Mi
const KJ=['','一','二','三','四','五','六','七','八','九','十','十一','十二'],NOTM=['Do','Re♭','Re','Mi♭','Mi','Fa','Sol♭','Sol','La♭','La','Si♭','Si'],NOTE_=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],nomeN=m=>(S.names==='en'?NOTE_:NOTM)[(m%12+12)%12];
const honS=()=>S.shn,unoB=(h=honS())=>64+h;// unoB: l'altezza dell'uno, in semitoni
// da quanti semitoni sopra l'uno a che numero, e se un foro va chiuso a metà
const GRB=[[1,0],[2,1],[2,0],[3,1],[3,0],[4,0],[5,1],[5,0],[6,1],[6,0],[7,1],[7,0]];
// il numero di una nota: n da 1 a 7 (0: tutto chiuso), me mezzo foro, r il soffio (0 largo, 1 stretto, 2 strettissimo). Quello che il flauto non ha si suona un'ottava sopra o sotto
function numB(m,h=honS()){let s=m-unoB(h);if(s===-3)return{n:0,me:0,r:0,s};while(s<0)s+=12;while(s>29)s-=12;const[n,me]=GRB[s%12];return{n,me,r:s/12|0,s}}
const numN=n=>numB(typeof n==='number'?n:BLM[iV(n)]+TRS);
// le dita, dal foro vicino alla bocca: 1 chiuso, 0 aperto, .5 a metà
const DITAK=[[0,1,1,1,1,1,0],[1,1,1,1,1,0,0],[1,1,1,0,0,1,0],[1,1,0,0,1,0,0]];
function ditaB({n,me,r}){if(!n)return[1,1,1,1,1,1,1];if(r>1)return DITAK[Math.min(3,n-1)];const c=[0,1,2,3,4,5,6].map(i=>i<7-n?1:0);if(me)c[7-n]=.5;return c}
// quante delle sette note dell'handpan in Re minore cadono a metà foro, con quel flauto
const mezzi=h=>[72,74,76,77,79,81,82].filter(m=>numB(m,h).me);
// l'app si accorda al flauto: handpan, gong e flauto si spostano di quanti semitoni separano quel flauto dall'8, e i numeri restano quelli più comodi.
// Solo quando l'handpan lo suona l'app: in gruppo, o con un handpan vero, le note restano in Re minore
const accB=l=>l&&l.dr==='B'&&S.sha&&!room()?S.shn-8:0;
// come si scrive un numero: sotto un punto per le note gravi, sopra per le acutissime; mezzo cerchio se il foro si chiude a metà
const numH=z=>`<b class="nb r${z.r}${S.shk&&!z.r&&z.n?' kz':''}${z.me?' me':''}">${S.shk&&!z.r?KJ[z.n]||'筒':z.n}</b>`,numS=n=>numH(numN(n))+(TRS?'':`<small>${notaV(n)}</small>`);
const dicoN=z=>z.n?`${z.n}${z.me?', mezzo foro':''}${['',', soffio stretto',', soffio strettissimo'][z.r]}`:'tutti i fori chiusi';
// quanto è impegnativa una parte: note al secondo, cambi di soffio, salti, mezzi fori, note acutissime e passaggi veloci. Si misura sull'8, il flauto più comune con l'handpan
function livB(l){const e=expand(l).ev,x=e.map(z=>iV(z.o[0].n)),T=secs(l),su=x.some(i=>i>6),alt=x.some(i=>i>13);if(!e.length)return 1;let cam=0,sal=0,vel=9;for(let i=1;i<x.length;i++){if(x[i]>6!==x[i-1]>6)cam++;if(Math.abs(BLM[x[i]]-BLM[x[i-1]])>7)sal++;vel=Math.min(vel,(e[i].t-e[i-1].t)*60/l.q)}
 const s=x.length/T+Math.min(1,cam/T*5)+sal/T*6+x.filter(i=>i===6||i===13).length/T*8+(alt?.8:0)+(vel<.2?.5:0);return Math.max(alt?4:su?2:1,s<.75?1:s<1.3?2:s<2.35?3:s<3.1?4:5)}

// ---- il flauto disegnato: la canna distesa in alto, come la vede chi la suona (la bocca a sinistra), e sotto le note come strisce di carta.
// Una fila per ogni soffio, la più grave in basso; nella stessa colonna le dita sono le stesse. Il dito si può far scivolare da una nota all'altra.
const CANNE={B:{w:524,bocca:[-176,0],fori:[-58,-12,34,80,126,172,218].map(x=>[x,0]),r:11.5,fig:g=>el('image',{href:'fue.webp',x:-262,y:-33,width:524,height:66},g)},
 F:{w:660,bocca:[-296,2],fori:[[153,-6.400],[93,-8.400],[33,-9.700],[-27,-10]],r:14,fig:g=>el('image',{href:'flauto.webp',x:-262,y:-262,width:524,height:524,transform:'scale(-1 1) rotate(45)'},g)}};
class Strisce extends Vento{
 // o.fermo: il dito non scivola da una nota all'altra. o.usa: le note del brano, le altre restano in ombra e le file che non servono non si vedono. o.note: altre note da mostrare, per altezza. o.W, o.H: misure del riquadro; o.riempi: le misure sono quelle che lo schermo gli lascia. o.sp: la voce del palco
 celle(){const P=this.p,o=[];if(P==='F')return FLN.map((n,i)=>({id:'F'+FLC[i],n:'F.'+FLC[i],r:i<7?0:1,c:i%7,t:lab(n),k:DITA[i],h:i<7?'R':'L',d:lab(n)}));
  if(this.o.note)return this.o.note.map(m=>{const z=numB(m);return{id:'m'+m,n:m,z,r:z.r,c:Math.max(0,z.n-1),nome:nomeN(m),k:ditaB(z),h:z.r?'L':'R',d:`${dicoN(z)}, ${nomeN(m)}`}});
  // sette note per ottava, in fila a partire da quella che sta più vicina all'uno
  const g=[...new Set(BLM.map(m=>((m+TRS-unoB())%12+12)%12))].sort((a,b)=>a-b);return BLM.map((m,i)=>{const n='B.'+BLC[i],z=numN(n);return{id:'B'+BLC[i],n,z,r:z.r,c:g.indexOf(z.s%12),nome:TRS?'':lab(BLN[i]),k:ditaB(z),h:z.r?'L':'R',d:dicoN(z)+(TRS?'':', '+lab(BLN[i]))}})}
 draw(p){this.p=p||this.p||'B';if(this.att){this.att.stop();this.att=null}const s=this.base(),o=this.o,rie=o.riempi&&s.clientWidth>60&&s.clientHeight>60,W=o.W||(rie?s.clientWidth:524),H=o.H||(rie?s.clientHeight:532),px=o.W||rie,X0=px?0:-262,Y0=px?0:-262,C=CANNE[this.p];if(px)s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.style.touchAction='none';
  if(o.riempi&&!this.ro&&window.ResizeObserver){this.mis=[s.clientWidth,s.clientHeight];this.ro=new ResizeObserver(()=>{const a=s.clientWidth,b=s.clientHeight;if(a&&b&&(Math.abs(a-this.mis[0])>1||Math.abs(b-this.mis[1])>1)){this.mis=[a,b];this.draw()}});this.ro.observe(s)}
  let cel=this.celle();if(o.usa&&o.usa.length){const u=cel.filter(c=>o.usa.includes(c.id)).map(c=>c.r);if(u.length)cel=cel.filter(c=>c.r>=Math.min(...u)&&c.r<=Math.max(...u))}const R=Math.max(...cel.map(c=>c.r)),r0=Math.min(...cel.map(c=>c.r)),gp=Math.min(8,W*.016),kk=Math.min(W/C.w,H*.36/70),fh=C.w===660?92*kk:66*kk,cw=(W-gp*6)/7,gf=Math.max(8,H*.026),pesi=[];for(let r=R;r>=r0;r--)pesi.push(r>1?.62:1);const som=pesi.reduce((a,b)=>a+b,0),lib=H-fh-gf-gp*(pesi.length-1)-2,hr=o.usa?Math.min(lib/som,cw*3):lib/som,giu=Math.max(0,(lib-hr*som)/2),cx=X0+W/2,cy=Y0+giu+fh/2+2;
  const g=el('g',{transform:`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${kk.toFixed(4)})`,'pointer-events':'none'},s);el('ellipse',{cx:0,cy:C.w===660?44:27,rx:C.w*.44,ry:6,fill:'#000',opacity:.16},g);C.fig(g);
  this.ar=el('ellipse',{cx:C.bocca[0],cy:C.bocca[1],rx:20,ry:16,fill:'none','stroke-width':4,opacity:0,class:'aria'},g);
  this.D=C.fori.map(([x,y])=>{const q=el('g',{transform:`translate(${x} ${y})`},g);return{c:el('circle',{r:C.r,class:'ditob'},q),m:el('path',{d:`M${-C.r} 0a${C.r} ${C.r} 0 0 0 ${2*C.r} 0Z`,class:'ditob'},q),v:-1}});this.fc=[cx+C.bocca[0]*kk,cy+C.bocca[1]*kk];
  let y=Y0+giu+fh+gf;const RY={};for(let r=R;r>=r0;r--){const h=hr*pesi[R-r];RY[r]=[y,h];y+=h+gp}
  cel.forEach(c=>{const[yy,h]=RY[c.r],x=X0+c.c*(cw+gp)+cw/2,ym=yy+h/2,g=el('g',{class:'pad tz r'+c.r+(o.usa&&!o.usa.includes(c.id)?' om':''),transform:`translate(${x.toFixed(1)} ${ym.toFixed(1)})`,tabindex:0,role:'button','aria-label':c.d},s),rx=Math.min(14,cw*.2),b=(q,x={})=>el('rect',{x:-cw/2,y:-h/2,width:cw,height:h,rx,...x},q);
   const bl=el('ellipse',{rx:cw*.86,ry:h*.72,opacity:0,'pointer-events':'none'},g);b(g,{class:'ca'});const fl=b(g,{opacity:0,'pointer-events':'none'}),rg=b(g,{fill:'none','stroke-width':4,'vector-effect':'non-scaling-stroke',opacity:0,'pointer-events':'none'});
   const nome=c.nome&&h>44,fs=Math.min(cw*.78,h*(nome?.5:.62),64),fn=Math.max(12,Math.min(cw*.3,h*.17,20)),yn=(nome?-fn*.62:0)+fs*.36;
   if(c.t)scritta(g,c.t,fs*.26,Math.min(cw*.5,h*.4,34));else{const kj=S.shk&&!c.r&&c.z.n;scritta(g,kj?KJ[c.z.n]:String(c.z.n),yn+(kj?fs*.04:0),kj?fs*.98:fs);if(!kj&&c.r===0)el('circle',{cx:0,cy:yn+fs*.17,r:fs*.052,class:'pn'},g);if(c.r===2)el('circle',{cx:0,cy:yn-fs*.86,r:fs*.052,class:'pn'},g);if(nome)scritta(g,c.nome,h/2-fn*.62,fn,.8);
    if(c.z.me){const m=Math.min(12,cw*.2,h*.2),q=el('g',{transform:`translate(${(cw/2-m).toFixed(1)} ${(-h/2+m).toFixed(1)}) scale(${Math.min(1,m/9).toFixed(2)})`,class:'mez'},g);el('circle',{r:5.5},q);el('path',{d:'M-5.500 0a5.500 5.500 0 0 0 11 0Z'},q)}}
   this.F[c.id]={...c,x,y:ym,cw,ch:h,rx:cw*.4,ry:cw*.4,bl,fl,rg,t0:-9e9,fino:0,hold:0,a:0,b:0};g.addEventListener('pointerdown',e=>{e.preventDefault();this.giu(this.F[c.id],e)});g.addEventListener('keydown',e=>{if(e.key==='Enter'){this.suona(c.id,.5);if(o.tap)o.tap(c.n,this,e)}})});
  this.di='';this.dita(this.F[cel[0].id]);this.ar.setAttribute('opacity',0);this.onde(s);this.vivi=new Map;
  if(!this.leva){this.leva=e=>this.su(e);this.muo=e=>this.muovi(e);for(const k of['pointerup','pointercancel'])window.addEventListener(k,this.leva);window.addEventListener('pointermove',this.muo)}}
 chiudi(){super.chiudi();if(this.ro)this.ro.disconnect();if(this.muo)window.removeEventListener('pointermove',this.muo);this.muo=null;if(this.att)this.att.stop();this.att=null;this.svg.style.touchAction=''}
 cella(e){const m=this.svg.getScreenCTM();if(!m)return null;const x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d;for(const k in this.F){const f=this.F[k];if(Math.abs(x-f.x)<=f.cw/2+4&&Math.abs(y-f.y)<=f.ch/2+4)return f}return null}
 // un fiato solo: suona l'ultima nota toccata; se la si lascia e un altro dito è ancora giù, torna quella (così si fanno i trilli)
 giu(f,e){if(this.o.press&&this.o.press(f.n,this)===false)return;this.vivi.delete(e.pointerId);this.vivi.set(e.pointerId,f);this.voce(f,e)}
 muovi(e){const v=this.vivi&&this.vivi.get(e.pointerId);if(!v||this.o.fermo)return;const f=this.cella(e);if(!f||f===v)return;this.vivi.set(e.pointerId,f);if([...this.vivi.keys()].pop()===e.pointerId)this.voce(f,e)}
 su(e){if(!this.vivi||!this.vivi.has(e.pointerId))return;const era=[...this.vivi.keys()].pop()===e.pointerId;this.vivi.delete(e.pointerId);if(!era)return;const f=[...this.vivi.values()].pop();if(f)return this.voce(f,e);this.fine()}
 fine(){const a=this.att;this.att=null;this.vivi.clear();if(!a)return;a.stop();a.f.fino=performance.now();this.ar.setAttribute('opacity',0);if(this.o.su)this.o.su(a.f.n,a)}
 voce(f,e){const a=this.att;if(a&&this.o.su)this.o.su(a.f.n,a,1);const go=()=>{const lg=!!a&&!!this.att;return fiatoTieni(f.n,.95,this.o.sp,lg)};audio();const nt={f,t:ac.currentTime+.003,stop:()=>{}};if(!TB[this.p]&&!TNO[this.p]){let via=0;nt.stop=()=>{via=1};tamLoad(this.p).then(()=>{if(!via)nt.stop=go()})}else nt.stop=go();this.att=nt;this.hit(f.id,f.h,0,'',40);if(this.o.tap)this.o.tap(f.n,this,e,nt)}
 suona(id,du){audio();const f=this.F[id],go=()=>fiato(f.n,ac.currentTime+.003,.95,-du,this.o.sp);if(!TB[this.p]&&!TNO[this.p])tamLoad(this.p).then(go);else go();this.hit(id,f.h,0,'',du)}
 dita(f){const k=f.k.join();this.ult=f;if(k!==this.di){this.di=k;f.k.forEach((v,j)=>{const d=this.D[j];if(d.v===v)return;d.v=v;d.c.style.opacity=v===1?1:0;d.m.style.opacity=v===.5?1:0;d.c.style.transform=d.m.style.transform=v?'none':'scale(1.5)'})}
  // l'aria: un cerchio largo se il soffio è largo, stretto se è stretto
  const a=this.ar;a.setAttribute('rx',[21,14,9][f.r]);a.setAttribute('ry',[17,9.500,5.500][f.r]);a.setAttribute('stroke',f.r?'#6fd0ff':'#ff8264');a.setAttribute('stroke-width',[5,4,3.500][f.r])}
 // la stessa nota un'altra volta: il dito batte sul primo foro aperto
 batti(f){const j=f.k.findIndex(v=>!v),d=this.D[j];if(!d||still())return;d.c.animate([{opacity:1,transform:'none'},{opacity:1,transform:'none',offset:.55},{opacity:0,transform:'scale(1.5)'}],{duration:150})}
 hit(id,h,soft,y,du=0){const f=this.F[id];if(!f)return;const T=performance.now(),pv=this.ult;if(pv===f&&T-(f.fino>T-60?T-60:f.fino)<90&&f.t0>0)this.batti(f);for(const k in this.F)if(this.F[k].fino>T)this.F[k].fino=T;this.tinta(f,h);f.t0=T;f.fino=du>.2?T+du*1000-60:0;this.dita(f);this.spA=f.fino||T+140;this.ar.setAttribute('opacity',.95);if(this===PP&&!still())E=Math.min(1,E+(soft?.14:.3));if(!soft)this.ripple(f.x,f.y,f.cw*.42,col(h),.6)}
 anello(f,k){const z=still()?1.07:1.03+k*k*.5;f.rg.setAttribute('transform',`scale(${z.toFixed(3)})`)}
 // prima di una nota le dita si preparano; quando la nota finisce il soffio si spegne
 dopo(T,nxt){if(this.spA&&T>this.spA+40&&!this.att){this.spA=0;this.ar.setAttribute('opacity',0)}if(!nxt)return;let b=null,m=.45;for(const k in nxt){const f=this.F[k];if(f&&nxt[k][0]<m){m=nxt[k][0];b=f}}if(b&&b!==this.ult&&!Object.values(this.F).some(f=>f.fino>T||T-f.t0<110))this.dita(b)}
 clear(){super.clear();this.spA=0;if(this.ar)this.ar.setAttribute('opacity',0)}}

// ---- la pagina dello shinobue: toccarlo, capire il soffio, i primi esercizi. E «Il mio shinobue», per dire che numero ha
const mioFue=(p='N')=>`${p}umero ${S.shn}, in ${nomeN(unoB())}`;
const fuePan=()=>{const s=$('fuepan');if(!s)return;if(VP&&VP.chiudi)VP.chiudi();VP=disegna(s,'B',{});tamLoad('B')};
const ESF=()=>SOFFI.map((x,i)=>{const id='z:'+x.i+':B';return`<li><button class="row bar" data-act="open" data-id="${id}"><i class="lvb" data-l="${x.l}"></i><span><b>${x.n}</b><small>${x.d}</small></span><span class="go2">${P.done[id]?check(1,x.l).replace('class="ck"','class="ck" style="width:30px;height:30px"'):ic('next')}</span></button></li>`}).join('');
const soffio=(r,t,d)=>`<button class="sr" data-act="fuesof" data-r="${r}"><span class="ari r${r}" aria-hidden="true"><i></i><i></i><i></i></span><span><b>${t}</b><small>${d}</small></span></button>`;
R.fue=()=>`<div class="w sgw">${top1('Shinobue')}<div class="half fuep"><svg id="fuepan" role="group" aria-label="Shinobue"></svg></div><p class="sub sm">Tocca le note, o scivola da una all'altra. I dischi dorati sono le dita, la bocca sta a sinistra.</p>
 <ul class="rows" style="margin-top:12px"><li><button class="row" style="grid-template-columns:1fr auto" data-act="goto" data-n="lezioni"><span><b>Lezioni di tecnica</b><small>Labbra, dita e respiro, un gesto alla volta</small></span><span class="go2">${ic('next')}</span></button></li></ul><h2>Come si soffia</h2><div class="lama">${soffio(0,'Rosso: aria calda e larga','Come per appannare un vetro. Sono le note basse, con il punto sotto.')}${soffio(1,'Blu: aria fredda e stretta','Come per raffreddare la minestra. Le stesse dita, un\'ottava sopra.')}${soffio(2,'Con il punto sopra: un filo d\'aria','Le più acute. Labbra più tese, senza soffiare più forte.')}</div>
 <h2>Primi soffi</h2><ul class="rows">${ESF()}</ul>
 <div class="acts"><button class="btn gold" data-act="rac" data-v="fue">Brani con lo shinobue</button></div>
 <h2>Il tuo flauto</h2><ul class="rows"><li><button class="row" style="grid-template-columns:1fr auto" data-act="goto" data-n="miofue"><span><b>Il mio shinobue</b><small>${mioFue()}</small></span><span class="go2">${ic('next')}</span></button></li><li><button class="row" style="grid-template-columns:1fr auto" data-act="segnif"><span><b>Note e segni</b><small>Numeri, punti e mezzi fori</small></span><span class="go2">${ic('next')}</span></button></li></ul></div>`;
AFTER.fue=fuePan;
// i dodici numeri: quello giapponese è lo stesso che si trova inciso sul flauto
const honG=()=>`<div class="hon" role="group" aria-label="Il numero del flauto">${KJ.slice(1).map((k,i)=>`<button data-act="fuen" data-v="${i+1}" aria-pressed="${S.shn===i+1}"><i lang="ja" aria-hidden="true">${k}</i><span><b>${i+1}</b> ${nomeN(65+i)}</span></button>`).join('')}</div>`;
const honT=()=>{const h=S.shn,m=mezzi(h).map(nomeN),n=m.length;return`<p class="sub" style="margin-top:14px">${n===0?'Con questo flauto le note dell\'handpan in Re minore sono tutte a dita piene.':n===1?`Con questo flauto le note dell'handpan in Re minore sono tutte comode, tranne il ${m[0]}: si fa chiudendo un foro a metà.`:`Con questo flauto ${n} note dell'handpan in Re minore si fanno chiudendo un foro a metà: ${m.join(', ').replace(/, ([^,]*)$/,' e $1')}.`}</p>${h===8?'':`<button class="opt sw" data-act="fuesw" data-v="sha" aria-pressed="${!!S.sha}"><span><b>Accorda l'app al mio flauto</b><small>Quando l'handpan lo suona l'app, si sposta lui: a te restano i numeri più facili. Con un handpan vero, o in una stanza, resta tutto in Re minore.</small></span><em></em></button>`}`};
R.miofue=()=>`<div class="w">${top1('Il mio shinobue')}<p class="sub" style="margin-bottom:14px">Ogni shinobue ha un numero, che dice quanto è acuto. Di solito è inciso in giapponese sulla canna, vicino alla bocca.</p>${honG()}${honT()}
 <h2>Se il numero non c'è</h2><p class="sub">Chiudi tutti i fori tranne l'ultimo, quello più lontano dalla bocca, e soffia piano con un accordatore acceso. La nota che leggi è quella scritta qui sopra, accanto al numero.</p>
 <h2>Come leggo le note</h2><button class="opt sw" data-act="fuesw" data-v="shk" aria-pressed="${!!S.shk}"><span><b>Note basse in giapponese</b><small>一 二 三 al posto di 1 2 3 con il punto, come negli spartiti giapponesi</small></span><em></em></button><div class="half fuep" style="margin-top:18px"><svg id="fuepan" role="group" aria-label="Shinobue"></svg></div></div>`;
AFTER.miofue=fuePan;
// dal lettore si cambia numero senza uscire dal brano
const fueAgg=()=>{if(body.classList.contains('open')){const id=L.i,p=pos,sp=S.speed;stop();instrument(L);build(id);S.speed=sp;pos=Math.min(B,p);refresh();sheet(`<h2>Il mio shinobue</h2>${honG()}${honT()}`)}else fermi(()=>render())};
Object.assign(ACT,{
 fuen:d=>{S.shn=+d.v;S.sha=mezzi(S.shn).length>1?1:0;save();audio();tamLoad('B').then(()=>fiato(unoB(),ac.currentTime+.02,.9,-.9));fueAgg()},fuesw:d=>{S[d.v]=S[d.v]?0:1;save();fueAgg()},
 fuef:()=>sheet(`<h2>Il mio shinobue</h2>${honG()}${honT()}`),
 segnif:()=>{SK='f';go('segni')},
 // la stessa posizione delle dita, con i tre soffi
 fuesof:d=>{audio();const s=[64+S.shn+2,64+S.shn+14,64+S.shn+26][d.r];if(VP&&VP.F){const f=Object.values(VP.F).find(f=>f.r===+d.r&&f.z&&f.z.n===2)||Object.values(VP.F).find(f=>f.r===+d.r);if(f)return VP.suona(f.id,1.6)}tamLoad('B').then(()=>fiato(s,ac.currentTime+.02,.9,-1.6))}});
