# Makes surfaces-c.webp and surfaces-n.webp: every surface of the villa in one strip, 512 x 512 each.
# Photos: Game Scenery Builder (Poly Haven, CC0). Everything else is computed here.
# usage: python3 surfaces.py <scenery-skill>/scripts/photos out-folder
import sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
photos,out=sys.argv[1:3];S=512
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055)
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def even(c,k=.8): c=lin(c.astype(float)/255);q=c/c.mean((0,1));l=q.mean(2,keepdims=True);return np.clip((l+(q-l)*k)*.42,0,1)
def photo(n,k=.8):
    f=lambda e:np.asarray(Image.open(f'{photos}/{n}-{e}.webp').convert('RGB').resize((S,S),Image.LANCZOS));return even(f('c'),k),f('n').astype(float)/255
def noise(fx,fy,seed):
    r=np.random.default_rng(seed).random((fy,fx));y,x=np.mgrid[0:S,0:S];x=x*fx/S;y=y*fy/S;i=x.astype(int);j=y.astype(int);u=x-i;v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);g=lambda a,b:r[b%fy,a%fx]
    return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v
def fbm(fx,fy,seed,o=4): return sum(noise(min(S,fx*2**k),min(S,fy*2**k),seed+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def bump(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.stack([-gx,gy,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)*.5+.5
grey=lambda l:np.repeat(np.clip(l/l.mean()*.42,0,1)[...,None],3,2)
def cells(n,seed,sx=1,sy=1): # distance to the edge between cells: cracks
    p=np.random.default_rng(seed).random((n,2))*S;y,x=np.mgrid[0:S,0:S].astype(np.float32);wx=(fbm(6,6,seed+1)-.5)*50;wy=(fbm(6,6,seed+2)-.5)*50;a=np.full((S,S),1e9,np.float32);b=a.copy()
    for q in p:
        dx=np.abs((x+wx-q[0]+S*1.5)%S-S/2)*sx;dy=np.abs((y+wy-q[1]+S*1.5)%S-S/2)*sy;d=np.hypot(dx,dy);b=np.where(d<a,a,np.minimum(b,d));a=np.minimum(a,d)
    return b-a
def drawn(f,blur=.8,k=3,bg=0):
    im=Image.new('L',(S*k,S*k),bg);f(ImageDraw.Draw(im),S*k);return np.asarray(im.resize((S,S),Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
def leaf(d,x,y,a,l,w,Z,f=255):
    pts=[];
    for t in np.linspace(0,1,14): s=np.sin(np.pi*t**.75)*w;pts.append((t*l,s))
    pts+= [(p,-q) for p,q in pts[::-1]];ca,sa=np.cos(a),np.sin(a)
    for ox in(-1,0,1):
        for oy in(-1,0,1): d.polygon([((x+ox+p*ca-q*sa)*Z,(y+oy+p*sa+q*ca)*Z) for p,q in pts],fill=f)
def wallpaper(): # a damask of an old house
    def dr(d,Z):
        for cx,cy in((.25,.25),(.75,.75)):
            up=-np.pi/2;leaf(d,cx,cy+.10,up,.27,.050,Z);leaf(d,cx,cy+.08,up,.17,.022,Z,0);leaf(d,cx,cy+.07,up,.10,.010,Z)
            for s in(-1,1):
                for q0,q1,r0,r1,wd in((-.05,.10,.10,.060,.011),(.02,-.03,.135,.050,.008)): # scrolls on both sides
                    for t in np.linspace(0,1,40):
                        a=np.pi*(.5-1.45*t);R=r0*(1-.62*t);x=cx+s*(.02+R*np.cos(a)*.95+.03*t);y=cy+q1-R*np.sin(a)*1.05+q0;w=wd*(1-.55*t)
                        for ox in(-1,0,1):
                            for oy in(-1,0,1): d.ellipse([(x+ox-w)*Z,(y+oy-w)*Z,(x+ox+w)*Z,(y+oy+w)*Z],fill=235)
                leaf(d,cx,cy+.12,np.pi/2-s*.75,.10,.018,Z,235)
            leaf(d,cx,cy+.11,np.pi/2,.12,.016,Z)
            for s in(-1,1):
                for t in np.linspace(0,1,26):
                    x,y=cx+s*(.05+.16*np.sin(t*np.pi)),cy+.22-.44*t;r=.0055+.004*np.sin(t*np.pi*6)**2
                    for ox in(-1,0,1):
                        for oy in(-1,0,1): d.ellipse([(x+ox-r)*Z,(y+oy-r)*Z,(x+ox+r)*Z,(y+oy+r)*Z],fill=235)
                    if int(t*25)%5==2: leaf(d,x,y,(0 if s>0 else np.pi)-s*.7,.055,.014,Z,235)
    m=drawn(dr);stripe=.5+.5*np.sin(np.mgrid[0:S,0:S][1]/S*2*np.pi*32);dirt=fbm(3,3,5);l=(1+.55*m*(.75+.5*fbm(8,8,6))+.04*stripe)*(.70+.6*dirt)*(.95+.1*noise(256,256,9));return grey(l),bump(m*.6+fbm(40,40,3)*.12+stripe*.05,3)
def boards(): # floor boards run along the picture's width
    rows=6;y,x=np.mgrid[0:S,0:S]/S;row=np.floor(y*rows).astype(int);v=y*rows-row;rg=np.random.default_rng(4);off=rg.random(rows);tone=rg.uniform(.72,1.25,(rows,2));half=((x+off[row])%1);seg=(half*2).astype(int)%2
    g=np.zeros((S,S));
    for r in range(rows):
        q=fbm(2,40,100+r*7,3);g+=np.where(row==r,np.roll(q,int(off[r]*S),1),0)
    ring=.5+.5*np.sin(2*np.pi*(v*2.2+fbm(2,5,33)*4));end=np.minimum(half*2%1,1-half*2%1)*S/2;gap=st(0,3.2,np.minimum(v,1-v)*S/rows)*st(0,2.0,end);wearm=fbm(3,4,44)
    nail=np.zeros((S,S));
    for r in range(rows):
        for e in(0,.5):
            for dv in(.25,.75):
                for s in(-1,1): cx=((e-off[r])%1)*S+s*7;cy=(r+dv)*S/rows;nail+=np.exp(-(((np.mgrid[0:S,0:S][1]-cx+S/2)%S-S/2)**2+(np.mgrid[0:S,0:S][0]-cy)**2)/3.0)
    l=tone[row,seg]*(.62+.5*g+.16*ring)*(.2+.8*gap)*(.7+.6*wearm)*(1-.6*np.clip(nail,0,1));c=grey(l);c[...,2]*=.9;return c,bump(g*.5+gap*1.1+.12*ring-.5*np.clip(nail,0,1),2.4)
def wood():
    y=np.mgrid[0:S,0:S][0]/S;w=fbm(2,14,21,3);r=.5+.5*np.sin(2*np.pi*(y*9+w*5));f=fbm(4,128,31,2);l=.68+.26*r+.45*(f-.5)+.3*(fbm(3,4,41)-.5);c=grey(l);c[...,2]*=.93;return c,bump(f*.45+r*.12,2.2)
def plaster(): # cracks and old water marks
    c,n=photo('plaster',.6);k=cells(16,12);cr=np.exp(-(k/1.5)**2)*st(.42,.62,fbm(4,4,15));w=fbm(3,3,18,5);ring=np.exp(-((w-.56)/.012)**2)*.35+st(.56,.7,w)*.22
    c=c*(1-.75*cr[...,None])*(1-ring[...,None]*np.array([.7,1,1.35]));c=c*(.85+.3*fbm(3,3,19)[...,None]);b=bump(-cr*1.4+fbm(9,9,20)*.8,3);m=(n*2-1)+(b*2-1)*[1,1,0];m/=np.linalg.norm(m,axis=-1,keepdims=True);return c/c.mean()*.42,m*.5+.5
def char(): # burnt wood breaks into little shining blocks
    k=np.minimum(cells(420,61,1.0,1.7),cells(90,62,.8,1.5)*1.2);b=st(0,9,k);f=fbm(8,90,63,3);l=(.25+.75*b)*(.55+.9*f)*(.6+.8*fbm(5,5,64));ash=st(.60,.75,fbm(6,6,66,5));return grey(l+ash*.55),bump(b*2.0+f*.5,3.2)
def cloth():
    y,x=np.mgrid[0:S,0:S];t=np.sin(x*np.pi/2.0)*.5+.5;u=np.sin(y*np.pi/2.0)*.5+.5;ck=((x//4+y//4)%2);h=np.where(ck,t,u)*(.7+.6*noise(256,64,81));l=(.86+.2*h)*(.70+.6*fbm(4,4,91));return grey(l),bump(gf(h,.6)*.8+fbm(16,16,92)*.5,1.6)
def carpet(): # one whole persian carpet
    def dr(d,Z):
        for w,f,t in((.012,220,.006),(.035,120,.012),(.135,230,.008),(.155,90,.006)): d.rectangle([w*Z,w*Z,(1-w)*Z,(1-w)*Z],outline=f,width=int(Z*t))
        for i in range(12):
            for a,b in(((i+.5)/12,.088),((i+.5)/12,.912),(.088,(i+.5)/12),(.912,(i+.5)/12)):
                if .1<a<.9 or .1<b<.9:
                    for k in range(4): leaf(d,a,b,k*np.pi/2+(i%2)*np.pi/4,.032,.010,Z,210)
        for i in range(9):
            for j in range(9):
                x,y=.21+.58*i/8,.21+.58*j/8
                for k in range(4): leaf(d,x,y,k*np.pi/2+((i+j)%2)*np.pi/4,.026,.008,Z,140)
        d.polygon([(Z*.5,Z*.24),(Z*.70,Z*.5),(Z*.5,Z*.76),(Z*.30,Z*.5)],fill=70,outline=230)
        for k in range(12): leaf(d,.5,.5,k*np.pi/6,.20 if k%3==0 else .15,.026,Z,235 if k%2==0 else 150)
        for k in range(8): leaf(d,.5,.5,k*np.pi/4,.07,.02,Z,60)
    m=drawn(dr);th=noise(256,256,2);worn=st(.5,.75,fbm(3,3,7,5));l=(.55+.95*m)*(1-worn*.35)*(.75+.5*fbm(4,4,8))*(.8+.4*th);return grey(l),bump(th*.5+m*.15,3)
def metal():
    f=fbm(6,6,51,5);s=noise(256,24,57);l=.8+.3*(f-.5)+.12*s;rust=np.clip((fbm(4,4,61,5)-.54)*7,0,1);c=grey(l);c=c*(1-rust[...,None]*.6)+np.array([.30,.17,.10])*rust[...,None]*.6;return c,bump(f*.8+rust*.4,3)
def ash(): # ash and rubble on a burnt floor
    f=fbm(5,5,111,6);k=st(0,6,cells(260,112));big=st(.56,.60,fbm(14,14,113,4));l=.55+.7*f+big*(.35+.4*k)*.8;return grey(l*(.8+.4*noise(256,256,115))),bump(f*2.2+big*k*1.1+noise(200,200,116)*.25,3)
def laths(): # thin wooden strips behind the plaster
    y,x=np.mgrid[0:S,0:S]/S;n=14;row=np.floor(y*n).astype(int);v=y*n-row;t=np.random.default_rng(9).uniform(.6,1.2,n)[row];w=.30+.05*fbm(3,20,121);b=st(w+.12,w,np.abs(v-.5));g=fbm(3,100,122,3);l=b*t*(.5+.8*g)+(1-b)*.10;return grey(l),bump(b*2.2+g*.4,3)
def marble():
    a=fbm(4,4,131,5);v=np.exp(-((fbm(3,3,132,5)-.5)/.012)**2);v2=np.exp(-((fbm(5,5,137,5)-.48)/.01)**2);l=(.8+.4*a)*(1-.45*v-.25*v2);return grey(l),bump(a*.2,1)
def atlas(): # photos, paintings, the dial of the clock, a newspaper. Real colours, not grey
    K=4;im=Image.new('RGB',(S*K,S*K),(120,104,80));d=ImageDraw.Draw(im);rg=np.random.default_rng(7);q=lambda *a:[v*K for v in a]
    def man(x,y,h,coat,skin=(196,176,142),hair=(48,38,30),dress=0): # head, neck, shoulders and body, y = top of the head
        r=h*.075;d.polygon(q(x-r*2.6,y+h,x-r*2.5,y+r*3.6,x-r*1.3,y+r*2.7,x+r*1.3,y+r*2.7,x+r*2.5,y+r*3.6,x+r*2.6,y+h),fill=coat);d.ellipse(q(x-r*2.6,y+r*2.7,x+r*2.6,y+r*5.5),fill=coat);d.rectangle(q(x-r*.4,y+r*1.6,x+r*.4,y+r*3),fill=skin);d.polygon(q(x-r*.7,y+r*2.7,x+r*.7,y+r*2.7,x,y+r*5),fill=(206,196,170))
        d.ellipse(q(x-r*.95,y-r*.12,x+r*.95,y+r*1.75),fill=hair);d.ellipse(q(x-r*.78,y+r*.2,x+r*.78,y+r*2.2),fill=skin)
        if dress: d.polygon(q(x-r*1.6,y+r*5,x+r*1.6,y+r*5,x+r*4,y+h,x-r*4,y+h),fill=coat)
        return x,y+r*1.15,r
    def scratch(x,y,r,n=34):
        for _ in range(n):
            a=rg.uniform(0,3.14);l=r*rg.uniform(.8,1.9);ox,oy=rg.uniform(-.5,.5,2)*r;w=int(K*rg.uniform(.5,1.3));c=int(rg.uniform(200,238));d.line(q(x+ox-np.cos(a)*l,y+oy-np.sin(a)*l,x+ox+np.cos(a)*l,y+oy+np.sin(a)*l),fill=(c,c-10,c-34),width=w)
    # 0,0 - 256,200: the family photo. All faces are scratched out
    for y in range(200): g=int(112-38*y/200);d.rectangle(q(0,y,256,y+1),fill=(g,int(g*.88),int(g*.68)))
    d.rectangle(q(20,0,62,200),fill=(74,62,46));d.rectangle(q(196,0,236,200),fill=(74,62,46));d.rectangle(q(0,168,256,200),fill=(66,54,40));d.rounded_rectangle(q(92,96,164,190),14*K,fill=(52,38,28))
    f=[man(84,30,190,(38,32,28)),man(134,60,170,(150,132,102),dress=1),man(190,92,130,(62,52,42))]
    for x,y,r in f: scratch(x,y,r)
    # 256,0 - 384,128: the dial
    d.rectangle(q(256,0,384,128),fill=(66,48,30));d.ellipse(q(260,4,380,124),fill=(206,194,160),outline=(120,92,44),width=3*K)
    for i in range(60): a=i*np.pi/30;r0,r1=(50,56) if i%5 else (44,56);d.line(q(320+np.sin(a)*r0,64-np.cos(a)*r0,320+np.sin(a)*r1,64-np.cos(a)*r1),fill=(30,24,18),width=K*(1 if i%5 else 3))
    # 384,0 - 512,128: a mourning portrait of a woman
    for y in range(128): g=int(58-20*y/128);d.rectangle(q(384,y,512,y+1),fill=(g+6,g,int(g*.8)))
    x,y,r=man(448,18,150,(24,20,20),hair=(30,24,20));scratch(x,y,r,14)
    # 256,128 - 512,256: the villa under a heavy sky
    for y in range(128): g=y/128;d.rectangle(q(256,128+y,512,129+y),fill=(int(70+66*g),int(72+52*g),int(66+26*g)))
    d.polygon(q(256,226,340,214,512,222,512,256,256,256),fill=(44,44,30));d.rectangle(q(334,176,446,222),fill=(78,66,50));d.polygon(q(326,178,356,154,424,154,454,178),fill=(40,34,32));d.rectangle(q(380,150,400,222),fill=(88,75,56));d.polygon(q(376,152,390,134,404,152),fill=(36,30,30))
    for wx in(344,360,410,426): d.rectangle(q(wx,184,wx+8,196),fill=(24,20,20));d.rectangle(q(wx,202,wx+8,214),fill=(24,20,20))
    d.rectangle(q(385,182,395,194),fill=(196,140,60));d.rectangle(q(384,204,396,222),fill=(26,20,18))
    for a in range(18): t=a*.33;d.line(q(290,222,290+np.cos(t)*rg.uniform(16,36),190-abs(np.sin(t))*rg.uniform(4,34)),fill=(30,28,22),width=K)
    d.line(q(290,226,290,186),fill=(30,28,22),width=4*K)
    # 0,200 - 128,360: a newspaper; 128,200 - 256,360: a letter
    d.rectangle(q(0,200,128,360),fill=(176,160,122));d.rectangle(q(8,208,120,220),fill=(40,34,26));d.rectangle(q(8,226,120,227),fill=(60,52,40));d.rectangle(q(8,232,62,276),fill=(74,64,50))
    for cx in(8,68):
        for y in range(232 if cx>8 else 282,354,4): d.rectangle(q(cx,y,cx+int(rg.uniform(42,54)),y+1.4),fill=(92,80,62))
    d.rectangle(q(128,200,256,360),fill=(190,174,136))
    for y in range(216,346,9):
        x=138
        while x<238: w=rg.uniform(6,20);d.line(q(x,y+rg.uniform(-1,1),x+w,y+rg.uniform(-1,1)),fill=(54,42,34),width=int(1.4*K));x+=w+4
    # 256,256 - 512,384: a dark land with one tree
    for y in range(128): g=y/128;d.rectangle(q(256,256+y,512,257+y),fill=(int(40+64*g),int(46+44*g),int(42+20*g)))
    d.polygon(q(256,350,400,336,512,352,512,384,256,384),fill=(26,28,20));d.line(q(420,350,424,290),fill=(20,18,14),width=5*K)
    for a in range(16): t=.2+a*.17;d.line(q(423,302,423+np.cos(t)*rg.uniform(20,46),300-np.sin(t)*rg.uniform(12,36)),fill=(20,18,14),width=int(1.4*K))
    # 0,360 - 384,512: six small photos, burnt at the edges
    for i in range(6):
        x0,y0=(i%3)*128,360+(i//3)*76;d.rectangle(q(x0,y0,x0+128,y0+76),fill=(150,130,96));d.rectangle(q(x0+6,y0+6,x0+122,y0+70),fill=(98,84,62))
        if i%3==0: man(x0+44,y0+14,70,(40,34,28));man(x0+78,y0+22,64,(130,114,86))
        elif i%3==1: d.rectangle(q(x0+30,y0+30,x0+98,y0+62),fill=(60,50,38));d.polygon(q(x0+24,y0+32,x0+64,y0+12,x0+104,y0+32),fill=(44,36,30))
        else: man(x0+64,y0+18,70,(50,42,34))
    # 384,384 - 512,512: spare: dark glass
    d.rectangle(q(384,384,512,512),fill=(22,26,30))
    a=np.asarray(im.resize((S,S),Image.LANCZOS)).astype(float)/255;dirt=.72+.5*fbm(5,5,141,5);a=a*dirt[...,None]*(.94+.12*noise(256,256,142))[...,None]
    e=np.zeros((S,S),bool)
    for i in range(6): x0,y0=(i%3)*128,360+(i//3)*76;e[y0:y0+76,x0:x0+128]=1
    yy,xx=np.mgrid[0:S,0:S];ex=np.minimum(xx%128,127-xx%128);ey=np.minimum((yy-360)%76,75-(yy-360)%76);k=np.where(e,st(16,3,np.minimum(ex,ey)+22*(fbm(20,20,143)-.5)),0);a*=(1-.93*k)[...,None]
    return lin(np.clip(a,0,1)),np.ones((S,S,3))*[.5,.5,1.]
order=[('wallpaper',wallpaper),('boards',boards),('wood',wood),('plaster',plaster),('brick',lambda:photo('redbrick')),('stone',lambda:photo('concrete')),('char',char),('cloth',cloth),('carpet',carpet),('metal',metal),('ash',ash),('laths',laths),('atlas',atlas),('marble',marble)]
from concurrent.futures import ProcessPoolExecutor
def run(i): c,b=order[i][1]();return (np.clip(srgb(c),0,1)*255+.5).astype(np.uint8),(np.clip(b,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(run,range(len(order))))
    C=Image.fromarray(np.concatenate([r[0] for r in R]));N=Image.fromarray(np.concatenate([r[1] for r in R]))
    C.save(out+'/surfaces-c.webp',quality=82,method=4);N.save(out+'/surfaces-n.webp',quality=78,method=4)
    o=Image.new('RGB',(5*380,3*380))
    for i,r in enumerate(R): o.paste(Image.fromarray(r[0]).resize((376,376)),(i%5*380,i//5*380))
    o.save(out+'/surf.jpg');print({f:os.path.getsize(out+'/'+f) for f in('surfaces-c.webp','surfaces-n.webp')})
