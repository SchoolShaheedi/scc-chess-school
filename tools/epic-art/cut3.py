import numpy as np, sys, cv2
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
SRC="/Users/shaheedibunga/Desktop/Claude Work Space/3_Sikh_Chess_Championship/04_Assets/incoming/6_codex/"
FAR=34
PEEL=46
PEELN=12
SYM=True
HOLE=900
def alpha_of(path, scale=0.67, iters=6, sym=None):
    global SYM
    if sym is not None: SYM=sym
    im=cv2.imread(path); H,W=im.shape[:2]
    sm=cv2.resize(im,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA)
    h,w=sm.shape[:2]
    rgb=sm[...,::-1].astype(np.float32); mx=rgb.max(2)
    # sure background: dark pixels connected to the border, eroded a little
    cand=mx<=50; lab,n=ndi.label(cand)
    bl=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); bl=bl[bl>0]
    sbg=np.isin(lab,bl)
    # sure foreground: bright / warm (gold, marble, flame) pixels
    sfg=ndi.binary_erosion((mx>120)|((rgb[...,0]>rgb[...,2]+25)&(mx>70)),iterations=2)
    far=ndi.distance_transform_edt(~sfg)>FAR
    sbg=sbg&far
    m=np.full((h,w),cv2.GC_PR_FGD,np.uint8)
    m[sbg]=cv2.GC_BGD; m[sfg]=cv2.GC_FGD
    m[:6]=cv2.GC_BGD; m[-6:]=cv2.GC_BGD; m[:,:6]=cv2.GC_BGD; m[:,-6:]=cv2.GC_BGD
    bgd=np.zeros((1,65)); fgd=np.zeros((1,65))
    cv2.grabCut(sm,m,None,bgd,fgd,iters,cv2.GC_INIT_WITH_MASK)
    fg=(m==cv2.GC_FGD)|(m==cv2.GC_PR_FGD)
    l2,n2=ndi.label(fg); sizes=ndi.sum(fg,l2,range(1,n2+1)); fg=l2==(1+int(np.argmax(sizes)))
    fg=ndi.binary_fill_holes(fg) if False else fg
    # peel dark navy halo off the outside: dark pixels reachable from outside through dark pixels (thin reach only)
    dark=(mx<=PEEL)&fg
    reach=~fg
    for _ in range(PEELN):
        reach=reach|(ndi.binary_dilation(reach)&dark)
    fg=fg&~reach
    fg=ndi.binary_opening(fg,iterations=1)
    l2,n2=ndi.label(fg); sizes=ndi.sum(fg,l2,range(1,n2+1)); fg=l2==(1+int(np.argmax(sizes)))
    if SYM:
        xs=np.where(fg.any(0))[0]; c0=(xs[0]+xs[-1])/2; best=None
        for dx in range(-int(0.06*w),int(0.06*w)+1,2):
            c=c0+dx; sh=int(round(2*c-(w-1)))
            f=np.roll(fg[:,::-1],sh,axis=1)
            sc=(fg&f).sum()/max(1,(fg|f).sum())
            if best is None or sc>best[0]: best=(sc,f)
        fg=fg&best[1]
    hl,nh=ndi.label(ndi.binary_fill_holes(fg)&~fg)
    for i in range(1,nh+1):
        if (hl==i).sum()<HOLE: fg|=(hl==i)
    fg=ndi.binary_opening(fg,iterations=2)
    l2,n2=ndi.label(fg); sizes=ndi.sum(fg,l2,range(1,n2+1)); fg=l2==(1+int(np.argmax(sizes)))
    hl,nh=ndi.label(ndi.binary_fill_holes(fg)&~fg)
    for i in range(1,nh+1):
        if (hl==i).sum()<HOLE: fg|=(hl==i)
    a=Image.fromarray((fg*255).astype(np.uint8)).resize((W,H),Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.3))
    return a
def rgba_of(name, **kw):
    a=alpha_of(SRC+name,**kw); r=Image.open(SRC+name).convert("RGBA"); r.putalpha(a); return r
if __name__=="__main__":
    tiles=[]
    for nm in sys.argv[1:]:
        r=rgba_of(nm); bgc=Image.new("RGBA",r.size,(240,230,200,255)); bgc.alpha_composite(r); tiles.append(bgc.convert("RGB").resize((420,420)))
    W=Image.new("RGB",(420*len(tiles),420))
    for i,t in enumerate(tiles): W.paste(t,(i*420,0))
    W.save("test.png")
