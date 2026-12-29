import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from prep import splat,norm
from PIL import Image
def Rab(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);w=np.cross(a,b);c=a@b;K=np.array([[0,-w[2],w[1]],[w[2],0,-w[0]],[-w[1],w[0],0]]);return np.eye(3)+K+K@K/(1+c)
z=np.load('brut/kore_peplos.npz');v,f=z['v'],z['f']
# normale du dessus du socle : grand plan presque horizontal dans le bas
n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);A=np.linalg.norm(n,axis=1);n/=np.maximum(A,1e-12)[:,None];c=v[f].mean(1);H=np.ptp(v[:,1]);bas=c[:,1]<v[:,1].min()+H*.17
m=bas&(n[:,1]>.8);u=np.average(n[m],axis=0,weights=A[m])
for t in (.95,.99,.995):
    m=bas&(n@(u/np.linalg.norm(u))>t);u=np.average(n[m],axis=0,weights=A[m])
u/=np.linalg.norm(u);print('haut',u.round(3),'incl.',np.degrees(np.arccos(u[1])).round(1),A[m].sum())
v=v@Rab(u,np.array([0,1.,0])).T
# côtés du socle
n=norm(v,f);cot=(v[:,1]<v[:,1].min()+np.ptp(v[:,1])*.08)&(np.abs(n[:,1])<.2);a=np.degrees(np.arctan2(n[cot][:,0],n[cot][:,2]))%90;h=np.histogram(a,18,(0,90));print(h[0])
np.savez('brut/kp1.npz',v=v,f=f)
im=[splat(v,n,np.radians(d),r=2) for d in (-45,-30,-15,0,15,30,45,60)];Image.fromarray(np.vstack([np.hstack(im[:4]),np.hstack(im[4:])])).save('vues/kp1.png')
