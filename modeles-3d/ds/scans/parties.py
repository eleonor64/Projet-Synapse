# découpe chaque statue en parties : étiquette = volume simple le plus proche ; coupe nette des facettes à cheval
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from grille import lit,vue,cote
def cap(*a): # points..., rayon final
    r=a[-1]; P=np.array(a[:-1],float)
    def d(v):
        o=np.full(len(v),1e9)
        for A,B in zip(P[:-1],P[1:]) if len(P)>1 else [(P[0],P[0])]:
            u=B-A; t=np.clip(((v-A)@u)/max(u@u,1e-12),0,1); o=np.minimum(o,np.linalg.norm(v-A-t[:,None]*u,axis=1))
        return o-r
    return d
def boite(lo,hi):
    c=(np.array(lo)+hi)/2; h=(np.array(hi)-lo)/2
    def d(v): q=np.abs(v-c)-h; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)
    return d
def sous(y): return lambda v:(v[:,1]-y)*3
def disque(c,n,R,e):
    n=np.array(n,float);n/=np.linalg.norm(n)
    def d(v): w=v-np.array(c);h=w@n;rd=np.sqrt(np.maximum((w*w).sum(1)-h*h,0));q=np.c_[rd-R,np.abs(h)-e];return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)
    return d
def oval(cx,cz,rx,rz,y0,y1): # empreinte au sol
    return lambda v: np.maximum((np.hypot((v[:,0]-cx)/rx,(v[:,2]-cz)/rz)-1)*min(rx,rz),np.maximum(v[:,1]-y1,y0-v[:,1]))
def et(*f): return lambda v: np.max([g(v) for g in f],axis=0)
def moins(d,k): return lambda v: d(v)-k
def sol2(*a): # tracé au sol (x,z), sur l'épaisseur des objets posés
    h=cap(*[(x,0,z) for x,z in a[:-1]],a[-1]); return lambda v:np.maximum(h(v*np.array([1,0,1.])),np.abs(v[:,1]-.105)-.055)
def pose2(a,b,r,y): # main ou pied à plat : tout ce qui dépasse du socle dans ce contour
    h=cap((a[0],0,a[1]),(b[0],0,b[1]),r); return lambda v:np.maximum(h(v*np.array([1,0,1.])),(y-v[:,1])*3)-.02
PLI=lambda v:np.where((v[:,0]>.05)&(v[:,2]<.17),(v[:,1]-1.19-(v[:,2]-.16)*.85)*1.5,-1.)
def CEINT(v): # bord haut du drapé, devant
    x,y,z=v.T; return np.max([y-1.305+.42*(x+.055),-.075-x,x-.25,.1-z,1.1-y],axis=0)*8
def LAME(v):
    c=np.array([.158,2.26,.38]);R=np.array([[.275,.902,.333],[-.7538,-.0128,.657],[.5968,-.4317,.6763]]).T;q=np.abs((v-c)@R-[.052,.002,-.009])-[.19,.0375,.0185];return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-.001
S={
'doryphore':[('plinthe',sous(.155)),('tete',cap((0,1.98,.12),(0,1.9,.1),.13)),('torse',cap((-.12,1.66,.03),(.13,1.66,.03),.1),cap((0,1.6,.04),(.01,1.4,.06),.17)),('bassin',cap((-.08,1.2,.03),(.07,1.2,.03),.14),cap((-.12,1.1,.08),(-.12,1.08,.08),.1)),
 ('brasD',cap((-.245,1.68,0),(-.28,1.42,-.05),(-.31,1.2,.1),(-.33,1.02,.27),.05)),('brasG',cap((.25,1.67,-.02),(.3,1.4,-.08),(.31,1.45,.3),.06)),('jambeD',cap((-.11,.95,.1),(-.11,.65,.12),(-.09,.3,.05),(-.09,.2,.2),.08)),('jambeG',cap((.1,.95,.1),(.12,.65,.14),(.12,.38,-.12),(.13,.3,-.22),(.2,.2,-.1),.08)),('tronc',cap((-.23,.16,-.18),(-.23,.7,-.2),(-.2,.86,-.08),.08))],
'artemision':[('tete',cap((-.05,1.95,.09),(.03,1.8,.16),.12)),('torse',cap((-.2,1.65,.03),(.05,1.65,.05),.14),cap((-.08,1.5,.06),(-.08,1.12,.06),.17)),('brasD',cap((-.4,1.71,.04),(-.68,1.7,0),(-1.05,1.98,.13),.06)),('brasG',cap((.24,1.7,.04),(.6,1.66,.1),(1.1,1.67,.2),.06)),
 ('jambeD',cap((-.22,.93,.05),(-.32,.6,.03),(-.42,.3,-.1),(-.46,.12,-.2),(-.6,.03,-.05),.08)),('jambeG',cap((.09,.93,.07),(.17,.6,.08),(.16,.2,0),(.2,.05,0),(.4,.03,.03),.08))],
'critios':[('plinthe',sous(.062)),('tete',cap((0,.97,.02),(0,.94,.02),.055)),('torse',cap((-.05,.83,-.03),(.05,.83,-.03),.05),cap((0,.8,-.02),(0,.7,0),.08)),('bassin',cap((-.02,.57,-.02),(.02,.57,-.02),.07)),('brasD',cap((-.115,.82,-.05),(-.115,.69,-.04),.027)),('brasG',cap((.112,.82,-.05),(.112,.69,-.04),.027)),
 ('jambeD',cap((-.045,.46,.02),(-.05,.31,.03),.04)),('etai',cap((-.03,.26,.01),(-.03,.07,.01),.015)),('jambeG',cap((.045,.46,-.02),(.04,.3,-.05),(.03,.08,-.05),(.03,.08,.02),.04))],
'diadumene':[('torse',cap((-.12,1.05,-.03),(.12,1.05,-.03),.12),cap((0,.95,0),(0,.83,.04),.17)),('bassin',cap((-.06,.62,.02),(.08,.62,.02),.13)),('jambeD',cap((-.11,.42,.03),(-.09,.2,.05),.08)),('jambeG',cap((.13,.42,.05),(.17,.1,.08),.08))],
'sauroctone':[('torse',cap((-.08,.76,-.04),(.07,.8,-.04),.1),cap((-.02,.62,0),(-.02,.6,0),.12)),('bassin',cap((-.12,.42,0),(-.05,.42,0),.12)),('brasG',cap((.2,.89,0),(.25,.9,.02),.05)),('jambeD',cap((-.19,.22,.05),(-.15,.05,.05),.07))],
'khephren':[('plinthe',sous(.215)),('tete',cap((0,1.52,-.17),(0,1.46,-.16),.07),cap((0,1.38,-.13),.025)),('nemes',cap((-.05,1.6,-.24),(.05,1.6,-.24),.055),cap((-.13,1.55,-.24),(-.17,1.43,-.24),.05),cap((.13,1.55,-.24),(.17,1.43,-.24),.05),cap((-.09,1.42,-.17),(-.09,1.36,-.17),.03),cap((.09,1.42,-.17),(.09,1.36,-.17),.03)),
 ('horus',cap((0,1.64,-.42),(0,1.5,-.45),.06),cap((-.13,1.48,-.42),(.13,1.48,-.42),.05)),('torse',cap((-.09,1.24,-.27),(.09,1.24,-.27),.09),cap((0,1.1,-.26),(0,1,-.26),.12)),
 ('brasD',cap((-.235,1.27,-.3),(-.235,1.02,-.28),(-.12,.91,.1),.052)),('brasG',cap((.235,1.27,-.3),(.235,1.02,-.25),(.15,.88,.05),.052)),('pagne',cap((-.09,.82,-.2),(-.09,.8,.12),.085),cap((.09,.82,-.2),(.09,.8,.12),.085)),
 ('jambeD',cap((-.075,.66,.18),(-.07,.3,.2),(-.07,.25,.42),.055)),('jambeG',cap((.075,.66,.18),(.07,.3,.2),(.07,.25,.42),.055)),('trone',boite((-.29,.215,-.5),(.29,.72,.06)),boite((-.29,.7,-.5),(.29,1.36,-.4)),boite((.165,.215,-.4),(.3,.74,.1)),boite((-.3,.215,-.4),(-.165,.74,.1))),
 ('sema',moins(boite((.245,.25,-.43),(.33,.64,-.02)),.03),moins(boite((-.33,.25,-.43),(-.245,.64,-.02)),.03))],
'david':[('plinthe',sous(.1)),('tete',cap((.19,1.8,.5),(.17,1.74,.48),.11)),('torse',cap((0,1.56,.17),(.25,1.6,.3),.11),cap((.1,1.42,.15),(.1,1.27,.08),.15)),('sac',cap((.22,1.42,-.12),(.1,1.42,-.13),.07)),
 ('brasG',cap((.37,1.58,.32),(.47,1.3,.36),(.38,1.02,.55),.055)),('brasD',cap((-.1,1.47,.17),(-.13,1.2,.12),(-.2,.98,.28),.055)),('fronde',cap((-.14,.98,.34),(.3,1.02,.52),.022),cap((.02,.98,.42),(.12,1.0,.473),(.2,1.02,.512),(.29,1.028,.55),.024),cap((.1,.948,.46),(.22,.95,.518),(.28,.952,.545),.02),cap((-.14,.95,.34),(.3,.955,.52),.012)),
 ('jambeD',cap((.17,.95,.17),(.25,.72,.22),(.18,.35,.2),(.2,.2,.3),.075)),('jambeG',cap((.05,.95,-.05),(-.12,.72,-.2),(-.32,.38,-.4),(-.3,.25,-.42),.09)),
 ('drape',cap((-.12,1.4,-.02),(-.2,1.1,-.12),(-.22,.8,-.02),.07),et(cap((.08,1.1,.18),(.18,1.0,.02),(.12,.82,-.02),.07),PLI),CEINT),('cuirasse',boite((-.4,.1,-.2),(.01,.74,.3)),boite((-.4,.1,-.5),(.35,.27,.5)))],
'galates':[('plinthe',sous(.235)),('tete',cap((.08,2.48,.3),(.07,2.38,.32),.13)),('torse',cap((-.2,2.02,.25),(.13,2.02,.22),.15),cap((-.13,1.85,.25),(-.2,1.5,.17),.18)),('brasD',cap((-.25,2.16,.33),(-.15,2.28,.5),.08)),('dague',LAME),
 ('brasG',cap((.3,2.02,.12),(.45,1.76,-.02),(.65,1.6,.2),(.85,1.52,.3),.065)),('manteau',cap((.2,2.2,.1),(-.1,2.2,.05),.06),cap((-.05,2.1,-.02),(-.2,1.8,-.17),(-.33,1.5,-.33),.1)),
 ('jambeD',cap((-.32,1.3,.1),(-.5,.95,-.05),(-.58,.45,-.38),(-.72,.28,-.35),.1)),('jambeG',cap((-.05,1.25,.25),(.03,.95,.42),(.0,.5,.22),(.08,.28,.42),.09)),
 ('femme',cap((.3,1.27,.55),.15),cap((.4,1.15,.35),(.45,1.1,.3),.12)),('femmeBras',cap((.24,1.0,.42),(.2,.7,.45),(.3,.35,.47),.05)),('robe',cap((.55,.9,.25),(.5,.35,.1),.23),cap((.68,1.45,.25),(.7,1.0,.2),.1),cap((.2,.3,-.2),(.6,.3,.35),.05),cap((.2,.75,.05),(.2,.35,.05),.09))],
'parthenos':[('plinthe',sous(.92)),('casque',cap((-.65,10.9,-.2),(-.65,10.6,-.6),.55),cap((-.65,10.3,-.5),(-.65,8.7,-1.2),.28),cap((-1.3,11,-.1),(-.9,10.4,.1),.2),cap((0,11,-.1),(-.4,10.4,.1),.2)),('tete',cap((-.65,9.75,.12),(-.65,9.0,.05),.36)),
 ('egide',boite((-1.35,8.0,-.8),(.3,8.65,.7))),('rabat',cap((-.6,7.4,.05),(-.6,7.2,.05),.72),cap((-.55,6.2,.05),(-.55,5.9,.05),.95)),('peplos',cap((-.55,4.4,0),(-.4,1.2,0),1.05)),
 ('brasD',cap((-1.42,7.9,.1),(-1.5,6.75,.1),(-1.8,6.85,1.4),.24)),('brasG',cap((.5,7.9,0),(1.1,6.5,.05),(1.25,5.2,1.05),.22)),('nike',cap((-1.95,7.2,1.75),(-1.9,8.2,1.75),.42)),('colonne',cap((-1.95,1,1.65),(-1.95,6.4,1.65),.33)),
 ('bouclier',disque((1.62,3.55,-.3),(.94,.34,0),2.08,.14)),('serpent',cap((1.45,1.2,.4),(1.5,1.1,1.6),(1.45,1.7,2.1),(1.3,2.5,1.6),(1.1,2.9,1.2),(1.15,3.7,1.4),(.95,4.6,1.8),.24))],
'galate_mourant':[('plinthe',lambda v:(v[:,1]-.112)*1.5),('tete',cap((-.53,.8,.2),(-.53,.76,.18),.12),cap((-.48,.76,.07),.055)),('torque',cap((-.47,.655,.045),.012)),('torse',cap((-.55,.62,-.08),(-.3,.68,-.1),.1),cap((-.42,.55,-.05),(-.35,.35,-.1),.15),cap((-.3,.24,-.18),(-.25,.24,-.15),.12),cap((-.27,.18,-.27),(-.12,.18,-.25),.1)),('plaie',cap((-.502,.421,0),(-.468,.415,0),.006)),
 ('brasD',cap((-.68,.64,-.03),(-.7,.4,-.1),(-.73,.15,-.07),(-.83,.118,.0),.055),pose2((-.765,-.18),(-.8,-.1),.075,.088)),('brasG',cap((-.17,.68,0),(-.07,.5,0),(-.2,.3,.25),(-.25,.21,.34),.045)), ('jambeD',cap((-.28,.22,.08),(-.2,.2,.3),(.2,.16,0),(.27,.15,-.1),.075)),('jambeG',cap((-.05,.28,-.15),(.28,.33,-.02),(.65,.15,-.05),(.86,.13,-.05),.07),pose2((.66,-.12),(.84,-.06),.07,.09)),
 ('bouclier',lambda v:np.maximum(oval(.17,.06,.54,.345,.0,.3)(v),(v[:,1]-.115)*2.2)-.012),('trompe',sol2((.335,.272),(.45,.275),(.55,.245),(.62,.18),(.65,.1),(.652,.03),(.635,-.03),.028),sol2((.57,-.155),(.52,-.205),(.43,-.275),(.33,-.322),.024),sol2((-.385,.28),(-.4,.2),(-.392,.12),(-.385,.085),.038),sol2((-.14,-.185),(0,-.235),(.15,-.258),(.3,-.248),.022)),
 ('epee',sol2((-.662,-.27),(-.645,-.06),.036),sol2((-.6,-.05),(-.46,.41),.05))],
}
COL=np.array([[235,235,230],[240,190,60],[120,190,240],[250,130,130],[140,210,140],[210,150,240],[250,170,110],[110,210,200],[200,200,90],[240,140,190],[150,160,230],[180,130,100],[120,120,120]],float)
FIN={'plaie','torque','trompe','epee','dague','fronde','harpe'}
POIDS={'plinthe':.12,'tete':7,'nemes':2,'horus':3,'casque':1.5,'tronc':.4,'etai':.3,'colonne':.5,'cuirasse':.35,'plaie':30,'torque':6,'trompe':3,'epee':3,'dague':3,'fronde':5,'nike':2.5,'serpent':1,'bouclier':1.2,'trone':.5,'sema':3,'peplos':.8,'robe':.9,'egide':1.5}
def champs(n,v):
    L=[]
    for nom,*g in S[n]:
        if nom=='plaie':
            m=(np.abs(v[:,0]+.485)<.03)&(np.abs(v[:,1]-.418)<.02)&(v[:,2]>-.12)&(v[:,2]<.15); z0=np.median(v[m,2]); g=[cap((-.502,.421,z0),(-.468,.415,z0),.05)]; g=[lambda v,h=g[0]:np.where(h(v)<-.035,-.2,1.)*1.+h(v)*.01]
        if nom=='torque': g=[TORQUE]
        if nom in FIN and nom!='plaie': g=[lambda v,h=h: h(v)*12 for h in g]
        L.append((nom,*g))
    return np.stack([np.min([g(v) for g in gs],axis=0) for _,*gs in L],1),[x[0] for x in L]
def decoupe(n):
    v,f=lit(n); D,noms=champs(n,v)
    E=np.unique(np.sort(np.r_[f[:,:2],f[:,1:],f[:,[2,0]]],axis=1),axis=0)
    for _ in range(2): # adoucit les frontières
        A=D.copy();c=np.ones(len(v)); 
        for a,b in((0,1),(1,0)):
            for k in range(D.shape[1]): A[:,k]+=np.bincount(E[:,a],D[E[:,b],k],len(v))
            c+=np.bincount(E[:,a],minlength=len(v))
        B=A/c[:,None]; fi=[k for k,x in enumerate(noms) if x in FIN]; B[:,fi]=D[:,fi]; D=B
    lab=D.argmin(1); V=list(map(tuple,v)); F=[];G=[]; me={}
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in me:
            la,lb=lab[a],lab[b]; da,db=D[a,la]-D[a,lb],D[b,la]-D[b,lb]; t=np.clip(da/(da-db) if da!=db else .5,.04,.96); me[k]=len(V); V.append(tuple(v[a]+(v[b]-v[a])*t))
        return me[k]
    L3=lab[f]; s=(L3==L3[:,:1]).all(1); F+=f[s].tolist(); G+=L3[s,0].tolist()
    for t,l in zip(f[~s].tolist(),L3[~s].tolist()):
        if len(set(l))==2:
            i=[k for k in range(3) if l.count(l[k])==1][0]; a,b,c=t[i],t[(i+1)%3],t[(i+2)%3]; p,q=mid(a,b),mid(a,c); F+=[[a,p,q],[p,b,c],[p,c,q]]; G+=[l[i],l[(i+1)%3],l[(i+1)%3]]
        else:
            a,b,c=t; p,q,r=mid(a,b),mid(b,c),mid(c,a); m=len(V); V.append(tuple((v[a]+v[b]+v[c])/3)); F+=[[a,p,m],[a,m,r],[b,q,m],[b,m,p],[c,r,m],[c,m,q]]; G+=[l[0]]*2+[l[1]]*2+[l[2]]*2
    return np.array(V),np.array(F),np.array(G),noms
def TORQUE(v):
    c=np.array([-.476,.7344,.0231]);a,b=1.74,.277; n=np.array([np.cos(a)*np.cos(b),np.sin(b),np.sin(a)*np.cos(b)]); w=v-c; h=w@n; rd=np.sqrt(np.maximum((w*w).sum(1)-h*h,0)); return np.hypot(rd-.0824,h)-.0145
def un(n):
    v,f,g,noms=decoupe(n); H=640 if n!='galate_mourant' else 420; w=cote([vue(v,f,a,s,H,g,COL) for a,s in((0,1),(2,-1),(0,-1),(2,1))]); w.save(f'vues/p_{n}.png'); return n,len(f),dict(zip(noms,np.bincount(g,minlength=len(noms)).tolist()))
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(un,sys.argv[1:] or list(S)): print(*r)
