import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
SRC="/Users/shaheedibunga/Desktop/Claude Work Space/3_Sikh_Chess_Championship/04_Assets/incoming/6_codex/"
def cut(name, thr=78, grad=None):
    im=Image.open(SRC+name).convert("RGB"); a=np.asarray(im).astype(np.float32)
    mx=a.max(2)
    cand=mx<=thr
    lab,n=ndi.label(cand)
    border=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); border=border[border>0]
    bg=np.isin(lab,border)
    fg=~bg
    # keep largest fg component, fill holes (interior dark parts of piece)
    l2,n2=ndi.label(fg); sizes=ndi.sum(fg,l2,range(1,n2+1)); fg=l2==(1+int(np.argmax(sizes)))
    fg=ndi.binary_fill_holes(fg)
    fg=ndi.binary_opening(fg,iterations=2)
    l2,n2=ndi.label(fg); sizes=ndi.sum(fg,l2,range(1,n2+1)); fg=l2==(1+int(np.argmax(sizes)))
    return im,fg
if __name__=="__main__":
    names=sys.argv[1:]
    tiles=[]
    for nm in names:
        im,fg=cut(nm)
        m=Image.fromarray((fg*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
        rgba=im.copy().convert("RGBA"); rgba.putalpha(m)
        bgc=Image.new("RGBA",im.size,(240,230,200,255)); bgc.alpha_composite(rgba); tiles.append(bgc.convert("RGB").resize((420,420)))
    W=Image.new("RGB",(420*len(tiles),420))
    for i,t in enumerate(tiles): W.paste(t,(i*420,0))
    W.save("test.png")
