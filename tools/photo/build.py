#!/usr/bin/env python3
# Bangladesh Road Transport Simulator. Created by Abrar. (c) 2026 Abrar. All rights reserved.
# Makes assets/photo/ from CC0 photographs (Poly Haven and ambientCG; the list is in docs/ASSET_REGISTER.md).
# usage: build.py SOURCE_DIR OUT_DIR [surf] [walls] [leaves] [sky]     needs numpy, Pillow, scipy
import sys,os,math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC,OUT=sys.argv[1:3];DO=sys.argv[3:] or['surf','walls','leaves','sky'];os.makedirs(OUT,exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055)
def load(n,s=None):
    im=Image.open(f'{SRC}/{n}').convert('RGB');im=im.resize((s,s),Image.LANCZOS) if s else im
    return np.asarray(im,dtype=np.float32)/255
def save(a,n,q=82,sub=2):Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{OUT}/{n}',quality=q,optimize=True,progressive=True,subsampling=sub)
blur=lambda a,s:np.stack([nd.gaussian_filter(a[...,k],s,mode='wrap') for k in range(a.shape[2])],-1) if a.ndim==3 else nd.gaussian_filter(a,s,mode='wrap')
# ---- surfaces: photograph divided by its own soft copy, so that no big blotch shows the repeat. Mean value .35 linear.
# keep: how much of the big shapes stays (walls want their stains), chroma: how much of the colour stays
SURF=[('grass','Grass004-Color.jpg','Grass004-Displacement.jpg',.15,.75),('sprouts','brown_mud_leaves_01-diff.jpg','brown_mud_leaves_01-disp.jpg',.55,.8),('verge','grass_path_2-diff.jpg','grass_path_2-disp.jpg',.45,.8),('dirt','grass_path_3-diff.jpg','grass_path_3-disp.jpg',.35,.7),('mud','brown_mud-diff.jpg','brown_mud-disp.jpg',.5,.7),('asphalt','asphalt_04-diff.jpg','asphalt_04-disp.jpg',.25,.4),('plaster','grey_plaster-diff.jpg','grey_plaster-disp.jpg',.9,.55),('concrete','dirty_concrete-diff.jpg','dirty_concrete-disp.jpg',.7,.6)]
if 'surf' in DO:
    for n,c,d,keep,chroma in SURF:
        a=lin(load(c,1024));lo=blur(a,90)*(1-keep)+a.mean((0,1))*keep;r=a/np.maximum(lo,1e-3);g=r.mean(2,keepdims=True);r=g+(r-g)*chroma;r=np.clip(r/r.mean()*.35,0,1)
        h=load(d,1024)[...,0];h=h-blur(h,60);h=np.clip(.5+h/(h.std()*6+1e-6),0,1)
        save(srgb(r),f'{n}.jpg',80);Image.fromarray((h*255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(f'{OUT}/{n}-h.jpg',quality=80,optimize=True);print(n)
# ---- walls: 512 px squares painted into the building atlas. Pattern materials keep their own colour.
if 'walls' in DO:
    W=[]
    for n,k in(('grey_plaster-diff.jpg',1),('PaintedPlaster015-Color.jpg',1),('concrete_wall_006-diff.jpg',.45),('worn_corrugated_iron-diff.jpg',.5),('reed_roof_04-diff.jpg',.9),('painted_metal_shutter-diff.jpg',.5),('grey_plaster_02-diff.jpg',.8),('white_plaster_rough_01-diff.jpg',.6)):
        a=load(n,512);g=a.mean(2,keepdims=True);W.append(g+(a-g)*k)
    save(np.concatenate([np.concatenate(W[:4],1),np.concatenate(W[4:],1)],0),'walls.jpg',84);print('walls')
# ---- plants: single leaves cut from the photographs and laid out as sprays, fronds and tufts
def sprites(n,mn=1500,op=None):
    c=load(n+'-Color.jpg') if op is None else load(n);a=load(n+'-Opacity.jpg')[...,0] if op is None else op(c);l,k=nd.label(a>.5);o=[]
    for i,s in enumerate(nd.find_objects(l)):
        m=(l[s]==i+1)
        if m.sum()<mn:continue
        s=tuple(slice(max(0,q.start-2),q.stop+2) for q in s);m=nd.binary_dilation(l[s]==i+1,iterations=2);o.append((c[s].copy(),a[s]*m))
    return o
def upright(sp,blade=False):# turn every leaf so that it runs from left (stalk) to right
    o=[]
    for c,a in sp:
        if c.shape[0]>c.shape[1]:c=np.rot90(c,-1);a=np.rot90(a,-1)
        w=a.shape[1]//5
        if ((a[:,:w].sum())>(a[:,-w:].sum()))!=blade:c=c[:,::-1];a=a[:,::-1]
        o.append((c,a))
    return o
class Cell:
    def __init__(s,S=512):s.S=S;s.k=2;n=S*s.k;s.c=np.zeros((n,n,3),np.float32);s.a=np.zeros((n,n),np.float32)
    # place a leaf: base point, direction, length and width in cell pixels, colour multiplier
    def put(s,sp,x,y,ang,L,W,tint,shade=.25,bend=0):
        c,a=sp;h,w=a.shape;k=s.k;x*=k;y*=k;L*=k;W*=k;R=int(L+W+4);x0,y0=max(0,int(x-R)),max(0,int(y-R));x1,y1=min(s.c.shape[1],int(x+R)),min(s.c.shape[0],int(y+R))
        if x1<=x0 or y1<=y0:return
        yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);dx,dy=xx-x,yy-y;ca,sa=math.cos(ang),math.sin(ang);u=(dx*ca+dy*sa)/L;v=(-dx*sa+dy*ca)/W+bend*u*u+.5;ok=(u>=0)&(u<=1)&(v>=0)&(v<=1)
        if not ok.any():return
        f=max(1,w/L);src=(c,a)
        if f>1.6:src=(nd.zoom(c,(1/f,1/f,1),order=1),np.clip(nd.zoom(a,1/f,order=1),0,1))
        h,w=src[1].shape;U,V=np.clip(u[ok]*(w-1),0,w-1.001),np.clip(v[ok]*(h-1),0,h-1.001);A=nd.map_coordinates(src[1],[V,U],order=1);C=np.stack([nd.map_coordinates(src[0][...,q],[V,U],order=1) for q in range(3)],-1)
        side=1-shade*np.clip((v[ok]-.5)*2,-1,1);C=C*np.asarray(tint,np.float32)*side[:,None]
        T=s.c[y0:y1,x0:x1];B=s.a[y0:y1,x0:x1];A=A[:,None];T[ok]=T[ok]*(1-A)+C*A;B[ok]=np.maximum(B[ok],A[:,0])
    def stroke(s,p,w0,w1,col):
        n=len(p);k=s.k;yy,xx=None,None
        for i in range(n-1):
            (ax,ay),(bx,by)=p[i],p[i+1];w=(w0+(w1-w0)*i/max(1,n-2))*k;ax*=k;ay*=k;bx*=k;by*=k;x0,x1=int(max(0,min(ax,bx)-w)),int(min(s.c.shape[1],max(ax,bx)+w+1));y0,y1=int(max(0,min(ay,by)-w)),int(min(s.c.shape[0],max(ay,by)+w+1))
            if x1<=x0 or y1<=y0:continue
            yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);l=max((bx-ax)**2+(by-ay)**2,1e-3);t=np.clip(((xx-ax)*(bx-ax)+(yy-ay)*(by-ay))/l,0,1);d=np.hypot(xx-ax-t*(bx-ax),yy-ay-t*(by-ay));m=d<w/2;s.c[y0:y1,x0:x1][m]=np.asarray(col)*(1.1-.5*(d[m]/(w/2))[:,None]);s.a[y0:y1,x0:x1][m]=1
    def out(s):
        # spread leaf colour under the transparent part, so that edges never turn black
        im=s.c;a=s.a;idx=nd.distance_transform_edt(a<.5,return_distances=False,return_indices=True);f=im[tuple(idx)];q=s.k;S=s.S
        return f.reshape(S,q,S,q,3).mean((1,3)),a.reshape(S,q,S,q).mean((1,3))
if 'leaves' in DO:
    R=np.random.default_rng(7);U=R.uniform
    def norm(sp,t):# bring each photographed leaf to a natural outdoor brightness, keep its veins and hue spread
        o=[]
        for c,a in sp:m=(c*a[...,None]).sum((0,1))/a.sum();o.append((c*(.35+.65*np.asarray(t)/m)*np.asarray(t).mean()/((m*(.35+.65*np.asarray(t)/m)).mean()),a))
        return o
    ov=norm(upright(sprites('LeafSet024'))+upright(sprites('LeafSet022')),(.36,.46,.20));lng=norm(upright(sprites('LeafSet018'))+upright(sprites('tree1.jpg',op=lambda c:(c.max(2)>.07).astype(np.float32))),(.35,.43,.19));nar=norm(upright(sprites('LeafSet013')),(.36,.44,.18))
    bl=norm(upright(sprites('Foliage001'),True),(.34,.45,.19));fe=norm(sprites('tree3.jpg',9000,op=lambda c:(c.max(2)>.09).astype(np.float32)),(.37,.47,.20));print('sprites',len(ov),len(lng),len(nar),len(bl),len(fe))
    pick=lambda l:l[int(U(0,len(l)))];jit=lambda v:np.array([v*U(.92,1.12),v,v*U(.8,1.1)])
    wood=np.array([.30,.24,.17])
    def spray(set_,n,L0,L1,asp,seed_r=235,dead=.03):
        s=Cell();c=256
        for i in range(9):# twigs under the leaves
            a=U(0,6.28);p=[(c,c)];x=y=c
            for j in range(6):a+=U(-.35,.35);x+=math.cos(a)*34;y+=math.sin(a)*34;p.append((x,y))
            s.stroke(p,6,2,wood)
        ang=U(0,6.28,40);rad=U(.72,1.05,40)
        for i in range(n):
            t=i/n;a=U(0,6.28);edge=np.interp(a,np.linspace(0,6.28,40),rad)*seed_r;r=math.sqrt(U(0,1))*edge*(1-.12*t);L=U(L0,L1);x=c+math.cos(a)*(r-L*.4);y=c+math.sin(a)*(r-L*.4);v=(.62+.52*t)*(1.14-.28*(y/512))
            tint=jit(v) if U(0,1)>dead else np.array([1.5,1.05,.7])*v;s.put(pick(set_),x,y,a+U(-1.1,1.1)+.35*math.sin(a),L,L*U(*asp),tint)
        return s.out()
    def palm():
        s=Cell()
        for i in range(74):
            t=i/74;x=12+t*478;L=215*math.sin(math.pi*(.10+.86*t))*U(.86,1.06)
            for d in(-1,1):s.put(pick(bl),x,256,d*(1.12-.42*t+U(-.10,.10)),L,L*.075+5,jit(U(.75,1.15)),.3,U(-.12,.12))
        s.stroke([(0,256),(260,256),(506,256)],11,3,(.46,.45,.24));return s.out()
    def banana():
        s=Cell();s.put(lng[2],0,256,0,508,330,(1.05,1.1,.95),.18);c,a=s.c,s.a;k=s.k
        for i in range(17):
            x=int(U(50,470)*k);d=1 if U(0,1)<.5 else -1;w=U(2,7)*k;y0=256*k+d*int(U(14,70)*k)
            for j in range(0,230*k):
                y=y0+d*j;xx=int(x+j*.32);q=int(w*(.3+.7*j/(230*k)))
                if 0<=y<1024:a[y,xx-q//2:xx+q//2+1]=0
        s.stroke([(0,256),(250,256),(500,256)],9,3,(.60,.66,.36));return s.out()
    def bamboo():
        s=Cell()
        for i in range(15):
            x=U(150,360);b=x+(x-256)*U(.4,1.1);v=U(.75,1.1);p=[(x+(b-x)*(j/9)**1.8,512-j*56) for j in range(10)];s.stroke(p,8,3,np.array([.46,.50,.24])*v)
        for i in range(620):
            t=i/620;x=256+U(-1,1)*U(60,245);y=U(4,400);L=U(34,66);s.put(pick(nar if U(0,1)<.6 else bl),x,y,U(.6,2.5),L,L*.17,jit((.5+.6*t)*(1.15-.4*y/512)))
        return s.out()
    def tuft(n,h0,h1,w,t0,sp=1.0):
        s=Cell()
        for i in range(n):
            t=i/n;x=256+U(-1,1)*215*U(.3,1);h=U(h0,h1)*(1-.35*abs(x-256)/256);le=-math.pi/2+(x-256)/256*.45*sp+U(-.28,.28);s.put(pick(bl),x,516,le,h,U(*w),np.asarray(t0)*jit((.5+.6*t)),.2,U(-.5,.5))
        return s.out()
    def hya():
        s=Cell()
        for i in range(150):
            t=i/150;x,y=U(44,468,2);L=U(48,78);a=U(0,6.28);s.put(pick(ov),x-math.cos(a)*L/2,y-math.sin(a)*L/2,a,L,L*.85,jit(.5+.65*t)*np.array([.85,1.05,.8]))
        for i in range(16):
            x,y=U(70,440,2)
            for j in range(9):s.stroke([(x+U(-7,7),y+U(-9,9)),(x+U(-7,7),y+U(-9,9))],8,8,np.array([.62,.48,.78])*U(.8,1.15))
        return s.out()
    def feather():
        s=Cell()
        for i in range(64):
            t=i/64;a=U(0,6.28);r=math.sqrt(U(0,1))*190*(1-.1*t);L=U(130,190);x=256+math.cos(a)*(r-L*.45);y=256+math.sin(a)*(r-L*.45);s.put(pick(fe),x,y,a+U(-.9,.9),L,L*.46,jit((.66+.48*t)*(1.12-.26*y/512)))
        return s.out()
    def bark():q=load('bark.jpg',512);return q*(.36/q.mean())*np.array([1.05,1,.9]),np.ones((512,512),np.float32)
    cells=[spray(ov,560,44,68,(.46,.60)),palm(),banana(),bamboo(),tuft(170,220,480,(9,15),(1.0,1.0,.9)),tuft(210,330,500,(7,11),(1.12,1.16,.8),.6),hya(),bark(),feather(),spray(lng,430,56,92,(.26,.36)),tuft(120,150,420,(7,12),(1.5,1.2,.95)),spray(ov,420,60,92,(.5,.62),225)]
    C=np.concatenate([np.concatenate([c for c,_ in cells[i:i+4]],1) for i in(0,4,8)],0);A=np.concatenate([np.concatenate([a for _,a in cells[i:i+4]],1) for i in(0,4,8)],0)
    save(C,'leaves.jpg',84);Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8)).save(f'{OUT}/leaves-a.jpg',quality=82,optimize=True)
    chk=C*A[...,None]+np.array([.62,.70,.78])*(1-A[...,None]);Image.fromarray((np.clip(chk,0,1)*255).astype(np.uint8)).save('/tmp/leaves-check.jpg');print('leaves')
# ---- clouds: red = cover, green = brightness of a partly cloudy sky; blue = brightness of an overcast sky.
# x is the compass direction, y runs from the zenith to the horizon. The game tints it for the hour.
def hdr(p):
    b=open(p,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);h,w=[int(q) for q in b[i:j].split()[1::2]];d=np.frombuffer(b,np.uint8,offset=j+1);o=np.zeros((h,w,4),np.uint8);k=0
    for y in range(h):
        k+=4
        for ch in range(4):
            x=0
            while x<w:
                n=int(d[k]);k+=1
                if n>128:o[y,x:x+n-128,ch]=d[k];k+=1;x+=n-128
                else:o[y,x:x+n,ch]=d[k:k+n];k+=n;x+=n
    return o[...,:3].astype(np.float32)*np.exp2(o[...,3:].astype(np.float32)-136)
if 'sky' in DO:
    a=hdr(f'{SRC}/kloofendal_48d_partly_cloudy.hdr')[:512];b=hdr(f'{SRC}/kloofendal_overcast.hdr')[:512]
    sat=1-a.min(2)/np.maximum(a.max(2),1e-4);L=a.mean(2);print('sat',np.percentile(sat,[5,25,50,75,95]),'L',np.percentile(L,[5,25,50,75,95,99.9]))
    base=np.percentile(sat,88,axis=1,keepdims=True);base=nd.gaussian_filter1d(base,20,axis=0);cov=np.clip((base*.97-sat)/(base*.62),0,1);iy,ix=np.unravel_index(L.argmax(),L.shape);yy,xx=np.mgrid[:512,:2048];r=np.hypot((xx-ix)*np.sin(np.pi*yy/1024+.05),yy-iy);print('sun',ix,iy);cov=cov*np.clip((r-26)/60,0,1)
    m=np.percentile(L[cov>.5],96);sh=np.clip(L/m,0,1)**.8;lb=b.mean(2);lb=np.clip(lb/np.percentile(lb,97),0,1)**.8
    save(np.stack([cov,sh,lb],-1),'sky.jpg',86,0);print('sky')
