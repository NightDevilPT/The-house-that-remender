from sdf import *
C0=np.array([0,2.205,.034])   # middle of the head in the body
def V(x,y,z): return (x,y,z)
def head(kind): # in head space
    c=Clay();R=np.random.default_rng(kind);A=kind
    c.egg((.003,.040,-.018),(.069,.078,.088),k=.0).egg((0,.012,.036),(.052,.052,.042),k=.03)
    c.egg((.086,.030,.018),(.026,.030,.034),k=.030,cut=1,both=True)        # sunken temples
    c.bar((.009,.009,.079),(.052,.016,.050),.0100,.0080,k=.014,both=True).egg((0,.050,.092),(.05,.02,.012),k=.02,cut=1)                    # brow
    c.bar((0,.012,.078),(.001,-.020,.094),.0065,.0080,k=.012)                                  # nose
    c.egg((0,-.026,.092),(.010,.007,.010),k=.008)
    c.bar((.026,-.026,.072),(.061,-.016,.026),.0095,.0075,k=.012,both=True).bar((.061,-.016,.026),(.066,-.010,-.020),.0075,.006,k=.01,both=True)
    c.egg((0,-.047,.054),(.030,.021,.030),k=.016)                                              # upper jaw
    c.bar((0,-.098,.062),(.022,-.095,.050),.0115,.0105,k=.014,both=True).bar((.022,-.095,.050),(.050,-.066,-.006),.0100,.0095,k=.012,both=True).bar((.050,-.066,-.006),(.058,-.018,-.014),.0085,.007,k=.012,both=True)
    c.egg((0,-.106,.066),(.014,.010,.010),k=.012)
    c.bar((.054,-.020,.018),(.050,-.076,.010),.0065,.006,k=.016,both=True)                     # chewing muscle
    c.bar((.040,-.034,.050),(.030,-.084,.044),.0035,.0045,k=.012,both=True)                   # cheek skin
    c.egg((0,-.070,.008),(.034,.036,.032),k=.016).egg((.062,-.052,.040),(.018,.024,.026),k=.014,cut=1,both=True)
    # eye holes and lids
    for s,ey,er in((1,-.004,1.),(-1,-.001,.92)):
        c.egg((s*.031,ey,.082),(.0205*er,.0165,.030),e=(0,0,-s*.25),k=.012,cut=1)
        c.egg((s*.031,ey-.001,.0580),(.0150,.0145,.0150),k=.004)
        c.egg((s*.031,ey-.0015,.0760),(.0128,(.0058,.0066,.0074,.0085)[A-1],.018),e=(0,0,s*.22),k=.0025,cut=1,m=1)
        c.egg((s*.031,ey-.001,.0580),(.0133,.0131,.0134),k=.001,cut=1,m=1)
        c.line([(s*.014,ey-.011,.076),(s*.030,ey-.0165,.075),(s*.046,ey-.010,.062)],[.003,.0035,.0025],k=.006)  # bag under the eye
    # nose holes; the nose itself is half gone
    c.egg((.0052,-.031,.095),(.0036,.0048,.008),e=(.5,0,.3),k=.003,cut=1,m=1,both=True)
    if A>=2: c.egg((-.007,-.019,.103),(.009,.013,.010),k=.004,cut=1,m=1)
    if A>=4: c.egg((.004,-.018,.100),(.010,.016,.013),k=.004,cut=1,m=1)
    # neck: cords and windpipe
    c.bar((0,-.060,-.030),(0,-.250,-.016),.034,.046,k=.02).bar((.050,-.040,-.020),(.014,-.235,.030),.0075,.0070,k=.010,both=True).bar((.030,-.060,-.034),(.046,-.245,-.030),.014,.018,k=.025,both=True)
    for i in range(7): c.egg((0,-.108-.016*i,.013+.0015*i),(.0125,.0062,.0125),k=.006)
    c.egg((.071,-.010,-.022),(.006,.021,.013),e=(0,.3,.1),k=.006,both=True).egg((.077,-.010,-.018),(.005,.012,.007),k=.004,cut=1,both=True)
    if A==3: # the bone has grown wild on one side, the chin is split
        for i in range(16): u=R.normal(size=3);u/=np.linalg.norm(u);u[0]=abs(u[0]);u[1]=abs(u[1])*.8;c.egg(tuple(np.array([.012,.040,-.010])+u*[.070,.078,.080]),(R.uniform(.008,.022),)*3,k=.012)
        c.egg((0,-.112,.066),(.0055,.030,.024),k=.006,cut=1,m=1)
        c.egg((.050,-.046,.062),(.020,.017,.03),k=.004,cut=1,m=1)
    if A==4: maw(c,R)
    else: mouth(c,A,R)
    return c
def maw(c,R): # the whole face has opened from the forehead to the chin
    for i in range(30): u=R.normal(size=3);u/=np.linalg.norm(u);u[1]=u[1]*.8+.2;u[2]=-abs(u[2])*1.0+.15;c.egg(tuple(np.array([0,.035,-.012])+u*[.074,.078,.084]),(R.uniform(.008,.026),)*3,k=.012)
    for s in(1,-1): c.line([(s*.010,.074,.066),(s*.026,.036,.088),(s*.030,-.010,.096),(s*.030,-.056,.090),(s*.018,-.104,.074)],[.006,.0115,.0125,.0115,.008],k=.012)  # thick lips of skin
    c.line([(0,.066,.080),(0,.030,.082),(0,-.050,.080),(0,-.098,.076)],[.007,.0200,.0225,.009],k=.006,cut=1,m=1).egg((0,-.015,.050),(.030,.062,.034),k=.006,cut=1,m=1)
    for s in(1,-1): c.line([(s*.008,.058,.066),(s*.021,.028,.070),(s*.023,-.050,.070),(s*.010,-.092,.066)],[.003,.0055,.006,.004],k=.004,m=1)
    c.line([(.002,-.060,.030),(-.004,-.050,.060),(.004,-.070,.090),(.010,-.098,.104),(.004,-.122,.108)],[.011,.010,.008,.006,.002],k=.004,m=1) # tongue
    for y in(.030,-.046): c.line([(.024,y+.004,.090),(.010,y-.002,.088),(.004,y-.014,.086)],[.0034,.0022,.0010],k=.005).line([(-.024,y-.008,.090),(-.012,y-.016,.088),(-.007,y-.030,.087)],[.0034,.0022,.0010],k=.005) # torn threads of skin
MOUTH={1:(.023,.0085,-.007,-.0695),2:(.041,.0105,-.004,-.0705),3:(.047,.0170,-.002,-.0720),4:(.053,.0200,.004,-.072)}
def mouth(c,A,R):
    w,h,cu,y=MOUTH[A]
    c.egg((0,y,.040),(w*.80,h*1.6+.004,.040),k=.004,cut=1,m=1)
    for s in(1,-1): # the opening follows the round face; one side is torn further
        q=1.25 if s==1 and A>1 else 1.;c.bar((0,y,.092),(s*w*.62*q,y+cu*.4,.076),h,h*.9,k=.004,cut=1,m=1).bar((s*w*.62*q,y+cu*.4,.076),(s*w*q,y+cu,.044),h*.9,h*.45,k=.004,cut=1,m=1)
    # gums
    for u,yy in((1,y+h+.002),(-1,y-h-.002)):
        c.line([(-w*.75,yy+cu*.5,.040),(-w*.45,yy,.062),(0,yy,.073),(w*.45,yy,.062),(w*.75,yy+cu*.5,.040)],[.005,.006,.0062,.006,.005],k=.004,m=1)
    if A>1: # skin that still hangs between the lips
        for i in range(3+A*2): x=R.uniform(-1,1)*w*.95;z=.082-9*x*x;c.line([(x,y+h+.003,z),(x+R.uniform(-.003,.003),y+R.uniform(-.004,.004),z-.004),(x+R.uniform(-.008,.008),y-h-.003,z-.002)],[.0024,R.uniform(.0007,.0013),.0024],k=.004)
def eyes(A):
    c=Clay()
    for s,ey in((1,-.004),(-1,-.001)): c.egg((s*.031,ey-.001,.0580),(.0128,.0128,.0128),k=0,m=4)
    return c
def ring(A): # teeth of the open face, from both sides
    c=Clay();R=np.random.default_rng(3)
    for s in(1,-1):
        for row in(0,1):
            for i in range(13):
                u=(i+.5)/13;y=.056-.150*u;q=math.sin(math.pi*u)**.6;x=s*(.006+.020*q);L=R.uniform(.45,1.3)*(.008+.012*q)*(1-.25*row);r=.0036*R.uniform(.7,1.1);z=.082-.018*row-.010*(1-q);e=(x-s*L,y+R.uniform(-.005,.005)-.004,z+.010*R.uniform(.2,1.2))
                if R.random()>.1: c.bar((x+s*.003,y,z-.002),((x*1.1+e[0])/2,y-.001,(z+e[2])/2+.002),r,r*.75,k=0,m=2).bar(((x*1.1+e[0])/2,y-.001,(z+e[2])/2+.002),e,r*.75,r*.12,k=.001,m=2)
    return c
def teeth(A,side): # crooked, broken, brown. side 1: above, -1: below
    c=Clay();R=np.random.default_rng(A*10+side);w,h,cu,y=MOUTH[A];n=(9,13,15,17)[A-1]
    for i in range(n):
        u=(i+.5)/n*2-1;x=u*w*.88;z=.0745-.030*(abs(u)**2.2)*(w/.045)**1.4;yy=y+cu*u*u*.8+side*(h+.003);L=(.0095,.0125,.0165,.022)[A-1]*R.uniform(.45,1.25)*(1.35 if abs(abs(u)-.42)<.08 else 1)
        if R.random()<.14: continue
        r=w*.80/n*R.uniform(.75,1.1);t=R.uniform(-.0035,.0035);f=R.uniform(-.003,.002);sharp=(.55,.38,.22,.12)[A-1]*R.uniform(.7,1.3);c.bar((x,yy,z),(x+t*.4,yy-side*L*.5,z+.002+f*.5),r,r*.82,k=0,m=2).bar((x+t*.4,yy-side*L*.5,z+.002+f*.5),(x+t,yy-side*L,z+f),r*.82,r*sharp,k=.002,m=2)
    return c
if __name__=='__main__':
    import sys,time;from PIL import Image
    t=time.time();I=[]
    for A in map(int,(sys.argv[1] if len(sys.argv)>1 else '1234')):
        c=head(A);[c.r.extend(q.r) for q in ((eyes(A),ring(A)) if A==4 else (eyes(A),teeth(A,1),teeth(A,-1)))];D={1:[.8,.7,.15,1,.5],2:[1,1,.3,1,1],3:[1.1,1.2,.45,1,1.2],4:[1.3,1.3,.7,1,1.5]}[A]
        for eye in((.0,.0,.75),(.55,.02,.50)): I.append(look(c,D,(0,-.03,.0),eye,.52,480,620,burn={1:0,2:0,3:.05,4:.16}[A]))
        print(A,time.time()-t)
    n=len(I)//2;S=Image.new('RGB',(480*n,1240))
    for i,a in enumerate(I): S.paste(a,(i//2*480,i%2*620))
    S.save('heads.jpg',quality=88)
