import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import gaussian_filter,distance_transform_edt,binary_closing,binary_opening,binary_erosion,label
from grille import vue,cote
def garde(v,f):
    u,i=np.unique(f,return_inverse=True); return v[u],i.reshape(-1,3).astype('<i4')
def pose(v,f,H,sol=None):
    lo,hi=v.min(0),v.max(0); k=H/(hi[1]-lo[1]); return (v-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*k,f.astype('<i4')
def tourne(v,d):
    c,s=np.cos(d),np.sin(d); return v@np.array([[c,0,-s],[0,1,0],[s,0,c]]).T
z=np.load('brut/kp1.npz'); v,f=pose(tourne(z['v'],np.radians(-37)),z['f'],1.3); np.savez('brut/kore_peplos_o.npz',v=v,f=f)
z=np.load('brut/kore_chiton.npz'); v,f=pose(z['v'],z['f'],2.05); np.savez('brut/kore_chiton_o.npz',v=v,f=f)
# aurige : sans le socle du musée, dos refermé d'après la silhouette
z=np.load('brut/aurige.npz'); v,f=z['v'],z['f']; v=v-[v[:,0].mean(),v[:,1].min(),0]; c=v[f].mean(1); n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None]
SOL=.262; v,f=garde(v,f[c[:,1]>SOL])
_,l=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(v),len(v))),False); cf=np.bincount(l[f[:,0]]); print('morceaux',sorted(cf)[-6:]); v,f=garde(v,f[cf[l[f[:,0]]]>1500])
p=.004; x0,y0=v[:,0].min()-.04,v[:,1].min()-.0; W,Hh=int(np.ptp(v[:,0])/p)+20,int(np.ptp(v[:,1])/p)+14
T=v[f]; a=[]; 
for i in range(6):
    for j in range(6-i): a.append((i/5,j/5,1-i/5-j/5))
P=(np.einsum('kj,njd->nkd',np.array(a),T)).reshape(-1,3); ix=((P[:,0]-x0)/p).astype(int); iy=((P[:,1]-y0)/p).astype(int)
zb=np.full((Hh,W),1e9); np.minimum.at(zb,(iy,ix),P[:,2]); zf=np.full((Hh,W),-1e9); np.maximum.at(zf,(iy,ix),P[:,2]); M=zb<1e8; M=binary_closing(np.pad(M,8),np.ones((5,5)))[8:-8,8:-8]
# avant-bras exclus : la main seule devant n'a pas de dos ; on la reconnaît à son arrière bien en avant du corps
B=M&~((zb<1e8)&(zb>-2.0)); B=binary_opening(B,np.ones((3,3)))
d=distance_transform_edt(B)*p
yy=np.arange(Hh)*p
# bord : z de la coque à la limite de la silhouette, lissé ; dos bombé de quelques centimètres
bord=B&~binary_erosion(B,np.ones((3,3)),iterations=2); val=np.where(bord&(zb<1e8),zb,np.nan); q=~np.isnan(val); idx=distance_transform_edt(~q,return_distances=False,return_indices=True); R=val[tuple(idx)]; w=gaussian_filter(R,9)
zmini=gaussian_filter(np.where(zb<1e8,zb,R),4); D=np.minimum(w,zmini)
bom=np.where(yy[:,None]>1.40,.035,.03)*np.sqrt(np.clip(d/.07,0,1)*(2-np.clip(d/.07,0,1)))
S=gaussian_filter(D,2.5)+.012-bom-.012*np.clip(d/.03,0,1)
# plis continués dans le dos de la robe
robe=np.clip((yy-.05)/.03,0,1)*np.where(yy<1.13,1,np.clip((1.16-yy)/.03,0,1)); X=x0+np.arange(W)*p; S-=robe[:,None]*.006*np.cos((X+.012)*2*np.pi/.043)[None,:]*np.clip(d/.03,0,1)
num=-np.ones((Hh,W),int); num[B]=np.arange(B.sum()); jy,jx=np.nonzero(B); V2=np.c_[x0+(jx+.5)*p,y0+(jy+.5)*p,S[B]]
a,b,c2,e=num[:-1,:-1],num[:-1,1:],num[1:,1:],num[1:,:-1]; ok=(a>=0)&(b>=0)&(c2>=0)&(e>=0); F2=np.vstack([np.c_[a[ok],c2[ok],b[ok]],np.c_[a[ok],e[ok],c2[ok]]])
n=np.cross(V2[F2[:,1]]-V2[F2[:,0]],V2[F2[:,2]]-V2[F2[:,0]]); print('dos vers -z',n[:,2].mean()<0,len(F2)); f=np.vstack([f,F2+len(v)]); v=np.vstack([v,V2]); v,f=pose(v,f,1.8); v[:,2]+=.13; np.savez('brut/aurige_o.npz',v=v,f=f)
for nom in ('kore_peplos','kore_chiton','aurige'):
    z=np.load(f'brut/{nom}_o.npz'); v,f=z['v'],z['f']; print(nom,v.min(0).round(3),v.max(0).round(3),len(f)); cote([vue(v,f,0,1,900,pas=.1),vue(v,f,2,-1,900,pas=.1),vue(v,f,0,-1,900,pas=.1),vue(v,f,2,1,900,pas=.1)]).save(f'vues/o_{nom}.png')
