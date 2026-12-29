import sys,json,struct,numpy as np
def lire(p):
    b=open(p,'rb').read(); assert b[:4]==b'glTF'
    n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; bl=struct.unpack('<I',b[o:o+4])[0]; B=b[o+8:o+8+bl]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        s=np.dtype(t).itemsize*k; st=v.get('byteStride',s); of=v.get('byteOffset',0)+a.get('byteOffset',0)
        r=np.frombuffer(B,'u1',count=st*(a['count']-1)+s,offset=of); r=np.lib.stride_tricks.as_strided(r,(a['count'],s),(st,1)).copy().view(t).reshape(a['count'],k); return r
    VV=[];FF=[];n0=0
    def mat(nd):
        if 'matrix' in nd: return np.array(nd['matrix'],float).reshape(4,4).T
        M=np.eye(4)
        if 'rotation' in nd:
            x,y,z,w=nd['rotation']; M[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
        M[:3,:3]=M[:3,:3]*np.array(nd.get('scale',[1,1,1])); M[:3,3]=nd.get('translation',[0,0,0]); return M
    def go(i,M):
        nonlocal n0
        nd=j['nodes'][i]; M=M@mat(nd)
        if 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                if p.get('mode',4)!=4: continue
                v=acc(p['attributes']['POSITION']).astype(float); v=v@M[:3,:3].T+M[:3,3]; f=acc(p['indices']).reshape(-1,3).astype(np.int64) if 'indices' in p else np.arange(len(v)).reshape(-1,3)
                VV.append(v);FF.append(f+n0);n0+=len(v)
        for c in nd.get('children',[]): go(c,M)
    for r in j['scenes'][j.get('scene',0)]['nodes']: go(r,np.eye(4))
    return np.vstack(VV),np.vstack(FF),j
if __name__=='__main__':
    for p in sys.argv[1:]:
        v,f,j=lire(p); print(p,len(v),len(f),'min',v.min(0).round(3),'max',v.max(0).round(3),j['asset'].get('extras',{}).get('license'),[m.get('name') for m in j.get('materials',[])],j.get('extensionsRequired'))
