# copies png/<k>-<before|after>-m.png -> out/<pair>-<before|after>-m.png and .webp (q85)
from PIL import Image
import shutil
pairs={'dash':'dashboard','land':'landing','set':'settings','price':'pricing'}
for k,n in pairs.items():
    for v in ['before','after']:
        src=f'png/{k}-{v}-m.png';dst=f'out/{n}-{v}-m'
        shutil.copy(src,dst+'.png');Image.open(src).convert('RGB').save(dst+'.webp','WEBP',quality=85,method=6)
