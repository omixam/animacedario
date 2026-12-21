# Desde la raíz, python3 web/social.py. Requiere Pillow y fontTools[woff].
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from io import BytesIO
from math import sin, cos, pi
from functools import lru_cache

import argparse
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from shutil import copyfile

base=Path(__file__).resolve().parent
S=4
paper,ink,muted='#faf9f6','#26241f','#69665f'
@lru_cache(None)
def font(size,bold):
    weight='SemiBold' if bold else 'Regular'
    f=TTFont(base/'fonts'/f'OpenMono-{weight}-latin.woff2')
    f.flavor=None
    buf=BytesIO()
    f.save(buf)
    return ImageFont.truetype(BytesIO(buf.getvalue()),size*S)

def label(t,x,y,size,bold=False,center=False,color=None):
    f=font(size,bold)
    step=f.getlength('A')-size*S*(.052 if bold else .033)
    x=x*S-(step*(len(t)-1)+f.getlength('A'))/2 if center else x*S
    for i,c in enumerate(t):
        d.text((round(x+i*step),y*S),c,font=f,anchor='ls',fill=color or (ink if bold else muted))

def dot(x,y,r,color=ink):
    d.ellipse(tuple(round(a*S) for a in (x-r,y-r,x+r,y+r)),fill=color)

def mark(x,y,w,t):
    r=w*2.3/36
    for i in range(12):
        a=i*pi/6
        pts=[(x+cos(a)*l*w/36,y+sin(a)*l*w/36) for l in (6.3,15.7-9*t)]
        d.line([(round(u*S),round(v*S)) for u,v in pts],ink,round(2*r*S))
        for u,v in pts: dot(u,v,r)
    if t>0: dot(x,y,11*w/36*(1-(1-t)**2))

def phase(ms):
    if 520<ms<1080:
        u=(ms-520)/560
        return u*u*(3-2*u)
    if 1080<=ms<=1580: return 1
    if 1580<ms<2300:
        u=(ms-1580)/720
        return (1-u)**2*(1+2*u-9*u*u)
    return 0

def render(skill,video=False,animated=False):
    global d
    name=base/('social-skill.png' if skill else 'social.png')
    height=675 if video else 630
    offset=(height-630)/2
    size=(1920,1080) if video else (1200,630)
    sheet=Image.new('RGB',(1200*S,height*S),paper)
    d=ImageDraw.Draw(sheet)
    label('Animacedario',600,319+offset,90,True,True)
    lines=('Una skill para animar','en castellano') if skill else ('Diccionario visual','de animación')
    for i,line in enumerate(lines): label(line,600,384+offset+i*46,36,False,True)
    def frame(t):
        global d
        im=sheet.copy()
        d=ImageDraw.Draw(im)
        mark(600,180+offset,66,t)
        return im.resize(size,Image.Resampling.LANCZOS)
    if not animated:
        frame(0).save(name)
        return
    with TemporaryDirectory() as tmp:
        cache={}
        for i in range(140):
            t=phase(20*i)
            dest=Path(tmp)/f'{i}.png'
            if t in cache: copyfile(cache[t],dest)
            else:
                frame(t).save(dest)
                cache[t]=dest
        cmd=['ffmpeg','-loglevel','error']
        if video: cmd+=['-n','-stream_loop','1']
        cmd+=['-framerate','50','-i',str(Path(tmp)/'%d.png')]
        if video:
            cmd+=['-frames:v','280','-c:v','libx264','-crf','15','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',video]
        else:
            cmd+=['-y','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0',str(name.with_suffix('.gif'))]
        run(cmd,check=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--gif',action='store_true')
    mode.add_argument('--mp4',metavar='SALIDA')
    args=parser.parse_args()
    if args.mp4: render(False,args.mp4,True)
    else:
        for skill in (False,True): render(skill,animated=args.gif)
