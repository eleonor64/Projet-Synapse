import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,subprocess,parties
from parties import cap,sous,champs,POIDS,boite,et,S
S.clear(); S.update({
'kore_peplos':[('plinthe',sous(.113)),('tete',cap((0,1.24,-.005),(0,1.17,.0),.075)),('corps',cap((-.05,1.04,0),(.05,1.04,0),.06),cap((0,.95,.0),(0,.2,0),.09)),('brasD',cap((-.135,1.03,-.045),(-.15,.86,-.03),(-.148,.66,.045),.032)),('brasG',cap((.13,1.03,-.045),(.155,.9,-.04),.036),cap((.15,.9,-.02),(.16,.9,.02),.035))],
'kore_chiton':[('plinthe',sous(.203)),('tete',cap((0,1.96,.05),(0,1.85,.09),.11)),('etai',cap((-.05,.21,.0),(-.05,.42,.0),.05),cap((.06,.21,0),(.06,.33,0),.05)),('corps',cap((-.12,1.6,.03),(.12,1.6,.03),.09),cap((0,1.5,.05),(0,.55,.05),.13))],
'aurige':[('tete',cap((-.02,1.74,-.02),(-.02,1.63,0),.085)),('corps',cap((-.12,1.43,-.03),(.13,1.43,-.03),.09),cap((0,1.35,-.02),(0,.2,-.02),.17)),('brasD',cap((-.235,1.27,-.04),(-.24,1.24,.1),(-.25,1.23,.4),.03)),('pieds',cap((-.06,.05,-.02),(-.06,.02,.1),.045),cap((.05,.05,-.02),(.09,.02,.1),.045))]})
import emballe
C={'kore_peplos':26000,'kore_chiton':30000,'aurige':32000}
for n in S:
    z=np.load(f'brut/{n}_o.npz'); v,f=z['v'],z['f'].astype('<i4'); D,N=champs(n,v); W=np.array([POIDS.get(x,1.) for x in N])[D.argmin(1)]
    with open(f'leger/{n}.in','wb') as o: np.array([len(v),len(f)],'<i4').tofile(o); v.astype('<f8').tofile(o); f.tofile(o); W.astype('<f8').tofile(o)
    r=subprocess.run(['outils/qem',f'leger/{n}.in',f'leger/{n}.out',str(C[n])],capture_output=True,text=True); os.remove(f'leger/{n}.in'); print(r.stdout+r.stderr); print(parties.un(n)); print(*emballe.go(n))
