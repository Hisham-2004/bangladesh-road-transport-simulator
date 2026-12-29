# Builds the people of the game from the CC0 MakeHuman data (see docs/ASSET_REGISTER.md).
# python3 -I build.py OUTDIR  -> OUTDIR/people.raw (full detail) and OUTDIR/people.png (atlas); simplify.mjs makes the levels of detail.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, mh
from PIL import Image
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
OUT=sys.argv[1]; ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None
B,BA=mh._b
rng=np.random.default_rng(7)
# ---- rig: thigh L/R, shin, foot, arm, forearm + helper shoulder
def group(n):
    S=0 if n.endswith('.L') else 1
    for k,g in (('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','foot'),('shoulder01','sho'),('upperarm','arm'),('lowerarm','fore'),('wrist','fore'),('finger','fore'),('metacarpal','fore')):
        if n.startswith(k): return g,S
    return 'body',0
GN=['body','thigh','shin','foot','sho','arm','fore']
W=np.zeros((B['vertexCount'],7,2))
own=np.repeat(np.arange(B['vertexCount']),np.diff(BA['wOff'].astype(int)))
gi=np.array([(GN.index(group(b['name'])[0]),group(b['name'])[1]) for b in B['bones']])
np.add.at(W,(own,gi[BA['wBone'],0],gi[BA['wBone'],1]),BA['wVal'])
W/=np.maximum(W.sum((1,2),keepdims=True),1e-6)
def rot(axis,a):
    x,y,z=np.asarray(axis,float)/np.linalg.norm(axis); c,s=np.cos(a),np.sin(a); C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def align(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); n=np.linalg.norm(v)
    return np.eye(3) if n<1e-6 else rot(v,np.arctan2(n,a@b))
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Body:
    def __init__(s,targets):
        s.p0=mh.body(targets); s.J={}
        for n,ix in B['joints'].items(): s.J[n]=s.p0[ix].mean(0)
    # pose: upper arm and forearm directions, thigh/shin angles forward (radians), per side
    def pose(s,arm=((.1,-1,-.03),(.1,-1,-.03)),fore=((.03,-1,.25),(.03,-1,.25)),thigh=((0,-.075),(0,-.075)),shin=(0,0),foot=(0,0),twist=(0,0)):
        s.M=[]; J=s.J
        for S,q in enumerate('LR'):
            sg=1 if S==0 else -1; j=lambda n:J[n+'.'+q+'____head']
            d=lambda v:np.array([v[0]*sg,v[1],v[2]],float)
            A,E,H,T,K,F=j('upperarm01'),j('lowerarm01'),j('wrist'),j('upperleg01'),j('lowerleg01'),j('foot')
            Rf=align(E-A,d(arm[S])); Rh=rot([0,0,1],0)
            R3=rot(d(arm[S]),twist[S]*sg)@Rf
            half=align(E-A,(E-A)/np.linalg.norm(E-A)+.55*(d(arm[S])/np.linalg.norm(d(arm[S]))))
            C=j('shoulder01'); shA=half@(A-C)*1+C
            sho=(half,C-half@C)
            Am=(R3,A*0+shA-R3@A)
            E2=Am[0]@E+Am[1]
            Fo=align(R3@(H-E),d(fore[S]))@R3; Fm=(Fo,E2-Fo@E)
            Rt=rot([0,0,1],thigh[S][1]*sg)@rot([1,0,0],-thigh[S][0]); Tm=(Rt,T-Rt@T); K2=Rt@K+Tm[1]
            Rs=rot([1,0,0],shin[S])@Rt; Sm=(Rs,K2-Rs@K); F2=Rs@F+Sm[1]
            Rq=rot([1,0,0],foot[S])@Rs; Fq=(Rq,F2-Rq@F)
            s.M.append(dict(body=(np.eye(3),np.zeros(3)),thigh=Tm,shin=Sm,foot=Fq,sho=sho,arm=Am,fore=Fm))
            s.J['hip'+q],s.J['knee'+q],s.J['ankle'+q],s.J['sh'+q],s.J['elb'+q],s.J['wri'+q]=T,K2,F2,shA,E2,Fo@H+Fm[1]
        s.p=s.skin(s.p0,W); return s
    def skin(s,p,w):
        o=np.zeros_like(p)
        for g,n in enumerate(GN):
            for S in(0,1):
                R,t=s.M[S][n]; o+=(p@R.T+t)*w[:,g,S,None]
        return o
def normals(p,f):
    n=np.zeros_like(p); a=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for k in range(3): np.add.at(n,f[:,k],a)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def laplace(p,f,it,keep=None,lam=.5):
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.concatenate([e,e[:,::-1]])
    for _ in range(it):
        s=np.zeros_like(p); c=np.zeros(len(p)); np.add.at(s,e[:,0],p[e[:,1]]); np.add.at(c,e[:,0],1)
        q=p+(s/np.maximum(c,1)[:,None]-p)*lam*(c>0)[:,None]
        if keep is not None: q[keep]=p[keep]
        p=q
    return p
def tri(fv,sizes=None,offs=None):
    q=np.asarray(fv).reshape(-1,4).astype(int); return np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
BF=tri(BA['faceVerts']); BU=tri(BA['faceUVs']); BUV=BA['uvs'].reshape(-1,2).astype(float); REG=BA['regions']
def faces(a):
    sz=a['faceSizes']
    if (sz==4).all() and len(a['faceVerts'])==4*len(sz): return tri(a['faceVerts']),tri(a['faceUVs'])
    o=np.concatenate([[0],np.cumsum(sz)[:-1]]).astype(int); F=[];U=[]
    stride4=len(a['faceVerts'])==4*len(sz)
    for i,n in enumerate(sz):
        b=i*4 if stride4 else o[i]
        for k in range(1,n-1): F.append(a['faceVerts'][[b,b+k,b+k+1]]);U.append(a['faceUVs'][[b,b+k,b+k+1]])
    return np.array(F,int),np.array(U,int)
IM={}
def img(f):
    if f not in IM: IM[f]=np.asarray(Image.open(mh.A+'textures/'+f).convert('RGBA')).astype(np.float32)/255
    return IM[f]
class Part:
    def __init__(s,p,f,uv,fu,w,tex,paint=0,dens=1,alpha=False,mod=None,two=False,name=''):
        s.p,s.f,s.uv,s.fu,s.w,s.tex,s.paint,s.dens,s.alpha,s.mod,s.two,s.name=p,f,uv,fu,w,tex,paint,dens,alpha,mod,two,name
        s.n=normals(p,f)
    def sub(s,m,**k):
        q=Part(s.p,s.f[m],s.uv,s.fu[m],s.w,s.tex,s.paint,s.dens,s.alpha,s.mod,s.two,s.name); q.n=s.n
        for a,b in k.items(): setattr(q,a,b)
        return q
def cloth(b,name,**k):
    m,a,v,r,w=mh.proxy(name,b.p0)
    ww=np.maximum(np.einsum('ij,ijkl->ikl',w,W[r]),0); ww/=ww.sum((1,2),keepdims=True)
    f,fu=faces(a); t=k.pop('tex',None) or m.get('material',{}).get('diffuse')
    return Part(b.skin(v,ww),f,a['uvs'].reshape(-1,2).astype(float),fu,ww,t,name=name,**k),a['deleteVerts']
def cut(q,v):
    """keep the part of a garment where v>0 (one value per vertex), with a clean edge"""
    v=v(q.p) if callable(v) else v
    P,U,Q,n=[],[],[],0
    pv,uv,ww,nn=[q.p],[q.uv],[q.w],[q.n]; np_,nu=len(q.p),len(q.uv); F=[];FU=[]
    for a,b in zip(q.f,q.fu):
        s=v[a]>0
        if s.all(): F.append(a);FU.append(b);continue
        if not s.any(): continue
        o=[]
        for i in range(3):
            j=(i+1)%3
            if s[i]: o.append((a[i],b[i]))
            if s[i]!=s[j]:
                t=v[a[i]]/(v[a[i]]-v[a[j]]); mixv=lambda A,x,y:A[x]*(1-t)+A[y]*t
                pv.append(mixv(q.p,a[i],a[j])[None]);ww.append(mixv(q.w,a[i],a[j])[None]);nn.append(mixv(q.n,a[i],a[j])[None]);uv.append(mixv(q.uv,b[i],b[j])[None]); o.append((np_,nu)); np_+=1; nu+=1
        for k in range(1,len(o)-1): F.append([o[0][0],o[k][0],o[k+1][0]]);FU.append([o[0][1],o[k][1],o[k+1][1]])
    r=q.sub(slice(None)); r.p,r.uv,r.w,r.n=map(np.concatenate,(pv,uv,ww,nn)); r.f,r.fu=np.array(F),np.array(FU)
    key=np.round(r.p,6); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); r.f=ix[inv.reshape(-1)][r.f]; return r
def shell(b,sel,off,it,tex,extra=None,**k):
    """garment made from the body surface: chosen faces, pushed out and relaxed"""
    p=extra(b.p) if extra is not None else b.p.copy(); f=BF[sel]
    p=laplace(p,BF,it); n=normals(laplace(p,BF,4),BF); o=off(p) if callable(off) else off
    p=p+n*(np.reshape(o,(-1,1)) if np.ndim(o) else o)
    return Part(p,f,BUV,BU[sel],W,tex,**k)
def hull(pts,y,h,K):
    s=pts[abs(pts[:,1]-y)<h]
    if len(s)<4: return None
    c=(s.min(0)+s.max(0))/2; th=np.arange(K)/K*2*np.pi; D=np.stack([np.sin(th),np.cos(th)],1)
    H=((s[:,[0,2]]-c[[0,2]])@D.T).max(0)
    C=np.cos(th[:,None]-th[None]); R=np.where(C>.05,H[None]/np.maximum(C,.05),9e9).min(1)
    return c,R
def drape(b,pts,y0,y1,fall=.012):
    """cloth hangs from what it touches first: pushes the torso out to its smoothed outline"""
    K=72; ys=np.arange(y0,y1,-.1); R=[];C=[];last=None
    for y in ys:
        c,r=hull(pts,y,.16,K); r=np.maximum(r,last*(1-fall)) if last is not None else r; last=r; R.append(r); C.append(c)
    R=ndimage.gaussian_filter(np.array(R),(2.5,2),mode=('nearest','wrap')); C=ndimage.gaussian_filter1d(np.array(C),2.5,axis=0,mode='nearest')
    def f(p):
        q=p.copy(); a=W[:,4:7].sum((1,2)); t=(y0-p[:,1])/.1; m=np.clip(t,0,len(ys)-1); i=np.minimum(m.astype(int),len(ys)-2); k=(m-i)[:,None]; c=C[i]*(1-k)+C[i+1]*k
        d=p-c; r=np.hypot(d[:,0],d[:,2]); th=(np.arctan2(d[:,0],d[:,2])%(2*np.pi))/(2*np.pi)*K
        g=lambda z:ndimage.map_coordinates(R,[z,th],order=1,mode='grid-wrap'); tr=np.maximum(r,g(m)); s=(1-smooth(.05,.45,a))*smooth(0,6,t)*(p[:,1]>y1)
        z=1+(tr/np.maximum(r,1e-3)-1)*s; q[:,0]=c[:,0]+d[:,0]*z; q[:,2]=c[:,2]+d[:,2]*z; return q
    return f
def skirt(b,pts,y0,y1,off,tex,flare=1.0,fold=.012,nf=9,K=56,N=26,ease=0.,legs=True,phase=0,tuck=0,**k):
    ys=np.linspace(y0,y1,N); cs=[];Rs=[];last=None
    for y in ys:
        h=hull(pts,y,.22,K)
        if h is None: h=last
        c,R=h
        if last is not None: R=np.maximum(R,last[1]*(1+(flare-1)/N)); c=last[0]*.6+c*.4
        last=(c,R); cs.append(c); Rs.append(R)
    Rs=np.array(Rs); cs=np.array(cs); Rs=ndimage.gaussian_filter1d(Rs,2.2,axis=1,mode='wrap'); Rs=ndimage.gaussian_filter1d(Rs,1.2,axis=0,mode='nearest')
    th=np.arange(K+1)/K*2*np.pi; t=np.linspace(0,1,N)[:,None]
    R=Rs[:,np.arange(K+1)%K]+off-tuck*(1-smooth(0,.22,t))+ease*t+fold*10*t**.8*(np.sin(th*nf+phase+t*1.3)*.6+np.sin(th*(nf*2+1)+2+phase)*.4)
    P=np.stack([cs[:,0,None]+np.sin(th)*R,np.repeat(ys[:,None],K+1,1),cs[:,2,None]+np.cos(th)*R],2).reshape(-1,3)
    U=np.stack([np.repeat(th[None]/(2*np.pi),N,0),1-np.repeat(t,K+1,1)],2).reshape(-1,2)
    i=np.arange((N-1)*(K+1)).reshape(N-1,K+1)[:,:-1].ravel(); f=np.concatenate([np.stack([i,i+K+1,i+1],1),np.stack([i+1,i+K+1,i+K+2],1)]); f=f if y1<y0 else f[:,::-1]
    w=np.zeros((len(P),7,2)); hy=b.J['hipL'][1]; ky=b.J['kneeL'][1]
    leg=smooth(hy+1.0,hy-.7,P[:,1]) if legs else np.zeros(len(P)); L=smooth(-.8,.8,P[:,0]); sh=smooth(ky+.8,ky-1.0,P[:,1])*.88
    for S,x in((0,L),(1,1-L)): w[:,1,S]=leg*x*(1-sh); w[:,2,S]=leg*x*sh
    w[:,0,0]=1-leg
    q=Part(P,f,U,f,w,tex,**k); a=q.n.reshape(N,K+1,3); e=a[:,0]+a[:,-1]; e/=np.linalg.norm(e,axis=1,keepdims=True); a[:,0]=a[:,-1]=e; return q
def strip(path,width,side,tex,w,nx=4,**k):
    """hanging cloth: centre line, width and the direction across it"""
    path=np.array(path,float); n=len(path); u=np.linspace(-.5,.5,nx+1)
    P=(path[:,None]+u[None,:,None]*width*np.asarray(side,float)); P=P.reshape(-1,3)
    U=np.stack([np.repeat(u[None]+.5,n,0),np.repeat(np.linspace(1,0,n)[:,None],nx+1,1)],2).reshape(-1,2)
    i=np.arange((n-1)*(nx+1)).reshape(n-1,nx+1)[:,:-1].ravel(); f=np.concatenate([np.stack([i,i+nx+1,i+1],1),np.stack([i+1,i+nx+1,i+nx+2],1)])
    ww=np.zeros((len(P),7,2)); ww[:,0,0]=1
    return Part(P,f,U,f,ww,tex,two=True,name='strip',**k)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cast.py')).read())
# ---- occlusion: how much sky each point sees, from depth maps in many directions
def occlusion(parts):
    P=[];
    for q in parts:
        a=q.p[q.f]; ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)/2; k=rng.choice(len(ar),max(4000,int(ar.sum()*90)),p=ar/ar.sum()); r=rng.random((len(k),2)); s=np.sqrt(r[:,:1]); P.append(a[k,0]*(1-s)+a[k,1]*s*(1-r[:,1:])+a[k,2]*s*r[:,1:])
    P=np.concatenate(P); out=[np.zeros(len(q.p)) for q in parts]; tot=[np.zeros(len(q.p)) for q in parts]
    for i in range(72):
        z=1-(i+.5)/72*1.25; ph=i*2.39996; s=np.sqrt(max(0,1-z*z)); d=np.array([s*np.cos(ph),z,s*np.sin(ph)])
        a=np.cross(d,[0,1,0.01]); a/=np.linalg.norm(a); b=np.cross(d,a); g=.16
        ij=lambda q:(np.clip(((q@a)/g+90).astype(int),0,179),np.clip(((q@b)/g+90).astype(int),0,179))
        D=np.full((180,180),-99.); np.maximum.at(D,ij(P),P@d)
        for k,q in enumerate(parts):
            c=np.maximum(q.n@d,0) if not q.name=='strip' else np.abs(q.n@d); vis=(q.p+q.n*.12)@d>D[ij(q.p+q.n*.12)]-.4
            out[k]+=c*vis*(1 if z>0 else .5); tot[k]+=c*(1 if z>0 else .5)
    r=[o/np.maximum(t,1e-6) for o,t in zip(out,tot)]
    return [laplace(o[:,None],q.f,8,lam=.6)[:,0] for o,q in zip(r,parts)]
def charts(q):
    f=q.fu; n=len(q.uv); g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n)); _,l=connected_components(g,directed=False); l=l[f[:,0]]
    return [np.where(l==k)[0] for k in np.unique(l)]
def pack(rs,Wd,Hd):
    # shelves with the space above lower charts reused (skyline)
    sky=np.zeros(Wd,int); out=[None]*len(rs)
    for i in sorted(range(len(rs)),key=lambda i:(-rs[i][1],-rs[i][0])):
        w,h=rs[i]
        if w>Wd: return None
        m=ndimage.maximum_filter1d(sky,w,origin=-(w//2) if w%2 else -(w//2)+0)[:Wd-w+1] if w>1 else sky
        m=np.array([sky[x:x+w].max() for x in range(0,Wd-w+1,2)]); x=int(m.argmin()); y=int(m[x]); x*=2
        if y+h>Hd: return None
        sky[x:x+w]=y+h; out[i]=(x,y)
    return out
def bake(parts,Wd,Hd):
    ch=[]
    for q in parts:
        for t in charts(q):
            uv=q.uv[q.fu[t]]; lo,hi=uv.min((0,1)),uv.max((0,1))
            if q.tex.__class__ is str: im=img(q.tex); asp=np.array([im.shape[1],im.shape[0]])
            else: asp=np.array(q.asp if hasattr(q,'asp') else [1,1])
            d=(hi-lo)*asp; a3=q.p[q.f[t]]; wa=np.linalg.norm(np.cross(a3[:,1]-a3[:,0],a3[:,2]-a3[:,0]),axis=1).sum()/2
            u2=(uv*asp); e1,e2=u2[:,1]-u2[:,0],u2[:,2]-u2[:,0]; ua=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2
            ch.append((q,t,lo,hi,d*np.sqrt(wa/max(ua,1e-12))*q.dens))
    s=60.
    while True:
        rs=[(int(np.ceil(c[4][0]*s))+4,int(np.ceil(c[4][1]*s))+4) for c in ch]; pos=pack(rs,Wd,Hd)
        if pos: break
        s*=.97
    print('   texels per metre',round(s*10),'charts',len(ch))
    T=np.zeros((Hd,Wd,4),np.float32); hit=np.zeros((Hd,Wd),bool); V=[]
    for (q,t,lo,hi,_),(w,h),(x0,y0) in zip(ch,rs,pos):
        sc=np.array([(w-4),(h-4)])/np.maximum(hi-lo,1e-9); at=lambda uv:np.stack([(uv[...,0]-lo[0])*sc[0]+2+x0,(hi[1]-uv[...,1])*sc[1]+2+y0],-1)
        X=at(q.uv[q.fu[t]]); ti=np.full((h,w),-1); bc=np.zeros((h,w,3))
        for k,a in enumerate(X-[x0,y0]):
            lo2=np.maximum(np.floor(a.min(0)-.5).astype(int),0); hi2=np.minimum(np.ceil(a.max(0)+.5).astype(int),[w,h])
            if (hi2<=lo2).any(): continue
            gx,gy=np.meshgrid(np.arange(lo2[0],hi2[0])+.5,np.arange(lo2[1],hi2[1])+.5)
            d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
            if abs(d)<1e-9: continue
            l0=((a[1,1]-a[2,1])*(gx-a[2,0])+(a[2,0]-a[1,0])*(gy-a[2,1]))/d; l1=((a[2,1]-a[0,1])*(gx-a[2,0])+(a[0,0]-a[2,0])*(gy-a[2,1]))/d; l2=1-l0-l1
            m=(l0>-.02)&(l1>-.02)&(l2>-.02); r=(slice(lo2[1],hi2[1]),slice(lo2[0],hi2[0])); ti[r][m]=k; bc[r][m]=np.stack([l0,l1,l2],-1)[m]
        m=ti>=0; fi=t[ti[m]]; b=bc[m]
        P=(q.p[q.f[fi]]*b[...,None]).sum(1); N=(q.n[q.f[fi]]*b[...,None]).sum(1); ao=(q.ao[q.f[fi]]*b).sum(1); uv=(q.uv[q.fu[fi]]*b[...,None]).sum(1)
        if q.tex.__class__ is str:
            im=img(q.tex); H0,W0=im.shape[:2]; mp=int(max(0,np.floor(np.log2(max(1,W0/sc[0])))))
            key=q.tex+str(mp)
            if key not in IM: IM[key]=np.stack([ndimage.uniform_filter(im[...,c],2**mp)[::2**mp,::2**mp] for c in range(4)],-1)
            im=IM[key]; c=np.stack([ndimage.map_coordinates(im[...,k],[(1-uv[:,1])*im.shape[0]-.5,uv[:,0]*im.shape[1]-.5],order=1,mode='wrap') for k in range(4)],-1)
        else: c=np.ones((len(P),4),np.float32); c[:,:3]=q.tex(P,N,uv)
        if q.mod: c[:,:3]=q.mod(c[:,:3],P,N,uv)
        c[:,:3]=np.clip(c[:,:3],0,1)*(.38+.62*ao[:,None])
        if not q.alpha: c[:,3]=1
        full=np.zeros((h,w,4),np.float32); full[m]=c
        ix=ndimage.distance_transform_edt(~m,return_distances=False,return_indices=True); full=full[ix[0],ix[1]]
        T[y0:y0+h,x0:x0+w]=full; hit[y0:y0+h,x0:x0+w]=True
        # vertices: one per (position, uv) pair of this chart
        pr=np.stack([q.f[t].ravel(),q.fu[t].ravel()],1); uq,inv=np.unique(pr,axis=0,return_inverse=True); inv=inv.reshape(-1,3)
        V.append((q,uq,inv,at(q.uv[uq[:,1]])))
    return T,V
cast=[c for c in CAST if not ONLY or c['id'] in ONLY]
CW,CH=1024,512; rows=(len(cast)+1)//2; AW,AH=CW*(2 if len(cast)>1 else 1),CH*rows
atlas=np.zeros((AH,AW,4),np.float32); meta=[]; blob=b''
for ci,c in enumerate(cast):
    print(c['id']); parts,b=c['make'](); 
    for q,o in zip(parts,occlusion(parts)): q.ao=np.clip(o,0,1)
    T,V=bake(parts,CW,CH); ox,oy=(ci%2)*CW,(ci//2)*CH; atlas[oy:oy+CH,ox:ox+CW]=T
    P=[];N=[];U=[];R=[];X=[];I=[];n=0
    for q,uq,inv,at in V:
        w=q.w[uq[:,0]]; legs=w[:,1:4].sum(1); arms=w[:,5:7].sum(1); low=(w[:,2]+w[:,3])/np.maximum(legs,1e-6); foot=w[:,3]/np.maximum(legs,1e-6)
        S=(arms[:,1]>arms[:,0]).astype(int); ar=arms.max(1); al=np.where(ar>.01,w[np.arange(len(w)),6,S]/np.maximum(ar,1e-6),0)
        ls=legs.sum(1); kl=(low*legs).sum(1)/np.maximum(ls,1e-6); fl=(foot*legs).sum(1)/np.maximum(ls,1e-6); lower=np.where(ls>ar,kl+fl,al)
        ar=np.where(ls>ar,0,ar); 
        P.append(q.p[uq[:,0]]);N.append(q.n[uq[:,0]]);U.append((at+[ox,oy])/[AW,AH]);R.append(np.stack([legs[:,0],legs[:,1],ar*np.where(S==0,1,-1),lower],1));X.append(np.stack([np.full(len(uq),q.paint),np.full(len(uq),float(q.two)),np.full(len(uq),float(q.alpha))],1));I.append(inv+n); n+=len(uq)
    P,N,U,R,X,I=map(np.concatenate,(P,N,U,R,X,I)); fy=P[:,1].min(); T0=np.array([0,-fy,0]); f=np.array([-.1,.1,-.1])
    P=(P+T0)*f; N=N*[-1,1,-1]; J={k:((b.J[k]+T0)*f).round(4).tolist() for k in('hipL','hipR','kneeL','kneeR','ankleL','ankleR','shL','shR','elbL','elbR','wriL','wriR')}; J['eye']=((np.array([Y['ex'],Y['eye'],Y['eyez']])+T0)*f).round(4).tolist()
    A=np.concatenate([P,N,U,R,X],1).astype('<f4'); I=I.astype('<u4'); meta.append(dict(id=c['id'],kind=c['kind'],nv=len(A),ni=I.size,off=len(blob),J=J,h=float(P[:,1].max()))); blob+=A.tobytes()+I.tobytes(); print('   verts',len(A),'tris',len(I),'height',round(P[:,1].max(),2))
Image.fromarray((np.clip(atlas,0,1)*255).astype('u1')).save(OUT+'/people.png')
open(OUT+'/people.raw','wb').write(blob); json.dump(meta,open(OUT+'/people.json','w'))
