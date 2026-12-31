'use strict';
// Ensō nel browser (iPhone, Android, computer): qui si rifà con gli strumenti del web quello che nell'APK fa MainActivity.java.
// Le schermate parlano sempre con window.Native e non sanno dove si trovano. Si carica prima di tutto il resto.
(()=>{
const nav=navigator,ls=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},invia=(k,d)=>window.onNative&&onNative(k,d),buio=matchMedia('(prefers-color-scheme:dark)');
const ua=nav.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&nav.maxTouchPoints>1;
window.DOVE={ios,android:/Android/.test(ua),ipad:ios&&!/iPhone|iPod/.test(ua),v:+(ua.match(/Version\/(\d+)/)||[])[1]||0,crios:/CriOS|FxiOS|EdgiOS/.test(ua),dentro:/FBAN|FBAV|Instagram|TikTok|musical_ly|Snapchat|LinkedInApp|Line\//i.test(ua)};
// i suoni dei tamburi: ogg dove si apre, altrimenti flac (gli iPhone meno recenti)
const ogg=(()=>{try{return!!new Audio().canPlayType('audio/ogg; codecs="vorbis"')}catch{return false}})();window.SUONI=ogg?['ogg','flac']:['flac','ogg'];
// iPhone: senza questo l'interruttore del silenzioso spegne anche gli strumenti
const voce=t=>{try{if(nav.audioSession)nav.audioSession.type=t}catch{}};voce('playback');

let luce=null,accesa=false;const lampada=async()=>{if(!accesa||luce||document.hidden||!nav.wakeLock)return;try{luce=await nav.wakeLock.request('screen');luce.onrelease=()=>luce=null;if(!accesa)luce.release()}catch{luce=null}};
let pezzi=[],reg=null,atteso=false;
const scarica=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);invia('saved',{ok:true})};
const consegna=async f=>{if(!(ios&&nav.canShare&&nav.canShare({files:[f]})))return scarica(f);try{await nav.share({files:[f]})}catch(e){if(e.name!=='AbortError')scarica(f)}};
let pronto=null;window.prendiFile=()=>{closeSheet();if(pronto)consegna(pronto);pronto=null};

window.Native={web:1,
 casa:()=>nav.standalone===true||matchMedia('(display-mode:standalone)').matches,
 info:()=>JSON.stringify({...window.VERS,sdk:0,dark:buio.matches,fuori:matchMedia('(pointer:fine)').matches,diario:'',qui:''}),
 remember(){},awake(){},
 keepOn(on){accesa=!!on;if(on)lampada();else if(luce)luce.release()},
 haptic(){try{nav.vibrate&&nav.vibrate(12)}catch{}},
 bars(c){const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c},
 fileBegin(){pezzi=[]},fileChunk(b){pezzi.push(Uint8Array.from(atob(b),c=>c.charCodeAt(0)))},
 // Safari apre il pannello solo durante un tocco: se il file ha richiesto tempo, si chiede di toccare ancora
 fileEnd(name,mime){const f=new File(pezzi,name,{type:mime==='audio/x-wav'?'audio/wav':mime});pezzi=[];if(ios&&nav.userActivation&&!nav.userActivation.isActive){pronto=f;sheet('<h2>Il file è pronto</h2><p class="sub">Puoi salvarlo in File o mandarlo a qualcuno.</p><div class="acts"><button class="btn" onclick="prendiFile()">Salva o condividi</button></div>')}else consegna(f)},
 fileOpen(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.style.display='none';i.onchange=async()=>{const f=i.files[0];i.remove();if(f)invia('file',{text:await f.text()})};document.body.append(i);i.click()},
 share(text){if(nav.share)nav.share({text}).catch(()=>{});else if(nav.clipboard)nav.clipboard.writeText(text).then(()=>toast('Copiato: incollalo dove vuoi'),()=>toast(text));else toast(text)},
 async check(){try{const r=await fetch('versione.json?'+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;invia('update',await r.json())}catch{invia('update',{err:'net'})}},
 async download(){try{if(!reg)return location.reload();invia('progress',{p:.15});await reg.update();const w=reg.installing||reg.waiting;if(!w)return location.reload();
   await new Promise((ok,no)=>{const v=()=>w.state==='redundant'?no():w.state!=='installing'&&ok();w.addEventListener('statechange',v);v();setTimeout(no,6e4)});invia('progress',{p:1});atteso=true;w.postMessage('subito')}
  catch{invia('fail',{msg:'Aggiornamento non riuscito: verifica la connessione e riprova.'})}},
 // sul palco Android nel browser può nascondere le barre; su iPhone non si può
 immerse(on){try{if(on&&DOVE.android&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{});else if(!on&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch{}},
 install(){}};

buio.addEventListener('change',()=>invia('theme',{dark:buio.matches}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lampada()});
// chi riapre entro un quarto d'ora ritrova la schermata di prima (iPhone chiude spesso le app web in secondo piano)
{const r=ls('hp-r');if(!location.hash&&r&&Date.now()-r.t<9e5)history.replaceState(null,'','#ritorno')}
// il gesto "indietro" del telefono chiude il foglio o la schermata, non l'app
let argine=false;const alza=()=>{if(!argine){history.pushState({enso:1},'');argine=true}};
addEventListener('click',alza,true);
addEventListener('popstate',()=>{if(/^#(x\d|b=|stanza=|gruppo=)/.test(location.hash))return;if(!argine)return;argine=false;if(window.onBack&&onBack())alza();else history.back()});
// installazione su Android e computer: il browser avvisa quando si può
window.INVITO=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.INVITO=e;window.invitoOk&&invitoOk()});
addEventListener('appinstalled',()=>{window.INVITO=null;toast('Ensō è installata: la trovi tra le tue app')});

// funziona anche senza internet: sw.js tiene una copia dell'app e dei suoni nel formato giusto
if('serviceWorker'in nav){nav.serviceWorker.addEventListener('controllerchange',()=>{if(atteso)location.reload()});
 addEventListener('load',()=>nav.serviceWorker.register('sw.js').then(r=>{reg=r;return nav.serviceWorker.ready}).then(r=>{r.active.postMessage({suoni:window.SUONI[0]});if(Native.casa()&&nav.storage&&nav.storage.persist)nav.storage.persist().catch(()=>{})}).catch(()=>{}))}

addEventListener('DOMContentLoaded',()=>{
 if(location.hash==='#ritorno')history.replaceState(null,'',location.pathname);
 // il microfono vuole un'altra modalità audio, solo finché serve
 const su=micOn,giu=micOff;micOn=async d=>{voce('play-and-record');const ok=await su(d);if(!ok)voce('playback');return ok};micOff=()=>{const m=mic;giu();if(m)voce('playback')};
 // Safari fa partire l'audio solo alla fine di un tocco, e dopo una telefonata o il blocco schermo può restare fermo: ogni tocco lo risveglia; se il suo orologio non avanza si rifà da capo
 let fermo=-1,quando=0;const sveglia=()=>{if(!ac)return;if(ac.state!=='running'){ac.resume().catch(()=>{});}
  const t=performance.now();if(ac.currentTime===fermo&&t-quando>900&&!playing&&!waiting&&!mic&&!document.hidden){try{ac.close()}catch{}ac=null;out=null;aOff=null;audio();fermo=-1;return}if(ac.currentTime!==fermo){fermo=ac.currentTime;quando=t}};
 for(const e of['touchend','click'])document.addEventListener(e,sveglia,{capture:true,passive:true})});
})();
