import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from glb import lire
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def norm(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); N=np.stack([np.bincount(f.ravel(),np.repeat(n[:,k],3),len(v)) for k in range(3)],1); return N/np.maximum(np.linalg.norm(N,axis=1),1e-20)[:,None]
def splat(v,n,yaw,H=420,W=360,pitch=0,r=1):
    c,s=np.cos(yaw),np.sin(yaw); R=np.array([[c,0,-s],[0,1,0],[s,0,c]]); cp,sp=np.cos(pitch),np.sin(pitch); R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@R
    p=v@R.T; m=n@R.T; k=min((H-20)/np.ptp(p[:,1]),(W-10)/np.ptp(p[:,0])); x=(W/2+(p[:,0]-(p[:,0].min()+p[:,0].max())/2)*k).astype(int); y=(H-10-(p[:,1]-p[:,1].min())*k).astype(int)
    o=np.argsort(p[:,2]); L=np.array([-.4,.6,.7]);L/=np.linalg.norm(L); sh=(40+200*np.clip(m@L,0,1)).astype('u1'); I=np.full((H,W),255,'u1')
    for dx in range(-r,r+1):
        for dy in range(-r,r+1):
            pass
    Z=np.full((H,W),-1e9)
    for dx in range(-r,r+1):
        for dy in range(-r,r+1):
            X=np.clip(x[o]+dx,0,W-1);Y=np.clip(y[o]+dy,0,H-1); zz=np.full((H,W),-1e9); ii=np.zeros((H,W),'u1'); zz[Y,X]=p[o,2]-(abs(dx)+abs(dy))*1e-3/k; ii[Y,X]=sh[o]; q=zz>Z; Z[q]=zz[q]; I[q]=ii[q]
    return I
def un(nom):
    v,f,_=lire(f'scans/{nom}.glb'); k=np.ptp(v,axis=0).max(); u,i=np.unique(np.round(v/k*2e5).astype(np.int64),axis=0,return_inverse=True); i=i.ravel()
    w=np.stack([np.bincount(i,v[:,a])/np.bincount(i) for a in range(3)],1); f=i[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    nc,l=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(len(w),len(w))),False); cf=np.bincount(l[f[:,0]],minlength=nc); keep=cf>len(f)*.004
    f=f[keep[l[f[:,0]]]]; us,inv=np.unique(f,return_inverse=True); w=w[us]; f=inv.reshape(-1,3); np.savez(f'brut/{nom}.npz',v=w,f=f)
    n=norm(w,f); I=np.hstack([splat(w,n,a,pitch=0,r=1 if len(w)>1e5 else 2) for a in (0,np.pi/2,np.pi,-np.pi/2)]); im=Image.fromarray(I); ImageDraw.Draw(im).text((5,5),nom,fill=0); im.save(f'vues/{nom}.png')
    return nom,len(w),len(f),nc,sorted(cf)[-5:],w.min(0).round(3),w.max(0).round(3)
if __name__=='__main__':
    N=[x[:-4] for x in sorted(os.listdir('scans'))]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(un,N): print(*r)
    im=[Image.open(f'vues/{n}.png') for n in N]; S=Image.new('L',(2880,420*5),255); [S.paste(x,((i%2)*1440,i//2*420)) for i,x in enumerate(im)]; S.save('vues/planche.png')
