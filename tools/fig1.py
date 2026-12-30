# Step 1 of the tall figure: the MakeHuman body as a starved, very long man, once with a slack mouth and once with the mouth wide open.
import sys,pickle;sys.argv=['x']
import numpy as np
from settings import check
import body
X='expression/units/caucasian/'
base={'head/head-age-incr':.9,'neck/neck-scale-vert-incr':1.0,'neck/neck-scale-horiz-decr':.5,'eyes/l-eye-bag-incr':1,'eyes/r-eye-bag-incr':1,
 **{f'cheek/{s}-cheek-{k}':v for s in 'lr' for k,v in(('volume-decr',1.3),('inner-decr',1.2),('bones-incr',1.1))},'asym/asym-jaw-1-l':.5,'asym/asym-jaw-2-l':.4,'chin/chin-jaw-drop-incr':.6}
def make(n,d):
    det={**base,**{X+k:v for k,v in d.items()}};det={k:v for k,v in det.items() if body.loc(k) or print('no slider',k)}
    C,bad,_=check(dict(name='Tall Figure',look='human',gender=.72,age=.9,muscle=.16,weight=.0,height=.62,proportions=.35,smile=0,race=dict(caucasian=1.,asian=0.,african=0.),details=det));print(bad)
    B=body.Body(C);S=1.92/B.H1;f=lambda v:(v-np.array([0,0,B.floor]))*S
    return B,dict(V=f(B.V),bones={k:(f(B.bh[b]),f(B.bt[b])) for k,b in B.A.items()})
sl=lambda k,v:{k:v}
A,a=make('calm',{'mouth-open':.35,'mouth-depression':.7,'mouth-part-later':.3,'nose-compression':.4,'eye-left-opened-up':.5,'eye-right-opened-up':.5})
B,b=make('scream',{'mouth-open':1.5,'mouth-elevation':.5,'mouth-part-later':.0,'nose-compression':1,'nose-left-elevation':1,'nose-right-elevation':1,'eye-left-opened-up':1,'eye-right-opened-up':1,'mouth-retraction':.4})
pickle.dump(dict(calm=a['V'],scream=b['V'],bones=a['bones'],W=[{k.split(':')[-1].lower():x for k,x in w.items()} for w in A.W],F=[A.F[k] for k in A.body],UV=[A.FUV[k] for k in A.body],grp=A.grp,part={i:A.part(i) for i in A.bv},eyeF={s:[f for f in A.F if all(f'helper-{s}-eye' in A.grp[i] for i in f)] for s in 'lr'}),open('/home/user/house/out/fig1.pkl','wb'))
