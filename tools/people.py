# All living people of the story: the boy, his two friends, Mum, Dad and kind Sister Marta. Made from soft shapes (no scan, no ready model).
# python people.py <folder> <boy|girl|friend|dad|mum|marta> writes p-<name>.json with three moving faces: smile, sad, shut eyes.
# y is up, he looks along +z. Uses the surfaces of the villa, so he needs no pictures of his own.
import sys,json,base64
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter as gf
import bpy
OUT=sys.argv[1]
LAYER=dict(wood=2,cloth=7,plaster=3,metal=9)
nz=np.random.default_rng(3).normal(size=(64,64,64));nz=[gf(nz,s,mode='wrap') for s in(1.2,3)];nz=[n/n.std() for n in nz]
def noise(P,f,k=0): q=np.floor(P*f).astype(int)%64;t=(P*f)%1;o=0
def noise(P,f,k=0):
    q=P*f;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): o=o+nz[k][(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]*(t[...,0] if a else 1-t[...,0])*(t[...,1] if b else 1-t[...,1])*(t[...,2] if c else 1-t[...,2])
    return o
A=np.array;L=lambda v:np.linalg.norm(v,axis=-1)
def ell(P,c,r): q=(P-A(c))/A(r);k=L(q);return (k-1)*min(r)*(.6+.4*np.clip(k,0,1))
def cap(P,a,b,r0,r1): a,b=A(a,float),A(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return L(P-a-t[...,None]*d)-(r0+(r1-r0)*t)
def box(P,c,h,r=.0): q=np.abs(P-A(c))-A(h)+r;return L(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def su(*d,k=.02):
    o=d[0]
    for e in d[1:]: h=np.clip(.5+.5*(e-o)/k,0,1);o=e*(1-h)+o*h-k*h*(1-h)
    return o
cut=lambda a,b,k=.004:-su(-a,b,k=k)
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mirror=lambda P:np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1)
SH,EL,WR=A([.112,.925,-.012]),A([.160,.735,-.022]),A([.180,.560,.012]);HI,KN,AN=A([.062,.585,0]),A([.070,.325,.008]),A([.072,.075,-.012])
# ---- Shapes ----
def jacket(P):
    M=mirror(P);t=su(ell(P,(0,.86,-.008),(.116,.125,.074)),ell(P,(0,.72,-.004),(.101,.17,.074)),ell(P,(0,.60,-.004),(.124,.12,.092)),cap(M,(.03,.955,-.01),SH,.034,.040),k=.045)
    a=su(cap(M,SH,EL,.042,.036),cap(M,EL,WR+A([0,.012,0]),.036,.032),k=.02);d=su(t,a,k=.022)
    fold=.0045*np.sin(P[...,1]*150+4*noise(P,18)+M[...,0]*30)*(S(.07,0,np.abs(P[...,1]-.735))*(M[...,0]>.12)+.55*S(.05,0,np.abs(P[...,1]-.70))*(M[...,0]<.12))+.0032*noise(P,34)+.003*noise(P,60,1);d=d+fold
    d=np.maximum(d,.555+.012*np.sin(P[...,0]*22+P[...,2]*31)+.006*noise(P,50)-P[...,1]);d=cut(d,cap(P,(0,.90,.0),(0,1.2,.004),.044,.05));d=cut(d,cap(M,WR+A([0,-.03,.002]),WR+A([.0,.030,-.004]),.029,.027));d=cut(d,ell(P,(0,.53,0),(.108,.075,.076)))
    d=np.where((np.abs(P[...,0]-.004)<.0030)&(P[...,2]>0)&(P[...,1]<.93),d+.004,d)              # front edge
    for y in(.875,.80,.725): d=su(d,ell(P,(.018,y,float(front(y))),(.0085,.0085,.005)),k=.002)
    for s in(-1,1): d=su(d,box(P,(s*.066,.672,.068),(.028,.011,.010),.004),k=.004)
    lap=cap(M,(.030,.965,.040),(.022,.885,.082),.016,.020);return su(d,lap,k=.006)
def front(y): zs=np.linspace(.02,.16,140);Q=np.stack([0*zs+.03,0*zs+y,zs],-1);t=su(ell(Q,(0,.86,-.008),(.116,.125,.074)),ell(Q,(0,.72,-.004),(.101,.17,.074)),ell(Q,(0,.60,-.004),(.124,.12,.092)),k=.045);return zs[np.abs(t).argmin()]
def collar(P): M=mirror(P);return su(cap(M,(0,.968,-.040),(.040,.962,-.012),.014,.015),cap(M,(.040,.962,-.012),(.012,.950,.050),.015,.013),cap(M,(.018,.950,.050),(.030,.925,.060),.013,.006),k=.012)
def bow(P): M=mirror(P);return su(ell(M,(.018,.934,.066),(.016,.010,.006)),ell(P,(0,.934,.068),(.007,.008,.007)),cap(M,(.004,.93,.068),(.012,.895,.080),.005,.004),k=.005)
def trousers(P):
    M=mirror(P);d=su(ell(P,(0,.585,-.002),(.100,.085,.076)),cap(M,HI,KN+A([0,.03,0]),.062,.050),ell(M,KN+A([0,.012,0]),(.050,.050,.053)),k=.03);d=d+.004*np.sin(P[...,1]*120+5*noise(P,15)+9*M[...,0])*S(.16,0,np.abs(P[...,1]-.40))+.003*noise(P,40);return np.maximum(d,.283-P[...,1])
def socks(P): M=mirror(P);d=su(cap(M,KN+A([0,-.02,0]),(.071,.19,-.010),.040,.038),cap(M,(.071,.19,-.010),AN,.038,.030),k=.01);return d+.0022*np.sin(P[...,1]*330)*S(.20,.12,P[...,1])+.0006*np.sin(np.arctan2(M[...,0]-.07,P[...,2])*30)
def boots(P):
    M=mirror(P);d=su(cap(M,AN+A([0,.045,0]),AN,.036,.034),ell(M,(.072,.036,-.012),(.034,.036,.042)),cap(M,(.073,.032,.01),(.077,.026,.082),.031,.028),k=.018);d=np.maximum(d,.006-P[...,1]);sole=np.maximum(np.maximum(su(cap(M,(.072,.01,-.022),(.077,.01,.086),.036,.035)),P[...,1]-.014),-P[...,1]);lace=[cap(M,(.055,y,z),(.092,y,z),.0035,.0035) for y,z in((.056,.052),(.070,.036),(.086,.028),(.102,.026))];return su(d,sole,*lace,k=.003)

# ---- The face, in metres, the eyes at y = 0, the face looks along +z. F: what makes a face different ----
FACES=dict(
 boy=dict(s=.90,eye=1.20,nose=.72,jaw=.95,long=.86,cheek=1.15,brow=.0,lip=.95,skin='#b98d74',iris='#4a3320',browc='#3a2719',lipc='#9c5a4c',lash=.6,red=.55),
 girl=dict(s=.885,eye=1.24,nose=.66,jaw=.90,long=.85,cheek=1.15,brow=.0,lip=1.0,skin='#c09a80',iris='#4d5a34',browc='#6a4526',lipc='#a8604f',lash=1.,red=.6),
 friend=dict(s=.89,eye=1.14,nose=.80,jaw=1.02,long=.88,cheek=1.25,brow=.0,lip=.95,skin='#a37a60',iris='#35241a',browc='#1d1512',lipc='#8d5143',lash=.5,red=.4),
 dad=dict(s=1.03,eye=.98,nose=1.12,jaw=1.14,long=1.04,cheek=.92,brow=1.,lip=.9,skin='#ae8468',iris='#3d4a52',browc='#2a1d14',lipc='#8a5548',lash=.3,red=.35,stubble=1),
 mum=dict(s=.965,eye=1.10,nose=.88,jaw=.93,long=.97,cheek=1.02,brow=.1,lip=1.12,skin='#c0957b',iris='#4a3a22',browc='#3d291b',lipc='#a4574b',lash=1.,red=.5),
 marta=dict(s=.965,eye=1.08,nose=.92,jaw=.95,long=1.0,cheek=1.04,brow=.1,lip=1.0,skin='#c39c83',iris='#46607a',browc='#5b4029',lipc='#a5655a',lash=.7,red=.5))
def face(p,F):
    n,ey,jw,ch=F['nose'],F['eye'],F['jaw'],F['cheek'];q=p.copy();low=q[...,1]<0;q[...,1]=np.where(low,q[...,1]/F['long'],q[...,1]);M=mirror(q)
    d=su(ell(q,(0,.026,-.012),(.0745,.090,.096)),ell(q,(0,-.050,.016),(.0545*jw,.062,.066)),ell(M,(.040,-.036,.046),(.028*ch,.030*ch,.027)),ell(M,(.040*jw,-.066,.012),(.022,.024,.032)),k=.030)
    d=su(d,ell(q,(0,-.101,.056),(.021*jw,.0155,.0165)),k=.022);d=su(d,cap(M,(.010,.0225,.0775),(.046,.0175,.060),.0085+.002*F['brow'],.006),k=.014)
    d=cut(d,ell(M,(.031,-.0005,.0905),(.0205*ey**.5,.0125*ey**.5,.0155)),k=.013)
    d=su(d,cap(q,(0,.010,.0785),(0,-.026,.0860+.0085*n),.0072,.0078+.0018*n),k=.012);d=su(d,ell(q,(0,-.0325,.0885+.0095*n),(.0098*n**.4,.0088,.0095)),ell(M,(.0095*n**.5,-.0355,.0865+.003*n),(.0066,.0066,.0085)),k=.006);d=cut(d,ell(M,(.0058,-.0410,.0905+.004*n),(.0032,.0026,.0045)),k=.002)
    lw=.0235*F['lip']**.5;arc=lambda x:-.0675+.0016*np.clip(np.abs(x)/lw,0,1)**2
    d=su(d,ell(q,(0,-.066,.070),(.030,.020,.0185)),k=.016)
    yy=q[...,1]-arc(q[...,0]);L2=np.stack([q[...,0],yy,q[...,2]],-1);cup=.0014*np.exp(-(q[...,0]/.0045)**2)
    d=su(d,ell(L2+np.stack([0*cup,cup,0*cup],-1),(0,.0040,.0845),(lw,.0044*F['lip'],.0062)),ell(L2,(0,-.0052,.0838),(lw*.84,.0055*F['lip'],.0068)),k=.0045);d=cut(d,ell(L2,(0,0,.0905),(lw*1.02,.0011,.0085)),k=.0028)
    e=cut(ell(M,(.0765,-.012,-.010),(.0095,.031,.0185)),ell(M,(.0855,-.009,-.004),(.0080,.0185,.0105)),k=.005);d=su(d,e,k=.007)
    # lids: a thin shell over the eye ball with an opening like an almond
    r=EYE(F)[1];c=EYE(F)[0];b=M-A(c);u=b[...,0]/(.0148*ey);op=.0050*ey*np.sqrt(np.clip(1-u*u,0,1))*(1+.12*u);lid=np.where(u*u<1,np.maximum(L(b)-(r+.0017),-np.maximum(np.abs(b[...,1]-.0004)-op,-b[...,2]*0-1)),L(b)-(r+.0017));lid=np.where(b[...,2]>0,lid,L(b)-(r+.0017));d=su(d,lid,k=.0035)
    hole=np.maximum(np.maximum(np.abs(b[...,1]-.0004)-op,L(b)-(r+.012)),-b[...,2]+.002);d=np.where(u*u<1,cut(d,hole,k=.0012),d)
    return su(d,cap(q,(0,-.20/F['long'],-.030),(0,-.07,-.020),.0450*jw**.5,.047*jw**.5),k=.026)
EYE=lambda F:((.0310,0,.0668),.0128*F['eye']**.75)
def facecol(v,F):
    q=v.copy();q[:,1]=np.where(q[:,1]<0,q[:,1]/F['long'],q[:,1]);M=mirror(q);r=lambda p,w:np.exp(-(((M-A(p))/A(w))**2).sum(1));c=np.ones((len(v),3))*hx(F['skin']);mix=lambda c,h,k:c*(1-k[:,None])+hx(h)*k[:,None]
    c*=(1+.10*noise(v,40)*.5+.05*noise(v,110,1))[:,None];c=mix(c,'#b0503f',F['red']*.42*(r((.042,-.030,.055),(.020,.018,.05))+.8*r((0,-.036,.10),(.013,.011,.02))+.6*r((.078,-.01,0),(.010,.03,.03))).clip(0,1));c=mix(c,'#5b3a35',.50*r((.031,.0,.075),(.021,.0125,.03)));c=mix(c,'#6a463c',.35*r((.020,-.014,.08),(.014,.006,.03)))
    x=q[:,0];lw=.0235*F['lip']**.5;ya=q[:,1]+.0675-.0016*np.clip(np.abs(x)/lw,0,1)**2;ins=S(1.08,.86,np.sqrt((x/lw)**2+((ya+.0008)/(.0088*F['lip']))**2))*(q[:,2]>.06);c=mix(c,F['lipc'],.92*ins);ln=np.exp(-(ya/.0014)**2)*S(lw*1.08,lw*.8,np.abs(x))*(q[:,2]>.06);c=mix(c,'#3a1d18',.75*ln)
    t=(M[:,0]-.012)/.036;by=.0235+.0062*np.sin(np.clip(t,0,1)*2.4)-.004*np.clip(t,0,1);w=(.0032+.0016*F['brow'])*(1.05-.6*np.clip(t,0,1));br=np.exp(-((q[:,1]-by)/w)**4)*S(-.10,.06,t)*S(1.06,.88,t)*(q[:,2]>.03);c=mix(c,F['browc'],(.88*br*(1+.12*noise(v,130,1))).clip(0,1))
    b=M-A(EYE(F)[0]);u=b[:,0]/(.0148*F['eye']);op=.0050*F['eye']*np.sqrt(np.clip(1-u*u,0,1));edge=np.exp(-((b[:,1]-.0004-op)/.0013)**2)*(u*u<1.15)*(b[:,2]>0);c=mix(c,'#1a100c',np.clip(.55+.45*F['lash'],0,1)*edge);edge=np.exp(-((b[:,1]-.0004+op)/.0010)**2)*(u*u<1)*(b[:,2]>0);c=mix(c,'#6a3c33',.55*edge)
    if F.get('stubble'): k=S(-.022,-.060,q[:,1])*S(-.03,.02,q[:,2])*(.75+.35*noise(v,90,1)).clip(0,1);k=np.maximum(k*.42,.80*np.exp(-((q[:,1]+.0535-.10*0*x)/.0052)**2)*S(.031,.022,np.abs(x))*(q[:,2]>.06));c=mix(c,'#2c211a',k*(1-ins))
    c*=(1-.28*S(-.10,-.15,q[:,1]))[:,None];c=mix(c,'#4c3a30',.35*S(.8,1.9,noise(v,16)));return np.clip(c,0,1)
# how the face moves: each gives the way of every point
def morphs(v,F):
    q=v.copy();q[:,1]=np.where(q[:,1]<0,q[:,1]/F['long'],q[:,1]);M=mirror(q);sg=np.sign(v[:,0]);r=lambda p,w:np.exp(-(((M-A(p))/A(w))**2).sum(1));vec=lambda k,x,y,z:np.stack([k*x*sg,k*y,k*z],1);lw=.0235*F['lip']**.5
    cor=r((lw,-.0665,.078),(.0115,.0095,.03));che=r((.042,-.034,.058),(.018,.016,.03));smile=vec(cor,.0052,.0068,-.0024)+vec(che,.0010,.0036,.0030)+vec(r((.031,-.010,.08),(.016,.005,.02)),0,.0014,.0004)+vec(r((0,-.070,.085),(.012,.010,.02)),0,-.0012,0)
    inn=r((.013,.026,.08),(.0115,.011,.03));out=r((.043,.022,.065),(.013,.011,.03));sad=vec(cor,-.0014,-.0060,0)+vec(inn,-.0016,.0062,.0005)+vec(out,.0004,-.0034,0)+vec(r((0,-.074,.085),(.013,.007,.02)),0,.0020,.0012)
    b=M-A(EYE(F)[0]);R=EYE(F)[1];d=L(b);near=S(R+.0060,R+.0028,d)*(b[:,2]>-.002);an=np.arctan2(b[:,1]-.0004,np.maximum(b[:,2],1e-5));u=np.clip(b[:,0]/(.0148*F['eye']),-1,1);op=np.arcsin(np.clip(.0050*F['eye']*np.sqrt(1-u*u)/R,0,.95));top=1.05
    k=np.where(an>0,np.clip((top-an)/np.maximum(top-op,.05),0,1),0)*near;na=an-k*(op*1.80);rr=np.hypot(b[:,1]-.0004,b[:,2]);blink=np.stack([0*k,rr*np.sin(na)-rr*np.sin(an),rr*np.cos(na)-rr*np.cos(an)],1)*(k>0)[:,None]
    return [m*A([1,1,1]) for m in(smile,sad,blink)]
def eyeball(F): # rings, so that iris and pupil have a clean edge
    (x,y,z),r=EYE(F);rings=[0,.10,.22,.225,.36,.50,.505,.545,.55,.9,1.3,1.75];V=[];C=[];T=[];n=22;ic=hx(F['iris'])
    for g in(-1,1):
        base=len(V)
        for i,a in enumerate(rings):
            for j in range(n):
                t=j/n*2*np.pi;V.append([g*x+r*np.sin(a)*np.cos(t),y+r*np.sin(a)*np.sin(t),z+r*np.cos(a)*(1.0 if a>.55 else 1.0)]);C.append(A([.004,.004,.004]) if i<3 else ic*(1.5 if i<5 else .9)*(1+.25*np.sin(t*9)) if i<6 else ic*.25 if i<8 else hx('#c9bfb2')*(1-.35*max(0,np.sin(t))-.25*max(0,a-.9)))
        for i in range(len(rings)-1):
            for j in range(n): a,b,c,d=base+i*n+j,base+i*n+(j+1)%n,base+(i+1)*n+j,base+(i+1)*n+(j+1)%n;T+=[(a,c,b),(b,c,d)]
        k=len(V);a=.30
        for j in range(8): t=j/8*2*np.pi;V.append([g*x-.0032+.0017*np.cos(t),.0040+.0017*np.sin(t),0]);v=V[-1];v[2]=z+np.sqrt(max(0,(r+.0002)**2-(v[0]-g*x)**2-v[1]**2));C.append(A([.95,.95,.95]))
        T+=[(k,k+j,k+j+1) for j in range(1,7)]
    return A(V),np.clip(A(C),0,1),A(T)
# ---- Hair, cap and veil, in the same space as the face ----
def scalp(p,g=.010): return ell(p,(0,.030,-.014),(.0745+g,.090+g,.096+g))
def locks(p,n,w,a=.0016): return a*np.sin(np.arctan2(p[...,0],p[...,2]+.02)*n+4*noise(p,24))+w*noise(p,70,1)
def shorthair(p,seed=5,part=.02,length=1.,up=0.): # side parting
    x,y,z=p[...,0],p[...,1],p[...,2];ax=np.abs(x);line=.052+up+(.012+up*.4)*S(.02,.055,ax)-.075*S(.052,.074,ax)-.135*S(-.005,-.060,z)*1.0;d=np.maximum(scalp(p,.0105*length),(line-y)*.8);rg=np.random.default_rng(seed);l=[]
    for i in range(26):
        a=(i/25-.5)*2.0;s0=A([np.sin(a)*.074,.072+up*.9+.012*np.cos(a*1.5),np.cos(a)*(.078-up*.8)]);dx=.030*(1 if s0[0]>part else -1)+rg.uniform(-.008,.008);q=s0+A([dx*(.55+up*40)*(1-.85*abs(np.sin(a))),-rg.uniform(.010,.030)*length*(1-up*38),.010*np.cos(a)]);l.append(cap(p,s0+A([0,.010,-.012]),q,.0125,.0035))
    for i in range(16): a=np.pi*(.55+.9*i/15);s0=A([np.sin(a)*.078,-.020,np.cos(a)*.088-.018]);l.append(cap(p,s0,s0+A([rg.uniform(-.006,.006),-rg.uniform(.015,.035),0]),.012,.0035))
    return su(d,*l,k=.007)+locks(p,58,.0010)
def bun(p): # parted in the middle, a knot behind
    M=mirror(p);x,y,z=M[...,0],p[...,1],p[...,2];line=.060-.036*S(.0,.050,x)-.062*S(.048,.076,x)-.09*S(-.02,-.075,z);d=np.maximum(scalp(p,.0135),(line-y)*.75);d=su(d,cap(M,(.052,.050,.045),(.080,-.006,-.012),.019,.015),cap(M,(.080,-.006,-.012),(.030,-.030,-.095),.017,.018),k=.016);d=su(d,ell(p,(0,-.012,-.128),(.046,.042,.034)),k=.012)-0;l=[cap(M,(.066,.012,.040),(.071,-.052,.030),.0040,.0016)]
    ang=np.arctan2(y-.03,z+.02);return su(d+.0016*np.sin(ang*0+x*330+2.5*noise(p,14))*S(.0,.02,x),*l,k=.004)+.0006*noise(p,60,1)
def bob(p): # two plaits and a fringe
    M=mirror(p);x,y,z=M[...,0],p[...,1],p[...,2];line=.030+.004*np.sin(p[...,0]*260)-.045*S(.046,.076,x)-.075*S(-.01,-.07,z);d=np.maximum(scalp(p,.0125),(line-y)*.8);d=su(d,cap(M,(.070,.0,-.012),(.092,-.045,-.018),.020,.018),k=.014);l=[ell(M,(.096+.004*i,-.062-.026*i,-.012+.002*i),(.0165-.0009*i,.0185,.0155-.0008*i)) for i in range(5)]+[cap(M,(.116,-.182,.0),(.121,-.212,.004),.011,.004)];return su(d,*l,k=.006)+locks(p,60,.0010)
def messy(p): # thick short hair without a parting
    x,y,z=p[...,0],p[...,1],p[...,2];ax=np.abs(x);d=np.maximum(scalp(p,.013),(.050-.085*S(.050,.076,ax)-.10*S(-.005,-.06,z)-y)*.8);rg=np.random.default_rng(9);l=[]
    for i in range(46): a=rg.uniform(-3.1,3.1);h=rg.uniform(.035,.115);R=np.sqrt(max(0,1-((h-.03)/.10)**2));s0=A([np.sin(a)*.078*R,h,np.cos(a)*.090*R-.014]);l.append(cap(p,s0,s0+A([rg.uniform(-.018,.018),rg.uniform(-.018,.008),.012*np.cos(a)]),.0125,.004))
    return su(d,*l,k=.006)+.0012*noise(p,70,1)
def flatcap(p):
    P=p+A([0,1.078,-.006]);d=su(ell(P,(0,1.178,-.022),(.108,.036,.112)),ell(P,(0,1.158,-.012),(.091,.026,.098)),k=.02)+.004*np.cos(np.arctan2(P[...,0],P[...,2]+.02)*8)*S(.03,.09,L(P[...,[0,2]]));d=np.maximum(d,1.142-P[...,1]);b=np.maximum(ell(P,(0,1.146,.052),(.076,.020,.080)),-ell(P,(0,1.137,.046),(.078,.015,.082)));return su(d,b,ell(P,(0,1.216,-.022),(.010,.006,.010)),k=.006)+.0012*noise(P,60)
def coif(p): # white cloth round the face, over throat and shoulders
    M=mirror(p);d=su(scalp(p,.0085)+.008*S(.075,.095,p[...,1]),ell(p,(0,-.055,.010),(.069,.080,.080)),k=.02);d=su(d,cap(p,(0,-.10,-.012),(0,-.160,-.022),.062,.074),k=.03);d=su(d,ell(p,(0,-.215,-.022),(.155,.066,.128)),k=.035);d=d+.0020*np.sin(p[...,1]*190+3*noise(p,20)+M[...,0]*40)*S(-.07,-.11,p[...,1])+.0008*noise(p,60,1);return cut(d,ell(p,(0,-.020,.115),(.0560,.0850,.108)),k=.006)
def veil(p):
    M=mirror(p);z=p[...,2];d=su(scalp(p,.0255),cap(p,(0,.0,-.045),(0,-.13,-.070),.098,.120),cap(M,(.030,-.13,-.075),(.075,-.42,-.110),.105,.105),k=.05);d=np.maximum(d,-(.05*S(.0,.06,p[...,1])+su(scalp(p,.0165),cap(p,(0,.0,-.035),(0,-.13,-.055),.088,.108),cap(M,(.030,-.13,-.055),(.075,-.44,-.080),.100,.100),k=.05)))
    front=(z-(.040-.34*np.clip(.055-p[...,1],0,.16)))*.8;d=np.maximum(d,np.where(p[...,1]>.058,-1,front));d=np.maximum(d,-.43-p[...,1]+.006*np.sin(p[...,0]*60));return d+.0042*np.sin(np.arctan2(p[...,0],z+.05)*17+2*noise(p,12))*S(.02,-.10,p[...,1])+.0008*noise(p,60,1)
def hand(P):
    M=mirror(P);o=[ell(M,WR+A([.004,-.036,.006]),(.013,.030,.024))]
    for i,(z,l) in enumerate(((.027,.042),(.013,.047),(-.001,.044),(-.014,.034))): b=WR+A([.004,-.060,z]);m=b+A([.000,-l*.55,.002]);e=m+A([-.008,-l*.45,.003]);o+=[cap(M,b+A([0,.012,0]),m,.0068,.0062),cap(M,m,e,.0062,.0050)]
    o+=[cap(M,WR+A([.0,-.018,.020]),WR+A([-.004,-.045,.038]),.0085,.0070),cap(M,WR+A([-.004,-.045,.038]),WR+A([-.008,-.064,.040]),.0070,.0055),cap(M,WR+A([-.003,.03,-.004]),WR,.019,.017)];return su(*o,k=.006)
bones=[('hips',-1,(0,.60,0)),('spine',0,(0,.70,0)),('chest',1,(0,.83,-.005)),('neck',2,(0,.955,-.018)),('head',3,(0,1.03,-.010))]
for s,g in(('left',1),('right',-1)):
    m=lambda v:(v[0]*g,v[1],v[2]);n=len(bones);bones+=[(s+'arm',2,m(SH)),(s+'forearm',n,m(EL)),(s+'hand',n+1,m(WR)),(s+'upleg',0,m(HI)),(s+'leg',n+3,m(KN)),(s+'foot',n+4,m(AN))]
BI={b[0]:i for i,b in enumerate(bones)}
def limb(P,ch,w): # share of each bone along a chain of joints, soft at each joint
    W=np.zeros((len(P),len(bones)))
    k=[S(w,-w,(P-A(bones[BI[b]][2]))@d) for b,d in ch[1:]];r=np.ones(len(P))
    for (b,_),q in zip(ch[:-1],k): W[:,BI[b]]+=r*(1-q);r=r*q
    W[:,BI[ch[-1][0]]]+=r;return W
def weights(P,kind):
    up=A([0,1.,0]);out=np.zeros((len(P),len(bones)));T=limb(P,[('head',up),('head',up),('neck',up),('chest',up),('spine',up)],.03) if 0 else None
    y=P[:,1];a,b,c,d=S(.66,.74,y),S(.79,.87,y),S(.94,.965,y),S(1.0,1.04,y);tr=np.zeros_like(out);tr[:,0]=1-a;tr[:,1]=a*(1-b);tr[:,2]=b*(1-c);tr[:,3]=c*(1-d);tr[:,4]=d
    if kind=='head': out[:,4]=S(.985,1.03,y);out[:,3]=(1-out[:,4])*S(.94,.965,y);out[:,2]=1-out[:,4]-out[:,3];return out
    if kind=='jacket': tr[:,2]+=tr[:,3]+tr[:,4];tr[:,3:5]=0
    for s,g in(('left',1),('right',-1)):
        m=lambda v:v*A([g,1,1]);side=P[:,0]*g>0
        if kind in('jacket','hand'):
            d1=m(EL-SH);d1/=np.linalg.norm(d1);n=A([g*.86,.18,0.]);xa=np.abs(P[:,0]);ed=np.interp(y,[.56,.735,.835],[.137,.114,.100]);ar=np.where(y<.835,S(-.007,.007,xa-ed),S(-.007-.02*S(.835,.90,y),.007+.018*S(.835,.90,y),xa-ed)) if kind=='jacket' else np.ones(len(P));ar=np.where(side,ar,0)
            e=S(.03,-.03,(P-m(EL))@A([0,1.,0]));h=S(.012,-.012,(P-m(WR))@A([0,1.,0])) if kind=='hand' else 0*e
            tr*=(1-ar)[:,None];tr[:,BI[s+'arm']]+=ar*(1-e);tr[:,BI[s+'forearm']]+=ar*e*(1-h);tr[:,BI[s+'hand']]+=ar*e*h
        else:
            l=np.where(side,S(.62,.53,y),0)*S(-.004,.016,P[:,0]*g) if kind=='trousers' else np.where(side,1.,0);k=S(.355,.295,y);f=S(.105,.065,y)
            tr*=(1-l)[:,None];tr[:,BI[s+'upleg']]+=l*(1-k);tr[:,BI[s+'leg']]+=l*k*(1-f);tr[:,BI[s+'foot']]+=l*k*f
    return tr

# ---- Grown people: the joints in metres, and clothes ----
def joints(H,sw,hw): k=H/1.80;return dict(SH=A([sw,1.475*k,-.015]),EL=A([sw+.048,1.185*k,-.022]),WR=A([sw+.072,.935*k,.020]),HI=A([hw,.930*k,0]),KN=A([hw+.004,.500*k,.010]),AN=A([hw+.004,.092*k,-.018]),SP=1.06*k,CH=1.25*k,NK=1.520*k,HD=1.595*k,EYE=1.690*k,k=k)
def mansuit(P,J,g=0.):
    k=J['k'];return su(ell(P,(0,1.355*k,-.012),(.158+g,.180,.108+g)),ell(P,(0,1.13*k,-.004),(.138+g,.19,.100+g)),ell(P,(0,.985*k,-.004),(.146+g,.12,.106+g)),cap(mirror(P),(.045,1.500*k,-.018),J['SH']+A([-.012,-.006,0]),.050+g,.056+g),k=.06)
def ladybody(P,J,g=0.):
    k=J['k'];M=mirror(P);return su(ell(P,(0,1.36*k,-.012),(.130+g,.165,.092+g)),ell(M,(.058,1.335*k,.058),(.058+g,.060,.050+g)),ell(P,(0,1.14*k,-.006),(.112+g,.15,.082+g)),ell(P,(0,.965*k,-.004),(.148+g,.13,.110+g)),cap(M,(.04,1.498*k,-.018),J['SH']+A([-.012,-.004,0]),.040+g,.046+g),k=.055)
def arms(P,J,a,b,c,end=.0): M=mirror(P);return su(cap(M,J['SH'],J['EL'],a,b),cap(M,J['EL'],J['WR']+A([0,.012+end,0]),b,c),k=.02)
def folds(P,J,a=1.): M=mirror(P);k=J['k'];return a*(.0055*np.sin(P[...,1]*105+4*noise(P,13)+M[...,0]*24)*(S(.10,0,np.abs(P[...,1]-J['EL'][1]))*(M[...,0]>J['SH'][0]-.01)+.5*S(.08,0,np.abs(P[...,1]-1.10*k))*(M[...,0]<J['SH'][0]-.01))+.0035*noise(P,24)+.002*noise(P,60,1))
def hollow(P,J,end=0.): M=mirror(P);w=J['WR'];return cap(M,w+A([0,-.04+end,.002]),w+A([0,.035+end,-.004]),.031,.029)
def shirt(P,J): d=su(mansuit(P,J),arms(P,J,.057,.049,.041),k=.028)+folds(P,J);d=np.maximum(d,1.0*J['k']-P[...,1]);d=cut(d,hollow(P,J),k=.004);return cut(d,cap(P,(0,1.49*J['k'],.010),(0,1.75,.02),.055,.07),k=.004)
def waistcoat(P,J):
    k=J['k'];M=mirror(P);d=np.maximum(mansuit(P,J,.0085)+folds(P,J,.45),M[...,0]-(.148+.06*S(1.26*k,1.12*k,P[...,1])-.05*S(1.36*k,1.52*k,P[...,1])));d=np.maximum(d,(.930*k-.05*np.clip(1-M[...,0]/.05,0,1))-P[...,1]);y=P[...,1]/k;V=M[...,0]-.085*np.clip((y-1.255)/.24,0,1);d=np.where((P[...,2]>0)&(y>1.25),np.maximum(d,-V*.85),d);d=np.maximum(d,P[...,1]-1.525*k);d=np.where((np.abs(P[...,0]-.006)<.003)&(P[...,2]>0),d+.004,d);return d
def collarA(P,J): k=J['k'];Q=(P-A([0,1.508*k,.0]))/1.42+A([0,.955,-.002]);return collar(Q)*1.42
def tie(P,J): k=J['k'];z=.092;return su(ell(P,(0,1.478*k,.072),(.016,.017,.013)),cap(P,(0,1.46*k,.082),(0,1.30*k,z+.010),.011,.019),k=.006)
def slacks(P,J):
    k=J['k'];M=mirror(P);h,n,a=J['HI'],J['KN'],J['AN'];d=su(ell(P,(0,.965*k,-.004),(.148,.115,.108)),cap(M,h+A([0,-.02,0]),n,.086,.064),cap(M,n,a+A([0,.03,0]),.062,.054),k=.045);d=d+.0065*np.sin(P[...,1]*80+5*noise(P,10)+7*M[...,0])*(S(.14,0,np.abs(P[...,1]-n[1]))+S(.12,0,np.abs(P[...,1]-.11*k)))+.003*noise(P,28);d=np.maximum(d,P[...,1]-1.015*k);return np.maximum(d,.058*k-P[...,1])
def shoes(P,J,s): M=mirror(P);c=A([.072,.0,-.012]);Q=(M-A([J['AN'][0],0,J['AN'][2]]))/s+c;return np.maximum(boots(Q),Q[...,1]-.092)*s
def handA(P,J,s): M=mirror(P);return hand((M-J['WR'])/s+WR)*s
def gown(P,J,g,low,wide,n=15,deep=.010): # from the waist down: folds that open to the hem
    k=J['k'];y=P[...,1];t=np.clip((1.04*k-y)/(1.04*k-low),0,1);r=L(np.stack([P[...,0],P[...,2]*1.18],-1));R=np.interp(t,[0,.12,.30,1],[.112+g,.142+g,.165+g,wide]);a=np.arctan2(P[...,0],P[...,2]);R=R+deep*t*(np.sin(a*n+1.5*noise(P,5))+.4*np.sin(a*n*2.3));d=(r-R)*.85;d=np.maximum(d,y-1.06*k);d=np.maximum(d,low-y);return np.maximum(d,-np.maximum(r-R+.045,y-(low+.05)))+.0022*noise(P,26)
def blouse(P,J): d=su(ladybody(P,J),arms(P,J,.049,.042,.036),k=.026)+folds(P,J,.8);d=np.maximum(d,1.0*J['k']-P[...,1]);d=cut(d,hollow(P,J),k=.004);return cut(d,cap(P,(0,1.485*J['k'],.012),(0,1.75,.02),.050,.07),k=.004)
def cardigan(P,J): # an open woollen jacket over the dress
    k=J['k'];M=mirror(P);d=su(ladybody(P,J,.010),arms(P,J,.057,.050,.043,.03),k=.028)+folds(P,J,.8)*.6;d=np.maximum(d,.90*k-P[...,1]);d=cut(d,hollow(P,J,.03),k=.004);y=P[...,1]/k;op=.040+.030*np.clip((1.45-y)/.5,0,1);d=np.where(P[...,2]>0,np.maximum(d,(op-M[...,0])*.9),d);return cut(d,cap(P,(0,1.47*k,.012),(0,1.75,.02),.062,.08),k=.005)
def habit(P,J): d=su(ladybody(P,J,.010),su(cap(mirror(P),J['SH'],J['EL'],.054,.056),cap(mirror(P),J['EL'],J['WR']+A([0,.0,0]),.056,.078),k=.02),k=.03)+folds(P,J,1.1);d=np.maximum(d,1.0*J['k']-P[...,1]);M=mirror(P);w=J['WR'];d=cut(d,cap(M,w+A([0,-.06,.004]),w+A([-.004,.07,-.006]),.070,.050),k=.004);return cut(d,cap(P,(0,1.50*J['k'],.012),(0,1.75,.02),.055,.07),k=.004)
def scapular(P,J): # the long cloth in front and behind
    k=J['k'];y=P[...,1];up=ladybody(P,J,.022);t=np.clip((1.04*k-y)/(.84*k),0,1);R=np.interp(t,[0,.12,.30,1],[.138,.172,.199,.303]);r=L(np.stack([P[...,0],P[...,2]*1.18],-1));dn=(r-R)*.85;d=np.where(y>1.04*k,up,dn);d=np.maximum(np.maximum(d,-(d+.020)),np.abs(P[...,0])-(.100+.012*t));d=np.maximum(d,.20*k-y);return np.maximum(d,y-1.50*k)+.0016*noise(P,24)
def pendant(P,J): k=J['k'];z=.150;c=A([0,1.235*k,z]);return np.minimum(box(P,c,(.0062,.038,.004),.002),box(P,c+A([0,.013,0]),(.024,.0062,.004),.002))
def toChild(v,J): # an adult point in the space of the child, so that both use the same weights
    ys=[0,J['AN'][1],J['KN'][1],J['HI'][1],J['SP'],J['CH'],J['SH'][1],J['NK'],J['HD'],J['HD']+.3];yc=[0,AN[1],KN[1],HI[1],.70,.83,SH[1],.955,1.03,1.25];y=np.interp(v[:,1],ys,yc);ax=np.interp(v[:,1],[J['WR'][1],J['EL'][1],J['SH'][1]],[J['WR'][0],J['EL'][0],J['SH'][0]]);cx=np.interp(v[:,1],[J['WR'][1],J['EL'][1],J['SH'][1]],[WR[0],EL[0],SH[0]]);return np.stack([v[:,0]*cx/ax,y,v[:,2]*.75],1)
def adultbones(J):
    b=[('hips',-1,(0,.950*J['k'],0)),('spine',0,(0,J['SP'],0)),('chest',1,(0,J['CH'],-.008)),('neck',2,(0,J['NK'],-.025)),('head',3,(0,J['HD'],-.012))]
    for s,g in(('left',1),('right',-1)):
        m=lambda v:(v[0]*g,v[1],v[2]);n=len(b);b+=[(s+'arm',2,m(J['SH'])),(s+'forearm',n,m(J['EL'])),(s+'hand',n+1,m(J['WR'])),(s+'upleg',0,m(J['HI'])),(s+'leg',n+3,m(J['KN'])),(s+'foot',n+4,m(J['AN']))]
    return b
PP=[];NN=[];CC=[];UU=[];LY=[];WW=[];TT=[];MM=[];n0=0
WT=lambda v,kind:weights(v,kind)
def part(name,f,lo,hi,h,tris,kind,layer,col,uv=1.):
    global n0
    ax=[np.arange(a-.012,b+.012+h,h) for a,b in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);D=f(G);v,fc,_,_=marching_cubes(D,0,spacing=(h,)*3);v=v+A([a[0] for a in ax])
    me=bpy.data.meshes.new(name);me.from_pydata(v.tolist(),[],fc[:,::-1].tolist());o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(fc));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=A([q.co[:] for q in e.vertices]);t=[]
    for p in e.polygons: q=list(p.vertices);t+=[(q[0],q[i],q[i+1]) for i in range(1,len(q)-1)]
    t=A(t);E=.0015;N=np.stack([f(v+E*A(d))-f(v-E*A(d)) for d in((1,0,0),(0,1,0),(0,0,1))],-1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    fl=np.einsum('ij,ij->i',np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),N[t].sum(1))<0;t[fl]=t[fl][:,::-1]
    c=col(v);W=WT(v,kind);W/=W.sum(1)[:,None]
    PP.append(v);NN.append(N);CC.append(c);UU.append(np.stack([v[:,0]+v[:,2]*.8,v[:,1]],1)*uv);LY.append(np.full(len(v),LAYER[layer]));WW.append(W);TT.append(t+n0);n0+=len(v);print(name,len(v),'points',len(t),'triangles')
hx=lambda h:A([(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)])
def tint(h,amt=.25,low=None): # cloth with dust, and scorched hems
    def g(v):
        c=np.ones((len(v),3))*hx(h);c*=(1+amt*noise(v,22)*.5+amt*.4*noise(v,60,1))[:,None]
        if low is not None: b=S(low+.045,low-.005,v[:,1]+.016*noise(v,26));c=c*(1-b[:,None])+hx('#15110f')*b[:,None]
        return np.clip(c,0,1)
    return g
SKIN='#b98d74'
def cuff(v): return np.ones((len(v),3))*hx(SKIN)*.86*(1-.3*S(.3,1.4,noise(v,40)))[:,None]
def coat(v): # dark edge where it closes, dark buttons
    c=tint('#3f3d36',.3,.60)(v);e=np.exp(-((v[:,0]-.006)/.0045)**2)*(v[:,2]>.02)*(v[:,1]<.93);c*=(1-.6*e)[:,None]
    for y in(.875,.80,.725): c[np.hypot(v[:,0]-.018,v[:,1]-y)+(v[:,2]<.02)<.011]=hx('#14100c')
    return c

def skirt(v,J=None): # the hem follows the legs
    k,h,n=(J['k'],J['HI'][1],J['KN'][1]) if J else (1,HI[1],KN[1]);W=np.zeros((len(v),len(bones)));y=v[:,1];l=S(h,h-.55*(h-n),y)*.78;q=S(n+.14*k,n-.14*k,y)*.75;L1=S(-.09*k,.09*k,v[:,0]);W[:,0]=1-l
    for s,g in(('left',L1),('right',1-L1)): W[:,BI[s+'upleg']]=l*(1-q)*g;W[:,BI[s+'leg']]=l*q*g
    return W
def headparts(who,C,hat): # C: the point between the eyes, in the space of the body
    F=FACES[who];s=F['s'];C=A(C);T=lambda P:(P-C)/s;at=lambda f:(lambda P:f(T(P))*s);co=lambda f:(lambda v:f(T(v)));a,b=C+A([-.10,-.17,-.115])*s,C+A([.10,.135,.115])*s
    first=len(PP);n=sum(len(p) for p in PP);part('head',at(lambda p:face(p,F)),a,b,.00215*s,9000,'head','plaster',co(lambda v:facecol(v,F)),.1);MM.extend((n,m*s) for m in [morphs(T(PP[first]),F)])if 0 else MM.append((n,[m*s for m in morphs(T(PP[first]),F)]))
    global n0
    v,c,t=eyeball(F);v=v*s+C;N=v-(np.where(v[:,0:1]>0,1,-1)*A([[EYE(F)[0][0],0,0]])*s+A([[0,0,EYE(F)[0][2]]])*s+C);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;W=np.zeros((len(v),len(bones)));W[:,4]=1;PP.append(v);NN.append(N);CC.append(c);UU.append(v[:,:2]*.02);LY.append(np.full(len(v),13));WW.append(W);TT.append(t+n0);n0+=len(v)
    for name,f,lo,hi,h,tr,layer,col in hat: part(name,at(f),C+A(lo)*s,C+A(hi)*s,h,tr,'head' if name!='coif' else 'coif',layer,col)
HAIR=lambda c:tint(c,.35);BOX=((-.10,-.12,-.17),(.10,.145,.12))
def save(name,bones):
    P,N,C,U,Y,W,T=[np.concatenate(x) for x in(PP,NN,CC,UU,LY,WW,TT)];o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1)[:,None];e=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();n,ms=MM[0]
    json.dump(dict(k=16000,p=e(np.round(P*16000),'<i2'),n=e(np.round(N*127),'i1'),uv=e(np.round(U*10000),'<i2'),l=e(Y,'u1'),c=e(np.round(np.sqrt(np.clip(C,0,1))*255),'u1'),si=e(o,'u1'),sw=e(np.round(w*255),'u1'),i=e(T,'<u2'),m=dict(at=n,n=len(ms[0]),k=9000,d=[e(np.round(np.clip(q,-.014,.014)*9000),'i1') for q in ms]),bones=[[b[0],b[1],[round(float(x),4) for x in b[2]]] for b in bones]),open(OUT+f'/p-{name}.json','w'));import os;print(name,len(P),'points',len(T),'triangles',os.path.getsize(OUT+f'/p-{name}.json'))
def kid(who):
    global SKIN;SKIN=FACES[who]['skin'];E=(0,1.098,-.004)
    if who=='girl':
        def dress(P): r=L(np.stack([P[...,0],P[...,2]*1.15],-1));y=P[...,1];t=np.clip((.70-y)/.37,0,1);a=np.arctan2(P[...,0],P[...,2]);R=.100+.085*t+.007*t*np.sin(a*13+1.5*noise(P,7));d=np.maximum(np.maximum((r-R)*.85,y-.71),.335-y);return np.maximum(d,-np.maximum(r-R+.035,y-.37))+.002*noise(P,30)
        global WT;old=WT;WT=lambda v,kind:skirt(v) if kind=='skirt' else old(v,kind)
        part('jacket',lambda P:np.maximum(jacket(P),.66-P[...,1]),(-.25,.60,-.14),(.25,1.0,.14),.0055,3400,'jacket','cloth',tint('#7d8a8c',.25));part('dress',dress,(-.22,.32,-.20),(.22,.72,.20),.0060,2400,'skirt','cloth',tint('#7d8a8c',.25))
        part('apron',lambda P:np.maximum(np.maximum(dress(P)-.006,np.abs(P[...,0])-.085),-P[...,2]+.03),(-.10,.34,.02),(.10,.71,.22),.0050,700,'skirt','cloth',tint('#c4b9a0',.2))
    else:
        c,t=('#3f3d36','#2c2a26') if who=='boy' else ('#6b4a30','#3a4048');part('jacket',jacket,(-.25,.54,-.14),(.25,1.0,.14),.0055,4000,'jacket','cloth',coat if who=='boy' else tint(c,.3));part('trousers',trousers,(-.15,.27,-.1),(.15,.69,.1),.0065,1300,'trousers','cloth',tint(t,.3))
        if who=='boy': part('bow',bow,(-.045,.88,.05),(.045,.95,.09),.003,240,'jacket','cloth',tint('#7a2a24',.2))
    part('collar',collar,(-.07,.90,-.07),(.07,1.0,.09),.004,420,'jacket','cloth',tint('#b5ab95',.2));part('socks',socks,(-.12,.05,-.06),(.12,.35,.06),.0045,900,'leg','cloth',tint('#c4bca8' if who=='girl' else '#6a6456',.3));part('boots',boots,(-.12,0,-.07),(.12,.17,.13),.0045,1200,'leg','wood',tint('#3a281d',.3));part('hands',hand,(-.24,.43,-.03),(.24,.61,.08),.0026,1300,'hand','plaster',cuff,.1)
    hats=dict(boy=[('hair',lambda p:shorthair(p,5),*BOX,.0032,2300,'wood',HAIR('#3a2618')),('cap',flatcap,(-.12,.05,-.15),(.12,.16,.15),.0040,1300,'cloth',tint('#5a5344',.3))],girl=[('hair',bob,(-.15,-.23,-.13),(.15,.145,.12),.0034,3200,'wood',HAIR('#5a4331'))],friend=[('hair',messy,*BOX,.0032,2600,'wood',HAIR('#1d1613'))])
    headparts(who,E,hats[who]);save(who,bones)
def adult(who):
    global SKIN,WT;SKIN=FACES[who]['skin'];man=who=='dad';J=joints(1.80 if man else 1.67 if who=='mum' else 1.70,.178 if man else .150,.098 if man else .090);k=J['k'];old=weights
    def wt(v,kind):
        if kind=='skirt': return skirt(v,J)
        if kind=='coif': W=old(toChild(v,J),'head');y=v[:,1];b=S(J['NK']-.01,J['NK']-.07,y);W=W*(1-b[:,None]);W[:,2]+=b;return W
        return old(toChild(v,J),kind)
    WT=wt;X=J['WR'][0]+.07;top=1.56*k;hs=1.36 if man else 1.20
    if man:
        part('shirt',lambda P:shirt(P,J),(-X,.93*k,-.17),(X,top,.17),.0085,4200,'jacket','cloth',tint('#a59c88',.25));part('vest',lambda P:waistcoat(P,J),(-.21,.86*k,-.17),(.21,top,.17),.0072,2600,'jacket','cloth',tint('#4a4038',.3));part('tie',lambda P:tie(P,J),(-.04,1.25*k,.04),(.04,1.52*k,.14),.0045,300,'jacket','cloth',tint('#5d2620',.2))
        part('trousers',lambda P:slacks(P,J),(-.24,.05,-.16),(.24,1.03*k,.16),.0095,2400,'trousers','cloth',tint('#36322e',.3));part('shoes',lambda P:shoes(P,J,1.46),(-.18,0,-.12),(.18,.15,.20),.0062,1500,'leg','wood',tint('#2b1c13',.25))
    elif who=='mum':
        part('blouse',lambda P:blouse(P,J),(-X,.98*k,-.16),(X,top,.18),.0080,3000,'jacket','cloth',tint('#a2606a',.2));part('gown',lambda P:gown(P,J,.004,.30,.255),(-.30,.28,-.27),(.30,1.08*k,.27),.0088,4200,'skirt','cloth',tint('#a2606a',.2));part('cardigan',lambda P:cardigan(P,J),(-X,.88*k,-.18),(X,top,.19),.0075,3600,'jacket','cloth',tint('#8a7f68',.3))
        part('socks',lambda P:cap(mirror(P),J['KN'],J['AN'],.052,.036),(-.16,.08,-.09),(.16,.52,.09),.0070,600,'leg','cloth',tint('#a98a72',.15));part('shoes',lambda P:shoes(P,J,1.26),(-.16,0,-.11),(.16,.12,.17),.0056,1300,'leg','wood',tint('#4a2c20',.25))
    else:
        part('habit',lambda P:habit(P,J),(-X-.03,.86*k,-.18),(X+.03,top,.20),.0082,4000,'jacket','cloth',tint('#2b2830',.3));part('gown',lambda P:gown(P,J,.012,.045,.275,13,.013),(-.33,.03,-.29),(.33,1.08*k,.29),.0092,4600,'skirt','cloth',tint('#2b2830',.3));part('scapular',lambda P:scapular(P,J),(-.13,.18*k,-.27),(.13,1.52*k,.28),.0058,3000,'skirt','cloth',tint('#3a3742',.3));part('cross',lambda P:pendant(P,J),(-.03,1.18*k,.14),(.03,1.29*k,.16),.0026,160,'jacket','wood',tint('#8a6238',.2));part('shoes',lambda P:shoes(P,J,1.24),(-.16,0,-.11),(.16,.12,.17),.0060,900,'leg','wood',tint('#1c1512',.25))
    if who=='dad': part('collar',lambda P:collarA(P,J),(-.11,1.42*k,-.10),(.11,1.60*k,.13),.0056,520,'jacket','cloth',tint('#cfc7b2',.15))
    part('hands',lambda P:handA(P,J,hs),(-X-.03,.93*k-.20,-.04),(X+.03,.99*k,.11),.0033,1500,'hand','plaster',cuff,.1)
    hats=dict(dad=[('hair',lambda p:shorthair(p,3,-.02,.95,.016),*BOX,.0032,2300,'wood',HAIR('#2c211b'))],mum=[('hair',bun,(-.11,-.08,-.175),(.11,.145,.12),.0032,2800,'wood',HAIR('#3d2c22'))],marta=[('coif',coif,(-.17,-.29,-.16),(.17,.145,.14),.0044,3400,'cloth',tint('#d8d0bd',.12)),('veil',veil,(-.22,-.45,-.25),(.22,.155,.12),.0058,4200,'cloth',tint('#25222a',.3))])
    headparts(who,(0,J['EYE'],-.008),hats[who]);save(who,adultbones(J))
who=sys.argv[2];(kid if who in('boy','girl','friend') else adult)(who)
