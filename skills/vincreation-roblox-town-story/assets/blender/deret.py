"""Deret frame berurutan untuk menilai gerak: python deret.py out/D.png 0 80 5  (awal, akhir, langkah)"""
import sys,os
from PIL import Image,ImageDraw
o,a,b,s=sys.argv[1],*map(int,sys.argv[2:5]); F=[i for i in range(a,b,s) if os.path.exists(f'out/frames/{i:04d}.jpg')]
w,h,n=270,480,9; S=Image.new('RGB',(w*n,h*-(-len(F)//n)))
for k,i in enumerate(F):
    im=Image.open(f'out/frames/{i:04d}.jpg').resize((w,h)); ImageDraw.Draw(im).text((6,6),str(i),fill='yellow'); S.paste(im,(k%n*w,k//n*h))
S.save(o)
