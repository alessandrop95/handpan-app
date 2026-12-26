# Disegna l'icona con lo stesso handpan dell'app e la salva nelle misure di Android.
import os
from playwright.sync_api import sync_playwright
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1024,'height':1024});g.goto('file://'+D+'/assets/index.html');g.wait_for_timeout(500)
    svg=g.evaluate("()=>document.querySelector('defs').outerHTML+`<circle r=\"243\" fill=\"url(#gRim)\"/><circle r=\"224\" fill=\"url(#gSteel)\"/>`+[DING,...layout()].map((p,i)=>`<ellipse cx=\"0\" cy=\"0\" rx=\"${p.rx}\" ry=\"${p.ry}\" transform=\"translate(${p.x} ${p.y}) rotate(${p.rot})\" fill=\"${i===0?'#ecc45c':'url(#gPad)'}\" stroke=\"#0b0f12\" stroke-width=\"3\"/>`).join('')")
    def shot(half,bg,out,extra=''):
        g.set_content(f'<body style="margin:0;background:{bg}"><svg width="1024" height="1024" viewBox="-{half} -{half} {2*half} {2*half}" style="display:block">{extra}{svg}</svg>');g.screenshot(path=out,omit_background=True)
    shot(390,'transparent','/tmp/fg.png')
    shot(300,'transparent','/tmp/full.png','<circle r="298" fill="#14191c"/>')
    b.close()
for d,k in(('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
    os.makedirs(f'{D}/res/mipmap-{d}',exist_ok=True)
    Image.open('/tmp/fg.png').resize((int(108*k),)*2,Image.LANCZOS).save(f'{D}/res/mipmap-{d}/ic_fg.png')
    Image.open('/tmp/full.png').resize((int(48*k),)*2,Image.LANCZOS).save(f'{D}/res/mipmap-{d}/ic_launcher.png')
