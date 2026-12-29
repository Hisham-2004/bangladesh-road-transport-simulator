import json,math,os,sys,heapq,collections
G=json.load(open(sys.argv[1]));W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../data/world.json')))
K=math.cos(math.radians(23.1))
def dist(a,b):return math.hypot((a[1]-b[1])*K*111320,(a[0]-b[0])*110750)
ways=[];adj=collections.defaultdict(list)
for f in G['features']:
    p=f['properties'];c=[(round(y,7),round(x,7)) for x,y in f['geometry']['coordinates']];i=len(ways);ways.append((p,c))
    for a,b in zip(c,c[1:]):
        d=dist(a,b);adj[a].append((b,d,i));adj[b].append((a,d,i))
NODES={k:v for k,v in W['nodes'].items()}
def nearest(pt,ok=lambda p:True,n=1):
    best=[]
    seen=set()
    for i,(p,c) in enumerate(ways):
        if not ok(p):continue
        for q in c:
            best.append((dist(pt,q),q,i))
    best.sort();return best[:n]
def route(a,b,cost,box=None):
    D={a:0};P={};h=[(0,a)];done=set()
    while h:
        d,u=heapq.heappop(h)
        if u in done:continue
        done.add(u)
        if u==b:break
        for v,l,i in adj[u]:
            nd=d+l*cost(ways[i][0])
            if nd<D.get(v,1e18):D[v]=nd;P[v]=(u,i);heapq.heappush(h,(nd,v))
    if b not in D:return None
    o=[b];w=[]
    while o[-1]!=a:
        u,i=P[o[-1]];o.append(u);w.append(i)
    return o[::-1],w[::-1]
HW={'motorway':1,'trunk':1,'primary':1.15,'secondary':1.4,'motorway_link':1.6,'trunk_link':1.6,'primary_link':1.7,'secondary_link':1.8}
def refcost(ref):
    def f(p):
        c=HW[p['highway']]
        r=p.get('ref') or ''
        return c*(.6 if ref and ref in r.split(';') else 1)
    return f
