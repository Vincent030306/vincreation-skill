import sys,glob
from PIL import Image,ImageDraw
F=sorted(glob.glob('out/cek/s*.jpg')); pick=sys.argv[2].split(','); F=[f for f in F if f[-10:-7] in pick or f.replace('\\','/').split('/')[-1][:3] in pick]
I=[Image.open(f) for f in F]; w,h=300,533; n=9; S=Image.new('RGB',(w*n,(h+4)*((len(I)+n-1)//n)))
for i,(im,f) in enumerate(zip(I,F)): im=im.resize((w,h)); ImageDraw.Draw(im).text((6,6),f.replace('\\','/').split('/')[-1][:-4],fill='yellow'); S.paste(im,(i%n*w,i//n*(h+4)))
S.save(sys.argv[1])
