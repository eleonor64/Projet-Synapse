import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,base64
from parties import decoupe,S
def var(L):
    o=bytearray()
    for x in L:
        while x>127: o.append(x&127|128); x>>=7
        o.append(x)
    return o
def go(n):
    v,f,g,noms=decoupe(n); lo=v.min(0); k=np.ptp(v,axis=0).max()/16383; q=np.round((v-lo)/k).astype(int)
    # soude les points confondus et retire les facettes vides
    u,i=np.unique(q,axis=0,return_inverse=True); f=i.ravel()[f]; ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); f,g=f[ok],g[ok]
    F=f.tolist(); ar={}
    for t,(a,b,c) in enumerate(F):
        for e in((a,b),(b,c),(c,a)): ar[(g[t],)+e]=t
    vu=[False]*len(F); ordre=[]; parts=[]
    for p,nom in enumerate(noms):
        T=np.nonzero(g==p)[0].tolist()
        if not T: continue
        m=0
        for t0 in T:
            if vu[t0]: continue
            pile=[(t0,0)]
            while pile:
                t,r=pile.pop()
                if vu[t]: continue
                vu[t]=True; a=F[t][r:]+F[t][:r]; ordre.append(a); m+=1
                for e in((a[2],a[0]),(a[1],a[2])): # voisins par les deux arêtes neuves
                    w=ar.get((p,e[1],e[0]))
                    if w is not None and not vu[w]: pile.append((w,F[w].index(e[1])))
        parts.append([nom,m])
    neuf={}; idx=[]; pos=[]; av=np.zeros(3,int); haut=0
    for a in ordre:
        for x in a:
            if x not in neuf: neuf[x]=haut; idx.append(0); haut+=1; d=u[x]-av; av=u[x]; pos+=[int(y)*2 if y>=0 else -int(y)*2-1 for y in d]
            else: idx.append(haut-neuf[x])
    I,P=var(idx),var(pos); h=dict(n=haut,o=[round(float(x),5) for x in lo],k=float(f'{k:.6g}'),i=len(I),p=parts)
    os.makedirs('sortie',exist_ok=True); s=f'(self.STATUES=self.STATUES||{{}}).{n}={{"t":{json.dumps(h,separators=(",",":"))},"d":"{base64.b64encode(I+P).decode()}"}};\n'; open(f'sortie/{n}.js','w').write(s); return n,haut,len(ordre),len(s)//1000,'ko',len(I),len(P),v.max(0).round(3).tolist()
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    t=0
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(go,S): print(*r); t+=r[3]
    print('total',t,'ko')
