# I nomi delle note sull'handpan come tracciati invece che come testo: Safari ricalcola il testo SVG a ogni fotogramma, i tracciati no.
# Uso: python3 lettere.py Urbanist[wght].ttf YujiBoku-Regular.ttf  ->  assets/lettere.js   (strumenti: fonttools, uharfbuzz)
# Dal secondo carattere vengono i numeri giapponesi dello shinobue.
import sys,os,json,io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
Q=os.path.dirname(os.path.abspath(__file__));F=TTFont(sys.argv[1]);F.flavor=None
if 'fvar' in F:F=instancer.instantiateVariableFont(F,{'wght':700})
b=io.BytesIO();F.save(b);H=hb.Font(hb.Face(b.getvalue()));U=F['head'].unitsPerEm;G=F.getGlyphSet();O=F.getGlyphOrder();cm=F.getBestCmap()
S=['Do','Re','Mi','Fa','Sol','La','Si♭','C','D','E','F','G','A','B♭','ding']+[str(i) for i in range(1,11)]+['Si','Re♭','Mi♭','Sol♭','La♭','B','D♭','E♭','G♭','A♭','0']
BL=41# il bemolle non c'è nel carattere: è disegnato qui, asta e pancia
def bemolle(p,x):
    x+=3;c=lambda *a:[(x+u,v) for u,v in a];p.moveTo((x,-77));p.lineTo((x+8.5,-77));p.lineTo((x+8.5,-43));p.curveTo(*c((13,-48.5),(18.5,-51),(23.5,-51)));p.curveTo(*c((32.5,-51),(38,-45),(38,-36.5)));p.curveTo(*c((38,-20),(22,-7.5),(0,6)));p.closePath()
    p.moveTo((x+8.5,-9.5));p.curveTo(*c((20,-17.5),(27.5,-26),(27.5,-35)));p.curveTo(*c((27.5,-40),(25,-42.5),(20.8,-42.5)));p.curveTo(*c((16,-42.5),(11.5,-39),(8.5,-33)));p.closePath()
out={}
for s in S:
    be=s.endswith('♭');t=s[:-1] if be else s;m=[c for c in t if ord(c) not in cm];assert not m,('manca',s,m)
    B=hb.Buffer();B.add_str(t);B.guess_segment_properties();hb.shape(H,B,{'kern':True,'liga':True});W=sum(p.x_advance for p in B.glyph_positions)+(BL*U/100 if be else 0);p=SVGPathPen(G,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.') or '0');x=0;k=100/U
    for i,q in zip(B.glyph_infos,B.glyph_positions):G[O[i.codepoint]].draw(TransformPen(p,(k,0,0,-k,(x+q.x_offset-W/2)*k,-q.y_offset*k)));x+=q.x_advance
    if be:bemolle(p,(x-W/2)*k)
    out[s]=p.getCommands()
J=TTFont(sys.argv[2]);JG=J.getGlyphSet();JC=J.getBestCmap();JU=J['head'].unitsPerEm
for c in '一二三四五六七':
    p=SVGPathPen(JG,ntos=lambda v:f'{v:.0f}');k=100/JU;JG[JC[ord(c)]].draw(TransformPen(p,(k,0,0,-k,-JG[JC[ord(c)]].width/2*k,0)));out[c]=p.getCommands()
open(Q+'/assets/lettere.js','w',encoding='utf8').write("'use strict';\n// Scritte dell'handpan come tracciati, corpo 100, centrate (fatto da lettere.py con Urbanist 700 e Yuji Boku, licenza OFL).\nconst LETT="+json.dumps(out,ensure_ascii=False,separators=(',',':'))+";\n")
print(len(out),'scritte',os.path.getsize(Q+'/assets/lettere.js'),'byte')
