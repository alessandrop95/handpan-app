# I due caratteri dell'app come tracciati, per gli spartiti in PDF: un PDF deve portarsi dietro le lettere, e un browser non sa rileggere i file dei caratteri.
# Uso: python3 caratteri.py  ->  assets/caratteri.js   (strumenti: fonttools, brotli). Ogni lettera: [quanto è larga, tracciato] in millesimi di corpo, con la y verso l'alto
import os,json
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
Q=os.path.dirname(os.path.abspath(__file__));LET=''.join(map(chr,range(33,127)))+'ÀÈÉÌÒÙàèéìòùâêîôûäëïöüçñāēīōūĀĒĪŌŪ’‘“”«»–—…°½×·•€'
out={}
for nome,file,peso in(('U','urbanist',800),('F','figtree',500),('G','figtree',700)):
    f=TTFont(f'{Q}/assets/{file}.woff2')
    f.flavor=None
    if 'fvar' in f:f=instancer.instantiateVariableFont(f,{'wght':peso})
    cm=f.getBestCmap();g=f.getGlyphSet();k=1000/f['head'].unitsPerEm;o={' ':[round(g[cm[32]].width*k),'']};no=[]
    for c in LET:
        if ord(c) not in cm:no.append(c);continue
        p=SVGPathPen(g,ntos=lambda v:str(round(v)));g[cm[ord(c)]].draw(TransformPen(p,(k,0,0,k,0,0)));o[c]=[round(g[cm[ord(c)]].width*k),p.getCommands()]
    # il bemolle non c'è: asta e pancia, disegnate qui
    if '♭' not in o:s=60 if nome=='F' else 85;o['♭']=[400,f'M45 760H{45+s}V430Q180 480 250 480Q360 480 360 360Q360 190 45 -40ZM{45+s} 100V330Q165 400 215 400Q270 400 270 330Q270 220 {45+s} 100Z']
    out[nome]=o;print(nome,len(o),'mancano',''.join(no))
open(Q+'/assets/caratteri.js','w',encoding='utf8').write("'use strict';\n// Urbanist 800, Figtree 500 e 700 come tracciati, per gli spartiti in PDF (fatto da caratteri.py, licenza OFL).\nconst CARA="+json.dumps(out,ensure_ascii=False,separators=(',',':'))+";\n")
print(os.path.getsize(Q+'/assets/caratteri.js'),'byte')
