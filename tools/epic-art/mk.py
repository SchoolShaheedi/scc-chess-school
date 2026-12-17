import numpy as np, os
from PIL import Image
import cut3, cut as cut1
from PIL import ImageFilter
OUT="/Users/shaheedibunga/Desktop/Claude Work Space/3_Sikh_Chess_Championship/03_App/school/public/art/pieces/E"
os.makedirs(OUT,exist_ok=True)
names={"king":"K","queen":"Q","rook":"R","bishop":"B","knight":"N","pawn":"P"}
cut={}
for c in "wb":
    for n,k in names.items():
        if c=="w":
            im0,fg=cut1.cut(f"codex-piece-{c}{n}.png",thr=78)
            r=im0.convert("RGBA"); r.putalpha(Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)))
        else: r=cut3.rgba_of(f"codex-piece-{c}{n}.png",sym=(n!="knight"))
        cut[c+k]=r.crop(r.getchannel("A").getbbox())
# one shared scale: the tallest piece (king, both colours) is 244 px of 256, every piece stands on y=249
tallest=max(im.height for k,im in cut.items() if k[1]=="K")
sc=244/tallest
for k,im in cut.items():
    w,h=max(1,round(im.width*sc)),max(1,round(im.height*sc))
    if w>248: s2=248/w; w,h=248,round(h*s2)
    im2=im.resize((w,h),Image.LANCZOS)
    cv=Image.new("RGBA",(256,256),(0,0,0,0)); cv.paste(im2,((256-w)//2,249-h),im2)
    cv.save(f"{OUT}/{k}.webp",quality=92,method=6)
    print(k,w,h)
# contact sheet on light/dark squares
sheet=Image.new("RGB",(256*6//2*1,256*2//2),(0,0,0))
tiles=[]
for i,c in enumerate("wb"):
    for j,k in enumerate("KQRBNP"):
        im=Image.open(f"{OUT}/{c}{k}.webp")
        for bgi,bgc in enumerate([(240,217,181),(181,136,99)]):
            pass
big=Image.new("RGB",(128*6,128*4))
for i,c in enumerate("wb"):
    for j,k in enumerate("KQRBNP"):
        im=Image.open(f"{OUT}/{c}{k}.webp").resize((128,128),Image.LANCZOS)
        for bgi,bgc in enumerate([(240,217,181),(181,136,99)]):
            t=Image.new("RGBA",(128,128),bgc+(255,)); t.alpha_composite(im); big.paste(t.convert("RGB"),(j*128,(i*2+bgi)*128))
big.save("pieces-sheet.png")
