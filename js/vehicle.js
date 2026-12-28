// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Player vehicle dynamics: single-track tyre model with load transfer, engine, gearbox, air brakes, suspension.
// yaw 0 faces north (-z) and grows clockwise. vx forward, vy to the right, r clockwise.
import {clamp,lerp,approach,smooth} from './util.js';
const G=9.81;
export class Vehicle{
 constructor(spec,curve,world){this.world=world;this.curve=curve;this.setSpec(spec);this.reset(0,0,0)}
 setSpec(s){this.spec=s;this.up={engine:0,brakes:0,tank:0}}
 reset(x,z,yaw){Object.assign(this,{x,z,yaw,vx:0,vy:0,r:0,y:0,pitch:0,roll:0,vyb:0,vp:0,vr:0,steer:0,rpm:0,gear:1,shift:0,engine:false,crank:0,park:true,air:8,brakeP:0,thr:0,ax:0,ay:0,slip:0,surf:'road',onRoad:true,q:null,stall:0,wheel:[0,0,0,0],spin:0,wet:this.wet||0});
  const g=this.world.ground(x,z);this.y=g.h;this.wheel=[g.h,g.h,g.h,g.h]}
 get mass(){return this.spec.mass+(this.payload||0)}
 get kmh(){return this.vx*3.6}
 get tank(){return this.spec.tank*(1+.25*this.up.tank)}
 torque(rpm){const c=this.curve;if(rpm<=c[0][0])return c[0][1];for(let i=1;i<c.length;i++)if(rpm<=c[i][0])return lerp(c[i-1][1],c[i][1],(rpm-c[i-1][0])/(c[i][0]-c[i-1][0]));return 0}
 ratio(g=this.gear){return g===0?0:g<0?-this.spec.rev:this.spec.gears[g-1]}
 // controls: {throttle, brake, steer(-1..1), clutch, auto, abs, stab}
 step(dt,c){
  const S=this.spec,m=this.mass,L=S.wb,a=L*.54,b=L-a,Iz=m*(S.len**2+S.wid**2)/12*.95,w=this.world,cos=Math.cos(this.yaw),sin=Math.sin(this.yaw);
  const cond=this.cond||{engine:1,brakes:1,tyres:1,body:1};
  // ground under four wheels, wheelbase centred on the centre of mass
  const hs=this._h||(this._h=[{},{},{},{}]);const pts=[[-S.track/2,a],[S.track/2,a],[-S.track/2,-b],[S.track/2,-b]];let grip=0,rough=0,water=0;
  for(let i=0;i<4;i++){const[l,f]=pts[i],g=w.ground(this.x+sin*f+cos*l,this.z-cos*f+sin*l,hs[i]);let mu=g.surf==='road'||g.surf==='yard'?1:g.surf==='walk'?.95:g.surf==='water'?.35:.58;grip+=mu/4;if(g.surf==='grass')rough+=.25;if(g.surf==='water')water++;
   if(g.surf==='road'&&g.q)g.h+=this.bump(g.q)}
  this.surf=hs[0].surf;this.q=hs[0].q||hs[2].q;this.onRoad=rough<.5;this.inWater=water>=3;
  // grip by surface: worn, dusty local roads hold less than the highway, and lose more in the wet
  const worn=this.onRoad&&this.q?this.q.e.c.surface:0,mu=this.mu=S.mu*(.86+.14*cond.tyres)*grip*(1.015-.10*worn)*(1-(.28+.09*worn)*this.wet*(grip>.8?1:1.2));
  // steering: limited by rate and by speed
  const v=Math.abs(this.vx),maxS=S.steer*Math.PI/180*lerp(1,.085,smooth(2,26,v));
  this.steer=approach(this.steer,c.steer*maxS,dt*lerp(1.1,.35,smooth(3,25,v)));
  // engine and gearbox
  const wheelRpm=this.vx/S.rw*60/(2*Math.PI);let ratio=this.ratio()*S.final;const idle=620,maxR=2700;
  if(this.crank>0){this.crank-=dt;this.rpm=approach(this.rpm,260,dt*900);if(this.crank<=0){this.engine=true;this.rpm=idle}}
  this.thr=approach(this.thr,this.engine&&(this.fuel??1)>0?c.throttle:0,dt*4);
  let drive=0;const engaged=this.shift<=0&&this.gear!==0&&!(c.clutch>.5);
  if(this.shift>0)this.shift-=dt;
  if(this.engine&&(this.fuel??1)<=0){this.engine=false}
  if(this.engine){const cr=wheelRpm*ratio;const tq=S.tq*(1+.12*this.up.engine)*(.72+.28*cond.engine);
   if(engaged){const target=Math.max(cr,idle+this.thr*620*(1-smooth(500,1500,cr)));this.rpm=approach(this.rpm,target,dt*(Math.abs(target-this.rpm)*9+300));
    if(cr<idle*.45&&this.gear>2&&!c.auto){this.stall+=dt;if(this.stall>1.1){this.engine=false;this.stall=0;this.event?.('stall')}}else this.stall=0;
    let T=tq*this.torque(this.rpm)*this.thr;if(this.rpm>maxR)T=0;if(cr>idle)T-=(1-this.thr)*tq*(.09+.05*this.rpm/2500);
    else if(!this.park&&c.brake<.05&&c.auto)T+=tq*.10*(1-this.thr); // creep
    drive=T*ratio*.9/S.rw;const lim=S.top/3.6;if(v>lim&&drive*Math.sign(this.vx)>0)drive*=clamp(1-(v-lim)/1.2,0,1);
   }else{const t=c.clutch>.5||this.gear===0?lerp(idle,2500,this.thr):clamp(cr,idle,2400);this.rpm=approach(this.rpm,t,dt*2600)}
   this.rpm=clamp(this.rpm,this.engine?idle-40:0,2900)}
  else if(this.crank<=0){this.rpm=approach(this.rpm,0,dt*900);drive=0}
  if(c.auto)this.autoShift(dt,c,v);
  // air brakes: pressure builds with a short lag; repeated use drains the tanks
  this.brakeP=approach(this.brakeP,c.brake,dt*(c.brake>this.brakeP?4.2:6));
  if(this.engine)this.air=Math.min(9,this.air+dt*.28*(this.rpm/900));if(c.brake>this.lastB+.02)this.air=Math.max(0,this.air-(c.brake-this.lastB)*.16);this.lastB=c.brake;this.lastB??=0;
  const airF=clamp(this.air/5,0,1);const heat=this.brakeHeat=clamp((this.brakeHeat||0)+dt*(this.brakeP*v*.0042-(this.brakeHeat||0)*.02),0,1.2);
  let brake=m*S.brake*this.brakeP*airF*(1+.1*this.up.brakes)*(.62+.38*cond.brakes)*(1-.4*smooth(.6,1.1,heat))*(S.mass+S.load*.5)/Math.max(m,S.mass+S.load*.5);
  if(this.park)brake=Math.max(brake,m*3.2);
  // loads
  const h=S.cg*(1+.18*(this.payload||0)/S.load);let Fzf=m*(G*b-this.ax*h)/L,Fzr=m*G-Fzf;Fzf=Math.max(Fzf,m);Fzr=Math.max(Fzr,m);
  const muB=mu*(c.abs===false?.86:1);const bMax=muB*(Fzf+Fzr);let locked=false;if(brake>bMax){brake=bMax;locked=true;if(c.abs!==false&&v>2){this.absT=(this.absT||0)+dt;brake*=.965+.035*Math.sin(this.absT*62)}/* the pedal pulses as the valves open and close */}
  drive=clamp(drive,-mu*Fzr,mu*Fzr);
  const slope=((this.wheel[0]+this.wheel[1])-(this.wheel[2]+this.wheel[3]))/2/L;
  let Fx=drive-m*G*slope/Math.hypot(1,slope);const roll=m*G*(.0085+.07*rough+(water?.25:0)),aero=.6*S.cda*this.vx*v;
  const resist=brake+roll;let vx=this.vx;
  // tyres
  const kin=this.vx<0?0:smooth(2.2,5.5,v);let af=0,ar=0,Fyf=0,Fyr=0;
  if(v>.5){af=this.steer-Math.atan2(this.vy+a*this.r,v);ar=-Math.atan2(this.vy-b*this.r,v)}
  const share=clamp(resist/(bMax||1),0,.93),lat=Math.sqrt(1-share*share)*(locked&&c.abs===false?.45:1);
  const tyre=(al,D)=>D*Math.sin(1.45*Math.atan(9.5*al));
  Fyf=tyre(af,mu*Fzf*lat);Fyr=tyre(ar,mu*1.06*Fzr*Math.sqrt(1-Math.min(.8,(drive/(mu*Fzr||1))**2))*lat);
  let ax=(Fx-aero-Fyf*Math.sin(this.steer)*kin)/m;vx+=ax*dt;const rb=resist/m*dt;const nv=Math.abs(vx)<=rb?0:vx-Math.sign(vx)*rb;ax=(nv-this.vx)/dt;
  let ay=(Fyf*Math.cos(this.steer)+Fyr)/m;
  let vyD=this.vy+(ay-this.vx*this.r)*dt,rD=this.r+(a*Fyf*Math.cos(this.steer)-b*Fyr)/Iz*dt;
  if(c.stab!==false&&v>6){const want=this.vx*this.steer/(L+.006*v*v);rD+=(want-rD)*Math.min(1,dt*2.2);vyD*=1-dt*.8}
  const rk=nv*Math.tan(this.steer)/L,vk=b*rk;
  this.vx=nv+this.vy*this.r*dt*kin;this.r=lerp(rk,rD,kin);this.vy=lerp(vk,vyD,kin);
  if(kin<.02)ay=nv*rk;
  this.ax=lerp(this.ax,ax,Math.min(1,dt*9));this.ay=lerp(this.ay,ay,Math.min(1,dt*9));
  this.slip=Math.max(Math.abs(af)>.13?Math.abs(af):0,Math.abs(ar)>.1?Math.abs(ar):0,locked&&v>3?.35:0);this.abs=locked&&v>3&&c.abs!==false;
  this.x+=(sin*this.vx+cos*this.vy)*dt;this.z+=(-cos*this.vx+sin*this.vy)*dt;this.yaw+=this.r*dt;
  this.spin+=this.vx/S.rw*dt;
  // suspension: each wheel tracks the ground, the body rides on springs
  let wy=0;for(let i=0;i<4;i++){const j=hs[i].h+(rough?Math.sin((this.x+i*3.1)*1.7)*.03*rough*Math.min(1,v/6):worn>.45?Math.sin((this.x-this.z)*1.1+i*2.3)*Math.sin(this.z*.53+i)*.011*worn*Math.min(1,v/8):0);this.wheel[i]+=(j-this.wheel[i])*Math.min(1,dt*22);wy+=this.wheel[i]/4}
  const W=this.wheel,om=2*Math.PI*S.spring,z=S.damp;
  const tp=Math.atan2((W[0]+W[1]-W[2]-W[3])/2,L)+this.ax*.0105,tr=Math.atan2((W[0]+W[2]-W[1]-W[3])/2,S.track)-this.ay*.0125*h;
  const spr=(x,vel,t,o)=>{const A=(t-x)*o*o-2*z*o*vel;vel+=A*dt;return[x+vel*dt,vel]};
  const y0=this.vyb;[this.y,this.vyb]=spr(this.y,this.vyb,wy,om*1.25);this.y=clamp(this.y,wy-.16,wy+.2);[this.pitch,this.vp]=spr(this.pitch,this.vp,tp,om);[this.roll,this.vr]=spr(this.roll,this.vr,tr,om*.85);
  this.jolt=lerp(this.jolt||0,Math.abs(this.vyb-y0)/dt,.2);
  // fuel, litres. The game map is 1:8, so burn is scaled to make refuelling matter.
  if(this.engine&&this.fuel!==undefined){const P=Math.max(0,this.thr)*this.torque(this.rpm)*S.tq*this.rpm/9549;this.fuel=Math.max(0,this.fuel-dt*(.0009+P*S.cons*.0325))}
  this.temp=lerp(this.temp??30,this.engine?84+8*this.thr:30,dt*.02);
 }
 bump(q){let y=0;for(const s of q.e.bumps){const d=q.s-s;if(d>-1.1&&d<1.1)y=Math.max(y,.085*Math.cos(d/1.1*Math.PI/2))}
  for(const h of q.e.holes){const d=Math.hypot(q.s-h.s,q.lat-h.lat);if(d<h.r)y-=.07*(1-d/h.r)}return y}
 autoShift(dt,c,v){if(this.gear<1)return;const n=this.spec.gears.length;this.hold=(this.hold||0)-dt;if(this.shift>0||this.hold>0)return;const S=this.spec;const r=g=>this.vx/S.rw*9.549*S.gears[g-1]*S.final;const up=lerp(1500,2250,this.thr),dn=lerp(900,1250,this.thr);
  if(this.gear<n&&r(this.gear)>up&&r(this.gear+1)>820)this.setGear(this.gear+1);else if(this.gear>1&&r(this.gear)<dn&&r(this.gear-1)<2300)this.setGear(r(this.gear)<450&&this.gear>2?this.gear-2:this.gear-1)}
 setGear(g){const n=this.spec.gears.length;g=clamp(g,-1,n);if(g===this.gear)return false;if((g<0&&this.vx>1.4)||(g>0&&this.vx<-1.4))return false;this.gear=g;this.shift=.42;this.hold=1.1;this.event?.('shift');return true}
 start(){if(!this.engine&&this.crank<=0&&(this.fuel??1)>0){this.crank=1.0;this.event?.('crank')}}
 stop(){this.engine=false;this.crank=0;this.event?.('off')}
 // corners of the footprint; the centre of mass sits off the geometric centre
 box(o={}){const S=this.spec,a=S.wb*.54,f=a+(S.len-S.wb-S.rear),r=-(S.wb-a)-S.rear,c=(f+r)/2,s=Math.sin(this.yaw),k=Math.cos(this.yaw);o.x=this.x+s*c;o.z=this.z-k*c;o.hl=S.len/2;o.hw=S.wid/2;o.yaw=this.yaw;return o}
 // push out along a contact and exchange momentum. n points from obstacle to vehicle; im2 = inverse mass of the other body
 hit(nx,nz,depth,px,pz,ovx=0,ovz=0,im2=0,rest=.12,fric=.35){
  const m=this.mass,Iz=m*(this.spec.len**2+this.spec.wid**2)/12,s=Math.sin(this.yaw),k=Math.cos(this.yaw);
  this.x+=nx*depth;this.z+=nz*depth;const rx=px-this.x,rz=pz-this.z;let wx=s*this.vx+k*this.vy,wz=-k*this.vx+s*this.vy;
  const cvx=wx-rz*this.r-ovx,cvz=wz+rx*this.r-ovz,vn=cvx*nx+cvz*nz;if(vn>=0)return 0;const rn=rx*nz-rz*nx,j=-(1+rest)*vn/(1/m+im2+rn*rn/Iz);
  const tx=-nz,tz=nx,vt=cvx*tx+cvz*tz,rt=rx*tz-rz*tx,jt=clamp(-vt/(1/m+im2+rt*rt/Iz),-fric*j,fric*j);const Jx=nx*j+tx*jt,Jz=nz*j+tz*jt;
  wx+=Jx/m;wz+=Jz/m;this.r+=(rx*Jz-rz*Jx)/Iz;this.vx=wx*s-wz*k;this.vy=wx*k+wz*s;return -vn}
}
// oriented box against oriented box in the ground plane. Returns null or {nx,nz,depth,px,pz} with n pointing from B to A
export function satBoxes(A,B){const ax=[[Math.cos(A.yaw),Math.sin(A.yaw)],[Math.sin(A.yaw),-Math.cos(A.yaw)],[Math.cos(B.yaw),Math.sin(B.yaw)],[Math.sin(B.yaw),-Math.cos(B.yaw)]];const dx=A.x-B.x,dz=A.z-B.z;let best=1e9,n=null;
 for(const[x,z]of ax){const p=q=>q.hw*Math.abs(Math.cos(q.yaw)*x+Math.sin(q.yaw)*z)+q.hl*Math.abs(Math.sin(q.yaw)*x-Math.cos(q.yaw)*z);const d=dx*x+dz*z,o=p(A)+p(B)-Math.abs(d);if(o<=0)return null;if(o<best){best=o;n=d<0?[-x,-z]:[x,z]}}
 // contact point: mean of corners inside the other box
 let cx=0,cz=0,c=0;const cor=q=>{const r=[Math.cos(q.yaw),Math.sin(q.yaw)],f=[Math.sin(q.yaw),-Math.cos(q.yaw)];return[[1,1],[1,-1],[-1,1],[-1,-1]].map(([i,j])=>[q.x+r[0]*q.hw*i+f[0]*q.hl*j,q.z+r[1]*q.hw*i+f[1]*q.hl*j])};
 const ins=(q,P)=>{const x=P[0]-q.x,z=P[1]-q.z;return Math.abs(x*Math.cos(q.yaw)+z*Math.sin(q.yaw))<=q.hw+.05&&Math.abs(x*Math.sin(q.yaw)-z*Math.cos(q.yaw))<=q.hl+.05};
 for(const P of cor(A))if(ins(B,P)){cx+=P[0];cz+=P[1];c++}for(const P of cor(B))if(ins(A,P)){cx+=P[0];cz+=P[1];c++}
 if(!c){cx=(A.x+B.x)/2;cz=(A.z+B.z)/2;c=1}return{nx:n[0],nz:n[1],depth:best,px:cx/c,pz:cz/c}}
export function satCircle(A,x,z,r){const dx=x-A.x,dz=z-A.z,c=Math.cos(A.yaw),s=Math.sin(A.yaw),lx=dx*c+dz*s,lf=dx*s-dz*c,qx=clamp(lx,-A.hw,A.hw),qf=clamp(lf,-A.hl,A.hl);let ex=lx-qx,ef=lf-qf,d=Math.hypot(ex,ef);if(d>=r)return null;
 if(d<1e-6){const px=A.hw-Math.abs(lx),pf=A.hl-Math.abs(lf);if(px<pf){ex=Math.sign(lx)||1;ef=0;d=-px}else{ex=0;ef=Math.sign(lf)||1;d=-pf}const nx=-(ex*c+ef*s),nz=-(ex*s-ef*c);return{nx,nz,depth:r-d,px:x,pz:z}}
 ex/=d;ef/=d;const nx=-(ex*c+ef*s),nz=-(ex*s-ef*c);return{nx,nz,depth:r-d,px:A.x+qx*c+qf*s,pz:A.z+qx*s-qf*c}}
