# Regenerates app icons (pip install pillow)
import os
from PIL import Image, ImageDraw
os.makedirs("public/icons", exist_ok=True)
def icon(size, scale, name):
    S = 1024; im = Image.new("RGB", (S, S), "#060a14"); d = ImageDraw.Draw(im)
    r = S*0.33*scale; c = S/2; w = int(S*0.095*scale)
    d.ellipse([c-r,c-r,c+r,c+r], outline="#4d8dff", width=w)
    d.arc([c-r,c-r,c+r,c+r], 270, 20, fill="#35dbe8", width=w)
    s = S*0.075*scale; x, y = c+r*0.75, c-r*0.75
    d.ellipse([x-s,y-s,x+s,y+s], fill="#35dbe8")
    im.resize((size,size), Image.LANCZOS).save(f"public/icons/{name}")
icon(192,1,"icon-192.png"); icon(512,1,"icon-512.png"); icon(512,.8,"maskable-512.png"); icon(180,1,"apple-touch-icon.png")
