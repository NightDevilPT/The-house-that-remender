# From clay to game: mesh, fewer triangles, pictures of colour and relief, bones. Writes creature.json, creature-c.webp, creature-n.webp
import sys,time,json,base64,os;from concurrent.futures import ThreadPoolExecutor
from sdf import *;import heads as H,body as Bd
from skimage.measure import marching_cubes;import bpy;from PIL import Image;from scipy.ndimage import distance_transform_edt
T0=time.time();log=lambda *a:print(round(time.time()-T0,1),*a,flush=True);SZ=int(os.environ.get('SZ',2048));OUT=os.environ.get('OUT','/home/user/remembers/public/game/')
def shift(c,at): c.r=[[*q[:4],q[4]+at[0],q[5]+at[1],q[6]+at[2],*([q[7]+at[0],q[8]+at[1],q[9]+at[2]] if q[0]==0 else q[7:10]),*q[10:]] for q in c.r];return c
# name: clay, relief, burn, grid, triangles, how fine the picture is, bones
HD={1:[.8,.7,.15,1,.5],2:[1,1,.3,1,1],3:[1.1,1.2,.45,1,1.2],4:[1.2,1.3,.6,1,1.3]};BU={1:0,2:0,3:.05,4:.12};parts=[]
for A in(1,2,3,4):
    parts.append((f'head{A}',shift(H.head(A),H.C0),HD[A],BU[A],.0017,(6000,7000,8000,9000)[A-1],2.5,'head'));t=H.ring(4) if A==4 else H.teeth(A,1);parts.append((f'teeth{A}',shift(t,H.C0),[0,0,0,1,0],0,.0010,1500 if A==4 else 700,2.,'head'))
    if A<4: parts.append((f'low{A}',shift(H.teeth(A,-1),H.C0),[0,0,0,1,0],0,.0010,700,2.,'jaw'))
parts+=[('torso1',Bd.torso(1),[1,1.1,.3,.6,.7],0,.0030,6000,1.,'torso'),('torso2',Bd.torso(2),[1.1,1.2,.4,.6,1.],.04,.0028,9000,1.05,'torso'),('armL',Bd.arm(1,1),[1,1.1,.3,.8,.8],0,.0026,4600,1.,'left'),('armR',Bd.arm(-1,1),[1,1.1,.3,.8,.8],0,.0026,4600,1.,'right'),('claw',Bd.arm(-1,2),[1.2,1.3,.5,.8,1.1],.04,.0030,8000,1.05,'right'),
 ('legL',Bd.leg(1),[1,1,.3,.6,.8],0,.0034,2400,.6,'leftleg'),('legR',Bd.leg(-1),[1,1,.3,.6,.8],0,.0034,2400,.6,'rightleg'),('limb1',Bd.limb(1),[1.2,1.2,.4,.6,1],.06,.0026,900,.75,''),('limb2',Bd.limb(2),[1.2,1.2,.4,.6,1],.06,.0024,3000,.8,'')]
M=[]
if os.path.exists('mesh.pkl') and not os.environ.get('KEEP'): import pickle,scipy.sparse as sp;M=pickle.load(open('mesh.pkl','rb'));parts=[]
for name,c,D,burn,s,tris,fine,kind in parts:
    P,B=c.done();D=np.array(D,float);add=P[:,1]==0;lo=(B[add,:3]-B[add,3:]).min(0)-.012;hi=(B[add,:3]+B[add,3:]).max(0)+.012
    if name.startswith('head'): lo[1]=max(lo[1],1.945)
    if name.startswith('leg'): hi[1]=min(hi[1],1.18)
    n=np.ceil((hi-lo)/s).astype(int)+1;g=grid(P,B,D,lo,s,*n)
    v,f,_,_=marching_cubes(g,0.,spacing=(s,)*3);v+=lo
    me=bpy.data.meshes.new(name);me.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    # small loose crumbs go away
    import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
    if not name.startswith(('teeth','low')):
        _,lab=cc(sp.coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2),directed=False);cnt=np.bincount(lab);ok=cnt[lab]>max(cnt.max()*.004,60);f=f[ok[f[:,0]]];me.clear_geometry();me.from_pydata(v.tolist(),[],f.tolist())
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(f));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    V_=np.array([q.co[:] for q in e.vertices]);F_=np.array([p.vertices[:] for p in e.polygons if len(p.vertices)==3]);used=np.unique(F_);mp=np.full(len(V_),-1);mp[used]=np.arange(len(used));V_,F_=V_[used],mp[F_]
    a=np.cross(V_[F_[:,1]]-V_[F_[:,0]],V_[F_[:,2]]-V_[F_[:,0]]);x=V_[F_].mean(1)+a/np.linalg.norm(a,axis=1)[:,None]*.002 # which way is out
    if np.mean([base(P,B,*q)[0] for q in x[::7]])<np.mean([base(P,B,*q)[0] for q in V_[F_].mean(1)[::7]]): F_=F_[:,::-1];a=-a
    N_=np.zeros_like(V_);[np.add.at(N_,F_[:,k],a) for k in range(3)];N_/=np.linalg.norm(N_,axis=1)[:,None]+1e-12;M.append(dict(name=name,V=V_,F=F_,N=N_,P=P,B=B,D=D,burn=burn,fine=fine,kind=kind));bpy.data.objects.remove(o);log(name,n,len(f),'->',len(F_))
# ---- one picture for all parts ----
import pickle
if os.environ.get('KEEP') : pickle.dump(M,open('mesh.pkl','wb'))
VV=[];FF=[];off=0
def smooth(V,F,n): # only for the unfolding: without the small bumps it gives few large pieces
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);A_=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(V),)*2).tocsr();A_.data[:]=1;dg=np.asarray(A_.sum(1)).ravel();V=V.copy()
    for i in range(n):
        for l in(.6,-.62): V+=l*(A_@V/dg[:,None]-V)
    return V
for i,m in enumerate(M): V0=m['V'];m['V']=smooth(V0,m['F'],8 if m['name'][0] in 'tl' and m['fine']==2. else 60);VV.append(m['V']*m['fine']+[i*5,0,0]);FF.append(m['F']+off);off+=len(m['V']);m['V']=V0

AX=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],float)
def charts(m,soft):
    F=m['F'];V0=m['V'];th=m['fine']==2. # teeth: a front and a back
    S=smooth(V0,F,3) if not th else V0;a=np.cross(soft[F[:,1]]-soft[F[:,0]],soft[F[:,2]]-soft[F[:,0]]);a/=np.linalg.norm(a,axis=1)[:,None]+1e-12
    ed={};adj=[[] for _ in F]
    for t,f in enumerate(F):
        for i in range(3):
            k=(min(f[i],f[i-1]),max(f[i],f[i-1]))
            if k in ed: adj[t].append(ed[k]);adj[ed[k]].append(t)
            else: ed[k]=t
    sc=a@AX.T*(np.array([0,0,0,0,1,1]) if th else np.array([1,1,.72,.72,1,1]));lab=sc.argmax(1)
    for it in range(12): # neighbours agree
        vote=sc.copy()
        for t,q in enumerate(adj):
            for u in q: vote[t,lab[u]]+=.55
        lab=vote.argmax(1)
    def comps():
        c=np.full(len(F),-1);L=[]
        for t in range(len(F)):
            if c[t]>=0: continue
            c[t]=len(L);st=[t];l=[]
            while st:
                x=st.pop();l.append(x)
                for u in adj[x]:
                    if c[u]<0 and lab[u]==lab[t]: c[u]=c[t];st.append(u)
            L.append(l)
        return c,L
    for it in range(6 if not th else 0): # tiny pieces join a neighbour
        c,L=comps();small=0
        for l in L:
            if len(l)<40:
                n={}
                for t in l:
                    for u in adj[t]:
                        if c[u]!=c[t]: n[lab[u]]=n.get(lab[u],0)+1
                if n: lab[l]=max(n,key=n.get);small+=1
        if not small: break
    c,L=comps();out=[]
    for l in L:
        d=AX[lab[l[0]]];u=np.array([0,0,-d[0]]) if d[0] else np.array([1.,0,0])*(1 if d[1] or d[2]>0 else -1);v=np.cross(d,u);v=v if not d[1] else v
        Q=S[F[l]]@np.stack([u,v],1);lo=Q.reshape(-1,2).min(0);Q=(Q-lo)*m['fine'];wh=Q.reshape(-1,2).max(0)
        best=None
        for an in np.linspace(0,math.pi,24,endpoint=False): # turned so that it needs the least room
            co,si=math.cos(an),math.sin(an);q=np.stack([Q[...,0]*co-Q[...,1]*si,Q[...,0]*si+Q[...,1]*co],-1);l0=q.reshape(-1,2).min(0);h_=q.reshape(-1,2).max(0)-l0
            if h_[1]<=h_[0]*1.001 and (best is None or h_[0]*h_[1]<best[0]): best=(h_[0]*h_[1],q-l0,h_)
        _,Q,wh=best
        out.append((l,Q,wh))
    return out
CH=[]
for i,m in enumerate(M):
    q=charts(m,VV[i]/m['fine']-np.array([i*5,0,0])/m['fine']);CH+=[(i,*c) for c in q];log(m['name'],len(q),'pieces')
CH.sort(key=lambda c:-c[3][1]);pad=5/SZ
def pack(k): # rows of pieces, the tallest first; every piece goes into the first row with room
    rows=[];y=0;pos=[]
    for _,l,Q,wh in CH:
        w,h=wh*k+pad
        if w>1: return None
        for r in rows:
            if r[2]+w<=1 and h<=r[1]: pos.append((r[2],r[0]));r[2]+=w;break
        else:
            if y+h>1: return None
            rows.append([y,h,w]);pos.append((0,y));y+=h
    return pos
lo,hi=.02,3.
for _ in range(24): mid=(lo+hi)/2;lo,hi=(mid,hi) if pack(mid) else (lo,mid)
pos=pack(lo);UVS=[np.zeros((len(m['F']),3,2)) for m in M]
for (i,l,Q,wh),p in zip(CH,pos): UVS[i][l]=Q*lo+np.array(p)+pad/2
uv=np.concatenate(UVS);uv[...,1]=1-uv[...,1];a_=uv[:,1]-uv[:,0];b_=uv[:,2]-uv[:,0];log('picture used',round(np.abs(a_[:,0]*b_[:,1]-a_[:,1]*b_[:,0]).sum()/2,3),'pixels per cm',round(lo*SZ/100,1))
@njit(parallel=True,fastmath=True,cache=True)
def bake(P,B,D,burn,V,F,N,U,sz,C,Nm,done):
    for t in prange(len(F)):
        a,b,c=F[t];u=U[t]*sz;x0=int(max(0,math.floor(u[:,0].min()-1)));x1=int(min(sz-1,math.ceil(u[:,0].max()+1)));y0=int(max(0,math.floor(u[:,1].min()-1)));y1=int(min(sz-1,math.ceil(u[:,1].max()+1)))
        d=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
        if abs(d)<1e-9: continue
        e1=V[b]-V[a];e2=V[c]-V[a];s0x=u[1,0]-u[0,0];s0y=u[1,1]-u[0,1];s1x=u[2,0]-u[0,0];s1y=u[2,1]-u[0,1]
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5-u[0,0];py=y+.5-u[0,1];l1=(px*s1y-s1x*py)/d;l2=(s0x*py-px*s0y)/d;l0=1-l1-l2
                if min(l0,l1,l2)<-.02: continue
                p=V[a]*l0+V[b]*l1+V[c]*l2;n=N[a]*l0+N[b]*l1+N[c]*l2;n=n/(math.sqrt((n**2).sum())+1e-12);q=p.copy();ok=True
                for i in range(8):
                    f,m=full(P,B,D,q[0],q[1],q[2]);gx,gy,gz=normal(P,B,D,q[0],q[1],q[2],.0009);f=min(.004,max(-.004,f));q[0]-=gx*f*.8;q[1]-=gy*f*.8;q[2]-=gz*f*.8
                    if abs(f)<.00015: break
                if ((q-p)**2).sum()>.010**2: q=p.copy()
                f,m=full(P,B,D,q[0],q[1],q[2]);gx,gy,gz=normal(P,B,D,q[0],q[1],q[2],.0006)
                if gx*n[0]+gy*n[1]+gz*n[2]<.05: gx,gy,gz=n[0],n[1],n[2]
                o=ao(P,B,D,q[0],q[1],q[2],gx,gy,gz);r,g,bb,wet=paint(P,B,D,q[0],q[1],q[2],gx,gy,gz,o,m,burn)
                # the same corner system that look.js builds on the graphics card
                sg=np.cross(e1,e2);sg=1. if (sg*n).sum()>0 else -1.
                T=np.cross(e2,n)*s0x+np.cross(n,e1)*s1x;Bt=np.cross(e2,n)*s0y+np.cross(n,e1)*s1y;T*=sg;Bt*=sg;k=1/math.sqrt(max((T**2).sum(),(Bt**2).sum())+1e-20);T*=k;Bt*=k
                # solve T*bx - Bt*by + n*bz = G
                a0,a1,a2=T;b0,b1,b2=-Bt;c0,c1,c2=n;de=a0*(b1*c2-b2*c1)-b0*(a1*c2-a2*c1)+c0*(a1*b2-a2*b1)
                if abs(de)<1e-6: bx=by=0.;bz=1.
                else:
                    bx=(gx*(b1*c2-b2*c1)-b0*(gy*c2-gz*c1)+c0*(gy*b2-gz*b1))/de;by=(a0*(gy*c2-gz*c1)-gx*(a1*c2-a2*c1)+c0*(a1*gz-a2*gy))/de;bz=(a0*(b1*gz-b2*gy)-b0*(a1*gz-a2*gy)+gx*(a1*b2-a2*b1))/de
                l=math.sqrt(bx*bx+by*by+bz*bz);inside=min(l0,l1,l2)>=0
                if done[y,x]==2 and not inside: continue
                C[y,x,0]=r;C[y,x,1]=g;C[y,x,2]=bb;Nm[y,x,0]=bx/l;Nm[y,x,1]=by/l;Nm[y,x,2]=wet;done[y,x]=2 if inside else 1
C=np.zeros((SZ,SZ,3));Nm=np.zeros((SZ,SZ,3));done=np.zeros((SZ,SZ),np.int8);k=0
for m in M:
    n=len(m['F']);m['U']=uv[k:k+n];k+=n;bake(m['P'],m['B'],m['D'],m['burn'],m['V'],m['F'],m['N'],m['U'],SZ,C,Nm,done);log('painted',m['name'])
dd,i=distance_transform_edt(done==0,return_indices=True);C=C[i[0],i[1]];Nm=Nm[i[0],i[1]];C[dd>9]=(.2,.17,.15);Nm[dd>9]=(0,0,.4)
Image.fromarray((np.clip(C,0,1)*255).astype(np.uint8)).save(OUT+'creature-c.webp',quality=int(os.environ.get('QC',72)),method=6);q=np.stack([Nm[...,0]*.5+.5,Nm[...,1]*.5+.5,Nm[...,2]],-1);Image.fromarray((np.clip(q,0,1)*255).astype(np.uint8)).save(OUT+'creature-n.webp',quality=int(os.environ.get('QN',52)),method=6)
# ---- bones ----
BONES=['hips','spine','spine1','spine2','neck','head','leftarm','leftforearm','lefthand','rightarm','rightforearm','righthand','leftupleg','leftleg','leftfoot','rightupleg','rightleg','rightfoot','leftfing','lefttips','leftthumb','rightfing','righttips','rightthumb'];ID={b:i for i,b in enumerate(BONES)}
S_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def chain(steps,t): # steps: [(bone, begins at, how soft)]
    w=np.zeros((len(t),24));on=np.ones(len(t))
    for i,(b,_,_) in enumerate(steps): nx=S_(steps[i+1][1]-steps[i+1][2],steps[i+1][1]+steps[i+1][2],t) if i+1<len(steps) else np.zeros(len(t));w[:,ID[b]]+=on*(1-nx);on=on*nx
    return w
def weights(V,kind):
    y=V[:,1]
    if kind in('head','jaw'): return chain([('spine2',0,1),('neck',2.005,.035),('head',2.085,.045)],y)
    if kind=='torso':
        w=chain([('hips',0,1),('spine',1.45,.06),('spine1',1.62,.06),('spine2',1.77,.06),('neck',2.005,.035)],y)
        for s,g in(('left',1),('right',-1)): k=S_(.150,.205,V[:,0]*g)*.55*S_(1.80,1.86,y);w*=(1-k)[:,None];w[:,ID[s+'arm']]+=k
        return w
    if kind.endswith('leg'): s=kind[:-3];return chain([(s+'foot',0,1),(s+'leg',.105,.035),(s+'upleg',.69,.05),('hips',1.27,.05)],y)
    if kind in('left','right'):
        g=1 if kind=='left' else -1;Q=[np.array(Bd.mir(p,g)) for p in(Bd.SH,Bd.EL,Bd.HA,Bd.FI,Bd.TI)];L=[np.linalg.norm(Q[i+1]-Q[i]) for i in range(4)];best=np.full(len(V),9.);t=np.zeros(len(V));at=0
        for i in range(4):
            d=(Q[i+1]-Q[i])/L[i];h=(V-Q[i])@d;h2=np.clip(h,-9 if i==0 else 0,9 if i==3 else L[i]);e=np.linalg.norm(V-Q[i]-h2[:,None]*d,axis=1);nw=e<best;t[nw]=at+h2[nw];best[nw]=e[nw];at+=L[i]
        a=np.cumsum([0]+L);w=chain([('spine2',-9,.0),(kind+'arm',-.005,.035),(kind+'forearm',a[1],.035),(kind+'hand',a[2],.025),(kind+'fing',a[3],.014),(kind+'tips',a[4],.012)],t)
        u=(Q[3]-Q[2])/L[2];side=np.cross(u,[0,1,0]);side/=np.linalg.norm(side);side*=1 if side[2]>0 else -1;big=1.75 if False else 1.;k=S_(.036,.046,(V-Q[2])@side)*S_(.02,.05,(V-Q[2])@u)*(1-S_(.125,.14,(V-Q[2])@u)) # the thumb
        th=ID[kind+'thumb'];w*=(1-k)[:,None];w[:,th]+=k;return w
    return np.zeros((len(V),24))
# ---- how the mouth opens ----
def opened(V,A,jaw):
    p=V-H.C0;hy,hz=-.018,-.012;x,y,z=p.T
    if A==4: # both halves of the face swing out
        k=S_(.022,.066,z)*S_(-.118,-.045,y)*S_(.088,.018,y)*S_(.006,.020,np.abs(x)+.012*S_(.07,.085,z)*(np.abs(x)>.009));an=-.36*k*np.sign(x);cx=np.sign(x)*.045;c,s=np.cos(an),np.sin(an);px=x-cx;pz=z+.005;q=np.stack([cx+px*c-pz*s,y,px*s+pz*c-.005],1);q[:,0]+=np.sign(x)*.012*k;return q+H.C0
    yy=H.MOUTH[A][3];g=(.34,.52,.78)[A-1];w=np.ones(len(V)) if jaw else S_(yy+.006,yy-.006,y)*S_(-.060,-.028,z)*S_(-.150,-.112,y+.25*np.clip(-z,0,1));w=w*g;c,s=np.cos(w),np.sin(w);b=y-hy;d=z-hz;q=np.stack([x,hy+b*c-d*s,hz+b*s+d*c],1)
    if A==3: q[:,0]+=np.sign(x)*S_(0,.012,np.abs(x))*.024*w/g # the split chin
    return q+H.C0
enc=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();out=[]
for m in M:
    V_,F_,U_=m['V'],m['F'],m['U'];key={};vi=[];uu=[];I=[] # a point is doubled where the picture has a seam
    for f,u in zip(F_,U_):
        for a,b in zip(f,u):
            k=(int(a),round(float(b[0])*32000),round(float(b[1])*32000))
            if k not in key: key[k]=len(vi);vi.append(a);uu.append(k[1:])
            I.append(key[k])
    vi=np.array(vi);p=V_[vi];q=dict(name=m['name'],p=enc(np.round(p*4000)*2,'<i2'),uv=enc(np.array(uu),'<i2'),i=enc(I,'<u2'))
    if m['kind']:
        w=weights(p,m['kind']);o=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,o,1);x/=x.sum(1)[:,None];x=np.round(x*255);x[:,0]+=255-x.sum(1);q['si']=enc(o,'u1');q['sw']=enc(x,'u1')
    if m['name'][:4] in('head','teet','low1','low2','low3') : A=int(m['name'][-1]);q['m']=enc(np.round((opened(p,A,m['kind']=='jaw')-p)*4000)*2,'<i2') if (m['name'][0]!='t' or A==4) else ''
    if q.get('m')=='' : del q['m']
    out.append(q);print(m['name'],len(p),len(I)//3)
json.dump(out,open(OUT+'creature.json','w'),separators=(',',':'));log({f:os.path.getsize(OUT+f) for f in('creature.json','creature-c.webp','creature-n.webp')})
Image.fromarray((np.clip(C[::2,::2],0,1)*255).astype(np.uint8)).save('atlas.jpg')
