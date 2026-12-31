'use strict';
// La stanza: più telefoni, un host. Senza account: i messaggi passano da server MQTT pubblici, mandati su tutti: se uno manca si continua con gli altri.
// Il terzo usa la porta 443, quella dei siti web, per le reti che bloccano le altre. L'host tiene lo stato vero; gli altri mandano solo richieste.
// Per partire insieme non si manda un "via" ma un orario: ogni telefono conosce la differenza tra il proprio orologio e quello dell'host.
const SRV=()=>(read('hp-broker',null)||'wss://broker.hivemq.com:8884/mqtt,wss://broker.emqx.io:8084/mqtt,wss://mqtt.eclipseprojects.io/mqtt').split(',');
const ENC=new TextEncoder,DEC=new TextDecoder,uid=()=>{let u=read('hp-uid','');if(!u){u=Math.random().toString(36).slice(2,10);put('hp-uid',u)}return u},rid=()=>Math.random().toString(36).slice(2,10);
const clock=()=>performance.timeOrigin+performance.now();

class Filo{// una connessione MQTT 3.1.1, solo ciò che serve
 constructor(url,on){this.url=url;this.on=on;this.subs=new Set;this.up=false;this.dead=false;this.wait=600;this.buf=new Uint8Array(0);this.open()}
 str(s){const b=ENC.encode(s);return[b.length>>8,b.length&255,...b]}
 raw(h,b){let n=b.length;const l=[];do{let d=n%128;n=n/128|0;if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);if(this.ws&&this.ws.readyState===1){this.ws.send(o);this.tx=clock();return true}return false}
 open(){if(this.dead)return;clearTimeout(this.re);let w;try{w=new WebSocket(this.url,['mqtt'])}catch{return this.fall()}this.ws=w;w.binaryType='arraybuffer';this.buf=new Uint8Array(0);this.to=setTimeout(()=>{if(!this.up&&this.ws===w)w.close()},7000);
  w.onopen=()=>this.raw(0x10,[...this.str('MQTT'),4,2,0,60,...this.str('hp'+rid()+rid())]);w.onmessage=e=>{if(this.ws===w)this.rx(new Uint8Array(e.data))};w.onclose=()=>{if(this.ws===w)this.fall()};w.onerror=()=>{}}
 fall(){clearTimeout(this.to);clearInterval(this.pg);const was=this.up;this.up=false;this.ws=null;if(was)this.on('down');if(this.dead)return;this.re=setTimeout(()=>this.open(),this.wait);this.wait=Math.min(8000,this.wait*1.8)}
 wake(){if(this.dead)return;this.wait=600;if(!this.ws)this.open();else if(this.up&&clock()-this.seen>1500){const s=clock(),w=this.ws;this.raw(0xC0,[]);setTimeout(()=>{if(this.ws===w&&this.seen<s)w.close()},2500)}}
 rx(c){this.seen=clock();const b=new Uint8Array(this.buf.length+c.length);b.set(this.buf);b.set(c,this.buf.length);let p=0;while(b.length-p>=2){let m=1,n=0,i=p+1,d,ok=true;do{if(i>=b.length){ok=false;break}d=b[i++];n+=(d&127)*m;m*=128}while(d&128);if(!ok||b.length<i+n)break;this.pkt(b[p],b.subarray(i,i+n));p=i+n}this.buf=b.slice(p)}
 pkt(h,b){const t=h>>4;if(t===2){if(b[1]!==0)return this.ws.close();clearTimeout(this.to);this.up=true;this.wait=600;this.pg=setInterval(()=>{if(clock()-this.seen>28000)return this.ws&&this.ws.close();if(clock()-this.tx>9000||clock()-this.seen>9000)this.raw(0xC0,[])},3000);for(const s of this.subs)this.s1(s);this.on('up')}
  else if(t===3){const q=(h>>1)&3,n=b[0]<<8|b[1],tp=DEC.decode(b.subarray(2,2+n));this.on('msg',tp,DEC.decode(b.subarray(2+n+(q?2:0))),h&1)}}
 s1(t){this.raw(0x82,[0,1+(Math.random()*6e4|0)%250,...this.str(t),0])}
 sub(t){this.subs.add(t);if(this.up)this.s1(t)}
 pub(t,s,keep){return this.up&&this.raw(0x30|(keep?1:0),new Uint8Array([...this.str(t),...ENC.encode(s)]))}
 close(){this.dead=true;clearTimeout(this.re);clearInterval(this.pg);if(this.ws){try{this.raw(0xE0,[]);this.ws.close()}catch{}}}}

class Rete{// i server insieme; ogni messaggio ha un'impronta e si legge una volta sola
 constructor(on){this.ids=[];this.on=on;this.f=SRV().map(u=>new Filo(u,(k,t,s,r)=>{if(k!=='msg')return on(k);if(!s)return;let m;try{m=JSON.parse(s)}catch{return}if(!m||typeof m!=='object')return;if(m.m){if(this.ids.includes(m.m))return;this.ids.push(m.m);if(this.ids.length>300)this.ids.splice(0,100)}on('msg',t,m,r)}))}
 get up(){return this.f.some(x=>x.up)}
 sub(t){this.f.forEach(x=>x.sub(t))}
 pub(t,o,keep){const s=o?JSON.stringify({...o,m:rid()}):'';return this.f.map(x=>x.pub(t,s,keep)).some(Boolean)}
 wake(){this.f.forEach(x=>x.wake())}
 close(){this.f.forEach(x=>x.close())}}

// i finali che conosce questa versione: 1 dalla 3.4, 2 dalla 3.9.3 (i ritmi composti nell'app non rallentano). Nella stanza vale il numero più basso tra tutti i telefoni
const FIN_V=2,BASE='handpan-app/stanza/1/',ONE='HBFCTG';// handpan, flauti, campane, gong e odaiko sono uno solo; gli altri tamburi si possono suonare anche in due o tre
const rphC={};// le frasi della stanza, uguali per tutti: nascono dalla parte principale e cadono sempre a inizio battuta
function rph(base){if(rphC[base])return rphC[base];const p=virt(base+':'+partsOf(base)[0]);if(!p)return[];const n=p.mb?secs(p)*p.q/60:Math.ceil(secs(p)*p.q/60/p.b-1e-6)*p.b,c=[...new Set([0,...(p.zb?p.zb.map(z=>z[0]):phrases(p).o.map(f=>Math.round(f.k/p.b)*p.b))])].filter(x=>x<n).sort((a,b)=>a-b);// in gruppo servono tratti più lunghi: almeno 9 secondi, al massimo sedici in tutto
 const min=Math.max(9*p.q/60,n/16);for(let i=1;i<c.length;)if(c[i]-c[i-1]<min-1e-6)c.splice(i,1);else i++;if(c.length>1&&n-c[c.length-1]<min*.6)c.pop();return rphC[base]=c.map((a,i)=>[a,i<c.length-1?c[i+1]:n])}
const partsOf=base=>{const[a,k]=base.split(':');if(a==='z'){const x=insOf(k);return x?[...(x[3]?[]:['H']),...sortP(x[1])]:[]}const t=tkOf(k);return t?[...t.p]:[]};
// le parti che si possono scegliere in una stanza. Un host con la versione 3.9 o prima non conosce shinobue e gong (pv manca): lì non si offrono
const partiRm=r=>{const p=partsOf((r.host?r.S:r.st).song);return r.host||r.st.pv>=2?p:p.filter(x=>!'BT'.includes(x))};
const baseN=base=>{const[a,k]=base.split(':');return a==='z'?(songOf(k)||{}).n||'':(tkOf(k)||{}).n||''};
const okBase=b=>typeof b==='string'&&/^[kz]:\w+$/.test(b)&&partsOf(b).length>1;

let RM=null;
class Stanza{
 constructor(o){Object.assign(this,{host:!!o.host,code:o.code||'',name:String(o.name||'').slice(0,16),me:uid(),st:null,off:0,rtt:1e9,ok:!!o.host,seen:0,play:false,part:'',ps:{},rev:0,id:rid(),try:[]});
  this.r=new Rete((k,t,m,ret)=>k==='msg'?this.msg(t.split('/').pop(),t.split('/').slice(-2)[0],m,ret):this.link(k));if(this.host)this.make(o.song);else{this.sub();this.t0=clock()}
  this.iv=setInterval(()=>this.beat(),1000)}
 tp(k){return BASE+this.code+'/'+k}
 sub(){['s','a','c'].forEach(k=>this.r.sub(this.tp(k)))}
 now(){return clock()+this.off}// l'ora dell'host
 // ---- host
 make(song){this.S={song,sp:100,k:0,loop:0,st:'lobby',at:0,pos:0,free:S.rf};this.pick()}
 pick(){this.code='';const c=String(1000+Math.random()*9000|0);this.cand=c;this.busy=false;if(this.gone)return;this.r.sub(BASE+c+'/s');clearTimeout(this.pt);this.pt=setTimeout(()=>{if(!this.r.up||this.busy)return this.pick();this.code=c;this.sub();this.send();UI.room&&UI.room()},this.r.up?900:1800)}
 send(){if(!this.host||!this.code)return;this.rev++;const p=[[this.me,this.name,this.part,...(this.tv?[1]:[])],...Object.entries(this.ps).map(([u,x])=>[u,x.n,x.p,...(x.tv?[1]:[])])];/* il quarto posto dice chi fa da schermo */const x=datiI(this.S.song.slice(2));/* un brano composto qui viaggia con la stanza */this.st={v:1,pv:2,id:this.id,h:this.me,hn:this.name,t:Math.round(clock()),rev:this.rev,p,...this.S,...(x&&{x:perRete(x)})};this.r.pub(this.tp('s'),this.st,1);this.last=clock()}
 set(o){Object.assign(this.S,o);this.send();this.apply()}
 // fa partire tutti dalla frase k: prima l'orario, poi i battiti di attesa
 go(k=this.S.k){const L=virt(this.S.song+':'+this.part),f=rph(this.S.song);k=Math.max(0,Math.min(f.length-1,k));this.set({k,st:'run',pos:f[k][0],at:Math.round(clock()+1500+(L?Math.max(0,contaL(L,f[k][0])-unaB(L))/L.q*6e6/this.S.sp:0)),fi:Math.min(FIN_V,...Object.values(this.ps).map(x=>x.f||0))})}
 halt(){this.set({st:'pause',k:this.kNow()})}
 kNow(){const f=rph(this.S.song);const p=playing?Math.max(from,now()):pos;let k=0;while(k<f.length-1&&f[k+1][0]<=p+1e-6)k++;return k}
 // ---- tutti
 taken(p){return!!this.st&&this.st.p.some(x=>x[2]===p)}
 who(p){return !this.st&&this.host?this.part===p?[[this.me,this.name,p]]:[]:this.st?this.st.p.filter(x=>x[2]===p):[]}
 free(p){const w=this.who(p).filter(x=>x[0]!==this.me);return!w.length||!ONE.includes(p)&&w.length<4}
 take(p){if(this.host){if(p&&!this.free(p))return;this.part=p;this.send();this.apply();UI.room&&UI.room();return}this.part=p;this.r.pub(this.tp('a'),{u:this.me,n:this.name,p,k:'p',f:FIN_V,tv:this.tv?1:0});UI.room&&UI.room()}
 msg(k,code,m,ret){if(this.gone)return;
  if(this.host&&!this.code){if(k==='s'&&code===this.cand&&m.st&&m.st!=='end'&&Math.abs(clock()-m.t)<36e5*3&&m.id!==this.id)this.busy=true;return}
  if(code!==this.code)return;
  if(k==='s'&&!this.host){if(m.st==='end'&&this.st&&m.id===this.st.id){this.bye='La stanza è stata chiusa';return UI.room&&UI.room()}if(!Array.isArray(m.p)||!/^[kz]:\w+$/.test(m.song)||typeof m.id!=='string')return;/* un brano che questo telefono non ha ancora: la pagina chiede di aggiornare */if(ret&&m.st!=='end'&&Date.now()-m.t>36e5*3)return;if(this.st&&m.id===this.st.id&&m.rev<=this.st.rev)return;if(m.x)accogliI(m.song,m.x);
   m.p=m.p.filter(x=>Array.isArray(x)&&typeof x[0]==='string').slice(0,24).map(x=>[x[0],String(x[1]||'').slice(0,16),/^[HBFCTNSOGQ]$/.test(x[2])?x[2]:'',x[3]===1?1:0]);m.hn=String(m.hn||'').slice(0,16);m.sp=Math.max(30,Math.min(120,+m.sp||100));m.k=Math.max(0,m.k|0);m.at=+m.at||0;m.pos=+m.pos||0;
   const first=!this.st||this.st.id!==m.id;this.st=m;this.S=m;this.seen=clock();const mine=m.p.find(x=>x[0]===this.me);if(mine)this.part=mine[2];if(first){this.rtt=1e9;this.pinged=0;this.join()}if(this.ok)this.apply();UI.room&&UI.room();return}
  if(k==='a'&&this.host&&typeof m.u==='string'&&m.u!==this.me&&m.u.length<20){if(m.k==='x'){if(this.ps[m.u]){delete this.ps[m.u];this.send();UI.room&&UI.room()}return}
   if(!this.ps[m.u]&&Object.keys(this.ps).length>14)return;const x=this.ps[m.u]||(this.ps[m.u]={n:'',p:''}),was=x.n+x.p+!!x.tv,had=!!x.t;x.tv=m.tv===1;x.t=clock();x.f=Math.max(0,Math.min(FIN_V,m.f|0));/* quali finali conosce */x.n=String(m.n||'').slice(0,16)||'Senza nome';let p=/^[HBFCTNSOGQ]$/.test(m.p)&&partsOf(this.S.song).includes(m.p)?m.p:'';if(p&&p!==x.p&&ONE.includes(p)&&(this.part===p||Object.entries(this.ps).some(([u,y])=>u!==m.u&&y.p===p)))p=x.p;x.p=p;if(!had||was!==x.n+x.p+x.tv||m.k==='j'||m.p!==p){this.send();UI.room&&UI.room()}return}
  if(k==='c'){if(this.host&&m.q==='p')return void this.r.pub(this.tp('c'),{q:'r',u:m.u,a:m.a,b:clock()});
   if(!this.host&&m.q==='r'&&m.u===this.me){const t=clock(),r=t-m.a;if(!(r>=0&&r<4000))return;this.try.push([r,m.b-(m.a+t)/2]);if(this.try.length>24)this.try.shift();const s=[...this.try].sort((a,b)=>a[0]-b[0]),n=Math.max(1,Math.ceil(s.length/4));this.rtt=s[0][0];const old=this.off;this.off=s.slice(0,n).reduce((a,x)=>a+x[1],0)/n;const was=this.ok;this.ok=this.try.length>=5;if(this.ok&&(!was||Math.abs(this.off-old)>12))this.apply();if(!was&&this.ok)UI.room&&UI.room()}}}
 join(){this.r.pub(this.tp('a'),{u:this.me,n:this.name,p:this.part,k:'j',f:FIN_V,tv:this.tv?1:0});for(let i=0;i<9;i++)setTimeout(()=>this.ping(),i*160)}
 ping(){if(!this.host&&this.st)this.r.pub(this.tp('c'),{q:'p',u:this.me,a:clock()})}
 link(k){if(this.gone)return;if(k==='up'&&!this.host&&this.st){this.join()}if(k==='up'&&this.host&&this.code)this.send();UI.room&&UI.room()}
 beat(){const t=clock();this.n=(this.n||0)+1;if(this.host){if(!this.code)return;let d=0;for(const u in this.ps)if(t-this.ps[u].t>16000){delete this.ps[u];d=1}if(d||t-this.last>4000){this.send();if(d)UI.room&&UI.room()}}
  else{if(this.st&&(this.try.length<10||this.n%4===0))this.ping();if(this.st&&this.n%4===0)this.r.pub(this.tp('a'),{u:this.me,n:this.name,p:this.part,k:'h',f:FIN_V,tv:this.tv?1:0});if(!this.st&&t-this.t0>9000&&!this.none){this.none=1;UI.room&&UI.room()}const l=this.st&&t-this.seen>14000;if(l!==this.lost){this.lost=l;UI.room&&UI.room()}}}
 // porta questo telefono dove dice lo stato
 apply(){if(this===RM)UI.roomApply&&UI.roomApply(this)}
 share(){return`Suoniamo insieme con Ensō: ${LINK}b/stanza#${this.code} Se non si apre da sola: Insieme, Brani, Stanza, e scrivi il codice ${this.code}.`}
 leave(){this.gone=true;clearInterval(this.iv);clearTimeout(this.pt);if(this.host&&this.code){this.S.st='end';this.rev++;const o={v:1,id:this.id,st:'end',rev:this.rev,t:Math.round(clock())};this.r.pub(this.tp('s'),o,0);this.r.pub(this.tp('s'),null,1)}else if(!this.host)this.r.pub(this.tp('a'),{u:this.me,k:'x'});const r=this.r;setTimeout(()=>r.close(),400);RM=null}}
// dall'ora dell'host all'orologio audio di questo telefono. L'orologio audio avanza a scatti: conta il valore più avanti visto di recente
let aOff=null;function audioClock(){if(!ac)return;const o=ac.currentTime-performance.now()/1000;aOff=aOff===null||o>aOff||aOff-o>.25?o:aOff-2e-5}
const hostToAudio=t=>(t-RM.off-performance.timeOrigin)/1000+aOff;
