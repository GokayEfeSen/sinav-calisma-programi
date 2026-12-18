from PIL import Image, ImageDraw
import sys
out=sys.argv[1]
S=4096  # 4x supersample of 1024
MAVI=(29,95,191,255); BEYAZ=(255,255,255,255); YESIL=(26,127,55,255)

def takvim(d, olcek, renk_govde=BEYAZ, renk_ust=None, renk_tik=MAVI, tek_renk=False):
    # olcek: takvimin tuvale göre genişlik oranı
    w=S*olcek; h=w*0.92; x0=(S-w)/2; y0=(S-h)/2+S*0.02
    r=w*0.16
    d.rounded_rectangle([x0,y0,x0+w,y0+h], radius=r, fill=renk_govde)
    # üst şerit
    ust_h=h*0.24
    if not tek_renk:
        d.rounded_rectangle([x0,y0,x0+w,y0+ust_h+r], radius=r, fill=renk_ust)
        d.rectangle([x0,y0+ust_h,x0+w,y0+ust_h+r+2], fill=renk_govde)
    # halkalar
    for fx in (0.28,0.72):
        cx=x0+w*fx; rw=w*0.045
        d.rounded_rectangle([cx-rw,y0-h*0.09,cx+rw,y0+h*0.11], radius=rw, fill=renk_govde if not tek_renk else renk_govde)
        if not tek_renk:
            d.rounded_rectangle([cx-rw*0.45,y0-h*0.06,cx+rw*0.45,y0+h*0.08], radius=rw*0.45, fill=renk_ust)
    # onay işareti
    cx=x0+w*0.5; cy=y0+ust_h+(h-ust_h)*0.52; k=w*0.21; kal=int(w*0.095)
    p=[(cx-k,cy),(cx-k*0.3,cy+k*0.68),(cx+k,cy-k*0.62)]
    d.line(p, fill=renk_tik, width=kal, joint='curve')
    for q in p:
        d.ellipse([q[0]-kal/2,q[1]-kal/2,q[0]+kal/2,q[1]+kal/2], fill=renk_tik)

def kaydet(im, ad, boyut=1024):
    im.resize((boyut,boyut), Image.LANCZOS).save(f'{out}/{ad}')

ACIK=(232,240,251,255)
# iOS / genel simge: mavi zemin, beyaz takvim, yeşil onay
im=Image.new('RGBA',(S,S),MAVI); d=ImageDraw.Draw(im); takvim(d,0.56,BEYAZ,ACIK,YESIL); kaydet(im.convert('RGB'),'icon.png')
# Android uyarlanabilir simge: ön plan (güvenli alan ~%66), arka plan, tek renk
im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); takvim(d,0.40,BEYAZ,ACIK,YESIL); kaydet(im,'android-icon-foreground.png')
kaydet(Image.new('RGBA',(S,S),MAVI),'android-icon-background.png')
im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); takvim(d,0.40,BEYAZ,None,(0,0,0,0),tek_renk=True)
# tek renkte onay işareti "delik" olsun
maske=Image.new('L',(S,S),0); dm=ImageDraw.Draw(maske); takvim(dm,0.40,0,None,255,tek_renk=True)
im.putalpha(Image.eval(maske,lambda v:0 if v>0 else 255).point(lambda v:v) if False else im.getchannel('A'))
a=im.getchannel('A'); from PIL import ImageChops
im.putalpha(ImageChops.subtract(a,maske)); kaydet(im,'android-icon-monochrome.png')
# açılış ekranı simgesi (şeffaf zemin, mavi açılış ekranının üstünde)
im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); takvim(d,0.80,BEYAZ,ACIK,YESIL); kaydet(im,'splash-icon.png',512)
im=Image.new('RGBA',(S,S),MAVI); d=ImageDraw.Draw(im); takvim(d,0.66,BEYAZ,ACIK,YESIL); kaydet(im,'favicon.png',48)
