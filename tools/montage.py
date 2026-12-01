import sys, glob, re
from PIL import Image, ImageDraw
files = sorted(glob.glob(sys.argv[1] + '/at-*.png'), key=lambda f: float(re.search(r'at-([\d.]+)s', f).group(1)))
sel = files[int(sys.argv[3]):int(sys.argv[4])]
W, H, C = 324, 576, 5
rows = (len(sel) + C - 1) // C
im = Image.new('RGB', (W * C, H * rows), 'black'); d = ImageDraw.Draw(im)
for i, f in enumerate(sel):
    t = Image.open(f).convert('RGB').resize((W, H)); x, y = (i % C) * W, (i // C) * H
    im.paste(t, (x, y)); d.rectangle([x, y, x + 70, y + 22], fill='black'); d.text((x + 4, y + 4), re.search(r'at-([\d.]+)s', f).group(1), fill='yellow')
im.save(sys.argv[2])
