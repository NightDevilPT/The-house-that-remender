# Step 2 of the tall figure: face, long torn coat, a few wisps of hair, teeth, long fingers, painted surfaces, bones (also for the fingers). Writes figure.json and two pictures.
import sys,math,pickle,json,base64,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf,map_coordinates
from scipy.spatial import cKDTree
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/user/house/out/'
d=pickle.load(open('/home/user/house/out/fig1.pkl','rb'));part,grp,W0,BN=d['part'],d['grp'],d['W'],d['bones'];F0,A,B=d['F'],d['calm'].copy(),d['scream'].copy()
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));rng=np.random.default_rng(11)
# ---- Sculpt -------------------------------------------------------------------------------------------
pa=np.array([part.get(i,'') for i in range(len(A))]);head=np.isin(pa,('head',));lips=[i for i in range(len(A)) if 'lips' in grp[i]]
eye={s:np.array(sorted({i for f in d['eyeF'][s] for i in f})) for s in'lr'};ec={s:A[eye[s]].mean(0) for s in'lr'};lp=A[lips];mz=lp[:,2].mean();my=lp[:,1].min()
nose=A[head][A[head][:,1].argmin()];print('mouth',mz,my,'eyes',ec['l'],'nose',nose)
front=lambda V:S(-.02,-.10,V[:,1])
def sculpt(V,jaw):
    V=V.copy();q=A
    for s in'lr': # deep sockets
        c=ec[s];r=np.hypot((q[:,0]-c[0])*.85,q[:,2]-c[2]-.002);V[:,1]+=head*.016*np.exp(-(r/.024)**2)*front(q)
    ck=np.exp(-((np.abs(q[:,0])-.043)/.016)**2-((q[:,2]-mz-.022)/.026)**2)*head*front(q);V[:,1]+=.015*ck;V[:,0]*=1-.15*ck     # hollow cheeks
    br=np.exp(-((q[:,2]-ec['l'][2]-.021)/.008)**2)*S(.052,.035,np.abs(q[:,0]))*head*front(q);V[:,1]-=.006*br;V[:,2]-=.004*br*S(.03,.0,np.abs(q[:,0]))      # heavy brow
    # the jaw drops much further than a living one, and the mouth pulls wide
    inner=(d['scream'][:,2]-A[:,2])<-.004
    low=S(mz+.004,mz-.012,q[:,2])*S(-.03,-.085,q[:,1])*S(BN['neck'][0][2]+.055,mz-.055,q[:,2])*head
    V[:,2]-=low*jaw;V[:,1]+=low*jaw*.30
    side=np.exp(-((q[:,2]-mz)/.016)**2)*head*S(-.07,-.10,q[:,1]);V[:,0]*=1+side*jaw*4.2*S(.004,.02,np.abs(q[:,0]))
    up=np.exp(-((q[:,2]-mz-.010)/.010)**2)*S(.03,.012,np.abs(q[:,0]))*head*front(q);V[:,2]+=up*jaw*.16
    return V
A2,B2=sculpt(A,.016),sculpt(B,.052)
# arms that are too long: everything after the elbow is stretched, the hand moves along
for s,g in(('left',1),('right',-1)):
    e,w=BN[s+'forearm'][0].copy(),BN[s+'hand'][0].copy();L=np.linalg.norm(w-e);ax=(w-e)/L
    m=np.array([(sum(x for k,x in W0[i].items() if s+'forearm' in k or s+'hand' in k) if A[i,0]*g>0 else 0.) for i in range(len(A))]);mv=np.clip((A-e)@ax/L,0,1)*L*.36*m
    for V in(A2,B2): V+=mv[:,None]*ax
    A+=mv[:,None]*ax
    for k in BN:
        if k.startswith(s+'hand'): BN[k]=(BN[k][0]+ax*L*.36,BN[k][1]+ax*L*.36)
# long thin fingers with claws
claw=[]
for s,g in(('left',1),('right',-1)):
    w,k=BN[s+'hand'][0],BN[s+'handmiddle1'][0];ax=(k-w)/np.linalg.norm(k-w);L=np.linalg.norm(k-w)
    m=np.array([part.get(i)=='hand' and A[i,0]*g>0 for i in range(len(A))]);t=(A-w)@ax;ext=np.clip(t-L*.9,0,None)*.75*m
    for V in(A2,B2): V+=ext[:,None]*ax
    for f in('thumb','index','middle','ring','pinky'):
        n=[k for k in BN if k.startswith(s+'hand'+f)];b=max(n);tip=[i for i in range(len(A)) if m[i] and max(W0[i],key=W0[i].get,default='')==b]
        p0,p1=BN[sorted(n)[-2]][0],BN[b][1];dr=(p1-p0)/np.linalg.norm(p1-p0);q=A2[tip];e=q[((q-p0)@dr).argmax()];claw.append((s,e-dr*.012,dr,'thumb' if f=='thumb' else 'tips'))
# ---- Where every point lies in the picture: head on top, then skin, cloth, hair -----------------------------
SZ=1024;hz0,hz1=1.565,1.935;hy=-.035
def box(u,v,x0,y0,x1,y1): return np.stack([(x0+np.asarray(u)*(x1-x0))/SZ,(y0+np.asarray(v)*(y1-y0))/SZ],-1)
def huv(P,a=None):
    a=np.arctan2(P[:,0],-(P[:,1]-hy)) if a is None else a;return box(.5+.5*np.sign(a)*(np.abs(a)/np.pi)**.72,np.clip((hz1-P[:,2])/(hz1-hz0),0,1),4,4,1020,508)
SKIN=(4,516,316,1020);CLOTH=(324,516,760,1020);HAIR=(768,516,1024,1020);DARK=(1000,500)
bones=['hips','spine','spine1','spine2','neck','head','leftarm','leftforearm','lefthand','rightarm','rightforearm','righthand','leftupleg','leftleg','leftfoot','rightupleg','rightleg','rightfoot','leftfing','lefttips','leftthumb','rightfing','righttips','rightthumb'];BI={b:i for i,b in enumerate(bones)}
parent=[-1,0,1,2,3,4,3,6,7,3,9,10,0,12,13,0,15,16,8,18,8,11,21,11]
for s in('left','right'):
    w,k=BN[s+'hand'][0],BN[s+'handmiddle1'][0];x=(k-w)/np.linalg.norm(k-w);L=np.linalg.norm(k-w);far=lambda p:p+x*max(0,(p-w)@x-L*.9)*.75
    for a,b in(('fing','handmiddle1'),('tips','handmiddle2'),('thumb','handthumb1')): BN[s+a]=(far(np.array(BN[s+b][0])),far(np.array(BN[s+b][1])))
finger=lambda k,s:s+'thumb' if 'thumb' in k else s+('fing' if k[-1]=='1' else 'tips') if any(q in k for q in('index','middle','ring','pinky')) else s+'hand'
def fold(w): # finger, toe and shoulder bones join their parent
    o={}
    for k,x in w.items():
        k=k if k in BI else 'spine2' if 'shoulder' in k else 'head' if 'head' in k else (finger(k,k[:4 if k[0]=='l' else 5]) if 'hand' in k else k[:4 if k[0]=='l' else 5]+'foot');o[BI[k]]=o.get(BI[k],0)+x
    q=sorted(o.items(),key=lambda t:-t[1])[:4];t=sum(x for _,x in q) or 1;return[(b,x/t) for b,x in q]
P,Q,UV,C,WT,T=[],[],[],[],[],[]
def add(co,co2,uv,col,wt,tris,name):
    n=len(P);P.extend(co);Q.extend(co2);UV.extend(uv);C.extend(col);WT.extend(wt);T.extend([(a+n,b+n,c+n) for a,b,c in tris]);print(name,len(co),'points',len(tris),'triangles')
def tri(F): return[t for f in F for t in([tuple(f)] if len(f)==3 else [(f[0],f[k],f[k+1]) for k in range(1,len(f)-1)])]
def seam(co,co2,wt,col,tr,uvf): # the pattern may not run backwards where it closes
    a=np.arctan2(co[:,0],-(co[:,1]-hy));new={};X=[list(range(len(co)))];ang=list(a);src=list(range(len(co)));out=[]
    for t in tr:
        q=a[list(t)]
        if q.max()-q.min()>np.pi:
            t=list(t)
            for j in range(3):
                if a[t[j]]<0:
                    if t[j] not in new: new[t[j]]=len(src);src.append(t[j]);ang.append(min(a[t[j]]+2*np.pi,np.pi*1.0))
                    t[j]=new[t[j]]
        out.append(tuple(t))
    src=np.array(src);return co[src],co2[src],uvf(co[src],np.array(ang)),[col[i] for i in src],[wt[i] for i in src],out
import bpy,cloth as K
def thin(co,F,ratio,weight=None):
    o=K.mesh('t',co,F);m=o.modifiers.new('d','DECIMATE');m.ratio=ratio
    if weight is not None: g=o.vertex_groups.new(name='w');[g.add([i],float(x),'REPLACE') for i,x in enumerate(weight)];m.vertex_group='w';m.vertex_group_factor=1
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());return np.array([v.co[:] for v in e.data.vertices]),tri([tuple(p.vertices) for p in e.data.polygons])
def sub(sel):
    ids=sorted({i for f in sel for i in f});m={i:k for k,i in enumerate(ids)};return np.array(ids),[tuple(m[i] for i in f) for f in sel]
# ---- Head -------------------------------------------------------------------------------------------------
eyeh=set(np.concatenate([eye['l'],eye['r']]).tolist())
ids,hf=sub([f for f in F0 if all(part[i] in('head','neck') or (part[i]=='torso' and A[i,2]>1.565) for i in f)])
V=A[ids];ear=S(.066,.074,np.abs(V[:,0]))*S(.02,-.01,np.abs(V[:,1]+.02));scalp=S(1.83,1.87,V[:,2]);bag=((V[:,1]>my+.022)&(np.abs(V[:,2]-mz)<.03)&(np.abs(V[:,0])<.035)).astype(float)
co,tr=thin(V,hf,.60,np.clip(np.maximum(np.maximum(ear,scalp*.8),S(-.02,.03,V[:,1])),.3,1));kd=cKDTree(V);ds,nn=kd.query(co,3);w=1/(ds+1e-5);w/=w.sum(1)[:,None]
dA=((A2-A)[ids][nn]*w[...,None]).sum(1);dB=((B2-A)[ids][nn]*w[...,None]).sum(1);near=ids[nn[:,0]]
deep=S(my+.012,my+.026,co[:,1])*(np.abs(co[:,2]-mz)<.034)*(np.abs(co[:,0])<.036)*(co[:,1]<-.02)
a,b,u,c,wt,tr=seam(co+dA,co+dB,[fold(W0[i]) for i in near],[(1-.93*x,1-.97*x,1-.97*x) for x in deep],tr,lambda P,an:np.zeros((len(P),2)))
base=np.concatenate([co,co])[:0];u=None
# picture place comes from the calm, unsculpted shape
a0,_,u,_,_,_=seam(co,co,wt[:len(co)],c[:len(co)],tr if False else thin(V,hf,.60,np.clip(np.maximum(np.maximum(ear,scalp*.8),S(-.02,.03,V[:,1])),.3,1))[1],lambda P,an:huv(P,an))
add(a[:len(a0)],b[:len(a0)],u,c[:len(a0)],wt[:len(a0)],tr,'head')
# eyes: black, wet, with one pale point (white in the tint means glow)
for s in'lr':
    c0=ec[s]+[0,.006,0];R=.0148;n,m=14,9;v=[];col=[];t=[]
    for j in range(m):
        for i in range(n): th=j/(m-1)*2.2;ph=i/n*2*np.pi;v.append(c0+R*np.array([math.sin(th)*math.cos(ph),-math.cos(th),math.sin(th)*math.sin(ph)]));col.append((2.,2.,2.) if j==0 else (.03,.025,.03))
    t=tri([(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(m-1) for i in range(n)]);add(v,v,box(np.full(len(v),.5),np.full(len(v),.5),*SKIN),col,[[(BI['head'],1.)]]*len(v),t,'eye')
# teeth: long, uneven, some missing. The lower row goes down with the jaw
kc=cKDTree(A[lips]);lu=lambda x,up:min((i for i in lips if abs(A[i,0]-x)<.006),key=lambda i:-A[i,2] if up else A[i,2],default=lips[0])
def mouthline(V,x,up):
    L=np.array([i for i in lips]);z=np.array([V[i,2] for i in L]);xs=V[L,0];q=np.abs(xs-x)<.007;q=q if q.any() else np.abs(xs-x)<=np.abs(xs-x).min()+1e-6;c=z[q];ins=V[L,1][q];return (c.max() if up else c.min()),ins.mean()
for up in(1,0):
    for i in range(11):
        if (up,i) in((1,2),(0,7),(0,3)): continue
        u0=(i-5)/5.4;x=u0*.0195;y=my+.0085+.020*u0*u0;h=(.0125 if up else .0105)*rng.uniform(.75,1.35)*(1.25 if i in(3,7) and up else 1);wd=.0021;g=-1 if up else 1;ti=rng.uniform(-.0012,.0012);VV=[]
        for V in(A2,B2):
            z=(lambda q:q[0])(mouthline(V,x*(1.25 if V is B2 else 1),up));z=z-.0055 if up else z+.0060;xx=x*(1.22 if V is B2 else 1);dy=(np.array([V[j,1]-A[j,1] for j in lips if (A[j,2]>mz)==bool(up)]).mean());c0=np.array([xx,y+dy,z])
            VV.append([c0+[-wd,-.001,-g*.004],c0+[wd,-.001,-g*.004],c0+[wd,.003,-g*.004],c0+[-wd,.003,-g*.004],c0+[-wd*.8+ti,-.0012,g*h*.6],c0+[wd*.8+ti,-.0012,g*h*.6],c0+[ti*1.6,0,g*h]])
        t=[(0,1,5),(0,5,4),(1,2,5),(3,0,4),(4,5,6),(2,3,5),(3,4,5)];col=[(.55,.42,.28)]*4+[(1.15,1.05,.78)]*2+[(1.0,.86,.55)];add(VV[0],VV[1],box(np.full(7,.5),np.full(7,.5),*SKIN),col,[[(BI['head'],1.)]]*7,t,'tooth') if i==0 and up else (lambda n:(P.extend(VV[0]),Q.extend(VV[1]),UV.extend(box(np.full(7,.5),np.full(7,.5),*SKIN)),C.extend(col),WT.extend([[(BI['head'],1.)]]*7),T.extend([(p+n,q+n,r+n) for p,q,r in t])))(len(P))
# ---- Arms, hands, neck and chest, lower legs ------------------------------------------------------------------
def limb(sel,ratio,axis,name,tint):
    ids,f=sub(sel);V=A2[ids];co,tr=thin(V,f,ratio);j=ids[cKDTree(V).query(co)[1]];p0,p1=axis;ax=(p1-p0)/np.linalg.norm(p1-p0);e1=np.cross(ax,[0,1,0]);e1/=np.linalg.norm(e1);e2=np.cross(ax,e1);r=co-p0;t=r@ax;an=np.arctan2(r@e1,r@e2);tt=(t-t.min())/(np.ptp(t)+1e-9)
    add(co,co,box(np.abs(an)/np.pi,tt*.98+.01,*SKIN),[tint(q) for q in tt],[fold(W0[i]) for i in j],tr,name)
for s,g in(('left',1),('right',-1)):
    w,e,sh,k=BN[s+'hand'][0],BN[s+'forearm'][0],BN[s+'arm'][0],BN[s+'handmiddle1'][0]
    limb([f for f in F0 if all((part[i] in('arm','fore') or part[i]=='hand') and A[i,0]*g>.16 for i in f)],.32,(sh,w+(k-w)*2.6),s+' arm',lambda t:tuple(np.array([1,1,1])-np.array([.45,.47,.48])*S(.55,1.,t)))
    limb([f for f in F0 if all((part[i]=='foot' or part[i]=='leg') and A[i,2]<.60 and A[i,0]*g>0 for i in f)],.20,(BN[s+'leg'][0],np.array([BN[s+'foot'][0][0],BN[s+'foot'][0][1],0.])),s+' leg',lambda t:tuple(np.array([1,1,1])-np.array([.45,.47,.48])*S(.5,1.,t)))
limb([f for f in F0 if all(part[i] in('torso','arm','neck') and 1.40<A[i,2]<1.60 and abs(A[i,0])<.21 for i in f)],.36,(np.array([0,hy,1.62]),np.array([0,hy,1.3])),'chest',lambda t:(.92,.9,.9))
for s,e,dr,f in claw:
    x=np.cross(dr,[0,0,1.]);x/=np.linalg.norm(x);y=np.cross(dr,x);r=.0042;v=[e+x*r,e+y*r*.8,e-x*r,e-y*r*.8,e+dr*.014,e+dr*.024+np.array([0,0,-.003])];t=[(i,(i+1)%4,4) for i in range(4)]+[(0,1,5),(2,3,5),(1,2,5),(3,0,5)]
    add(v,v,box(np.full(6,.5),np.full(6,.9),*SKIN),[(.16,.12,.1)]*6,[[(BI[s+f],1.)]]*6,t,'claw')
# ---- Dress: the top follows the body, the skirt hangs from it ---------------------------------------------------
N=np.zeros_like(A);fa=np.array(tri(F0));n=np.cross(A2[fa[:,1]]-A2[fa[:,0]],A2[fa[:,2]]-A2[fa[:,0]]);[np.add.at(N,fa[:,k],n) for k in range(3)];N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
arm=lambda i:(lambda s:((A[i]-BN[s+'arm'][0])@(BN[s+'forearm'][0]-BN[s+'arm'][0]))/np.linalg.norm(BN[s+'forearm'][0]-BN[s+'arm'][0])**2)('left' if A[i,0]>0 else 'right')
okt=lambda i:part[i] in('torso','arm','fore','neck') and A[i,2]>1.15 and A[i,2]<1.585 and (abs(A[i,0])<.16 or arm(i)<1.62+.10*math.sin(i*1.7))
ids,f=sub([f for f in F0 if all(okt(i) for i in f)]);V=A2[ids]+N[ids]*(.016+.006*np.sin(A[ids,0]*70+3*np.sin(A[ids,2]*22)))[:,None];co,tr=thin(V,f,.34);j=ids[cKDTree(V).query(co)[1]]
ar=np.array([max(0,arm(i)) if part[i] in('arm','fore') else 0 for i in j]);an=np.arctan2(co[:,0],-(co[:,1]-hy))
add(co,co,box(.5+np.clip(co[:,0]*1.5*(1-.4*(ar>0))+(co[:,1]>hy)*.02,-.49,.49),np.where(ar>.12,.45+.54*np.clip(ar/1.72,0,1),np.clip((1.62-co[:,2])*.8,.01,.45)),*CLOTH),[(1,1,1)]*len(co),[fold(W0[i]) for i in j],tr,'dress top')
tor=np.array([i for i in range(len(A)) if part.get(i) in('torso','leg') and .5<A[i,2]<1.42]);nn,mm=60,16;zs=np.linspace(1.36,.13,mm);yc=-.03;AN=np.arange(nn)/nn*2*np.pi;D=np.stack([np.sin(AN),-np.cos(AN)],1);R=np.zeros((mm,nn))
for r_,z in enumerate(zs):
    q=A2[tor][np.abs(A2[tor][:,2]-max(z,.9))<.035][:,:2]-[0,yc];R[r_]=(q@D.T).max(0)+.016
wa=int(np.argmin([R[r_].mean() if 1.0<zs[r_]<1.3 else 9 for r_ in range(mm)]))
for r_ in range(1,mm): R[r_]=np.maximum(R[r_],R[r_-1]*.93+R[r_]*.07) if r_>wa else np.maximum(R[r_],R[r_-1]*.8+R[r_]*.2)
v=[];uv=[];wt=[]
for r_,z in enumerate(zs):
    t=r_/(mm-1);fo=S(.12,.8,t)
    for i in range(nn+1):
        a_=AN[i%nn];rad=R[r_][i%nn]*(1+.10*t)+fo*(.026*math.sin(a_*11+1.5*math.sin(t*3))+.017*math.sin(a_*7+1)+.012*math.sin(a_*19+4*t));v.append([math.sin(a_)*rad,yc-math.cos(a_)*rad*(.92+.1*t),z+.012*math.sin(a_*5)*t]);uv.append((i/nn,.22+.77*t))
        lg=S(1.0,.55,z)*.72;l=S(-.12,.12,v[-1][0]);wt.append([(BI['hips'],1-lg),(BI['leftupleg'],lg*l),(BI['rightupleg'],lg*(1-l))] if z<1.05 else [(BI['spine1'] if z>1.2 else BI['spine'],S(1.03,1.15,z)),(BI['hips'],1-S(1.03,1.15,z))])
v=np.array(v);u=box(np.array(uv)[:,0],np.array(uv)[:,1],*CLOTH);add(v,v,u,[(1,1,1)]*len(v),wt,tri([(r_*(nn+1)+i,r_*(nn+1)+i+1,(r_+1)*(nn+1)+i+1,(r_+1)*(nn+1)+i) for r_ in range(mm-1) for i in range(nn)]),'skirt')
# ---- Cape: torn cloth that falls from the neck over both shoulders, and a high collar ------------------------------
def shell(rings,name,uvy,tint=1.):
    m_=len(rings);n_=72;v=[];u=[];w=[]
    for r_,(z,rx,ry,y0,fo) in enumerate(rings):
        t=r_/(m_-1)
        for i in range(n_+1):
            a_=i/n_*2*np.pi;s_,c_=math.sin(a_),-math.cos(a_);k=1+fo*(.55*math.sin(a_*13+2*math.sin(t*2.5))+.35*math.sin(a_*8+1.3)+.2*math.sin(a_*21+3*t));gap=S(.26,.0,abs(((a_+np.pi)%(2*np.pi))-np.pi))*(.6*t+.25)
            x=rx*k*math.copysign(abs(s_)**.86,s_);y=y0+(ry+.016*(c_<0)*(-c_)*(.3+t))*k*c_;zz=z+.010*math.sin(a_*5+r_)*t;v.append((x,y,zz));u.append((i/n_,uvy[0]+(uvy[1]-uvy[0])*t));q=S(.13,.22,abs(x))*S(1.50,1.40,zz)*.45;sd='left' if x>0 else 'right';w.append([(BI['spine2'],1-q-.0),(BI[sd+'arm'],q)] if name=='cape' else [(BI['spine2'],1-.6*t),(BI['neck'],.6*t)])
    v=np.array(v);u=np.array(u);add(v,v,box(u[:,0],u[:,1],*CLOTH),[(tint,)*3]*len(v),w,tri([(r_*(n_+1)+i,r_*(n_+1)+i+1,(r_+1)*(n_+1)+i+1,(r_+1)*(n_+1)+i) for r_ in range(m_-1) for i in range(n_)]),name)
yn=float(BN['neck'][0][1]);sx=float(abs(BN['leftarm'][0][0]));shell([(1.600,.066,.066,yn-.004,.0),(1.570,.086,.080,yn,.0),(1.545,.135,.095,yn+.004,.02),(1.515,sx+.035,.112,yn+.004,.03),(1.47,sx+.075,.135,yn,.05),(1.40,sx+.098,.158,yn-.004,.075),(1.31,sx+.105,.172,yn-.006,.10),(1.21,sx+.105,.182,yn-.008,.12),(1.10,sx+.10,.190,yn-.010,.14),(1.00,sx+.095,.195,yn-.012,.15)],'cape',(.34,.99),1.05)
shell([(1.555,.082,.078,yn,.0),(1.60,.078,.080,yn+.004,.0),(1.645,.088,.092,yn+.010,.02),(1.675,.104,.106,yn+.016,.04)],'collar',(.10,.24),.9)
# ---- Hair: wet locks that fall over the face --------------------------------------------------------------------
Hs=np.array([i for i in range(len(A)) if part.get(i) in('head','neck','torso','arm') and A[i,2]>1.1 and i not in eyeh]);kt=cKDTree(A2[Hs]);hn=0
sc=np.array([i for i in Hs if part[i]=='head' and N[i,2]>-.25 and A[i,2]>1.775 and (A[i,1]>-.105 or A[i,2]>1.872) and not(abs(A[i,0])>.069 and A[i,2]<1.80)])
pick=[];pool=rng.permutation(sc)
for i in pool:
    if 0 and all(np.linalg.norm(A[i]-A[k])>.03 for k in pick): pick.append(i)
print('locks',len(pick));V=[];U=[];CC=[];WW=[];TT=[]
for i in pick:
    p=A2[i]+N[i]*.004;frontal=A[i,1]<-.075;L=rng.uniform(.16,.34)*(.85 if frontal else 1);seg=8;wd=rng.uniform(.005,.010);x=A[i,0]
    dr=N[i]*.35+np.array([np.sign(x+1e-4)*(.55 if frontal and x>-.012 else .5),(.10 if frontal else .25),-.35]);dr/=np.linalg.norm(dr);path=[p.copy()];sub_=5
    for q in range(seg*sub_):
        dr=dr*.80+np.array([.015*math.sin(q*.5+i),.0,-1.])*.20;dr/=np.linalg.norm(dr);p=p+dr*L/seg/sub_
        for _ in range(2):
            ds,k=kt.query(p,4);
            for kk in k: vv=Hs[kk];h=(p-A2[vv])@N[vv];p=p+N[vv]*max(0,(.010+.004*(i%4)*.5+(.012 if A[vv,2]<1.6 else 0))-h)*.6
        if q%sub_==sub_-1: path.append(p.copy())
    n0=len(V);path=np.array(path);col=rng.uniform(.65,1.25);lane=int(rng.integers(4))
    for k_,p in enumerate(path):
        tg=path[min(k_+1,seg)]-path[max(k_-1,0)];tg/=np.linalg.norm(tg)+1e-9;ds,kk=kt.query(p);o=N[Hs[kk]];sd=np.cross(tg,o);sd/=np.linalg.norm(sd)+1e-9;ww=wd*(1.0 if k_<5 else 1-.18*(k_-4))
        for e in(-1,1): V.append(p+sd*e*ww-o*.003*0);U.append(((lane+.03+.94*(e>0))/4,k_/seg*.98+.01));CC.append((col,col,col));m_=S(1.62,1.42,p[2]);WW.append([(BI['head'],1-m_*.75),(BI['spine2'],m_*.75)])
    TT+=tri([(n0+2*k_,n0+2*k_+1,n0+2*k_+3,n0+2*k_+2) for k_ in range(seg)])
if len(pick): add(V,V,box(np.array(U)[:,0],np.array(U)[:,1],*HAIR),CC,WW,TT,'hair')
# ---- Paint --------------------------------------------------------------------------------------------------------
def noise(h,w,s,seed,wrap=True): r=np.random.default_rng(seed).normal(size=(h,w));r=gf(r,s,mode='wrap');return r/r.std()
img=np.zeros((SZ,SZ,4));img[...,3]=1;hgt=np.zeros((SZ,SZ))
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def lay(c,m,col): return c*(1-m[...,None])+np.asarray(col)*m[...,None]
def skin(h,w,seed):
    n=noise(h,w,14,seed);n2=noise(h,w,4,seed+1);f=noise(h,w,1.0,seed+2);c=np.ones((h,w,3))*hexc('#5e5850');c=lay(c,np.clip(n*.22+.25,0,.6),hexc('#47423c'));c=lay(c,np.clip(n2*.3-.05,0,.5),hexc('#2b2724'))
    k1=np.exp(-(noise(h,w,8,seed+3)/.045)**2);k2=np.exp(-(noise(h,w,3.4,seed+5)/.07)**2)*S(-.2,1.0,noise(h,w,18,seed+6));c=lay(c,k1*.8,hexc('#171412'));c=lay(c,k2*.6,hexc('#1f1b18'))   # dry cracks
    ash=S(.7,1.7,noise(h,w,10,seed+7)+.4*n2);c=lay(c,ash*.25,hexc('#8d877c'));c*=(1+.06*f)[...,None]
    return c,n2*.5+f*.35-k1*1.9-k2*1.0+ash*.5
c,h=skin(512,1024,3);yy,xx=np.mgrid[0:512,0:1024];uu=(xx-4)/1016;ang=np.sign(uu-.5)*np.pi*np.clip(np.abs(uu-.5)*2,0,1)**(1/.72);zz=hz1-(yy-4)/504*(hz1-hz0)
def at(p): return math.atan2(p[0],-(p[1]-hy)),p[2]
RR=.085;dist=lambda p,sx=1,sz=1:np.hypot((ang-at(p)[0])*RR/sx,(zz-at(p)[1])/sz);wob=noise(512,1024,7,77)*.0022;drip=noise(1,1024,1.6,5)[0]
for s in'lr':
    r=dist(ec[s],1.25,1.1)+wob;c=lay(c,S(.042,.016,r)*.9,hexc('#15110f'));c=lay(c,S(.021,.012,r)*.97,hexc('#040303'));h-=S(.03,.012,r)*1.5
mc=np.array([0,my,mz]);r=dist(mc,1.45,1.3)+wob;c=lay(c,S(.044,.016,r)*.75,hexc('#171210'));c=lay(c,S(.022,.013,r)*.95,hexc('#050303'))
wr=np.sin((zz*1000+2.5*np.sin(ang*4)+1.8*noise(512,1024,9,8))*1.15)*S(ec['l'][2]+.028,ec['l'][2]+.04,zz)*S(1.0,.7,np.abs(ang));h+=wr*1.1;c*=(1+.10*wr)[...,None]                     # brow lines
cr=np.sin((np.abs(ang)*62+ (zz-mz)*140+1.5*noise(512,1024,8,9)))*S(.055,.03,np.abs(dist(mc,1.5,1)-.045))*S(.02,.0,zz-mz-.03);h+=cr*.9;c*=(1+.09*cr)[...,None]
# long folds of skin that run down the cheeks
fl=np.exp(-((np.abs(ang)*RR-.030-.010*np.clip((ec['l'][2]-zz)/.10,0,1))/.0035)**2)*S(ec['l'][2]-.01,ec['l'][2]-.03,zz)*S(mz-.06,mz-.02,zz);h-=fl*2;c=lay(c,fl*.6,hexc('#1a1614'))
sm=S(1.80,1.86,zz+.012*np.cos(ang));c=lay(c,sm*.6,hexc('#2a2622'))
img[:512,:,:3]=c;hgt[:512]=h
x0,y0,x1,y1=SKIN;c,h=skin(512,320,31);img[512:,:320,:3]=c;hgt[512:,:320]=h
# cloth: a long black mourning coat, burnt at the ends
H,Wd=512,444;yy,xx=np.mgrid[0:H,0:Wd];v=np.clip((yy-4)/504,0,1);c=np.ones((H,Wd,3))*hexc('#2f2b29');n1,n2,n3=noise(H,Wd,30,41),noise(H,Wd,9,42),noise(H,Wd,2.5,43);wv=np.sin(xx*1.9)*np.sin(yy*1.9)
c=lay(c,np.clip(n1*.4+.25,0,.8),hexc('#231f1e'));c=lay(c,np.clip(n2*.35-.05,0,.6),hexc('#3b3531'));c=lay(c,S(.55,1.02,v+.07*n1)*.80,hexc('#0e0c0b'));strk=gf(np.random.default_rng(5).normal(size=(H,Wd)),(34,1.6),mode='wrap');strk/=strk.std();c=lay(c,np.clip(strk*.35-.1,0,.6),hexc('#171413'))
c*=(1+.06*wv+.05*n3)[...,None]
fr=gf(np.random.default_rng(8).normal(size=Wd),7,mode='wrap');fr/=fr.std();fr2=gf(np.random.default_rng(9).normal(size=Wd),1.5,mode='wrap');fr2/=fr2.std();edge=.80+.10*fr+.04*fr2;al=(v<np.minimum(edge,.985)).astype(float);hole=(noise(H,Wd,8,47)+.35*n3>1.95-.75*S(.45,.95,v))&(v>.5);al[hole]=0;sl=np.abs(noise(H,Wd,5,48)*.0+np.sin(xx*2*np.pi/Wd*17+1.2*np.sin(yy/60)+noise(1,Wd,14,49)[0]*1.5));al[(sl<.13*S(.55,.95,v))&(v>.55)]=0;ne=S(.05,.0,np.minimum(edge,.985)-v);c=lay(c,ne*.6,hexc('#5a5048'))
img[512:,320:764,:3]=c;img[512:,320:764,3]=al;hgt[512:,320:764]=strk*.7+n2*.5+.35*wv+n3*.2
# hair
H,Wd=512,256;yy,xx=np.mgrid[0:H,0:Wd];lane=(xx%64)/64;v=yy/511;fine=gf(np.random.default_rng(13).normal(size=(H,Wd)),(60,.8),mode='wrap');fine/=fine.std();lx=lane+.05*np.sin(v*5+xx//64*2)*v;env=1-np.abs(lx-.5)*2
al=(env*1.5+.45*fine-S(.45,1.05,v)*1.0>.42).astype(float);c=hexc('#100e0d')*(1+.55*np.clip(fine,-1.3,2.2))[...,None];c=lay(c,np.clip(fine-1.1,0,1)*.4,hexc('#4a453d'));img[512:,768:,:3]=c;img[512:,768:,3]=al;hgt[512:,768:]=fine*1.4
hgt=gf(hgt,.6);gx=np.roll(hgt,-1,1)-np.roll(hgt,1,1);gy=np.roll(hgt,-1,0)-np.roll(hgt,1,0);nm=np.stack([-gx*.55,-gy*.55,np.ones_like(gx)],-1);nm/=np.linalg.norm(nm,axis=-1)[...,None]
img=np.clip(img,0,1);a8=(img*255).astype(np.uint8)
g=S(0,1,img[...,3]);bl=[gf(img[...,k]*img[...,3],5)/np.maximum(gf(img[...,3],5),1e-3) for k in range(3)] # colour runs on under the holes, so no pale edge shows
for k in range(3): a8[...,k]=np.where(img[...,3]>.5,a8[...,k],np.clip(bl[k]*255,0,255))
Image.fromarray(a8).save(OUT+'figure-c.webp',quality=86,method=5,exact=True);Image.fromarray(((nm*.5+.5)*255).astype(np.uint8)).save(OUT+'figure-n.webp',quality=84,method=5)
Image.fromarray(a8[...,:3]).save('/home/user/house/out/atlas.jpg')
# ---- Save ------------------------------------------------------------------------------------------------------------
P,Q,UV,C=map(np.array,(P,Q,UV,C))
def tall(p): p=np.array(p,float);z=p[...,2];p[...,2]=np.where(z<1.5,z*1.27,z+.405);p[...,0]*=np.where(z<1.5,.93,.96);return p
P,Q=tall(P),tall(Q);BN={k:(tall(a),tall(b)) for k,(a,b) in BN.items()}
T=np.array(T);ax=lambda c:np.stack([c[:,0],c[:,2],-c[:,1]],1);mv=np.linalg.norm(Q-P,axis=1).max();print('jaw moves',mv,'total',len(P),'points',len(T),'triangles')
si=np.zeros((len(P),4),np.uint8);sw=np.zeros((len(P),4))
for i,w in enumerate(WT):
    for k,(b,x) in enumerate(w[:4]): si[i,k]=b;sw[i,k]=x
sw/=sw.sum(1)[:,None];e=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
J=dict(p=e(np.round(ax(P)*8000),'<i2'),m=e(np.round(ax(Q-P)*8000),'<i2'),uv=e(np.round(UV*32000),'<i2'),c=e(np.clip(C*127,0,255),'u1'),si=e(si,'u1'),sw=e(np.round(sw*255),'u1'),i=e(T,'<u2'),bones=[[n,parent[k],[round(float(x),4) for x in(BN[n][0][0],BN[n][0][2],-BN[n][0][1])]] for k,n in enumerate(bones)])
json.dump(J,open(OUT+'figure.json','w'));print({f:os.path.getsize(OUT+f) for f in('figure.json','figure-c.webp','figure-n.webp')})
