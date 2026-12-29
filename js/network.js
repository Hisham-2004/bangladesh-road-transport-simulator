// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Road network and terrain model. Pure data and maths: no rendering code, so another engine can reuse it.
// Conventions: x east, z south, y up, metres. Edge direction a->b. "lat" is metres to the RIGHT of the edge direction.
// Traffic keeps LEFT, so a vehicle going a->b has negative lat, and b->a has positive lat.
import {clamp,lerp,smooth,hash2,noise2,fbm,segDist} from './util.js';
export const STEP=6, FIELD=-1.8, WATER=-2.7, CELL=64;
const key=(cx,cz)=>(cx+2048)*4096+(cz+2048);

export class Network{
 // data.roads (data/roads.json) carries junction positions and road shapes taken from OpenStreetMap; without it the hand-placed values are used
 constructor(data){
  this.data=data;this.classes=data.classes;const P=data.projection,R=Math.PI/180;
  this.project=(lat,lon)=>[(lon-P.lon0)*Math.cos(P.lat0*R)*111320/P.scale,-(lat-P.lat0)*110750/P.scale];
  this.nodes={};this.edges=[];this.hash=new Map();this.towns=[];this.sites=[];this.canals=[];
  for(const[id,n]of Object.entries(data.nodes)){let p;
   const real=data.roads?.nodes[id];if(real)p=this.project(...real);else if(n.at){const b=this.nodes[n.at];p=[b.x+n.off[0],b.z+n.off[1]]}else p=this.project(n.lat,n.lon);
   this.nodes[id]={id,x:p[0],z:p[1],name:n.name,bn:n.bn,ends:[]}}
  this.rivers=data.rivers.map(r=>{const q=r.pts.map(p=>this.project(...p));return{...r,pts:spline(q,40)}});
  for(const r of this.rivers){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of r.pts){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}const m=r.w/2+60;r.box=[a-m,b-m,c+m,d+m]}
  for(const t of data.towns){const n=this.nodes[t.node],o=t.at||[0,0];this.towns.push({...t,x:n.x+o[0],z:n.z+o[1]})}
  data.edges.forEach((e,i)=>this.#edge(e,i));
  this.#junctions();
  this.#index();
  this.#sites();
  this.#canals();
  this.#heights();
  this.#features();
 }
 #edge(e,i){
  const A=this.nodes[e.a],B=this.nodes[e.b],c=this.classes[e.cls];
  const real=this.data.roads?.edges[e.a+'-'+e.b];
  let pts=[[A.x,A.z],...(e.via||[]).map(p=>this.project(...p)),[B.x,B.z]];
  if(real){pts=[];for(let k=0;k<real.length;k+=2)pts.push(this.project(real[k],real[k+1]));pts[0]=[A.x,A.z];pts[pts.length-1]=[B.x,B.z]}
  // give long straights a gentle, deterministic wander, as delta roads have
  const amp={exp:.012,hwy:.045,dist:.07,rural:.10,city:0,town:0}[e.cls];
  if(amp&&!real){const q=[pts[0]];for(let k=0;k<pts.length-1;k++){const[ax,az]=pts[k],[bx,bz]=pts[k+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/330));
    for(let j=1;j<=n;j++){const t=j/n,w=j===n?0:(hash2(i*31+k,j,7)-.5)*2*amp*Math.min(L,900)*.5;q.push([lerp(ax,bx,t)-(bz-az)/L*w,lerp(az,bz,t)+(bx-ax)/L*w])}}pts=q}
  const line=resample(spline(pts,8),STEP),n=line.length;
  const E={i,id:e.a+'-'+e.b,a:e.a,b:e.b,cls:e.cls,c,road:e.road,name:e.name,real:!!real,n,x:new Float64Array(n),z:new Float64Array(n),h:new Float32Array(n),tx:new Float32Array(n),tz:new Float32Array(n),bridge:new Uint8Array(n),gap:new Uint8Array(n),bumps:[],holes:[],stops:[],trim:[0,0]};
  E.half=c.median/2+c.n*c.lane+c.shoulder;E.walk=c.sidewalk||0;
  line.forEach((p,k)=>{E.x[k]=p[0];E.z[k]=p[1]});
  E.step=Math.hypot(E.x[1]-E.x[0],E.z[1]-E.z[0]);E.len=E.step*(n-1);
  for(let k=0;k<n;k++){const a=Math.max(0,k-1),b=Math.min(n-1,k+1),dx=E.x[b]-E.x[a],dz=E.z[b]-E.z[a],l=Math.hypot(dx,dz);E.tx[k]=dx/l;E.tz[k]=dz/l}
  this.edges.push(E);A.ends.push({e:E,dir:1});B.ends.push({e:E,dir:-1});
 }
 // position on an edge: s metres from a, lat metres to the right
 at(E,s,lat=0,o={}){const f=clamp(s/E.step,0,E.n-1.0001),k=f|0,t=f-k;let tx=lerp(E.tx[k],E.tx[k+1],t),tz=lerp(E.tz[k],E.tz[k+1],t);const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  o.x=lerp(E.x[k],E.x[k+1],t)-tz*lat;o.z=lerp(E.z[k],E.z[k+1],t)+tx*lat;o.y=lerp(E.h[k],E.h[k+1],t);o.tx=tx;o.tz=tz;o.k=k;return o}
 laneLat(E,dir,lane){const c=E.c;const l=lane>=c.n?c.median/2+c.n*c.lane+c.shoulder*.5-(c.shoulder<1.2?.35:0):c.median/2+c.lane*(lane+.5);return -dir*l}
 #junctions(){
  for(const N of Object.values(this.nodes)){
   const E=N.ends;for(const q of E){const p=this.at(q.e,q.dir>0?14:q.e.len-14);q.ang=Math.atan2(p.z-N.z,p.x-N.x)}
   E.sort((a,b)=>a.ang-b.ang);
   for(let i=0;i<E.length;i++){let r=E.length===2?14:0;for(let j=0;j<E.length;j++)if(j!==i){let d=Math.abs(E[i].ang-E[j].ang);if(d>Math.PI)d=2*Math.PI-d;if(d>2.6)continue;
     const w=E[i].e.half+E[i].e.walk,v=E[j].e.half+E[j].e.walk;r=Math.max(r,(v+w*Math.cos(d))/Math.sin(d))}
    r=clamp(r+(E.length>2?9:6),E.length>2?16:18,75);E[i].trim=r;E[i].e.trim[E[i].dir>0?0:1]=r}
   // outline: each arm's two corners, joined by a rounded kerb
   const C=E.map(q=>{const p=this.at(q.e,q.dir>0?q.trim:q.e.len-q.trim),w=q.e.half,ox=p.tx*q.dir,oz=p.tz*q.dir;return{q,ox,oz,l:[p.x+oz*w,p.z-ox*w],r:[p.x-oz*w,p.z+ox*w]}});
   const poly=[],tag=[];for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];poly.push(a.l,a.r);tag.push(1,0);
    const hit=C.length>1&&meet(a.r,[-a.ox,-a.oz],b.l,[-b.ox,-b.oz]);const mid=hit||[(a.r[0]+b.l[0])/2,(a.r[1]+b.l[1])/2];
    if(C.length>1)for(let k=1;k<8;k++){const t=k/8,u=1-t;poly.push([u*u*a.r[0]+2*u*t*mid[0]+t*t*b.l[0],u*u*a.r[1]+2*u*t*mid[1]+t*t*b.l[1]]);tag.push(0)}}
   N.poly=poly;N.polyMouth=tag;N.R=Math.max(...poly.map(p=>Math.hypot(p[0]-N.x,p[1]-N.z)));
   N.signal=E.length>2&&E.filter(q=>q.e.cls==='city').length>=2;N.town=this.townAt(N.x,N.z);
  }
 }
 #index(){for(const E of this.edges)for(let k=0;k<E.n;k++){const K=key(Math.floor(E.x[k]/CELL),Math.floor(E.z[k]/CELL));let a=this.hash.get(K);if(!a)this.hash.set(K,a=[]);a.push(E.i,k)}}
 // nearest road within roughly one cell (64 m). Returns null when none is close.
 nearest(x,z,only=null){const cx=Math.floor(x/CELL),cz=Math.floor(z/CELL);let best=1e18,be=null,bk=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=this.hash.get(key(cx+i,cz+j));if(!a)continue;for(let q=0;q<a.length;q+=2){const E=this.edges[a[q]];if(only&&E!==only)continue;const k=a[q+1],dx=E.x[k]-x,dz=E.z[k]-z,d=dx*dx+dz*dz;if(d<best){best=d;be=E;bk=k}}}
  if(!be)return null;return this.#proj(be,bk,x,z)}
 #proj(E,k,x,z){let b=null;for(let j=Math.max(0,k-1);j<Math.min(E.n-1,k+1);j++){const r=segDist(x,z,E.x[j],E.z[j],E.x[j+1],E.z[j+1]);if(!b||r.d<b.d)b={d:r.d,k:j,t:r.t}}
  const dx=E.x[b.k+1]-E.x[b.k],dz=E.z[b.k+1]-E.z[b.k],l=Math.hypot(dx,dz);const px=x-E.x[b.k]-dx*b.t,pz=z-E.z[b.k]-dz*b.t;const lat=(px*-dz+pz*dx)/l;
  return{e:E,s:(b.k+b.t)*E.step,lat,d:b.d,h:lerp(E.h[b.k],E.h[b.k+1],b.t),k:b.k,tx:dx/l,tz:dz/l}}
 // every road near a point (one hit per edge)
 near(x,z){const cx=Math.floor(x/CELL),cz=Math.floor(z/CELL),m=new Map();
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=this.hash.get(key(cx+i,cz+j));if(!a)continue;for(let q=0;q<a.length;q+=2){const E=this.edges[a[q]],k=a[q+1],dx=E.x[k]-x,dz=E.z[k]-z,d=dx*dx+dz*dz,o=m.get(E);if(!o||d<o[0])m.set(E,[d,k])}}
  const out=[];for(const[E,[,k]]of m)out.push(this.#proj(E,k,x,z));return out}
 nodeNear(x,z,m=0){for(const N of Object.values(this.nodes)){const dx=N.x-x,dz=N.z-z;if(dx*dx+dz*dz<(N.R+m)**2)return N}return null}
 townAt(x,z){let best=null,b=0;for(const t of this.towns){const v=1-Math.hypot(x-t.x,z-t.z)/t.r;if(v>b){b=v;best=t}}return best}
 townness(x,z){let b=0;for(const t of this.towns){const v=1.25-Math.hypot(x-t.x,z-t.z)/t.r;if(v>b)b=v}return clamp(b*2.2,0,1)}
 inPoly(N,x,z){let c=false;const p=N.poly;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c}return c}
 riverAt(x,z){let best=null;for(const r of this.rivers){const b=r.box;if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;for(let i=0;i<r.pts.length-1;i++){const q=segDist(x,z,r.pts[i][0],r.pts[i][1],r.pts[i+1][0],r.pts[i+1][1]);const e=q.d-r.w/2*(1+.12*Math.sin(x*.006+z*.008));if(!best||e<best.edge)best={edge:e,r}}}return best}
 // depots: rectangular yards beside a road, usable from both directions
 #sites(){
  const place=(E,s0,s1,side,len,depth,o)=>{let bs=null,bd=1e9;for(let s=Math.max(s0,E.trim[0]+len*.6);s<=Math.min(s1,E.len-E.trim[1]-len*.6);s+=12){const p=this.at(E,s),a=this.at(E,s-len/2),b=this.at(E,s+len/2);
     const dev=Math.abs((a.x-p.x)*-p.tz+(a.z-p.z)*p.tx)+Math.abs((b.x-p.x)*-p.tz+(b.z-p.z)*p.tx);
     const cx=p.x-p.tz*side*(E.half+depth/2),cz=p.z+p.tx*side*(E.half+depth/2),rv=this.riverAt(cx,cz);if(rv&&rv.edge<depth+rv.r.clear*34)continue;
     let bad=false;for(const q of this.near(cx,cz))if(q.e!==E&&q.d<q.e.half+depth*.8)bad=true;for(const S of this.sites)if(Math.hypot(S.cx-cx,S.cz-cz)<len/2+S.len/2+18)bad=true;if(bad)continue;
     if(dev<bd-.4){bd=dev;bs=s}}
    if(bs===null)return null;const p=this.at(E,bs),off=E.half+depth/2-.6;const S={id:o.id,...o,e:E,s:bs,side,len,depth,tx:p.tx,tz:p.tz,cx:p.x-p.tz*side*off,cz:p.z+p.tx*side*off};
    // parking bay: centre line of the yard
    S.bay={x:S.cx,z:S.cz,hl:10,hw:4.2};this.sites.push(S);
    for(let k=Math.max(0,Math.floor((bs-len*.55)/E.step));k<=Math.min(E.n-1,Math.ceil((bs+len*.55)/E.step));k++)E.gap[k]=1;return S};
  const arms=n=>n.ends.map(q=>q.e);
  for(const t of this.towns){const N=this.nodes[t.node];let es=t.edges?t.edges.map(([a,b])=>this.edge(a,b)):arms(N).slice().sort((a,b)=>rank(a)-rank(b));
   const tryAll=(list,o,len,dep,skip=0)=>{for(const E of list)for(const side of[1,-1]){const fromA=E.a===t.node||this.nodes[E.a].x===N.x&&this.nodes[E.a].z===N.z,r=Math.min(E.len*.9,420);const S=place(E,fromA?40+skip:E.len-r,fromA?r:E.len-40-skip,side,len,dep,o);if(S)return S}return null};
   t.terminal=tryAll(es,{id:t.id+'-T',kind:'terminal',town:t.id,name:t.name+' Bus Terminal',bn:t.bn+' বাস টার্মিনাল'},t.kind==='metro'?92:64,t.kind==='metro'?40:30);
   const ce=t.cargo?[this.edge(...t.cargo)]:es.slice().reverse();
   t.cargoSite=tryAll(ce,{id:t.id+'-C',kind:'cargo',town:t.id,name:t.name+' Truck Depot',bn:t.bn+' ট্রাক ডিপো'},60,32);
  }
  function rank(E){return{city:0,hwy:1,exp:2,dist:3,town:4,rural:5}[E.cls]}
  // fuel stations: roughly every 2.5 km of main road
  let f=0;for(const E of this.edges){if(!['exp','hwy','dist'].includes(E.cls)||E.len<900)continue;const n=Math.max(1,Math.round(E.len/2600));for(let i=0;i<n;i++){const c=E.len*(i+.5)/n;const S=place(E,c-300,c+300,(f&1)?1:-1,58,28,{id:'F'+f,kind:'fuel',name:'Filling Station '+(f+1),bn:'ফিলিং স্টেশন'});if(S)f++}}
  const D=this.edge('D3','D4');if(D)place(D,60,D.len-60,1,56,28,{id:'F'+f++,kind:'fuel',name:'Filling Station '+f,bn:'ফিলিং স্টেশন'});
  this.siteById=Object.fromEntries(this.sites.map(s=>[s.id,s]));
 }
 edge(a,b){return this.edges.find(e=>e.a===a&&e.b===b||e.a===b&&e.b===a)}
 siteLocal(S,x,z){const dx=x-S.cx,dz=z-S.cz;return[dx*S.tx+dz*S.tz,-dx*S.tz+dz*S.tx]}
 siteNear(x,z,m=0){for(const S of this.sites){const dx=x-S.cx,dz=z-S.cz;if(dx*dx+dz*dz>14400)continue;const[u,v]=this.siteLocal(S,x,z);if(Math.abs(u)<S.len/2+m&&Math.abs(v)<S.depth/2+m)return S}return null}
 // small canals crossing under rural roads
 #canals(){for(const E of this.edges){if(['city','town'].includes(E.cls))continue;for(let s=420+hash2(E.i,1)*400;s<E.len-300;s+=800+hash2(E.i,s|0)*900){const p=this.at(E,s);const rv=this.riverAt(p.x,p.z);if(rv&&rv.edge<420||this.townness(p.x,p.z)>0||this.siteNear(p.x,p.z,70))continue;
   const arm=d=>{let L=0;for(let q=20;q<380;q+=16){const x=p.x-p.tz*q*d,z=p.z+p.tx*q*d;if(this.near(x,z).some(r=>r.e!==E&&r.d<r.e.half+42)||q>40&&this.near(x,z).some(r=>r.e===E&&r.d<30)||this.townness(x,z)>0||this.siteNear(x,z,40))break;L=q}return L};
   const a=arm(1),b=arm(-1);if(a<60||b<60)continue;const pts=[];for(let q=-b;q<=a;q+=16){const w=(noise2(q*.02,E.i*9+s*.01)-.5)*Math.min(30,Math.abs(q)*.25);pts.push([p.x-p.tz*q+p.tx*w,p.z+p.tx*q+p.tz*w])}
   const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);this.canals.push({pts,w:11,e:E,s,box:[Math.min(...xs)-26,Math.min(...zs)-26,Math.max(...xs)+26,Math.max(...zs)+26]})}}
  this.canalHash=new Map();this.canals.forEach(c=>{for(let i=Math.floor(c.box[0]/256);i<=Math.floor(c.box[2]/256);i++)for(let j=Math.floor(c.box[1]/256);j<=Math.floor(c.box[3]/256);j++){const K=key(i,j);(this.canalHash.get(K)||this.canalHash.set(K,[]).get(K)).push(c)}})}
 canalEdge(x,z){const a=this.canalHash.get(key(Math.floor(x/256),Math.floor(z/256)));if(!a)return 1e9;let b=1e9;for(const c of a){if(x<c.box[0]||x>c.box[2]||z<c.box[1]||z>c.box[3])continue;for(let i=0;i<c.pts.length-1;i++){const q=segDist(x,z,c.pts[i][0],c.pts[i][1],c.pts[i+1][0],c.pts[i+1][1]);b=Math.min(b,q.d-c.w/2)}}return b}
 #heights(){for(const E of this.edges){E.crossings=[];
   const want=new Float32Array(E.n);const deck=(c,flat,h,name,bn)=>{E.crossings.push({s:c,flat,h,name,bn});for(let k=0;k<E.n;k++){const d=Math.max(0,Math.abs(k*E.step-c)-flat);const g=.031;const L=h/g;const t=clamp(1-d/L,0,1);want[k]=Math.max(want[k],h*(t<.5?2*t*t:1-2*(1-t)*(1-t))*1)}};
   // rivers: find runs of samples over water
   let run=null;for(let k=0;k<E.n;k++){const r=this.riverAt(E.x[k],E.z[k]);const over=r&&r.edge<14;if(over){run=run||{a:k,r:r.r};run.b=k}if((!over||k===E.n-1)&&run){const c=(run.a+run.b)/2*E.step,f=(run.b-run.a)/2*E.step;deck(c,f,run.r.clear,run.r.name+(run.r.name==='Padma'?' Bridge':' Bridge'),run.r.bn+' সেতু');run=null}}
   for(const c of this.canals)if(c.e===E)deck(c.s,9,1.3,'Culvert','');
   const L0=E.trim[0]+4,L1=E.len-E.trim[1]-4;for(let k=0;k<E.n;k++){const s=k*E.step;const m=Math.min(smooth(L0,L0+90,s),1-smooth(L1-90,L1,s));E.h[k]=want[k]*m}
   for(const c of E.crossings)for(let k=0;k<E.n;k++){const d=Math.abs(k*E.step-c.s);if(d<c.flat+(c.h>2?c.h*7:1))E.bridge[k]=c.h>2?2:Math.max(1,E.bridge[k])}
  }}
 #features(){ // speed breakers at town entries, potholes on worn roads, toll plaza
  for(const E of this.edges){let inT=false;for(let k=0;k<E.n;k++){const s=k*E.step,t=!!this.townAt(E.x[k],E.z[k]);if(k&&t!==inT&&['hwy','dist','rural'].includes(E.cls)&&s>E.trim[0]+30&&s<E.len-E.trim[1]-30&&!E.bridge[k])E.bumps.push(s);inT=t}
   // bus stops in towns, one for each direction; busy small streets also get a speed breaker
   if(E.cls!=='exp'&&E.cls!=='rural')for(const dir of[1,-1])for(let s=E.trim[0]+(dir>0?95:135);s<E.len-E.trim[1]-60;s+=430){const k=clamp(Math.round(s/E.step),0,E.n-1);if(this.townAt(E.x[k],E.z[k])&&!E.bridge[k]&&!E.gap[k]&&!this.siteNear(E.x[k],E.z[k],26)&&!E.bumps.some(b=>Math.abs(b-s)<16))E.stops.push({s,dir,id:E.i*100+E.stops.length})}
   if(E.cls==='town'||E.cls==='rural')for(let s=E.trim[0]+230;s<E.len-E.trim[1]-120;s+=460){const k=clamp(Math.round(s/E.step),0,E.n-1),t=this.townAt(E.x[k],E.z[k]);if(t&&!E.bridge[k]&&!E.gap[k]&&!E.bumps.some(b=>Math.abs(b-s)<120)&&!E.stops.some(b=>Math.abs(b.s-s)<16))E.bumps.push(s)}
   E.bumps.sort((a,b)=>a-b);
   const dens=E.c.surface>.5?E.c.surface*.011:E.cls==='hwy'?.002:0;for(let s=E.trim[0]+20;s<E.len-E.trim[1]-20;s+=9){if(hash2(E.i*7+3,s|0,11)<dens*9&&!E.bridge[(s/E.step)|0])E.holes.push({s,lat:(hash2(E.i,s|0,12)-.5)*2*(E.half-1.2),r:.45+hash2(E.i,s|0,13)*.7})}}
  const P=this.edge('MAW','JAJ');if(P)this.toll={e:P,s:P.trim[0]+44,name:'Padma Bridge toll plaza'};
 }
 pondAt(x,z){const C=150,i=Math.floor(x/C),j=Math.floor(z/C);if(hash2(i,j,21)>.42)return 0;const cx=(i+.3+hash2(i,j,22)*.4)*C,cz=(j+.3+hash2(i,j,23)*.4)*C,a=14+hash2(i,j,24)*22,b=12+hash2(i,j,25)*16;const q=Math.hypot((x-cx)/a,(z-cz)/b);if(q>1.5)return 0;
  const K=i*4099+j;this._pc=this._pc||new Map();let ok=this._pc.get(K);if(ok===undefined){ok=!this.townAt(cx,cz)||hash2(i,j,26)<.25;const n=this.nearest(cx,cz);if(n&&n.d<n.e.half+Math.max(a,b)+16)ok=false;if(this.siteNear(cx,cz,60)||this.nodeNear(cx,cz,40))ok=false;this._pc.set(K,ok)}
  return ok?1-smooth(.72,1.25,q):0}
 villageness(x,z){return smooth(.53,.62,noise2(x*.0042,z*.0042,5)*.7+noise2(x*.011,z*.011,6)*.3)}
 terrain(x,z){let h=FIELD+(noise2(x*.02,z*.02,3)-.5)*.35;h=lerp(h,-.75,this.villageness(x,z)*.8);h=lerp(h,-.14,this.townness(x,z));
  const S=this.siteNear(x,z,24);if(S){const[u,v]=this.siteLocal(S,x,z);const d=Math.max(Math.abs(u)-S.len/2,Math.abs(v)-S.depth/2);h=lerp(-.16,h,smooth(9,22,d))}
  const p=this.pondAt(x,z);if(p&&!S)h=lerp(h,-4.4,p);
  const c=this.canalEdge(x,z);if(c<14)h=lerp(-4.6,h,smooth(-4,9,c));
  const r=this.riverAt(x,z);if(r&&r.edge<34)h=lerp(-8,h,smooth(-14,26,r.edge));return h}
 // height of drivable ground, with the surface it belongs to
 ground(x,z,o={}){let h=-99,surf='grass',edge=null;for(const q of this.near(x,z)){const E=q.e;if(q.s<E.trim[0]-2||q.s>E.len-E.trim[1]+2)continue;const w=E.half,a=Math.abs(q.lat);
    if(a<=w){if(q.h>h){h=q.h;surf='road';edge=q}}else if(E.walk&&a<=w+E.walk){const y=q.h+.14;if(y>h){h=y;surf='walk';edge=edge||q}}else{const y=q.h-(a-w-E.walk)/1.6;if(y>h){h=y;surf='grass'}}}
  const N=this.nodeNear(x,z,8);if(N&&this.inPoly(N,x,z)&&h<0){h=0;surf='road'}else if(N&&h<-.3){const d=Math.hypot(x-N.x,z-N.z);h=Math.max(h,-Math.max(0,d-N.R*.6)/3)}
  if(h<.02){const S=this.siteNear(x,z);if(S){h=Math.max(h,0);surf='yard'}}
  const t=this.terrain(x,z);if(t>h){h=t;surf=t<WATER?'water':'grass'}
  o.h=h;o.surf=surf;o.q=edge;return o}
 limitAt(q,truck){const E=q.e;let v=truck?E.c.truck:E.c.limit;const t=this.townAt(E.x[q.k],E.z[q.k]);if(t&&E.cls!=='exp')v=Math.min(v,truck?30:40);if(this.toll&&E===this.toll.e&&Math.abs(q.s-this.toll.s)<60)v=20;return v}
}
function meet(p,d,q,e){const c=d[0]*e[1]-d[1]*e[0];if(Math.abs(c)<.15)return null;const t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/c,u=((q[0]-p[0])*d[1]-(q[1]-p[1])*d[0])/c;if(t<0||t>70||u<0||u>70)return null;return[p[0]+d[0]*t,p[1]+d[1]*t]}
export function spline(p,step){ // centripetal Catmull-Rom through the points
 if(p.length<3){const[a,b]=p,L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/step));return Array.from({length:n+1},(_,i)=>[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)])}
 const q=[[2*p[0][0]-p[1][0],2*p[0][1]-p[1][1]],...p,[2*p.at(-1)[0]-p.at(-2)[0],2*p.at(-1)[1]-p.at(-2)[1]]],o=[];
 for(let i=1;i<q.length-2;i++){const[A,B,C,D]=[q[i-1],q[i],q[i+1],q[i+2]];const k=(a,b)=>Math.pow(Math.hypot(b[0]-a[0],b[1]-a[1]),.5)||1e-3;const t0=0,t1=k(A,B),t2=t1+k(B,C),t3=t2+k(C,D);const n=Math.max(2,Math.ceil(Math.hypot(C[0]-B[0],C[1]-B[1])/step));
  for(let j=0;j<n;j++){const t=lerp(t1,t2,j/n);const m=(u,v,a,b)=>[(b-t)/(b-a)*u[0]+(t-a)/(b-a)*v[0],(b-t)/(b-a)*u[1]+(t-a)/(b-a)*v[1]];const a1=m(A,B,t0,t1),a2=m(B,C,t1,t2),a3=m(C,D,t2,t3),b1=m(a1,a2,t0,t2),b2=m(a2,a3,t1,t3);o.push(m(b1,b2,t1,t2))}}
 o.push(p.at(-1));return o}
export function resample(p,step){let L=0;const c=[0];for(let i=1;i<p.length;i++)c.push(L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const n=Math.max(2,Math.round(L/step)),o=[];let j=0;for(let i=0;i<=n;i++){const s=L*i/n;while(j<p.length-2&&c[j+1]<s)j++;const t=(s-c[j])/(c[j+1]-c[j]||1);o.push([lerp(p[j][0],p[j+1][0],t),lerp(p[j][1],p[j+1][1],t)])}return o}
// physical barriers along an edge at sample k
Network.prototype.rails=function(E,k){if(E.bridge[k]===2||E.bridge[k]===1)return true;if(E.cls!=='exp')return false;for(let j=k-3;j<=k+3;j++)if(E.gap[j])return false;return true};
Network.prototype.medianAt=function(E,k){const s=k*E.step;return E.c.median>0&&!E.gap[k]&&s>E.trim[0]+3&&s<E.len-E.trim[1]-3};
