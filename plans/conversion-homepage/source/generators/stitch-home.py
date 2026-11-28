from PIL import Image
import glob
Image.MAX_IMAGE_PIXELS=None
def stitch(kind):
    segs=sorted(glob.glob(f'home/seg-{kind}-*.png'),key=lambda p:int(p.split('-')[-1][:-4]))
    ims=[Image.open(s).convert('RGB') for s in segs]
    W=ims[0].width;H=sum(i.height for i in ims)
    c=Image.new('RGB',(W,H));y=0
    for i in ims:c.paste(i,(0,y));y+=i.height
    return c
d=stitch('desktop');print(d.size)
d.save('out/thinkui-homepage-desktop.png')
d.save('out/thinkui-homepage-desktop.webp','WEBP',quality=82,method=6)
p=d.resize((1440,d.height//2),Image.LANCZOS);p.save('out/thinkui-homepage-desktop-preview.jpg',quality=86)
p.crop((0,0,1440,1500)).save('out/thinkui-homepage-desktop-hero.jpg',quality=88)
m=stitch('mobile');print(m.size)
m.save('out/thinkui-homepage-mobile.png')
w=m.resize((522,16000),Image.LANCZOS) if m.height>16383 else m
w.save('out/thinkui-homepage-mobile.webp','WEBP',quality=82,method=6)
m.resize((390,m.height//2),Image.LANCZOS).save('out/thinkui-homepage-mobile-preview.jpg',quality=86)
