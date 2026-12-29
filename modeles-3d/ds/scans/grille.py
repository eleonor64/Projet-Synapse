import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from prep import norm
from PIL import Image,ImageDraw
def lit(n):
    b=open(f'leger/{n}.out','rb').read(); nv,nf=np.frombuffer(b,'<i4',2); v=np.frombuffer(b,'<f8',nv*3,8).reshape(-1,3); f=np.frombuffer(b,'<i4',nf*3,8+nv*24).reshape(-1,3); return v,f
def vue(v,f,ax,sg,H=760,lab=None,pal=None,pas=None):
    # ax : axe horizontal (0=x,2=z) ; sg : sens ; rendu par densification
    n=norm(v,f); T=v[f]; N=n[f]; e=max(np.linalg.norm(T[:,1]-T[:,0],axis=1).max(),1e-9); h=np.ptp(v[:,1]); k=(H-30)/h; ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2*k*k
    m=np.minimum(np.ceil(ar*3).astype(int)+3,400); i=np.repeat(np.arange(len(f)),m); r=np.random.default_rng(1).random((len(i),2)); q=r.sum(1)>1; r[q]=1-r[q]; w=np.c_[1-r.sum(1),r]
    p=(T[i]*w[:,:,None]).sum(1); g=(N[i]*w[:,:,None]).sum(1); a0=p[:,ax]*sg; lo=(v[:,ax]*sg).min(); W=int(np.ptp(v[:,ax])*k)+60; prof=p[:,2]*sg if ax==0 else -p[:,0]*sg
    x=((a0-lo)*k+30).astype(int); y=(H-15-(p[:,1]-v[:,1].min())*k).astype(int); d=np.array([-.4*sg if ax==0 else .3*0,.6,0]); L=np.zeros(3); L[1]=.55; L[ax]=-.4*sg; L[2 if ax==0 else 0]=.7*(sg if ax==0 else -sg); s=.2+.8*np.clip(g@(L/np.linalg.norm(L)),0,1)
    o=np.argsort(prof); I=np.full((H,W,3),255.); c=np.ones((len(p),3))*235 if lab is None else pal[lab[i]]; I[np.clip(y[o],0,H-1),np.clip(x[o],0,W-1)]=(c*s[:,None])[o]
    im=Image.fromarray(I.astype('u1')); D=ImageDraw.Draw(im); pas=pas or [t for t in (.05,.1,.2,.5,1,2) if t*k>38][0]
    for t in np.arange(np.floor(v[:,ax].min()/pas),np.ceil(v[:,ax].max()/pas)+1)*pas: X=(t*sg-lo)*k+30; D.line([X,0,X,H],fill=(220,60,60) if abs(t)>1e-6 else (0,0,255)); D.text((X+2,H-12),f'{t:.2f}'.rstrip('0').rstrip('.'),fill=(200,0,0))
    for t in np.arange(0,h+pas,pas): Y=H-15-(t-v[:,1].min())*k; D.line([0,Y,W,Y],fill=(60,120,220)); D.text((1,Y-11),f'{t:.2f}'.rstrip('0').rstrip('.'),fill=(0,60,200))
    return im
def cote(L):
    S=Image.new('RGB',(sum(i.width for i in L)+8*len(L),max(i.height for i in L)),(255,255,255)); x=0
    for i in L: S.paste(i,(x,0)); x+=i.width+8
    return S
if __name__=='__main__':
    for nom,g in {'g1':['doryphore','critios','diadumene'],'g2':['artemision'],'g3':['sauroctone','khephren','david'],'g4':['galates'],'g5':['parthenos'],'g6':['galate_mourant']}.items():
        L=[]
        for n in g:
            v,f=lit(n); H=760 if n!='galate_mourant' else 560; L+=[vue(v,f,0,1,H),vue(v,f,2,-1,H)]+([vue(v,f,0,-1,H),vue(v,f,2,1,H)] if len(g)==1 else [])
        cote(L).save(f'vues/{nom}.png'); print(nom,cote(L).size)
