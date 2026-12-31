// Ensō senza internet. FILE elenca ogni file con la sua impronta: si tiene solo se è arrivato intero e della versione giusta.
// La versione nuova si prepara in silenzio e prende il posto della vecchia alla riapertura, o subito se si tocca Aggiorna.
const V='__V__',FILE=__FILE__,SUONI=__SUONI__;
const C='enso-'+V,base=new URL('./',self.location).href,chiave=(p,h)=>base+p+'?'+h,TIPI={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff2:'font/woff2',wasm:'application/wasm',webp:'image/webp',png:'image/png',ogg:'audio/ogg',flac:'audio/flac',webmanifest:'application/manifest+json'};
async function prendi(p,h){const k=chiave(p,h),gia=await caches.match(k);if(gia)return gia;const r=await fetch(base+p+'?'+h,{cache:'no-cache'});if(!r.ok)throw Error(p);const b=await r.arrayBuffer(),d=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);if(d!==h)throw Error('incompleto '+p);return new Response(b,{headers:{'content-type':TIPI[p.split('.').pop()]||'application/octet-stream'}})}
async function tieni(l){const c=await caches.open(C);await Promise.all(Object.entries(l).map(async([p,h])=>c.put(chiave(p,h),(await prendi(p,h)).clone())))}
self.addEventListener('install',e=>e.waitUntil((async()=>{await tieni(FILE);
 // i suoni già scaricati passano alla versione nuova senza riscaricarli
 const c=await caches.open(C);for(const[p,h]of Object.entries(SUONI)){const g=await caches.match(chiave(p,h));if(g)await c.put(chiave(p,h),g)}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('enso-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='subito')self.skipWaiting();else if(e.data&&e.data.suoni)e.waitUntil(tieni(Object.fromEntries(Object.entries(SUONI).filter(([p])=>p.endsWith('.'+e.data.suoni)))).catch(()=>{}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(base))return;const p=u.href.slice(base.length).split(/[?#]/)[0]||'index.html';if(p==='versione.json')return;
 // i link dei brani (b/...): senza internet si va dritti all'app, che li apre da sola. Quello che sta dopo il # lo rimette il browser
 if(/^b(\/|$)/.test(p)&&e.request.mode==='navigate'){const k=p.slice(2).replace(/\.html$/,'');e.respondWith(fetch(e.request).catch(()=>Response.redirect(base+(k==='stanza'||k==='gruppo'?'?'+k:k&&k!=='index'?'#b='+k:''),302)));return}
 const h=FILE[p]||SUONI[p];if(!h)return;
 e.respondWith((async()=>{const g=await caches.match(chiave(p,h));if(g)return g;try{const r=await prendi(p,h);const c=await caches.open(C);await c.put(chiave(p,h),r.clone());return r}catch{return fetch(e.request)}})())});
