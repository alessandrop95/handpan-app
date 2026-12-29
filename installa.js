'use strict';
// Solo nel browser: benvenuto con le istruzioni per la schermata Home, e ingresso diretto in una stanza dal link.
const CASA=()=>Native.casa();
const mieiPassi=()=>DOVE.dentro?[['Apri il menu in alto','I tre puntini, o il simbolo di condivisione.'],[DOVE.ios?'Scegli Apri in Safari':'Scegli Apri nel browser','Questa finestra appartiene a un\'altra app: da qui Ensō non si può installare.']]
 :DOVE.ios?DOVE.crios?[['Tocca Condividi','È il quadrato con la freccia, accanto all\'indirizzo.'],['Aggiungi alla schermata Home','Scorri la lista se non la vedi subito, poi conferma con Aggiungi.']]
  :[DOVE.v>=26&&!DOVE.ipad?['Tocca i tre puntini, poi Condividi','Sono accanto all\'indirizzo. Se vedi già il quadrato con la freccia, tocca quello.']:['Tocca Condividi','È il quadrato con la freccia verso l\'alto, '+(DOVE.ipad?'in alto a destra.':'in basso.')],['Aggiungi alla schermata Home','Scorri la lista se non la vedi subito.'],['Tocca Aggiungi','Poi apri Ensō dalla nuova icona.']]
 :DOVE.android?[['Apri i tre puntini in alto','È il menu del browser.'],['Aggiungi a schermata Home','Se te lo chiede, scegli Installa.']]
 :PASSI.c.slice(1);
const come=()=>INVITO?`<div class="acts"><button class="btn" data-act="invita">Installa</button></div>`:passi(mieiPassi());
R.installa=()=>`<div class="w">${top1('Installa Ensō')}<p class="sub">Si apre dalla sua icona, a tutto schermo, e funziona anche senza internet.</p><div id="come">${come()}</div>${DOVE.android?`<h2>Preferisci l'APK?</h2><p class="sub">È la stessa app, ma con i progressi separati da questa: scegline una sola. Non arriva dal Play Store, quindi Android può chiederti qualche conferma in più.</p><div class="acts"><button class="btn alt" data-act="web" data-u="https://github.com/alessandrop95/handpan-app/raw/main/handpan.apk">Scarica l'APK</button></div>`:''}</div>`;
let poi=null;const saluto=()=>`<div class="ob"><div class="in"><div class="enso segno">${enso()}</div><h1>Metti Ensō sul telefono</h1><p class="sub">Si apre come un'app e funziona anche senza internet. Fallo prima di cominciare, così i tuoi progressi restano lì.</p><div id="come">${come()}</div><div class="grow"></div><button class="btn alt" data-act="entra">Continua nel browser</button></div></div>`;
window.invitoOk=()=>{const c=$('come');if(c)c.innerHTML=come()};
const CODICE=()=>(location.hash.match(/^#stanza=(\d{4})$/)||[])[1];
function inStanza(){const c=CODICE();if(!c)return false;history.replaceState(null,'',location.pathname);if(room())return true;const i=$('intro');delete i.dataset.sc;delete i.dataset.ob;if(body.classList.contains('open'))closePlayer();
 if(S.area!=='i'){S.area='i';save();areaLook();buildNav()}stack=[[root()],['brani'],['stanza']];render();out1(i);$('rcode').value=c;AFTER.stanza();ACT.enter();return true}
addEventListener('hashchange',()=>inStanza());
function benvenuto(via){if(inStanza())return;if(CASA()||read('hp-i',0)||S.seen||S.area||!(DOVE.ios||DOVE.android))return via();const i=$('intro');poi=via;i.innerHTML=saluto()}
Object.assign(ACT,{
 entra:()=>{put('hp-i',1);const f=poi;poi=null;f&&f()},
 invita:async()=>{const e=INVITO;if(!e)return;e.prompt();const r=await e.userChoice.catch(()=>({}));INVITO=null;invitoOk();if(r.outcome==='accepted'&&poi)ACT.entra()}});
