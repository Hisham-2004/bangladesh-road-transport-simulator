// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Plant shapes built from leaf cards on simple trunks. Each kind has a near mesh and a light far mesh.
import * as T from '../vendor/three.module.min.js';
import {rng} from './util.js';import {PH} from './photo.js';
// the photographic atlas has 4 x 3 cells, the painted one 4 x 4 with only the first eight in use
let RW=4;
class P{constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.s=[];this.i=[]}
 card(o,ux,uy,w,h,cell,col,sway,sph,x0=-.5,y0=-.5){ // o centre/anchor, ux and uy unit axes
  const cx=(cell%4)/4,cy=(cell>>2)/RW,e=.004,b=this.p.length/3;for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){const a=(i+x0)*w,d=(j+y0)*h,q=[o[0]+ux[0]*a+uy[0]*d,o[1]+ux[1]*a+uy[1]*d,o[2]+ux[2]*a+uy[2]*d];this.p.push(...q);let n=sph?[q[0]-sph[0],q[1]-sph[1],q[2]-sph[2]]:[0,1,0];const l=Math.hypot(...n)||1;this.n.push(n[0]/l,n[1]/l+.25,n[2]/l);this.t.push(cx+e+i*(.25-2*e),cy+e+(1-j)*(1/RW-2*e));const k=sph?.62+.38*Math.min(1,Math.max(0,(q[1]-sph[1])/sph[3]*.5+.6)):.6+.4*j;this.c.push(col[0]*k,col[1]*k,col[2]*k);this.s.push(sway)}this.i.push(b,b+1,b+2,b,b+2,b+3)}
 trunk(a,b,r0,r1,seg=6,col=[1,1,1]){const s=this.p.length/3;for(let j=0;j<2;j++){const q=j?b:a,r=j?r1:r0;for(let i=0;i<=seg;i++){const t=i/seg*6.283,c=Math.cos(t),d=Math.sin(t);this.p.push(q[0]+c*r,q[1],q[2]+d*r);this.n.push(c,0,d);this.t.push(.76+.23*i/seg,(1.04+.92*j)/RW);this.c.push(...col);this.s.push(j&&b[1]>5?.12:0)}}for(let i=0;i<seg;i++){const x=s+i,y=x+seg+1;this.i.push(x,y,x+1,x+1,y,y+1)}}
 geo(){const g=new T.BufferGeometry();const f=(k,a,n)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));f('position',this.p,3);f('normal',this.n,3);f('uv',this.t,2);f('color',this.c,3);f('sway',this.s,1);g.setIndex(this.i);return g}}
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function broad(n,R0,H,th,size,seed,col,cells=[0]){const R=rng(seed),p=new P();p.trunk([0,-.4,0],[.15,H*.62,.1],th,th*.55,6);for(let k=0;k<3;k++){const a=k*2.1+R();p.trunk([.1,H*.42,.05],[Math.cos(a)*R0*.55,H*.74,Math.sin(a)*R0*.55],th*.45,th*.2,4)}
 const s=[0,H*.74,0,R0];for(let i=0;i<n;i++){const u=R()*2-1,a=R()*6.283,r=Math.sqrt(1-u*u),q=R0*(.45+.42*R());const o=[Math.cos(a)*r*q,s[1]+u*q*.72,Math.sin(a)*r*q];let N=norm([o[0]+(R()-.5)*R0*1.2,(o[1]-s[1])+(R()-.3)*R0,o[2]+(R()-.5)*R0*1.2]);if(PH.ok){const h=R()*6.283,f=Math.hypot(N[0],N[2])<.75?.75:0;N=norm([N[0]+Math.cos(h)*f,N[1]*.45+.08,N[2]+Math.sin(h)*f])}let ux=norm(cross([0,1,0],N));if(!isFinite(ux[0]))ux=[1,0,0];const uy=cross(N,ux),v=.8+R()*.35;const w=size*(.8+R()*.5);p.card(o,ux,uy,w,w,cells[i%cells.length],col.map(c=>c*v),.10,s)}return p.geo()}
function palm(n,H,L,seed){const R=rng(seed),p=new P();const tx=H*.09;for(let k=0;k<3;k++)p.trunk([tx*(k/3)**2,k*H/3-.3*(k<1),0],[tx*((k+1)/3)**2,(k+1)*H/3,0],.2-.03*k,.17-.03*k,6,[.95,.92,.88]);for(let i=0;i<n;i++){const a=i/n*6.283+R()*.3,lift=.55-1.15*((i*7%n)/n);const d=norm([Math.cos(a),lift,Math.sin(a)]);let u=norm(cross(d,[0,1,0]));const o=[tx,H,0];const m=[o[0]+d[0]*L*.5,o[1]+d[1]*L*.5,o[2]+d[2]*L*.5];p.card(o,d,u,L*.55,L*.62,1,[1,1,1],.12,[tx,H-1,0,L],0,-.5);const d2=norm([d[0],d[1]-.75,d[2]]);const o2=[o[0]+d[0]*L*.5,o[1]+d[1]*L*.5,o[2]+d[2]*L*.5];p.card(o2,d2,u,L*.6,L*.56,1,[.94,.96,.9],.22,[tx,H-1,0,L],-.06,-.5)}return p.geo()}
function banana(seed){const R=rng(seed),p=new P();for(let k=0;k<2;k++){const x=k*1.1-.4,z=k*.6,h=1.7+k*.5;p.trunk([x,-.2,z],[x,h,z],.14,.09,5,[1.1,1.3,.8]);for(let i=0;i<6;i++){const a=i*1.05+R(),d=norm([Math.cos(a),.95-.18*i,Math.sin(a)]),u=norm(cross(d,[0,1,0]));p.card([x,h,z],d,u,2,.72,2,[1,1,1],.16,[x,h-.8,z,2],0,-.5)}}return p.geo()}
const upright=(n,w,h,cell,col,seed,sp=.2,sway=.1)=>{const R=rng(seed),p=new P();for(let i=0;i<n;i++){const a=i/n*3.1416+R()*.3;p.card([(R()-.5)*sp,-.1,(R()-.5)*sp],[Math.cos(a),0,Math.sin(a)],[0,1,0],w,h,cell,col,sway,null,-.5,0)}return p.geo()};
export function flora(rich){RW=PH.ok?3:4;const G=[1,1,1];if(PH.ok)return photoFlora(rich?1:.7);return{
 mango:[broad(34,3.6,7.4,.30,3.1,1,[.82,.92,.8]),broad(9,3.4,7.4,.3,5.2,1,[.82,.92,.8])],
 rain:[broad(44,5.6,10.5,.42,4.2,2,[.98,1.02,.9]),broad(11,5.2,10.5,.42,7.2,2,[.98,1.02,.9])],
 krish:[broad(26,3.8,7,.24,2.9,3,[1.06,1.0,.85]),broad(8,3.6,7,.24,5,3,[1.06,1,.85])],
 bush:[broad(9,1.2,1.4,.05,1.7,4,[.9,1,.85]),broad(4,1.1,1.4,.05,2.2,4,[.9,1,.85])],
 coco:[palm(13,8.6,4.2,5),palm(7,8.6,4.4,5)],betel:[palm(8,10.5,2.4,6),palm(5,10.5,2.6,6)],
 banana:[banana(7),upright(2,3,3,2,G,7)],bamboo:[upright(6,5.4,8.6,3,G,8,2,.3),upright(2,5.6,8.6,3,G,8)],
 grass:[upright(3,1.5,.7,4,[.62,.7,.6],9,.4,.1),null],rice:[upright(3,1.7,.75,5,[.7,.76,.6],10,.5,.1),null],
 hya:[(()=>{const p=new P();p.card([0,0,0],[1,0,0],[0,0,1],3.4,3.4,6,G,.02,null);return p.geo()})(),null]}}

// the same plants for the photographic leaves: more and smaller sprays, natural colours, feather leaves for the
// rain tree and krishnachura. k: share of the full number of sprays
function photoFlora(k){const G=[1,1,1],n=v=>Math.round(v*k);return{
 mango:[broad(n(54),3.4,7.4,.30,2.7,1,[.92,.94,.92],[9,9,0]),broad(12,3.2,7.4,.3,4.6,1,[.86,.88,.86],[9,0])],
 rain:[broad(n(70),5.6,10.5,.42,3.7,2,[1.05,1.05,1],[8,8,0]),broad(15,5.2,10.5,.42,6.4,2,[.98,.98,.94],[8,0])],
 krish:[broad(n(42),3.8,7,.24,3.0,3,[1.16,1.12,.98],[8]),broad(11,3.6,7,.24,4.6,3,[1.08,1.05,.92],[8])],
 bush:[broad(11,1.2,1.4,.05,1.35,4,[1,1,.95],[11,0]),broad(5,1.1,1.4,.05,2.0,4,[.94,.94,.9],[11])],
 coco:[palm(15,8.6,4.2,5),palm(8,8.6,4.4,5)],betel:[palm(9,10.5,2.4,6),palm(6,10.5,2.6,6)],
 banana:[banana(7),upright(2,3,3,11,G,7)],bamboo:[upright(7,5.4,8.6,3,G,8,2.2,.3),upright(2,5.6,8.6,3,G,8)],
 grass:[upright(3,1.5,.7,4,[1.05,1.0,1.0],9,.4,.1),null],rice:[upright(3,1.7,.75,5,[1.05,1.05,1],10,.5,.1),null],
 hya:[(()=>{const p=new P();p.card([0,0,0],[1,0,0],[0,0,1],3.4,3.4,6,G,.02,null);return p.geo()})(),null]}}
