'use strict';
// Note e segni: che cosa vogliono dire colori, forme e parole delle note che scorrono, per l'handpan e per il taiko.
// I segni sono quelli veri della striscia (segnoC e segnoT in engine.js): se cambiano nel lettore cambiano anche qui. «Come si legge» è un esempio che scorre, un'idea alla volta.
let SK='';// strumento mostrato: h handpan, t taiko
const sgH=(n,h,v)=>({n,h,...(v&&{v})}),sgT=(y,h='R',p='N')=>({n:p+'.'+(/^[kr]a$/.test(y)?'K':/^(tsu|ku)$/.test(y)?'d':'D'),h,y});
const sgC=(q,x='')=>`<span class="c ${segnoC(q)}${x}">${segnoT(q)}</span>`;
// le note del cerchio con la mano che le suona: quella dalla loro parte
const sgLati=()=>{let h=layout()[0].side==='L'?'R':'L';return[sgH('D3',h),...layout().map(p=>sgH(p.id,h=p.side||other(h)))]};

// ---- toccare un segno lo fa suonare. SGS: che cosa suona ogni riga mostrata, [gruppi di note insieme, secondi tra un gruppo e l'altro]
let SGS=[];
const sgSalta=e=>{if(e&&!still())for(const c of e.classList.contains('c')?[e]:e.children)c.animate([{transform:'scale(1.32)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})};
function sgSuona(g,s,segni){audio();if(dz&&!playing)pienoVol();const via=()=>{const t=ac.currentTime+.02;g.forEach((a,i)=>{a.forEach(q=>hit(q.n,t+i*s,q.v||1));setTimeout(()=>sgSalta(segni[i]),20+i*s*1000)})},w=prime({dr:g.flat().filter(q=>q.y).map(q=>q.n[0]).join('')});w?w.then(via):via()}
const sgRiga=(g,t,d,s=.2,x='')=>{SGS.push([g,s]);return `<button class="sr" data-act="sgs" data-k="${SGS.length-1}"><span class="trk fs${g[0][0].y?' dr':''}">${g.map(a=>`<span>${a.map(q=>sgC(q,x)).join('')}</span>`).join('')}</span><span><b>${t}</b><small>${d}</small></span></button>`};

// ---- la pagina
const sgMani=(l,r)=>`<h2>Il colore dice quale mano</h2><div class="lama">${sgRiga(l,'Blu: mano sinistra','Sta nella riga in alto.')}${sgRiga(r,'Rosso: mano destra','Sta nella riga in basso.')}</div>`;
const sgPassi=()=>`<button class="tile wide sgt" data-act="goto" data-n="passi" data-a="${SK}"><span class="sgart" aria-hidden="true">${SK==='t'?sgArt([sgT('don'),sgT('ka','L'),sgT('do'),sgT('ko','L'),sgT('tsu'),sgT('ku','L')]):sgArt(sgLati().slice(3,9))}</span><b>Come si legge</b><small>Un esempio che scorre, spiegato passo per passo</small></button>`;
const sgArt=q=>`<span class="trk fs sga${q[0].y?' dr':''}">${q.map((x,i)=>`<span class="su${x.h}" style="--i:${i}">${sgC(x)}</span>`).join('')}</span>`;
const SGP={
h(){const P=sgLati(),l=P.filter(q=>q.h==='L'&&q.n!=='D3'),r=P.filter(q=>q.h==='R'&&q.n!=='D3'),a=l[2]||l[0],b=r[1];
 return `${sgMani([[l[2]],[l[1]]],[[r[2]],[r[1]]])}
 <h2>La forma dice come suonare</h2><div class="lama">${sgRiga([[a]],'Piena','Suonala con la tua forza normale.')}${sgRiga([[{...a,v:.5}]],'Vuota, solo il bordo','Suonala piano, come un\'eco.')}${sgRiga([[sgH('x','R')]],'Tak','Un colpetto secco sul metallo, con la punta delle dita. Tiene il ritmo.')}${sgRiga([[sgH('D3','R')]],'Ding','La nota al centro, la più grave. La suona una mano o l\'altra.')}${sgRiga([[a,b]],'Una sopra l\'altra','Nello stesso momento, una per mano.')}${sgRiga([[b]],'Sbiadita','L\'hai già suonata.',.2,' p')}</div>
 <p class="sub sm sgn">Sul taiko la nota vuota vuol dire un'altra cosa: colpisci il bordo.</p>
 ${sgPassi()}
 <h2>Tutte le note</h2><p class="sub">Toccale per sentirle. Il numero è il posto nel cerchio: 1 è la nota più grave, ${P.length-1} la più acuta.</p>
 <div class="half sgp"><svg id="sgpan"></svg></div>
 <div class="strp scala" style="--n:${P.length}"><div class="trk">${P.map((q,i)=>`<button class="c ${segnoC(q)}" style="--i:${i}" data-act="sgn" data-n="${q.n}" data-h="${q.h}" aria-label="${q.n==='D3'?'Ding, ':''}${lab(q.n)}${num(q.n)?' '+num(q.n):''}, mano ${q.h==='L'?'sinistra':'destra'}">${segnoT(q)}</button>`).join('')}</div></div>
 <p class="sub sm sgn">In alto quelle della mano sinistra, in basso quelle della destra. Nei passaggi veloci può capitarti di incrociarle.</p>
 <h2>Sullo strumento</h2><div class="lama">${sgAnello('Il cerchio si stringe','Quando tocca la nota è il momento di suonarla. Il colore è quello della mano.','a')}${sgAnello('Resta accesa','In «Tocca a me» l\'app si ferma e aspetta che la suoni tu.','b')}</div>`},
t(){const riga=p=>{const T=p==='S';return `<span class="pic">${img(p,34)}</span>${[[T?'ten':'don','R'],[T?'te':'do','R'],[T?'ke':'ko','L'],['tsu','R'],['ku','L'],['ka','R']].map(([y,h])=>{const q=sgT(y,h,p);return `<button class="c ${segnoC(q)}" data-act="sgd" data-y="${y}" data-h="${h}" data-p="${p}" aria-label="${DR[p].n}, ${y}">${segnoT(q)}</button>`}).join('')}`};
 return `${sgMani([[sgT('don','L')],[sgT('ka','L')]],[[sgT('don')],[sgT('ka')]])}
 <h2>La forma dice come colpire</h2><div class="lama">${sgRiga([[sgT('don')]],'Piena','Al centro della pelle, forte. Si dice don; per lo shime, più acuto, ten.')}${sgRiga([[sgT('ka')]],'Vuota, solo il bordo','Sul bordo di legno: un colpo secco. Si dice ka.')}${sgRiga([[sgT('tsu')],[sgT('ku','L')]],'Piccola','Piano: la bacchetta sfiora la pelle. Si dice tsu ku.')}${sgRiga([[sgT('do')],[sgT('ko','L')]],'Due vicine','Colpi veloci, uno per mano. Si dice do ko; per lo shime te ke.',.16)}${sgRiga([[sgT('kon','L')],[sgT('ra','L')]],'Kon e ra','Don e ka fatti dalla sinistra, subito dopo un altro colpo.',.5)}${sgRiga([[sgT('don','L'),sgT('don')]],'Una sopra l\'altra','Nello stesso momento.')}${sgRiga([[sgT('don')]],'Sbiadita','L\'hai già suonata.',.2,' p')}</div>
 <p class="sub sm sgn">Sull'handpan la nota vuota vuol dire un'altra cosa: suonala piano.</p>
 ${sgPassi()}
 <h2>Tutti i colpi</h2><p class="sub">Toccali per sentirli. Quando suoni più tamburi, le note scorrono così: una riga per ognuno.</p>
 <div class="strp colpi"><div class="trk dr"><span></span><em>Centro</em><em class="d">Veloci</em><em class="d">Piano</em><em>Bordo</em>${[...'SONG'].map(riga).join('')}</div></div><p class="sub sm sgn">Dall'alto: shime, okedo, nagado e odaiko.</p>
 <h2>Sul tamburo</h2><div class="lama">${sgAnello('Il cerchio si stringe','Quando si chiude è il momento di colpire. Al centro è don, sul bordo è ka.','a')}</div>
 <h2>Quando l'app ti ascolta</h2><p class="sub">In «Tocca a me» ogni pallino è un tuo colpo. Nella zona chiara sei a tempo.</p>
 <div class="lbar sgl" style="--w:30px" aria-hidden="true"><i class="zone"></i><div class="ldt"><i style="left:31%"></i><i style="left:50%"></i><i class="no" style="left:66%"></i><i class="R" style="left:47%"></i><i class="R" style="left:78%"></i></div><i class="mid"></i></div><p class="ltre sub"><span>Presto</span><span>A tempo</span><span>Tardi</span></p>
 <p class="sub sm sgn">Pallino vuoto: hai colpito il centro invece del bordo, o il contrario.</p>`}};
// il segno che compare sullo strumento: un cerchio che si stringe, o una nota che resta accesa
function sgAnello(t,d,k){const h=SK==='t'?'R':'L',q=SK==='t'?sgT('don'):sgLati().filter(x=>x.h===h&&x.n!=='D3')[1];return `<button class="sr" data-act="sga" data-k="${k}" data-n="${q.n}" data-h="${h}"><svg class="sgo" viewBox="-60 -44 120 88" aria-hidden="true"><ellipse rx="${SK==='t'?26:23}" ry="26" class="cp"/><ellipse rx="${SK==='t'?26:23}" ry="26" class="lu" fill="url(#h${h})"${k==='b'?' style="opacity:.94"':''}/>${k==='a'?`<ellipse rx="${SK==='t'?26:23}" ry="26" class="an" stroke="${col(h)}"/>`:''}</svg><span><b>${t}</b><small>${d}</small></span></button>`}
R.segni=()=>{if(!SK)SK=S.area==='t'?'t':'h';SGS=[];return `<div class="w sgw">${top1('Note e segni')}${seg('sgk',[['h','Handpan'],['t','Taiko']],SK)}<div id="sgb">${SGP[SK]()}</div></div>`};
AFTER.segni=()=>{if(SK==='t')return void tamLoad('NSOG');const c=n=>view.querySelector(`.scala [data-n="${n}"]`);VP=new Pan($('sgpan'),{tap:n=>sgSalta(c(n))})};
tSegni=()=>{const t=S.area==='t';return `<button class="tile wide sgt" data-act="goto" data-n="segni"><span class="sgart" aria-hidden="true">${sgArt(t?[sgT('don'),sgT('ka','L'),sgT('do'),sgT('ko','L'),sgT('tsu'),sgT('ku','L')]:(p=>[p[1],p[2],sgH('x',p[1].h),{...p[4],v:.5},p[5],p[6]])(sgLati()))}</span><b>Note e segni</b><small>Che cosa vogliono dire colori, forme e ${t?'parole':'numeri'}</small></button>`};
Object.assign(ACT,{
 sgk:(d,e,b)=>{if(d.v===SK)return;SK=d.v;segSet(b);if(VP){PANS.delete(VP);VP=null}SGS=[];const x=$('sgb');x.innerHTML=SGP[SK]();AFTER.segni();if(!still())x.animate([{opacity:0,transform:`translate3d(${SK==='t'?26:-26}px,0,0)`},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'})},
 sgs:(d,e,b)=>{const[g,s]=SGS[d.k];sgSuona(g,s,b.querySelector('.trk').children)},
 sgn:(d,e,b)=>{sound(d.n);sgSalta(b);VP&&VP.hit(d.n,d.h)},
 sgd:(d,e,b)=>sgSuona([[sgT(d.y,d.h,d.p)]],0,[b]),
 sga:(d,e,b)=>{const a=b.querySelector('.an'),l=b.querySelector('.lu'),q=sgT('don'),T=still()||!a?0:750;audio();if(a&&T)a.animate([{transform:'scale(2)',opacity:.2},{transform:'scale(1)',opacity:1}],{duration:T,easing:'linear'});const f=()=>{sgSuona([[d.n==='N.D'?q:sgH(d.n,d.h)]],0,[]);if(a&&!still())l.animate([{opacity:.95},{opacity:0}],{duration:700,easing:'ease-out'});else if(!still())l.animate([{opacity:0},{opacity:.94}],{duration:500,delay:500,fill:'backwards'})};T?setTimeout(f,T):f()}});

// ---- Come si legge: le note scorrono come nel lettore e si fermano prima di ogni idea nuova
// scene: brano in due quarti (così le linee delle battute si vedono sempre), dove cominciano le frasi (f), quanto dura (w), quanti pixel vale un battito (x, se non è 64). passi: [scena, da, a, titolo, spiegazione, che cosa mettere in luce]
const LEZ={
h:()=>({z:[{L:{i:'es',b:4,k:1,q:76,s:[['Esempio','d e f g|A g f e|D d a d|[Dd]2 [cf]2|f f\' e e\'|D x a x|d.5 e.5 f.5 g.5 A2|[DA]2 [Dd]2']],f:'A'},f:[0,28],w:32}],
 p:[[0,0,4,'La riga bianca è adesso','Le note arrivano da destra. Quando una tocca la riga, suonala.','riga'],
 [0,4,8,'Il colore dice quale mano','Blu, in alto: la sinistra. Rosso, in basso: la destra.'],
 [0,8,12,'Il numero dice dove','È il posto nel cerchio, dalla nota più grave alla più acuta. Ding è quella al centro.','num'],
 [0,12,16,'Una sopra l\'altra: insieme','Le suoni nello stesso momento, una per mano.'],
 [0,16,20,'Piena o vuota','Piena: con la tua forza normale. Vuota, solo il bordo: piano, come un\'eco.'],
 [0,20,24,'Il tak','È il segno più trasparente: un colpetto secco sul metallo, con la punta delle dita.'],
 [0,24,28,'Lo spazio è tempo','Note vicine: svelte. Note lontane: aspetta, e lascia risuonare.'],
 [0,28,32,'Le linee','Quella dorata comincia una frase nuova, quella sottile una battuta.','linee'],
 [0,0,32,'Adesso tutto di fila','Guarda anche lo strumento: il cerchio si stringe e, quando tocca la nota, suoni.','']]}),
t:()=>({z:[{L:{i:'es',b:4,k:1,q:88,s:[['Esempio',weave({N:'D-D-D-D-|DDDDD-DD|D-K-DDK-|D-ddD-dd|DDDDD---|D-K-D---'},['N'],24,4)]],f:'A',dr:'N'},f:[0,20],w:24},
 {L:{i:'es',b:4,k:1,q:88,s:[['Insieme',weave({N:'D---D---|D---D---',S:'D-ddD-dd|D-ddD---'},['N','S'],8,4)]],f:'A',dr:'NS'},f:[0],w:8,x:86}],
 p:[[0,0,4,'La riga bianca è adesso','Le note arrivano da destra. Quando una tocca la riga, colpisci.','riga'],
 [0,4,8,'Il colore dice quale mano','Blu, in alto: la sinistra. Rosso, in basso: la destra.'],
 [0,8,12,'Piena o vuota','Piena: al centro della pelle, don. Vuota, solo il bordo: sul bordo di legno, ka.'],
 [0,12,16,'Grande o piccola','Grande: forte. Piccola: piano, la bacchetta sfiora la pelle.'],
 [0,16,20,'La parola è il suono','Dilla mentre suoni: do ko sono colpi veloci, don è un colpo largo.'],
 [0,20,24,'Le linee','Quella dorata comincia una frase nuova, quella sottile una battuta.','linee'],
 [0,0,24,'Adesso tutto di fila','Guarda anche il tamburo: quando il cerchio si chiude, colpisci.',''],
 [1,0,8,'Più tamburi','Ogni tamburo ha la sua riga, con la figura a sinistra. Il colore resta quello della mano.']]})};
let ES=null;const riposo=(a)=>a?a-.75:-1;
// uscendo si ferma tutto; i suoni dei tamburi restano solo nelle aree che li usano
function esVia(n){if(n!=='passi')ES=null;if(n!=='segni'&&n!=='passi'&&SK){if(SK==='t'&&(S.area==='h'||!S.area)&&!body.classList.contains('open'))tamFree();SK=''}}
R.passi=()=>`<div class="w passi">${top1('Come si legge')}<div class="dots" id="edots" aria-hidden="true"></div><div class="est"><svg id="epan"></svg></div><div class="strp scorre" id="estr"><div class="trk" id="etrk"></div><div class="lhs" id="elhs" aria-hidden="true"></div><div class="hdl"></div></div><div class="edi" id="edi" role="status"></div><div class="ebt"><button class="ib" data-act="esri" aria-label="Passo precedente">${ic('rw')}</button><button class="btn" data-act="esva" id="esva"></button></div></div>`;
AFTER.passi=a=>{const k=a&&a[0]||SK||'h';SK=k;ES={...LEZ[k](),k,i:0,sc:-1,pos:-1,va:0,q:[],nx:0,end:0};if(k==='t')tamLoad('NS');esPasso(0,1);onFrame=esFrame};
// mette in scena il brano d'esempio: note, linee e strumento
function esScena(n){const e=ES,z=e.z[n],L=z.L,D=!!L.dr;e.sc=n;e.L=L;e.r=L.q/60;e.x=z.x||64;e.ev=(D?dhands:hands)(expand(L).ev,L);const o=D?[...'SOGN'].filter(p=>L.dr.includes(p)):[],era=DL;DL={};if(o.length>1)o.forEach((p,i)=>DL[p]=i+1);
 let h='';for(let b=0;b<=z.w;b+=2)h+=`<i data-t="${b}"${z.f.includes(b)?' class="f"':''} style="left:${b*e.x-25}px"></i>`;e.ev.forEach((x,i)=>x.o.forEach(q=>h+=`<span class="c ${segnoC(q)}" data-i="${i}" style="left:${x.t*e.x}px">${segnoT(q)}</span>`));DL=era;
 $('estr').dataset.n=o.length>1?o.length:1;$('etrk').className='trk'+(D?' dr':'');$('etrk').innerHTML=h;$('elhs').innerHTML=o.length>1?o.map(p=>`<span>${img(p,34)}</span>`).join(''):'';
 if(VP)PANS.delete(VP);if(D){VP=new Drum($('epan'));VP.sticks=1;VP.draw(L.dr)}else VP=new Pan($('epan'))}
// i: passo da mostrare; subito: senza scivolare fin lì
function esPasso(i,subito){const e=ES,p=e.p[i],[sc,a,b,t,d,m]=p;e.va=0;e.q=[];e.i=i;e.end=0;if(sc!==e.sc){esScena(sc);e.pos=riposo(a);subito=1}e.a=a;e.b=b;e.to=riposo(a);if(subito||still())e.pos=e.to;VP.clear();
 $('edots').innerHTML=e.p.map((_,j)=>`<i class="${j<i?'ok':j===i?'now':''}"></i>`).join('');esDice(t,d);$('esva').innerHTML=i?'Avanti':ic('play')+'Comincia';$('estr').dataset.m=m||'';const tutto=m==='';
 $('etrk').querySelectorAll('.c').forEach(c=>{const x=e.ev[c.dataset.i].t;c.classList.remove('p');c.classList.toggle('sp',!tutto&&(x<a-1e-6||x>=b-1e-6))})}
function esDice(t,d){const x=$('edi');x.innerHTML=`<h2>${t}</h2><p>${d}</p>`;if(!still())x.animate([{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}
function esFine(){const e=ES;e.end=1;e.va=0;$('edots').innerHTML=e.p.map(()=>'<i class="ok"></i>').join('');esDice('Adesso sai leggerle',e.k==='t'?'Sono gli stessi segni in tutti i brani, gli esercizi e la stanza.':'Sono gli stessi segni in tutti i brani e gli esercizi.');$('esva').textContent='Fatto'}
function esVai(){const e=ES;$('esva').textContent='Avanti';audio();if(dz&&!playing)pienoVol();const via=()=>{if(ES!==e)return;e.pos=e.to;e.p0=e.pos;e.t0=ac.currentTime+.06;e.q=[];e.nx=lbo(e.ev,e.a);e.va=1},w=e.L.dr&&prime(e.L);w?w.then(via):via()}
function esFrame(T){const e=ES;if(!e||!$('etrk'))return;const dt=Math.min(.05,(T-(e.T||T))/1000);e.T=T;let nxt=null;
 if(e.va){const ora=ac.currentTime,u=e.p0+(ora-e.t0)*e.r,v=Math.max(e.p0,e.p0+(ora-(ac.outputLatency||0)-e.t0)*e.r);
  while(e.nx<e.ev.length&&e.ev[e.nx].t<e.b-1e-6&&e.ev[e.nx].t<=u+.14*e.r){const x=e.ev[e.nx++],t=Math.max(ora,e.t0+(x.t-e.p0)/e.r);x.o.forEach(q=>hit(q.n,t,q.v||1));e.q.push(x)}
  while(e.q.length&&e.q[0].t<=v){const x=e.q.shift();x.o.forEach(q=>VP.hit(key(q),q.h,(q.v||1)<=.5||/[dk]/.test(q.n[2]||''),q.y&&SAY(q)));$('etrk').querySelectorAll(`[data-i="${e.ev.indexOf(x)}"]`).forEach(c=>{c.classList.add('p');if(!still())c.animate([{transform:'scale(1.32)',opacity:1},{transform:'scale(1)',opacity:.34}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})})}
  e.pos=v;nxt={};const lead=.75*e.r;for(const x of e.ev)if(x.t>=Math.max(v,e.a)-1e-6&&x.t<Math.min(e.b,v+lead))for(const q of x.o)if(!nxt[key(q)])nxt[key(q)]=[(x.t-v)/lead,q.h];
  // finito il pezzo: la striscia scivola fino a dove comincia l'idea dopo
  const z=e.ev[lbo(e.ev,e.b)-1].t;if(!e.q.length&&e.nx>=lbo(e.ev,e.b)&&v>=z+.3*e.r){if(e.i<e.p.length-1){const p=e.p[e.i+1];esPasso(e.i+1,p[0]!==e.sc)}else esFine()}}
 else if(!e.end&&Math.abs(e.to-e.pos)>.002)e.pos+=(e.to-e.pos)*(1-Math.exp(-dt*(e.to<e.pos-6?5:7)));
 VP.nxt=nxt;$('etrk').style.transform=`translate3d(${($('estr').clientWidth*.25-e.pos*e.x).toFixed(1)}px,0,0)`}
Object.assign(ACT,{esva:()=>{const e=ES;if(!e)return;if(e.end)return back();if(e.va){if(e.i<e.p.length-1)esPasso(e.i+1);else esFine();return}esVai()},
 esri:()=>{const e=ES;if(!e)return;esPasso(e.va||e.end?e.i:Math.max(0,e.i-1))}});
