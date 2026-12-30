from sdf import *
SH=np.array([.1749,1.9075,.0246]);EL=np.array([.3507,1.6588,.0396]);HA=np.array([.5032,1.4424,.2843]);FI=np.array([.5497,1.3714,.3739]);TI=np.array([.5669,1.3218,.4159])
def mir(p,s): return (p[0]*s,p[1],p[2])
def torso(A): # A 1 starved, 2 faces press through the skin
    c=Clay();R=np.random.default_rng(4+A)
    c.egg((0,1.775,-.022),(.106,.150,.072),k=0).egg((0,1.60,-.030),(.074,.12,.050),k=.05).egg((0,1.40,-.010),(.098,.10,.070),k=.05).egg((0,1.30,0),(.105,.09,.075),k=.04)
    c.egg((0,1.545,.062),(.085,.085,.045),k=.05,cut=1)                                  # the belly has fallen in
    for i in range(8): # ribs
        y=1.905-.036*i;w=(.082,.104,.116,.122,.122,.117,.108,.094)[i];d=(.062,.072,.080,.084,.084,.080,.072,.060)[i];P=[]
        for a in np.linspace(-2.75,-.10 if i<6 else -.62,9): P.append((math.sin(-a)*w,y-.050*(1-abs(a)/2.75)**1.0*(1 if i<6 else .5)+(.018 if abs(a)<.4 else 0),-.022+math.cos(a)*d))
        for s in(1,-1): c.line([mir(p,s) for p in P],[.0062]*9,k=.009)
    c.bar((0,1.905,.052),(0,1.755,.062),.012,.009,k=.012)                                   # breastbone
    c.line([(.012,1.915,.050),(.070,1.932,.046),(.125,1.925,.016),(.170,1.932,.008)],[.0095,.0080,.0085,.0105],k=.012,both=True)
    c.egg((.085,1.945,.012),(.040,.016,.022),k=.016,cut=1,both=True)
    c.bar((0,2.02,-.018),(0,1.90,-.030),.046,.056,k=.03).bar((.030,2.02,-.030),(.150,1.925,-.018),.016,.020,k=.03,both=True)
    c.egg((.080,1.80,-.092),(.048,.078,.014),e=(0,0,.25),k=.014,both=True).bar((.040,1.875,-.088),(.160,1.905,-.040),.008,.010,k=.012,both=True)   # shoulder blades
    for i in range(17): c.egg((0,1.985-.043*i,-.088+(.016 if i<3 else 0)+.030*ss(6,13,i)),(.0085,.0125,.017),e=(.5,0,0),k=.010)
    c.egg((.082,1.395,.030),(.020,.046,.030),e=(0,0,-.5),k=.016,both=True)                     # hip bones
    c.egg((.172,1.905,.012),(.036,.040,.036),k=.03,both=True)
    for s in(1,-1):
        for i in range(4): c.bar((s*(.05+.016*i),1.878-.004*i,.052-.010*i),(s*.158,1.892,.024),.0040,.0055,k=.010) # cords of the chest
    if A==2: # those he took: their faces press out of him
        for x,y,z,q,t,yaw in((-.030,1.600,.040,1.0,.25,-.15),(.058,1.700,.062,.92,-.3,.45),(-.074,1.775,.050,.80,.15,-.7),(.030,1.470,.050,.85,.1,.2),(.0,1.76,-.105,1.0,0,math.pi),(-.088,1.63,-.060,.8,.3,-2.3)): face(c,(x,y,z),q,t,yaw)
        for i in range(22): a=R.uniform(-3.1,3.1);y=R.uniform(1.42,1.95);c.egg((math.sin(a)*.10,y,-.03+math.cos(a)*.07),(R.uniform(.010,.026),)*3,k=.016)
    return c
def face(c,at,q,tilt,yaw): # a small screaming face under the skin
    M=rot((0,yaw,tilt));p=lambda x,y,z:tuple(np.array(at)+M@(np.array([x,y,z])*q));e=(0,yaw,tilt)
    c.egg(p(0,0,-.010),(.034*q,.046*q,.034*q),e,k=.018).bar(p(-.018,.014,.018),p(.018,.014,.018),.005*q,k=.008).bar(p(0,.010,.022),p(0,-.006,.028),.0035*q,.0045*q,k=.007).bar(p(-.024,-.004,.012),p(-.010,-.010,.020),.004*q,k=.008).bar(p(.024,-.004,.012),p(.010,-.010,.020),.004*q,k=.008)
    for s in(1,-1): c.egg(p(s*.0125,.004,.026),(.0078*q,.0060*q,.013*q),e,k=.005,cut=1)
    c.egg(p(0,-.027,.022),(.0085*q,.0125*q,.017*q),e,k=.004,cut=1,m=1)
def hand(c,H,F,T,s,big,R): # H wrist, F knuckles, T middle of the fingers
    u=(F-H)/np.linalg.norm(F-H);v=(T-F)/np.linalg.norm(T-F);side=np.cross(u,[0,1,0]);side/=np.linalg.norm(side);up=np.cross(side,u);up=up if up[1]>0 else -up;P=lambda *a:tuple(sum(a))
    side=side*(1 if side[2]>0 else -1);B=big;c.egg(P(H),(.020*B,)*3,k=.015)
    for i in range(4):
        o=(i-1.5);k0=F+side*o*.021*B-up*abs(o)*.003;c.line([P(H,side*o*.008*B),P((H+k0)/2,up*.004),P(k0)],[.0090*B,.0078*B,.0105*B],k=.010)
        L=(.95,1.12,1.06,.86)[i]*B;m=k0+(T-F)*1.05*L+side*o*.005+up*.004;e=m+v*.062*L+side*o*.003;t=e+(v*.85+np.array([0,-.5,0])+u*.1)*.030*L;c.bar(P(k0),P(m),.0082*B,.0066*B,k=.007).egg(P(m),(.0090*B,)*3,k=.006).bar(P(m),P(e),.0064*B,.0056*B,k=.005).egg(P(e),(.0070*B,)*3,k=.004)
        c.line([P(e),P((e+t)/2,up*.004),P(t)],[.0058*B,.0042*B,.0009],k=.003,m=2)
    a=H+u*.030+side*.018*B;b=a+u*.050+side*.026*B-up*.012;d=b+u*.045+side*.004;c.line([P(a),P(b),P(d)],[.0110*B,.0082*B,.0066*B],k=.010).line([P(d),P(d+v*.020),P(d+v*.034+side*-.004)],[.0060*B,.0040*B,.0008],k=.003,m=2)
def arm(s,A): # A 1 thin, 2 grown wild
    c=Clay();R=np.random.default_rng(9);f=lambda p:np.array(mir(p,s));S,E,H,F,T=map(f,(SH,EL,HA,FI,TI));a=(E-S);b=(H-E);n=np.cross(a,b);n/=np.linalg.norm(n);P=lambda *q:tuple(sum(q));w=np.cross(a,n);w/=np.linalg.norm(w);w2=np.cross(b,n);w2/=np.linalg.norm(w2)
    if A==1:
        c.bar(P(S),P(E),.021,.017,k=0).egg(P(S),(.034,)*3,k=.02);c.line([P(S,w*.018),P(S,a*.45,w*.020),P(E,w*.006)],[.011,.0165,.008],k=.010).line([P(S,-w*.020),P(S,a*.4,-w*.020),P(E,-w*.012)],[.012,.0145,.007],k=.010)
        c.egg(P(E),(.024,)*3,k=.012).egg(P(E,-w2*.016),(.014,)*3,k=.008).bar(P(E,n*.009),P(H,n*.009),.0150,.0105,k=.010).bar(P(E,-n*.010),P(H,-n*.010),.0130,.0105,k=.007)
        c.line([P(E,w2*.012),P(E,b*.32,w2*.017),P(H,w2*.004)],[.012,.0145,.005],k=.009)
        for i in(-1,0,1): c.bar(P(E,b*.35,n*i*.010,-w2*.012),P(H,n*i*.007,-w2*.011),.0045,.0034,k=.005)
        hand(c,H,F,T,s,1.12,R)
    else: # twisted cords of flesh, lumps, bone that has come through the skin, and a hand like a rake
        c.bar(P(S),P(E),.040,.036,k=0).egg(P(S),(.062,.060,.058),k=.03).bar(P(E),P(H),.040,.034,k=.02)
        for j in range(6):
            q=[];r=[]
            for i in range(15): t=i/14;an=j*1.047+t*5.2;o=S+(E-S)*min(1,t*2) if t<.5 else E+(H-E)*(t*2-1);X,Y=(n,w) if t<.5 else (n,w2);g=.036*(1-.25*t)+.010*math.sin(t*9+j);q.append(P(o,X*math.cos(an)*g,Y*math.sin(an)*g));r.append(.013+.005*math.sin(t*14+j*2))
            c.line(q,r,k=.006)
        for i in range(26): t=R.random();o=S+(E-S)*t*2 if t<.5 else E+(H-E)*(t*2-1);u=R.normal(size=3);u/=np.linalg.norm(u);c.egg(P(o,u*.045),(R.uniform(.009,.026),)*3,k=.012)
        for i in range(7): t=.12+.11*i;o=S+(E-S)*t*2 if t<.5 else E+(H-E)*(t*2-1);d=-(w if t<.5 else w2)+R.normal(size=3)*.35;d/=np.linalg.norm(d);L=R.uniform(.05,.12);c.line([P(o,d*.03),P(o,d*(.04+L*.5),np.array([0,.008,0])),P(o,d*(.04+L),np.array([0,.030,0]))],[.010,.0065,.0008],k=.006,m=2)
        hand(c,H,F,T,s,1.75,R)
    return c
def leg(s):
    c=Clay();f=lambda *p:(p[0]*s,p[1],p[2]);c.line([f(.105,1.28,.0),f(.125,1.0,.018),f(.147,.70,.036)],[.058,.044,.028],k=.02).line([f(.10,1.2,-.03),f(.13,.95,-.012),f(.150,.70,.010)],[.03,.026,.012],k=.012)
    c.egg(f(.147,.690,.048),(.026,.032,.022),k=.012).line([f(.147,.68,.036),f(.160,.42,.030),f(.1819,.11,.004)],[.024,.0165,.0165],k=.012).line([f(.150,.67,.010),f(.166,.50,-.012),f(.180,.22,-.018),f(.183,.10,-.026)],[.014,.024,.008,.009],k=.010)
    c.egg(f(.1819,.070,-.012),(.026,.040,.036),k=.014)
    for i in range(5): x=.156+.016*i;l=(.150,.150,.142,.132,.120)[4-i] if 0 else (.118,.132,.142,.150,.152)[4-i];c.line([f(.182,.085,.010),f(x+.003,.045,l*.55),f(x,.020,l)],[.017,.0105,.0085],k=.010).bar(f(x,.020,l),f(x+(i-2)*.002,.014,l+.036),.0082,.0062,k=.006).bar(f(x,.016,l+.034),f(x,.006,l+.056),.0055,.001,k=.003,m=2)
    c.bar(f(.182,.018,-.03),f(.184,.012,.13),.014,.010,k=.02);return c
def limb(part): # the arms that grow out of his back: part 1 above, 2 below with the hand. Along x
    c=Clay();R=np.random.default_rng(20+part);l=.42
    if part==1: c.bar((0,0,0),(l,0,0),.023,.016,k=0).line([(0,.012,0),(l*.4,.018,.004),(l,.004,0)],[.018,.016,.008],k=.010).line([(0,-.012,.01),(l*.5,-.014,.006),(l,-.004,0)],[.014,.012,.007],k=.008).egg((0,0,0),(.040,)*3,k=.03).egg((l,0,0),(.022,)*3,k=.012)
    else:
        c.egg((0,0,0),(.021,)*3,k=0).bar((0,.008,0),(l,.006,0),.012,.0095,k=.008).bar((0,-.009,0),(l,-.007,0),.0115,.009,k=.006).line([(0,.0,.012),(l*.3,.0,.016),(l,0,.005)],[.010,.012,.005],k=.008)
        hand(c,np.array([l,0,0.]),np.array([l+.105,-.03,.02]),np.array([l+.150,-.075,.035]),1,1.2,R)
    return c
if __name__=='__main__':
    import time;from PIL import Image;t=time.time()
    from heads import head,C0,eyes,teeth,ring
    def put(c,o,at):
        for q in c.r: q=list(q);q[4]+=at[0];q[5]+=at[1];q[6]+=at[2]; (q.__setitem__(slice(7,10),[q[7]+at[0],q[8]+at[1],q[9]+at[2]]) if q[0]==0 else 0);o.r.append(q)
    I=[]
    for A in(1,2):
        c=torso(A);[c.r.extend(q.r) for q in(arm(1,1),arm(-1,A),leg(1),leg(-1))];h=(1,3)[A-1];put(head(h),c,C0);put(teeth(h,1),c,C0);put(teeth(h,-1),c,C0)
        for eye in((0,1.5,4.),(-2.6,1.7,-2.9)): I.append(look(c,[1,1.1,.35,.5,1.],(0,1.18,.1),eye,.66,480,860,burn=(0,.05)[A-1]))
    c=limb(1);I.append(look(c,[1,1,.3,.5,1],(.25,0,0),(.25,.3,1.),.7,480,430));I.append(look(limb(2),[1,1,.3,.5,1],(.3,0,0),(.3,.3,1.),.7,480,430))
    print(time.time()-t);S=Image.new('RGB',(2400,860))
    for i,a in enumerate(I[:4]): S.paste(a,(i*480,0))
    S.paste(I[4],(1920,0));S.paste(I[5],(1920,430));S.save('body.jpg',quality=88)
