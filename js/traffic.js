// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Lane-following traffic on the road graph, plus roadside pedestrians. No rendering code.
import {clamp,lerp,approach,smooth,angDiff,rng,segDist} from './util.js';
// v: cruise share of the limit, slow: uses the shoulder, w: spawn weight by road class
export const TYPES={
 car:{len:4.3,wid:1.75,high:1.5,m:1300,v:1,a:2.2,w:{exp:5,hwy:2.4,dist:1.2,rural:.4,city:5,town:1.6}},
 micro:{len:4.7,wid:1.75,high:1.95,m:1900,v:.97,a:1.9,w:{exp:3.5,hwy:2,dist:1,rural:.4,city:2.4,town:1}},
 bus:{len:10.5,wid:2.45,high:3.3,m:11000,v:.95,a:1.1,w:{exp:3,hwy:2.4,dist:.6,rural:0,city:2,town:.4}},
 local:{len:8,wid:2.3,high:2.9,m:7000,v:.8,a:1.2,w:{exp:.8,hwy:1.4,dist:1.2,rural:.2,city:3,town:.8}},
 truck:{len:8.6,wid:2.4,high:3,m:13000,v:.66,a:.8,w:{exp:3,hwy:2.8,dist:1.4,rural:.4,city:.7,town:.6}},
 pickup:{len:4.6,wid:1.7,high:2,m:2200,v:.85,a:1.5,w:{exp:1.4,hwy:1.6,dist:1.2,rural:.7,city:1,town:1.2}},
 cng:{len:2.7,wid:1.3,high:1.7,m:500,v:.62,a:1.3,slow:1,w:{exp:0,hwy:1.5,dist:2,rural:1.2,city:4,town:3}},
 easybike:{len:2.8,wid:1.15,high:1.75,m:450,v:.42,a:.9,slow:1,w:{exp:0,hwy:1.2,dist:2.4,rural:1.1,city:.6,town:3}},
 rickshaw:{len:2.5,wid:1.1,high:1.8,m:260,v:.24,a:.6,slow:1,w:{exp:0,hwy:.5,dist:1.2,rural:.7,city:3.4,town:3.6}},
 van:{len:2.7,wid:1.15,high:1.2,m:300,v:.24,a:.6,slow:1,w:{exp:0,hwy:.6,dist:1.2,rural:.7,city:.6,town:1.3}},
 moto:{len:2,wid:.75,high:1.6,m:230,v:.9,a:2.6,slow:1,w:{exp:1,hwy:2.2,dist:2.4,rural:2.4,city:2.6,town:2.4}},
 cycle:{len:1.8,wid:.6,high:1.6,m:95,v:.26,a:.6,slow:1,w:{exp:0,hwy:.6,dist:1.3,rural:.9,city:.7,town:1.2}}};
const COLORS=[0xe8e8e6,0xd9dadc,0x2a2d33,0x8c1f1f,0x24477a,0xb8bcc0,0x5d6166,0xc9a227,0x1f6b4a,0xa8432b];
export class Traffic{
 constructor(world,opt={}){this.w=world;this.max=opt.max??50;this.R=opt.radius??420;this.cars=[];this.peds=[];this.maxPeds=opt.peds??30;this.rand=rng(opt.seed??7);this.t=0;this.stats={stops:0,horns:0,spawned:0,hits:0,stuck:0,passes:0};this.id=0;this.lanes=new Map();this.stops=new Map();
  for(const N of Object.values(world.nodes))if(N.signal)N.ph={i:0,t:0,g:true}}
 clear(){this.cars.length=0;this.peds.length=0;for(const N of Object.values(this.w.nodes))N.occ=null}
 // signals: one approach is green at a time
 light(N,E){if(!N.ph)return'none';const i=N.ends.findIndex(q=>q.e===E);return i!==N.ph.i?'red':N.ph.g?'green':'amber'}
 #signals(dt,pl){for(const N of Object.values(this.w.nodes)){if(!N.ph)continue;N.ph.t+=dt;if(N.ph.g&&N.ph.t>11){N.ph.g=false;N.ph.t=0}else if(!N.ph.g&&N.ph.t>3){N.ph.g=true;N.ph.t=0;
   // green goes to the next approach where somebody is waiting
   const n=N.ends.length,busy=q=>{const at=(s,E)=>E===q.e&&(q.dir>0?s:E.len-s)<q.e.trim[q.dir>0?0:1]+60;return this.cars.some(c=>c.mode==='road'&&c.dir===-q.dir&&at(c.s,c.e))||pl?.q&&at(pl.q.s,pl.q.e)};let k=1;while(k<n&&!busy(N.ends[(N.ph.i+k)%n]))k++;N.ph.i=(N.ph.i+(k<n?k:1))%n}}}
 #pick(cls){let s=0;for(const k in TYPES)s+=TYPES[k].w[cls];let r=this.rand()*s;for(const k in TYPES){r-=TYPES[k].w[cls];if(r<=0)return k}return'car'}
 spawn(px,pz,first){ // choose a road sample inside the ring around the player
  const a=this.rand()*Math.PI*2,r=first?30+this.rand()*this.R*.9:this.R*(.62+this.rand()*.34),x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r;const q=this.w.nearest(x,z);if(!q)return false;const E=q.e,s=q.s;
  if(s<E.trim[0]+14||s>E.len-E.trim[1]-14)return false;const p=this.w.at(E,s),d=Math.hypot(p.x-px,p.z-pz);if(d>this.R*1.02||d<(first?26:this.R*.5))return false;
  // main roads get more traffic
  if(this.rand()>({exp:.9,hwy:.8,dist:.5,rural:.3,city:1,town:.7}[E.cls]))return false;
  const type=this.#pick(E.cls),T=TYPES[type],dir=this.rand()<.5?1:-1;let lane=T.slow&&E.c.shoulder>=.6&&E.cls!=='exp'?E.c.n:T.slow?E.c.n-1:Math.floor(this.rand()*E.c.n);if(['truck','local'].includes(type))lane=E.c.n-1;
  for(const c of this.cars)if(c.e===E&&c.dir===dir&&c.lane===lane&&Math.abs(c.s-s)<c.T.len/2+T.len/2+9)return false;
  const c={id:++this.id,type,T,e:E,dir,lane,s,v:0,lat:this.w.laneLat(E,dir,lane),color:COLORS[this.rand()*COLORS.length|0],k:.88+this.rand()*.2,brake:0,ind:0,wait:0,mode:'road',hitT:0,vx:0,vz:0,om:0,x:0,y:0,z:0,yaw:0,pitch:0,seed:this.rand()};
  c.v=this.#want(c)*.8;this.#pose(c);this.cars.push(c);this.stats.spawned++;return true}
 #want(c){const E=c.e,k=clamp(c.s/E.step,0,E.n-1)|0;let v=E.c.limit*c.T.v*c.k;if(E.cls!=='exp'&&!E._t){E._t=new Uint8Array(E.n);for(let i=0;i<E.n;i++)E._t[i]=this.w.townAt(E.x[i],E.z[i])?1:0}if(E.cls!=='exp'&&E._t[k])v=Math.min(v,38*c.k);if(this.wet)v*=.86;
  // ease off before bends
  const a=clamp(k+c.dir*4,0,E.n-1),b=clamp(k+c.dir*10,0,E.n-1);const bend=Math.abs(E.tx[a]*E.tz[b]-E.tz[a]*E.tx[b])/(6*E.step);if(bend>1e-4)v=Math.min(v,Math.sqrt(1.9/bend)*3.6);
  // slow for speed breakers
  for(const b of E.bumps){const d=(b-c.s)*c.dir;if(d>-3&&d<60)v=Math.min(v,Math.sqrt((c.T.m>5000?18:26)**2+Math.max(0,d-3)*46))}
  const tl=this.w.toll;if(tl&&E===tl.e&&Math.abs(c.s-tl.s)<45)v=Math.min(v,20);return v/3.6}
 #pose(c){const o=this._o||(this._o={});if(c.mode==='road'){const p=this.w.at(c.e,c.s,c.lat,o);const f=this.w.at(c.e,c.s+c.dir*2,0,this._p||(this._p={}));c.x=p.x;c.z=p.z;c.y=p.y;c.pitch=Math.atan2((f.y-p.y),2);const sl=Math.atan2(c.latV||0,Math.max(c.v,2));c.yaw=Math.atan2(p.tx*c.dir,-p.tz*c.dir)+sl*c.dir;if(c.e.walk===0&&Math.abs(c.lat)>c.e.half)c.y-=.02}
  else if(c.mode==='turn'){const t=clamp(c.u/c.L,0,1),u=1-t,[A,B,C,D]=c.bz;const X=(a,b,cc,d)=>u*u*u*a+3*u*u*t*b+3*u*t*t*cc+t*t*t*d,Y=(a,b,cc,d)=>3*u*u*(b-a)+6*u*t*(cc-b)+3*t*t*(d-cc);c.x=X(A[0],B[0],C[0],D[0]);c.z=X(A[1],B[1],C[1],D[1]);const dx=Y(A[0],B[0],C[0],D[0]),dz=Y(A[1],B[1],C[1],D[1]);c.yaw=Math.atan2(dx,-dz);c.y=0;c.pitch=0}}
 #node(c){return this.w.nodes[c.dir>0?c.e.b:c.e.a]}
 #left(c){return c.dir>0?c.e.len-c.e.trim[1]-c.s:c.s-c.e.trim[0]}
 #plan(c){c.pz=null;const N=this.#node(c);let o=N.ends.filter(q=>q.e!==c.e&&c.T.w[q.e.cls]>0);
  // rickshaws, vans and cycles may not go on to the expressway: where nothing else is left they turn back
  if(!o.length)o=N.ends.filter(q=>q.e===c.e&&q.dir===-c.dir);let s=0;const wt=q=>({exp:3,hwy:3,dist:1.2,rural:.6,city:2,town:1}[q.e.cls]);for(const q of o)s+=wt(q);let r=this.rand()*s;for(const q of o){r-=wt(q);if(r<=0){c.next=q;break}}c.next=c.next||o[0];
  const n=c.next.e,T=c.T;c.nlane=T.slow?(n.c.shoulder>=.6&&n.cls!=='exp'?n.c.n:n.c.n-1):Math.min(c.lane>=c.e.c.n?n.c.n-1:c.lane,n.c.n-1);
  const h1=Math.atan2(N.x-this.w.at(c.e,c.dir>0?c.e.len-40:40).x,-(N.z-this._at(c.e,c.dir>0?c.e.len-40:40).z)),p=this._at(n,c.next.dir>0?40:n.len-40);const d=angDiff(Math.atan2(p.x-N.x,-(p.z-N.z)),h1);c.turn=N.ends.length>2?(d>.5?1:d<-.5?-1:0):0}
 _at(E,s){return this.w.at(E,s,0,{})}
 // the curve this vehicle will follow through the junction
 #curve(c){const q=c.next,A=this.w.at(c.e,c.dir>0?c.e.len-c.e.trim[1]:c.e.trim[0],c.lat,{}),n=q.e,s2=q.dir>0?n.trim[0]:n.len-n.trim[1],lat2=this.w.laneLat(n,q.dir,c.nlane),D=this.w.at(n,s2,lat2,{});const d=Math.max(Math.hypot(D.x-A.x,D.z-A.z)*.42,n===c.e?6:0);
  return{bz:[[A.x,A.z],[A.x+A.tx*c.dir*d,A.z+A.tz*c.dir*d],[D.x-D.tx*q.dir*d,D.z-D.tz*q.dir*d],[D.x,D.z]],A,lat2}}
 // do two curves come close enough for the vehicles to touch? Only the part the other vehicle has still to drive counts.
 #cross(c,o){const P=(z,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,d=3*u*t*t,e=t*t*t;return[a*z[0][0]+b*z[1][0]+d*z[2][0]+e*z[3][0],a*z[0][1]+b*z[1][1]+d*z[2][1]+e*z[3][1]]};const z=c.pz,w=((c.T.wid+o.T.wid)/2+.9)**2,t0=clamp((o.u-o.T.len*.6)/o.L,0,1);const A=[];for(let i=0;i<=10;i++)A.push(P(z,i/10));
  for(let j=0;j<=10;j++){const q=P(o.bz,t0+(1-t0)*j/10);for(let i=0;i<10;i++)if(segDist(q[0],q[1],A[i][0],A[i][1],A[i+1][0],A[i+1][1]).d**2<w)return true}return false}
 #enter(c,N){const q=c.next,{bz,A,lat2}=this.#curve(c);c.bz=bz;c.pz=null;let L=0,px=A.x,pz=A.z;for(let i=1;i<=12;i++){const t=i/12,u=1-t,f=k=>u*u*u*c.bz[0][k]+3*u*u*t*c.bz[1][k]+3*u*t*t*c.bz[2][k]+t*t*t*c.bz[3][k];L+=Math.hypot(f(0)-px,f(1)-pz);px=f(0);pz=f(1)}
  c.L=Math.max(L,1);c.u=0;c.mode='turn';c.node=N;c.from=c.e;c.lat2=lat2;c.latV=0}
 // may this vehicle enter the junction now?
 #clearTo(c,N,pl){if(N.ends.length===2){return !this.cars.some(o=>o.mode==='turn'&&o.node===N&&o.from===c.e&&o.lane!==c.lane&&o.nlane===c.nlane)}c.full=false;
  // at signals only the kerb lane may turn left on red, giving way to everyone else
  if(N.ph&&this.light(N,c.e)!=='green'&&!(c.turn<0&&c.lane>=c.e.c.n-1))return false;
  const n=c.next;let ahead=0;
  for(const o of this.cars){if(o===c)continue;
   if(o.mode==='turn'&&o.node===N){if(o.from!==c.e){c.pz=c.pz||this.#curve(c).bz;if(this.#cross(c,o))return false;continue}
     const same=o.next.e===n.e&&o.nlane===c.nlane;if(same)ahead+=o.T.len+3;
     if(o.lane===c.lane?o.u<(o.T.len+c.T.len)/2+1:same||(c.pz=c.pz||this.#curve(c).bz,this.#cross(c,o)))return false}
   else if(o.mode==='road'&&(o.e===n.e&&o.dir===n.dir)){const d=o.dir>0?o.s-o.e.trim[0]:o.e.len-o.e.trim[1]-o.s;
     if(d<o.T.len/2+.5&&o.from&&o.from!==c.e)return false;
     // leave room to clear the junction on the far side
     if(o.lane===c.nlane&&d<o.T.len/2+c.T.len+3+ahead+(o.v<2?0:-6)){c.full=true;return false}}
   else if(o.mode==='road'&&o.from&&o.from!==c.e&&N.ends.some(q=>q.e===o.e&&q.dir===o.dir)){const d=o.dir>0?o.s-o.e.trim[0]:o.e.len-o.e.trim[1]-o.s;if(d<o.T.len/2+.5)return false}
   else if(o.mode==='hit'&&Math.hypot(o.x-N.x,o.z-N.z)<N.R&&c.wait<20)return false}
  // nobody waits for ever: someone who has stood at the line much longer goes first, if the paths cross and their exit is free or is this one's exit too
  if(!N.ph)for(const o of this.cars)if(o!==c&&o.mode==='road'&&o.wait>12&&o.wait>c.wait+6&&o.next&&(!o.full||o.wait>25&&o.next.e===n.e&&o.nlane===c.nlane)&&o.e!==c.e&&this.#node(o)===N&&this.#left(o)<o.T.len/2+4){c.pz=c.pz||this.#curve(c).bz;o.pz=o.pz||this.#curve(o).bz;o.bz=o.pz;o.L=o.L||30;o.u=0;if(this.#cross(c,o))return false}
  if(pl&&Math.hypot(pl.x-N.x,pl.z-N.z)<N.R+4&&c.wait<14)return false;
  if(!N.ph&&c.wait<8){ // give way to the bigger road
   const rk={exp:4,hwy:3,city:3,dist:2,town:1,rural:0};for(const o of this.cars)if(o.mode==='road'&&o.e!==c.e&&this.#node(o)===N&&rk[o.e.cls]>rk[c.e.cls]&&this.#left(o)<30&&o.v>2)return false}
  return true}
 step(dt,pl){this.t+=dt;this.#signals(dt,pl);const cars=this.cars;
  for(let i=cars.length-1;i>=0;i--){const c=cars[i],d=pl?Math.hypot(c.x-pl.x,c.z-pl.z):0;if(d>this.R*1.15||(c.wait>45&&d>90)||(c.mode==='hit'&&(c.hitT>25&&d>60||c.hitT>45&&d>30))){if(c.wait>45)this.stats.stuck++;cars.splice(i,1)}}
  if(pl&&cars.length<this.max)for(let i=0;i<4&&cars.length<this.max;i++)this.spawn(pl.x,pl.z,false);
  // sort vehicles per lane
  this.lanes.clear();const add=(k,o)=>{const a=this.lanes.get(k);a?a.push(o):this.lanes.set(k,[o])};
  for(const c of cars)if(c.mode==='road'&&!c.off){add(c.e.i*32+(c.dir>0?16:0)+c.lane,c);if(c.pass)add(c.e.i*32+(c.dir>0?0:16)+0,{ghost:1,s:c.s,v:-c.v,T:c.T,c})}
  const P=pl?.q&&pl.q.d<pl.q.e.half+2+(pl.spec?.len||10)*.5*Math.abs(Math.sin(pl.yaw-Math.atan2(pl.q.tx,-pl.q.tz)))?pl.q:null;const pyaw=P?Math.atan2(P.tx,-P.tz):0,pv=P?pl.vx*Math.cos(pl.yaw-pyaw):0,plen0=pl?.spec?.len||10,pwid=pl?.spec?.wid||2.5,ps=P?Math.abs(Math.sin(pl.yaw-pyaw)):0,pc=P?Math.abs(Math.cos(pl.yaw-pyaw)):1;
  // footprint of the player's vehicle along and across the road, and where it is heading in the next second and a half
  const plen=plen0*pc+pwid*ps,phalf=(plen0*ps+pwid*pc)/2,plv=P?pl.vx*Math.sin(pl.yaw-pyaw):0,plo=P?Math.min(P.lat,P.lat+plv*1.5)-phalf:0,phi=P?Math.max(P.lat,P.lat+plv*1.5)+phalf:0;
  for(const c of cars){
   if(c.mode==='hit'){c.hitT+=dt;const f=Math.exp(-dt*1.8);c.vx*=f;c.vz*=f;c.om*=f;c.x+=c.vx*dt;c.z+=c.vz*dt;c.yaw+=c.om*dt;const g=this.w.ground(c.x,c.z,this._g||(this._g={}));c.y=approach(c.y,Math.max(g.h,-2.4),dt*4);c.brake=1;
    if(c.hitT>7&&Math.hypot(c.vx,c.vz)<.3){const q=this.w.nearest(c.x,c.z);if(q&&q.e===c.e&&q.d<q.e.half+3&&q.s>q.e.trim[0]+5&&q.s<q.e.len-q.e.trim[1]-5&&!cars.some(o=>o!==c&&Math.hypot(o.x-c.x,o.z-c.z)<8)&&(!pl||Math.hypot(pl.x-c.x,pl.z-c.z)>11)){c.mode='road';c.s=q.s;c.lat=q.lat;c.v=0;c.wait=0}}continue}
   if(c.mode==='turn'){let v=N2(c.L)*(c.turn?.72:1);v=Math.min(v,c.T.v*9+2);let gap=1e9,lv=0;for(const o of cars){if(o===c||o.mode==='hit'&&o.hitT>6)continue;const dx=o.x-c.x,dz=o.z-c.z,d=dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw),l=Math.abs(dx*Math.cos(c.yaw)+dz*Math.sin(c.yaw));if(d>0&&d<16&&l<(c.T.wid+o.T.wid)/2+.2&&Math.abs(angDiff(o.yaw,c.yaw))<1.1&&!(o.mode==='turn'&&o.id>c.id&&dx*Math.sin(o.yaw)-dz*Math.cos(o.yaw)<0)){const g=d-(c.T.len+o.T.len)/2;if(g<gap){gap=g;lv=o.v}}}
    if(pl){const dx=pl.x-c.x,dz=pl.z-c.z,d=dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw),l=Math.abs(dx*Math.cos(c.yaw)+dz*Math.sin(c.yaw));if(d>0&&d<18&&l<c.T.wid/2+3){gap=Math.min(gap,d-c.T.len/2-plen*.45);lv=0}}
    // queue behind whoever is ahead for the same exit lane
    for(const o of cars){if(o===c)continue;let g=1e9;if(o.mode==='road'&&o.e===c.next.e&&o.dir===c.next.dir&&o.lane===c.nlane)g=c.L-c.u+(o.dir>0?o.s-o.e.trim[0]:o.e.len-o.e.trim[1]-o.s);else if(o.mode==='turn'&&o.node===c.node&&o.next.e===c.next.e&&o.nlane===c.nlane&&(o.L-o.u<c.L-c.u))g=(c.L-c.u)-(o.L-o.u);if(g<60){g-=(o.T.len+c.T.len)/2;if(g<gap){gap=g;lv=o.v}}}
    this.#idm(c,v,gap,lv,dt);c.u+=c.v*dt;if(c.v<.2)c.wait+=dt;else c.wait=0;if(c.u>=c.L){const q=c.next;c.mode='road';c.e=q.e;c.dir=q.dir;c.lane=c.nlane;c.lat=c.lat2;c.s=q.dir>0?q.e.trim[0]+.1:q.e.len-q.e.trim[1]-.1;c.next=null;c.turn=0;c.ind=0;c.node=null}this.#pose(c);continue}
   // on the road
   const E=c.e,arr=this.lanes.get(E.i*32+(c.dir>0?16:0)+c.lane)||[];let gap=1e9,lv=0,lead=null;for(const o of arr){if(o===c||o.c===c)continue;const d=(o.s-c.s)*c.dir;if(d>0||(d===0&&o.id>c.id)){const g=d-(o.T.len+c.T.len)/2;if(g<gap){gap=g;lv=o.ghost?0:o.v;lead=o}}}
   for(const o of cars)if(o.mode==='hit'&&Math.abs(o.x-c.x)<60&&Math.abs(o.z-c.z)<60){const p=this._po||(this._po={});const dx=o.x-c.x,dz=o.z-c.z,d=dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw),l=Math.abs(dx*Math.cos(c.yaw)+dz*Math.sin(c.yaw));if(d>0&&l<2.4&&d-(o.T.len+c.T.len)/2<gap){gap=d-(o.T.len+c.T.len)/2;lv=0}}
   if(P&&P.e===E){const d=(P.s-c.s)*c.dir;if(d>0&&d<120){const w=c.T.wid/2+.35,near=c.lat>plo-w&&c.lat<phi+w;if(near){const g=d-(plen+c.T.len)/2;if(g<gap){gap=g;lv=Math.max(0,pv*c.dir);lead=pl}
      if(pv*c.dir<-1&&d<70)c.flash=.5}}}
   const rem=this.#left(c),N=this.#node(c);if(rem<70&&!c.next)this.#plan(c);let want=this.#want(c);
   // on narrow roads slow vehicles pull onto the verge for whoever is held up behind them, sooner when the player sounds the horn
   if(lead?.T?.slow&&!lead.ghost&&gap<11&&lv<want*.65)lead.held=(lead.held||0)+dt*2;
   if(c.T.slow&&c.type!=='moto'&&E.c.n===1&&c.lane<E.c.n){const kb=clamp(c.s/E.step,0,E.n-1)|0;if(P&&P.e===E){const d=(c.s-P.s)*c.dir;if(d>2&&d<(pl.horn?45:22)&&Math.cos(pl.yaw-pyaw)*c.dir>.7&&Math.abs(P.lat-c.lat)<4.5)c.held=(c.held||0)+dt*(pl.horn?7:2)}
    c.held=Math.max(0,(c.held||0)-dt);if(c.held>2.5&&!E.bridge[kb]&&rem>40)c.give=2.5;else if(c.give>0){c.give-=dt;if(c.give<=0&&(arr.some(o=>o!==c&&!o.ghost&&(c.s-o.s)*c.dir>-6&&(c.s-o.s)*c.dir<26)||P&&P.e===E&&Math.abs((c.s-P.s)*c.dir)<24))c.give=.5}if(c.give>0)want=Math.min(want,c.off?0.3:2)}
   c.off=c.give>0&&Math.abs(c.lat-this.w.laneLat(E,c.dir,c.lane))>1.6;
   if(rem<45){const vt=N.ends.length>2?(c.turn?5:7.5):12;want=Math.min(want,Math.sqrt(vt*vt+2*1.6*Math.max(0,rem)));if(N.ends.length>2)c.ind=c.turn;
    const need=c.v*c.v/(2*2.2)+7;if(rem<Math.max(need,9)&&!this.#clearTo(c,N,pl)){const g=rem-c.T.len/2-1;if(g<gap){gap=Math.max(g,.05);lv=0;lead=null}}}
   // buses draw in to the kerb at stops, wait a few seconds with the left indicator on, and pull out again
   if((c.type==='local'||c.type==='bus'&&c.seed<.4)&&E.stops.length&&c.lane===E.c.n-1&&!c.pass){if(c.dwell>0){c.dwell-=dt;want=0;c.ind=c.dwell<1.2?1:-1;if(c.dwell<=0){c.dwell=0;c.stopQ=null;c.pull=0;this.stats.stops++}}
    else{const q=E.stops.find(q=>q.dir===c.dir&&q.id!==c.lastStop&&(q.s-c.s)*c.dir>-1&&(q.s-c.s)*c.dir<75);if(q){const d=(q.s-c.s)*c.dir;c.ind=-1;c.pull=1;want=Math.min(want,Math.sqrt(2*1.0*Math.max(0,d-.5))+.25);if(d<1.6&&c.v<1.2){c.lastStop=q.id;c.dwell=5+c.seed*4}}else if(c.pull){c.pull=0;c.ind=0}}}
   // a driver held up by the player, or meeting them on the wrong side, sounds the horn
   if(P&&lead===pl){const slow=want>4&&lv<want*.35&&gap<16||pv*c.dir<-2;c.hk=slow?(c.hk||0)+dt:0;if(c.hk>(pv*c.dir<-2?.4:3.5+c.seed*4)){c.hk=-4-c.seed*6;this.stats.horns++;this.onHorn?.(c)}}else c.hk=Math.min(c.hk||0,0);
   for(const p of this.peds)if(p.cross&&p.e===E){const d=(p.s-c.s)*c.dir;if(d>0&&d<40&&Math.abs(p.lat-c.lat)<2.6){const g=d-c.T.len/2-2;if(g<gap){gap=g;lv=0}}}
   this.#lanes(c,E,gap,lv,lead,rem,want,P,dt);
   this.#idm(c,want,gap,lv,dt);if(c.v<.15)c.wait+=dt;else c.wait=Math.max(0,c.wait-dt*4);
   c.s+=c.v*c.dir*dt;c.flash=Math.max(0,(c.flash||0)-dt);
   const tl=c.pass?-c.dir*(-1)*E.c.lane*.5:this.w.laneLat(E,c.dir,c.lane)+(c.give>0?Math.sign(this.w.laneLat(E,c.dir,c.lane))*1.95:c.pull?Math.sign(this.w.laneLat(E,c.dir,c.lane))*Math.min(1.3,E.c.shoulder*.8):0);const dl=clamp(tl-c.lat,-1,1)*Math.min(1.5,(c.give>0||c.off?.8:.25)+c.v*.16);c.latV=dl*c.dir;c.lat+=dl*dt*1.2;
   if(this.#left(c)<=0){if(!c.next)this.#plan(c);c.pass=0;this.#enter(c,N)}
   this.#pose(c)}
  this.#walkers(dt,pl)}
 #idm(c,v0,gap,lv,dt){if(v0<=0){c.v=Math.max(0,c.v-3*dt);c.brake=1;return}const T=c.T,a=T.a,b=2.2,s0=T.slow?1.2:2.2,th=1.25,v=c.v;const ss=s0+Math.max(0,v*th+v*(v-lv)/(2*Math.sqrt(a*b)));let ac=a*(1-Math.pow(v/Math.max(v0,.1),4)-(gap<1e8?(ss/Math.max(gap,.3))**2:0));ac=clamp(ac,-7,a);c.v=Math.max(0,v+ac*dt);c.brake=ac<-.6||c.v<.1?1:0}
 // lane choice on multi-lane roads, cautious overtaking on two-lane roads
 #lanes(c,E,gap,lv,lead,rem,want,P,dt){c.lc=(c.lc||0)-dt;const free=(dir,lane,back,ahead)=>{for(const o of this.lanes.get(E.i*32+(dir>0?16:0)+lane)||[]){const d=(o.s-c.s)*c.dir;if(d>-back&&d<ahead&&o!==c&&o.c!==c)return false}if(P&&P.e===E){const d=(P.s-c.s)*c.dir;if(d>-back-8&&d<ahead+6&&Math.abs(P.lat-this.w.laneLat(E,dir,lane))<2.6)return false}return true};
  if(c.lane>=E.c.n||c.T.slow&&E.c.n===1&&c.type!=='moto')return;
  if(E.c.n>1){if(c.lc>0||rem<60)return;const slow=lead&&gap<18+c.v*1.6&&lv<want*.8;if(slow){const t=c.lane===0?1:0;if(free(c.dir,t,8+c.v*1.1,14+c.v*1.4)){c.lane=t;c.lc=5;c.ind=t?-1:1;this.stats.passes++}}else if(c.lane===0&&want<16&&free(c.dir,1,14,45)&&c.T.v<.9){c.lane=1;c.lc=6}else if(c.lc<-1&&rem>70)c.ind=0;return}
  // two-lane road
  if(c.pass){const back=!(free(c.dir,0,c.T.len/2+5,c.T.len/2+7))?false:true;const onc=!free(-c.dir,0,0,45+c.v*3);c.passT+=dt;if((back&&c.passT>1.2)||c.passT>14){c.pass=0;c.ind=0;c.lc=8}else if(onc&&back)c.pass=0;return}
  const k=clamp(c.s/E.step,0,E.n-1)|0;if(c.lc<=0&&lead&&gap<16+c.v&&lv<want*.62&&c.v>1.5&&rem>260&&!E.bridge[k]&&lead!==P&&c.T.m<12000){const a=clamp(k+c.dir*26,0,E.n-1);const straight=E.tx[k]*E.tx[a]+E.tz[k]*E.tz[a]>.93;const ln=lead.T?.len||11;if(straight&&free(-c.dir,0,4,150+want*7)&&free(c.dir,0,9,0)&&this.#room(c,E,ln)){c.pass=1;c.passT=0;c.ind=1;this.stats.passes++}else c.lc=1.5}}
 #room(c,E,ln){let n=0;for(const o of this.lanes.get(E.i*32+(c.dir>0?16:0)+c.lane)||[]){const d=(o.s-c.s)*c.dir;if(d>0&&d<ln+42)n++}return n<=1}
 // people beside the road: walking, standing, crossing when there is a gap
 #walkers(dt,pl){if(!pl)return;const Q=this.peds;for(let i=Q.length-1;i>=0;i--){const p=Q[i];if(Math.hypot(p.x-pl.x,p.z-pl.z)>190)Q.splice(i,1)}
  for(let k=0;k<2&&Q.length<this.maxPeds;k++){const a=this.rand()*6.283,r=60+this.rand()*115,x=pl.x+Math.cos(a)*r,z=pl.z+Math.sin(a)*r,q=this.w.nearest(x,z);if(!q)continue;const E=q.e;if(E.cls==='exp'||E.bridge[q.k]||q.s<E.trim[0]+4||q.s>E.len-E.trim[1]-4)continue;const tn=this.w.townness(x,z),vl=this.w.villageness(x,z);if(this.rand()>tn*.9+vl*.35+.03)continue;const side=this.rand()<.5?-1:1;
   const p={e:E,s:q.s,side,off:E.half+(E.walk?.7+this.rand()*1.2:.5+this.rand()*.9),dir:this.rand()<.5?1:-1,v:this.rand()<.25?0:.8+this.rand()*.7,t:this.rand()*20,ph:this.rand()*6,look:this.rand()*8|0,cross:0,jump:0};p.lat=side*p.off;this.#pp(p);Q.push(p)}
  for(const p of Q){const E=p.e;p.t-=dt;
   if(p.jump>0){p.jump-=dt;p.lat=approach(p.lat,p.jt,dt*4.6);p.ph+=dt*13;this.#pp(p);if(p.jump<=0){p.cross=0;p.side=Math.sign(p.lat);p.off=Math.abs(p.lat)}continue}
   if(!p.cross&&p.t<0){p.t=8+this.rand()*22;const g=!this.cars.some(c=>c.e===E&&c.mode==='road'&&Math.abs(c.s-p.s)<18+c.v*4.5&&c.v>.5)&&!(pl.q&&pl.q.e===E&&Math.abs(pl.q.s-p.s)<30+Math.abs(pl.vx)*6);if(g&&this.rand()<.4&&E.c.median<2)p.cross=-p.side;else p.v=this.rand()<.3?0:.8+this.rand()*.7}
   if(p.cross){p.lat+=p.cross*1.5*dt;p.ph+=dt*8;if(p.lat*p.cross>p.off){p.side=p.cross;p.cross=0}}else{p.s+=p.v*p.dir*dt;p.ph+=p.v*dt*5.4;if(p.s<E.trim[0]+3||p.s>E.len-E.trim[1]-3||E.bridge[clamp(p.s/E.step,0,E.n-1)|0]){p.dir*=-1;p.s=clamp(p.s,E.trim[0]+3,E.len-E.trim[1]-3)}}
   // people step clear of an approaching bus
   const dx=p.x-pl.x,dz=p.z-pl.z;if(Math.abs(dx)<26&&Math.abs(dz)<26&&Math.abs(pl.vx)>.8){const sg=Math.sign(pl.vx),f=(dx*Math.sin(pl.yaw)-dz*Math.cos(pl.yaw))*sg,l=dx*Math.cos(pl.yaw)+dz*Math.sin(pl.yaw);if(f>-6&&f<(pl.spec.len*.6+Math.abs(pl.vx)*1.3)&&Math.abs(l)<pl.spec.wid/2+.75){const al=pl.q&&pl.q.e===E?pl.q.lat:0;const s=(p.lat-al)>=0?1:-1;p.jump=1.1;p.jt=al+s*(pl.spec.wid/2+3.4);p.cross=0;this.onDodge?.(p,f)}}
   this.#pp(p)}}
 #pp(p){const o=this.w.at(p.e,p.s,p.lat,this._w||(this._w={}));p.x=o.x;p.z=o.z;const a=Math.abs(p.lat);p.y=o.y+(a>p.e.half?(p.e.walk?.14:-(a-p.e.half)/1.6):0);const d=p.cross||p.jump>0?Math.sign(p.jump>0?p.jt-p.lat:p.cross):0;p.yaw=d?Math.atan2(-o.tz*d,-o.tx*d):p.v?Math.atan2(o.tx*p.dir,-o.tz*p.dir):Math.atan2(o.tz*p.side,o.tx*p.side)}
 knock(c,ix,iz,om){if(c.mode!=='hit'){const s=Math.sin(c.yaw),k=Math.cos(c.yaw);c.vx=s*c.v;c.vz=-k*c.v;c.mode='hit';c.hitT=0;c.pass=0;c.next=null;c.om=0;this.stats.hits++}c.vx+=ix/c.T.m;c.vz+=iz/c.T.m;const s=Math.hypot(c.vx,c.vz);if(s>20){c.vx*=20/s;c.vz*=20/s}c.om=clamp(c.om+om,-2,2);c.v=0}
}
const N2=L=>clamp(3.5+L*.12,4,10);
