// Bangladesh Road Transport Simulator. Created by Abrar. © 2026 Abrar. All rights reserved.
// Repeated roadside objects. Each kind is one InstancedMesh; the cells list what stands where, and the
// instances near the camera are written into the matrix and colour buffers whenever the view changes.
import * as T from '../vendor/three.module.min.js';
import {Builder} from './builder.js';import {A,MAT,SP} from './textures.js';
const G=(r,g,b)=>[r,g,b],W=[1,1,1];
const wire=(B,x,y,sag,w)=>{let a=null;for(let t=0;t<=5;t++){const u=t/5,b=[x,y-sag*4*u*(1-u),u];if(a)B.beam(a,b,w,MAT.white,G(.05,.05,.05));a=b}};
const roadFace=(B,i)=>{B.box(0,-.8,.03,.07,3.3,.05,MAT.metal,G(.7,.7,.7));const u=(i&1)/2;B.quad([-.42,1.85,0],[.42,1.85,0],[.42,2.69,0],[-.42,2.69,0],A.road+((i%8)>>1),W,[u,i>7?0:.5,u+.5,i>7?.5:1]);B.quad([.42,1.85,.01],[-.42,1.85,.01],[-.42,2.69,.01],[.42,2.69,.01],MAT.metal,G(.6,.6,.6))};
const hut=(B,wall,roof,front)=>{B.box(0,-.6,0,8.3,.95,5.1,MAT.plaster,G(.66,.54,.4));B.box(0,.35,0,7.5,2.4,4.3,wall,wall===MAT.tin?G(.85,.9,.92):W,{front,noTop:1});B.gable(0,2.7,0,7.5,1.35,4.3,roof,W,.5)};
// draw: share of the view distance, max: metres, n: most instances, sh: throws a shadow
export const KINDS={
 lamp:{draw:.9,max:700,n:900,sh:1,f:B=>{B.box(0,-.5,0,.16,8.4,.16,MAT.metal,G(.6,.62,.64),{noTop:1});B.box(.9,7.75,0,1.9,.09,.09,MAT.metal,G(.6,.62,.64));B.box(1.8,7.68,0,.7,.1,.24,MAT.metal,G(.7,.7,.7))}},
 pole:{draw:.9,max:600,n:900,sh:1,f:B=>{B.cyl(0,-1.4,0,.17,.11,9.2,5,MAT.conc,G(.8,.79,.75),false);B.box(0,7.1,0,1.7,.1,.1,MAT.metal,G(.4,.4,.4));for(const x of[-.78,0,.78])B.box(x,7.2,0,.07,.14,.07,MAT.white,G(.45,.22,.12))}},
 poleT:{draw:.9,max:600,n:300,sh:1,f:B=>{KINDS.pole.f(B);B.box(.35,4.6,0,.6,1,.6,MAT.metal,G(.5,.55,.5));for(const z of[-.18,0,.18])B.box(.35,5.6,z,.06,.18,.06,MAT.white,G(.45,.22,.12))}},
 wire3:{draw:.6,max:330,n:700,sh:0,f:B=>{for(const x of[-.78,0,.78])wire(B,x,7.3,.55,.035)}},
 wire6:{draw:.6,max:330,n:400,sh:0,f:B=>{for(const x of[-.78,0,.78])wire(B,x,7.3,.55,.035);for(let q=0;q<3;q++)wire(B,(q-1)*.12,5.55-q*.12,.8,.034)}},
 post:{draw:.4,max:190,n:900,sh:0,f:B=>B.box(0,-.4,0,.12,1.1,.12,MAT.metal,G(.6,.6,.6),{noTop:1})},
 fence:{draw:.4,max:210,n:900,sh:0,f:B=>{B.box(0,.38,0,.07,.85,.07,MAT.metal,G(.3,.45,.35));B.box(0,1.08,-1.2,.05,.06,2.4,MAT.metal,G(.3,.45,.35));B.box(0,.68,-1.2,.05,.06,2.4,MAT.metal,G(.3,.45,.35));for(const z of[-.6,-1.2,-1.8])B.box(0,.68,z,.03,.42,.03,MAT.metal,G(.3,.45,.35))}},
 km:{draw:.4,max:180,n:120,sh:0,f:B=>{B.box(0,-.4,0,.42,1.05,.22,MAT.white,G(.93,.92,.86));B.box(0,.65,0,.42,.22,.22,MAT.white,G(.85,.65,.15))}},
 stop:{draw:.6,max:300,n:120,sh:1,f:B=>{B.box(0,-.8,0,.09,3.9,.09,MAT.metal,G(.7,.7,.7));for(const s of[1,-1]){const z=s*-.03;s>0?B.quad([-.75,2.35,z],[.75,2.35,z],[.75,3.1,z],[-.75,3.1,z],A.road+4,W,[0,.5,1,1]):B.quad([.75,2.35,z],[-.75,2.35,z],[-.75,3.1,z],[.75,3.1,z],A.road+4,W,[0,.5,1,1])}}},
 hutTin:{draw:1,max:900,n:260,sh:1,f:B=>hut(B,MAT.tin,MAT.tin,SP.hut2)},hutMix:{draw:1,max:900,n:200,sh:1,f:B=>hut(B,MAT.bamboo,MAT.tin,SP.hut)},hutThatch:{draw:1,max:900,n:200,sh:1,f:B=>hut(B,MAT.bamboo,MAT.thatch,SP.hut)}};
for(const i of[0,1,3,4,5])KINDS['sign'+i]={draw:.5,max:280,n:160,sh:0,f:B=>roadFace(B,i)};
for(let i=0;i<4;i++)KINDS['tea'+i]={draw:.8,max:420,n:60,sh:1,f:B=>{B.box(0,-2.6,.6,5.4,2.6,5,MAT.plaster,G(.62,.52,.38));B.box(0,0,1,3.6,2.2,2.2,MAT.bamboo,W,{front:A.shop+i});B.box(0,2.2,.2,4.6,.08,4.4,MAT.tin,G(.9,.86,.8));for(const a of[-2.1,2.1])B.box(a,0,-1.7,.08,2.2,.08,MAT.bamboo,G(.6,.5,.4));const s=[0,0,1,28][i],v=1-(s&3)/4;B.quad([1.7,1.75,-.12],[-1.7,1.75,-.12],[-1.7,2.35,-.12],[1.7,2.35,-.12],A.sign+(s>>2),W,[0,v-.25,1,v]);for(const a of[-1.2,1.2])B.box(a,0,-1.3,1.5,.42,.35,MAT.bamboo,G(.6,.45,.3));B.box(.2,1.0,-.35,1.8,.08,.5,MAT.bamboo,G(.6,.45,.3));for(let k=0;k<3;k++)B.cyl(-.4+k*.5,1.08,-.35,.1,.08,.2,6,MAT.metal,G(.8,.8,.82))}};
export class Props{
 constructor(scene,mats,q){this.scene=scene;this.q=q;this.k={};for(const k in KINDS){const d=KINDS[k],B=new Builder();d.f(B);const m=new T.InstancedMesh(B.geometry(),mats.solid,q.lite?Math.ceil(d.n*.6):d.n);m.frustumCulled=false;m.castShadow=!!d.sh&&q.shadow>0;m.receiveShadow=true;m.count=0;m.visible=false;m.setColorAt(0,new T.Color(1,1,1));m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);scene.add(m);this.k[k]={m,r:Math.min(q.view*d.draw,d.max)*(q.lite?.8:1),d}}this.lamps=[]}
 dispose(){for(const k in this.k){const m=this.k[k].m;this.scene.remove(m);m.geometry.dispose();m.dispose()}}
 // entry: [kind, x, y, z, m00, m02, m20, m22, dy, sy, tint r, g, b]. dy tilts the z axis, which is how a wire reaches the next pole
 static at(k,x,y,z,yaw,o={}){const c=Math.cos(yaw),s=Math.sin(yaw),X=o.sx??1,Z=o.sz??1,t=o.tint||W;return[k,x,y,z,c*X,-s*Z,s*X,c*Z,0,o.sy??1,t[0],t[1],t[2]]}
 static span(k,a,b){const X=b.x-a.x,Z=b.z-a.z,l=Math.hypot(X,Z)||1;return[k,a.x,a.y,a.z,Z/l,X,-X/l,Z,b.y-a.y,1,1,1,1]}
 // cam, dir {x,z} (zero when mirrors are drawn), chunks: loaded cells
 fill(cam,dir,chunks){const K=this.k;for(const k in K)K[k].c=0;this.lamps.length=0;for(const c of chunks){if(!c.ready||!c.props.length)continue;const dx=c.x-cam.x,dz=c.z-cam.z;if(dx*dir.x+dz*dir.z<-210)continue;for(const p of c.props){const f=K[p[0]],x=p[1]-cam.x,z=p[3]-cam.z,d2=x*x+z*z;if(d2>f.r*f.r||(d2>1600&&x*dir.x+z*dir.z<-26))continue;const m=f.m,i=f.c;if(i>=m.instanceMatrix.count)continue;f.c++;const a=m.instanceMatrix.array,o=i*16;a[o]=p[4];a[o+1]=0;a[o+2]=p[6];a[o+3]=0;a[o+4]=0;a[o+5]=p[9];a[o+6]=0;a[o+7]=0;a[o+8]=p[5];a[o+9]=p[8];a[o+10]=p[7];a[o+11]=0;a[o+12]=p[1];a[o+13]=p[2];a[o+14]=p[3];a[o+15]=1;const e=m.instanceColor.array;e[i*3]=p[10];e[i*3+1]=p[11];e[i*3+2]=p[12];if(p[0]==='lamp'&&d2<14500)this.lamps.push([p[1]+p[4]*2.2,p[2]+7.6,p[3]+p[6]*2.2])}}
  for(const k in K){const{m,c}=K[k];m.count=c;m.visible=c>0;if(!c)continue;for(const b of[m.instanceMatrix,m.instanceColor]){b.clearUpdateRanges();b.addUpdateRange(0,c*b.itemSize);b.needsUpdate=true}}}
}
