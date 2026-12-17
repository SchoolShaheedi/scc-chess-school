from PIL import Image, ImageDraw
import sys, json
E="/Users/shaheedibunga/Desktop/Claude Work Space/3_Sikh_Chess_Championship/04_Assets/incoming/5_epic/"
BOTS={"sher":"epic-sher-sheet-v2","titli":"epic-titli-sheet-v2","chakor":"epic-chakor-sheet","cheeta":"epic-cheeta-sheet","baaz":"epic-baaz-sheet","bhaalu":"epic-bhaalu-sheet","bhediya":"epic-bhediya-sheet","bagh":"epic-bagh-sheet"}
# (cx fraction of panel, cy px, side px) per bot, tuned by eye
CROP=json.load(open("crop.json")) if __import__("os").path.exists("crop.json") else {}
def panel(bot,i):
    im=Image.open(E+BOTS[bot]+".png").convert("RGB"); W,H=im.size; pw=W/3
    cx,cy,side=CROP.get(bot,(0.5,218,340))
    x0=pw*i+pw*cx-side/2; y0=cy-side/2
    return im.crop((int(x0),int(y0),int(x0+side),int(y0+side)))
def circ(img,size):
    img=img.resize((size,size),Image.LANCZOS).convert("RGBA")
    m=Image.new("L",(size*4,size*4),0); ImageDraw.Draw(m).ellipse((0,0,size*4-1,size*4-1),fill=255); m=m.resize((size,size),Image.LANCZOS)
    img.putalpha(m); return img
if __name__=="__main__":
    S=200; W=Image.new("RGB",(S*3,S*8),"white")
    for r,b in enumerate(BOTS):
        for i in range(3): W.paste(panel(b,i).resize((S,S)),(i*S,r*S))
    W.save("faces-sheet.png")
