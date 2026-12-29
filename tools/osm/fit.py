from cfg import *
P=W['projection'];S=P['scale']
KX=math.cos(math.radians(P['lat0']))*111320/S;KZ=110750/S
pr=lambda q:((q[1]-P['lon0'])*KX,-(q[0]-P['lat0'])*KZ)
un=lambda p:(P['lat0']-p[1]/KZ,P['lon0']+p[0]/KX)
RM=dict(exp=140,hwy=62,dist=55,rural=42,town=38,city=38)
CUT={('JAJ','SHA'):(90,32),('JAJ','BHA'):(32,60),('BHA','TEK'):(60,32),('BHA','FA2'):(60,32),('BHA','BHT'):(60,50),('KOT','GP2'):(32,190),('FA2','BHT'):(32,90)}
def resamp(q,st):
    c=[0]
    for a,b in zip(q,q[1:]):c.append(c[-1]+math.dist(a,b))
    n=max(2,round(c[-1]/st));o=[];j=0
    for i in range(n+1):
        s=c[-1]*i/n
        while j<len(q)-2 and c[j+1]<s:j+=1
        t=(s-c[j])/((c[j+1]-c[j]) or 1);o.append((q[j][0]+(q[j+1][0]-q[j][0])*t,q[j][1]+(q[j+1][1]-q[j][1])*t))
    return o,c[-1]
def rad(p,i,k=2):
    a,b,c=p[max(0,i-k)],p[i],p[min(len(p)-1,i+k)]
    A=math.dist(a,b);B=math.dist(b,c);C=math.dist(a,c);ar=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
    return A*B*C/(4*ar) if ar>1e-9 else 1e9
def segd(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)) if l else 0
    return math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)
cls={(e['a'],e['b']):e['cls'] for e in W['edges']}
R=go();out={};tot=0;n=0;rep=[]
for k,x in R.items():
    raw=[pr(q) for q in x[0]];c=cls[k];cut=CUT.get(k,(32,32))
    A,B=raw[0],raw[-1]
    i=max([j for j,q in enumerate(raw[:len(raw)//2]) if math.dist(q,A)<cut[0]]+[0]);m=min([j for j in range(len(raw)//2,len(raw)) if math.dist(raw[j],B)<cut[1]]+[len(raw)-1])
    q=[A]+raw[i+1:m]+[B];p,_=resamp(q,6)
    for it in range(4000):
        w=[1]*len(p) if it<12 else [0]*len(p)
        if it>=12:
            bad=[j for j in range(1,len(p)-1) if rad(p,j)<RM[c]*1.12]
            if not bad:break
            for j in bad:
                for z in range(max(1,j-4),min(len(p)-1,j+5)):w[z]=1
        p=[p[0]]+[(p[j][0]+.25*w[j]*(p[j-1][0]+p[j+1][0]-2*p[j][0]),p[j][1]+.25*w[j]*(p[j-1][1]+p[j+1][1]-2*p[j][1])) for j in range(1,len(p)-1)]+[p[-1]]
        if it%40==39:p,_=resamp(p,6)
    f,L=resamp(p,30)
    d=[min(segd(a,u,v) for u,v in zip(p,p[1:])) for a in raw]
    d.sort();n+=len(f);tot+=L;RL=sum(math.dist(a,b) for a,b in zip(raw,raw[1:]))
    rep.append((k,round(L),round(RL),it,round(d[len(d)//2]*8),round(d[int(len(d)*.95)]*8),round(d[-1]*8)))
    out['-'.join(k)]=[round(v,5) for a in f for v in un(a)]
for r in rep:print(*r)
print('total m',tot,'points',n)
if __name__=='__main__':
    J={"licence":"This file is a Derivative Database of OpenStreetMap, © OpenStreetMap contributors, made available under the Open Database Licence (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/","source":"Overpass export of motorway, trunk, primary and secondary roads, "+G['timestamp'],"format":"nodes: [lat, lon]. edges: lat, lon, lat, lon ... from node a to node b, smoothed for driving at 1:8 scale.","nodes":{k:[round(v[0],5),round(v[1],5)] for k,v in SN.items()}}
    s=json.dumps(J,ensure_ascii=False,indent=1)[:-2]+',\n "edges": {\n'+',\n'.join(f'  "{k}": {json.dumps(v,separators=(",",":"))}' for k,v in out.items())+'\n }\n}\n'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/roads.json'),'w').write(s);print(len(s))
