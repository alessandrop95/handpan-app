# Costruisce la versione di Ensō per il browser (iPhone, Android, computer) con gli stessi file dell'app.
# Uso: python3 web/sito.py <cartella di uscita> <codice> <versione> (serve anche node, per l'elenco dei brani). L'uscita è il contenuto del ramo gh-pages, servito da GitHub Pages.
# Strumenti: ffmpeg; per le icone cairo non serve, bastano numpy, opencv e pillow (logo.py); per l'anteprima del link playwright.
import sys,os,json,shutil,hashlib,subprocess,re,glob
Q=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT,CODE,NAME=sys.argv[1],int(sys.argv[2]),sys.argv[3]
A,W=Q+'/assets',Q+'/web';h=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()[:16]
SITO='https://alessandrop95.github.io/handpan-app/'
for f in glob.glob(OUT+'/*'):
    if os.path.isfile(f):os.remove(f)
for f in os.listdir(A):shutil.copy(A+'/'+f,OUT)
for f in('ponte.js','installa.js'):shutil.copy(W+'/'+f,OUT)
# gli iPhone non recentissimi non aprono ogg: gli stessi suoni in flac, senza perdere niente e senza spostare gli attacchi
C=W+'/.flac';os.makedirs(C,exist_ok=True)
for f in glob.glob(A+'/*.ogg'):
    n=os.path.basename(f)[:-4];g=f'{C}/{n}-{h(f)}.flac'
    if not os.path.exists(g):subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-sample_fmt','s16','-compression_level','12',g],check=True)
    shutil.copy(g,f'{OUT}/{n}.flac')
for f in glob.glob(W+'/icone/*'):shutil.copy(f,OUT)
# ogni brano ha un suo indirizzo, b/<nome>: chi lo riceve in un messaggio vede titolo e strumenti, e toccandolo arriva dritto a quel brano. b/ da solo apre i brani mandati da chi suona (tutto sta dopo il #), b/stanza una stanza
# Chi ha già aperto Ensō prima della 4.2 ne ha una copia sul telefono che non conosce i link: prima di andarci la si aggiorna, altrimenti il primo link aprirebbe la pagina di sempre
B=OUT+'/b';shutil.rmtree(B,ignore_errors=True);os.makedirs(B)
VAI='''(async()=>{const vai=()=>location.replace(DOVE);try{const s=navigator.serviceWorker,r=s&&await s.getRegistration('/handpan-app/');if(r&&r.active&&!await caches.match('/handpan-app/SERVE',{ignoreSearch:true})){m.hidden=false;const p=t=>new Promise(k=>setTimeout(k,t));await Promise.race([p(30000),(async()=>{const c=new Promise(k=>s.addEventListener('controllerchange',k));await r.update();const n=r.installing||r.waiting;if(!n)return;while(n.state==='installing')await p(120);if(n.state==='installed')n.postMessage('subito');if(n.state!=='redundant')await Promise.race([c,p(4000)])})()])}}catch{}vai()})()'''
# serve: il file che la copia sul telefono deve avere per capire questo link
def pagina(nome,titolo,testo,img,vai,serve='manda.js'):
    e=lambda s:s.replace('&','&amp;').replace('<','&lt;').replace('"','&quot;')
    open(f'{B}/{nome}.html','w',encoding='utf8').write(f'''<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>{e(titolo)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="description" content="{e(testo)}">
<meta property="og:site_name" content="Ensō"><meta property="og:title" content="{e(titolo)}"><meta property="og:description" content="{e(testo)}"><meta property="og:type" content="website"><meta property="og:url" content="{SITO}b/{'' if nome=='index' else nome}"><meta property="og:image" content="{SITO}anteprima-{img}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#14191c;color:#eef2f2;font:600 18px system-ui,sans-serif}}a{{color:#ecc45c}}#m:before{{content:"";display:block;width:58px;height:58px;margin:0 auto 22px;border-radius:50%;border:7px solid #ecc45c;border-right-color:#0000;animation:g 1.2s linear infinite}}@keyframes g{{to{{rotate:1turn}}}}</style></head><body><p id="m" role="status" hidden>Un momento, aggiorno Ensō</p><script>{VAI.replace('DOVE',vai).replace('SERVE',serve)}</script><noscript><a href="../">Apri Ensō</a></noscript></body></html>''')
EL=json.loads(subprocess.run(['node',W+'/elenco.js'],check=True,capture_output=True,text=True).stdout)
for n,t,chi,d in EL:pagina(n,t,f'{chi[0].upper()+chi[1:]}, {d}. Da ascoltare e imparare con Ensō, senza installare niente.',{'i':'i','t':'t'}.get(re.match(r'(insieme|taiko)-|',n)[0][:1],'h'),f"'../#b={n}'+(location.hash?'.'+location.hash.slice(1):'')")
pagina('index','Un brano per te','Fatto con Ensō. Aprilo per ascoltarlo, suonarlo e salvarlo tra i tuoi.','b',"'../'+location.hash")
pagina('stanza','Suoniamo insieme','Ognuno col suo telefono, si parte tutti nello stesso momento. Tocca per entrare nella stanza.','s',"'../'+(location.hash?'#stanza='+location.hash.slice(1):'')")
pagina('gruppo','Entra nel gruppo','Brani in comune, chi suona che cosa e la prossima prova. Tocca per entrare con Ensō.','s',"'../'+(location.hash?'#gruppo='+location.hash.slice(1):'')",'kumi.js')
# un indirizzo che non c'è (un brano più nuovo di questa versione) porta comunque all'app, che spiega cosa fare
open(OUT+'/404.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="it"><meta charset="utf-8"><title>Ensō</title><body style="background:#14191c"><script>{const m=location.pathname.match(/\\/b\\/([\\w-]+)/);location.replace("/handpan-app/"+(m?"#b="+m[1]:""))}</script></body></html>')
json.dump({'id':'/handpan-app/','name':'Ensō','short_name':'Ensō','description':'Per imparare a suonare handpan e taiko, da soli o insieme.','lang':'it','start_url':'./','scope':'./','display':'standalone','background_color':'#14191c','theme_color':'#14191c','categories':['music','education'],
 'icons':[{'src':f'icona-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any'} for n in(192,512)]+[{'src':'icona-maschera.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(OUT+'/ensō.webmanifest'.replace('ō','o'),'w',encoding='utf8'),ensure_ascii=False)
s=open(A+'/index.html',encoding='utf8').read()
testa=f'''<title>Ensō</title>
<meta name="description" content="Per imparare a suonare handpan e taiko, da soli o insieme. Si apre su iPhone, Android e computer.">
<meta name="theme-color" content="#14191c"><meta name="color-scheme" content="light dark">
<link rel="manifest" href="enso.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="icona-192.png"><link rel="apple-touch-icon" href="icona-apple.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Ensō"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="format-detection" content="telephone=no">
<meta property="og:title" content="Ensō"><meta property="og:description" content="Per imparare a suonare handpan e taiko, da soli o insieme."><meta property="og:type" content="website"><meta property="og:url" content="{SITO}"><meta property="og:image" content="{SITO}anteprima.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'''
assert s.count('<title>Ensō</title>')==1 and s.count('<script src="songs.js">')==1 and s.count('<script src="palco.js"></script>')==1
s=s.replace('<title>Ensō</title>',testa).replace('<script src="songs.js">',f'<script>window.VERS={json.dumps({"code":CODE,"name":NAME})}</script><script src="ponte.js"></script><script src="songs.js">').replace('<script src="palco.js"></script>','<script src="palco.js"></script><script src="installa.js"></script>')
# l'impronta accanto al nome evita di mescolare file di versioni diverse
s=re.sub(r'(src|href)="([\w-]+\.(?:js|css|webmanifest|png))"',lambda m:f'{m[1]}="{m[2]}?{h(OUT+"/"+m[2])}"',s)
open(OUT+'/index.html','w',encoding='utf8').write(s)
tutti=sorted(f for f in os.listdir(OUT) if os.path.isfile(OUT+'/'+f) and not f.startswith('.'))
SU={f:h(OUT+'/'+f) for f in tutti if f.endswith(('.ogg','.flac'))};FI={f:h(OUT+'/'+f) for f in tutti if f not in SU and not f.startswith(('licenza','anteprima','sw.js','versione','404'))}
V=hashlib.sha256(json.dumps([FI,SU,CODE,open(W+'/sw.js').read()]).encode()).hexdigest()[:12]
open(OUT+'/sw.js','w',encoding='utf8').write(open(W+'/sw.js',encoding='utf8').read().replace('__V__',V).replace('__FILE__',json.dumps(FI)).replace('__SUONI__',json.dumps(SU)))
u=json.load(open(Q+'/aggiornamento.json',encoding='utf8'))['contenuti'];json.dump({'code':CODE,'name':NAME,'notes':u['notes'] if u['code']==CODE else []},open(OUT+'/versione.json','w',encoding='utf8'),ensure_ascii=False)
open(OUT+'/.nojekyll','w').close()
# cartella app/: da qui l'app Android prende le schermate nuove, firmate (pacchetto.py)
if os.path.exists(Q+'/contenuti.zip') and u['code']==CODE:
    os.makedirs(OUT+'/app',exist_ok=True)
    for f in('contenuti.zip','aggiornamento.json'):shutil.copy(Q+'/'+f,OUT+'/app/'+f)
P=lambda d:sum(os.path.getsize(OUT+'/'+f) for f in d)/1e6
print(f'Ensō {NAME} ({CODE}) sul web, impronta {V}: {len(FI)} file, {P(FI):.2f} MB; suoni ogg {P([f for f in SU if f.endswith("ogg")]):.2f} MB, flac {P([f for f in SU if f.endswith("flac")]):.2f} MB')
