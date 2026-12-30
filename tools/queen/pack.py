# The mirror queen (made separately, raised arms, 350,000 triangles) -> the light ghost of the game: arms down, bones, small pictures.
# python3 pack.py <folder with viewer/queen.json and the pictures> <out folder>. Needs bpy, numpy, scipy, Pillow. Writes queen.json and q-*.webp
import sys,json,gzip,base64,math,os,time;import numpy as np,bpy,scipy.sparse as sp;from scipy.sparse.csgraph import connected_components;from PIL import Image
SRC,OUT=sys.argv[1]+'/viewer/',sys.argv[2]+'/';T0=time.time();log=lambda *a:print(round(time.time()-T0,1),*a,flush=True)
J=json.load(open(SRC+'queen.json'));raw=gzip.decompress(base64.b64decode(J['data']))
def part(p):
    n=p['n'];g=lambda o,t,c:np.frombuffer(raw,t,c,o);P=np.cumsum(g(p['p'],'<i2',n*3).reshape(3,n).astype(int),1).T/1e4;U=np.cumsum(g(p['u'],'<i2',n*2).reshape(2,n).astype(int),1).T/2048;C=g(p['c'],'u1',n*3).reshape(3,n).T.mean(1)/255;I=np.cumsum(g(p['i'],'<i4',p['t']).astype(int)).reshape(-1,3);return P,U,C,I
Q={p['m']:part(p) for p in J['parts'] if p['g']=='queen'}
S=1.315;OFF=np.array([0,0,-.034]);A=.25;HP=np.array([0,1.600,.050]);RH=np.array([[1,0,0],[0,math.cos(A),-math.sin(A)],[0,math.sin(A),math.cos(A)]])
SH,EL,WR=np.array([.165,1.415,-.015]),np.array([.335,1.215,.085]),np.array([.1560,1.478,.128]);nz=lambda v:np.asarray(v,float)/np.linalg.norm(v)
_y=nz([-.20,.97,-.02]);_z=np.array([.70,.10,.70]);_z=nz(_z-_y*(_z@_y));HB=np.stack([np.cross(_y,_z),_y,_z],1)
s_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- bones: like the nun, with her own arms
BN=json.load(open('bones.json'))['bones'];bi={b[0]:i for i,b in enumerate(BN)};pos=lambda n:np.array(BN[bi[n]][2],float)
d1=nz(pos('leftforearm')-pos('leftarm'));d2=nz(pos('lefthand')-pos('leftforearm'));sh=SH*S+OFF;el=sh+d1*np.linalg.norm(EL-SH)*S;wr=el+d2*np.linalg.norm(WR-EL)*S;fd=nz(pos('leftfing')-pos('lefthand'));th=np.array([-.54,.52,.67]);th=nz(th-fd*(th@fd));HN=np.stack([th,fd,np.cross(th,fd)],1)
def rot(a,b): # the shortest turn from a to b
    a,b=nz(a),nz(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
RA=rot(EL-SH,d1);RF=rot(WR-EL,d2);RN=HN@HB.T
FJ,TJ=.090,.128 # finger joints, metres from the wrist
for s,m in(('left',1),('right',-1)):
    M=np.array([m,1,1])
    for n,v in(('arm',sh),('forearm',el),('hand',wr),('fing',wr+fd*FJ*S),('tips',wr+fd*TJ*S),('thumb',wr+fd*.03*S)): BN[bi[s+n]][2]=[round(float(x),4) for x in v*M]
O=EL+(WR-EL)*.31;O_=el+d2*np.linalg.norm(WR-EL)*S*.31 # where the torn cloth hangs from the sleeve
for s,m in(('left',1),('right',-1)): BN.append([s+'cloth',bi[s+'forearm'],[round(float(x),4) for x in O_*[m,1,1]]]);bi[s+'cloth']=len(BN)-1
NB=len(BN)
def chain(steps,t):
    w=np.zeros((len(t),NB));on=np.ones(len(t))
    for i,(b,_,_) in enumerate(steps): nx=s_(steps[i+1][1]-steps[i+1][2],steps[i+1][1]+steps[i+1][2],t) if i+1<len(steps) else np.zeros(len(t));w[:,bi[b]]+=on*(1-nx);on=on*nx
    return w
body=lambda y:chain([('hips',0,1),('spine',1.45,.08),('spine1',1.62,.07),('spine2',1.77,.07)],y)
def one(n,b): w=np.zeros((n,NB));w[:,bi[b]]=1;return w
def head_w(V): # V in her own metres
    h=(V-HP)@RH;k=h[:,1]+.55*np.clip(h[:,2],0,1);w=np.zeros((len(V),NB));a=s_(-.075,-.015,k);b=s_(-.15,-.08,k);w[:,bi['head']]=a;w[:,bi['neck']]=(1-a)*b;w[:,bi['spine2']]=(1-a)*(1-b);return w
def comps(P,I):
    k=np.round(P*5000).astype(int);_,id_=np.unique(k,axis=0,return_inverse=True);id_=id_.reshape(-1);n=id_.max()+1;e=id_[I];g=sp.coo_matrix((np.ones(len(I)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,2]])),shape=(n,n));c=connected_components(g,False)[1];return c[id_]
def dec(P,U,C,I,tris,keep_small=0):
    k=np.round(P*20000).astype(int);_,fi,id_=np.unique(k,axis=0,return_index=True,return_inverse=True);id_=id_.reshape(-1);F=id_[I];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];uvl=U[I[ok]].reshape(-1,2);cl=C[I[ok]].reshape(-1)
    me=bpy.data.meshes.new('x');me.from_pydata(P[fi].tolist(),[],F.tolist());assert len(me.polygons)==len(F);l=me.uv_layers.new(name='u');l.data.foreach_set('uv',uvl.astype(np.float32).ravel());l2=me.uv_layers.new(name='c');l2.data.foreach_set('uv',np.c_[cl,cl].astype(np.float32).ravel())
    o=bpy.data.objects.new('x',me);bpy.context.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(F));m.use_collapse_triangulate=True;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data;e.calc_loop_triangles()
    V=np.array([q.co[:] for q in e.vertices]);nl=len(e.loops);vi=np.empty(nl,np.int32);e.loops.foreach_get('vertex_index',vi);u=np.empty(nl*2,np.float32);e.uv_layers['u'].data.foreach_get('uv',u);c=np.empty(nl*2,np.float32);e.uv_layers['c'].data.foreach_get('uv',c);L=np.empty(len(e.loop_triangles)*3,np.int32);e.loop_triangles.foreach_get('loops',L)
    K=np.c_[vi,np.round(u.reshape(-1,2)*2000)].astype(np.int64);_,a,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);r=(V[vi[a]],u.reshape(-1,2)[a].astype(float),c.reshape(-1,2)[a,0].astype(float),inv.reshape(-1)[L].reshape(-1,3));bpy.data.objects.remove(o);return r
R_=[]
def bend(P,w,Ts): # P with weights over a few moves
    out=np.zeros_like(P)
    for k,f in Ts.items(): out+=w[k][:,None]*f(P)
    return out
def arms(P,m): # one side: her points in the new pose, for skin and sleeve
    X=P*[m,1,1];return X
fA=lambda X:(X-SH)@RA.T*S+sh;fF=lambda X:(X-EL)@RF.T*S+el;fH=lambda X:(X-WR)@RN.T*S+wr;fB=lambda X:X*S+OFF
def put(name,P,U,C,I,w,loose): # P: already in game metres
    t=comps(P,I) if name in() else None
    if t is not None: # a picture that repeats may begin anywhere: every piece starts near 0
        lo_=np.full((t.max()+1,2),1e9);np.minimum.at(lo_,t,U);hi_=np.full((t.max()+1,2),-1e9);np.maximum.at(hi_,t,U);U=U-np.round((lo_+hi_)/2)[t]
    uk=min(2000,int(32700/max(1e-6,np.abs(U).max())))
    enc=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();o=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,o,1);x=x/x.sum(1)[:,None];x=np.round(x*255);x[:,0]+=255-x.sum(1);assert len(P)<65536
    R_.append(dict(name=name,uk=uk,p=enc(np.round(P*8000),'<i2'),uv=enc(np.round(U*uk),'<i2'),so=enc(np.round(np.clip(np.c_[loose,C],0,1)*255),'u1'),i=enc(I,'<u2'),si=enc(o,'u1'),sw=enc(x,'u1')));log(name,len(P),len(I))
def limb(P): # skin and tight sleeve of a side: how far along the bent arm
    m=np.where(P[:,0]>0,1,-1);X=P*np.c_[m,np.ones((len(P),2))];a=((X-SH)@(EL-SH))/((EL-SH)@(EL-SH));f=((X-EL)@(WR-EL))/((WR-EL)@(WR-EL));return m,X,a,f
def side_w(m,**k):
    w=np.zeros((len(m),NB))
    for b,v in k.items():
        for s,g in(('left',1),('right',-1)): w[:,bi[s+b]]+=v*(m==g)
    return w
def sleeve_part(P,U,C,kind):
    m,X,a,f=limb(P);d1_=np.linalg.norm(X-(SH+np.clip(a,0,1)[:,None]*(EL-SH)),axis=1);d2_=np.linalg.norm(X-(EL+np.clip(f,0,1)[:,None]*(WR-EL)),axis=1);up=s_(-.045,.045,d1_-d2_) # 0 upper arm, 1 forearm
    b=1-s_(-.10,.16,a);b*=1-up;Y=fB(X)*b[:,None]+(1-b)[:,None]*(fA(X)*(1-up)[:,None]+fF(X)*up[:,None]);w=side_w(m,arm=(1-b)*(1-up),forearm=up*(1-b));w[:,bi['spine2']]+=b;return Y*np.c_[m,np.ones((len(m),2))],w
def cuff_part(P): # cloth that hangs from the forearm: now it hangs beside the lowered arm
    m,X,_,_=limb(P);h=np.clip(O[1]-X[:,1],-.05,1);R=X-O;R[:,1]=0;dn=np.array([0,-1.,0]);k=s_(0,.10,h);top=fF(X);D=np.array([.10,-1,.12]);D=nz(D);c=O_+np.outer(h*S,D);low=c+R*S*[.72,1,.80];Y=top*(1-k)[:,None]+low*k[:,None];return Y*np.c_[m,np.ones((len(m),2))],side_w(m,forearm=1-k,cloth=k),np.clip(h/.40,0,1)
# ---- skin
P,U,C,I=dec(*Q['head'],7400);Y=P*S+OFF;c=Y[I].mean(1);I=I[(c[:,1]<2.215)&((c[:,2]>.035)|(c[:,1]<2.0))];put('head',Y,U,C,I,head_w(P),0*C) # no skull below the white cloth
P,U,C,I=dec(*Q['hands'],6000);m,X,a,f=limb(P);k=s_(.90,1.10,f);fi=(X-WR)@HB;n1=s_(FJ-.012,FJ+.012,fi[:,1])*k;n2=s_(TJ-.010,TJ+.010,fi[:,1])*k;Y=fF(X)*(1-k)[:,None]+fH(X)*k[:,None];log('hand',fi[k>.99].min(0).round(3),fi[k>.99].max(0).round(3));put('hands',Y*np.c_[m,np.ones((len(m),2))],U,C,I,side_w(m,forearm=1-k,hand=k*(1-n1),fing=k*n1*(1-n2),tips=k*n1*n2),0*C)
P,U,C,I=dec(*Q['eye'],1500);put('eye',P*S+OFF,U,C,I,one(len(P),'head'),0*C)
# ---- cloth: every loose piece finds its place on the body
def cloth(mat,tris,name):
    P,U,C,I=dec(*Q[mat],tris);c=comps(P,I);n=c.max()+1;lo=np.full((n,3),9.);hi=np.full((n,3),-9.);[np.minimum.at(lo[:,k],c,np.abs(P[:,k]) if k==0 else P[:,k]) or np.maximum.at(hi[:,k],c,np.abs(P[:,k]) if k==0 else P[:,k]) for k in range(3)]
    Y=P*S+OFF;w=body(Y[:,1]);l=np.zeros(len(P));mid=(lo+hi)/2;m=np.where(P[:,0]>0,1,-1)
    cu=(lo[:,0]>.14)&(hi[:,1]<1.36)&(lo[:,1]<1.02)&(lo[:,1]>.55);sl=(mid[:,0]>.14)&(lo[:,1]>1.02)&(hi[:,1]<1.62)&~cu&((hi[:,1]<1.52)|(mat!='lace'))
    if mat=='iron': cu&=False;sl=(mid[:,0]>.17)&(mid[:,1]<1.42)&(mid[:,1]>1.0)
    if mat in('glass','gem'): sl&=False
    co=(mid[:,1]>1.40)&~sl&~cu
    if mat in('lace','iron','glass','gem'): w[co[c]]=one(co[c].sum(),'spine2')
    hd=(mid[:,1]>1.60)&(mid[:,0]<.125) if mat!='lace' else np.zeros(n,bool);w[hd[c]]=one(hd[c].sum(),'head')
    q=sl[c]
    if q.any(): Y[q],w[q]=sleeve_part(P[q],U[q],C[q],mat)
    q=cu[c]
    if q.any(): Y[q],w[q],l[q]=cuff_part(P[q])
    sk=(P[:,1]<1.0)&~cu[c]&~sl[c];l[sk]=(np.clip(1-P[sk,1]/1.0,0,1)**1.3);log(mat,'pieces',n,'sleeves',int(sl.sum()),'cuffs',int(cu.sum()),'head',int(hd.sum()))
    return Y,U,C,I,w,l
DR=[cloth('red',13500,'red'),cloth('black',1800,'black')]
def join(name,Z): n=np.cumsum([0]+[len(z[0]) for z in Z]);put(name,np.concatenate([z[0] for z in Z]),np.zeros((n[-1],2)),np.concatenate([z[2] for z in Z]),np.concatenate([z[3]+n[i] for i,z in enumerate(Z)]),np.concatenate([z[4] for z in Z]),np.concatenate([z[5] for z in Z]))
join('dress',DR)
# ---- the clothes of a nun: white cloth round the face and over the shoulders, and the black veil. They were real falling cloth, made for the first nun
NU=json.load(open('habit.json'));f64=lambda t,k:np.frombuffer(base64.b64decode(t),k)
def old(n):
    q=[q for q in NU['parts'] if q['name']==n][0];P=f64(q['p'],'<i2').reshape(-1,3)/8000;I=f64(q['i'],'<u2').reshape(-1,3).astype(int);w=np.zeros((len(P),NB));si=f64(q['si'],'u1').reshape(-1,4);sw=f64(q['sw'],'u1').reshape(-1,4)/255
    for k in range(4): np.add.at(w,(np.arange(len(P)),si[:,k]),sw[:,k])
    return P,I,w
from scipy.spatial import cKDTree
DP=np.concatenate([z[0] for z in DR])
HX,HY,HZ=HEADFIT=(1.16,-.078,.016) # wider, lower, forward: from the old head to hers
def fit(P):
    k=s_(1.84,2.10,P[:,1]);Q_=P.copy();c=P[:,1]>0;Q_[:,0]*=1+(HX-1)*k;Q_[:,2]=(P[:,2]-.03)*(1+(HX-1)*k)+.03+HZ*k;Q_[:,1]+=HY*k;return Q_
P,I,w=old('coif1');P=fit(P);put('coif',P,np.zeros((len(P),2)),np.ones(len(P)),I,w,.12+0*P[:,0])
CP,CI,CW=P,I,w # the veil also lies on top of the head: the upper back of the white cloth, a little bigger
P,I,w=old('veil');P=fit(P);k=s_(1.93,2.12,P[:,1])[:,None];c=np.array([0,2.12,.02]);P=P+(P-c)*[.13,.20,.10]*k
m_=CP[CI].mean(1);t_=CI[(m_[:,1]>2.03)&(m_[:,2]<.095+.35*(m_[:,1]-2.18))];CP2=CP+(CP-[0,2.10,.02])/np.linalg.norm(CP-[0,2.10,.02],axis=1)[:,None]*.012
I=np.concatenate([I,t_+len(P)]);P=np.concatenate([P,CP2]);w=np.concatenate([w,CW]);u_=np.unique(I);r_=np.zeros(len(P),int);r_[u_]=np.arange(len(u_));P,w,I=P[u_],w[u_],r_[I]
put('veil',P,np.zeros((len(P),2)),np.ones(len(P)),I,w,np.clip((1.75-P[:,1])/.75,0,1)*.8)
# ---- the long straight panel in front, from under the white cloth to the shins
nx,ny=15,64;X=np.linspace(-1,1,nx);Yy=np.linspace(1.90,.30,ny);G=np.zeros((ny,nx,3))
for i,y in enumerate(Yy):
    hw=.125+.030*(1.9-y)/1.6
    for j,x in enumerate(X): d=np.abs(DP[:,0]-x*hw)<.035;d&=np.abs(DP[:,1]-y)<.045;z=DP[d,2].max() if d.any() else np.nan;G[i,j]=[x*hw,y,z]
z=G[...,2]
for i in range(ny): b=np.isnan(z[i]);z[i,b]=np.nanmax(z[i]) if (~b).any() else z[i-1]
import scipy.ndimage as nd
z=np.maximum(nd.gaussian_filter(nd.maximum_filter(z,(5,5)),(2.5,1.6)),z)+.012;z+=.006*np.sin(np.linspace(-1,1,nx)*9+np.linspace(0,3,ny)[:,None])*np.linspace(0,1,ny)[:,None];G[...,2]=z
P=G.reshape(-1,3);a=np.arange(ny*nx).reshape(ny,nx);I=np.concatenate([np.stack([a[:-1,:-1],a[1:,:-1],a[:-1,1:]],-1).reshape(-1,3),np.stack([a[:-1,1:],a[1:,:-1],a[1:,1:]],-1).reshape(-1,3)])
ds=cKDTree(DP).query(P,4);DW=np.concatenate([z[4] for z in DR]);w=DW[ds[1]].mean(1);w[:,[i for i,b in enumerate(BN) if 'arm' in b[0] or 'cloth' in b[0]]]=0;w/=np.maximum(w.sum(1),1e-6)[:,None];w[w.sum(1)<.5]=body(P[:,1])[w.sum(1)<.5]
put('panel',P,np.zeros((len(P),2)),np.ones(len(P)),I,w,np.clip(1-P[:,1]/1.35,0,1)**1.3)
json.dump(dict(bones=BN,axis=[round(float(x),4) for x in -th],parts=R_),open(OUT+'queen.json','w'),separators=(',',':'))
# ---- pictures: colour, and relief with the shine in the third channel
im=lambda f,s,m='RGB':np.asarray(Image.open(SRC+f+'.webp').convert(m).resize(s,Image.LANCZOS)).copy()
for n,s,q1,q2 in(('head',(1024,1024),80,64),('hands',(768,768),74,58),('eye',(256,256),84,80)):
    al=n in('hair','lace');c=im(n+'-c',s,'RGBA' if al else 'RGB');N=None if n=='eye' else im(n+'-n',s)
    if n=='eye': N=im('eye-e',s)
    else: N[...,2]=255-im(n+'-r',s)[...,1] if os.path.exists(SRC+n+'-r.webp') else (90 if n=='hair' else 40)
    Image.fromarray(c).save(OUT+f'q-{n}-c.webp',quality=q1,method=6,alpha_quality=60);Image.fromarray(N).save(OUT+f'q-{n}-n.webp',quality=q2,method=6)
sz={f:os.path.getsize(OUT+f) for f in sorted(os.listdir(OUT)) if f[:2]=='q-' or f=='queen.json'};print(sz,sum(sz.values())/1e6)
