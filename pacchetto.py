# Prepara le schermate nuove per l'app Android: un archivio con i file di assets/, firmato con la stessa chiave dell'APK.
# L'app (Contenuti.java) lo scarica, controlla impronta e firma e lo usa al posto dei file che ha dentro: non c'è niente da installare.
# Uso: KEY=handpan.jks PASS=password.txt python3 pacchetto.py <codice> <versione> [guscio minimo]. Le novità si scrivono prima in aggiornamento.json, voce "contenuti".
# Il guscio minimo è il codice del primo APK che sa usare queste schermate: va alzato solo se le schermate chiedono qualcosa di nuovo alla parte Android.
import sys,os,json,zipfile,hashlib,base64
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes
Q=os.path.dirname(os.path.abspath(__file__));A=Q+'/assets';OUT=Q+'/contenuti.zip'
code,name=int(sys.argv[1]),sys.argv[2];guscio=int(sys.argv[3]) if len(sys.argv)>3 else 22
GIA=('.webp','.woff2','.ogg','.png','.jpg')# già compressi
with zipfile.ZipFile(OUT,'w') as z:
    for f in sorted(os.listdir(A)):
        assert os.path.isfile(A+'/'+f) and all(c.isalnum() and c.isascii() or c in '._-' for c in f),f
        i=zipfile.ZipInfo(f,(1980,1,1,0,0,0));i.external_attr=0o644<<16
        z.writestr(i,open(A+'/'+f,'rb').read(),zipfile.ZIP_STORED if f.endswith(GIA) else zipfile.ZIP_DEFLATED,9)
sha=hashlib.sha256(open(OUT,'rb').read()).hexdigest()
k,_,_=pkcs12.load_key_and_certificates(open(os.environ['KEY'],'rb').read(),open(os.environ['PASS'],'rb').read().strip())
firma=base64.b64encode(k.sign(f'enso\n{code}\n{name}\n{sha}'.encode(),padding.PKCS1v15(),hashes.SHA256())).decode()
p=Q+'/aggiornamento.json';j=json.load(open(p,encoding='utf8'));c=j['contenuti'];assert c['code']==code and c['name']==name,'novità della versione sbagliata'
# l'impronta nell'indirizzo evita di ricevere dal server la copia di una versione precedente
c.update(url='https://alessandrop95.github.io/handpan-app/app/contenuti.zip?'+sha[:16],sha256=sha,firma=firma,guscio=guscio)
json.dump(j,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=1)
print(f'contenuti {name} ({code}): {os.path.getsize(OUT)/1e6:.2f} MB, {sha[:16]}')
