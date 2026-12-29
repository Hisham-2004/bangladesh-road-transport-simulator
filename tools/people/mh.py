import gzip,struct,json,numpy as np
# MakeHuman data: npm pack ara3d-data@1.4.0, unpacked at the path below
A='/tmp/mh/ara3d-data-1.4.0/package/assets/'
T=dict(Uint32Array='<u4',Float32Array='<f4',Uint8Array='u1',Int16Array='<i2',Uint16Array='<u2',Int8Array='i1',Int32Array='<i4')
def pack(f):
    d=open(A+f,'rb').read()
    if d[:2]==b'\x1f\x8b': d=gzip.decompress(d)
    n=struct.unpack('<I',d[4:8])[0]; h=json.loads(d[8:8+n]); base=8+n
    base+=(-base)%4
    return h['meta'],{a['name']:np.frombuffer(d,T[a['type']],a['length'],base+a['offset']) for a in h['arrays']}
_b=pack('base.pack'); _t=None
def targets():
    global _t
    if _t is None: _t=pack('targets.pack')
    return _t
def target(name):
    m,a=targets(); o,n,s=m['targets'][name]
    i=np.cumsum(a['idx'][o:o+n].astype(np.int64))
    f=lambda c:(a[c+'lo'][o:o+n].astype(np.int32)|(a[c+'hi'][o:o+n].astype(np.int32)<<8)).astype(np.uint16).astype(np.int16).cumsum().astype(np.int16)*s
    return i,np.stack([f('x'),f('y'),f('z')],1)
def body(ts):
    p=_b[1]['positions'].reshape(-1,3).astype(np.float64).copy()
    for n,w in ts.items():
        i,d=target(n); p[i]+=d*w
    return p
def proxy(f,p):
    m,a=pack('proxies/'+f+'.pack')
    r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3).astype(float); o=a['offsets'].reshape(-1,3).astype(float)
    s=np.array([abs(p[q[0],k]-p[q[1],k])/q[2] for k,q in enumerate(m['scale'])])
    v=(p[r]*w[...,None]).sum(1)+o*s
    return m,a,v,r,w
