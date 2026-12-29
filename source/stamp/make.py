# Engraved land stamps for the Stamps album: one-ink line engravings made from cover/*.webp
# run: python3 stamp/make.py   (writes stamp/<park>-<i>.webp; build.sh copies them to dist/stamp-*.webp)
import glob,os
import numpy as np
from PIL import Image, ImageFilter, ImageOps
INK={'mk':(31,58,102),'ep':(45,106,62),'hs':(122,46,42),'ak':(100,70,22)}
PAPER=(246,241,228)
W,H=330,440
def engrave(src,ink):
    im=Image.open(src).convert('RGB')
    w,h=im.size;ch=round(w*4/3);im=im.crop((0,(h-ch)//2,w,(h-ch)//2+ch))   # 3:4 from the 2:3 cover
    S=3;g=im.convert('L').resize((W*S,H*S),Image.LANCZOS)
    g=ImageOps.autocontrast(g,cutoff=1).filter(ImageFilter.GaussianBlur(1.6))
    g=np.asarray(g).astype(float)/255
    y,x=np.mgrid[0:H*S,0:W*S].astype(float)
    p=7.5;yy=y+1.8*np.sin(x/34+y/64)+1.0*np.sin(x/11)
    d=np.clip((1-g)*1.3-0.22,0,1)**1.25
    a=(np.abs(((yy%p)/p)-.5)*2)<d*0.92                       # line screen: thicker lines where darker
    q=6.5;b=(np.abs((((x+y)%q)/q)-.5)*2)<np.clip((0.25-g)/0.25,0,1)*0.7   # crosshatch in deep shadow
    m=Image.fromarray(((a|b)*255).astype('uint8')).resize((W,H),Image.LANCZOS)
    return Image.composite(Image.new('RGB',(W,H),ink),Image.new('RGB',(W,H),PAPER),m)
here=os.path.dirname(os.path.abspath(__file__))
for f in sorted(glob.glob(os.path.join(here,'..','cover','*.webp'))):
    n=os.path.basename(f)[:-5];out=os.path.join(here,n+'.webp')
    engrave(f,INK[n.split('-')[0]]).save(out,'WEBP',quality=74,method=6)
    print(n,os.path.getsize(out)//1024,'KB')
