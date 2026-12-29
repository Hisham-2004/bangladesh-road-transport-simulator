from g import *
# real positions wanted for each node; snapped to a road with the given ref
WANT=dict(D0=(23.7090,90.4345,'N8'),KER=(23.6655,90.3921,'N8'),SRN=(23.5425,90.2956,'N8'),MAW=(23.4877,90.2687,'N8'),JAJ=(23.400,90.2431,'N8'),BHA=(23.3901,89.9838,'N8'),
FA2=(23.5997,89.8274,'N803'),FAR=(23.6116,89.8514,'N803'),TEK=(23.231,90.0196,'R850'),MOS=(23.1547,90.139,'R860'),MAD=(23.17097,90.20935,'R860'),SHA=(23.21824,90.35076,'R861'),
GAU=(22.9723,90.2236,'R852'),BAR=(22.7146,90.3492,'N8'),BA1=(22.7081,90.3711,None),BA2=(22.6975,90.3691,None),BA3=(22.6877,90.3566,'N8'),BAK=(22.553,90.335,'N8'),PAT=(22.359,90.335,'Z8052'),
BHT=(23.2165,89.7185,'N805'),GP1=(23.0279,89.8285,'N805'),GP2=(23.0131,89.8439,'N805'),GP3=(22.9515,89.8218,'N805'),GOP=(23.005,89.8266,'R850'),TUN=(22.89983,89.90326,'Z7704'),KOT=(22.985,90.0,'R852'),
FAK=(22.7723,89.7133,'N805'),KHU=(22.8015,89.5412,'N760'))
SN={}
VR=collections.defaultdict(set)
for p,c in ways:
    for q in c:VR[q]|=set((p.get('ref') or '').split(';'))|({'M'} if p['highway']=='motorway' else set())
JOIN=dict(TEK={'N8','R850'},MOS={'N8','R860'},GAU={'N8','R852'},GP2={'N805','R852'},GP3={'N805','Z7704'},BAR={'N8',''},BA3={'N8',''},FA2={'N803','N804'},FAK={'N805','R771'},BA1=None)
for k,(a,b,r) in WANT.items():
    need=JOIN.get(k) or ({r} if r else set())
    C=[v for v in VR if need<=VR[v] and dist(v,(a,b))<900]
    if not C:print('fallback',k);C=[v for v in VR if (r is None or r in VR[v])]
    q=min(C,key=lambda v:dist(v,(a,b)));SN[k]=q
    if dist(q,(a,b))>250:print('snap',k,round(dist(q,(a,b))),q)
# expressway nodes sit on one continuous route from Jatrabari to Bhanga
def mc(p):
    return HW[p['highway']]*(.6 if 'N8' in (p.get('ref') or '').split(';') else 1)*(1 if 'link' not in p['highway'] else 1.5)
trunk=route(SN['D0'],SN['BHA'],mc);CH=['D0','KER','SRN','MAW','JAJ','BHA'];IX=[0]
for k in CH[1:-1]:
    i=min(range(len(trunk[0])),key=lambda j:dist(trunk[0][j],WANT[k][:2]));SN[k]=trunk[0][i];IX.append(i)
IX.append(len(trunk[0])-1)
# a, b, class, sign, name, preferred refs
E=[('D0','KER','N8'),('KER','SRN','N8'),('SRN','MAW','N8'),('MAW','JAJ','N8'),('JAJ','BHA','N8'),('BHA','TEK','N8'),('TEK','MOS','N8'),('MOS','GAU','N8'),('GAU','BAR','N8'),('BAR','BA3','N8'),('BA3','BAK','N8'),('BAK','PAT','N8'),
('BHA','FA2','N804'),('FA2','FAR','N803'),('FA2','BHT','Z7001'),('BHA','BHT','N805'),('BHT','GP1','N805'),('GP1','GP2','N805'),('GP2','GP3','N805'),('GP3','FAK','N805'),('FAK','KHU','N709'),
('JAJ','SHA','R863'),('SHA','MAD','R860'),('MAD','MOS','R860'),('TEK','GP1','R850'),('GP2','GOP','R850'),('GOP','GP3','R850'),('GAU','KOT','R852'),('KOT','GP2','R852'),('GP3','TUN','Z7704'),
('BAR','BA1',None),('BA1','BA2',None),('BA2','BA3',None)]
def go():
    R={}
    for a,b,r in E:
        x=route(SN[a],SN[b],refcost(r))
        R[a,b]=x
    for i in range(5):R[CH[i],CH[i+1]]=(trunk[0][IX[i]:IX[i+1]+1],trunk[1][IX[i]:IX[i+1]])
    return R
