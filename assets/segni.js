'use strict';
// Note e segni: che cosa vogliono dire colori, forme e parole delle note che scorrono, per l'handpan, il taiko, il flauto e il gong.
// I segni sono quelli veri della striscia (segnoC e segnoT in engine.js): se cambiano nel lettore cambiano anche qui. «Come si legge» è un esempio che scorre, un'idea alla volta.
let SK='';// strumento mostrato: h handpan, t taiko, f flauto, g gong
const sgH=(n,h,v)=>({n,h,...(v&&{v})}),sgT=(y,h='R',p='N')=>({n:p+'.'+(/^[kr]a$/.test(y)?'K':/^(tsu|ku)$/.test(y)?'d':'D'),h,y});
// una nota dello shinobue (la lettera è quella dello spartito, spartito.js) o un colpo di gong
const sgF=(c,v)=>{const n='B.'+BLC[SEB[c]];return{n,h:latoV(n),y:notaV(n),...(v&&{v})}},sgG=v=>({n:'T.D',h:'R',y:'gong',...(v&&{v})});
const sgC=(q,x='')=>`<span class="c ${segnoC(q)}${x}">${segnoT(q)}</span>`;
// le note del cerchio con la mano che le suona: quella dalla loro parte
const sgLati=()=>{let h=layout()[0].side==='L'?'R':'L';return[sgH('D3',h),...layout().map(p=>sgH(p.id,h=p.side||other(h)))]};

// ---- toccare un segno lo fa suonare. SGS: che cosa suona ogni riga mostrata, [gruppi di note insieme, secondi tra un gruppo e l'altro]
let SGS=[];
const sgSalta=e=>{if(e&&!still())for(const c of e.classList.contains('c')?[e]:e.children)c.animate([{transform:'scale(1.32)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})};
function sgSuona(g,s,segni){audio();if(dz&&!playing)pienoVol();const via=()=>{const t=ac.currentTime+.02;g.forEach((a,i)=>{a.forEach(q=>hit(q.n,t+i*s,q.v||1,'',1,i===g.length-1?-Math.max(1,s):s));setTimeout(()=>sgSalta(segni[i]),20+i*s*1000)})},w=prime({dr:g.flat().filter(q=>q.y).map(q=>q.n[0]).join('')});w?w.then(via):via()}
const sgRiga=(g,t,d,s=.2,x='')=>{SGS.push([g,s]);return `<button class="sr" data-act="sgs" data-k="${SGS.length-1}"><span class="trk fs${g[0][0].y?' dr':''}${eF(g[0][0].n)?' fi'+(g.length>1?g.length:''):''}">${g.map(a=>`<span>${a.map(q=>sgC(q,x)).join('')}</span>`).join('')}</span><span><b>${t}</b><small>${d}</small></span></button>`};

// ---- la pagina
const sgMani=(l,r)=>`<h2>Il colore dice quale mano</h2><div class="lama">${sgRiga(l,'Blu: mano sinistra','Sta nella riga in alto.')}${sgRiga(r,'Rosso: mano destra','Sta nella riga in basso.')}</div>`;
const sgPassi=()=>`<button class="tile wide sgt" data-act="goto" data-n="passi" data-a="${SK}"><span class="sgart" aria-hidden="true">${SK==='t'?sgArt([sgT('don'),sgT('ka','L'),sgT('do'),sgT('ko','L'),sgT('tsu'),sgT('ku','L')]):SK==='f'?sgArt([...'gCaD'].map(c=>sgF(c))):sgArt(sgLati().slice(3,9))}</span><b>Come si legge</b><small>Un esempio che scorre, spiegato passo per passo</small></button>`;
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
 <h2>Sullo strumento</h2><div class="lama">${sgAnello(GUIDE[stileG()].t,`Quando ${GUIDE[stileG()].q} è il momento di suonarla. Il colore è quello della mano.`,'a')}${sgAnello('Resta accesa','In «Tocca a me» l\'app si ferma e aspetta che la suoni tu.','b')}</div>${sgVia()}`},
t(){const riga=p=>{const T=p==='S';return `<span class="pic">${img(p,34)}</span>${[[T?'ten':'don','R'],[T?'te':'do','R'],[T?'ke':'ko','L'],['tsu','R'],['ku','L'],['ka','R']].map(([y,h])=>{const q=sgT(y,h,p);return `<button class="c ${segnoC(q)}" data-act="sgd" data-y="${y}" data-h="${h}" data-p="${p}" aria-label="${DR[p].n}, ${y}">${segnoT(q)}</button>`}).join('')}`};
 return `${sgMani([[sgT('don','L')],[sgT('ka','L')]],[[sgT('don')],[sgT('ka')]])}
 <h2>La forma dice come colpire</h2><div class="lama">${sgRiga([[sgT('don')]],'Piena','Al centro della pelle, forte. Si dice don; per lo shime, più acuto, ten.')}${sgRiga([[sgT('ka')]],'Vuota, solo il bordo','Sul bordo di legno: un colpo secco. Si dice ka.')}${sgRiga([[sgT('tsu')],[sgT('ku','L')]],'Piccola','Piano: la bacchetta sfiora la pelle. Si dice tsu ku.')}${sgRiga([[sgT('do')],[sgT('ko','L')]],'Due vicine','Colpi veloci, uno per mano. Si dice do ko; per lo shime te ke.',.16)}${sgRiga([[sgT('kon','L')],[sgT('ra','L')]],'Kon e ra','Don e ka fatti dalla sinistra, subito dopo un altro colpo.',.5)}${sgRiga([[sgT('don','L'),sgT('don')]],'Una sopra l\'altra','Nello stesso momento.')}${sgRiga([[sgT('don')]],'Sbiadita','L\'hai già suonata.',.2,' p')}</div>
 <p class="sub sm sgn">Sull'handpan la nota vuota vuol dire un'altra cosa: suonala piano.</p>
 ${sgPassi()}
 <h2>Tutti i colpi</h2><p class="sub">Toccali per sentirli. Quando suoni più tamburi, le note scorrono così: una riga per ognuno.</p>
 <div class="strp colpi"><div class="trk dr"><span></span><em>Centro</em><em class="d">Veloci</em><em class="d">Piano</em><em>Bordo</em>${[...'SONG'].map(riga).join('')}</div></div><p class="sub sm sgn">Dall'alto: shime, okedo, nagado e odaiko.</p>
 <h2>Sul tamburo</h2><div class="lama">${sgAnello(GUIDE[stileG()].t,`Quando ${GUIDE[stileG()].q} è il momento di colpire. Al centro è don, sul bordo è ka.`,'a')}</div>${sgVia()}
 <h2>Quando l'app ti ascolta</h2><p class="sub">In «Tocca a me» ogni pallino è un tuo colpo. Nella zona chiara sei a tempo.</p>
 <div class="lbar sgl" style="--w:30px" aria-hidden="true"><i class="zone"></i><div class="ldt"><i style="left:31%"></i><i style="left:50%"></i><i class="no" style="left:66%"></i><i class="R" style="left:47%"></i><i class="R" style="left:78%"></i></div><i class="mid"></i></div><p class="ltre sub"><span>Presto</span><span>A tempo</span><span>Tardi</span></p>
 <p class="sub sm sgn">Pallino vuoto: hai colpito il centro invece del bordo, o il contrario.</p>`}};
Object.assign(SGP,{
f(){return `<h2>Il colore dice come soffiare</h2><div class="lama">${sgRiga([[sgF('g')]],'Rosso, in basso','Aria calda e larga, come per appannare un vetro.',1)}${sgRiga([[sgF('G')]],'Blu, in alto','Aria fredda e stretta, come per raffreddare la minestra.',1)}</div>
 <p class="sub sm sgn">Sull'handpan e sul taiko il colore dice quale mano. Qui le mani servono tutte e due, sempre.</p>
 <h2>Il numero dice le dita</h2><div class="lama">${sgRiga([[sgF('c')],[sgF('d')],[sgF('e')]],'Da 1 a 7','Con l\'1 è aperto solo l\'ultimo foro. A ogni numero se ne apre un altro, verso la bocca.',.5)}${sgRiga([[sgF('g')],[sgF('G')]],'Il punto','Sotto il numero: nota bassa. Senza punto: stesse dita, un\'ottava sopra.',.8)}${sgRiga([[sgF('X')]],'Il punto sopra','Le note più acute: un filo d\'aria, labbra più tese.',1)}${sgRiga([[sgF('b')]],'Mezzo cerchio','Quel foro si chiude a metà, e la nota scende di mezzo tono.',1)}</div>
 <h2>La lunghezza dice quanto</h2><div class="lama">${sgRiga([[sgF('a')]],'Tieni la nota','Finché il segno passa sotto la riga bianca. Dove finisce c\'è tempo per respirare.',1.6)}${sgRiga([[sgF('a')],[sgF('a')]],'Due uguali, attaccate','Non staccarle con la lingua: batti un dito su un foro libero, senza fermare il soffio.',.5)}${sgRiga([[sgF('a')]],'Sbiadita','L\'hai già suonata.',1,' p')}</div>
 ${sgPassi()}
 <h2>Tutte le note</h2><p class="sub">Nella stessa colonna le dita sono le stesse, cambia il soffio. I dischi dorati sono le dita.</p>
 <div class="half sgp"><svg id="sgpan"></svg></div>
 <p class="sub sm sgn">I numeri sono quelli del tuo flauto: ${mioFue('n')}. <button class="lnk" data-act="goto" data-n="miofue">Cambialo</button></p>
 <h2>Lo shakuhachi</h2><p class="sub">Stessi colori. Al posto del numero c'è il nome della nota, e in piccolo il suo posto, da 1 a 12.</p>`},
g(){return `<h2>La forma dice quanto forte</h2><div class="lama">${sgRiga([[sgG()]],'Piena','Forte: sposta il peso, non solo il braccio. Colpisci poco sotto il centro.',.5)}${sgRiga([[sgG(.5)]],'Vuota, solo il bordo','Piano: appoggia il battente e lascialo tornare indietro da solo.',.5)}${sgRiga([[sgG()]],'Sbiadita','L\'hai già suonata.',.2,' p')}</div>
 <h2>Lo spazio dice quanto aspettare</h2><p class="sub">Il gong suona pochissimo, e ogni colpo dura fino a quello dopo. Non fermarlo con la mano: deve spegnersi da solo.</p>
 <h2>Provalo</h2><p class="sub">Al centro forte, sul bordo piano.</p><div class="half sgp"><svg id="sgpan"></svg></div>
 <h2>Le campane</h2><p class="sub">Nella parte Campane il gong ha accanto quattro campane rin. Sul segno c'è il nome della nota; anche lì, vuota vuol dire piano.</p>`}});
// il segno che compare sullo strumento: un cerchio che si stringe, o una nota che resta accesa
function sgAnello(t,d,k){const h=SK==='t'?'R':'L',q=SK==='t'?sgT('don'):sgLati().filter(x=>x.h===h&&x.n!=='D3')[1];return `<button class="sr" data-act="sga" data-k="${k}" data-n="${q.n}" data-h="${h}">${k==='a'?'<svg class="sgo sgv" aria-hidden="true"></svg>':`<svg class="sgo" viewBox="-60 -44 120 88" aria-hidden="true"><ellipse rx="${SK==='t'?26:23}" ry="26" class="cp"/><ellipse rx="${SK==='t'?26:23}" ry="26" class="lu" fill="url(#h${h})" style="opacity:.94"/></svg>`}<span><b>${t}</b><small>${d}</small></span></button>`}
// l'animazione è quella scelta nelle impostazioni, e da qui si cambia
let SGC=null;const sgCampo=()=>{SGC=null;const s=view.querySelector('.sgv');if(s){SGC=new Campione(s,stileG(),{pelle:SK==='t'});SGC.posa(SK==='t'?'R':'L')}},sgVia=()=>`<p class="sub sm sgn">Puoi vederlo anche in altri modi. <button class="lnk" data-act="goto" data-n="aspetto">Scegli l'animazione</button></p>`,fraseG=(a,z)=>`${a}: ${GUIDE[stileG()].t[0].toLowerCase()+GUIDE[stileG()].t.slice(1)} e, quando ${GUIDE[stileG()].q}, ${z}.`;
R.segni=()=>{if(!SK)SK=S.area==='t'?'t':'h';SGS=[];return `<div class="w sgw">${top1('Note e segni')}${seg('sgk',[['h','Handpan'],['t','Taiko'],['f','Flauto'],['g','Gong']],SK)}<div id="sgb">${SGP[SK]()}</div></div>`};
AFTER.segni=()=>{sgCampo();if(SK==='t')return void tamLoad('NSOG');if(SK==='f'||SK==='g'){tamLoad(SK==='f'?'B':'T');VP=disegna($('sgpan'),SK==='f'?'B':'T',{});return}const c=n=>view.querySelector(`.scala [data-n="${n}"]`);VP=new Pan($('sgpan'),{tap:n=>sgSalta(c(n))})};
tSegni=()=>{const t=S.area==='t';return `<button class="tile wide sgt" data-act="goto" data-n="segni"><span class="sgart" aria-hidden="true">${sgArt(t?[sgT('don'),sgT('ka','L'),sgT('do'),sgT('ko','L'),sgT('tsu'),sgT('ku','L')]:(p=>[p[1],p[2],sgH('x',p[1].h),{...p[4],v:.5},p[5],p[6]])(sgLati()))}</span><b>Note e segni</b><small>Che cosa vogliono dire colori, forme e ${t?'parole':'numeri'}</small></button>`};
Object.assign(ACT,{
 sgk:(d,e,b)=>{if(d.v===SK)return;const era='htfg'.indexOf(SK),ora='htfg'.indexOf(d.v);SK=d.v;segSet(b);if(VP){if(VP.chiudi)VP.chiudi();else PANS.delete(VP);VP=null}SGS=[];const x=$('sgb');x.innerHTML=SGP[SK]();AFTER.segni();if(!still())x.animate([{opacity:0,transform:`translate3d(${ora>era?26:-26}px,0,0)`},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'})},
 sgs:(d,e,b)=>{const[g,s]=SGS[d.k];sgSuona(g,s,b.querySelector('.trk').children)},
 sgn:(d,e,b)=>{sound(d.n);sgSalta(b);VP&&VP.hit(d.n,d.h)},
 sgd:(d,e,b)=>sgSuona([[sgT(d.y,d.h,d.p)]],0,[b]),
 sga:(d,e,b)=>{const l=b.querySelector('.lu'),suona=()=>sgSuona([[d.n==='N.D'?sgT('don'):sgH(d.n,d.h)]],0,[]);audio();if(!l&&SGC){if(!SGC.corsa||SGC.corsa.via)SGC.una(d.h,suona);return}suona();if(l&&!still())l.animate([{opacity:0},{opacity:.94}],{duration:500,delay:500,fill:'backwards'})}});

// ---- Come si legge: le note scorrono come nel lettore e si fermano prima di ogni idea nuova
// dr: 'B' è lo shinobue. Le lettere delle note sono quelle dell'app: vedi vento.js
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
 [0,0,32,'Adesso tutto di fila',fraseG('Guarda anche lo strumento','suoni'),'']]}),
t:()=>({z:[{L:{i:'es',b:4,k:1,q:88,s:[['Esempio',weave({N:'D-D-D-D-|DDDDD-DD|D-K-DDK-|D-ddD-dd|DDDDD---|D-K-D---'},['N'],24,4)]],f:'A',dr:'N'},f:[0,20],w:24},
 {L:{i:'es',b:4,k:1,q:88,s:[['Insieme',weave({N:'D---D---|D---D---',S:'D-ddD-dd|D-ddD---'},['N','S'],8,4)]],f:'A',dr:'NS'},f:[0],w:8,x:86}],
 p:[[0,0,4,'La riga bianca è adesso','Le note arrivano da destra. Quando una tocca la riga, colpisci.','riga'],
 [0,4,8,'Il colore dice quale mano','Blu, in alto: la sinistra. Rosso, in basso: la destra.'],
 [0,8,12,'Piena o vuota','Piena: al centro della pelle, don. Vuota, solo il bordo: sul bordo di legno, ka.'],
 [0,12,16,'Grande o piccola','Grande: forte. Piccola: piano, la bacchetta sfiora la pelle.'],
 [0,16,20,'La parola è il suono','Dilla mentre suoni: do ko sono colpi veloci, don è un colpo largo.'],
 [0,20,24,'Le linee','Quella dorata comincia una frase nuova, quella sottile una battuta.','linee'],
 [0,0,24,'Adesso tutto di fila',fraseG('Guarda anche il tamburo','colpisci'),''],
 [1,0,8,'Più tamburi','Ogni tamburo ha la sua riga, con la figura a sinistra. Il colore resta quello della mano.']]}),
f:()=>({z:[{L:{i:'es',b:4,k:1,q:66,s:[['Esempio','й2 к1.5 r.5|и й к1.5 r.5|й2 р1.5 r.5|к1.5 r.5 й1.5 r.5|к к к1.5 r.5|к л1.5 к1 r.5|н м к й|ж3.5 r.5']],f:'A',dr:'B'},f:[0,24],w:32,x:70}],
 p:[[0,0,4,'La riga bianca è adesso','Quando il segno arriva alla riga, soffia. Tieni la nota finché il segno ci passa sotto.','riga'],
 [0,4,8,'Il numero dice le dita','Guarda i dischi dorati sul flauto: sono i fori da chiudere.'],
 [0,8,12,'Rosso o blu: l\'aria','Stesse dita. Rosso: aria calda e larga. Blu: aria fredda e stretta, e la nota sale di un\'ottava.'],
 [0,12,16,'Il vuoto è un respiro','Dove non c\'è niente, prendi fiato.'],
 [0,16,20,'Due uguali, attaccate','Il soffio non si ferma: batti un dito su un foro, e la nota si divide.'],
 [0,20,24,'Il mezzo cerchio','Quel foro va chiuso a metà.'],
 [0,24,32,'Le linee','Quella dorata comincia una frase nuova, quella sottile una battuta.','linee'],
 [0,0,32,'Adesso tutto di fila','Il cerchio sull\'imboccatura si allarga e si stringe: è la forma dell\'aria.','']]})};
let ES=null;const riposo=(a)=>a?a-.75:-1;
// uscendo si ferma tutto; i suoni dei tamburi restano solo nelle aree che li usano
function esVia(n){if(n!=='passi'){if(ES)taci();ES=null}if(n!=='segni'&&n!=='passi'&&SK){if(SK==='t'&&(S.area==='h'||!S.area)&&!body.classList.contains('open'))tamFree();SK=''}}
R.passi=()=>`<div class="w passi">${top1('Come si legge')}<div class="dots" id="edots" aria-hidden="true"></div><div class="est"><svg id="epan"></svg></div><div class="strp scorre" id="estr"><div class="trk" id="etrk"></div><div class="lhs" id="elhs" aria-hidden="true"></div><div class="hdl"></div></div><div class="edi" id="edi" role="status"></div><div class="ebt"><button class="ib" data-act="esri" aria-label="Passo precedente">${ic('rw')}</button><button class="btn" data-act="esva" id="esva"></button></div></div>`;
AFTER.passi=a=>{const k=a&&a[0]||SK||'h';SK=k;ES={...LEZ[k](),k,i:0,sc:-1,pos:-1,va:0,q:[],nx:0,end:0};if(k==='t'||k==='f')tamLoad(k==='t'?'NS':'B');esPasso(0,1);onFrame=esFrame};
// mette in scena il brano d'esempio: note, linee e strumento
function esScena(n){const e=ES,z=e.z[n],L=z.L,D=!!L.dr;e.sc=n;e.L=L;e.r=L.q/60;e.x=z.x||64;e.ev=hands(expand(L).ev,L);const V=soloV(L.dr);const o=D?[...'SOGN'].filter(p=>L.dr.includes(p)):[],era=DL;DL={};if(o.length>1)o.forEach((p,i)=>DL[p]=i+1);
 let h='';for(let b=0;b<=z.w;b+=2)h+=`<i data-t="${b}"${z.f.includes(b)?' class="f"':''} style="left:${b*e.x-25}px"></i>`;e.ev.forEach((x,i)=>x.o.forEach(q=>h+=`<span class="c ${segnoC(q)}" data-i="${i}" style="left:${x.t*e.x}px${eF(q.n)?`;width:${Math.max(40,x.d*e.x-5).toFixed(0)}px`:''}">${segnoT(q)}</span>`));DL=era;
 $('estr').dataset.n=o.length>1?o.length:1;$('etrk').className='trk'+(D?' dr':'');$('etrk').innerHTML=h;$('elhs').innerHTML=o.length>1?o.map(p=>`<span>${img(p,34)}</span>`).join(''):'';
 if(VP){if(VP.chiudi)VP.chiudi();else PANS.delete(VP)}if(V)VP=disegna($('epan'),L.dr,{riempi:1,usa:[...new Set(e.ev.map(x=>key(x.o[0])))]});else if(D){VP=new Drum($('epan'));VP.sticks=1;VP.draw(L.dr)}else VP=new Pan($('epan'))}
// i: passo da mostrare; subito: senza scivolare fin lì
function esPasso(i,subito){const e=ES,p=e.p[i],[sc,a,b,t,d,m]=p;e.va=0;e.q=[];e.i=i;e.end=0;if(sc!==e.sc){esScena(sc);e.pos=riposo(a);subito=1}e.a=a;e.b=b;e.to=riposo(a);if(subito||still())e.pos=e.to;VP.clear();
 $('edots').innerHTML=e.p.map((_,j)=>`<i class="${j<i?'ok':j===i?'now':''}"></i>`).join('');esDice(t,d);$('esva').innerHTML=i?'Avanti':ic('play')+'Comincia';$('estr').dataset.m=m||'';const tutto=m==='';
 $('etrk').querySelectorAll('.c').forEach(c=>{const x=e.ev[c.dataset.i].t;c.classList.remove('p');c.classList.toggle('sp',!tutto&&(x<a-1e-6||x>=b-1e-6))})}
function esDice(t,d){const x=$('edi');x.innerHTML=`<h2>${t}</h2><p>${d}</p>`;if(!still())x.animate([{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}
function esFine(){const e=ES;e.end=1;e.va=0;$('edots').innerHTML=e.p.map(()=>'<i class="ok"></i>').join('');esDice('Adesso sai leggerle',e.k!=='h'?'Sono gli stessi segni in tutti i brani, gli esercizi e la stanza.':'Sono gli stessi segni in tutti i brani e gli esercizi.');$('esva').textContent='Fatto'}
function esVai(){const e=ES;$('esva').textContent='Avanti';audio();if(dz&&!playing)pienoVol();const via=()=>{if(ES!==e)return;e.pos=e.to;e.p0=e.pos;e.t0=ac.currentTime+.06;e.q=[];e.nx=lbo(e.ev,e.a);e.va=1},w=e.L.dr&&prime(e.L);w?w.then(via):via()}
function esFrame(T){const e=ES;if(!e||!$('etrk'))return;const dt=Math.min(.05,(T-(e.T||T))/1000);e.T=T;let nxt=null;
 if(e.va){const ora=ac.currentTime,u=e.p0+(ora-e.t0)*e.r,v=Math.max(e.p0,e.p0+(ora-(ac.outputLatency||0)-e.t0)*e.r);
  while(e.nx<e.ev.length&&e.ev[e.nx].t<e.b-1e-6&&e.ev[e.nx].t<=u+.14*e.r){const x=e.ev[e.nx++],t=Math.max(ora,e.t0+(x.t-e.p0)/e.r);x.o.forEach(q=>hit(q.n,t,q.v||1,'',1,x.d/e.r*(x.fr?-1:1)));e.q.push(x)}
  while(e.q.length&&e.q[0].t<=v){const x=e.q.shift();x.o.forEach(q=>VP.hit(key(q),q.h,(q.v||1)<=.5||/[dk]/.test(q.n[2]||''),q.y&&SAY(q),x.d/e.r));$('etrk').querySelectorAll(`[data-i="${e.ev.indexOf(x)}"]`).forEach(c=>{c.classList.add('p');if(!still())c.animate([{transform:'scale(1.32)',opacity:1},{transform:'scale(1)',opacity:.34}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})})}
  e.pos=v;nxt={};const lead=.75*e.r;for(const x of e.ev)if(x.t>=Math.max(v,e.a)-1e-6&&x.t<Math.min(e.b,v+lead))for(const q of x.o)if(!nxt[key(q)])nxt[key(q)]=[(x.t-v)/lead,q.h];
  // finito il pezzo: la striscia scivola fino a dove comincia l'idea dopo
  const z=e.ev[lbo(e.ev,e.b)-1].t;if(!e.q.length&&e.nx>=lbo(e.ev,e.b)&&v>=z+.3*e.r){if(e.i<e.p.length-1){const p=e.p[e.i+1];esPasso(e.i+1,p[0]!==e.sc)}else esFine()}}
 else if(!e.end&&Math.abs(e.to-e.pos)>.002)e.pos+=(e.to-e.pos)*(1-Math.exp(-dt*(e.to<e.pos-6?5:7)));
 VP.nxt=nxt;$('etrk').style.transform=`translate3d(${($('estr').clientWidth*.25-e.pos*e.x).toFixed(1)}px,0,0)`}
Object.assign(ACT,{esva:()=>{const e=ES;if(!e)return;if(e.end)return back();if(e.va){if(e.i<e.p.length-1)esPasso(e.i+1);else esFine();return}esVai()},
 esri:()=>{const e=ES;if(!e)return;esPasso(e.va||e.end?e.i:Math.max(0,e.i-1))}});
