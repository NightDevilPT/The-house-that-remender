# Clay in numbers: a shape is a list of soft balls, bones and holes; the skin gets wrinkles, veins and pores from noise.
import numpy as np, math
from numba import njit, prange
rng=np.random.default_rng(5)
PERM=np.concatenate([rng.permutation(256)]*3).astype(np.int64); GRAD=rng.normal(size=(256,3)); GRAD/=np.linalg.norm(GRAD,axis=1)[:,None]
@njit(fastmath=True,cache=True)
def noise(x,y,z):
    i=math.floor(x);j=math.floor(y);k=math.floor(z);u=x-i;v=y-j;w=z-k;a=int(i)&255;b=int(j)&255;c=int(k)&255
    fu=u*u*u*(u*(u*6-15)+10);fv=v*v*v*(v*(v*6-15)+10);fw=w*w*w*(w*(w*6-15)+10);r=0.
    for q in range(8):
        p=q&1;s=(q>>1)&1;t=(q>>2)&1;g=PERM[PERM[PERM[(a+p)&255]+((b+s)&255)]+((c+t)&255)]
        r+=(fu if p else 1-fu)*(fv if s else 1-fv)*(fw if t else 1-fw)*(GRAD[g,0]*(u-p)+GRAD[g,1]*(v-s)+GRAD[g,2]*(w-t))
    return r*1.5
@njit(fastmath=True,cache=True)
def fbm(x,y,z,o):
    r=0.;a=.5
    for i in range(o): r+=a*noise(x,y,z);x=x*2.03+3.1;y=y*2.03+7.7;z=z*2.03+1.3;a*=.5
    return r
@njit(fastmath=True,cache=True)
def ss(a,b,x):
    t=(x-a)/(b-a);t=0. if t<0 else 1. if t>1 else t;return t*t*(3-2*t)
# row: type(0 bar,1 egg), op(0 add,1 cut), k, mat, a xyz, b xyz (egg: radii), ra, rb, r00..r22
@njit(fastmath=True,cache=True)
def base(P,B,x,y,z):
    d=9.;m=0.;best=9.
    for i in range(P.shape[0]):
        q=P[i]
        # far away: skip
        bx=x-B[i,0];by=y-B[i,1];bz=z-B[i,2];far=math.sqrt(bx*bx+by*by+bz*bz)-B[i,3]
        if q[1]==0 and far>d+q[2]+.002: continue
        if q[1]==1 and -far<d-q[2]-.002 and far>0 and -far< d-q[2]: 
            if -far+q[2]<d: continue
        if q[0]==0:
            ax=x-q[4];ay=y-q[5];az=z-q[6];ex=q[7]-q[4];ey=q[8]-q[5];ez=q[9]-q[6];h=(ax*ex+ay*ey+az*ez)/(ex*ex+ey*ey+ez*ez+1e-12);h=0. if h<0 else 1. if h>1 else h
            dx=ax-ex*h;dy=ay-ey*h;dz=az-ez*h;e=math.sqrt(dx*dx+dy*dy+dz*dz)-(q[10]+(q[11]-q[10])*h)
        else:
            ax=x-q[4];ay=y-q[5];az=z-q[6];u=q[12]*ax+q[13]*ay+q[14]*az;v=q[15]*ax+q[16]*ay+q[17]*az;w=q[18]*ax+q[19]*ay+q[20]*az
            k0=math.sqrt((u/q[7])**2+(v/q[8])**2+(w/q[9])**2);k1=math.sqrt((u/q[7]**2)**2+(v/q[8]**2)**2+(w/q[9]**2)**2);e=k0*(k0-1)/k1 if k1>1e-9 else -min(q[7],q[8],q[9])
        k=q[2]
        if q[1]==0:
            if e<d: m=q[3]
            h=max(k-abs(d-e),0.)/k if k>0 else 0.;d=min(d,e)-h*h*k*.25
        else:
            e=-e;h=max(k-abs(d-e),0.)/k if k>0 else 0.
            if e>d-.001 : m=q[3] if q[3]>0 else m
            d=max(d,e)+h*h*k*.25
    return d,m
@njit(fastmath=True,cache=True)
def skin(x,y,z,D): # small relief, metres. D: wrinkles, veins, lumps, pores, scale
    w=fbm(x*26,y*26,z*26,2)
    a=1-abs(noise(x*85+w*3.2,y*150+w*3.2,z*85))*2.4; b=1-abs(noise(x*210+w*5,y*260,z*210+w*4))*2.4
    r=D[0]*(.00085*max(a,0.)**2+.00038*max(b,0.)**2)
    v=1-abs(noise(x*30+w*1.5+9,y*22+w*1.5,z*30))*9.; r+=D[1]*.0012*max(v,0.)*ss(-.1,.25,noise(x*14+4,y*14,z*14))
    r+=D[2]*.007*noise(x*42+3,y*42,z*42+8)+D[2]*.0014*noise(x*110,y*110+3,z*110)
    r+=D[3]*.00022*noise(x*560,y*560,z*560)
    s=noise(x*19+30,y*19,z*19+5)-.27
    r-=D[4]*.0030*ss(0,.10,s)*(1+.6*noise(x*230,y*230,z*230)) # sores: the skin is gone
    return r
@njit(fastmath=True,cache=True)
def full(P,B,D,x,y,z):
    d,m=base(P,B,x,y,z)
    if d>.03 or d<-.03: return d,m
    return d-skin(x,y,z,D)*(0.12 if m==2 else 0. if m==4 else .55 if m==1 else 1.),m
@njit(parallel=True,fastmath=True,cache=True)
def grid(P,B,D,o,s,nx,ny,nz):
    out=np.empty((nx,ny,nz),np.float32)
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz): out[i,j,k]=full(P,B,D,o[0]+i*s,o[1]+j*s,o[2]+k*s)[0]
    return out
@njit(fastmath=True,cache=True)
def normal(P,B,D,x,y,z,e=.0004):
    a=full(P,B,D,x+e,y,z)[0]-full(P,B,D,x-e,y,z)[0];b=full(P,B,D,x,y+e,z)[0]-full(P,B,D,x,y-e,z)[0];c=full(P,B,D,x,y,z+e)[0]-full(P,B,D,x,y,z-e)[0];l=math.sqrt(a*a+b*b+c*c)+1e-12
    return a/l,b/l,c/l
@njit(fastmath=True,cache=True)
def ao(P,B,D,x,y,z,nx,ny,nz):
    r=0.;w=1.
    for q in (.004,.010,.022,.045): r+=w*max(0.,q-base(P,B,x+nx*q,y+ny*q,z+nz*q)[0])/q;w*=.62
    return max(0.,1-r*.48)
@njit(fastmath=True,cache=True)
def paint(P,B,D,x,y,z,nx,ny,nz,o,m,burn): # colour (linear-ish sRGB 0..1) and wetness
    n=fbm(x*17,y*17,z*17,3);n2=fbm(x*60+5,y*60,z*60,3);w=fbm(x*26,y*26,z*26,2)
    r,g,b=.50,.445,.365
    t=ss(-.12,.22,n+.4*n2);r+=(.30-r)*t*.75;g+=(.245-g)*t*.75;b+=(.235-b)*t*.75            # bruised
    t=ss(.02,.22,fbm(x*9+40,y*9,z*9,3)+.3*n2);r+=(.33-r)*t*.6;g+=(.335-g)*t*.6;b+=(.25-b)*t*.6   # rotten green
    v=max(0.,1-abs(noise(x*30+w*1.5+9,y*22+w*1.5,z*30))*7.)*ss(-.1,.25,noise(x*14+4,y*14,z*14));r+=(.15-r)*v*.6;g+=(.14-g)*v*.6;b+=(.17-b)*v*.6
    v=max(0.,1-abs(noise(x*75+w*3,y*75+4,z*75))*9.);r*=1-.35*v;g*=1-.42*v;b*=1-.38*v
    s=ss(0,.10,noise(x*19+30,y*19,z*19+5)-.27)*D[4];s=min(1.,s);k=.7+.6*n2;r+=(.33*k-r)*s;g+=(.205*k-g)*s;b+=(.160*k-b)*s   # raw, dry and brown
    e=ss(0,.05,noise(x*19+30,y*19,z*19+5)-.17)*(1-s)*min(1.,D[4]);r*=1-.5*e;g*=1-.6*e;b*=1-.55*e
    wet=.35+.38*s
    if m==1: q=.7+.8*n2;r,g,b=.17*q,.075*q,.07*q;wet=.97                                        # inside of the mouth, gums
    if m==2: q=.8+.5*n2;r,g,b=.50*q,.41*q,.27*q;wet=.6                                          # teeth, claws and bare bone
    if m==3: q=.7+.6*n2;r,g,b=.09*q,.075*q,.065*q;wet=.55                                       # burnt horn
    c=ss(-.02,.42,burn+n*.9+.35*n2) if burn>0 else 0.
    if m!=2: r+=(.055-r)*c*.93;g+=(.045-g)*c*.93;b+=(.040-b)*c*.93;wet+=(.5-wet)*c
    if m==4:
        q=.8+.5*n2;r,g,b=.62*q,.60*q,.50*q;wet=1.;v=max(0.,1-abs(noise(x*260,y*260,z*260))*6.);r*=1-.5*v;g*=1-.65*v;b*=1-.65*v;o=.35+.65*o
    a=.16+.84*o;r*=a**.9;g*=a**1.15;b*=a**1.2
    return r,g,b,wet
@njit(parallel=True,fastmath=True,cache=True)
def shade(P,B,D,burn,O,Fw,Rt,Up,w,h,fov,L1,L2):
    img=np.zeros((h,w,3),np.float32)
    for j in prange(h):
        for i in range(w):
            u=(i+.5-w/2)/h*fov;v=(h/2-j-.5)/h*fov;dx=Fw[0]+Rt[0]*u+Up[0]*v;dy=Fw[1]+Rt[1]*u+Up[1]*v;dz=Fw[2]+Rt[2]*u+Up[2]*v;l=math.sqrt(dx*dx+dy*dy+dz*dz);dx/=l;dy/=l;dz/=l;t=0.;hit=False
            for q in range(160):
                d,m=full(P,B,D,O[0]+dx*t,O[1]+dy*t,O[2]+dz*t)
                if d<.0004: hit=True;break
                t+=d*.7
                if t>6: break
            if not hit: continue
            x=O[0]+dx*t;y=O[1]+dy*t;z=O[2]+dz*t;nx,ny,nz=normal(P,B,D,x,y,z);a=ao(P,B,D,x,y,z,nx,ny,nz);r,g,b,wet=paint(P,B,D,x,y,z,nx,ny,nz,a,m,burn)
            for L,c in ((L1,1.25),(L2,.35)):
                k=max(0.,nx*L[0]+ny*L[1]+nz*L[2]);hx=L[0]-dx;hy=L[1]-dy;hz=L[2]-dz;q=math.sqrt(hx*hx+hy*hy+hz*hz);sp=max(0.,(nx*hx+ny*hy+nz*hz)/q)**(10+60*wet)*wet*.5*a
                img[j,i,0]+=(r*r*(k+.04)+sp*k)*c;img[j,i,1]+=(g*g*(k+.04)+sp*k)*c;img[j,i,2]+=(b*b*(k+.04)+sp*k)*c
    return img
def rot(e):
    a,b,c=e;X=np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]);Y=np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]]);Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]);return Y@X@Z
class Clay:
    def __init__(s): s.r=[]
    def bar(s,a,b,ra,rb=None,k=.012,m=0,cut=0,both=False):
        rb=ra if rb is None else rb;s.r.append([0,cut,k,m,*a,*b,ra,rb]+[0]*9)
        if both: s.r.append([0,cut,k,m,-a[0],a[1],a[2],-b[0],b[1],b[2],ra,rb]+[0]*9)
        return s
    def line(s,pts,rs,**q):
        for i in range(len(pts)-1): s.bar(pts[i],pts[i+1],rs[i],rs[i+1],**q)
        return s
    def egg(s,c,r,e=(0,0,0),k=.012,m=0,cut=0,both=False):
        s.r.append([1,cut,k,m,*c,*r,0,0,*rot(e).T.ravel()])
        if both: s.r.append([1,cut,k,m,-c[0],c[1],c[2],*r,0,0,*rot((e[0],-e[1],-e[2])).T.ravel()])
        return s
    def done(s):
        P=np.array(s.r,float);B=np.zeros((len(P),4))
        for i,q in enumerate(P):
            if q[0]==0: c=(q[4:7]+q[7:10])/2;B[i]=[*c,np.linalg.norm(q[7:10]-q[4:7])/2+max(q[10],q[11])]
            else: B[i]=[*q[4:7],q[7:10].max()]
        return P,B
def look(clay,D,at,eye,fov,w,h,burn=0.,out='x.jpg',light=(.35,.55,.75)):
    from PIL import Image
    P,B=clay.done() if isinstance(clay,Clay) else clay;at=np.array(at,float);O=np.array(eye,float);F=at-O;F/=np.linalg.norm(F);R=np.cross(F,[0,1,0]);R/=np.linalg.norm(R);U=np.cross(R,F);n=lambda v:np.array(v,float)/np.linalg.norm(v)
    im=shade(P,B,np.array(D,float),burn,O,F,R,U,w,h,fov,n(light),n((-.8,.2,-.3)));im=np.clip(im*1.6,0,None);im=(im*(2.51*im+.03))/(im*(2.43*im+.59)+.14);a=Image.fromarray((np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8));a.save(out);return a
