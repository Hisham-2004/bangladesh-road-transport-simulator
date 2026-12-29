from scipy.spatial import cKDTree
# The cast. Units here are decimetres, +z is forward, y up (build.py turns them into the game's metres, facing -z).
G=lambda s,m='averagemuscle',w='averageweight':{f'macrodetails/universal-{s}-{m}-{w}':1,}
def mix(*a):
    o={}
    for d,k in a:
        for n,w in d.items(): o[n]=o.get(n,0)+w*k
    return o
FACE=lambda s,a=.65,c=.35:{f'macrodetails/asian-{s}':a,f'macrodetails/caucasian-{s}':c}
def hz(*q):
    h=np.uint32(2166136261)
    with np.errstate(over='ignore'):
        for a in q: h=(h^(np.asarray(a).astype(np.int64)&0xffffffff).astype(np.uint32))*np.uint32(16777619); h=h^(h>>np.uint32(13)); h=h*np.uint32(1274126177); h=h^(h>>np.uint32(16))
    return h/4294967296.
def noise(P,f):
    q=P*f; i=np.floor(q); t=q-i; t=t*t*(3-2*t); o=0
    for a in(0,1):
        for b_ in(0,1):
            for c in(0,1): o=o+hz(i[:,0]+a,i[:,1]+b_,i[:,2]+c)*np.where(a,t[:,0],1-t[:,0])*np.where(b_,t[:,1],1-t[:,1])*np.where(c,t[:,2],1-t[:,2])
    return o
def fabric(P,base,folds=.16):
    """plain cloth: soft creases and a fine weave"""
    k=1+folds*.38*(noise(P*[1,.3,1],2.3)-.5)+folds*.34*(noise(P*[1,.4,1],8)-.5)+rng.normal(0,.012,len(P))
    return np.asarray(base,float)*k[:,None]
def put(c,m,col,k=1): return c*(1-(m*k)[:,None])+np.asarray(col,float)*(m*k)[:,None]
line=lambda x,per,w:(np.abs((x/per)%1-.5)<w/per/2).astype(float)
def skin(tone,beard=0,mous=0,grey=0,bindi=None,lip=0):
    def f(c,P,N,uv):
        l=c.mean(1,keepdims=True); c=(l+(c-l)*(1.0-.3*(grey>0)))*np.array(tone)*1.32
        y=P[:,1]-Y['eye']; x=np.abs(P[:,0]); z=P[:,2]
        n=rng.uniform(.75,1.25,len(P))
        hair=np.array([.05,.042,.04])*(1-grey)+np.array([.62,.6,.57])*grey
        if mous: c=put(c,smooth(.42,.32,x)*smooth(-.62,-.55,y)*smooth(-.42,-.5,y)*(z>Y['eyez']-.1)*np.minimum(n,1),hair,.85*mous)
        if beard: c=put(c,np.clip(smooth(-.62,-.8,y+x*-.55)*smooth(-1.42,-1.2,y)*smooth(Y['eyez']-1.1,Y['eyez']-.8,z),0,1)*np.minimum(n,1)*(1-smooth(.3,.2,x)*smooth(-.83,-.78,y)*.9),hair,.9*beard)
        if Y.get('hair') is not None: d,_=Y['hair'].query(P); c=put(c,smooth(.13,.06,d),Y['hcol'],.95)
        if bindi: c=put(c,(np.hypot(P[:,0],y-.27)<.045)*(z>Y['eyez'])*1.,bindi)
        return c
    return f
Y={}
def person(sex,targets,tone,**pose):
    b=Body(targets).pose(**pose); e=b.p0[B['joints']['eye.L____head']].mean(0); Y['ex'],Y['eye'],Y['eyez']=np.abs(e[0]),e[1],e[2]; Y['chin']=b.J['head____head'][1]; return b
def bare(b,sel,tone,tx,cuffs=None,**k):
    """visible skin; the head gets most of the picture"""
    if cuffs is not None: sel=sel&~((W[:,4:7].sum((1,2))>.4)&(b.p[:,1]>b.J['elbL'][1]+cuffs+.25))[BF].all(1)
    ids=BF[:,0]; head=sel&np.isin(REG[ids],[0,1]); oth=sel&~head&~np.isin(REG[ids],[3,7])&~((REG[ids]==2)&(b.p[ids,1]<b.J['neck01____head'][1]-1.2)); o=[]
    front=(b.p[BF].mean(1)[:,2]>Y['eyez']-1.05)&(b.p[BF].mean(1)[:,1]>Y['eye']-1.3)
    uc=BUV[BU].mean(1); ux,uy=uc[:,0],1-uc[:,1]; inner=((ux<.16)&(uy>.34)&(uy<.48))|((ux>.24)&(ux<.45)&(uy>.62)&(uy<.83))|((ux>.74)&(uy>.845)); head=head&~inner; oth=oth&~inner
    for m,d,nm in((head,1.9,'head'),(oth,1.0,'skin')):
        if m.any():
            q=Part(b.p,BF[m],BUV,BU[m],W,tx,dens=d,mod=skin(tone,**k),name=nm); q.n=normals(b.p,BF); o.append(q)
    return o
def dropped(d,b=None):
    m=np.zeros(len(b0),bool); m[np.asarray(d,int)]=True
    if b is not None: m[np.isin(REG,[1,2])&(np.abs(b.p[:,0])<.75)&(b.p[:,1]>b.J['neck01____head'][1]-1.1)&(b.p[:,2]>0)]=False
    return m[BF].all(1)
b0=np.zeros(B['vertexCount'])
def addons(b,hair,hcol,brow='eyebrows_eyebrow001',hd=.8):
    o=[]; Y['hair']=None
    e,_=cloth(b,'eyes_low-poly',tex='eyes_darkbrown.png',dens=1.3); e.mod=lambda c,P,N,uv:c*.82; o.append(e)
    w,_=cloth(b,brow,alpha=True,dens=1.5); w.mod=lambda c,P,N,uv:np.ones_like(c)*np.array(hcol)*.9; w.two=True; o.append(w)
    if hair:
        h,_=cloth(b,hair,alpha=True,dens=hd); h.two=True
        def dye(c,P,N,uv): l=c.mean(1,keepdims=True); return np.array(hcol)*(.35+2.2*l)
        h.mod=dye; o.append(h); a=h.p[h.f]; Y['hcol']=np.array(hcol)*.75; im=img(h.tex); u=h.uv[h.fu].mean(1); al=im[np.clip(((1-u[:,1])*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((u[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1),3]; Y['hair']=cKDTree(np.concatenate([a.mean(1),(a[:,0]+a[:,1])/2])[np.r_[al,al]>.6])
    return o
def split(q,b):
    """shirt and trousers of one outfit"""
    top=np.zeros(len(q.f),bool)
    for t in charts(q):
        if q.p[q.f[t]][...,1].min()>b.J['hipL'][1]-1.9: top[t]=True
    return q.sub(top),q.sub(~top)
def tee(shade=.93):
    def f(c,P,N,uv):
        o=fabric(P,[shade]*3,.2); return o
    return f
def denim(col): 
    def f(c,P,N,uv): l=c.mean(1,keepdims=True); return np.array(col)*(.35+1.35*l/.42*.75)
    return f
def shoes(b,name,**k):
    q,d=cloth(b,name,dens=.75); q.mod=k.get('mod'); return q,d
def sandals(b,col=(.16,.1,.07)):
    # sole plate cut from the foot outline, and two straps
    o=[]
    for S,s in(('L',0),('R',1)):
        m=(REG==9)&(b.p[:,0]*(1 if s==0 else -1)>0); f=b.p[m]; gy=f[:,1].min(); lo=f[f[:,1]<gy+.45]; c=lo.mean(0); r=[]
        th=np.arange(20)/20*2*np.pi; D=np.stack([np.sin(th),np.cos(th)],1); H=((lo[:,[0,2]]-c[[0,2]])@D.T).max(0); C=np.cos(th[:,None]-th[None]); R=np.where(C>.05,H[None]/np.maximum(C,.05),9e9).min(1)+.07
        ring=np.stack([c[0]+np.sin(th)*R,np.full(20,gy+.05),c[2]+np.cos(th)*R],1); P=np.concatenate([ring,ring-[0,.2,0],[[c[0],gy+.05,c[2]],[c[0],gy-.15,c[2]]]]); F=[]
        for i in range(20): j=(i+1)%20; F+=[[i,i+20,j],[j,i+20,j+20],[i,j,40],[i+20,41,j+20]]
        F=np.array(F); U=np.stack([(P[:,0]-c[0])*.3+.5,(P[:,2]-c[2])*.3+.5+(P[:,1]<gy)*.05],1); w=np.zeros((len(P),7,2)); w[:,3,s]=1
        o.append(Part(P,F,U,F,w,lambda P,N,uv:fabric(P,col,.1),dens=.4,name='sole'))
    q=shell(b,(REG[BF[:,0]]==9)&STRAP(b),.05,0,lambda P,N,uv:fabric(P,col,.1),dens=.5); return o+[q]
def STRAP(b):
    c=b.p[BF].mean(1); gy=b.p[REG==9][:,1].min(); f=b.p[REG==9]; z0,z1=f[:,2].min(),f[:,2].max(); t=(c[:,2]-z0)/(z1-z0)
    return ((t>.6)&(t<.74)&(c[:,1]>gy+.12))
arm=lambda k:W[:,5:7].sum(1).sum(1)
# ---------------------------------------------------------------- men
def shirt_man(outfit,hair,tone,shirt,pants,shoe,face,sleeve=True,skinT='skin_young_asian_male_bare.jpg',**k):
    def make():
        b=person('m',mix((FACE(face),1),(G(face,k.get('mus','averagemuscle'),k.get('wt','averageweight')),1)),tone)
        q,d=cloth(b,outfit); top,pan=split(q,b); d=np.asarray(d,int); fore=W[:,6].sum(1)
        if not sleeve:
            top=cuff(top,b,.1); d=d[(fore[d]<.05)]
        top.mod=shirt; top.paint=1; pan.mod=pants; pan.dens=.8
        s,d2=shoes(b,shoe) if shoe else (None,[]); g=~dropped(np.r_[d,np.asarray(d2,int)],b)
        o=[top,pan]+([s] if s else sandals(b)); return o+bare(b,g,tone,skinT,**k.get('sk',{}))+addons(b,hair,k.get('hc',(.045,.038,.035))),b
    return make
def stripes(c,P,N,uv): l=c.mean(1,keepdims=True); return np.clip(.62+1.5*(l-.12),.3,1)*np.ones(3)
def check(P,a,b_,c1,c2,base):
    c=fabric(P,base,.18); c=put(c,line(a,1.15,.42),c1,.55); c=put(c,line(b_,1.15,.42),c1,.55); c=put(c,line(a+.45,1.15,.09),c2,.8); return put(c,line(b_+.45,1.15,.09),c2,.8)
def torso(b): return np.stack([b.p[:,0],b.p[:,1],b.p[:,2]],1)[(W[:,5:7].sum((1,2))<.05)&(W[:,4].sum(1)<.3)]
used=np.zeros(B['vertexCount'],bool); used[BF.ravel()]=True
def hullpts(b): return b.p[used&(W[:,4:7].sum((1,2))<.05)]
def lungi_man():
    tone=(.60,.49,.41); b=person('m',mix((FACE('male-young'),.5),(FACE('male-old'),.5),(G('male-young','averagemuscle','minweight'),.5),(G('male-old','averagemuscle','averageweight'),.5)),tone)
    q,d=cloth(b,'outfit_male_casualsuit03'); top,_=split(q,b); top=cuff(top,b,-.35); top.paint=1
    top.mod=lambda c,P,N,uv:fabric(P,(.9,.9,.89),.26)*(1-.25*line(P[:,0],9,.05)*(P[:,2]>0))[:,None]
    hy=b.J['hipL'][1]; gy=b.p[used][:,1].min(); H=hullpts(b)
    def tex(P,N,uv):
        c=check(P,uv[:,0]*24,P[:,1],(.13,.2,.36),(.86,.84,.72),(.27,.42,.5)); a=np.abs(((uv[:,0]+.5)%1)-.5); return c*(1-.35*np.exp(-(a*60)**2))[:,None]
    sk=skirt(b,H,hy+.95,gy+.95,.16,tex,flare=1.12,fold=.02,nf=7,tuck=.45,name='lungi'); sk.asp=[2.2,1]; sk.dens=.9; sk.two=True
    leg=b.p[:,1]<gy+2.4; arms=W[:,6].sum(1)>.2; g=(leg|arms|np.isin(REG,[0,1]))[BF].any(1)
    return [top,sk]+sandals(b)+bare(b,g,tone,'skin_middleage_asian_male_bare.jpg',mous=1)+addons(b,'hair_short04',(.06,.052,.048)),b
def panjabi_man():
    tone=(.74,.66,.60); b=person('m',mix((FACE('male-old'),1),(G('male-old'),1)),tone)
    q,d=cloth(b,'outfit_male_casualsuit03'); top,_=split(q,b); H=hullpts(b); hy=b.J['hipL'][1]; ky=b.J['kneeL'][1]; gy=b.p[used][:,1].min()
    def tx(P,N,uv=None):
        c=fabric(P,(.95,.95,.93),.24); f=(P[:,2]>0)&(np.abs(P[:,0])<.32)&(P[:,1]>hy+2.2); c=put(c,f*1.,(.8,.78,.7),.5*1); return c*(1-.3*((np.abs(np.abs(P[:,0])-.32)<.035)&(P[:,2]>0)&(P[:,1]>hy+2.2)))[:,None]
    top.mod=lambda c,P,N,uv:tx(P,N); top.paint=1
    sk=skirt(b,H,hy+1.2,ky+.1,.2,tx,flare=1.16,fold=.016,nf=7,paint=1); sk.asp=[1.7,1]; sk.dens=.8; sk.two=True
    pj=shell(b,(b.p[:,1]<ky+1.2)[BF].all(1)&np.isin(REG[BF[:,0]],[7,8]),lambda p:.42-.1*smooth(ky,gy+1,p[:,1]),5,lambda P,N,uv:fabric(P,(.93,.93,.9),.3),dens=.7)
    hd=b.p[used&(REG==0)]; ty=Y['eye']+.62; cap=skirt(b,hd,Y['eye']+1.12,ty,.1,lambda P,N,uv:fabric(P,(.95,.95,.92),.05)*(1-.12*line(P[:,1],.13,.03)-.1*line(uv[:,0],.03,.008))[:,None],flare=1.0,fold=0,K=24,N=5,legs=False); cap.dens=1; cap.asp=[5,.5]
    c=cap.p[:24].mean(0); P=np.r_[cap.p[:24],[c+[0,.16,0]]]; F=np.array([[i,(i+1)%24,24] for i in range(24)]); lid=Part(P,F,np.stack([P[:,0]*.4+.5,P[:,2]*.4+.5],1),F,cap.w[:25]*0+np.eye(1,14).reshape(7,2),lambda P,N,uv:fabric(P,(.95,.95,.92),.05),dens=.8)
    for x in(cap,lid): x.w=np.zeros((len(x.p),7,2)); x.w[:,0,0]=1
    g=(np.isin(REG,[0,1,6])|(b.p[:,1]<gy+1.3))[BF].any(1)
    return [top,sk,pj,cap,lid]+sandals(b,(.1,.07,.05))+bare(b,g,tone,'skin_old_asian_male_bare.jpg',beard=1,grey=.75)+addons(b,'hair_short04',(.4,.38,.36)),b
# ---------------------------------------------------------------- women
def wbase(tone,face='female-young',wt='averageweight'): return person('f',mix((FACE(face,.6,.4),1),(G(face,'averagemuscle',wt),1)),tone)
def sleeve(q,b,at):
    a=q.w[:,5:7].sum((1,2)); return cut(q,np.where(a>.5,q.p[:,1]-(b.J['elbL'][1]+at),1.))
def topshell(b,tex,sleeve,off=.2,low=-.6,it=6,**k):
    k.setdefault('extra',drape(b,hullpts(b),b.J['neck01____head'][1]-.5,b.J['hipL'][1]-.8))
    hy=b.J['hipL'][1]; nk=b.J['neck01____head'][1]; fl=W[:,6].sum(1); 
    el=b.J['elbL'][1]; m=used&np.isin(REG,[2,3,4,5,7,1])&(b.p[:,1]>hy+low)&~((REG==1)&(b.p[:,1]>nk+.12))
    q=shell(b,m[BF].all(1),off,it,tex,**k); return cuff(q,b,(1-sleeve)*2-.6) if sleeve<1 else cuff(q,b,-2.35)
cuff=sleeve
def kameez_woman():
    tone=(.70,.57,.48); b=wbase(tone); hy=b.J['hipL'][1]; ky=b.J['kneeL'][1]; gy=b.p[used][:,1].min(); H=hullpts(b)
    def tx(P,N,uv=None):
        c=fabric(P,(.92,.9,.9),.2); d=(noise(P,9)>.76)*1.; c=put(c,d,(.98,.86,.6),.45); c=put(c,smooth(ky-.15,ky-.2,P[:,1]),(.96,.78,.42),.75)
        return put(c,((P[:,2]>0)&(np.abs(P[:,0])<.35)&(P[:,1]>hy+3.3))*1.,(.96,.78,.42),.55)
    top=topshell(b,tx,.62,paint=1); sk=skirt(b,H,hy+2.0,ky-.55,.2,tx,flare=1.3,fold=.022,nf=8,paint=1); sk.asp=[1.7,1]; sk.dens=.85; sk.two=True
    sal=shell(b,(b.p[:,1]<ky+1.4)[BF].all(1)&np.isin(REG[BF[:,0]],[7,8]),lambda p:.5-.3*smooth(ky-1,gy+1.2,p[:,1]),6,lambda P,N,uv:fabric(P,(.93,.9,.84),.35),dens=.7)
    ox=lambda P,N,uv=None:put(fabric(P,(.86,.3,.34),.3),line(P[:,1]+P[:,0]*.3,.8,.07),(.97,.8,.5),.6)
    nk=b.J['neck01____head'][1]; c=b.p; ar=W[:,5:7].sum((1,2)); u=used&np.isin(REG,[1,2,4])&(c[:,1]>nk-3.4)
    orna=shell(b,u[BF].all(1),.4,6,ox,extra=drape(b,hullpts(b),nk-.5,hy-.8),dens=.8); orna.two=True; p=orna.p
    fr=smooth(-.5,.1,p[:,2]); orna=cut(cut(cut(orna,np.minimum((p[:,1]-(nk-2.7+.33*p[:,0]**2*fr))*fr+(1-fr)*(p[:,1]-(nk-1.0)),9)),lambda q:1.62-np.abs(q[:,0])),lambda q:nk+.12-q[:,1]+.35*np.abs(q[:,0]))
    w=None; bk=b.p[used&np.isin(REG,[2,4])]; back=lambda x,y:bk[(abs(bk[:,0]-x)<.4)&(abs(bk[:,1]-y)<.35)][:,2].min()
    st=[]
    for x in(-.95,.95):
        ty=bk[abs(bk[:,0]-x)<.12][:,1].max(); path=[[x,ty+.3,-.05],[x,ty+.14,-.45]]
        for y in np.linspace(nk-.75,hy-.9,12): z=back(x,max(y,hy+.3))-.42-.1*np.sin((y-hy)*1.3); path.append([x*(1-.03*(nk-y)),y,z])
        q=strip(path,.95,[1,0,.12*np.sign(x)],lambda P,N,uv:ox(P,N),None); q.asp=[.2,1]; st.append(q)
    g=((np.isin(REG,[0,1,4,5,6]))|(b.p[:,1]<gy+1.2))[BF].any(1)
    return [top,sk,sal,orna]+st+sandals(b,(.35,.2,.14))+bare(b,g,tone,'skin_young_asian_female_bare.jpg',cuffs=.16)+addons(b,'hair_ponytail01',(.05,.036,.03),'eyebrows_eyebrow006'),b
def sari_woman():
    tone=(.64,.51,.42); b=wbase(tone,'female-old'); 
    b=person('f',mix((FACE('female-young',.6,.4),.5),(FACE('female-old',.6,.4),.5),(G('female-young'),.5),(G('female-old'),.5)),tone)
    hy=b.J['hipL'][1]; ky=b.J['kneeL'][1]; gy=b.p[used][:,1].min(); H=hullpts(b); nk=b.J['neck01____head'][1]; gold=(.93,.72,.33)
    def sx(P,N,uv=None):
        c=fabric(P,(.9,.88,.86),.26); c=put(c,(noise(P,8)>.78)*1.,gold,.35); return put(c,smooth(gy+1.05,gy+1.0,P[:,1]),gold,.8)
    sk=skirt(b,H,hy+1.5,gy+.22,.2,sx,flare=1.22,fold=.026,nf=9,paint=1); sk.asp=[2.1,1]; sk.dens=.85; sk.two=True
    bl=topshell(b,lambda P,N,uv:put(fabric(P,(.42,.1,.13),.2),(W0E(b,P))*1.,gold,.5),.15,off=.13,low=1.1)
    # the end of the sari: across the front from the right hip to the left shoulder, then down the back
    c=b.p; ar=W[:,5:7].sum((1,2)); lo=hy+1.3+(c[:,0]+1.4)*.62*1.; d=(c[:,1]-(nk-1.6)-(c[:,0]-.9)*1.05)
    m=used&np.isin(REG,[2,3,4,7,1])&(c[:,1]>hy+.7)&(c[:,1]<nk+.6)
    def px(P,N,uv=None):
        c=sx(P,N); e=P[:,1]-(nk-1.6)-(P[:,0]-.9)*1.05; return put(c,((e>.68)&(P[:,2]>-.3))*1.,gold,.75)
    pal=shell(b,m[BF].all(1),.3,6,px,extra=drape(b,hullpts(b),nk-.5,hy-.8),paint=1); pal.two=True; p=pal.p
    e=1.0-(p[:,1]-(nk-1.6)-(p[:,0]-.9)*1.05); bkv=np.minimum(p[:,0]-.35,p[:,1]-(nk-1.7)); low=hy+1.95-p[:,1]; fr=smooth(-.45,-.15,p[:,2]); pal=cut(cut(pal,np.maximum(e*fr+bkv*(1-fr),low)),lambda q:1.72-np.abs(q[:,0]))
    bk=b.p[used&np.isin(REG,[2,4])]; back=lambda x,y:bk[(abs(bk[:,0]-x)<.4)&(abs(bk[:,1]-y)<.35)][:,2].min(); ty=bk[abs(bk[:,0]-.9)<.12][:,1].max(); path=[[.9,ty+.2,-.05],[.9,ty+.08,-.45]]
    for y in np.linspace(nk-.75,ky+.2,18): path.append([.85-.02*(nk-y),y,back(.85,np.clip(y,hy+.2,nk-.5))-.42-.08*np.sin(y*1.7)])
    st=strip(path,1.7,[1,0,.12],lambda P,N,uv:put(put(fabric(P,(.9,.88,.86),.3),((np.abs(uv[:,0]-.5)>.44))*1.,gold,.75),(uv[:,1]<.16)*line(uv[:,1],.03,.014),gold,.8),None,paint=1); st.asp=[.26,1]
    g=(np.isin(REG,[0,1,2,4,5,6])|(b.p[:,1]<gy+.9))[BF].any(1)&~((REG==7)|(REG==3))[BF].any(1)
    mid=(b.p[:,1]>hy+1.35)|np.isin(REG,[5,6,9]); g&=mid[BF].all(1)
    body=bare(b,g&~np.isin(REG[BF[:,0]],[2]),tone,'skin_middleage_asian_female_bare.jpg',cuffs=1.1,bindi=(.6,.06,.08))
    waist=Part(b.p,BF[g&(REG[BF[:,0]]==2)],BUV,BU[g&(REG[BF[:,0]]==2)],W,lambda P,N,uv:fabric(P,np.array([.80,.62,.5])*tone*1.05,.04),dens=.4); waist.n=normals(b.p,BF)
    return [sk,bl,pal,st,waist]+sandals(b,(.3,.17,.12))+body+addons(b,'hair_rehmanpolanski_hair_bun_brown',(.05,.036,.032),'eyebrows_eyebrow006'),b
def W0E(b,P): e=b.J['elbL'][1]+1.19*1.0; return (np.abs(P[:,0])>1.45)&(P[:,1]<e+.12)
def hijab_woman():
    tone=(.72,.59,.5); b=wbase(tone); hy=b.J['hipL'][1]; gy=b.p[used][:,1].min(); H=hullpts(b); nk=b.J['neck01____head'][1]
    tx=lambda P,N,uv=None:put(fabric(P,(.8,.8,.82),.3),((P[:,2]>0)&(np.abs(P[:,0])<.05))*1.,(.55,.55,.58),.6)
    top=topshell(b,tx,1,off=.27,paint=1); sk=skirt(b,H,hy+2.2,gy+.3,.28,tx,flare=1.35,fold=.024,nf=8,paint=1); sk.asp=[1.9,1]; sk.dens=.75; sk.two=True
    c=b.p; oval=((c[:,0]/.62)**2+((c[:,1]-Y['eye']+.22)/.86)**2<1)&(c[:,2]>Y['eyez']-.62)
    m=used&(np.isin(REG,[0,1])|((c[:,1]>nk-2.8)&np.isin(REG,[2,4])))&~((REG==0)&(((c[:,0]/.5)**2+((c[:,1]-Y['eye']+.22)/.7)**2<1)&(c[:,2]>Y['eyez']-.5)))
    sc=shell(b,m[BF].all(1),lambda p:.2+.22*smooth(nk+.8,nk-.4,p[:,1]),16,lambda P,N,uv:fabric(P,(.66,.46,.5),.34),extra=drape(b,hullpts(b),nk-.5,hy-.8)); sc.two=True; p=sc.p
    fv=np.where(p[:,2]>Y['eyez']-.75,(p[:,0]/.6)**2+((p[:,1]-Y['eye']+.25)/.83)**2-1,1.); sc=cut(cut(sc,fv),lambda q:np.minimum(1.75-np.abs(q[:,0]),q[:,1]-(nk-1.9+.25*np.abs(q[:,0]))))
    g=((oval|(REG==6))|(b.p[:,1]<gy+.8)|((REG==0)&(c[:,2]>Y['eyez']-.75)&(np.abs(c[:,0])<.8)&(c[:,1]<Y['eye']+.72)))[BF].all(1)
    return [top,sk,sc]+sandals(b,(.12,.1,.1))+bare(b,g,tone,'skin_young_asian_female_bare.jpg')+addons(b,None,(.06,.045,.04),'eyebrows_eyebrow006'),b
def EAR(b): return np.zeros(len(b.p),bool)
def HEADSKIN(b):
    # leave out the inside of the mouth and nose
    return np.ones(len(BF),bool)
CAST=[
 dict(id='shirt',kind='man',make=shirt_man('outfit_male_casualsuit03','hair_short02',(.66,.53,.44),stripes,denim((.2,.24,.33)),'shoes_shoes06','male-young',sk=dict(mous=.8))),
 dict(id='tee',kind='man',make=shirt_man('outfit_male_casualsuit06','hair_short01',(.62,.5,.42),tee(),denim((.13,.14,.16)),'shoes_shoes01','male-young',wt='minweight',sk=dict(mous=.35))),
 dict(id='office',kind='man',make=shirt_man('outfit_male_casualsuit03','hair_short04',(.7,.56,.47),tee(.95),lambda c,P,N,uv:fabric(P,(.2,.19,.18),.25),'shoes_shoes04','male-young',sleeve=False,wt='maxweight',sk=dict(mous=1))),
 dict(id='lungi',kind='man',make=lungi_man),
 dict(id='panjabi',kind='man',make=panjabi_man),
 dict(id='kameez',kind='woman',make=kameez_woman),
 dict(id='sari',kind='woman',make=sari_woman),
 dict(id='hijab',kind='woman',make=hijab_woman),
]
