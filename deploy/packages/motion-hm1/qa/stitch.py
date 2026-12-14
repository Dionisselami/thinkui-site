import json, sys
from PIL import Image
out, dst = sys.argv[1], sys.argv[2]
m = json.load(open(out + '.json'))
d = m['dpr']
c = Image.new('RGB', (int(m['w'] * d), int(m['H'] * d)), 'black')
for i, y in enumerate(m['shots']):
    im = Image.open('%s.%d.png' % (out, i)).convert('RGB')
    c.paste(im, (0, int(round(y * d))))
c.save(dst)
print(dst, c.size)
