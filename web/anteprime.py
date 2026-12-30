# Le immagini che le app di messaggi mostrano accanto a un link: una per tipo di brano, una per i brani ricevuti, una per la stanza.
# Uso: python3 web/anteprime.py (serve playwright). Escono in web/icone/, 1200x630
import os
from playwright.sync_api import sync_playwright
Q=os.path.dirname(os.path.abspath(__file__));A='file://'+os.path.dirname(Q)+'/assets/'
I=lambda f,s,x,y,z=1,r='50%',g=0:f'<img src="{A}{f}.webp" style="width:{s}px;left:{x-s/2}px;top:{y-s/2 if r!="0" else y}px;z-index:{z};border-radius:{r};rotate:{g}deg">'
T={'h':('Handpan','Un brano da ascoltare<br>e imparare',I('pan-8',430,336,318)),
 'i':('Insieme','Un brano da ascoltare,<br>imparare e suonare in gruppo',I('odaiko',330,392,250)+I('pan-8',300,250,356,3)+I('shime',170,424,436,4)),
 't':('Taiko','Un brano da ascoltare<br>e imparare',I('nagado',430,336,318)),
 'b':('Un brano per te','Ascoltalo, suonalo,<br>salvalo tra i tuoi',I('nagado',300,404,262)+I('pan-8',320,258,344,3)+I('fue',420,340,418,5,'0',-16)),
 's':('Suoniamo insieme','Ognuno col suo telefono,<br>si parte tutti insieme',I('nagado',250,420,236)+I('odaiko',250,226,268,2)+I('pan-8',270,344,404,3))}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page(viewport={'width':1200,'height':630});tmp=Q+'/.anteprima.html'
    for k,(t,d,im) in T.items():
        open(tmp,'w',encoding='utf8').write(f'''<meta charset="utf-8"><style>@font-face{{font-family:U;src:url({A}urbanist.woff2);font-weight:100 900}}@font-face{{font-family:F;src:url({A}figtree.woff2);font-weight:300 900}}
body{{margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(70% 90% at 28% 50%,#2a343a,#14191c 78%);position:relative;color:#eef2f2}}img{{position:absolute;filter:drop-shadow(0 18px 22px #000a)}}
.e{{width:590px;left:41px;top:10px;filter:none}}.p{{position:absolute;width:70px;height:70px;border-radius:50%;left:219px;top:473px;background:radial-gradient(circle at 36% 30%,#e8583a,#b92f1b);z-index:9}}
div{{position:absolute;left:672px;right:40px;top:50%;transform:translateY(-50%)}}h1{{font:700 {78 if len(t)<12 else 66}px/1.02 U;letter-spacing:-.03em;margin:0 0 20px}}p{{font:500 34px/1.36 F;margin:0;color:#c3cccf}}b{{display:block;font:700 30px U;color:#ecc45c;margin-top:34px}}</style>
<img class="e" src="{A}enso.webp">{im}<i class="p"></i><div><h1>{t}</h1><p>{d}</p><b>Ensō</b></div>''')
        g.goto('file://'+tmp);g.evaluate('document.fonts.ready');g.wait_for_timeout(500);g.screenshot(path=f'{Q}/icone/anteprima-{k}.jpg',type='jpeg',quality=84)
    os.remove(tmp);b.close()
