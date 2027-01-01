#!/bin/sh
# Rebuild: bundle src/main.js, then inline it and the artwork in art/ into dist/index.html (the file to upload)
set -e
npx esbuild src/main.js --bundle --minify --format=esm --target=es2020 --outfile=app.js
mkdir -p dist
python3 - <<'PY'
import re,io,base64
from PIL import Image
def mask(im,size=None):  # keep only the alpha channel: these images are used as CSS masks
    a=im.convert('RGBA').getchannel('A')
    if size:a=a.resize((round(a.width*size),round(a.height*size)),Image.LANCZOS)
    out=Image.new('RGBA',a.size,(0,0,0,0));out.putalpha(a);return out
def uri(im,fmt='WEBP'):
    b=io.BytesIO()
    if fmt=='PNG':im.save(b,'PNG',optimize=True)
    else:im.save(b,'WEBP',quality=72,method=6)
    return 'data:image/%s;base64,'%fmt.lower()+base64.b64encode(b.getvalue()).decode()
h=open('src/page.html').read()
for k in 'SABCD':  # character masks: two-tone rings
    m=Image.open('art/%s-m.png'%k).convert('L').resize((128,128),Image.LANCZOS)
    im=Image.new('RGBA',m.size,(0,0,0,0));im.putalpha(m)
    h=h.replace('{{%s}}'%k,uri(im))
for p in ['MK','EP','HS','AK']:  # park art: silhouette + ink
    h=h.replace('{{%ss}}'%p,uri(mask(Image.open('art/%s-sil.png'%p),.7))).replace('{{%si}}'%p,uri(mask(Image.open('art/%s-ink.png'%p),.7)))
h=h.replace('{{GRAIN}}',uri(Image.open('art/grain.png'),'PNG'))
h=h.replace('{{SPLASH}}',uri(Image.open('art/splash-castle.webp').convert('RGB'),'WEBP'))  # splash: the castle photo, full screen
left=re.findall(r'\{\{\w+\}\}',h)
assert not left,left
js=re.sub(r'</(script)',r'<\\/\1',open('app.js').read(),flags=re.I)
tag='<script type="module" src="app.js"></script>'
assert h.count(tag)==1
open('dist/index.html','w').write(h.replace(tag,'<script type="module">\n'+js+'\n</script>'))
PY
cp icon.png dist/
rm -rf dist/hero; for f in hero/*.webp; do cp "$f" "dist/hero-$(basename "$f")"; done  # header paintings: upload the hero-*.webp files next to index.html
rm -f dist/av-*.webp; for f in av/*.webp; do cp "$f" "dist/av-$(basename "$f")"; done  # MagicBand profile pictures (made from art/av/)
rm -f dist/cover-*.webp dist/stamp-*.webp; for f in stamp/*.webp; do cp "$f" "dist/stamp-$(basename "$f")"; done  # engraved land stamps for the Stamps album (made from cover/ by stamp/make.py): upload next to index.html too
cp dist/index.html index.html  # same finished file, so either copy works
